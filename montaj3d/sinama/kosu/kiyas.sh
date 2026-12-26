KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
P="$KOK/montaj3d"
LALE_HTML=$YEREL/Temp/claude/s/496867673011/scratchpad/montaj/yedek-onay/index.html bash $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/tarayici.sh $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/tar/e/tur.mjs "$P" 1280 720 foto > $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/tar/e.txt 2>&1
LALE_HTML=$YEREL/Temp/claude/s/496867673011/scratchpad/montaj/cikti/index.html bash $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/tarayici.sh $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/tar/y/tur.mjs "$P" 1280 720 foto > $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/tar/y.txt 2>&1
