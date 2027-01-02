# Blok I (kablaj 18 “Devreye alma”) gerçekler dosyası

02.01.2027. Yalnız okuma ve hesap. Ders kodu yok, sınama koşulmadı, **robotta hiçbir şey ölçülmedi**. Sıra ve kararlar: `blokI-taslak.md`.

İşaret: **[K]** kayıtta (dosya ve satır) · **[H]** kayıttan hesap · **[Ö]** öneri, denenmedi · **[T]** tahmin.

| Kısa ad | Dosya |
|---|---|
| sira, elektrik, pin | `kablaj/kaynak/sira.json`, `planlama/adim3/elektrik.md`, `planlama/adim3/pin-haritasi.md` |
| T1, T8, T9, T11, T13, genel | `planlama/d158/testler/` içindeki kâğıtlar, `00-genel.md` |
| yazılım | `origin/main` 71cf76d, `kod/esp32` 0.5.0. Yerel `main` eskidir (0.4.0). Dosyalar: `src/guc.cpp`, `src/servolar.cpp`, `src/motorlar.cpp`, `src/watchdog.cpp`, `OKU_BENI.md`; `kod/jestler/kanallar.yaml` |
| protokol | `kod/ortak/protokol.json`, yalnız yerel dalda. Yazılımın kendi kanıtı `origin/main`deki `kod/esp32/src/jest_verisi.h` (sınırlar, ev pozu) |
| kol, etek, gövde | `montaj3d/referans/kol.md`, `kabuk-etek.md`, `kabuk-govde.md` |
| yollar | `kablaj3d/src/harita-yollar.json` (çizilmiş kablo yolu, mm) |
| arayuz | `tasarim/freecad/arayuz.py` |

Sağ ve sol, robota **önden bakana** göredir. Karara göre yazılım robotun kendi sağını kullanmalı: kablajdaki “sağ motor” yazılımda sol olmalı [K: pin 79]. **0.5.0’da bu takas yapılmadı:** `SAG` = GPIO 27 = önden bakanın sağı [K: pinler.h 26; `planlama/d158/sag-sol-karari.md` § 3].

---

## 1. En ağır dört bulgu

### 1.1 Yazılımın omuz ve dirsek açısı montaja uymuyor

| Eklem | Montajda servo ortası (1500 µs) | Yazılımda servo ortası | Fark |
|---|---|---|---|
| Omuz öne-arka | 45° [K: kol 91] | 45° (ofset 45) [K: kanallar 17] | 0 |
| **Omuz yana** | **≈ 64°** (62–66) [K: kol 92] | **90°** (ofset 0) [K: kanallar 19, 25, 64] | **≈ 26°** |
| **Dirsek** | **52,5°** [K: kol 93; `montaj3d/src/bolumler/dirsek-el-olcu.js` 23] | **90°** (ofset 0) [K: kanallar 21, 25, 65] | **37,5°** |
| Bilek | 0° [K: kol 94] | 0° (ofset 90) | 0 |

Ev pozunda yazılım omuz yanaya 5, dirseğe 0 yazar [K: jest_verisi.h 58]. Gerçek kol o anda 64 − 85 = **−21°**’ye, dirsek 52,5 − 90 = **−37,5°**’ye gitmek ister [H]. Kol 4,3°’de dişe [K: kol 96], dirsek 0°’de dayanağa oturur. Servo dayanağı iter ve durma akımı çeker: DS3235 2,1 A (tasarımda 3,0), MG996R 2,5 A [K: elektrik 108, 118]. Kol başına **4,6–5,5 A** [H]; hattın sürekli sınırı 5 A.
**Bu, ilk `arm`da iki kolda birden olur** (§ 1.2). Kablo doğru, sigorta sağlam, ölçümlerin hepsi geçmiş olur.

Çözüm iki türlü: yazılımda ofset 26 ve 37,5 (aralıklar 31…146 ve 37,5…142,5, ikisi de 0–180 içinde [H]), ya da hornları 90°’de takmak. Önerim yazılım [Ö]: montaj 14 ve 15 canlıda, oradaki orta iki uçta da pay bırakıyor. Jest dosyaları aynı açıyla yazıldığı için onlar da çevrilmeli.
Tek sayı yetmez [H]: orta 62–66° arasında, horn hatası ±1,8° [K: kol 87, 92]. Orta 62 ise ofset 26 ile ev komutu (5) gerçekte 3° olur, kol yine 4,3°’deki dişe dayanır. Her kol ölçülmeli, ev pozu pay bırakmalı.

