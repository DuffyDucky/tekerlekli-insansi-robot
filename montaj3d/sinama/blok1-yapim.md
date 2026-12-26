# Blok 1: İskelet ve Alt plaka bölümleri (BÖLÜM ajanı, 23.12.2026)

Canlı `index.html` = son yapı, md5 `e25bd4723a0c6139e8b2a5c10980f809` (2,11 MB). Aşağıdaki bütün sonuçlar bu md5'te ve aynı kaynakta alındı (23.12, 17:25–18:10). Önceki onaylı sayfa: `yedek-onay/index.html` (5afab79a…).

## İş listesi
| Bölüm | İş | Aşamalar (iş sayısı) |
|---|---|---|
| 1 İskelet | 55 (54 yeter: üç 190 ölçülünce dördüncüyü ölçmek gerekmez) + 20 sökme | Tanış 7, Gizli köşeler 10, Raylar 4, Kareye al 8, Direk 17, Travers 7, Kontrol 2 |
| 2 Alt plaka | 45; sökme işi yok, yanlışlar takılmadan geri çevrilir | Yönünü bul 2, Burçlar 21, Akü takozu 4, Somunlar 7, Oturt 2, Sık 6, Kontrol 3 |
| 3 Arka sağ tahrik | 48, değişmedi (`metin.js`, `sigma.js`, `olcu.js` bayt bayt aynı) | eskisi gibi |

Yeni dosyalar: `src/bolumler/`, `src/makine.js`, `src/kabuk.js`, `src/secim.js`, `src/dunya-temel.js`. Sınama: `sinama/ortak-mantik.mjs`, `mantik-iskelet.mjs`, `mantik-alt-plaka.mjs`, `bozma-bolum.mjs`, `tur-bolum.mjs`, `tanimsiz.cjs`.

## Sınama tablosu
Hepsi md5 `e25bd472…`. Tek kalan: 3. bölümün 1280×720 görünürlüğü.
| Sınama | 1 İskelet | 2 Alt plaka | 3 Arka sağ |
|---|---|---|---|
| Mantık | 60.000 durum, 0 kaldı, en uzun yol 54 | 5.000 durum, 0 kaldı, en uzun yol 45 | 1164 / 0 |
| Bozma | 38 / 38 | 42 / 42 | 76 / 76 |
| Güvenilir fare 1280×720 | 62 / 0, 54 iş | 53 / 0, 45 iş | 55 / **1 kaldı** (görünürlük), 48 iş |
| Güvenilir fare 1870×861 | 62 / 0 | 53 / 0 | 56 / 0 |
| Sanal harekete düşen iş, konsol, sayfa hatası | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 |
| Klavye (fare basışı 0) | 58 / 0 | 49 / 0 | 57 / 0 |
| Geri al, yenile, baştan, bölümler arası geçiş, boşta çizim | 27 / 0 | 27 / 0 | 27 / 0 |
| Tuzaklar | 54 / 0, sökme dahil | 33 / 0, sökme işi yok | eski tuzak ve acemi turu bitti, sayfa hatası 0 |
| Ortak | modeller 217 / 0 · tanımsız ad 0 · `file://` ile seçim ekranı ve üç bölüm açıldı · eski sayfanın kaydı aynı durumla okundu | | |

3. bölümün eski tuzak turunda 104 konsol satırı var, hepsi tarayıcının "ses için önce tıkla" uyarısı (başka satır 0).

