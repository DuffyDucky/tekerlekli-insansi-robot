# bash uret.sh: yalnız blok 7 adayını üretir. uret.mjs çıktı yolu verilmezse CANLI index.html'yi yazar (25.12 12:10'da bir kez oldu): elle "node uret.mjs" çalıştırma, bunu kullan.
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
[ "$ZORLA" = 1 ] || { echo "blok7-aday 26.12'de canlıya geçti (0ea8ba5e…), donduruldu; yeni blok için yeni klasör aç"; exit 3; }
cd "$KOK/montaj3d" || exit 1; export LALE_CIKTI="sinama/blok7-aday/index.html"; node uret.mjs; m=$(md5sum index.html | cut -c1-32); [ "$m" = 0ea8ba5e2645c664d663c0eb210b7a8a ] || { echo "CANLI DEĞİŞMİŞ: $m"; exit 2; }
