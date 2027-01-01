# Blok 13 betiklerinin ortak başı (montaj 14, 15 ve 16 tek adayda). Günlükler $G altında (eşitlenen klasörün dışında), LALE_BLOK13_G ile değişir.
export LALE_BLOK9_G="${LALE_BLOK13_G:-$(cygpath -m "$LOCALAPPDATA")/Temp/lale-blok13}"; . "$(dirname "${BASH_SOURCE[0]}")/../blok9-arac/ortak.sh"
export LALE_HTML="${HTML:-$KOK/montaj3d/sinama/blok13-aday/index.html}"; unset LALE_CIKTI
