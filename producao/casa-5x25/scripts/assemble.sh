#!/usr/bin/env bash
# Monta out/machu-raw.mp4 a partir dos chunks. Os chunks 04L/05L/06L são renderizados com
# LEAD-IN de 8 quadros (--frames=1592-1999 / 1992-2399 / 2392-2699): os 2 primeiros frames de
# qualquer render por faixa nascem com estado de mount errado (pose/instanced do fim da cena),
# então o lead-in é descartado aqui com trim/atrim (8 frames = 0.266667 s de áudio).
# Uso: bash scripts/assemble.sh   (a partir de producao/machu-picchu)
set -euo pipefail
T=0.266667
ffmpeg -y -hide_banner -loglevel error \
  -i out/chunk-00.mp4 -i out/chunk-01.mp4 -i out/chunk-02.mp4 -i out/chunk-03.mp4 \
  -i out/chunk-04L.mp4 -i out/chunk-05L.mp4 -i out/chunk-06L.mp4 \
  -filter_complex "[4:v]trim=start_frame=8,setpts=PTS-STARTPTS[v4];[4:a]atrim=start=${T},asetpts=PTS-STARTPTS[a4];[5:v]trim=start_frame=8,setpts=PTS-STARTPTS[v5];[5:a]atrim=start=${T},asetpts=PTS-STARTPTS[a5];[6:v]trim=start_frame=8,setpts=PTS-STARTPTS[v6];[6:a]atrim=start=${T},asetpts=PTS-STARTPTS[a6];[0:v][0:a][1:v][1:a][2:v][2:a][3:v][3:a][v4][a4][v5][a5][v6][a6]concat=n=7:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -r 30 \
  out/machu-raw.mp4
echo "ok: out/machu-raw.mp4"
