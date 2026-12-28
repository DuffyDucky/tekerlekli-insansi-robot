# Blok F (kablaj 14 ve 15) gerçekler dosyası

Hazırlık: 27.12.2026. Ders kodu ve model yok.
Kapsam: ders 14 “Boyun ve gövde” (G17, S09, S10, U03, H02, AU3; 12 damar), ders 15 “Göğüs ve USB” (G21, U05, U06; 4 damar). Liste `kablaj3d/src/dersler/dizin.js:15-21` ile `kablolar.json` arasında tutuyor.

İşaret: **[K]** kayıtta, **[Ö]** öneri (ekranda “öneri”), **[Ölç]** parça gelince ölçülür, **[T]** tahmin, **[Ç]** çıkarım, **[H]** bu dosyada hesaplandı, **[M]** bilgisayar modeli (elle denenmedi).

Kaynak kısaltmaları:

| Kısa ad | Dosya |
|---|---|
| kablolar | `planlama/adim3/kablolar.json` |
| kart-ek, sira, yuzler, ek | `kablaj/kaynak/*.json` |
| ön-karar | `planlama/adim3/kablolama-on-kararlar.md` |
| F10p | `planlama/d158/F10p-fis-gecis-analizi.md` |
| elektrik | `planlama/adim3/elektrik.md` |
| maliyet | `planlama/maliyet.json` (sayı satır numarasıdır) |
| rehber | `rehber/veri/rehber-veri.json` |
| arayuz | `tasarim/freecad/arayuz.py` |
| yollar | `kablaj3d/src/harita-yollar.json` |

Çelişkide sıra: kafa kablolarında yalnız **kablolar** geçerli. 28.11 rehberi eski kafayı anlatır.

---

## 0. Açık cevap: şimdi yazılabilir mi?

| Ders | Cevap | Şart |
|---|---|---|
| **14** | **Evet, şartlı.** | Dört kafa ucu (G17, U03, H02, AU3) yakın planda, yeri “temsilî” diye gösterilir. Montaj 10 bitince yalnız bu dört ucun sahnesi yenilenir. H02’nin tünel adımı “bekle” ile biter: ürünü seçilmedi |
| **15** | **Evet.** Kafayla ilgisi yok | Ders üç bölüme ayrılır (A, B, C), çünkü gerçekte üç ayrı günde yapılır. Port yeri ve üç 90° parça “gelince bak” |

Montaj 10, montaj 12–13 ve kablaj 12–13 beklenmeden ikisi de yazılabilir. Kanıt § 5’te.

---

## 1. Değişmez kurallar

1. Robot iki derste de enerjisiz: akü fişi (XT60) ayrı, F3 ve F6 yuvası boş. İlk enerji ders 17. Tek istisna ders 15 A’daki yüklü ölçüm: akü değil, tezgâh kaynağı; robottan ayrılmış regülatör.
2. Sağ = robota önden bakanın sağı = +X. Y yukarı, Z ileri, mm. Kafa yerel y + 1290 = robot y’si.
3. Boyun tünelinden **takılı fişle kablo geçirilmez** (§ 3.3). Lehim eki ve kablo bağı tünelde, kablo odasında ve eklemde olmaz [K: kart-ek 2457-2550].
4. Acil stop basılıyken **enerjili kalanlar**: G17, U03, H02, AU3, G21, U05, U06. **Kesilenler**: S09, S10 [K: kablolar `acil_stopta_enerjili`].
5. PAM8403’ün L− ve R− ucu **GND değildir**; GND’ye, şaseye ya da birbirine bağlanmaz.
6. Sessizlik tek başına geçer not değil: ötmemesi gereken her ölçümden önce aynı iki uç, ötmesi gereken bir yere değdirilir.
7. “USB 3”, “port 1”, “Y4” gibi adlar projenin numarasıdır, parçada yazmaz. Etiketle.

---

## 2. Dokuz kablo, on altı damar

### 2.1 Damar tablosu

| Damar | A ucu | B ucu | Tel | Kayıt satırı (kablolar) |
|---|---|---|---|---|
| **G17 +** | Sigorta kutusu, **F3** çıkışı (5 A). Dişi uç 6,4 mm [Ö, § 6-4] | Kafa giriş kartı, giriş klemensi **+12 V** (2 pin, 5,08 mm vidalı) | 18 AWG (0,82 mm²) kırmızı | 2736, damar 2751 |
| **G17 −** | Yıldız barası **Y4**, kırmızı M5 pabuç | Aynı klemens **GND** | 18 AWG siyah | damar 2760 |
| **S09 V+** | Dağıtım kartı C, PAN **+** (orta pin) | Pan servosu **V+** (fişin ortası) | 22 AWG, kırmızı | 6565, damar 6580–6598 |
| **S09 GND** | PAN **−** | Pan servosu **GND** | 22 AWG, koyu (siyah ya da kahverengi) | aynı |
| **S09 sinyal** | PAN **S** (PCA K4’ten gelir) | Pan servosu **sinyal** | 22 AWG, açık (turuncu, sarı ya da beyaz) | aynı |
| **S10 V+** | Dağıtım kartı C, TILT **+** (orta pin) | Tilt servosu **V+** | 22 AWG, kırmızı | 6678, damar 6693–6711 |
| **S10 GND** | TILT **−** | Tilt servosu **GND** | 22 AWG, koyu | aynı |
| **S10 sinyal** | TILT **S** (PCA K9’dan gelir) | Tilt servosu **sinyal** | 22 AWG, açık | aynı |
| **U03 USB** | Pi 5 **“USB 3”**: siyah (USB 2.0) yığının **üst** portu | Hub’ın kendi 130 mm kablosunun erkek fişi | Hazır USB 2.0 uzatma, A erkek → A dişi, ≈ 1 m | 7355, damar 7370 |
| **H02 HDMI** | Pi 5 **micro HDMI 1** | Göğüs ekranı **HDMI**, 90° adaptörle | Hazır micro HDMI → HDMI A, Ø ≤ 6 mm | 7714, damar 7729 |
| **AU3 +** | PAM8403 **L+** (lehim) | Hoparlör 4 Ω 3 W **+** (lehim) | 2 × 0,50 mm² kordon, işaretli damar | 8080, damar 8095 |
| **AU3 −** | PAM8403 **L−** (lehim) | Hoparlör **−** (lehim) | Kordonun işaretsiz damarı | damar 8104 |
| **G21 +** | Göğüs regülatörü **OUT+** (lehim pedi) | Ekran 12 V jakı **+**: 90° DC jak fişi, lehim | 18 AWG kırmızı | 3152, damar 3167 |
| **G21 −** | Göğüs regülatörü **OUT−** (lehim pedi) | Jak fişinin **−** kontağı | 18 AWG siyah | damar 3176 |
| **U05 USB** | Hub **port 1** | Göğüs ekranı **TOUCH** (micro B), 90° | Hazır USB-A → micro B | 7457, damar 7472 |
| **U06 USB** | Hub **port 2** | ESP32 **micro USB** | Hazır USB-A → micro B, 2 m; kırmızı (VBUS) damarda seri 1N5819 | 7542, damar 7557 |

