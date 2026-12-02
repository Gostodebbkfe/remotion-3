import { bundle } from "@remotion/bundler";
import { getCompositions, openBrowser, renderStill } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";

const frames = process.argv.slice(2).map(Number);
const outDir = path.resolve("out/stills");
mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve(process.env.ENTRY ?? "src/index.ts") });
const browserExecutable = "/usr/local/bin/chromium-headless";
const chromiumOptions = { gl: "swangle" };
const puppeteerInstance = await openBrowser("chrome", { browserExecutable, chromiumOptions });

try {
  const comps = await getCompositions(serveUrl, { puppeteerInstance });
  const composition = process.env.COMP ? comps.find((c) => c.id === process.env.COMP) : comps[0];
  if (!composition) throw new Error(`Composição não encontrada: ${process.env.COMP}`);

  for (const fr of frames) {
    const frame = Math.min(composition.durationInFrames - 1, fr);
    const output = path.join(outDir, `f${String(frame).padStart(4, "0")}.png`);
    await renderStill({
      serveUrl,
      composition,
      frame,
      output,
      scale: Number(process.env.SCALE ?? 0.5),
      puppeteerInstance,
    });
    console.log(output);
  }
} finally {
  await puppeteerInstance.close({ silent: true });
}
