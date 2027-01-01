#!/bin/bash
# bash sirala.sh [aşama ...] | ozet [aşama ...] : ders 17'nin tarayıcı turu. Betikler ve kaldığı yerden sürme blok F'nin (blokF-arac/sirala.sh), aday blok H; günlükler eşitlenen klasörün dışında ($LALE_BLOKH_G).
#   bak     her iş ve 201 okuma satırı, dört boyda: kadraj, panel, sınır dışı cevap (bak.cjs)     fare goster  dört boyda    klavye yarim  üç boyda
#   uc      ders 4, 8, 9 (cümlesi değişenler): fare, yarim     eski  ders 1–16 "Bana göster" ile baştan sona (ortak dosyalara dokunuldu)     harita
# Ders 17'nin okuma satırlarını oku-once.js cevaplar (gerçek düğme ve kutu, robot modu).
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; cd "$D/../.."; export HTML=sinama/blokH-aday/index.html KOS="$D/kos.sh" ON="$D/oku-once.js" GUNLUK="${LALE_BLOKH_G:-$(cygpath -m "$LOCALAPPDATA")/Temp/lale-blokH}"; mkdir -p "$GUNLUK"; IMZA=$(md5sum < $HTML | cut -c1-8)
F=sinama/blokF-arac/sirala.sh; oz=; [ "$1" = ozet ] && { F=sinama/blokF-arac/ozet.sh; oz=1; shift; }; [ $# = 0 ] && set -- bak goster fare klavye yarim uc harita eski; B4="1280x720 1254x627 1366x650 1870x861"; DL(){ node --input-type=module -e "const {DERSLER}=await import('./src/dersler/dizin.js');console.log(DERSLER.filter(d=>d.no<17).map(d=>d.kimlik).join(' '))"; }; son=0
for a in "$@"; do case $a in
  bak) for b in $B4; do O="$GUNLUK/n-bak-$b.txt"; if [ -z "$oz" ] && ! grep -q "^ADAY $IMZA" "$O" 2>/dev/null; then echo "ADAY $IMZA" > "$O"; for p in "0|9" "9|20" "20|33"; do ON= BOY=$b SN=400 bash "$KOS" ilk-enerji sinama/blokH-arac/bak.cjs "ilk-enerji|$p" >> "$O" 2>&1; [ $? = 9 ] && { rm -f "$O"; exit 9; }; done; fi
       s=$(grep -c "KUSUR 0, durduğu adım no \(9\|20\|33\)$" "$O" 2>/dev/null); h=$(grep -c "sayfa hatası \[\] konsol hatası 0" "$O" 2>/dev/null); [ "$s$h" = 33 ] && grep -q "^ADAY $IMZA" "$O" && echo "bak $b temiz" || { echo "SORUN bak $b ($s/3, hatasız $h/3)"; son=1; }; done;;
  fare|goster) BOYLAR="$B4" DERSLER=ilk-enerji bash $F $a; k=$?;; uc) for t in fare yarim; do BOYLAR=1280x720 DERSLER="donusturucu ana-hat role-acil-stop" bash $F $t; k=$?; [ $k = 9 ] && exit 9; done;;
  harita) bash $F harita; k=$?;; eski) BOYLAR=1280x720 DERSLER="$(DL)" bash $F goster; k=$?;; *) DERSLER=ilk-enerji bash $F $a; k=$?;; esac; [ "${k:-0}" = 8 ] || [ "${k:-0}" = 9 ] && exit $k; [ "${k:-0}" = 0 ] || son=1; k=0; done; exit $son
