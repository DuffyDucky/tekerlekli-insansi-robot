# bash uret.sh: yalnız blok 9 adayını üretir. uret.mjs çıktı yolu verilmezse CANLI index.html'yi yazar: elle "node uret.mjs" çalıştırma, bunu kullan.
. "$(dirname "${BASH_SOURCE[0]}")/ortak.sh"
node uret.mjs || exit 1; m=$(md5sum index.html | cut -c1-32); [ "$m" = 0ea8ba5e2645c664d663c0eb210b7a8a ] || { echo "CANLI DEĞİŞMİŞ: $m"; exit 2; }; echo "aday $(md5sum "$LALE_CIKTI" | cut -c1-32), canlı aynı"
