# ac.sh betik arg : kos + süreç sayısı 0 mu. HTML: env HTML (varsayılan son yapı)
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
S="$YEREL/Temp/claude/s/496867673011/scratchpad/ders2"; H="${HTML:-$KOK/kablaj3d/index.html}#arka-sag"
timeout $(( ${BEKLE:-80000}/1000 + 125 )) node $S/kos.cjs "$H" $S/$1 "$2"
powershell -NoProfile -ExecutionPolicy Bypass -File $S/sayim.ps1
