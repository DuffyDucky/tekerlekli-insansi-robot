# Blok 8 yapımı: ders 10 "Panel çıkışları" ve ders 11 "Sonarlar" (26.12.2026, Echo)

Yalnız aday: `sinama/blok8-aday/index.html` (on bir ders birlikte), md5 `faa012a0d06d4f00e443a61bb3310966`. Canlı `index.html` yazılmadı (`c77a5246…`), commit ve push yok.
Dayanak: Yönetim'in "A ve a" kararı (`blok8-elektrik-onerisi.md`), gerçekler `referans/blokD-gercekler.md`, tasarım `TASARIM.md` § 15. Kararı Echo / Yönetim verdi, Ahmet'e bildirilecek.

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

## KALDIĞIM YER (26.12 17:00, Ahmet'in isteğiyle durduruldu)
Ders 10 ve 11'in yazımı ve kendi sınamaları bitti. Yarıda kalan, ortak dosyalar değiştiği için ders 1–9'un bu adaydaki gerileme turu.

| Ders | Düz gösteri | Gerçek fare |
|---|---|---|
| 1 arka-sag | 76 iş, kalan 0 | koştu, sonucu dosyaya geçmedi; yeniden koşacak |
| 2 sag-surucu | 108, kalan 0 | koştu, sonucu dosyaya geçmedi; yeniden koşacak |
| 3 sol-surucu | 91, kalan 0 | koştu, sonucu dosyaya geçmedi; yeniden koşacak |
| 4 donusturucu | 92, kalan 0 | yarıda kesildi; yeniden koşacak |
| 5 tezgah-ayari, 6 kart-yapimi, 7 elektronik-kati, 8 ana-hat, 9 role-acil-stop | koşmadı | koşmadı |

Fare sonuçlarının geçmeme sebebi: `gerile.sh` satırı 420 karakterde kesiyor, kalan sayısı satırın sonunda. `gerile-devam.sh` bunu düzeltiyor (yalnız sözdizimi denetlendi, koşulmadı).
Eski adayın dokuz derslik karşılaştırması: ders 1 koştu (76 yarım iş, kalan 6), ders 2–9 koşmadı.

Devam, sırayla ve teker teker (kablaj3d klasöründe, Git Bash):
1. `bash sinama/blok8-arac/gerile-devam.sh` → `n-gerile2.txt`
2. `bash sinama/blok6-arac/yarim.sh "<ev>/AppData/Local/Temp/claude/s/461384217887/scratchpad/eski-aday.html" eski sag-surucu:0:57 sol-surucu:0:37 donusturucu:0:33 tezgah-ayari:0:26 kart-yapimi:0:28 elektronik-kati:0:30 ana-hat:0:33 role-acil-stop:0:28` → sonucu `blok6-yapim.md:84`'e. Eski aday geçici klasörde; silinmişse bu adım yapılamaz.
3. Kusur çıkarsa düzelt, adayı `uret.sh` ile yeniden üret, md5'i güncelle; çıkmazsa bu bölümü sonuç satırına indir.

Durdurunca doğrulandı: aday `faa012a0…`, canlı kablaj3d `c77a5246…`, montaj3d `0ea8ba5e…`, rehber3d `2f3209be…`. Benim başlattığım başsız Edge ve node kapalı. Bozma geçici kopyada çalışır, adaya dokunmaz.

Söz dökümü: `blok8-arac/metin-10.md`, `metin-11.md`. Çıktılar `blok8-arac/n-*.txt`. Betikler: `blok8-arac/uret.sh`, `son.sh`, `gerile.sh`, `kare.sh`.

## Denenmedi
Ahmet ya da öğrenci denemesi, görünen tarayıcı ve gerçek ekran kartı (koşular başsız Edge), dokunmatik, sesin kulakla dinlenmesi, gerçek parça. Ekrandaki ölçümler devre modelinden geliyor, gerçek devreden değil.
