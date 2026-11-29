import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import WebSocket from "ws";

/**
 * Renderizador determinístico frame-a-frame por Chrome DevTools Protocol.
 *
 * Por que existe: o @remotion/renderer baixa o Chrome de `remotion.media`, que não é alcançável
 * neste sandbox. Aqui usamos o Chromium do npm (@sparticuz/chromium) + SwiftShader (WebGL por
 * software) e dirigimos o player do Remotion por frame: para cada frame, pausamos em uma
 * determinada posição e capturamos o PNG. O projeto continua um projeto Remotion normal —
 * em máquina com rede livre, `npx remotion render Lua10s out.mp4` produz o mesmo vídeo.
 *
 * Uso:
 *   node scripts/render-frames.mjs <compId> <outDir> [--frames 0,45,90] [--step 1]
 *   FRAMES=0,45,90 node scripts/render-frames.mjs Lua10s out/stills
 *
 * Requer: servidor de bundle do Remotion na URL BUNDLE_URL (padrão http://127.0.0.1:3999).
 */

const require = createRequire(import.meta.url);
const { default: Chromium } = await import("@sparticuz/chromium");

const compId = process.argv[2] ?? "Boxer10s";
const outDir = process.argv[3] ?? "out/stills";
const argFrames = (() => {
  const i = process.argv.indexOf("--frames");
  return i > 0 ? process.argv[i + 1].split(",").map(Number) : null;
})();
const step = (() => {
  const i = process.argv.indexOf("--step");
  return i > 0 ? Number(process.argv[i + 1]) : 1;
})();
const total = Number(process.env.TOTAL_FRAMES ?? 300);
const bundleUrl = process.env.BUNDLE_URL ?? "http://127.0.0.1:3999";
const chromeBin = process.env.CHROME_BIN ?? (await Chromium.executablePath());
const libPath = process.env.CHROME_LIBS ?? "/tmp/chr/lib:/tmp/chr:/tmp";
const port = 9500 + Math.floor(Math.random() * 200);

fs.mkdirSync(outDir, { recursive: true });

const frames = argFrames ?? Array.from({ length: Math.ceil(total / step) }, (_, i) => i * step);

console.log(`[render] chrome=${chromeBin}`);
console.log(`[render] bundle=${bundleUrl} comp=${compId} frames=${frames.length}`);

const chrome = spawn(
  chromeBin,
  [
    "--headless",
    "--no-sandbox",
    "--no-zygote",
    "--disable-dev-shm-usage",
    "--no-proxy-server",
    `--remote-debugging-port=${port}`,
    "--window-size=1080,1920",
    "--hide-scrollbars",
    "--mute-audio",
    "--autoplay-policy=no-user-gesture-required",
    "--allow-file-access-from-files",
    "--enable-unsafe-swiftshader",
    "--use-angle=swiftshader",
    "--enable-webgl",
    "--ignore-gpu-blocklist",
    "--disable-background-networking",
    "--disable-sync",
    "--no-first-run",
    "about:blank",
  ],
  {
    env: { ...process.env, LD_LIBRARY_PATH: libPath },
    stdio: ["ignore", "ignore", "pipe"],
  },
);
let chromeErr = "";
chrome.stderr.on("data", (d) => (chromeErr += d.toString()));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let ws;
for (let i = 0; i < 150; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const page = list.find((t) => t.type === "page");
    if (page) {
      ws = new WebSocket(page.webSocketDebuggerUrl);
      break;
    }
  } catch {}
  await sleep(100);
}
if (!ws) {
  console.error("não consegui conectar no CDP", chromeErr.slice(-800));
  process.exit(1);
}
await new Promise((r) => ws.on("open", r));

let msgId = 0;
const pending = new Map();
const consoleLogs = [];
ws.on("message", (raw) => {
  const d = JSON.parse(raw);
  if (d.id && pending.has(d.id)) {
    pending.get(d.id)(d);
    pending.delete(d.id);
  }
  if (d.method === "Runtime.consoleAPICalled") {
    const text = d.params.args.map((a) => a.value ?? a.description ?? "").join(" ");
    if (consoleLogs.length < 40) consoleLogs.push(`[${d.params.type}] ${text}`.slice(0, 300));
  }
  if (d.method === "Runtime.exceptionThrown") {
    const ex = d.params.exceptionDetails;
    consoleLogs.push(`EXCEPTION ${ex.text} ${ex.exception?.description ?? ""}`.slice(0, 600));
  }
  if (d.method === "Log.entryAdded") {
    const e = d.params.entry;
    if (e.level === "error" || e.level === "warning") consoleLogs.push(`log[${e.level}] ${e.text}`.slice(0, 300));
  }
});
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = ++msgId;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });

await send("Runtime.enable");
await send("Log.enable");
await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });

const url = `${bundleUrl}/?comp=${encodeURIComponent(compId)}&renderMode=frames`;
const t0 = Date.now();
await send("Page.navigate", { url });

// espera o player expor a API de frames (até 90 s no primeiro load: bundle + fontes)
let ready = false;
for (let i = 0; i < 450; i++) {
  const r = await send("Runtime.evaluate", {
    expression: "typeof window.__remotionFrameApi__ === 'object' && window.__remotionFrameApi__ !== null",
    returnByValue: true,
  });
  if (r.result?.result?.value === true) {
    ready = true;
    break;
  }
  await sleep(200);
}
if (!ready) {
  console.error("player não ficou pronto.\n", consoleLogs.slice(-12).join("\n"), "\n", chromeErr.split("\n").filter((l) => l && !/Histogram|GL Driver|VizNull/.test(l)).slice(-6).join("\n"));
  ws.close();
  chrome.kill("SIGKILL");
  process.exit(2);
}
console.log(`[render] player pronto em ${Date.now() - t0} ms`);

const tStart = Date.now();
for (let i = 0; i < frames.length; i++) {
  const frame = frames[i];
  const r = await send("Runtime.evaluate", {
    expression: `window.__remotionFrameApi__.renderFrame(${frame})`,
    awaitPromise: true,
    returnByValue: true,
  });
  if (r.result?.exceptionDetails) {
    console.error(`frame ${frame}: erro`, JSON.stringify(r.result.exceptionDetails).slice(0, 500));
    break;
  }
  await sleep(Number(process.env.FRAME_SETTLE_MS ?? 25));
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  const file = path.join(outDir, `f${String(frame).padStart(4, "0")}.png`);
  fs.writeFileSync(file, Buffer.from(shot.result.data, "base64"));
  if (i % 25 === 0 || i === frames.length - 1) {
    const fps = (i + 1) / ((Date.now() - tStart) / 1000);
    console.log(`[render] ${i + 1}/${frames.length} (frame ${frame}) — ${fps.toFixed(2)} f/s`);
  }
}

if (consoleLogs.length) {
  console.log("[render] console:\n" + consoleLogs.filter((l) => !/Download the React DevTools/.test(l)).slice(0, 12).join("\n"));
}
console.log(`[render] concluído em ${((Date.now() - tStart) / 1000).toFixed(1)} s -> ${outDir}`);
ws.close();
chrome.kill("SIGKILL");
