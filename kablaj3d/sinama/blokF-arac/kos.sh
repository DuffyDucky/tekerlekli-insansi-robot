#!/bin/bash
# bash kos.sh <ders|""> <betik.cjs> "<arg>" : blok F adayında tek başsız Edge. Önce başka başsız Edge'in kapanmasını, sonra 3 GB boş belleği bekler (en çok 60'ar dk).
# env HTML (başka sayfa), BELLEK (MB), BOY, HIZ, SN, SURE. Çıkış 9: kapı açılmadı, hiçbir şey koşulmadı. Kimsenin sürecini kapatmaz.
cd "$(dirname "${BASH_SOURCE[0]}")/../.."; H=${HTML:-sinama/blokF-aday/index.html}; [ -f "$H" ] || { echo "aday yok: $H"; exit 9; }
say(){ powershell.exe -NoProfile -Command "@(Get-CimInstance Win32_Process | Where-Object { $1 }).Count" 2>/dev/null | tr -d '\r'; }
for i in $(seq 1 120); do n=$(say "\$_.Name -eq 'msedge.exe' -and \$_.CommandLine -match '--headless' -and \$_.CommandLine -match 'remote-debugging-port'"); [ "$n" = 0 ] && break; [ $i = 1 ] && echo "başka bir başsız Edge açık, bekliyorum"; sleep 30; done; [ "$n" = 0 ] || { echo "başsız Edge 60 dakikada kapanmadı"; exit 9; }
bash ../montaj3d/sinama/blok7-arac/bekle.sh "${BELLEK:-3000}" || exit 9
K=sinama/blokA-arac/tarayici.kilit; [ -d $K ] && [ "$(say "\$_.Name -eq 'node.exe' -and \$_.CommandLine -match 'kos.cjs'")" = 0 ] && rmdir $K && echo "yarıda kesilmiş koşunun kilidi kaldırıldı"
export SURE=${SURE:-560000}; node sinama/blokA-arac/kos.cjs "$H${1:+#$1}" "$2" "$3"; k=$?; case $k in 2|3) exit 9;; esac; exit $k
