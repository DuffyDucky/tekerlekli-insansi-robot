#!/bin/bash
# bash sinama/blok6-arac/son.sh [ders] : ders 8 ve 9'un bütün tarayıcı turları, tek tek (kos.sh 3 GB boş bellek bekler). Sonuç: n-<ders>-<boy>-<betik>.txt
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
R="$KOK/kablaj3d"; D="$R/sinama/blok6-arac"; cd "$R"; A=sinama/blokA-arac; B=sinama/blokB-arac
k(){ [ -n "$SUZ" ] && ! echo "$2/$3" | grep -qE "$SUZ" && return; BOY=$2 SN=${SN:-520} bash "$D/kos.sh" $1 "$4/$3.cjs" "$1|0|$([ $1 = ana-hat ] && echo 33 || echo 28)|520" > "$D/n-$1-$2-$3.txt" 2>&1; echo "çıkış $?" >> "$D/n-$1-$2-$3.txt"; }
for d in ${1:-ana-hat role-acil-stop}; do
k $d 1280x720 f $A; k $d 1280x720 klavye sinama/blok6-arac; k $d 1280x720 acemi $B
for b in 1280x720 1254x627 1366x650 1870x861; do k $d $b kirpik $B; k $d $b etiket $B; k $d $b gor4 $A; k $d $b ortu $B; k $d $b alet-ekran $B; done
k $d 1280x720 piksel $A; k $d 1280x720 soz-halka $B
done; echo SON > "$D/n-son.txt"
