#!/bin/bash
# soz-halka: ret sözü halkaya ya da etikete biniyor mu; 60'ar sözlük dilimlerle (tek koşu 9 dk'yı aşmasın). tam.sh bitince başlar
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
R="$KOK/kablaj3d"; cd "$R"; D=sinama/blok6-arac; rm -f $D/n-soz.txt; until [ -f $D/n-tam.txt ]; do sleep 10; done
for x in "ana-hat 33" "role-acil-stop 28"; do set -- $x; for s in 0 60 120 180 240; do BOY=1280x720 S0=$s S1=$((s+60)) bash $D/kos.sh $1 sinama/blokB-arac/soz-halka.cjs "$1|0|$2" > $D/n-$1-1280x720-soz-halka-$s.txt 2>&1; t=$(grep -oE "toplam [0-9]+" $D/n-$1-1280x720-soz-halka-$s.txt | grep -oE "[0-9]+"); [ -n "$t" ] && [ $t -le $((s+60)) ] && break; done; done; echo SON > $D/n-soz.txt
