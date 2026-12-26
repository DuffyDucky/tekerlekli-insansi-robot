KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
S="$YEREL/Temp/claude/s/496867673011/scratchpad/blokA"; cd $S/arac; O=$S/cikti/d2-sonuc; mkdir -p $O; L=$S/cikti/d2.txt; export HTML=$S/cikti/d2.html KOL=1; K="$KOK/kablaj3d"
n(){ case $1 in arka-sag) echo 48;; sag-surucu) echo 57;; sol-surucu) echo 37;; *) echo 33;; esac; }
k(){ f=$O/$1-$3-$4${6:+-$6}.txt; HIZ=$5 BOY=$4 bash zincir.sh $2 $3 ${6:-0} ${7:-$(n $3)} 60 > $f 2>&1; echo "$(date +%H:%M) $1 $3 $4 ${6:-0}-${7:-son} | $(grep -c 'SONA VARDI' $f | sed 's/1/SONA VARDI/;s/^0/VARMADI/') | yapılan $(grep -oE 'yapılan [0-9]+' $f | awk '{s+=$2}END{print s+0}') olmadı $(grep -c 'OLMADI' $f) konsol $(grep -oE 'konsol hatası [0-9]+' $f | awk '{s+=$3}END{print s+0}') | $(grep -oE 'KALDI [0-9]+|GÖRÜNMÜYOR [0-9]+|örtülü [0-9]+|istisna [0-9]+' $f | tr '\n' ' ')" >> $L; }
d(){ (cd "$K"; node sinama/$1 $2 > $O/$3.txt 2>&1; c=$?; echo "$(date +%H:%M) $3 kod $c | $(tail -1 $O/$3.txt)" >> $L); }
echo "== $1 yapı $(md5sum $HTML | cut -c1-32) $(date +%H:%M)" >> $L
case $1 in
mantik) d mantik.mjs '' mantik; d kalip.mjs '' kalip; d harita.mjs '' harita; d ariza.mjs '' ariza; d vitrin-blokA.mjs '' vitrin-blokA; d vitrin-ders2.mjs '' vitrin-ders2
 (cd "$K"; node sinama/blokA-arac/regres.mjs "$S/yedek/src" "$PWD/src" > $O/regres.txt 2>&1; c=$?; echo "$(date +%H:%M) ders 1-2 iş iş (blok A öncesine karşı) kod $c | $(tail -1 $O/regres.txt)" >> $L; node sinama/blokA-arac/regres.mjs "$S/yedek-duz2/src" "$PWD/src" > $O/regres2.txt 2>&1; c=$?; echo "$(date +%H:%M) ders 1-2 iş iş (önceki adaya karşı) kod $c | $(tr '\n' ' ' < $O/regres2.txt)" >> $L);;
bozma) d bozma.mjs $2 bozma-$2;;
ders) k fare f.cjs $2 1280x720 1; for t in etiket:etiket gor:gor4 ortu:ortu piksel:piksel ekran:alet-ekran; do k ${t%:*} ${t#*:}.cjs $2 1280x720 1; done;;
boy) for b in 1366x650 1254x627 1870x861; do for t in etiket:etiket gor:gor4 ortu:ortu ekran:alet-ekran; do k ${t%:*} ${t#*:}.cjs $2 $b 1 $3 $4; done; done;;
eski) for x in arka-sag sag-surucu; do for b in 1280x720 1366x650 1254x627 1870x861; do k ekran alet-ekran.cjs $x $b 1; done; done;;
esit) for x in arka-sag sag-surucu; do rm -f $O/esit-$x.jsonl; CIK=$O/esit k esit esit.cjs $x 1280x720 1; for y in eski2 eski3; do echo "   esit $x $y: $(node esit-bak.mjs $S/cikti/s4-sonuc/es-$y-$x.jsonl $O/esit-$x.jsonl | tail -1)" >> $L; done; done;;
esac; echo "== $1 $2 BİTTİ $(date +%H:%M)" >> $L
