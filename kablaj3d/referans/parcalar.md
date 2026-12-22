# Parça görünüm referansı (ilk örnek: arka sağ motor hattı, M04 + N02)

Hazırlanma: 22.12.2026. Amaç: 3B modeli kodla çizecek kişi yalnız bu dosyaya bakarak parçayı tanınır biçimde kurabilsin.
Yapılış bilgisi (soyma, sıkma, lehim, ölçüm) `yapilis.md` içinde.

## Nasıl okunur

- Birim mm. Renkler fotoğraftan göz kararı hex; ışığa göre kayar, hepsi tahmin.
- **Güven sınıfı:** `satıcı` (satıcı sayfası, çizimi ya da fotoğrafı), `veri sayfası`, `yaygın düzen` (aynı kartın başka kaynaklardaki hâli), `tahmin` (fotoğraftan orantı ya da genel bilgi).
- Fotoğraftan orantıyla bulunan konumların payı ±0,5 mm (BTS7960), ±0,7 mm (ESP32), ±1 mm (motor arkası).
- Koordinatlar "bakış" ile verildi: orijin kartın sol üst köşesi, x sağa, y aşağı. `TASARIM.md` eksenine çevirmek için parçalı yüzü +Y yap; **X = x − en/2, Z = y − boy/2** (yukarıdan bakışta ekranın üstü −Z).
- Eldeki parçaların hiçbiri görülmedi. Parça gelince fotoğrafla karşılaştırılacak yerler her bölümde "varyant" altında.

---

## 1. BTS7960 / IBT-2 motor sürücü kartı

Satın alınacak ürün: Robotistan "BTS7960B 20 Amper Motor Sürücü Kartı".

### Genel yapı

**İki istiflenmiş kart değil, tek mavi kart.** Bütün elektronik parçalar, klemens ve pin başlığı bir yüzde; büyük siyah kanatlı soğutucu karşı yüzde. Soğutucuyu iki vida tutar, vidaların başı parçalı yüzden görünür.

| Ölçü | Değer | Güven |
| --- | --- | --- |
| Dış ölçü (soğutucu ve kondansatör dahil) | 50 x 50 x 43 | satıcı |
| Baskı devre | 50 x 50 x 1,6; dört köşe ≈4–4,5 mm pahlı | en-boy satıcı, kalınlık ve pah tahmin |
| Montaj deliği | 4 adet, Ø≈3,2 (M3), merkez kenarlardan ≈4,5; aralık ≈41 (40,5–42) | tahmin |
| Soğutucu | en 50–51, boy 32–33, yükseklik ≈22 (20–25) | tahmin |
| Kondansatör | Ø10, boy ≈20 (43 − 1,6 − soğutucu) | çap tahmin, boy hesap |
| Klemens | 4 yollu, adım 5,08; derinlik 10,7, yükseklik 14,1 | adım ve profil yaygın düzen |

### Parçalı yüz (Bakış A: parçalı yüz bize, klemens ÜST kenarda)

| Parça | Konum (x; y) | Ölçü ve görünüm |
| --- | --- | --- |
| Montaj delikleri | (4,5; 4,5) (45,5; 4,5) (4,5; 45,5) (45,5; 45,5) | çevresinde Ø≈6,3 beyaz, parçalı halka baskı |
| Kondansatör C1 | merkez (14,6; 4,5) | klemensin solunda, dik silindir Ø10; bacak aralığı ≈5 |
| Güç klemensi | gövde x 20,9–41,2; kart kenarından ≈1 dışarı taşar | pin merkezleri x = 23,4 / 28,5 / 33,5 / 38,5; y ≈ 4,3 |
| Güç çipleri U2, U3 | gövde merkezi (19,8; 26,9) ve (30,7; 26,9) | TO-263-7: gövde 10 x 9,25 x 4,4 siyah mat. Metal sekme klemense doğru (y ≈ 20'ye kadar), 7 ince bacak başlığa doğru (y ≈ 38'e kadar) |
| Soğutucu vidaları | (11,3; 27,3) ve (39,5; 27,3) | gümüş, yıldız/haç başlı, baş Ø≈5,3 |
| U1 mantık tamponu 74HC244 | gövde merkezi (43; 37) | 12,5 x 7,5 x 2,5 siyah SO-20; bacakları üst ve alt uzun kenarda 10'ar |
| C2 | (45,8; 29) | kahverengi 0805 kondansatör, 2 x 1,25 |
| Direnç sırası | x 19–36, y ≈ 41 | yan yana 8 siyah 0805 direnç, üstlerinde "103" gibi üç haneli beyaz yazı |
| Kontrol başlığı P3 | x 30–40, y 44,5–49 | 2 x 4 erkek pin, adım 2,54; siyah plastik taban 2,5 yüksek, gümüş/altın kare pin 0,64, tabandan ≈6 yukarı, karta dik |

