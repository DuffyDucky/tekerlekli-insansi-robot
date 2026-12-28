# Blok C (kablaj 8 ve 9) gerçekler dosyası

Kapsam: ders 8 “Ana hat ve şarj” (G01–G07), ders 9 “Röle, ön şarj, acil stop” (G08–G11, A01–A06). Yalnız aday; canlı sayfa değişmez.
Kaynak sırası: `planlama/adim3/kablolar.json` (damar, kesit, yer) → `sinama/blok6-elektrik-onerisi.md` ve başındaki “Yönetim kararı” (25.12) → `kablaj/kaynak/yuzler.json` (uyarı, teyit).
İşaret: **[K]** kayıtta, **[Ö]** bizim önerimiz (ekranda “öneri”), **[Ölç]** parça gelince ölçülür (ekranda “ölç”), **[T]** tahmin / temsili çizim.

## 1. Değişmez kurallar
1. İki ders de baştan sona enerjisiz: akü XT60’ı robota takılmaz, ana sigorta yuvası boş, F1–F6 boş, şarj yuvası boş. İlk enerji ders 17.
2. Akü tek istisnadır: kendisi hep gerilimlidir. Ders 8’in son bölümünde kutup pabuçları takılır ve yalnız akü fişinde multimetreyle kutup ölçülür. Fiş hemen kapaklanır.
3. Şase akünün iki kutbundan da yalıtık kalır. Yıldız barasına bağlanmaz.
4. Ana anahtarın iki saplaması yalıtkan kutunun içindedir (A maddesi).
5. Kesin sayı gibi yazılmayacaklar: G01 + G02 boyu (hedef en çok 150 mm), anahtar gövdesi (Ø58 / CAD 50), saplama (M10 kabul, ölç), kuyruk kesitleri, sigorta kutusunun ortak barası, anahtarın sıkma değeri (bulunamadı).

## 2. Ders 8 bağlantıları
| Kablo | Uçlar | Kesit | Uç |
|---|---|---|---|
| G01 + | akü + (M5) → akü XT60 + | 12 AWG | sarı M5 pabuç / lehim |
| G01 − | akü − (M5) → akü XT60 − | 12 AWG | sarı M5 pabuç / lehim |
| G02 | robot XT60 + → ana sigorta yuvası girişi | 12 AWG | lehim / lehim |
| G03 | ana sigorta yuvası çıkışı → anahtar GİRİŞ | 12 AWG | lehim / sarı M10 pabuç |
| G04 | anahtar ÇIKIŞ → sigorta kutusu girişi | 12 AWG | sarı M10 pabuç / dişi uç |
| G05 | robot XT60 − → yıldız barası **3** | 12 AWG siyah | lehim / sarı M5 pabuç, altta |
| G06 + | anahtar GİRİŞ → 7,5 A mini yuva (saplamanın dibinde) → panel XT60E-F + | 16 AWG | mavi M10 pabuç / lehim |
| G06 − | panel XT60E-F − → yıldız barası **3** | 16 AWG siyah | lehim / mavi M5 pabuç, üstte |
| G07 | anahtar ÇIKIŞ → 100 kΩ → arayüz kartı akü ölçümü | 22 AWG | mavi M10 pabuç (kırmızı M10 bulunamadı) / lehim |

- Cinsler: akü ucu dişi, robot girişi erkek, panel dişi, şarj kablosu erkek.
- G06’nın anahtar ucu **ilk şarja kadar bağlanmaz** (öneri § 3 “Takılı mı duracak”, kabul edildi): bantlanır, “İLK ŞARJ” etiketi alır, 7,5 A sigortası takılmaz. İlk şarjın yeri: ders 17’den sonra, montaj 11’de arka sol banttan önce (kullanıcı kararı, 28.12).
- Sigorta kutusunda her yuvanın girişi ve çıkışı ayrı dil [T]. KT3 ölçülür: girişler ortak değilse 12 AWG kısa köprü, ortaksa köprü yok. G04 giriş yanına gelir; çıkış yanına gelirse F1 röle kolunu korumaz.
- Anahtar yönsüzdür: GİRİŞ / ÇIKIŞ yazısını biz koyarız. Kayıtta G03 girişe, G04 ve G07 çıkışa.
- Kutup sırası [K, yuzler]: takarken önce +, sonra −; sökerken önce −, sonra +.

