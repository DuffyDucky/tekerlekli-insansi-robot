#!/bin/bash
# bash eski-hat.sh [ders ...] : ikinci hat (port 9418). Eski adayda "yarıda bırak, Bana göster", ders 2–9. gerile-devam.sh ile yan yana koşabilir.
# Birinci hat koşarken yalnız onun Edge'i açık VE boş bellek 4700 MB üstündeyken başlar (bir Edge ~1,5 GB, sonra 3 GB kalsın). Birinci hat bitince eşik 3000 MB. Path of Exile açılırsa DURUR.
cd "<robot>/kablaj3d"; D=sinama/blok8-arac; O=$D/n-eski.txt; export PORT=9418 HIZ=1 BOY=1280x720 SURE=595000
h="<ev>/AppData/Local/Temp/claude/s/461384217887/scratchpad/eski-aday.html"; [ -f "$h" ] || { echo "ATLANDI: eski aday dosyası yok" >> $O; exit 0; }
declare -A B=([sag-surucu]=57 [sol-surucu]=37 [donusturucu]=33 [tezgah-ayari]=26 [kart-yapimi]=28 [elektronik-kati]=30 [ana-hat]=33 [role-acil-stop]=28)
echo "== $(date '+%d.%m %H:%M') eski aday $(md5sum < "$h" | cut -c1-8)" >> $O
for d in ${@:-sag-surucu sol-surucu donusturucu tezgah-ayari kart-yapimi elektronik-kati ana-hat role-acil-stop}; do b=${B[$d]}; a=0; R=$D/n-g2-eski-$d.txt; : > $R
while :; do m=$(powershell.exe -NoProfile -Command "if(Get-Process | Where-Object {\$_.Name -match 'PathOfExile'}){'POE'}else{[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)}" | tr -d '\r')
[ "$m" = POE ] && { echo "DURDU: $d öncesinde (Path of Exile)" | tee -a $O; exit 9; }
if tail -1 $D/n-gerile2.txt | grep -qE '^(SON|DURDU)'; then [ "${m:-0}" -ge 3000 ] && break; echo "DURDU: $d öncesinde ($m MB)" | tee -a $O; exit 9; fi
[ -d sinama/blokA-arac/tarayici.kilit ] && [ "${m:-0}" -ge 4700 ] && break; sleep 20; done
echo "   $(date +%H:%M) $d başladı ($m MB)" >> $O
while :; do node sinama/blokA-arac/kos.cjs "$h#$d" sinama/blok6-arac/yarim.cjs "$d|$a|$b|520" > $D/.g3 2>&1; cat $D/.g3 >> $R
y=$(grep -oE "durduğu yer [0-9]+" $D/.g3 | grep -oE "[0-9]+$" | tail -1); [ -z "$y" ] || [ "$y" -ge "$b" ] || [ "$y" = "$a" ] && break; a=$y; done
{ echo "$(date +%H:%M) eski $d (hedef $b, geldiği ${y:-?})"; grep -oE "($d\|.*|KALDI.*|KİLİT.*|BELLEK .*|BETİK HATASI.*|HATA .*|sayfa hatası.*)" $R | cut -c1-600 | sed 's/^/   /'; } >> $O; done; echo "SON $(date +%H:%M)" >> $O