## Hesaplanan sayılar
- **Plakanın yön tuzağı (CAD ağındaki 52 delikten):** plaka yarım tur dönünce 14 M6 deliğinin 14'ü, 8 braket deliğinin 8'i yine tutar; 20 kart, 2 takoz, 4 kablo, 4 kayış yuvasının hiçbiri tutmaz. Önü kayış yuvaları ve kart delikleri söyler. **Yalnız ters yüz çevrilirse (sağ-sol) bütün delikler tutar:** plaka sağ-sol simetrik, farkı burçların hangi yüzde kaldığı söyler. Metin buna göre yazıldı.
- M6×14: ucu kanalda 11 mm, dişe 8,1 mm, dibe 1,95 mm kalır. M6×16 (iskeletten kalan) dibe dayanır (−0,05): plakayı sıkmaz.
- Burç: alttan 3 + üstten 4,4 mm vida, 8 mm'lik burca sığar; alttan M3×8 takılırsa 5 + 4,4 çarpışır. Takozda M3×8 5 mm, M3×6 3 mm diş tutar.
- Geniş köşede M6×16 somunda 4,5 mm diş verir (ayak kalınlığı ≈ 7 ± 1, ölçülmedi). Çerçeve 270 × 500, köşegen 568,2 mm. Plaka iki yanda 38 mm taşar.
- Köşelerin uzun raya girişinde 24 sıradan 16'sı kapanır: iki uçtaki önce girerse ortadakine yol kalmaz.

## Kararlar
- Gizli köşe uzun rayın ucundan sürülür, ara ray kısa ayağa geçer; ara ray sırası serbest. Sol ray dört köşesiyle üç ara raya birden girer.
- Set vida M8 + 4 mm alyan, boy yazılmadı. Gönye konmadı, diklik teraziyle iki yönden. Boyun somunları iş değil, bitiş notu.
- Son köşegen ölçümü direkten önceye alındı: direk dikilince metre oradan geçmez.
- Klavyede sürme, itme ve çekme artık eksen boyunca ilerler (yalnız yeni bölümlerde). Klavye turu ayrıca ortak kabuğa taşırken 3. bölümde bozduğum Enter ile "Devam"ı buldu; düzeldi, `tanimsiz.cjs` bu tür hatayı artık arıyor.

## Kayıtla çelişkiler
- Liste 16 × M6×10 set vida diyor, köşenin deliği M8. Köşe 45'lik profil için, 40'lığa sığması belirsiz: bitişte "önce bir taneyle dene".
- Kanal dudağı 5,9 (CAD 4,3), geniş köşe deliği 9 (CAD 6,6): pul şart. Direk listede 1185,5, CAD'de 1115,5. Eski rehberdeki "somunu önceden diz" bu somun için yanlış.

## Tahminler
Kart kalınlığı 1,6; kaçık somun 3 mm, eğik direk 20 mm ve çarpık çerçeve (öğretmek için seçildi); set vida boyu ve ucu; T-somunun alt köşe yarıçapı ve tırtılı; geniş köşenin kaması; alet boyları; masa, sehpa, takozlar.

## Zayıf yanlar
- 3. bölümde 1280×720'de üç M3 cıvatası 32×32 pikselde %11 fark veriyor (ölçüt %12). **Eskiden de böyleydi:** onaylı yapıda (5afab79a…) aynı ölçü 11,13 / 10,55 / 11,33, yeni yapıda da 11,13 / 10,55 / 11,33; kamera yeri aynı. Kamera kenar paylarına göre sığıyor, %12 için ≈ %7 yaklaşmak o payları bozar; onaylı görünüm korundu.
- Alt plakada yanlışlar takılı kalmaz, sebebi söylenip geri çevrilir; dönük takıp kartlarda fark etmek yaşanmaz.
- 20 burcun 19'u tek tıkla takılır (iş sayısını tutmak için).
- Durum taraması sınırlı: iskelette 60.000, alt plakada 5.000 durum; kuyrukta bakılmamış durum kaldı.
- Geniş tarama bir açık buldu (cıvata sökülünce ikinci terazi yapılabiliyordu), düzeltildi ve bozması eklendi.

## Denenmeyenler
Eski ve yeni sayfada 3. bölümün bütün işlerinin kare kare görüntü kıyası (yalnız dört işte kamera ve piksel ölçüsü kıyaslandı). Gerçek parça, dokunmatik ekran, Chrome ve Firefox, görünür Edge penceresi, ekran okuyucu, 1280×720'den küçük ekran, ses. Kullanıcı denemesi yapılmadı.
