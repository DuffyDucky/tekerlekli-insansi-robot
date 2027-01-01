#!/bin/bash
# blokF-arac/kos.sh'in hızlı kapısı: başka başsız Edge kapanır kapanmaz başlar (1 sn'de bir bakar; montaj3d turu 30 sn'de bir baktığı için arada sıra alır). Aynı anda tek tarayıcı.
cd "$(dirname "${BASH_SOURCE[0]}")/../.."; export HTML=${HTML:-sinama/blokG-aday/index.html}
powershell.exe -NoProfile -Command "for(\$i=0;\$i -lt 5400;\$i++){ if(@(Get-CimInstance Win32_Process -Filter \"Name='msedge.exe'\" | Where-Object { \$_.CommandLine -match '--headless' }).Count -eq 0){exit 0}; Start-Sleep -Milliseconds 700 }; exit 1" || { echo "başsız Edge 60 dakikada kapanmadı"; exit 9; }
tasklist 2>/dev/null | grep -qi pathofexile && { echo "oyun açık"; exit 9; }
exec bash sinama/blokF-arac/kos.sh "$@"
