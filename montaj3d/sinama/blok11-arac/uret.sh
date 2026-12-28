# bash uret.sh: yalnız blok 11 (montaj 13, göğüs ve omuz) adayını üretir; blok 9 ve 10 adaylarına ve canlı index.html'ye dokunmaz. Elle "node uret.mjs" çalıştırma: çıktı yolu verilmezse canlıyı ezer.
# Kaynakta artık 13. bölüm var: blok10-arac/uret.sh yeniden koşulursa blok 10 adayına da 13 girer, KOŞMA.
. "$(dirname "${BASH_SOURCE[0]}")/../blok9-arac/ortak.sh"
export LALE_CIKTI="$KOK/montaj3d/sinama/blok11-aday/index.html"; export LALE_HTML="$LALE_CIKTI"; mkdir -p "$(dirname "$LALE_CIKTI")"
iz() { md5sum "sinama/blok$1-aday/index.html" | cut -c1-32; }; b9=$(iz 9); b10=$(iz 10); kapi; node uret.mjs || exit 1
m=$(md5sum index.html | cut -c1-32); [ "$m" = 0ea8ba5e2645c664d663c0eb210b7a8a ] || { echo "CANLI DEĞİŞMİŞ: $m"; exit 2; }
[ "$(iz 9)" = "$b9" ] && [ "$(iz 10)" = "$b10" ] || { echo "ESKİ ADAY DEĞİŞMİŞ"; exit 3; }
echo "aday $(iz 11), $(stat -c %s "$LALE_CIKTI") bayt; canlı aynı, blok 9 ($b9) ve blok 10 ($b10) adayları aynı"
