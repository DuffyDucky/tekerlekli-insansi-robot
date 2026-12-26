#!/bin/bash
# bash gerile.sh : tam bozma, sonra blok 8 adayında ders 1–9'un düz gösterisi (gerçek hız) ve gerçek fare turu, tek tek. Süre yetmezse kaldığı adımdan sürer. Sonuç: n-gerile.txt
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
cd "$KOK/kablaj3d"; D=sinama/blok8-arac; O=$D/n-gerile.txt; md5sum sinama/blok8-aday/index.html > $O
node sinama/bozma.mjs > $D/n-bozma.txt 2>&1; echo "bozma: tamam $(grep -c '^tamam' $D/n-bozma.txt), SORUN $(grep -c '^SORUN' $D/n-bozma.txt)" >> $O
for x in arka-sag:48 sag-surucu:57 sol-surucu:37 donusturucu:33 tezgah-ayari:26 kart-yapimi:28 elektronik-kati:30 ana-hat:33 role-acil-stop:28; do IFS=: read d b <<< "$x"
for t in sinama/blok6-arac/goster.cjs sinama/blokA-arac/f.cjs; do a=0; while :; do HIZ=1 BOY=1280x720 bash $D/kos.sh $d $t "$d|$a|$b|520" > $D/.g 2>&1; echo "$d $(basename $t .cjs) | $(grep -v 'bellek\|^$' $D/.g | tr '\n' ' ' | cut -c1-420)" >> $O
y=$(grep -oE "(durduğu yer|şimdi no) [0-9]+" $D/.g | grep -oE "[0-9]+$" | tail -1); [ -z "$y" ] || [ "$y" -ge "$b" ] || [ "$y" = "$a" ] && break; a=$y; done; done; done; rm -f $D/.g; echo SON >> $O
