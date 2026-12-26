# pik.sh çıktı : piksel denetimi üç boy × iki ders (env HTML)
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
cd "$YEREL/Temp/claude/s/496867673011/scratchpad/ders2"; : > $1
for b in 1280x720 1536x730 1870x861; do for d in sag-surucu:57 arka-sag:48; do [ -e dur ] && exit; BOY=$b bash zincir.sh piksel.cjs ${d%:*} 0 ${d#*:} 62 >> $1 2>&1; sleep 5; done; done; echo BİTTİ >> $1
