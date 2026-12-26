#!/bin/bash
# üret + yürü: kos.sh bolum W H bas son hiz
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
T="$YEREL/Temp/claude/s/496867673011/scratchpad/montaj"; cd "$KOK/montaj3d"
[ -n "$URETME" ] || LALE_CIKTI="$T/cikti/index.html" node uret.mjs | tail -1; timeout 580 bash $T/tarayici.sh $T/tar/kare.mjs "$@"
