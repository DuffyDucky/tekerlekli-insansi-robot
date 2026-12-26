# bash dugum.sh: tarayıcısız takım (mantık + bozma, eski beş bölüm). İki iş yan yana. Çıktı: g/dugum-*.txt
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
cd "$KOK/montaj3d"; G="$YEREL/Temp/claude/s/461384217887/scratchpad/g"; rm -f $G/dugum-*.txt
kos() { export LALE_GECICI="$G/dg-$1"; mkdir -p "$LALE_GECICI"; shift; "$@"; }
( for b in iskelet alt-plaka obur-uc alt-kat; do kos a node sinama/mantik-$b.mjs > $G/dugum-mantik-$b.txt 2>&1; done; for i in 0 1; do for b in obur-uc alt-kat; do PARCA=$i/2 kos a node sinama/bozma-bolum.mjs $b > $G/dugum-bozma-$b-$i.txt 2>&1; done; done; kos a node sinama/mantik.mjs > $G/dugum-mantik-arka-sag.txt 2>&1 ) &
( kos b node sinama/bozma.mjs > $G/dugum-bozma-arka-sag.txt 2>&1; for b in iskelet alt-plaka; do kos b node sinama/bozma-bolum.mjs $b > $G/dugum-bozma-$b.txt 2>&1; done ) &
wait; for f in $G/dugum-*.txt; do echo "$(basename $f) · $(grep -c KAÇTI $f) kaçtı · $(tail -1 $f | cut -c1-160)"; done
