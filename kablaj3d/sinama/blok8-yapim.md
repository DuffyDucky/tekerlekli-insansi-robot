# Blok 8 yapımı: ders 10 "Panel çıkışları" ve ders 11 "Sonarlar" (26.12.2026, Echo)

**Canlıda** (26.12.2026 23:08): `index.html` = aday `sinama/blok8-aday/index.html` (on bir ders birlikte), md5 `faa012a0d06d4f00e443a61bb3310966`. Eskileri `kablaj3d/yedek-blok8-oncesi/` (`c77a5246…`) ve `rehber3d/yedek-blok8-oncesi/` (`2f3209be…`) içinde, kopya md5 ile doğrulandı. Başlangıç sayfasında ders 10 ve 11 açık (`ef513849…`).

| Canlıya alma sınaması | Sonuç |
|---|---|
| `sinama/canliya-alma.mjs` (eski sayfada bırakılan altı kayıt yenisinde sürüyor, on bir ders açılıyor, konsol) | 72 / 0 |
| `rehber3d/sinama.mjs mantik` | 655 / 0 |
| `rehber3d/sinama.mjs tarayici`, 1280×720 (26 bağlantı, yarım ve bitti işareti, klavye) | 236 / 0 |
| Kaynaktan yeniden üretim | adayla birebir aynı |
Dayanak: Yönetim'in "A ve a" kararı (`blok8-elektrik-onerisi.md`), gerçekler `referans/blokD-gercekler.md`, tasarım `TASARIM.md` § 15. Kararı Echo / Yönetim verdi, proje sorumlusuna bildirilecek.

| Ders | Nerede | Adım / iş / el hareketi | Kablolar |
|---|---|---|---|
| 10 Panel çıkışları | Tezgâh (Lehim, Ayar, C kartı), sonra robotun üstü (Kafa hattı, Ekran hattı, Sinyaller, Ölç) | 37 / 52 / 47 | G20, SV3, G16, P03, G22 |
| 11 Sonarlar | Robotun üstü, enerjisiz | 19 / 27 / 26 | Q01, Q02, Q03 |

Robotta enerji yok. Tek elektrik, robota bağlı olmayan göğüs regülatörünün tezgâh kaynağıyla ayarı.

## Güvenlik sırası (ders 10)
Lehim → kaynak yokken kutup ölçümü → ölçü uçları → 12,80 V → 0,50 A (öneri) → kıskaçlar → çıkış → 12,0 V → boya → kaynak kapalı ve sökülü → çıkış pedleri örtülü. Bu sıra dışında kart kaynağa takılamıyor; üretim denetimi ve sınama ayrı ayrı bakıyor.
F6 ders 15'e kadar boş, üstünde "F6 BOŞ · DERS 15" etiketi var. Bitiş kartı ders 17'nin ders 15'ten önce yapıldığını söylüyor.

## Bağımsız denetim
| Bakış | Bulgu | Ne yapıldı |
|---|---|---|
| Acemi | 24 | 22'si işlendi; iki bitiş notu bilerek kaldı |
| Teknik | 17 | 16'sı işlendi. Kalan: ses ölçümünde "ekran 1 yerine yüksek sayı da olabilir" (doğrulanmadı, ders zaten "sürekli ötmemeli" diyor) |

Teknik denetimin düzelttiği en önemli yerler: sonarların 5 V'u röleden önce gelir, bara 0 iken canlı olabilir (ders 11 bunu ayrıca ölçtürüyor); A1–A3 ve Y1–Y4 dörder pabuçla dolu ("çalışırdı" sözü kalktı); orta ve sol bölücü de sonar takılmadan ölçülüyor; akım sınırı kartı kesin korumaz.

## Alışveriş listesinde olmayanlar
| Ne | Nerede |
|---|---|
| 24 Ω, en az 10 W direnç | Ders 15 yüklü ölçüm |
| 18 AWG tele uyan 6,4 mm dişi uç | G20'nin F6 ucu |
| Regülatörün burcu ve vidası | Kartın altındaki pedler panele değmemeli |
| 22 AWG tel | Listede var, satıcıda stok yok yazıyor |

