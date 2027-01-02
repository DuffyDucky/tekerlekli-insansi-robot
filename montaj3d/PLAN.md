---
title: Lale montaj simülasyonu — plan
updated: 2026-12-22
---
# Lale montaj simülasyonu — plan

**Durum:** 22.12.2026 14:41 Ahmet: "montaja başla"; ilk örnek (48 iş) kuruldu, iki denetim ve Echo denemesi yapıldı (son yapı 22:40), Ahmet'in denemesini bekliyor. Açık: motor cıvatası boyu gerçek motorda ölçülecek, 150 mm motor kablosu x 80 / z 36 deliğine yetişmiyor. Tasarım: `Robot/montaj3d/TASARIM.md`. Kardeş iş: [[Kablaj-simulasyonu-plan]].

## Ahmet'in sözü (22.12.2026)
- "bizim kablaj rehberinin montaj rehberi versiyonunu da yapalım mı ?"
- 10:49: "yapmaya başlama planlamasını falan yap birazdan kapıcam pcyi çünkü"

Aşağıdaki kararlar Echo'nun önerisidir; Ahmet henüz tek tek onaylamadı.

## Ne olacak
Kablaj simülasyonunun mekanik kardeşi: parçayı tut, yerine oturt, cıvatayı tak, alyanla sık, kontrol et. Yanlış sırada alet gerçekten sığmaz ve nedeni söylenir.
- Hedef kablajla aynı: tezgâh yanındaki bilgisayar, Edge, çift tıkla açılan tek dosya, internetsiz.
- Yer: `Robot/montaj3d/`. Eski `Robot/rehber/` silinmez; sıra, alet ve kontrol metni için kaynak olur, arayüzü kullanılmaz.
- Deneyim ilkeleri `Robot/kablaj3d/TASARIM.md` § 2 ile aynı (yaptırır, ekranda tek iş, neyin ne olduğu belli, yanlışa izin var).