Makaron: G17 ve G21 kırmızı, S09 ve S10 sarı, AU3 beyaz, hazır kablolarda yok. Her hat iki ucundan etiketlenir.

### 2.2 Boy ve kesinlik

Hiçbir boy **ölçülmedi**. “Yol” bir gösterim şemasıdır (`tasarim/freecad/lale158/lale158-kontrol.json#kablo_ozet`), “önerilen” = yol × 1,25; U03, U05, U06’da ayrıca 150 mm kapak payı [K].

| Kablo | Yol | Önerilen / tahmin | Pay [H] | Durum |
|---|---|---|---|---|
| G17 | kayıtta yok (`boy: null`) | 2050 [T]; tünelli gerçek yol ≈ 1820 [H, § 3.4] | ≈ 230 | teyit edilecek |
| S09 | yok (Manhattan 1215) | 1550 [T] | – | **kesin** (tek kesin kayıt; boyu yine tahmin) |
| S10 | yok (Manhattan 1380) | 1750 [T] | – | teyit edilecek |
| U03 | 617 | 920 | 303 | teyit edilecek |
| H02 | 757 | 950 | 193 | teyit edilecek |
| AU3 | 824 | 1030 | 206 | teyit edilecek |
| G21 | 1376 | 1720 | 344 | teyit edilecek |
| U05 | 395 | 640 | 245 | teyit edilecek |
| U06 | 1129 | 1560 | 431 | teyit edilecek |

Kesme kuralı [K: kart-ek]: parçalar yerine vidalıyken iple ölç, her uca 20 mm ekle. Ölçü tahmini %30’dan çok aşarsa dur, sor.

### 2.3 Uç uç ayrıntı

**G17** (F3 5 A, normal ≈ 1,55 A [K: elektrik])
- Tünelden **fişsiz** geçer, uçları sonra yapılır (kablolar `sonlandirma`).
- Kafa giriş kartında üç klemens var: G17, K01, K02; + uçları ve − uçları kart üstünde ≥ 18 AWG tel köprüyle birleşik. Girişte P6KE18A (yönlü koruma diyodu) var.
- İnce telli uç klemens için **kalaylanmaz**; bükülür, yüksük varsa yüksük.
- Y4’te bugün üç pabuç var: G18 −, köprü 3–4, köprü 4–5. G17 − dördüncü olur ve Y4 **dolar** (sınır 4) [K: yuzler 5784, sira 561]. Ders 4 Y4 somununu sıkmıştı: sök, ekle, yeniden sık.
- Gerilim düşümü [H]: 1,55 A’de ≈ 0,13 V.

**S09 ve S10**
- Kart C çıkış sırası S, +, − (öneri düzen; kart üstünde işaretli) [K: kart-ek]. Koyu tel “−” pinine.
- Boy > 1 m: iki uzatma **ortadan** eklenir. Makaron önce geçer, aynı renk aynı renge, ekler 10 mm kaydırılır, her eke makaron, üstüne geniş makaron.
- 22 AWG (≈ 2,25 A), XL4016’nın ≈ 10 A sınırıyla korunur: kayıtlı istisna. Kısa devre denemesi ders 18’de, **yedek** uzatmayla yapılır; bu derslerde yapılmaz.
- S09 tünele girmez: pan servosu servo yuvasının içindedir. Servonun kendi kablosu 10 mm’lik yarıktan arka kanala iner ve oradan yer kaplar.

**U03**
- Hub yalnız USB 2.0. Mavi (USB 3.0) porta takılırsa bozulmaz, yalnız plan tutmaz.
- Bu hat kesilirse ESP32 ile dokunmatik birlikte düşer.

**H02**
- Pi 5’te iki micro HDMI var. HDMI **1** kullanılır; hangisi olduğu kart yazısından okunur [Ölç].
- Ekranda **HDMI** yazan girişe takılır. Yanındaki mini HDMI ağzı görüntü girişi değil, VGA kablosu içindir (üretici).

**AU3**
- Kutup, kafa ucu lehimlenmeden **önce** iki uç boştayken süreklilikle bulunur ve işaretlenir [K: rehber 14294].
- Hoparlör ucu montaj 12’de lehimlenir (`montaj3d/referans/kabuk-govde.md` § 5). Ders 14 onu işaretli ve bantlı bırakır.

**G21** (F6 3 A; ekran ≈ 0,5 A, en çok 1 A)
- Kayıt uç türüne “modul-vidali” der; satıcı fotoğrafında delikli **lehim pedi** var [K: yuzler 2737]. Ped esas.
- Ped düzeni (hazır model): sol kenar IN−, IN+; sağ kenar OUT+, OUT−. Kartta ters kutup koruması **yok**.
- Jak kutbu ekranın **kendi adaptör fişinden** ölçülür: kırmızı uç fişin içine, siyah uç dışına [K: sira 15]. Belgede kutup ve jak ölçüsü **bulunamadı**; 5,5 × 2,1 mm varsayımdır.

