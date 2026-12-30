/**
 * Prepara um Chromium portátil para o Remotion neste sandbox (sem apt/rede Google).
 *
 *  - baixa @sparticuz/chromium (binário headless dentro do pacote npm)
 *  - extrai /tmp/chromium
 *  - extrai as libs NSS/NSPR (al2023.tar.br) para /tmp/albase/lib
 *
 * Uso:
 *   node scripts/setup-browser.mjs
 *   LD_LIBRARY_PATH=/tmp/albase/lib:/tmp npx remotion render Quiz out/video.mp4
 */
import fs from 'node:fs';
import zlib from 'node:zlib';
import {execFileSync} from 'node:child_process';

const root = new URL('../', import.meta.url).pathname;
const pkg = `${root}node_modules/@sparticuz/chromium/bin`;

if (!fs.existsSync(pkg)) {
  console.error('Rode `npm i -D @sparticuz/chromium` antes.');
  process.exit(1);
}

process.env.AWS_LAMBDA_FUNCTION_NAME = ''; // força extração em /tmp
const {default: chromium} = await import('@sparticuz/chromium');
const exe = await chromium.executablePath();
console.log('chromium:', exe);

const tar = '/tmp/albase.tar';
fs.writeFileSync(
  tar,
  zlib.brotliDecompressSync(fs.readFileSync(`${pkg}/al2023.tar.br`)),
);
fs.mkdirSync('/tmp/albase', {recursive: true});
execFileSync('tar', ['-xf', tar, '-C', '/tmp/albase']);

fs.mkdirSync(`${root}out`, {recursive: true});
fs.writeFileSync(`${root}out/chromium-path.txt`, exe);
console.log('libs NSS em /tmp/albase/lib — exporte LD_LIBRARY_PATH=/tmp/albase/lib:/tmp');
