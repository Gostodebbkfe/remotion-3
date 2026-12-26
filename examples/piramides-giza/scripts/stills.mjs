// Renderiza frames específicos como PNG para revisão rápida (um único bundle).
// Uso: node scripts/stills.mjs 0 60 123 ...   -> out/stills/f0000.png ...
// Opcional: SCALE=0.5 (padrão 0.5), STILLS_DIR=out/stills-before,
// CHROMIUM_PATH=/caminho/do/chromium (ambientes onde o download do Remotion não roda).
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";

const frames = process.argv.slice(2).map(Number);
const outDir = path.resolve(process.env.STILLS_DIR ?? "out/stills");
mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
// Porta própria para não colidir com o Studio (3020); ANGLE = GPU para o Three.js.
const port = 3124;
const chromiumOptions = { gl: "swangle" };
const browserExecutable = process.env.CHROMIUM_PATH || undefined;
const composition = await selectComposition({ serveUrl, id: "PiramidesGiza", port, chromiumOptions, browserExecutable });

for (const fr of frames) {
  const frame = Math.min(composition.durationInFrames - 1, fr);
  const output = path.join(outDir, `f${String(frame).padStart(4, "0")}.png`);
  // Sem `port` aqui: o servidor já está em `port` (selectComposition) e reutilizá-lo
  // quebra com "port not available" no 2º frame — deixar o Remotion reusar/escolher outro.
  await renderStill({ serveUrl, composition, frame, output, scale: Number(process.env.SCALE ?? 0.5), chromiumOptions, browserExecutable });
  console.log(output);
}
