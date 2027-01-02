// Renderiza frames específicos como PNG para revisão (um único bundle, SwiftShader/ANGLE).
// Uso: node scripts/stills.mjs 0 45 150 ...   -> out/stills/f0000.png ...
// Env opcionais: COMP=ArcoIrisInalcancavel SCALE=0.5 REMOTION_GL=swangle
import { bundle } from "@remotion/bundler";
import { getCompositions, openBrowser, renderStill } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { CHROMIUM_OPTIONS, ensureChromium } from "./browser.mjs";

const frames = process.argv.slice(2).map(Number).filter((n) => !Number.isNaN(n));
if (!frames.length) {
  console.error("Uso: node scripts/stills.mjs <frame1> [frame2 ...]");
  process.exit(1);
}

const outDir = path.resolve("out/stills");
mkdirSync(outDir, { recursive: true });

const browserExecutable = await ensureChromium();
const serveUrl = await bundle({
  entryPoint: path.resolve(process.env.ENTRY ?? "src/index.ts"),
  onProgress: (p) => {
    if (p === 100) console.log("bundle 100%");
  },
});

const scale = Number(process.env.SCALE ?? 0.5);
const puppeteerInstance = await openBrowser("chrome", {
  browserExecutable,
  chromiumOptions: CHROMIUM_OPTIONS,
});

try {
  const comps = await getCompositions(serveUrl, {
    puppeteerInstance,
    chromiumOptions: CHROMIUM_OPTIONS,
    timeoutInMilliseconds: 120000,
  });
  const composition = process.env.COMP ? comps.find((c) => c.id === process.env.COMP) : comps[0];
  if (!composition) throw new Error(`Composição não encontrada: ${process.env.COMP}`);

  for (const fr of frames) {
    const frame = Math.min(composition.durationInFrames - 1, Math.max(0, fr));
    const output = path.join(outDir, `f${String(frame).padStart(4, "0")}.png`);
    const t0 = Date.now();
    await renderStill({
      serveUrl,
      composition,
      frame,
      output,
      scale,
      puppeteerInstance,
      chromiumOptions: CHROMIUM_OPTIONS,
      timeoutInMilliseconds: 120000,
    });
    console.log(`${output} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  }
} finally {
  await puppeteerInstance.close({ silent: true });
}
