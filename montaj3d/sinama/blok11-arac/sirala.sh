# Montaj 11, 12 ve 13'ün tarayıcı turu, tek aday (blok11-aday), tek başsız Edge, sırayla:  ISARET=1 bash sinama/blok11-arac/sirala.sh <aşama> ...    Sonuç: bash sinama/blok11-arac/sirala.sh ozet [aşama ...]
#   kare      gövde ve göğüs, her işin başı ve ortası, 1280×720 ve 1254×627; kadraj denetimi birlikte; sonunda kolaj ($G/kolaj). İLK BU: gözle bakılır, kusur düzeltilir, uzun tur sonra
#   kadraj    aynı denetim karesiz: etek üç boyda, gövde ve göğüs 1870×861'de
#   uzun      tur ve acemi üç boyda; klavye, tuzak (numara ve seçim denetimiyle), durum ve cek 1280×720'de; üç bölümde de
#   gerileme  eski on bölüm: kisa (açılış, kayıttan sürme, bitiş, konsol) ve canlı sayfada kalan kaydın adayda sürmesi
# Günlük: $G/n-<bölüm>-<boy>-<kip>.txt; ilk satırı adayın md5'i. Kesilirse aynı komut kaldığı işten sürer, biten koşu yinelenmez; aday değişirse o koşu baştan başlar. Durdurmak: $G/DUR dosyası (parça bitince durur, sürdürmeden önce sil).
# env: BOLUMLER, BOYLAR (süz), SN (bir parçanın süresi, sn), KAPI (hata ayıklama kapısı), HTML (başka aday), KURU=1 (koşmaz, yapılacakları yazar), SAHTE=<js> (Edge açmadan sıralamayı sınamak için)
. "$(dirname "${BASH_SOURCE[0]}")/ortak.sh"; D=sinama/blok11-arac; export LALE_GECICI="$G/tur" KAPI=${KAPI:-9333} SN=${SN:-240}; mkdir -p "$LALE_GECICI"; [ -f "$LALE_HTML" ] || { echo "aday yok: $LALE_HTML"; exit 9; }
IZ=$(md5sum < "$LALE_HTML" | cut -c1-32); B3="1280x720 1254x627 1870x861"; YENI="govde gogus"; UC="etek govde gogus"; ESKI="hazirlik iskelet alt-plaka arka-sag obur-uc alt-kat guc-kati elektronik-kati omuz boyun"
liste() { case $1 in # her satır: bölüm boy kip
  kare) for b in $YENI; do for y in 1280x720 1254x627; do echo $b $y kare; done; done;;
  kadraj) for y in $B3; do echo etek $y cerceve; done; for b in $YENI; do echo $b 1870x861 cerceve; done;;
  uzun) for b in $YENI etek; do for k in tur acemi; do for y in $B3; do echo $b $y $k; done; done; for k in tuzak klavye durum cek; do echo $b 1280x720 $k; done; done;;
  gerileme) for b in $ESKI; do echo $b 1280x720 kisa; echo $b 1280x720 kayit; done;; *) echo "bilinmeyen aşama: $1" >&2; return 1;; esac; }
