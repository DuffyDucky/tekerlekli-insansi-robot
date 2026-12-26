#!/bin/bash
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
T="$YEREL/Temp/claude/s/496867673011/scratchpad/montaj"; P="$KOK/montaj3d"; S=$T/sonF; rm -rf $S; mkdir -p $S; cd "$P"
find src uret.mjs sinama -maxdepth 4 -type f \( -name '*.js' -o -name '*.mjs' -o -name '*.css' -o -name '*.html' \) -print0 | sort -z | xargs -0 md5sum > $S/kaynak.md5
LALE_CIKTI=$T/cikti/index.html node uret.mjs > $S/uretim.txt 2>&1; md5sum $T/cikti/index.html > $S/aday.md5
eski() {
export LALE_HTML=$T/cikti/index.html
for k in tuzak acemi; do SURE=900 bash $T/tarayici.sh $T/tar/tur.mjs "$P" 1280 720 $k > $S/eski-$k.txt 2>&1; done
bash $T/tarayici.sh $T/tar/eski-kayit.mjs $T/yedek-onay/index.html $T/cikti/index.html $T/tar/ek.html > $S/eski-kayit.txt 2>&1
}
K="iskelet|klavye|1280|720 alt-plaka|klavye|1280|720 arka-sag|durum|1280|720 iskelet|durum|1280|720 alt-plaka|durum|1280|720 iskelet|tuzak|1280|720 alt-plaka|tuzak|1280|720 iskelet|acemi|1280|720 alt-plaka|acemi|1280|720 iskelet|tur|1280|720 alt-plaka|tur|1280|720 arka-sag|tur|1280|720 iskelet|tur|1870|861 alt-plaka|tur|1870|861"
for k in $K; do [ $k = "iskelet|tur|1280|720" ] && eski; IFS='|' read b m w h <<< "$k"; KARE=1 SURE=1500 bash $T/tb.sh $b $m $w $h > $S/$b-$m-$w.txt 2>&1; done
for b in arka-sag; do SURE=1500 bash $T/tb.sh $b klavye 1280 720 > $S/$b-klavye-1280.txt 2>&1; done
date > $S/TARAYICI-BITTI
sed "s#son1b#sonF#" $T/mantik1b.sh > $T/mantikF.sh; bash $T/mantikF.sh; date > $S/BITTI