Klemens ile kontrol başlığı **karşılıklı** kenarlarda.

### Güç klemensi: sıra ve tel girişi

**Sıra kartın alt yüzündeki baskıdan okundu** (alt yüz fotoğrafı büyütülerek).

| Bakış | Soldan sağa |
| --- | --- |
| A: parçalı yüz bize, klemens üst kenarda | [kondansatör] **B− · B+ · M+ · M−** |
| A': parçalı yüz bize, klemens alt (yakın) kenarda | **M− · M+ · B+ · B−** [kondansatör] |
| Alt yüz (soğutucu yüzü) bize, klemens üst kenarda | **M− · M+ · B+ · B−** [kondansatör pedleri] |
| Soğutucu yukarı, klemens alt (yakın) kenarda: `yuzler.json:1023` bakışı | [kondansatör pedleri] **B− · B+ · M+ · M−** (klemens kartın altında kalır, vidalar görünmez) |

- Kolay sağlama: **B− her zaman kondansatörün yanındaki göz**, M− ise öbür uçta.
- Bakış A'da pin merkezleri: B− 23,4; B+ 28,5; M+ 33,5; M− 38,5.
- Güven: `yaygın düzen` (alt yüz baskısı + en az üç bağımsız şema). Kendi kartımızın alt yüzünden doğrulanmalı.
- İnternetteki bazı çizimler B+ ile B−'yi ters gösteriyor (bir Arduino forum çizimi, linorobot). Ters besleme kartı yakar; esas olan kartın kendi yazısı.
- Parçalı yüzde klemensin yanında B/M yazısı **görünmüyor** (yalnız P1, P2, C1). Yazılar alt yüzde. Simülasyonda klemense etiket koyulursa "kartta yazmaz, bizim etiketimiz" denmeli.

Klemens biçimi (KF128-5.08 profiliyle uyuşuyor; marka doğrulanmadı):

- Parıltılı yeşil, 5,08 adımlı dört gözlü blok. Üstte dört yuvarlak kuyu, dibinde gümüş, düz yarıklı vida (baş Ø≈3,8).
- **Tel girişi DIŞ yüzde** (kart kenarına bakan yüz), altta, her göze bir büyük kare ağız (≈4 x 4). İçinde açılıp kapanan metal kafes görünür.
- İç yüz (çiplere bakan) eğimli ve küçük dikdörtgen pencereli; bunlar **tel girişi değil**.
- `uclar.yon` Bakış A'da kartın dışına, yani −Z yönüne. Tel ağzının merkezi kart yüzünden ≈3–4 mm yukarıda (tahmin).
- `oynar.vida`: ekseni karta dik (Y), sıkma saat yönünde.

### Yazılar

| Yazı | Yer (Bakış A) |
| --- | --- |
| `IBT_2` | merkez (43; 13,5), harf yüksekliği ≈2,7, beyaz |
| üstü çizili çöp kutusu simgesi + küçük beyaz dikdörtgen | (44; 19,7) |
| başlığın solunda iki satırlı tablo: üst `VCC` `R_IS` `R_EN` `RPWM`, alt `GND` `L_IS` `L_EN` `LPWM` | x 9–24, y 44,5–49 |
| `7` `8` başlığın solunda, `1` `2` sağında | başlığın iki ucu |
| `R1`…`R8`, `U1`, `U2`, `U3`, `C1`, `C2`, `P1`, `P2`, `P3` | ilgili parçanın yanında |
| çiplerin üstü `BTS7960B` (bazı kartlarda `BTN7960B`) | U2, U3 |
| kondansatör `330µF 50V` ve `105°C` | silindirin yanı |

Kontrol başlığı pinleri (Bakış A): kart içine yakın sıra soldan sağa **7-5-3-1**, kenardaki sıra **8-6-4-2**.

| Pin | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Ad | RPWM | LPWM | R_EN | L_EN | R_IS | L_IS | VCC | GND |

Satıcı metni IN1/IN2/EN1/EN2/IS1/IS2 diyor, kartta bu adlar **yazmıyor**; kart RPWM/LPWM/R_EN/L_EN/R_IS/L_IS yazıyor.

### Renk ve malzeme