**U05**
- Hub ucu kapak gününe kadar boşta. Ekran ucu montaj 13’te takılır.
- Dokunmatik akımı ≈ 5 V 80 mA (üretici).
- Port 1 = üst yüzde kablodan en uzak port [Ö: yuzler 5190]. Satıcı fotoğrafında üç port üstte, bir port **uçtadır**; üstteki en uzak port esas alınır, uçtaki boş kalır.

**U06**
- Kılıf ESP32 ucuna ≈ 10 cm kala 3 cm açılır; **yalnız VBUS** damarı kesilir (genelde kırmızı, süreklilikle bulunur). D+, D−, GND ve ekran örgüsüne dokunulmaz.
- 1N5819: **bantsız uç hub tarafı** (anot), **bantlı uç ESP32 tarafı** (katot) [K: rehber 14189, sira 1049].
- ESP32 kartında kendi VBUS→VIN diyodu varsa eklenmez. Yaygın DevKit V1 şemasında bu diyot var (SS14, tek kaynak): bu kartta ölçülür [Ölç].

### 2.4 Fiş pinleri

| Fiş | Sıra |
|---|---|
| USB-A | 1 VBUS, 2 D−, 3 D+, 4 GND |
| micro B | 1 VBUS, 2 D−, 3 D+, 4 ID (boş), 5 GND |
| Servo (JR) | sinyal, V+ (orta), GND |

HDMI’de tek tek damar bağlanmaz, pin tablosu gerekmez.

---

## 3. Yol

### 3.1 Güzergâh (koordinatlar yollar dosyasından, robot mm’si)

| Kablo | Sırayla | CAD’de |
|---|---|---|
| **G17** | F3 (−20; 215; −203) → Y4 yakını → elektronik katı → direk **ön** yüzü (−24; 262…1215; 26) → travers altından **arkaya** → alt çıkış (z −30) → tünel → kafa | Direk yolu var. CAD çizimi tünele girmiyor, pan servosunda (0; 1325; 20) bitiyor. **Haritada düzeltildi (28.12.2026):** tünelden geçer, kafa giriş kartında (K01’in başı) biter; ön → arka geçişi ve son parça kesik çizgi |
| **S09** | Kart C (112; 201; −77) → direk **arka** yüzü (−6; 262…1215; −26) → pan servosu (0; 1334; 10) | Uçlar şema, direk var |
| **S10** | Kart C → direk arka yüzü (6; …; −26) → alt çıkış → tünel → tilt servosu (6; 1491; 15) | Uçlar şema, CAD’de tünel çizilmemiş. **Haritada düzeltildi (28.12.2026):** tünelden geçer |
| **U03** | Pi (46; 1530; −30) → tabla geçişi → tünel → travers arkası → hub (47,5; 1161; −71) | Var; hub’ın 130 mm kablosu yola dahil |
| **H02** | Pi (−3; 1522; 25) → tabla geçişi → tünel → direğin solu → ekran portu (−110; 1119; 82) | Var; port yeri [T] |
| **AU3** | PAM8403 (−125; 1551; −3) → tabla geçişi → tünel → sağ ön → hoparlör (49; 984; 74) | Var |
| **G21** | Regülatör (45; 215; −160) → etek üst plakası geçişi (8; 262; −40) → direk arkası (z −28) → y 1190’da sola → ekran jakı (−110; 1088; 90) | Var; regülatörün yeri [Ö] |
| **U05** | Hub (47,5; 1121; −21) → direğin arkasından sola → TOUCH (−110; 1100; 87) | Var; port yeri [T] |
| **U06** | Hub (47,5; 1101; −21) → direk arkası (14; …; −26) → (14; 262; −40) → elektronik katı z 37 şeridi → ESP32 +X yüzü (109,5; 201; 75) | Var |

Boyundan geçen beş kablo: **U03, H02, S10, AU3, G17**. S09, G21, U05, U06 boyundan geçmez.

### 3.2 Tünel, yukarıdan aşağı (kafa yerel y; CAD’de var)

Kaynak: `tasarim/freecad/kafa/kafa7_parcalar.py:137-250`, `tasarim/freecad/kafa/boyun-tunel-deneme.json`.

| # | Yer | Ölçü |
|---|---|---|
| 1 | Kafa tablasındaki geçiş | x −50…−37 (13 mm) |
| 2 | Sol yanağın dışı → çatal tabanı deliği | Ø28 |
| 3 | Adaptör ve milin içi | Ø32, y 96’ya kadar |
| 4 | Mil penceresi (yana çıkış) | 20 × 10, y 53–63 |
| 5 | Kablo odası (pan döndükçe kablo burada kayar) | yarıçap 27,5; mille arası 7,4 mm; y ≈ 46–62 |
| 6 | Basamak (**en dar yer**) | y 40–46; ortada açıklık ≈ 3 mm |
| 7 | Servo yuvasının arka kanalı (kapalı) | 20 × 7,8; y 6–40 |
| 8 | Alt çıkış, dik dönüş | 20 × 12 (12 yalnız x −8…0), z −30 |

- Kablo alanı 69,9 mm²: kanal %44,8, pencere %39,9, alt çıkış %34,3 [K: ön-karar § 4; kablo çapları T].
- Yan yana dizilirse 23,4 mm eder, kanal 20 mm [H]: kablolar iki kat yatar. Odada HDMI ile USB üst üste sığmaz (10 > 7,4), **alt alta** yatmalı [H].

### 3.3 Fiş geçer mi [M: F10p; fiş ölçüleri varsayım]

Geçebilen en büyük katı fiş ≈ **8 geniş × 3 kalın × 15 boy**.