### 1.2 `arm` bütün servoları birden oynatır

- Kart açılışta on kanalın hepsine ev pozunun darbesini yazar [K: servolar.cpp 63–67]. Güç gelince her servo oraya **tek seferde, yumuşatmasız** gider [K: servolar.cpp 11].
- “Tek servo, tek komut” kuralı [K: `blokG-gercekler.md` § 7] kollar takılıyken fiş çıkararak sağlanamaz: dağıtım kartları eteğin altında, dirsek ve bilek ekleri tüpün içinde (§ 2).
- Yön de tahmin: sol kolda `ters: true` TAHMİNİ [K: kanallar 50]. Sol omuz öne-arkada yanlışsa kol ilk `arm`da 0° yerine **90°’ye, öne yataya** savrulur [H: servo 135, 135 − 45].

- `birak` yalnız röleleri ve motoru kapatır; son yazılan açı (`simdiki`) olduğu gibi kalır [K: guc.cpp `cikislari_kapat`]. Kol düşer, yazılım eski açıyı hatırlar: sonraki `arm`da kol oraya **sıçrar** [H].
- Rampa kipi açılınca kollar ev pozuna gönderilir [K: seri_protokol.cpp 37–46].

Sonuç: kanallar **kapalı başlamalı**, her kanal kendi ilk komutuyla açılmalı. Darbesiz servonun gevşek kaldığı [T], masada denenecek.

### 1.3 Gövdenin alt bandı takılınca akü fişine el girmez

Akü fişi (G01 ile G02’nin birleştiği yer) −60; 160; −30’da [K: yollar G01, G02]: eteğin üst plakasının orta açıklığının (x ±100, z ±70) tam altında. Alt bant o açıklığı içine alır [K: gövde 277]; geri açmak sekiz bandı ve göğüs grubunu sökmektir [K: gövde 278]. Kalan en yakın açıklıklara yatay uzaklık: H1 kenarına 151 mm (28; 148), H2 kenarına 169 mm (154; 70); arada güç katı var [H].

Bu, üç yeri bozar: ders 17’nin DUR sırasındaki “akü fişini çek” adımı, kapı 13’ün “aküyü XT60’tan ayır” sözü [K: sira 2028, 2162] ve **canlıdaki** montaj 16’nın “bitince aküyü kendi fişinden ayır” sözü. Yol çizimi CAD’den, **yerinde ölçülmedi**; alttan erişim de denenmedi.
Çaresiz değil: ana sigorta H2’den çıkar (§ 2). Anahtar OFF iken çıkarılırsa geride yalnız akü ile sigorta arası (G01, G02) canlı kalır. Kaynak takmak ve ısınan aküyü ayırmak için yine fişe ulaşmak gerekir.

### 1.4 Hat sigortaları da aynı yerde kalıyor

A, B, C ve bara haberi (G22) sigortaları kutuda değil, anahtarlı baranın dibinde tek tek yuvalardadır [K: `yuzler.json` 411]: x −50…37, z −115…−42 [K: yollar G14–G16, G22]. H1’in kenarına 63 mm [H]. Alt bant takılınca **atan bir hat sigortası gövde sökülmeden değişmez**. Kapı 13’ün “hat sigortalarını tek tek tak” adımı [K: sira 2029] kabuk kapalıyken yapılamaz.

---

## 2. Nereye el giriyor

Uzaklıklar yatay ve çizimden [H]. Elin gerçekten sığması hiçbirinde ölçülmedi [K: etek 420].