| Yüzey | Renk | His |
| --- | --- | --- |
| Kart | `#1B5FA8` (`#1565A0`–`#1B4F9C`) | parlak lak |
| Serigrafi | `#F2F5F7` | mat beyaz |
| Klemens | `#4DB848` | hafif parlak plastik |
| Klemens vidası, soğutucu vidası | `#C4C8CC` | metal |
| Soğutucu | `#1C1D1F` | siyah eloksal, yarı mat |
| Kondansatör | kılıf `#15161A` parlak, şerit `#B9BEC4`, tepe `#C9CCD0` | tepe alüminyum, haç çentikli |
| Lehim | `#C0C4C8` | parlak |

Soğutucu: taban ≈3 mm kalın plaka, üstünde 8–9 ince kanat. Kanatlar **klemensten başlığa giden yöne paralel**, yüzleri ince tırtıklı. Boyda kartı tam örtmez: y ≈ 10'dan 43'e; montaj delikleri ve klemens lehimleri açıkta kalır.

### Ayırt edici özellikler

1. Altta kart eninde siyah kanatlı soğutucu.
2. Kenarda dört gözlü parlak yeşil klemens, hemen solunda siyah dik kondansatör.
3. Ortada yan yana iki büyük siyah çip, dışlarında iki gümüş vida.
4. Karşı kenarda 2x4 pin ve solundaki küçük yazı tablosu.
5. `IBT_2` yazısı ve çöp kutusu simgesi.

### Varyant uyarısı

- Kartın sol boş bölgesi satıcıya göre değişir: boş, CE/UL logolu, `HW-039` ya da `ARDUINO + −` yazılı.
- `HW-039` yazılı kartta yerleşim aynı sınıftan, yazılar farklı.
- Kondansatör ve soğutucu boyu partiye göre oynar.

### Kaynaklar

- https://www.robotistan.com/bts7960b-20-amper-motor-surucu-karti (ölçü, foto)
- https://www.direnc.net/bts7960b-40-amper-motor-surucu-modulu-1 (üst, alt yüz ve bağlantı fotoğrafı)
- https://forum.arduino.cc/t/bts7960-btn7960n-ibt-2-motor-drive-module/1142926 (üstten net foto, alt yüz)
- https://probots.co.in/bts7960-43a-stepper-motor-driver-h-bridge-high-power-module-motor-control.html (klemensin dış yüzü)
- https://dcc-ex.com/reference/hardware/motorboards/IBT_2-motor-board-setup.html (sıra)
- https://www.lcsc.com/datasheet/lcsc_datasheet_2408211511_Cixi-Kefa-Elec-KF128-5-08-2P-AA_C474952.pdf (klemens profili)

---

## 2. JGB37-520 enkoderli motor

Satın alınacak ürün: Direnc.net "JGB37-520 12V 60RPM Enkoderli Motor" (`DSTK22438`). 22.12'de sayfa "Gelince Haber Ver" gösteriyordu, yani **stokta görünmüyor**.

### Ölçüler (milden arkaya doğru)

| Bölüm | Ölçü | Güven |
| --- | --- | --- |
| Mil | Ø6; redüktör ön yüzünden 21 (göbekten 15; veri sayfası 6 + 15,5) | satıcı çizimi |
| Mil düzlüğü (D kesit) | boy 12, kalan kalınlık 5,5, uçta 0,5 pah | satıcı çizimi |
| Mil göbeği | Ø12 x 6 | satıcı çizimi |
| Mil kaçıklığı | gövde merkezinden 7 | satıcı çizimi |
| Redüktör | Ø37 x 26 (veri sayfası 168:1 için 26,5) | satıcı çizimi / veri sayfası |
| Motor gövdesi | Ø32–33 x 22; son ≈3 mm'si siyah plastik arka kapak | satıcı |
| Enkoder kartı | Ø32,3 x 1; motor arkasından ≈3 boşlukla | çap satıcı, boşluk tahmin |
| Mıknatıs diski | Ø≈15 (14,5–15,5) x 4,4; motor arkasından ucuna ≈10 | tahmin |

Ön yüz (mil bize, mil yukarı kaçık): Ø31 daire üstünde 6 adet M3 delik (derinlik 3,5), 60° arayla, 0° / 60° / 120°…; aralarında 30°, 150°, 270° açılarında 3 gümüş montaj vidası (biri tam altta); ortada hilal biçimli sığ girinti.

### Arka yüz (arkadan bakış, konnektör SAĞDA)

