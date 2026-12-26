# bash uret.sh: yalnız blok 5 adayını üretir. uret.mjs çıktı yolu verilmezse CANLI index.html'yi yazar (25.12 12:10'da bir kez oldu): elle "node uret.mjs" çalıştırma, bunu kullan.
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
cd "$KOK/montaj3d" || exit 1; export LALE_CIKTI="sinama/blok5-aday/index.html"; node uret.mjs; m=$(md5sum index.html | cut -c1-32); [ "$m" = c3702ee9dc105735ba6776b5d4de1a28 ] || { echo "CANLI DEĞİŞMİŞ: $m"; exit 2; }
