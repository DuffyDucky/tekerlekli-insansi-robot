# bash uret.sh: yalnız blok 12 (montaj 14–16) adayını üretir; eski adaylara ve canlı index.html'ye dokunmaz. Elle "node uret.mjs" çalıştırma: çıktı yolu verilmezse canlıyı ezer.
# Kaynakta artık 14. bölüm var: blok9, blok10 ve blok11 uret.sh yeniden koşulursa o adaylara da girer, KOŞMA.
. "$(dirname "${BASH_SOURCE[0]}")/../blok9-arac/ortak.sh"
export LALE_CIKTI="$KOK/montaj3d/sinama/blok12-aday/index.html"; export LALE_HTML="$LALE_CIKTI"; mkdir -p "$(dirname "$LALE_CIKTI")"
iz() { md5sum "sinama/blok$1-aday/index.html" | cut -c1-32; }; eski() { iz 9; iz 10; iz 11; }; e0=$(eski); kapi; node uret.mjs || exit 1
m=$(md5sum index.html | cut -c1-32); [ "$m" = 8ed8bd2d52ee9149fa937809d2a3e21a ] || { echo "CANLI DEĞİŞMİŞ: $m"; exit 2; }
[ "$(eski)" = "$e0" ] || { echo "ESKİ ADAY DEĞİŞMİŞ"; exit 3; }
echo "aday $(iz 12), $(stat -c %s "$LALE_CIKTI") bayt; canlı ve eski adaylar aynı"
