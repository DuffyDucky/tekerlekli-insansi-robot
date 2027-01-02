#!/bin/bash
# bash ozet.sh [aşama ...] : günlüklerden sonuç. Aşamanın koşması gereken HER koşu sayılır: günlüğü olmayan EKSİK, bitmeyen YARIM yazar. Çıkış 0: hepsi bitti ve kusur yok.
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; cd "$D/../.."; G=${GUNLUK:-$D}; IMZA=$(md5sum < "${HTML:-sinama/blokF-aday/index.html}" | cut -c1-8); kotu=0; top=0
dersler=$(node --input-type=module -e "const {DERSLER}=await import('./src/dersler/dizin.js');for(const d of DERSLER)console.log(d.kimlik+':'+d.no)" | tr -d '\r')
bak(){ local O="$G/n-$1-$2-$3.txt" s k; top=$((top+1)); if ! grep -q "^ADAY $IMZA" "$O" 2>/dev/null; then s=EKSİK; elif grep -q "^BİTTİ" "$O"; then s=bitti; else s=YARIM; fi
  k=0; [ $s = EKSİK ] || k=$(awk '/(şimdi no|durduğu yer|durduğu adım no) [0-9]/{l=$0;while(match(l,/(KALDI|OLMAYAN|KALAN|KUSUR|KIRPIK|KADRAJ|örtülü) +[0-9]+/)){q=substr(l,RSTART,RLENGTH);sub(/.* /,"",q);t+=q;l=substr(l,RSTART+RLENGTH)}} /KALDI görünmüyor|^TAKILDI|BETİK HATASI|^HATA|"hatalar"/{t++} /sayfa hatası/&&!/sayfa hatası (\[\]|\(ders açık değil\))/{t++} /konsol hatası [1-9]/{t++} END{print t+0}' "$O")
  [ $s = bitti ] && [ $k = 0 ] || { kotu=$((kotu+1)); echo "$s  $1 $2 $3: kusur $k"; }; }
her(){ for x in $dersler; do d=${x%%:*}; no=${x#*:}; [ $1 = yeni ] && [ $no -lt 14 ] && [ -z "$DERSLER" ] && continue; [ $1 = eski ] && [ $no -gt 11 ] && continue; [ -n "$DERSLER" ] && [[ " $DERSLER " != *" $d "* ]] && continue; for b in $2; do for t in $3; do bak $d $b $t; done; done; done; }
B4=${BOYLAR:-1280x720 1254x627 1366x650 1870x861}; B1=1280x720; B2=${BOYLAR:-1280x720 1254x627}; B3=${BOYLAR:-1280x720 1254x627 1870x861}; [ $# = 0 ] && set -- kare etiket fare goster klavye yarim harita gerileme
for a in "$@"; do case $a in etiket) her yeni "$B4" "cerceve etiket kirpik ortu gor4 alet-ekran";; kare) her yeni "$B2" kare;; yarim) her yeni "$B3" "yarim yarim-soz";; harita) bak harita $B1 harita;; gerileme) her eski $B1 "goster fare yarim";; *) her yeni "$B3" $a;; esac; done
[ $top = 0 ] && { kotu=1; echo "SORUN  hiç koşu sayılmadı (aşama ya da ders adı yanlış)"; }; echo "aday $IMZA: $top koşu, sorunlu ya da eksik $kotu"; [ $kotu = 0 ]
