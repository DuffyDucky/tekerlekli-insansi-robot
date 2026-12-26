#!/bin/bash
# son sürümün bütün tarayıcı koşuları, tek tek: ders 8–9 (son.sh, uc.sh, sonkare) ve ders 1–7 gerileme turu (fare, kirpik, ortu)
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
R="$KOK/kablaj3d"; cd "$R"; D=sinama/blok6-arac; rm -f $D/n-son.txt $D/n-tam.txt
bash $D/son.sh; bash $D/uc.sh
for b in 1280x720 1254x627; do for x in "ana-hat s8" "role-acil-stop s9"; do set -- $x; BOY=$b bash $D/kos.sh $1 $D/sonkare.cjs "$1|hepsi|$2" > $D/n-$1-$b-sonkare.txt 2>&1; done; done
for x in "arka-sag 48" "sag-surucu 57" "sol-surucu 37" "donusturucu 33" "tezgah-ayari 26" "kart-yapimi 28" "elektronik-kati 30"; do set -- $x
 for t in "blokA-arac f" "blokB-arac kirpik" "blokB-arac ortu"; do set -- $x $t; BOY=1280x720 SN=520 bash $D/kos.sh $1 sinama/$3/$4.cjs "$1|0|$2|520" > $D/n-$1-1280x720-$4.txt 2>&1; done; done
echo SON > $D/n-tam.txt
