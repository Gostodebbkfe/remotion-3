import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const frames = process.argv.slice(2).map(Number);
const exe = process.env.REMOTION_CHROME || '/tmp/chromium';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const chromiumOptions = {gl: 'swangle'};
const composition = await selectComposition({
  serveUrl,
  id: 'Quiz',
  browserExecutable: exe,
  chromiumOptions,
});
fs.mkdirSync('out/stills', {recursive: true});
for (const frame of frames) {
  const output = `out/stills/f${String(frame).padStart(4, '0')}.png`;
  await renderStill({composition, serveUrl, output, frame, browserExecutable: exe, chromiumOptions});
  console.log('ok', output);
}
