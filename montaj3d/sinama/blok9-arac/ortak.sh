# Blok 9 betiklerinin ortak başı: yollar, geçici klasör (LALE_BLOK9_G ile değişir), makine kapısı.
KOK="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd -W)" YEREL="$(cygpath -m "$LOCALAPPDATA")"   # depo kökü, kullanıcının AppData/Local klasörü
cd "$KOK/montaj3d" || exit 1; G="${LALE_BLOK9_G:-$YEREL/Temp/lale-blok9}"; mkdir -p "$G"
export LALE_CIKTI="$KOK/montaj3d/sinama/blok9-aday/index.html" LALE_GECICI="$G"; export LALE_HTML="$LALE_CIKTI"
# oyun açıksa ağır koşu yok; boş bellek 3 GB'ın altındaysa bekler
kapi() { if tasklist 2>/dev/null | grep -qi pathofexile; then echo "PathOfExile açık: koşu başlatılmadı"; exit 4; fi; bash sinama/blok7-arac/bekle.sh; }
