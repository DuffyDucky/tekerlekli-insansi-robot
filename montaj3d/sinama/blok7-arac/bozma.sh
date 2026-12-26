# bash bozma.sh <bölüm> [n=4]: bozma-bolum.mjs'i n parçada aynı anda koşar
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
cd "$KOK/montaj3d"; export LALE_GECICI="$YEREL/Temp/claude/s/461384217887/scratchpad/g"; N=${2:-4}
rm -f "$LALE_GECICI"/boz-$1-[0-9]*.txt; for i in $(seq 0 $((N-1))); do PARCA=$i/$N node sinama/bozma-bolum.mjs "$1" > "$LALE_GECICI/boz-$1-$i.txt" 2>&1 & done; wait
cat "$LALE_GECICI"/boz-$1-[0-9]*.txt | grep -v "bozulmamış kopya geçti"
