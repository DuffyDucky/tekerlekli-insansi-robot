KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
cd "$YEREL/Temp/claude/s/496867673011/scratchpad/ders2"; rm -f dur; H="$KOK/kablaj3d/index.html"; md5sum "$H"
echo "### y2"; bash ac.sh echo-y2.cjs
echo "### fare"; for a in "1280x720 sag-surucu 57 2" "1536x730 sag-surucu 57 2" "1280x720 arka-sag 48 3"; do set -- $a; BOY=$1 HIZ=$4 bash zincir.sh f.cjs $2 0 $3 62; done
echo "### piksel"; BOY=1280x720 bash zincir.sh piksel.cjs sag-surucu 0 57 75
echo "### gor4"; BOY=1870x861 bash zincir.sh gor4.cjs sag-surucu 0 57 75
md5sum "$H"; echo BİTTİ