| Kablo, uç | Ölçü | Sonuç |
|---|---|---|
| U03, USB-A erkek (kılıfsız metal bile) | 12 × 4,5 × 14 | **GEÇMEZ** |
| H02, kalıplı micro HDMI | ≥ 4,5 kalın | **GEÇMEZ** |
| H02, kalıpsız metal uç | 6,4 × 2,8 × 8 | geçer |
| S10, servo ucu: erkek (kılıflı) JR | 10,3 × 4,0 × 18 (Pololu çizimi) | **GEÇMEZ** [Ç: üç ölçüsü de sınırın üstünde] |
| S10, kart ucu: dişi JR | 7,9 × 2,75 × 14 (Pololu çizimi) | sınırın içinde, **dar geçer** [Ç; F10p’nin 8 × 3 × 15 koşusu geçti] |
| AU3, G17 | fişsiz | geçer |

**Kayıttaki “fişi ≤ 13 × 7 ise geçer” şartı (maliyet 139, kart-ek 2751) yetersiz:** o şart, bu analizden önce yazıldı. Kesin cevap basılacak deneme parçasındadır (`tasarim/freecad/kafa/stl/boyun-tunel-deneme.stl`, ≈ 68 g, ≈ 1 sa 55 dk, basılmadı).

### 3.4 Geçirme yöntemi [Ö]

Kayıt “erkek uç aşağıdan yukarı” der. Öneri **tersi**: hazır fiş kafada kalır, kesik ya da ince uç yukarıdan aşağı iner. Böylece tünelden fiş geçmez, CAD değişmez.

| Sıra | Kablo | Tünelden geçen uç | Sonra |
|---|---|---|---|
| 1 | U03 | Uzatmanın **dişi ucuna yakın kesilen** ucu | Gövdede, tünelin altındaki sabit kısımda dört damar eki. Erkek parça ≥ 550 mm kalsın: Pi’den alt çıkışa 444 [H] + ek payı |
| 2 | H02 | Şerit HDMI’nin çıplak ucu (10–10,7 mm geniş, ≈ 0,5 mm ince) | İki takılır uç sonra takılır. **Ürün seçilmedi: bu adım “bekle”** |
| 3 | S10 | Servo parçasının kesik ucu | Eki tünelin altında, direkte |
| 4 | AU3 | Çıplak kordon | Hoparlör ucu işaretli, bantlı |
| 5 | G17 | Çıplak iki tel, aşağıdan yukarı (alt uç ders 14’ün başında döşenir) | Kafa ucu soyulur, klemense girer |

- U03’te D+ ve D− bükümü ek yerinde en çok 1 cm açılır [K: ön-karar § 4]. Ekran örgüsü de birleştirilir.
- Her kablo geçince pan −90…+90 ve tilt −13…+13 **elle** çevrilir. Kablo gerilmez, ezilmez. Pan 90°’de odada kayma ≈ 37 mm [H]: bu boy odada ve tilt üstünde gevşek bırakılır.
- Açılar: CAD pan ±180, kablo halkası ±90, yazılım ±45. Tilt CAD −25…40, teyit şartı ±13.
- G17’nin gerçek yolu [H]: taban ve direk 1364 + önden arkaya 67 + tünel 355 + kafa 34 ≈ 1820 mm. **Kesmeden önce iple ölç.**
- Şerit yalnız yassı yönünde bükülür. Pan dönüşünde burulmaya dayanıp dayanmadığı **denenmedi**.

---

## 4. Yapılış, tuzaklar, ölçümler

### 4.1 Uç hazırlığı

| Uç | Soyma | Nasıl |
|---|---|---|
| G17 kafa, klemens | ≈ 6–7 mm [T; klemens gelince bak] | Bük, sok, sık, çek |
| G17 +, F3 | ≈ 6 mm [T] | Kırmızı 6,4 mm dişi uç, pabuç pensesi, çek. En sonda takılır |
| G17 −, Y4 | ≈ 6 mm [T] | Kırmızı M5 pabuç, düz pul, yaylı pul, somun, 8 anahtar |
| S09, S10 eki | 10 mm [T] | Makaron önce, lehim, makaron |
| U03 eki | Kılıf ≈ 25 mm, damar ≈ 5 mm [T] | Renk renge; ekler kaydırılır; tek tek makaron, örgü, geniş makaron |
| AU3 kafa ucu | ≈ 4 mm [T] | Kalayla, L+ ve L− pedine. Komşu pede taşma yok |
| G21 regülatör ucu | ≈ 5 mm [K] | Kalayla, pede lehimle, makaron |
| G21 jak | ≈ 4 mm [T] | **Kapak ve makaron önce tele**, sonra lehim, sonra kapak |
| U06 diyot | VBUS damarı ≈ 5 mm [T] | Makaron önce; bantlı uç ESP32’ye; makaron; kılıf yerine makaron |

Alet: soyucu, yan keski, pabuç pensesi, havya, makaron tabancası, düz tornavida, 8 anahtar, multimetre, kumpas, ip, etiket, bant, kılavuz tel.

### 4.2 Yanlış takılırsa

| Hata | Sonuç |
|---|---|
| G17 + ve − ters | P6KE18A iletir, F3 atmalı [Ç]. Kafa kartları zarar görebilir. **Hızlandırılmaz** |
| G21 + ve − ters (pedde ya da jakta) | Koruma yok: **ekran ya da kart yanar**. **Hızlandırılmaz** |
| G21’in teli OUT yerine IN pedine | Ekrana ayarsız gerilim gider. **Hızlandırılmaz** |
| G21’in jakı hub’a takılır | Satıcı fotoğrafında hub’ın yanında bir jak ağzı var [Ç]. 12 V, hub’ı ve ona bağlı USB’leri yakabilir. Jak bantlı ve etiketli durur |
| Servo fişi ters | V+ ortada kalır, sinyal ile GND yer değişir: servo çalışmaz, PCA çıkışı zorlanabilir [Ç] |
| S09 ile S10 yer değişir | Yanmaz; “sağa bak” deyince kafa eğilir. Etiketle, ölçümle ayır |
| AU3 − GND’ye | Amfi zarar görebilir. **Hızlandırılmaz** |
| AU3 ters | Tek hoparlörde fark duyulmaz; kayda uymaz, düzelt |
| U06 diyodu ters | Yanmaz; ESP32 USB’den görünmez |
| U06’da VBUS yerine başka damar kesilir | Haberleşme yok. Kesmeden önce ölç |
| U03 ekinde D+ ve D− ters | Hub görünmez, yanmaz. VBUS ile GND ters: **hub yanabilir**, hızlandırılmaz |
| H02 mini HDMI ağzına zorlanır | Port kırılır |

