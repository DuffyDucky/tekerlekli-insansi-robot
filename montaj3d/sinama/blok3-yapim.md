# Blok 3: Öbür üç tekerlek (4), Alt kat (5) ve kurma sırası sayfası (25.12.2026)

**Dayanak:** Ahmet 25.12 06:58'de "devam et" dedi. İskelet ve Alt plaka için deneme notu yok; onay sayılmaz.

**Hiçbir şey canlıya konmadı.** Aday: `montaj3d/sinama/blok3-aday/index.html`, md5 `be30a549635bd86434a93c47b6c3127e`. Kurma sırası: `rehber3d/index.html`, md5 `c43d7d09d267ffd5fdb4eca9d093204d` (25.12 09:55'te kablaj 5–7 açıldı; öncesi `0ea68e87…`).
Canlı dosyalar işten önce ve sonra aynı: `montaj3d/index.html` `0499caab87f7e49c6aadc8d07d7a8585`, `kablaj3d/index.html` `ee1b8fd345d37bcd7eaefc65cbbe2c9a`. Blok 3 arasında ayrı işle kablaj canlısı `edaf9ba7…` oldu (ders 5–7).

## Ne yapıldı
| Parça | İçerik |
|---|---|
| Montaj 4 | 44 iş. Omni + göbek parçası, ön sağ ayrıntılı, robotu çevirme, arka sol ayna tuzaklarıyla, ön sol hızlı, ayağa kaldırma. Braket ve motorun duruşu hiçbir köşede hızlandırılmaz |
| Montaj 5 | 31 iş. Takoz, uzatma burcu, iki sürücü, üç güç kartı, kayış ve akü, altı etek braketi (katlardan önce), sekiz kat burcu. Kartların yeri ve yönü hep sorulur |
| Kurma sırası | 42 satır, 5 grup. Tıklayınca canlı sayfanın ilgili bölümü açılır, biten işaretlenir. Hazır olan 10 alıştırma (montaj 1–3, kablaj 1–7); ötekiler "Hazır değil" |
| 3. bölüm | Yalnız bitiş ekranı: "Sıradaki bölüm: Öbür üç tekerlek" düğmesi ve iki cümle (`src/bolumler/arka-sag.js`, `src/metin.js`). Kaydı ve işleri değişmedi |

Canlıya alınca: aday `montaj3d/index.html` olur, sonra `rehber3d/index.html` başındaki `CANLIDA` listesine `obur-uc`, `alt-kat` eklenir (kablaj 5–7 25.12'de eklendi). Başka satır değişmez; bu hâli kopyada denendi.

Referanslar: `referans/tahrik-diger.md`, `referans/alt-kat.md`. Denetimler: `blok3-denetim-teknik.md`, `blok3-denetim-acemi.md`, ikinci bakış `blok3-denetim-2.md` (üçü de ayrı Opus ajanı).

## Sınama
Hepsi bu adayda (`be30a549…`), 25.12 09:31–09:40 ve 09:48–10:47. Tek başsız Edge, gerçek fare ve klavye olayları. Sayılar: geçen / kalan.

| Koşu | Montaj 4 | Montaj 5 | İskelet | Alt plaka | Arka sağ |
|---|---|---|---|---|---|
| Fare turu 1280×720 | 54 / 0 | 41 / 0 | 65 / 0 | 53 / 0 | 57 / 1 (a) |
| Fare turu 1920×1080 | 54 / 0 | 41 / 0 | – | – | – |
| Klavye 1280×720 | 48 / 0 | 35 / 0 | 59 / 0 | 47 / 0 | 57 / 0 |
| Klavye 1920×1080 | 48 / 0 | 35 / 0 | – | – | – |
| Tuzaklar | 27 / 0 | 37 / 0 (b) | 60 / 0 | 39 / 0 | uyarılar beklendiği gibi, hata 0 (c) |
| Durum (geri al, kayıt, boşta çizim) | 31 / 0 | 31 / 0 | 27 / 0 | 27 / 0 | 27 / 0 |
| Acemi | 152 / 0 | 120 / 0 | 293 / 0 | 132 / 0 | hata 0 (c) |
| Mantık (son kaynak) | 840.774 / 0 | 537.643 / 0 | 1.459.036 / 0 | 1.031.392 / 0 | 1164 / 0 |
| Bozma yakalama | 46 / 46 | 65 / 65 | 76 / 76 (d) | 83 / 83 (d) | 76 / 76 (d) |

Sayfa hatası ve konsol hatası bütün kiplerde 0.
- (a) M3 cıvataların tutulacak yeri %11 görünüyor, sınır %12. Canlı sayfada aynı kip aynı üç satırla kalıyor: eskiden beri var, bu işten gelmiyor. Bölümün bütün işleri yine yürüyor.
- (b) İlk koşu 36 / 1'di: sınama "yanarlar" arıyordu, ekrandaki söz "yanabilirler". Kalıp düzeltildi, sayfa değişmedi.
- (c) Eski bölümün kendi sınaması geçen / kalan saymaz. Tuzak kipinde 104 ses uyarısı (tarayıcı tıklama olmadan sesi açmıyor) yazıyor; canlıda da aynı 104.
- (d) Biraz önceki kaynakta koştu. Sonra bu bölümlerin iş ve kuralları değişmedi; ortak dosyalarda yalnız iki bitiş sözü ve küçük ekran düzeltmeleri var.

**Eski kayıt:** canlı sayfada üç eski bölümde bırakılan kayıt (ilk işler, orta, bitmiş) adayda aynı durumla sürüyor, 20 / 0.
Ham çıktı ve koşu betikleri: `sinama/blok3-arac/`.
**Dünya sınaması** 12.856 / 0, tanımsız ad 0.

**Kurma sırası sayfası** (kablaj 5–7 açık, `file://`): mantık 440 / 0. Tarayıcı 1280×720 (iki kez), 1920×1080 ve 420×800: her koşu 144 / 0, 14 bağlantı, konsol 0. Canlı olan her satır gerçek fareyle açıldı, doğru bölüme gitti, yarım ve bitti işareti göründü; klavyeyle ilk bağlantı açıldı.
Yolda sınamanın iki kusuru düzeldi, sayfa değişmedi: ilk klavye bağlantısını hep İskelet sanıyordu (artık listenin başı kablaj 5); kablajda adımı dünyayı kurmadan atlatıyordu, bu da kablaj 6'da bir kez konsol hatası verdi. Koda bakıldı: gerçek yollar (iş bitince, Geri al, kayıttan devam) dünyayı aynı anda kuruyor ya da etkileşim kilitli; hata oradan çıkmaz.

## Denetimlerden sonra
- Teknik: 1 kritik, 12 önemli, 8 küçük. Kritik olan (robot takozda yatarken "takozları önce al") düzeldi. Acemi: 8 önemli, 24 küçük; 75 işin 75'i bitti.
- İkinci bakış 41 düzeldi, 5 yarım, 6 yeni kusur dedi. Yeni kusurların altısı da düzeltildi ve görüntüsüne bakıldı; onlara bağımsız üçüncü bakış yapılmadı.

## Satın alma ve tasarım bulguları (dosyalarına dokunulmadı)
| Bulgu | Ne yapılmalı |
|---|---|
| M3×35 cıvata (6) alışveriş listesinde yok; M3×5 kayıtta yok | Omni gelince iki sacın arası ölçülsün, boy sonra alınsın |
| Kat burcu 9,2 mm, kanal ağzı 10,2 mm: burç kanala batar | Geniş M5 pul, dışı 15 mm, 8 adet. Listede yok |
| BTS7960 soğutucusu altta, yaklaşık 22 mm (tahmin); 8 mm burç yetmez | 20 mm dişi-erkek M3 uzatma burcu, 8 adet, erkek ucu en çok 5 mm. Listede yok. Önce soğutucu ölçülsün |
| Akü kayışı tek başına yetmez (çevre 536, kayış 400 mm) | İkişer eklenir, 4 adet yeter. Üst kata iki katla yaklaşık 0,8 mm kalır: kayış 2 mm'den ince olmalı |
| XL4016 delikleri: CAD 58 × 26, kart ve fotoğraf yaklaşık 55–56 × 34–35 mm | Kart gelmeden plaka kestirilmesin |
| B ve ÇEVRE kartının ray dibindeki birer vidası | Alyanın uzun ucu gerekir |
| CAD'de ön sağ ve arka sol motor takılamaz yönde; kayıt hâlâ 4 lastik ve "çekiç somun M4" diyor | CAD ve kayıt düzeltilecek |
| Arkadaki kablo deliği kısa motor kablosuna uzak | Arka kablolar plakanın yan kenarından alınır, kablajda uzatılır |

## Karar bekleyen
1. **İlk enerjinin yeri.** Plan kablaj 17'yi etekten (montaj 11) önceye koyuyor; kayıtta acil stop ve ana anahtar eteğe takılıyor ve uçları köprülenmiyor. Bu sırayla enerji verilemez. Sayfaya yalnız "bağlı değilse enerji verme" notu kondu. Karar Ahmet'in.
2. **Kablaj 4'ün üst uçları.** Sayfada 3. gruba "Aynı ders, bu kez üst kattaki uçlar" satırı eklendi; `PLAN.md` hâlâ "1–3'ün üst uçları" diyor.
3. **Kablaj 4 ile çelişki.** Ders "8 mm burç" diyor, montaj 5 sürücüyü 28 mm'ye kaldırıyor. Kablajda "güç kartı 8, sürücü 28 mm" diye ayrılmalı (`kablaj3d/src` bu işte kapalıydı).

## Denenmedi
Ahmet ya da öğrenci denemesi, gerçek ekran kartı ve gerçek tarayıcı penceresi, dokunmatik ekran, sesin kulakla dinlenmesi. Görünen tarayıcı başsız Edge. Kurma sırasında kablaj derslerinin "bitti" durumu sınamada ders sona atlatılarak üretildi, dersler baştan sona oynanmadı.

## Kalan kusurlar
- Alyan renkleri bölümden bölüme değişiyor (turuncu: 3. ve 4. bölümde 3 mm, 1., 2. ve 5. bölümde 5 mm). Onaylı bölümlerden geliyor, yazı hep boyu söylüyor.
- Parça hedeften uzağa bırakılınca yalnız "Mavi halkaya kadar götür" çıkıyor.
- Arka sol kabloda "Motor kablosu" yazısı oku biraz örtüyor; "yeşil klemens" yazısı kısa süreli bildirimin altında kalabiliyor.
- "Yerde yap" denen son denemede zemin masa gibi görünüyor.
- 5. bölümün sonunda kurma sırasına ya da kablaja giden düğme yok.
- Soğutucu boyu, kayış kalınlığı, akü kutbunun oyuğu, omninin cıvata yeri ve kaplin set vidası tahmin ya da kaynaksız: ekranda "parça gelince bak / ölç" yazıyor.
