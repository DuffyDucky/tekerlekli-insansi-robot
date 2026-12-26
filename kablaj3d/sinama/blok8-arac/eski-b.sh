#!/bin/bash
# ESKI_ADAY=<html> bash eski-b.sh <A kolunun pid'i> : B kolu (port 9417). Eski adayın ders 9 ve 8'i; A kolu (eski-hat.sh) ders 7'yi bitirince durdurulur, aynı ders iki kez koşmaz. Sonuçlar n-eski.txt'ye yazılır.
# Boş bellek 4200 MB üstündeyken başlar (A kolu bittiyse 3000). Path of Exile açılırsa durur.
cd "$(dirname "$0")/../.."; D=sinama/blok8-arac; O=$D/n-eski.txt; h=$ESKI_ADAY; A=$1; export PORT=9417 HIZ=1 BOY=1280x720 SURE=595000; [ -f "$h" ] || { echo "eski aday yok"; exit 1; }
nobet() { until grep -qE 'eski elektronik-kati \(hedef' $O; do kill -0 $A 2>/dev/null || return; sleep 0.3; done; kill $A 2>/dev/null; echo "   $(date +%H:%M) A kolu ders 7'den sonra durduruldu, ders 8 ve 9 B kolunda" >> $O; }
nobet & N=$!
for x in role-acil-stop:28 ana-hat:33; do d=${x%:*}; b=${x#*:}; a=0; R=$D/n-g2-eski-$d.txt; : > $R
while :; do m=$(powershell.exe -NoProfile -Command "if(Get-Process | Where-Object {\$_.Name -match 'PathOfExile'}){'POE'}else{[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)}" | tr -d '\r'); [ "$m" = POE ] && { echo "DURDU: $d öncesinde (Path of Exile)" >> $O; exit 9; }
E=4200; kill -0 $A 2>/dev/null || E=3000; [ "${m:-0}" -ge $E ] && break; sleep 10; done; echo "   $(date +%H:%M) $d başladı, B kolu ($m MB)" >> $O
while :; do node sinama/blokA-arac/kos.cjs "$h#$d" sinama/blok6-arac/yarim.cjs "$d|$a|$b|520" > $D/.g5 2>&1; cat $D/.g5 >> $R; y=$(grep -oE "durduğu yer [0-9]+" $D/.g5 | grep -oE "[0-9]+$" | tail -1); [ -z "$y" ] || [ "$y" -ge "$b" ] || [ "$y" = "$a" ] && break; a=$y; done
{ echo "$(date +%H:%M) eski $d (hedef $b, geldiği ${y:-?})"; grep -oE "($d\|.*|KALDI.*|KİLİT.*|BELLEK .*|BETİK HATASI.*|HATA .*|sayfa hatası.*)" $R | cut -c1-600 | sed 's/^/   /'; } >> $O; done
wait $N; echo "SON $(date +%H:%M)" >> $O
