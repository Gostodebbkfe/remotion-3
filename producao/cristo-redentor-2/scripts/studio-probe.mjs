// Reproduz o player do Studio num Chromium headless e registra erros de console + progresso do frame.
// Uso: source scripts/chromium-env.sh && node scripts/studio-probe.mjs [url] [segundos]
import puppeteer from "puppeteer-core";
const url = process.argv[2] ?? "http://127.0.0.1:3000/";
const seconds = Number(process.argv[3] ?? 24);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({
  executablePath: process.env.BROWSER ?? "/tmp/chromium",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1400, height: 900 });
const errors = [];
page.on("console", (m) => { if (["error", "warning"].includes(m.type())) errors.push(`[console.${m.type()}] ${m.text().slice(0, 300)}`); });
page.on("pageerror", (e) => errors.push(`[pageerror] ${String(e.message).slice(0, 400)}`));
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
await sleep(10000);
const snap = async (tag) => {
  const info = await page.evaluate(() => {
    const inputs = [...document.querySelectorAll("input")].map((i) => i.value).filter((v) => /^\d+$/.test(v));
    const canvases = document.querySelectorAll("canvas").length;
    return { inputs: inputs.slice(0, 6), canvases, text: document.body.innerText.replace(/\s+/g, " ").slice(0, 400) };
  });
  console.log(tag, JSON.stringify(info));
};
await snap("antes do play");
const canvas = await page.$("canvas");
if (canvas) await canvas.click().catch(() => {});
await page.keyboard.press("Space");
for (let i = 0; i < Math.ceil(seconds / 3); i++) { await sleep(3000); await snap(`t+${(i + 1) * 3}s`); }
console.log("ERROS:", errors.length ? errors.slice(0, 12).join("\n") : "nenhum");
await browser.close();
