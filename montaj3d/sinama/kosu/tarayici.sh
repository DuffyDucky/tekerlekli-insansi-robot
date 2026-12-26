#!/bin/bash
# kullanım: tarayici.sh betik argümanlar…   (kilit + boş bellek denetimi)
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
T="$YEREL/Temp/claude/s/496867673011/scratchpad/montaj"
for i in $(seq 1 60); do [ -e "$T/tarayici.kilit" ] || break; sleep 5; done
[ -e "$T/tarayici.kilit" ] && { echo "KİLİT DOLU: $(cat $T/tarayici.kilit)"; exit 9; }
B=$(powershell -NoProfile -Command "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)"); [ "$B" -lt 2048 ] && { echo "bellek az: $B MB"; exit 8; }
echo "BOLUM $(date)" > "$T/tarayici.kilit"; trap 'rm -f "$T/tarayici.kilit"' EXIT
export TEMP="$T/tar"; timeout ${SURE:-560} node "$@"; r=$?; [ $r = 124 ] && echo "SÜRE DOLDU"; exit $r
