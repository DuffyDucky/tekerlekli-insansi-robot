KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
S="$YEREL/Temp/claude/s/496867673011/scratchpad/blokA"; cd $S/arac; O=$S/cikti/d1c-sonuc; mkdir -p $O; L=$S/cikti/d1c.txt; : > $L; export HTML=$S/cikti/d1.html; K="$KOK/kablaj3d"; echo "yapı $(md5sum $HTML | cut -c1-32) $(date +%H:%M)" >> $L
n(){ case $1 in arka-sag) echo 48;; sag-surucu) echo 57;; sol-surucu) echo 37;; *) echo 33;; esac; }
k(){ f=$O/$1-$3-$4.txt; HIZ=$5 BOY=$4 bash zincir.sh $2 $3 ${6:-0} $(n $3) 60 > $f 2>&1; echo "$(date +%H:%M) $1 $3 $4 | $(grep -c 'SONA VARDI' $f | sed 's/1/SONA VARDI/;s/^0/VARMADI/') | yapılan $(grep -oE 'yapılan [0-9]+' $f | awk '{s+=$2}END{print s+0}') olmadı $(grep -c 'OLMADI' $f) sorun $(grep -c 'SORUN' $f) konsol $(grep -oE 'konsol hatası [0-9]+' $f | awk '{s+=$3}END{print s+0}') | $(grep -oE 'KALDI [0-9]+|GÖRÜNMÜYOR [0-9]+|örtülü [0-9]+|KESİŞEN ADIM [0-9]+' $f | tr '\n' ' ')" >> $L; }
d(){ (cd "$K"; node sinama/$1 $2 > $O/$3.txt 2>&1; c=$?; echo "$(date +%H:%M) $3 kod $c | $(tail -1 $O/$3.txt)" >> $L); }
d mantik.mjs '' mantik; d kalip.mjs '' kalip; d harita.mjs '' harita; d ariza.mjs '' ariza; d vitrin-blokA.mjs '' vitrin-blokA; d vitrin-ders2.mjs '' vitrin-ders2
(cd "$K"; node sinama/blokA-arac/regres.mjs "$S/yedek/src" "$PWD/src" > $O/regres.txt 2>&1; c=$?; echo "$(date +%H:%M) ders 1-2 iş iş kod $c | $(tr "\n" " " < $O/regres.txt)" >> $L)
for a in 0 33 66 99 132 165; do d bozma.mjs $a-$((a+33)) bozma-$a; done
k fare f.cjs sol-surucu 1280x720 1; k piksel piksel.cjs sol-surucu 1280x720 1
for b in 1280x720 1366x650 1254x627 1870x861; do k etiket etiket.cjs sol-surucu $b 1; k gor gor4.cjs sol-surucu $b 1; k ortu ortu.cjs sol-surucu $b 1; done
k t2 t2.cjs sol-surucu 1280x720 1; k klavye klavye.cjs donusturucu 1280x720 3; k klavye klavye.cjs sol-surucu 1280x720 3; k acemi acemi.cjs sol-surucu 1280x720 3; k fare f.cjs donusturucu 1870x861 1; k fare f.cjs sol-surucu 1870x861 1
for x in arka-sag sag-surucu; do k fare f.cjs $x 1280x720 1; rm -f $O/esit-$x.jsonl; CIK=$O/esit k esit esit.cjs $x 1280x720 1; for y in eski2 eski3; do echo "   esit $x $y: $(node esit-bak.mjs $S/cikti/s4-sonuc/es-$y-$x.jsonl $O/esit-$x.jsonl | tail -1)" >> $L; done; done
BOY=1280x720 bash ac.sh hart.cjs '1,2' > $O/harita-1280x720.txt 2>&1; echo "$(date +%H:%M) harita $(grep bulunan $O/harita-1280x720.txt | tail -1)" >> $L
echo BİTTİ >> $L
