KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
export LALE_GECICI=$YEREL/Temp/claude/s/496867673011/scratchpad/montaj/tar; cd "$KOK/montaj3d"
node sinama/bozma-bolum.mjs iskelet > $LALE_GECICI/bz1.txt 2>&1 & node sinama/bozma-bolum.mjs alt-plaka > $LALE_GECICI/bz2.txt 2>&1 & wait; grep -hv ^yakalandı $LALE_GECICI/bz1.txt $LALE_GECICI/bz2.txt
