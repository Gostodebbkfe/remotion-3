#!/bin/bash
source scripts/chromium-env.sh
for spec in "00:0:399" "01:400:799" "02:800:1199" "03:1200:1599" "04L:1592:1999" "05L:1992:2399" "06L:2392:2699"; do
  N="${spec%%:*}"; R="${spec#*:}"; A="${R%%:*}"; B="${R##*:}"
  if [ -f "out/chunk-$N.mp4" ] && [ -n "$SKIP_EXISTING" ]; then echo "CHUNK $N skip"; continue; fi
  echo "CHUNK $N start $(date +%s)"
  HOME=/home/user timeout 1780 node scripts/render.mjs "out/chunk-$N.mp4" --frames=$A-$B --concurrency=1 --preset=veryfast >/dev/null 2>&1
  echo "CHUNK $N end $(date +%s) rc=$? size=$(stat -c%s out/chunk-$N.mp4 2>/dev/null)"
done
echo "ALL DONE"