### 4.3 Ölçümler

Hepsi enerjisiz, akü ayrık (son iki satır dışında).

| # | Ne | Beklenen | Tuzak |
|---|---|---|---|
| 14-a | S09 ve S10: kart ucu ↔ servo ucu, aynı damar | öter | Servo **takılmadan** ölç |
| 14-b | S09 ve S10: komşu damarlar | susar | Önce ötenle dene |
| 14-c | U03 eki: VBUS, D−, D+, GND aynı pine | öter; komşular susar | Fişler boşta |
| 14-d | AU3: işaretli damar iki uçta | öter | Lehimden **önce** |
| 14-e | AU3 L+ ↔ L− ve L− ↔ GND | susar | Hoparlör **bağlı değilken**; bağlıyken ≈ 4 Ω, öter. L− ↔ GND ilk ölçüm [Ç]: öterse dur, sor |
| 14-f | G17: F3 ucu ↔ kafa + ; Y4 ↔ kafa GND | öter | F3 dişi ucu kutuya takılmadan |
| 14-g | G17: F3 ucu ↔ kafa GND | sürekli ötmez | Kafa kartları bağlıysa kondansatörler yüzünden bir an ötebilir [Ç] |
| 15-a | Adaptör fişinin kutbu | + ya da eksi işareti, kâğıda | Adaptör prizde; yalnız ölçü aleti |
| 15-b | OUT+ ↔ jak +, OUT− ↔ jak − ; çapraz | öter ; susar | Jak takılı değilken |
| 15-c | U06 VBUS, diyot kademesi: hub ucu kırmızı prob, ESP32 ucu siyah prob ; tersi | 0,15–0,45 V ; geçmez | Listedeki ölçü aletinde ekranda 080–450 (mV) ; ters yönde yalnız `1` (`blokB-gercekler.md:78-79`). İki yönde de 0’a yakın: diyot kısa devre. İki yönde de `1`: ek kopuk. İlk yönde `1`, tersinde sayı: diyot ters. Kablo iki uçtan da boşta |
| 15-d | ESP32 kartı: fişin VBUS metali (kırmızı prob) → VIN (siyah prob), diyot kademesi | kartta diyot **yoksa** 0’a yakın (düz yol) ; **varsa** 080–450 (mV) | Kabloyu **kesmeden** önce, fiş ESP32’de takılı. 080–450 çıkarsa ek diyot takılmaz, kablo kesilmez. Yalnız `1` “diyot yok” demek değildir: fiş tam girmemiş ya da yol yok, yeniden ölç (düzeltildi 28.12.2026) |
| 15-e | Regülatör, tezgâh kaynağı 12,8 V, sınır 2 A, çıkışta 24 Ω (≥ 10 W) | 11,4–12,6 V; çıkış ≈ 0,5 A, 6 W [H]; giriş ≈ 0,6–0,7 A [T] | Direnç ısınır, elleme. G20’nin iki teli F6 ve Y5’ten çıkarılmış olmalı [Ö] |
| 15-f | Kaynak kapalı, çıkış ≈ 0 V, sonra ekran | – | Sıra bozulmaz: ölçüm → ekran → F6’ya 3 A |

Kayıtlı kapılar: K9-1…K9-5 (sira 1290-1337), K11-1…K11-4 (sira 1770-1816).

---

## 5. Bağımlılık: kanıtlı cevap

### 5.1 Ders 14

| Uç | Bağlı olduğu | Hazır mı |
|---|---|---|
| G17 F3 ve Y4; S09 ve S10 kart C ucu | Taban, kablaj 4, 6, 8, 10 | **Evet** |
| Direk yolu, travers | Montaj 8 | **Evet** |
| Tünel, pan servosu (S09), **tilt servosu (S10)** | Montaj 9, canlıda (`montaj3d/referans/boyun.md`); kafa CAD’inden bağımsız | **Evet** |
| **G17 kafa giriş kartı** | Kartın yeri CAD’de yok | Kart modeli hazır (klemensleriyle); **yeri bekler** |
| **U03 Pi “USB 3”, H02 Pi micro HDMI 1** | Pi’nin kafadaki yeri; yeni ekran ve mikrofon kartı CAD’e girmedi (arayuz 1080 ve sonrası, “DOĞRULANMADI”) | Port kesin; **yer ve son 120–180 mm yol bekler** |
| **AU3 PAM8403** | Kafa sol duvarındaki yeri | Ped kesin; **yer bekler** |
| Hoparlör (AU3), ekran (H02), hub (U03) ucu | Montaj 12, 13, kapak | Derste zaten **boşta, etiketli** biter: beklemez |

- Kablaj 12 ve 13 veri vermez, yalnız önceki durumdur (kafa kartları takılı). Montaj 12–13 hiç gerekmez.
- Kafanın değişmesi **uç adlarını değiştirmez**: Pi USB 3 ve micro HDMI 1 aynı kaldı [K: elektrik 63, kablolar].
- Yazım şartı [Ö]: tabla geçişinin üstü ayrı bir “kafa kartları” yakın planı olsun, ekranda “kartların yeri temsilî” yazsın, konumlar **tek veri dosyasında** dursun. Montaj 10 bitince yalnız o dosya, dört kafa ucunun kamerası ve G17’nin son boyu yenilenir.
- Risk: Pi’nin yönü değişirse U03 ve H02’nin çıkış tarafı değişir. Sahne dışı veri (pin, renk, sıra, ölçüm) etkilenmez.
- Ek iş: G17 ve S10’un haritadaki yolu tünele sokuldu (28.12.2026, `harita-uret.py`; § 6-2).

