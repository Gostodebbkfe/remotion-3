// Renderiza o MP4 completo. Uso (na raiz do projeto): node scripts/render.mjs [OUT] [--frames=A-B]
// Variáveis: BROWSER=/tmp/chromium, GL=swangle, SCALE=1, CONCURRENCY=1, CRF=18, COMP=<id>
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const out = args.find((a) => !a.startsWith("--")) ?? "out/taj-raw.mp4";
const opt = (k, d) => {
  const a = args.find((x) => x.startsWith(`--${k}=`));
  return a ? a.split("=")[1] : d;
};
const frameRange = opt("frames", null);
mkdirSync(path.dirname(path.resolve(out)), { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const chromiumOptions = { gl: process.env.GL ?? "swangle", args: ["--disable-dev-shm-usage"] };
const browserExecutable = process.env.BROWSER ?? null;
const composition = await selectComposition({ serveUrl, id: opt("comp", process.env.COMP_DEFAULT ?? "MachuShort6"), chromiumOptions, browserExecutable });
const t0 = Date.now();
await renderMedia({
  serveUrl,
  composition,
  codec: "h264",
  outputLocation: path.resolve(out),
  chromiumOptions,
  browserExecutable,
  scale: Number(opt("scale", "1")),
  concurrency: Number(opt("concurrency", "1")),
  crf: Number(opt("crf", "18")),
  x264Preset: opt("preset", "veryfast"),
  pixelFormat: "yuv420p",
  ...(frameRange ? { frameRange: frameRange.split("-").map(Number) } : {}),
  onProgress: ({ renderedFrames, encodedFrames }) => {
    if (renderedFrames % 60 === 0 || renderedFrames === composition.durationInFrames) {
      const el = (Date.now() - t0) / 1000;
      process.stdout.write(`[${renderedFrames}/${composition.durationInFrames} enc=${encodedFrames}] ${el.toFixed(0)}s (${(el / Math.max(1, renderedFrames)).toFixed(2)} s/f)\n`);
    }
  },
});
console.log(`ok: ${out} em ${((Date.now() - t0) / 60).toFixed(1)} min`);