- Yuvarlak kart; ortasında siyah mıknatıs diski, diskin ortasında Ø2 metal mil ucu.
- Motorun iki güç ucu karta saat **12** ve **6** yönünde lehimli, merkezden ≈13,4.
- Konnektörün karşı tarafında, diskin kenarında iki küçük siyah Hall sensörü (üç bacaklı, hafif eğik).
- Birkaç 0805/0603 parça ve bir LED (`D1`).
- Sağ kenarda konnektör; ağzı dışa bakar, tel **yarıçap yönünde dışarı** çıkar.

### Konnektör

- **6 yollu, 2,0 mm adımlı, JST PH tipi, yandan girişli, yüzey montaj.** Yuva krem/fildişi, fiş beyaz.
- Yuva: genişlik ≈16, derinlik ≈9,3–9,6, yükseklik ≈5,5. Fiş (PHR-6): 13,8 x 4,5 x 6,85.
- Dayanak: satıcı çiziminde konnektör 16 x 9,3; JST S6B-PH-SM4-TB 15,9 geniş. 2,54 adımlı XH'nin 6'lısı ≈17,4 olurdu (bellekten, doğrulanmadı).
- Güven: tip `satıcı` çiziminden çıkarım; marka büyük olasılıkla klon.

### Fişteki tel sırası (fiziksel)

Arkadan bakış, konnektör sağda, **yukarıdan aşağıya**:

| Sıra | Kart yazısı | Tel | Görev |
| --- | --- | --- | --- |
| 1 | `M1` | **kırmızı** | motor + |
| 2 | `GND` | **siyah** | enkoder − |
| 3 | `C2` | sarı | enkoder sinyali |
| 4 | `C1` | yeşil | enkoder sinyali |
| 5 | `VCC` | mavi | enkoder + (3,3–5 V) |
| 6 | `M2` | **beyaz** | motor − |

- **Karıştırma tuzağı doğrulandı: siyah motorun eksisi DEĞİL, enkoderin GND'si.** Motorun eksisi beyaz. Üstelik siyah, kırmızının hemen yanında. Renk-görev eşlemesi veri sayfası metninden, kayıtla (M04, N02) uyumlu.
- Fiziksel sıranın güveni `yaygın düzen`: üç kaynak ve Direnc.net fotoğrafı uyumlu; Direnc.net'in ölçü çizimi ile veri sayfası çizimi ise ortadaki dört teli kırmızı, siyah, yeşil, mavi, sarı, beyaz diye diziyor. Sıra teslimde fotoğraftan kesinleşir; **bağlantıyı sıraya göre değil renge göre anlat**.
- Kayıttaki 1–6 numaraları (kırmızı 1, beyaz 2, sarı 3, yeşil 4, mavi 5, siyah 6) veri sayfasının numarası, fişteki sıra değil.

### Kablo

- 6 ayrı ince tel, 150 mm; bir demet hâlinde gelir. **Öbür uçta fiş yok**: uçlar açık, kısa soyulmuş ve kalaylı (satıcı fotoğrafı).
- Yalıtım parlakça PVC, dış çap ≈1,2–1,5 (tahmin); kesit satıcıda yazmıyor. PH kontağı 32–24 AWG aldığı için **en çok 24 AWG**, büyük olasılıkla 24–26 AWG.
- 150 mm, kayıttaki tahmini boyların hiçbirine yetmiyor (M04 600, M03 200, N02 600). Simülasyonda kırmızı-beyaz da uzatılmak zorunda; ayrıntı `yapilis.md` bölüm 3.

### Renk ve malzeme

| Yüzey | Renk | His |
| --- | --- | --- |
| Redüktör ve motor gövdesi | `#B5B8B8` | galvaniz sac, yarı parlak |
| Mil, göbek | `#D0D3D5` | işlenmiş metal |
| Plastik arka kapak, ara halka | `#1E1F21` | mat |
| Enkoder kartı | `#1F7A4D` yeşil | parlak lak |
| Mıknatıs | `#242526` | mat |
| Yuva / fiş | `#E8E0C8` / `#F3F2EC` | mat plastik |
| Teller | kırmızı `#C8242B`, siyah `#1A1A1A`, sarı `#F0C419`, yeşil `#2E9E4F`, mavi `#2461B8`, beyaz `#F0F0EC` | hafif parlak |

### Yazılar

