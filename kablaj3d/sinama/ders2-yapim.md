# Ders 2 (Sağ sürücü) · yapım raporu

22 Aralık 2026. Son yapı: `index.html` md5 `63412981fcb7f31f8e42a0eb46d31523`. Commit yok.

## Ne var
Açılışta ders seçimi; ders başına ayrı kayıt (birinci dersin eski kaydı korunuyor). İkinci ders 56 adım, 114 iş, üç kablo: M03, G13, B02.

| Aşama | Adımlar |
| --- | --- |
| Güvenlik | aku-uzak |
| Ön motor kablosu | kapak-siyah, isit-kapak, kapak-uc, katla, esle-on, onfis-tak, gecir-on, gecir-on2 |
| Aynı vidaya iki tel | gevset-mp, cikar-kirmizi, bur-kirmizi, tak-cift-kirmizi, sik-mp, dene-mp, tak-cift-beyaz, sik-mm, dene-mm |
| 12 V besleme | soy-besleme, tak-arti, sik-arti, tak-eksi, sik-eksi2, dene-besleme, gecir-besleme |
| Baraya bağla | pabuc-tak, pabuc-bas, pabuc-dene, arti-bara, arti-somun, eksi-bara, dene-bara |
| Akım ucu | olc-is, etiketle |
| Sinyal | surucu-gnd / vcc / in1 / in2 / en, gecir-sinyal, ust-in1 / in2 / gnd / vcc / en |
| Ölç | fisler, kadran-ses, olc-besleme, olc-motor, olc-komsu, olc-yalitim, olc-sinyal, olc-12v, olc-5v, fisler-geri |
| Son | son2 |

## Sınamalar (son yapıda)
| Sınama | Sonuç |
| --- | --- |
| `node sinama/mantik.mjs` | 7075 denetim (ders 1: 1979, ders 2: 5096), 0 hata; 41 arızanın 41'i yakalandı |
| `node sinama/bozma.mjs` | 74 bozma (48'i ders 1, 26'sı ders 2) + 1 temiz kopya, 0 sorun |
| `node sinama/vitrin-ders2.mjs` (modeller) | 133 denetim, 0 hata |
| Sanal imleçle tam geçiş | ders 1: 48 / 48 (iki parça), ders 2: 56 / 56 (iki parça); sayfa hatası yok, bitiş kartları doğru |
| Gerçek fare olayları (PointerEvent) | ders 2: 56 adımın hepsi (parça parça); ders 1: 47 adım, son "ışık" adımı bu yolla denenmedi |
| Yanlış hareket | 13 yanlış uç denendi, 13'ü de sebebiyle reddedildi |
| Tel ↔ CAD kesişmesi (her adım, her iş) | ders 1: 48 adım, ders 2: 56 adım temiz |
| Boşta çizim, 2 sn | ders 2: 57 durumun 52'sinde ≤ 6; ders 1 geçiş sonlarında 4. İstisna aşağıda |

Boşta çizim istisnası: sırası gelen halka ve gez adımındaki ışık yanıp söndüğü için `gecir-on`, `gecir-on2`, `gecir-besleme`, `gecir-sinyal`, `son2` adımlarında çizim sürüyor
(2 sn'de ≈ 145; 20 sn dokunulmazsa 24'e iner). Birinci derste de aynı (gecir-alt 144, son 144) ve bu derste değiştirilmedi.

Tarama telin orta çizgisini gövde üçgenleriyle kesiştirir: telin kalınlığını, tel ↔ kart / bara modeli ve tel ↔ tel değmesini ölçmez; onlara gözle bakıldı.

## Gözle bakılanlar
Ekran görüntüleri 1870×861'de 56 adımın 41'i (48 kare), 1280×720'de önceki turda hemen hepsi, düzeltmelerden sonra değişenler yeniden. Işık gezisinin dokuz karesi. Eski yeşil arayüz kartı çıkarıldı;
hâlâ görünen yeşil kart ön şarj kartı (E9), ikisi üst üste binmiyor.

Geçişte bulunup düzeltilenler: uzatma teli tutulamıyordu (esle-on takılıyordu); arayüz kartında EN pini hedef sayılmıyordu (ust-en takılıyordu); kalın teller ön rayın içinden geçiyordu;
yaylı pul boşta sürekli çizdiriyordu; ikinci şase vidası takozun arkasındaydı; 12 V ölçümünde köşe resmi boştu; çekme adımında B+ etiketi siyah telin üstüne kayıyordu.

## Kayıtla çelişkiler ve açık sorular (kayıt değiştirilmedi)
- G13 12 AWG (3,31 mm²); sürücü klemensi ≈ 2,5 mm² görünüyor (tahmin). Gerçek kartta denenmeli; sığmazsa dur ve sor (çatal pabuç da girmez, düzeltme turu 1).
- Sarı pabuç 12-10 AWG (2,6-6,6 mm²) içindir, 12 AWG aralığın ince ucunda; pakette 4-6 mm² yazabilir (düzeltme turu 1). Derste sıkmadan sonra çekme denemesi var.
- M03 için kayıttaki 200 mm, plakadaki delikten geçen yolu saymıyor. Uzatma ≈ 15 cm tahmindir.
- Ders 1 ön motoru bağlı gösteriyordu; ders 2 bunu ilk adımda söyleyip baştan bağlatıyor.
- `yuzler.json` klemens sırası (B+ B− M+ M−) modelden (M− M+ B+ B−) farklı. Ders vidanın yazısına göre konuşur.
- B02'de iki sarı, iki mavi tel var; EN ve IS çatallı oluşuyla ayrılıyor.

## Tahmin ve öneriler
IS direnci 10 kΩ örnek (düzeltme turu 1; ilk yapıda 1000 Ω idi, Lale’nin kartı ölçülmedi); B+ ↔ B− 20 kΩ, VCC ↔ GND 5 kΩ, girişler 100 kΩ (varsayım); iki şase vidasının arasının iletken olması (eloksal yüzünden kesin değil);
bütün tel yolları, Y ek ve arayüz kartının yerleşimi (kart daha yapılmadı) bizim önerimiz.

## Zayıf yanlar
- Yalıtılmamış ama metale değmeyen uç ve A2 yerine A1 / A3'e takılan pabuç ölçümle yakalanamaz; ikincisini yalnız takma adımı reddeder.
- Ölçerken üst kat görünmez oluyor. Gerçekte telleriyle yana yatırmak gerekir (ekranda yazıyor).
- Arayüz kartına giden üç ince tel kalın tellerin üstünden bir kez çapraz geçiyor; "Neden?" yazısı uzak tut diyor, yol gerçek kartta düzeltilmeli.
- 8 mm anahtarın sapı komşu köprüye çok yakın geçiyor.
- Halka adımlarında boşta çizim sürüyor (yukarıda).

## Denenmedi
Gerçek parça, gerçek ölçü aleti, insan eli, ses, Chrome'da kare hızı, dokunmatik ekran ve bağımsız denetim.
