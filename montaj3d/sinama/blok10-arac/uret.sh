# bash uret.sh: yalnız blok 10 (montaj 12, gövde) adayını üretir; blok 9 adayına ve canlı index.html'ye dokunmaz. Elle "node uret.mjs" çalıştırma: çıktı yolu verilmezse canlıyı ezer.
. "$(dirname "${BASH_SOURCE[0]}")/../blok9-arac/ortak.sh"
export LALE_CIKTI="$KOK/montaj3d/sinama/blok10-aday/index.html"; export LALE_HTML="$LALE_CIKTI"; mkdir -p "$(dirname "$LALE_CIKTI")"
once=$(md5sum sinama/blok9-aday/index.html | cut -c1-32); kapi; node uret.mjs || exit 1
m=$(md5sum index.html | cut -c1-32); [ "$m" = 0ea8ba5e2645c664d663c0eb210b7a8a ] || { echo "CANLI DEĞİŞMİŞ: $m"; exit 2; }
[ "$(md5sum sinama/blok9-aday/index.html | cut -c1-32)" = "$once" ] || { echo "BLOK 9 ADAYI DEĞİŞMİŞ"; exit 3; }
echo "aday $(md5sum "$LALE_CIKTI" | cut -c1-32), $(stat -c %s "$LALE_CIKTI") bayt; canlı ve blok 9 adayı ($once) aynı"