- Bir satıcının örneğinde gövdede beyaz çıkartma var: `减速电机` / `JGB-520` / `DC: 12V 60RPM`. Direnc.net fotoğrafında etiket görünmüyor. Modelde etiket çizilirse "örnek" diye işaretle.
- Kart üstünde uçların yanında `M1 GND C2 C1 VCC M2`; başka satıcının aynı tip kartından okundu, `M1` fişin altında kaldığı için komşusundan çıkarıldı.

### Ayırt edici özellikler

1. Mil gövdenin ortasında değil, 7 mm kaçık; ucu D kesit.
2. Önde kalın, kısa redüktör, arkada biraz ince motor; ikisi de çıplak metal.
3. En arkada havada duran yuvarlak kart ve ortasında siyah disk.
4. Krem konnektörden yana çıkan altı renkli tel.

### Varyant uyarısı

- Enkoder kartı satıcıya göre yeşil, siyah ya da kırmızı.
- Aynı adla farklı redüksiyonlar satılır; redüktör boyu orana göre değişir.
- Veri sayfası (12 V, 168:1): boşta 60 dev/dk ve 120 mA; yükte 19 kg·cm, 46 dev/dk, 1 A; durmada 31 kg·cm ve 2,3 A. Kayıttaki 21 kg·cm / 2,8 A bundan farklı.

### Kaynaklar

- https://www.direnc.net/jgb37-520-12v-60rpm-enkoderli-motor (foto, ölçü çizimi)
- https://pdf.direnc.net/upload/jgb37-520-datasheet.pdf (renkler, akımlar)
- https://imaker.vn/dong-co-dc-servo-jgb37-520-12v-333-rpm (arka kartın yakın fotoğrafı)
- https://www.thegioiic.com/jgb37-520-dong-co-giam-toc-co-encoder-12vdc-60-rpm-truc-6mm (etiket)
- https://www.jst-mfg.com/product/pdf/eng/ePH.pdf (konnektör)

---

## 3. ESP32 DevKit (30 pin)

Satın alınacak ürün: Robocombo "ESP32 Wi-Fi Bluetooth Geliştirme Kartı".

**Önce uyarı:** ürün sayfasındaki iki fotoğraf farklı kart gösteriyor. Birincisi yan başına 18 pinli (36 pin; `CMD`, `SD0`–`SD3`, `CLK` yazıları var), ikincisi 30 pinli DOIT düzeni. Başlık "30 Pin". Aşağısı 30 pinli karta göre; **kart gelince pin say**. 36 pin gelirse taşıyıcı ve pin yerleri değişir.

### Ölçüler (Bakış B: parçalı yüz bize, USB ÜST kenarda)

| Ölçü | Değer | Güven |
| --- | --- | --- |
| Kart | 28,2 x 51,8 x 1,6; köşe yarıçapı ≈2,5 | en-boy yaygın düzen, gerisi tahmin |
| Pin sütunları | x ≈ 1,4 ve 26,8; aralık ≈25,4 | tahmin |
| Pinler | ilk pin y ≈ 9,8; adım 2,54; 15'inci y ≈ 45,4 | adım yaygın düzen, konum tahmin |
| Montaj delikleri | 4 adet Ø≈3, merkez kenarlardan ≈2,2 | tahmin |

### Pin sırası (Bakış B, yukarıdan aşağı)

| Sıra | y | Sol sütun | Sağ sütun |
| --- | --- | --- | --- |
| 1 | 9,8 | **3V3** | VIN |
| 2 | 12,3 | **GND** | GND |
| 3 | 14,9 | **D15** | D13 |
| 4 | 17,4 | D2 | D12 |
| 5 | 20,0 | D4 | D14 |
| 6 | 22,5 | **RX2** | D27 |
| 7 | 25,0 | TX2 | D26 |
| 8 | 27,6 | D5 | D25 |
| 9 | 30,1 | D18 | D33 |
| 10 | 32,7 | D19 | D32 |
| 11 | 35,2 | D21 | D35 |
| 12 | 37,7 | RX0 | D34 |
| 13 | 40,3 | TX0 | VN |
| 14 | 42,8 | D22 | VP |
| 15 | 45,4 | D23 | EN |

- N02'nin dört ucu da **sol sütunda** (kalın): 3V3 mavi, GND siyah, D15 yeşil (B), RX2 = GPIO16 sarı (A, 1 kΩ üzerinden).
- 1. sıradaki iki ped kare, gerisi yuvarlak.
- Yazılar pinlerin iç yanında, 90° dönük, beyaz. Kartta `GPIO16` yazmaz, `RX2` yazar.

### Parçalar (Bakış B)