| Nokta | Yeri (x; y; z) | Etek yok | Etek var, gövde yok | Hepsi kapalı, kapaklar açık (kablaj 18’in bugünkü yeri) |
|---|---|---|---|---|
| Kutu: F1, F3–F6, kutunun girişi | 0; 215; −203 | evet | H1 | **H1**; uçtaki iki yuva kapağın altında kalabilir [K: T11] |
| Ana sigorta | 112; 192; −100 | evet | H2 | **H2** |
| Akü fişi | −60; 160; −30 | evet | orta açıklık | **hayır** |
| A3, Y3 | bara z −115, −55; y ≈ 194 | evet | orta açıklık (A3’e 45 mm) | **hayır** |
| A, B, C, G22 sigortaları | § 1.4 | evet | orta açıklık (35 mm’ye kadar içeride) | **hayır** |
| Röle, 86 ucu | −112; 225; −130 | evet | 60 mm içeride: güvenme | **hayır** |
| Dağıtım kartı A, B | ±72; 200; 205 | evet | 135 mm içeride | **hayır** |
| Dağıtım kartı C | 100; 196; −27 | evet | orta açıklık | **hayır** |
| Arayüz kartı, ESP32’nin USB’si | −90; 195; 80 · 110; 201; 75 | evet | kenarda | **hayır** |
| Motor sürücüleri (B−, sinyal fişi, IS) | ±67; 145; 140 | evet | hayır, üstünde elektronik katı | **hayır** |
| Motor fişleri | ±138; 85; ±185 | evet | robotun altından | **robotun altından** |
| ESP32 USB kablosunun hub ucu (U06) | 47; 1101; −21 | evet | evet | **üst arka açıklık** |
| Omuz öne-arka servosunun fişi (S01, S05) | ≈ ±100; 1270; −26 | evet | evet | üst arka açıklıktan ≈ 110 mm yukarıda |
| Dirsek ve bilek ekleri | tüpün içi | – | – | **hayır** [K: montaj 16 `ek:sag`] |

**Sonuç:** kablaj 18’i yalnız bugünkü yerinde yapmak istersek bara, kart gerilimi, sürücü ve hat sigortası ölçülemez. Bunlar etekten önceye alınmalı.

Ana anahtar arka sol bandın içinde ve o bant en son takılır; mantar bir önceki bantta [K: etek 289–293]. Arka sol açıkken röle, bara ve akü fişi yandan görünür [H].

---

## 3. Kayıttaki sıra ve ölçütler

Kayıtta 13 aşama var. İş tarifindeki “aşama 11–16” bulunamadı; 14, 15 ve 16 diye bir aşama yok.

| Ne | Değer | Kaynak | Ders 18’deki yeri |
|---|---|---|---|
| Kafa Pi hattı | 4,80–5,20 V | sira 2043–2049 (K13-1) | Kafa bölümü |
| Kafa ekran hattı | 4,75–5,25 V | sira 2053–2059 (K13-2) | Kafa bölümü |
| F6, ekranlı ilk açılış atmıyor | gözle | sira 2062–2067 (K13-8) | Kafa bölümü |
| Pi portu açınca ESP32 yeniden başlamıyor | gözle | sira 2070–2075 (K13-9) | Kafa bölümü |
| F1 dalı, ön şarj, acil stop | – | K13-3, -4, -10 | Ders 17’de yapıldı; taşınınca yinelenir |
| Servo hattı yüksüz | 6,00 ± 0,05 V | sira 2106–2112 (K13-5) | Ders 17’de yapıldı |
| Servo hattı yükte, kart V+ | ≥ 5,85 V, kaynakta varsayım | sira 2141–2148 (K13-6); T8 167 | Etekten önce |
| Sıcaklık: XL4016 soğutucusu, G01–G05 kılıfı | 80 °C altı | sira 2153–2159 (K13-7) | Soğutucu etekten önce. Kılıf açık kalır: kaynakla G01’den akım geçmez, öbürlerinden ≈ 2,8 A geçer; yoğun akım 12,8 A [K: elektrik 436] |
| Servo ucunda en düşük gerilim | ≥ 5,5 V; asıl ölçüt titreme ve yeniden başlama | T8 90, 170 | Kollar |
| Hat akımı, yoğun | ≤ 5,0 A | T8 169; elektrik 128 | Kollar |
| Kısa devre denemeleri | – | sira 2117–2139 (K13-11, -12) | **Ders dışında, değişmedi** |
| Etek içi ısı, 30 dk | soğutucu ≤ 80, hava ≤ 45, akü ≤ 45 °C | elektrik 316–318 | Ders dışında, T8 C |

Sıra kuralları [K: sira 2028–2035]: sigorta akü ayrıkken takılır; tekerler yerden kesik, kollar aşağıda; bir kişi yalnız mantarda; mantarın kesmediği dallarda (F3, F6) o kişi ana anahtarda; enerjiliyken hatta ve ölçü ucuna el uzatılmaz; sağ/sol kurulum testi motor ve enkoder yön testinden sonra.

