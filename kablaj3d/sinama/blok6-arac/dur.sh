# yarıda kesilen koşunun başsız Edge'ini (yalnız port 9417, headless) ve kilidini kaldırır
powershell.exe -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.Name -match 'msedge|node' -and (\$_.CommandLine -match 'remote-debugging-port=9417' -and \$_.CommandLine -match 'headless' -or \$_.CommandLine -match 'blokA-arac/kos.cjs') } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force; \$_.Name }"
rmdir "$(dirname "$0")/../blokA-arac/tarayici.kilit"
