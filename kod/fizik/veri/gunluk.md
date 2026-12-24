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
