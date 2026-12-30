# bash bozma.sh <kol k/n> <bölüm:parça> ...  örn. bash bozma.sh 1/2 etek:16 govde:8     tarayıcısız tam bozma, parça parça; n kol yan yana koşabilir (her biri tek node)
# Günlük: $G/boz-<bölüm>-<i>-<parça>.txt, ilk satırı kaynağın izi. Kesilirse aynı komut biten parçaları atlar; kaynak ya da sınama değişirse baştan. Sonuç: bash bozma.sh ozet etek:16 govde:8
. "$(dirname "${BASH_SOURCE[0]}")/ortak.sh"; IZ=$(cat $(find src uret.mjs sinama/{bozma-bolum,mantik-etek,mantik-govde,mantik-gogus,ortak-mantik,olculen,dunya-bolum,dunya-govde,dunya-gogus}.mjs -type f | LC_ALL=C sort) | md5sum | cut -c1-8); IFS=/ read -r k n <<< "$1"; is=$1; shift; s=0; kotu=0
bitti() { head -1 "$1" 2>/dev/null | grep -q "^KAYNAK $IZ " && tail -1 "$1" | grep -q "bozuktan"; }
for x in "$@"; do b=${x%:*} N=${x#*:}; top=0 yak=0 eksik=0; for ((i=0;i<N;i++)); do O="$G/boz-$b-$i-$N.txt"
  if [ "$is" = ozet ]; then bitti "$O" || { eksik=$((eksik+1)); continue; }; r=$(tail -1 "$O"); top=$((top+${r%% *})); yak=$((yak+$(sed -E 's/.*bozuktan ([0-9]+).*/\1/' <<< "$r"))); grep "KAÇTI\|^HEDEF" "$O"; continue; fi
  s=$((s+1)); [ $((s%n)) = $((k-1)) ] || continue; bitti "$O" && continue; kapi > /dev/null || exit 4; export LALE_GECICI="$G/kol$k"; mkdir -p "$LALE_GECICI"; { echo "KAYNAK $IZ $(date '+%d.%m %H:%M')"; PARCA=$i/$N node sinama/bozma-bolum.mjs "$b" 2>&1; } > "$O"; echo "$b $i/$N $(tail -1 "$O" | cut -c1-160) $(date +%H:%M)"; done
  [ "$is" = ozet ] && { echo "$b: $top bozuktan $yak yakalandı, koşulmayan parça $eksik (kaynak $IZ)"; [ $top = $yak ] && [ $eksik = 0 ] || kotu=1; }; done; exit $kotu
