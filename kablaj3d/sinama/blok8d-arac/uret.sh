#!/bin/bash
# Yalnız blok 8 düzeltme adayını üretir (sinama/blok8d-aday). uret.mjs çıktı yolu verilmezse CANLI index.html'yi yazar: elle çalıştırma, bunu kullan.
cd "$(dirname "$0")/../.." || exit 1; m=$(md5sum index.html | cut -c1-32); export LALE_CIKTI="sinama/blok8d-aday/index.html"; node uret.mjs 2>&1 | tail -30; k=${PIPESTATUS[0]}
[ "$(md5sum index.html | cut -c1-32)" = "$m" ] && echo canli-ayni || { echo "CANLI DEĞİŞTİ"; exit 2; }; md5sum sinama/blok8d-aday/index.html; exit $k
