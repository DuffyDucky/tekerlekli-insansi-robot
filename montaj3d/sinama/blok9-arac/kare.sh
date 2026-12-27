# bash kare.sh [en] [boy]: beş temsilî görüntü (blok9-aday/ekran) + bakılacak anlar ($G)
. "$(dirname "${BASH_SOURCE[0]}")/ortak.sh"
kapi > /dev/null || exit 4; node sinama/blok9-arac/kare.mjs "$@"
