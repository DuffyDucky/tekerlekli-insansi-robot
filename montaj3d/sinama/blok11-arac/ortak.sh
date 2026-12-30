# Blok 11 betiklerinin ortak başı (montaj 11, 12 ve 13 tek adayda). Günlükler $G altında (eşitlenen klasörün dışında), LALE_BLOK11_G ile değişir.
export LALE_BLOK9_G="${LALE_BLOK11_G:-$(cygpath -m "$LOCALAPPDATA")/Temp/lale-blok11}"; . "$(dirname "${BASH_SOURCE[0]}")/../blok9-arac/ortak.sh"
export LALE_HTML="${HTML:-$KOK/montaj3d/sinama/blok11-aday/index.html}"; unset LALE_CIKTI
