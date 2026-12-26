#!/bin/bash
# üret + yürü: kos.sh bolum W H bas son hiz
T="<ev>/AppData/Local/Temp/claude/s/496867673011/scratchpad/montaj"; cd "<robot>/montaj3d"
[ -n "$URETME" ] || LALE_CIKTI="$T/cikti/index.html" node uret.mjs | tail -1; timeout 580 bash $T/tarayici.sh $T/tar/kare.mjs "$@"