## Kart gelince ölçülecek / kesin değil
- Regülatörün ölçüsü tahmin: 37 mm boşluğa 37 mm kart, pay yok. Sığmazsa zorlanmaz, delik açılmaz, yer yeniden seçilir. CAD'e ve kayda yazılmadı.
- Gerilim trimpotunun yeri (ders: "sayıyı değiştireni bul"), PC817'nin IN / G sırası, sonarın pin sırası.
- Kayıtta regülatörün ucu vidalı, satıcı fotoğrafında lehim pedi.
- Ders 15'te yüklü ölçümden önce G20'nin iki telini F6 ve Y5'ten çıkarmak öneri, karar değil.

## Sınama (aday `faa012a0…`)
| Koşu | Ders 10 | Ders 11 |
|---|---|---|
| Gerçek fare, 1280×720 | 47 / kalan 0 | 26 / kalan 0 |
| Klavye | 52 / 0 | 27 / 0 |
| Düz "Bana göster", gerçek hız | 47 / 0 | 26 / 0 |
| Yarım iş, sonra "Bana göster" | kalan 0 | kalan 0 |
| Etiket, örtülme, alet ekranı, görünürlük (1280×720, 1254×627, 1366×650, 1870×861) | 0 | 0 |
| Arıza | 38'in 35'i yakalandı, 3'ü gerekçeli | 29 / 29 |

Ortak: mantık 36.548 denetim / 0 hata, harita 842 / 0, tam bozma 406 / 406 yakalandı (sorun 0, son kaynakla).

## Ders 1–9 gerileme (ortak dosyalar değiştiği için; aday `faa012a0…`, 1280×720)
| Ders | İş | Düz gösteri, kalan | Gerçek fare, olmayan |
|---|---|---|---|
| 1 arka-sag | 76 | 0 | 0 |
| 2 sag-surucu | 108 | 0 | 0 |
| 3 sol-surucu | 91 | 0 | 0 |
| 4 donusturucu | 92 | 0 | 0 |
| 5 tezgah-ayari | 31 | 0 | 0 |
| 6 kart-yapimi | 43 | 0 | 0 |
| 7 elektronik-kati | 41 | 0 | 0 |
| 8 ana-hat | 46 | 0 | 0 |
| 9 role-acil-stop | 39 | 0 | 0 |

Sayfa ve konsol hatası 0. Kanıt: `blok8-arac/n-gerile.txt` (düz gösteri 1–4), `n-gerile2.txt` (kalanı). `n-gerile.txt`'deki fare satırları 420 karakterde kesik; geçerli fare sonuçları `n-gerile2.txt`'de.

## Eski aday karşılaştırması: "yarıda bırak, sonra Bana göster"
Eski aday `9335a3e6…` (düzeltmeden önceki dokuz ders) aynı sınamayla, aynı ekranda, gerçek hızda koştu.

| Ders | Eski aday: bitmeyen | Eski aday: bitti ama baştan başladı | Düzeltilmiş hâl |
|---|---|---|---|
| 1 arka-sag | 4 | 2 | 0 |
| 2 sag-surucu | 6 | 1 | 0 |
| 3 sol-surucu | 2 | 1 | 0 |
| 4 donusturucu | 7 | 2 | 0 |
| 5 tezgah-ayari | 0 | 1 | 0 |
| 6 kart-yapimi | 0 | 0 | 0 |
| 7 elektronik-kati | 2 | 0 | 0 |
| 8 ana-hat | 2 | 1 | 0 |
| 9 role-acil-stop | 1 | 0 | 0 |

Toplam 24 iş bitmedi, 8 iş baştan başladı. Bitmeyenlerin çoğu yarıda bırakılan vida ve somun çevirme. Düzeltilmiş sütun `c77a5246…` koşusudur (573 / 0); `faa012a0…` üzerinde dokuz dersin tam yarım iş koşusu yinelenmedi, düz gösteri ve fare yinelendi, yarım iş ders 10 ve 11'de koştu.
Ders 2'de koşu üç kez takılıp kaldığı yerden sürdürüldü, yeniden denenen işler tabloda bir kez sayıldı. Kanıt: `blok8-arac/n-eski.txt`, `n-eski-kalan.txt`, `n-g2-eski*.txt`.

## Betik temizliği
115 betikte mutlak yol ve takma ad kaldırıldı: yollar betiğin kendi yerinden ve `USERPROFILE` / `LOCALAPPDATA`'dan kuruluyor, ad denetleyen kalıplarda ad parçalı yazılıyor. Sonra: sözdizimi 115 / 0, iki üretim de canlıyla birebir aynı md5, mantık 36.548 / 0.
**Bilerek dokunulmayan:** `tasarim/freecad/arayuz.py` içindeki tek yorum satırı. `kablaj3d/uret.mjs` bu dosyanın özetini denetliyor; bir harf değişince harita eski sayılıp üretim duruyor. Değiştirilecekse ardından `harita-uret.py` koşmalı ve sonuç yeniden sınanmalı.

