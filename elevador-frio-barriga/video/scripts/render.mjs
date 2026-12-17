// Renderiza o MP4 completo (ou intervalo FRAME_RANGE=0-674) usando Chromium empacotado + ANGLE/SwiftShader.
// Uso: node scripts/render.mjs [out/arco-iris-inalcancavel-raw.mp4]
// Variáveis opcionais: CONCURRENCY=2 CRF=17 CODEC=h264 IMG_FMT=jpeg JPEG_Q=92 SCALE=1 MUTED=0 X264_PRESET=medium FRAME_RANGE=a-b
import { bundle } from "@remotion/bundler";
import { getCompositions, renderMedia } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { CHROMIUM_OPTIONS, ensureChromium } from "./browser.mjs";

const outPath = path.resolve(process.argv[2] ?? "out/como-funciona-microondas-raw.mp4");
mkdirSync(path.dirname(outPath), { recursive: true });

const browserExecutable = await ensureChromium();
const reuseBundle = process.env.SERVE_URL;
const serveUrl =
  reuseBundle ||
  (console.log("Bundling..."),
  await bundle({
    entryPoint: path.resolve("src/index.ts"),
    outDir: process.env.BUNDLE_DIR ? path.resolve(process.env.BUNDLE_DIR) : undefined,
  }));

const concurrency = Number(process.env.CONCURRENCY ?? 2);
const crf = Number(process.env.CRF ?? 17);
const codec = process.env.CODEC ?? "h264";
const imageFormat = process.env.IMG_FMT ?? "jpeg";
const jpegQuality = Number(process.env.JPEG_Q ?? 92);
const scale = Number(process.env.SCALE ?? 1);
const muted = process.env.MUTED === "1";
const x264Preset = process.env.X264_PRESET ?? "medium";

let frameRange;
if (process.env.FRAME_RANGE) {
  const [a, b] = process.env.FRAME_RANGE.split("-").map(Number);
  frameRange = [a, b];
}

const comps = await getCompositions(serveUrl, {
  browserExecutable,
  chromiumOptions: CHROMIUM_OPTIONS,
  timeoutInMilliseconds: 120000,
});
const composition = comps.find((c) => c.id === (process.env.COMP ?? "ComoFuncionaMicroondas")) ?? comps[0];
const rangeStr = frameRange ? ` [${frameRange[0]}..${frameRange[1]}]` : "";
console.log(
  `Rendering ${composition.id} (${composition.width * scale}x${composition.height * scale} @ ${composition.fps}fps${rangeStr}, muted=${muted}) -> ${outPath}`,
);

let lastPct = -1;
const t0 = Date.now();
await renderMedia({
  composition,
  serveUrl,
  codec,
  outputLocation: outPath,
  crf: codec === "h264" ? crf : undefined,
  x264Preset: codec === "h264" ? x264Preset : undefined,
  audioBitrate: codec === "h264" && !muted ? "320k" : undefined,
  muted,
  scale,
  imageFormat,
  jpegQuality: imageFormat === "jpeg" ? jpegQuality : undefined,
  concurrency,
  browserExecutable,
  chromiumOptions: CHROMIUM_OPTIONS,
  frameRange,
  overwrite: true,
  timeoutInMilliseconds: 180000,
  onProgress: ({ progress, renderedFrames, encodedFrames }) => {
    const pct = Math.floor(progress * 100);
    if (pct >= lastPct + 10 || pct === 100) {
      lastPct = pct;
      const el = ((Date.now() - t0) / 1000).toFixed(0);
      console.log(`[${el}s] ${pct}% (rendered=${renderedFrames}, encoded=${encodedFrames})`);
    }
  },
});
console.log(`Done in ${((Date.now() - t0) / 1000).toFixed(1)}s -> ${outPath}`);
