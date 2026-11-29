#!/usr/bin/env bash
# Build completo do vídeo no sandbox (sem o Chrome do Remotion):
#   1) reempacota o preview e sobe o servidor
#   2) renderiza os 300 frames por CDP
#   3) mixa o áudio e monta o MP4 com loudnorm
# Uso: bash scripts/build.sh
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== 1/3 bundle + servidor =="
pkill -f serve-bundle.mjs 2>/dev/null || true
PORT=3999 COMP=Boxer10s node scripts/serve-bundle.mjs > /tmp/serve.log 2>&1 &
SERVE_PID=$!
trap 'kill $SERVE_PID 2>/dev/null || true' EXIT
for i in $(seq 1 60); do grep -q "\[serve\]" /tmp/serve.log && break; sleep 2; done
grep "\[serve\]" /tmp/serve.log

echo "== 2/3 frames =="
rm -rf out/frames
BUNDLE_URL=http://127.0.0.1:3999 node scripts/render-frames.mjs Boxer10s out/frames --step 1

echo "== 3/3 áudio + MP4 =="
python3 scripts/mix_audio.py
python3 scripts/mux.py
