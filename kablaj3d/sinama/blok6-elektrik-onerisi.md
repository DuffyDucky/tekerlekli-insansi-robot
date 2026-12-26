# Blok 6 (kablaj 8 ve 9): dört açık elektrik konusu için öneri

Tarih: 25.12.2026. Durum: **öneri, karar değil.** Dersler yazılmadı; canlı sayfa, CAD ve veri dosyası değişmedi.

İşaretler:
- **[K]** kaynaktan okundu (bağlantı ya da dosya:satır verildi).
- **[Kö]** kaynağın arama özetinden okundu, sayfanın kendisi açılamadı; daha zayıf dayanak.
- **[Ç]** çıkarım ya da hesap. Belgede yazmıyor.
- **bulunamadı**: arandı, güvenilir değer çıkmadı.

"B−" bu projede iki ayrı şeyin adı. Bu raporda **akü eksisi**, dışarıdan erişilen akü kutbudur. BTS7960 kartının "B−" yazılı klemensine **sürücü B−** denir; o klemens yıldız barasına gider.

## Yönetim kararı (Echo, 25.12.2026)

Denetlenen: ASW-A01 sayfası (3/8" M10), B6 sayfası (0,1–5,0 A, en çok 50 W), XT60E-F stoku, XL4016 metal sırtı = SW, `elektrik.md:372` (7,5 A). Tuttu. Öteki satırlara ayrıca bakılmadı.

1. Dört öneri de kabul: M10 pabuç, XT60 cinsiyet tablosu, 7,5 A şarj sigortası, şase akü eksisine bağlanmaz. Ahmet'e bildirildi; itiraz ederse bu bölüm değişir. Alım Ahmet'te.
2. **Bölüm 5'in sonundaki ders sırası önerisi kabul edilmedi.** İlk enerji ders 9'a alınmaz, PLAN.md'deki gibi kablaj 17'de kalır. Ders 8 ve 9 baştan sona enerjisiz biter: akü XT60'ı takılmaz, ana sigorta yuvası boş kalır, yalnız multimetre ölçümü yapılır. Bölüm 5 B'deki enerji sırası ders 17'ye yazılır.
3. A maddesi zorunlu: geçici duran ana anahtarın iki saplaması da yalıtkan kutu ya da kapak içinde. Acil stop sınaması röle sesiyle değil bara gerilimiyle geçer (G).
4. C maddesi (akü ile ana sigorta arası 250 mm, hedef 150 mm) ve gövde Ø58 / CAD 50 mm farkı parça gelince ölçülür; ders kesim boyunu ölçtürerek verir.
5. RV paket fiyatları KDV hariç; ek alım KDV'yle yaklaşık 150 TL.

## 0. Özet

| Konu | Öneri | Ahmet'ten gereken |
|---|---|---|
| 1. Ana anahtar saplaması | **M10 (3/8") kabul et, M5 değil.** Anahtara M10 halka pabuç; akü kutbunda M5 kalır | Anahtar gelince çapı ölç; M10 pabuçları listeye onayla |
| 2. XT60 cinsiyetleri | **Akü dişi, robot girişi erkek, şarj paneli dişi, şarj kablosu erkek** | Onay; şarj aletinin çıkış ucuna bak |
| 3. Şarj sigortası | **7,5 A mini bıçak**, anahtarın giriş saplamasının dibinde; ilk şarjdan hemen önce takılır, sonra takılı kalır | Yuva kuyruğunu ve sigortanın yuvaya oturmasını ölç |
| 4. Akü eksisi ve metal şase | **Bağlama.** Şase yalıtık kalır, her enerjiden önce ölçülür | Onay; ölçüm sonuçları |

## 1. Ana anahtarın saplaması

**Öneri: 3/8" (M10) saplamaya göre hazırlan.** Anahtar gelmeden pabuç sıkılmaz.

### Dayanak
- [K] Listedeki ürün ASW-A01 100A (`planlama/maliyet.json:91`). Satıcı sayfası saplamayı 3/8" (M10) veriyor, 2 uçlu ve 12–24 V DC: [Motorobit ASW-A01](https://www.motorobit.com/asw-a01-100a-on-off-battery-disconnect-switch).
- [K] Aynı sayfadaki ölçülü resim: saplama çapı 10 mm, saplama boyu 22 mm, gövde Ø58 mm, toplam boy 73 mm.
- [K] Projedeki M5 bir ölçü değil, kayıtlı bir varsayım: `planlama/adim3/kablolar.json:10474` ("ana-anahtar", "durum": "varsayım").
- [K] Aynı satıcıda çok benzer adlı bir **M8** sürüm var: [ASW-A01 M8](https://www.motorobit.com/asw-a01-m8-100a-on-off-battery-disconnect-switch). Yanlış ürün gelirse saplama M8 çıkar.

### Pabuç

| Kablo | Uç | Gereken pabuç | Ürün |
|---|---|---|---|
| G03, G04 (12 AWG) | anahtar | sarı, M10 delik, 2 adet | [K] [RV 5.5-10, 10'lu, 61,43 TL](https://www.motorobit.com/rv-55-10-40-60-mm-yellow-round-type-insulated-cable-end-10-pieces) |
| G06 (şarj sigortası kuyruğu, 16 AWG) | anahtar girişi | mavi, M10 delik, 1 adet | [K] [RV 2-10, 10'lu, 29,40 TL](https://www.motorobit.com/rv-2-10-150-250-mm-blue-round-type-insulated-cable-end-10-pieces) |
| G07 (akü ölçüm ucu) | anahtar çıkışı | mavi, M10 delik, 1 adet | Aynı paket. Kırmızı RV 1.25-10 Motorobit'te **bulunamadı** |
| Akü kutbu, yıldız barası | değişmez | M5 | Listedeki RV 5.5-5 (`maliyet.json:200`) |

- [Ç] Listedeki RV 5.5-5 anahtara takılmaz; deliği büyütülmez (halka incelir).
- [Ç] 3/8" = 9,53 mm, M10 = 10 mm. Aynı M10 pabuç ikisine de girer, **somunlar birbirinin yerine geçmez.** Yalnız kutudan çıkan somun kullanılır.
- [Kö] Sarı M10 sınıfı bir JST pabucunun iç çapı 10,5 mm, kablo aralığı 12–10 AWG (2,6–6,6 mm²): [RS](https://dk.rs-online.com/web/p/ringkabelsko/1667408). 12 AWG 3,31 mm² olduğundan RV 5.5-10'un "4–6 mm²" yazısının biraz altında kalır. ISISO marka için uygunluk doğrulanmadı; ilk pabuç çekme denemesiyle sınanır.

### Sıkma torku
- ASW-A01 için tork: **bulunamadı.** Üretici veri sayfası ve çizimi: **bulunamadı** (yalnız satıcının ölçülü resmi var).
- [Kö] Emsal: Blue Sea 6006 anahtarının 3/8"-16 bakır saplamasında 120 in-lb = 13,6 N·m: [Blue Sea 6006](https://www.bluesea.com/products/6006).
- [Ç] Bu değer başka markanındır, ASW-A01 için **hedef olarak yazılmaz.** Derste "kısa anahtarla sık, pabuç elle dönmesin, saplama dönerse dur" ölçütü kullanılsın.

### Emin olunmayan
- [K] Ürün adında 100 A, aynı sayfada 300 A sürekli ve 750 A / 5 dk yazıyor. Çelişkili. [Ç] 100 A bile 30 A ana sigortanın üstünde, karar değişmez.
- [K] CAD'de anahtar 50 × 50 × 40 mm tahmini zarf (`tasarim/freecad/arayuz.py:690`), etek deliği Ø30 (`:1054`). Gerçek gövde Ø58: yer dar gelebilir. Montaj 11'den önce çözülmeli.

### Anahtar gelince ölçülecekler
1. Saplama çapı (10 / 9,5 / 8 mm) ve somunun boşta serbest dönmesi.
2. Saplama boyu; pul, somun ve pabuç istifinin sığması (giriş saplamasında G03 + şarj sigortası kuyruğu).
3. Multimetreyle süreklilik: açık konumda yok, kapalı konumda var.
4. Gövde çapı, toplam boy, montaj delikleri.

## 2. XT60 cinsiyetleri

**Öneri:**

| Yer | Parça | Kontak |
|---|---|---|
| Akü ucu (G01) | XT60H-F | **dişi** |
| Robot girişi (G02 +, G05 −) | XT60H-M | **erkek** |
| Şarj girişi, panel (K50, kapalı) | XT60E-F | **dişi** |
| Şarj kablosunun robot ucu | XT60H-M | **erkek** |

### Dayanak
- [K] K50 teknik yarısı kapalı: panel dişi, kablo ucu erkek (`planlama/d158/karar-kuyrugu.md:1024` ve devamı). Akü ve robot ucunun cinsi hiçbir belgede yazmıyor.
- [K] Ürün fotoğrafları: XT60H-F'de kontaklar plastiğin içinde gömük deliktir. XT60H-M'de pimler geniş ağızlı bir kovanın içinde açıkta durur ([Ç] tornavida ucu ya da takı değebilir). Kaynak: [XT60H-F](https://robocombo.com/amass-xt60h-f-disi-lipo-batarya-guc-konnektor-4912), [XT60H-M](https://robocombo.com/amass-xt60h-m-erkek-lipo-batarya-guc-konnektor-4913).
- [K] Her ikisi 30 A nominal, 12 AWG, lehimli. İkisinden de 5'er adet listede (`maliyet.json:92-93`), ek alım gerekmez.
- [K] Panel parçası XT60E-F artık Robocombo'da stokta, yaklaşık 39 TL: [XT60E-F](https://robocombo.com/amass-xt60e-f-disi-lipo-batarya-konnektor-soket-4907). `maliyet.json:111` hâlâ erkek XT60E-M gösteriyor.
- [Ç] Yan kazanç: akü ucu da panel de dişi olduğundan ikinci bir akü şarj girişine takılamaz.
- [Ç] Aynı şarj kablosu, akü robottan çıkarılmışken doğrudan aküye de takılabilir. Bu yolda 7,5 A hat sigortası devrede olmaz.

### Hangi uç ne zaman gerilimli [Ç: `elektrik.md` devresinden çıkarıldı]

| # | Durum | Gerilimli olan | Açıkta metal var mı |
|---|---|---|---|
| 1 | Akü tek başına | Akü kutupları, akü XT60'ı (dişi) | Kutuplar: **evet**, bantla ört. XT60: gömük |
| 2 | Akü XT60'ı takılı, ana sigorta yuvası boş | + G02 ve ana sigorta yuvasının akü tarafı | Yuva kapağı açıksa evet |
| 3 | + ana sigorta takılı, anahtar **kapalı (OFF)** | + G03, **anahtarın giriş saplaması**, şarj sigortası yuvasının akü tarafı | **Evet: M10 saplama, 22 mm.** Anahtar kapalı olsa da gerilimli |
| 4 | 3 + şarj sigortası takılı | + panel XT60E-F'nin + kontağı | Gömük; kapak takılır |
| 5 | Anahtar açık (ON) | + çıkış saplaması, sigorta kutusu girişi, sigortası takılı kollar, F5'ten mantara giden hat | Saplama ve kutu klemensleri: evet |
| 6 | Mantar serbest, K2 / K1 çekili | + anahtarlı bara: BTS7960, XL4016, servo hatları | Klemensler: evet |
| 7 | Mantar basılı | 5'tekiler gerilimli **kalır**; yalnız anahtarlı bara kesilir | Mantar robotu gerilimsiz yapmaz |
| 8 | Şarj (anahtar OFF) | 4'tekiler + şarj kablosu | 3'teki saplama |
| 9 | **Akü XT60'ı çekik**, iki sigorta takılı, şarj kablosu takılı ve alet çıkış veriyor | Akım tersten gelir: robotun **erkek** XT60 pimleri | **Evet: yasak durum** |
| 10 | Akü, anahtar açıkken çekildi | Kondansatörler boşalana dek robotun erkek pimleri | Kısa süre evet; önce anahtar kapatılır |

### İki kural derslere girsin
1. **Akü XT60'ı takılı değilken şarj kablosu takılmaz** (satır 9).
2. **Şarj kablosu önce alete, sonra robota takılır; sökerken önce robottan çıkarılır.**
   - [K] B6 kılavuzu da bu sırayı istiyor: [IMAX B6 kılavuzu](https://mouser.com/datasheet/2/813/IMAX_B6-2489985.pdf).
   - [Ç] Gerekçe: B6 ailesinde kablonun alet ucu 4 mm banana fiştir. Kablo önce robota takılırsa çıplak iki fiş akü geriliminde kalır ve birbirine değebilir.

### Emin olunmayan
- Robocombo'nun sattığı B6'nın kutusundan hangi çıkış kablosunun çıktığı: **bulunamadı.** Alet gelince bakılır.
- Fişlerin kutbu renge güvenilerek kabul edilmez; robota takmadan önce multimetreyle ölçülür.

## 3. Şarj hattının sigortası

**Öneri: 7,5 A, mini bıçak. K50 metnindeki 10 A yanlış; kullanılmaz.**

### Hesap

| Büyüklük | Değer | Kaynak |
|---|---|---|
| Aletin ayarlanabilir en yüksek akımı | 5,0 A | [K] [Robocombo IMAX B6](https://robocombo.com/imax-b6-sarj-cihazi-80w-adaptorlu-3245): 0,1–5,0 A, en çok 50 W |
| 50 W sınırıyla 14,4 V'ta akım | 50 / 14,4 = 3,47 A | [Ç] |
| 50 W sınırıyla 12,0 V'ta akım | 50 / 12,0 = 4,17 A | [Ç] |
| Akünün izin verdiği sürekli şarj | 15 A | [K] [Victron SuperPack 12,8/20](https://www.victronenergy.com/upload/documents/Datasheet-12,8V-&-25,6-Lithium-SuperPack-EN.pdf) |
| 16 AWG sınırı, 45 °C etek içi | 10 × 0,82 = 8,2 A | [K] `planlama/adim3/elektrik.md:372` |
| Sigortanın alt sınırı | 5,0 × 1,25 = 6,25 A | [Ç] sürekli yük payı |

Seçim: **6,25 ≤ 7,5 ≤ 8,2.**
- 5 A sigorta: alet 5 A'e ayarlanırsa payı kalmaz.
- 10 A sigorta: 8,2 A kablo sınırının üstünde. [K] Proje de 14.11'de 10 A'den 7,5 A'e inmişti (`elektrik.md:372`).
- [Ç] Darboğaz akü değil, kablo. Sigorta kabloyu korur; aküyü yanlış programdan ya da aşırı gerilimden **korumaz.**
- [Ç] Kutudan 6 A / 80 W sürüm çıkarsa 6 × 1,25 = 7,5 A: tam sınırda, yine uyar.

### Tip
- [K] Listede 7,5 A mini **alçak profil** var (`maliyet.json:125`), yuva ise "Mini/Micro, 16 AWG" (`maliyet.json:122`).
- [K] Alçak profil gövde çatal tip kontak için tasarlanmış; %200 yükte 0,15–5 s'de atar, 1000 A keser: [Littelfuse Low Profile MINI](https://www.farnell.com/datasheets/2288831.pdf). Standart mini de 32 V'ta 1000 A keser: [Littelfuse MINI](https://docs.rs-online.com/fc43/0900766b8002e90e.pdf).
- **Uyum doğrulanmadı.** Sigorta yuvada gevşekse kullanılmaz; standart boy 7,5 A mini alınır. Motorobit aramasında standart boy mini 7,5 A **bulunamadı**; diğer üç mağazaya bakılmadı.

### Yer
- **Ana anahtarın giriş saplamasının dibinde** (O-17 ile aynı). [Ç] Akım bu uçtan gelebildiği için sigorta panelde değil burada durur.
- [K] Emsal kural (tekne tesisatı): sigorta kaynaktan en çok 7 inç (178 mm): [33 CFR 183.455](https://www.law.cornell.edu/cfr/text/33/183.455).
- Öneri: saplama–sigorta arası **en çok 100 mm** [Ç], üst sınır 178 mm. Kalan G06 sigortadan sonra gelir.
- [Ç] Aküden bakınca sıra: akü → ana sigorta 30 A → anahtar girişi → 7,5 A → panel. Şarj akımı ana sigortadan da geçer.

### Takılı mı duracak
- **Ders 8 ve ilk enerji boyunca yuva boş.** G06'nın anahtar ucu da ilk enerjide bağlanmaz.
- İlk şarjdan önce takılır: önce panelde kısa devre ve kutup ölçümü, sonra sigorta.
- Ondan sonra **takılı kalır.** [Ç] Panel dişi olduğundan her seferinde sökmeye gerek yok; sökmek unutulabilen bir adım. Panele kapak takılır.
- Bu, planda "takılmaz" diye duran satırı ilk şarj için değiştirir (kasa notu `Kablaj-simulasyonu-plan.md:144`).

### Şarj programı (sigorta kadar önemli)
- Program **LiFe 4S**. LiPo ya da Pb seçilmez. [K] Akünün şarj gerilimi 14,2–14,4 V, şarj sıcaklığı 0–45 °C (Victron, yukarıda).
- [K] B6 kılavuzunda varsayılan sınırlar 120 dakika ve 5000 mAh (aynı kılavuz). [Ç] 20 Ah akü 3,47 A ile yaklaşık 5–6 saatte dolar; varsayılanla şarj yaklaşık 1,5 saatte yarıda kesilir. Sınır bilerek yükseltilir, şarj gözetimsiz bırakılmaz.
- [K] Satıcı sayfasında hem 80 W hem 50 W yazıyor; çelişkili. Gerçek değer aletin etiketinden okunur.

## 4. Akü eksisi ile metal şase

**Öneri: bağlama.** Metal şase akünün iki kutbundan da yalıtık kalsın. Yalıtım her enerjiden önce ölçülsün. Bütün eksiler yalnız yıldız barasında birleşsin (bugünkü düzen).

### Neden
- [K] Projede karar yok; plan "ölçtürmüyor" diyor (kasa notu `Kablaj-simulasyonu-plan.md:57`).
- [K] FTC robot kılavuzu gövdeyi bütün kablolardan yalıtık istiyor; akü çıkık ve ana anahtar ON iken giriş uçlarıyla gövde arasında 120 Ω'dan büyük direnç arıyor: [FTC en iyi uygulamalar](https://ftc-docs.firstinspires.org/en/latest/robot_building/best_practices/robot-best-practices.html).
- [K] Statik için FTC gövdeyi doğrudan değil, seri dirençli kabloyla bağlatıyor: [FTC ESD](https://ftc-docs.firstinspires.org/en/latest/hardware_and_software_configuration/configuring/managing_esd/managing-esd.html).
- [K] XL4016'nın metal sırtı SW ucudur: [XL4016 veri sayfası](https://www.xlsemi.com/datasheet/XL4016-EN.pdf). [Ç] Soğutucu yalıtılmadıysa o da SW gerilimindedir. Şase eksiye bağlıyken soğutucu şaseye değerse doğrudan kısa devre olur; şase yalıtıkken tek temas akım geçirmez.
- [Ç] Doğrudan bağlansaydı şase istenmeyen bir dönüş yolu olurdu ve motor akımının bir bölümü şaseden geçebilirdi.

### Bedeli ve arızanın fark edilmesi [Ç]
Şase yalıtıkken tek bir artı–şase teması **sigorta attırmaz**, sessiz kalır. İkinci temas kısa devre yapar. Bu yüzden ölçüm zorunlu:

| Ne zaman | Ölçüm | Geçer | Kalırsa |
|---|---|---|---|
| Akü ve şarj çıkık; ana sigorta, F1–F6 takılı, anahtar ON | Robot XT60 + ile şase; − ile şase (direnç) | Beklenen MΩ ya da "OL". 1 MΩ altıysa nedeni aranır | **120 Ω ve altı: enerji yok** |
| Aynı durumda, röleden sonrası | Anahtarlı bara + ile şase | Aynı | Aynı. K1 açık olduğundan ilk ölçüm bu bölümü görmez |
| İlk enerji ve her yeni kol | Şase ile yıldız barası (DC gerilim) | 0 V'a yakın | Birkaç volt görünürse araya 10 kΩ koyup yinele: sönüyorsa hayalet gerilim; sönmüyorsa (≈ 12 V, 5 V, 6 V) o besleme hattı şaseye değiyor, **enerjiyi kes** |

- Sigortalar bu ölçüm için takılır (yoksa prob yalnız ilk parçayı görür), akü takılmadan önce yine çıkarılır.
- 1 MΩ eşiği benim önerim; kaynağı yok. 120 Ω FTC'nin sınırıdır.
- 10 kΩ'da 12,8 V için akım 1,3 mA: zararsız.
- [Ç] − ile şase arası düşük çıkarsa olası nedenler: ekran kasası, HDMI / USB kabuğu, soğutucu, motor gövdesi, kart ayaklarındaki metal vida. Bu parçalar robota takılmadan önce tek tek ölçülür.
- [K] Eloksal ve oksit yalıtkandır (FTC, yukarıda). [Ç] Prob çıplak metale, örneğin bir vida başına ve kazınmış noktaya değdirilir; yoksa ölçüm yanlış "yalıtık" der.

### BMS'in eksi hattı kesmesi
- Victron SuperPack'in hangi hattı kestiği: **bulunamadı.** [K] Veri sayfası yalnız dahili bir anahtarın aküyü ayırdığını söylüyor.
- [Kö] Eksi hattı MOSFET'le kesen BMS düzeni yaygındır; TI'ın referans tasarımı örnek: [TIDA-010268](https://www.ti.com/tool/TIDA-010268).
- [Ç] BMS eksiyi keserse robotun bütün GND'si yükler üzerinden artıya doğru çekilir. Robot "kapalı" görünürken GND, hücre eksisine göre yaklaşık 12 V olabilir.
- [Ç] Victron'da hücre eksisi (BMS'ten önceki B−) dışarıda değil, bu yüzden yanlış bağlanamaz. Açık bir pakete geçilirse kural: **robota yalnız P− bağlanır, hücre B−'sine hiçbir tel değmez.** Yoksa BMS atlanır.

### Motor sürücü, ESP32 ve bilgisayar
- [Ç] Sürücü B−, ESP32 GND ve USB kabuğu zaten yıldız üzerinden aynı düğümde. Şase buna katılmaz.
- [Ç] Topraklı fişli bilgisayar USB ile bağlanınca robotun GND'si şebeke toprağına bağlanır. O sırada artı, topraklı bir metale değerse kısa devre akımı USB kablosundan geçebilir.
- Kural: **şarj sırasında USB ile bilgisayar bağlanmaz.** İlk enerjide bilgisayar gerekiyorsa pille çalışan dizüstü kullanılır, şarj adaptörü takılı olmaz.
- IMAX B6'nın giriş–çıkış yalıtımı: **bulunamadı.** Kuralın nedeni bu belirsizlik.

### Sonraya kalan
Statik boşalma sorun çıkarırsa tek nokta **yıldız barası** olur; bağlantı doğrudan değil seri dirençle yapılır. Direnç değeri projede hesaplanmadı. Bugün gerekmez.

## 5. Ders sırasını etkileyen başka tehlikeli açıklar

| # | Açık | Neden tehlikeli | Öneri |
|---|---|---|---|
| A | "Geçici dışarıda" duran ana anahtar | Giriş saplaması anahtar OFF iken de gerilimli ve 22 mm çıplak | İlk enerjiden önce anahtar yalıtkan bir kutuya ya da kapağa vidalanır; ders bunu ilk adım yapar |
| B | Akü bağlama sırası | XT60 erken takılırsa bütün işler gerilim altında yapılır | Anahtar OFF, F1–F6 ve şarj yuvası boş, mantar basılı. Önce akü XT60'ı, **sonra ana sigorta**, sonra anahtar. Kollar tek tek |
| C | Akü ile ana sigorta arası | [K] Hedef ≤ 15 cm (`raporlar/kaynaklar/06-aku-secimi.md:161`). `kablolar.json` tahmini G01 100 + G02 150 = 250 mm. Bu parçayı yalnız BMS korur | G01 + G02 ölçülüp ≤ 150 mm kesilir. Sığmıyorsa Yönetim'e döner |
| D | Ana sigorta yuvası F114-C | [K] [Satıcı sayfasında](https://www.robotistan.com/kablolu-bicak-sigorta-yuvasi-standart-boy) akım ve kablo kesiti yok; 30 A geçecek | Gelince kuyruk kesiti okunur. 12 AWG'den inceyse kullanılmaz |
| E | Röle soketinin kuyrukları | K1'in 30 / 87 uçları F1 = 20 A taşır; soket teli bilinmiyor | Kesit okunur. İnce ise 30 / 87'ye doğrudan 12 AWG'lik ayrı uç |
| F | Ön şarj direnci 5,6 Ω, 11 W | [K] K1 çekmez ya da bara kısaysa 32–38 W; F1 bu akımı görmez (`elektrik.md:442-452`) | İlk K2 denemesi bara yüksüz ve kısa devre ölçümünden sonra. Yazılımda K2 süresi sınırlı. Direnç yanıcı yüzeye değmez |
| G | K2 kontağı yapışırsa | [Ç] Acil stop basılı olsa da baraya 5,6 Ω üzerinden 2,6 A'e kadar akım gider | Acil stop sınaması röle sesiyle değil **bara gerilimiyle** geçer: 0 V'a inmeli |
| H | Acil stoptan sonra kalan enerji | [K] Servo kondansatörlerinde 11 mF, ≈ 0,20 J; kısa bir son hareket olabilir (`elektrik.md:515`) | El sokmadan önce bara ve servo hattı ölçülür |
| I | BTS7960 klemens sırası | [K] Projenin çizimi B+ B− M+ M− varsayıyor; yaygın düzen farklı (kasa notu `Kablaj-simulasyonu-plan.md:35`). Ters besleme kartı yakar | Kartın alt yüz yazısı okunmadan sürücü B+ / B− bağlanmaz |
| J | Bobin diyotu | [K] K1'de dahili diyot yazmıyor (`elektrik.md:93`). Ters takılırsa BC337 kısa devreye sürer | 1N4007 katodu (çizgili uç) bobinin + ucuna; enerjiden önce diyot kipinde ölçülür |
| K | Sigorta kutusunun içi | [K] Ortak baralı mı bilinmiyor (`elektrik.md:380`, KT3) | Kutu gelince süreklilikle bakılır; ders iki durumu da anlatır |

**Kapalı karar, yeniden açılmadı:** ana hat 12 AWG ile 30 A sigorta, kayıtlı istisnadır (O-15, `kablolar.json` "ana-hat-12awg").

**Ders sırası önerisi [Ç]:** ders 8 enerjisiz biter: ana hat, röle, ön şarj, mantar, bütün direnç ölçümleri. Ders 9 ilk enerjiyle başlar (tablodaki 2 → 3 → 5 → 6 → 7 sırası), acil stop sınamasıyla sürer. Şarj kolu en son bağlanır ve ayrı sınanır.

## 6. Ahmet'in kararı ve ölçümü

**Karar (öneriye "tamam" yeter):**
1. Akü ucu dişi, robot girişi erkek.
2. Şase yalıtık kalsın.
3. Şarj sigortası 7,5 A; ilk şarjdan sonra takılı kalsın.
4. Alım listesine: RV 5.5-10 ×1 paket, RV 2-10 ×1 paket, XT60E-F ×1 (XT60E-M yerine). Toplam yaklaşık 130 TL, kargo hariç.

**Parça gelince ölçülecek ya da bakılacak:**
1. Anahtar saplama çapı, saplama boyu, gövde çapı.
2. Akünün M5 yuvasının derinliği (cıvata dibe vurmamalı).
3. F114-C, röle soketi ve şarj sigortası yuvasının kuyruk kesiti.
4. 7,5 A alçak profil sigortanın yuvada sıkı durması.
5. IMAX B6'nın etiketi (W, A) ve çıkış kablosunun ucu.
6. BTS7960 alt yüz yazısı; sigorta kutusunun ortak baralı olup olmadığı.

## 7. Bulunamayanlar

- ASW-A01'in üretici veri sayfası, çizimi ve sıkma torku.
- Victron SuperPack'in M5 kutup torku, yuva derinliği ve BMS'in kestiği hat.
- IMAX B6'nın giriş–çıkış yalıtımı ve Robocombo kutusundaki çıkış kablosu.
- F114-C'nin akımı ve kablo kesiti.
- Alçak profil sigortanın "Mini/Micro" yuvaya uyduğunu söyleyen kaynak.
- Kırmızı M10 halka pabuç (Motorobit) ve standart boy 7,5 A mini sigorta (Motorobit).

Fiyat ve stoklar 25.12.2026'da okundu; alımdan önce yeniden bakılmalı.
