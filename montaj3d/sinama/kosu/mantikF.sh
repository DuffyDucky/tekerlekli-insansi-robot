KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
T="$YEREL/Temp/claude/s/496867673011/scratchpad/montaj"; S=$T/sonF; mkdir -p $S; export LALE_GECICI=$T/tar; cd "$KOK/montaj3d"
node sinama/mantik.mjs > $S/mantik-3.txt 2>&1
node sinama/modeller-iskelet.mjs > $S/modeller.txt 2>&1
node sinama/dunya-bolum.mjs > $S/dunya.txt 2>&1
LALE_SINIR=${A:-60000} node sinama/mantik-iskelet.mjs > $S/mantik-1.txt 2>&1
LALE_SINIR=${B:-5000} node sinama/mantik-alt-plaka.mjs > $S/mantik-2.txt 2>&1
LALE_SINIR=120 node sinama/bozma-bolum.mjs iskelet > $S/bozma-1.txt 2>&1
LALE_SINIR=120 node sinama/bozma-bolum.mjs alt-plaka > $S/bozma-2.txt 2>&1
node sinama/bozma.mjs > $S/bozma-3.txt 2>&1
echo BİTTİ > $S/bitti.txt
