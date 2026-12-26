#!/bin/bash
# bash gerile-devam.sh [tur:ders ...] : gerileme turunun kalanı, ders ders. tur = goster | f (blok 8 adayı) | eski (eski adayda yarım iş). Bağımsız değişken yoksa hepsi.
# Sonuç n-gerile2.txt'ye eklenir, ham çıktı n-g2-<tur>-<ders>.txt. Her dersten önce: Path of Exile açıksa ya da boş bellek 3 GB altındaysa DURUR.
cd "$(dirname "$0")/../.."; D=sinama/blok8-arac; O=$D/n-gerile2.txt
ESKI="${ESKI_ADAY:-}"   # eski aday HTML yolu; ortam değişkeniyle verilir
declare -A B=([arka-sag]=48 [sag-surucu]=57 [sol-surucu]=37 [donusturucu]=33 [tezgah-ayari]=26 [kart-yapimi]=28 [elektronik-kati]=30 [ana-hat]=33 [role-acil-stop]=28)
H="arka-sag sag-surucu sol-surucu donusturucu tezgah-ayari kart-yapimi elektronik-kati ana-hat role-acil-stop"
if [ $# = 0 ]; then for d in tezgah-ayari kart-yapimi elektronik-kati ana-hat role-acil-stop; do set -- "$@" goster:$d; done; for d in $H; do set -- "$@" f:$d; done; for d in ${H#* }; do set -- "$@" eski:$d; done; fi
echo "== $(date '+%d.%m %H:%M') aday $(md5sum < sinama/blok8-aday/index.html | cut -c1-8)" >> $O
for x in "$@"; do t=${x%%:*}; d=${x#*:}; b=${B[$d]}; a=0; R=$D/n-g2-$t-$d.txt; : > $R
m=$(powershell.exe -NoProfile -Command "if(Get-Process | Where-Object {\$_.Name -match 'PathOfExile'}){'POE'}else{[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)}" | tr -d '\r')
if [ "$m" = POE ] || [ "${m:-0}" -lt 3000 ]; then echo "DURDU: $x öncesinde ($m)" | tee -a $O; exit 9; fi
case $t in goster) s=sinama/blok6-arac/goster.cjs; h=sinama/blok8-aday/index.html;; f) s=sinama/blokA-arac/f.cjs; h=sinama/blok8-aday/index.html;; eski) s=sinama/blok6-arac/yarim.cjs; h=$ESKI;; esac
[ -f "$h" ] || { echo "$x ATLANDI: dosya yok" >> $O; continue; }
while :; do HIZ=1 BOY=1280x720 SURE=595000 node sinama/blokA-arac/kos.cjs "$h#$d" $s "$d|$a|$b|520" > $D/.g2 2>&1; cat $D/.g2 >> $R
y=$(grep -oE "(durduğu yer|şimdi no) [0-9]+" $D/.g2 | grep -oE "[0-9]+$" | tail -1); [ -z "$y" ] || [ "$y" -ge "$b" ] || [ "$y" = "$a" ] && break; a=$y; done
{ echo "$(date +%H:%M) $t $d (hedef $b, geldiği ${y:-?})"; grep -oE "($d\|.*|OLMADI.*|KALDI.*|jest de olmadı|KİLİT.*|BELLEK .*|BETİK HATASI.*|HATA .*|sayfa hatası.*)" $R | cut -c1-600 | sed 's/^/   /'; } >> $O; done; echo "SON $(date +%H:%M)" >> $O