## Elde ne var
| Kaynak | Ne verir | Eksiği |
|---|---|---|
| `kablaj3d/src` | adım motoru, sahne, kamera, ses, arayüz, tornavida, `jgb37` motor modeli | cıvata, pul, somun, alyan, anahtar hareketi yok |
| `rehber/veri/rehber-veri.json` | hazırlık + 48 adım + servis kapakları; parça, cıvata, alet, kontrol | 21.11 tarihli; omni teker ve yeni kafa ekranı yok |
| `planlama/adim4/M6-montaj-sirasi.md` | sıra yanlışsa hangi cıvataya kaç mm kaldığı | 125 cm robotun ölçümü; K56 / K57 sonrası sıra rehberde |
| `Documents/Lale-film/kaynak/model` | 1.277 parçanın ağı (977'si bağlantı elemanı, 133 ayrı kod) | ana montaj omni ve ekran için yenilenmedi |

## İlk örnek: arka sağ tahrik (eski adımlar 6, 7, 8; yalnız bir motor)
Neden bu: kablaj örneğindeki motorun aynısı, sıra tuzağı gerçek, arka teker omni değişikliğinden etkilenmiyor.

Taslak akış (yaklaşık 20 kısa hareket):
1. **Tanış:** braket, motor, kaplin, teker, cıvatalar, iki alyan (2,5 ve 3), 7 mm anahtar. M3×6 ile M4×16 yan yana, farkı gözle görülür.
2. **Braket → alt plaka:** braketi delikle hizala; 2 × M4×16 + pul alttan, naylon somun üstten. Anahtar somunu tutar, alyan 3 sıkar. Önce ikisi de elle, sonra sıkma.
3. **Motor → braket:** mil 7 mm kaçık; doğru yöne çevir, kablo çıkışı robotun içine baksın. 4 × M3×6, çapraz sırayla, alyan 2,5.
4. **Kaplin → mil:** set vidası milin düz yüzüne gelecek; yanlış açıda sıkılırsa kaplin döner ve gösterilir.
5. **Teker → kaplin:** altıgeni hizala, M4×16 + pul, alyan 3.
6. **Kontrol:** tekeri elle çevir (yalpa, sürtme), braketi oynat, tellerin yeri.

**Sıra tuzağı denenebilir:** motor önce takılırsa braket cıvatasına 3,2 mm, teker önce takılırsa motor cıvatasına 11,5 mm kalır (M6 ölçümü). Kullanıcı deneyebilir, alyan sığmaz, geri alır.

**Tekrar kuralı:** her cıvata türünün ilki ayrıntılı, aynıları tek hareketle. Tekrar gerçek robotta kaç tane olduğunu yine söyler.

## Planlarken bulunan uyuşmazlıklar (kayıt ve CAD değişmedi)
Dayanak: `tasarim/freecad/taban/taban_lib.py` ile `kablaj3d/referans/parcalar.md` § 2'deki satıcı çizimi. Gerçek parça ölçülmedi.
1. **M3×6 dibe vurabilir.** Satıcı çiziminde motorun M3 deliği 3,5 mm derin, CAD 6 mm varsaymış. CAD'deki braket 1,5 mm: cıvata 4,5 mm girmek ister, 1 mm fazla. Braket sıkışmaz, zorlanırsa diş bozulur. Muhtemel çözüm: M3×5 + bir pul (3,0 mm diş, 0,5 mm pay); braketin kalınlığı ve delik ölçülünce kesinleşir. (Düzeltme 14:45: ilk yazılan "M3×5 ya da 1 mm pul" deliğin tam dibine değiyordu, pay bırakmıyordu.) 4 motorda 16 cıvata.
2. **Kaplin göbeğe çarpıyor.** Mil göbeği satıcıda Ø12 × 6 mm, CAD'de 2 mm. CAD kaplini motor yüzünden 3,5 mm sonra başlatıyor; gerçekte 6 mm'den önce başlayamaz. Kaplin ve teker en az 2,5 mm dışarı kayar. **Ön omni göbek adaptörü de bu ölçüye bağlı** (`arayuz.py` `kaplin_ucu_x`): motor ölçülmeden basılmaz.
3. **Eski rehberde bayat metin.** B2a "çekiç somun" ve yalnız alyan diyor; güncel parça listesi naylon somun, yani 7 mm anahtar da gerekir. "Teker ekseni x ±178" yazıyor; güncel CAD'de arka teker ±216.
4. **Bilinmeyen:** arka tekerin 12 mm altıgen göbeği satıcı sayfasında yazmıyor; braketin delik düzeni motora uyuyor mu, parça gelince bakılacak.

Simülasyonda satıcı ölçüsü kullanılır; 1, 2 ve 4 "parça gelince ölç" kontrolü olarak sorulur.

## Teknik kararlar
- `montaj3d` ortak dosyaları `kablaj3d/src` içinden okur, onları değiştirmez (kablaj onay bekliyor). İki örnek de onaylanınca ortak kısım ayrı klasöre alınır.
- Parça listesi ve adet elle yazılmaz; `rehber-veri.json` ve CAD ağından okunur, uyuşmazsa üretim durur. Yukarıdaki düzeltmeler ayrı ve görünür bir dosyada tutulur.
- Cıvata, pul, somun, alyan ve anahtar tek modelden ölçüyle üretilir; 977 ayrı model yok.
- Alet sığma kuralı tahmin değil: alyan ve anahtarın süpürdüğü hacim, takılı parçalarla karşılaştırılır.
- Tork değeri kaynağı olmadan yazılmaz; "elle sık, sonra çeyrek tur" gibi sözler öneri diye işaretlenir.

## Bitti ölçütü (ilk örnek)
Baştan sona gerçek fareyle biter, konsol hatası yok · adet ve cıvata boyu kayıtla aynı · her yanlış sıra ve yanlış cıvata yakalanıp sebebi söylenir · projeyi bilmeyen bir göz her adımda ne yapacağını anlar · son söz Ahmet'in.

## Sonrası (ilk örnek onaylanırsa)
| Blok | Adımlar | Not |
|---|---|---|
| 1 | A1–A3 iskelet, B1a–B1 alt plaka | CAD değişikliği beklemiyor |
| 2 | B2 öbür tekerler, B3–B7 taban (C0 etek braketleri dahil) | ön omni: teker ve motor ölçülünce |
| 3 | K1 kablolama kapısı | kablaj simülasyonuna geçiş |
| 4 | C1, D1a–D1 braketler ve omuz gövdesi | |
| 5 | G0–G4, H0a–H1 kollar | bir kol ayrıntılı, öbürü ayna; robota kabuktan sonra takılır |
| 6 | E1a–E4 kafa, K2 | yeni ekran ve mikrofon CAD'e girince |
| 7 | F1–F5 kabuk | Ahmet, 10.11: "neyi nereye monte ediliyor pek anlaşılmıyor"; hedef yeri gösterme ayrıca tasarlanacak |

Bloklar yapım sırasıdır; robottaki montaj sırası eski rehberdeki numaralardır.

## Parçalar gelince ölçülecekler (kablaj fotoğraflarına ek)
Motor: M3 delik derinliği, mil göbeğinin boyu, milin düz kısmı · braket: sac kalınlığı, delik düzeni, flanş delikleri · kaplin: boy, mil deliğinin derinliği, set vidasının yeri · arka teker: altıgen göbek ve derinliği.

## Sıradaki adım
Ahmet "başla" deyince: `montaj3d/TASARIM.md`, ardından ilk örnek (yapan ajan Opus; ayrı ajanla teknik ve acemi denetimi). Kablajın ilk örneği yaklaşık 7 saat sürdü; altyapı hazır olduğu için bunun daha kısa sürmesi beklenir.

---

# BÜTÜN REHBER PLANI (onay: Ahmet, 23.12.2026)

**Güncel plan budur;** yukarıdaki "Sonrası" tablosunun yerine geçer.

### Bağlam
İki simülasyon ayrı ayrı yürüyor. **Montaj** (`Robot/montaj3d`): 3 bölüm hazır (İskelet, Alt plaka, Arka sağ tahrik). **Kablaj** (`Robot/kablaj3d`): 18 dersin 2'si hazır. Kablajın bütün planı vardı, montajın yalnız kaba blok listesi vardı.
Gerçek robotta ikisi iç içe: alt kattaki kartlar takılmadan kablo bağlanmaz, kabuk kapanınca da kabloya ulaşılmaz. Bu plan kalan montajı bölümlere ayırır ve iki işi tek yapım sırasına koyar.

**"Bütün rehber" sözünü montaj + kablaj diye anladım.** Yalnız montajı kastettiysen kablaj bloklarını (2, 4, 6, 8, 11, 13) atlarız, gerisi aynı kalır.

### Montajın bölümleri: 17 bölüm, 14'ü yapılacak
Kaynak: `rehber/veri/rehber-veri.json` (50 adım). Kalan işte yaklaşık 470 vida ve cıvata var.

| Bölüm | Eski adımlar | Yeni öğrettiği / asıl tuzak |
|---|---|---|
| 0 Hazırlık | 0 | Isıl gömme somunu havyayla basmak, parçaları ayırmak |
| 1–3 ✅ İskelet, Alt plaka, Arka sağ tahrik | A1–B1, B2'nin biri | |
| 4 Öbür üç tahrik | B2a, B2b, B2 | Sol taraf ayna; önde omni teker ve göbek parçası |
| 5 Alt kat | B3, B4, C0 | Kartlar, akü, kat burçları. **Etek braketleri katlardan önce**, sonra 30 mm yer kalır |
| 6 Güç katı | B5a, B5 | Sigorta kutusu, röle, iki bara; kat burçlara iner |
| 7 Elektronik katı ve sonarlar | B6a, B6, B7 | Kart burçları, katın çentiği, sonar yönü |
| 8 Gövde braketleri ve omuzlar | C1, D1a–D1 | Perçin somun, rulman bastırma, servoyu ortalayıp horn takma |
| 9 Boyun | E1a–E2 | Sıra zinciri: horn → mil → çatal → eğme servosu |
| 10 Kafa | E3a, E3, E4 | Önce iskelet, sonra kabuk. **CAD eski ekranı gösteriyor** |
| 11 Etek | F1 | Kabuk bantları, acil stop, ana anahtar |
| 12 Gövde bantları | F2 | Aşağıdan yukarı bindirme |
| 13 Göğüs ve omuz bantları | F3, F4 | Göğüs ekranı. Omuz bandı kollardan önce |
| 14 Omuz eklemi | G0–G4 | Göbek servodan önce; kablo kaseti önden girer |
| 15 Dirsek ve el | H0a–H0f | Her parça bir öncekinin vidasını kapatır |
| 16 Kolu takma ve kapaklar | H1, F5 | Kapaklar deneme bittikten sonra |

- Sağ ve sol aynıysa biri ayrıntılı, öbürü hızlı yapılır. Ayna tuzakları (yanlış yandaki parça) hızlandırılmaz.
- **Kabuk (11–13) ayrı tasarlanır.** Sözün: "neyi nereye monte ediliyor pek anlaşılmıyor". Bandın yeri robotun üstünde saydam görünecek, elindeki bant aynı renkte olacak, dikiş ve vida delikleri numaralanacak. Önce bir bantla denenir, sonra çoğaltılır.

### Gerçek robotu kurma sırası
1. Hazırlık + kablaj 5, 6 (tezgâhta ayar ve kart yapımı)
2. Montaj 1–4 → 5 + kablaj 1–4'ün alt uçları
3. Montaj 6 + kablaj 10'un tezgâh kısmı → montaj 7 + kablaj 7 → kablaj 8, 9, 1–3'ün üst uçları, 10, 11
4. Montaj 8, 9, 10 + kablaj 12, 13, 14 → **kablaj 17: ilk enerji, kabuk kapanmadan** (karar 25.12, Ahmet: "Geçici dışarıda": etek daha yok, acil stop ve ana anahtar ilk deneme için geçici olarak dışarıda bağlanır; montaj 11'de eteğe taşınır, taşıyınca ikisi yeniden sınanır)
   - **İlk şarj** (karar 28.12): kablaj 17'den sonra, montaj 11'in arka sol bandından önce. Sonra GİRİŞ saplamasına el girmiyor. Adımları kablaj 8'in bitiş kartında. Şarj girişinin (XT60) hangi bantta duracağı daha belli değil
5. Kablaj 15'in birinci günü (kabloların alt uçları, etek takılmadan) → montaj 11 (arka sol banda kadar) → **ilk şarj** → montaj 11'in arka solu → montaj 12, 13 + kablaj 15'in ekran günü → montaj 14–16 + kablaj 16 → kablaj 15'in kapak günü → kablaj 18 → kapaklar
   - **Kol uzatmalarının kesim boyu** (31.12, montaj 16 denetiminden; `referans/kol.md` § 1 madde 6): dirsek ve bilek uzatması (S03, S04, S07, S08; kol başına 2, toplam 4) kayıttaki **1856 mm + 80 mm ek payı = 1936 mm** kesilir. Bu dört kabloyu kesen ya da ekleyen kablaj dersi bu boyu versin. 80 mm öneri, elle denenmedi; CAD ve kablo kaydı değişmedi. Hazır kablo 100 cm: iki parça eklenince 2000 mm, ek yerine ≈ 60 mm kalır
   - **Sıra boşluğu çözüldü** (01.01): kablaj 16 üç güne bölündü. Birinci gün kablaj 14 ile aynı gün, montaj 13’ten önce: sekiz uzatma kesilir, eklenir, döşenir. Kol ekleri montaj 14 ve 16’nın içinde yapılır. Canlıda

**Yeni başlangıç sayfası:** `Robot/rehber3d/index.html`. Bu sırayı liste olarak gösterir, tıklayınca ilgili bölümü ya da dersi açar, bitenleri işaretler. İki simülasyonun motoru birleştirilmez: ikisi de onaylı, birleştirmek ikisini de bozabilir.

### Yapım blokları
Her blok sonunda deneyebileceğin bir şey çıkar. Montaj ve kablaj sırayla gider, aynı anda yapılmaz.

| Blok | İçerik |
|---|---|
| 1 ✅ | Montaj 1, 2: **senin denemeni bekliyor** |
| 2 ✅ | Kablaj A: kalıplar, robot haritası, ders 3 ve 4: **canlıda** (24.12) |
| 3 ✅ | Montaj 4, 5 + başlangıç sayfası: **canlıda** (25.12, Ahmet denemedi) |
| 4 ✅ | Kablaj B: ders 5, 6, 7: **canlıda** (25.12, Ahmet denedi) |
| 5 ✅ | Montaj 0, 6, 7: **canlıda** (25.12, Ahmet denemedi) |
| 6 ✅ | Kablaj C: ders 8, 9 (akü ve ana hat): **canlıda** (26.12) |
| 7 ✅ | Montaj 8, 9: **canlıda** (26.12) |
| 8 ✅ | Kablaj D: ders 10, 11: **canlıda** (26.12) |
| 9 ✅ | Montaj 11, 12, 13 (etek, gövde, göğüs ve omuz): **canlıda** (31.12, proje sorumlusu daha denemedi). Yedek: `yedek-blok11-oncesi`. 14–16 ile düzeltilecek iki görüntü kusuru `gunluk.md`'de |
| 10 ✅ | Montaj 14, 15, 16 (omuz eklemi, dirsek ve el, kolu takma ve kapaklar): **canlıda** (01.01, proje sorumlusu daha denemedi). Yedek: `yedek-blok12-oncesi`. Bilinen kusurlar `gunluk.md`'de |
| 11 ✅ | Kablaj F: ders 14, 15: **canlıda** (28.12). Yedek: `kablaj3d/yedek-blokF-oncesi` |
| 12 | Montaj 10 (kafa) |
| 13 | Kablaj E, G ve H. Ders 16: **canlıda** (01.01, montaj 14’ün yeni sırasıyla birlikte; yedekler `kablaj3d/yedek-blokG-oncesi`, `yedek-blok14-oncesi`). Ders 17 (ilk enerji): **canlıda** (02.01; `kablaj3d/referans/blokH-gercekler.md`, `blokH-taslak.md`; yedekler `kablaj3d/yedek-blokH-oncesi`, `rehber3d/yedek-blokH-oncesi`). Robotta hiçbir adımı denenmedi; 7. işten sonrası `blokH-yazilim-ihtiyaci.md` bitmeden yapılamaz. Kalan: 12, 13 (kafa), 18 |
| 14 | Kapanış: baştan sona geçiş, yazdırılabilir liste, gerçek bir acemiyle deneme |

Kafa bilerek sona kaldı: ekran ve mikrofon değişti ama CAD'e girmedi. 12. bloktan önce kafa CAD'i güncellenmeli. O ayrı bir iş, başlamadan sana sorarım.

**Süre (tahmin):** Son blokta 2 bölüm denetim ve düzeltmeyle yaklaşık 7–8 saat sürdü. Buna göre kalan 14 montaj bölümü ≈ 55–85 saat, kablaj ≈ 65–130 saat (kendi planındaki tahmin). Toplam **≈ 120–215 saat** bilgisayar başı çalışma; kullanım sınırı beklemeleri ve kafa CAD'i dahil değil.

### Her blok nasıl yapılır
1. **Gerçeği topla:** ürün ölçüsü ve üreticinin montaj sırası, kaynaklı `referans/<bölüm>.md`. Teknik denetimin yakaladığı somun hatası bu adımda aranmalıydı: her parça için "bırakınca yerinde durur mu, el ve alet sığar mı" sorulur.
2. **Yap:** tek Opus ajan, blok başına en çok 2–3 bölüm.
3. **Echo dener** → bağımsız teknik ve acemi denetçi → tek düzeltme turu → düzeltilen yerlere bağımsız ikinci bakış (blok 1'de yapılmadı).
4. **Canlıya koy, Edge'de aç.** Sen "devam" deyince yerel commit (`lale-duzeltme` dalı). Push için ayrıca sorarım.

### Değişecek ve kullanılacak dosyalar
- `montaj3d/src/bolumler/<bölüm>*.js` (yeni), `dizin.js` (kayıt), `kaliplar.js` (yeni kalıplar: ısıl gömme, perçin somun, servo + horn, rulman, kontra somun, kabuk bandı, bara saplaması).
- Hazır olanı kullan: `makine.js`, `kabuk.js`, `ortak-etk.js`, `ortak-dunya.js`, `ortak-sayfa.js`. Kart modelleri `kablaj3d/src/modeller/` içinden okunur (`bts7960`, `xl4016`, `esp32`, `bara`, `arayuz-karti`).
- Sıra ve alet tuzakları: `rehber-veri.json` + `planlama/adim4/M6-montaj-sirasi.md`. M6 tablosu 125 cm'lik eski robotun ölçümü; çelişirse güncel rehber ve CAD geçerli.
- Kablaj blokları: vault'taki `Kablaj-simulasyonu-plan.md` aynen geçerli; yalnız blok sırası bu plana uyar.
- Onaydan sonra ilk iş: bu planı `montaj3d/PLAN.md` ve kablaj planına işlemek. CAD, `kablolar.json` ve `maliyet.json` değişmez.

### Parça gelmeden kesinleşmeyecekler
Simülasyonda satıcı ölçüsü kullanılır, "parça gelince bak" diye işaretlenir.
- **Bölüm 4:** motorun M3 delik derinliği ve mil göbeği; omni göbek parçası ölçülmeden basılmaz.
- **İskelet:** gizli köşe 45'lik profil için; önce 1 tane alıp dene.
- **Kablaj (blok 6'dan önce):** ana anahtar saplaması (M5 / 3/8"), XT60 cinsiyetleri, şarj sigortası, B− ile şase bağlantısı. **Cevaplandı (25.12):** `kablaj3d/sinama/blok6-elektrik-onerisi.md`, başındaki "Yönetim kararı"; ders 8 ve 9 enerjisiz biter, ilk enerji ders 17'de kalır.
- **Kafa:** CAD'de iki yanda sıfır boşluk var, gerçek baskıda denenmedi.

### Doğrulama (her blok)
- `sinama/mantik-*.mjs`: her durumdan sona yol var, yanlış iş sebebiyle reddediliyor, adet ve boy kayıtla aynı.
- `sinama/bozma-bolum.mjs`: bilerek bozulan kaynağın tamamı yakalanıyor (yön, boy ve güvenlik sözleri dahil).
- `sinama/tur-bolum.mjs`: gerçek fareyle 1280×720 ve 1870×861; ayrıca klavye, tuzak, acemi ve durum kipleri. Konsol hatası 0. Eski bölümler de yeniden koşar.
- Sessiz başsız Edge, aynı anda bir tane; ağır işten önce işlemci sınırı denetlenir.
- Başlangıç sayfası `file://` ile açılıp her bağlantının doğru bölüme gittiği ve bitenleri okuyabildiği denenir.
- Son söz senin: denemen olmadan aynı kalıp sonraki montaj bloğunda çoğaltılmaz.
