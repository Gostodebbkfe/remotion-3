#!/usr/bin/env bash
# Renderiza uma faixa A..B em dois segmentos com 2 quadros de sobreposição e concatena
# descartando os 2 primeiros quadros do 2º segmento (artefato de mount do browser).
# Uso: bash scripts/render-split.sh OUT A B MID
set -euo pipefail
OUT=$1; A=$2; B=$3; MID=$4
cd "$(dirname "$0")/.."
source scripts/chromium-env.sh
T1=out/.split1.mp4; T2=out/.split2.mp4
HOME=/home/user node scripts/render.mjs "$T1" --frames=$A-$MID --concurrency=1 --preset=veryfast
HOME=/home/user node scripts/render.mjs "$T2" --frames=$((MID-1))-$B --concurrency=1 --preset=veryfast
ffmpeg -y -hide_banner -loglevel error -i "$T1" -i "$T2" \
  -filter_complex "[1:v]trim=start_frame=2,setpts=PTS-STARTPTS[v1];[1:a]atrim=start=0.0666667,asetpts=PTS-STARTPTS[a1];[0:v][0:a][v1][a1]concat=n=2:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -r 30 "$OUT"
rm -f "$T1" "$T2"
echo "ok: $OUT"
