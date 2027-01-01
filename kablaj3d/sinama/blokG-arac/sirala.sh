#!/bin/bash
# bash sirala.sh [aşama ...] | ozet [aşama ...] : ders 16'nın tarayıcı turu. Aşamalar ve betikler blok F'ninkiler (blokF-arac/sirala.sh), aday blok G; günlükler $LALE_BLOKG_G altında (eşitlenen klasörün dışında).
# Ders 16 bütün aşamalarda; "eski" aşaması ders 1–15'i göster ile baştan sona koşar (ortak dosyalara dokunuldu: dizin, ana, modeller/dizin).
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; cd "$D/../.."; export HTML=sinama/blokG-aday/index.html KOS="$D/kos.sh" GUNLUK="${LALE_BLOKG_G:-$(cygpath -m "$LOCALAPPDATA")/Temp/lale-blokG}"; mkdir -p "$GUNLUK"
F=sinama/blokF-arac/sirala.sh; [ "$1" = ozet ] && { F=sinama/blokF-arac/ozet.sh; shift; }; [ $# = 0 ] && set -- kare etiket fare goster klavye yarim harita eski
for a in "$@"; do case $a in harita) bash $F harita;; eski) BOYLAR=1280x720 DERSLER="$(node --input-type=module -e "const {DERSLER}=await import('./src/dersler/dizin.js');console.log(DERSLER.filter(d=>d.no<16).map(d=>d.kimlik).join(' '))")" bash $F goster;; *) DERSLER=kollar bash $F $a;; esac; k=$?; [ $k = 8 ] || [ $k = 9 ] && exit $k; done; exit 0
