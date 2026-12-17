#!/usr/bin/env bash
# Preparação do ambiente de produção Remotion neste sandbox.
# Idempotente; executar a partir da raiz do repositório:  bash .tools/setup-env.sh
#
# Contexto da rede deste sandbox: apenas github.com, registry.npmjs.org e pypi.org
# são acessíveis. Por isso:
#   - o download oficial do browser do Remotion (remotion.media) falha -> usamos
#     o Chromium embutido no pacote npm @sparticuz/chromium;
#   - fonts.gstatic.com é bloqueado -> espelho local em .tools/gstatic-server.mjs;
#   - apt (deb.debian.org) é bloqueado -> ffmpeg/ffprobe vêm do npm.
# Nenhum serviço pago é usado. O TTS (edge-tts) está apenas INSTALADO como
# alternativa gratuita — não executar narração sem autorização explícita.
set -euo pipefail
cd "$(dirname "$0")/.."   # raiz do repositório

echo "== 1/6 Bibliotecas Python (scripts/ de áudio e imagem) =="
pip3 install --user --break-system-packages numpy scipy soundfile pillow edge-tts

echo "== 2/6 Ferramentas npm (.tools): ffmpeg, ffprobe, Chromium e fontes =="
cd .tools
[ -f package.json ] || echo '{"name":"tools","private":true}' > package.json
npm install --no-audit --no-fund \
  @ffmpeg-installer/ffmpeg @ffprobe-installer/ffprobe \
  @sparticuz/chromium @fontsource-variable/montserrat
FF=$(node -e "console.log(require('@ffmpeg-installer/ffmpeg').path)")
FP=$(node -e "console.log(require('@ffprobe-installer/ffprobe').path)")
if [ ! -x /usr/local/bin/ffmpeg ] || [ "$(readlink -f /usr/local/bin/ffmpeg 2>/dev/null)" != "$FF" ]; then
  sudo ln -sf "$FF" /usr/local/bin/ffmpeg
  sudo ln -sf "$FP" /usr/local/bin/ffprobe
fi

cd ..   # volta para a raiz (o passo 2 entrou em .tools/)

echo "== 3/6 Extração do Chromium =="
if [ ! -x /tmp/chromium ]; then
  node --input-type=module -e "
import { inflate } from 'file:///home/user/remotion-3/.tools/node_modules/@sparticuz/chromium/build/lambdafs.js';
const bin = 'file:///home/user/remotion-3/.tools/node_modules/@sparticuz/chromium/bin/';
await inflate(new URL('chromium.br', bin).pathname);
await inflate(new URL('fonts.tar.br', bin).pathname);
await inflate(new URL('swiftshader.tar.br', bin).pathname);
try { await inflate(new URL('al2023.tar.br', bin).pathname); } catch {}
"
fi

