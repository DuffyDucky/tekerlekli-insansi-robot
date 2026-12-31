# Eski bölümlerin klavye koşusu (1280×720), tam turdan sonra, aynı donuk adayda:  bash sinama/blok12-arac/eski-klavye.sh [bölüm ...]
# Neden: kilitliyken Tab düzeltmesi ortak kodda (src/kabuk.js); gerileme (kisa, kayit) klavyeyi görmez. Günlük: $G/n-<bölüm>-1280x720-klavye.txt. BEKLE=1: önce tam turun bitmesini bekler.
. "$(dirname "${BASH_SOURCE[0]}")/ortak.sh"; export LALE_GECICI="$G/tur" KAPI=${KAPI:-9333}; IZ=$(md5sum < "$LALE_HTML" | cut -c1-32); [ $# = 0 ] && set -- iskelet elektronik-kati gogus
if [ "$BEKLE" = 1 ]; then until grep -qE "TUR BİTTİ|KUSURLU|durdum" "$G/tamtur.txt"; do sleep 20; done; grep -q "TUR BİTTİ" "$G/tamtur.txt" || { echo "tam tur bitmedi, eski klavye koşmadı"; exit 1; }; fi
for b in "$@"; do O="$G/n-$b-1280x720-klavye.txt"; echo "ADAY $IZ $(date '+%d.%m %H:%M') $b 1280x720 klavye" > "$O"; n=0
  for t in 1 2 3 4 5 6; do kapi > /dev/null || { echo "makine kapısı açılmadı"; exit 9; }; BAS=$n SN=240 SURE=1500 node sinama/tur-bolum.mjs $b klavye 1280 720 > "$G/.pk" 2>&1; cut -c1-700 "$G/.pk" >> "$O"; m=$(grep "^DURAK" "$G/.pk" | tail -1 | awk '{print $2}'); [ -n "$m" ] && [ "$m" -gt "$n" ] || break; n=$m; done
  grep -q "TAMAM$" "$G/.pk" && ! grep -q "^ÇÖKTÜ" "$G/.pk" && echo "BİTTİ $(date '+%d.%m %H:%M')" >> "$O"; echo "== $b"; grep -E "^(KALDI|ÇÖKTÜ|BİTTİ)|geçti" "$O" | cut -c1-300; done; echo "ESKİ KLAVYE BİTTİ aday $IZ $(date +%H:%M)"
