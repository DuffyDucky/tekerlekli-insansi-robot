# bash sonkosu.sh <liste>: listedeki kipleri tek Edge ile sırayla koşar; üretmez. Bellek 3 GB altında ya da pildeyken bekler.
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
S=$YEREL/Temp/claude/s/461384217887/scratchpad; SW=$YEREL/Temp/claude/s/461384217887/scratchpad
cd "$KOK/montaj3d"; export URET=0
export LALE_HTML="$KOK/montaj3d/sinama/blok7-aday/index.html" LALE_GECICI=$SW/g
md5sum index.html ../kablaj3d/index.html sinama/blok3-aday/index.html sinama/blok7-aday/index.html ../rehber3d/index.html
bekle() { for i in $(seq 1 200); do B=$(powershell -NoProfile -Command "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)"); P=$(powershell -NoProfile -Command "(Get-CimInstance Win32_Battery).BatteryStatus"); [ "$B" -ge 3000 ] && [ "$P" != 1 ] && return; echo "bellek $B, guc $P, bekliyorum"; sleep 15; done; return 1; }
grep -v '^#' $1 | while IFS= read -r k; do [ -z "$k" ] && continue; bekle || { echo "ATLANDI $k"; continue; }; echo "== $k $(date +%H:%M)"
case "$k" in
 eski-tur*) timeout 900 node $SW/turm/tur.mjs . 1280 720 ${k#eski-tur } 2>&1 < /dev/null | tail -12 | cut -c1-400;;
 eski-kayit-b3) BOLUMLER="obur-uc alt-kat" node sinama/eski-kayit.mjs sinama/blok3-aday/index.html 2>&1 < /dev/null | cut -c1-400;;
 eski-kayit) node sinama/eski-kayit.mjs 2>&1 < /dev/null | cut -c1-400;;
 rehber*) node ../rehber3d/sinama.mjs tarayici ${k#rehber } 2>&1 < /dev/null | cut -c1-400;;
 *) bash sinama/blok7-arac/tur.sh $k < /dev/null 2>&1 | grep -v "^index.html" | cut -c1-500;;
esac; sleep 3; done; echo BITTI $(date +%H:%M)
