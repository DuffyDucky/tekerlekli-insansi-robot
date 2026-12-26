KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
export LALE_GECICI=$YEREL/Temp/claude/s/496867673011/scratchpad/montaj/tar; cd "$KOK/montaj3d"
node sinama/mantik.mjs > $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/son/mantik-3.txt 2>&1
node sinama/modeller-iskelet.mjs > $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/son/modeller.txt 2>&1
LALE_SINIR=60000 node sinama/mantik-iskelet.mjs > $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/son/mantik-1.txt 2>&1 & LALE_SINIR=5000 node sinama/mantik-alt-plaka.mjs > $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/son/mantik-2.txt 2>&1; wait
node sinama/bozma-bolum.mjs iskelet > $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/son/bozma-1.txt 2>&1; node sinama/bozma-bolum.mjs alt-plaka > $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/son/bozma-2.txt 2>&1
node sinama/bozma.mjs > $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/son/bozma-3.txt 2>&1
tail -n 2 $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/son/mantik-*.txt $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/son/modeller.txt $YEREL/Temp/claude/s/496867673011/scratchpad/montaj/son/bozma-*.txt