---

## 4. Motor ve enkoder

Siparişler 14.12’de verildi, 26.12’de motorlar gelmemişti [K: `blokH-taslak.md` § 4]. **Hiçbir güç değeri ölçülmedi.**

| Ne | Kayıttaki değer | Durum |
|---|---|---|
| Durma torku, durma akımı | 21 kg·cm, 2,8 A ya da 9 kg·cm, 1,2 A | İki kaynak iki kat farklı [K: elektrik 157–161]. T1 ölçer |
| Boşta akım | 0,08–0,15 A, 12 V’ta | Satıcı sayfası [K: T1] |
| Tam güçte teker hızı | 0,39 m/s | TAHMİNİ [K: motorlar.cpp 22] |
| Turdaki sayım | 1980 | TAHMİNİ [K: motorlar.cpp 31] |
| İki teker arası | 0,426 m | TAHMİNİ [K: motorlar.cpp 21] |
| Yön | yazılımın solu düz, sağı ters | TAHMİNİ [K: motorlar.cpp 43–46] |
| Motor ancak durma anında ölçülür; robotta mil kilitlenmez | – | [K: T1 güvenlik] |

- Aynı yandaki iki motor aynı sürücüden sürülür [K: elektrik 156]. Biri ters bağlıysa ikisi birbirine karşı çalışır; **yazılımdan düzelmez, fişteki iki tel değişir** [H].
- Enkoder yalnız arka iki motorda bağlı. Öndekilerin dönmesi yalnız gözle görülür.
- Sinyal uçlarının adı ve motorun 3,3 V ile dönmesi (T4), enkoder çıkışının türü (T7) **tezgâhta**, motor robota girmeden ölçülür [K: pin 385, 388]. T7: düşük ≤ 0,8 V, yüksek ≥ 2,5 V.
- **IS telleri:** sürücüdeki direnç ölçülmeden ESP32’ye bağlanmaz [K: pin 387]. Bugün sürücünün IS teli de arayüz kartından 32 ve 33’e giden iki tel de boşta [K: `blokB-gercekler.md` § 3.8; `sol-surucu.js` 130]. ESP32’nin bu iki girişi havada kalınca yanlış `is_sol`, `is_sag` arızası çıkabilir [K: OKU_BENI 341–342].
  Ara çözüm [Ö]: yalnız arayüz kartından 32 ve 33’e giden iki tel takılır, **sürücünün IS teli takılmaz**. Karttaki 5,1 kΩ girişi toprağa çeker, girişe gerilim verecek kaynak yoktur [H]. Bedeli: sürücünün arıza haberi gelmez. Motor sıkışmasını zaten enkoder algılayacak [K: pin 270].

---

## 5. Yazılım ne yapıyor, ne yapmıyor

| Durum | Ne olur | Kaynak |
|---|---|---|
| 500 ms yeni `sur` gelmez | Motorlar **anında** durur, güç kesilmez | watchdog.cpp 11 |
| 5 s hiç geçerli satır gelmez | Güç bırakılır, kollar düşer | guc.cpp 189 |
| ESP32’nin döngüsü 2 s takılır | Kart yeniden başlar, bütün çıkışlar kapalı | watchdog.cpp 12 |
| Mantara basılır | Bobinin teli kesilir; yazılım da bırakır | elektrik 246–263; guc.cpp 250 |
| `dur` | Motor ≈ 0,2 s’de durur. **Servoyu ve gücü kesmez** | OKU_BENI 339 |
| `birak` | Güç kesilir, **kollar düşer** | OKU_BENI 330, 333 |
| `servo` | Sınıra sessizce kırpar; güç yokken de kabul eder; 85–120 °/s ile gider | protokol 127–137, 229–238 |

**Yok** [K: OKU_BENI 354–355 ve kod]: sonar sürücüsü · motor sıkışma algılaması · kanalı kapalı başlatma · tek tekeri sürme (yalnız `v` ve `w`) · güç sınırı (`v` 1 m/s’ye kadar kabul edilir) · iki eklemin birlikte sınırı (omuz öne-arka ≥ 120° iken yana ≤ 117°) [K: protokol 40] · bilgisayar programı.
Hız denetimi kapalı: kazançlar 0, robot açık çevrim sürer [K: motorlar.cpp 36–38].

