# Blok 12 betiklerinin ortak başı (montaj 14, 15 ve 16 tek adayda). Günlükler $G altında (eşitlenen klasörün dışında), LALE_BLOK12_G ile değişir.
export LALE_BLOK9_G="${LALE_BLOK12_G:-$(cygpath -m "$LOCALAPPDATA")/Temp/lale-blok12}"; . "$(dirname "${BASH_SOURCE[0]}")/../blok9-arac/ortak.sh"
export LALE_HTML="${HTML:-$KOK/montaj3d/sinama/blok12-aday/index.html}"; unset LALE_CIKTI
