# Blok 5: Hazırlık (0), Güç katı (6), Elektronik katı ve sonarlar (7) (25.12.2026)

**Dayanak:** Ahmet 25.12 sabahı "bana sorma bişey devam et ne varsa" dedi. Blok 3 adayını Yönetim kabul etti; Ahmet'in deneme notu yok, onay sayılmaz.

**Hiçbir şey canlıya konmadı.** Aday: `montaj3d/sinama/blok5-aday/index.html` (8 bölüm), md5 `c3702ee9dc105735ba6776b5d4de1a28`. `rehber3d/index.html`'deki `CANLIDA` listesine eklenmedi.

**Canlı dosyada olay (benim hatam):** 25.12 12:10'da `node uret.mjs`'i çıktı yolu vermeden çalıştırdım; komut canlı `montaj3d/index.html`'nin üstüne yarım adayı yazdı (`299c0826…`). 12:12'de eski oturumun birebir kopyasından geri kondu, md5 yine `0499caab87f7e49c6aadc8d07d7a8585`. O iki dakikada canlı sayfayı açan olduysa yarım blok 5'i görmüştür. Üretim artık yalnız `sinama/blok5-arac/uret.sh` ile; betik canlı md5'i de denetler. `uret.mjs`'in kendisi hâlâ yol verilmezse canlıya yazar.

## Ne yapıldı
| Parça | İçerik |
|---|---|
| Montaj 0 | 19 iş. Isıl gömme somunu havyayla basmak, parçaları ayırmak. Sırada birinci; eski kayıtlar bozulmadı |
| Montaj 6 | 33 iş. Bara tutucuları, kart burçları, sigorta kutusu, röle, kartlar, katın kat burçlarına inişi. Akü bağlı değil, bağlanmaz; sigorta takılmaz |
| Montaj 7 | 33 iş. Naylon ve pirinç burçlar, altı kart, çentikli katın inişi, üç sonar. Altı kartın, katın ve sensörün yönü hep sorulur |

Referanslar: `referans/hazirlik.md`, `guc-kati.md`, `elektronik-kati.md`.

## Sınama
Tarayıcı: başsız Edge, güvenilir fare ve klavye olayları. Sayfa hatası her koşuda 0.

| Bölüm (1280×720) | Fare | Klavye | Tuzak | Durum | Acemi |
|---|---|---|---|---|---|
| Hazırlık | 29/0 | 23/0 | 19/0 | 31/0 | 37/0 |
| Güç katı | **42/1** | 37/0 | 33/0 | 31/0 | 141/0 |
| Elektronik katı | **42/1** | 37/0 | 43/0 | 31/0 | 141/0 |
| İskelet | 65/0 ¹ | 59/0 ¹ | 60/0 | 27/0 ¹ | 293/0 ¹ |
| Alt plaka | 53/0 | 47/0 | 39/0 ¹ | 27/0 ¹ | 132/0 ¹ |
| Arka sağ | **57/1** ¹ | 57/0 ¹ | ² | 27/0 | ² |
| Öbür uç | 54/0 | 48/0 | 27/0 ¹ | 31/0 ¹ | 152/0 ¹ |
| Alt kat | 41/0 | 35/0 | 37/0 ¹ | 31/0 ¹ | 120/0 ¹ |

Geçti/kaldı. Üç "1"in hepsi aynı ölçüt: tutulacak küçük vida, 32×32 karenin %12'sinden azını kaplıyor (güç %8 ve %9, elektronik %7, arka sağ %11). Turlar yine de sonuna kadar bitti.
¹ Çekme düzeltmesinden önceki adayda (`c9b193e2…`) koştu, sonra yinelenmedi.
² Eski `tur.mjs` ile, o da önceki adayda koştu; geçti/kaldı sayısı vermiyor, sayfa hatası 0.

| Öteki sınamalar | Sonuç |
|---|---|
| 1920×1080 fare turu | Güç 43/0, elektronik 43/0 ¹, hazırlık 29/0 ¹, iskelet 65/0, alt plaka 53/0, arka sağ 58/0, öbür uç 54/0, alt kat 41/0 |
| Çekmeler, 5 ekran boyu (1366×650 … 2560×1300), 6 bölüm | 30 koşu, kaldı 0 |
| Eski kayıt | Canlı sayfadan 20/0, blok 3 adayından 14/0 |
| Mantık (yeni üç) | Hazırlık 927.371/0, güç 1.424.765/0, elektronik 359.513/0; üç boyutlu dünya 32.266/0 |
| Mantık (eski beş) | İskelet 30.340.041/0, alt plaka 12.838.295/0, arka sağ 1164/0, öbür uç 840.774/0, alt kat 537.643/0 |
| Bozma sınaması | Yeni üç 139/139 (35, 48, 56); eski beş 346/346 (76, 83, 76, 46, 65). Kaçan yok |

Mantık ve bozma, çekme düzeltmesinden önce koştu; ikisi de değişen dosyayı (`ortak-etk.js`) kullanmıyor.
Canlı `index.html`, `kablaj3d`, `rehber3d`, blok 3 adayı, `rehber-veri.json`, `kablolar.json` ve `maliyet.json` md5'leri başlangıçla aynı.

## Denetimler
| Denetim | Kritik | Önemli | Küçük | Sonuç |
|---|---|---|---|---|
| Teknik (`blok5-denetim-teknik.md`) | 0 | 7 | 13 | Hepsi düzeltildi |
| Acemi (`blok5-denetim-acemi.md`) | 0 | 9 | 16 | 8 önemli tam düzeldi; küçük vidalar kaldı |
| Bağımsız ikinci bakış (`blok5-denetim-2.md`) | 0 | 1 (küçük vidalar) | 13 | 10 yeni küçüğün hepsi düzeltildi; bu son düzeltmelere ayrıca bağımsız bakılmadı, yalnız sınama koştu |