### 5.2 Ders 15

| Bölüm | Gerçekte ne zaman | İş | Sahne |
|---|---|---|---|
| **A** | Ders 17’den **sonra**, montaj 11’den (etek) **önce** | Yüklü ölçüm; G21 regülatör ucu, direk yolu, jak; U06 diyodu, ESP32 ucu, direk yolu | Taban, direk: **hazır** |
| **B** | Montaj 13, ekran cebin **önünde** tutulurken | H02, G21, U05’in ekran uçları; sonra F6’ya 3 A | Ekranın arkası yeni model; kabuk soluk |
| **C** | Arka servis kapağı | U03, U05, U06’nın hub uçları | Hub yeni model |

- Neden bölünmeli: regülatör ve ESP32 eteğin altında kalır; gövde bantları kapanınca y 263–815 arasında açıklık yok; ekran cebe girince fişlere el uzanmaz (`montaj3d/referans/kabuk-govde.md` § 5, `kabuk-gogus-omuz.md` § 5). Yani montaj 11’den önce **en az A bölümü** yapılmış olmalı.
- Ekranın ve hub’ın robottaki yeri CAD’de var. Port duvarı x ≈ −110 yalnız fotoğraftan tahmin (arayuz 359-361).
- Ders tek sayfa kalabilir: her bölüm sonunda “buraya kadar; şunu bitirince dön” ekranı [Ö]. İki derse bölmek kayıtlı ders sayısını (18) bozar, önerilmez.

### 5.3 Yazım sırası önerisi

1. Ders 15 A: en çok hazır model, kafa ve kabuk gerekmez.
2. Ders 14: taban, direk, tünel; sonra kafa yakın planı.
3. Ders 15 B ve C.

---

## 6. Çelişkiler ve güvenli çözüm

| # | Kaynaklar | Güvenli geçici çözüm [Ö] |
|---|---|---|
| 1 | U03 ve H02 “hazır, sonlandırma işi yok” (kablolar 7355, 7714) ↔ fişler tünelden geçmiyor (F10p) | § 3.4 yöntemi. Kayıt değişmez; ders “öneri, deneme parçasında dene” der |
| 2 | G17 ve S10’un harita yolu tünele girmiyor (yollar) ↔ beş kablo tünelden iner (ön-karar § 4) | Derste tünelden çizilir. Harita yolu 28.12.2026’da `harita-uret.py` ile düzeltildi; öbür 71 kablonun yolu değişmedi |
| 3 | “Fişli uçlar kesilmez” (kart-ek) ↔ U03 kesiliyor | Yalnız U03 için sapma. S10’da zaten ek var: kural bozulmuyor |
| 4 | F3 çıkışı “vidalı klemens” (yuzler) ↔ ders 8 ve 9 dişi uç kullanıyor | Dişi uç. Kutu gelince bakılır. 18 AWG’ye uygun 6,4 mm dişi uç alım listesinde yok |
| 5 | G21 ucu “modul-vidali” (kablolar 3152) ↔ lehim pedi (yuzler 2737) | Ped |
| 6 | U05: 2 m kablo + 90° **adaptör** (kablolar) ↔ alınacak parça 90° **kablo** (maliyet 145) | Ders düz fiş gösterir, “bekle” der. Gelen kablo ≥ 640 mm ise tek başına; kısaysa USB-A uzatmayla. Satıcı fotoğrafında kısa görünüyor, boy yazmıyor |
| 7 | Servo uzatması: “fabrika JR uçlu” (kart-ek, ek 753) ↔ satıcı yazısı “iki ucu **erkek** JR” ↔ satıcı fotoğrafı **uçsuz makara** | Teslimde bak. Ders fişli gösterir. Uçsuz gelirse krimp gerekir ve pense yok: JR uçlu hazır uzatma alınır, uçları lehimle uydurulmaz |
| 8 | Ders 15 tek parça, kabukla birlikte (`montaj3d/PLAN.md:123`) ↔ alt uçlar etekten önce (rehber 14189, 14347) | A / B / C |
| 9 | G21 regülatör ucu “aşama 9” yani ilk enerjiden önce (sira) ↔ çıkış pedleri ders 17’de örtülü (`TASARIM.md` § 15) | TASARIM geçerli: G21, ders 17’den ve yüklü ölçümden sonra lehimlenir |
| 10 | Ekran gününde F6 takılır, sonra ölçülür (sira 1767, rehber 15852) ↔ F6 ölçüme kadar boş (`TASARIM.md` § 15.2) | TASARIM: tezgâh kaynağı, sonra ekran, sonra F6 |
| 11 | U06’ya 1N5819 şart ↔ kartta varsa takılmaz | Önce 15-d ölçümü. Ders iki sonucu da anlatır, akışta “takılır” |
| 12 | Kordon 2 × 0,50 (maliyet 142) ↔ satıcı fotoğrafında “2×30, 0,24” ≈ 1,36 mm² [H] | Teslimde dış ölçü: kalınsa tünelde fazla yer kaplar. Demet hesabı Ø4 sayıyor: bunu aşarsa 2 × 0,50 olanı iste |
| 13 | AU3 1030 mm ↔ kordon “1 metre × 2” | Tek parça ≥ 1,1 m istenir. İki parçaysa ek yalnız gövdede |
| 14 | Tilt ±13 (teyit) ↔ CAD −25…40 | ±13’te dene, fazlasını zorlama |
| 15 | G17 direğin ön kanalında ↔ ekran taşıyıcısının M6’sı aynı kanalda (rehber 16090) | Kablo bağları taşıyıcı bölgesine konmaz; montaj 13’te bakılır |
| 16 | Kafada QLED ve ReSpeaker Mic Array (CAD, rehber) ↔ Touch Display 2 ve 2-Mic HAT (elektrik) | Bu iki derste hiçbirinin adı geçmez |

### Yalnız proje sahibinin cevaplayabileceği sorular

