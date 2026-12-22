# Yapılış pratiği (öneri sınıfı): arka sağ motor hattı, M04 + N02

Hazırlanma: 22.12.2026. Buradaki her şey **öneridir**; elektriksel gerçek `planlama/adim3/kablolar.json`.
Parça görünümleri `parcalar.md` içinde.

**Dayanak etiketleri**
- `[belge]` üretici belgesi ya da sayfası okundu.
- `[özet]` sayfanın kendisi açılamadı, bilgi arama sonucunun özetinden.
- `[hesap]` buradaki sayılardan hesap.
- `[genel]` genel uygulama bilgisi, belgeye bağlanmadı.

---

## 0. Önce karar isteyen konu: motor teli klemense ulaşmıyor

`TASARIM.md` bölüm 4, kırmızı ve beyazın soyulup doğrudan BTS7960 klemensine girdiğini varsayıyor. Bulgular buna uymuyor:

1. Motorun kablosu **150 mm** (satıcı). Kayıttaki tahmini boy M04 için 600, M03 için 200, N02 için 600 mm.
2. Motor teli büyük olasılıkla **24–26 AWG**. O-16 kararı (`kablolar.json:8498-8502`) "18 AWG'den inceyse orkestratöre" diyor; bu koşul gerçekleşecek görünüyor.
3. Aynı karar "uzatma gerekirse 12 AWG" diyor. M03 ile M04 aynı M+ gözüne girdiği için iki 12 AWG = 6,6 mm² eder `[hesap]`; bu tip klemens en çok 2,5 mm² (12 AWG, tek tel) alıyor `[belge: KF128 veri sayfası; bizim klemensin markası doğrulanmadı]`. **Sığmaz.**

Seçenekler (karar orkestratörün):

- **A (önerim):** kırmızı ve beyazı da 18–20 AWG ile uzat. İki 18 AWG ≈ 1,65 mm², iki 20 AWG ≈ 1,04 mm²; ikisi de göze sığar `[hesap]`. Durma akımı 2,3 A için kesit fazlasıyla yeter; zayıf halka zaten motorun kendi teli ve PH fişi (anma 2 A).
- **B:** iki motorun eki kart dışında tek 12 AWG'de birleşsin, göze tek tel girsin.

Simülasyon bu karar çıkana kadar kırmızı-beyaz uzatmasını "karar bekliyor" diye göstermeli.

---

## 1. Soyma

| Uç | Boy | Dayanak |
| --- | --- | --- |
| Vidalı klemens (BTS7960) | **6–7 mm** | `[belge]` KF128-5.08: 6–7; Phoenix MKDS 1,5/4-5,08: 7 |
| Ek için, her iki tel | ≈8–10 mm | `[genel]` |
| Jumper'ın kesilen ucu | ≈8–10 mm | `[genel]` |

- Pensede telin AWG yuvasını kullan. Küçük yuva damar keser, büyük yuva yalıtımı sıyırmaz. Kesik damar görürsen ucu kesip yeniden soy. `[genel]`
- Klemense giren uçta çıplak bakır dışarıda görünmemeli, yalıtım da kafesin içine girmemeli.
- **Motor telleri kalaylı uçla geliyor.** Doğrudan klemense girecekse kalaylı bölümü kes, taze soy (sebep: bölüm 2). O-16 "fabrika kablosu değiştirilmez" dediği için ucun kesilmesi de aynı kararda netleşmeli.

## 2. Vidalı klemens

Sıra:

1. Vidayı saat yönünün tersine çevirip kafesi aç.
2. Soyulan damarları parmakla saat yönünde hafif bük.
3. Teli **kart kenarına bakan yüzdeki** kare ağızdan sok, yalıtım ağza dayanana kadar it.
4. Klemens gövdesini öbür elle destekleyerek vidayı sık.
5. Teli tek tek hafifçe çek, sonra vidayı bir kez daha yokla.

| Konu | Değer | Dayanak |
| --- | --- | --- |
| Sıkma | KF128 sınıfında en çok **0,4 N·m** (M2,5). Phoenix'in M3 vidalı benzeri 0,5–0,6 ister; **klon klemense 0,4'ü geçme** | `[belge]` |
| Elle karşılığı | küçük tornavidada parmak ucuyla sıkı, sonra en çok çeyrek tur | `[genel]` |
| Tornavida | düz uç 0,5–0,6 x 3–3,5 | `[genel]` |
| Çekme | Phoenix deneyi 0,14 mm² telde 10 N'dan fazla (≈1 kg). Elde: hafif, sabit çekiş; tel kıpırdamamalı | `[belge]` değer, `[genel]` uygulama |