| Parça | Konum (x; y) | Görünüm |
| --- | --- | --- |
| Micro USB | üst kenar ortası (14,1); 8 geniş, 5–5,5 derin, 2,7 yüksek | gümüş metal, kenardan 0,5–1 taşar |
| BOOT düğmesi | (5,9; 3,3) | 3 x 4 gri metal, koyu yuvarlak buton; yanında `BOOT` |
| EN düğmesi | (22,3; 3,3) | aynı; yanında `EN` |
| USB-seri çipi CP2102 | (8,1; 12,2) | 5 x 5 siyah kare |
| Regülatör AMS1117 | (18,7; 12,3) | SOT-223 siyah, metal sekme sağda |
| Tantal kondansatör | (20,6; 17,7) | turuncu-sarı, 3,5 x 2,8 |
| İki LED | (9,2; 21,8) ve (18,6; 21,8) | küçük, saydam; arada beş direnç |
| ESP-WROOM-32 modülü | alt kenarla hizalı, 18 x 25,5; ortalı (x 5,1–23,1; y 26,3–51,8) | siyah alt kart, yanlarda ve USB tarafında altın yarım pedler |
| Modülün metal kapağı | ≈16 x 18, y 26,5–44,5; 2,3 yüksek | mat gümüş `#C9C5B8`, sağ üst köşede küçük siyah nokta |
| Anten | kapağın altından kenara 6–7 mm | siyah zeminde kıvrımlı ince iz |

Kapak yazıları USB yukarıdayken **baş aşağı** durur: `ESP-WROOM-32`, Espressif logosu, `CE1313`, `FCC ID:2AC7Z-ESPWROOM32`, `211-161007`.

Kart `#101113`, siyah, hafif parlak. Alt yüzde iki sıra 1x15 erkek pin: siyah taban 2,5 yüksek, pin 0,64 kare, taban altından ≈6 iner (toplam ≈8,5).

### Ayırt edici özellikler

1. Dar uzun siyah kart, yarısı büyük gümüş metal kapak.
2. Kapağın ucunda kıvrımlı anten izi.
3. Öbür uçta gümüş USB, iki yanında birer küçük düğme.
4. İki uzun kenar boyunca 15'er pin.

### Kaynaklar

- https://robocombo.com/esp32-wi-fi-bluetooth-gelistirme-karti (ürün, foto)
- https://mischianti.org/doit-esp32-devkit-v1-high-resolution-pinout-and-specs/ (pin düzeni, 28,2 x 51,8)

---

## 4. ESP32 taşıyıcısı (delikli pertinaks) ve 1 kΩ direnç

### Pertinaks

- Kaynak ürün: Direnc.net "6x13 Delikli Plaket", 60 x 130. Kayıttaki 70 x 50 x 1,6 CAD tahmini (`tasarim/freecad/taban/taban_lib.py:346`); plaketten **kesilerek** çıkar. Bu yüzden en az bir kenar düz ama pürüzlü olur, köşe delikleri sonradan delinir.
- Kalınlık ≈1,2–1,6 (tahmin). Satıcı metnindeki 1 cm açıkça yanlış.
- Delik adımı 2,54, delik Ø≈1; bakır ped Ø≈2, her delik **ayrı ada** (şerit değil). Kenarda ≈5 mm boşluk, kenar boyunca ped renginde harf/rakam sırası.
- Bakır yalnız bir yüzde. Parça yüzü düz kahverengi, yalnız delikler görünür. Başlıklar parça yüzüne oturur, lehim bakır yüzde.
- Renkler: pertinaks `#C8743A`, kesik kenar `#E3B98A`, bakır `#D9A08C`, lehim `#C0C4C8`. Mat, hafif lifli.
- Güven: ürün `satıcı`, 70 x 50 `tahmin`, renk `satıcı` fotoğrafı.

### Dişi başlık

- 2 adet 1x15, 2,54 adım: 38,1 x 2,54 x 8,5; sıra arası 25,4 (CAD). Siyah mat plastik `#17181A`, üstte 15 kare delik, içinde altın/gümüş yaylı kontak.
- ESP32 bu iki başlığa takılır; kart yüzü pertinakstan ≈11 mm yukarıda kalır (8,5 + 2,5; hesap).
- **Tellerin nereye takılacağı kayıtta tanımlı değil.** ESP32 başlıkları doldurduğu için jumper'lara ayrı bir erkek pin sırası ve lehimle ona giden köprü gerekir. Ayrıca 3V3'e ve GND'ye birden çok tel geliyor. Öneri (kayıtta yok): sol sütunun dışına, başlığa paralel 1x15 erkek pin sırası; 3V3 ve GND için ayrı 1x4 ortak sıralar.

