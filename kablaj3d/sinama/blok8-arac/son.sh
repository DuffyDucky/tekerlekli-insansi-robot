#!/bin/bash
# bash son.sh <etiket> "<dersler>" "<boylar>" "<betikler>" : ders 10, 11 tarayıcı turları, tek tek. Sonuç: n-<ders>-<boy>-<betik>.txt; bitince n-<etiket>.txt'ye SON
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
R="$KOK/kablaj3d"; D="$R/sinama/blok8-arac"; cd "$R"; rm -f "$D/n-$1.txt"; A=sinama/blokA-arac; B=sinama/blokB-arac; C=sinama/blok6-arac
for d in ${2:-panel-cikislari sonarlar}; do s=$([ $d = sonarlar ] && echo 19 || echo 37); for b in ${3:-1280x720}; do for t in $4; do case $t in f|gor4|piksel) Y=$A;; klavye|goster|yarim) Y=$C;; *) Y=$B;; esac
O="$D/n-$d-$b-$t.txt"; HIZ=${HIZ:-1} BOY=$b SN=520 bash "$D/kos.sh" $d "$Y/$t.cjs" "$d|0|$s|520" > "$O" 2>&1; echo "$d $b $t | $(grep -v 'bellek\|^$' "$O" | tail -2 | tr '\n' ' ' | cut -c1-260)" >> "$D/n-$1.txt"; done; done; done; echo SON >> "$D/n-$1.txt"