**Son koşuda çıkan kusur (denetçiler görmedi):** 1920×1080'de güç katını yatırma işi fareyle bitmiyordu; çekme yolu ekranın altından taşıyordu. Üç denemede üçünde de oldu. `src/bolumler/ortak-etk.js`'de çekme artık kalan ekrana sığıyor, sürmede bu hesap zaten vardı. `tur-bolum.mjs`'e `cek` kipi eklendi: eski adayda kusuru yakalıyor, yenide temiz. Canlı sayfanın alt plaka bölümü beş ekran boyunda temiz.

**Bilinen kusurlar**
- 1280×720'de küçük vidalar birkaç piksel. "Çevrilen vida" penceresi yardım ediyor.
- Panel direğin önüne ya da cıvata kısa tutucuya bırakılınca yalnız "Mavi halkaya kadar götür" deniyor, sebep söylenmiyor.
- "Sen bul" denen işlerde turuncu halka doğru parçayı zaten gösteriyor.

## Montaj 5 bulgularının 6 ve 7'ye etkisi (hesap)
| Bulgu | Etki |
|---|---|
| Kat burcunun altında geniş pul (1,2 mm) | Güç katının altı 174,5 yerine 175,7 mm. Elektronik katı da aynı kadar yükselir, iki kat arasındaki 0,5 mm değişmez |
| Sürücü 28 mm yüksekte | Üstü 142,9 mm. Elektronik katının altıyla arası 29 mm: çarpmaz, altta kablo payı kalır |
| Kayışın üstünde 0,8 mm | Bara tutucularının vida uçları akünün 2,5 mm üstünde. Kat itilirken M4 uçları kayıştan 5,6 mm uzak geçer. Dağıtım C kartının alt vidası sağ kayışa yatayda yaklaşık 0,4 mm: kayış kayarsa değer |

## Satın alma ve tasarım bulguları (dosyalarına dokunulmadı)
| Bulgu | Ne yapılmalı |
|---|---|
| CAD'de sonar tutucunun alt rayı boydan boya: sensör yandan sürülürken dört pin raya çarpar | Alt rayın giriş yarısı kesilsin. Simülasyon böyle çizdi; ekranda "bu alıştırmanın önerisi" diye yazıyor. Karar Ahmet'in |
| Sol ve sağ sonar tutucusu ayna parça; kayıt "aynı parçadan 2" diyor | Biri aynalanıp basılsın. Öteki ayna parçalar: omuz göbeği, S1 tamburu, dirsek çatalı, el, S1 kaset, göğüs ekranı çerçevesi |
| M2,5 burç: alışverişte 6 mm plastik, CAD'de 8 mm pirinç | 8 mm alınsın. 6 mm'de alt ve üst vida içeride çarpışır |
| Kart vidaları: altta M3×8, üstte M3×6 | İki boy da alınsın; ters takılırsa vidalar çarpışır ya da 1 mm tutar |
| Sigorta kutusu gerçekte 115 × 53 × 41 mm, delikleri ±52,3; CAD 105 × 60 × 35, ±47 | Kutu gelmeden panel kestirilmesin. Kulak 5 mm ise M4×20 gerekebilir |
| Ana anahtarın yeri, 10 mm geriye alınan sigorta kutusuyla çakışabilir | CAD'den denetlenecek |
| Ön şarj kartının deliği kablaj modeliyle CAD'de 5 mm farklı | Biri düzeltilsin |
| XL4016 (C) kartının yönü kayıtta yok | "IN solda" bu alıştırmanın önerisi |
| Kayıt B6a servo çıkışlarını direğe, kablaj 7 öne baktırıyor | Simülasyon kablaj 7'ye uydu |
| Isıl somun sayısı kaynaklarda 168, 149 ve 109 | Sayım parça listesinden yeniden yapılsın |
| Alışverişte yok: M3×35, geniş M5 pul Ø15 (8), 20 mm M3 uzatma burcu (8), M3×10 bombe başlı (4); bara saplaması fiyat bekliyor | Listeye eklensin. Listedeki M3×14 yerine geçmez: dibe dayanır, ısıl somunu söker |
| Akü ve alt kat kabloları güç katının 14 mm yarıklarından yukarı çıkıyor; pabuç ve fişin geçtiği doğrulanmadı. Panel inince akünün kutuplarına üstten ulaşılmaz | Parça gelince denensin; kutup kablosunun ne zaman takılacağı kayda yazılsın |
| Bara tutucularında “TOPRAK / ARTI” yazısı CAD'de yok | Kalemle yazılıyor (montaj 0); istenirse CAD'e kabartma |
| HC-SR04'ün arkasındaki lehim uçlarına 1,4 mm yer var | Sensör gelince ölçülsün |

## Karar bekleyen (dokunulmadı)
1. **Kablaj 17 / montaj 11.** İlk enerji hâlâ etekten önce. 6 ve 7'ye etkisi: iki bölüm de sigortaları boş, aküyü ayrık bırakıyor; sıra hangisi seçilirse seçilsin metinleri değişmez.
2. **Kablaj 4'teki "8 mm burç".** Sürücü 28 mm yüksekte. Etkisi: sürücüden çıkan teller 20 mm yukarıdan başlar; elektronik katının altında 29 mm kalır.
3. **Sonar tutucunun alt rayı** (yukarıda).

## Denenmedi
Ahmet ya da öğrenci denemesi, gerçek ekran kartı ve tarayıcı penceresi, dokunmatik ekran, sesin kulakla dinlenmesi. Görünen tarayıcı başsız Edge.
