#!/bin/bash
# bash yarim-hepsi.sh <eski aday yolu ya da boş: atla> ["ders:0:adım ..."] : yeni adayda yarım iş (ikinci arg: yalnız bu dersler), bozma, düz gösteri (dokuz ders), fare (8 ve 9); sonra eski adayda yarım iş. Tek tek; bellek 3 GB'ı geçene kadar süresiz bekler
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
R="$KOK/kablaj3d"; cd "$R"; D=sinama/blok6-arac; Y=sinama/blok6-aday/index.html; w(){ until bash ../montaj3d/sinama/blok7-arac/bekle.sh; do :; done; }
bash $D/yarim.sh $Y yeni $2
w; node sinama/bozma.mjs 331- > $D/n-bozma-yeni.txt 2>&1
for x in arka-sag:48 sag-surucu:57 sol-surucu:37 donusturucu:33 tezgah-ayari:26 kart-yapimi:28 elektronik-kati:30 ana-hat:33 role-acil-stop:28; do IFS=: read d b <<< "$x"; w; HIZ=1 bash $D/kos.sh $d $D/goster.cjs "$d|0|$b|520" > $D/n-goster-$d.txt 2>&1
case $d in ana-hat|role-acil-stop) w; BOY=1280x720 bash $D/kos.sh $d sinama/blokA-arac/f.cjs "$d|0|$b|520" > $D/n-$d-1280x720-f.txt 2>&1;; esac; done
[ -n "$1" ] && bash $D/yarim.sh "$1" eski; echo SON > $D/n-yarim-hepsi.txt