echo "== 4/6 Wrapper chromium-remotion (GL + espelho de fontes) =="
sudo tee /usr/local/bin/chromium-remotion >/dev/null <<'WRAPPER'
#!/bin/bash
set -e
if [ ! -x /tmp/chromium ]; then
  (cd /home/user/remotion-3/.tools && node --input-type=module -e "
import { inflate } from 'file:///home/user/remotion-3/.tools/node_modules/@sparticuz/chromium/build/lambdafs.js';
const bin = 'file:///home/user/remotion-3/.tools/node_modules/@sparticuz/chromium/bin/';
await inflate(new URL('chromium.br', bin).pathname);
await inflate(new URL('fonts.tar.br', bin).pathname);
await inflate(new URL('swiftshader.tar.br', bin).pathname);
try { await inflate(new URL('al2023.tar.br', bin).pathname); } catch {}
")
fi
export LD_LIBRARY_PATH="/tmp/al2023/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
export FONTCONFIG_PATH="${FONTCONFIG_PATH:-/tmp/fonts}"
RULES="--host-resolver-rules=MAP fonts.gstatic.com 127.0.0.1:8443,MAP fonts.googleapis.com 127.0.0.1:8443"
exec /tmp/chromium "$RULES" --ignore-certificate-errors "$@" "$RULES" --ignore-certificate-errors
WRAPPER
sudo chmod +x /usr/local/bin/chromium-remotion

echo "== 5/6 Espelho local de fonts.gstatic.com =="
if [ ! -f .tools/gstatic.crt ]; then
  openssl req -x509 -newkey rsa:2048 -nodes -keyout .tools/gstatic.key -out .tools/gstatic.crt -days 3650 \
    -subj "/CN=fonts.gstatic.com" \
    -addext "subjectAltName=DNS:fonts.gstatic.com,DNS:fonts.googleapis.com"
fi
mkdir -p .tools/gstatic-mirror/s/montserrat/v31
cp -f .tools/node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2 \
      .tools/gstatic-mirror/s/montserrat/v31/JTUSjIg1_i6t8kCHKm459Wlhyw.woff2
cp -f .tools/node_modules/@fontsource-variable/montserrat/files/montserrat-latin-ext-wght-normal.woff2 \
      .tools/gstatic-mirror/s/montserrat/v31/JTUSjIg1_i6t8kCHKm459Wdhyzbi.woff2
if ! curl -sk -o /dev/null https://127.0.0.1:8443/ 2>/dev/null; then
  nohup node .tools/gstatic-server.mjs >/tmp/gstatic-server.log 2>&1 &
  echo "espelho iniciado (PID $!)"
fi

echo "== 6/6 TTS offline: Piper + voz pt_BR-faber-medium =="
# edge-tts está autorizado mas a rede bloqueia speech.platform.bing.com;
# Piper roda 100% local. 'onnx' é exigido pelos alinhamentos fonema->áudio.
pip3 install --user --break-system-packages piper-tts onnx
VOICES=.tools/piper-voices/pt_BR-faber-medium
mkdir -p "$VOICES"
# Modelo original do rhasspy/piper-voices, obtido de espelho Git sem LFS.
# Verificação de proveniência: sha256 == oid oficial do LFS (63.201.294 B).
curl -sL -H "Accept: application/vnd.github.raw" \
  "https://api.github.com/repos/TiagoCarvalho-true/mini-jarvis/git/blobs/b16cf2ec39d5bf9bc11514a6a355e9773664b663" \
  -o "$VOICES/pt_BR-faber-medium.onnx"
# Config idêntico ao do espelho HuggingFace (blob b0206c81...)
curl -sL -H "Accept: application/vnd.github.raw" \
  "https://api.github.com/repos/smseagle/piper-voices/git/blobs/b0206c81d70e6e4468b94d36491b4c17fac531b7" \
  -o "$VOICES/pt_BR-faber-medium.onnx.json"
echo "858555e3a064209c57088fe6bd70c4c3dc54d03eaa00c45d5ecaf43a33f95aa7  $VOICES/pt_BR-faber-medium.onnx" | sha256sum -c -

echo "== Projeto de exemplo =="
(cd examples/poco-artesiano && npm install --no-audit --no-fund)

echo
echo "Concluído. Comandos principais:"
echo "  cd examples/poco-artesiano"
echo "  npx remotion studio --port 3020 --no-open --browser-executable /usr/local/bin/chromium-remotion"
echo "  npx remotion still PocoArtesiano out/frame.png --frame=0 --gl=swangle --browser-executable /usr/local/bin/chromium-remotion"
echo "  npx remotion render PocoArtesiano out/video-raw.mp4 --gl=swangle --concurrency=2 --crf=17 --browser-executable /usr/local/bin/chromium-remotion"
echo "  python3 scripts/voiceover_piper.py --lines scripts/narration.json   # narração offline (padrão ≈155 wpm)"
echo "  (neste sandbox sem GPU use --gl=swangle; o --gl=angle do remotion.config.ts exige GPU real)"
