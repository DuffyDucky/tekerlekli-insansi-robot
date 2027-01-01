# bash uret.sh: yalnız blok 13 (montaj 13–15 düzeltmesi: bitiş düğmeleri, uzatma boyu) adayını üretir; eski adaylara ve canlı index.html'ye dokunmaz. Elle "node uret.mjs" çalıştırma: çıktı yolu verilmezse canlıyı ezer.
# Kaynakta artık 14. bölüm var: eski blokların uret.sh betikleri yeniden koşulursa kendi adaylarına da girer, KOŞMA.
. "$(dirname "${BASH_SOURCE[0]}")/../blok9-arac/ortak.sh"
export LALE_CIKTI="$KOK/montaj3d/sinama/blok13-aday/index.html"; export LALE_HTML="$LALE_CIKTI"; mkdir -p "$(dirname "$LALE_CIKTI")"
iz() { md5sum "sinama/blok$1-aday/index.html" | cut -c1-32; }; eski() { iz 9; iz 10; iz 11; iz 12; }; e0=$(eski); kapi; node uret.mjs || exit 1
m=$(md5sum index.html | cut -c1-32); [ "$m" = 139d8a6a47522dbda2f5f299ed2e3a55 ] || { echo "CANLI DEĞİŞMİŞ: $m"; exit 2; }
[ "$(eski)" = "$e0" ] || { echo "ESKİ ADAY DEĞİŞMİŞ"; exit 3; }
echo "aday $(iz 13), $(stat -c %s "$LALE_CIKTI") bayt; canlı ve eski adaylar aynı"
