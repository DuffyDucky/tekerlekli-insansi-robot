# bash hepsi.sh <bölüm> ["kipler"] [en] [boy]: kipleri sırayla koşar (Edge tek). Çıktı: hep-<bölüm>-<en>-<kip>.txt
. "$(dirname "${BASH_SOURCE[0]}")/ortak.sh"
for k in ${2:-tur klavye tuzak durum acemi}; do bash sinama/blok9-arac/tur.sh "$1" $k ${3:-1280} ${4:-720} > "$G/hep-$1-${3:-1280}-$k.txt" 2>&1; echo "== $1 $k ${3:-1280}"; grep "KALDI\|geçti\|açık" "$G/hep-$1-${3:-1280}-$k.txt"; done
