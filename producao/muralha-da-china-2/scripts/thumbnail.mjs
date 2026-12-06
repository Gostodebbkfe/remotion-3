// Renderiza a capa (thumbnail) do Short em resolução total: out/muralha-da-obra-thumbnail.png (1080×1920).
// Rode a partir da raiz do projeto Remotion, depois de `source scripts/chromium-env.sh`:
//   node scripts/thumbnail.mjs                 -> quadro padrão da composição (Root.tsx, THUMB_FRAME)
//   FRAME=2340 node scripts/thumbnail.mjs      -> outro quadro do vídeo como fundo
//   OUT=out/capa-teste.png SCALE=0.5 node scripts/thumbnail.mjs
import { bundle } from "@remotion/bundler";
import { getCompositions, renderStill } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";

const COMP = process.env.COMP ?? "Thumbnail";
const SCALE = Number(process.env.SCALE ?? 1);
const output = path.resolve(process.env.OUT ?? "out/muralha-da-obra-thumbnail.png");
mkdirSync(path.dirname(output), { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve(process.env.ENTRY ?? "src/index.ts") });
const chromiumOptions = { gl: process.env.GL ?? "swangle" };
const browserExecutable = process.env.BROWSER ?? null;
// inputProps precisa ser o MESMO em getCompositions e renderStill, senão o Remotion ignora o quadro alternativo.
const inputProps = process.env.FRAME ? { frame: Number(process.env.FRAME) } : undefined;
const comps = await getCompositions(serveUrl, { chromiumOptions, browserExecutable, inputProps });
const composition = comps.find((c) => c.id === COMP);
if (!composition) throw new Error(`Composição não encontrada: ${COMP}`);

await renderStill({ serveUrl, composition, frame: 0, output, scale: SCALE, inputProps, chromiumOptions, browserExecutable });
console.log(output);
