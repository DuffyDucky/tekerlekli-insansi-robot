# veri: simülasyon veri kümeleri (K1–K4) ve LiDAR bekçisi sınaması (K5)

Plan: vault `Lale/Simulasyon-veri-kumeleri-tarifi.md`. İlerleme: `gunluk.md`. Sonuç: `rapor.html`.

**Sınır:** simülasyon gerçek Lale'nin sayılarını vermez. Fizik parametrelerinin çoğu TAHMİN; bu yüzden aralık olarak taranır
(`araliklar.json`). Veri "hangi test hangi bilinmeyeni ölçer", "yazılım hangi kayıtla denenir", "bozulunca duruyor mu"
sorularına cevap içindir. **V0** = bugünkü robot (firmware 0.5.0, dört lastik; yerinde dönemiyor). **ONERI** = öneri firmware +
ön omni; bugünkü robot DEĞİL.

## Komutlar (`cd kod\fizik\veri`, `%V%` = `%LOCALAPPDATA%\lale-sim-venv\Scripts\python.exe`)

```
%V% sinama_bolum2.py                                # ilk kapı: ön denemenin sayıları ± %2 (≈ 4 s)
%V% -m unittest testler.test_veri                   # birim testleri (≈ 10 s)
%V% uret.py --asama pilot --surec 2                        # kaldığı yerden sürer; 9 dk'da kendisi durur (--sure-dk)
%V% denetle.py --asama pilot --yeniden 5            # 0 hata beklenir
%V% coz_odometri.py  &  %V% coz_motor.py  &  %V% coz_slam.py  &  %V% coz_ariza.py      # -> sonuc/*.json
%V% duyarlilik_donus.py  &  %V% sinama_slam_canli.py  # µ neyle karışıyor; SLAM koridorda canlı da şaşıyor mu (≈ 25'er s)
%V% coz_motor.py --asama tam --bozuk                 # K2b: motorları farklı, gerilimi oynak robot
%V% coz_koridor.py --asama tam [--deneme]            # SLAM ilerlemeyi hangi adımda yutuyor; tek ayar değişince ne oluyor
%V% engel_tasi_hatasi.py                             # taşınan engele çarpma neden sayılmıyor (en küçük yeniden üretme)
%V% uret.py --kume k5 --asama lidar_dur --surec 1 --sure-dk 4.5   # K5: LiDAR bekçisi eski / yeni beyin (440 kayıt, 108 MB)
%V% coz_lidar_dur.py  &  %V% sinama_lidar_dur.py     # -> sonuc/lidar_dur_k5.json, sonuc/lidar_dur_yanlis_alarm.json
%V% rapor.py --asama tam --denetim "..."             # sonuc/*_tam*.json -> rapor.html
%V% uret.py --kosu <katalogdaki koşu adı> --asama pilot  # tek koşuyu yeniden üret (Lale-Veri\deneme\)
```

