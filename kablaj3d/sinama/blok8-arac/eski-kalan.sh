#!/bin/bash
# bash eski-kalan.sh : eski-hat.sh takıldığı adımda dersi bırakıyor. Bu, takılan adımı yazıp SONRAKİ adımdan sürer; n-eski.txt'de yarım kalan her ders için. Port 9417, 1. kol (gerile-devam.sh) bitince başlar.
cd "$(dirname "$0")/../.."; D=sinama/blok8-arac; O=$D/n-eski-kalan.txt; export PORT=9417 HIZ=1 BOY=1280x720 SURE=595000
h="${ESKI_ADAY:-}"   # eski aday HTML yolu, ortam değişkeniyle
echo "== $(date '+%d.%m %H:%M')" >> $O; yapilan=" "
bos() { powershell.exe -NoProfile -Command "if(Get-Process | Where-Object {\$_.Name -match 'PathOfExile'}){'POE'}else{[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)}" | tr -d '\r'; }
until tail -1 $D/n-gerile2.txt | grep -qE '^(SON|DURDU)'; do sleep 15; done
while :; do is=""; while read -r d b y; do [[ $yapilan == *" $d "* ]] || { [ "$y" != "?" ] && [ "$y" -lt "$b" ] && { is="$d $b $y"; break; }; }; done < <(sed -nE 's/^[0-9:]+ eski ([a-z-]+) \(hedef ([0-9]+), geldiği ([0-9?]+)\)/\1 \2 \3/p' $D/n-eski.txt)
if [ -z "$is" ]; then tail -1 $D/n-eski.txt | grep -qE '^(SON|DURDU)' && break; sleep 20; continue; fi
read -r d b a <<< "$is"; yapilan="$yapilan$d "; R=$D/n-g2-eskikalan-$d.txt; : > $R; atla="$a"; a=$((a+1))
while [ "$a" -lt "$b" ]; do while :; do m=$(bos); [ "$m" = POE ] && { echo "DURDU: $d $a (Path of Exile)" | tee -a $O; exit 9; }; ESIK=3000; [ -d sinama/blokA-arac/tarayici-9418.kilit ] || tail -1 $D/n-eski.txt | grep -qE '^(SON|DURDU)' || ESIK=4700; [ "${m:-0}" -ge $((ESIK+1500)) ] || { [ $ESIK = 3000 ] && tail -1 $D/n-eski.txt | grep -qE '^(SON|DURDU)' && [ "${m:-0}" -ge 3000 ]; } && break; sleep 20; done
node sinama/blokA-arac/kos.cjs "$h#$d" sinama/blok6-arac/yarim.cjs "$d|$a|$b|520" > $D/.g4 2>&1; cat $D/.g4 >> $R
y=$(grep -oE "durduğu yer [0-9]+" $D/.g4 | grep -oE "[0-9]+$" | tail -1); [ -z "$y" ] && { echo "$d $a: sonuç yok, bırakıldı" >> $O; break; }
if [ "$y" -le "$a" ]; then atla="$atla $a"; a=$((a+1)); else a=$y; fi; done
{ echo "$(date +%H:%M) eski-kalan $d (hedef $b, geldiği $a; geçilemeyen adımlar: $atla)"; grep -E "^ *(KALDI|$d\||KİLİT|BELLEK|BETİK|HATA|sayfa hatası)" $R | cut -c1-600 | sed 's/^/   /'; } >> $O; done; echo "SON $(date +%H:%M)" >> $O
