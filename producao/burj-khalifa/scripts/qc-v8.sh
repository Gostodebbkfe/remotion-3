#!/bin/bash
# QC v8: motion-scan (saltos >26 / trechos mortos >=45q), flicker por janela, áudio (pause + loudness)
source scripts/chromium-env.sh
echo "== motion-scan =="
HOME=/home/user python3 scripts/motion-scan.py out/machu.mp4 2>/dev/null | tail -6
echo "== flicker por janela (pares A->B->A, soma RGB>48) =="
for W in 150 420 760 1120 1450 1800 2150 2450; do
  echo -n "janela $W: "
  HOME=/home/user python3 scripts/flicker-probe.py out/machu.mp4 $W $((W+3)) 2>/dev/null | tr '\n' ' ' | tail -c 220
  echo
done
echo "== audio =="
HOME=/home/user python3 scripts/audiocheck.py out/machu.mp4 2>/dev/null | tail -10
