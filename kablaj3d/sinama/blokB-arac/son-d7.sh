#!/bin/bash
D="$(cd "$(dirname "$0")" && pwd)"; cd "$D/../arac"; H=../cikti/d7.html
k(){ BOY=$1 SN=400 SURE=430000 BEKLE=60000 node kos.cjs $H#elektronik-kati $2.cjs "$3" > $D/n-$1-$2.txt 2>&1; echo "çıkış $?" >> $D/n-$1-$2.txt; sleep 1; }
for a in f klavye acemi; do k 1280x720 $a "elektronik-kati|0|30|400"; done
for b in 1280x720 1254x627 1366x650 1870x861; do for a in kirpik etiket gor4 ortu alet-ekran; do k $b $a "elektronik-kati|0|30"; done; done
k 1280x720 piksel "elektronik-kati|0|30"
k 1280x720 soz-halka "elektronik-kati|0|30"
echo SON > $D/n-son.txt