### İki tel aynı gözde (M03 + M04)

- IBT-2 kartının klemensi için belge bulunamadı. Aynı sınıftaki Phoenix MKDS, **aynı kesitte iki çok telliyi** kabul ediyor: yüksüksüz 0,14–0,75 mm², ayrı yüksüklü 0,25–0,5 mm², ikiz (TWIN) yüksüklü 0,5–1 mm². `[belge]`
- 2 x 20 AWG (2 x 0,52) bu aralıkta; 2 x 18 AWG (2 x 0,82) biraz üstünde. **Bu yüzden iki tel için 20 AWG daha rahat.** `[hesap]`
- Tek başına 24–26 AWG tel, KF128'in 22 AWG alt sınırının altında: iyi tutmayabilir. `[belge]` + `[hesap]`
- Yöntem: iki teli aynı boyda soy, birlikte bük, tek seferde sok. En iyisi ikiz yüksük. Sonra **iki teli ayrı ayrı** çekerek dene; biri tutulup öbürü boşta kalabilir. `[genel]`

### Neden lehimli uç girmez

Kalay vida baskısı altında zamanla ezilip akar, bağlantı gevşer; önerilen yüksük.
Dayanak: Phoenix Contact "The problem with tinning wires" (yalnız özeti okunabildi), RepRap wiki ve Hackaday `[özet]`.

---

## 3. Uzatma eki (lehim + makaron)