### 1 kΩ direnç (N02 A hattı)

- Kayıt: `planlama/adim3/kablolar.json:4607` ("seri direnç (1 kΩ seri, pine yakın)"); gerekçe `planlama/adim3/pin-haritasi.md:299`.
- Yalnız **A hattında** (sarı, GPIO16 / RX2). B hattında (yeşil, GPIO15 / D15) direnç yok.
- Hangi delikte durduğu kayıtta yok; yalnız "pine yakın". Öneri: taşıyıcıda, erkek pin sırasının A pini ile RX2 başlığı arasına köprü olarak.
- Görünüm (1/4 W, delikli tip; genel bilgi, tahmin): gövde 6,3 x Ø2,3, bacak Ø0,6 gümüş. Karbon film: bej `#D9BE8F`, bantlar kahverengi-siyah-kırmızı-altın. Metal film: açık mavi `#6FA8C9`, kahverengi-siyah-siyah-kahverengi-kahverengi. Hangisinin geleceği sete bağlı.

### Kaynaklar

- https://www.direnc.net/6x13-delikli-plaket

---

## 5. Konnektör, tel, makaron

### XT60 çifti

Satın alınacak: Robocombo XT60H dişi ve erkek (arka kapaklı tip).

| | XT60H-M (erkek) | XT60-F (dişi, kapaksız ölçü) |
| --- | --- | --- |
| Kesit | 16,4 x 9,2 (kapakla) | 15,5 x 8,1 |
| Boy | 23,8 toplam | 20,2 toplam; 15,7 gövde |
| Kontak aralığı | 7,2 | 7,2 |

- Gövde sarı `#F5B800`, yarı mat naylon; arka kapak koyu gri `#4A505C`; kontaklar altın kaplama `#D9B24A`.
- Karşıdan bakınca bir kısa ucu **iki köşesi kesik** (pahlı), öbür ucu düz; ters takılmaz. `+` düz uç tarafında (üretici çiziminden okundu; gövdedeki kabartmadan doğrula), `−` pahlı uçta.
- Erkekte geniş ağzın içinde iki yarıklı pim; dişide uzayan burunda iki yuvarlak delik. **Erkek gövde dışarıdan dişi sanılır**, adı metal kontağa göredir.
- Yanda `XT60` ve bazı üretimlerde `Amass` kabartması.
- Üretici önerisi: dişi batarya tarafında, erkek kontrolcü tarafında. 30 A sürekli, 12 AWG.
- Güven: ölçü `veri sayfası` (Amass), renk `satıcı`.
- Kaynak: https://cdn.eicom.ru/media/PDF/XT60H-M.pdf , https://mrsdprojects.ri.cmu.edu/2025teamb/wp-content/uploads/sites/84/2025/05/xt60.pdf

### Dişi jumper (Dupont) ucu

- Ürün: Motorobit 40'lı dişi-dişi, 20 cm, 26 AWG; gökkuşağı şerit, tek tek ayrılır.
- Tekli gövde 2,54 x 2,54 x 14, siyah mat `#1B1B1D`. Ucunda kare delik; bir yan yüzünde küçük dikdörtgen pencere, içinden metal kontağın dili görünür. Arkadan tel girer.
- Tel dış çapı ≈1,1–1,3 (tahmin).
- Kaynak: https://www.motorobit.com/40pin-20cm-female-female-jumper-cable , https://protosupplies.com/product/2-54mm-housing-1p/

### 22 AWG tel

- **Kayıt silikon demiyor**: "çok telli sinyal/montaj teli" (`planlama/maliyet.json:203`), ürün ve satıcı seçilmemiş. İki seçeneğin görünümü:

| | Silikon | PVC (UL1007) |
| --- | --- | --- |
| Dış çap | 1,7 ± 0,1 | ≈1,6 |
| Damar | 60 x 0,08 | 17 x 0,16 |
| His | mat, çok yumuşak, kendi ağırlığıyla sarkar | hafif parlak, kıvrımı tutar |
| Dayanım | 200 °C | 80 °C |

- İletken demeti Ø≈0,76, kalaylı bakır `#C9CBCD`; kesit 0,33 mm².
- Güven: `veri sayfası` / `satıcı`. Kaynak: https://nem.gr/22AWG-Silicone-Wires-Cables-Strands , https://www.akkuteile.de

### Motor kablosunun teli

