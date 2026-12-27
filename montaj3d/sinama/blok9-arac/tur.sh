# bash tur.sh <bölüm> <kip> [en] [boy]: tek tarayıcı koşusu (adayla). KARE=1: her işin görüntüsü $G altına
. "$(dirname "${BASH_SOURCE[0]}")/ortak.sh"
kapi > /dev/null || exit 4; node sinama/tur-bolum.mjs "$@" 2>&1 | cut -c1-700