`--asama tam` 40 ayar çekilişini üretir (1862 kayıt), `--sinav-ac` 20 sınav çekilişini de (toplam 2854 kayıt, 543 MB, iki süreçle ≈ 45 dk).
Tüketiciler tam aşamada yalnız ayarı okur; `--sinav` yalnız sınavı okur ve ayarda kurulan sayıları `sonuc/*_tam.json`'dan alır.
**Sınav 25.12.2026'da açıldı:** yöntemi bu 20 çekilişe bakarak değiştirirsen yeni sınav için yeni çekiliş gerekir. `coz_slam` ve
`coz_koridor` süre dolunca durur, aynı komut kaldığı yerden sürer (`tam\_slam`, `tam\_koridor`).
Veri: `%USERPROFILE%\Documents\Lale-Veri\{pilot,tam}\k1..k4\` (depoya girmez; `LALE_VERI` ortam değişkeni değiştirir).

## Kayıt sözleşmesi (sürüm 2)

Tek `.npz`; `meta` JSON. Okuyucu `oku.py`: `oku(yol)` yalnız 1. ve 2. katmanı verir, `gercek_oku(yol)` yer gerçeğini (yalnız
puanlama). Eski `gezinme.duzenek.kayit_oku` da açar. Saat: dünya zamanı (s); yalnız `t` = dünya − `meta.t0_dunya_s`.
Birimler SI, açı rad, saat yönünün tersi +; tarama mm.

| Katman | Dizi | İçerik |
| --- | --- | --- |
| 1 robotun göreceği | `seri_odo` (10 Hz) | alış zamanı, `ms`, `sol`, `sag` toplam tik, `yaw` (IMU yok: NaN). Protokolün `odo` iletisi |
| 1 | `tarama_t`, `tarama_mm`, `acilar` (10 Hz) | turun ilk ışınının zamanı; mm, **0 = ölçüm yok**; 500 açı. Arızalı koşuda robota ULAŞAN tarama |
| 1 | `komut_t`, `komut` | `sur` komutunun gönderildiği an ve (v, w); `t` ile aynı boyda, o adımda komut yoksa NaN |
| 1 | `olay` (JSON) | `[zaman, yön, ileti]`: `>` gönderilen, `<` gelen (güç, engel, ret), `#` betiğin evre işareti |
| 1 | `meta.robot`, `meta.deney` | robotun inandığı sabitler (hatalı olabilir), kütle, deneyin tarifi, operatörün yerdeki ölçümü |
| 2 öneri (bugünkü robotta yok) | `oneri_t`, `oneri_tik_100hz`, `oneri_imu` (100 Hz) | sol / sağ tik; wx wy wz (rad/s), ax ay az (m/s²; dururken +9,81 z), yaw (rad, açılışta 0) |
| 2 | `oneri_sonar` (10 Hz) | alış zamanı, ms, sol, orta, sağ cm (TASLAK; yalnız sonar açık koşularda) |
| 3 yalnız simülasyon | `gercek_t`, `gercek_hareket`, `gercek_teker_hiz`, `gercek_tork`, `gercek_durum`, `gercek_rampa_hiz` | x y yaw v w z pitch; 4 teker (ön sol, arka sol, ön sağ, arka sağ) rad/s ve N·m; temas, bekçi, engel, EN; firmware rampa hızı. 100 Hz (K3'te 20 Hz) |
| 3 eski alanlar | `t`, `gercek`, `odo`, `tahmin`, `olculen`, `temas`, `mod`, `hedef` | sürüm 1 ile aynı ad ve anlam (`gezinme/BENIOKU.md`). `odo` yer gerçeği başlangıcından başladığı için burada |
| 3 | `meta.gercek_parametreler` | koşunun bütün fizik parametreleri, toplam teker sürtünmesi, kütle |

`katalog.csv`: koşu, küme, bölüm (ayar / sinav / deneme), çekiliş, parametreler, etiketler, süre, yol, temas, sonuç, SHA-256,
`icerik_ozeti` (yalnız dizilerin özeti; yeniden üretme denetimi bunu karşılaştırır), git, yeniden üretme komutu. `dis kaynak`
satırları burada yeniden koşulmayan eski deneylerin yerini söyler.

## ROS 2 karşılığı (dönüştürücü yazılmadı, ROS kurulmadı)

| ROS 2 iletisi | Buradan | Çerçeve |
| --- | --- | --- |
| `sensor_msgs/LaserScan` | `tarama_mm / 1000` (0 → `inf`), `angle_min` = `acilar[0]` (−π), `angle_increment` 2π/500, `scan_time` 0,1 s | `laser` |
| `nav_msgs/Odometry` | `seri_odo` tiklerinden; nokta ARKA dingil ortası (gövde merkezinin x −0,185 m'si) | `odom` → `base_link` |
| `sensor_msgs/Imu` | `oneri_imu` (yaw'dan dördey) | `base_link` (yer VARSAYIM: taban kökeni) |
| `geometry_msgs/Twist` | `komut` (v → `linear.x`, w → `angular.z`) | `base_link` |

`base_link` = gövde merkezi (+x ileri, +y sol, +z yukarı). `laser`: `base_link`'ten **x +0,190 m**, y 0, z 0,295 m, yaw 0. Dizide açı
0 = ileri, **saat yönünün tersi +**; ama sensör **saat yönünde** döner ve tur 0°'de başlar (TAHMİN): ışın i'nin zamanı `tarama_t +
((−açı) mod 2π) / 2π × 0,1 s`. LaserScan'in `time_increment`'i artan açıya göre olduğundan doğrudan yazılamaz (işareti ters ve
başlangıcı kayık). Arkada kör sektör [134°, 226°] (maske payı dahil).

## Dosyalar

`kurulum.py` düzenek sarmalayıcısı ve çekilişler · `imu.py` sanal IMU · `kaydedici.py`, `oku.py` · `operator_.py` betikle sürüş ve yer
işareti ölçümü · `kume_*.py` K1–K4 · `uret.py` · `denetle.py` · `coz_*.py` tüketiciler · `duyarlilik_donus.py`,
`sinama_slam_canli.py` ek kontroller · `rapor.py` · `testler/`.

## Sınırlar

- `kesif/slam.py` altı koridordan beşinde ilerlemeyi yutuyor (en kötü koşuda ≈ 10 m); kaba arama adımında (`coz_koridor.py`).
  `coz_slam` hatası değil, canlı koşuda da aynı (`sinama_slam_canli.py`). Labirent ve odada iyi (≤ 3 cm).
- 10° rampada µ < 0,40 ise ön teker kayar ve sayaç (önde) gerçek yolu göstermez; `denetle.py` bunu NOT olarak yazar. Hesapta 5°
  rampa kullanılır.
- Rampada takozluyken robot ≈ 5–10 mm/s akar (MuJoCo'nun yumuşak sürtünmesi); duruş testleri için kullanılmamalı.

- Uydurma ve ölçüm aynı benzeticiden: K2'deki isabet gerçek robottakinden iyimserdir (lastik esnemesi, dişli boşluğu, zemin
  düzgünsüzlüğü modelde yok). K2b motor farkını ve yükte gerilim düşmesini ekler (büyüklükleri VARSAYIM). Rotor ataleti (0,005 kg·m², TAHMİN) taranmadı; etkisi `coz_motor.py`'de ayrı satır.
- `model/lale.xml` son CAD çözümlemesinden eski (kütle merkezi ≈ 5,7 mm geride); `testler/test_fizik.py`'nin 2 testi bu yüzden kalıyor.
- IMU'nun kalan yaw kayması ve montaj yeri VARSAYIM; manyetometre yok, titreşim yok.
- K4 beyni LiDAR bekçisinden ÖNCEKİ beyindir (`kume_ariza.py` bekçiyi kapatır; eski kayıtlar aynen yeniden üretilir). Bekçili hâli K5.
- K4'te sonar kuralı ve ONERI firmware bugünkü kartta yok. K3'te robotu yer gerçeğini gören bir kumandacı sürer.
