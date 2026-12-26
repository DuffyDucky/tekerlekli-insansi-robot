#!/bin/bash
# Yalnız blok 8 adayını üretir. uret.mjs çıktı yolu verilmezse CANLI index.html'yi yazar: elle "node uret.mjs" çalıştırma, bunu kullan.
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
cd "$KOK/kablaj3d" || exit 1; export LALE_CIKTI="$(pwd -W)/sinama/blok8-aday/index.html"; node uret.mjs 2>&1 | tail -30; k=${PIPESTATUS[0]}
[ "$(md5sum index.html | cut -c1-32)" = c77a5246afc3a07e61f5bad9de8d6072 ] && echo canli-ayni || { echo "CANLI DEĞİŞTİ"; exit 2; }; md5sum sinama/blok8-aday/index.html; exit $k
