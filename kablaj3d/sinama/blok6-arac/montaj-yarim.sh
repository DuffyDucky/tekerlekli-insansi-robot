#!/bin/bash
# montaj blok 7 adayında yarım bırakılan vida, on bölüm, tek tek (yalnız bakar)
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
R="$KOK/kablaj3d"; cd "$R"; D=sinama/blok6-arac
K=../montaj3d/sinama/blok7-aday/index.html; : > $D/n-montaj-yarim.txt
for b in hazirlik iskelet alt-plaka arka-sag obur-uc alt-kat guc-kati elektronik-kati omuz boyun; do bash ../montaj3d/sinama/blok7-arac/bekle.sh; SURE=300000 node sinama/blokA-arac/kos.cjs "$K#$b" $D/montaj-yarim.cjs "$b|3|200" >> $D/n-montaj-yarim.txt 2>&1; done
