cd "<robot>/montaj3d"
export LALE_CIKTI="<robot>/montaj3d/sinama/blok7-aday/index.html" LALE_GECICI="<ev>/AppData/Local/Temp/claude/s/461384217887/scratchpad/g"; export LALE_HTML="$LALE_CIKTI"
[ "$URET" != 1 ] || node uret.mjs 2>&1 | grep -v "kayıt\|sığma"
node sinama/tur-bolum.mjs "$@" 2>&1 | cut -c1-700
