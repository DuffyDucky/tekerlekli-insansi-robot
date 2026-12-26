# bash dugum.sh: tarayıcısız takım (eski sekiz bölüm, mantık + bozma), TEK TEK; her koşudan önce bellek kapısı. Çıktı: g/dugum-*.txt
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
cd "$KOK/montaj3d"; G="$YEREL/Temp/claude/s/461384217887/scratchpad/g"; rm -f $G/dugum-*.txt
export LALE_GECICI="$G/dg"; mkdir -p "$LALE_GECICI"
kos() { ad=$1; shift; bash sinama/blok7-arac/bekle.sh > /dev/null; "$@" > $G/dugum-$ad.txt 2>&1; echo "$ad · $(grep -c KAÇTI $G/dugum-$ad.txt) kaçtı · $(tail -1 $G/dugum-$ad.txt | cut -c1-160)"; }
B="hazirlik iskelet alt-plaka obur-uc alt-kat guc-kati elektronik-kati"
kos mantik-arka-sag node sinama/mantik.mjs; for b in $B; do kos mantik-$b node sinama/mantik-$b.mjs; done
kos dunya node sinama/dunya-bolum.mjs
kos bozma-arka-sag node sinama/bozma.mjs; for b in $B; do kos bozma-$b node sinama/bozma-bolum.mjs $b; done
echo BITTI $(date +%H:%M)
