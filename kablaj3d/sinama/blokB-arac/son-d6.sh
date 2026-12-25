#!/bin/bash
# ders 6 son tarayıcı takımı. Scratchpad’de <kök>/ders6/ içinden koşar: araçlar <kök>/arac/, aday <kök>/cikti/d6.html, kayıt ders6/n-<boy>-<araç>.txt
cd "$(dirname "$0")/../arac"; H=../cikti/d6.html
k(){ BOY=$1 SN=400 SURE=${4:-430000} BEKLE=60000 node kos.cjs $H#kart-yapimi $2.cjs "$3" > ../ders6/n-$1-$2.txt 2>&1; echo "çıkış $?" >> ../ders6/n-$1-$2.txt; sleep 1; }
for b in 1280x720 1254x627 1366x650 1870x861; do for a in kirpik etiket gor4 ortu alet-ekran; do k $b $a "kart-yapimi|0|28"; done; done
k 1280x720 piksel "kart-yapimi|0|28"
for a in f klavye acemi; do k 1280x720 $a "kart-yapimi|0|28|400"; done
e(){ HIZ=3 BOY=1280x720 SURE=430000 BEKLE=60000 node kos.cjs $H#$1 f.cjs "$1|0|60|400" > ../ders6/n-eski-$1.txt 2>&1; sleep 1; }
for d in tezgah-ayari arka-sag donusturucu; do e $d; done
k 1280x720 soz-halka "kart-yapimi|0|28" 900000
echo SON > ../ders6/n-son.txt
