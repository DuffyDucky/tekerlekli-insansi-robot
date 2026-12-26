#!/bin/bash
# bash tam.sh <etiket> "<ders|betik|boy|son|HIZ> ..." : blok8d adayında tarayıcı koşuları, tek tek (tek tarayıcı, PORT 9417). Yarıda kalan koşu durduğu adımdan sürer. Özet n-<etiket>.txt, ham n-<etiket>-<ders>-<betik>-<boy>.txt
cd "$(dirname "$0")/../.." || exit 1; D=sinama/blok8d-arac; H="${ADAY:-sinama/blok8d-aday/index.html}"; e=$1; shift; O=$D/n-$e.txt; echo "== $(date '+%d.%m %H:%M') $(md5sum < "$H" | cut -c1-8)" >> $O
for x in $*; do IFS='|' read d t b s z <<< "$x"; case $t in f|gor4|piksel) Y=blokA-arac;; klavye|goster|yarim) Y=blok6-arac;; *) Y=blokB-arac;; esac
R=$D/n-$e-$d-$t-$b.txt; : > $R; a=0; while :; do until bash ../montaj3d/sinama/blok7-arac/bekle.sh > /dev/null; do sleep 20; done
HIZ=${z:-1} BOY=$b SN=520 SURE=580000 node sinama/blokA-arac/kos.cjs "$H#$d" sinama/$Y/$t.cjs "$d|$a|$s|520" > $D/.t-$e 2>&1; cat $D/.t-$e >> $R
y=$(grep -oE "(durduğu yer|durduğu adım no|şimdi no) [0-9]+" $D/.t-$e | grep -oE "[0-9]+$" | tail -1); [ -z "$y" ] || [ "$y" -ge "$s" ] || [ "$y" = "$a" ] && break; a=$y; done; rm -f $D/.t-$e
echo "$(date +%H:%M) $d $t $b (hedef $s, geldiği ${y:-?}) | $(grep -v 'bellek\|^$' $R | grep -E 'KALAN|KALDI|KIRPIK|örtülü|ALTINDA|OLMADI|HATA|hatası|olmadı|BAŞTAN|\|' | tr '\n' ' ' | cut -c1-420)" >> $O; done; echo "SON $(date +%H:%M)" >> $O
