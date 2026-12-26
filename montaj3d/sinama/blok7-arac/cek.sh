# bash cek.sh <html> <bölümler> <en×boy ...>: bütün çekmeler verilen ekranlarda fareyle biter mi (üretmez, sayfayı yalnız okur)
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
cd "$KOK/montaj3d"; export LALE_HTML="$1" LALE_GECICI="$YEREL/Temp/claude/s/461384217887/scratchpad/g"; B="$2"; shift 2
for e in "$@"; do for b in $B; do node sinama/tur-bolum.mjs $b cek ${e%x*} ${e#*x} 2>&1 < /dev/null | grep -v " tamam$" | cut -c1-300; done; done; echo BITTI