| Soru | Cevap gelene kadar | Öneri |
|---|---|---|
| **H02 için şerit HDMI seti alınsın mı?** 1 m şerit + iki takılır uç (micro HDMI, HDMI A) | Ders H02’yi deneme parçasında takılı gösterir, “bekle” der | Evet; şerit ve iki uç **aynı markadan**. Kalıplı kablo tünelden geçmiyor, ayrıca listedeki ürün tükendi |
| **U03 uzatması kesilip gövdede eklensin mi?** Ürün de seçilmedi (maliyet 139) | Ders eki “öneri” diye gösterir | Evet; USB 2.0, kablo Ø ≤ 4–4,5 mm, ≈ 1 m. Fiş ölçüsü artık önemsiz |
| **Tünel deneme parçası basılsın mı?** ≈ 2 saat | “Denemeden kesme” uyarısı kalır | Evet, kablolar gelmeden |

Bunların dışındaki kararlar teknik; yukarıdaki öneriyle ilerlenebilir.

### Parça gelince ölçülecek

Ekran: jak çapı ve kutbu, port sırası, 90° fişlerin yönü. Hub: port düzeni, yan jak. Servo uzatması: uçlar ve renkler. ESP32: VBUS diyodu. Kordon ve HDMI: dış ölçü. Regülatör: kart ölçüsü ve yeri. F3 çıkışının ucu.

### Alım listesinde olmayan

24 Ω ≥ 10 W direnç; 18 AWG için 6,4 mm dişi uç; şerit HDMI’nin 1 m’liği. 1N5819 iki adet, iki yerde kullanılıyor: yedeği yok (maliyet 114). Kafa ekranı için alınmayan 30 cm’lik şerit setinin iki takılır ucu listede duruyor (maliyet 72, 197, 198): 30 cm H02’ye **yetmez**, uçlar kullanılabilir.

---

## 7. Modeller

### Hazır (`kablaj3d/src/modeller/`)

| İş | Dosya |
|---|---|
| Kutu, bara, somun, 8 anahtar | sigorta-kutusu, bara, somun-takimi, anahtar8 |
| Pabuç, dişi uç, sigorta | pabuc-ince (kırmızı), pabuc-pensesi, guc-parca `disi-uc`, `bicak-sigorta` |
| Kart C, kafa giriş kartı, klemens | dagitim-c-karti, kafa-giris-karti, klemens-508 |
| Göğüs regülatörü, çıkış örtüsü | blokD-parca `gogus-regulatoru`, `cikis-ortusu` |
| ESP32, düz micro B fişi, diyot | esp32, esp32-tasiyici, usb-fisi, diyot |
| Ek, makaron, bağ | ek, makaron, makaron-kapak, kablo-bagi |
| Aletler | soyucu, yan-keski, havya, lehimteli, isitabancasi, tornavida, multimetre, prob, tezgah-kaynagi, kiskac |
| Direk, travers, boyun, MG996R servo | `montaj3d/src/modeller/govde-parca.js`, `boyun-parca.js` (salt okunur kaynak) |

### Yapılacak

| Model | Ders | Ölçü kaynağı |
|---|---|---|
| Tünel kesiti ve deneme parçası | 14 | STL var (40 × 50 × 93), § 3.2 |
| Pi 5: siyah USB yığını, iki micro HDMI | 14 | `donanim/datasheet/pi5-step/`, `raspberry-pi-5-mechanical-drawing.pdf` |
| PAM8403 (pedleriyle) | 14 | 21 × 18 × 3,4 (CAD); pedler yuzler 3058-3068 |
| Servo fişi, dişi ve erkek | 14 | Dişi 7,9 × 2,75 × 14; erkek 10,3 × 4 × 18 (Pololu) |
| USB-A erkek ve dişi uç, dört damarlı kesit | 14, 15 | Metal uç 12 × 4,5 × 14 (F10p, standart) |
| Micro HDMI, HDMI A, şerit HDMI | 14, 15 | Metal 6,4 × 2,8; şerit 10,7 × 0,5 × 1000 (Waveshare). Uçların ölçüsü bulunamadı |
| Hoparlör (yalnız resim, ucu ders 14’te boşta) | 14 | Ø40 × 20, mıknatıs Ø22 (satıcı çizimi) |
| Ekranın arkası ve port girintisi | 15 | 284,65 × 182,25 × 29,5; portlar arayuz 359-361 [T] |
| Hub | 15 | 72 × 25 × 19, kablo 130 mm; üç üst, bir uç port, anahtar kablo tarafında (fotoğraf) |
| 90° HDMI adaptör, 90° micro B, 90° DC jak | 15 | Yalnız fotoğraf; ölçü bulunamadı |
| 24 Ω taş direnç | 15 | Ölçü [T] |

---

## 8. Adım taslağı (kod yok)

“Yavaş” = hızlandırılmaz.

### Ders 14 · Boyun ve gövde

| Aşama | İşler | Tuzak |
|---|---|---|
| 1 Güvenlik | Akü fişi ayrı mı, F3 boş mu bak | Fiş takılıysa ders ilerlemez |
| 2 Fiş denemesi | Deneme parçasında USB-A’yı dene: takılır. Servo telini dene: geçer | Zorla itmek: fişi kırar |
| 3 S09 | İki uzatmayı ekle; direkten döşe; kart C PAN’a ve pan servosuna tak | Makaronu lehimden sonra hatırlamak; koyu tel “−” dışına (**yavaş**) |
| 4 G17 alt yol | Teli direğin önünden döşe, travers altından arkaya al; uçları boşta, etiketli bırak | Şimdiden pabuç takmak: ucu tünele sığmaz |
| 5 Tünel | U03 kesik uç → H02 (bekle) → S10 kesik uç → AU3 → G17; her birinden sonra pan ve tilt’i elle çevir | Sıra; kabloyu üst üste bindirmek; bağı tünelde sıkmak |
| 6 Gövde ekleri | U03 dört damar eki (**yavaş**), S10 eki; ölçüm 14-a, b, c | VBUS ile GND’yi karıştırmak; eki tünelde bırakmak |
| 7 Kafa uçları (yer temsilî) | U03 → Pi siyah yığın üst; S10 → tilt servosu; H02 → HDMI 1 yeri göster, etiketle | Mavi port; yanlış micro HDMI |
| 8 AU3 | Damarı bul, işaretle, L+ ve L−’ye lehimle (**yavaş**); 14-d, e | “−” diye GND’ye lehimlemek |
| 9 G17 uçları | Kafa klemensi + ve GND (**yavaş**); çek; Y4 somununu sök, dördüncü pabucu koy, sık; ölçüm 14-f, g; en son F3 dişi ucu | + ile − ters; Y4 yerine Y3; F3 yerine F2 |
| 10 Kapanış | Bağla; H02, U03, AU3 alt uçlarını etiketle, bantla. F3 boş kalır, ders 17 | “Bitti, akü takayım” |

