# bash dugum.sh [mantik|dunya|bozma]: tarayıcısız takım, eski on bölüm + etek; en çok üç koşu yan yana. Çıktı: dugum-*.txt
. "$(dirname "${BASH_SOURCE[0]}")/ortak.sh"
export LALE_GECICI="$G/dg"; mkdir -p "$LALE_GECICI"; B="hazirlik iskelet alt-plaka obur-uc alt-kat guc-kati elektronik-kati omuz boyun etek"
kos() { ad=$1; shift; "$@" > "$G/dugum-$ad.txt" 2>&1; echo "$ad · $(grep -c KAÇTI "$G/dugum-$ad.txt") kaçtı · $(tail -1 "$G/dugum-$ad.txt" | cut -c1-160)"; }
sira() { while [ "$(jobs -rp | wc -l)" -ge 3 ]; do sleep 1; done; kapi > /dev/null || exit 4; kos "$@" & sleep 2; }
case "${1:-mantik}" in
  mantik) sira mantik-arka-sag node sinama/mantik.mjs; for b in $B; do sira mantik-$b node sinama/mantik-$b.mjs; done ;;
  dunya) sira dunya node sinama/dunya-bolum.mjs ;;
  bozma) sira bozma-arka-sag node sinama/bozma.mjs; for b in $B; do sira bozma-$b node sinama/bozma-bolum.mjs $b; done ;;
esac; wait; echo "BİTTİ $(date +%H:%M)"
