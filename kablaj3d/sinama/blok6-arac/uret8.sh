# Blok 6 adayı 26.12'de canlıya geçti (c77a5246…), bu klasöre artık yazılmaz. Yeni iş: sinama/blok8-arac/uret.sh. Gerçekten gerekirse: ZORLA=1 bash uret8.sh
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
[ "$ZORLA" = 1 ] || { echo "blok6-aday donduruldu; blok8-arac/uret.sh kullan"; exit 3; }
cd "$KOK/kablaj3d"; export LALE_CIKTI="$(pwd -W)/sinama/blok6-aday/index.html"; node uret.mjs 2>&1 | tail -30; [ "$(md5sum index.html | cut -c1-32)" = c77a5246afc3a07e61f5bad9de8d6072 ] && echo canli-ayni || echo CANLI DEGISTI
