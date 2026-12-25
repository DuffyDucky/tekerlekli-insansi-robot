# Blok B gerçekleri: tezgâh ayarı, kart yapımı, elektronik katı (ders 5, 6, 7)

DURUM: BİTTİ (24.12.2026)

Kısaltmalar: **KJ** `planlama/adim3/kablolar.json` · **EL** `planlama/adim3/elektrik.md` · **PH** `planlama/adim3/pin-haritasi.md` · **OK** `planlama/adim3/kablolama-on-kararlar.md` · **SJ** `kablaj/kaynak/sira.json` · **YJ** `kablaj/kaynak/yuzler.json` · **KON** `kablaj/kaynak/konum.json` · **KE** `kablaj/kaynak/kart-ek.json` · **RM** `tasarim/freecad/rehber/rehber_metin.py` · **MJ n** `planlama/maliyet.json` kalem dizini (0'dan) · **CAD** `tasarim/freecad/taban/` · **PLAN** kasa `🏰 300-Projects/Lale/Kablaj-simulasyonu-plan.md` · **[Wn]** en sondaki web kaynağı.
Güven: **F** = ürün fotoğrafına baktım · **B** = belge / veri sayfası · **K** = robot kaydı · **H** = hesap · *tahmin*, *öneri*, *tek kaynak*, *bulunamadı* yazıyla. Hiçbir şey gerçek parçada denenmedi. X01.9 = X01 kablosunun 9. damarı (KJ sırası).

## 0. Önce bunları oku (dersi değiştiren bulgular)

1. **PC817 modülünün çıkışında VCC YOK (F).** Seçili ürünün (Robotistan, MJ 68) fotoğrafında çıkış klemensleri `V1 G` ve `V2 G`. `V1` besleme değil, çıkış sinyalidir. Kayıttaki X01.12 (3V3 → "çıkış VCC", KJ:4055) ve kapı K4-2 bu kartta yapılamaz. § 3.4.
2. **Aynı kartta çıkışa seri 3 kΩ var ve pull-up yok (F: `302`; B [W3]).** Kaydın önerdiği dış 10 kΩ (PH:296) takılırsa LOW ≈ 0,76 V + transistör ≈ 0,9 V olur (H); K1-6'nın "< 0,4 V" ölçütü kalır ve ESP32'nin LOW sınırı (0,25 × 3,3 = 0,825 V) aşılır. ESP32'nin dahili ≈ 45 kΩ'uyla ≈ 0,2 V + transistör ≈ 0,3–0,4 V (H).
3. **BNO055 kaydın varsaydığı kart değil (F).** Gelen kart 8 delikli küçük GY-BNO055 türü: ≈ 20,5 × 12,4 mm, **vida deliği yok**, pin başlığı ayrı gelir. CAD 27 × 20 mm ve dört M2,5 burç varsayıyor (`taban_lib.py:343`). Adresi de ADD boşta büyük olasılıkla 0x29; YJ:991 0x28 diyor.
4. **PCA9685'in sağ ucunda pin YOK (F).** "Lehimli" üründe kontrol başlığı yalnız sol uçta (yatay, 90°). I02 (KJ:4836) sağdaki "çıkış" başlığından çıkıyor: oraya 6'lı erkek başlık lehimlenmeden I02 takılamaz.
5. **18 kΩ direnç sette yok (B: satıcı listesi), 100 nF kondansatör alım listesinde hiç yok (K).** Akü ölçüm bölücüsü bu iki parça olmadan yapılamaz. § 6.
6. **X01'de numara kaydı:** KJ 14.12'de PC817 GND'yi .13 olarak ekledi (KJ:4065); SJ kapı K4-1 / K4-3 ve KE hâlâ .13'ü "5 V / 1N5819" sayıyor. Yenisi: **.13 = PC817 GND, .14 = 5 V (diyotlu), .15 = GND.** K4-3'ü eski numarayla ölçmek 3V3 ile GND'yi ölçtürür.
7. **ESP32 taşıyıcıda GND pini yetmiyor (H, model sayımı).** Ders 1–4'ten sonra boş: `GND.sol`, `GND.4`, `3V3.3`. Ders 7'de X01.13, X01.15, I01.4 = üç GND gerekiyor. Bir GND pini eksik. § 3.3.
8. **"Sekiz kart":** ses bölücü kart değildir (kabloda makaronlu ek); sekizinci kart **ön şarj kartı**. § 2.1.

## 1. DERS 5: tezgâh ayarı

### 1.1 Tezgâhta yapılan her şey (SJ aşama 1 sırasıyla) ve ders önerisi

| # | İş | Kapı | Ders önerisi | Gerekçe |
| --- | --- | --- | --- | --- |
| 1 | XL4016 A, B, C → 6,00 V | K1-1 (SJ:41) | **5** | ana konu; üçü aynı iş: biri elle, ikisi kısa |
| 2 | XL4016 ÇEVRE → 5,0 V | K1-2 (SJ:50) | **5** | aynı hareket, farklı hedef; karışırsa zarar burada |
| 3 | Etiket ve trimpota boya | K1-3 (SJ:58) | **5** | etiketsiz modül robota takılmaz |
| 4 | PC817 modülü denemesi | K1-6 (SJ:95) | **5** | ders 7'de takılacak; kayıttaki ölçüm düzeni düzeltilmeli (§ 1.4) |
| 5 | BC337-40 ayak sırası | K1-7 (SJ:104) | **5 sonu ya da 6 başı** | lehimden hemen önce, ders 6 arayüz kartının ilk işi |
| 6 | 1N4007, 1N5819 yönü; kondansatör şeridi | kapı yok; K4-1, K4-6 | **5 sonu ya da 6 başı** | aynı |
| 7 | Göğüs regülatörü → 12,0 V, yük altında | K1-4, K1-10 (SJ:67, 71) | **15** (göğüs) | başka kart, 24 Ω yük, ısı ve pedli uçlar: ders 5'i ikiye katlar |
| 8 | Göğüs ekranı jak kutbu | K1-5 (SJ:86) | **15** | ekran adaptörü gerekir |
| 9 | Mantar NC | K1-8 (SJ:113) | **9** (acil stop) | yerinde anlam kazanır; ders 2'nin süreklilik ölçümüyle aynı |
| 10 | Sigorta kutusu ortak bara mı | K1-9 (SJ:122) | **8** (sigorta kutusu) | sonuç F1–F6 kablolamasını değiştirir |

PLAN da ders 5'i "6,00 V ve 5,0 V ayarı, etiket, PC817 / diyot / transistör" diye tanımlıyor.

### 1.2 XL4016 ayarı

- **Bağlantı:** kaynak + → `IN+`, kaynak − → `IN−`; ölçer kırmızı `OUT+`, siyah `OUT−`; çıkışta yük yok (K1-1, K1-2). Üretici adları kartın ALT yüzünde açık yazılı: `IN+ IN− OUT+ OUT−` (F [W5]); üstte yalnız iki `+`, `OUT` ve `Radj`. Soğutucu arkada, trimpot önde: IN solda, OUT sağda, + öndeki vida (`blokA-parcalar.md` § 1). Bağlamadan önce kartı çevirip alt yazıyı okutmak iyi bir ders adımı (öneri).
- **Kaynak:** 12 V, ≈ 0,5 A sınır (sınır öneri; kayıtta yalnız "akım sınırlı"). Ters giriş koruması yok: ters bağlantı kartı bozabilir (benzer XL4016 kartının kılavuzu [W6]).
- **Ölçer:** DCV `20`; kırmızı `VΩmA`, siyah `COM`. Ekran `6.00` / `5.00`.
- **Hedef:** A, B, C 6,00 ± 0,05 V; ÇEVRE 4,90–5,10 V (SJ:41, 50). DT-830 sınıfı ölçerin DCV hatası ≈ ±(%0,5 + 2 basamak) [W8]: 6 V'ta ±0,05 V (H). Yani ±0,05 V aletin kendi hatası kadardır; "6,00 yazana kadar" doğru, ondan incesi anlamsız.
- **ÇEVRE 5,1 V'un üstüne çıkmaz:** 5,2 V'ta sonar bölücüsü 3,54 V verir (EL E4; 5,2 × 10 / 14,7, H).
- **Yanlışsa:** ÇEVRE 6 V'ta kalırsa ESP32 VIN'e, sonarlara, BTS mantığına 6 V gider; sonar bölücüsü 6 × 10/14,7 = 4,08 V verir (H), ESP32 pini en çok 3,6 V. Servo kartı 12 V'ta kalırsa dört servo 12 V görür.
- **Geçmezse:** gerilim hiç değişmiyorsa trimpot ucundadır, aynı yöne birkaç tur daha ya da ters yöne çevir. Giriş göstergesi 12 V'tan düşüyorsa kaynak CC'dedir: kapat, kısa ya da ters bağlantı ara.

### 1.3 Ayarın gerçek davranışı

- **Trimpot:** mavi dikdörtgen gövde, üstünde küçük **pirinç vida**, `W103` (10 kΩ) yazısı, 3296W biçimi (F [W5]); ince düz tornavida, üstten. Kablaj rehberindeki büyük düğme / XH-M401 çizimi bu ürün değil.
- **Tur:** çok turlu. Bourns 3296'nın belgesi **25 tur** ve uçta sert durma yok, sürgü boşta döner [W7]. Benzer XL4016 kartının kılavuzu **≈ 10 tur** diyor [W6]. Gelen kart için kesin sayı *bulunamadı*. Uçta mekanik durak olmadığı için "sonuna kadar çevir" talimatı verilmez.
- **Yön:** saat yönü gerilimi **artırır** ([W6]; arama özetinde ikinci kaynak). Başka satıcının kartı: *gelen kartta ekrana bakarak doğrulanır*. Derste kural: "yarım tur çevir, ekrana bak, yanlış yöne gidiyorsa geri dön".
- **İlk değer** bilinmiyor; çıkışa hiçbir şey bağlı değilken ayarlanır ([W6] da önce ayar, sonra yük der).
- **Yüksüz oynama:** kayıtta sayı yok; *bulunamadı*. Son basamağın 1–2 oynaması normal (alet, *tahmin*).
- **Boya:** sönmeden önce son okuma, sonra vidaya bir damla; boyadan sonra yeniden oku (öneri).
- **Sıra:** kaynak çıkışı KAPALI → gerilimi ve akım sınırını ayarla → modülü bağla → ölçeri tak → çıkışı AÇ → ayarla → çıkışı KAPAT → ekran 0'a insin → sök. Çıkış kondansatörleri yüksüz yavaş boşalır (yaygın bilgi).
- **Eller:** kıskaçlı uç şart (öneri): kaynak uçları ve ölçer uçları kıskaçla durursa bir el kartı tutar, bir el tornavidayı çevirir: **iki el yeter**. Probları elle tutarak ayar üç el ister ve prob kayarsa OUT+ ile soğutucu / − kısa olur. Vidalı klemense kıskaç takılmaz: klemense kısa tel parçaları sıkılır, kıskaç onlara takılır (öneri).

### 1.4 PC817 modülü denemesi (K1-6 düzeltilmiş)

Kayıttaki "modül 3,3 V ile beslenirken" (SJ:95) bu kartta karşılıksız: beslenecek VCC ucu yok. Doğru düzen (devre § 3.4'ten; öneri):

- Giriş: 12 V `IN1`'e, − `G`'ye (kaynak ≈ 0,1 A sınır yeter; giriş akımı ≈ (12 − 1,2 − 1,9) / 3 kΩ ≈ 3 mA, H; LED düşümleri tipik değer).
- Çıkış: 3,3 V — direnç — `V1`; 3,3 V'un eksisi `G`. Ölçer DCV `20`: kırmızı `V1`, siyah çıkış `G`.
- **47 kΩ** direnç (sette var, ESP32 dahili pull-up'ına yakın): 12 V varken ≈ 0,2 V + transistör doyması (≈ 0,1–0,2 V) = 0,3–0,4 V; 12 V yokken ≈ 3,3 V (H). **10 kΩ ile ≈ 0,9 V okunur, K1-6 kalır.**
- 3,3 V kaynağı: ikinci sınırlı kaynak ya da USB'den beslenen ESP32'nin `3V3` pini. 5 V olmaz: V1 → GPIO 3,6 V'u geçer.
- Aynı deneme `IN2 / V2` için yinelenir. Giriş ters bağlanırsa kırmızı LED yanmaz.
- Geçmezse yedek: arayüz kartına ayrık 2 × PC817 + 2,2 kΩ + 1N4148 (EL:243).

### 1.5 Diyot ve transistör denemesi (enerjisiz, ölçer diyot kademesinde)

| Parça | Kırmızı uç | Siyah uç | Beklenen (DT-830 sınıfı) | Ters |
| --- | --- | --- | --- | --- |
| 1N4007 | bantsız bacak (anot) | bantlı bacak (katot) | ≈ `500`–`700` | `1` |
| 1N5819 | bantsız | bantlı | ≈ `100`–`250` | `1` |
| BC337-40 | orta bacak (B) | C, sonra E | ikisi de ≈ `600`–`700`; B–E birkaç sayı büyük (PH:382) | `1`; C–E arası iki yönde `1` |

- **Ekran mV yazar:** DT-830 ailesinin kılavuzu "yaklaşık ileri gerilim, mV" ve ters bağlantıda yalnız `1` der [W8]. `600` = 0,6 V. Kapı kâğıtlarındaki "OL" bu alette görünmez, sol başta `1` görünür. Deneme akımı ≈ 0,4–1 mA, boşta ≈ 2,8–3 V [W8][W9].
- **1N5819 alt sınırı:** K4-1 "0,15–0,45 V" diyor. Vishay eğrisinde 25 °C'de 10 mA'de ≈ 0,17 V [W10]; 1 mA'de ≈ 0,1 V beklenir (eğriden uzatma, H). Sağlam diyot 0,15'in altında okuyabilir: alt sınır 0,08 V olsun (öneri), 0 okunursa kısa devredir.
- **Bant = katot** (gümüş / beyaz halka). Ürün fotoğrafında 1N4007 ve 1N5819 aynı siyah DO-41 gövdede, bant siyah gövdenin bir ucunda (F [W11]). **Gözle birbirinden ayrılmazlar**: gövde yazısı okunur, sonra diyot değeriyle doğrulanır.
- **BC337-40:** düz yüz sana, bacaklar aşağı: soldan sağa **1 C, 2 B, 3 E** (B: onsemi BC337/D, TO-92 stil 17 [W12]; kayıtla aynı, PH:382). Ürün fotoğrafında dış iki bacak yana açılmış tip (F [W13], "TA" şeritli tip): bacaklar 2,54 deliğe zorlanmadan oturur.
- **hFE yuvası:** kademe `hFE` (`parcalar.md` § 6: 126°). Yuvada iki sıra var: NPN ve PNP; delikler `E B C E` [W8] (dört delik, E iki uçta: iki farklı ayak sırası için). BC337 C-B-E → düz yüze göre orta bacak B'ye, NPN tarafına. Koşul: ≈ 10 µA taban, ≈ 3 V [W8]. -40 sınıfı 250–630 kazanç (PH:382 "yüzler"; ters takılırsa onlar). **Probu sök, sonra transistörü tak** [W8].

### 1.6 Tezgâh kaynağının ön yüzü

- Kayıtta marka ve ürün yok: yalnız "0–30 V, ≥ 5 A, akım sınırlı" (SJ `basvuru.aletler`). Genel tip: iki gösterge (V, A), V düğmesi, A düğmesi, `CV` ve `CC` ışığı, ayrı çıkış düğmesi (`ON/OFF`), kırmızı +, siyah −, yeşil toprak soketi [W14]. Her kaynakta çıkış düğmesi yok; bazıları açılır açılmaz gerilim verir [W14].
- `CV` yanıyorsa gerilim sabittir, normal. `CC` yanıyorsa akım sınıra dayanmıştır: bu derste "bir şey yanlış" demektir.
- **Akım sınırı ayarı:** knoblu kaynaklarda yaygın kılavuz tarifi: çıkış uçları kısa süre birleştirilir, A düğmesiyle istenen akım ayarlanır, kısa devre kaldırılır [W14]. Ön ayar gösteren dijital kaynaklarda göstergeden girilir, kısa devre gerekmez. Derste: gösterge ön ayarını göster, öbür yolu not olarak yaz (öneri; Ahmet'in kaynağı belli değil).
- Yeşil toprak soketi − değildir; kablo oraya takılmaz (yaygın bilgi).

### 1.7 Göğüs regülatörü (ders 15'e bırakılırsa bile bilgi hazır)

LM2577 + LM2596 kartı: 12,8 V giriş, 2,0 A sınır, 12,0 V'a ayar; 24 Ω ≥ 10 W yükle 11,4–12,6 V (K1-4), giriş ≈ 0,5–0,8 A (K1-10); direnç 6 W ısınır, dokunulmaz. Uçları pedli, ters giriş koruması yok. Kâğıt: `planlama/d158/testler/T7-gogus-ekrani-12v.md:55, 66, 117`.

## 2. DERS 6: kart yapımı

### 2.1 Sekiz kart

Sayım KJ `klemens_yerleri` (KJ:10671) ve `pertinaks_parcalari` (KJ:10718) ile yapıldı; 7 plaket (MJ 79).

| # | Kart | İşi (acemiye) | Boy, tür | Nerede | Hangi aşamada bağlanır | Gelen kablolar |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | **Arayüz** | 5 V ve 12 V sinyalleri ESP32'nin dayanacağı 3,3 V'a indirir, röleleri sürer | 70 × 50, delikli | elektronik katı | 2–4, 6 (A03, A05, A06), 9 (Q) | G07, G19, A03, A05, A06−, B01, B02, Q01–Q03, X01 |
| 2 | **Dağıtım A** | sağ kolun dört servosuna 6 V ve sinyal dağıtır | 70 × 50 | elektronik katı | 4, 5 | SV1, P01, S01–S04 |
| 3 | **Dağıtım B** | aynısı, sol kol | 70 × 50 | elektronik katı | 4, 5 | SV2, P02, S05–S08 |
| 4 | **Dağıtım C (kafa)** | kafa pan ve tilt servosu | ≈ 36 × 30 (*tahmin*, K) | güç paneli | 3, 7 | SV3, P03, S09, S10 |
| 5 | **ESP32 taşıyıcı** | ESP32 sökülebilsin, teller pinlere takılsın | 70 × 50 | elektronik katı | 2–4 | ESP32'ye gelen 31 damar (X01, I01, N01, N02, B01, B02) |
| 6 | **Ön şarj** | bara yavaş dolsun, sigorta atmasın | 70 × 50 | güç paneli | 5, 6 | G10, G11, A04, A05 |
| 7 | **Kafa giriş** | 12 V'u kafada ikiye böler, sıçramayı keser | ≈ 35 × 25 (*tahmin*) | kafa | 8 | G17, K01, K02 |
| 8 | **Acil stop düğüm** | mantardan gelen 12 V'u üç yere böler | ≈ 30 × 30 (*tahmin*) | güç paneli (CAD) ↔ "elektronik katı" (SJ aşama 6): çelişik | 6 | A02 (iki uç), A04, A06+ |

- Kart yapımı kayıtta **ayrı aşama değil**: A / B kondansatörleri aşama 4'te geçiyor, ötekilerin yapımı hiç geçmiyor.
- Plaket: "6 × 13 Delikli Plaket", kahverengi pertinaks, **her delik ayrı bakır ada**, bakır tek yüzde, köşelerde büyük vida deliği (F [W15]). Şeritli değil: iki delik kendiliğinden birleşmez. Satıcı "6 × 13 × 1 cm" yazıyor (kalınlık hatalı; ≈ 1,6 mm *tahmin*). 6 × 13 cm'den tek 70 × 50 çıkar (70 + 70 > 130), artan parça küçük kartlara yeter (H).
- A = B: aynı devre. C aynısının yarısı.
- **Elle yaptırılacak (öneri):** ① **Dağıtım A** (klemens, başlık, yönlü kondansatör, kalın bara), ② **arayüz kartının bir parçası** (bir bölücü, bir transistör, 1N5819), ③ istenirse **ön şarj** (NO / NC tuzağı). **Sadece anlatılacak:** B ve C ("A gibi"), ESP32 taşıyıcı (tekrarlı köprü), kafa giriş ve acil stop düğüm (köprülü klemens).
- **Yerleşim:** hiçbir kart için kesin yerleşim kayıtta yok. YJ'de arayüz (YJ:433), A / B (YJ:1545, 1765) ve C (YJ:1984) için *öneri* var; taşıyıcı, ön şarj, kafa giriş, acil stop düğüm için **öneri yerleşim gerekir**. Aşağıdaki listeler elektriksel devredir, delik yeri değildir.

### 2.2 Tam devre listeleri (makine okunur)

Uç yazımı: `R2.1` = R2'nin 1. bacağı (dirençte bacaklar eş); `C1.+`; `D1.A` anot, `D1.K` katot (bant); `Q1.C/B/E`; `KL1.1` = klemensin 1. vidası; `ESP.GPIO36` = ESP32 pini; `X01.4`, `G19.1` = kablo damarı (KJ sırası). Parça numaraları bu belgenindir.
**Denetim (betikle, 24.12):** her parçanın her bacağı tam bir düğümde, tek uçlu düğüm yok, her kartın kablo damarları KJ ile birebir aynı: 0 fark. Devrenin kaynakları: EL:229–302 (E2–E4), EL:426–449 (E9), PH:294–302 (D1–D9), KJ damarları.

#### Devre listesi: Arayüz kartı

| Düğüm | Bütün uçlar |
| --- | --- |
| `+5V` | G19.1, KL1.1, Q01.1, Q02.1, Q03.1, B01.5, B02.5, D1.A |
| `VIN_HAT` | D1.K, X01.14 |
| `GND` | G19.2, KL1.2, A06.2, Q01.4, Q02.4, Q03.4, B01.6, B02.6, X01.15, R1.2, C1.2, R3.2, R5.2, R7.2, R9.2, R11.2, R12.2, R14.2, Q1.E, R16.2, Q2.E |
| `AKU` | G07.1, R1.1, C1.1, X01.1 |
| `EN` | B01.3, B02.3, X01.11, R12.1 |
| `K1_EKSI` | A03.1, KL2.1, Q1.C |
| `K2_EKSI` | A05.1, KL2.2, Q2.C |
| `ECHO_SAG_5V` | Q01.3, R2.1 |
| `ECHO_SAG` | R2.2, R3.1, X01.2 |
| `ECHO_ORTA_5V` | Q02.3, R4.1 |
| `ECHO_ORTA` | R4.2, R5.1, X01.3 |
| `ECHO_SOL_5V` | Q03.3, R6.1 |
| `ECHO_SOL` | R6.2, R7.1, X01.4 |
| `IS_SOL_GIRIS` | B01.4, R8.1 |
| `IS_SOL` | R8.2, R9.1, X01.5 |
| `IS_SAG_GIRIS` | B02.4, R10.1 |
| `IS_SAG` | R10.2, R11.1, X01.6 |
| `K1_SURUS` | X01.7, R13.1 |
| `K1_TABAN` | R13.2, R14.1, Q1.B |
| `K2_SURUS` | X01.8, R15.1 |
| `K2_TABAN` | R15.2, R16.1, Q2.B |

| Parça | Değer | Uçlar → düğüm |
| --- | --- | --- |
| KL1 | klemens 5,08 (2 vida) | 1 → `+5V`; 2 → `GND` |
| KL2 | klemens 5,08 (2 vida) | 1 → `K1_EKSI`; 2 → `K2_EKSI` |
| R1 | 18 kΩ | 2 → `GND`; 1 → `AKU` |
| C1 | 100 nF | 2 → `GND`; 1 → `AKU` |
| R2 | 4,7 kΩ | 1 → `ECHO_SAG_5V`; 2 → `ECHO_SAG` |
| R3 | 10 kΩ | 2 → `GND`; 1 → `ECHO_SAG` |
| R4 | 4,7 kΩ | 1 → `ECHO_ORTA_5V`; 2 → `ECHO_ORTA` |
| R5 | 10 kΩ | 2 → `GND`; 1 → `ECHO_ORTA` |
| R6 | 4,7 kΩ | 1 → `ECHO_SOL_5V`; 2 → `ECHO_SOL` |
| R7 | 10 kΩ | 2 → `GND`; 1 → `ECHO_SOL` |
| R8 | 6,8 kΩ | 1 → `IS_SOL_GIRIS`; 2 → `IS_SOL` |
| R9 | 5,1 kΩ | 2 → `GND`; 1 → `IS_SOL` |
| R10 | 6,8 kΩ | 1 → `IS_SAG_GIRIS`; 2 → `IS_SAG` |
| R11 | 5,1 kΩ | 2 → `GND`; 1 → `IS_SAG` |
| R12 | 10 kΩ | 2 → `GND`; 1 → `EN` |
| R13 | 270 Ω | 1 → `K1_SURUS`; 2 → `K1_TABAN` |
| R14 | 2,2 kΩ | 2 → `GND`; 1 → `K1_TABAN` |
| Q1 | BC337-40 | E → `GND`; C → `K1_EKSI`; B → `K1_TABAN` |
| R15 | 270 Ω | 1 → `K2_SURUS`; 2 → `K2_TABAN` |
| R16 | 2,2 kΩ | 2 → `GND`; 1 → `K2_TABAN` |
| Q2 | BC337-40 | E → `GND`; C → `K2_EKSI`; B → `K2_TABAN` |
| D1 | 1N5819 | A → `+5V`; K → `VIN_HAT` |

#### Devre listesi: Dağıtım kartı A

| Düğüm | Bütün uçlar |
| --- | --- |
| `V+` | SV1.1, KL1.1, C1.+, C2.+, S01.1, S02.1, S03.1, S04.1 |
| `GND` | SV1.2, KL1.2, C1.−, C2.−, S01.2, S02.2, S03.2, S04.2 |
| `SINYAL1` | P01.1, S01.3 |
| `SINYAL2` | P01.2, S02.3 |
| `SINYAL3` | P01.3, S03.3 |
| `SINYAL4` | P01.4, S04.3 |

| Parça | Değer | Uçlar → düğüm |
| --- | --- | --- |
| KL1 | klemens 5,08 (2 vida) | 1 → `V+`; 2 → `GND` |
| C1 | 2200 µF 16 V | + → `V+`; − → `GND` |
| C2 | 2200 µF 16 V | + → `V+`; − → `GND` |

#### Devre listesi: Dağıtım kartı B

| Düğüm | Bütün uçlar |
| --- | --- |
| `V+` | SV2.1, KL1.1, C1.+, C2.+, S05.1, S06.1, S07.1, S08.1 |
| `GND` | SV2.2, KL1.2, C1.−, C2.−, S05.2, S06.2, S07.2, S08.2 |
| `SINYAL1` | P02.1, S05.3 |
| `SINYAL2` | P02.2, S06.3 |
| `SINYAL3` | P02.3, S07.3 |
| `SINYAL4` | P02.4, S08.3 |

| Parça | Değer | Uçlar → düğüm |
| --- | --- | --- |
| KL1 | klemens 5,08 (2 vida) | 1 → `V+`; 2 → `GND` |
| C1 | 2200 µF 16 V | + → `V+`; − → `GND` |
| C2 | 2200 µF 16 V | + → `V+`; − → `GND` |

#### Devre listesi: Dağıtım kartı C (kafa)

| Düğüm | Bütün uçlar |
| --- | --- |
| `V+` | SV3.1, KL1.1, C1.+, S09.1, S10.1 |
| `GND` | SV3.2, KL1.2, C1.−, S09.2, S10.2 |
| `SINYAL1` | P03.1, S09.3 |
| `SINYAL2` | P03.2, S10.3 |

| Parça | Değer | Uçlar → düğüm |
| --- | --- | --- |
| KL1 | klemens 5,08 (2 vida) | 1 → `V+`; 2 → `GND` |
| C1 | 2200 µF 16 V | + → `V+`; − → `GND` |

#### Devre listesi: Ön şarj kartı

| Düğüm | Bütün uçlar |
| --- | --- |
| `GIRIS` | G10.1, K2.COM |
| `ARA` | K2.NO, R1.1 |
| `CIKIS` | R1.2, G11.1 |
| `BOBIN+` | A04.1, KL1.1, K2.BOBIN1, D1.K |
| `BOBIN−` | A05.1, KL1.2, K2.BOBIN2, D1.A |

| Parça | Değer | Uçlar → düğüm |
| --- | --- | --- |
| KL1 | klemens 5,08 (2 vida) | 1 → `BOBIN+`; 2 → `BOBIN−` |
| K2 | röle JQC-3FF-12VDC | COM → `GIRIS`; NO → `ARA`; BOBIN1 → `BOBIN+`; BOBIN2 → `BOBIN−`; NC → `BOŞ` |
| R1 | 5,6 Ω 11 W taş direnç | 1 → `ARA`; 2 → `CIKIS` |
| D1 | 1N4007 | K → `BOBIN+`; A → `BOBIN−` |

#### Devre listesi: Acil stop düğüm kartı

| Düğüm | Bütün uçlar |
| --- | --- |
| `NC_SONRASI` | A02.1, A02.2, A04.1, A06.1, KL1.1, KL1.2, KL2.1, KL2.2 |

| Parça | Değer | Uçlar → düğüm |
| --- | --- | --- |
| KL1 | klemens 5,08 (2 vida) | 1 → `NC_SONRASI`; 2 → `NC_SONRASI` |
| KL2 | klemens 5,08 (2 vida) | 1 → `NC_SONRASI`; 2 → `NC_SONRASI` |

#### Devre listesi: Kafa giriş kartı

| Düğüm | Bütün uçlar |
| --- | --- |
| `+12V` | G17.1, K01.1, K02.1, KL1.1, KL2.1, KL3.1, D1.K |
| `GND` | G17.2, K01.2, K02.2, KL1.2, KL2.2, KL3.2, D1.A |

| Parça | Değer | Uçlar → düğüm |
| --- | --- | --- |
| KL1 | klemens 5,08 (2 vida) | 1 → `+12V`; 2 → `GND` |
| KL2 | klemens 5,08 (2 vida) | 1 → `+12V`; 2 → `GND` |
| KL3 | klemens 5,08 (2 vida) | 1 → `+12V`; 2 → `GND` |
| D1 | P6KE18A | K → `+12V`; A → `GND` |

#### Devre listesi: ESP32 taşıyıcı

| Düğüm | Bütün uçlar |
| --- | --- |
| `GPIO36` | ESP.GPIO36, X01.1 |
| `GPIO39` | ESP.GPIO39, X01.2 |
| `GPIO34` | ESP.GPIO34, X01.3 |
| `GPIO35` | ESP.GPIO35, X01.4 |
| `GPIO32` | ESP.GPIO32, X01.5 |
| `GPIO33` | ESP.GPIO33, X01.6 |
| `GPIO4` | ESP.GPIO4, X01.7 |
| `GPIO19` | ESP.GPIO19, X01.8 |
| `GPIO23` | ESP.GPIO23, X01.9 |
| `GPIO5` | ESP.GPIO5, X01.10 |
| `GPIO13` | ESP.GPIO13, X01.11 |
| `3V3` | ESP.3V3, X01.12, N01.3, N02.3, I01.3 |
| `GND` | ESP.GND, X01.13, X01.15, N01.4, N02.4, I01.4 |
| `VIN` | ESP.VIN, X01.14 |
| `GPIO25` | ESP.GPIO25, B01.1 |
| `GPIO26` | ESP.GPIO26, B01.2 |
| `GPIO27` | ESP.GPIO27, B02.1 |
| `GPIO14` | ESP.GPIO14, B02.2 |
| `GPIO18` | ESP.GPIO18, N01.1 |
| `GPIO17` | ESP.GPIO17, R2.1 |
| `GPIO16` | ESP.GPIO16, R1.1 |
| `GPIO15` | ESP.GPIO15, N02.2 |
| `GPIO21` | ESP.GPIO21, I01.1 |
| `GPIO22` | ESP.GPIO22, I01.2 |
| `GPIO16_1k` | R1.2, N02.1 |
| `GPIO17_1k` | R2.2, N01.2 |

| Parça | Değer | Uçlar → düğüm |
| --- | --- | --- |
| R1 | 1 kΩ | 1 → `GPIO16`; 2 → `GPIO16_1k` |
| R2 | 1 kΩ | 1 → `GPIO17`; 2 → `GPIO17_1k` |

#### Aynı liste, JSON (makine denetimi için)

```json
{"Arayüz kartı":{"kj_parca":"Arayüz kartı","parcalar":{"KL1":"klemens 5,08 (2 vida)","KL2":"klemens 5,08 (2 vida)","R1":"18 kΩ","C1":"100 nF","R2":"4,7 kΩ","R3":"10 kΩ","R4":"4,7 kΩ","R5":"10 kΩ","R6":"4,7 kΩ","R7":"10 kΩ","R8":"6,8 kΩ","R9":"5,1 kΩ","R10":"6,8 kΩ","R11":"5,1 kΩ","R12":"10 kΩ","R13":"270 Ω","R14":"2,2 kΩ","Q1":"BC337-40","R15":"270 Ω","R16":"2,2 kΩ","Q2":"BC337-40","D1":"1N5819"},
"dugumler":{"+5V":["G19.1","KL1.1","Q01.1","Q02.1","Q03.1","B01.5","B02.5","D1.A"],"VIN_HAT":["D1.K","X01.14"],"GND":["G19.2","KL1.2","A06.2","Q01.4","Q02.4","Q03.4","B01.6","B02.6","X01.15","R1.2","C1.2","R3.2","R5.2","R7.2","R9.2","R11.2","R12.2","R14.2","Q1.E","R16.2","Q2.E"],"AKU":["G07.1","R1.1","C1.1","X01.1"],"EN":["B01.3","B02.3","X01.11","R12.1"],"K1_EKSI":["A03.1","KL2.1","Q1.C"],"K2_EKSI":["A05.1","KL2.2","Q2.C"],"ECHO_SAG_5V":["Q01.3","R2.1"],"ECHO_SAG":["R2.2","R3.1","X01.2"],"ECHO_ORTA_5V":["Q02.3","R4.1"],"ECHO_ORTA":["R4.2","R5.1","X01.3"],"ECHO_SOL_5V":["Q03.3","R6.1"],"ECHO_SOL":["R6.2","R7.1","X01.4"],"IS_SOL_GIRIS":["B01.4","R8.1"],"IS_SOL":["R8.2","R9.1","X01.5"],"IS_SAG_GIRIS":["B02.4","R10.1"],"IS_SAG":["R10.2","R11.1","X01.6"],"K1_SURUS":["X01.7","R13.1"],"K1_TABAN":["R13.2","R14.1","Q1.B"],"K2_SURUS":["X01.8","R15.1"],"K2_TABAN":["R15.2","R16.1","Q2.B"]},
"bos":[]},
"Dağıtım kartı A":{"kj_parca":"Dağıtım kartı A","parcalar":{"KL1":"klemens 5,08 (2 vida)","C1":"2200 µF 16 V","C2":"2200 µF 16 V"},
"dugumler":{"V+":["SV1.1","KL1.1","C1.+","C2.+","S01.1","S02.1","S03.1","S04.1"],"GND":["SV1.2","KL1.2","C1.−","C2.−","S01.2","S02.2","S03.2","S04.2"],"SINYAL1":["P01.1","S01.3"],"SINYAL2":["P01.2","S02.3"],"SINYAL3":["P01.3","S03.3"],"SINYAL4":["P01.4","S04.3"]},
"bos":[]},
"Dağıtım kartı B":{"kj_parca":"Dağıtım kartı B","parcalar":{"KL1":"klemens 5,08 (2 vida)","C1":"2200 µF 16 V","C2":"2200 µF 16 V"},
"dugumler":{"V+":["SV2.1","KL1.1","C1.+","C2.+","S05.1","S06.1","S07.1","S08.1"],"GND":["SV2.2","KL1.2","C1.−","C2.−","S05.2","S06.2","S07.2","S08.2"],"SINYAL1":["P02.1","S05.3"],"SINYAL2":["P02.2","S06.3"],"SINYAL3":["P02.3","S07.3"],"SINYAL4":["P02.4","S08.3"]},
"bos":[]},
"Dağıtım kartı C (kafa)":{"kj_parca":"Dağıtım kartı C (kafa)","parcalar":{"KL1":"klemens 5,08 (2 vida)","C1":"2200 µF 16 V"},
"dugumler":{"V+":["SV3.1","KL1.1","C1.+","S09.1","S10.1"],"GND":["SV3.2","KL1.2","C1.−","S09.2","S10.2"],"SINYAL1":["P03.1","S09.3"],"SINYAL2":["P03.2","S10.3"]},
"bos":[]},
"Ön şarj kartı":{"kj_parca":"Ön şarj kartı","parcalar":{"KL1":"klemens 5,08 (2 vida)","K2":"röle JQC-3FF-12VDC","R1":"5,6 Ω 11 W taş direnç","D1":"1N4007"},
"dugumler":{"GIRIS":["G10.1","K2.COM"],"ARA":["K2.NO","R1.1"],"CIKIS":["R1.2","G11.1"],"BOBIN+":["A04.1","KL1.1","K2.BOBIN1","D1.K"],"BOBIN−":["A05.1","KL1.2","K2.BOBIN2","D1.A"]},
"bos":["K2.NC"]},
"Acil stop düğüm kartı":{"kj_parca":"Acil stop düğümü (mantar NC çıkışı)","parcalar":{"KL1":"klemens 5,08 (2 vida)","KL2":"klemens 5,08 (2 vida)"},
"dugumler":{"NC_SONRASI":["A02.1","A02.2","A04.1","A06.1","KL1.1","KL1.2","KL2.1","KL2.2"]},
"bos":[]},
"Kafa giriş kartı":{"kj_parca":"Kafa giriş klemensi","parcalar":{"KL1":"klemens 5,08 (2 vida)","KL2":"klemens 5,08 (2 vida)","KL3":"klemens 5,08 (2 vida)","D1":"P6KE18A"},
"dugumler":{"+12V":["G17.1","K01.1","K02.1","KL1.1","KL2.1","KL3.1","D1.K"],"GND":["G17.2","K01.2","K02.2","KL1.2","KL2.2","KL3.2","D1.A"]},
"bos":[]},
"ESP32 taşıyıcı":{"kj_parca":"ESP32","parcalar":{"R1":"1 kΩ","R2":"1 kΩ"},
"dugumler":{"GPIO36":["ESP.GPIO36","X01.1"],"GPIO39":["ESP.GPIO39","X01.2"],"GPIO34":["ESP.GPIO34","X01.3"],"GPIO35":["ESP.GPIO35","X01.4"],"GPIO32":["ESP.GPIO32","X01.5"],"GPIO33":["ESP.GPIO33","X01.6"],"GPIO4":["ESP.GPIO4","X01.7"],"GPIO19":["ESP.GPIO19","X01.8"],"GPIO23":["ESP.GPIO23","X01.9"],"GPIO5":["ESP.GPIO5","X01.10"],"GPIO13":["ESP.GPIO13","X01.11"],"3V3":["ESP.3V3","X01.12","N01.3","N02.3","I01.3"],"GND":["ESP.GND","X01.13","X01.15","N01.4","N02.4","I01.4"],"VIN":["ESP.VIN","X01.14"],"GPIO25":["ESP.GPIO25","B01.1"],"GPIO26":["ESP.GPIO26","B01.2"],"GPIO27":["ESP.GPIO27","B02.1"],"GPIO14":["ESP.GPIO14","B02.2"],"GPIO18":["ESP.GPIO18","N01.1"],"GPIO17":["ESP.GPIO17","R2.1"],"GPIO16":["ESP.GPIO16","R1.1"],"GPIO15":["ESP.GPIO15","N02.2"],"GPIO21":["ESP.GPIO21","I01.1"],"GPIO22":["ESP.GPIO22","I01.2"],"GPIO16_1k":["R1.2","N02.1"],"GPIO17_1k":["R2.2","N01.2"]},
"bos":[]}}
```

Devre listesi notları:

- **Arayüz:** 16 direnç, 1 × 100 nF, 2 × BC337-40, 1 × 1N5819, 2 klemens. 100 kΩ üst direnç KARTTA DEĞİL: G07'nin ana anahtar ucunda (KJ:1036 yanı; `kablolar.md:827`). 1N4007'ler de kartta değil: bobin uçlarının dibinde (EL:443). Kartta olduğunu söyleyen CAD metni (`taban_lib.py:420`) eski. `D1`'in burada olması **PLAN kararı** (ders 7: "diyot arayüz kartında gösterilecek"); KJ:4075 "yeri kayıtta yok" der.
- X01'in 9, 10, 12, 13. damarları arayüz kartına değil PC817 modülüne gider; X01 başlığı bu kartta 11 pindir (1–8, 11, 14, 15).
- Kaydın koşullu parçaları (listede yok): BTS kartında IS direnci yoksa IS girişi → GND 470 Ω (PH:300); 23 ve 5'e dış 10 kΩ pull-up (PH:296): **bu PC817 kartıyla takılmasın** (§ 0.2).
- **Dağıtım:** sinyal girişi 3 pinli yapılırsa V+ pini kartta boş kalır (EL:226). EL:225 "6 çıkış" eski, KJ 4. Köprüler: sinyal girişi n → çıkış n sinyal pini.
- **ESP32 taşıyıcı:** KJ yalnız "ESP32 · GND" der; hangi GND pini olduğu kart kararıdır. `R1`, `R2` = enkoder A sağ (RX2) ve enkoder B sol (TX2) seri 1 kΩ'ları (PH:299).
- **Ön şarj:** röle NC pimi **boş** kalır; oraya hiçbir şey değmez.

### 2.3 Yönlü parçalar: ters takılırsa

| Parça | Nasıl tanınır | Ters takılırsa |
| --- | --- | --- |
| 2200 µF 16 V | gövdede − şeridi, − bacak kısa (yaygın); satıcı fotoğrafı temsilî, 2200 µF'ı göstermiyor (F [W16]) | ısınır, şişer, patlayabilir (KJ:10739) |
| 1N5819 (arayüz) | bant VIN tarafında | ESP32 çevreden beslenmez; K4-1 yakalar |
| 1N4007 (ön şarj, bobin) | bant bobin +'da | bobin beslemesine doğrudan kısa: BC337 açılınca F5 2 A atar ya da transistör yanar (H) |
| BC337-40 | düz yüz + "337-40" yazısı; C-B-E | C ile E yer değişirse kazanç çok düşer, röle çekmeyebilir |
| P6KE18A (kafa) | sonu yalnız A, bant +12 V'da (KJ:10763) | 12 V'a doğrudan kısa: F3 atar |
| Röle JQC-3FF | alttan bakış, COM tek başına solda: sol sütun bobin–COM–bobin; sağ üst **NO**, sağ alt **NC** (B [W17]) | NO yerine NC'ye lehimlenirse bara acil stopta da beslenir |
| Dişi / erkek başlık, direnç, taş direnç, 100 nF | yönsüz | – |

### 2.4 Lehim sırası ve akım yolu

Genel kural alçaktan yükseğe (yaygın bilgi): kart ters çevrilince alçak parça masaya dayanır, düşmez.

- **Arayüz:** köprüler (yalıtımlı tel) → dirençler (Ø2,3) → 1N5819 (Ø2,7) → 100 nF → BC337 ×2 → erkek başlıklar → klemensler → en son lehim pedindeki teller (G07, A06−; montajda).
- **Dağıtım A / B:** başlıklar → klemens → **V+ ve GND barası** → kondansatörler en son. Kondansatör Ø10 × 20 dik ≈ 20 mm: CAD zarfını aşar, **yatık** takılır (`blokA-parcalar.md` § 0).
- **Ön şarj:** 1N4007 → klemens → röle → taş direnç (panel yüzeyinden ≥ 5 mm yukarıda, EL:454; karta da yaslanmaz, YJ:6503) → 12 AWG teller en son.
- **Röle pinleri 2,54 ızgarasına uymaz:** 12,2 mm ve 6 mm aralık, önerilen delik Ø1,3 (B [W17]); plaket deliği ≈ Ø1. Delik matkapla büyütülür (H). Derste geçmezse acemi rölenin girmediğini görüp zorlar.
- **Akım yolu:** plaketin bakır adası akım yolu sayılmaz (YJ:3471).

| Kart | Kalın hat | Akım | Nasıl |
| --- | --- | --- | --- |
| Dağıtım A / B | V+, GND barası | yoğun 4,87 A, tepe 7,24 A (EL:120–124, karar 29.10; E1 tablosunun 4,4 / 4,7 / 7,7 A'sı eski) | soyulmuş 16 AWG tel baraya boydan boya lehim (*öneri*; EL yalnız "kalın tel") |
| Dağıtım C | V+, GND | yoğun 1,5 A, tepe 5,0 A (EL:125) | aynı |
| Ön şarj | G10 → COM, NO → R → G11 | tepe 2,6 A, ≤ 1 s (EL:447) | 12 AWG doğrudan pime / bacağa |
| Kafa giriş | +12 V, GND | F3 5 A | ≥ 18 AWG köprü (YJ:3471) |
| Acil stop düğüm | tek düğüm | F5 2 A | ≥ 18 AWG köprü (YJ:18) |
| Arayüz | +5 V, GND | F4 yolunda 2 A sigorta | 22 AWG köprü yeter (*öneri*) |

### 2.5 Kart bitince enerjisiz ölçümler (beklenenler H)

DT-830 sınıfında ses eşiği alete göre ≈ 20–100 Ω [W8][W9]; açık devre `1`. Kart hiçbir yere bağlı değilken:

| Kart | Uçlar | Beklenen | Yakaladığı |
| --- | --- | --- | --- |
| Arayüz | +5V ↔ GND | ses yok, `1` | komşu ada köprüsü |
| Arayüz | AKU ↔ GND | ≈ 18 kΩ | yanlış direnç |
| Arayüz | sonar girişi ↔ GND | ≈ 14,7 kΩ; çıkışı ↔ GND ≈ 10 kΩ | 4,7 k ile 10 k yer değişmiş (çıkış 4,7 okur → pine 3,4 V yerine 1,6 V) |
| Arayüz | IS girişi ↔ GND | ≈ 11,9 kΩ; çıkışı ≈ 5,1 kΩ | aynı |
| Arayüz | EN ↔ GND | ≈ 10 kΩ | motor kilidi direnci yok |
| Arayüz | K1 / K2 sürüş ↔ GND | ≈ 2,47 kΩ (siyah uç sürüşte ya da düşük deneme gerilimiyle; kırmızı uç sürüşte taban diyodu değeri küçültebilir) | 270 Ω / 2,2 kΩ karışması |
| Arayüz | +5V → VIN_HAT diyot | ≈ `100`–`250`; ters `1` | bant yönü |
| Dağıtım | V+ ↔ GND, ses kademesi | **çok kısa bip (≈ 0,2 s, H), sonra susar, sayı yükselir** | sürekli bip = kısa devre; uçları ters çevirince bip bir daha gelir (kondansatör boşalıp dolar) |
| Dağıtım | IN n ↔ Ç n sinyal | öter; komşu kanalla ötmez | köprü karışması |
| Dağıtım | IN'in V+ pini ↔ V+ barası | **ötmez** | PCA V+'dan XL'leri paralel bağlama |
| Ön şarj | giriş ↔ çıkış | ötmez (röle boşta) | **öterse NC'ye lehimlenmiş: acil stop delinir** |
| Ön şarj | NO pimi ↔ çıkış | ≈ 5,6 Ω (+ prob direnci) | soğuk lehim |
| Ön şarj | bobin + ↔ bobin − | 360–440 Ω (400 ± %10; PH:383) | diyot kısa / röle ters |
| Kafa giriş | +12V ↔ GND | ötmez; diyot kademesinde kırmızı GND'de `500`–`700`, kırmızı +'da `1` (H) | TVS yönü |
| Acil stop düğüm | dört vida kendi arasında | hepsi öter | eksik köprü |

**Kondansatör bipi:** alet kondansatörü doldurur; 4400 µF'ta ≈ 1 mA ile 50 mV eşiği ≈ 0,2 s sürer (H). "Öttü, demek ki kısa devre" ya da "bir kere bip dedi, tamam" ikisi de yanlış okumadır; **2 saniye bekle, sonra karar ver**.

### 2.6 Delikli kartta lehim nasıl yapılır

- Parça üstten (bakırsız yüz) girer, bacak alttan çıkar, lehim **altta**. Bacaklar altta dışa ≈ 30–45° bükülür, kart çevrilince parça düşmez (arama özeti: Adafruit, Digi-Key, Instructables [W18]).
- Başlık ve klemens bükülemez: önce **tek bacak** lehimlenir, dik mi bakılır, gerekirse o bacak eritilip düzeltilir, sonra kalanlar. Başlık eğri kalmasın diye bir jumper ya da ESP32'nin kendisi kılavuz olur (yaygın; ESP32 takılıyken uzun ısıtma yapılmaz).
- **Kartı ne tutar:** iki elin biri havya, öbürü lehim teli. Kart elde tutulmaz: üçüncü el, küçük kart mengenesi ya da masaya bant. Kayıtta bu alet yok: *satın alma uyarısı* (§ 6).
- Komşu adaları birleştirmek: bükülmüş bacak komşu adaya yatırılıp lehimlenir ya da ince tel köprü. Yalnız lehim topuyla uzun yol çekilmez.
- **Isı ve süre:** 330–350 °C (*öneri*, SJ; kayıtta ve taramada bağlayıcı değer *bulunamadı*), ada + bacak birlikte 1–2 s ısıtılır, tel ucu havyaya değil **birleşime** verilir, ≈ 2–4 s'de biter (yaygın bilgi). Pertinaksta uzun ısı adayı kaldırır. Bara ve 12 AWG daha uzun sürer.
- İyi lehim: parlak, bacağa tırmanan küçük koni. Top gibi duran ya da mat olan soğuktur. Bacak fazlası yan keskiyle kesilir, göz korunur.
- Klemens ucuna giden tel kalaylanmaz (YJ:18).

## 3. DERS 7: elektronik katı

### 3.1 31 damar (KJ'den üretildi: 15 + 4 + 4 + 4 + 4 = 31 ✓)

Hepsi 22 AWG, demet "taban elektronik katı", iki uçta dişi jumper ucu (`konnektor`). Renk kaydı: + kırmızı, GND siyah, sinyal sarı ya da mavi (KJ `renk`); sınıf makaronu mor, sette mor yok → etiket.

| Damar | KJ satırı | Nereden | Nereye | Renk | Ders 7'de |
| --- | --- | --- | --- | --- | --- |
| X01.1 | 3934 | arayüz AKU | GPIO36 (`VP`) | sinyal | tak |
| X01.2 | 3945 | arayüz ECHO_SAG | GPIO39 (`VN`) | sinyal | tak |
| X01.3 | 3956 | arayüz ECHO_ORTA | GPIO34 (`D34`) | sinyal | tak |
| X01.4 | 3967 | arayüz ECHO_SOL | GPIO35 (`D35`) | sinyal | tak |
| X01.5 | 3978 | arayüz IS_SOL | GPIO32 (`D32`) | sinyal | **takma, etiketle** |
| X01.6 | 3989 | arayüz IS_SAG | GPIO33 (`D33`) | sinyal | **takma, etiketle** |
| X01.7 | 4000 | arayüz K1_SURUS | GPIO4 (`D4`) | sinyal | tak |
| X01.8 | 4011 | arayüz K2_SURUS | GPIO19 (`D19`) | sinyal | tak |
| X01.9 | 4022 | PC817 `V1` | GPIO23 (`D23`) | sinyal | tak (modül ucu vidalı) |
| X01.10 | 4033 | PC817 `V2` | GPIO5 (`D5`) | sinyal | tak (modül ucu vidalı) |
| X01.11 | 4044 | arayüz EN | GPIO13 (`D13`) | sinyal | tak |
| X01.12 | 4055 | PC817 "çıkış VCC" | 3V3 | kırmızı | **yapılmaz: uç yok** (SJ aşama 4'ün kendi DUR notu da bunu söylüyor) |
| X01.13 | 4065 | PC817 çıkış `G` | GND | siyah | tak (modül ucu vidalı) |
| X01.14 | 4075 | arayüz VIN_HAT (1N5819 katodu) | `VIN` | kırmızı | tak (karar: § 5) |
| X01.15 | 4085 | arayüz GND | GND | siyah | tak |
| I01.1 | 4738 | GPIO21 (`D21`) | PCA `SDA` (sol başlık) | sinyal | tak |
| I01.2 | 4749 | GPIO22 (`D22`) | PCA `SCL` | sinyal | tak |
| I01.3 | 4760 | 3V3 | PCA `VCC` | kırmızı | tak |
| I01.4 | 4769 | GND | PCA `GND` | siyah | tak |
| I02.1 | 4852 | PCA `SDA` (sağ uç) | BNO `SDA\Tx` | sinyal | tak (iki uçta başlık lehimi şart) |
| I02.2 | 4861 | PCA `SCL` | BNO `SCL\Rx` | sinyal | tak |
| I02.3 | 4870 | PCA `VCC` | BNO `VIN` | kırmızı | tak |
| I02.4 | 4879 | PCA `GND` | BNO `GND` | siyah | tak |
| P01.1–4 | 4960, 4971, 4982, 4993 | PCA K0, K1, K2, K3 (yalnız sarı PWM pini) | dağıtım A IN1–IN4 | sinyal | tak |
| P02.1–4 | 5077, 5088, 5099, 5110 | PCA K5, K6, K7, K8 | dağıtım B IN1–IN4 | sinyal | tak |

K4 atlanır: K4 ve K9 kafa servoları (P03, ders 10). 31 damardan 28'i takılır (12 yapılmaz; 5 ve 6 etiketli bekler). PC817'nin vidalı uçlarında dişi uç kullanılmaz: çıplak tel (X01.9, 10, 13).

### 3.2 ESP32 30 pin sırası (F + B doğrulandı)

USB **üstte**, kart yüzü sana (Robocombo ürün fotoğrafı 2 [W1]; mischianti DOIT DevKit V1 [W2] ile birebir; kaydın YJ:2138 ve `parcalar.md` § 3 listeleri de aynı):

| Sıra | Sol | Sağ | Robotta |
| --- | --- | --- | --- |
| 1 | **3V3** | **VIN** | sol: 3V3 dağıtımı · sağ: X01.14 |
| 2 | GND | GND | N02 siyah · boş (`GND.sol`) |
| 3 | D15 | D13 | N02 B · X01.11 |
| 4 | D2 | D12 | **boş · boş** (PH:297) |
| 5 | D4 | D14 | X01.7 · B02 |
| 6 | RX2 | D27 | N02 A (1 kΩ) · B02 |
| 7 | TX2 | D26 | N01 B (1 kΩ) · B01 |
| 8 | D5 | D25 | X01.10 · B01 |
| 9 | D18 | D33 | N01 A · X01.6 |
| 10 | D19 | D32 | X01.8 · X01.5 |
| 11 | D21 | D35 | I01.1 · X01.4 |
| 12 | RX0 | D34 | boş · X01.3 |
| 13 | TX0 | VN | boş · X01.2 |
| 14 | D22 | VP | I01.2 · X01.1 |
| 15 | D23 | EN | X01.9 · boş |

- **Uyarı:** aynı ürün sayfasının 1. fotoğrafı başka (daha uzun, `CMD`, `SD…` yazılı) kartı gösteriyor (F [W1]). Kart gelince **30 pin ve yukarıdaki yazılar** denetlenir; 38 pinli gelirse taşıyıcı uymaz.
- **180° ters takılırsa** (H): taşıyıcının VIN yuvası karşı sıranın öbür ucuna, `D23`'e denk gelir: 5 V doğrudan GPIO23'e gider; 3V3 yuvası `EN`'e, iki GND yuvası `VP` ve `D22`'ye. Ters takmayı mekanik hiçbir şey engellemez: taşıyıcıya "USB" yazısı konur.
- Robotta USB önden bakanın sağında (SJ aşama 4).

### 3.3 GND ve 3V3 dağıtımı

- Ders 3–4 modeli (`src/dersler/kaliplar/dunya-kalip.js:28`): dört ek pin `3V3.2`, `3V3.3`, `GND.3`, `GND.4`. Dolu: `3V3`, `GND.sag` (N02), `3V3.2`, `GND.3` (N01). **Boş: `3V3.3`, `GND.sol`, `GND.4`.**
- Ders 7 ihtiyacı: 3V3 → yalnız I01.3 (X01.12 yapılmazsa) ✓. GND → X01.13, X01.15, I01.4 = **3, yer 2**.
- Çözüm seçenekleri: (a) `GND.5` eklenir (öneri; gerçek kartta da bir pin daha lehimlemek kolay); (b) PC817'nin GND jumper'ı takılı bırakılır, X01.13 yapılmaz (§ 3.4). (a) kayda uygun.
- **İki dişi uç bir pine takılmaz.** Bir pine iki iş, ayrı pinle ya da lehimli ortak sırayla verilir (`parcalar.md:317`).

### 3.4 PC817 modülü (F + B doğrulandı: düzen A)

- **Ürün:** Robotistan MJ 68, tek fotoğraf: yeşil kart, `817 Module`, `2 Channel …`, çıkış yanında `V1 G`, `V2 G`, iki sarı jumper, `PC817C`, `302` dirençler (F [W3a]). Direnc.net aynı kartın beş fotoğrafı: giriş `IN1 G`, `IN2 G`; çıkış `V1 G`, `V2 G`; **38 × 29 mm** (çizimde; fotoğrafta 37,9), delik aralığı **32 × 23, Ø3** (F [W3b]). Yani YJ:3723'teki "bilinmiyor" kapandı: **A düzeni**. (İki satıcının kartı aynı üreticiden mi bilinmez, yazılar aynı.)
- Klemens sırası, kart yazıları okunur dururken: solda yukarıdan aşağı `IN1`, `G`, `IN2`, `G`; sağda yukarıdan aşağı `V1`, `G`, `V2`, `G` (F [W3b] çizim).
- **Çıkış VCC: yok.** B düzeni (`VCC GND OUT1 OUT2`, pull-up jumper'lı) başka üründür [W3d].
- **Devre** (bağımsız çıkarılmış şema [W3c]; tek kanal, öbürü aynı): `IN1` → PC817 LED → 3 kΩ → kırmızı LED → giriş `G`. Çıkış: `V1` ← 3 kΩ ← kollektör; emitör → çıkış `G`; **jumper çıkış G'yi giriş G'ye bağlar**.
- **Jumper:** her kanalın ayrı jumper'ı var. Çıkarılırsa `V1 G` ile `V2 G` birbirinden de ayrılır (H, şemadan; gelen kartta ölç) → tek X01.13 teli yalnız bir kanalı topraklar. **Öneri: iki jumper TAKILI kalsın**, X01.13 herhangi bir çıkış `G`'sine. Robotta giriş ve çıkış toprağı zaten ortak (A06−, G22−, X01.15), yalıtım kaybı yok.
- Dahili pull-up zorunlu: yazılımda 23 ve 5 `INPUT_PULLUP` (PH:431–432 `giris_pullup` ✓). Dış 10 kΩ takılmaz (§ 0.2).
- Giriş tarafı (ders 9): `IN1` + ← A06.1, `G` ← A06.2; `IN2` ← G22.1, `G` ← G22.2.
- **Yeri:** kayda göre arayüz kartının üstünde (KON:1284); 38 × 29'luk modül, 22 parçalı 70 × 50 kartta yer bulamaz (CAD bloğu 20 × 10, `taban_lib.py:425`; mevcut `arayuz-karti` modelinde çizili değil). Karar gerekir (§ 5).

### 3.5 PCA9685 (F + B doğrulandı)

- Ürün Robocombo MJ 27, mavi kart `HW-170`, 3 fotoğraf (F [W4a]). Güç klemensi üstte, sol uçta yatay 6'lı erkek başlık.
- **Sol başlık, yukarıdan aşağı:** `GND`, `OE`, `SCL`, `SDA`, `VCC`, `V+` (F; Adafruit aynı [W4b]). **Sağ uçta aynı sıra, yalnız delik** (F).
- **`VCC` ile `V+` yan yana:** kırmızı tel bir pin kayarsa ESP32'nin 3V3'ü V+ rayına gider; Adafruit VCC–V+ birleşmesinin kartı bozabileceğini yazar [W4b].
- **Kanallar altta, dört dörtlü grup, soldan sağa 0→15** (kayıt ve Adafruit; numara baskısı fotoğrafta başlıkların altında, okunamadı). Her kanal üç pin: **üst sarı `PWM`, orta kırmızı `V+`, kart kenarı siyah `GND`** (F). P01 / P02 yalnız **sarı** sıraya.
- **V+ klemensi boş kalır** (EL:226). Yanındaki tek yazı `V+`, sol vidanın yanında; öbürü GND (F).
- **OE:** kartta GND'ye çekili, seçmeli pin [W4b]: **boş kalır**. `rehber_metin.py`'deki "OE'yi GND'ye bağla" gereksiz.
- Adres 0x40 (köprüler açık), VCC 3–5 V, kanal başına 220 Ω seri [W4b]; fotoğrafta `221` dirençler ✓ (F).
- Ölçü 62,5 × 25,4, delik 55,9 × 19,05 Ø2,5 (kayıt, Adafruit).

### 3.6 BNO055 (F + B; ürün eşleşmesi görünüşten)

- Robotistan MJ 28, üç fotoğraf (F [W5b]): mavi, küçük, **tek kenarda 8 delik, vida deliği yok**, erkek başlık ayrı, iki lehim köprüsü ve X / Y / Z okları bir uçta. Ön yüzde pin yazısı yok; satıcı sayfası pin sırası ve ölçü vermiyor.
- Aynı görünüşlü GY-BNO055'in belgesi (tek kaynak [W5a]): **20,5 × 12,4 mm**; pin yazıları **ARKA** yüzde, regülatör ucundan ok ucuna: `VIN`, `GND`, `SCL\Rx`, `SDA\Tx`, `ADD`, `INT`, `BOOT`, `REST`.
- **Tuzak:** PCA'da sıra GND–OE–SCL–SDA–VCC, BNO'da VIN–GND–SCL–SDA. Dört tel düz sırayla taşınamaz; VIN ile GND ters gelirse sensör yanabilir.
- **Mod:** I2C için iki köprü (`PS1`, `PS0`) lehimli olmalı [W5a]; fotoğraflarda lehimli mi kesin seçilemiyor. Bazı kartlar açık geliyor (forum, arama özeti [W5c]): gelince bak.
- **Adres:** ADD boşta **0x29**, GND'ye çekilirse 0x28 [W5a]; Adafruit'te tersi (0x28 varsayılan). Kayıt iki adresi de sayıyor (PH:98, 444), YJ:991 0x28. Yazılım ikisini de denesin.
- **Yön:** kayıt "X oku robotun önüne" (SJ). Ok kartın ön yüzünde, köprülerin yanında basılı (F).
- **Montaj:** CAD'in dört burcu bu karta uymaz. Çözüm kayıtta yok (§ 5).

### 3.7 1N5819 (X01.14)

- Yön: anot çevre 5 V, **bant ESP32 VIN** (KJ:4075, EL:286). Neden: çevrenin 2 A sigortası atarsa sonarlar ve BTS mantığı USB üzerinden, Pi'den beslenmesin (EL:286).
- Düşüm: Vishay eğrisi 0,1 A'da ≈ 0,25–0,28 V, 1 A'da en çok 0,60 V [W10] → 5,0 V'ta VIN ≈ 4,7 V (H); EL 4,5–4,6 V *tahmin* ediyor.
- K4-1 kart takılıyken ölçülürse ters yönde `1` görünmeyebilir (ESP32'nin iç yolu; *tahmin*): **ESP32 sökülüyken** ölçülsün.

### 3.8 IS uçları neden takılmıyor

BTS kartının IS direnci ölçülmedi (PH:387, T6). Karttaki direnç bildirilen gibi 10 kΩ ise bölücü çıkışı pine ≈ 5 V'a kadar verebilir (kayıt); ölçülene kadar X01.5 ve X01.6 **etiketli, ucu bantlı** bekler. Pin ≤ 3,6 V.

### 3.9 "Biri bağlanırsa kart yanar" (önem sırasıyla)

| Yanlış | Sonuç | Yakalayan ölçüm |
| --- | --- | --- |
| 5 V telini (X01.14) `3V3`'e takmak | ESP32, PCA, BNO, enkoderler birden 5 V | X01.14 ucu ↔ 3V3 ötmemeli |
| P01 / P02'ye V+ telini de takmak | iki XL4016 PCA üzerinden paralel | K4-4: PCA V+ ↔ dağıtım V+ ötmez |
| ESP32'yi 180° ters takmak | VIN'in 5 V'u GPIO'ya | takmadan: `VIN` yuvası ↔ X01.14 öter |
| PCA'da VCC yerine V+ | PCA çalışmaz, 3V3 V+ rayına çıkar | 3V3 ↔ PCA `VCC` öter, `V+` ötmez |
| BNO'da VIN ↔ GND ters | sensör ters beslenir | 3V3 ↔ BNO `VIN` öter |
| Sonar / IS bölücüsünün girişi ile çıkışı karışık | pine 5 V | çıkış ↔ GND ≈ 10 kΩ / 5,1 kΩ |
| PC817 `V1`'e 5 V'tan pull-up | GPIO > 3,6 V | `V1` ↔ 5 V ötmez |
| `D12`'ye bir şey takmak | açılışta HIGH olursa ESP32 açılmaz (PH:297) | gözle: D12, D2, EN, TX0, RX0 boş |

### 3.10 Enerjisiz ölçümler (kapı 4, düzeltilmiş)

| Kapı | Kayıt | Bu ürünle geçerli hâli |
| --- | --- | --- |
| K4-1 | X01.13'te diyot, 0,15–0,45 V | **X01.14**; ≈ 0,08–0,45 V; ESP32 sökülü |
| K4-2 | PC817 VCC ↔ 3V3 öter | **yapılamaz**; yerine: `V1` ↔ `D23`, `V2` ↔ `D5`, iki çıkış `G` ↔ ESP32 GND öter; `V1`, `V2` ↔ 5 V ötmez |
| K4-3 | X01.12 ↔ X01.13 ötmez | **3V3 ↔ X01.14 (5 V) ötmez** ve 3V3 ↔ GND sürekli ötmez |
| K4-4 | PCA V+ pini ↔ dağıtım V+ ötmez | aynı |
| K4-5 | SDA ↔ SCL, GND ötmez | aynı |
| K4-6 | kondansatör şeridi GND'de | aynı |

### 3.11 Yer ve sıra

- Kat: kontrplak 270 × 226 × 5 mm; kartlar (x, z; KON): arayüz −125,5…−55,5 / 55…105; ESP32 54…107 / 61…89; PCA 51,9…114,1 / 112,3…137,7; BNO −13,5…13,5 / 50…70; A 37…107, B −107…−37 / 180…230.
- **Kat robota girmeden** X01, I01, I02, P01, P02 ve A / B kondansatörleri biter (SJ aşama 4, RM B6a). Burçlar alttan, kartlar üstten.
- **El sığar mı:** tezgâhta serbest, sorun yok. Robotta üst kat kapanınca ESP32 başlığına düz ulaşılmaz: hepsi tezgâhta.
- **Bırakınca durur mu:** dişi uç erkek pinde kendi durur, çekince çıkar. Vidalı uç vida sıkılana kadar durmaz. BNO055 vidasız olduğu için tezgâhta tel onu çeker: yeri belirlenene kadar bantla (öneri).

## 4. Çelişkiler (hangisi geçerli)

| Konu | Bir yer | Öbür yer | Geçerli |
| --- | --- | --- | --- |
| PC817 çıkış VCC | KJ:4055 X01.12, K4-2 | ürün fotoğrafı: V1 G / V2 G | **fotoğraf**; SJ aşama 4'ün DUR notu da "VCC yoksa yapılmaz" der |
| PC817 dış pull-up | PH:296 dış 10 kΩ önerilir | K1-6 LOW < 0,4 V + kartta 3 kΩ seri | dahili pull-up; dış 10 kΩ takılmaz (H) |
| X01 numaraları | SJ "14 damar", K4-1, K4-3, KE: .13 = 5 V | KJ (14.12): 15 damar, .13 = PC817 GND, .14 = 5 V | **KJ** |
| PC817 GND teli | YJ:3723 "kayıtta yok" | KJ:4065 var | **KJ** |
| BNO055 ölçü / delik | CAD 27 × 20, 4 delik | ürün: ≈ 20,5 × 12,4, deliksiz | **ürün** |
| BNO055 adresi | YJ:991 0x28 | GY-BNO055 belgesi: ADD boşta 0x29 | PH:98 ikisini de sayıyor; gelince tara |
| PCA OE | `rehber_metin.py` ve KJ "GND'ye bağla" | YJ, Adafruit: kartta çekili | boş |
| Sekiz kart | tarif: ses bölücü sayılmış | KJ: ses bölücü kablo eki, sekizinci ön şarj | **KJ** |
| Dağıtım çıkış sayısı | EL:225 6 | KJ 4 | **KJ** |
| Dağıtım C çıkış pin sırası | S, V+, GND | GND, V+, S (iki öneri) | karar; A / B ile aynı S, V+, GND önerilir |
| Acil stop düğüm kartının katı | CAD güç paneli | SJ aşama 6 "elektronik katı" | CAD (KON uyarısı) |
| Arayüz kartının içi | CAD metni: MOSFET, 1N4007 | PH sürüm 4, EL:443: BC337, 1N4007 bobinde | **PH / EL** |
| XL4016 trimpotu | YJ büyük düğme (XH-M401) | ürün fotoğrafı: mavi 3296W, pirinç vida | **fotoğraf** |
| Trimpot turu | Bourns 25 | benzer kart kılavuzu ≈ 10 | bilinmiyor; "çok turlu" de |
| VIN gerilimi | EL:286 4,5–4,6 V *tahmin* | Vishay eğrisi ≈ 4,7 V (H) | ölçülecek |
| Ders 6'nın yeri | PLAN: ders 1–4 sonrası | `montaj3d/PLAN.md`: önce | ders sırası PLAN |

## 5. Karar bekleyenler (tek satır, simülasyon önerisi)

1. **X01.12:** simülasyonda hiç yok; bir cümle: "bu modülde VCC ucu yok, bu tel yapılmaz".
2. **PC817 jumper'ları:** ikisi takılı gelir ve takılı kalır; X01.13 bir çıkış `G`'sine.
3. **PC817'nin yeri:** arayüz kartının yanında, kendi iki vidasıyla ayrı parça gösterilsin (CAD'de yeri yok); robot için yer kararı Ahmet'te.
4. **1N5819'un yeri:** arayüz kartında, +5 V ile X01 başlığının VIN pini arasında (PLAN).
5. **GND.5:** taşıyıcı modeline bir ek GND pini.
6. **BNO055 tutturma:** çift taraflı köpük bant ya da küçük bir taşıyıcı plaket (vida deliği plakete) ; simülasyonda plaketli göster. Bantta yön kayabilir.
7. **PCA'nın sağ başlığı ve BNO başlığı:** lehimi ders 6'nın sonunda iki kısa iş, ya da ders 7'nin ilk işi. Alternatif: I02 de sol başlıktan çatallanır (kayda aykırı).
8. **Sinyal girişi 1 pin mi 3 pin mi** (dağıtım A / B): 1 pin gösterilirse "V+ teli takma" hatası kalkar ama köprü ayrı GND'siz olur (toprak ortak, çalışır); mevcut model 3 pin ise V+ pini boş boyanır.
9. **18 kΩ yerine ne:** tek direnç alınır (öneri) ya da setten **20 kΩ ∥ 220 kΩ = 18,33 kΩ** (oran 0,1549; 14,6 V → 2,26 V, sınır 2,45 V ✓; yazılımda kalibrasyon değişir; H).
10. **Göğüs regülatörü, mantar, sigorta kutusu:** ders 5'ten çıkar (§ 1.1).
11. **Kartı tutan alet:** üçüncü el / mengene modeli yapılacak mı; yapılmazsa kart masaya bantlı gösterilsin.

## 6. Satın alma uyarıları (Ahmet'e)

- **18 kΩ direnç:** setin satıcı listesi: 10, 22, 47, 100, 150, 200, 220, 270, 330, 470, 510, 680 Ω; 1, 2, 2,2, 3,3, 4,7, 5,1, 6,8, 10, 20, 47, 51, 68, 100, 220, 300, 470, 680 kΩ; 1 MΩ [W19]. **18 kΩ yok.** MJ 78'in "yeni kalem yok" notu bu yüzden yanlış. 10 kΩ kullanımı 5–6, set 10'ar: yeter.
- **100 nF seramik kondansatör:** 169 kalemlik `maliyet.json`'da ad ya da model olarak yok. 1 gerekli, 5 al.
- **1N5819:** 2 adet, 2 kullanım, yedek yok (MJ 77). 1N4007 ile karışır: ayrı torba.
- **Üçüncü el / kart mengenesi, kıskaçlı kaynak ucu, yan keski:** alım listesinde görünmüyor (ad taraması).
- **BNO055:** vida deliği yok; deliksiz geleceğini bil, başlığı lehimlenecek.
- **PCA9685:** "lehimli" yalnız sol başlık ve kanallar için geçerli; sağ uca 6'lı başlık MJ 81'den kesilir (sığar).
- **ESP32:** sayfada iki farklı kart fotoğrafı; sipariş notuna "30 pin" yaz.
- **Dişi başlık** 40 pin 1 adet: 2 × 15 kesilir; kesim yerinde bir pin feda edilir (15 + 15 + 2 = 32 ≤ 40 ✓).
- **Klemens** 16 adet: 11 kart üstü + 1 Ö4 = 12 ✓.

## 7. Parça ölçüleri, fotoğraf ve model durumu

| Parça | Ölçü (mm) | Fotoğraf | Model |
| --- | --- | --- | --- |
| XL4016 | 60 × 37 (satıcı), 61 × 41 × 27 (benzer belge) | [W5] | var `xl4016-yakin` |
| PC817 modülü | 38 × 29; delik 32 × 23 Ø3; klemensle ≈ 12 yüksek (*tahmin*) | [W3a][W3b] | **yok** |
| ESP32 30 pin | `parcalar.md` § 3 | [W1] | var |
| PCA9685 | 62,5 × 25,4; delik 55,9 × 19,05 | [W4a] | **yok** |
| BNO055 | 20,5 × 12,4 (*tek kaynak*) | [W5b] | **yok** |
| 1N4007, 1N5819 (DO-41) | gövde 4,1–5,2 × Ø2,0–2,7; bacak Ø0,71–0,86, ≥ 25,4 | [W10][W11] | **yok** |
| BC337-40 | TO-92; dış bacaklar açık | [W13] | **yok** |
| 1/4 W direnç | gövde 6,3 × Ø2,3 (*tahmin*, `parcalar.md`) | [W19] | **yok** (taşıyıcıda köprü olarak var) |
| 2200 µF 16 V | Ø10 × 20 | [W16] temsilî | **yok** (dağıtım kartında gömülü) |
| Röle JQC-3FF | 19 × 15,5 × 15,5; pin 4,5 | [W17] | **yok** |
| Taş direnç 11 W | ölçü *bulunamadı* (satıcı "temsilî" diyor); beyaz seramik, eksenel iki bacak | [W20] | **yok** |
| Klemens 5,08 | `blokA-parcalar.md` § 5; yeşil | [W21] | var |
| Plaket | 60 × 130; delik 2,54 | [W15] | **yok** |

**Yeni modeller, öncelik sırasıyla:** ders 5: ① tezgâh kaynağı (V/A göstergesi, CV/CC, çıkış düğmesi), ② kıskaçlı uç ve kablo, ③ PC817 modülü, ④ tek parçalar (1N4007, 1N5819, BC337, direnç). Ders 6: ⑤ boş plaket (iki yüzü, bakır adalar), ⑥ 2200 µF, erkek / dişi başlık, ⑦ üçüncü el ya da mengene, yan keski, ⑧ ön şarj kartı (röle, taş direnç); kafa giriş, acil stop düğüm, dağıtım C basit kutu olabilir. Ders 7: ⑨ PCA9685, ⑩ BNO055, ⑪ kat plakası.

## 8. Ders başına tahmini iş ve kısaltma

| Ders | İş | Kısaltma |
| --- | --- | --- |
| 5 | ≈ 16–20 | B ve C modülü "A gibi, göstergede hazır"; ÇEVRE elle; PC817'nin ikinci kanalı izletilir |
| 6 | ≈ 22–28 | elle: dağıtım A + arayüzde bir bölücü, bir transistör, diyot; kalan dirençler tek tuşla dolar; öteki beş kart birer resim ve bir ölçüm |
| 7 | ≈ 20–24 | P02, P01'in aynısı: otomatik; X01'in ADC telleri dörtlü grup; IS uçları tek iş |

Sayılar *tahmin*: ders 2–4'ün iş sayısı ölçülmeden verildi.

## 9. Doğrulanamayanlar

- Gelecek gerçek PC817, BNO055, ESP32 kartının fotoğraftakiyle aynı olduğu; BNO055 pin sırası yalnız aynı görünüşlü kartın belgesinden.
- BNO055 köprülerinin lehimli geldiği; XL4016 trimpotunun tur sayısı ve yönü (bu kartta).
- PCA9685 kanal numara baskısı ve V+ klemensinde GND yazısı (fotoğrafta görünmüyor).
- Yüksüz XL4016 çıkışının ne kadar oynadığı; taş direncin ölçüsü; klemensin kesit aralığı.
- Lehim sıcaklığı için bağlayıcı kaynak; tezgâh kaynağının markası.
- PC817 LOW hesabı (0,3–0,4 V ve ≈ 0,9 V) ölçülmedi.

## Kaynaklar (24.12.2026)

- [W1] ESP32 foto: robocombo.com/esp32-wi-fi-bluetooth-gelistirme-karti ; doğru kart: cdn.myikas.com/images/8851261a-8af5-44a0-aeb8-a7b66210823d/b7639518-a29c-4459-abed-70ec0b820e9e/image_1080.jpg ; farklı kart: …/aadb067d-360d-4ef8-8442-9bcaed5c3901/image_1080.jpg
- [W2] mischianti.org/doit-esp32-dev-kit-v1-high-resolution-pinout-and-specs/
- [W3] PC817 ailesi: [W3a] robotistan.tsoftcdn.com/pc817-2-kanal-optokuplor-izolasyon-modulu-56135-14-B.jpg · [W3b] www.direnc.net/pc817-2-kanal-optokuplor-izolasyon-icin-modul (foto 50246, 50248, 50249, 50250) · [W3c] şema: www.codrey.com/electronics/dual-pc817-optocoupler-module/ · [W3d] B düzeni: envistiamall.com/blogs/learn/pc817-optocoupler-isolation-board-voltage-converter-module-user-guide
- [W4a] robocombo.com/pca9685-16-kanal-12-bit-pwm-surucu-lehimli-4603 (foto 08de6937…, c577f342…, 90a5609d…) · [W4b] learn.adafruit.com/16-channel-pwm-servo-driver/pinouts
- [W5] XL4016 foto: robocombo.com/xl4016-8a-dc-dc-step-down-voltaj-regulatoru-2991 (üst 05235a1c…, alt 4d2c1372…) · [W5a] mischianti.org/wp-content/uploads/2021/04/BNO055-pinout-mischianti-low-res.jpg · [W5b] www.robotistan.com/bno055-9dof-sensor-modul (foto 54230, 54231, 54232) · [W5c] forum.arduino.cc/t/gy-bno055-issues/551978 (arama özeti)
- [W6] envistiamall.com/blogs/learn/xl4016-8a-step-down-buck-converter-voltmeter-user-guide (benzer kart, göstergeli)
- [W7] Bourns 3296: static6.arrow.com/aropdfconversion/3ee11cfc4565f731b5e678292eda6ab76e345209/3296.pdf (arama özeti)
- [W8] DT-830 serisi kılavuzu: surplustronics.co.nz/product/TT1005/info-319.pdf ; DCV doğruluğu arama özeti (DM-830D ilanı)
- [W9] lygte-info.dk/review/DMMDT-830D UK.html ; ses eşiği üç kaynakta 20 / 50 / 100 Ω (üçüncüsü static.rapidonline.com/pdf/90-6559.pdf)
- [W10] www.vishay.com/docs/88525/1n5817.pdf ; www.vishay.com/docs/88503/1n4001.pdf
- [W11] www.motorobit.com/1n4007-1000v-1a-diyot ; www.motorobit.com/1n5819-1a-40v-diyot
- [W12] onsemi BC337/D Rev. 8: www.farnell.com/datasheets/1789499.pdf
- [W13] www.direnc.net/bc337-40ta-transistor-npn-tht-to92
- [W14] arama özetleri: manualslib.com/manual/1910250/Peaktech-6225.html ; manuals.plus/asin/B09377F81M ; Protek 3000 ; PS-1303C
- [W15] www.direnc.net/6x13-delikli-plaket
- [W16] www.motorobit.com/2200uf-16v-electrolytic-capacitor-10x20mm
- [W17] www.generationrobots.com/media/JQC-3FF-v1.pdf (s. 48, alttan görünüş) ; ürün www.direnc.net/12v-minyonpot-qianji-role--jqc-3ff-12vdc-10a
- [W18] arama özetleri: learn.adafruit.com/collins-lab-breadboards-and-perfboards ; digikey.com/en/maker/blogs/2022/start-building-cleaner-perfboard-projects-using-these-simple-tips ; instructables.com/id/PCB-Soldering-Tip-3-Bend-Leads/
- [W19] robocombo.com/300-parca-30-cesit-direnc-seti-14w-3923
- [W20] www.direnc.net/022r-11w-tas-direnc-11664
- [W21] robocombo.com/2-pin-1-no-508mm-klemens-2511201001
