#!/bin/bash
# tb.sh bolum kip W H  (scratch yapıda)
T="<ev>/AppData/Local/Temp/claude/s/496867673011/scratchpad/montaj"; P="<robot>/montaj3d"
export LALE_GECICI="$T/tar" LALE_HTML="${LALE_HTML:-$T/cikti/index.html}"; bash $T/tarayici.sh "$P/sinama/tur-bolum.mjs" "$@"
