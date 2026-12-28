#!/bin/bash
# bash bozma.sh [k/n] : tarayıcısız tam bozma, sekizerlik bloklarla. n en çok 3: üç pencerede 1/3, 2/3, 3/3 birbirinden bağımsız koşabilir (her biri aynı anda tek node). Verilmezse 1/1.
# Günlük n-bozma-<k>-<n>.txt. Kesilirse aynı komut kalan bloklardan sürer; bölme sayısı değişse de biten blok yeniden koşulmaz. Kaynak ya da sınama değişirse baştan. Sonuç: bash bozma.sh ozet
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; cd "$D/../.."; G=${GUNLUK:-$D}; IMZA=$(cat $(find src sinama/*.mjs uret*.mjs referans -type f | LC_ALL=C sort | sed 's/ /?/g') ../planlama/adim3/kablolar.json | md5sum | cut -c1-8)
N=$(node -e "const s=require('fs').readFileSync('sinama/bozma.mjs','utf8'),i=s.indexOf('let BOZ = [')+10;console.log(eval(s.slice(i,s.indexOf('\n];',i)+3)).length)") || exit 1
bitti(){ grep -hqE "^BLOK $1-$2 $IMZA " "$G"/n-bozma-*.txt 2>/dev/null; }
if [ "$1" != ozet ]; then IFS=/ read -r k n <<< "${1:-1/1}"; [[ $k =~ ^[1-3]$ && $n =~ ^[1-3]$ && $k -le $n ]] || { echo "kullanım: bash bozma.sh k/n (n en çok 3) | ozet"; exit 1; }; O="$G/n-bozma-$k-$n.txt"; P="$G/.bozma-$k-$n"
  for ((a=0,i=0;a<N;a+=8,i++)); do [ $((i%n)) = $((k-1)) ] || continue; b=$((a+8<N?a+8:N)); bitti $a $b && continue; [ -e "$D/DUR" ] && { echo "DUR dosyası var, durdum (blok $a)"; exit 8; }
    bash ../montaj3d/sinama/blok7-arac/bekle.sh ${BELLEK:-1500} > /dev/null || { echo "bellek açılmadı, durdum (blok $a)"; exit 9; }
    KOL=1 node sinama/bozma.mjs $a-$b > "$P" 2>&1; cat "$P" >> "$O"; t=$(grep -c "^tamam" "$P"); s=$(grep -cE "^(SORUN|BOZMA UYGULANAMADI)" "$P"); [ $((t+s)) = $((b-a)) ] && echo "BLOK $a-$b $IMZA tamam $t sorun $s" >> "$O" || echo "YARIM blok $a-$b" >> "$O"; done; rm -f "$P"; fi
eksik=0; tm=0; so=0; for ((a=0;a<N;a+=8)); do b=$((a+8<N?a+8:N)); l=$(grep -hE "^BLOK $a-$b $IMZA " "$G"/n-bozma-*.txt 2>/dev/null | tail -1); [ -z "$l" ] && { eksik=$((eksik+b-a)); continue; }; set -- $l; tm=$((tm+$5)); so=$((so+$7)); done
echo "bozma: $N satır, tamam $tm, sorun $so, koşulmayan $eksik"; [ $so = 0 ] && [ $eksik = 0 ]
