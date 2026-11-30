// Renderiza stills de frames específicos: node scripts/stills.mjs 0 60 123 ...
import {bundle} from "@remotion/bundler";
import {renderStill, selectComposition} from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const COMP = process.env.COMP ?? "Natal2025";
const frames = process.argv.slice(2).map(Number);
const outDir = path.resolve("out/stills");
fs.mkdirSync(outDir, {recursive: true});

const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  onProgress: () => {},
});

const browserExecutable = process.env.BROWSER ?? "/tmp/chromium";
const chromiumOptions = {gl: "swangle"};

const composition = await selectComposition({serveUrl, id: COMP, browserExecutable, chromiumOptions});

for (const frame of frames) {
  const output = path.join(outDir, `f${String(frame).padStart(4, "0")}.png`);
  await renderStill({
    composition,
    serveUrl,
    frame,
    output,
    browserExecutable,
    chromiumOptions,
    imageFormat: "png",
  });
  console.log("ok", output);
}
