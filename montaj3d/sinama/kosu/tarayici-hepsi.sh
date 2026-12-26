KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
T=$YEREL/Temp/claude/s/496867673011/scratchpad/montaj; P="$KOK/montaj3d"; S=$T/son; export LALE_HTML=$T/cikti/index.html
tb() { bash $T/tb.sh "$@"; }
SURE=1500 tb arka-sag klavye 1280 720 > $S/klavye-arka-sag.txt 2>&1
for b in arka-sag iskelet alt-plaka; do tb $b durum 1280 720 > $S/durum-$b.txt 2>&1; done
for b in iskelet alt-plaka; do tb $b tuzak 1280 720 > $S/tuzak-$b.txt 2>&1; done
for k in tuzak acemi; do bash $T/tarayici.sh $T/tar/tur.mjs "$P" 1280 720 $k > $S/eski-$k.txt 2>&1; done
bash $T/tarayici.sh $T/tar/eski-kayit.mjs $T/yedek-onay/index.html $T/cikti/index.html $T/tar/ek.html > $S/eski-kayit.txt 2>&1
for b in iskelet alt-plaka; do SURE=1500 tb $b klavye 1280 720 > $S/klavye-$b.txt 2>&1; done
for b in iskelet alt-plaka arka-sag; do KARE=1 tb $b tur 1280 720 > $S/tur-$b-1280.txt 2>&1; KARE=1 tb $b tur 1870 861 > $S/tur-$b-1870.txt 2>&1; done