**Servo kartının saati** [K: servolar.cpp 56–58]: kod 27 MHz yazar, gerçek kartlar 23–27 MHz. Hata tek yönlü, 0…+% 17 [H]:

| Gerçek saat | Sinyalin frekansı | 1500 µs yerine | Servo ortası kayar |
|---|---|---|---|
| 27 MHz | 49,9 Hz | 1500 µs | 0 |
| 25 MHz | 46,2 Hz | 1620 µs | +10,8° |
| 23 MHz | 42,5 Hz | 1761 µs | +23,5° |

Frekansı okumak yeter [H]: bölücü sayısı değişmediği için gerçek saat = 27 MHz × okunan ÷ 49,94. Düzeltilmezse 1.1’in ofseti de yetmez: 25 MHz’te sol omuz yana ev pozunda ≈ 15° içeri kayar, dişe dayanır.


`v` 0,05 tam gücün ≈ % 13’üdür (0,05 ÷ 0,39); 0,10 ≈ % 26, 0,20 ≈ % 51 [H].

---

## 6. Yük altındaki ölçümün hesabı

- 1,33 Ω direnç 6 V’ta ≈ 4,5 A, 27 W çeker [K: T8 31]. Kaynaktan ≈ 27 ÷ 0,88 ÷ 13 = 2,4 A, bekleme akımıyla ≈ 2,8 A [H]. Ders 17’nin 3 A sınırı dardır; 4 A gerekir [Ö].
- Gevşek pabuç yüksüz görünmez, yükte **gerilim düşümü** verir. 2,8 A’de 7 mΩ’luk kötü bir bağlantı ≈ 20 mV gösterir [H]. Kayıtta eşik yok.
- Ön şarj rölesinin (K2) diyodu ölçü aletiyle ayırt edilemez: bobin 400 Ω [K: elektrik 268], diyot kademesinin ≈ 1 mA’inde 0,4 V düşürür, diyot açılmaz [H]. Yalnız gözle bakılır. Ters takılı olsa K2 hiç çekmezdi, ders 17’nin 8. işi bunu yakalar; gizli kalan, diyodun **kopuk ya da eksik** olmasıdır [H].
- Kollar takılıyken kart V+’sına el girmez. Omuz öne-arka servosu **yük çekmezken** kendi fişindeki gerilim kartınkine eşittir [H]: uzaktan ölçü noktası olur.

---

## 7. Alet ve malzeme

Alım listesinde (`planlama/maliyet.json`) adı geçmeyenler: 1,33 Ω / 30 W direnç ve soğutucusu (T8 37 soğutucuya vidalı ister; 27 W ısıtır, yakar, 10 dk soğumadan tutulmaz: T8 55), temassız termometre, pens ampermetre, 0,3 ve 0,4 mm sentil, servo Y-ara kablosu, servo test cihazı. Atölyede olup olmadıkları bilinmiyor. Kaynağın en az 4 A vermesi gerekir; kayıttaki tarif “en az 5 A” [K: sira 2900].

**Sonar tutucusu:** çizimde alt ray pinlerin yolunu kapatıyor, sensör yandan girmiyor [K: `montaj3d/referans/elektronik-kati.md` 36; montaj 7’nin “parça gelince” listesi]. Baskıdan önce CAD düzelmeli.

## 8. Ders 17’den devredilen iki düzeltmenin yeri

| Kusur | Yer | Neden |
|---|---|---|
| Robot modunda bitiş kartı “18. dersten önce oku” kutusunu göstermiyor | `src/guvenlik.js` 108, `son(e)`: `once` alanını “Okuduğun değerler” ile değiştiriyor. Metin: `src/dersler/ilk-enerji.js` 231 | İki kutu birlikte durmalı |
| Aküyle A3 yüksek okununca “12. işe dön” A, B, C sigortalarını geri taktırıyor | `ilk-enerji.js` 184–192 ve 215; `guvenlik.js` 37 `basNo`, 87 | 12. işin ilk adımı `hat-cikar`; o adım kaynak takılı ve üç sigorta yerinde başlar. Dönüş `aku-olc`’a gitmeli |
