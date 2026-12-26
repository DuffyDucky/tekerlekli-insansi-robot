#!/bin/bash
# bash yarim-soz.sh <html> [ders:son ...] : yarım iş sözü, dokuz ders tek tek. Çıktı: n-soz.txt
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
cd "$KOK/kablaj3d"; H=$1; shift; O=sinama/blok8-arac/n-soz.txt; : > $O
for x in ${@:-arka-sag:48 sag-surucu:57 sol-surucu:37 donusturucu:33 tezgah-ayari:26 kart-yapimi:28 elektronik-kati:30 ana-hat:33 role-acil-stop:28}; do d=${x%%:*}; until bash ../montaj3d/sinama/blok7-arac/bekle.sh >/dev/null; do :; done; SURE=560000 node sinama/blokA-arac/kos.cjs "$H#$d" sinama/blok8-arac/yarim-soz.cjs "$d|0|${x##*:}|520" >> $O 2>&1; done; echo SON >> $O