## 3. Ders 9 bağlantıları
| Kablo | Uçlar | Kesit | Uç |
|---|---|---|---|
| G08 | F1 çıkışı → K1 **30** | 12 AWG | dişi uç / lehim |
| G09 | K1 **87** → anahtarlı bara **3** | 12 AWG | lehim / sarı M5 pabuç, altta |
| G10 | F1 çıkışı → ön şarj kartı GİRİŞ (K2 COM) | 12 AWG | dişi uç / lehim |
| G11 | ön şarj kartı ÇIKIŞ (5,6 Ω) → anahtarlı bara **3** | 12 AWG | lehim / sarı M5 pabuç, üstte |
| A01 | F5 çıkışı → mantar NC 1 | 18 AWG | dişi uç / kırmızı uç |
| A02 | mantar NC 2 → düğüm kartı → K1 **86** | 18 AWG | klemens / lehim |
| A03 | K1 **85** → arayüz kartı K1− | 18 AWG | lehim / klemens |
| A04 | düğüm kartı → ön şarj kartı bobin + | 18 AWG | klemens / klemens |
| A05 | ön şarj kartı bobin − → arayüz kartı K2− | 18 AWG | klemens / klemens |
| A06 + | düğüm kartı → PC817 IN1 | 22 AWG | lehim / klemens |
| A06 − | PC817 IN1’in G’si → arayüz kartı GND | 22 AWG | klemens / klemens |

- 87a boş ve yalıtılmış. 87a’ya bağlanan bara, röle bırakınca (acil stop basılıyken) enerjili kalır.
- 1N4007’nin çizgili ucu 86’ya. Ters takılırsa bobin yerine kısa yol olur, BC337 yanar.
- Bobinler: K1 ≈ 85 Ω [T, kardeş tablo], K2 ≈ 400 Ω. Ön şarj 5,6 Ω.
- Röle kuyruklarının yeri çizimde temsili [T]: numara soketten okunur, multimetreyle doğrulanır.
- F1 çıkışına iki kablo gelir (G08, G10): iki dişi uç tek dile takılmaz; iki kablo tek dişi uçta birleşir [Ö]. Kutunun ucu gelince kesinleşir (KT3).

## 4. Ölçüm beklentileri (hepsi modelden hesaplanır)
| Ölçüm | Beklenen |
|---|---|
| Anahtar GİRİŞ ↔ ÇIKIŞ | OFF susar, ON öter |
| XT60 + ↔ − ; + ↔ şase ; − ↔ şase | susar |
| XT60 + ↔ sigorta yuvasının giriş yanı | öter |
| Yuvanın çıkış yanı ↔ sigorta kutusu girişi | OFF susar, ON öter |
| XT60 − ↔ yıldız 3 | öter |
| Panel + ↔ şarj yuvası, panel − ↔ yıldız 3 | öter |
| Akü fişi + ↔ −, DCV 20 | ≈ 13 V (dolu / yarım LiFePO4 12,8–13,6), eksi işareti yok |
| K1 85 ↔ 86 | ≈ 85 Ω |
| K1 30 ↔ 87a / 30 ↔ 87 | öter / susar |
| 1N4007 düz / ters (diyot kademesi) | 400–800 arası / 1 |
| Mantar 1 ↔ 2 | serbest öter, basılı susar |
| F5 çıkışı ↔ 86 | serbest öter, basılı susar |
| Bara 3 ↔ F1 çıkışı, ↔ yıldız, ↔ şase | susar |

120 Ω altı şase kaçağı: enerji yok (FTC sınırı). 1 MΩ altı: nedeni aranır [Ö].

## 5. Ders 17’ye bırakılanlar (bitiş kartında yazar)
Enerji sırası (B maddesi): anahtar OFF, F1–F6 ve şarj yuvası boş, mantar basılı → akü XT60 → ana sigorta → anahtar → kollar tek tek. Acil stop sınaması **bara gerilimiyle** geçer (G): 0 V’a inmeli. Mantar robotu gerilimsiz yapmaz (F5’ten önceki hat canlı kalır). İlk K2 denemesi bara yüksüzken (F). El sokmadan önce bara ve servo hattı ölçülür (H). Mantar ve anahtar montaj 11’de eteğe taşınınca ikisi yeniden sınanır.

## 6. Alım bulguları (kayda dokunulmadı)
Dişi uç (6,4 mm) ve M10 halka pabuçlar (RV 5.5-10, RV 2-10) listede yok; şarj girişi listede erkek (XT60E-M), dişi (XT60E-F) olmalı.
