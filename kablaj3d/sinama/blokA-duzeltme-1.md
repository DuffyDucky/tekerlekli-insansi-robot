# Blok A · düzeltme turu 1

24.12.2026, DERS ajanı. Tarif: `sinama/blokA-arac/duzeltme.md`. Canlı `index.html` ve robot kayıt dosyaları değişmedi, commit yok.
Aday yapı: scratchpad `blokA/cikti/d1.html`, md5 `df659d4f879ac6e7ca870ae6c1947056`.

**Bu tur düzeltmeyi yapanın kendi sınamasıdır; bağımsız ikinci bakıştan geçmedi.** Gerçek kart, ölçü aleti, insan eli ve ses denenmedi.

## İş sayıları (önce → sonra)

| | Ders 3 | Ders 4 |
| --- | --- | --- |
| Adım | 36 → 37 | 34 → 33 |
| İş | 115 → 111 | 95 → 97 |
| **Ölçümde ayrı el hareketi** (hedef ≤ 45 / ≤ 40) | 51 → **44** | 36 → **38** |
| Ölçüm dokunuşu (iş) | 66 → 63 | 40 → 44 |
| “Biz ölçtük” satırı | 0 → 14 | 0 → 11 |
| Yakalanan arıza (53 / 66) | 32 → **37** | 45 → **56** |

El hareketi, motorun kendi kuralıyla sayıldı: aynı uç, aynı bakış, bırakmadan sürüyorsa tek hareket. `mantik` artık bunu da denetliyor: böyle işte söz “gezdir” der, uç arada bırakılıyorsa demez.

Hedef el hareketinde tuttu. Dokunuş sayısı hedefin üstünde, çünkü denetimin istediği yeni güvenlik ölçümleri öğrencide kaldı: enkoder telleri ↔ 12 V (11), ek pinler ve 1 kΩ (6), IN+ ↔ OUT+ üç kartta (14 işlik `olc-kisa`), ders 4 şase (11).

Adım adım el hareketi: ders 3 `olc-besleme` 6, `olc-is` 5, alet denemesi 1, `olc-ayri` 6, `olc-n01` 5, `olc-b01` 4, `olc-sase` 6, `olc-komsu` 5, `olc-12v` 2, `olc-5v` 2, `olc-tx2` 2. Ders 4 alet denemesi 1, `olc-g14` 5, `olc-eksi` 4, `olc-cikis` 9, `olc-kisa` 11, `olc-sase` 8.

## Güvenlik ve doğruluk

| Bulgu | Durum | Ne yapıldı |
| --- | --- | --- |
| T-Ö1 | yapıldı | `olc-ayri`: arka fişte kırmızı ve beyaz, dört ince telin her birine karşı susuyor. `olc-sase` dört ince teli şaseye karşı ölçüyor |
| T-Ö2 | yapıldı | Ek 3V3 ve ek GND kendi hattıyla ötüyor, birbirine karşı susuyor. `olc-tx2`: 2000 kademesinde ≈ 1000. Ters köprü ve eksik direnç yakalanıyor |
| T-Ö3 | yapıldı | IN+ ↔ OUT+ üç kartta, önce ÇEVRE. G19 yuvasının iki yanı ve iki ucu birbirine susuyor |
| T-Ö4 | yapıldı | Şase ölçümü ve naylon burç sorusu. Y4 bugün susuyor; söz “ileride eksi bilerek şaseye bağlanırsa bu ölçüm öter” diyor |
| T-Ö5 | yapıldı | G19 2 A ilk elektrik gününde, 4,90–5,10 V ölçüldükten sonra; G14 ve G15 7,5 A servo gününde, 6,00 V ölçülerek. Değer ve gün sınamada kayıttan okunuyor |
| T-Ö6 | yapıldı | “Bara ucunu tel robottan geçtikten sonra yap” sözü ve boylar; ders 3'te G12 için de |
| E1 | yapıldı | Son işin kendi notu var. Ders 2'de yalnız bu iki söz değişti |
| A2, A1 | yapıldı | Uç havadayken ekran 1; boşa bırakma sözü işin kendi yerini söylüyor. İkisi de genel kural oldu |
| A4 | yapıldı | Kutup yazıları kartın iç yanında, ince çizgiyle vidasına bağlı. Yeni denetim ders 3 `olc-besleme`'de aynı kusurdan bir tane daha buldu, o da düzeldi |
| T-k1, k2, k3, k5, k6, k7, k9 | yapıldı | Makaron, yana yatırma, kalan sayı, etiket göndermesi, saplama yazısı, “Yol çizimden, robotta ölçülmedi”, komşu pin için gözle bakma |

## Anlaşılırlık

| Bulgu | Durum |
| --- | --- |
| A9 / k25, A10, A11 | yapıldı: önce iş adı sonra kod; aşama numarası yerine günün adı; “aynadaki gibi” kalktı |
| A12, T-k4 | yapıldı: tek kırmızı satır, en çok 6 iş, ders 3'ün açık işleri ders 4'te de, “Sıradaki ders” düğmesi |
| A13, T-k8 | yapıldı: kartta “ölçüm k / n”; aşama çubuğu geri gitmiyor |
| A3, A5, A6, A7, A8 + E2, A14 | yapıldı |
| k1, k2, k3, k4, k5, k6, k7, k9, k10, k12, k13, k14, k15, k17, k19, k20, k21, k22, k24 | yapıldı (k4 yalnız ders 3 ve sonrasında) |
| k8, k11, k16, k18, k23 | **bilerek bırakıldı** (tarif) |

