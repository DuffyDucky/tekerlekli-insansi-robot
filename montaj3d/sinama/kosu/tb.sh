#!/bin/bash
# tb.sh bolum kip W H  (scratch yapıda)
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
T="$YEREL/Temp/claude/s/496867673011/scratchpad/montaj"; P="$KOK/montaj3d"
export LALE_GECICI="$T/tar" LALE_HTML="${LALE_HTML:-$T/cikti/index.html}"; bash $T/tarayici.sh "$P/sinama/tur-bolum.mjs" "$@"
