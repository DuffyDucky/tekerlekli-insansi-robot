# bash hepsi.sh <bölüm> [kipler]: tarayıcı kiplerini sırayla koşar (Edge tek). Çıktı: g/hep-<bölüm>-<kip>.txt
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
cd "$KOK/montaj3d"; G="$YEREL/Temp/claude/s/461384217887/scratchpad/g"
for k in ${2:-klavye tuzak durum acemi tur}; do bash sinama/blok7-arac/tur.sh "$1" $k ${3:-1280} ${4:-720} > "$G/hep-$1-$k.txt" 2>&1; export URET=0; echo "== $k"; grep "KALDI\|geçti" "$G/hep-$1-$k.txt"; done
