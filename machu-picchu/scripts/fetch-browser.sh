#!/usr/bin/env bash
# Baixa um Chromium utilizável pelo Remotion quando o download padrão
# (storage.googleapis.com) está inacessível: usa o pacote npm
# @sparticuz/chromium@138.0.2 (registro npm), extrai o binário, as libs
# AL2023 (libnss3/libnspr4/...) e o SwiftShader — este ÚLTIMO ao lado do
# executável, onde o Chrome o procura (libGLESv2.so etc.).
#
# Uso:  bash scripts/fetch-browser.sh
# Depois renderize com:
#   export REMOTION_BROWSER_EXECUTABLE="$PWD/.chrome/out/chromium"
#   export LD_LIBRARY_PATH="$PWD/.chrome/out/al2023/lib:$PWD/.chrome/out/swiftshader:$PWD/.chrome/out"
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .chrome/pkg .chrome/out
cd .chrome/pkg
[ -f package.json ] || npm init -y >/dev/null 2>&1
npm install --ignore-scripts @sparticuz/chromium@138.0.2
cd ../..
node -e '
const {createReadStream,createWriteStream,mkdirSync}=require("fs");
const {createBrotliDecompress}=require("zlib");
const {join}=require("path");
const bin=join(process.cwd(),".chrome/pkg/node_modules/@sparticuz/chromium/bin");
const out=join(process.cwd(),".chrome/out");
mkdirSync(out,{recursive:true});
async function d(src,dest){await new Promise((res,rej)=>{const s=createReadStream(src).pipe(createBrotliDecompress()).pipe(createWriteStream(dest));s.on("finish",res);s.on("error",rej);});}
(async()=>{
  await d(join(bin,"chromium.br"), join(out,"chromium"));
  await d(join(bin,"al2023.tar.br"), join(out,"al2023.tar"));
  await d(join(bin,"swiftshader.tar.br"), join(out,"swiftshader.tar"));
  await d(join(bin,"fonts.tar.br"), join(out,"fonts.tar"));
})();
'
chmod +x .chrome/out/chromium
mkdir -p .chrome/out/al2023 .chrome/out/swiftshader .chrome/out/fonts
tar xf .chrome/out/al2023.tar -C .chrome/out/al2023
tar xf .chrome/out/swiftshader.tar -C .chrome/out/swiftshader
tar xf .chrome/out/fonts.tar -C .chrome/out/fonts || true
cp .chrome/out/swiftshader/*.so* .chrome/out/swiftshader/*.json .chrome/out/ 2>/dev/null || true
echo "Chromium pronto em .chrome/out/chromium"
echo "Exporte REMOTION_BROWSER_EXECUTABLE e LD_LIBRARY_PATH (ver cabeçalho do script)."
