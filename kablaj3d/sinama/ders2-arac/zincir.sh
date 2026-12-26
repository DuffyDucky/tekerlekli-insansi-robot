# zincir.sh betik ders bas son saniye ek : betiği kısa parçalarla sona kadar koşar (env BOY HIZ). Her parça ayrı tarayıcı; boş bellek < 2 GB ise durur
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
S="$YEREL/Temp/claude/s/496867673011/scratchpad/ders2"; n=$3
for k in $(seq 1 14); do [ -e dur ] && { echo DURDURULDU; exit 1; }; B=$(powershell -NoProfile -Command "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)" | tr -d '\r'); if [ "$B" -lt 2100 ]; then echo "bellek $B MB, durdum no $n"; exit 1; fi
 o=$(SN=${5:-60} bash $S/ac.sh $1 "$2|$n|$4|${5:-60}" 2>&1); echo "$o"; y=$(echo "$o" | grep -oE "(şimdi no|durduğu adım no) [0-9]+" | tail -1 | grep -oE "[0-9]+$"); if [ -z "$y" ]; then echo "sonuç yok, durdum"; exit 1; fi; if [ "$y" -ge "$4" ]; then echo "SONA VARDI $2 $BOY"; exit 0; fi; if [ "$y" = "$n" ]; then echo "ilerlemedi $n"; exit 1; fi; n=$y; sleep 4; done