Bölüm 2'deki gibi: ince PVC, dış çap ≈1,2–1,5, en çok 24 AWG, kalaylı uç. Yanına 22 AWG konunca gözle görülür derecede ince durmalı.

### Makaron

- Ürün: Motorobit 328 parça set; 2:1 daralma, 70–110 °C. Ø1/2/3/4/6 x 40 ve Ø8/10/14 x 80.
- Renkler: siyah, kırmızı, sarı, mavi, yeşil. **Turuncu ve mor yok.**
- Isıtmadan önce: mat, düz, teli bol saran boru. Sonra: çapı yarıya iner, altındaki lehim kabarıklığı belli olur, yüzey biraz parlar; boy ≈%5–10 kısalır (genel bilgi, tahmin).
- 22 AWG – 24 AWG ek için Ø3 (daralınca 1,5), yalnız ince telde Ø2 (hesap).
- Kaynak: https://www.motorobit.com/328-parca-renkli-makaron-seti

---

## 6. El aletleri (yarı saydam yardımcı modeller)

Kayıtta alet ürünü yok; aşağısı yaygın tiplerin kısa tarifi, `tahmin`.

| Alet | Ölçü | Tanıtan biçim |
| --- | --- | --- |
| **Tel soyma pensesi** (yuvalı, elle) | boy ≈170, ağız ≈60 | makas gibi iki kol; ağız siyah çelik `#2A2B2D`, iç kenarda yan yana küçük yarım daire yuvalar, yanlarında `22 24 26…` AWG yazısı; saplar sarı-siyah kaplı, arada yay |
| **Düz tornavida** (klemens için) | ağız 0,5–0,6 x 3–3,5; şaft Ø3 x 75; sap Ø18 x 75 | parlak çelik şaft, ucu yassılan ağız, kırmızı-siyah plastik sap |
| **Kalem havya** (60 W) | boy ≈200 | konik metal uç (≈15), delikli metal kovan (≈50), siyah tutacak, mavi ya da turuncu sap, arkadan kablo |
| **Isı tabancası** | ≈260 x 210 | tabanca biçimi, önde metal silindir ağız Ø≈35, tetik; gövde turkuaz, kırmızı ya da siyah |
| **Dijital multimetre** (DT-830D) | ≈126 x 70 x 24 | aşağıda |

Çakmak kullanılmayacak; makaron ısı tabancasıyla.

### Multimetre (DT-830D) ayrıntısı

Gövde siyah (sarı-turuncu kılıflı türü de yaygın), köşeleri yuvarlak. Üst üçte birde açık gri LCD, 3½ hane. Ortada Ø≈40 siyah çevirmeli düğme, üstünde kabartma sap ve ok. Sol altta mavi yuvarlak transistör soketi. Sağ altta alt alta üç yuva: yukarıdan aşağı **`10ADC`, `VΩmA`, `COM`**. Sol altta `DT-830D` / `DIGITAL MULTIMETER`.

Kadran 20 konum, 18° aralıkla. OFF tam üstte; oradan saat yönünde (büyük ürün fotoğrafından okundu):

| Açı | Konum | Açı | Konum |
| --- | --- | --- | --- |
| 0° | `OFF` | 180° | Ω `200` |
| 18° | ACV `750` | 198° | Ω `2000` + diyot simgesi |
| 36° | ACV `200` | 216° | Ω `20k` |
| 54° | DCA `2000µ` | 234° | Ω `200k` |
| 72° | DCA `20m` | 252° | Ω `2000k` |
| 90° | DCA `200m` | 270° | DCV `200m` |
| 108° | DCA `10A` | 288° | DCV `2000m` |
| 126° | `hFE` | 306° | DCV `20` |
| 144° | kare dalga simgesi | 324° | DCV `200` |
| **162°** | **süreklilik: nokta ve üç yay `•)))`** | 342° | DCV `1000` |

- Süreklilik için düğme **162°** (alt ortanın hemen sağı, kırmızı çerçeveli). Sargı direnci için **180°** (Ω 200).
- Siyah prob `COM`, kırmızı prob `VΩmA`. Prob: ince renkli sap, ucunda ≈15 mm sivri gümüş iğne.
- Açık devrede ekranda solda tek `1` durur (bu ölçer sınıfının yaygın davranışı).
- Çoğu başka ölçerde süreklilik ve diyot aynı konumda; Ahmet'in kendi ölçeri farklıysa kadran ona göre çizilmeli.
- Kaynak: https://argerobo.com/dt-830d-dijital-multimetre-avometre-olcu-aleti