Bu turda ayrıca düzelen: ders 4 `dene-b`'de tutulacak kırmızı tel gri bir demetin arkasındaydı. Kendi açtığım iki kusuru da sınama yakaladı: `olc-is` kamerası kartın arkasına geçmişti; ders 3'ün “öbür şase vidası” adı ders 2'nin sözüne sızmıştı.

## Arıza taraması (`sinama/ariza.mjs`)

Kaçan her arıza gerekçesiyle yazılı; yeni kaçan çıkarsa betik kalıyor (bir ölçüm silinerek denendi, kaldı). “Biz ölçtük” satırlarının yakaladığı ders 3'te 4, ders 4'te 14 arıza sayıya dahil: gerçekte onları da öğrenci ölçecek.

- **Zararsız kaçanlar:** köprülü baranın yanlış saplaması, ortak eksilerin yer değişmesi.
- **Ölçülmeyen ve zararsız olmayanlar:** yan yana pinlerin kısası (gözle bakma satırı var), 3V3 ↔ 5V, A1 ↔ enkoder teli, A OUT+ ↔ ÇEVRE OUT+, A1 ↔ ÇEVRE IN+ ve OUT+.

## Sınama sonuçları (“son” = `df659d4f…`)

| Sınama | Sonuç | Yapı |
| --- | --- | --- |
| `mantik` / `kalip` / `harita` | 18446 / 399 / 812 denetim, 0 hata | son |
| `bozma` | 194 bozmanın hepsi yakalandı, temiz kopya geçti; denetimde kaçan 17'si içinde | son |
| `ariza` | geçti, gerekçesiz kaçan 0 | son |
| `vitrin-blokA` / `vitrin-ders2` | 1038 / 133, 0 hata | son |
| Gerçek fare 1280×720, dört ders | sona vardı, fareyle olmayan iş 0, konsol hatası 0 | son; ders 4 önceki |
| Gerçek fare 1870×861, ders 3–4 | sona vardı, fareyle olmayan iş 0 | son |
| Klavye, ders 3–4 | sona vardı, olmayan iş 0 | son |
| Varır varmaz bırak + Geri al, ders 3–4 | sona vardı, sorun 0 | son; ders 4 önceki |
| Tutma / hedef görünürlüğü, panel altında kalma, kutup ve etiket yazısı: 1280×720, 1366×650, 1254×627, 1870×861 | ders 3–4'te 0 kusur | son; ders 4 önceki |
| Tutulan nesne ve iğne pikselleri 1280×720 | 0 kusur; ders 3 `olc-sase` 4–6 adlı istisna (iğne fişin deliğinin içinde, karede bakıldı) | son; ders 4 önceki |
| Tel ↔ CAD, ders 3–4 | kesişen adım 0 | son; ders 4 önceki |
| Ders 1–2 görüntü ve yazı, adım başları | yazı farkı 0; görüntü farkı eski yapının kendi iki koşusu arasındaki kadar (en çok 2,3 / 255, üç adım) | son |
| Harita 1280×720 | 73 / 73 kablo, 0 hata | son |

“Önceki” = `9a6153de…`. İki yapı arasında yalnız ders 3'ün bir kamerası değişti, ders 4'ün kodu aynı; o satırlar son yapıda yinelenmedi.

Ders 1–2: iş iş karşılaştırmada (`blokA-arac/regres.mjs`, 84 + 126 iş, 58 974 kayıt) E1'in iki notu dışında fark 0.
Yeni piksel denetimi (`blokA-arac/etiket.cjs`) denetlenen eski yapıda (`5cbd036a…`) ders 4'te 40, ders 3'te 4 kusur buluyor. M+ / M− yazısında eşik gevşek (%50): 1254×627'de M− yazısının arkasından kırmızı motor teli geçiyor, yazı kendi ağzının altında duruyor.

## Açık kalanlar ve notlar

1. **Harita dar pencerede:** 900×700 ve 390×844'te 73 kablodan 72'si fareyle bulunuyor; kısa ana kablo G01 komşularının altında kalıyor. 1280×720'de 73 / 73.
2. **1254×627'de** ders 3 `bara-g12`'nin küçük resminin yazısını “Geri al” düğmesi kısmen örtüyor. Düğme düzeni ders 1–2 ile ortak, dokunulmadı.
3. **Ders 2'de A2'nin aynısı var:** alet denemesinden sonra uç havadayken ekran eski değeri gösteriyor. Ders 1–2 donuk olduğu için bilerek dokunulmadı.
4. **Kayıtla ayrılık:** `sira.json` aşama 2 notu “girmiyorsa çatal pabuç” diyor, ders 3 çatal pabucu yasaklıyor (yandaki vidaya değer). Karar koordinatörde.
5. **Öneri:** A1 ↔ ÇEVRE IN+ / OUT+ ve A OUT+ ↔ ÇEVRE OUT+ üç “biz ölçtük” satırıyla kapanabilir, el hareketi eklemez.
