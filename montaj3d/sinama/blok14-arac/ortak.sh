# Blok 14 betiklerinin ortak başı (montaj 14: servo ekten önce ortalanır). Günlükler $G altında (eşitlenen klasörün dışında), LALE_BLOK14_G ile değişir.
export LALE_BLOK9_G="${LALE_BLOK14_G:-$(cygpath -m "$LOCALAPPDATA")/Temp/lale-blok14}"; . "$(dirname "${BASH_SOURCE[0]}")/../blok9-arac/ortak.sh"
export LALE_HTML="${HTML:-$KOK/montaj3d/sinama/blok14-aday/index.html}"; unset LALE_CIKTI
