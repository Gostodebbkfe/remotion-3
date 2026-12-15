#!/bin/bash
source scripts/chromium-env.sh
for spec in "02:800:1199" "03:1200:1599" "05L:1992:2399" "06L:2392:2699"; do
  N="${spec%%:*}"; R="${spec#*:}"; A="${R%%:*}"; B="${R##*:}"
  echo "CHUNK $N start $(date +%s)"
  HOME=/home/user timeout 1780 node scripts/render.mjs "out/chunk-$N.mp4" --comp=MachuShort8 --frames=$A-$B --concurrency=1 --preset=veryfast >/dev/null 2>&1
  echo "CHUNK $N end $(date +%s) rc=$? size=$(stat -c%s out/chunk-$N.mp4 2>/dev/null)"
done
echo "FIX DONE"
