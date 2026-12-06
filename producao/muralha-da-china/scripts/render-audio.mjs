// Renderiza SÓ a mixagem de áudio (narração + trilha + efeitos) em WAV — para conferir/reajustar o som
// sem re-renderizar o vídeo. Uso (na raiz do projeto): node scripts/render-audio.mjs out/audio-mix.wav
// Depois: ffmpeg -i out/video-sem-audio-ou-raw.mp4 -i out/audio-mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k out/mux.mp4
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";

const out = process.argv[2] ?? "out/audio-mix.wav";
mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const chromiumOptions = { gl: process.env.GL ?? "swangle" };
const browserExecutable = process.env.BROWSER ?? null;
const composition = await selectComposition({ serveUrl, id: "MuralhaNoiteShort", chromiumOptions, browserExecutable });
const t0 = Date.now();
await renderMedia({
  serveUrl,
  composition,
  codec: "wav",
  outputLocation: path.resolve(out),
  chromiumOptions,
  browserExecutable,
  concurrency: 1,
  audioCodec: "pcm-16",
  onProgress: ({ renderedFrames }) => {
    if (renderedFrames % 300 === 0) process.stdout.write(`[${renderedFrames}/${composition.durationInFrames}] ${((Date.now() - t0) / 1000).toFixed(0)}s\n`);
  },
});
console.log(`áudio: ${out} em ${((Date.now() - t0) / 1000).toFixed(0)}s`);
