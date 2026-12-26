#!/bin/bash
# bash yarim.sh <html> <çıktı eki> [ders:adım ...] : dokuz derste "yarıda bırak, Bana göster, iş bitsin", tek tek. Sonuç: n-yarim-<ek>-<ders>.txt
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
R="$KOK/kablaj3d"; D="$R/sinama/blok6-arac"; cd "$R"; H=$1; E=$2; shift 2; export SURE=${SURE:-595000}
for x in ${@:-arka-sag:0:48 sag-surucu:0:57 sol-surucu:0:37 donusturucu:0:33 tezgah-ayari:0:26 kart-yapimi:0:28 elektronik-kati:0:30 ana-hat:0:33 role-acil-stop:0:28}; do IFS=: read d a b <<< "$x"; O="$D/n-yarim-$E-$d.txt"; : > "$O"
while :; do until bash ../montaj3d/sinama/blok7-arac/bekle.sh; do :; done; node sinama/blokA-arac/kos.cjs "$H#$d" sinama/blok6-arac/yarim.cjs "$d|$a|$b|520" 2>&1 | tee "$D/.son" >> "$O"; y=$(grep -oE "durduğu yer [0-9]+" "$D/.son" | grep -oE "[0-9]+$"); [ -z "$y" ] || [ "$y" -ge "$b" ] || [ "$y" = "$a" ] && break; a=$y; done; done; rm -f "$D/.son"; echo SON >> "$O"
