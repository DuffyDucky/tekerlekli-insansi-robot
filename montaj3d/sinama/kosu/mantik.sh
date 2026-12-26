export LALE_GECICI=<ev>/AppData/Local/Temp/claude/s/496867673011/scratchpad/montaj/tar; cd "<robot>/montaj3d"
node sinama/mantik.mjs > <ev>/AppData/Local/Temp/claude/s/496867673011/scratchpad/montaj/son/mantik-3.txt 2>&1
node sinama/modeller-iskelet.mjs > <ev>/AppData/Local/Temp/claude/s/496867673011/scratchpad/montaj/son/modeller.txt 2>&1
LALE_SINIR=60000 node sinama/mantik-iskelet.mjs > <ev>/AppData/Local/Temp/claude/s/496867673011/scratchpad/montaj/son/mantik-1.txt 2>&1 & LALE_SINIR=5000 node sinama/mantik-alt-plaka.mjs > <ev>/AppData/Local/Temp/claude/s/496867673011/scratchpad/montaj/son/mantik-2.txt 2>&1; wait
node sinama/bozma-bolum.mjs iskelet > <ev>/AppData/Local/Temp/claude/s/496867673011/scratchpad/montaj/son/bozma-1.txt 2>&1; node sinama/bozma-bolum.mjs alt-plaka > <ev>/AppData/Local/Temp/claude/s/496867673011/scratchpad/montaj/son/bozma-2.txt 2>&1
node sinama/bozma.mjs > <ev>/AppData/Local/Temp/claude/s/496867673011/scratchpad/montaj/son/bozma-3.txt 2>&1
tail -n 2 <ev>/AppData/Local/Temp/claude/s/496867673011/scratchpad/montaj/son/mantik-*.txt <ev>/AppData/Local/Temp/claude/s/496867673011/scratchpad/montaj/son/modeller.txt <ev>/AppData/Local/Temp/claude/s/496867673011/scratchpad/montaj/son/bozma-*.txt
