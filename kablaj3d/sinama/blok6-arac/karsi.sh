#!/bin/bash
# ders 1–7'de kırpık etiket çıkan dersleri canlı index.html ile karşılaştırır (soz.sh bitince)
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
R="$KOK/kablaj3d"; cd "$R"; D=sinama/blok6-arac; rm -f $D/n-karsi.txt; until [ -f $D/n-soz.txt ]; do sleep 10; done
for x in "arka-sag 48" "sag-surucu 57" "sol-surucu 37" "donusturucu 33" "tezgah-ayari 26" "kart-yapimi 28" "elektronik-kati 30"; do set -- $x; grep -q "KIRPIK 0" $D/n-$1-1280x720-kirpik.txt && continue
bash ../montaj3d/sinama/blok7-arac/bekle.sh; BOY=1280x720 SURE=560000 node sinama/blokA-arac/kos.cjs "index.html#$1" sinama/blokB-arac/kirpik.cjs "$1|0|$2|520" > $D/n-canli-$1-kirpik.txt 2>&1; grep PANEL $D/n-canli-$1-kirpik.txt > $D/k1; grep PANEL $D/n-$1-1280x720-kirpik.txt > $D/k2; diff $D/k1 $D/k2 && echo "$1: $(wc -l < $D/k2) etiket, canlıyla aynı" >> $D/n-karsi.txt || echo "$1: FARKLI" >> $D/n-karsi.txt; done; echo SON >> $D/n-karsi.txt; cat $D/n-karsi.txt
