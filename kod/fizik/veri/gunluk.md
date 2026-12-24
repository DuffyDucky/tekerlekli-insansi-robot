# Günlük (kod/fizik/veri)

Plan: vault `Lale/Simulasyon-veri-kumeleri-tarifi.md`. Saatler bilgisayar saatinden. Sıra: A zemin → B pilot → C tüketiciler → DUR.

- 2026-12-24 20:53 Başlangıç. Plan, kurallar, § 3'teki depo dosyaları okundu. Ders 7 sınaması (`ders7/sonf.sh`) yaşıyor: yalnız kod ve ≤ 1 dk denemeler.
- 2026-12-24 21:03 § 2 sınaması geçti (`sinama_bolum2.py`): 4 kayma, 2 hız, 4 dönüş oranının hepsi ± %2 içinde (en büyük fark µ 1,0'da −%1,3). Yazıldı: `araliklar.json`, `_yol.py`, `imu.py`, `kurulum.py`, `kaydedici.py`, `oku.py`.
- 2026-12-24 21:07 Aşama A kodu tamam: kümeler, `uret.py`, `denetle.py`, 12 birim testi yazıldı. Aynı anma değeriyle `VeriDuzenek` ile asıl `Duzenek` bit düzeyinde aynı yolu veriyor.
  - **Bulgu (düzeltilmedi):** `Duzenek.engel_tasi` ile uzaktan GETİRİLEN engeli LiDAR ve sonar görüyor, fizik teması görmüyor (MuJoCo 4.0.1; robot içinden geçti). `deneyler/harita_eskimesi/kos_mujoco.py` insanları böyle taşıyor: oradaki "MuJoCo'da 0 temas" insan için kanıt sayılmaz. K4'te kişi baştan yerinde kuruluyor.
  - **Bulgu (benden önce var):** `testler/test_fizik.py` 6 testten 2'si kalıyor (kütle merkezi 5,7 mm, ön aks 121,6 / 129,3 N): `taban-analiz.json` yenilenmiş, `model/lale.xml` eski. Fizik dosyalarının özetleri değişmedi.
  - Sapma: `komut` eski anlamında (satır başına, `t` ile aynı boy) kaldı; `komut_t` o komutun gönderildiği an. Komut yoksa ikisi NaN. `dur` / `birak` `olay` listesinde.
  - Sapma: sonar bugünkü firmware'de yok (TASLAK), o yüzden 2. katmanda `oneri_sonar`. K1–K3'te sonar kapalı.
  - Sapma: mükemmel labirentte döngü yok; "kapalı döngü" START'tan gidip START'a dönüş.
  - Sapma: "üç veri hızı" ayrı koşu değil: aynı koşudan 10 Hz (gerçek `odo` iletisi), 50 ve 100 Hz (tik) okunuyor.
- 2026-12-24 21:11 **Aşama A bitti.** § 2 kapısı yeniden geçti; `testler.test_veri` 12/12. Düzeltilen hata: IMU `qpos`'u okuyordu, yer gerçeği (`dunya.poz()`) ise `mj_step` sonrası 1 ms geride olan `xquat`'ı; dönerken 0,03° fark çıkıyordu. IMU aynı kaynağa bağlandı (ölçüt gevşetilmedi).
  - Var olan testler: `gezinme.testler` 19 geçti, `kesif.testler.test_kesif` 10, `test_lidar + test_enkoder_ariza` 17, `kod/testler/kos.py` 78 geçti + 2 atlandı; `test_fizik` 4 geçti, 2 kaldı (benden önce var, yukarıda). Koşulmayan: `labirent` testleri (başkasının commit'siz sonuç dosyasını yazıyor), `konumlama` ve öteki `kesif` testleri. Fizik dosyalarının özetleri iş öncesiyle aynı.
  - Ders 7 sınaması bitti ("SON"), pilot üretim serbest.
- 2026-12-24 21:27 **Aşama B ve C bitti, DURULDU** (aşama D'ye geçilmedi; Yönetim "devam" demeden `--asama tam` koşma).
  - B: 179 kayıt, 34,5 MB, 124 s (iki süreç). `denetle.py --asama pilot --yeniden 5`: 0 hata, 5/5 aynı, 1 not (c48 10° rampa patinajı).
  - İlk denetim 24 hata verdi, kayıtlar sağlamdı: yerinde dönüşte dönme merkezi dingil ortasından 6–12 mm yanda (robot 2 cm oynuyor ama işaretli ileri yol birikiyor), pay artık tekerin yoluna göre (oran aynı, %8). c48 / 10°'de ön teker gereken T/N 0,39 > µ 0,31: gerçek patinaj, ayrı bildiriliyor.
  - C: dört `coz_*` çalışıyor, `rapor.html` hazır. `coz_motor` toplu hesaba çevrildi (dakikalar -> 5 s).
  - **Bulgu:** `kesif/slam.py` `koridor_3`'te ilerlemeyi yutuyor; `sinama_slam_canli.py` ile kaydedici olmadan da doğrulandı (gerçek 7,2 m, SLAM 0,3 m). Labirentte rms 2,6 cm.
  - **Bulgu:** 360° dönüşten µ çıkmıyor: omni makaranın yan sürtünmesi oranı µ'den çok oynatıyor (`duyarlilik_donus.py`).
  - **Bulgu:** LiDAR kesilince beyin sürüyor; bugünkü firmware'de olmayan sonar kuralı kapalıyken kişiye çarptı.
  - Sapma: UMBmark kapalı formülü yerine en küçük kareler. K2'deki %0,1–0,3 hata iyimser (hesap ile benzetici aynı denklem).
  - Aşama D için öneri: K4'e "sonar kapalı + LiDAR donuk / gecikmeli" ekle.
- 2026-12-24 21:32 **Aşama D başladı** (Yönetim onayladı; ders 7 bekleme şartı kalktı). Eklenenler: `k2b` (motor farkı + gerilim oynaması, `kurulum.motor_boz`), K4'te sonar kapalı donma / gecikme / arızasız, K3'te koşuya göre değişen IMU hatası.
  - `engel_tasi`: `engel_tasi_hatasi.py`. MuJoCo'nun derlemede kurduğu kutu ağacı taşınan geom'u izlemiyor. **Düzeltme:** hata her sahnede yok; `koridor_3`'te var, boş zeminde yok (pilotta genel sanmıştım).
  - Üretim: `uret.py --kume k3 k4 k1 k2 k2b --asama tam --surec 2` (kaldığı yerden sürer); sınav yalnız `--sinav-ac` ile, tüketiciler donduktan sonra BİR KEZ.