Söz dökümü: `blok8-arac/metin-10.md`, `metin-11.md`. Çıktılar `blok8-arac/n-*.txt`. Betikler: `blok8-arac/uret.sh`, `son.sh`, `gerile.sh`, `kare.sh`.

## Düzeltme adayı: pin adları (27.12.2026, `sinama/blok8d-aday/index.html`, canlıda)
Yönetim'in denemesinde ders 11'de "Echo" adı Gnd'nin siyah telinin üstünde duruyordu. Eski etiket sınaması yalnız örtülmeyi ölçüyordu, adın hangi telin üstünde durduğunu ölçmüyordu. `blokB-arac/etiket.cjs` sınamasına **PIN** kuralı eklendi: pin adının ortasında başka bir ucun teli ya da başlığı çizilmişse (yüzde 25'ten çok) kalır. O uca bağlı tel sayılmaz.

| Ders | Bulunan | Düzeltme |
|---|---|---|
| 11 | Echo ve Trig adları Gnd ile Vcc telinin üstünde (11 yer) | dört ad pinlerin üstüne alındı, pinine ince çizgiyle bağlandı (`kaliplar/dunya-kat.js`, altıncı öğe) |
| 10 | siyah tel F5'in önünden geçiyor, F5'ten çıkıyor gibi görünüyordu | telin boştaki yeri ve yönü değişti (`g20n.bekleP`) |
| 7 | 15, D5, D21, D22, 5 V (VIN), 5 V, ek GND adları başka telin üstünde | hepsi boş yere alındı, çizgiyle bağlandı |
| 11 | 1254×627'de dört ad üst çubuğun 6 piksel altına giriyordu (bu düzeltmenin ilk hâlinde) | kamera ve adlar kaydırıldı |

Kalıcı sınama: `mantik-guc.mjs` sonar adlarının çizgili ve ayrı durduğunu denetliyor, iki yeni bozma (408 bozmanın son ikisi) bunu yakalıyor.

Sınama (aday md5 `a67d3a6bea890f499d4118c42e4f3541`, çıktılar `blok8d-arac/n-*.txt`):

| Sınama | Sonuç |
|---|---|
| Mantık, harita | 36.588 denetim / 0 hata, 842 / 0 |
| Tam bozma | 408 / 408 yakalandı; son kaydırmadan sonra yalnız yeni iki bozma yinelendi |
| Yarıda bırak, "Bana göster" ile bitir | ders 1–9: 573 iş, kalan 0, baştan başlayan 0; ders 10: 47 / 0; ders 11: 26 / 0 |
| Ders 11 gösteri, klavye, gerçek fare (1280×720) | kalan 0 |
| Ders 11 kırpılma, etiket, örtülme, alet ekranı, tek tek bakış; dört boy | 20 koşu, kalan 0 |
| Ders 7 kırpılma ve örtülme, dört boy; etiket dört boy | kalan 0; 1280 ve 1870 etiket turu iki parça koştu |
| Ders 10 etiket dört boy; gösteri ve gerçek fare 1280×720 | kalan 0 (bu turlar son kaydırmadan önceki adayla; o kaydırma yalnız ders 11'i değiştirdi) |
| Ders 9 etiket dört boy, ders 8 etiket yalnız 1280×720 | kalan 0 |

Canlıya alındı (27.12): eski sayfa `yedek-blok8d-oncesi/` (md5 `faa012a0…`); canlıya alma 78 / 0, başlangıç sayfası mantık 655 / 0, tarayıcı 236 / 0.

Ders 1–6'da PIN kuralı çalışmıyor (başka dünya sınıfı). Ders 1–5'te bu tür pin adı (`yazilar`) hiç yok. Ders 6'nın pin adı yazan 14 adımının ilk karesine 1280×720'de gözle bakıldı: hiçbir ad telin üstünde değil.

## Denenmedi
Proje sorumlusu ya da öğrenci denemesi, görünen tarayıcı ve gerçek ekran kartı (koşular başsız Edge), dokunmatik, sesin kulakla dinlenmesi, gerçek parça. Ekrandaki ölçümler devre modelinden geliyor, gerçek devreden değil.
