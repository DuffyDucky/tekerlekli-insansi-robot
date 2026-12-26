export LALE_GECICI=<ev>/AppData/Local/Temp/claude/s/496867673011/scratchpad/montaj/tar; cd "<robot>/montaj3d"
node sinama/bozma-bolum.mjs iskelet > $LALE_GECICI/bz1.txt 2>&1 & node sinama/bozma-bolum.mjs alt-plaka > $LALE_GECICI/bz2.txt 2>&1 & wait; grep -hv ^yakalandı $LALE_GECICI/bz1.txt $LALE_GECICI/bz2.txt