### Ders 15 · Göğüs ve USB

| Aşama | İşler | Tuzak |
|---|---|---|
| **A1** Güvenlik | Ders 17 bitti mi; akü ayrı; F6 boş | F6’yı “artık takılır” sanmak |
| **A2** Yüklü ölçüm | G20’yi F6 ve Y5’ten çıkar; 24 Ω’u bağla; kaynak 12,8 V, 2 A; 11,4–12,6 V oku; kapat, G20’yi geri tak (**yavaş**) | Önce ekranı bağlamak; sıcak direnci tutmak |
| **A3** G21 | Adaptörden kutbu oku; pedlere lehimle; direkten döşe; jakı lehimle; 15-b; bantla, etiketle (**yavaş**) | Kapağı tele geçirmeden lehimlemek; IN ile OUT; kutup |
| **A4** U06 | ESP32’de 15-d; VBUS’u bul; kes; diyodu lehimle; 15-c; ESP32’ye tak; direkten çıkar (**yavaş**) | Diyot ters; dört damarı birden kesmek |
| Dur ekranı | “Şimdi montaj 11, 12, 13” | – |
| **B1** Ekran fişleri | Ekranı cebin önünde tut; HDMI, 12 V jak, TOUCH | Mini HDMI ağzı; önce içeri itmek |
| **B2** F6 | Akü ayrıkken 3 A’yı tak | 5 A takmak; ekran bağlanmadan takmak |
| Dur ekranı | “Kapak gününde dön” | – |
| **C1** Hub | U03 dişi ucu ↔ hub’ın kablosu; U05 → port 1; U06 → port 2; hub anahtarı **açık**; 150 mm payı topla | Kapağı kablo gerginken kapatmak; hub anahtarını kapalı bırakmak |
| **C2** Kapanış | Fişleri çekerek dene, etiketleri oku; ilk enerji değil, deneme ders 18’de | – |

U06’nın artan ≈ 0,4 m’si ile U05’in 2 m kablo kullanılırsa artan ≈ 1,3 m’sinin toplanacağı yer kayıtta yok [Ö]: hub’ın altında, direğin arkasında sarmal, iki bağ; servis kapağına değmesin.

---

## 9. Doğrulanamayanlar

- Dokuz kablonun hiçbirinin boyu ölçülmedi. G17, S09, S10 için tasarlanmış tam yol da yok.
- Fiş geçişi yalnız model; deneme parçası basılmadı.
- Şerit HDMI’nin 1 m’de 1080p verip vermediği ve boyun dönüşüne dayanıp dayanmadığı. Adafruit kendi setini 1080p’de denediğini yazıyor, hangi boyda denediğini yazmıyor.
- Ekranın jak ölçüsü, kutbu, port sırası; 90° fişlerin yönü.
- Kafa kartlarının yeni yeri (montaj 10).
- Hub’ın yanındaki jak ağzının ne olduğu (yalnız fotoğraf).

## 10. İnternet kaynakları (27.12.2026)

| Konu | Adres |
|---|---|
| Göğüs ekranı: 12 V 1 A, ≈ 0,5 A, TOUCH 80 mA, mini HDMI → VGA | https://www.waveshare.com/wiki/11.6inch_HDMI_LCD_(H)_(with_case) |
| Kutu içeriği: 12 V adaptör, HDMI kablo, HDMI → micro HDMI adaptörü, USB-A → micro B kablo (masada deneme için yeter; tünelden geçmez) | https://www.waveshare.com/11.6inch-hdmi-lcd-h-with-case.htm |
| JR fiş çizimleri | https://www.pololu.com/product/1925 |
| Servo uzatması | https://www.robotistan.com/60-cekirdek-22awg-servo-kablosu |
| Şerit HDMI, 1 m, 10,7 mm, 20 pin (iki uç ayrı alınır) | https://www.waveshare.com/ffc-20pin-0.5pitch-1m-opposite-side-contact.htm |
| Şerit HDMI, Pi’de 1080p denemesi (50 cm’lik ürün sayfası; 100 cm artık satılmıyor) | https://www.adafruit.com/product/3563 |
| Listedeki HDMI kablo (çap yazmıyor) | https://www.robotistan.com/hdmi-erkek-mikro-hdmi-erkek-altin-uclu-kablo-1 |
| 90° micro B kablo | https://www.robotistan.com/raspberry-pi-usb-kablo-a-micro-b-dik-usb-kablo-donusturucu |
| 90° DC jak | https://www.motorobit.com/55x21mm-90-derece-erkek-dc-barrel-jak |
| 90° HDMI adaptör | https://www.motorobit.com/hdmi-disi-erkek-cevirici-konnektor-90-derece |
| Hub | https://www.robotistan.com/usb-hub-3lu-mini-usb-a-dahili-guc-anahtari |
| Hoparlör | https://www.motorobit.com/speaker-4-ohm-3w-40mm |
| ESP32 DevKit V1 USB diyodu (SS14) | https://deepbluembedded.com/esp32-pinout-devkit-v1-datasheet-schematic/ |
