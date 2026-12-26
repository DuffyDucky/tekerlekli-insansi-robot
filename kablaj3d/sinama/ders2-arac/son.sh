KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
cd "$YEREL/Temp/claude/s/496867673011/scratchpad/ders2"; rm -f dur; H="$KOK/kablaj3d/index.html"
bk(){ [ -e dur ] && exit 1; for i in $(seq 1 60); do [ "$(powershell -NoProfile -Command "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)" | tr -d "\r")" -ge 2300 ] && break; sleep 10; done; }
md5sum "$H"
echo "### gor4"; for b in 1280x720 1870x861; do BOY=$b bash zincir.sh gor4.cjs sag-surucu 0 57 75; BOY=$b bash zincir.sh gor4.cjs arka-sag 0 48 75; done
echo "### fare"; for b in 1280x720 1870x861; do BOY=$b HIZ=1 bash zincir.sh f.cjs sag-surucu 0 57 75; BOY=$b HIZ=2 bash zincir.sh f.cjs arka-sag 0 48 75; done
echo "### sanal"; for a in "sag-surucu|0|29" "sag-surucu|29|47" "sag-surucu|47|57" "arka-sag|0|26" "arka-sag|26|48"; do bk; bash ac.sh b2.cjs "$a"; sleep 3; done
echo "### t2"; for a in "sag-surucu|0|20" "sag-surucu|20|40" "sag-surucu|40|57" "arka-sag|0|48"; do bk; bash ac.sh t2.cjs "$a"; sleep 3; done
echo "### y"; bk; bash ac.sh y.cjs; echo "### sec"; bk; bash ac.sh sec.cjs
echo "### bos"; for a in "sag-surucu|0|18" "sag-surucu|18|36" "sag-surucu|36|58"; do bk; bash ac.sh bos.cjs "$a"; sleep 3; done
echo "### gor"; for b in 1280x720 1870x861; do BOY=$b bash zincir.sh gor.cjs sag-surucu 0 57 75; BOY=$b bash zincir.sh gor.cjs arka-sag 0 48 75; done
echo "### eski yapida gor4"; bk; HTML="$PWD/yedek-duz1/index.html" BOY=1280x720 SN=75 bash ac.sh gor4.cjs "sag-surucu|45|56|75"
md5sum "$H"; echo HEPSİ BİTTİ
