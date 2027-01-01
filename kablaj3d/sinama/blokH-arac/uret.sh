#!/bin/sh
# Ders 17 adayını kendi yoluna üretir (canlıya dokunmaz):  sh sinama/blokH-arac/uret.sh
cd "$(git rev-parse --show-toplevel)/kablaj3d" && LALE_CIKTI="$PWD/sinama/blokH-aday/index.html" node uret.mjs 2>&1 | cut -c1-2500 | grep -v "^kart\|^bağ"
