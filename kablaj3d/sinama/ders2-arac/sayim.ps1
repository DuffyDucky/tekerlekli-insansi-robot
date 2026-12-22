for($i=0;$i -lt 10;$i++){$n=@(Get-CimInstance Win32_Process|Where-Object{$_.Name -eq 'msedge.exe' -and $_.CommandLine -like '*ders2*profil-9417*'}).Count;if($n -eq 0){break};Start-Sleep 1}
"edge: $n | bos: "+[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)+" MB"