suz() { while read -r b y k; do [ -n "$BOLUMLER" ] && [[ " $BOLUMLER " != *" $b "* ]] && continue; [ -n "$BOYLAR" ] && [[ " $BOYLAR " != *" $y "* ]] && continue; echo $b $y $k; done; }
gunluk() { echo "$G/n-$1-$2-$3.txt"; }; gecerli() { head -1 "$1" 2>/dev/null | grep -q "^ADAY $IZ "; }; bitti() { gecerli "$1" && grep -q "^BİTTİ" "$1"; }
# yalnız bu turun kendi profiliyle açılmış Edge kapatılır; başkasınınki beklenir
bizim() { powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process -Filter \"Name='msedge.exe'\" | Where-Object { \$_.CommandLine -match 'headless' -and \$_.CommandLine -match '$(basename "$G")' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }" > /dev/null 2>&1; }
baska() { powershell.exe -NoProfile -Command "@(Get-CimInstance Win32_Process -Filter \"Name='msedge.exe'\" | Where-Object { \$_.CommandLine -match 'headless' -and \$_.CommandLine -match 'remote-debugging-port' }).Count" 2>/dev/null | tr -d '\r'; }
bekle() { local i n; [ -n "$SAHTE" ] && return; bizim; for i in $(seq 1 120); do n=$(baska); [ "$n" = 0 ] && break; [ $i = 1 ] && echo "başka bir başsız Edge açık, bekliyorum"; sleep 30; done; [ "$n" = 0 ] || { echo "başsız Edge 60 dakikada kapanmadı, durdum"; exit 9; }; kapi > /dev/null || { echo "makine kapısı açılmadı, durdum"; exit 9; }; }
kos() { # bölüm boy kip
  local b=$1 y=$2 k=$3 O P="$G/.parca" n bos=0 d; O=$(gunluk $b $y $k); bitti "$O" && return; gecerli "$O" || echo "ADAY $IZ $(date '+%d.%m %H:%M') $b $y $k" > "$O"; echo "-- $b $y $k $(date +%H:%M)"
  while :; do [ -e "$G/DUR" ] && { echo "DUR dosyası var, durdum ($b $y $k)"; exit 8; }; n=$(grep "^DURAK" "$O" | tail -1 | awk '{print $2}'); bekle
    if [ $k = kayit ]; then BOLUMLER=$b node ${SAHTE:-sinama/eski-kayit.mjs} > "$P" 2>&1; grep -q "^eski kayıt:" "$P" && ! grep -q "ÇÖKTÜ" "$P" && echo "TAMAM" >> "$P"
    else BAS=${n:-0} SURE=${SURE:-1500} node ${SAHTE:-sinama/tur-bolum.mjs} $b $k ${y%x*} ${y#*x} > "$P" 2>&1; fi; cut -c1-700 "$P" >> "$O"; [ -n "$SAHTE" ] || bizim
    d=$(grep "^DURAK" "$P" | tail -1 | awk '{print $2}'); if grep -q "TAMAM$" "$P" && ! grep -q "^ÇÖKTÜ" "$P"; then echo "BİTTİ $(date '+%d.%m %H:%M')" >> "$O"; rm -f "$P"; return; fi
    if [ -n "$d" ] && [ "$d" -gt "${n:-0}" ]; then bos=0; continue; fi; bos=$((bos+1)); [ $bos -ge 2 ] && { echo "YARIM: iş ${n:-0}, iki denemede ilerlemedi" >> "$O"; return; }; done; }
ozet() { local top=0 kotu=0 O s n; while read -r b y k; do top=$((top+1)); O=$(gunluk $b $y $k); if ! gecerli "$O"; then s=EKSİK n=0; else bitti "$O" && s=bitti || s=YARIM; n=$(grep -cE "^(KALDI|KADRAJ|ÇÖKTÜ|YARIM)" "$O"); fi; [ $s = bitti ] && [ "$n" = 0 ] && continue; kotu=$((kotu+1)); echo "$s  $b $y $k: kusur satırı $n"; [ $s = EKSİK ] || grep -E "^(KALDI|KADRAJ|ÇÖKTÜ|YARIM)" "$O" | cut -c1-260 | sort | uniq -c | head -${SATIR:-6}; done; echo "aday $IZ: $top koşu, sorunlu ya da eksik $kotu"; [ $kotu = 0 ]; }
hep() { for a in "$@"; do liste $a || exit 1; done | suz; }
if [ "$1" = ozet ]; then shift; [ $# = 0 ] && set -- kare kadraj uzun gerileme; ozet < <(hep "$@"); exit; fi
[ $# = 0 ] && { sed -n 1,8p "$D/sirala.sh"; exit 1; }; [ "$KURU" = 1 ] && { hep "$@"; exit; }; [ "$ISARET" = 1 ] || [ -n "$SAHTE" ] || { echo "Tarayıcı işareti verilmedi: ISARET=1 olmadan Edge açılmaz."; exit 7; }
[ -n "$SAHTE" ] || trap bizim EXIT; for a in "$@"; do echo "== $a $(date +%H:%M) aday $IZ"; while read -r b y k <&3; do kos $b $y $k; done 3< <(hep $a); [ $a = kare ] && python -X utf8 $D/kolaj.py "$LALE_GECICI" "$G/kolaj"; done; ozet < <(hep "$@")