Uygulandığı yer: enkoderin dört teli (22 AWG uzatma + öbür uçta jumper'ın fabrika sıkılı dişi ucu, O-4 kararı) ve karar çıkarsa kırmızı-beyaz.

1. **Makaronu önce tele geçir**, ekten en az 5 cm uzağa kaydır. Unutulursa ek sökülür. `[özet]` + mesafe `[genel]`
2. İki ucu soy.
3. İki ucu ayrı ayrı ince kalayla. `[özet]`
4. Uçları **yan yana, üst üste** getir, eritip birleştir. Üfleme; donana kadar kıpırdatma. `[özet]` + `[genel]`
5. Bak: lehim parlak ve düzgün, damarlar belli, diken yok. Hafif çekerek dene.
6. Soğuyunca makaronu ekin üstüne ortala. **Her iki yalıtımın üstüne en az 5 mm taşsın**; boy ≈ çıplak bölge + 10 mm. `[özet]`
7. Isı tabancasını gezdirerek daralt; ortadan uçlara doğru. Çakmak yok.

- Makaron: 22–24 AWG ekte Ø3 (daralınca 1,5), 20 AWG'de Ø3 ya da Ø4. `[hesap]`
- Dört eki aynı hizaya koyma; ≈15–20 mm **kaydırmalı** diz. Demet kalınlaşmaz, bir makaron delinse komşu eke değmez. `[genel]`
- Ek, esneyen ya da sürekli bükülen yerde olmasın. `[özet]`
- Tel rengi ekten sonra da aynı kalsın. Kayıttaki 22 AWG renkleri kırmızı, siyah, sarı/mavi; **yeşil yoksa** B hattının iki ucuna yeşil makaron ve etiket.
- Kayıttaki turuncu ve mor makaron kodu alınan sette yok (`parcalar.md` bölüm 5); renk kodu ya da ürün değişmeli.

"Y eki" (iki motorun aynı renk telinin tek tele bağlanması) yalnız bölüm 0'daki B seçeneğinde gerekir: iki ince teli yan yana, tek kalın telin üstüne yatır, birlikte lehimle; makaron üç yalıtımı da örtsün. `[genel]`

---

## 4. Ölçüm (enerji yokken)

Batarya ayrı, ESP32 taşıyıcıdan çıkarılmış. Önce siyah prob `COM`, sonra kırmızı `VΩ`; bitince ters sırayla çıkar. `[belge: Fluke]`

Kadran: süreklilik simgesi nokta ve yaylar `•)))`. Önce iki probu birbirine değdir: bip ve ≈0,1–0,5 Ω (prob direnci). Bu değeri ötekilerden çıkar.
Bip eşiği ölçere göre değişir; Fluke örneğinde 40 Ω ve altı. `[belge]`

### Uçtan uca

| Ölçüm | Beklenen | Bip |
| --- | --- | --- |
| Motor kırmızı ↔ klemens M+ | ≈0–0,2 Ω + prob | var |
| Motor beyaz ↔ klemens M− | ≈0–0,2 Ω + prob | var |
| Enkoder mavi ↔ taşıyıcıda 3V3 | ≈0–0,2 Ω + prob | var |
| Enkoder siyah ↔ taşıyıcıda GND | ≈0–0,2 Ω + prob | var |
| Enkoder yeşil (B) ↔ D15 | ≈0–0,2 Ω + prob | var |
| Enkoder sarı (A) ↔ RX2 | **≈1 kΩ** (seri direnç; %5 ise 950–1050) | **yok, doğrusu bu** |

600 mm telin kendi direnci 22 AWG'de ≈0,03 Ω, 26 AWG'de ≈0,08 Ω `[hesap]`; ucuz ölçer bunu ayırt etmez.
A hattında bip duyuluyorsa direnç atlanmış demektir. Bu ölçümde kadran Ω 2000 (2k).

### Kısa devre ve karışma

| Ölçüm | Beklenen | Anlamı |
| --- | --- | --- |
| Kırmızı ↔ beyaz, motor takılı | **≈5 Ω, bip ÇALAR** | kısa devre **değil**, motor sargısı |
| Kırmızı ya da beyaz ↔ dört enkoder teli | açık devre | bip varsa tel karışmış ya da ek değiyor |
| Kırmızı ya da beyaz ↔ motor gövdesi | açık devre | bip varsa yalıtım zedeli |
| Mavi ↔ siyah (3V3–GND) | bip yok; değer akabilir | enkoder kartındaki parçalar yüzünden sonsuz okunmayabilir |

En yararlı uyarı: kırmızı-beyaz arasındaki bip yeni başlayanı "kısa devre yaptım" diye yanıltır. Telde kısa devre aranacaksa motor fişi çıkarılıp ölçülür; o zaman **açık devre** olmalı.

### Sargı direnci

- Beklenen: 12 V / 2,3 A = **≈5,2 Ω** (veri sayfasının durma akımı). Kayıttaki 2,8 A tahminiyle 4,3 Ω. `[hesap]` Kabul aralığı önerisi: ≈4–8 Ω.
- Yöntem: kadran Ω 200. Mili elle biraz çevir, **bırak ve dursun**, ölç; 4–5 konumda tekrarla, **en düşük** değeri al, prob direncini çıkar. Mil dönerken ölçme, motor gerilim üretir. `[özet: Bodine, AllAboutCircuits forumu]`
- Fırça teması yüzünden ilk okuma çok yüksek çıkabilir (Pololu forumunda 5,7 Ω beklenen motorda 300 Ω okunmuş) `[özet]`; mili birkaç tur çevirip yeniden dene. Redüktörü milden zorlamadan, yavaş çevir.
- Her konumda açık devre: kopuk ek ya da takılmamış fiş. Mil hangi konumda olursa olsun ≈0 Ω: gerçek kısa devre.

---

## 5. Kaynaklar

Okunan:
- KF128-5.08 veri sayfası: https://www.lcsc.com/datasheet/lcsc_datasheet_2408211511_Cixi-Kefa-Elec-KF128-5-08-2P-AA_C474952.pdf
- Phoenix MKDS 1,5/4-5,08: https://www.phoenixcontact.com/us/products/1715747/pdf
- Fluke süreklilik: https://www.fluke.com/en-au/learn/blog/digital-multimeters/how-to-test-for-continuity
- JST PH: https://www.jst-mfg.com/product/pdf/eng/ePH.pdf
- Motor veri sayfası: https://pdf.direnc.net/upload/jgb37-520-datasheet.pdf

Yalnız özeti ya da arama sonucu görülen (sayfa açılmadı ya da içerik gelmedi):
- Phoenix, kalaylı tel: https://assets.phoenixcontact.com/file/a819277e-2077-48d0-a5c2-0e7183fef5d9/media/original
- RepRap: https://reprap.org/wiki/Wire_termination_for_screw_terminals
- Hackaday, yüksük: https://hackaday.com/2018/04/12/to-ferrule-or-not-to-ferrule/
- SparkFun, ek: https://learn.sparkfun.com/tutorials/working-with-wire/how-to-splice-wires
- Instructables, ek: https://www.instructables.com/Soldering-Clean-Wire-Splices
- NASA işçilik kılavuzu, bölüm 407 (ek): workmanship.nasa.gov
- Bodine, sargı direnci: https://bodine-electric.com/blog/wp-content/uploads/2025/01/BODINE-GEARMOTORS-07470033-B-armature-resistance.pdf
- Pololu forumu: https://forum.pololu.com/t/confusion-about-resistance-and-current-consumption/16723
- AllAboutCircuits forumu: https://forum.allaboutcircuits.com/threads/measuring-dc-motor-resistance.140383/
