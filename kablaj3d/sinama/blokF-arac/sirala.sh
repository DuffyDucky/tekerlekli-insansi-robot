#!/bin/bash
# bash sirala.sh [aşama ...] : blok F tarayıcı turları, sırayla ve tek tek. Aşama yoksa hepsi: kare etiket fare goster klavye yarim harita gerileme
#   kare      ders 14 ve 15, her işin başında bir kare (blokA-arac/ekran/F14-…, F15-…), sonra 3 × 3 kolaj (kolaj/)
#   etiket    ders 14 ve 15, dört boyda: cerceve (kadraj), etiket, kirpik, ortu, gor4, alet-ekran
#   fare      gerçek fare olaylarıyla baştan sona      goster   "Bana göster" ile baştan sona
#   klavye    yalnız klavye                             yarim    yarıda bırak ve sürdür (yarim), yarım iş sözü (yarim-soz; hep 1280x720)
#   kare iki boyda, fare, goster, klavye ve yarim üç boyda
#   harita    ders seçimindeki robot haritası: H02 "bekliyor", G17 ve S10 yolu
#   gerileme  ders 1–11: goster, fare, yarim
# Her koşu n-<ders>-<boy>-<betik>.txt bırakır. Kesilirse aynı komut kaldığı adımdan sürer; biten koşu yeniden yapılmaz. Aday değişirse (md5) baştan başlar.
# Durdurmak: touch DUR (bu klasörde), parça bitince durur; sürdürmeden önce DUR silinir. Özet: bash ozet.sh
# env: DERSLER (ders seç; verilirse 14’ten önceki dersler de bütün aşamalarda koşar), BOYLAR, SN (parça süresi, sn), GUNLUK (günlük klasörü), KOS (kos.sh yerine)
D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; cd "$D/../.."; G=${GUNLUK:-$D}; KOS=${KOS:-$D/kos.sh}; SN=${SN:-240}; H=${HTML:-sinama/blokF-aday/index.html}; IMZA=$(md5sum < "$H" | cut -c1-8); E=sinama/blokA-arac/ekran
trap 'rm -f "$G/.parca-$$"' EXIT; adimlar=$(node --input-type=module -e "const {DERSLER}=await import('./src/dersler/dizin.js');for(const d of DERSLER)console.log(d.kimlik+':'+d.no+':'+d.ADIMLAR.length)") || exit 1      # adım sayısı ders verisinden, elle yazılmaz
yol(){ case $1 in fare) echo sinama/blokA-arac/f.cjs;; gor4) echo sinama/blokA-arac/gor4.cjs;; goster|klavye|yarim) echo sinama/blok6-arac/$1.cjs;; yarim-soz) echo sinama/blok8-arac/yarim-soz.cjs;; kare|harita|cerceve) echo sinama/blokF-arac/$1.cjs;; *) echo sinama/blokB-arac/$1.cjs;; esac; }
tur(){ # ders boy betik son
  local d=$1 boy=$2 t=$3 b=$4 O="$G/n-$1-$2-$3.txt" P="$G/.parca-$$" n y k bos=0
  grep -q "^ADAY $IMZA" "$O" 2>/dev/null || { echo "ADAY $IMZA $(date '+%d.%m %H:%M') son adım $b" > "$O"; [ $t = kare ] && [ "$KOS" = "$D/kos.sh" ] && rm -f $E/F$5-${2%%x*}-*.jpg; }
  grep -q "^BİTTİ" "$O" && return; n=$(grep "^KALDIĞI YER" "$O" | tail -1 | grep -oE "[0-9]+$"); n=${n:-0}
  while [ "$n" -lt "$b" ]; do [ -e "$D/DUR" ] && { echo "DUR dosyası var, durdum ($d $boy $t, adım $n)"; exit 8; }
    HIZ=${HIZ:-1} BOY=$boy SN=$SN bash "$KOS" "$([ $d = harita ] || echo $d)" "$(yol $t)" "$d|$n|$b|$([ $t = kare ] && echo F$5-${boy%%x*} || echo $SN)" > "$P" 2>&1; k=$?; [ $k = 9 ] && { echo "kapı açılmadı, durdum ($d $boy $t, adım $n): $(tail -1 "$P")"; exit 9; }
    cat "$P" >> "$O"; y=$(grep -oE "(şimdi no|durduğu yer|durduğu adım no) [0-9]+" "$P" | tail -1 | grep -oE "[0-9]+$")
    if [ -z "$y" ]; then bos=$((bos+1)); [ $bos -ge 2 ] && { echo "YARIM: adım $n, iki denemede sonuç yok" >> "$O"; return; }; continue; fi; bos=0
    [ "$y" -le "$n" ] && { echo "TAKILDI adım $n" >> "$O"; y=$((n+1)); }; n=$y; echo "KALDIĞI YER $n" >> "$O"; done
  echo "BİTTİ $(date '+%d.%m %H:%M')" >> "$O"; }
her(){ # süzgeç ("yeni" ders 14 ve 15, "eski" ders 1–11) boylar betikler
  for x in $adimlar; do IFS=: read -r d no b <<< "$x"; b=${b//[!0-9]/}; [ $1 = yeni ] && [ $no -lt 14 ] && [ -z "$DERSLER" ] && continue; [ $1 = eski ] && [ $no -gt 11 ] && continue; [ -n "$DERSLER" ] && [[ " $DERSLER " != *" $d "* ]] && continue
    for boy in $2; do for t in $3; do tur $d $boy $t $b $no; done; done; done; }
kolaj(){ [ "$KOS" = "$D/kos.sh" ] && python -X utf8 "$D/kolaj.py" "$E" "$D/kolaj"; }
B4=${BOYLAR:-1280x720 1254x627 1366x650 1870x861}; B1=1280x720; B2=${BOYLAR:-1280x720 1254x627}; B3=${BOYLAR:-1280x720 1254x627 1870x861}; [ $# = 0 ] && set -- kare etiket fare goster klavye yarim harita gerileme
for a in "$@"; do echo "== $a $(date +%H:%M)"; case $a in
  kare) her yeni "$B2" kare; kolaj;; etiket) her yeni "$B4" "cerceve etiket kirpik ortu gor4 alet-ekran";; fare|goster|klavye) her yeni "$B3" $a;; yarim) her yeni "$B3" "yarim yarim-soz";;
  harita) tur harita $B1 harita 1;; gerileme) for t in goster fare yarim; do her eski $B1 $t; done;; *) echo "bilinmeyen aşama: $a"; exit 1;; esac; done; rm -f "$G/.parca-$$"; GUNLUK="$G" bash "$D/ozet.sh" "$@"
