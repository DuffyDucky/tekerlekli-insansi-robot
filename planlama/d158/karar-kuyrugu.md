# Karar kuyruğu (Lale 1,58 m) — açıldı 08.11.2026

Kural (`planlama/dongu-158.md:34-35, §2 "Karar gereken yerde durma"`): Ahmet'in kararını isteyen madde buraya yazılır; döngü varsayılanla **ilerlemez**, o maddeye
bağlı olmayan işe geçer. "Önerilen varsayılan" yalnız öneridir. Kapanmış maddeler kaynağıyla birlikte "kapandı" gösterilir.

Kaynaklar: `dongu-158.md` bölüm 4 (K1–K9), `tasarim/freecad/lale158/qled-cerceve-tasarim-notu.md` (sorular, satır 143–147),
`tasarim/freecad/lale158/kafa-yerlesim/uygulama-notu.md` (karar gereken noktalar, satır 146–155),
`tasarim/freecad/lale158/kafa-yerlesim/secenekler.md` (sorular, satır 332–341), `planlama/y3/Y3-kontrol.md`,
`planlama/kararlar-2026-10-29.md`, `planlama/adim3/elektrik.md` (çalışma kopyası), P0.1 sınıflandırması.
Sayıların hepsi dosyadan okundu; yanında dosya:satır ya da JSON anahtar yolu var. Kısaltma: `KY/` = `tasarim/freecad/lale158/kafa-yerlesim/`.

## Özet

| # | Karar | Durum | Önerilen varsayılan | Bloke ettiği |
|---|---|---|---|---|
| K1 | Altıncı USB cihazı | kapandı (14.11; orkestratör kararı, Ahmet'in 13.11 yetkilendirmesiyle; kontrol GEÇER 14.11; a, 4 cihaz) | — | — |
| K2 | AI HAT+ × arka üst boss: boss taşı / HAT yönü | **açık** (teknik yarı 17.11: a, boss taşınır; bütçe yarısı Ahmet'te) | Boss taşı | P1.3 seçimi, P6.1 |
| K3 | Düz zeminde elde yük sınırı | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; b: her elde ≤ 100 g, yalnız düz zeminde, rampada yüksüz; 2209-B metninde elde yük vaadi yok) | — | — |
| K4 | Listede olmayan 6 kablo kalemi | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; a, zaten uygulanmış: `maliyet.json` koşullu satırlar) | — | — |
| K5 | Hub ve ses kartı arka kabuk yan duvarında, servis | kapandı (B + R1) | — | — |
| K6 | Hoparlör duvara paralel / yatay eksene kama | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; a, paralel, akustik ölçümden sonra yeniden) | — | — |
| K7 | Dizi kabuğun altında: "kafanın üstü" ifadesi kabul mü | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; a, ifade kabul) | — | — |
| K8 | H1 sigorta erişimi | kapandı (29.10, seçenek a) | — | — |
| K9 | El yükü 0,5 kg: servo değişimi mi 100 g sınırı mı | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; a: her elde ≤ 100 g, K3 b ile aynı sınır) | — | — |
| K10 | PAM8403 5 V besleme noktası | kapandı (14.11; orkestratör kararı, Ahmet'in 13.11 yetkilendirmesiyle; kontrol GEÇER 14.11; a, masa testine bağlı kabul, geçmezse b) | — | — |
| K11 | Göğüs ekranı 12 V dalının girişi (acil stopta ekran) | kapandı (14.11; orkestratör kararı, Ahmet'in 13.11 yetkilendirmesiyle; kontrol GEÇER 14.11; a, kutunun F6 3 A standart yuvası) | — | — |
| K12 | Kafa havalandırması: yarık / 30 mm fan | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; a, yarıklar; stres testinde tilt servo gövdesi > 50 °C ise fan) | — | — |
| K13 | ReSpeaker LED'leri görünmese olur mu | **açık** | Görünmesin | P4.3 (yalnız "görünsün" seçilirse) |
| K14 | Boyun demeti (Efe teyidi) | kapandı (14.11; orkestratör kararı, Ahmet'in 13.11 yetkilendirmesiyle; kontrol GEÇER 14.11; a, 5 kablo, kablo şartı + demetten önce fiş denemesi) | — | — |
| K15 | Omuz bölümü taraması koşulsun mu | kapandı (08.11 onayı) | — | — |
| K16 | MAX98357A mı PAM8403 + USB ses kartı mı | kapandı (04.11) | — | — |
| K17 | Yerleşim A/B/C, dizi R1/R2, ReSpeaker kafada mı | kapandı (05.11, B + R1) | — | — |
| K18 | `tubitak-2209b/` depoya girsin mi | **açık** | Dışla (`.gitignore`) | P0.1 (git status temiz) |
| K19 | `kvkk/` depoya girsin mi | **açık** | Dışla | P0.1 |
| K20 | `rapor/` (tek sayfa rapor) depoya girsin mi | **açık** | Dışla | P0.1 |
| K21 | `KY/kaynak/` satıcı dosyaları | **açık** | Dışla, adres `.gitignore`'da | P0.1, P6.1 (temiz klonda) |
| K22 | `tasarim/solidworks/` ve hareket makrosu | **açık** | Betik + makro commit, STEP'ler dışla | P0.1 |
| K23 | 03.11 ara çıktıları (Y2b-ivme, yerleşim kontrolü, kabuk görselleri) | **açık** | "Ara çıktı" diye commit | P0.1 |
| K24 | G4 öncesi 11,6" raporundaki iki satır (yerel hafıza yolu + takma ad) | **açık** | G4'ten önce temizle | G4 commit'i, P0.1 |
| K25 | Depodaki `CLAUDE.md` içindeki takma ad | **açık** | b: ad değişimi (3 satır) | P4.5 kabul ölçütü |
| K26 | GitHub hesap adı (depo adresi ve Pages bağlantıları) | **açık** | a: şimdilik bırak | P4.5 kabul ölçütü (`index.html:49,92`) |
| K27 | Hocadaki liste: 17.10 Excel mi, 03.11 v4 mü | **açık** (F8a) | b: v4, §2.2 farkı | Fark iletimi, K28, P8.1 onayı |
| K28 | Bütçe farkı (≈ +29.545 TL) hocaya bildirilsin mi | **açık** (F8a) | a: siparişten önce | sipariş onayı (S = 16.11; liste `planlama/maliyet.json`, P8.1 paketi 14.11 notuyla bayat) |
| K29 | Erken alım: bu hafta mı, okul mu kişisel mi | **açık** (F8a) | Bu hafta, insert 168; okul/kişisel için yok | P9.1 kupon, kritik yol 1 |
| K30 | Akü zamanlaması: Atakale bu hafta / S'de / Limacell | **açık** (F8a) | a: Atakale bu hafta; biterse Limacell S'de | Dal 2b, taban adım 9 |
| K31 | Isıl gömme insert A/B/C (M3 ve M5) | **açık** (F8a; teknik yarı 17.11: M3 A, M5 kupon deliği Ø6,7–6,8; alım yarısı Ahmet'te) | M3: A (OD4 L4); M5: yok | K29, kupon C, P4.3 |
| K32 | Kafa ekranı: hocadan mı, satın alma mı | kapandı (15.12.2026; Ahmet kararı: satın alma, Raspberry Pi Touch Display 2 10,1" (Robotistan, 5.048,06 TL); 15.600 TL'lik Motorobit QLED reddedildi; hoca ekran verirse geri alınabilir; vault tarama-2026-12-14/11, 12) | — | — |
| K33 | M6×16: ikinci satıcı / paslanmaz / fosfat şartı | **açık** (F8a; teknik yarı 17.11: a, paslanmaz DIN 912 A2; alım yarısı Ahmet'te) | a: paslanmaz DIN 912 A2 | Taban (aşama 5) |
| K34 | 3B baskı hizmeti ücretli mi, teklif | **açık** (F8a) | a: teklif S'den önce | K28, `maliyet.json` öneri 10 |
| K35 | Onaylı olmayan satıcılar (6.063,11 TL) hocaya nasıl | **açık** (F8a) | Kayıtta yok | P8.1 liste biçimi, K29 |
| K36 | 8 Ω hoparlör (PAKET A) stok 1 < 3 | **açık** (F8a) | Kayıtta yok | PAKET A siparişi |
| K37 | Kamera Module 3 tükendi | **açık** (F8a) | a: S'de yeniden bak | Görüntü (ikinci aşama) |
| K38 | S2 alt bölge hız sınırı ve kapanma sırası | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; a, K45 b ile: S2 < 20°'de yüksüz ≤ 60°/s, yüklü ≤ 30°/s; kapanmada S2 ≤ 15°) | — | — |
| K39 | Omuz durdurucu güçlendirme | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; d: kök yarıçapı yapıldı, DS3235 düşme ölçümü, < 1,5 ise c + a ya da b) | — | — |
| K40 | S2 sıfır kalibrasyonu ve sınır metni (`yana_alt_bosluk_mm`) | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; a: horn dişe dayalı takılır, 0,3 sentil geçer / 0,4 geçmez) | — | — |
| K41 | S1 yazılım aralığı: kod 0…160 ↔ CAD −45…135 | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; a: kod S1 −45…135, mekanik durdurucu yok) | — | — |
| K42 | PETG-CF miktarı: 1,5 kg yetmiyor | **açık** (F4c; F6b notu eklendi) | a: +1 makara (4 × 0,5 = 2,0 kg), +1.114,03 TL | S siparişi filament satırı, K34, Parti 0/2 |
| K43 | Isıl gömme somun adedi: M3 177, M5 21 (plan 168 / 6) | **açık** (F4c; teknik yarı 17.11: M3 177, M5 21, artı pay; alım yarısı Ahmet'te) | Erken alımda M3 177 + pay, M5 21 + pay | K29, K31, Parti 0 kuponları |
| K44 | `eklem_sinirlari.json`'un `kod/`'a yazılması | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; b: dosyayı `kod/` sahibi Efe üretir, öneri dosyası pano bilgisiyle) | — | — |
| K45 | S2 darbe hız sınırı (K38'i sayısallaştırır) | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; b: 59–60 / 30°/s ve rijitlik ölçümü, rijit uca yakınsa düşürülür) | — | — |
| K46 | Destek azaltma geometri önerileri (VESA, omuz yuvası, kol çatalı, omuz göbeği, göğüs bandı) | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; şimdilik değişiklik yok, Parti 0 kuponundan sonra gerekirse yeni madde) | — | — |
| K47 | Rehber kontrol görüntüleri (`planlama/rehber/goruntu/adim-*.png`) depoda nasıl tutulsun | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; b: yalnız paket kayıt commit'inde) | — | — |
| K48 | `tasarim/cad/lale158-model.js` artık dosyası | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; a: depo dışına taşınır; yalnız karar kaydı, taşıma açık iş) | — | — |
| K49 | Kalıcı izlenmeyenler ve `.gitignore` | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; önerilen gruplama; dört klasör girdisi K18–K21 kararıyla birlikte) | — | — |
| K50 | Şarj girişi konnektörü: sigortadan sonra gerilimli erkek pimler | **açık** (F7d; teknik yarı 17.11: b, dişi panel konnektör; alım yarısı Ahmet'te) | b: XT60E-F (dişi) panel; olmazsa a | İlk şarj, rehber F5 notu, `maliyet.json:111` |
| K51 | Pi hattındaki ikinci P6KE6V8A: maliyette 2, model BOM'unda 1 | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; a: modele ve BOM'a 1 adet, tam taramalı CAD paketinde) | — | — |
| K52 | Göğüs ekranı regülatörü (LM2577 + LM2596) panel yeri (sigortası kutunun F6 3 A yuvası, K11 a; önce mini 2 A + hat yuvası): modelde ve BOM'da yok | kapandı (16.11; orkestratör kararı (Echo); a: güç paneli, rehber B5a, 0 TL; P10.7b2e kayıt ve metin; model sonraki tam taramalı CAD paketinde, K51 ve K53 ile) | — | — |
| K53 | Ön şarj kartı burcu × elektronik katı (B6'da kat inerken girişim) | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; a + iii: 1,5 mm çentik, sonraki tam taramalı CAD paketinde) | — | — |
| K54 | E3 kafa inişinde sıfır boşluk (yanaklar arası 54,4 mm ↔ yığın 54,4 mm) | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; c: ilk baskı kuponunda dene, zorlarsa b) | — | — |
| K55 | Kabuk bindirme dilleri: etek ön, göğüs ve omuz bantları, göğüs ekranı çerçevesi düz yoldan yerine girmiyor | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; dört bant için a geçici, baskı kuponunda denenir; b sonraki geometri paketinde) | — | — |
| K56 | Kol çatalı + 625ZZ rulmanının takılma sırası (G2 / G3, adım 39 ↔ 40.1) | kapandı (13.11, Ahmet: seçenek C; uygulama F10g, kontrol GEÇER 14.11) | — | — |
| K57 | Dirsek çatalı ↔ dirsek horn merkez vidası (H0b / H0c, adım 43 ↔ 44.1) | kapandı (13.11, Ahmet: seçenek a; uygulama F10g, kontrol GEÇER 14.11) | — | — |
| K58 | ESP32 pin haritası (pano #8) | kapandı (14.11; orkestratör kararı, Ahmet'in 13.11 yetkilendirmesiyle) | — | — |
| K59 | P10.7a kablo tablosunun bağımsız bakışları (üçüncü bakış geçmedi; ek tur) | kapandı (14.11; orkestratör kararı, Ahmet'in 13.11 yetkilendirmesiyle; dördüncü bakış GEÇER 14.11) | — | — |
| K60 | Elde taşınan acil stop (Ö4) | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; A + köprülü klemens şimdi; demoda mantarın yanında bir kişi) | — | — |
| K61 | Bas-konuş düğmesi kullanılacak mı (O-12) | kapandı (17.11.2026; orkestratör kararı (Echo), Ahmet'in 17.11 02:36 devriyle; a: düğme sipariş listesinden çıkar, geri alınabilir; maliyetten düşülmesi açık iş) | — | — |
| K62 | P10.7b1'de tur sayısı: iki düzeltme turu + açık işler turu + üretimin uyum düzeltmesi (kural "en çok 2 tur") | **açık** (P10.7b1; kayıt, Ahmet'in bilgisine / onayına; 15.11 notu: P10.7b2a'da üç düzeltme turu, ikisi kaynak, biri basılı sayfa) | Kayıt olarak kabul (orkestratörün sınıflaması) | Döngü kuralının yorumu (sonraki paketlerin tur sayımı) |
| K63 | Montajdan önce kapanacak iki talimat boşluğu: G07 akü ölçüm hattı + 100 kΩ; SV3 + dağıtım kartı C | kapandı (15.11; P10.7b2a, commit `4a097fb` "Lale P10.7b2a"; dört bağımsız kontrol, üç düzeltme turu; metin orkestratörün, Ahmet'e bilgi) | — | — |
| K64 | Bara tutucusu (yıldız barası + anahtarlı baranın M5 saplamalarını taşıyan basılmış yalıtkan parça): panelde yeri, bağlantı elemanı ve CAD'i yok | kapandı (16.11; orkestratör kararı (Echo); a: tam taramalı CAD paketinde tasarlanıp basılır, satın alma yok; o zamana dek rehber B5a talimat yazmaz; P10.7b2e kısım 2) | — | — |
| K65 | Sağ / sol tanımı: CAD'de sağ (+X) robota önden bakanın sağı = robotun kendi solu; ESP32 yazılımı robotun kendi sağını kullanıyor | kapandı (16.11; orkestratör kararı (Echo): donanım adları korunur, rehber / kablo tablosu / pin haritasına tanım cümlesi, K1'e kurulum testi; yazılım düzeltmesi Efe'de, iş; P10.7b2e kısım 2, `planlama/d158/sag-sol-karari.md`) | — | — |
| K66 | ESP32 VIN'e seri Schottky: çevre 5 V → 1N5819 → VIN (çevre hat sigortası atınca geri besleme; pano #7 mesaj #26 madde 3 / #28) | kapandı (16.11; orkestratör kararı (Echo): seri 1N5819, anot çevre 5 V, katot VIN; tezgâh denemesine bağlı kabul, VIN payı tutmazsa geri alınır; malzeme 1N5819 1 → 2, +1,22 TL; P10.7b2f kısım 2) | — | — |
| K67 | M3x8 naylon kart burcu: CAD'de 52, sipariş listesinde 48 | **açık** (P10.8d; alım sorusu, Ahmet'te) | b: listede 56 (4 yedek korunur), +14,64 TL | Taban güç paneli kartları (B5a), sipariş listesi |
| K68 | `sonuc-rapor.html` kendi commit'ini taşıyamaz: her commit'ten sonra `F9c-dogrula` 3 yapısal hata; denetimin tanımı değişsin mi | **açık** (P10.8g; denetim tanımı, Ahmet'in onayı) | S1: sayfa taban commit'ini taşır, denetim "tabandan sonraki tek commit = sayfanın kendi commit'i" durumunu ayrı raporlar | `F9c-dogrula` commit sonrası 0 (sayfanın kayıt eşitlemeleri) |
| K69 | Teker izi: firmware ve Pi odometrisi 0,426 m, CAD 0,432 m; hangisi doğru, hangi taraf düzeltilecek | **açık** (Y0s simülasyonu; F5 yazılım hizası tarafı, Ahmet + Efe) | Önerilmedi: iz ölçülecek (firmware notu "ÖLÇ") | Pi odometrisi ve dönüş açısı (360°'de −5,0°) |
| K70 | Sonar güvenliği (30 cm durma, 60 cm yavaşlama, 0,05 m/s sürünme, 5 cm histerezis, `engel` mesajı) firmware 0.5.0'da yok: firmware'e mi eklenecek, protokolden mi çıkacak | **açık** (Y0s simülasyonu, TASLAK uzantı; F5 yazılım hizası tarafı, Ahmet + Efe) | Önerilmedi | Y3 sonar güvenlik testlerinin gerçek kartta koşması (5 test TASLAK yetenek ister) |
| K71 | Servo bağımlı sınırı (S1 ≥ 120° iken S2 ≤ 117°) aşılınca komut kırpılsın mı reddedilsin mi (Ç11) | **açık** (Y0s simülasyonu; simülasyonda kırpma TASLAK; F5 yazılım hizası tarafı, Ahmet + Efe) | Önerilmedi (A kırpma okudu, B belirsiz dedi) | Y2 kabul ölçütü ("sınır dışı kırpılıyor, yasak bölge reddediliyor") |
| K72 | Arkada sonar yok: geri sürüşte robot duvara çarpıyor (simülasyon); geri sürüş sınırlansın mı, arka algılayıcı eklensin mi | **açık** (Y0s simülasyonu; F5 yazılım hizası tarafı, Ahmet + Efe) | Önerilmedi | Geri sürüş güvenliği; arka algılayıcı seçilirse sipariş listesi |
| K73 | Engel varken yerinde dönüşte taban köşesi duvara çarpıyor; ≈ 20°'den dar açıyla yaklaşmada ön sonarlar yankı almıyor, köşe sürtünüyor | **açık** (Y0s simülasyonu; F5 yazılım hizası tarafı, Ahmet + Efe) | Önerilmedi | Engel yakınında dönüş ve eğik yaklaşma güvenliği |
| K74 | Engel bölgesinde (30–35 cm) 0,05 m/s sürünme istenecek mi | **açık** (Y0s simülasyonu, TASLAK; F5 yazılım hizası tarafı, Ahmet + Efe) | Önerilmedi | Y3 sonar kuralları (K70 ile birlikte) |

| K75 | Dönüş: firmware 0.5.0'la µ 0,5 ve 0,8'de robot ne yerinde ne hareket hâlinde dönüyor; tam PWM'de bile yavaş, 9 kg·cm motorla hiç dönmüyor. Firmware tarafı mı (V1 / V2), mekanik taraf mı (V3 / V4) | **açık** (yön kararı 23.11.2026 01:02, Ahmet: ön iki teker omni + firmware düzeltmesi, sarhoş teker yok; firmware yarısı Efe'de; F5 yazılım hizası tarafı, Ahmet + Efe; 23.11: omni CAD'e işlendi, `omni-gunluk.md`) | — (yön seçildi) | Dönüş ve engel dolaşma; omni teker siparişi, CAD, `maliyet.json`, rehber |
| K76 | Rampada `dur` sonrası robot tutmuyor, geri kayıyor: tutma döngüsü ya da fren istenecek mi, robot rampada kullanılacak mı | **açık** (Y0f fizik simülasyonu; F5 yazılım hizası tarafı, Ahmet + Efe) | Önerilmedi (kayma hızı dişli sürtünmesi TAHMİN'ine bağlı) | Rampa kullanımı |
| K77 | Bekçi ani duruşunda arka aks kısa süre boşalıyor (21 / 15 kg·cm): rampalı fren istenecek mi | **açık** (Y0f fizik simülasyonu; F5 yazılım hizası tarafı, Ahmet + Efe) | Önerilmedi (devrilme ilerlemiyor; aks boşalması durma torku TAHMİN'ine bağlı) | Bekçi duruşu (firmware 0.5.0'da rampasız) |
| K78 | Acil stopta sürücü kesik, robot boşta kayıyor (0,08–0,29 m): bu mesafe kabul mü, aktif fren istenecek mi | **açık** (Y0f fizik simülasyonu; F5 yazılım hizası tarafı, Ahmet + Efe) | Önerilmedi (aralık yansıyan atalet ve dişli sürtünmesi TAHMİN'ine bağlı) | Acil stop duruş mesafesi |
| K79 | Açık çevrimde düşük hız komutunda tork düşük (0,2 m/s ile yalnız 5 mm eşik): kapalı çevrim hız kontrolü istenecek mi | **açık** (Y0f fizik simülasyonu; F5 yazılım hizası tarafı, Ahmet + Efe) | Önerilmedi (durma torku TAHMİN) | Eşik ve rampada düşük hızlı sürüş |
| K80 | TASLAK sonar kuralı 15° ve üstü rampayı ve 40 mm eşiği engel sayıp durduruyor: rampa kipinde sonar kuralı ne olacak; Lale en çok kaç derecelik rampaya çıkacak | **açık** (rampa yarısı 23.11.2026'da karara bağlandı, Ahmet: rampa sınırı 10°; sonar yarısı açık: Y0f fizik simülasyonu, TASLAK; F5 yazılım hizası tarafı, Ahmet + Efe) | Sonar: önerilmedi (bulgu bağımsız kontrol edilmedi; K70'e bağlı). Rampa: — (karar verildi, 10°) | Rampa kipinde sonar kuralı ve eşik geçişi (K70 ile birlikte) |

**Açık: 40.** **Kapandı: 40** (K1, K3, K4, K5, K6, K7, K8, K9, K10, K11, K12, K14, K15, K16, K17, K38, K39, K40, K41, K44, K45, K46, K47, K48,
K49, K51, K52, K53, K54, K55, K56, K57, K58, K59, K60, K61, K63, K64, K65, K66; K10 masa testine, K66 tezgâh denemesine, K12 / K39 / K54 /
K55 ölçüme ya da kupona bağlı kabul). Toplam 80 madde
(23.11.2026: K80'in rampa yarısı karara bağlandı (Ahmet: 10°), madde açık, sayaç değişmez; 22.11.2026, Y0f kayıt eşitlemesi: K75–K80 eklendi; 22.11.2026, Y0s kayıt eşitlemesi: K69–K74 eklendi; 22.11.2026, P10.8g kayıt eşitlemesi: K68 eklendi; 21.11.2026, P10.8d / P10.8e kayıt eşitlemesi: K67 eklendi; 16.11.2026, P10.7b2e: K52 kapandı, K64 açıldı; kısım 2: K64 kapandı, K65 eklendi ve kapandı; P10.7b2f kısım 2: K66 eklendi ve kapandı;
17.11.2026, P10.9b: 22 madde kapandı, 5 maddenin teknik yarısı karara bağlandı; özet tablosunun satırları tek tek sayıldı).

**P10.9b (17.11.2026, üretimsiz kayıt paketi):** Ahmet 17.11.2026 02:36'da orkestratöre "benim yerime karar verebileceğin şeyler varsa
ver" yazdı. Orkestratör (Echo) hazırlık taramasının (A: Echo verebilir / B: Ahmet'te kalmalı) A listesinden şu kararları verdi; her
maddenin gövdesinde "Durum" satırı gerekçe ve kaynakla. Günlük: `planlama/d158/P109b-gunluk.md`.
- **Kapandı (22):** K3 b + K9 a (her elde ≤ 100 g, yalnız düz zemin, rampada yüksüz; şart: 2209-B önerisinde elde yük vaadi yok, okundu,
  bulunmadı), K4 a, K6 a, K7 a, K12 a, K38 a + K45 b, K39 d, K40 a, K41 a, K44 b, K46 (şimdilik değişiklik yok), K47 b, K48 a (yalnız
  karar kaydı), K49 (önerilen gruplama), K51 a, K53 a + iii, K54 c, K55 (dört bant için a geçici + kupon), K60 A + köprülü klemens, K61 a.
- **Yalnız teknik yarısı karara bağlandı, madde açık (5):** K2 (a, boss taşınır; bütçe yarısı), K31 / K33 / K43 (M3 insert A, M5 kupon
  deliği Ø6,7–6,8, M6 A2 paslanmaz, adet M3 177 / M5 21 artı pay; alım yarısı), K50 (b, dişi panel konnektör; alım yarısı).
- **Ahmet'te kalanlar (26 açık madde):** K13 (LED'ler görünsün mü), K18–K26 (depo içeriği, gizlilik, hesap adı; hazırlık taramasının
  önerisi gövdelerdeki "Önerilen varsayılan"la aynı, karar değil), K27–K30, K32, K34–K37, K42, K62; K2 bütçe yarısı (AI HAT+ okul
  bütçesinden mi), K31 / K33 / K43 alımı, K50 alımı (XT60E-M siparişe girdi mi, IMAX B6 çıkış kablosunun ucu). Ortak ön soru:
  **16.11 siparişi verildi mi, hangi listeyle?** (kayıtta yok; K27–K37, K42, K43, K50 ve K61'in maliyet işi bu cevaba bağlı).
- **Uygulaması açık (bu pakette yapılmadı; karar değil, iş):**
  - Tam taramalı CAD paketi: K2 a boss taşıma (`KY/hat_secenek.py` a → kafa modeli, P6.1), K51 a TVS (model + BOM), K53 a çentik
    (`arayuz.py`, `taban_parcalar.py`, lazer kesim dosyası), K40 `arayuz.py` sınır metninin F2 ölçümüyle aynı olduğunun denetimi.
  - FreeCAD / kupon: K31 CAD insert boyu 4 mm ve kupon C M5 delikleri Ø6,7–6,8; K54 c kafa yanağı kuponu; K55 a bant kuponu (baskı
    listesi satırları).
  - Rehber (üretimli paket): K50 b K1 / F1 / F5 metni ve `kablolar.json` G06; K55 F1 / F3 / F4 takma metni; K40 S2 horn adımı ve
    sentil kontrolü; K51 E3a "ikinci TVS" metni; K60 kayıt cümlesi (`kablolama-on-kararlar.md` §8 / §14) ve demo kuralı.
  - Yazılım (Efe'nin alanı, pano bilgisi): K38 / K45 hız sınırları ve kapanma sırası; K41 S1 −45…135; K44 `eklem_sinirlari.json`
    üretimi; K3 / K9 el yükü kuralı.
  - Ölçüm kâğıtları: K12 ısı testi (50 °C eşiği), K39 DS3235 düşme ölçümü, K45 rijitlik ölçümü, K6 akustik ölçüm.
  - Depo temizliği: K48 dosyanın depo dışına taşınması; K49 `FREECAD-KILIT.txt` girdisi ve 5 dosyanın commit'i (dört klasör girdisi
    K18–K21 ile); K47 kayıt ajanlarının `git add` pratiği.
  - Maliyet (Ahmet'in sipariş kararıyla): K61 "Bas-konuş düğmesi" (76,24 TL) `planlama/maliyet.json` ve türevlerinden düşülecek;
    K33 / K43 / K50 satırları alımla.
  - Demo sayfası: `tasarim/cad/demo_uret.py` sabit listesi K3, K9, K38, K41, K44, K45, K46'yı hâlâ "karar bekliyor" gösteriyor;
    `F9b-dogrula.py` [5] sayfa yeniden üretilene kadar geçmez (bu paketin yazma alanı dışında).
  - Sonuç raporu: P9.3 rapor dili (K3 / K9 el yükü, K7 ifade).
P8.1 (F8a, 09.11.2026) Ahmet listesinin 14 maddesi (`planlama/d158/F8a-siparis.md` §9): 10'u 11 yeni madde oldu (K27–K37; madde 3
erken alım K29 ve insert K31 diye bölündü); 4'ü (madde 6, 7, 8, 9) var olan K4, K9, K1 / K10 / K11 / K12 ve K2'ye not olarak eklendi.
P2.1 (F2, 09.11.2026) karar taslakları KT-F2-1…4 → K38–K41, B'nin düzeltilmiş metinleriyle (`planlama/d158/F2-kontrol.md`); KT-F2-4 F5 bulgusuyla tek karar (K41).
P4.3 + P8.2 (F4c, 09.11.2026) karar taslakları KT-F4c-1…2 → K42–K43, B'nin metinleriyle (`planlama/d158/F4c-kontrol.md`; K43 B-1 düzeltmesiyle M5 21).
P6.1 + P4.5 (F6a, 09.11.2026) karar taslakları KT-F6a-1 → K44, KT-F6a-2 → K45 (`planlama/d158/F6a-gunluk.md` §4, B düzeltmeleriyle `F6a-kontrol.md` O-2).
KT-F6a-3…5 karar değil, iş olarak kapandı (sondaki bölüm).
P6.2 (F6b, 09.11.2026) karar taslakları KT-F6b-1 → K42'ye F6b notu, KT-F6b-3 → K46 (`planlama/d158/F6b-gunluk.md` §5–6, B düzeltmesiyle
`F6b-kontrol.md` O-1). KT-F6b-2 karar değil, iş (sondaki bölüm).
P9.4 (F9d, 09.11.2026) karar taslakları KT-F9d-1…3 → K47–K49 (`planlama/d158/F9d-gunluk.md` §4, D-2 düzeltmesiyle; B `F9d-kontrol.md` madde 6).
P7.4 (F7d, 09.11.2026) karar taslağı KT-F7d-1 → K50, B'nin son metniyle (`planlama/d158/F7d-kontrol.md` "KT-F7d-1 (son hâl)").
P9.3 (F9c, 09.11.2026, orkestratör kararı) F7c karar taslakları KT-F7c-2 → K51, KT-F7c-3 → K52 (`planlama/d158/F7c-gunluk.md:215, :224`;
B doğrulaması `F7c-kontrol.md` "KT-F7c-2.", "KT-F7c-3.").
P10.2 (F10b, 11.11.2026, orkestratör kararı: geometri bu pakette değişmez) A'nın ölçümü ve seçenekleri → K53 (`planlama/d158/F10b-gunluk.md` §3–§4;
sayılar C'nin `F10b-olcum.json`'dan okumasıyla).
P10.3 (F10c, 11.11.2026) düzeltme turu 1'in karar kuyruğu önerisi → K54 (`planlama/d158/F10c-gunluk.md` D1 "Karar kuyruğu önerisi";
B'nin önerisi `F10c-kontrol.md` "E3 için karar kuyruğuna önerilen metin"; giriş yolu C'nin bağımsız ölçümüyle yeniden doğrulandı).
P10.4 (F10d, 11.11.2026) düzeltme turu 1'in karar kuyruğu önerisi F10d-K1 → K55 (`planlama/d158/F10d-gunluk.md` §11.5; B'nin önerisi
`F10d-kontrol.md` "Karar kuyruğuna önerilen metinler"). Uygulama ajanının F10d-K2'si (ısıl gömme adımı; veri düzeltmesiyle çözüldü) ve F10d-K3'ü
(model girişimi; yapay çıktı, geri çekildi) kuyruğa alınmadı.
P10.4b (F10e, 12.11.2026) yeni madde açmadı: etek ön bandı ölçümü K55'e not; açık işler sondaki bölümde (`planlama/d158/F10e-gunluk.md` §7.1,
§12.6; `F10e-kontrol-2.md` §3).
P10.5 (F10f, 13.11.2026) kontrol raporlarının iç adı F10f-K1-a → K56, F10f-K1-b → K57 (`planlama/d158/F10f-gunluk.md` § Düzeltme turu 1
"Karar notları", § Düzeltme turu 2 "Madde 1a ve K1 notları"; `F10f-kontrol.md` §3.2, `F10f-kontrol-2.md` §2 madde 2, `F10f-kontrol-3.md`
§3.1 ve Y1). Rehberde sıra değişmedi; iki kalem dar istisnada ("karar bekliyor"). Açık işler sondaki bölümde.
P10.5b (F10g, 14.11.2026) K56 (C) ve K57 (a) uygulandı, ikisi kapandı (`planlama/d158/F10g-gunluk.md`; bağımsız kontrol `F10g-kontrol.md`
GEÇER). Yeni madde açılmadı; açık işler sondaki bölümde.
P10.6 (pin kararı, 14.11.2026) → K58, açılıp aynı gün kapandı (`planlama/d158/pin-karari-gunluk.md` §7, §10; üç bağımsız kontrol).
Pano cevapları (#5 mesaj #23, #6 mesaj #21, #7 mesaj #22) K1 ve K14'e not oldu; öneriler sondaki bölümde "yeni soru" satırı, yeni madde
açılmadı.
P10.7a (kablo tablosu, 14.11.2026) → K59 kapalı kayıt (üçüncü bakış geçmedi, ek tur, dördüncü bakış `planlama/d158/P107a-kontrol-4.md`
GEÇER), K60 (Ö4, `planlama/adim3/kablolama-on-kararlar.md` §8; önce sondaki bölümde "yeni soru"), K61 (O-12,
`planlama/d158/kablo-tablosu-gunluk.md` §13); satın alma kalemleri K35 ve K4'e not. Orkestratörün bu paketteki kararları (O-1 … O-22)
K numarası almadı (sondaki bölüm).
P10.7b1 (rehberin elektrik tarafı tek kablo kaynağına bağlandı, 14.11.2026) → K62 (tur sayısı kaydı; `planlama/d158/F10h-gunluk.md`
§ 16.1), K63 (kontrol-4'ün iki talimat boşluğu; `planlama/d158/F10h-kontrol-4.md` § 3.1). Öbür açık işler toplu olarak sondaki bölümde
(P10.7b1).
P10.7b2a (K63 + 74 kablonun bağlama talimatı, 15.11.2026) yeni madde açmadı; K63 uygulandı ve kapandı: commit `4a097fb` "Lale P10.7b2a";
dört bağımsız kontrol (`planlama/d158/F10i-kontrol.md` DÜZELTME GEREKLİ, `-2.md` KAYNAK GEÇER, `-3.md` SON TUR GEÇER, `-4.md` COMMIT
EDİLEBİLİR); üç düzeltme turu (ikisi kaynak düzeyinde, biri basılı sayfa yerleşimi: `rehber/yazdir.html`, PDF tamlık denetimi); PDF 80
sayfa. Orkestratörün altı kararı (karar: orkestratör, 15.11; `kablolar.json` `kararlar` P7b2a-1…6) K numarası almadı, sondaki bölümde
(P10.7b2a); günlük `planlama/d158/F10i-gunluk.md` § 2. Tur sayısı K62'ye not (Ahmet'in bilgisine).
P10.7b2b (kayıt kapanışı, üç metin kusuru, denetim dişleri; 15.11.2026, kaynak düzeyinde) yeni madde açmadı; kontrol-3 ve kontrol-4'ün
açık işleri sondaki bölümde (P10.7b2a, kontrol-3 / -4), bu pakette yapılanlar işaretli; günlük `planlama/d158/F10j-gunluk.md`.
P10.8d (CAD açıkları, 20.–21.11.2026; `d2c6776`) → K67 (naylon kart burcu; `planlama/d158/P108d-gunluk.md` § 7, § 11; `P108d-kontrol.md`
§ 5 madde 7); günlük § 11'in öbür metinleri K53, K64 ve sondaki bölüme not oldu (21.11 kayıt eşitlemesi, P10.8e'ye göre güncellenerek).
P10.8e (rehber açıkları, 21.11.2026; `1db7a9c`) yeni madde açmadı; açık işleri sondaki bölümde (`P108e-gunluk.md` § 11, `P108e-kontrol.md` § 7–§ 8).
P10.8f (ufak dört, 21.11.2026; `f4870bf`) yeni madde açmadı; K67 açık, sonuç sayfasındaki aciliyet grubu A (orkestratör onayı,
`P108f-kontrol.md` § 2 gerekçesiyle); açık işleri sondaki bölümde (`P108f-gunluk.md` § 11–§ 12, `P108f-kontrol.md` § 10).
P10.8g (ufak beş, 22.11.2026; `8d6a7c7`) → K68 (F9c sayfasının yapısal 3 hatası; `planlama/d158/P108g-gunluk.md` § 5); öbür açık
işleri sondaki bölümde (`P108g-gunluk.md` § 10, § 12; `P108g-kontrol.md` § 4, § 8, § 11).
Y0s (sahte ESP32 simülasyonu, 22.11.2026; `0f469f4`; `dongu-158.md` paketi değil, `planlama/yazilim-plani.md` Y0–Y3'ün donanımsız ön
çalışması) → K69–K74 (simülasyon bulguları; `planlama/d158/Y0s-gunluk.md` § 3, § 11, `kod/SIMULASYON.md` "Simülasyonun gösterdiği
tasarım bulguları"); öbür açık işleri sondaki bölümde (`Y0s-gunluk.md` § 3, § 11; `Y0s-kontrol.md` § 9 ve "Yeniden kontrol").
Y0f (fizik simülasyonu, MuJoCo, 22.11.2026; `0ed416f`; `dongu-158.md` paketi değil, Y0s'un fizik katmanı) → K75–K80 (fizik bulguları;
`planlama/d158/Y0f-gunluk.md` § 5, § 10, `kod/SIMULASYON.md` "Fizik simülasyonu (Y0f)"); öbür açık işleri sondaki bölümde
(`Y0f-kontrol.md` § 7, § 9, § 10).

---

## K1 · Altıncı USB cihazı — KAPANDI
- **Soru:** `elektrik.md` 6 USB cihaz diyor, adı belli olan 5 (`elektrik.md:58`). Altıncısı ne ve nerede?
- **Seçenekler:**
  a) Cevap gelene kadar 5 cihaz; hub'da 2 port boş (bugünkü model: `KY/uygulama-notu.md:131-132`).
  b) Altıncı cihaz kafada: Pi'de boş port kalmaz, kablo boyundan inip geri çıkar; yerleşim B zayıflar, A öne geçer (`KY/secenekler.md:281`).
  c) Altıncı cihaz gövdede: hub'ın boş portuna girer, hub'da 1 port kalır.
- **Sayısal etki:** A'ya dönülürse boyun yuva kanalı %44,8 → %52,9, tilt payı 3,64 → 3,47, pan payı 2,21 → 2,16 (`KY/secenekler.md:17-19`).
  Tilt payı 3,47 ≥ 3,0 ve pan 2,16 ≥ 2,0 eşikleri yine sağlar (`dongu-158.md:25, §1 korunan değerler`).
- **Varsayılan:** a (`dongu-158.md:136, §4 K1`).
- **Bloke:** P4.1 ("6. cihaz Efe cevabına göre", `dongu-158.md:88, §3 P4.1`), P8.1 sipariş paketi.
- **Not (F8a P8.1, 09.11.2026):** maliyet etkisi a 0 TL; c 0 – 76,24 TL (Robotistan micro USB 1,5 m, stok 90; cihaz bilinmediği için kablo
  tipi doğrulanmadı); b doğrulanmadı (`planlama/d158/F8a-siparis.md` §6, §9 madde 8). Sipariş paketi varsayılan a ile K1'siz verilebiliyor.
- **Not (pano #5 mesaj #23, 13.11.2026):** Efe'nin tarafı yazdı: altıncı USB cihazı yok, sayı 5'e düzeltilsin; yazılımda da altıncı
  cihaz planı yok, kafa düzeni (B) değişmez. Aynı mesajda: ses ReSpeaker çıkışından verilirse (pano #7, sondaki "yeni soru") sayı 4'e iner.
  Bu, varsayılan a ile aynı.
- **Durum:** **kapandı** (14.11.2026; karar: orkestratör, Ahmet'in 13.11.2026 yetkilendirmesiyle; üç bağımsız kontrol, sonuncusu
  `planlama/d158/kablolama-onkarar-kontrol-3.md` **GEÇER** 14.11): **seçenek a**, altıncı
  cihaz yok; ses kararıyla (aşağıda "yeni sorular" madde 1) cihaz sayısı **4**, Pi port 2 ve hub'da 2 port boş. Gerekçe
  `planlama/adim3/kablolama-on-kararlar.md` §1. Önceki kayıt: Efe'ye soruldu, pano #5 (`dongu-158.md:136,150, §4 K1 ve §5 günlük`);
  `KY/secenekler.md:336`, `KY/uygulama-notu.md:151`.

## K2 · AI HAT+ zarfı × arka üst cıvata boss'u
- **Soru:** AI HAT+ 26T gelince zarfı boss'a giriyorsa boss mu taşınır, HAT yönü mü değişir?
- **Seçenekler:** a) boss'u taşı; b) HAT'i çevir (yön değiştir). Her ikisi de P1.3'te çakışma 0 olacak şekilde üretilir (`dongu-158.md:64, §3 P1.3`).
- **Sayısal etki:** bugün çakışma 77,69 mm³ `Arka kafa kabugu sag`, 7,97 mm³ somun, 3,18 mm³ cıvata (`KY/uygulama-notu.md:9`);
  zarf ile dizi arası 24,97 mm (`KY/uygulama-notu.md:64`). Zarf ölçüsü varsayım: 65 × 56,5, yığın 16, 30 g, CAD'de yok (`KY/secenekler.md:275`).
  Hangi seçeneğin pay ve kütleye etkisi olduğu P1.3'ten önce **ölçülmedi**.
- **P1.3 ölçümü (F1a, 08.11.2026):** betik `KY/hat_secenek.py` (bayrak `HAT_SECENEK=0/a/b`; ana model değişmedi, `kafa10_lib.SECENEK`
  varsayılanı bugünkü değer). Sonuçlar `KY/hat-secenek-0.json`, `-a.json`, `-b.json`; görseller `KY/gorsel/HAT-{0,a,b}-{arka,kesit}.png`.
  HAT ölçüsü üretici ürün özetinden: kart 65 × 56,5, delikler 58 × 49, 16 mm yığın başlığı (RP-008133-DS-1, Raspberry Pi Ltd, Ekim 2024,
  "Physical specification"). Kütle 30 g, bileşen zarfı 3,0 mm, yığın başlığının HAT üstünde 8,5 mm'si, FFC halkası 5 × 18 mm **varsayım**
  (üretici belgesinde yok). HAT takılınca Pi'nin 4 üst M2,5×5 vidası çıkar (yerine ayak + HAT vidası).
  - **Seçenek a (boss'u taşı):** arka duvar üst dikiş boss'u baş çerçevesinde (x −8, y 60) → (x −5, y 76): üst yarık bandının yüksekliğinde,
    iki yarık sütununun arasında (yarık kenarına 1 mm). Dikiş cıvatası ve ısıl gömme somun onunla taşınır.
  - **Seçenek b (yığını değiştir):** Pi 5 + AI HAT+ yığını 5 mm öne (baş çerçevesinde z +5; tabla burç delikleri ve tabla üstü kablo yolu
    zarfı da 5 mm öne). HAT'i çevirmek (yön) uygulanabilir değil: HAT Pi'nin GPIO başlığına yığın başlığıyla takılır, kart Pi ile aynı
    yönde durmak zorunda; yığını yükseltmek de çözmez, çünkü yığın başlığı sütunu boss yüksekliğini zaten geçiyor (`KY/hat_secenek.py` başlığı).

  | Ölçüt (kaynak anahtar) | 0: bugünkü model + HAT | a: boss taşı | b: yığın 5 mm önde |
  |---|---|---|---|
  | Kafa içi çakışma, HAT ile (`cakisma_hatli`, > 0,5 mm³) | 8 çift: arka kabuk sağ 28,09 + 13,63 + 66,44 mm³, somun 2,78 / 3,58 / 1,61, cıvata 0,56 / 2,62 | **0** | **0** |
  | Kafa içi çakışma, HAT'sız (`cakisma_hatsiz`) | 0 | 0 | 0 |
  | Eski zarf × parçalar (`eski_zarf_cakisma`) | 77,69 / 7,97 / 3,18 (bugünkü sayı tekrarlandı) | 0 | 0 |
  | HAT – dizi açıklığı (`aciklik.hat_dizi_mm`) | 24,97 mm | 24,97 mm | 24,97 mm |
  | HAT – en yakın parça (`aciklik.hat_en_yakin`) | 0 (çakışıyor) | 3,0 arka kabuk; boss somunu 6,3 | 2,05 arka kabuk sağ (boss); somun 3,55 |
  | HAT arka kenarı – arka duvar iç yüzü / yarık (`hat_arka_kenar_duvar_ic_mm`, `hat_yarik_mm`) | 3,0 / 3,0 mm | 3,0 / 3,0 mm | 8,0 / 8,0 mm |
  | HAT altı – Active Cooler (`hat_alti_sogutucu_mm`) | 1,4 mm | 1,4 mm | 1,4 mm |
  | HAT × "Fan yeri 30×30×10 (listede yok)" zarfı (`hat_fan_yeri_kesisim_mm3`) | 98,2 mm³ | 98,2 mm³ | 19,61 mm³ |
  | Vida erişimi: HAT vidaları yukarı, Ø6 alet (`erisim`) | 36,86 / 29,64 / 36,86 / 36,86 mm | aynı | aynı |
  | Vida erişimi: dizi vidası 1 aşağı, Ø8 alet | 57,77 mm (engel iskelet) | 57,77 mm | 27,55 mm (engel HAT bileşen zarfı) |
  | Vida erişimi: dikiş cıvatası dışarıdan, Ø6 | ≥ 60 mm | ≥ 60 mm | ≥ 60 mm |
  | Kafa grubu kütlesi, HAT ile / HAT'sız (`tork_hatli`, `tork_hatsiz` `.kafa_grubu_g`) | 1.598,9 / 1.570,8 g | 1.598,9 / 1.570,8 g | 1.598,9 / 1.570,8 g |
  | Tilt payı ±15°, HAT ile / HAT'sız (`.pay_tilt15`, kafa_montaj §6 yöntemi) | 3,30 / 3,64 | 3,30 / 3,64 | 3,37 / 3,70 |
  | Pan payı, HAT ile / HAT'sız (`.pan_pay_iki_hane`) | 2,20 / 2,21 | 2,20 / 2,21 | 2,20 / 2,21 |
  | Tilt −15°'de kafa – pan grubu en yakın (`tilt_sinir_en_yakin`) | 3,05 mm | 3,05 mm | 3,05 mm |
  | Baskı: arka kabuk sağ destek sorunu (`baski`, KL.baski_analiz) | 1 (bugün de 1, `kafa-analiz.json`) | 1 | 1 |

  Notlar: (1) Seçenek 0 satırındaki HAT × arka kabuk 108,16 mm³, bu betiğin ayrıntılı HAT takımıyla (kart + bileşen + başlık); 77,69 eski
  kutu zarfla. (2) Fan yeri zarfı HAT ile her seçenekte kesişiyor: K12'de fan seçilirse fan yeri taşınmalı (b'de kesişim küçük). (3) b'de
  kablo yolları 5 mm kaydı, kablo boyu/kütle yeniden hesaplanmadı (**doğrulanmadı**); tork kütlesindeki kablo kalemleri bugünkü yoldan.
  (4) Dizi vidası 0 ve 2 için aşağı erişim üç seçenekte de 0 mm çıkıyor (alet silindiri dizi kartının içinden başlıyor): ölçüm yöntemi sorunu,
  HAT'ten bağımsız, **doğrulanmadı**. (5) İki seçenekte de korunan değerler sağlanıyor (tilt ≥ 3,0, pan ≥ 2,0).
- **Varsayılan:** a, boss taşı (`dongu-158.md:137, §4 K2`).
- **Bloke:** P1.3'ün seçimi (iki çözüm de üretilir, seçim buraya), P6.1 tam model.
- **Not (F8a P8.1, 09.11.2026), bütçe sorusu:** AI HAT+ (26T) PAKET A'da (TÜBİTAK önerisi, okul toplamına girmez): Robotistan 6.978,88 TL,
  stok 23. Açık soru: TÜBİTAK desteği gelmezse kart okul bütçesine mi eklenir (+6.978,88; okul bütçesi 93.538,38 → 100.517,26)?
  Yerleşim seçeneği a/b'nin maliyet etkisi 0 (yalnız baskı geometrisi). Kaynak: `planlama/d158/F8a-siparis.md` §5.7, §6, §9 madde 9.
- **Durum:** açık (yalnız bütçe yarısı; `KY/uygulama-notu.md:149`).
- **Teknik yarı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b):** **seçenek a, boss taşınır** (baş çerçevesinde x −8, y 60 → x −5, y 76; dikiş cıvatası ve ısıl
  gömme somun onunla). Gerekçe: iki seçenekte de çakışma 0 ve korunan değerler sağlanıyor (not 5); b'de kablo yolları 5 mm kayıyor,
  kablo boyu / kütle yeniden hesaplanmadı (not 3). Ahmet'te açık: TÜBİTAK desteği gelmezse AI HAT+ (6.978,88 TL) okul bütçesine mi
  eklenir (F8a notu; takılması KT1 denemesine de bağlı, K10). Uygulaması açık: `KY/hat_secenek.py` a → kafa modeli, tam taramalı CAD
  paketinde (P6.1); rehber kafa adımı.
- **Uygulama (19.11.2026):** P10.7b2j'de modele girdi (paralel CAD dalı `lale-cad-b2j`; boss (x −8, y 60) → (x −5, y 76),
  `kafa10_lib.py`; `planlama/d158/F10s-gunluk.md` § 1, kontrol `F10t-gunluk.md` § 1.6). Ana dala birleşmesi ve tam üretim açık
  (`F10u-gunluk.md` "Birleştirme ve kapanış tarifi"). Rehber kafa adımında boss'un yeri yazılmıyor: metin değişmedi. Bütçe yarısı açık.

## K3 · Düz zeminde elde yük sınırı — KAPANDI
- **Soru:** Robot elinde en çok ne kadar yük taşısın (düz zemin)?
- **Seçenekler:** a) yük yok (yalnız boş el); b) ≤ 100 g her elde; c) ≤ 500 g yalnız düz zeminde, rampada yüksüz.
- **Sayısal etki (güncel model, `KY/uygulama-ivme.json`):**
  - Düz zemin devrilme payı (en kötü yön): 0 g 2,095, 100 g 2,055, 500 g 1,905 (`izgara_yuk_{0,100,500}g.a_sinir_pay15.duz_geri`).
  - Düz zemin fren 1,8 m/s²: 1,746 / 1,713 / 1,587 (`izgara_yuk_*.fren_pay.duz_min`); üçü de ≥ 1,5.
  - Rampa 5°: 1,517 / 1,477 / 1,327 (`izgara_yuk_*.a_sinir_pay15.rampa5_geri`); 100 g ve 500 g eşik 1,5'in altında.
  - Düzde devrilme sınırlamıyor; sınırı servo payı belirliyor (K9).
  - F1b P1.1 (akü 3,0 kg, 08.11.2026) sonrası aynı anahtarlar: düz 2,097 / 2,057 / 1,907; fren 1,748 / 1,714 / 1,589; rampa 5° 1,519 / 1,479 / 1,329
    (K9'daki 500 g rampa 1,327 → 1,329). 100 g ve 500 g rampada yine < 1,5; seçeneklerin sonucu değişmedi.
  - **P3.1 tablosu (F3a, 09.11.2026; `planlama/d158/F3a-yuk.json`, betik `F3a-yuk.py`, FreeCAD'siz, `uygulama_ivme.py` ve `dirsek_montaj.py`
    yöntemi aynen; 0 / 100 / 500 g UI ve DA sayılarını birebir üretti; B kontrolü KOŞULLU, koşullar uygulandı `F3a-kontrol.md`):** yük her iki elde.

    | Elde yük | Düz devrilme | Fren 1,8 | Rampa 5° | S1 | S2 | Dirsek |
    |---|---|---|---|---|---|---|
    | 0 g | 2,097 | 1,748 | 1,519 | 2,78 | 2,72 | 3,88 |
    | 50 g | 2,077 | 1,731 | 1,499 | 2,34 | 2,30 | 2,73 |
    | 100 g | 2,057 | 1,714 | 1,479 | 2,03 | 2,00 | 2,11 |
    | 200 g | 2,017 | 1,681 | 1,440 | 1,59 | 1,58 | 1,45 |
    | 500 g | 1,907 | 1,589 | 1,329 | 0,97 | 0,97 | 0,74 |

    Kaynak anahtarlar: `izgara_yuk_*.a_sinir_pay15.duz_geri`, `.fren_pay.duz_min`, `.a_sinir_pay15.rampa5_geri` (0 / 100 / 500 UI, 50 / 200
    `F3a-yuk.json P3_1.izgara`); servo DA `tork.sonuc` (0 / 500) ve `F3a-yuk.json P3_1.tablo` (50 / 100 / 200). Bilek her yükte ≥ 14.
  - Bağlayan ölçüt servo: pay ≥ 1 için ≤ 342 g (dirsek), pay ≥ 2 için ≤ 99 g (S2). Düz devrilme ≥ 1,5 1.000 g'a kadar, fren ≥ 1,5 810 g'a kadar tutuyor.
  - Rampa ızgara payı 50 g'da 1,499 (< 1,5); kollar ev pozunda 100 g ile 1,601, 500 g ile 1,563.
  - AI HAT+ (K2; 30 g varsayım, Pi'nin 4 üst vidası çıkınca net 28,1 g: HS `kafa_grubu_g` farkı) eklenince yüksüz rampa 1,519 → 1,515, düz 2,097 → 2,093
    (a ve b aynı; 30 g ile de 1,515); sonuç değişmiyor.
  - İvme torkuyla (60° / 0,4 s) S1 payı 100 g'da ≈ 1,1, 200 g'da < 1 (B kaba tahmini, `F3a-kontrol.md`; taslak-170 kol ataleti; doğrulanmadı).
- **Önerilen varsayılan (F3a P3.1 sonrası; öneri, karar Ahmet'in):** b, her elde ≤ 100 g (iki elde toplam ≤ 200 g), yalnız düz zeminde; rampada yüksüz.
  c (500 g) ancak K9 b ile (500 g'da S1 / S2 0,97, dirsek 0,74). Alternatif: rampada kollar ev pozunda zorlanırsa ≤ 100 g (1,601; SO Ç7'ye bağlı:
  `planlama/d158/servo-10-oneri.md` Ç7). Önceki ön öneri: `dongu-158.md:153, §4 K3`.
- **Bloke:** P3.1'in önerisi, P3.2, P9.3 rapor.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek b**, her elde ≤ 100 g (iki elde toplam ≤ 200 g), yalnız düz zeminde;
  rampada yüksüz. K9 a ile aynı sınır. Gerekçe: bağlayan ölçüt servo payı (P3.1 tablosu: 100 g'da S2 2,00, pay ≥ 2 için ≤ 99 g);
  100 g'da rampa 1,479 < 1,5. **Şart denetimi (karardan önce, salt okuma):** 2209-B önerisinin nihai metni
  (`tubitak-2209b/teslim/TYBS-arastirma-onerisi-v14.md`) ve `tubitak-2209b/BAGLAM.md` elde taşıma yükü vaat etmiyor: yük / kg /
  taşıma geçen cümleler 4 saatlik "tipik yük" testi (elektrik yükü), model kütlesi 25,8 kg ve itme testi (65 / 25 N); elde yük, kg
  ya da gram vaadi yok. Uygulaması açık: el yükü kuralı yazılımda (Efe'ye bilgi), P9.3 rapor dili, rehber kullanım notu.
  Önceki kayıt: `qled-cerceve-tasarim-notu.md:128`; KZ2: `planlama/y3/Y3-kontrol.md:115`, `planlama/kararlar-2026-10-29.md:23-24`.

## K4 · Listede olmayan 6 kablo kalemi — KAPANDI
- **Soru:** USB-A uzatma ~30 cm, USB-A uzatma ~1 m, L USB-A dirsek, kısa micro USB, hoparlör kablosu ~1,1 m, L 3,5 mm fişli kısa kablo
  (`KY/uygulama-notu.md:134`) malzeme listesine girsin mi?
- **Seçenekler:** a) `maliyet.json`'a "koşullu" kalem, fiyat satıcı sayfası doğrulanınca; b) bütçe dışı, ekip karşılar; c) v4 listesine kesin kalem.
- **Sayısal etki:** sipariş boyları 920, 270, 110, 1.030, 40 mm ve dirsek (`KY/uygulama-notu.md:106-112`). TL etkisi **doğrulanmadı** (fiyat yok).
- **Varsayılan:** a (`dongu-158.md:139, §4 K4`).
- **Bloke:** P4.2, P8.1.
- **Not (F4a, 09.11.2026):** P4.2 (09.11): 9 kablo/fiş adayı + PAM8403 + USB ses kartı `maliyet.json`'a fiyatsız (`fiyat_bekliyor`, toplam dışı) eklendi; fiyat P8.1'de.
- **Not (F8a P8.1, 09.11.2026):** 4 kablo sayfada fiyatlandı: USB-A uzatma 30 cm 77,46 (Robotistan), 1 m 214,20 (Motorobit), kısa micro USB
  38,42 (Robotistan), hoparlör kablosu 2 × 30,60 (Motorobit); toplam **+391,28 TL** (a: koşullu, genel toplam dışı, 0; c: +391,28).
  L USB-A dirsek ve L 3,5 mm kısa kablo onaylı sitelerde bulunamadı. `maliyet.json` (09.11, P8.1 kaydı): dört satır fiyatlı ve
  `secenek: kosullu` (koşullu toplama giriyor), iki satır `fiyat_bekliyor` kaldı. F8a önerisi: bu iki kablo P4.2'de kablo yarıçapıyla
  yeniden değerlendirilsin (`planlama/d158/F8a-siparis.md` §5.3, §6, §9 madde 6).
- **Not (P10.7a, 14.11.2026):** Pi → hub uzatması USB 2.0 küçük fişli oldu (fiyat bekliyor, koşullu K4'te kaldı); o ve L 3,5 mm kısa kablo
  onaylı satıcılarda yok; başka satıcı kararı K35 notunda.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek a**, zaten uygulanmış (F8a notu: dört satır fiyatlı ve `secenek: kosullu`, iki
  satır `fiyat_bekliyor`); bu yalnız kayıt kapanışı. Onaylı satıcı dışı alım K35'te (Ahmet). Kaynak: `KY/uygulama-notu.md:150`,
  `KY/secenekler.md:341`.

## K5 · Hub ve ses kartı arka kabuk yan duvarında, servis için kabul mü — KAPANDI
- **Soru (eski düzen):** `qled-cerceve-tasarim-notu.md:147`.
- **Seçenekler o zaman:** a) arka kabuk yan duvarı (kafa açılmadan erişim yok); b) başka yer (secenekler A/B/C).
- **Sayısal etki:** B'de hub gövde servis kapağının içinde, 7 cıvatalı kapakla erişim, kafa ve QLED açılmıyor (`KY/secenekler.md:304`);
  hub kapak dayamasına 0,25 mm, göğüs bandına 3,17 mm (`KY/uygulama-notu.md:58`).
- **Durum:** kapandı. Ahmet 05.11 B + R1'i seçti (`KY/uygulama-notu.md:3`, `KY/secenekler.md:1`); hub gövdeye, ses kartı ve PAM kafanın sol
  duvarına taşındı, modele işlendi (`d26c7e7`). Soru eski yerleşime aitti. Ses kartı ve PAM kafada sol duvarda kaldı
  (`KY/secenekler.md:12`); servis erişimleri B seçimiyle kabul edilmiş sayılır, ayrı bir onay kaydı yok.

## K6 · Hoparlör ekseni: duvara paralel mi, yatay eksene kama mı — KAPANDI
- **Seçenekler:** a) duvara paralel (bugünkü model: eksen yatayın 35° altında, kama yok, `KY/uygulama-notu.md:59`); b) yatay eksene kama.
- **Sayısal etki:** 1,6 m kulak yüksekliğinde 1 m'deki dinleyiciye eksen dışı açı a) 68,1°, b) 33,2° (`KY/secenekler.md:240`).
  b geometrik olarak sığıyor (duvara 0,41 mm, ekrana 23,29 mm) ama kama boşluğu 0,5–28 mm, ayrı akustik hazne sorunu (`KY/secenekler.md:243`).
  Duyulabilirlik **ölçülmedi** (`KY/secenekler.md:253`).
- **Varsayılan:** a, ölçümden sonra yeniden (`dongu-158.md:141, §4 K6`).
- **Bloke:** P1.7 hoparlör kabı tutucu, P8.3 akustik test.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek a**, duvara paralel (model zaten a); P8.3 akustik ölçümünden sonra yeniden
  bakılır. Gerekçe: b'nin kama boşluğu (0,5–28 mm) ayrı akustik hazne sorunu; duyulabilirlik ölçülmedi. Uygulaması açık: P8.3 akustik
  test kâğıdı. Önceki kayıt: `KY/secenekler.md:337`.

## K7 · Dizi kabuğun altında: "kafanın üstü" böyle kabul mü — KAPANDI
- **Seçenekler:** a) kabul: dizi kabuğun 2,5 mm altında, delikli tavan (`KY/secenekler.md:299`); b) dizi kabuğun üstüne.
- **Sayısal etki:** b en az 13 mm boy aşar (`KY/secenekler.md:286`): boy 1.580,0 → ≥ 1.593 mm, korunan değer "boy 1.580,0" bozulur
  (`dongu-158.md:24, §1 korunan değerler`). Mikrofon-hoparlör a ile 574,3 mm ≥ 400 (`KY/uygulama-olcum.json mic_hoparlor.poz_min_mm`).
- **Varsayılan:** a (`dongu-158.md:142, §4 K7`).
- **Bloke:** P9.3 (rapor dili). 2209-B v14 metni değişmeyecek (`dongu-158.md:39, §2 2209-B kuralı`); soru yalnız ifadenin kabulü.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek a**, "kafanın üstü" ifadesi kabul (dizi kabuğun 2,5 mm altında, delikli tavan).
  Gerekçe: b boyu ≥ 1.593 mm yapar, korunan "boy 1.580,0" bozulur; 2209-B metni değişmez. Uygulaması açık: P9.3 rapor dili. Önceki
  kayıt: `KY/secenekler.md:339`.

## K8 · H1 sigorta erişimi — KAPANDI
- **Seçenekler o zaman:** a) açıklık ±32 kalır, kutu gelince ölçülür, uçtaki iki yuva yedek; b) dolgu şeridi dikişlerini kaydırıp
  açıklığı ±44'e çıkar, kabuk yeniden (`planlama/y3/Y3-kontrol.md:107-108`).
- **Sayısal etki:** 1 × 6 dizilişte uçtaki 2 sigorta kapak altında; 2 × 3'te 6'sı açıkta (`Y3-kontrol.md:41-42`).
- **Durum:** kapandı. "KARAR 29.10: (a)" (`Y3-kontrol.md:109`), commit `f95f96b` ("H1 uç yuvalar yedek").
  Kalan iş karar değil: kutu alınınca ölçüm (P8.3).

## K9 · El yükü 0,5 kg: servo değişimi mi, 100 g sınırı mı — KAPANDI
- **Seçenekler:** a) el yükü ≤ 100 g (yazılım ve kullanım kuralı); b) S1/S2 ve dirsek için daha güçlü servo.
- **Sayısal etki:** 0,5 kg'da S1/S2 payı 0,97, dirsek 0,74 (< 1); 2× pay için ~100 g (`planlama/kararlar-2026-10-29.md:24`).
  1,58 m modelinde yeniden hesaplandı (F3a P3.2, 09.11.2026, `F3a-yuk.json P3_2`): 500 g elde S1 0,97, S2 0,97, dirsek 0,74;
  1,65 m sayılarıyla aynı (kol geometrisi ve kütlesi değişmedi, DA 400,5 g). b seçilse de 500 g ile rampa payı 1,329 < 1,5
  (`KY/uygulama-ivme.json izgara_yuk_500g.a_sinir_pay15.rampa5_geri`, F1b P1.1 sonrası): rampada yük yine yasak kalır (yalnız kollar ev pozunda 1,563).
  b'nin maliyeti ve kütle etkisi **hesaplanmadı**.
  - **b'nin servo gereksinimi** (F3a, aynı statik yöntem, el ucunda 500 g): pay ≥ 1 için S1 ≥ 31,2, S2 ≥ 31,5, dirsek ≥ 12,6 kg·cm stall;
    pay ≥ 2 için S1 ≥ 62,4, S2 ≥ 63,0, dirsek ≥ 25,2 kg·cm. Daha ağır dirsek servosu S1 / S2 torkunu da büyütür; bu etki ve maliyet **hesaplanmadı**.
  - Pan / tilt için karar gerekmiyor (F3a P3.2): en düşük K2 a, kod sınırında tilt 3,27 ≥ 3,0, pan 2,16 ≥ 2,0 (pan ekstrapolasyon).
- **Varsayılan:** a (`dongu-158.md:144, §4 K9`). F3a sonrası öneri değişmedi: a (her elde ≤ 100 g; K3 b ile aynı sınır). Öneri; karar Ahmet'in.
- **Not (F8a P8.1, 09.11.2026), b'nin maliyeti (sayfa fiyatları; kütle etkisi yine hesaplanmadı):**
  - pay ≥ 1: dirsekte 2 MG996R → DS3218MG (2 + 1 yedek) **+2.332,50 TL** (Robocombo 980,00, stok 4; ikinci satıcı Motorobit 1.315,80 ile +3.339,90).
  - pay ≥ 2: 6–8,4 V'ta stoklu ≥ 62,4 kg·cm servo yok: Motorobit RDS5180 80 kg (2.876,40) ve RDS51150 150 kg (3.672,00) tükendi;
    Robocombo DES220 220 kg **24 V** 15.075,00 stok 5 (24 V servo hattı gerekir). DS5160 60 kg·cm (5 adet +3.195,00) eşiğin altında
    (60 < 62,4). Dirsek ≥ 25,2 için DS3235: +4.819,50. Kaynak: `planlama/d158/F8a-siparis.md` §6, §9 madde 7; `F8a-kontrol.md` §2.3.
- **Bloke:** P3.2, P5.1 (servo modeli sütunu), P8.1.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek a**, el yükü ≤ 100 g (yazılım ve kullanım kuralı; K3 b ile aynı sınır); servo
  değişmez, 0 TL. 2209-B şart denetimi K3'te (elde yük vaadi yok). Uygulaması açık: yazılım kuralı (Efe'ye bilgi); P5.1 servo sütunu
  değişmez. Önceki kayıt: `kararlar-2026-10-29.md:23`.

## K10 · PAM8403 5 V besleme noktası — KAPANDI
- **Seçenekler:** a) D24V50F5 (Pi hattı); b) SY8205 (kafa ekranı hattı); c) ayrı küçük düşürücü.
- **Sayısal etki:** a) Pi hattı normalde 2,67 A, 5 A'nın %53'ü (`elektrik.md:24`); PAM tepesi 0,71 A ile tepe 3,28–3,38 A, %66–68
  (`KY/uygulama-notu.md:98`). b) ekran hattı 0,9 A **varsayım**, 3,7 A'nın %24'ü (`elektrik.md:25`); PAM eklenince ~1,6 A, ekran
  akımı ölçülmeden belirsiz. c) maliyet ve yer **doğrulanmadı**. Akımların hepsi hesap, ölçülmedi.
- **Varsayılan:** a (model bunu varsayım olarak kullanıyor: `KY/uygulama-notu.md:97`; P1.2 tanımı da a: `dongu-158.md:63, §3 P1.2`).
- **Bloke:** P1.2 (`elektrik.md` metni), P4.1, P8.3 (PAM akımı testi).
- **Not (F4a B çekincesi, 09.11.2026):** PAM tepe 0,71 A (`uygulama-notu.md:98`); Pi tam yük tepesiyle birlikte ölçülmeden 'sınırda değil' denmez (P8.3 testi).
- **Not (F8a P8.1, 09.11.2026):** maliyet etkisi a ve b 0 TL; c +61,20 TL (Motorobit 5 V 3 A düşürücü, stok 459; ikinci Robotistan
  163,45, stok 361); yer ve ölçü doğrulanmadı (`planlama/d158/F8a-siparis.md` §6, §9 madde 8).
- **Durum:** **kapandı**, masa testine bağlı kabul (14.11.2026; karar: orkestratör, Ahmet'in 13.11.2026 yetkilendirmesiyle; üç bağımsız
  kontrol, sonuncusu `planlama/d158/kablolama-onkarar-kontrol-3.md` **GEÇER** 14.11): **seçenek a**, PAM8403 D24V50F5'ten (Pi hattı). Pi hattı 5 V bütçesi (hesap): Pi + soğutucu tam yük 2,40 + ReSpeaker
  0,18 + hub 0,13 + QLED Touch ~0,05 + kamera 0,14 + PAM tepesi 0,71 ≈ **3,61 A (%72)**; AI HAT+ (güç değeri resmî değil) ile ≈ 4,11–4,51 A
  (%82–90). **Şart (KT1):** Pi stres + en yüksek ses (+ takılıysa AI HAT+) altında düşük gerilim uyarısı yok (`vcgencmd get_throttled` = 0x0) ve hat ≲ 4 A (DC pens ya da şönt; Pi girişi `pmic_read_adc`
  EXT5V_V); geçmezse **b**
  (PAM SY8205'ten: SY8205 ≈ 1,61 A, %44; kablo yine tek, uç SY8205 çıkışı, PAM hattına küçük sigorta). **AI HAT+ siparişi / takılması bu
  denemeye bağlı.** Gerekçe: D24V50F5 korumalı (SY8205 sayfası koruma yazmıyor), ses kaynağı ReSpeaker ile aynı çıkış toprağı, model zaten a.
  Acil stopta enerjili (F3). 0 TL. `planlama/adim3/kablolama-on-kararlar.md` §2. Önceki kayıt: `KY/secenekler.md:338`, `KY/uygulama-notu.md:152`.

## K11 · Göğüs ekranı 12 V dalının girişi — KAPANDI
- **Soru:** Dal ana anahtardan sonra mı, röle K1'in anahtarlı barasından mı alınsın? Bu, ekranın acil stopta açık kalıp kalmayacağını
  belirler (`elektrik.md:55` "karar yok").
- **Seçenekler:** a) ana anahtar sonrası, röle öncesi (sigorta kutusundan ayrı 2 A dal): acil stopta ekran açık; b) anahtarlı bara: acil stopta ekran kapanır.
- **Sayısal etki:** dal mini 2 A, ekran ~0,5 A @ 12 V (`elektrik.md:316`, `:19`); F1 20 A anahtarlı bara (`elektrik.md:60`).
  Kafa F3 5 A dalı röleden önce (`elektrik.md:60`): Pi acil stopta açık kalıyor.
- **Varsayılan:** a. Gerekçe: Pi açık kaldığı için ekran acil stop durumunu gösterebilir. Bu bir öneri; güvenlik açısından **doğrulanmadı**.
- **Bloke:** P4.1, P4.2 (kablo boyu), P7.2 (göğüs ekranı montaj adımı, `R-gunluk.md:33-35`).
- **Not (F8a P8.1, 09.11.2026):** maliyet etkisi ≈ 0 TL: iki seçenekte parçalar aynı (12 V regülatör, mini yuva, 2 A sigorta v4'te);
  kablo boyu farkı ölçülmedi (`planlama/d158/F8a-siparis.md` §6, §9 madde 8).
- **Durum:** **kapandı** (14.11.2026; karar: orkestratör, Ahmet'in 13.11.2026 yetkilendirmesiyle; üç bağımsız kontrol, sonuncusu
  `planlama/d158/kablolama-onkarar-kontrol-3.md` **GEÇER** 14.11):
  **seçenek a**, dal sigorta kutusunun 6. yuvasından, **F6 3 A standart (ATO) bıçak** (bulunamazsa 5 A standart; ana anahtar sonrası, röle öncesi;
  ayrı hat yuvası kalkar; kutunun yuvaları ortak baralıysa korumasız ara kablo yok, ayrı girişliyse giriş köprüleri 12 AWG, kısa, tek giriş
  klemensinden, teslimde bakılır, KT3); **acil stopta ekran açık** (hareket üretmez, durumu gösterir; b'nin güvenlik kazancı yok). Giriş (regülatör verimi
  %80 varsayım): ekran tipik ile ≈ 0,59 A @ 12,8 V; ekran en çok 1 A (12 V / 1 A adaptör) ile 10 V'ta ≈ 1,5 A = 3 A'in %50'si. Maliyet:
  hat sigortası yuvası 5 → 4 (−36,72 TL), standart 3 A sigortanın fiyatı bekliyor; listedeki mini sigortalar kutuya girmez (F5 2 A ve F4 5 A da standart). Kutu 1 × 6 dizilişliyse F6 kapak altındaki uç yuvalardan
  biri olur (K8 notu, rapor §3). Modele / BOM'a ekleme K52'nin işi. `planlama/adim3/kablolama-on-kararlar.md` §3.

## K12 · Kafa havalandırması: mevcut yarıklar mı, 30 mm fan mı — KAPANDI
- **Seçenekler:** a) mevcut arka yarıklar, fan yeri ayrılı ama parça yok; b) 30 mm egzoz fanı şimdi.
- **Sayısal etki (el hesabı):** normal 19,8 W'ta kapalı 49,7 °C, yarıklı 48,2 °C, fanlı 36,9–39,1 °C; yükte 22,9 W'ta 52,8 / 50,9 /
  38,0–40,5 °C (`qled-cerceve-tasarim-notu.md:114-117`). Sınır: servo 55 °C, tilt servo gövdesi 50 °C (`qled-cerceve-tasarim-notu.md:119`).
  Yarıklı sonuç yükte 0,9 K aşım veriyor; hesap karşılaştırma içindir.
- **Varsayılan:** a; stres testinde tilt servo gövdesi 50 °C'yi geçerse fan eklenir (`qled-cerceve-tasarim-notu.md:119`).
- **Bloke:** P8.1 (fan kalemi), P8.3 (ısı testi kâğıdı).
- **Not (F8a P8.1, 09.11.2026):** a 0 TL; b 30 mm 12 V fan +66,07 TL (Motorobit, stok 526; ikinci Robotistan 90,87, stok 97). Fan yeri
  zarfı AI HAT+ zarfıyla kesişiyor (K2 notu) (`planlama/d158/F8a-siparis.md` §6, §9 madde 8).
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek a**, mevcut yarıklar, fan yeri ayrılı; stres testinde tilt servo gövdesi
  50 °C'yi geçerse 30 mm fan eklenir (+66,07 TL, alımı o zaman Ahmet'in onayıyla). Fan yeri zarfı AI HAT+ ile kesişiyor (K2 not 2):
  fan gerekirse fan yeri taşınır. Uygulaması açık: P8.3 ısı testi kâğıdı (eşik 50 °C).

## K13 · ReSpeaker LED'leri görünmese olur mu
- **Seçenekler:** a) görünmesin (bugün 12 LED kabuğun altında); b) ışık borusu ya da saydam parça.
- **Sayısal etki:** 12 LED kabuğun altında kalıyor (`KY/secenekler.md:330`); dizi kabuğun 2,5 mm altında (`KY/secenekler.md:299`);
  ReSpeaker Ø70 (`KY/yerlesim_lib.py:54`). a için değişiklik yok. b için ışık borusu ya da saydam parçanın ölçüsü, kütlesi ve
  baskı etkisi **hesaplanmadı**.
- **Varsayılan:** a.
- **Bloke:** yalnız b seçilirse P4.3 ve P6.1.
- **Durum:** açık (`KY/secenekler.md:340`).

## K14 · Boyun demeti (Efe teyidi) — KAPANDI
- **Soru:** Göğüs ekranı HDMI'si ve hub uzatması boyundan iniyor; Efe'nin eski kuralı "HDMI ve CSI boyundan geçmez"di
  (`planlama/yazilim-plani.md:64`, HEAD). Efe bu düzeni kabul ediyor mu?
- **Seçenekler:** a) CAD'deki gibi: boyunda 12 V + tilt + HDMI + hub uzatması + hoparlör (`KY/uygulama-notu.md:99`);
  b) eski kural: göğüs ekranı boyundan sinyal almaz, başka sürücü gerekir (çözüm modellenmedi).
- **Sayısal etki:** a ile boyun yuva kanalı %44,8 (`KY/uygulama-notu.md:26`); HDMI yolu 757 mm, sipariş 950 (`KY/uygulama-notu.md:114`).
  b'nin etkisi **hesaplanmadı**.
- **Varsayılan:** a.
- **Bloke:** P5.2, P5.3 (pano mesajı), P4.1.
- **Not (pano #6 mesaj #21, 13.11.2026):** Efe'nin tarafı yazdı: boyun düzeni yazılım açısından kabul; tek çekince mekanik (≈ 950 mm
  HDMI'nin pan / tilt ekleminden geçmesi, ince / esnek kablo ve büküm payı bizde). Masada ≈ 1 m HDMI denemesi (soru f) cevapsız.
- **Durum:** **kapandı** (14.11.2026; karar: orkestratör, Ahmet'in 13.11.2026 yetkilendirmesiyle; üç bağımsız kontrol, sonuncusu
  `planlama/d158/kablolama-onkarar-kontrol-3.md` **GEÇER** 14.11): **seçenek a**,
  CAD'deki 5 kablo (69,9 mm², servo kanalı %44,8), CAD değişikliği yok. **Alınacak kablo şartı:** göğüs HDMI'si ince / esnek, Ø ≤ 6 mm,
  micro HDMI fişi ≤ 7 mm kalın (MJ:191'in ölçüleri bilinmiyor); hub uzatması **USB 2.0**, erkek fiş gövdesi ≤ 13 × 7 mm (MJ:137 USB 3.0,
  büyük ihtimalle geçmez), HDMI'den önce geçirilir. Kablolar bu şartlarla 16.11'de sipariş edilir. Servo kanalı 20 × 7,8 mm kapalı tünel, iki dik dönüş: **demet kurulmadan
  önce, teslimde, tünelin basılmış kısa deneme parçasında elle fiş geçirme denemesi zorunlu** (parça P10.7 baskı listesine); geçmezse fişsiz geçirip yeniden sonlandırma (USB lehimli fiş), HDMI için şerit (FPC) +
  takılır uç adaptörleri. Demet yazıldığı gibi kurulamayabilir; deneme belirler (Ahmet'e risk notu, rapor §4). Pan halkası ±90. Demet bağlanmadan
  (bağ / kılıf) önce Efe'nin reset cevabı beklenir (rapor §7; tel gerekirse bükümlü çift, servo kanalı ≈ %46). Kablajda teyit: masa denemesi (pano #6 soru f, cevapsız), boyun içi dört geçiş elle, büküm. Görüntü gelmezse ayrı karar.
  `planlama/adim3/kablolama-on-kararlar.md` §4. Önceki kayıt: `KY/uygulama-notu.md:154`.

## K15 · Omuz bölümü taraması ve omuz regresyonu — KAPANDI
- **Seçenekler o zaman:** a) koş (~4,8 sa, `KY/uygulama-notu.md:148`); b) koşma, sonuç dosyası karışık kalsın (`carpisma-sonuc.json tek_kosu` false).
- **Durum:** kapandı. Ahmet 08.11: "uzun taramalar (omuz, tam model) sırası gelince, saat fark etmeksizin koşar" (`dongu-158.md:43-44, §2 "Açık onaylar"`). P2.2'de koşacak.

## K16 · MAX98357A mı, PAM8403 + USB ses kartı mı — KAPANDI
- **Seçenekler o zaman:** a) MAX98357A (I2S); b) PAM8403 + USB ses kartı (`qled-cerceve-tasarim-notu.md:145`).
- **Durum:** kapandı. Ahmet 04.11: PAM8403 + USB ses kartı (`KY/secenekler.md:8`). Modelde MAX98357A 0 parça
  (`KY/uygulama-notu.md:57`; `kafa10_lib.py:402` "MAX98357A cikti"; `kafa-bom.csv` ve `robot-bom.csv`'de yok). Yalnız eski 7" kod
  (`kafa7_parcalar.py:489`) ve yorum/rapor metinlerinde geçiyor: P1.2'nin model kısmı zaten yapılmış, metin kısmı kalıyor.
- **Not (14.11.2026):** ses yolu değişti, bkz. `planlama/adim3/kablolama-on-kararlar.md` §5: PAM8403 girişi ReSpeaker'ın 3,5 mm
  çıkışından, USB ses kartı yedek. **Bu, Ahmet'in 04.11 seçimini (b: PAM8403 + USB ses kartı) değiştirir**; masa denemesine bağlı (KT2),
  geçmezse 04.11 düzeni (USB ses kartı Pi port 2'ye).

## K17 · Yerleşim A/B/C, dizi R1/R2, ReSpeaker kafada mı — KAPANDI
- **Seçenekler o zaman:** A hub kafada, B hub gövdede, C hoparlör kafada; R1 / R2 (`KY/secenekler.md:14-20`, `:334-335`); ReSpeaker kafada mı
  (`qled-cerceve-tasarim-notu.md:146`).
- **Sayısal etki:** C'de mikrofon-hoparlör 222,2 mm < 400 (`KY/secenekler.md:16`).
- **Durum:** kapandı. "Seçim: B + R1, 05.11.2026, uygulandı" (`KY/secenekler.md:1`; `KY/uygulama-notu.md:3`), commit `d26c7e7`.

## K18 · `tubitak-2209b/` depoya girsin mi
- **Seçenekler:** a) dışla, `.gitignore`'a yaz; b) commit.
- **Sayısal etki:** 251 yol, 102 MB (`du -sh`); docx yedekleri, hakem raporları, kişi adları. Depo açık (`gh repo view`: PUBLIC).
  a'da `elektrik.md:10` (çalışma kopyası) `tubitak-2209b/BAGLAM.md` ve v4 xlsx'e atfı temiz klonda boşa düşer.
- **Varsayılan:** a. 2209-B dosyalarına dokunulmaz (`dongu-158.md:39, §2 2209-B kuralı`); `.gitignore` yalnız depo dosyasıdır, klasöre dokunmaz.
- **Bloke:** P0.1 kabul ölçütü ("git status yalnız bilinçli dışlananlar", `dongu-158.md:54, §3 P0.1`).
- **Durum:** açık (P0.1).

## K19 · `kvkk/` depoya girsin mi
- **Seçenekler:** a) dışla; b) commit.
- **Sayısal etki:** 16 dosya, 3,1 MB; docx'te proje yürütücüsü adı ve üniversite; `kvkk/fiyatlar.md:3` "Bu dosya iç dosyadır" diyor (`saglayici-secimi.md:3` kendini "asistan taslağı" diye tanımlıyor; "iç dosya" ifadesi orada yok).
- **Varsayılan:** a.
- **Bloke:** P0.1.
- **Durum:** açık (P0.1).

## K20 · `rapor/` (tek sayfa rapor) depoya girsin mi
- **Seçenekler:** a) dışla; b) yalnız son sürümler (`Lale-tek-sayfa.*`, `Lale-2209B-tek-sayfa.*`, `lale158-model.js`, `lale158-patlatma.js`,
  iki PNG, `vendor/`); c) hepsi (ara sürümler dahil).
- **Sayısal etki:** 20 dosya, 11 MB; `lale158-model.js` 2,0 MB. Sayfada ekip üyelerinin ve danışmanın adları var. Ahmet'in adı
  HEAD'de 6 izlenen dosyada zaten var (`git grep -l HEAD`, ör. `KY/secenekler.md:8`, `KY/uygulama-notu.md:3`); diğer üç öğrencinin
  soyadı ve danışmanın adı izlenen dosyalarda 0 sonuç. b'de 10 ara sürüm dosyası (`-v1*`, `-v2*`) yerelde kalır.
- **Varsayılan:** a (diğer üç öğrencinin soyadı ve danışmanın adı açık depoya ilk kez girer, onların onayı kayıtta yok; karar Ahmet'in).
- **Bloke:** P0.1.
- **Durum:** açık (P0.1).

## K21 · `KY/kaynak/` satıcı ve üretici dosyaları
- **Seçenekler:** a) dışla, indirme adresini `.gitignore` yorumuna yaz (emsal `.gitignore:6-9`, "üreticinin büyük dosyaları depoya girmez");
  b) commit.
- **Sayısal etki:** 5 dosya, 3,0 MB; ReSpeaker STEP 2,8 MB, lisansı **doğrulanmadı**; iki satıcı fotoğrafı izinsiz (`tubitak-2209b/BAGLAM.md:224`
  Şekil 3 gerekçesi). a'da temiz klonda `kafa10_lib.py:78` STEP'i bulamaz: kafa modülü dosya indirilmeden üretilemez.
- **Varsayılan:** a.
- **Bloke:** P0.1; P6.1 yalnız temiz klonda koşulursa.
- **Durum:** açık (P0.1).

## K22 · `tasarim/solidworks/` ve hareket döngüsü makrosu
- **Seçenekler:** a) `step_renkli.py`, `step_duz.py`, `renkler.md` ve `lale_dongu.FCMacro` + `.bat` commit, iki STEP dışla;
  b) hepsini dışla; c) hepsini commit.
- **Sayısal etki:** `Lale-1650-duz.step` 28,3 MB, 1,65 m (eski); b'de makro renk tablosunu bulamaz (`lale_dongu.FCMacro:216-226`).
  Önceki brief'ler klasörü commit'e almamıştı (`planlama/y2/Y2b-brief.md:15`, `planlama/y3/Y3-brief.md:25`); bu orkestratör kuralıydı, Ahmet kararı kayıtta yok.
- **Varsayılan:** a.
- **Bloke:** P0.1.
- **Durum:** açık (P0.1).
- **Not (F4b B, 09.11.2026):** izlenmeyen `tasarim/solidworks/renkler.md:63` takma ad taşıyor; klasör depoya alınırsa önce temizlenmeli
  (`planlama/d158/F4b-kontrol.md` madde 20).

## K23 · 03.11 ara çıktıları
- **Soru:** `planlama/y2/Y2b-ivme.json`, `tasarim/freecad/montaj/yerlesim-kontrol.json` ve 13 kabuk görseli 03.11 koşusundan (QLED, çerçeve
  ve 05.11 kabuğundan önce) değişmiş duruyor (`qled-cerceve-tasarim-notu.md:19`).
- **Seçenekler:** a) "ara çıktı, eski" mesajıyla commit; P6.1 yeniden üretir; b) commit etme; `git status` P6.1'e kadar kirli kalır.
- **Sayısal etki:** Y2b-ivme kütlesi 25.467,9 g (çalışma kopyası `kutle_g`), HEAD 24.796,1 g (1,65 m), güncel model 25.910,6 g
  (`KY/uygulama-ivme.json ev.kutle_g`). Korunan değerlerin hiçbiri bu dosyalardan okunmuyor (`planlama/d158/regresyon.py`).
- **Varsayılan:** a.
- **Bloke:** P0.1.
- **Durum:** açık (P0.1).
- **Not (F1b P1.1, 08.11.2026):** `planlama/y2/Y2b-ivme.json` P1.1 güncel modelle yeniden üretti (`planlama/y2/Y2b-ivme.py`, akü 3,0 kg):
  ev kütlesi 26.115,6 g, yüksüz rampa5_geri 1,519 (`KY/uygulama-ivme.json` ile aynı). Artık 03.11 ara çıktısı değil. K23'ün öteki dosyaları
  (`montaj/yerlesim-kontrol.json`, `kabuk/gorsel/*.png`) bilerek yazılmadı, 03.11 hâlinde (`planlama/d158/F1b-gunluk.md` P1.1).

## K24 · G4 öncesi 11,6" raporundaki iki satır temizlensin mi
- **Soru:** `raporlar/11-6-inc-gogus-ekrani-sigma.md:40` ve `:59` depo dışındaki hafıza kasasının arşiv dosya adlarını ve takma adı içeriyor.
  Dosya G4 ile açık depoya ilk kez giriyor.
- **Seçenekler:** a) G4'ten önce bu iki satır temizlensin (atıf "depo dışı not" gibi nötr bir ifadeye, takma ad "Ahmet"e), sonra commit;
  b) G4 olduğu gibi commit'lensin, temizlik P4.5'e kalsın.
- **Sayısal etki:** 1 dosya, 2 satır. b'de iki satır P4.5'ten sonra da git geçmişinde kalır (geçmişi yeniden yazmak onaysız yapılmaz:
  `dongu-158.md:36-37, §2 "Yapılmayacaklar"`); a'da G4 temizlik bitene kadar bekler. P4.5 kapsamı kodda ~43 dosya (`dongu-158.md:92, §3 P4.5`).
- **Varsayılan:** a, G4'ten önce temizle.
- **Bloke:** G4 commit'i (P0.1).
- **Durum:** açık (F0 kontrolü, `planlama/d158/F0-kontrol.md` B1.5 ve düzeltme maddesi 5).

## K25 · Depodaki `CLAUDE.md` içindeki takma ad
- **Soru:** Depo kökündeki `CLAUDE.md` (yapay zekâ oturumları için bağlam dosyası) takma adı 3 satırda taşıyor: satır 3 (robot adının
  kimin kararı olduğu), satır 4 (proje sahibinin tanıtımı: mekanik, montaj, kablaj, SolidWorks; yazılımı yapay zekâyla yazıyor), satır 22
  (projenin takma adlı not deposu oturumundan yönetildiği, tercih tarihi 26 Eylül 2026). P4.5a bu dosyaya dokunmadı
  (`planlama/d158/F4b-gunluk.md` §4 ve §5 K-F4b-1).
- **Seçenekler:**
  a) Olduğu gibi bırak.
  b) Ad değişimi: satır 3'te "adı Ahmet'in kararı", satır 4'te "Proje sahibi Ahmet Yorulmaz;", satır 22'de "kişisel not deposu (vault)
     oturumundan yönetiliyor (Ahmet'in tercihi, 26 Eylül 2026)".
  c) Dosyayı izlemeden çıkar (`git rm --cached` + `.gitignore`), yerelde kalsın.
- **Etki:** a) herkese açık depoda 3 satır takma ad kalır; P4.5 kabul ölçütü hiçbir zaman tam temiz olmaz; ajan davranışı değişmez.
  b) depo temizlenir; bu klasörde açılan ajanlar sahibine "Ahmet" diye atıf yapar (resmî ad kuralıyla uyumlu); not deposunun kendi
  talimatları ayrı dosyada olduğundan oradaki oturumlar etkilenmez; risk düşük. c) herkese açık son sürümde görünmez, ama ekip üyelerinin
  (Efe) ajanları bu bağlamı kaybeder; silme sayıldığı için ayrıca onay ister.
- **Git geçmişi:** üç seçenekte de git geçmişi eski metni taşır (P4.5'teki bütün dosyalar için geçerli); geçmişten silmek geçmişi yeniden
  yazmayı gerektirir (`dongu-158.md` §2 "Yapılmayacaklar": onaysız yapılmaz). Ayrı karar konusu.
- **Önerilen varsayılan:** b (`F4b-gunluk.md` §5 K-F4b-1; B kontrolü Koşul 2 ile satır metinleri netleşti: `F4b-kontrol.md` madde 18).
- **Bloke:** P4.5 kabul ölçütü (`git grep -i <takma ad>` yalnız tarihçe / hafıza dosyalarında).
- **Durum:** açık.

## K26 · GitHub hesap adı (depo adresi ve Pages bağlantıları)
- **Soru:** `tasarim/freecad/index.html:49` ("Tek sayfa özet") ve `:92` ("GitHub deposu") bağlantıları deponun GitHub adresine gidiyor;
  adresin hesap kısmı, yani hesap adı takma adı içeriyor. Deponun `origin` adresi ve Pages adresi de aynı hesap adını taşıyor; bu iki
  satır depo adresinin kendisinden fazlasını açığa çıkarmıyor. Yayındaki hâli `main`'de (Pages); bu dalda değiştirmek siteyi birleştirmeye
  kadar etkilemez (`F4b-gunluk.md` §5 K-F4b-2; `F4b-kontrol.md` madde 14).
- **Seçenekler:**
  a) Şimdilik bırak.
  b) Göreli bağlantı (`OZET.md`, `./`).
  c) Yer tutucu.
  d) Depoyu hesap adında takma ad olmayan bir hesaba / organizasyona taşı ya da hesap adını değiştir.
- **Etki:** a) bağlantılar çalışır; hesap adı zaten depo / Pages adresinde; P4.5 kabul listesinde gerekçeli kapsam dışı.
  b) hesap adı bu dosyadan kalkar; ama Pages'te `.md` dosyası Jekyll ile işlenirse `OZET.md` bağlantısı 404 olabilir, "Kaynak dosyalar"
  bağlantısı GitHub kod görünümü yerine site klasörüne gider; denenmeli. c) bağlantılar kırılır; önerilmez. d) tek kalıcı çözüm; `origin`,
  Pages adresi ve paylaşılmış bağlantılar değişir (GitHub depo web / git bağlantılarını yönlendirir; **Pages adresi yönlendirilmez**,
  paylaşılmış site linkleri kırılır: GitHub belgesi "Transferring a repository", `F4b-kontrol.md` madde 19).
- **Önerilen varsayılan:** a, şimdilik bırak (`F4b-gunluk.md` §5 K-F4b-2).
- **Bloke:** P4.5 kabul ölçütü (`index.html:49,92`).
- **Durum:** açık.

<!-- K27–K37: P8.1 sipariş paketi (F8a, 09.11.2026), kaynak `planlama/d158/F8a-siparis.md` §9. Sipariş verilmedi. -->

## K27 · Hocadaki liste: 17.10 Excel mi, 03.11 v4 mü
- **Soru:** Okulun siparişi için hocaya giden son malzeme listesi hangisi? Fark tablosu buna göre iletilir.
- **Kaynak çelişkisi:** `planlama/siparis-farki-2026-10-29.md` 17.10 Excel'i (= `maliyet.json` `b27fd80`) gösteriyor;
  `tubitak-2209b/BAGLAM.md:221-222` v4'ün (03.11) hocanın öğrencisine gittiğini ve beğenildiğini, `tubitak-2209b/malzeme-listesi/rapor.md:4`
  "Liste gönderilmedi" diyor (`F8a-siparis.md` §2, `F8a-kontrol.md` madde 10).
- **Seçenekler:**
  a) 17.10 Excel hocada: iletilecek fark `F8a-siparis.md` §2.1.
  b) v4 (03.11) hocada: iletilecek fark §2.2.
- **Sayısal etki:** a) 15 satır grubu (44 satır) eklenen, 8 grup (10 satır) çıkan, 37 grup değişen; 17.10 genel 99.673,04 (pay, elde ve
  kargo dahil) ↔ 158 okul bütçesi 93.538,38 (pay, elde ve kargo yok). b) 8 eklenen satır (K4 kabloları 6 + F1b 90° micro USB ve DC jak; 2'si
  fiyatsız) +491,34 TL; 1 satıcı değişimi (tırtıllı somun M5: Robotistan tükendi → CNC Marketi, 297,20 → 31,68); 1 model değişimi (625ZZ
  "BGR (Karbon)", 29,67 → 30,04); 24 satırda fiyat değişimi (site satırları 68.219,82 → 67.995,98).
- **Önerilen varsayılan:** b, v4 hocada sayılır ve §2.2 farkı iletilir (`F8a-siparis.md` §9 madde 1). Yalnız öneri.
- **Bloke:** hocaya fark iletimi, K28, siparişin onayı (S = 16.11; liste `planlama/maliyet.json`'un bugünkü hâli, P8.1 paketi P10.7a'dan önceki listedir).
- **Durum:** açık.

## K28 · Bütçe farkı hocaya bildirilsin mi
- **Soru:** 158 sipariş paketi README'deki eski tutarın üstünde; fark sipariş öncesi hocaya bildirilecek mi?
- **Seçenekler:** a) siparişten önce bildir (fark tablosu + köprü, `F8a-siparis.md` §7); b) sipariş günü (S) bildir; c) önce K32 (kafa ekranı)
  ve K34 (baskı hizmeti) netleşsin, sonra tek seferde bildir.
- **Sayısal etki:** 158 alınacaklar (pay dahil, kargo hariç) **107.569,14 TL**. README'deki eski ≈ 78.000'e (`maliyet.json` 29.10 + F4a,
  elimizdekiler düşülmüş 78.023,96) göre **≈ +29.545**; elde dahil kıyasla 116.845,70 ↔ 102.919,71 → +13.925,99 (`F8a-siparis.md` §7).
  Güncel `maliyet.json` (09.11, P8.1 kaydı) elimizdekiler düşülmüş 93.770,47 ↔ 107.569,14: **+13.798,67**; bu farkın kalemleri kafa
  ekranı QLED +8.300,64 (K32), baskı hizmeti − filament +5.412,95 (K34), K4 + F1b koşullu kalemler +617,83, insert/vida/köşe/kamera/köpük
  bant +179,10, kargo satırı −711,85 (hepsi × 1,15). c'de K32 ve K34 farkı ≈ 13.700 TL oynatabiliyor.
- **Önerilen varsayılan:** a (`F8a-siparis.md` §9 madde 2). Yalnız öneri.
- **Bloke:** siparişin onayı (S = 16.11; liste `planlama/maliyet.json`'un bugünkü hâli, P8.1 paketi P10.7a'dan önceki listedir).
- **Durum:** açık.

## K29 · Erken alım: bu hafta mı, okul siparişi mi kişisel mi
- **Soru:** P9.1 erken alımı (rulmanlar, ısıl gömme somunlar, kupon D vidaları) bu hafta yapılacak mı; satıcılar onaylı listede olmadığı için
  okul siparişi mi kişisel alım mı?
- **Seçenekler:** a) bu hafta (H7), okul siparişi; b) bu hafta, kişisel alım; c) S'de (16.11) ana siparişle birlikte.
- **Sayısal etki:** bugün **1.515,90 TL** (plan 1.496,37; +19,53), Rhino3DPrinter kargosuyla **1.654,90 TL** (139 TL; Rulmanal ve
  paslanmazcivata.ist eşik altı, ücret sayfada yok). Insert 176 alınırsa 1.558,22. Satıcılar: Rulmanal (stok 51 / 8.398), Rhino3DPrinter
  (stokta, adet yok), paslanmazcivata.ist. Plan: S = 16.11 yalnız erken kupon alımıyla tutuyor (`F8a-siparis.md` §3; `proje-plani.md:71, 119`);
  c'de kupon basımı ve kritik yol 1 kayar (gün sayısı hesaplanmadı).
- **Önerilen varsayılan:** bu hafta (H7), insert 168, fark 8 P4.3'te (`F8a-siparis.md` §9 madde 3). Okul / kişisel ayrımı için önerilen
  varsayılan yok. Yalnız öneri.
- **Bloke:** P9.1 kupon basımı, kritik yol adım 1; K31'e bağlı (insert varyantı).
- **Durum:** açık.

## K30 · Akü zamanlaması: Atakale bu hafta / S'de / Limacell
- **Soru:** Victron 20 Ah (Atakale, onaylı satıcı) "7 gün içinde tedarik" diyor ve stok 1; akü ne zaman, kimden alınacak?
- **Seçenekler (varış tahmini: sayfadaki kargoya veriliş + taşıma 1–3 iş günü varsayımı, `F8a-siparis.md` §3.1):**
  a) Atakale Victron 20 Ah, erken alımla bu hafta (10–12.11): kargoya ≤ 17–19.11, varış ≈ 18–24.11; adım 9'a (≈ 25–26.11) yetişir.
     Stok 1: o güne kadar satılmazsa. S'den önce ödeme ve hoca onayı gerekir.
  b) Atakale, S'de (16.11): kargoya ≤ 23.11, varış ≈ 24–28.11; adım 9 için **sınırda / geç** (0–3 gün bekleme).
  c) Limacell 12 V 24 Ah (Geçersun Enerji, onaylı değil), S'de: ortalama hazırlanma 3 iş günü, varış ≈ 20–24.11; yetişir.
  d) Limacell, bu hafta: sayfa 09.11 siparişi için "en geç 12 Kasım" kargoda diyor, varış ≈ 13–17.11.
- **Sayısal etki:** Atakale **12.680,70 TL**; Limacell **4.814,86 TL** (havale 4.622,27; 3.000 TL üzeri kargo ücretsiz), Atakale'den
  −7.865,84. Limacell'in ölçü ve kütlesi sayfada yok, CAD akü yuvasıyla kontrol edilmedi; 30 A sürekli deşarj sınırının motor tepe akımı ve
  ana sigortayla uyumu doğrulanmadı; özel üretim olduğu için iade yok. `maliyet.json` akü satırında Limacell artık 2. satıcı (`alt`, 09.11).
- **Önerilen varsayılan:** a; Atakale biterse c (`F8a-siparis.md` §9 madde 4). Yalnız öneri.
- **Bloke:** kritik yol dalı 2b, taban adım 9 (aşama 5, ≈ 25–26.11).
- **Durum:** açık.

## K31 · Isıl gömme insert seçeneği A/B/C (M3 ve M5)
- **Soru:** CAD'in M3 insert'i (boy 5,7, delik Ø4,0; `arayuz.INSERT`) Rhino3DPrinter sayfasında yok. Erken alımda hangi varyant alınacak;
  M5 için kupon deliği uyuyor mu?
- **Seçenekler (M3, `F8a-siparis.md` §4.1):**
  A) Rhino ID3 OD4 L4: Rhino kuralıyla delik Ø3,8–3,9; kupondaki Ø3,8 ve 3,9 delikleri bunu dener, kupon değişmez; diş boyu 1,7 mm kısa,
     CAD boyu P4.3'te 4'e çekilir.
  B) Rhino ID3 OD5 L6: delik Ø4,8–4,9; kupon delikleri (Ø3,8–4,1) uymaz, kupon ve CAD deliği büyütülür (FreeCAD işi); kupon basımı gecikir.
  C) ruthex RX-M3x5.7 (dış çap 4,6, üretici deliği 4,0–4,2): CAD Ø4,0 ile uyumlu; Türkiye'de satıcı bulunamadı, fiyat / teslim / gümrük
     doğrulanmadı; erken alım takvimine (11–12.11) yetişmesi beklenmez.
- **M5:** CAD kupon delikleri Ø6,2 / 6,4 / 6,6, derinlik 7,5; Rhino'da ID5 OD7 L7 var, kurala göre delik Ø6,7–6,8 (kupondakilerden büyük).
  Seçenek: kupon M5 deliklerini Ø6,7–6,8'e büyütmek ya da başka ürün; M3 ile aynı soru (`F8a-siparis.md` §4.1, §9 madde 3).
- **Sayısal etki:** fiyatlar taban (M3 5,29, M5 6,35; varyant fiyatı sepete eklemeden görünmedi). M3 adedi 168 (plan, `maliyet.json`) ↔
  176 (v4): fark 8 adet +42,32 TL. Yanlış varyant erken alımı boşa çıkarır (kuponun amacı geçme denemesi, `F8a-kontrol.md` D3).
- **Önerilen varsayılan:** M3 için A (`F8a-siparis.md` §9 madde 3). M5 için önerilen varsayılan yok. Yalnız öneri.
- **Bloke:** K29 (erken alım), kupon C basımı, P4.3 (insert boyu ve adedi). `maliyet.json` insert satırlarında yalnız not var (09.11).
- **Durum:** açık (yalnız alım yarısı).
- **Teknik yarı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b):** **M3 seçenek A** (Rhino ID3 OD4 L4; kupondaki Ø3,8 / 3,9 delikleri uyar, CAD insert
  boyu P4.3'te 4'e çekilir). **M5:** Rhino ID5 OD7 L7, kupon M5 delikleri Ø6,7–6,8'e büyütülür. Ahmet'te açık: alım (ne zaman, okul
  mu kişisel mi: K29; 16.11 siparişinin durumu). Uygulaması açık: CAD insert boyu ve kupon C M5 delikleri (FreeCAD, üretimli paket).

## K32 · Kafa ekranı: hocadan mı gelecek, satın mı alınacak
- **Soru:** README ve `maliyet.json` notu "yüz ekranı 10,1" HDMI'yı hoca verecek" diyor; v4 (03.11) QLED'i satın alma satırı yapıyor. Hangisi?
- **Seçenekler:** a) hocadan gelir: `maliyet.json`'da V3 Waveshare 10,1" (B) satırı `elde` kalır, toplam değişmez;
  b) satın alınır: QLED 10,1" Robotistan, `maliyet.json` öneri 8 uygulanır (QLED satırı eklenir, Waveshare V3'ten çıkar).
- **Sayısal etki:** QLED Robotistan **7.217,95 TL** (indirimli; liste 8.124,85, indirim bitince +906,90), **stok 2** (v4'te 4); ikinci
  satıcı Motorobit 15.300,00 (stok 10, +8.082,05); Direnc 8.523,08 tükendi. b'de `maliyet.json` V3 ara −5.206,55 (genel −5.987,53:
  118.666,22 → 112.678,69); "elimizdekiler düşülmüş" toplam +8.300,64 (93.770,47 → 102.071,11).
- **Önerilen varsayılan:** kayıtta yok. F8a önerisi: alınacaksa S'nin ilk partisinde; stok 1'e düşerse öne alınsın (`F8a-siparis.md` §9
  madde 5; `F8a-gunluk.md` §5 öneri 8). Yalnız öneri.
- **Bloke:** `maliyet.json` öneri 8, K28 (bütçe rakamı), Parti 3 kafa ekranı siparişi.
- **Durum:** **kapandı (15.12.2026, Ahmet kararı): satın alma, Raspberry Pi Touch Display 2 10,1"** (Robotistan 25119, 5.048,06 TL; 1200 × 1920 IPS, MIPI DSI, yalnız Pi 5). 15.600 TL'lik QLED (Motorobit; Direnc 8.749,64 tükendi) reddedildi; hoca ekran verirse geri alınabilir. `maliyet.json` V3 ara 100.197,36 → 92.185,43 (yüz ekranı satırı + HDMI şerit seti / micro USB kablosu çıktı). Kablaj H01 DSI şeridi, U04 kalktı; CAD sabitleri `arayuz.KAFA_EKRAN_TD2` (model yeniden koşulmalı). Ayrıntı: vault `🏰 300-Projects/Lale/tarama-2026-12-14/11-kafa-ekrani-muadil.md`, `12-display2-gunluk.md`.

## K33 · M6×16 cıvata: ikinci satıcı / paslanmaz / fosfat şartı
- **Soru:** `maliyet.json` M6×16 fosfat (18 adet, CNC Marketi) satırında CNC'de yalnız 2 adet var. Hangi cıvata alınacak; fosfat şartı gerekli mi?
- **Seçenekler:**
  a) paslanmaz DIN 912 A2 M6×16 (paslanmazcivata.ist, taban 3,89, ürün stoğu 322.514, boy ayrımı yok): baş şekli aynı; dayanım sınıfı
     farkı (A2-70 ↔ fosfat; sınıf sayfada yok) sigma bağlantısı için kontrol edilmedi.
  b) CNC Marketi M6×16 fosfat **bombe başlı** 4,80 (stok 235): sigma ve T-somunla tek kargo; baş şekli CAD'le kontrol edilmedi.
  c) CNC'deki 2 fosfat + 16 başka satıcıdan.
- **Sayısal etki:** a 18 × 3,89 = 70,02 TL (fosfat 64,80'e göre +5,22; F8a tutarı bununla); b 86,40 TL (+21,60). Fosfat şartının kaynağı
  bulunamadı (`maliyet.json` notu yalnız "CAD M6×16 = 16 + 2 yedek"). CNC'de M6×12 ve M6×20 fosfat allen de tükendi.
- **Önerilen varsayılan:** a (`F8a-siparis.md` §9 madde 11). `maliyet.json` satırı değiştirilmedi (satıcı değişimi bu karara bağlı). Yalnız öneri.
- **Bloke:** taban (aşama 5) sigma bağlantıları; sigma / T-somun siparişiyle aynı gün gelmesi gerekiyor (`F8a-kontrol.md` D2).
- **Durum:** açık (yalnız alım yarısı).
- **Teknik yarı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b):** **seçenek a**, paslanmaz DIN 912 A2 M6×16 (baş şekli aynı; fosfat şartının kaynağı
  bulunamadı). A2-70 dayanım sınıfının sigma bağlantısı için yeterliği kontrol edilmedi (açık iş, karar değil). Ahmet'te açık: alım
  (satıcı değişimi, +5,22 TL; `maliyet.json` satırı sipariş kararıyla).

## K34 · 3B baskı hizmeti: anlaşmalı firma ücretli mi, teklif alınacak mı
- **Soru:** 03.11'de filament firma / ekipten, baskı anlaşmalı firmadan denmişti. Baskı hizmeti ücretli mi; ücretliyse teklif ne zaman istenecek?
- **Seçenekler:** a) ücretli, teklif S'den önce istenir; b) ücretsiz (okul / firma anlaşması); c) ekip yazıcısı + filament (`maliyet.json` yazıcı modu).
- **Sayısal etki:** F8a tahmini **11.550 TL** (7,7 kg × 1.500 TL/kg, teklif yok); okul bütçesi 93.538,38 bu tutarı içeriyor (b'de 81.988,38).
  `maliyet.json` V3 genel: yazıcı modu (filament 6.843,09) 118.666,22, hizmet modu 124.079,17.
- **Önerilen varsayılan:** a; teklif gelene kadar `maliyet.json`'a fiyatlı baskı hizmeti satırı yazılmaz (F8a öneri 10 geri çekildi;
  `F8a-siparis.md` §9 madde 10). Yalnız öneri.
- **Bloke:** K28 (bütçe rakamı), `maliyet.json` öneri 10.
- **Durum:** açık.

## K35 · Onaylı olmayan satıcılar hocaya nasıl gidecek
- **Soru:** Onaylı sitelerde bulunamayan kalemler (rulman, sigma profil, T-somun, köşe bağlantı, paslanmaz vida, insert) beş onaylı olmayan
  satıcıdan. Hocanın öğrencisine URL'siz (a) grubu olarak mı gidecek?
- **Seçenekler:** a) v4 biçiminde URL'siz (a) grubu; b) URL'lerle; c) okul siparişi dışında (kişisel alım, K29 gibi).
- **Sayısal etki:** **6.063,11 TL**: CNC Marketi 3.392,52 (4 satır), paslanmazcivata.ist 993,17 (25), Rhino3DPrinter 969,14 (2), Rulmanal
  582,84 (2), Otomasyoncu 125,44 (1). Kargo: CNC eşiği geçiyor (2.400); Rhino +139; diğer üçünde ücret sayfada yok (`F8a-siparis.md` §8).
  Tırtıllı somun M5 Robotistan'da (onaylı) tükendi; F8a önerisi CNC Marketi (M6 somun ve sigmayla aynı sipariş).
- **Önerilen varsayılan:** kayıtta yok (`F8a-siparis.md` §9 madde 12).
- **Bloke:** P8.1 sipariş listesinin hocaya giden biçimi; K29 (erken alım satıcıları da onaylı değil).
- **Not (P10.7a, 14.11.2026; `planlama/d158/kablo-tablosu-gunluk.md` §11, §13, §14):** onaylı satıcılarda bulunamayan, fiyatı bekleyen
  dört kalem (`maliyet.json` V3 fiyatsız 4): USB 2.0 uzatma (küçük fişli, Pi → hub; K4), L 3,5 mm fişli kısa kablo (K4), 22 AWG sinyal
  teli (3 rulo), bara saplaması M5 (10 takım). Stokta görünmeyen: servo uzatma kablosu (23 adet, sayfada "Tükendi"), göğüs ekranı HDMI
  kablosu (14.11 tükendi). İstek (isteğe bağlı): sıkma pensesi (onaylı satıcılarda yok; fiyatsız) + Dupont uç kiti (Motorobit 444,96 TL,
  listeden çıktı). Onaylı satıcı dışından alım Ahmet'in kararı (O-11).
- **Durum:** açık.

## K36 · 8 Ω hoparlör (PAKET A): stok yetmiyor
- **Soru:** PAKET A'daki kutulu pasif hoparlör (8 Ω 5 W, 3 adet) Robotistan'da stok 1, fiyat sayfada görünmüyor. Ne yapılacak?
- **Seçenekler:** a) ikinci satıcı aranır; b) adet 1'e düşer; c) PAKET A'dan çıkar.
- **Sayısal etki:** v4 yaklaşık fiyatı 3 × 166,41 = 499,23 TL (bugün doğrulanmadı); b'de 166,41 (−332,82). PAKET A toplamı 14.215,11 TL
  (TÜBİTAK önerisi; okul toplamına girmez). İkinci satıcı aranmadı (F8a kapsamı dışı).
- **Önerilen varsayılan:** kayıtta yok; F8a önerisi "ikinci satıcı ya da adet düşürme" (`F8a-siparis.md` §9 madde 13).
- **Bloke:** PAKET A siparişi; okul siparişini bloke etmiyor.
- **Durum:** açık.

## K37 · Kamera Module 3 tükendi
- **Soru:** Raspberry Pi Camera Module 3 ve NoIR Module 3 bugün her onaylı sitede tükendi. Ne zaman / nereden?
- **Seçenekler:** a) S'de (16.11) yeniden bakılır; b) NoIR (v4 notu "gelmezse NoIR"; o da Robotistan'da tükendi); c) ithal
  (`maliyet.json` notu: Adafruit 29,25 USD + kargo; kargo ve gümrük doğrulanmadı).
- **Sayısal etki:** son sayfa fiyatı 1.835,13 TL (Robotistan, tükendi); F8a toplamında "doğrulanmamış" olarak var. Kamera kritik yolda
  değil (`proje-plani.md:138`; görüntü projenin ikinci aşaması).
- **Önerilen varsayılan:** a (`F8a-siparis.md` §9 madde 14). Yalnız öneri.
- **Bloke:** görüntü işleri (ikinci aşama); kritik yolu bloke etmiyor.
- **Durum:** açık.

<!-- K38–K41: P2.1 omuz durdurucu (F2, 09.11.2026), kaynak `planlama/d158/F2-gunluk.md` "Karar taslakları" KT-F2-1…4, metinler B'nin
düzeltilmiş önerisiyle (`planlama/d158/F2-kontrol.md` "Karar taslaklarına yorum"). -->

## K38 · S2 alt bölge hız sınırı ve kapanma sırası (KT-F2-1) — KAPANDI
- **Soru:** Omuz durdurucu dişi (S2 4,30°) stall'u karşılıyor ama hızlı çarpma ve güç kesik düşmede emniyeti varsayıma bağlı. Yazılım S2'nin alt
  bölgesinde hızı sınırlasın mı, kapanmadan önce kolları indirsin mi?
- **Seçenekler:**
  a) B'nin önerisi: S2 < 20° bölgesinde açısal hız ölçüm gelene kadar ≤ 60°/s (elde yük varsa ≤ 30°/s); güç kesilmeden önce iki kol S2 ≤ 15°'ye
     indirilir.
  b) A'nın taslağı: ≤ 100°/s yüksüz, ≤ 50°/s yüklü (emniyet 2 hedefiyle; B-2 yüzünden sağlam değil).
  c) Sınır yok; durdurucuya ve acil stoptaki düşmeye güvenilir.
- **Sayısal etki:** diş emniyeti (`F2-gunluk.md` darbe tablosu; B aralıkları `F2-kontrol.md` B-2): stall 3,73; 1,5 rad/s yüksüz 2,24 (varsayıma göre
  1,22…2,57; kök köşesi hesapta yok); 1,5 rad/s 500 g 1,32 (0,67…1,55); kaçak servo tam hız 0,54; S2 30°'den güç kesik düşme 1,48 (0,69…1,78).
  Darbe kuvvetinin ~%88'i S2 mafsalına (horn/servo mili + 625ZZ) radyal gider; rotorun yansıyan eylemsizliği 1,5 rad/s'de dişliye stall'ın
  1,4…2,1 katı yük bindirir (B-1).
- **Önerilen varsayılan:** a. "K38 · S2 alt bölge hız sınırı: S2 < 20° bölgesinde açısal hız ölçüm gelene kadar ≤ 60°/s (elde yük varsa ≤ 30°/s).
  Güç kesilmeden önce iki kol S2 ≤ 15°'ye indirilir. Acil durdurmada kolun yüksekten düşebileceği kabul edilir; diş kırılırsa kol tambura ve
  kaset kapağına (3,65° / 3,21°) dayanır. Sahibi `kod/`; CAD değişmez. Gerekçe: F2-gunluk darbe tablosu ve F2-kontrol B-1/B-2." Yalnız öneri.
- **Bloke:** `kod/` hareket planlayıcısı ve kapanma betiği (Efe'nin alanı; panoya yalnız bilgi/soru); K39 ölçümü sınırı gevşetebilir.
- **F6a notu:** diş kökü r 1,5 yayı uygulandı, K_t 1,45; emniyet sayıları K_t ile yeniden hesaplandı. Sayısal hız sınırı için K45'e bakın.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek a**, K45 b ile birlikte: S2 < 20° bölgesinde açısal hız yüksüz ≤ 60°/s, elde
  yük varken ≤ 30°/s; güç kesilmeden önce iki kol S2 ≤ 15°'ye indirilir (güç kesik düşme sınırı 15,5°, K45). Donanım şartı olarak
  Efe'ye panodan bildirilir; uygulama `kod/` hareket planlayıcısı ve kapanma betiğinde (Efe'nin alanı). CAD değişmez. K39 ölçümü
  sınırı gevşetebilir; K45 rijitlik ölçümü rijit uca yakın çıkarsa sınır düşer.

## K39 · Durdurucu güçlendirme (KT-F2-2) — KAPANDI
- **Soru:** Diş, kaçak servo ve yüksekten güç kesik düşmede tek başına yetmiyor (emniyet < 1). Durdurucu güçlendirilsin mi, nasıl?
- **Seçenekler:**
  a) Dişe TPU (Shore 95A) ped 1–1,5 mm: tepe kuvvet ~√k ile azalır; 3,65…5° penceresi ~0,37 mm boşluk bıraktığı için yalnız c ile birlikte.
  b) Metal diş (ör. 3 mm alüminyum köşebent, 2 × M3): dayanım ×4 civarı, parça sayısı +3.
  c) S2 yazılım alt sınırı 5 → 8°: pencere 3,65…8° (≈ 2,3 mm), ped ve kalın diş sığar; `eklem_sinirlari.json` ve ev pozu değişir (kollar 3° daha açık).
  d) Önce en ucuz adım: kök yarıçapı + ölçüm, sonra gerekirse a/b/c.
- **Sayısal etki:** diş kökü t 5,67 mm, izin 20,6 MPa (sürekli) / 45,7 MPa (darbe); kök +x iç köşesi 90° keskin, 1,5…2 kat gerilme yığılmasıyla
  1,5 rad/s yüksüz emniyet ≈ 1,1…1,5 (`F2-kontrol.md` B-2). Kiriş 4,3°'de y ≈ −29'un altında, köşe y −23'te: yarıçap için ≈ 4 mm yer var.
- **Önerilen varsayılan:** d. "K39 · Durdurucu güçlendirme: (1) dişin kök +x iç köşesine ≥ 1,5 mm yarıçap/pah (sonraki taramalı pakette, P6.1).
  (2) Bir DS3235 ile ölçüm: güç kesikken S2 30 / 60 / 90°'den bırakılıp düşme süresi ölçülür. Bu ölçüm geri sürme sürtünmesini ve gerçek darbe
  enerjisini verir. Mümkünse rotor eylemsizliği de tahmin edilir. (3) Ölçüm emniyet < 1,5 gösterirse (b) S2 alt sınırı 5 → 8° ve TPU ped, ya da
  (c) metal diş. (b) seçilirse `eklem_sinirlari.json` ve ev pozu değişir." (Alıntıdaki (b)/(c) B'nin harflemesi: (b) = bu maddede c + a,
  (c) = bu maddede b.) Yalnız öneri.
- **Bloke:** P6.1 (kök yarıçapı `omuz_parcalar.py`'de; zaten plana yazıldı), P8.3 benzeri ölçüm kâğıdı (DS3235 gelince), K38'in gevşetilmesi.
- **F6a notu:** (1) yapıldı: kök yarıçapı r 1,5 uygulandı (temas 4,30° ve 5°'te 0,34 mm korundu), K_t 1,45. (2) DS3235 düşme ölçümü açık. K45'e bakın.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek d**: (1) kök yarıçapı yapıldı (F6a notu, r 1,5); (2) DS3235 gelince güç
  kesik düşme ölçümü (S2 30 / 60 / 90°); (3) ölçüm emniyet < 1,5 gösterirse bu maddede c + a (S2 alt sınırı 5 → 8° ve TPU ped) ya da
  b (metal diş), o zaman yeni madde. Uygulaması açık: ölçüm kâğıdı (P8.3 benzeri), DS3235 gelince.

## K40 · S2 sıfır kalibrasyonu ve sınır metni (KT-F2-3) — KAPANDI
- **Soru:** S2 horn'u durdurucuya göre mi takılsın; `arayuz.py`'deki eski "kabuk −3°" tablosu ve `eklem_sinirlari.json` metni F2 ölçümüyle
  güncellensin mi?
- **Seçenekler:**
  a) Kalibrasyon dişe göre + sınır metni P6.1'de güncellenir (B'nin önerisi).
  b) Yalnız kalibrasyon talimatı değişir; `yana_alt_bosluk_mm` olduğu gibi kalır.
  c) Mevcut talimat (OR:114 "S2'yi 30° konumuna getir, horn'u tak") kalır.
- **Sayısal etki:** sıfır hatası > 0,7° olursa S2 5 komutunda kol dişe dayanır ve servo sürekli stall'da kalır (98 N; diş emniyeti 3,73, servo
  ısınır). Tolerans: baskı ±0,2 mm ≈ ±0,38°, 500 g ile 1,5 rad/s çarpmada çatal sapması 0,47°; toplam 0,85° tambur payını (0,65°) aşabiliyor
  (`F2-kontrol.md` B-5). **`yana_alt_bosluk_mm` / `eklem_sinirlari.json` notu:** `tasarim/freecad/arayuz.py:178` hâlâ
  `yana_alt_bosluk_mm={0: 4.7, -2: 0.6, -3: 0.0}` diyor; `eklem_sinirlari()` (`arayuz.py:772-774`) bunu "5'te 0,77 mm; kabuk boşluğu 0'da 4,7 mm,
  −3'te temas" metniyle `kod/ortak/eklem_sinirlari.json`'a (`:20`, `:61`) yazıyor. Bugünkü 158 modelinde: S1 kaset kapağı teması 3,21°, tambur
  3,65°, mekanik durdurucu 4,30°, 5°'te dişe 0,344 mm. Yazılım tarafı eski metni "5°'in altında 8° pay var" diye okuyabilir (B-3).
- **Önerilen varsayılan:** a. "K40 · S2 kalibrasyonu ve sınır metni: Horn kol dişe dayalıyken (S2 = 4,3°) takılır. S2 5 komutunda dişle 0,3 mm
  sentil geçmeli, 0,4 geçmemeli; geçmiyorsa diş yüzü zımparalanır. Aynı adımda `arayuz.OMUZ['yana_alt_bosluk_mm']` ve `eklem_sinirlari()` 'neden'
  metni F2 ölçümüyle güncellenir (kaset 3,21°, tambur 3,65°, durdurucu 4,3°, 5°'te dişe 0,344 mm). `kod/ortak/eklem_sinirlari.json` sahibi
  yeniden üretir. `arayuz.py` değiştiği için bu, taramalı bir pakette yapılır." Yalnız öneri.
- **Bloke:** P6.1 (`arayuz.py:178` ve üreteç; zaten plana yazıldı), P7.1 montaj rehberi (S2 horn adımı ve sentil kontrolü), Efe'ye bilgi (`kod/`).
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek a**: horn kol dişe dayalıyken (S2 = 4,3°) takılır; S2 5 komutunda dişle
  0,3 mm sentil geçer, 0,4 geçmez; geçmiyorsa diş yüzü zımparalanır. Sınır metni F6a'da `arayuz.py`'de güncellendi (K44 soru satırı);
  `kod/` dosyası K44 b ile Efe'de. Uygulaması açık: rehber S2 horn adımı ve sentil kontrolü (P7.1, üretimli paket); `arayuz.py`
  metninin F2 ölçümüyle aynı olduğunun denetimi tam taramalı CAD paketinde.

## K41 · S1 yazılım aralığı: kod 0…160 ↔ CAD −45…135 (KT-F2-4 + F5 Ç2) — KAPANDI
- **Soru:** Kodda omuz öne-arka (S1) 0…160 (`planlama/d158/servo-10-oneri.md:29, 81` Ç2), CAD ve `eklem_sinirlari.json` −45…135. Kod sınırı
  CAD'e çekilsin mi; S1 için mekanik durdurucu gerekli mi?
- **Seçenekler:**
  a) Kod S1 aralığı −45…135 (CAD ile aynı); mekanik durdurucu yok.
  b) a + S1 mekanik durdurucusu için ayrı tasarım paketi (kaset U'su yerine yük taşıyan pim/omuz).
  c) Kod 0…160 kalır.
- **Sayısal etki:** omuz parçaları hiçbir S1 açısında çarpışmıyor (S1 180→330 ve −60→−210, S2 5…120: temas yok; `F2-gunluk.md` S1 bölümü).
  Sınırı yalnız kablo U lopu belirliyor: U ucu ↔ cep teması S1 ≈ 140,2° (`planlama/adim2/S1-kaset.md` KZ1); c'de kod 160'a giderse ~20° aşar,
  kablo kasete sıkışır (kol ↔ kabuk çarpışması yok). Kodda −45…0 da kullanılamıyor.
- **Önerilen varsayılan:** a. "K41 · S1 yazılım aralığı: kod 0…160 → −45…135 (`eklem_sinirlari.json` zaten −45…135). Omuz parçaları hiçbir S1
  açısında çarpışmıyor; sınırı yalnız kablo U lopu belirliyor (≈ 140,2°'de kasete sıkışır). S1 için mekanik durdurucu istenirse ayrı tasarım
  paketi açılır. Sahibi `kod/`." F5 bulgusuyla tek karar. Yalnız öneri.
- **Bloke:** `kod/` eklem sınırları (Efe'nin alanı; pano #6 Ç2 ile aynı konu), P5.1 satır 0 ve 2.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek a**: kod S1 aralığı −45…135 (CAD ve `eklem_sinirlari.json` ile aynı);
  mekanik durdurucu yok. Gerekçe: sınırı yalnız kablo U lopu belirliyor (≈ 140,2°), kod 160'a giderse ≈ 20° aşar. Uygulaması açık:
  `kod/` eklem sınırları (Efe; pano #6 Ç2 ile aynı konu, panoya bilgi), P5.1 satır 0 ve 2.

<!-- K42–K43: P4.3 baskı listesi + P8.2 baskı partileri (F4c, 09.11.2026), kaynak `planlama/d158/F4c-gunluk.md` §7 KT-F4c-1…2, metinler B'nin
önerisiyle (`planlama/d158/F4c-kontrol.md` "Karar kuyruğuna girecek metin"; K43 B-1 düzeltmesiyle). -->

## K42 · PETG-CF miktarı: 1,5 kg yetmiyor (KT-F4c-1)
- **Soru:** PETG-CF 3 × 0,5 kg (1,5 kg; `planlama/maliyet.json` `kalemler[109]`) parçalara ve kuponlara yetiyor mu, kaç makara alınsın?
- **Sayılar:** parçalar 1.158,0–1.215,8 g (`planlama/y2/Y2b-baski.json` `toplam.cf_g`; 12 tür, 18 adet, VESA taşıyıcı 113 g dahil). Parti 0
  CF kuponları 175,8–301,4 g (`planlama/d158/F4c-partiler.json` `partiler.0.toplam.cf_g`). Toplam 1.333,8–1.517,2 g. 1,5 kg'de pay +166 … −17 g;
  D2 kuponu basılmazsa +69 … +208 g. En büyük CF parçası kafa servo yuvası 151,5 g: tek başarısız baskı alt durumdaki payı bitiriyor. VESA
  taşıyıcının destek malzemesi (28 katman) sayılmadı.
- **Seçenekler:** a) +1 makara (2,0 kg; pay 483–666 g). b) 1,5 kg'de kal; D2 basılmaz, başarısızlıkta yeniden sipariş (gecikme riski).
  c) K34 (baskı hizmeti) netleşince karar ver.
- **Sayısal etki:** a: +1.114,03 TL (`kalemler[109]` birim fiyatı, 11 Ekim; stok yeniden doğrulanmadı); %15 payla +1.281,13 TL. b: 0 TL.
- **Ayrıca netleşmeli:** `F8a-siparis.md:78` "filament firma ve ekipten, satın alınmaz", ama `maliyet.json` filamenti V3 toplamında sayıyor
  (`secenek` "yazici"). VESA taşıyıcının PETG-CF olması modelde (`kabuk_parcalar.py:375-376`), Ahmet'in kararına dayanmıyor (F4c-kontrol B-5).
- **F6b notu (P6.2, 09.11.2026; `planlama/d158/F6b-gunluk.md` §6 KT-F6b-1, B'nin hesabıyla `F6b-kontrol.md` madde 5d):**
  - Tek analiz (`tasarim/freecad/lale158/baski-analiz.json`) destek filamentini her parçada sayıyor. PETG-CF parçalar 1.194,0–1.251,8 g
    (`planlama/y2/Y2b-baski.json` `toplam.cf_g`; +35,8 / +36,0 g, çoğu VESA taşıyıcı desteği 31,7 g). Kuponla birlikte 1.369,8–1.553,2 g,
    yani **1,37–1,55 kg**. 1,5 kg'a göre pay **+130 / −53 g** (önce +166 / −17). Yukarıdaki "VESA desteği sayılmadı" cümlesi bununla karşılandı.
  - Tam doluluk senaryosu (bütün PETG-CF parçalara omuzdaki 0,8–0,9 aralığı; bugün yalnız omuz): CF üst sınırı **+66,1 g**
    (`baski-analiz.json` `parca_g` × 0,125), üst pay −119 g.
  - **a seçeneği (+1 makara, 2,0 kg) yine yetiyor:** pay ≥ **446,8 g** (1.500 + 500 − 1.553,2). CF desteği 91,9 g ±%50 tahmin
    belirsizliğinde de pay ≥ 400 g. Önerilen varsayılan değişmedi.
- **Önerilen varsayılan:** a. Yalnız öneri.
- **Bloke:** S siparişindeki filament satırı; Parti 0 CF kuponları ve Parti 2.
- **Durum:** açık.

## K43 · Isıl gömme somun adedi (KT-F4c-2, F4c-kontrol B-1 düzeltmesiyle)
- **Soru:** Erken alımda (K29) kaç M3 ve M5 ısıl gömme somun alınsın?
- **Sayılar:** model (`tasarim/freecad/montaj/robot-bom.csv`, 09.11) **M3 159, M5 5**. M5'lerin yeri: ön kol gövdesi ×2 (**PETG**,
  `dirsek_parcalar.py:235, 253`), eğme çatalı ×1 (PETG-CF), omuz göbeği ×2 (PETG-CF). Kuponlar iki malzemede basılıyor: B (M3 4, M5 3) ve C
  (M3 5, M5 5) → M3 18, M5 16 (`tasarim/freecad/test/tolerans_kuponu.py:8-9`, `m7-kupon-sonuc.json` `kupon_c_delikler`). Gereken (pay hariç):
  **M3 177, M5 21**. M5 yalnız C kuponu PETG'de denenirse 18.
- **Plan:** M3 168 (`maliyet.json`) / 176 (v4), M5 6. M3 kupona yetmiyor (−9); M5 modele ve kupona yetmiyor (−15).
- **Sayısal etki (taban fiyat, `F8a-siparis.md` §4.1):** M3 168 → 177: +9 × 5,29 = +47,61 TL. M5 6 → 21: +15 × 6,35 = +95,25 TL.
- **Önerilen varsayılan:** erken alımda M3 177 + pay, M5 21 + pay (pay oranı Ahmet'in). K31'in M3 varyantı (A/B/C) adedi değiştirmez; K31 M5 ürünü
  seçilmeden M5 alınmamalı (kupon delikleri Rhino M5 için küçük). Yalnız öneri.
- **İlişki:** K29'un önerisindeki "insert 168" bu maddeyle M3 177 + pay olur; K31 ürün seçimini, K43 adedi belirler.
- **Bloke:** K29 (erken alım), K31, Parti 0 kupon B/C.
- **Durum:** açık (yalnız alım yarısı).
- **Teknik yarı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b):** adet **M3 177, M5 21, ikisine de pay** (pay oranı alımda; M5 ancak K31'in M5 ürünüyle,
  delikler Ø6,7–6,8). Ahmet'te açık: alım ve pay oranı (K29 ile).

<!-- K44–K45: P6.1 + P4.5 kalanı (F6a, 09.11.2026), kaynak `planlama/d158/F6a-gunluk.md` §4 KT-F6a-1…2, sayılar B'nin bağımsız hesabıyla
(`planlama/d158/F6a-kontrol.md` O-2, madde 5, D-2). -->

## K44 · `eklem_sinirlari.json`'un `kod/`'a yazılması (KT-F6a-1) — KAPANDI
- **Soru:** F6a `arayuz.py`'deki S2 sınır metnini ve `yana_alt_bosluk_mm`'yi 158 modeline göre güncelledi. `kod/ortak/eklem_sinirlari.json`
  bu yüzden eski (`py -3 kod/ortak/eklem_sinirlari_uret.py --kontrol` → "ESKI ya da yok", çıkış 1). Yeni içerik `kod/`'a yazılsın mı, kim yazsın?
- **Kaynak:** öneri dosyası `planlama/d158/F6a-eklem_sinirlari-oneri.json`. Üreticinin `uret()` çıktısıyla bayt bayt aynı, 6133 bayt (`F6a-kontrol.md` madde 5).
- **Fark (eski ↔ öneri, `F6a-gunluk.md` §1g):**
  - Sayısal sınır farkı **yok** (`min`/`max`, `bagimli`, `kafa_kol_yasak`, `teker.ivme_sinir_m_s2` aynı).
  - `r_s2` / `l_s2` `neden` metni: eski "kabuk boşluğu 0'da 4,7 mm, −3'te temas" yerine mekanik durdurucu 4,3°, 5°'te dişe 0,34 mm; durdurucusuz
    ilk temas S1 tamburu 3,65°, kaset kapağı 3,21°.
  - `bosluk_mm` {"0": 4.7, "-2": 0.6, "-3": 0.0} → {"5": 0.34, "4.3": 0.0}. Anahtar adı aynı, **anlamı değişti**: eski kol ↔ kabuk, yeni kol çatalı
    ↔ durdurucu dişi (D-2). `kod/` içinde bu alanı okuyan betik yok.
  - Yeni alan `temas_derece` {"durdurucu": 4.3, "s1_tambur": 3.65, "s1_kaset_kapagi": 3.21}.
  - `teker.not_` içinde takma ad "Ahmet" ile değişiyor.
- **Seçenekler:**
  a) Ahmet onayıyla `py -3 kod/ortak/eklem_sinirlari_uret.py` koşulup `kod/`'a yazılır; Efe'ye pano bilgisi gider (S2 alt sınırı +5 aynı,
     gerekçe artık durdurucu 4,3°; `bosluk_mm` anahtarlarının anlamı değişti).
  b) Efe'ye bırakılır: üretimi `kod/` sahibi kendi takviminde yapar; öneri dosyası o zamana kadar `planlama/d158/` altında durur.
- **Not:** `kod/` dosyası yenilenene kadar takma ad herkese açık dalda (`kod/ortak/eklem_sinirlari.json` teker notu) durur; P4.5 kabul ölçütü
  bu dosya için ancak üretimden sonra sağlanır. `planlama/adim2/K2-regresyon.py`, `K3-regresyon.py` JSON ↔ üretici eşitliğini denetler; üretime kadar
  "eşit değil" derler.
- **Önerilen varsayılan:** a. Yalnız öneri.
- **Bloke:** `kod/ortak/eklem_sinirlari.json` güncelliği, P4.5'in `kod/` kalanı, K2/K3 regresyon betikleri.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek b**: `kod/ortak/eklem_sinirlari.json`'u `kod/` sahibi (Efe) kendi takviminde
  üretir; öneri dosyası `planlama/d158/F6a-eklem_sinirlari-oneri.json` o zamana dek burada durur ve Efe'ye panodan bildirilir
  (sayısal sınır farkı yok; `bosluk_mm` anahtarlarının anlamı değişti). `main`'e girişi yine Ahmet'in. Uygulaması açık: Efe'nin
  üretimi; o zamana dek K2/K3 regresyon betikleri "eşit değil" der, P4.5 `kod/` kalanı ve teker notundaki takma ad kalır.

## K45 · S2 darbe hız sınırı (KT-F6a-2; K38'i sayısallaştırır) — KAPANDI
- **Soru:** Kök yayından (r 1,5, K_t 1,45) sonra S2 durdurucuya yaklaşırken hangi açısal hız sınırı yazılsın?
- **Sayılar** (`F6a-gunluk.md` §1d ve §9 tablosu; B'nin bağımsız hesabıyla aynı, `F6a-kontrol.md` O-2):
  - F2 rijitlik varsayımında (k_lin = k_diş/2, kol esnek) emniyet 2 için ≤ **59°/s** yüksüz, ≤ **30°/s** 500 g yükte.
  - Rijit uçta (k_lin = k_diş, kol rijit) emniyet 2 için **27 / 14°/s** gerekiyor; 59 / 30°/s'de emniyet **1,14** (500 g ile 1,15). Esnek uçta 59 / 30°/s'de 2,13 / 2,14.
  - Yük temas şeridinin ucuna kayarsa F2 rijitliğinde emniyet 2 için ≈ 40 / 20°/s.
  - Güç kesikken (servo torku yok) düşme sınırı: emniyet 2'de S2 ≤ **15,5°**, emniyet 1,5'te ≤ **20,4°** (F2 rijitliği; rijitte 8,1° / 10,2°).
  - K_t'li emniyet: stall 2,57; 1,5 rad/s yüksüz 1,54; 500 g ile 0,91; kaçak servo ve 30°'den yüksek güç kesik düşme < 1. Keskin köşeli F2
    geometrisine göre (K_t 2,73…3,64; stall 1,0–1,4) iyileşme; "3,73 → 2,57 düştü" diye okunmamalı.
- **K38 ile ilişkisi:** K38'in "S2 < 20°'de ≤ 60°/s (yüklü ≤ 30°/s)" önerisini sayısallaştırır. Bu sınır yalnız F2 rijitlik varsayımında emniyet ≈ 2;
  rijit alt sınırda ≈ 1,15. K38'deki "kapanmada S2 ≤ 15°" güç kesik düşme sınırıyla (15,5°) uyumlu.
- **Seçenekler:**
  a) Tutucu: 27 / 14°/s (rijit uçta da emniyet 2).
  b) 59 / 30°/s (K38 a) ve rijitlik ölçümü; ölçüm rijit uca yakın çıkarsa sınır düşürülür.
  c) Karar baskı kuponu testine kadar beklesin (kök yayı baskıda ve K39 DS3235 düşme ölçümü).
- **Önerilen varsayılan:** kayıtta yok; A'nın taslağı a ile b arasında bırakıyor. Kaçak servo ve güç kesik düşme için mekanik çözüm (yumuşak
  durdurucu / sönüm) K39'da.
- **Bloke:** K38, `kod/` hareket planlayıcısı (Efe'nin alanı), K39 ölçümünün yorumu.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek b**: 59–60°/s yüksüz, 30°/s yüklü (K38 a ile aynı sınır) ve rijitlik
  ölçümü; ölçüm rijit uca yakın çıkarsa sınır düşürülür (rijit uçta emniyet 2 için 27 / 14°/s). Uygulaması açık: `kod/` (Efe, pano
  bilgisi); rijitlik ölçümünün test kâğıdı (aday: K39 DS3235 düşme ölçümüyle aynı kurulum).

<!-- K46: P6.2 tek baskı analizi (F6b, 09.11.2026), kaynak `planlama/d158/F6b-gunluk.md` §5 ve §6 KT-F6b-3, e seçeneği B'nin düzeltmesiyle
(`planlama/d158/F6b-kontrol.md` O-1; a–d madde 6b). -->

## K46 · Destek azaltma geometri önerileri (KT-F6b-3) — KAPANDI
- **Soru:** Destek oranı en yüksek parçalarda geometri ya da baskı yönü değiştirilerek destek azaltılsın mı; ne zaman?
- **Sayılar** (`tasarim/freecad/lale158/baski-analiz.json` `parcalar[]`, tasarım yönü, 45° eşik; destek g = destek hacmi × 0,15 × 1,27, tahmini):
  toplam destek 124,5 g (9 tür / 13 adet). VESA taşıyıcı 31,7 g (destek oranı %21,9), omuz yuvası 2 × 11,5 g (%14,1), kol çatalı 2 × 12,7 g
  (%12,7), omuz göbeği 2 × 5,9 g (%9,3), göğüs bandı sağ / sol 15,6 / 14,1 g (%6,7 / %6,1).
- **Seçenekler:**
  a) VESA taşıyıcının arka flanşı altına 45° kaburga (≈ 26 g PETG-CF).
  b) Omuz yuvasında manşon içi tavanına 45° kemer / damla (≈ 2 × 9 g PETG-CF).
  c) Kol çatalında horn kulağı altına 45° kaburga (≈ 2 × 10 g PETG-CF).
  d) Omuz göbeği −Y baskı yönü: destek 5,9 → 2,8 g, tabla teması 1.153 → 1.070 mm²; ama horn ekseni katman düzlemine yatar. Kupon / K39
     ölçümünden sonra.
  e) Göğüs bandı: geometri önerisi yok. Cep tavanı 2,8 mm, altında 207 mm boşluk, 148–160 mm açık uçlu açıklık; pah ya da kemer taşımaz.
     (i) destek kalsın (dilimleyicide yalnız bu bölgeye boyalı destek) ya da (ii) yatık baskı (±X, 1,6 g; yüzey ve bant tutarlılığı bozulur).
- **Sayısal etki:** a–c birlikte ≈ 64 g destek düşüşü, hepsi PETG-CF (K42 payına ≈ +64 g). e için tasarruf tahmini yok. Destek g tahmini
  ±%50 belirsiz; dilimleyici esastır (göğüs bantlarında ızgara duyarlılığı ≈ +%15, `F6b-gunluk.md` §7 açık 7).
- **Not:** a–c geometri değişikliğidir ve tarama kaynaklarını değiştirir (`tasarim/freecad/kabuk/kabuk_parcalar.py`,
  `tasarim/freecad/omuz/omuz_parcalar.py` / `omuz_lib.py`; `carpisma_kos.kaynak_listesi()`). Uygulanırsa tam tarama gerekir. d yalnız
  baskı yönü; geometri değişmez.
- **Önerilen varsayılan:** şimdilik değişiklik yok; Parti 0 kuponundan sonra karar. Yalnız öneri.
- **Bloke:** Parti 1 (göğüs bantları, VESA) ve Parti 2 (omuz PETG-CF) dilimleme ayarı; K42 payı.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): şimdilik değişiklik yok**; Parti 0 kuponundan sonra geometri ya da baskı yönü
  önerisi gerekirse yeni madde açılır. Uygulaması açık: Parti 1–2 dilimleme ayarı (dilimleyici desteği esas).

<!-- K47–K49: P9.4 herkese açık depo temizliği (F9d, 09.11.2026), kaynak `planlama/d158/F9d-gunluk.md` §4 KT-F9d-1…3 (KT-F9d-1 etiketi
D-2 düzeltmesiyle), ölçümler B'nin bağımsız tekrarıyla (`planlama/d158/F9d-kontrol.md` madde 6). -->

## K47 · Rehber kontrol görüntüleri depoda nasıl tutulsun (KT-F9d-1, D-9) — KAPANDI
- **Soru:** `planlama/rehber/goruntu/adim-*.png` her tam yeniden üretimde yeniden yazılıyor. Bunlar `.gitignore`'a mı alınsın, yalnız sürüm
  commit'inde mi girsin, Git LFS'e mi taşınsın?
- **Sayılar** (`F9d-gunluk.md` §4; B aynı):
  - `git count-objects -vH`: gevşek 2.975 nesne 439,65 MiB, paket 267 nesne 474,60 KiB; `.git` 461.680.698 B.
  - Çalışma ağacı (F9d ölçümü): `planlama/rehber/goruntu/` 57 PNG 7.101.641 B, bunun `adim-*.png` 50 dosyası 6.482.146 B; `rehber/goruntu/` 50 PNG
    3.261.137 B; PDF 4.008.893 B.
  - Geçmişte yalnız `adim-*.png`: 111 blob, ham 14.845.781 B, diskte 14.489.931 B (telefon PNG'leriyle 120 / 15.665.471 / 15.287.573 B).
  - Üç rehber üretim commit'i (`887bcfe`, `649885f`, `e448eab`) birlikte 25,6 MB ekledi (`rehber/veri` hariç); tam görsel değişiminde ≈ 6,5 MB
    adım PNG'si. Görüntüler belirlenimci: görüntüsü değişmeyen adım 0 B ekliyor (`e448eab`'de 50 adımdan 3'ü değişti).
  - 14 izlenen dosya `goruntu/adim-` yollarına bağlantı veriyor (`kontrol.json` `sonuc[].goruntu`, F7a/F7b/F7c belgeleri, `R-gunluk.md`, `rehber_uret.py`).
- **Seçenekler:**
  a) `.gitignore` + izlemeden çıkarma (`git rm --cached`, kayıt ajanı): sonraki üretimler 0 B; geçmişteki 14,5 MB kalır; görüntüye bağlanan en çok
     14 dosyanın bağlantısı GitHub'da kırılır, rehber kanıtı yalnız yerelde kalır.
  b) Yalnız sürüm commit'i: PNG'ler yalnız paket kayıt commit'inde (ya da Ahmet'in "sürüm" dediği commit'te) girer, ara düzeltme turlarında `git add`
     listesine alınmaz. Araç ve `.gitignore` değişmez; ara turlarda `git status` kirli kalır (K23'e benzer).
  c) Git LFS (`git-lfs/3.7.1` kurulu): geçmişe PNG başına ~130 B işaretçi, LFS deposuna yine ≈ 6,5 MB / tam üretim; mevcut 14,5 MB geçmişte kalır;
     ekipte herkes `git lfs install` yapmalı; GitHub Pages LFS dosyalarını sunmaz (yalnız `planlama/rehber/goruntu/` için uygun); ücretsiz kota
     doğrulanmadı.
- **Sayısal etki:** a: sonraki her üretim 0 B, 14 bağlantı kırılır. b: gün başına tek commit, tam üretimde ≈ 6,5 MB + değişen PDF; bugünkü
  akışta 3 commit'le 25,6 MB eklenmişti. c: commit başına ~6,5 kB işaretçi, LFS'de ≈ 6,5 MB.
- **Önerilen varsayılan:** b. Kanıt bağlantıları korunur, araç değişmez; belirlenimci üretim yüzünden artış yalnız görsel değiştiğinde.
  Yalnız öneri. (Karar değil, not: gevşek nesneler yerel bakım işi, `git gc` GitHub'daki boyu değiştirmez.)
- **Bloke:** rehber turlarının `git add` listesi (ara turda PNG girsin mi), depo büyümesi.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek b**: rehber kontrol görüntüleri yalnız paket kayıt (sürüm) commit'inde girer;
  ara düzeltme turlarında `git add` listesine alınmaz. Araç ve `.gitignore` değişmez. Uygulaması açık: kayıt ajanlarının `git add`
  pratiği.

## K48 · `tasarim/cad/lale158-model.js` artık dosyası (KT-F9d-2) — KAPANDI
- **Soru:** İzlenmeyen `tasarim/cad/lale158-model.js` ne olsun?
- **Bulgular** (`F9d-gunluk.md` §4; B `F9d-kontrol.md` madde 6):
  - 3.495.365 B, 09.11 17:30; başlıkta "Ureten: tasarim/cad/demo_uret.py" (F9b ilk turu). KT-F9b-2 = b ile sayfa göreli bağlantıya geçti; betik
    artık üretmiyor (`demo_uret.py:20`).
  - Demo kullanmıyor: sayfada bu adla 0 geçiş; `F9b-dogrula.py:522-523` sayfa bu dosyaya bağlanırsa hata veriyor.
  - Git geçmişinde 0 commit. İçindeki GLB sha256 (`760bf1ff5955…`) bugünkü `rehber/veri/robot.glb` ile aynı: yinelenen kopya.
  - `rapor/` altındaki aynı adlı dosya (K20) ayrı bir dosya; bu madde onu kapsamaz.
- **Seçenekler:**
  a) Sil: disk −3,5 MB, `git status` −1 satır, depo etkisi 0; içerik `rehber/veri/`'de, yeniden üretmeye gerek yok.
  b) `.gitignore`'a ekle: `git status` −1 satır, `.gitignore` +1 satır, 3,5 MB OneDrive'da kalır.
  c) Bırak: 1 `??` satırı kalır; açık listesiz bir `git add` 3,5 MB'ı herkese açık depoya sokabilir.
- **Önerilen varsayılan:** a. Silme yalnız Ahmet onayıyla (kayıt ajanları silmez). Yalnız öneri.
- **Bloke:** `git status` temizliği (P0.1).
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek a**, yalnız karar kaydı: dosya silinmek yerine depo dışına taşınır (içerik
  `rehber/veri/robot.glb` ile aynı, geçmişte 0 commit). Bu pakette dosyaya dokunulmadı. Uygulaması açık: taşıma (depo temizliği
  işinde, K49 ile).

## K49 · Kalıcı izlenmeyenler ve `.gitignore` (KT-F9d-3) — KAPANDI
- **Soru:** `git status`'ta kalıcı duran izlenmeyen girdiler commit mi edilsin, `.gitignore`'a mı alınsın, bağlı kararı mı beklesin?
- **Girdiler** (`F9d-gunluk.md` §4 tablosu, `git status --porcelain` 20:23; boyutlar B'nin tekrarıyla aynı):
  - `.gitignore` önerilen 5 girdi: `kvkk/` (16 dosya, 3.142.451 B; K19), `rapor/` (20 dosya, 11.087.000 B; K20), `tubitak-2209b/` (267 dosya,
    110.862.910 B; K18), `tasarim/freecad/lale158/kafa-yerlesim/kaynak/` (5 dosya, 3.047.767 B; K21), `planlama/d158/FREECAD-KILIT.txt`
    (6 B, koşu kilidi; izlenirse her FreeCAD koşusu fark üretir, silinmez).
  - Commit önerilen 5 dosya: `raporlar/kaynaklar/06-onayli-satici-A.md`, `-B.md`, `07-gogus-ekrani-ve-5v.md` (40.862 B; izlenen `arayuz.py:347,531`
    ve `elektrik.md:16` bunlara atıf yapıyor) ve `planlama/d158/F5-pano-govde.txt`, `F5b-pano-govde.txt` (1.862 + 2.310 B; öncülü
    `F3a-pano-govde.txt` commit'li). Beşinde de takma ad 0, yerel yol 0 (B).
  - Bekle: `tasarim/solidworks/` (28.676.311 B; K22: betikler commit, STEP'ler dışla, önce bir dosyada takma ad temizliği),
    `tasarim/freecad/montaj/lale_dongu.FCMacro`, `lale_dongu_ac.bat` (K22 ile birlikte), `raporlar/11-6-inc-gogus-ekrani-sigma.md` (K24),
    K23 dosyaları (13 kabuk PNG, `montaj/yerlesim-kontrol.json`). `tasarim/cad/lale158-model.js` K48'de.
- **Seçenekler** (girdi başına): commit / `.gitignore` / bekle. Önerilen küme yukarıdaki gruplama.
- **Sayısal etki:** `.gitignore` 5 girdi: `git status` −5 satır, ≈ 128,1 MB izlenmeyen veri dışarıda kalır; `.gitignore` +5 satır. Commit 5 dosya:
  ≈ 45 kB, sarkan 3 atıf kapanır. Bekleyenler bağlı kararlarla (K22, K23, K24) kapanır.
- **Önerilen varsayılan:** yukarıdaki gruplama; `.gitignore` değişikliği ve commit Ahmet kararından sonra kayıt ajanınca. Yalnız öneri.
- **Bloke:** P0.1 (`git status` temiz); K18–K24 ile birlikte uygulanır.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): önerilen gruplama** (yukarıdaki üç grup). Uygulama sırası: `FREECAD-KILIT.txt`
  girdisi ve 5 dosyanın commit'i hemen uygulanabilir; `kvkk/`, `rapor/`, `tubitak-2209b/`, `KY/kaynak/` girdileri K18–K21'in
  kararıyla (Ahmet) birlikte; bekleyenler K22–K24 ile. Uygulaması açık: `.gitignore` ve commit (depo temizliği işi).

<!-- K50: P7.4 rehberde son düşükler (F7d, 09.11.2026), kaynak `planlama/d158/F7d-kontrol.md` "KT-F7d-1 (son hâl)" (B), O-2 bulgusu ve
`planlama/d158/F7d-gunluk.md` "Düzeltme turu 1". -->

## K50 · Şarj girişi konnektörü: sigortadan sonra gerilimli erkek pimler (KT-F7d-1)
- **Soru:** Şarj girişi kolu ana anahtar öncesinde (`planlama/adim3/elektrik.md:372`). Şarj sigortası takılınca etekteki XT60E-M panel **erkek**
  konnektörün pimleri akü bağlı olduğu sürece gerilimli kalıyor. Konnektör ve sigorta düzeni nasıl olsun?
- **Durum bilgisi** (B `F7d-kontrol.md`):
  - `planlama/maliyet.json:111`: XT60E-M panel erkek, 61,20 TL, Motorobit, 09.11 doğrulandı.
  - Şarj akü yerindeyken, akü XT60 bağlıyken yapılıyor (`tasarim/freecad/taban/rapor.html` "Servis erişimi"). Ana anahtar da mantar da bu kolu kesmiyor.
  - Rehber şarj sigortasını hiçbir adımda taktırmıyor (F1 aşama 1 ve F5 aşama 2'de "takılı değil"); rehberin kapsadığı sürede pimler enerjisiz.
    F5 notunda geçici uyarı var ("Pimlere metal değdirme"; karar verilene kadar geçerli).
  - Kolun akü XT60'ının robot tarafından alınması rehberin önerisi, kaynakta yok.
- **Seçenekler:**
  a) XT60E-M kalır; şarj sigortası yalnız şarj sırasında takılır, bitince çıkarılır. Pimler yalnız şarjda gerilimli; her şarjda sigorta yuvasına
     erişim gerekir (yuvanın yeri modelde yok, H1 / H2'den erişim doğrulanmadı); unutulursa d'ye döner.
  b) XT60E-F (dişi) panel konnektöre geçilir: gerilimli taraf gömük soket olur. Şarj kablosunun ucu erkek XT60 olur (`maliyet.json:93`'te XT60H-M × 5
     var). Fiyat ve stok doğrulanmadı; yeni bakım gerekir. Panel deliği yeni parçayla ölçülür.
  c) Kol ana anahtar sonrasına alınır: ana anahtar kapalıyken pimler enerjisiz, ama şarj ancak ana anahtar açıkken olur (F4 / F5 dalları, ESP32, akü
     ADC bölücüsü, K11 a'da göğüs dalı da enerjilenir; ana anahtar şarj akımını taşır). `elektrik.md:372` ve akü raporu önerisiyle çelişir; E3 / E9
     yeniden okunmalı.
  d) Bugünkü gibi: XT60E-M, sigorta kalıcı takılı; konnektöre kapak ve uyarı etiketi. Kapak `maliyet.json`'a fiyatsız aday olarak girer.
- **Sayısal etki:** a: parça ve maliyet aynı (61,20 TL). b: `maliyet.json:111` satırı değişir, fiyat farkı doğrulanmadı; rehberde K1, F1 ve F5
  metni değişir. c: parça aynı; `elektrik.md` E3 / E9 ve rehber metni değişir. d: parça aynı, kapak fiyatsız; 12,8 V'ta çarpma tehlikesi düşük,
  açık pimler arasında kısa devre 10 A sigorta atana kadar akım çeker (genel bilgi); rehberdeki geçici uyarı kalıcı olur.
- **Önerilen varsayılan:** b, olmazsa a (B'nin görüşü). Gerilimli tarafı dokunmaya kapalı yapan tek seçenek b; a her seferinde hatırlamaya dayanır;
  c güvenlik düzenini şarj için değiştirir; d riski kabul eder. Yalnız öneri; karar Ahmet'te (tasarım).
- **Not:** Rehberin F5 notundaki "kuyruğa girmedi" ifadesi bu maddeyle eskidi (`F7d-kontrol.md` D-9); sonraki rehber turunda bu maddeye bağlanır.
  Karar ne olursa olsun K1 kol tarafı ve F5 pim uyarısı metni rehberde kalır.
- **Bloke:** ilk şarj; rehber F5 notu (ve b / c'de K1, F1 metni); `maliyet.json:111`.
- **Durum:** açık (yalnız alım yarısı).
- **Teknik yarı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b):** **seçenek b**, XT60E-F (dişi) panel konnektör; şarj kablosunun ucu erkek XT60. Gerekçe:
  gerilimli tarafı dokunmaya kapalı yapan tek seçenek. Ahmet'te açık: XT60E-M siparişe girdi mi; IMAX B6 çıkış kablosunun ucu ne;
  XT60E-F alınabilir mi (fiyat / stok doğrulanmadı). Uygulaması açık: `maliyet.json:111` (alımla), `kablolar.json` G06, rehber K1 /
  F1 / F5 metni (üretimli paket).

---

## K51 · Pi hattındaki ikinci P6KE6V8A: maliyette 2, model BOM'unda 1 (KT-F7c-2) — KAPANDI
- **Soru:** Elektrik mimarisi her iki kafa 5 V çıkışına P6KE6V8A koyuyor (`planlama/adim3/elektrik.md:282` "her iki 5 V çıkışına P6KE6V8A";
  `:47` Pi hattı D24V50F5 çıkışı, `:49` QLED hattı SY8205 çıkışı). Satın alma listesinde 2 adet var, modelde ve model BOM'unda 1 adet.
  Eksik olan Pi hattındaki TVS. Model ve BOM nasıl hizalansın?
- **Durum bilgisi:**
  - `planlama/maliyet.json:103`: "P6KE6V8A Transil Diyot", adet 2, 6,05 TL, Direnc.net, doğrulandı (F8a S15, stok 1.210).
  - `tasarim/freecad/montaj/robot-bom.csv:144`: "P6KE6V8A TVS (kafa ekrani 5 V)", adet 1.
  - Rehber E3a'daki "(ikinci TVS'i ayrıca al)" ifadesi, satın alma listesinde 2 adet olduğu için yanıltıcı olabilir (`F7c-gunluk.md:221`).
  - B iki atfı da doğruladı (`F7c-kontrol.md` "KT-F7c-2.").
- **Seçenekler:**
  a) Modele 1 adet P6KE6V8A, D24V50F5 çıkışında (kafa, Pi hattı); BOM'a +1 (toplam 2). Model kaynağı tarama kaynağı olduğu için ayrı pakette,
     `carpisma_kos.py` yeniden.
  b) Modele dokunma; yalnız rehber E3a metni "modelde ve model BOM'unda yok; satın alma listesinde (`maliyet.json`) 2 adet" olsun. Model BOM'u
     satın alma listesinden 1 eksik kalır.
  c) Pi hattında TVS'den vazgeç: `maliyet.json:103` adet 1'e iner, `elektrik.md:47` ve `:282` değişir.
- **Sayısal etki:** a ve b: 0 TL (`maliyet.json`'da adet zaten 2; 2 × 6,05 = 12,10 TL hesapta). a'da BOM 1 → 2 ve bir tarama koşusu. c: −6,05 TL,
  Pi hattı (2,67 A, hesap; `elektrik.md:47`) aşırı gerilim korumasız kalır.
- **Önerilen varsayılan:** a (F7c önerisi, `F7c-gunluk.md:218-219`); b'deki metin düzeltmesi a ile birlikte yapılır. Yalnız öneri; karar Ahmet'te.
- **Bloke:** model / BOM güncellemesi ve çakışma taraması; rehber E3a TVS notu.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek a**: modele D24V50F5 çıkışına 1 P6KE6V8A, BOM'a +1 (toplam 2); 0 TL
  (`maliyet.json:103` adet zaten 2). Uygulaması açık: tam taramalı CAD paketinde (K52 zarfı, K53, K64 ile); rehber E3a "ikinci TVS"
  metni b'deki düzeltmeyle birlikte (üretimli paket).
- **Uygulama (19.11.2026):** P10.7b2j'de modele girdi ("TVS P6KE6V8A Pi hatti" + köpük bandı, D24V50F5'in önünde tablada;
  `F10s-gunluk.md` § 3, kontrol `F10t-gunluk.md` § 1.5). Rehber E3a P10.7b2k'da uyumlandı ("ikisi de modelde ve BOM'da var (K51 a)";
  `F10u-gunluk.md` § A2); birleşme ve üretim açık. F10t'nin notu: D24V50F5'in çıkış ucu yönü doğrulanmadı (rehber "lehim yeri kart
  yazısıyla teyit" der).
- **Açık (19.11.2026, `F10v-gunluk.md` § 3):** D24V50F5 tek sıra 5 pin (EN, VIN, GND, GND, VOUT; giriş ve çıkış aynı kenarda), modelde
  pinsiz blok; pin kenarının hangi yanda olduğu ürün sayfasında yok. TVS'nin "çıkışın yanında" olması pin kenarının +z'ye (TVS'ye)
  bakmasına bağlı. Rehber E3a (P10.7b2k düzeltme turu 2): "pin kenarı +z'ye bakacak şekilde tak; ürün gelince kart yazısıyla doğrula".
  Kapanış: ürün gelince pin kenarı ve sırası ölçülür; ters çıkarsa kart ya da TVS yeri değişir.

---

## K52 · Göğüs ekranı regülatörünün panel yeri (sigortası kutunun F6 3 A yuvası, K11 a; önce mini 2 A + hat yuvası): modelde ve BOM'da yok (KT-F7c-3) — KAPANDI
- **Soru:** Göğüs ekranı dalı `planlama/adim3/elektrik.md:60-62`: "Taban güç paneli ── mini bıçak 2 A (hat sigortası yuvası) ── LM2577 + LM2596
  kartı (giriş 4–35 V, 12 V'a ayarlı) ── 18 AWG ── 11,6" ekran 12 V jakı"; giriş noktası K11'e bağlı. Bu üç parça (regülatör kartı, mini 2 A sigorta,
  hat sigortası yuvası) modelde ve model BOM'unda yok. Nereye ve ne zaman eklensin?
- **Durum bilgisi:**
  - `tasarim/freecad/montaj/robot-bom.csv`: yalnız `:113` 6 yollu bıçak sigorta kutusu ve `:137` 30 A ana sigorta yuvası var; regülatör, mini 2 A
    ve hat yuvası yok (B doğrulaması `F7c-kontrol.md` "KT-F7c-3.").
  - `planlama/maliyet.json:190`: göğüs ekranı 12 V regülatörü (LM2577 + LM2596), adet 1, 275,67 TL.
  - `planlama/maliyet.json:123`: "2A Mini Alçak Profil Oto Sigorta", adet 1, 7,34 TL; notu göğüs dalını anmıyor ("F5 2 A standart"; F5 için ayrıca
    standart 2 A satırı var). Bu adetin göğüs dalına ayrıldığı **doğrulanmadı**.
  - `planlama/maliyet.json:122`: hat sigortası yuvası, adet 5, 36,72 TL; notu 4 kullanım sayıyor (A, B, C, XT60 şarj). `elektrik.md:41` ve `:377`
    beşinciyi göğüs ekranına veriyor.
  - Regülatör kartının ölçüsü ürün sayfasından bakılmadı: **doğrulanmadı** (`F7c-gunluk.md:229-230`).
- **Seçenekler:**
  a) K11 kararı verilince güç paneline (rehber B5a) 1 regülatör kartı zarfı + 1 hat sigortası yuvası (mini 2 A) eklenir; yer K11'e göre (K11 a
     seçilirse ana anahtar sonrası, röle öncesi bara ucuna yakın). Kart ölçüsü eklemeden önce ürün sayfasından ya da parçadan alınır.
  b) Şimdi K11'in varsayılanına (a) göre eklenir; K11 başka seçilirse parça taşınır, tarama yeniden.
  c) Modele eklenmez; dal yalnız `elektrik.md` ve rehber metninde kalır. Çakışma taraması güç panelindeki bu üç parçayı görmez.
- **Sayısal etki:** maliyet 0 TL (regülatör `:190` ve 5. yuva `:122` zaten listede); mini 2 A göğüse ayrılmamışsa +1 × 7,34 TL. a ve b'de BOM'a
  3 satır ve bir tarama koşusu; c'de model değişmez.
- **Önerilen varsayılan:** a (F7c önerisi, `F7c-gunluk.md:229-231`); `maliyet.json:122-123` notlarının göğüs dalını anması `maliyet.json`
  sahibinde. Yalnız öneri; karar Ahmet'te.
- **Bloke:** K11 sonrası model / BOM güncellemesi; rehber B5a'daki "göğüs regülatörü + mini 2 A yuvası" satırı; göğüs dalının montajı.
- **Not (14.11.2026, K11 düzeltmesi):** göğüs dalı artık sigorta kutusunun F6 3 A standart yuvasından; mini 2 A ve ayrı hat sigortası yuvası
  yok. Modele / BOM'a yalnız regülatör kartı girer (`planlama/adim3/kablolama-on-kararlar.md` §3).
- **Durum:** **kapandı (16.11.2026; orkestratör kararı (Echo), seçenek a).** Regülatör kartı (LM2577 + LM2596) güç panelinde; rehber
  B5a'da, tezgâhta ekran bağlı değilken 12 V'a ayarlandıktan sonra panele takılır (`planlama/d158/testler/T7-gogus-ekrani-12v.md` B).
  Maliyet 0 TL (regülatör `maliyet.json:190` zaten listede; K11 düzeltmesiyle mini 2 A ve ayrı hat yuvası yok; `maliyet.json:122-123`
  notları K11'le zaten güncel, değişmedi). **Model bu kararla değişmez:** model değişikliği 9 bölümlük çakışma taramasını eskitir; kart
  zarfı K51 ve K53 ile birlikte sonraki tam taramalı CAD paketinde girer. O zamana dek kart ölçüsü, panel üstündeki yeri ve bağlantı
  elemanı kayıtta yok (rehber "modelde yok, doğrulanmadı" der). Uygulama: P10.7b2e (yalnız kayıt ve rehber metni; `kablolar.json` G20
  "karara bağlı" → "kablajda teyit edilecek", `elektrik.md`, rehber B5a / K1 / K2 / F3 / şema). Ayrıntı `planlama/d158/F10m-gunluk.md`.
- **Not (19.11.2026):** P10.7b2j'de de **model hâlâ yok** (`F10t-gunluk.md` § 1.8): kart ölçüsü ve panel yeri kayıtta yok. Rehber
  B5a / K1 "modelde yok" cümleleri P10.7b2k'da değişmedi. Açık iş: ürün ölçüsü + yer, sonraki tam taramalı CAD paketi.
- **Not (19.11.2026, `F10v-gunluk.md` § 3):** güç panelinde parça kutularıyla bulunan boş alanlardan bara kablo koridorunun dışındaki ikisi (üstlerinden tek yol geçer, aşağıda):
  sigorta kutusunun sağı x 56…93 × z −247…−170 (**37 × 77 mm**; yol 10 F5 çıkışı üstünden geçer, acil stop gövdesi y ≥ 214) ve solu
  x −89…−56 × z −247…−170 (**33 × 77 mm**; ana anahtar y ≥ 216 üstte, yol 1 z −210'da geçer). Kart ölçüsü bilinmediği için seçilmedi.

---

## K53 · Ön şarj kartı burcu × elektronik katı (B6'da kat inerken girişim) — KAPANDI
- **Soru:** Rehber B6'da elektronik katı M5x40 burçlara inerken, B5a'da güç paneline takılmış ön şarj kartının iki ön burcuna (M3x8 naylon,
  burç 1 ve 3, x −130 / −65, z +21,5) takılıyor. Model mi değişsin, yoksa yalnız rehbere not mu düşülsün?
- **Ölçüm** (`planlama/d158/F10b-olcum.json`; FreeCAD katıları, kat +Y yönünde 0…60 mm, 0,5 mm adım, 121 konum; betik `F10b-olcum.py`
  yalnız bu JSON'u yazar):
  - Geometri (`geometri`): kat ön kenarı z 24,25 (`kat_on_z0`), güç paneli kenarı z 23,75; ön burçların köşesi z 24,675 (altıgen, köşe +z'de),
    yani **taşma 0,425 mm**; kart (PCB) z ≤ 24,0, üst M3 vida başı z ≤ 24,25.
  - B6 (`B6_elektronik_kati.ozet`): en büyük ortak hacim **3,1348 mm³** (iki burç × 1,567 mm³; dy 5,0…8,0); ortak hacimli konum dy **0,5…12,5**
    (25 konum), hepsi "Elektronik kati (on)" ↔ ön şarj burcu 1 ve 3. En küçük boşluk < 0,5 mm: dy **0…18,0** (37 konum; dy 13…17,5'te üst vida
    başı kat kenarı düzleminde, 0 mm). Güç panelinin öbür parçalarıyla ve iskeletle ortak hacim hiçbir konumda yok.
  - B5 güç paneli (`B5_guc_paneli`) ve B3 alt plaka kartları (`B3_alt_kartlar`): ortak hacim 0. En küçük boşluk (burçtan kalkış hariç)
    B5'te **1,30 mm** (dy 0, panel ↔ akü kayışı z −140), B3 BTS7960 sol / sağ **2,5 mm** (dy 0, şase uzun rayı); XL4016 A / B / çevre için 3 mm
    içinde aday çift yok.
- **Seçenekler** (A bellekte denedi, modele dokunulmadı; `secenekler`):
  a) Katta 1,5 mm çentik: x −136…−60,75 (A'nın uygulama önerisi; köşede 0,75 mm'lik şerit kalmasın diye yana açık), kat kenarı orada
     24,25 → 25,75. Ölçülen hâli (`centik_1.5`, x −134,25…−60,75): iniş boyunca ortak hacim 0, en küçük boşluk 1,075 mm; kat ön −550,38 mm³
     (≈ 550 mm³; x0 −136 ile ölçülmedi). Yalnız malzeme çıkar, yeni çakışma doğuramaz. Değişen kaynak `arayuz.py` + `taban_parcalar.py`.
  b) Kartı −z yönünde 1,0 / 1,5 / 2,0 mm kaydır (`kaydir_-z_*`): kat inişi ortak hacim 0, boşluk 0,575 / 1,075 / 1,575 mm; ama burç 2'nin
     (x −65, z −23,5; sağ arka burç) panele oturması 7,484 mm² (%39) → 1,984 (%10,4) / 0,125 (%0,7) / 0 mm², alt vida başınınki %26 →
     %5,0 / %0,4 / 0 (kart akü kablo yarığının üstüne kayıyor). **Önerilmez.**
  c) Kat ayrım çizgisi `kat_ayrim_z` 24,0 → 25,5 (iki plaka 1,5 mm kayar): boşluk ≈ 1,075 mm (analitik, ölçülmedi); BOM'daki plaka ölçü
     yazıları ("270 x 226" / "270 x 274") eskir, iki plakanın kütlesi değişir. Ön burçların panel aralığına taşmasını da çözer.
  d) Modele dokunma; rehber B6'ya not (katı 1–2 mm önde indir, geri it; ya da ön burçları düz yüzü +z'ye bakacak vidala). Modelde girişim kalır.
     Not: altıgen burcun köşesi en kötü yönde (+z) modellenmiş; kart ölçüsü "zarf tahmini" (70 × 50 pertinaks, `planlama/adim3/elektrik.md` E9).
- **Alt karar (a, b ya da c seçilirse):** `arayuz.py` / `taban_parcalar.py` çakışma taramasının kaynağı (`carpisma_kos.KAYNAK_SABIT`, md5); biri
  değişince 9 bölümün hepsi eskir, `carpisma_kos.py kontrol` 0 yalnız tam taramayla (tam tarama yalnız P6'da) döner.
  i) Hedefli `carpisma_kos.py taban statik` koşusu (~3 dk) + `kontrol` 1 kabul; ii) hedefli koşu + öbür bölümlerin `kaynak` özetini yenileme
  (yeni yöntem; çentik yalnız tabandan malzeme çıkarır); iii) değişikliği bir sonraki tam taramalı pakete bırakma.
- **Önerilen varsayılan:** a + iii: çentik, bir sonraki tam taramalı pakette; o zamana dek rehber B6 adımına not (F10c). Parçalar henüz
  kesilmedi; değişiklik lazer kesim dosyası çıkmadan uygulanmalı. Yalnız öneri; karar Ahmet'te.
- **İlgili not (F10b'den bağımsız, ayrı iş):** burç 2 bugün de güç panelindeki akü kablo yarığının (x −80…−40, z −37…−23) üstünde: panele
  oturma %39 (7,484 / 19,129 mm²), alt vida başı %26 (6,28 / 23,758 mm²), delik yarığa açık (`on_sarj_oturma`). Seçenek a bunu çözmez.
  P10.8d (20.11): burç 2 deliği z −23,5 → −18,5 taşındı; panel oturması 0,391 → 0,895, alt vida başı 0,264 → 0,618 (engelsiz delikle
  aynı). K53'ün kendisi (ön burçlar, çentik) değişmedi.
- **Bloke:** elektronik katının lazer kesim dosyası; rehber B6 adımı (F10c); çakışma taraması kaynağı (a / b / c'de).
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): a + iii**: elektronik katında 1,5 mm çentik (x −136…−60,75, yana açık), bir sonraki
  tam taramalı CAD paketinde, lazer kesim dosyası çıkmadan önce; o zamana dek rehber B6 notu. Uygulaması açık: `arayuz.py`,
  `taban_parcalar.py`, lazer kesim dosyası; burç 2 oturma sorunu ayrı iş (yukarıdaki ilgili not).
- **Uygulama (19.11.2026):** P10.7b2j'de modele girdi (`arayuz.TABAN["kat_on_centik"]` x −136…−60,75, kat kenarı z 25,75; iniş
  boyunca ortak hacim 0, en küçük boşluk 0,5 mm, `F10s-K53-olcum.json`; `F10s-gunluk.md` § 2, kontrol `F10t-gunluk.md` § 1.4). Rehber
  B6 notu P10.7b2k'da "çentik var (K53 a)" oldu (`F10u-gunluk.md` § A1). Birleşme, üretim ve lazer kesim dosyası açık; burç 2 oturma
  sorunu ayrı iş olarak açık. → 21.11: burç 2 kapandı (P10.8d `d2c6776`, yukarıdaki ilgili not).

---

## K54 · E3 kafa inişinde sıfır boşluk (yanaklar arası 54,4 mm ↔ yığın 54,4 mm) — KAPANDI
- **Soru:** Kafa iskeletinin iki yanağı arası 54,4 mm; aradaki yığın da 54,4 mm (sol: çatal dayaması ve 625ZZ iç bileziği x −24,2,
  yanak iç yüzü −24,2; sağ: tilt hornu dış yüzü 30,2, yanak iç yüzü 30,2). Modelde kafa yukarıdan ortak hacimsiz iniyor, yüzler temas
  ediyor. Baskı toleransında yanaklar zorlamadan inmeyebilir. Yanak iç yüzlerine pay verilsin mi?
- **Ölçüm** (mesh, `rehber/veri/robot.glb`; model F10c'de değişmedi):
  - Ölçüler (`planlama/d158/F10c-gunluk.md` D1, mesh köşe koordinatları; B'nin `F10c-kontrol.md` tablosuyla aynı): tilt ekseni
    çevresinde yanak kalınlığı sol 11 mm (−35,2…−24,2; 625ZZ yuvası), sağ 5 mm (30,2…35,2); çatal kolu dış yüzü −23,2 (yanağa 1,0 mm,
    dayama dışında).
  - Giriş yolu, yeni sıra (horn servoda vidasız, 625ZZ kafada, pim + pul + horn vidası sonra): A'nın `rehber_giris.py`'si (ortak boy
    eşiği 0,2 mm) +y'de 31,5 mm'de serbest, temas da çarpışma sayılırsa (eşik 0) 4,25 mm'de duruyor (`planlama/rehber/kontrol.json`
    `sira.giris`; tek engel temas yüzleri). C'nin bağımsız hacimsel süpürmesi (B'nin yöntemi, yüzeyden 0,15 mm ve 0,05 mm içeri;
    temas sayılmaz): +y, +z, −z serbest, dinlenmede ortak hacim 0. Düzeltmeden önceki sıra +y / ±z 0 mm (horn ↔ servo mili).
- **Seçenekler:**
  a) Pay yok (bugünkü model). Baskı ölçüsü tutarsa iner; tutmazsa yanaklar elle açılarak (PETG esnemesi) indirilir: ölçülmedi.
  b) Yanak iç yüzlerine 0,2–0,3 mm pay (her yanda). Geometri değişikliği: kafa çakışma taraması gerekir. Sağda 4 × M3×8 sıkılınca yanak
     horna çekilir; solda pim sıkılınca 625ZZ iç bileziği dayamaya çekilir, rulmana eksenel yük ya da araya şim gerekebilir: ölçülmedi.
  c) İlk baskı kuponunda dene: yanak + çatal dayaması + horn kalınlığında kısa kupon basılır, iniş elle denenir; sonuca göre a ya da b.
- **Önerilen varsayılan:** c (ucuz, kararı ölçüme bağlar); kupon zorlarsa b, b'nin sol yanak eksenel yük etkisi o zaman ölçülür.
  Yalnız öneri; karar Ahmet'te.
- **Bloke:** kafa iskeletinin baskısı (kupon sonucu); rehber E3 adımındaki "bilinen açık konu" notu; b seçilirse kafa geometrisi ve
  çakışma taraması kaynağı.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek c**: ilk baskı kuponunda yanak + çatal dayaması + horn kalınlığında kısa
  kupon basılır, iniş elle denenir; zorlarsa b (yanak iç yüzlerine 0,2–0,3 mm pay; sol yanağın eksenel yük etkisi o zaman ölçülür).
  Uygulaması açık: kupon parçası ve baskı listesi satırı; rehber E3 notu aynı kalır.

---

## K55 · Kabuk bindirme dilleri: etek ön, göğüs ve omuz bantları, göğüs ekranı çerçevesi düz yoldan yerine girmiyor — KAPANDI
- **Soru:** Etek ön sağ / sol, göğüs bandı sağ / sol, omuz bandı sağ / sol ve göğüs ekranı çerçevesi sağ / sol, bir alttaki bandın
  bindirme diline (`tasarim/freecad/kabuk/kabuk_rapor.py` ≈ 211: "iç yarı komşunun dış yarısının arkasına 12 mm dil") hiçbir düz yoldan
  girmiyor. Okura nasıl tarif edilsin, geometri mi değişsin?
- **Ölçüm** (`planlama/d158/F10d-gunluk.md` §11.5; `rehber_giris` ışın aralıkları, h 0,5 mm, ortak hacim eşiği 0,2 mm, 2 mm adım; dinlenmedeki
  temas sayılmaz; ısıl gömmeler ev sahibi bantlarına taşındıktan sonraki veriyle; mesh `rehber/veri/robot.glb`, model F10d'de değişmedi):
  - Göğüs bandı: yana yolda orta bantla ortak hacim sağ 1–159 mm (+x), sol 1–135 mm (−x); 161–173 mm'de ayrılıyor.
  - Omuz bandı: yana yolda göğüs bandıyla sağ 1–161 mm, sol 1–137 mm; ayrıca rulman kapağı 3–99 mm.
  - Etek ön: +z'de yalnız braket perçin somunu 1–7 mm, sonra serbest (183 mm'de ayrılıyor); öbür yönlerde sonar 1–81 mm'ye kadar.
  - Çerçeve: +z'de göğüs bandı 1–9 mm ve ekran 3–7 mm; yana göğüs bandıyla 1–151 mm.
  - Kabuk belgeleri (`kabuk_parcalar.py`, `kabuk_rapor.py`) dili tarif ediyor, bantların takma biçimini tarif etmiyor.
  - B'nin bağımsız ölçümü (`F10d-kontrol.md` K1 hükmü, hacimsel süpürme, göğüs bandı sağ): +x'te 2–130 mm orta bantla artan ortak
    hacim, 180 mm'de serbest. Etek ön, çerçeve ve omuz bandı için ikinci (bağımsız) ölçüm yok.
- **Seçenekler:**
  a) Metin: "bandı hafifçe esneterek dili alttaki bandın arkasına sok" (geometri değişmez; baskı kuponunda denenmeli).
  b) Geometri: dilde pah ya da ön / arka yarıda ters bindirme; kabuk çakışma taraması gerekir.
  c) Rehberde iki parçalı yol. Etek ön için aday: +z 7 mm'den sonra serbest, ama iki bacaklı yol ölçülmedi. Bantlar için düz iki bacak
     bulunmadı; çerçevede +x 20 sonra +z 150 çarpıyor.
- **Önerilen varsayılan:** etek ön için c (iki bacaklı yol ölçülsün); göğüs, omuz ve çerçeve için a geçici, kuponda denensin; b bir sonraki
  geometri paketinde. Yalnız öneri; karar Ahmet'te.
- **Bloke:** rehber F1 / F3 / F4 takma metni (bugün "bant düz bir yoldan girmiyor (ölçüm, Notlar)"; 8 uçuş istisnası bu maddeye bağlı);
  kabuk baskısı (kupon sonucu); b seçilirse kabuk geometrisi ve çakışma taraması kaynağı.
- **Not (F10e P10.4b, 12.11.2026), etek ön bandı için c ölçüldü** (`planlama/d158/F10e-gunluk.md` §7.1 ve §12.6; `rehber_giris` ışın
  aralıkları + nokta–üçgen, `robot.glb`, FreeCAD'siz; yalnız uygulama ajanının ölçümü, bağımsız tekrar yok: kontrolün süpürmesi çıktı
  yazmadan bitti): etek ön sağ (33.3) ve sol (33.5) bandını braket z+105'teki **perçin somunu tutuyor** (düz +z'de 0,5 mm'de 0,8 mm ortak
  hacim; somun engelden çıkarılınca düz +z serbest, 181,5 mm'de ayrılıyor). Denenen öteleme yollarında iki parçalı yol bulunmadı: bacak 1
  için 6 yön (dışa / içe x, ±y, −z, dışa-yukarı) × 6 uzunluk (1, 2, 3, 5, 8, 12 mm), ardından +z; ters sıra (önce +z 0,5 / 1 mm, sonra
  dışa / ±y) 6; bant başına 42 yol. **Dönme ve ara açılar denenmedi.** Uygulama ajanının adayı: perçin somununu bant yerindeyken bandın
  deliğinden takmak (sıra değişikliği) ya da a / b. Rehberde uygulanmadı; karar Ahmet'te.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b):** dört bant (etek ön, göğüs bandı, omuz bandı, göğüs ekranı çerçevesi; sağ / sol)
  için geçici çözüm **a** ("bandı hafifçe esneterek dili alttaki bandın arkasına sok"), baskı kuponunda denenir; kupon zorlarsa b
  (geometri) sonraki geometri paketinde. Etek önde c ölçüldü, denenen 42 yolun hiçbiri çıkmadı (F10e notu); perçin somunu sıra adayı
  uygulanmadı. Uygulaması açık: rehber F1 / F3 / F4 takma metni (üretimli paket), kabuk kuponu.
- **Not (P10.8b, 19.11.2026; `planlama/d158/P108b-gunluk.md` § 2, § 13, § 14).** Rehber metni ölçümden yazıldı; tam üretimde
  (`rehber/`, PDF) görünüyor.
  - Dil alttaki bantta; ters cümle kalktı.
  - Göğüs bandı inişi modelde sıkı geçme: ortak hacim ≈ 2.200 mm³; 10 mm kala önde 6,8 mm, ön-yan köşede 7,8 mm radyal girişim. Kupon
    karar verir; oturmazsa K55 b.
  - Omuz bandında dil engel değil; rulman kapağına ≈ 300 mm³ değer.
  - Etek ön bandında engel yalnız perçin somunu (B-rep 1–8 mm, ≈ 9 mm³; F10d § 11.5 doğrulandı).
  - Etek ön, omuz ve çerçeve için kupon yok; rehber "oturmazsa zorlama, tasarım kararını (K55 b) bekle" diyor.
  - Rehber tarafı kapandı; kabuk kuponu ve K55 b açık. F3 çerçeve takma cümlesi bilerek değişmedi, yalnız notu (P108b § 13.4, § 14.1).
- **Not (P10.8c, 19.11.2026; `planlama/d158/P108c-gunluk.md` § 4, § 12.4):** etek ön bandı kuponu `tasarim/freecad/kabuk/etek_kuponu.py`.
  Üst parça ön bant dilimi; alt parça orta bant dili + braket dik ayağı + taşıyıcı (perçin somunlu ya da flanşlı). Rehberin iki parçalı
  yolu kuponda ve tam modelde aynı ortak hacim eğrisi (perçin somunu dz 0,5–8,5 mm, en çok ≈ 10 mm³; yan bacak serbest). Deneme hareket
  kısıtlı: önce yalnız x, sonra yalnız −z, üst parça döndürülmeden. 'Geçti' kanıt; 'geçmedi' belirsiz (K55 b ya da tam bant). Rehber F1
  'kuponla denenmedi' diyor. Basılmadı.

---

## K56 · Kol çatalı + 625ZZ rulmanının takılma sırası (G2 / G3) — KAPANDI
- **Soru:** Bugünkü sırada 625ZZ'nin iç bileziği, mafsal pulu ve mafsal cıvatası G2'de (adım 39) omuz göbeğine takılıyor; kol çatalı
  G3'te (40.1) gelince horn ile bu parçalar arasında kalıyor ve düz bir yoldan yerine girmiyor. Rulman ve cıvata hangi sırayla
  takılsın?
- **Ölçüm:**
  - İlk kontrol (`F10f-kontrol.md` §3.2, 26 yön, h 0,5, eşik 0,2): kol çatalı için 26 yönün hiçbiri temiz değil; p0116 iç bilezik +
    p0117 pul + p0118 mafsal cıvatası kaldırılınca +x / −y açılıyor.
  - Uygulama ajanı (`F10f-gunluk.md` § Düzeltme turu 1 "Karar notları", rehberin kendi denetimiyle, veri kopyasında): +x'te engel
    yalnız iç bilezik 6,42 ve mafsal cıvatası 5,0 (ışın derinliği, mm).
  - İkinci bakış (`F10f-kontrol-2.md` §2, nokta–üçgen): p0116 1,67 ve p0118 2,48 mm engel; C seçeneği (+x ve −y) temiz.
  - Üçüncü bakış (`F10f-kontrol-3.md` §3.1, 40.1): çatal + dış bilezik + pim / ısıl gömme +x, d 56,9: eşik üstü yalnız p0116 1,67 ve
    p0118 2,48 mm (nokta–üçgen); ışın ölçümünde p0122 → p0116 / p0118 6,42 / 5,0, K1-a dar izni (6,92 / 5,5) içinde.
- **Seçenekler** (uygulama ajanının ölçümü, veri kopyasında; `F10f-gunluk.md` "Karar notları"):
  A) İç bilezik + pul + cıvata aynı alt adımda çataldan sonra (ilk kontrolün önerisi): iç bilezik bu kez dış bileziğe 6,38, çatala
     6,33 çarpıyor.
  A') A + rulman tek parça (iç bilezik dış bilezikle birlikte): dış bilezik çatala 6,3–6,4 çarpıyor (eğik, +x ve −x yolların hepsinde).
  C) Rulman çatala tezgâhta preslenir, iki bilezik çatalla birlikte uçar; pul + mafsal cıvatası 40.1'de çataldan sonra: temiz (çatal
     +x ya da −y). Değiştirdikleri: rehberde parça ataması 39 → 40 (iç bilezik, pul, cıvata) ve G2 / G3 metni; tasarım belgelerinde
     montaj sırası (G2 "karşı tarafa 625ZZ ve M5 pim"). Kaynak `omuz_rapor.py` SIRA 2: "625ZZ'yi çatalın arka koluna bastır".
- **F10g öncesi rehber (P10.5 düzeltme turu 2):** C'nin yalnız rulman kısmı uygulandı: dış bilezik (p0122 / p0195) çatalla birlikte uçuyor, 40.1
  metni "tezgâhta önceden bastırılır, çatalla birlikte gelir" diyor; iç bilezik / pul / cıvatanın adımı değişmedi (39). Çatal satırı dar
  istisnada ("karar bekliyor").
- **Not (üçüncü bakış Y1):** 39. adım metni hâlâ "Karşı tarafa 625ZZ ve M5 pim" diyor, 40.1 ise dış bileziğin çatala önceden
  bastırıldığını söylüyor; karar verilince iki metin tek sıraya çekilecek.
- **Önerilen varsayılan:** C (uygulama ajanının önerisi; ikinci ve üçüncü bakış C'nin temiz olduğunu kendi ölçümüyle buldu). Yalnız
  öneri; karar Ahmet'te.
- **Ölçülmedi:** alet erişimi (cıvatanın çatal takılıyken sıkılması), rulmanın çatala presle takılmasının elle denenmesi. F10g'de de
  ölçülmedi, **açık kalır** (rehberin kaba alet modeli M5×12'yi "DUZ" buluyor; bu gerçek aletle deneme değil, `F10g-gunluk.md` § 2.2).
- **Bloke:** rehber G2 / G3 metni ve parça ataması; omuz montaj sırası belgesi; 40.1'deki dar istisnanın kalkması.
- **Durum:** **kapandı** (14.11.2026). Karar: Ahmet, 13.11.2026 ≈ 23:28: "K56 ve K57 önerdiğin gibi olsun, devam" → **seçenek C**.
  Uygulama P10.5b (F10g, `planlama/d158/F10g-gunluk.md`): 625ZZ iç bilezik, mafsal pulu ve M5×12 (sağ / sol) 39 → 40, çataldan sonra;
  rulman tezgâhta çatala preslenmiş, iki bileziğiyle çatalla gelir; 40.1'in dar istisnası kalktı; omuz SIRA'sı zaten uyumluydu.
  Bağımsız kontrol `planlama/d158/F10g-kontrol.md`: **GEÇER** (14.11). Açık işler sondaki bölümde (F10g).

---

## K57 · Dirsek çatalı ↔ dirsek horn merkez vidası (H0b / H0c) — KAPANDI
- **Ad düzeltmesi (14.11.2026, `F10g-kontrol.md` B2):** başlık ve özet satırı önce "S2 horn merkez vidası" diyordu; bu maddenin parçası
  dirsek hornunun merkez vidası (p0573 / p0630, "Dirsek horn merkez vidası M3"). S2 horn merkez vidası (p0120 / p0193) başka parça, adımı
  değişmedi (40).
- **Soru:** Horn merkez vidası H0b'de (adım 43) takılıyor; dirsek çatalı H0c'de (44.1) gelirken tek engel bu vida. Vida çataldan sonra
  mı takılsın?
- **Ölçüm** (çatal + iki 625ZZ bileziği birlikte, +y, d 63,5; düzeltme turu 2'den sonra):
  - Üçüncü bakış ölçtü (`F10f-kontrol-3.md` §3.1a): nokta–üçgen ile eşik üstü tek engel p0573 horn merkez vidası **3,0 mm** (sol
    ayna p0630 3,0 mm); rehberin ışın ölçümüyle p0562 → p0573 **5,46 mm** (K1-b dar izni 5,96 içinde). Grup yuva omzundan geçmiyor.
  - Uygulama ajanı ölçtü (`F10f-gunluk.md` § Düzeltme turu 2 "Madde 1a ve K1 notları"): yalnız p0573'e değiyor, ortak hacim
    derinliği **5,46 mm** (ilk temas 3,0 mm'de); rulman çatala eklenince yeni engel çıkmadı.
  - İlk kontrol (`F10f-kontrol.md` §3.2): eşik 0,3'te bile temiz yön yok (vida 3,05–3,13 mm); vida kaldırılınca ±z / +y açılıyor.
  - Bu iki derinlik ayrı ölçüler: 3,0 mm yüzeye dik batma, 5,46 mm ışın boyunca ortak boy (`F10f-kontrol-3.md` §3.1b).
- **Seçenekler** (`F10f-gunluk.md` "Karar notları"; ikinci bakış `F10f-kontrol-2.md` §2 madde 2 "vida sonra takılırsa temiz"):
  a) Vida 44.1'e, çataldan sonraya: çatal temiz, vidanın +x yolu da temiz. Değiştirdikleri: H0b metni ("Çataldan önce"), parça
     ataması 43 → 44, dirsek montaj sırası.
  Bugünkü sıra (vida 43'te) rehberde dar istisnayla duruyor; raporlarda başka seçenek yok.
- **Önerilen varsayılan:** a (uygulama ajanının önerisi). Yalnız öneri; karar Ahmet'te.
- **Ölçülmedi:** çatal takılıyken vidanın horna alet erişimi (yalnız düz yol ölçüldü); kablonun elle döşenmesi. F10g'de de ölçülmedi,
  **açık kalır** (rehberin kaba alet modeli vidayı "DUZ" buluyor; bu gerçek aletle deneme değil, `F10g-gunluk.md` § 2.2).
- **Bloke:** rehber H0b / H0c metni ve parça ataması; dirsek montaj sırası; 44.1'deki dar istisnanın kalkması.
- **Durum:** **kapandı** (14.11.2026). Karar: Ahmet, 13.11.2026 ≈ 23:28: "K56 ve K57 önerdiğin gibi olsun, devam" → **seçenek a**.
  Uygulama P10.5b (F10g, `planlama/d158/F10g-gunluk.md`): dirsek horn merkez vidası (sağ / sol) 43 → 44, dirsek çatalından sonra, çatalın
  dış kolundaki Ø9 erişim deliğinden; 44.1'in dar istisnası kalktı; `dirsek_rapor.py` SIRA 5–6 ve `dirsek/rapor.html` sıra bölümü aynı
  sıraya çekildi. Bağımsız kontrol `planlama/d158/F10g-kontrol.md`: **GEÇER** (14.11). Açık işler sondaki bölümde (F10g).

---

## K58 · ESP32 pin haritası (pano #8) — KAPANDI
- **Soru:** `kod/esp32/include/pinler.h` (`main` `2be1c63`) ile `elektrik.md` pin planı aynı pinlere farklı iş veriyor (pano #8, mesaj
  #19). Efe'nin tarafı (#20): plan esas, K1 → GPIO16, K2 → GPIO17. Hangi tablo kesin?
- **Karar (14.11.2026):** orkestratör verdi, Ahmet'in 13.11.2026 yetkilendirmesiyle ("kararını sen oluşturabilirsin, projede ona
  uyarız"). Kesin tablo `planlama/adim3/pin-haritasi.md` §2 (sürüm 3) ve §9 `pinler.json` önerisi; `elektrik.md` pin planı aynı tabloya
  getirildi. Özü: **K1 GPIO4, K2 GPIO19**, sağ enkoder A GPIO16, sol enkoder B GPIO17, GPIO2 yalnız kart LED'i, GPIO12 boş; sonar trig
  PCA9685 10 / 11 / 12 = sağ / orta / sol.
- **Efe'nin önerisinden sapma ve gerekçe:** 17, Arduino-ESP32 2.0.17'de `Serial2` TX varsayılanı; çekirdek açılışta PSRAM'i yoklarken
  16'yı CS, 17'yi saat olarak sürüyor (kaynak koddan; rapor §3.1, kontrol D1 / D2). Kural: röle yalnız açılış kodunun ve varsayılan
  çevre biriminin sürmediği, reset boyunca LOW kalan pinde. Efe'nin itiraz hakkı açık (pano #8 taslağında).
- **Şartlar (rapor §5–§6):** firmware `Serial1` / `Serial2`'yi hiçbir çekirdek sürümünde varsayılan pinlerle açmaz; çekirdek
  espressif32@6.9.0'da sabit; `main` firmware'i bu kablaja yüklenmez. Donanım (14.11 sürüm 4 ve düzeltmesi): röle sürücüsü BC337-40, 270 Ω seri + 2,2 kΩ
  taban → GND (D1, D9; listedeki VBsemi klonu çıkar), 16 / 17'ye 1 kΩ seri, 32 / 33'e diyotsuz IS bölücüsü. Durma algılama enkoderle; IS yalnız
  arıza bayrağı (Y7).
- **Kontroller:** üç bağımsız kontrol: `planlama/d158/pin-karari-kontrol.md` (DÜZELTME GEREKLİ, iki durdurucu: röleler 16 / 17'den
  alındı), `pin-karari-kontrol-2.md` (DÜZELTME GEREKLİ: gate direnci, MOSFET, IS bölücüsü), `pin-karari-kontrol-3.md` (**GEÇER**; metin
  notları C adımında kapatıldı, `pin-karari-gunluk.md` §10).
- **Açık kalan (karar değil):** kart gelmeden doğrulanamayanlar T1–T8 (`pin-haritasi.md` §7); BTS7960 IIS(lim) belgesi; BC337-40
  teslim kontrolü (T2a); PCA9685 kanal düzeni sorusu ve Efe'nin itirazı (pano #8 mesajı, Ahmet gönderecek). İşler sondaki bölümde.
- **Not (14.11.2026):** sürüm 4: röle sürücüsü BC337, bkz. kablolama ön kararları (`planlama/adim3/kablolama-on-kararlar.md` §9).
  Düzeltme: taban → GND 2,2 kΩ (kapalı hâl ölçütü röle bırakma gerilimi; `planlama/d158/kablolama-onkarar-kontrol-2.md` D1).
- **Durum:** kapandı (14.11.2026). Bloke ettiği P10.7'de pin kararı engeli kalktı; P10.7a (kablo tablosu + sipariş listesi) 14.11'de
  tamamlandı (K59); kalan iş P10.7b.

---

## K59 · P10.7a kablo tablosunun bağımsız bakışları — KAPANDI
- **Durum (14.11.2026):** P10.7a üçüncü bağımsız bakıştan (`planlama/d158/P107a-kontrol-3.md`) geçmedi: D-A WAGO 2273 ince telli iletken
  almıyor (kafa 12 V girişi, acil stop düğümü); D-B, D-C denetim açıkları (komşu sigortanın değeri ve sınanmayan metin alanları; blok
  şemayla karşılaştırılmayan röle arkası).
- **Karar (14.11.2026, orkestratör):** döngü kuralı paketi kuyruğa gönderiyordu; orkestratör 14.11'de, Ahmet'in 13.11.2026
  yetkilendirmesine dayanarak tek bir ek tur + dar kapsamlı dördüncü bakış kararı verdi. Gerekçe: D-A 16.11 siparişini etkiliyordu,
  bulgular sınırlıydı, tablo değerleri üç kez doğrulanmıştı, sıradaki bağımsız paket yoktu. Ek tur `planlama/d158/kablo-tablosu-gunluk.md` §17.
- **Sonuç:** dördüncü bakış (`planlama/d158/P107a-kontrol-4.md`) **GEÇER**; K59 kapandı. Kural sapması proje sahibine bildirildi.
- **Açık kalan (karar değil):** dördüncü bakışın kayıtlı açık işleri sondaki bölümde (P10.7a).

## K60 · Elde taşınan acil stop (Ö4) — KAPANDI
- **Soru:** Mantar acil stopa ek olarak elde taşınan, kumandalı bir acil stop olsun mu? (pano #7 mesaj #22 madde 4; Efe'nin tarafının
  önerisi.)
- **Seçenekler (`planlama/adim3/kablolama-on-kararlar.md` §8):** A) yok, demoda mantarın yanında bir kişi; B) kumandalı, arıza-güvenli
  röle, kontağı K1 / K2 bobin hattında mantar NC ile seri (+2 tel taban içi, alıcının ≤ 2 A sigortalı beslemesi, alıcı ve anten için yer;
  yazılım değişmez); C) yalnız yazılım (telefon DUR düğmesi; gücü kesmez, acil stop sayılmaz).
- **Sayısal etki:** B için ürün seçilmedi, fiyat yok; arıza-güvenli olduğu üreticiden doğrulanmalı. Kablajda yer bugün ayrılı: mantar ile
  acil stop düğüm kartı arasında köprülü 2 pin 5,08 mm klemens (`planlama/adim3/kablolar.json` A02 sonlandırması; `maliyet.json` 5,08
  klemens sayımında "Ö4 1"); köprü takılıyken devre bugünküyle aynı.
- **Önerilen varsayılan:** kayıtta yok (orkestratör karar vermedi: O-6, O-14). Karar Ahmet + Efe.
- **Bloke:** B seçilirse alıcının yeri ve beslemesi (P10.7b kablajı); A ve C'de kablaj değişmez.
- **Not (14.11.2026, P10.7b1 açık işler turu, `F10h-kontrol-2.md` madde 15):** köprü telinin kesiti kayıtta yazmıyordu; rehber zincirin
  teliyle aynı kesiti söylüyor (K1 madde 5 ve kontrol listesi: A01 / A02 ile aynı, yer tutucu `{awg.A01|A02}`). `kablolar.json` devre
  değerleri değişmedi.
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek A + köprülü klemens şimdi konur** (pano #7 mesaj #29'da Efe'nin tarafının
  isteğiyle aynı): elde taşınan acil stop yok; mantar ile acil stop düğüm kartı arasındaki köprülü 2 pin 5,08 mm klemens (A02
  sonlandırması) şimdi takılır, B ileride sökmeden eklenebilir. Kablaj ve maliyet değişmez (klemens zaten listede). **Şart (demo):**
  demoda mantar butonun yanında bir kişi durur. Uygulaması açık: `kablolama-on-kararlar.md` §8 / §14 kayıt cümlesi, gerekirse rehber
  K1 metni (üretimli paket); demo kuralı demo / test kâğıdına. Açılış 14.11.2026, P10.7a.

## K61 · Bas-konuş düğmesi kullanılacak mı (O-12) — KAPANDI
- **Soru:** `maliyet.json`'daki "Bas-konuş düğmesi" (43 mm arcade, Robotistan 76,24 TL) robotta kullanılacak mı; kullanılacaksa yeri
  ve kablosu?
- **Bilinen (`planlama/d158/kablo-tablosu-gunluk.md` §13):** CAD'de ve belgelerde düğmenin yeri yok. `main` kodunda tetik varsayılanı
  düğmesiz (`ayarlar.yaml` `tetik.saglayici: ses`); düğmeli tetik Pi GPIO17 ile GND arasına bağlanır, ESP32 pini gerekmez. Efe düğmesiz
  tetiği seçmişti.
- **Seçenekler:** a) kullanılmaz, kalem siparişten çıkar; b) kullanılır, kablosu tabloya ve yeri CAD'e girer.
- **Sayısal etki:** kalem 76,24 TL (pay hariç). Tabloya kablo eklenmedi, sipariş kalemi değişmedi (O-12, `planlama/adim3/kablolar.md`).
- **Önerilen varsayılan:** kayıtta yok; Efe'ye panodan sorulacak (orkestratör). Karar Ahmet + Efe.
- **Bloke:** düğmenin kablosu ve yeri (P10.7b).
- **Durum:** **kapandı (17.11.2026, orkestratör kararı (Echo), Ahmet'in 17.11.2026 02:36 devriyle; P10.9b): seçenek a**: bas-konuş düğmesi kullanılmaz, sipariş listesinden çıkar (pano #7 mesaj
  #29'da Efe'nin tarafının isteği; `main` tetik varsayılanı zaten düğmesiz). Geri alınabilir: b gerekirse düğme Pi GPIO17 ile GND
  arasına bağlanır, ESP32 pini gerekmez. Sipariş zaten verildiyse düğme elde kalır, yazılım kullanmaz. Uygulaması açık: "Bas-konuş
  düğmesi" (76,24 TL) `planlama/maliyet.json` ve türevlerinden düşülecek; maliyet dosyası 16.11 siparişinin durumuyla birlikte
  Ahmet'te (bu pakette değişmedi). Açılış 14.11.2026, P10.7a.

## K62 · P10.7b1'de tur sayısı ve döngü kuralı (kayıt)
- **Ne:** döngü kuralı (`planlama/dongu-158.md` § 1, adım 4) en çok 2 düzeltme turu der, 3. turda hâlâ geçmeyen paket kuyruğa gider.
  P10.7b1'de kaynak düzeyinde iki düzeltme turu (`F10h-kontrol.md` ve `-3.md` DÜZELTME GEREKLİ) ve bir açık işler turu (`-2.md` KAYNAK
  GEÇER sonrası) yapıldı; dördüncü bakış (`-4.md`) KAYNAK GEÇER dedi. Ardından üretimde üç araç uyumsuzluğu (S1 ASCII kalıntı, S2
  perdelenme gerekçe anahtarı, S3 F10e ölçütü) çıktı; orkestratör bunu "üretim adımının uyum düzeltmesi" sayıp ayrı bir bağımsız
  kontrolle (`F10h-kontrol-5.md`: önce DÜZELTME GEREKLİ, yeniden bakışta UYUM DÜZELTMESİ GEÇER) kapattı.
- **Neden açık:** kuralın harfiyle uyum düzeltmesi üçüncü bir düzeltme turu sayılabilir. Rehber metni, kurallar ve kablo tablosu o turda
  değişmedi (yalnız denetim araçları ve bir gerekçe anahtarı; `F10h-gunluk.md` § 15), ama sınıflama orkestratörün.
- **Seçenekler:** a) kayıt olarak kabul: uyum düzeltmesi tur sayılmaz, bağımsız kontrolle kapanır; b) bundan sonra üretimdeki her
  düzeltme tur sayılır, sınırı aşan paket kuyruğa gider.
- **Önerilen varsayılan:** a (orkestratörün sınıflaması; Ahmet onaylamadı). **Karar:** Ahmet.
- **Bloke:** hiçbir paketi durdurmuyor; sonraki paketlerin tur sayımı. Ahmet'in cevabıyla kapanır (P10.7b2 başlamadan önce sorulabilir).
- **Durum:** açık (14.11.2026, P10.7b1 C adımında kuyruğa alındı).
- **P10.7b2a notu (15.11.2026, kayıt; Ahmet'in bilgisine, karar verilmiş değil):** P10.7b2a'da da kuralın sayısını aşan tur oldu: üç
  düzeltme turu. İkisi kaynak düzeyinde (`F10i-kontrol.md` DÜZELTME GEREKLİ → tur 1; `F10i-kontrol-2.md` KAYNAK GEÇER, açık işleriyle →
  tur 2; `F10i-kontrol-3.md` SON TUR GEÇER), biri üretimden sonra basılı sayfa yerleşimi (K1'in ≈ üçte biri PDF'te yoktu; `rehber/yazdir.html`
  düzeltmesi ve PDF tamlık denetimi; `F10i-kontrol-4.md` COMMIT EDİLEBİLİR). Burada yalnız sayı kayıtlı; üçüncü turun "düzeltme turu"
  mu "üretim düzeltmesi" mi sayılacağı K62'nin sorusu, Ahmet'in kararı. Kaynak: `planlama/d158/F10i-gunluk.md`,
  `planlama/dongu-158.md` § 5 (15.11 02:35, 03:20, 05:03, 06:48 girdileri).

## K63 · Montajdan önce kapanacak iki talimat boşluğu (G07 akü ölçümü; SV3 + dağıtım kartı C) — KAPANDI
- **Ne (`planlama/d158/F10h-kontrol-4.md` § 3.1-1, -2):** (1) G07 akü ölçüm hattının ve kaynak ucundaki 100 kΩ'un (`kablolar.json`
  `koruyucular.R-aku-olcum`) rehberde bağlama talimatı yok; kimlik yalnız teslim notunda geçiyor. (2) SV3 (XL4016 C → dağıtım kartı C)
  ve dağıtım kartı C'nin kendisi (2200 µF dahil) rehberde yok; XL4016 C çıkışı hiçbir adımda bağlanmıyor.
- **Neden açık:** ikisi de güvenlik zincirini kesmiyor ve yanlış bağlatmıyor (kontrol-4 § 2), bu yüzden P10.7b1'i durdurmadı. Ama montajcı
  rehberden bu iki hattı kuramaz: akü girişi yüzer, kafa servoları beslemesiz kalır. Tamlık sınaması ikisini "anılıyor" diye geçiriyor.
- **Önerilen:** kontrol-4'ün cümleleri: K1 madde 4'e G07 (ana anahtar çıkış saplamasından, 100 kΩ kaynak ucunda lehim + makaron →
  arayüz kartı akü bölücüsü), F1'de "iki ana hat ucu"nun yanına G07; B5a ya da K1 madde 3'e "XL4016 C çıkışı → dağıtım kartı C (SV3;
  kartta 2200 µF, kutbuna dikkat; S09 / S10 buradan)". Devre değeri değişmez; onay kaydı yenilenir, fark bağımsız kontrole gider,
  rehber yeniden üretilir.
- **Karar:** metin orkestratörün (devre değişmez); Ahmet'e bilgi. **Kapanır:** P10.7b2, ilk iş; fiziksel montajdan önce.
- **Durum:** **kapandı (15.11.2026, P10.7b2a; commit `4a097fb` "Lale P10.7b2a", uzak dal aynı commit'te).** Dört bağımsız kontrol
  (`planlama/d158/F10i-kontrol.md`, `-2.md`, `-3.md`, `-4.md`), üç düzeltme turu (ikisi kaynak düzeyinde, biri basılı sayfa yerleşimi),
  üretim ve zincir geçti, PDF 80 sayfa. Açılış: 14.11.2026, P10.7b1 C adımı. Uygulanan: (1) G07: K1 madde 1'de 100 kΩ (`{ohm.aku_olcum}`) kaynak ucunda telin ucuna,
  öbür bacağı kırmızı M5 halka pabucun kovanına lehim + makaron; pabuç F1 madde 4'te ana anahtarın çıkış saplamasına (G04'ün üstüne);
  F1 aşama 1'de DC V ölçümü. (2) B5a: dağıtım kartı C tezgâhta, 2200 µF `{yon.kondansator}` (eksi şeridi okunmuyorsa takılmaz,
  kablajda teyit), SV3 OUT+ → V+, OUT− → GND; K2 madde 2'de hat C ve S09 / S10. Karar: orkestratör, 15.11 (G07 direnci pabuçta;
  dağıtım kartı C güç panelinde, SV3 B5a'da). Ayrıntı `planlama/d158/F10i-gunluk.md` § 2, § 5.

## K64 · Bara tutucusu: panelde yeri, bağlantı elemanı ve CAD'i yok (P10.7b2e; F10l N3) — KAPANDI
- **Soru:** Yıldız barası (5 M5 saplama) ve anahtarlı bara (4 M5 saplama) güç panelinde (rehber B5a kablo notu; `kablolama-on-kararlar.md`
  §3). Saplamaları taşıyan parça nedir, panele nereye ve hangi elemanla takılır?
- **Kayıtta olan:** ne olduğu: "basılmış yalıtkan tutucu" (`planlama/adim3/kablolar.md` O-3 r; `planlama/maliyet.json:200` bara saplaması
  notu "Basılmış yalıtkan tutucu, CAD'i P10.7b"; `planlama/adim3/kablolar.json` bara-pabuc "Tutucunun CAD'i P10.7b iş maddesi";
  `planlama/adim3/kablolama-on-kararlar.md:434`). Yaklaşık yeri: güç paneli (5 mm huş kontrplak 270 × 274, `taban_parcalar.py:219`).
- **Kayıtta olmayan:** tutucunun ölçüsü, CAD'i, baskı listesi satırı, panel üstündeki yeri ve panele bağlantı elemanı (vida / somun /
  delik). Bu yüzden rehber B5a'ya talimat yazılmadı; B5a not_ "karar bekliyor (K64)" der, K1 "Toprak ve iki bara" alt adımı iki barayı
  panelde varsayar. (Açılıştaki durum; kapanıştan sonra B5a not_'u ve 17.1 değişti, bkz. aşağıda "Durum".)
- **Seçenekler:**
  a) Basılmış yalıtkan tutucu (O-3 r'nin kendi tarifi): K51 / K52 / K53 ile aynı tam taramalı CAD paketinde tasarlanır; panele bağlantı
     elemanı o pakette seçilir. Satın alma yok; filament stoktan, gram CAD'den çıkınca (bugün **doğrulanmadı**). Maliyet ≈ 0 TL.
  b) Saplamalar doğrudan 5 mm kontrplak panele: parça yok, ama panel delikleri model değişikliğidir (taramayı eskitir); M5 sıkma
     torkunda kontrplak ezilmesi ve panelin alt yüzüne erişim riski. Maliyet 0 TL (somun / pul var sayılırsa; **doğrulanmadı**).
  c) Hazır pano tipi pirinç nötr barası: satın alma; onaylı satıcılarda bakılmadı, fiyatı **doğrulanmadı**; Ahmet'in satın alma onayı gerekir.
- **Önerilen varsayılan:** a (kayıttaki tarif; satın alma yok; model değişikliği zaten planlanan CAD paketine girer).
- **Karar:** teknik seçim orkestratörün (13.11 yetkilendirmesi); c seçilirse satın alma Ahmet'in.
- **Bloke:** rehber B5a'da tutucunun takılma talimatı; baskı listesi; K1 "Toprak ve iki bara" alt adımının fiziksel dayanağı. Fiziksel
  montajdan önce kapanmalı.
- **Durum:** **kapandı (16.11.2026, orkestratör kararı (Echo): seçenek a).** Tutucu ileride tam taramalı CAD paketinde (K51 / K52 / K53
  ile aynı) tasarlanıp basılır; satın alma yok. O zamana dek rehber tutucunun yerini ve bağlantı elemanını yazmaz: B5a not_ "henüz
  tasarlanmadı … CAD paketinde tasarlanıp basılacak, satın alınmayacak (K64 a)"; K1 17.1 "Karede görünmez: iki bara ve tutucuları
  modelde yok". Açılış 16.11.2026, P10.7b2e; uygulama P10.7b2e kısım 2 (`planlama/d158/F10m-gunluk.md` § 11). Açık iş: CAD paketi.
- **Uygulama (19.11.2026):** P10.7b2j'de modele girdi: iki PETG tutucu (yıldız 5, anahtarlı 4 saplama; `arayuz.TABAN["bara_tutucu"]`,
  yıldız z −55, anahtarlı z −115), saplama M5×25 altıgen başlı alttan, tutucu panele 2 × M3×10 ISO 7380 + ısıl gömme somunla alttan
  (`F10s-gunluk.md` § 4, kontrol `F10t-gunluk.md` § 1.2). Rehber P10.7b2k'da uyumlandı: B5a montaj sırası ve kilitleri, K1 17.1 numara
  yönü / sıkma / U06 şeridi notu, G16 ve G22 şeması anahtarlı baranın saplamasından (`F10u-gunluk.md` § A3–A4). Birleşme ve üretim açık.
  **Ahmet'e sorulacak (alım):** 9 M5 düz pul (DIN 125), 4 M3×10 ISO 7380, 4 M3 ısıl gömme somun ve saplama baş tipinin altıgen olması
  (`F10s-gunluk.md` § 4); `maliyet.json`'a eklenmedi. Açık iş: CAD yolları (taban_parcalar `YOL`) hâlâ eski WAGO noktasında / röleden
  bitiyor (rehber_kablo `MODELSIZ_KONUM`).
- **Düzeltme turu 1 (19.11.2026, `F10u-kontrol.md` 1–3, 7):** CAD yolları 1, 2, 3, 5, 7, 8, 9 tutucuların ve saplamaların içinden
  geçiyor; eski vekil kararı geri alındı. Yollar CAD dalında tutuculara taşınıyor (ayrı CAD tasarım ajanı; hedef saplama listesi
  `F10u-gunluk.md` "CAD tasarım ajanına"). Kilit: `rehber_kablo.bara_yol_denetle` (yol × tutucu / saplama takımı girişimi, her bara
  damarı kendi saplamasında; hedefler `kablolar.json` bara-pabuc yerleşiminden) + beş diferansiyel bozma. Yollar taşınana dek kırmızı
  (beklenen). Rehber: K1 17.1 / 17.4 / 17.6 ve F1'deki "bara modelde yok" cümleleri kalktı (`YASAK` "bara modelde yok"); bara
  somunlarının yeniden sıkılması F1'de "İlk enerji, aşama 1"in önüne kontrol maddesi oldu (akü XT60'tan ayrık, ana anahtar kapalı).
  G22 şemasının yatay kısmı z −80'e (iki baranın ortası).
  - **Açık (ölçülmedi):** kabuk ve etek takılıyken güç panelindeki bara somunlarına üstten anahtarla erişim (ilk hafta sonu sıkması
    için). Rehber "ölçülmedi, doğrulanmadı" diyor; erişim yoksa sıkma kabuk sökülerek yapılır, yöntem montajda belirlenir.
  - **Açık, CAD (düzeltme turu 3, `F10u-kontrol.md` tur 2):** CAD kablo yolu 11 (Q03) ve kırpılmış yol 12 (B01) elektronik katını ön
    kat kesiğinin dışından deliyor (eski kusur; `F10v-gunluk.md` "önceden olan"). Rehber K1 17.10 ve iki şema adı "kablo ön kat
    kesiğinden geçer; çizimdeki yol kesiğin dışında görünür" diyor. Kapanış: `taban_parcalar.py` YOL 11 / 12 kesikten geçirilir
    (izlenen dosya: taramadan sonra, yeni CAD turu), not kalkar.
    → P10.8d (20.11, `d2c6776`): CAD tarafı kapandı: yol 11 ve 12 katı ön kesikten geçiyor, yabancı parçaya ortak hacim 0. → P10.8e
    (21.11, `1db7a9c`): rehber metni (`rehber_metin.py` K1 17.10 ve iki şema adı) ve `rehber_denetim.py` ZORUNLU kuralı yeni duruma
    çevrildi (`P108e-gunluk.md` § 3). **Kapandı.** Bilgi: 17.10 karesinde kesikten geçiş kareden seçilmiyor (`P108e-kontrol.md` B3).
  - **Not (düzeltme turu 3):** `F10v-gunluk.md` yol tablosunda yol 4'ün yabancı saplamaya uzaklığı "> 15 mm" yazıyor; kontrol ölçtü:
    yıldız 3 civata / somununa 6,0 / 6,1 mm (eşiğin üstünde, sonuç değişmez). Düzeltmeyi kapanış ajanı commit'ten önce yapar
    (`F10u-gunluk.md` § 7.8). → 19.11 kapanış (F10y): yapıldı.

## K65 · Sağ / sol tanımı: CAD'in sağı robotun kendi solu, yazılım robotun kendi sağını kullanıyor (P10.7b2e kısım 2) — KAPANDI
- **Bulgu:** CAD'de +X "sağ" adını taşır ve robota önden bakanın sağıdır; eksenler sağ elli (+Y yukarı, +Z ön), yani +X robotun
  kendi solu. Donanım belgeleri (CAD, `kablolar.json`, rehber, pin haritası) bu adla tutarlı; ESP32 sürüş kinematiği ve jestler
  sağ / solu robotun kendi çerçevesinde kullanıyor. Rehberde okura tanım yoktu. Ayrıntı ve kanıt: `planlama/d158/sag-sol-karari.md`.
- **Karar (16.11.2026, orkestratör kararı (Echo)):** donanım adları korunur; rehber girişine (adım 0), kablo tablosuna
  (`kablolar_uret.py` → `kablolar.md`) ve pin haritasına (§ 2, § 9) tanım cümlesi; app.js küçük görünüm balonu ve `koordinat`
  açıklaması tanıma uyar; K1 kontrol listesine sağ / sol kurulum testi (F5'te, tekerler havada). CAD model dosyaları değişmez.
- **Açık iş (karar değil):** yazılımdaki eşleme (Efe; `sag-sol-karari.md` "Yazılımda değişmesi gerekenler"); CAD yorumlarındaki
  "+X robotun sağı" ifadeleri (`arayuz.py:7` ve kopyaları, pan yorumları) model dosyalarına dokunan sonraki pakette; `arayuz.py:359`
  göğüs ekranı port tarafı gerçek üründe bakılacak. İleride donanım adlarını robotun kendi çerçevesine çevirme seçeneği açık not
  (`sag-sol-karari.md` § 8).
- **Durum:** kapandı (16.11.2026; uygulama P10.7b2e kısım 2, `planlama/d158/F10m-gunluk.md` § 11).
- **Ek not (16.11.2026, P10.7b2f kısım 2; pano #8 mesaj #33):** takasta IS arıza adları (`is_sol` / `is_sag`) da girişleriyle birlikte
  taşınır (`sag-sol-karari.md` § 3). Yazılımın işi; karar değişmedi.

## K66 · ESP32 VIN'e seri Schottky: çevre 5 V sigortası atınca geri besleme (P10.7b2f kısım 2; pano #7 mesaj #26 madde 3, #28) — KAPANDI
- **Soru (pano #7 mesaj #26 madde 3; Efe'nin tarafının cevabı #28 #26.3):** ESP32 Pi'nin USB'sinden beslenmeye devam ederken çevre
  5 V'taki 2 A mini sigorta (O-19 a) atarsa çevre yükleri USB → hub → VBUS'taki 1N5819 → ESP32 kartı → VIN yolundan geri beslenir.
  Yazılım bunu ayırt edemez (boş ADC1 pini yok, I2C yoklaması bir şey görmez). Efe'nin tarafının önerisi: çevre 5 V → ESP32 VIN arasına
  seri Schottky; "diyot kararı sizin".
- **Seçenekler (pano #7 mesaj #32'nin dayanağı; `planlama/adim3/elektrik.md` E4):** A) diyot yok (bugünkü): sigorta
  atınca sonar ve BTS kartları USB'den ≈ 4,4 V ile çalışmaya devam eder, arıza görünmez; sigortayı bir kısa devre attırdıysa kısa devre
  bu kez USB'den beslenir (1N5819 1 A, Pi'nin ortak USB bütçesi; hesap / çıkarım, denenmedi). B) VIN'e seri 1N5819 (anot çevre 5 V,
  katot VIN): sigorta atınca çevre hattı gerçekten düşer, ESP32 ve 3V3 yükleri USB'den ayakta kalır; kısa devre USB'ye taşınmaz.
- **Karar (16.11.2026, orkestratör kararı (Echo), Ahmet'in 13.11 yetkilendirmesiyle; pano #7 mesaj #32 ile Efe'ye bildirildi):** B.
  Tezgâh denemesine bağlı kabul; VIN payı tutmazsa diyot geri alınır ve panoya yazılır.
- **Sigorta atınca (B):** düşenler: 5 V'tan beslenen üç HC-SR04 ve iki BTS7960B kartının mantık VCC'si. Ayakta kalanlar: ESP32 (USB'den)
  ve ESP32 kartının 3V3 regülatöründen beslenenler: PCA9685 mantığı, BNO055, iki enkoder, PC817 çıkış tarafı (`elektrik.md` E2). PCA9685
  susmaz; Efe'nin tarafının "PCA9685 cevap vermez" beklentisi tutmaz. Önerilen algılama: üç sonarın birden art arda zaman aşımı (yazılım).
- **Risk (hesap, ölçülmedi):** diyottan sonra VIN ≈ 4,5–4,6 V (1N5819 düşümü yük akımına bağlı, tahmini); ESP32 kartının regülatörü ve
  düşüm gerilimi doğrulanmadı. XL4016 çevre çıkışı yükseltilemez (5,2 V'ta sonar echo bölücüsü 3,54 V, sınır 3,6 V). BTS kartının VCC
  kesilince ne yaptığı bilinmiyor (`pin-haritasi.md` D8, T4).
- **Tezgâh denemesi (kart gelince; `elektrik.md` E4):** ESP32 USB'ye takılıyken çevre 2 A sigortası sökülür: (1) ESP32 ayakta kalır;
  (2) Wi-Fi gönderirken VIN ölçülür (eşik kartın regülatörüne göre); (3) BTS kartları motorları durdurur. (1) ya da (2) tutmazsa diyot
  geri alınır; (3) tutmazsa bu karar yeniden açılır.
- **Sayısal etki:** `planlama/maliyet.json` "Diyot 1N5819" adet 1 → 2: +1,22 TL (pay hariç), %15 payla +1,40 TL; genel 120.852,43 →
  120.853,83 TL, koşullularla 126.423,90 → 126.425,31 TL (`planlama/adim5/maliyet_toplam.py`). Yedek alınmadı. Sipariş günü 16.11:
  kalemin bu siparişe girip girmediği kayıtta yok.
- **Uygulama (P10.7b2f kısım 2, `planlama/d158/F10n-gunluk.md` § 8):** `elektrik.md` E4 (yeni madde), E4 karşılaştırma tablosu, blok
  şema, açık işler 6; `planlama/adim3/kablolar.json` X01 "5 V" damarı (not, teyit, kaynak) ve `kararlar` K66 → `kablolar.md`; rehber
  B6a madde 2 ve kontrol, K2 madde 4 (`tasarim/freecad/rehber/rehber_metin.py`).
- **Açık iş (karar değil):** diyodun fiziksel yeri ve bağlantı biçimi (arayüz kartı üstünde mi, X01'in 5 V damarında hat içi mi) kayıtta
  yok; rehber yalnız yönü ve adımı (B6a, X01) söyler. Tezgâh denemesinin hangi test kâğıdına gireceği açık (aday: `kablolama-on-kararlar.md`
  KT5, hub girişi denemesiyle aynı kurulum). Algılama (sonar zaman aşımı) yazılımda, Efe'nin tarafı.
- **Durum:** kapandı (16.11.2026; tezgâh denemesine bağlı kabul).

## K67 · M3x8 naylon kart burcu: CAD'de 52, sipariş listesinde 48 (P10.8d)
- **Soru:** P10.8d güç paneline iki kart ekledi (acil stop düğüm kartı, dağıtım kartı C), ikisi de dörder burçla. CAD'de M3x8 naylon burç
  44 → 52 oldu (`tasarim/freecad/montaj/robot-bom.csv` "M3x8 naylon burc" 52, hepsi tabanda; P10.8c commit'inde 44). Sipariş listesinde
  "Kart burcu seti" (8 mm M3 dişi-dişi plastik aralayıcı) 48 adet, tanesi 1,83 TL (`planlama/maliyet.json`). Liste 4 eksik. Listede kaç
  adet olsun?
- **Seçenekler:**
  a) 52 (CAD kadar, yedeksiz): +4 adet, +7,32 TL (pay hariç).
  b) 56 (P10.8d'den önceki fark korunur: liste CAD'den 4 fazlaydı, 44 / 48): +8 adet, +14,64 TL (pay hariç).
  c) Liste 48 kalsın; eksik 4 burç kartlar yapılıp burç boyu ölçüldükten sonra ayrı alınır.
- **Bilinmesi gereken:** iki yeni kartın ölçüsü ve burç / vida boyu TAHMİN, kart yapılınca ölçülecek (`P108e-kontrol.md` § 7 B1).
  16.11 siparişinin verilip verilmediği kayıtta yok (K27–K37'nin ortak ön sorusu); verildiyse eksik burçlar ayrı alınır. Başka modülde
  M3 naylon burç yok (`robot-bom.csv`'de tek satır).
- **Önerilen varsayılan:** b. Yalnız öneri; karar Ahmet'te. `maliyet.json` değişmedi.
- **Kaynak:** `planlama/d158/P108d-gunluk.md` § 3 (BOM farkı), § 7, § 11; `P108d-kontrol.md` § 5 madde 7.
- **Durum:** açık (21.11.2026, kayıt eşitlemesinde açıldı). Sonuç sayfasında aciliyet grubu A (sipariş öncesi; P10.8f taslağı,
  orkestratör onayı 21.11, `P108f-kontrol.md` § 2).

## K68 · `sonuc-rapor.html` kendi commit'ini taşıyamaz: F9c'nin yapısal 3 hatası (P10.8g)
- **Soru:** `F9c-dogrula.py`'nin üç kuralı HEAD'e kadarki `git log`'la hesaplanır: (1) `komit_sayisi` (F0 tabanından HEAD'e commit
  sayısı), (2) `komit_eslesmeyen` (sayfanın hiçbir commit hücresinde geçmeyen döngü commit'leri), (3) konusu `Lale P10.8…` olan her commit
  P10.8 satırının commit hücresinde olmalı. Sayfayı içeren commit'in kısa hash'i sayfanın içeriğine bağlı; sayfa onu taşıyamaz. Bu yüzden
  sayfayı commit'leyen her commit'ten sonra denetim 3 hata verir (ölçülen: `e3aaf94`, `f4870bf`, `94cd024` sonrası 3). Denetimin tanımı
  değişsin mi?
- **Seçenekler** (`planlama/d158/P108g-gunluk.md` § 5):
  S1) Taban commit'i: üretici sayfaya üretildiği anki HEAD'i yazar (`data-taban`); denetim üç git kuralını tabana kadar hesaplar;
  `taban..HEAD` aralığı tek commit ve o commit sayfayı değiştiren son commit ise ayrı satırda "sayfanın kendi commit'i" diye raporlanır;
  aralıkta başka her commit eskisi gibi hata. Bayatlığı gizlemez; denetimin tanımı değişir.
  S2) İçerik özeti, git kuralları kalkar (gevşetme; A reddetti).
  S3) Commit'ten sonra yeniden üretip `--amend` (sabit nokta yok, geçmiş yeniden yazılır; A reddetti).
  S4) Kısa hash'i madencilikle sabitlemek (≈ 2^28 deneme; A reddetti).
  S5) Bugünkü uygulama: commit'ten hemen önce 0, sonra 3, kayıtta açık; bir sonraki yenilemede kapanır.
- **Bilinmesi gereken:** S1 `F9c-dogrula.py` ve `F9c-uret.py` değişikliği ister (ayrı küçük paket, bozma sınamasıyla: "taban..HEAD'de
  ikinci commit", "taban sayfayı değiştiren commit'in atası değil", "taban git log'da yok"). Onaya kadar S5 sürer; denetimde muafiyet yok.
- **Önerilen varsayılan:** S1 (A'nın önerisi, `P108g-gunluk.md` § 5). Yalnız öneri; karar Ahmet'te. `F9c-dogrula.py` değişmedi.
- **Kaynak:** `planlama/d158/P108g-gunluk.md` § 5, § 12; `P108g-kontrol.md` § 3 madde 4; `P108f-gunluk.md` § 2, § 13.
- **Durum:** açık (22.11.2026, P10.8g kayıt eşitlemesinde açıldı). Sonuç sayfasında aciliyet grubu C (sonra karar verilebilir; taslak,
  orkestratör onaylar).

K69–K74 Y0s simülasyonunun bulguları: sahte ESP32 ve 2B haritada ölçüldü / görüldü, gerçek robotta ya da kartta denenmedi
(kart yok). Hepsi Ahmet ile Efe'nin birlikte vereceği kararlar (firmware `origin/main`'de, Efe'nin alanı). Simülasyonda TASLAK
olanlar protokolde `taslak: true` işaretli. Sonuç sayfasındaki aciliyet grupları taslak (orkestratör onaylar).

## K69 · Teker izi: firmware / Pi 0,426 m, CAD 0,432 m (Y0s, Ç3 / Ç10)
- **Soru:** firmware 0.5.0 `motorlar.cpp` `IZ_GENISLIGI_M` 0,426 ("CAD: 2 × 213; ÖLÇ") ve Pi odometrisi (`main` `kod/ayarlar.yaml`
  `konum.odometri.iz_genislik_m` 0,426) aynı; CAD ve README 0,432 (x ±216, `arayuz.py` `_X_WH3`). Hangisi doğru, hangi taraf düzeltilecek?
- **Ölçülen etki (simülasyon, `test_tasarim_bulgulari` `test_e`):** komut → teker hızı 0,426, gerçek dönüş 0,432 kabulüyle 360° dönüşte
  Pi odometrisi 363,3°, gerçek 358,3° (−5,0°, %1,4; oran 0,426 / 0,432). `w` = 1 rad/s istenince gerçek 0,986 rad/s.
- **Seçenekler:** a) iz ölçülür, firmware ve Pi ölçülene çekilir; b) CAD 0,432 doğru kabul edilir, firmware ve Pi düzeltilir;
  c) CAD düzeltilir (teker yeri 213 mm).
- **Önerilen varsayılan:** önerilmedi; firmware notu "ÖLÇ" diyor. Karar Ahmet + Efe.
- **Kaynak:** `planlama/d158/Y0s-gunluk.md` § 3 Ç3 / Ç10, § 11 B2; `Y0s-kontrol.md` "Yeniden kontrol" (teker izi); `kod/SIMULASYON.md`.
- **Durum:** açık (22.11.2026, Y0s kayıt eşitlemesinde açıldı).

## K70 · Sonar güvenliği firmware 0.5.0'da yok (Y0s, Ç9)
- **Soru:** planın Y3'ü sonarla yavaşlama ve durma istiyor; firmware 0.5.0'da sonar güvenliği yok. Simülasyon TASLAK uzantı olarak
  modelledi: 30 cm durma, 60 cm'den doğrusal yavaşlama, 0,05 m/s sürünme, 5 cm histerezis (engel ≥ 35 cm'de kalkar), `engel` mesajı.
  Bu kurallar firmware'e mi eklenecek, protokolden mi çıkacak?
- **Bilinmesi gereken:** firmware'e eklenmezse gerçek 0.5.0 kartına karşı ilgili testler "yetenek yok" diye atlanır (başarısız
  sayılmaz); gerçek kartta 5 test TASLAK sonar yeteneği ve robotu konuma koymayı ister (`Y0s-gunluk.md` § 11 D9).
  60 cm ve 0,05 m/s değerlerinin kaynağı yok (TASLAK).
- **Önerilen varsayılan:** önerilmedi. Karar Ahmet + Efe.
- **Kaynak:** `Y0s-gunluk.md` § 2, § 3 Ç9, § 9 madde 3; `kod/ortak/protokol.json` (`taslak: true`); `kod/SIMULASYON.md`.
- **Durum:** açık (22.11.2026, Y0s kayıt eşitlemesinde açıldı).

## K71 · Servo bağımlı sınırı aşılınca kırp mı reddet mi (Y0s, Ç11)
- **Soru:** `eklem_sinirlari.json` `bagimli` kuralı (S1 ≥ 120° iken S2 ≤ 117°) aşılınca komut kırpılsın mı reddedilsin mi?
- **İki okuma:** A: `yazilim-plani.md` satır 76 Y2 kabul ölçütü "Sınır dışı komut kırpılıyor, yasak bölge reddediliyor"; aynı belgede
  "yasak bölge" satır 35 ve 67'de kafa-kol yasak bölgesi (`kafa_kol_yasak`, `"aktif": false`), `bagimli` ayrı anahtar → kırpma.
  B: belirsiz; `planlama/adim2/K2-s1-kontrol.md:266-267` aynı kuralı "yasak kutu" diye kuruyor, Y2'deki "reddediliyor" ona da okunabilir.
  Simülasyonda kırpma (TASLAK) kaldı; sessizce "kırp" diye kapatılmadı.
- **Önerilen varsayılan:** önerilmedi. Karar Ahmet + Efe.
- **Kaynak:** `Y0s-gunluk.md` § 3 Ç11, § 11 B4; `Y0s-kontrol.md` "Yeniden kontrol" (Ç11).
- **Durum:** açık (22.11.2026, Y0s kayıt eşitlemesinde açıldı).

## K72 · Arkada sonar yok: geri sürüşte duvara çarpma (Y0s)
- **Soru:** robotun arkasında sonar yok; simülasyonda geri sürüşte robot duvara çarpıyor. Geri sürüş sınırlansın mı (hız / mesafe ya da
  yalnız yerinde dönüş), arka algılayıcı mı eklensin?
- **Bilinmesi gereken:** arka algılayıcı eklenirse sipariş listesi ve pin haritası değişir. Bulgu simülasyonda görüldü, gerçek robotta
  denenmedi.
- **Önerilen varsayılan:** önerilmedi. Karar Ahmet + Efe.
- **Kaynak:** `kod/SIMULASYON.md` "Simülasyonun gösterdiği tasarım bulguları" (a); `kod/testler/test_tasarim_bulgulari.py`;
  `Y0s-gunluk.md` § 11 E10.
- **Durum:** açık (22.11.2026, Y0s kayıt eşitlemesinde açıldı).

## K73 · Engel yakınında yerinde dönüş ve dar açıyla yaklaşma: taban köşesi duvara değiyor (Y0s)
- **Soru:** simülasyonda (1) duvara eğik yaklaşıp sonarla 30 cm'de durduktan sonra yerinde dönünce taban köşesi duvara çarpıyor
  (köşenin dönüş yarıçapı ≈ 0,37 m > 30 cm durma mesafesi); (2) duvara ≈ 20°'den dar açıyla yaklaşırken ön
  sonarlar yankı almıyor ve köşe sürtünüyor. Nasıl ele alınsın (dönüşü engel varken sınırlamak, yan algılama, yazılım kuralı)?
- **Bilinmesi gereken:** yankı modeli TAHMİN (yüzeye 60°'den eğik gelen ışın yankı vermez; ±15° koni, 7 ışın); > 60° yankısız eğik
  duvara canlı yaklaşma B tarafından bakılmadı.
- **Önerilen varsayılan:** önerilmedi. Karar Ahmet + Efe.
- **Kaynak:** `kod/SIMULASYON.md` "Simülasyonun gösterdiği tasarım bulguları" (b), (d); `test_tasarim_bulgulari.py`; `Y0s-gunluk.md` § 11 E10.
- **Durum:** açık (22.11.2026, Y0s kayıt eşitlemesinde açıldı).

## K74 · Engel bölgesinde (30–35 cm) 0,05 m/s sürünme istenecek mi (Y0s)
- **Soru:** TASLAK sonar kuralında `engel` varken 30–35 cm arasında robot 0,05 m/s sürünebiliyor. Bu istenen davranış mı?
- **Bilinmesi gereken:** K70'e bağlı (sonar güvenliği firmware'e girmezse soru düşer).
- **Önerilen varsayılan:** önerilmedi. Karar Ahmet + Efe.
- **Kaynak:** `kod/SIMULASYON.md` "Simülasyonun gösterdiği tasarım bulguları" (c); `test_tasarim_bulgulari.py`.
- **Durum:** açık (22.11.2026, Y0s kayıt eşitlemesinde açıldı).

K75–K80 Y0f fizik simülasyonunun (MuJoCo, CAD kütle ve atalet, firmware 0.5.0 davranışı) bulguları; gerçek robotta denenmedi.
Sayıların çoğu üç TAHMİN parametreye bağlı: motor durma torku (depoda iki kaynak: 21 ve 9 kg·cm), zemin sürtünmesi µ, dişli kutusu
geri sürülme sürtünmesi. Sınıflama (sağlam / TAHMİN) `kod/SIMULASYON.md` "Karar isteyenler" ve `Y0f-kontrol.md` § 3. Hepsi Ahmet ile
Efe'nin kararı; sonuç sayfasındaki aciliyet grupları taslak (orkestratör onaylar).

## K75 · Yerinde dönüş: firmware mi mekanik mi (Y0f)
- **Soru:** firmware dönüş komutunu 1 rad/s'de kırpıyor ve açık çevrimde PWM ≈ %55'te kalıyor (`u = 0,213 / 0,39`); bu hâliyle µ ≥ 0,45'te
  robot dönmüyor. Tam PWM'de 21 kg·cm motorla 0,30 / 0,16 / 0,12 rad/s (µ 0,4 / 0,5 / 0,8); µ 0,8'de 90° ≈ 13 s, tam tur ≈ 52 s, motorlar
  durma noktasına yakın. 9 kg·cm motorla hiçbir koşulda dönmüyor. Nasıl çözülsün?
- **Seçenekler (sırasız):** firmware tarafı (dönüşte `w` sınırı, PWM eşlemesine ileri besleme / durma torku telafisi, enkoderle kapalı
  çevrim) ve / veya mekanik taraf (ör. ön tekerlerde omni, sarhoş teker, iz / dingil oranı).
- **Bilinmesi gereken:** firmware düzeltmesi tek başına işe yarar bir yerinde dönüş vermez (21 kg·cm'de bile). Geometri sağlam
  (temas modeline duyarsız), eşik TAHMİN (µ, durma torku). µ 0,4'teki 0,30 eşiğe yakın, yük dağılımına duyarlı (`Y0f-kontrol.md` § 10.4).
- **Önerilen varsayılan:** önerilmedi; önce durma torku ve µ ölçülmeli. Karar Ahmet + Efe.
- **Kaynak:** `kod/SIMULASYON.md` "Fiziğin söyledikleri" (Dönüş) ve "Karar isteyenler"; `Y0f-gunluk.md` § 10 K1; `Y0f-kontrol.md` § 3.4, § 10.4.
- **Güncelleme (23.11, Y0f eki: hareket hâlinde dönüş ve varyantlar; `Y0f-gunluk.md` § 12–13, `Y0f-kontrol.md` § 11):**
  - **Hareket hâlinde de dönmüyor:** bugünkü firmware ile µ 0,5 ve 0,8'de yerinde de hareket hâlinde de dönmüyor (16 v / w bileşiminde,
    21 ve 9 kg·cm, gerçekleşen w ≤ 0,001 rad/s; kolon önünde 20 tekrarlı ileri-geri manevrada toplam 0,0–3,4°). Ahmet 3B pencerede elle
    denedi: on kez ileri-geri manevrayla kolonu aşamadı. Neden: firmware karışımı iki yan arasındaki PWM farkını w ≤ 1 ile 1,09'a
    sınırlıyor. Sınıf: mekanizma sağlam (üretilen dönme momenti ≈ 14,3 N·m, yanal direnç momenti µ × 47,5 N·m, eşik µ ≈ 0,30–0,40);
    "sıfır" değeri modelin kötümser tarafı (MuJoCo'nun Coulomb temasında yanal direnç hıza bağlı değil; gerçek lastikte küçük w'de
    çok yavaş, geniş bir yay olabilir, B'nin kaba tahmini 0,04–0,10 rad/s, viraj sertliği ölçülmediği için TAHMİN); kullanışlı bir
    dönüş yine yok. Düşük hızda yay µ 0,45'te 0,021 rad/s (B).
  - **Varyantlar (hepsi VARSAYIM; 21 kg·cm, yerinde w, µ 0,5 / 0,8):** V0 bugünkü robot 0,001. V1 firmware `w` tavanı 3, tam ters
    PWM: 0,063–0,147 rad/s (temas sertliğine duyarlı; "yavaş döner" sağlam, tek sayı değil), kolon 35–44 s, tork / sürekli 2,3. V2
    kapalı çevrim PI: kazanca göre 0,03–0,10 rad/s, hiçbir kazançta V1'i geçmiyor, kolon 44–53 s. V3 ön omni: 0,71–0,79 rad/s (en iyi
    durum, makara yanal direnci sıfır), kolon 12 s, tork / sürekli 0,6–0,8, 9 kg·cm ile de dönüyor (0,25–0,43); bedel 5° yan eğimde
    5 s'de 0,24 m kayma ve 16,5° (en kötü durum). V4 önde bilyalı sarhoş: 0,38–0,52 rad/s (çatallı teker için iyimser), kolon
    14–15 s, düz hız 0,336 m/s, yan eğimde 0,43 m ve 29°. V1+V3 / V2+V3: 1,0–1,7 rad/s, kolon 11 s; V2+V3 yan eğimde 0,06 m.
    9 kg·cm motorla V0 / V1 / V2 / V4 dönmüyor. Tork oranları ve kolon süreleri "sürekli tork = durmanın %30'u" varsayımına ve basit
    yönlendirmeye bağlı, yalnız karşılaştırma için. Ölçülmeyen: iz / dingil oranı, arkada sarhoş teker, çatallı sarhoş teker.
  - **Seçenekler sırasız kalır.** Aciliyet: mekanik seçenek (V3 / V4) sipariş listesini değiştirir.
  - Kaynak: `kod/SIMULASYON.md` "Hareket hâlinde dönüş (yay)", "Dönüş varyantları", "Karar isteyenler"; `Y0f-olcum/donus-hareket.md`,
    `donus-varyantlar.md`; `Y0f-kontrol.md` § 11.2–§ 11.3.
- **Karar (Ahmet, 23.11.2026 01:02; Y0f ikinci eki, `Y0f-gunluk.md` § 15–16, `Y0f-kontrol.md` § 12–13):** ön iki teker omni + firmware
  düzeltmesi. Sarhoş tekerli düzen istenmiyor, modellenmeyecek. Firmware Efe'nin; Efe ile konuşulacak. Öneri dalı `oneri/donus-omni`
  (`origin/main` 0.5.0 üstüne) yerel, push edilmedi: beş commit (`a41815f`, `120a9a7`, `e308120`, `f22a149`, `11b2931`) + bu kapanışın
  `fc940a0` (B'nin N1–N4 not düzeltmeleri); B: Efe'ye KOŞULLU HAZIR.
  - **Simülasyon (VARSAYIM; geometri ve mekanizma sağlam, sayılar TAHMİN'e bağlı, masada doğrulanmadı):** öneri firmware + ön omni
    yerinde dönüş 0,97–0,98 rad/s (21 kg·cm), 0,72–0,86 rad/s (9 kg·cm; makara sürtünmesine duyarlı; bu iki aralık enkoder önde
    varsayımıyla, aşağıdaki DÜZELTME); aynı firmware bugünkü lastikle
    0,08 / 0,001 rad/s (lastikle kapalı çevrim de dönmüyor: sağlam); 90° 2,1–2,8 s, aşma ≈ 5°; 5° yan eğimde 5 s'de 0,05 m; `dur`
    mesafesi 0,046 m; rampada tutma DEĞİŞMEDİ (K76 ayrı); 15 mm eşik kazancı PI'dan, omni makarayla eşik geçişi modellenmedi.
  - **Enkoder arızası:** korumasız 3 s'de 1,28 m / −88°; korumalı 0,38 m / −6,3°, tespit 510–550 ms. Yarı sayan enkoder ve aralıklı
    kopma yakalanmıyor; asıl güvence Pi'nin yön denetimi, `dur`, bekçi ve acil stop.
  - **Teker: seçilmedi.** Aday araştırması (ürün sayfaları, 23.11; doğrulanmadı): Nexus 127 mm çift sıra omni, rulmanlı makara (14073)
    ya da pirinç borulu (14075; `maliyet.json`'da zaten koşullu satır), Ø127 × 29 mm, 480 g, yük 30 kg; göbek olarak 6 mm delikli
    Nexus göbeği; Türkiye'de bu çapta stok bulunamadı (ithalat). Aday ölçüleriyle yana devrilme payı 25,2° → 23,5°. Makara yanal
    sürtünmesi mertebe olarak 21 kg·cm'de ≲ 13 N, 9 kg·cm'de ≲ 5 N (sınır değil; masada çekme ölçümü, tarifi `Y0f-kontrol.md` § 12).
  - **DÜZELTME (23.11, Y0f üçüncü eki; `Y0f-kontrol.md` § 14.4, `Y0f-gunluk.md` § 18–19):** enkoderler arka motorlarda
    (`planlama/adim3/pin-haritasi.md` 100–103, `elektrik.md` 488–489 / 495, `kablolar.md` N01 / N02, firmware `pinler.h`).
    Önceki kayıttaki "0,97–0,98 rad/s" enkoder önde varsayımıyla ölçülmüştü. Arka enkoderle yerinde dönüş (komut 1): ONERI
    0,89–0,92 (21 kg·cm) / 0,74–0,88 (9 kg·cm); makaralı model 0,90–0,93 / 0,81–0,92; lastikle 0,09 / 0,001. Enkoderli teker
    arka Ø125 lastik olduğu için `TEKER_CAPI_M` 0,125 doğru. `elektrik.md` ≈ 204'teki "ön enkoderler" cümlesi eski ve 495 ile
    çelişiyor (açık iş; dosyaya dokunulmadı).
  - **Makaralı omni modeli (aday Nexus 127 mm ölçüleriyle; VARSAYIM):** küre modeliyle dönüş sayıları uyumlu. Makara yatağı
    sürtünmesi 9 kg·cm motorda belirleyici: yana çekme ≈ 2 N'da rahat, 5 N'da yarı, ≥ 7 N'da dönmez; 21 kg·cm'de 7 N'da 0,83–0,87.
    Mertebe, sınır değil. Model sürtünmeyi makara başına uyguluyor; iki sıra birden değerken ≈ 2,1 katı; masadaki yanal çekme
    ölçümü tek temas değeriyle karşılaştırılır. Eşik geçişi (modelde 25 mm'ye dek) ve titreşim (0,09–2,5 mm) MODEL ÜRÜNÜ, masada
    ölçülecek.
  - **Web demosu:** ön tekerler omni olarak gösteriliyor (aday, CAD'de yok; teker merkezi demo kabulü). Yayın `main`'den; demo
    `main`'e birleşince değişir.
  - Uygulaması iş (karar değil): sondaki Y0f bölümünde "Y0f ikinci eki" ve "Y0f üçüncü eki".
  - Kaynak: `kod/SIMULASYON.md` "Öneri firmware + ön omni (ONERI; VARSAYIM)" ve "Karar isteyenler"; `Y0f-olcum/donus-oneri.md`;
    öneri dalında `ONERI-donus.md`.
- **Güncelleme (23.11, omni CAD'e işlendi; `omni-gunluk.md`, `tasarim/freecad/omni/rapor.html`):** 1. aşama `bc006c9` (tasarım), 2. aşama
  bağımsız kontrol + resmî tarama + taban / ana montaj regresyonu. Teker Nexus 14073 (Ø127 × 29, 480 g), merkez `arayuz.OMNI_X` 201,5
  (14,5 mm içeri, ön iz 403, arka iz 432), göbek yerine PETG adaptör (12 mm altıgen kaplin → teker, 4× M3 ısıl gömme somun). Lastik ön tekere
  dönüş `TABAN_OMNI=0`. Ana montaj 1.277 parça, 26.629,4 g; taban dışı parçalar birebir. Dönüş el hesabı: Model A (sert hız) ÜST SINIR
  8,03 kg·cm, Model C (motor eğrisi) 3,62 kg·cm, MuJoCo ONERI-ADAY 1,1–1,2× sürekli; merkez kaymasının bedeli küçük, asıl konu motor
  TAHMİN'i (karar değil, tasarım değişmedi). Açık: sipariş öncesi göbek ölçüleri (delik, PCD, cıvata, kalınlık: TAHMİN), teker ↔ etek
  önde 11 mm (hedef 12), `maliyet.json` / rehber / web demosu / GLB / `kod/` parametreleri omniye göre güncellenmedi (dokunulmadı).
- **Güncelleme (21.12.2026, sipariş kararı):** Ahmet ön omnilerin ithal edilmesini onayladı ("Evet, ithal et"; onaylı 4 site kuralına yalnız bu parça
  için istisna). `maliyet.json`: omni zorunlu kalem, lastik 4 → 2, kargo satırı eklendi, gümrük fiyat bekliyor. Üretici çizimi okundu
  (`vstone.co.jp/products/nexusrobot/download/nexus_14073.pdf` ve `nexus_14075.pdf`, ikisi aynı ölçüde): toplam genişlik 39,5 mm, iki sıra
  arası ölçü 27,5, göbek cıvata dairesi Ø47,5, 6 delik, göbek flanşı Ø57, orta delik Ø30 (çizim + fotoğraftan yorum; belgedeki "mil deliği 18"
  göbek takılıyken görünen delik olarak okundu). CAD tahminleri (`arayuz.py` `TABAN["omni"]`: genişlik 29, delik 22,4, PCD 44, 4 cıvata) bunlarla
  uyuşmuyordu; aynı gün düzeltildi (`omni-gunluk.md` § 3): merkez 207,25, ön iz 414,5, 3 × M3, taban çakışması 0. Ana montaj yeniden
  üretilmedi. Baskı, teker gelip ölçülünce. Model seçildi: 14075, pirinç burçlu
  (Ahmet, 21.12.2026; 14073 pahalı bulundu). Makara sürtünmesi teker gelince çekme testiyle ölçülecek. Açık: satın alma.
- **Durum:** açık (22.11.2026, Y0f kayıt eşitlemesinde açıldı; 23.11 Y0f ekiyle güncellendi; 23.11.2026 01:02 yön kararı Ahmet'in:
  ön omni + firmware düzeltmesi; firmware yarısı Efe'de ve teker seçilmediği için K2 gibi açık kalır, sayaç değişmez; 23.11 Y0f
  üçüncü ekiyle güncellendi: arka enkoder düzeltmesi, makaralı model).

## K76 · Rampada `dur` sonrası tutmama (Y0f)
- **Soru:** kısa devre freni sıfır hızda tork vermiyor; `dur` sonrası robot rampada geri kayıyor. Kararlı kayma 5°'de 5,8–34,4 mm/s,
  10°'de 72–101 mm/s (aralık dişli sürtünmesi 0,2 / 0,05 N·m TAHMİN'ine bağlı); 3°'de de tutmuyor (3° / 0,2'deki 2,5 mm/s model ürünü).
  Tutma döngüsü (enkoderle konum tutma) ya da fren / kilit istenecek mi; robot rampada kullanılacak mı?
- **Bilinmesi gereken:** mekanizma fizik olarak sağlam, hız TAHMİN. 5°'de tutmak için dişli sürtünmesi ≥ 0,23 N·m gerekir. Rampaya
  15°'ye dek çıkılıyor, 20°'de geri devrilme (statik geri devrilme 18,6°).
- **Önerilen varsayılan:** önerilmedi. Karar Ahmet + Efe.
- **Kaynak:** `kod/SIMULASYON.md` "Fiziğin söyledikleri" (Rampa, tablo); `Y0f-gunluk.md` § 10 K2; `Y0f-kontrol.md` § 3.3.
- **Durum:** açık (22.11.2026, Y0f kayıt eşitlemesinde açıldı).

## K77 · Bekçi ani duruşunda arka aks boşalması (Y0f)
- **Soru:** bekçi (500 ms `sur` yok) tam hızdan PWM 0 + kısa devre freniyle ani durduruyor. 21 ve 15 kg·cm motorda arka aks kısa süre
  boşalıyor (0 N), 9 kg·cm'de boşalmıyor (en az 65 N). Devrilme ilerleyemiyor: arka tekerler yükünü kaybedince yalnız ön tekerler
  frenliyor, ≈ 2,5 m/s² < eşik 3,68 m/s². Bekçiye de rampalı fren istenecek mi?
- **Bilinmesi gereken:** devrilmeme sağlam; aks boşalması durma torku TAHMİN'ine bağlı. Tepe yavaşlama ve 0 N süresi ölçüm / temas
  ayarı ürünü (hüküm değil). Firmware 0.5.0'da bekçi duruşu rampasız.
- **Önerilen varsayılan:** önerilmedi. Karar Ahmet + Efe.
- **Kaynak:** `kod/SIMULASYON.md` "Fiziğin söyledikleri" (Durma (a)–(c)); `Y0f-gunluk.md` § 10 K3; `Y0f-kontrol.md` § 3.2.
- **Durum:** açık (22.11.2026, Y0f kayıt eşitlemesinde açıldı).

## K78 · Acil stopta boşta kayma mesafesi (Y0f)
- **Soru:** acil stopta sürücü kesiliyor (EN LOW) ve robot boşta kayıyor: tam hızdan 0,08–0,29 m (0,5–1,5 s). Bu mesafe kabul mü,
  aktif fren istenecek mi?
- **Bilinmesi gereken:** aralık yansıyan atalet (0–0,015 kg·m²) ve dişli sürtünmesi (0,05 / 0,2 N·m) TAHMİN'ine bağlı; ana
  parametrelerle 0,218 m.
- **Önerilen varsayılan:** önerilmedi. Karar Ahmet + Efe.
- **Kaynak:** `kod/SIMULASYON.md` "Fiziğin söyledikleri" (Acil stop); `olcum.json` `fren.acil_stop_araligi`; `Y0f-kontrol.md` § 7 K7.
- **Durum:** açık (22.11.2026, Y0f kayıt eşitlemesinde açıldı).

## K79 · Açık çevrimde düşük hız komutunda düşük tork: kapalı çevrim hız kontrolü (Y0f)
- **Soru:** firmware PWM'i hıza orantılı veriyor; 0,2 m/s komutla robot yalnız 5 mm eşiği geçiyor (azami hızla 30 mm; 40 mm'de ön teker
  çıkıyor ama etek takılıyor). Kapalı çevrim hız kontrolü (PID) ya da ileri besleme istenecek mi?
- **Bilinmesi gereken:** sayılar durma torku TAHMİN'ine bağlı; 9 kg·cm motorla azami hızda da 5 mm. K75'in firmware seçenekleriyle ilişkili.
- **Önerilen varsayılan:** önerilmedi. Karar Ahmet + Efe.
- **Kaynak:** `kod/SIMULASYON.md` "Fiziğin söyledikleri" (Eşik) ve "Karar isteyenler"; `Y0f-kontrol.md` § 3.5–§ 3.6.
- **Durum:** açık (22.11.2026, Y0f kayıt eşitlemesinde açıldı).

## K80 · TASLAK sonar kuralı rampayı ve eşiği engel sayıyor (Y0f)
- **Soru:** sonar kuralı açıkken (TASLAK, 30 cm'de dur) robot 15° ve 20° rampayı ve 40 mm eşiği engel görüp 30 cm önünde duruyor;
  10°'ye dek geçiyor. Rampa kipinde sonar kuralı ne olacak?
- **Bilinmesi gereken:** sonar ışın modeli ve bu bulgu bağımsız kontrol edilmedi (`Y0f-kontrol.md` § 9). K70'e bağlı (sonar güvenliği
  firmware'e girmezse soru düşer).
- **Önerilen varsayılan:** önerilmedi. Karar Ahmet + Efe.
- **Kaynak:** `kod/SIMULASYON.md` "Fiziğin söyledikleri" (Rampa, Eşik) ve "Karar isteyenler".
- **Ek soru (23.11, Y0f üçüncü eki): Lale en çok kaç derecelik rampaya çıkacak?** Önerilen: 10° (ana oturumun önerisi); karar
  Ahmet + Efe.
  - **Rampa teşhisi (yalnız A ölçtü, B kontrol etmedi; `Y0f-gunluk.md` § 18–19):** `rampa_parkuru`nda 15° ve 20° rampada robotu
    TASLAK sonar kuralı durduruyor (eşik tam 15°, iki TAHMİN parametreye bağlı; rampa kipi sonar kuralını değiştirmiyor). Sonar
    kapalıyken 15°'de tırmanamıyor (ön teker yükü 61 → 12 N, devrilme payı 3,5°), 20°'de geriye devriliyor. 10° rampada `dur`
    sonrası 0,83 m geri kayıyor (K76).
  - **Karar (rampa; Ahmet, 23.11.2026):** "rampa sınırı 10°." Yalnız karar kaydı: kod, sonar kuralı ve parkur değişmedi.
- **Durum:** açık (22.11.2026, Y0f kayıt eşitlemesinde açıldı; 23.11 Y0f üçüncü ekiyle rampa sorusu eklendi; 23.11.2026 rampa
  yarısı Ahmet'in kararıyla kapandı (10°); sonar yarısı açık olduğu için madde açık kalır, sayaç değişmez).

---

## Karar değil, iş (kuyruğa alınmadı)
- Kapak baskı analizinde iki sonuç (19.667,7 mm² ↔ 5,01 mm², `KY/uygulama-notu.md:68`): P6.2. F6b'de kapandı (aşağıda).
- `elektrik.md` boyun/hub satırları ve baskı listesi yeni düzene (`KY/uygulama-notu.md:153`): P4.1, P4.3.
- K7 perçin delik çapı ve perçin somun ölçüleri (`Y3-kontrol.md:115`): ölçüm, P8.3.
- Ölçülmesi gerekenler (akustik, yankı, hub girişi gerilimi; `KY/secenekler.md:248-254`): P8.3.
- F6a (09.11.2026), kapandı:
  - KT-F6a-3: omuz ve iskelet regresyon referansları (`tasarim/freecad/omuz/regresyon/once.json`, `iskelet/regresyon/once.json`) C'de
    `planlama/d158/F6a-regresyon-oneri/` önerileriyle yenilendi (md5 aynı; B her farkı bir değişikliğe bağladı).
  - KT-F6a-4: F4c betikleri (`F4c-dogrula.py` `YAMA = []`, K39 şablonları) düzeltme 1'de uyarlandı; `F4c-dogrula.py` çıkış 0.
  - KT-F6a-5: `montaj_gorsel.py` yasak kutu koruması düzeltme 1'de eklendi; kadraj ve poz tilt'i düzeltme 2'de.
- F6a'dan açık iş:
  - Göğüs ekranı port girintisi: ekran ölçülünce (`arayuz.GOGUS_EKRAN["port"]`, kasa girintisi, `lale158_kontrol` hariç tutma kutusu birlikte).
  - `montaj-hareket.gif` ve 5 GUI ekran görüntüsü (`montaj-gui-*.png`) yenilenmedi (D-10).
  - Dilimleyicide kök yayı önizlemesi (r 1,5 yayın katman çözünürlüğü, diş tabanı desteği) baskıdan önce.
- F6b (09.11.2026), kapandı:
  - Kapaktaki iki sonuç: üst arka servis kapağı baskı yönüne 2,27° eğik, flanş üstü z 1,4988. `kabuk_montaj`'ın z 1,5 kesiti bu yüze teğet
    düşüyor, ters normalli yüz üretiyor ve sahte 19.667,7 mm² veriyor. Gerçek fark 5,01 mm², 45° payı içinde; destek 0
    (`planlama/d158/F6b-gunluk.md` §2, B'nin FreeCAD ölçümü `F6b-kontrol.md` madde 2).
- F6b'den açık iş:
  - KT-F6b-2 (seçenek b şimdi): modül JSON'larındaki eski `baski` alanları zincir dışında; belgelerde "eski, zincir dışı" diye
    işaretli (bu madde, `F6b-gunluk.md` §6), JSON'ların kendisine dokunulmadı. `kabuk-analiz.json` kapak değeri
    (`baski[13]`, 19.667,7 mm²) hatalı. Bir sonraki geometri işinde modül betikleri tek analize (`baski_analiz_ortak.py`) yönlendirilecek.
    Bu alanı okuyan betikler: `tasarim/freecad/kabuk/kabuk_rapor.py:128`, `tasarim/freecad/dirsek/dirsek_rapor.py:93`,
    `planlama/adim5/baski_toplam.py:16`, `planlama/d158/F4c-kontrol-sayim.py:37`.
  - (C ölçümü) `baski-analiz.json` `parcalar[].malzeme` 6 türde (kafa servo yuvası, rulman yuvası, boyun mili, eğme çatalı; dirsek çatalı,
    bilek flanşı; 8 adet, 458,4 g) "PETG" diyor; etiket modül `*_parcalar.py` `malzeme` alanından geliyor. Zincir PETG-CF ayrımını
    `planlama/y2/Y2b-baski.py` `CF` kümesinden (12 tür / 18 adet) alıyor; liste ve toplamlar doğru. JSON'u tek başına okuyan CF'yi
    735,6–793,4 g sanar. Aynı geometri işinde etiket tek kaynağa bağlanmalı.
- F10e'den (P10.4b, 12.11.2026) açık iş (`planlama/d158/F10e-gunluk.md` §12, `F10e-kontrol-2.md` §3, `F10e-rapor.html`):
  - Kablo yolu 12 parçası (`p1180`–`p1191`) sahnede rehberin kablo paletiyle çiziliyor, CAD rengiyle değil (ör. `p1187` CAD kırmızı
    `#f20d0d` ↔ rehber mavi `#2f86d4`; paketten önce de böyleydi, orkestratör kararıyla bu pakette değişmedi): P10.7 (kablo içeriği).
    **Kapandı (P10.7b1'de çözüldü; kapanış kaydı P10.7b2b, 15.11.2026):** P10.7b1'den beri bu 12 parçanın rengi CAD'den değil kablo
    tablosundan, eşlenen ana kablonun devre sınıfı renginden (`tasarim/freecad/rehber/rehber_kablo.py` `CAD_ESLEME`, `Tablo.cizim`;
    `kablolar.json` `renk_kurali`). 15.11 ölçümü: bugünkü `rehber/veri/rehber-veri.json`'da `p1180`–`p1191` 12 / 12 parçanın `renk`i
    sınıf rengiyle aynı (ör. `p1187` G17 kırmızı `#d63031`); `rehber_kablo.py --veri` bunu bozma denemesiyle de koruyor (v3, v6).
    Tarayıcıda "gerçek renk" kipinde ne görüldüğü bu kayıtta ölçülmedi (`planlama/d158/F10j-gunluk.md` R29).
  - 34.7 (orta bant sağ + hoparlör) karesi "zor": hoparlör grubu (ön halka, ped, kap, kelepçe) karede küçük, 0,4 opaklıklı katmanların
    sırası ayırt edilmiyor; kadraj ve saydamlık denendi, geri alındı; kamera taranmadı.
  - İkinci kontrolün küçük bulguları 1–5, P10.5 (F10f) ile birlikte: (1) çizim sırası değişikliği (yeni bağlantı elemanı saydam
    katmanlardan sonra) kabuk dışını da etkiliyor (46.1 / 46.2) ve orada okurun pikseli ölçülmedi; (2) saydam katmanın önünde derinlik
    ipucu kayboluyor (cıvata katmanın önündeymiş gibi duruyor); (3) küçük görünüm etiketinin açıklama metni "yerden yükseklik" diyor ama
    değer y koordinatı (robotun en alt noktası y = −89 mm); (4) 360 px'te uzun etiket iki satıra kırılıyor (49.3 / 49.4); (5) adım 41
    metninde "CAD duruşunda" ifadesi okur için belirsiz.
  - Demo (`tasarim/Robot-Tasarim-Demosu.html`) sınıf paletinde kalıyor (orkestratör kararı; F10e kabulündeki "rehber = demo" ölçütü
    brief hatası sayıldı). Demoya gerçek renk ayrı istek olursa ayrı paket.
  - Adım 41 (G4) uyarısı ("CAD duruşunda yandan kaydırılamaz") yalnız CAD duruşunda ölçüldü; kolun metindeki duruşunda (S1 −45 / −20 / 0)
    ölçülmedi.
- F10f'den (P10.5, 13.11.2026) açık iş, paketi durdurmuyor (`F10f-kontrol-3.md` §3–§6, `F10f-gunluk.md` § Düzeltme turu 2):
  - Y2: 48.2 / 48.3 kablo kareleri iki temada da zor (üçüncü bakışın gözü; ajan "anlaşılır" demişti): iki ek ayrı işaretli ama tek
    çizgide seri okunuyor, dirsek servo kablosunun JR'den sonra nereye gittiği karede yok. Kablo karelerinde zor 4 / 14, hedef ≤ 4 (sınırda).
  - Y3: uçuş denetiminin duruş eşiği iki ayrı ölçüyü karıştırıyor (duruşta eksen boyunca örtüşme boyu ↔ uçuşta ışın kirişi). Raporlanan
    7,95 mm (31.6) ve 8,67 mm (44.1 eski yön) kiriş boyu; gerçek batma (nokta–üçgen, üçüncü bakış / ikinci bakış) 0,56 ve 1,55 mm. Duruşta
    uzun örtüşen çiftte kör alan büyüyor (ör. 40.1 kol çatalı ↔ omuz göbeği 29,0 mm). Bu turda bu yüzden kaçan çift bulunmadı.
  - Y4: metin / uçuş denetiminin hâlâ yakalamadıkları: kol dışındaki 9 dize anahtar kullanıldığı sürece her engeli susturuyor;
    toleransın birimsiz yazımı "(−5…0)" ve 41.4 ↔ 41.5 arası ψ ≈ 225 / 290 takası yakalanmıyor.
  - 31.6 ölçüm kaydı: kamera (p0798) ↔ yüz kabuğu (ön) sağ (p0750); `kontrol.json` 7,95 mm (ışın kirişi), üçüncü bakışın nokta–üçgen
    ölçümüyle −z yolunda en çok 0,56 mm sıyırma (ısıl gömme p0763'e de 0,56 mm). Düzeltilmedi; kayıtta ölçünün kiriş olduğu bir cümleyle
    yazılmalı.
  - Devir a (`F10f-kontrol-2.md` §4, orkestratör kararı): kol konumlarında okur pikseli eşik altında kalan parçalar (açık 123 / koyu 122,
    bütün güvenli alan); HEAD'e göre kötüleşme yok, nedenler yapısal. Ayrı iş.
  - Üçüncü bakışın ölçemedikleri: patlatma kuralının kalan 111 konumdaki sıfır farkı (yalnız ajanın ölçümü); 7 masa birimi uçuş satırı;
    koyu temada patlatma konsolu; K56 / K57'de alet erişimi ve kablonun elle döşenmesi; kökteki boş dosyanın kimce silindiği (cevap
    `dongu-158.md` §5, 13.11); okunurluk sınıflamasında bağımsız ikinci göz; ilk kontrol bulgu 6 (demet kalınlığı) ve 36.5 iç ucu;
    FreeCAD tarafı ve üretici yeniden koşusu.
- F10g'den (P10.5b, K56 + K57 uygulaması, 14.11.2026) açık iş, paketi durdurmuyor (`planlama/d158/F10g-kontrol.md` §2, §4;
  `F10g-gunluk.md` § 7):
  - B1: 40.1 ve 44.1 panelinde "Parçalar ve bağlantı elemanları (takma sırasıyla)" listesi metinle farklı sırada (alt adımda önce parçalar,
    sonra bağlantı elemanları dizilir, `rehber_veri.py`). 40.1: üst kol tüpü mafsal pulu + M5×12'den, S2 horn merkez vidası çataldan sonra
    görünüyor (metin ve `omuz_rapor.py` SIRA: horn + merkez vidası → çatal → pul + M5×12 → tüp); 44.1: dirsek horn merkez vidası M3×12
    çatal–horn cıvatalarından önce (metin: sonra). Kontrol iki sıranın da geometride temiz olduğunu ölçtü. Çözüm: bağlantı satırlarını
    parçaların arasına alan sıra ya da panel başlığına "önce parçalar, sonra bağlantılar" notu.
  - B3: 40.1'deki iki yeni perdelenme gerekçesi (`gizli_ok` p0116 / p0189) kaynak olarak F10f günlüğünü gösteriyor (`gizli()` yardımcısı
    sabit "F10f-gunluk.md Düzeltme turu 1" ekliyor); doğrusu `F10g-gunluk.md` § 2.3. Kaynak dosyada (`rehber_metin.py`) düzeltilecek,
    bir sonraki üretimde veriye ve `kontrol.json`'a yansır.
  - B5: `tasarim/freecad/dirsek/dirsek_rapor.py` HEAD'de de çöküyor (satır 248, boş listede `min()`); `dirsek/rapor.html`'in yalnız
    "Montaj sırası" bölümü elle, betiğin üreteceği metinle aynı düzeltildi. Dosyanın geri kalanı 8 Ekim 2026 verisi ve görselleri
    (parça sayısı, dirsek ekseni, grup kütleleri). Ayrı pakette boş liste koruması + raporun yeniden üretimi.
  - B6: 43.x panelinde bağlantı elemanı yokken "Bağlantı elemanları takma sırasıyla yukarıdaki tabloda." cümlesi boş tabloyu
    işaret ediyor (genel cümle; anlamı bozmuyor).
  - B4 (bu C adımında yapıldı): `planlama/adim4/M6-montaj-sirasi.md` tablosunun üstüne tarihli not (tablo 125 cm analizinin dondurulmuş
    kaydı; 39 / 43 satırlarındaki sıra K56 / K57 ile değişti). Tablo hücrelerine dokunulmadı (`m6_tablo()` ayrıştırması).
  - Kontrolün ölçemedikleri: gerçek alet erişimi ve 625ZZ'nin elle preslenmesi (K56 / K57 "Ölçülmedi"); 565 bağlantılı tam alet
    taraması yeniden koşulmadı (`rehber_uret.py` içinde); bağımsız uçuş ölçümü yalnız 40.1 / 44.1'in değişen ve komşu satırları (340
    satırın tamamı değil); kareler 12 adreste iki temada statik, "tak" animasyonu izlenmedi; paket dışı çalışma ağacı dosyalarına
    bakılmadı.
- K58'den (pin kararı, 14.11.2026) açık iş (`planlama/d158/pin-karari-gunluk.md` §5, §7 "C adımında düzeltilecek", §10.3):
  - `planlama/maliyet.json:106` "Röle sürücü MOSFET" VBsemi IRLZ44NPBF-VB ×2 → **BC337-40 ×3** (2 + 1 yedek; yalnız -40 sınıfı;
    Direnc.net BC337-40TA 3,02 TL), adaptör yok (14.11 sürüm 4; önceki AO3400A / SOT-23 maddesi kalktı). `maliyet.json:106, 109` notlarındaki "GPIO2" → GPIO19 (demo
    `tasarim/Robot-Tasarim-Demosu.html:399` yeniden üretilir).
  - Dirençler mevcut setten (`maliyet.json:115`): taban seri 270 Ω ×2 + taban → GND 2,2 kΩ ×2, IS bölücüsü 6,8 kΩ ×2 + 5,1 kΩ ×2 (kart IS direnci ölçülünce;
    gerekirse 2,2 kΩ ya da 470 Ω), enkoder seri 1 kΩ ×2. Setin içeriği satıcı sayfasından okundu, elde sayılmadı.
  - Ölçümler T1–T8 (`planlama/adim3/pin-haritasi.md` §7): kart gelince; T2 osiloskopla (yedek yol raporda).
  - Tutarsız kalan belgeler (`pin-karari-gunluk.md` §5): `planlama/yazilim-plani.md:33, 34, 53, 58-59` (GPIO12 / GPIO2, Nextion UART2);
    `planlama/d158/testler/T13-rampada-acil-stop.md:64, 81` ve `T4-pam8403-ses-karti.md:72` (GPIO12 → GPIO4; `testler.html` üretimi);
    `maliyet.json:106, 109` notları; `planlama/adim5/B-malzeme-plan.md:44` (tarihçe notu); rehber `tasarim/freecad/rehber/rehber_metin.py:637`
    ("K2 = GPIO2 LED" uyarısı geçersiz) → P10.7. `pinler.h` (`main`) Efe'nin işi. → 14.11 P10.7a A adımı: yazılım planı, T13, T4, maliyet notları, B-malzeme-plan düzeltildi; `rehber_metin.py:637` P10.7b'ye kaldı. Yapıldı (P10.7a ✅ 14.11, K59).
- Pano cevaplarından yeni sorular (14.11.2026; Efe'nin tarafı yazdı, karar açılmadı, kuyruğa alınmadı):
  - Ses ReSpeaker'ın kendi 3,5 mm çıkışından PAM8403'e gitsin, ayrı USB ses kartı kalksın (yankı giderme referans alır, bir USB portu
    boşalır; pano #7 mesaj #22 madde 1). Elektrik planında gürültü / toprak döngüsü / seviye itirazı var mı? Etkisi: K10, K16, K1 (cihaz 4).
  - Elde taşınan uzaktan acil stop: K1 bobin hattına seri, arıza-güvenli kumandalı röle (pano #7 mesaj #22 madde 4; para harcatır, karar
    Efe + Ahmet). O gelene kadar demoda mantarın yanında bir kişi. → 14.11 kuyrukta K60.
  - Pi → ESP32 reset hattı: Pi GPIO'su → transistör → ESP32 EN; pin numarasını biz seçelim, `pinler.json`'a girsin (pano #7 mesaj #22
    madde 5). Pin kararına girmedi; boyundan yeni tel gerekebilir (K14 demeti).
  - Hub harici beslemeli olsun (iki dokunmatik + ESP32 + ses; pano #6 mesaj #21 madde e).
  - **Kayıt (14.11.2026; Ahmet'in 13.11.2026 yetkilendirmesiyle orkestratör; üçüncü bakış `kablolama-onkarar-kontrol-3.md` GEÇER; `planlama/adim3/kablolama-on-kararlar.md`
    §5–§8):** (1) ses ReSpeaker 3,5 mm → PAM8403: **masa denemesine bağlı kabul** (KT2: uğultu / seviye, bağlamadan önce jak kılıfı ↔ USB GND
    sürekliliği, ses tavanı bölücüsü 10 kΩ / 2,2 kΩ başlangıç; geçmezse USB ses kartı Pi port 2'ye; K16 notu); USB ses kartı kablajdan çıkar, yedek olarak siparişte; ses kartı uzatması
    (−77,46 TL koşullu) ve L dirsek çıkar. (2) Hub harici besleme: **hayır** (hub yükü ≈ 0,13 A, F4 atarsa ≈ 0,37 A; geri besleme ve yeni 5 V dalı riski).
    (3) Pi → ESP32 reset: **yeni tel yok**, bilinçli reset mevcut CP2102 DTR / RTS devresinden (Efe'ye soru taslağı); boyun demeti
    bağlanmadan önce Efe'nin cevabı beklenir, "tel gerekir" derse bükümlü çift eklenir. (4) Elde taşınan
    acil stop: **karar verilmedi** (Ahmet + Efe); seçenekler ve "köprülü klemensle yer ayrılsın mı" raporun §8'inde.
- Kablolama ön kararlarından (K1, K10, K11, K14 ve dört öneri; 14.11.2026) açık iş (`planlama/adim3/kablolama-on-kararlar.md` §13, §16,
  §17; `planlama/d158/kablolama-onkarar-gunluk.md` §7.5; `kablolama-onkarar-kontrol-3.md` A1–A7, bakamadıkları):
  - Ölçümler KT1–KT7 (rapor §13): KT1 Pi hattı masa denemesi (K10; `get_throttled` = 0x0, ≲ 4 A, AI HAT+ siparişi buna bağlı), KT2 ses
    (kılıf ↔ USB GND sürekliliği, seviye, bölücü), KT3 göğüs 12 V (kutunun ortak giriş barası, F6 ilk açılış), KT4 boyun (fiş geçişi, masa
    HDMI 1080p), KT5 hub (yükte giriş gerilimi; F4 çıkarılmışken ESP32 hub'dan), KT6 reset (bilinçli reset; port açılışı, Pi yeniden
    başlatma ESP32'yi resetlemiyor), KT7 = `pin-haritasi.md` T1–T8 + T2a.
  - Boyun tünelinin kısa **deneme parçası** (kanal kesiti 20 × 7,8 mm, ≈ 34 mm, iki dik dönüş, mil penceresi 20 × 10): P10.7 / baskı listesine;
    fiş denemesi kablolar gelince, demet kurulmadan önce. CAD'e dokunulmadı.
  - Sipariş değişiklikleri `planlama/maliyet.json`'a (P10.7, sahibi): rapor §17 tablosu (BC337-40 ×3; standart 2 A, 3 A, 5 A sigorta, mini 2 A
    çıkar; hat yuvası 5 → 4 (sonra O-18 b ile 5, O-19 a ile 6); hub uzatması USB 2.0 küçük fişli; HDMI Ø ≤ 6; ses kartı uzatması ve L dirsek çıkar, ses kartı yedek; dirençler setten). → 14.11 P10.7a A adımında `maliyet.json`'a işlendi (`planlama/d158/kablo-tablosu-gunluk.md`). Yapıldı (P10.7a ✅ 14.11; dört bağımsız bakış, sonuncusu GEÇER; K59).
  - Tutarsız kalan belgeler (rapor §16 "P10.7'ye kalan"): `planlama/d158/testler/T4-pam8403-ses-karti.md`, `KY/uygulama-notu.md:98, :102-134`,
    `tasarim/freecad/arayuz.py` `SES_USB`, `kablo_yolu_ekran.py` `KABLO`, rehber şemaları 7 ve 8, `planlama/yazilim-plani.md`; `elektrik.md:29,
    :278, :511` "tepe hesaplanmadı" ifadeleri.
  - 62 kablonun dökümü depoda yok: P10.7'de yeniden kurulur (rapor §11; bu kararlarla 61). → 14.11 P10.7a A adımı: `planlama/adim3/kablolar.json` 74 kayıt, 62 ile eşleme `kablolar.md`; karar gerekenler günlükte (O-1…O-14); ikinci ve üçüncü turda orkestratör kararları işlendi, karara bağlı 1 kablo (G20, K52). Yapıldı (P10.7a ✅ 14.11): üçüncü bağımsız bakış geçmedi, orkestratör tek ek tur + dar kapsamlı dördüncü bakış kararı verdi, dördüncü bakış GEÇER (K59, kapandı).
  - Efe'nin iki cevabı (bilinçli reset DTR / RTS ile; ReSpeaker 16 kHz / firmware): boyun demeti kapanmadan önce. → **Geldi (pano #7
    mesaj #28, 14.11; kayda 16.11, P10.7b2f kısım 2):** reset `esp32_reset()` mevcut DTR / RTS devresiyle, otomatik reset devresi yerinde,
    yeni tel yok (KT6 doğrular); ReSpeaker 16 kHz kabul, 1 kanallı firmware. İki açıdan da boyun demeti kapatılabilir (`elektrik.md` E3).
    Yapıldı.
  - Kontrol-3'ün bakamadıkları: Direnc.net BC337-40TA'nın üreticisi (adından onsemi çıkarımı); MAH-112-C-4'ün kendi veri sayfası.
- P10.7a'dan (kablo tablosu + sipariş listesi, 14.11.2026) kayıt ve açık iş (`planlama/d158/kablo-tablosu-gunluk.md`;
  `planlama/d158/P107a-kontrol-4.md` §2):
  - **Kayıt (K numarası almadı):** orkestratörün bu paketteki kararları O-1 … O-22 (ve düzeltme turu kararları D1-1 … D1-10, ek tur);
    metinleri `kablo-tablosu-gunluk.md` §12–§16 (ek tur §17), tabloda `planlama/adim3/kablolar.json` `kararlar`.
  - **C adımında düzeltildi (dördüncü bakışın açık işlerinden):** ön şarj yazılım notu `planlama/adim3/elektrik.md:448` ve E9 dizisi
    `:456` (en az 300 ms, boş akü için 500 ms önerilir, sonra GPIO5 LOW teyidi; K2 toplam en çok 1 s) ve günlük §17.7 Efe maddesi 4;
    `planlama/maliyet.json:206` kırmızı pabuç notu ("tel ucu katlanır" kalktı); P10.7b listesine rehber satırları; K59.
  - **Efe'ye ve yazılım tarafına:** `planlama/adim3/pin-haritasi.md`'deki 300 ms için değişiklik önerisi 500 ms (panodan gidecek; dosya
    değişmedi).
  - **P10.7b'nin başında yapılacak (düzeltilmedi):**
    - (§2-2) `sayi_metin` kalan alt sınıfları: `planlama/adim3/kablolar_denetim.py:1957-1960` (izinli küme bütün besleme zinciri) ve
      `:1973-1976` (alanlar). Öneri: `ad` ve damar `ara`'da izinli küme yalnız `koruma` + `ara_koruyucu`; `not` / `kesit_not`'ta kesit
      sınırı yalnız "AWG" ya da "sınır" yanında; sayısız "F<n>" uç düğümüyle karşılaştırılsın. → 14.11 P10.7b1 A: öneri uygulandı,
      8 bozma (`F10h-gunluk.md` § 1).
    - (§2-3) `planlama/adim3/elektrik.md:339` blok şemasındaki "röle K1 bobini ∥ K2 bobini ── BC337-40" satırı tek sürücü gibi okunuyor
      (devre `:443-444` ve `pin-haritasi.md:95`'te her bobinin kendi BC337-40'ı var): satıra "(her bobin kendi BC337-40'ıyla, E9)"
      eklensin, ayrıştırıcı sınansın. → 14.11 P10.7b1 A: satır eklendi, denetim sürücü sayısını kart içi bağlarla karşılaştırıyor,
      2 bozma.
    - (§2-5) Belgesiz uç türüne "kesin" yazılmış uçlar: sigorta kutusu G18 a, A01 a; modül vidalı klemensi SV1–SV3 a, G19 a, G18 b, A01 b,
      A02 a, K02 b, G22 b (`kablolar.json` uç alanları). Öneri: `klemens:` teyit maddesi ya da `modul-vidali` de
      `kablolar_denetim.py:132` `ALT_SINIRI_BELGESIZ`'e. → 14.11 P10.7b1 A: `klemens:` teyit maddesi yolu seçildi (`BELGESIZ_UC`);
      SV1–SV3, G18, G19, G22, A01, A02, K02 kesinden teyite (durum 22 / 51 / 1), 2 bozma.
    - (§2-7) `malzeme_turleri.*.iletken` denetimde `kablolar_denetim.py:135` `MALZEME_ILETKEN` sabitiyle karşılaştırılmıyor. Kafa giriş
      kartında F3 5 A taşıyan + / − köprüsü "lehimle" yazılı (`kablolar.json:2728, :6674, :6763`): rehberde ≥ 18 AWG tel olarak yazılsın.
      → 14.11 P10.7b1 A: sözlük sabitle karşılaştırılıyor; köprü tabloda ve rehberde "≥ 18 AWG tel köprü" (acil stop düğüm kartına da
      uygulandı: orkestratör onayı bekliyor, `F10h-gunluk.md` § 6), 3 bozma. → 14.11 düzeltme turu 1: acil stop kartındaki tel köprü
      orkestratörce onaylandı.
  - **Proje sahibinin kararını bekleyen:** K60 (elde acil stop), K61 (bas-konuş), K35 ve K4 notları (onaylı satıcı dışı ve stokta
    görünmeyen kalemler, sıkma pensesi + uç kiti).
  - **P10.7b (kalan iş):** rehberde 3B kablo yolları, demet alt adımları, boyların ölçümü, düğüm tutucusu ve boyun tüneli deneme parçası;
    rehber kaynağındaki eski metinler: `tasarim/freecad/rehber/rehber_metin.py` :626, :711, :1291 ("şarj 10 A"), :634, :587, :611, :808,
    :842, :843, :1524 ("göğüs mini 2 A"), :637 ("K2 = GPIO2 LED"), :251, `rehber_denetim.py:151, :157`. Ayrıntı günlük §18.6.
    → 14.11 P10.7b1 A (kaynak düzeyinde): bu satırlar ve sınamanın bulduğu öbürleri (toplam 49) düzeltildi, `rehber_denetim.py`
    beklentileri yeni değerlerde; çizilen kablolar tabloya bağlı. Rehber çıktıları üretilmedi; 3B yollar, demet alt adımları, boylar,
    düğüm tutucusu, tünel deneme parçası P10.7b2 (`F10h-gunluk.md` § 8, § 9). Sayılar ayrı: **49** eski kaynakta (HEAD `rehber_metin.py`),
    **54** bugünkü eski rehber verisinde (A adımının kurallarıyla; bağımsız kontrolün ölçümüyle aynı; ilk günlükteki "30" ekran çıktısının
    kesiğiydi). → 14.11 düzeltme turu 1 (bağımsız kontrol `F10h-kontrol.md` DÜZELTME GEREKLİ): Ü1–Ü3 ve kontrolün 15 açık işi
    (`F10h-gunluk.md` § 11); kritik değerler yer tutucudan, çizilen 51 / 74, durum 21 / 52 / 1 (ek kararla K01 de teyite: 20 / 53 / 1,
    `F10h-gunluk.md` § 11.11). → 14.11 açık işler turu, düzeltme turu 2, üretim + zincir ve uyum düzeltmesi (`F10h-gunluk.md` § 12–§ 15):
    rehber yeniden üretildi (parça 1192, şema 49, alt adım 71, PDF 77 sayfa, çizilen 51 / çizilmeyen 23), zincir 2–10 çıkış 0; P10.7b1
    ✅ 14.11 (kapanış `F10h-gunluk.md` § 16). Eski metinlerin düzeltilmesi yapıldı; 3B yollar, demet alt adımları, boylar, düğüm
    tutucusu ve tünel deneme parçası P10.7b2'de kalıyor.
  - **P10.7b2'ye (14.11 düzeltme turu 1 ek kararları):**
    - Geometrik eşleme istisnaları yol 9 ve 12 (`rehber_kablo.py` `GEO_ISTISNA`; CAD yolları eski tasarımı çiziyor): taban yolları
      yeniden tasarlanıp geometri düzelince istisna kalkar. → 19.11 P10.7b2i: yol 9 yapıldı (`GEO_ISTISNA[9]` kalktı, `CAD_KIRP[9]`
      y + z kesimi; F10r-gunluk § 1); yol 12 P10.7b2f'de `CAD_KIRP` ile.
    - CAD'de E4 adımında duran USB ses kartı parçası: adımdan / modelden çıkarılması P10.7b2'de (CAD kaynağı değişikliği). O zamana dek
      rehberde "USB ses kartı (yedek, takılmaz)" adı ve E4 metnindeki "bu adımda takılmaz, yeri boş kalır" cümlesi.
      → 19.11: CAD tarafı P10.7b2j'de yama olarak hazır, uygulanmadı (`planlama/d158/F10s-ses-karti-cikar.patch`, paralel CAD dalı;
      `F10t-gunluk.md` § 4: birleşmeden sonra uygulanır). CAD'den bağımsız bağımlılıklar P10.7b2k'da yapıldı (rehber E4 "çizimde de
      yok", ad çevirileri ve seçici desenleri kalktı, `kablo_yolu_ekran` iki ses yolu, `uygulama_*`, `kafa_rapor`; `F10u-gunluk.md` § B).
      Yama uygulanınca kapanır.
      → 19.11 düzeltme turu 1 (`F10u-kontrol.md` 8): E4 artık KT2 geçmezse kartla birlikte siparişten çıkan ~30 cm USB-A uzatma
      (MJ:136) ve L USB-A dirseğin (MJ:138) de gerektiğini söylüyor (`planlama/adim3/kablolama-on-kararlar.md` § 5, § 17).
      **Ahmet'e sorulacak:** bu ikisi yedek olarak şimdi mi alınsın, KT2 sonucuna mı kalsın; sipariş listesine dokunulmadı.
- P10.7b1'den (rehberin elektrik tarafı tek kablo kaynağına bağlandı, 14.11.2026) açık iş, paketi durdurmuyor; hepsi P10.7b2, karar
  orkestratörün (devre değeri değişen olursa Ahmet). Kaynak: `planlama/d158/F10h-gunluk.md` § 13.7, § 14.4, § 15, § 16;
  `F10h-kontrol-2.md` § 3, `-3.md` § 3, `-4.md` § 3, `-5.md` § 6. Montajdan önce kapanacak iki boşluk K63'te.
  - **Kontrol-4'ün öbür açık işleri** (`F10h-kontrol-4.md` § 3.1-3, -4, § 3.2, § 3.3): tamlık sınaması "anılıyor mu"ya bakıyor, talimata
    değil (koruyucu ölçütü yalnız sigorta; güç kablosunun kimliği bilgi; teslim / not anılışı sayılıyor; acil stop kablosu aralıkla
    aranıyor); P6KE18A'nın kutbu yazılı değil; K2 kontağının COM–NO olduğu kayıtta ve rehberde yok; hat sigortası A / B / C'nin kablo
    üstündeki yeri kayıtta yok; F1'de mantarın ikinci ucu (A01 / A02) ve G06'nın anahtar ucu; A06'nın − ucu; yasak kalıbının daralması
    üç gerçek talimatı kaçırıyor (bugün onay kaydı yakalıyor); "kimliğiyle geçmeyen" liste (I01, I02, P01–P03, C01; C01 aslında E4'te iki
    ucuyla bağlanıyor, G07 / SV3 listede yok); talimatsız 7 kablo (G07, SV3 → K63; I01, I02, P01–P03) ve yalnız şema yazısı / genel
    "bağla" ile geçen 8 kablo (X01, B01, B02, N01, N02, Q01–Q03) ile kart içleri (`F10h-kontrol-4.md` § 5.2, § 3.1-4).
  - **Önceki turlardan kalanlar:** anahtarlı baranın saplama yerleşimi kayıtta yok (rehber "yerleşim serbest", dayanak `ilke`);
    geometrinin kaçırdığı eşleme bozmaları G19 / G20 / G24 / G26 (yalnız onay kaydı tutuyor); `TABAN_DISI_BOLGE` gövde bölgesi geniş;
    acil stop düğümünün CAD modeli yok (nominal konum, elle bakıldı); gerilimler ve ölçüler yer tutucuda değil; 21 GPIO / anahtar muafı.
  - **Üretimde görülenler (`F10h-gunluk.md` § 14.4 kare bakışı):** basılı sayfa lejantı (K1'de "Karede:" satırı yok, K2'de taban
    kabloları eksik); seçim yeşili ↔ acil stop yeşili (açık tema) ve ↔ sarı servo (koyu tema); açık temada HDMI lacivert ↔ siyah; E4
    genel bakış lejantı görünmeyen kabloları sayıyor; G3 (40.2) S2 lopu ↔ uzatma aynı renk; 18 ↔ 16 AWG ve 12 AWG kademeleri gözle
    doğrulanamadı (o kademede çizilen şema yok); E4.3'te takılmayacak USB ses kartı karede takılı görünüyor (metinle okunuyor).
  - **Kontrol-5'in açık işi (`F10h-kontrol-5.md` § 6 madde 2, § 8):** kol şemalarının `lejant` alanı ve `app.js` / `yazdir.html` sabit
    metinleri ASCII sınamasına girmiyor ("Birden" bu yüzden izinli listede; `F10h-gunluk.md` § 15.1).
  - **P10.7b2a'da ele alınanlar (15.11; dört bağımsız kontrolden ve üretimden geçti, commit `4a097fb`; `planlama/d158/F10i-gunluk.md`):** kontrol-4'ün öbür
    açık işleri (tamlık talimat ölçütüyle, 74 / 74 kablo; cihaz korumaları, kontak, koruyucu yeri, kutup; P6KE18A kutbu; K2 COM–NO; hat
    sigortası yeri; A01 / A02, G06, A06 −; yasak kalıbına köprüleme kuralı; I01, I02, P01–P03, C01, X01, B01, B02, N01, N02, Q01–Q03
    talimatta); anahtarlı bara yerleşimi kayıtta; basılı lejant (K1 "Karede:", K2 taban kabloları); seçim vurgusu tema başına (acil stop
    yeşili / servo sarısıyla ayrıldı); açık HDMI #193cff; kontrol-5'in ASCII kapsamı (`app.js`, `yazdir.html`, kol lejantı). Üretimde kare
    bakışı yapıldı (`F10i-gunluk.md` "Üretim ve zincir"). **Açık kalan:** E4 genel bakış lejantı (örtülme ölçümü ister), G3 (40.2) renk, AWG kademeleri, E4.3 USB ses kartı, G19 / G20 /
    G24 / G26 eşleme, `TABAN_DISI_BOLGE`, acil stop düğümü CAD modeli, gerilimler yer tutucuda değil, 21 muaf, yeni talimatların 3B şeması.
    → P10.8d (20.11, `d2c6776`): acil stop düğüm kartı modelde: güç panelinde (−118; −90), 30 × 30 (zarf, kütle TAHMİN), röle K1 ile ön
    şarj kartı arasında; CAD yol 10 röleden sonra karta uğrar. → P10.8e (21.11, `1db7a9c`): rehber `PARCA_CAD` / `UC_ETIKET` modele
    bağlandı, hata yok (`P108e-gunluk.md` § 3). **Acil stop düğümü CAD modeli kapandı;** kartın gerçek ölçüsü kart yapılınca. Alım sorusu
    (taban naylon burcu 44 → 52) K67'de.
- **P10.7b2a orkestratör kararları (karar: orkestratör, 15.11; `kablolar.json` `kararlar` P7b2a-1…6; K numarası almadı):** K2 G10 → COM,
  NO → 5,6 Ω, NC boş; K1 30 → 87; hat sigortaları bara (kaynak) ucunda; anahtarlı bara yerleşimi en düşük en kötü köprü akımıyla (hepsi
  20 A, öneri korundu, pay 0,5 A); tek yönlü TVS katodu (bantlı uç) artı hatta, elektrolitik eksi şeridi GND'de; G07 direnç bacağı halka
  pabuç kovanında; dağıtım kartı C güç panelinde, SV3 B5a'da, P03 K1'de. Devre değeri değişmedi; Ahmet'e bilgi.
- **P10.7b2a bağımsız kontrolünden açık iş (15.11.2026; `planlama/d158/F10i-kontrol.md` §3 A8, A12, §6; düzeltme turu 1'de
  yapılmadı, `F10i-gunluk.md` § Düzeltme turu 1):**
  - A8: ASCII sınaması tek sözcüklü dizgelere ("Onceki"), `title` özniteliklerine ("Parca secili") ve `rehber/index.html`'e bakmıyor
    (`rehber_denetim.py` `_gorunen_mu`: boşluksuz dizge görünmez sayılıyor). Sınama genişletilip yanlış alarm ölçülecek.
    **P10.7b2b'de yapıldı (kaynak düzeyinde, 15.11):** görünen öznitelik değerleri (title / aria-label / placeholder / alt), görünen
    özelliğe atanan dizge (tek sözcük de) ve `rehber/index.html` sınamada; yeni yakalanan 7 doğru Türkçe sözcük ("Robotun neresi"nin "neresi"si dahil) gerekçesiyle izinli
    listede, yanlış alarm 0; bozma 10 (`F10j-gunluk.md` R6).
  - A12: dağıtım kartı C'nin güç panelindeki montaj yeri ve donanımı (burç / vida) yok; kart modelde de yok. CAD işi, sonraki paket.
    → P10.8d (20.11, `d2c6776`): dağıtım kartı C modelde: güç panelinde XL4016 C'nin arkasında, x 94…130, z −92…−62 (36 × 30, zarf ve
    kütle TAHMİN), 4 × M3x8 naylon burç, M3x6 üst / M3x8 alt DIN 912. SV3 şemasının ucu karta 3,0 mm. → P10.8e (21.11, `1db7a9c`): rehber
    `PARCA_CAD` modele bağlandı, SV3 hatası 0; yol 6 karta ulaşmadığı için S09 / S10'un kart yanı `GEO_YAN_ELLE` ile "elle bakıldı"
    (`P108e-gunluk.md` § 3). **A12 kapandı.** Açık: CAD yol 6'nın karta indirilmesi (CAD paketine devredildi, aşağıda P10.8e bölümü).
  - Kondansatörde yedek yok: sipariş 5, kullanım 5 (A ve B'de ikişer, C'de bir; `planlama/adim3/kablolar.json` `kondansatorler`).
    Ters takılan ya da lehimde ısınan bir kondansatörün yerine yenisi yok; sipariş listesine yedek eklemek proje sahibinin kararı.
- **P10.7b2a ikinci bağımsız kontrolünden açık iş (15.11.2026; `planlama/d158/F10i-kontrol-2.md` §5, §6, §7; düzeltme turu 2'de
  yapılmadı, `F10i-gunluk.md` § Düzeltme turu 2):**
  - **PC817 modülünün çıkış jumper'ı (kablajda teyit):** `planlama/adim3/elektrik.md:241` modülün çıkış tarafının "jumper'la
    yüksek/düşük seçildiğini" yazıyor, hangi konumun kullanılacağını yazmıyor; `pin-haritasi.md` ve `kablolama-on-kararlar.md`'de
    jumper ayarı yok. Rehber (B6a) bu yüzden jumper konumu vermiyor. Modül gelince satıcı sayfası / kart üstü yazıyla ve
    `elektrik.md:242`'deki 3,3 V ölçümüyle (LOW < 0,4 V, HIGH > 2,5 V; pin haritası T5) konum seçilip kayda, sonra B6a'ya yazılır.
  - F10e'nin vurgu tonu ölçüsü `gecti`'nin dışında ve ΔE76 ile (`planlama/d158/F10e-dogrula.py`); rehber_kablo ΔE00 kullanıyor. Üretimde
    açık ana tonun 3,06 karşıtlık payı bu ölçüyle elle okunur; ölçü `gecti`'ye ve ΔE00'a alınacak.
  - F10a vurgu tonlarını iki temanın birleşik listesinden kabul ediyor, hangi temada olduğunu denetlemiyor (`F10a-dogrula.py`).
  - Kopya tonlarına karşıtlık sınaması yok: açık kopya #f3b8ff sahneye 1,33; koyu ana ↔ koyu kopya ΔE00 8,2 (`rehber_kablo.py`).
- **P10.7b2a üçüncü bağımsız kontrolünden açık iş (15.11.2026; `planlama/d158/F10i-kontrol-3.md` § 6; montajda zarar yok). "Yapıldı":
  P10.7b2b'de kaynak düzeyinde (15.11; bağımsız kontrol ve üretim sırada; `planlama/d158/F10j-gunluk.md`):**
  - A1 · B16 yasak kalıbı "mantar … iki ucu … tek kontak vidası" biçimini tutmuyordu: **yapıldı** (kalıbın iki kolunda `kontak`; R6).
  - A2 · cümle başında bağlamı sayıdan sonra gelen çıplak gerilim ("Okuma 1,95–2,20 V aralığının …") kaçıyordu: **yapıldı** ("okuma"
    gerilim bağlamında; R6). "aralığ" bağlama alınmadı: multimetre kademesi ve F1'deki iki akü değeri yanlış alarm veriyordu (aşağıda).
  - A3 · `TALIMAT_LISTE` "N tel / kablo" geçen gerçek "A → B" talimatını saymıyordu: **yapıldı** (sayım kalıbı yalnız liste başlığında,
    sayım + isteğe bağlı parantez + iki nokta; R6).
  - A4 · K2 madde 5: AU3 lehim cümlesi "sonra dikişleri sık"tan sonra geliyordu: **yapıldı** (AU3 enerjisiz lehimlenir, kutbu dikişler
    sıkılmadan önce kontrol edilir, sonra dikişler; `ZORUNLU_SIRA`; R3).
  - A5 · G07 makaronunun lehim yerinden uzağa itilmesi yazmıyordu: **yapıldı** (R3).
  - A6 · F1 aralık dışı ölçütü akünün aralıkta olduğunu varsayıyordu: **yapıldı** (önce akünün kendi gerilimi okunur, bölücü okuması
    ona göre değerlendirilir; R3). Kalan: dirençlerin toleransı kaynakta yok (`elektrik.md` E2, `maliyet.json` direnç seti); "belirgin
    farklı" bu yüzden sayısız. Tolerans kayda girince F1'e sayıyla yazılır. Düzeltme turu 1 (`F10j-kontrol.md` D1): "belirgin
    farklı" / "yakın" kalktı; akü aralık dışındaysa bölücüye geçilmez, akü aralıktayken karar yalnız `{v.aku_olcum}` bandıyla.
  - A7 · cümle bölücü "ör."de bölüyordu: **yapıldı** ("ör.", "vb.", "bkz." sonrası bölünmez; onay kaydında E3a TVS cümlesi tek girdi; R6).
- **P10.7b2a dördüncü bağımsız kontrolünden açık iş (15.11.2026; `planlama/d158/F10i-kontrol-4.md` § 7; montajda zarar yok):**
  - A1 · PDF tamlık denetimi yinelemeyi görmüyordu (B4b devam sayfası başında yinelenen satır, B5 iki kez basılan madde): **yapıldı**
    (P10.7b2b, `rehber_uret.py` `pdf_tamlik`; bugünkü PDF'te yanlış alarm 0, bozma 10 / 10; R4).
  - A2 · tamlık denetimi `kablo`, `erisim`, `baglanti_md`'ye bakmıyordu: **yapıldı** (P10.7b2b; R4).
  - A3 · kalın / kod parçası ya da boşluksuz uzun sözcük sayfadan uzunsa bölünmez (`rehber/yazdir.html`): açık (R5, P10.7b2b kapsamı dışı).
  - A4 · basılı sayfalarda boş alan (s20 ≈ 1/3, s55 ≈ 1/4, s16 / s22 yarıdan çok): açık (R5).
  - A5 · bölme yeri cümle ortası (K1 "K2 / bobini"): açık (R5).
  - A6 · README / R-gunluk sayıları: **yapıldı** (README commit'te 80 sayfa; `planlama/rehber/R-gunluk.md` P10.7b2b'de; R10).
- **P10.7b2b'de ele alınan önceki açık işler (15.11.2026, kaynak düzeyinde; `F10j-gunluk.md` R8):** G19 / G20 / G24 / G26 eşleme
  bozmaları artık onay kaydı olmadan da yakalanıyor (dal kuralı, sınıf kuralı `KARISIK_BILINEN`, eksik eşleme `GEO_EKSIK_MUAF`);
  `PARCA_CAD` dağıtım kartı C kararla tutarlı (P7b2a-6: güç panelinde; kart modelde yok, sınanmaz), XL4016 C ve XT60E-M eklendi.
  `TABAN_DISI_BOLGE` gövde bölgesi bu pakette daraltılmadı (gövde içi eşli uç yok; kaynaklı bir sınır montaj ölçümü ister): açık.
- **P10.7b2b'nin bulduğu açık işler (15.11.2026; `F10j-gunluk.md`):**
  - Çıplak gerilimler yer tutucuda değil: "20 V aralığı" (multimetre kademesi; F1 kontrol ve F3 iş metni), F1 kontrolde "akü en çok
    14,6 V" ve "akü gerilimi (12,8–14,4 V)". Gerilim kuralının bağlamı genişletilince yakalandılar; yer tutucuya almak R9'un işi.
  - G07 bölücü dirençlerinin toleransı kayıtta yok (yukarıda A6).
- **P10.7b2b bağımsız kontrolünden açık iş (15.11.2026; `planlama/d158/F10j-kontrol.md` "Öbür bulgular"; düzeltme turu 1'de
  yapılmadı, `F10j-gunluk.md` § Düzeltme turu 1):**
  - `pdf_tamlik`'in kaçırdığı yineleme türleri: devam sayfasında sondan ikinci satırın yinelenmesi, devam sayfasının ilk satırının
    sayfa sonunda yeniden basılması, bir maddenin yarısının yeniden basılması (B4b yalnız son 20 karakter, B5 madde bütünü).
  - `pdf_tamlik` başlık yanlış alarmı: sayfa başlığında / etiketinde de geçen kısa madde çok sayfalı adımda yineleme sayılıyor (taban
    sayfa başlığını her devam sayfası için saymıyor; bugünkü veride 0).
  - `pdf_tamlik_bozma` hiçbir komuttan çağrılmıyor (yalnız elle); bir komuta bağlanacak.
  - A1 kalıbı (`rehber_denetim.py` mantar / ana anahtar aynı vida): ünsüz yumuşaması kaçıyor ("aynı kontağa", "tek kontağın vidasına");
    "tek tek kontak vidalarına" yanlış alarm veriyor.
  - A2 bağlamı: `\bokuma\b` çekimli biçimleri ("Okunan …", "Okumayı …") ve "Bölücü çıkışında …" biçimini görmüyor; "Okuma için … kademesine
    al" yanlış alarm veriyor (bugünkü kaynakta alarm 0).
  - A7: "vb." ile biten cümleden sonraki cümle ayrılmıyor (küçük gevşeme; `ZORUNLU_CUMLE` aynı cümleyi arıyor).
  - "XT60E-M" eşleme haritasında "modelsiz": G06'yı bir yola eşlemek artık yalnız onay kaydıyla yakalanıyor (`rehber_kablo.py`).
  - `planlama/adim3/kablolar.json`'da S09 / S10 / SV3 / P03 uçlarının parça adı hâlâ "Dağıtım kartı C (kafa)" (karar P7b2a-6: güç
    panelinde); paket dışı.
- **P10.7b2b ikinci kontrolünden kuyrukta karşılığı olmayan işler (15.11.2026; `planlama/d158/F10j-kontrol-2.md` "Kayıtlı açık işler",
  P10.7b2c ön işinde kayda alındı):**
  - AU3 kutbu ve F1 'okunanı not al' kural kilidi yok (yalnız onay kaydı); A3: 'N tel:' biçimli ok talimatı liste sayılıyor;
    `rehber_kablo.py` elle bakılan yan dal kuralında sağlanmış sayılıyor (`F10j-kontrol.md`).
  - `F10j-gunluk.md`'deki onay farkı "25" konumsal eşleştirmeyle sayılmış; küme farkıyla 42 girdi (içerik aynı; kayıt).
  - A1, A2, A4, A5 ve `ZORUNLU_SIRA` K2 kalıbının darlığı ("dikiş vidalarını sık", "iyice sık", "DİKİŞLERİ SIK") P10.7b2c ön işinde
    yapıldı (`F10k-gunluk.md` § Ön iş); açık değil.
- **P10.7b2c (ilk yarı) açık işleri (15.11.2026; `F10k-gunluk.md`):**
  - "ESP32 USB" şemasının (U06) taban ucu (51,6; 190; −120) ESP32'ye 115 mm uzak (ESP32 9 Ekim'den beri (80; 75)'te, şema 5 Kasım'da
    çizildi): şema yeniden çizilmeli (`kablo_yolu_ekran.py`); bugün `SEMA_GEO_ISTISNA` gerekçesiyle geçiyor.
  - 11 yeni taban şeması (`lale158/kablo_yolu_taban.py`) çarpışma taramasından geçmedi; `lale158_kontrol` bu kaynağı da tarasın.
    → P10.8d (20.11, `d2c6776`): 16 / 16 şema tarandı (`P108d-gunluk.md` § 4): 14 temiz; G07 (y 184'te bara tutucularının içinden) ve
    G16 (gövde direğinin içinden) şema düzeltmesi istedi. → P10.8e (21.11, `1db7a9c`): G07 / G16 katı dışında (ara 4 + 1 → 0, en dar
    4,0 / 5,5 mm; `P108e-gunluk.md` § 4). Tarama kapandı. Açık: tarama tek seferlik ölçüm betiğiyle yapıldı, `lale158_kontrol`'e
    bağlanmadı.
  - Çizilen sayımı (62 / 12) gösterim şemasını taranmış CAD yolundan ayırmıyor (62'nin 11'i taranmamış şema).
  - Şema sınamasında fiş boyları (Pi micro HDMI, ReSpeaker micro USB) bilinmiyor: üç mevcut şema fiş istisnasıyla geçiyor (TAHMİN; kablo
    gelince ölçülecek). "Eşlemesiz şema" denetimi yalnız `taban` kaynağının bütün kimliklerini arıyor.
  - Tezgâh adımında (B5a) SV3 şemasının görünümü ve K1 / B3 / B5a kareleri üretimde bakılacak (K1 basılıda daha önce taşmıştı).
- **P10.7b2c (ikinci yarı, ajan B) açık işleri ve ilk yarının kapanan maddeleri (15.11.2026; `F10k-gunluk.md` § İkinci yarı):**
  - Kapandı: "eşlemesiz şema" denetimi artık dört kaynağın (yollar, kafa_ici_qled, taban, kafa_ici) bütün yollarını arıyor (bilinçli
    dışarıda iki eski ses yolu `SEMA_ESLEMESIZ_MUAF`'ta); sayım üç sınıfa ayrıldı (yol çizimi 68 / bağlantı tablosu 5 / hiçbiri 1) ve
    yol çizimi kaynağa göre (CAD 39, şema 29, kol 6; bir kablo birden çok kaynakta olabilir) yazılıyor. Taranmış CAD yolu ile taranmamış
    şemanın ayrımı bu kaynak sayımıyla görünür.
  - Açık kaldı (karar değil, iş): U06 "ESP32 USB" şemasının taban ucu düzeltilmedi. Taşımak çarpışma taramasının izlediği dosyalardan
    birini değiştirmez (`kablo_yolu_ekran.py` `carpisma_kos.py` listesinde değil), ama U06'nın `boy` kaynağını
    (`lale158-kontrol.json#kablo_ozet.kablo.ESP32 USB`, FreeCAD `lale158_kontrol` yazar; 971 / 1360 mm) ve aynı dosyanın tüp
    çarpışma sonucunu eskitir: düzeltme FreeCAD koşusuyla birlikte yapılmalı. İstisna yerinde. → 19.11 P10.7b2i: yapıldı (taban
    ucu ESP32 micro USB portuna yeniden çizildi, `lale158_kontrol` ile boy 1.129 / 1.560, tüp çakışması [], istisna kalktı;
    F10r-gunluk § 2).
  - 5 yeni kafa içi / ses şeması (`lale158/kablo_yolu_kafa.py`) çarpışma taramasından geçmedi; kafa giriş kartının yeri, SY8205 /
    D24V50F5 / Pi USB-C / CSI / kamera konnektörü / ReSpeaker jakı / PAM giriş pedinin kart üstündeki yeri TAHMİN.
    → P10.8d (20.11, `d2c6776`): bu 5 şema da tarandı (yukarıdaki 16 / 16; beşi temiz). Kafa giriş kartı ve konnektör yerleri hâlâ
    TAHMİN: açık (parça bekler).
  - Ses bölücüsü masa denemesine (KT2) bağlı: KT2 sonucu gelince AU1 / AU2 şeması ve kaydı birlikte güncellenmeli (şema bölücüyü PAM'ın
    dibinde çiziyor).
  - Bağlantı tablolarında başlık pin sırası, dağıtım kartı C'deki pan / tilt giriş pininin numarası kayıtta yok (rehber "kayıtta yok"
    diyor). Kayıtta P03 / S09 / S10 / SV3 uç adı "Dağıtım kartı C (kafa)" (kart güç panelinde, P7b2a-6): tablo bu adı aynen gösteriyor.
  - `sema_boy` gösterim şeması yoludur: kafa içinde gerçek döşemeden kısa (K01 14 mm). Şema > kayıt olan kablo yok; sipariş metresi için
    şema boyu risk göstermiyor, ama ölçüm de değil (P10.7b ölçümü sürüyor).
- **P10.7b2c düzeltme turu 1 (15.11.2026; `planlama/d158/F10k-kontrol.md`, `F10k-gunluk.md` § Düzeltme turu 1): yalnız kuyruk, uygulama
  yok:**
  - Kesim boyunun rehber kartında gösterilmesi: tıklama kartı bugün yalnız "çizim yolu ~N mm (kesim boyu değil)" yazıyor; kayıttaki boy
    (`boy` ya da `boy_tahmin`, "tahmin" etiketiyle) karta ayrı iş olarak eklenecek.
  - Talimat metnindeki boy ifadeleriyle kayıttaki boyların karşılaştırması: E3a kontrol listesinde "D24V50F5 → Pi USB-C yaklaşık 10 cm"
    (K03), kayıtta `boy_tahmin` 200 mm; hangisi doğru bilinmiyor, ikisi de değiştirilmedi. Bütün adımlarda benzer ifadeler taranmalı.
  - Kontrolün öbür kaçan bozmaları (F10k-kontrol "Kaçanlar" 2, 3, 7): I01'de SDA / SCL'nin kayıtta tutarlı takası (damar adı pin rolüne
    bağlanmıyor: "SDA" adlı damarın pini `I2C_SDA` olmalı); bağlantı tablosu başlığındaki "madde N" atfı sınanmıyor; yöntemi "sabit"
    olan kaydın `boy_tahmin`'inin şema boyuyla ezilmesi yalnız görünüm tazeliğinde düşüyor.
  - N02 boy payı: şema yolu 553 mm, `boy_tahmin` 600 mm (pay 47 mm); simetriği N01'in tahmini 800 mm. **Ahmet'e: sipariş** (N02'yi N01
    boyunda almak daha güvenli; karar Ahmet'in, kayıt değişmedi).
  - Gösterim şeması notu kuralı (`rehber_kablo.sema_not_denetle`) yalnız taramasız yeni kaynakları (taban, kafa_ici) kapsıyor. Eski
    kaynaklardan `kafa_ici_qled` (H01, U04, K04; E4) ve `yollar`'ın E4 / F3 şemalarının (U01, K05, U05) adımında not yok; K2'deki not
    ("Göğüs ekranı, hub ve ses yolları gösterim şemasıdır") başka biçimde. Not eklemek talimat metni işi; kural sonra genişletilir.
  - E4'ün gösterim şeması notunda (C01, AU1, AU2) "parça sayısına girmez" ifadesi yok (E3a'ya eklendi; E4 bu turun kapsamında değildi).
  - **Uygulandı (düzeltme turu 1 eki, orkestratör kararı):** tıklama kartında kol içi bölümün sayısı ("~N mm") bölüm uzunluğu:
    kayıttaki boy (S02–S08 `gereken_mm`) değil, kesim boyu da değil. Etiket artık "bölüm uzunluğu ~N mm (kesim boyu değil)"
    (app.js `semaSec` kol dalı; kilit `sema_boy_etiketi_denetle`, bozmalar b85, b86). Ayrıntı `F10k-gunluk.md` "Düzeltme turu 1".
  - U06 "ESP32 USB" şemasının yeniden çizimi (FreeCAD koşusuyla; yukarıdaki madde) yapılınca K2 kablo listesindeki "taban ucu yanlış
    yerde" cümlesi, kural kilidi (`ZORUNLU_ALAN`) ve dört bozması da birlikte kaldırılır. → 19.11 P10.7b2i: yapıldı (cümle,
    `ZORUNLU_ALAN` ve dört bozma kalktı; yerine K1 17.11 `ZORUNLU` + üç bozma; F10r-gunluk § 2).
- **P10.7b2i bağımsız kontrolünden açık iş (19.11.2026; `planlama/d158/F10r-kontrol.md` § 1; kapanışta D1, D2 düzeltildi, D3 notlara
  işlendi; montajda zarar yok):**
  - D3: `tasarim/freecad/lale158/kafa-yerlesim/uygulama-olcum.json` `kablo_listesi["ESP32 USB"]` hâlâ 971 / 1360 (FreeCAD
    `uygulama_olc.py` yazar). Bir sonraki `uygulama_olc` koşusuyla 1.129 / 1.560'a yenilenmeli, sonra `uygulama_rapor.py` ile
    `uygulama-notu.md` yeniden üretilmeli (`:110`'daki "→ 19.11 P10.7b2i" eki o zaman kaynaktan gelen değerle yer değiştirir).
  - D4: `rehber_kablo.py` `GEO_ISTISNA` için "kullanılmıyor" denetimi yok (`SEMA_GEO_ISTISNA`'da var). Yol istisnasız da geometri
    sınamasından geçiyorsa "GEO_ISTISNA n: kullanılmıyor" hatası; bozması `CAD_KIRP[9]` dururken `GEO_ISTISNA[9]` geri eklensin.
  - D5: U06'nın hangi porta takıldığı geometrik olarak kilitli değil (şema ucu ESP32'nin −x ucuna taşınınca şema geometrisi geçiyor,
    yalnız `sema_boy` yakalıyor). `SEMA_GEO`'ya port düzeyinde uç: `ESP32 USB` son noktası `ESP_PORT`'a ≤ 5 mm.
  - D6: rehber K2 "Önerilen boylar" (ESP32 USB 1.560) ve `elektrik.md` kaynağa yalnız onay kaydıyla bağlı. Sayılar yer tutucuyla
    (`{boy.U06}` benzeri) kablo kaydından basılsın; bir sonraki `lale158_kontrol` koşusunda sessizce eskimesin.
  - D7 (kozmetik, onay kaydını yeniden yenilemeyi gerektirdiği için bu pakette yapılmadı): `rehber_kablo.py` onay girdisi "son 3 kesim
    yön (0.0, 1.0, 1.0) ≤ 143.921" normalize edilmemiş yön yazıyor; `cad_kirp_metin(n)` ile "(0, 0.7071, 0.7071) · p ≤ 143.92" yazılsın,
    onay kaydı bir kez yenilensin.
  - B1: ESP32 DevKit'in taşıyıcıdaki yönü (USB ucu +x, WROOM −x) rehberde hiçbir adımda açık yazılı değil; 30 pinli kart 180° ters de
    girer. B6a / K1'de "USB ucu önden bakınca sağda (+x)" cümlesi ve kilidi eklensin. Ayrıca 17.11'deki "(yukarısı K2'de, direk arka
    yüzü)" ile iki cümle sonraki "Yukarısı K2'de." tekrarı (kozmetik).
  - Kapanışta gözle (F10r-gunluk § 8): K1 alt adım 17.11 karesinde U06 çizilmiyor (şema 32.4'te; karedeki tek uç etiketi "1 PCA9685",
    P03), oysa 17.11 metni micro USB fişini ESP32 portuna taktırıyor. 32.4'ün geniş karesinde de port ucu seçilemiyor. 17.11'e U06'nın
    taban kısmı (`sema_ok` / uç etiketi "ESP32 micro USB") ya da port yakın karesi eklensin.
  - → 19.11 P10.7b2k (`F10u-gunluk.md` § C): **D4 yapıldı** (`geometri_denetle` kullanılmayan `GEO_ISTISNA`'yı hata sayar; bozma
    b99), **D5 yapıldı** (`u06_port_denetle`: `ESP_PORT` ESP32 DevKit kutusunun +x yüzünde, şema son noktası port ağzının 2,5 mm önünde;
    bozma b103), **D7 yapıldı** (onay girdisi `cad_kirp_metin` ile; onay kaydı yenilendi), **B1 yapıldı** (B6a'da DevKit yönü cümlesi
    + kontrol satırı + `ZORUNLU`; "Yukarısı K2'de." tekrarı kalktı). **Açık:** D3 (`uygulama_olc` FreeCAD koşusu birleşmeden sonra;
    tarif), D6 (`{boy.U06}` yer tutucusu; rehber_deger'e yeni tür, bu pakette yapılmadı), 17.11 karesinde U06 (üretim ister).
  - → 19.11 P10.7b2k düzeltme turu 1 (`F10u-kontrol.md` 4, 7): B6a ters takılmanın sonucu "porta ulaşmaz" değil, F1'deki ilk enerjide
    5 V'un bir GPIO pinine gelmesi; F1'de enerjiden önce yön bakışı (kontrol maddesi + `ZORUNLU`). **Açık:** `u06_port_denetle` 180°
    dönmüş DevKit'i yakalamaz (analizdeki DevKit kutusu taşıyıcıya simetrik, x 54…107; yön yalnız `taban_lib.esp_local`'da, FreeCAD
    ister). Ucuz kilit yok; ileride analiz JSON'una WROOM / port alt kutusu yazılırsa sınanır (CAD işi).
  - → 19.11 P10.8b: **180° kapandı** (`u06_yon_denetle`, `planlama/d158/P108b-gunluk.md` § 3; bozma b104–b106). Bilinen sınır: taşma
    izi 1 mm, DevKit ≈ 0,6 mm kayarsa yanlış alarm (güvenli yanda). **D6 rehber tarafı kapandı** (`{boy.<kimlik>}`, P108b § 6;
    `elektrik.md` açık). **17.11'de U06** uç etiketiyle kapandı (P108b § 5; çizgi açık, aşağıda).
  - → 19.11 07:50 düzeltme turu 2: **D3 hâlâ açık.** `uygulama-olcum.json` 09.11 tarihli (ESP32 USB 971 / 1.360), `lale158-kontrol.json`
    07:49 (08:00'den önce; F10x'in `lale158_kontrol` / `uygulama_olc` → `uygulama_rapor` koşusu bekleniyor). Kayıt ve notlar değişmedi;
    koşudan sonra 1.129 / 1.560 ile tutarlılık bakılır.
  - → 19.11 düzeltme turu 3: **D3 KAPANDI.** F10x adım 0 (`planlama/d158/F10x-gunluk.md` § 1): `uygulama-olcum.json` 07:56'da yenilendi,
    `kablo_listesi["ESP32 USB"]` 1.129 / 1.560; `lale158-kontrol.json` aynı. `uygulama-notu.md` ESP32 USB satırı ve
    `kablo-kurali-notu.md` yeni değere çekildi. `uygulama_rapor.py` F10x'te `uygulama_metin.py:58` IndexError ile düştü (HEAD'de de;
    "Gogus bandi" hoparlör ön halkasının en yakın beşinde yok): `_yak_tr` ile giderildi, ama yeniden üretilen not başka satırları
    da değiştirdiği için (aşağıda) yazılmadı, yalnız ESP32 satırı elle güncellendi.
  - **Açık (düzeltme turu 3'te bulundu, düzeltilmedi):** `uygulama_rapor.py` yeniden koşunca not (1) kafa kütlesi 1.570,8 → 1.542,7 g,
    toplam 25.910,6 → 26.120,6 g, tilt payı 3,64 → 3,78, ızgara payı 1,517 → 1,519 (F10w montajı: beklenen yönde ama D3 dışı), (2) 12 V
    satırı "tabandan, boyundan geçmez" elle düzeltmesini kaybedip "(boyundan) … Değişmedi" yazıyor (üreticide eski metin), (3) "Listede
    olmayan 6 kalem" başlığı dört kalem sayıyor ve L USB-A dirseği hâlâ anıyor. Not kapanışta üreticisi düzeltilip yeniden üretilmeli.
    → 19.11 P10.8c: **kapandı** (`P108c-gunluk.md` § 5, § 12.1). Üretici düzeltildi: 12 V satırı; liste dışı kalem (3; L USB-A dirsek
    14.11 kararıyla çıktı); omuz anlatısı `carpisma-sonuc.json`'a bağlı (`tek_kosu`). `uygulama-notu.md` ve `rapor.html` birlikte yeniden
    üretildi.

**P10.7b2j / b2k kapanışından açık iş (19.11, `planlama/d158/F10y-gunluk.md`)**
  - ~~F9b GEÇMEZ (163 hata): tasarım demosu b2j öncesi sayılarla~~ → 19.11 kararla çözüldü: `tasarim/cad/demo_uret.py` ile yeniden
    üretildi (17 sayı anahtarı: kütle 25,84 kg, parça 1.225, GLB düğüm 1.238, baskı 74 …), CAD commit'inde; F9b yeniden 0 (F10y § 8).
  - ~~Engelleyici: `rehber_sira` E4 ters sıra negatif kontrolü~~ → 19.11 kararla çözüldü (F10y § 5): (b) E4 ters sıra beklentisi
    "yalnız +x açık" (değer sınanıyor), F10c gerekçesi ve E4 metni yumuşatıldı ("bu sırayla takmak kolaydır"); (a) yeni negatif
    kontrol: E4 PAM8403 kafa kapandıktan sonra +x kapalı (sağ arka kabuğa 24 mm derinlik, 1.812 ışın), eşi masada +x açık.
  - **Açık (c):** CAD'de dikey dikiş bindirmesinin sırayı gerçekten zorlayıp zorlamadığını ölçmek (dikiş ölçümü). Rehber artık sırayı
    yalnız öneri olarak veriyor.
    → P10.8d (20.11, `d2c6776`): ölçüldü (B-rep, yalnız iki kabuk): x −16…0 yarım bindirme (sol dış, sağ iç katman, 1,25 + 1,25 mm).
    Sıra zorlanmıyor; sol önceyse sağ yalnız +x'ten girer (−z kapalı), sağ önceyse sol −x / −z'den. **Kapandı;** "önce sağ" kolaylık
    önerisi olarak kalır.
  - `rehber_denetim --kaynak` yeni CAD ad / kodlarını görmedi (kaynakta ASCII 0, veride 10): kaynak modu CAD adlarını üretimden önceki
    veriden okuyor. Yeni modelden gelen kelimeler ancak FreeCAD üretiminden sonra yakalanıyor (bu kez `TR_EK`'e 9 kelime eklendi).
    → 19.11 P10.8b: **kapandı** (`cad_kaynak_metinleri`, FCStd'den üretimin adıyla; P108b § 4, § 14.2). Malzeme adları açık (aşağıda).
  - Kare okunurluğu: 17.1 ve 17.6 19.11'de düzeldi (odak + ön-üst kamera + Gövde direği saydam; F10y § 6). Açık: 17.4 ve 32.1'de
    saplama sırası bu ölçekte seçilemiyor; 17.10'da yol 11 / 12'nin kesikten geçişi ayırt edilemiyor (veri doğru, 2a hata 0).
    → 19.11 P10.8b: 17.4 (kamera, odak, saydam direk) ve 17.10 (önden-üstten kamera) kaynakta değişti, tam üretimde gözle bakıldı
    (P108b § 5 ve Kapanış). **32.1 açık** (aşağıda). → 21.11: 32.1 P10.8e'de kapandı (aşağıda). 17.10: yol 11 / 12 artık CAD'de de
    kesikten geçiyor (P10.8d), ama kare geçişi hâlâ göstermiyor (`P108e-kontrol.md` B3): açık, bilgi.
    → 21.11 P10.8f (`f4870bf`): **17.4 ve 17.10 kapandı.** 17.4'te dokuz saplamada A1–A4 / Y1–Y5 yazısı (parça etiketi, iki kipte
    9 / 9; lejantta anlamı), 17.10'da katın kenar çizgisiyle yarık ve içine giren hatlar karede (`P108f-gunluk.md` § 3–§ 4,
    `P108f-kontrol.md` § 3).
  - `kafa-yerlesim/rapor.html` HEAD hâlinde (ESP32 USB 971 / 1.360, ses kartı satırları); `uygulama-notu.md` yalnız ESP32 satırı elle
    güncel, ses kartı satırları (217 / 270, 3,5 mm → PAM, Pi 2) eski. Üretici düzeltilip ikisi birlikte yeniden üretilmeli (yukarıdaki
    açık iş).

**P10.8a kupon dosyalarından açık iş (19.11, `planlama/d158/P108a-gunluk.md`, `P108a-kontrol.md`; karar değil, iş)**
  - **M7 D / E onarımı:** `tasarim/freecad/test/m7_kuponlari.py`'nin D / E bölümü Y2a'dan beri koşmuyor (`arayuz.DIRSEK["tup_uc_y"]`
    −140 → −170; betikteki `Y_KAPAK` −148 sabit, "width of box too small"). D1 / D2 / E STL'leri 15.10 koşusundan (commit `6bb1eff`).
    Bölüm bugünkü dirseğe uyarlanmalı, D1'in FCStd doğrulaması yeniden koşulmalı, kupon D1 / D2 / E Parti 0'dan önce yeniden üretilmeli
    ya da bilerek eski hâliyle basılmalı. Uyarı baskı listesinde ve `F4c-partiler.md`'de (`F4c-partiler.py` `m7_eski_uyari`; tam koşu
    `yalniz_c` alanını silince kendiliğinden kalkar). Denetim: `py -3 tasarim/freecad/test/kupon_tazelik.py` (P10.8c'den beri istisna yok; her fark ESKİ).
    → 19.11 P10.8c: **kapandı** (`P108c-gunluk.md` § 3, § 12.3). D1 / D2 güncel dirsekten yeniden üretildi; E'nin STL'si 15.10 baytında,
    geometri güncel. Baskı listesi ve F4c yeni kütlelerle yenilendi, eski uyarı kalktı.
  - **K55 rehber metni (O1):** rehberde K55 a cümlesi "dilini orta bandın (göğüs bandının) arkasına sok" geometriye ters. Dil alttaki
    bandın iç yarısı; üstteki bandın alt kenarı dış yarıdır (dudak) ve dilin dışından geçer. Cümle F1 (adım 33 grup 2 / 4, etek ön), F3
    (adım 35 grup 0 / 1, göğüs), çerçeve (adım 35 grup 4) ve F4 (adım 36 grup 0 / 1, omuz) metinlerinde var (terslik göğüs | orta dikişinde ölçüldü, `bant-kuponu.json` yan hat; öbür bantlarda aynı kalıp, tek tek
    bakılmadı). Ayrıca F3 göğüs bandı sağı için
    "+x'ten getir" diyor; ölçümde +x yolunda orta bantla 1–159 mm ortak hacim var, +y'de 1–13 mm (F10d § 11.5; kupon diliminde +x 1–160,
    `bant-kuponu.json` `inis_x`). Ters dil cümlesi kupon sonucunu beklemeden bir sonraki rehber üretimli pakette düzeltilmeli. Önerilen
    metin: "alt kenarı alttaki bandın dilinin dışından geçir". Yol cümlesi (+x / +y) kupon sonucuyla yazılır (`test/README.md` K55 karar
    ağacı). Kupon geçerse F3 / F4 takma metni kupondaki yola göre yeniden yazılır; geçmezse K55 b.
    → 19.11 P10.8b: ters dil cümlesi ve "kuponda denenir" iddiaları kalktı, yollar ölçümden (K55 notu, P108b § 2, § 13, § 14).
  - **Etek ön kuponu (O2):** rehber F1 (adım 33 grup 2 / 4) "kuponda bu bant ayrıca, somun takılıyken denenir" diyor; kupon yok. Engel
    2 mm alüminyum L etek braketindeki M3 perçin somunu (+z'de 1–7 mm, F10d § 11.5). `bant_kuponu.py` kalıbıyla çıkmıyor: braketin basılı
    eşi yok, perçin somunu PETG'ye alüminyumdaki gibi oturmaz, bant için iki bacaklı yol (F10d-K1 c) de ölçülmedi. Yeni tasarım işi: etek ön
    sağ bandının z +105 boss dilimi + braket ayağı (gerçek alüminyum braket ya da ölçülü eş) + yol ölçümü.
  - **K55 çıkarım notu:** bant kuponu yalnız orta–göğüs dikişinin sağ yarısını dener (+y ve +x). Sol yarı (F10d: sol göğüs bandı +y'de sağ
    bantla da 1–19 mm), x = 0 dikişi, etek ön, omuz ve çerçeve için yazılacak sonuç "sağ yarı kuponundan çıkarım"dır, deneme değildir.
    Rehberdeki "baskı kuponunda denenir" sözü bu bantlarda ancak bu anlamda doğru; rehber düzeltmesinde (yukarıda) birlikte ele alınmalı.
  - **Ahmet'e sorular (satın alma ve sıra; karar açılmadı):** (1) yanak kuponunun sol ölçümü için bir 625ZZ ile Rhino M3 / M5 insertler
    Parti 0 gününe yetişir mi (K29 / K31 / K43 alımları)? (2) bant kuponu (≈ 1,5 sa, 51 g PETG) Parti 0 ile mi basılsın, yoksa modelde
    önde 6,8 mm, ön-yan köşede 7,8 mm girişim göründüğü için doğrudan K55 b'ye mi geçilsin?

**P10.8b rehber açıklarından (19.11, `planlama/d158/P108b-gunluk.md`, `P108b-kontrol.md`; karar değil, iş)**
  - **Kapandı:** K55 rehber metni (K55 notu); ESP32 180° yön denetimi (`u06_yon_denetle`); `--kaynak` CAD adları (üretimin adıyla,
    FCStd'den); 17.4 / 17.10 kamerası ve 17.11 U06 uç etiketi; D6 rehber tarafı (`{boy.<kimlik>}`). Tam üretim ve zincir: günlüğün
    "Kapanış" bölümü.
  - **32.1 karesi:** yol 5 / 7'nin anahtarlı 1'den çıkışı seçilemiyor; üç bakış denendi, değiştirilmedi (P108b § 5). Sahibine sorulacak.
    → 21.11 P10.8e (`1db7a9c`): **kapandı.** Beş bakış denendi; seçilen tabana arkadan-üstten bakıyor: baranın saplamaları, yolun
    baradan ve direğe çıkışı karede, omuz uçları kadraj dışı (`UC_ORTULU`; `P108e-gunluk.md` § 5, `P108e-kontrol.md` § 5). Soru gerekmedi.
  - **17.11'de U06 çizgisi:** karede yalnız uç etiketi ("ESP32"); çizginin kendisi `app.js`'e adım ötesi şema özelliği ister (U06'nın
    şeması 32.4'te; P108b § 5, karar 5).
    → 21.11 P10.8e (`1db7a9c`): **kapandı.** Adım ötesi şema (`sema_on`): 17.11'de U06'nın taban bölümü çiziliyor (`P108e-gunluk.md` § 5).
  - **Ölçülmeyen yollar:** göğüs bandı sol 16 mm yanal yolu (metin yalnız 24 mm diyor; 24 B-rep ile serbest); F2 ve etek arka dikişleri
    (metinlerinde dil cümlesi yok) (P108b § 9, § 13.3).
  - **`--kaynak` CAD malzeme adlarını görmüyor:** `cad_kaynak_metinleri` yalnız etiket / kod; üretimde `malzeme` de görünür
    (P108b-kontrol D5).
  - **ESP32 yön denetiminin bilinen sınırı:** `u06_yon_denetle` taşma izi 1 mm; DevKit taşıyıcıda ≈ 0,6 mm kayarsa "okunamıyor" HATA
    verir (yanlış alarm, güvenli yanda; ters kart kaçmaz) (P108b § 13.5).
  - **`elektrik.md` önerilen boyları kayda bağlı değil:** rehber K2 artık `kablolar.json`'dan (`{boy.<kimlik>}`), `elektrik.md`'deki
    aynı sayılar elle (P108b § 6, § 9).
  - **Yeni bulgu, yanlış standart numarası:** üretilmiş rehberde "Çerçeve cıvatası M3x6 ISO 7381" … "ISO 7387" (7 ad) ve "Yaka cıvatası
    M3x6 ISO 7381" görünüyor; doğrusu ISO 7380. FreeCAD aynı etiketi ikinci kez alınca sondaki sayıyı artırmış, `kopya_eki_sil` yalnız
    "0NN" ekini tanıyor; `montaj-analiz.json`'da ad doğru. Düzeltme yeri CAD etiketi ya da `kopya_eki_sil` (P108b § 14.2).
    → 19.11 P10.8c: **kapandı** (`P108c-gunluk.md` § 2, § 12.5; `kopya_eki_sil` → `artirma_eki_sil`, `--kaynak` standart / artırma
    denetimi; CAD etiketi ve `robot-montaj.step` etiketi değişmedi).

**P10.8c kapanışından açık iş (19.11, `planlama/d158/P108c-gunluk.md`, `P108c-kontrol.md`; karar değil, iş)**
  - `kafa-yerlesim/uygulama-ivme.json` 09.11 koşusundan. Not kütleyi 26.120,6 g diyor; güncel montajla 26.235,1 g (fark 114,5 g).
    Devrilme payları yeni montajla hesaplanmadı. `uygulama_ivme.py` (FreeCAD, `montaj/moduller`) yeniden koşulmalı, sonra
    `uygulama_rapor.py` (`P108c-gunluk.md` § 12.1).
    → 21.11: **kapandı.** `uygulama_ivme.py` P10.8d kontrolünde yeniden koşuldu (ızgara 1,519 → 1,523; `P108d-kontrol.md` § 3); not ve
    rapor P10.8e'de yeniden üretildi (kütle 26.276,1 g, parça 1.251; `P108e-gunluk.md` § 6).
  - `planlama/d158/F4c-rapor.html` hiçbir betikle üretilmiyor ve Parti 0 sayıları P10.8c'den önceki (D1 40,9–87,9 g, D2 41,4–86,2 g,
    toplam 257,4–420,0 g). Tarihli eski görüntü diye bırakılsın ya da başına 'eski görüntü; güncel: baski-listesi.md /
    F4c-partiler.md' satırı eklensin.
  - `m7_kuponlari.py`'de satır içi sabitler kaldı. `dirsek_parcalar.py`'de de satır içi oldukları için okunamıyorlar; liste
    `P108c-gunluk.md` § 12.5'te. Koruma: D1 ↔ FCStd hacim karşılaştırması.

**P10.8d / P10.8e kapanışından açık iş (21.11, `d2c6776` / `1db7a9c`; `planlama/d158/P108d-gunluk.md` § 7, `P108e-gunluk.md` § 11,
`P108e-kontrol.md` § 7–§ 8; karar değil, iş)**
  - **CAD paketine devir:** CAD kablo yolu 6 (`taban_parcalar.py` YOL[5]) yalnız boyun → kafa bölümünü çiziyor, güç panelindeki dağıtım
    kartı C'ye inmiyor. Rehber S09 / S10'un kart yanını `GEO_YAN_ELLE` ile "elle bakıldı" taşıyor; yol çizilince kayıt HATA verir ve
    kaldırılır.
  - **Kartlar gelince:** acil stop düğüm kartı ve dağıtım kartı C'nin gerçek ölçüsü, zarfı, kütlesi ve burç / vida boyu (bugün TAHMİN;
    üst vidanın boyu kart kalınlığına bağlı, `P108e-kontrol.md` B1). Burç adedi K67'de.
  - **Rehber:** acil stop düğüm kartı B5a karesinde etiketsiz, yalnız metindeki yer tarifiyle seçiliyor; öneri B5a'ya `odak` / ad etiketi
    (B2). B5a etkileşimli kipte kart C etiketi koyu temada siyah sigorta kutusunun üstünde düşük karşıtlıklı (B4, bilgi). 17.10'da yol
    11 / 12'nin kesikten geçişi kareden seçilmiyor, dayanak P10.8d ölçümü (B3, bilgi).
    → 21.11 P10.8f (`f4870bf`): **B2 ve B3 kapandı** (B5a'da "Acil stop düğüm kartı" yazısı kartın üstünde, iki kipte; 17.10 yukarıda,
    P10.7b2j / b2k bölümü; `P108f-gunluk.md` § 3, § 5, `P108f-kontrol.md` § 3). B4 (koyu tema) açık, bilgi; koyu temada bakılmadı.
  - **Kablo tablosu:** `kablolar.json` S09 / S10 `boy_tahmin` hâlâ "dağıtım kartı C → XL4016 C vekil" ile hesaplı; kart artık modelde
    (B5; kablolar paketinin işi).
  - **Bilgi (P10.8d § 7, HEAD'de de aynı, Referans tüpler taramaya girmez):** yol 12'nin rehberde kırpılan eski bölümü ve yol 6 / 8
    boyun plakası, pan servosu, servo yuvası, göğüs VESA taşıyıcısının içinden; yol 3 / 4 / 5 / 7 köşe bağlantısına ve omuz yuvasına
    giriyor; yol 4 akü kayışına 0,89 mm. `taban-montaj.FCStd` 1,45 → 1,31 MB, nedeni incelenmedi. Rehber üretim logunda "G4.4 / G4.5
    sema_yalniz değişti" satırı P10.8e'nin değil, incelenmedi (`P108e-gunluk.md` § 8).
  - **`pre-push` kancası (F10y § 10'dan, kuyruğa ilk kez):** STEP koordinatı istisnası 21.11'de yapıldı (`P108d-gunluk.md` § 16).
    Gömülü `data:image` base64 verisinde rastlantısal eşleşme için istisna açık.

**P10.8f kapanışından açık iş (21.11, `f4870bf`; `planlama/d158/P108f-gunluk.md` § 11–§ 12, `P108f-kontrol.md` § 10; karar değil, iş)**
  - **Kapandı:** `sonuc-rapor.html` yeniden üretildi (`F9c-dogrula` 60 → 0; `F9c-uret.py` K67'yi tanımıyordu, denetim değişmedi);
    17.10 katın kenar çizgisi; 17.4 saplama numaraları; B5a acil stop düğüm kartı yazısı (yukarıdaki iki bölümde işaretli).
  - **Saplama numarası 17.1 ve 17.5'te yok:** iki panel de saplama numarası veriyor (numaralama kuralı B5a metninde), karede numara
    yazısı yok. `rehber_metin.py` `PARCA_ETIKET`'e konum eklemek (17.4 kalıbı) ve rehber üretimi (`P108f-gunluk.md` § 12).
    → 22.11 P10.8g (`8d6a7c7`): **kapandı** (17.1 ve 17.5'te 9 / 9, iki kipte; `P108g-gunluk.md` § 2, `P108g-kontrol.md` § 3 madde 1;
    17.5'in okunurluk sınırı aşağıdaki P10.8g bölümünde).
  - **Basılı lejantta şema notu yok:** 17.11'deki adım ötesi şema (`sema_on`, P10.8e) notunu etkileşimli lejant yazıyor, basılı sayfa
    lejantı (`rehber/yazdir.html`) yazmıyor (`P108f-gunluk.md` § 12).
    → 22.11 P10.8g (`8d6a7c7`): **kapandı** (PDF s. 26'da; `P108g-kontrol.md` § 3 madde 2).
  - **PDF'te etiket yazısı çok küçük:** yazdırma karesi PDF'te 73–76 mm genişlikte; 14 px yazı ≈ 0,86 mm, yani ≈ 2,4 pt (uç numaraları
    da aynı ölçekte). 300 dpi'de okunuyor, kâğıtta çok küçük; rehber aracı işi (`P108f-kontrol.md` § 10 N3).
    → 22.11 P10.8g (`8d6a7c7`): **parça etiketi için kapandı** (47 px; PDF'te em 8,14 / 8,43 pt, B'nin bağımsız ölçümünde büyük harf
    5,73–6,00 pt; `P108g-kontrol.md` § 3 madde 3). Uç numaraları ve kare şeritleri açık (aşağıdaki P10.8g bölümünde).
  - **F9c sayfası kendi commit'ini taşıyamaz (yapısal):** sayfayı içeren her commit'ten sonra `F9c-dogrula` en az 3 hata verir (commit
    sayısı, eşleşmeyen commit, konu öneki bu pakette olan commit hücrede yok); bir sonraki yenilemede kapanır. Kayıt eşitlemesi
    sayfayı aynı commit'te yeniden üretmezse daha fazla (`641bc6c`: +35). Denetimde muafiyet yok, bilerek eklenmedi
    (`P108f-gunluk.md` § 2, § 12; `P108f-kontrol.md` § 8).
    → 22.11 P10.8g (`8d6a7c7`): kayıttaki TAHMİN ölçülenle düzeltildi (`f4870bf` ve `94cd024` sonrası 3); **açık, karar: K68**
    (denetimin tanımı değişmeden çözülmüyor; öneri S1, `P108g-gunluk.md` § 5).
  - **`P108f-etiket-olc.py` alt adımsız karelerde başka çekimi ölçüyor:** araç (F10d uç etiketi ölçümü gibi) DevTools çekimini
    (`cekim=1`) ölçer; alt adımlı karede (17.4) bu çekim teslim edilen kareyle aynı, alt adımsız karede (B5a) teslim edilen kare üretimin
    `--screenshot` çekimi, kadrajı farklı. B5a'nın teslim edilen iki karesi yalnız gözle doğrulandı (`P108f-kontrol.md` § 10 N4).
    → 22.11 P10.8g (`8d6a7c7`): **`P108f-etiket-olc.py` için kapandı** (teslim karesini çekip karşılaştırıyor, 8 / 8 çekimde fark 0;
    B'nin bozma sınaması 1 px yazı farkını yakaladı; `P108g-kontrol.md` § 3 madde 5). F10d tarafı açık (aşağıda).

**P10.8g kapanışından açık iş (22.11, `8d6a7c7`; `planlama/d158/P108g-gunluk.md` § 10, § 12, `P108g-kontrol.md` § 4, § 8, § 11; karar değil, iş)**
  - **Kapandı:** 17.1 / 17.5 saplama numaraları, basılı 17.11 şema notu, PDF'te parça etiketi yazısı, `P108f-etiket-olc.py` teslim karesi
    (yukarıdaki P10.8f bölümünde işaretli). F9c'nin yapısal 3 hatası karar oldu: K68.
  - **(orta) 17.5 basılı karesi dokuz saplamayı tek başına ayırt ettirmiyor:** yazılar okunuyor (≈ 8,4 pt), ama saplama kümesi kâğıtta
    ≈ 10 × 6 mm; 9 yazının 6'sında etiket noktası başka bir yazının kutusuna kendi kutusundan daha yakın; Y3'ün çizgisi uç 3 dairesinin
    altından geçiyor. B'nin hükmü (göz + ölçü, gerçek montajcıyla sınanmadı): eşleme güvenilir değil; 17.1, 17.4 ve etkileşimli rehberle
    birlikte kullanılabilir. Öneri (rehber kararı): 17.5'e saplamalara odaklı ikinci kare / kamera ya da basılı sayfada "saplamalar için
    17.1 / 17.4 karesine bak" notu (`P108g-kontrol.md` § 4 K1).
  - **(orta) Büyük etiket kutusu saplamanın kendisini örtüyor:** 17.1'de A2, A3; 17.4'te A2, A3, Y2 (17.4'teki A3, G09 / G11'in takıldığı
    saplama). Yerleşimin "kusur" sayımı (`app.js` `kusur()`) yazının parçayı örtmesini ve parça etiketi çizgisinin uç etiketi dairesi /
    çizgisiyle kesişmesini saymıyor (17.5'te Y3 çizgisi uç 3 dairesinden geçiyor, ölçülen kusur 0); "kusur 0" kalite kanıtı değil
    (`P108g-kontrol.md` § 4 K2, K3).
  - **Uç numaraları ve kare şeritleri basılı sayfada küçük:** uç etiketi numaraları ≈ 2,3–2,4 pt (13 px), kare başlık ve lejant şeritleri
    ≈ 2,5 pt (anlamları karenin altında 8,1 pt; daha düşük öncelik). P10.8g'nin madde 3'ü yalnız parça etiketini kapsadı
    (`P108g-gunluk.md` § 10, `P108g-kontrol.md` § 8).
  - **(düşük) `P108g-yazi-pt.py` geçme ölçütü ayarı okuyor ve zincirde değil:** "em" sütunu çizilen glifi değil `app.js` `ETK.F` = 47 px
    ayarını ölçekle çarpıyor (gerçek ölçü koyu piksel yüksekliği sütunu). 47 px bugünkü en dar kareye (73,3 mm) bağlı; yazdırma yerleşimi
    değişirse 8 pt'nin altına düşmeyi zincirde yakalayan adım yok; zincire alınması önerildi (`P108g-kontrol.md` § 4 K5, K6).
  - **(düşük) F10d alt adımsız kareleri teslim edilenden farklı çekimle ölçüyor:** alt adımı olmayan adımların teslim karesi sayfa
    1182 × 624'te yüklenip 1200 × 720'ye büyütülerek çekiliyor; F10d uç etiketi ölçümü bu kareleri DevTools'ta doğrudan 1200 × 720 açıyor
    (P10.8g madde 5'teki sorunun F10d tarafı; `P108g-gunluk.md` § 10, `P108f-kontrol.md` § 10 N4).
  - **Bilgi:** etkileşimli kip 360 px telefonda 17.4 ve 17.5'te radyal yerleşim seçiyor; 17.5'te Y4 / Y5 kutusunu uç çizgisi ve dairesi
    kısmen örtüyor (aynı tür örtüşme HEAD'de 17.4 telefonda da vardı; `P108g-kontrol.md` § 4 K4).
  - **Not:** `pre-push` kancasındaki gömülü `data:image` istisnası ve kancanın depoda izlenmemesi yukarıdaki P10.8d / P10.8e bölümündeki
    gibi açık; P10.8g dokunmadı.
  - **Bakılmadı (B, `P108g-kontrol.md` § 11; A, `P108g-gunluk.md` § 12):** koyu tema; gerçek yazıcı çıktısı (PDF 100 / 300 dpi
    görüntüsüyle bakıldı); 17.5'in yeterliliği gerçek bir montajcıyla sınanmadı.

**Y0s (sahte ESP32 simülasyonu) kapanışından açık iş (22.11, `0f469f4`; `planlama/d158/Y0s-gunluk.md` § 3, § 11, `Y0s-kontrol.md` § 9
ve "Yeniden kontrol", `kod/SIMULASYON.md`; karar değil, iş)**
  - **Kararlar K69–K74'te** (teker izi, sonar güvenliği, bağımlı servo sınırı, arka sonar, engel yakınında dönüş / dar açı, sürünme).
  - **Plan ↔ firmware çelişkileri Ç1–Ç11 plan belgelerinde düzeltilmedi:** yalnız `Y0s-gunluk.md` § 3'te kayıt (ör. Ç1
    `yazilim-plani.md` taslak protokolü `t` ↔ firmware 0.5.0 `k`; Ç2 ön şarj 300 ↔ 500 ms; Ç4 bekçi tetiği `sur`; Ç7 100 ↔ 50 Hz).
    Simülasyon 0.5.0'ı izliyor; `yazilim-plani.md` "Seri protokol (ilk taslak)" tablosu eskimiş.
  - **TAHMİN parametreler parça ve ölçümle doğrulanacak** (`kod/ortak/robot_parametreleri.json` `durum: TAHMIN`): enkoder 1980 tik / tur,
    teker azami hızı 0,39 m/s, sonar menzili 0,02–4 m ve ±15° koni (yankı modeli: 7 ışın, 60°'den eğik ışın yankısız), akü 13,1 V
    (sabit), bara dolma 150 ms, jest süresi 2 s.
  - **Modellenmeyenler:** motor dinamiği ve gecikmesi, teker kayması, yük / eğim / rampa fiziği, pil deşarjı, sensör gürültüsü,
    BTS akım arızası (`is_sol` / `is_sag`) ve öbürleri (`kod/SIMULASYON.md` "Modellenmeyenler"); robot bir kutunun tamamen içine
    konursa (`konum_ayarla`) çarpışma görülmüyor (`Y0s-gunluk.md` § 11 C7).
  - **B'nin üç küçük notu (engellemez, `Y0s-kontrol.md` "Yeniden kontrol"):** Y1 `test_gorunum.test_yalniz_ayni_koken` ≈ 21 koşuda bir
    kez düştü (hakemsiz B12 koşusunda; 3 + 6 + 12 tekrarda tekrarlanmadı; gerçek soket ve zamanlamaya bağlı, ara sıra düşen test olabilir);
    Y2 `test_e` 0,426'yı elle yazıyor (`firmware_iz_genisligi_m` okunmalı) ve adı "gerçekte 355" diyor, ölçülen 358,3 / 363,3 (aynı
    "≈ 355°" `kod/SIMULASYON.md` (e)'de de geçiyor); Y3 `harita.py` `_icinde` `d == 0` için tam eşitlik kullanıyor (`_EPS` değil).
  - **Gerçek kart geldiğinde:** `kod/pi/lale_pi/tasima.py` `SeriTasima` yer tutucu (yazılacak); operatör adımı isteyen 4 test (mantar ×2,
    ana anahtar, kablo) için gerçek kart `Ortam`'ı yazılmadı; simülasyon `lale-duzeltme`'de, firmware `origin/main`'de (birleştirme
    zaten Ahmet'in bekleyen kararı, `main`'e birleştirme onayı).
  - **Bakılmadı (B, `Y0s-kontrol.md` § 9):** gerçek ESP32 / derleme (kart yok); `test_harita.py` ve `test_tcp_duman.py` satır satır değil,
    yalnız iç duruma erişim açısından; `PROTOKOL.md`'nin tamamı (üretici `--denetle` testi geçiyor); `jest_verisi.h` kare verileri;
    ArduinoJson 7'nin hoşgörü davranışı (F10, F11) belgeden değil bilgiden, kartta denenmeli; > 60° yankısız eğik duvara canlı
    yaklaşma; rehber üretim zinciri ve çakışma taraması (koşulmadı).
  - **Bakılmadı (B, "Yeniden kontrol"):** `gorunum.html` diff'i satır satır okunmadı, yalnız canlı davranışı denendi; `SIMULASYON.md`
    tasarım bölümü göz gezdirildi; 8 yeni bozmanın 5'i (B10, B11, B14, B15, B18) yalnız hakemli koşuldu; gerçek kart yok.

**Y0f (fizik simülasyonu, MuJoCo) kapanışından açık iş (22.11, `0ed416f`; `planlama/d158/Y0f-gunluk.md` § 3, § 10, `Y0f-kontrol.md` § 7,
§ 9, § 10, `kod/SIMULASYON.md` "Fizik simülasyonu (Y0f)"; karar değil, iş)**
  - **Kararlar K75–K80'de** (yerinde dönüş, rampada tutma, bekçi duruşu, acil stop kayması, kapalı çevrim, sonar kuralı ve rampa).
  - **Ölçülmesi gereken üç parametre:** motor durma torku (depoda iki kaynak: 21 ve 9 kg·cm; Ç-f3, `planlama/adim3/elektrik.md` uyarısı),
    zemin sürtünmesi µ, dişli kutusu geri sürülme sürtünmesi. Dönüş, rampa ve acil stop sonuçları bunlara bağlı; ölçülünce fizik
    koşusu yeniden (`kod/fizik/fizik_parametreleri.json`).
  - **Ç-f1 ad eşlemesi şüpheli:** `protokol.json` `sag_omuz → r_s1`; model robotun kendi çerçevesinde (`sag_*` = CAD "Sol", K65'e uygun),
    `eklem_sinirlari.json` `r_s1` CAD adını izliyor. Sayıları etkilemiyor (sınırlar ve `bagimli` iki yanda aynı); B'ye göre bu paketten
    önce de vardı. K65 § 3 eşlemesiyle kapatılmalı (`Y0f-kontrol.md` § 2).
  - **Bilgi, sağlam sonuçlar:** statik devrilme el hesabı ileri 20,6°, geri 18,5° (fizik 20,7 / 18,6°), yana 25,2° (fizik teker dış
    kenarı geometrisiyle; fizik 25,3°, taban-analiz teker merkeziyle 22,5°); model kütlesi 26.276 g ve AM CAD ile aynı (fark ≤ 0,05 mm);
    rampaya 15°'ye dek çıkılıyor, 20°'de geri devrilme (çıkış durma torkuna bağlı; duyarlılık `Y0f-olcum/olcum.md`).
  - **Bağımsız kontrol edilmeyenler (B, `Y0f-kontrol.md` § 9):** `cad_cikar.py`'nin FreeCAD'den yeniden çıkarımı (FreeCAD koşulmadı;
    grup ataletleri parça düzeyinde doğrulanmadı, yalnız mertebe); `carpisma_denetim.py` ve kol zarf taraması; sonar ışın modeli ve
    "sonar açıkken 15° rampa / 40 mm eşik engel" bulgusu (yalnız A'nın sayısı okundu); dinamik kol salınımı; rampa sahnesinde pencereden
    sürüş; gerçek klavyeyle F12.
  - **Bağımsız kontrol edilmeyenler (B, § 10.7):** `fren.bekci_duyarlilik` ve `fren.acil_stop_araligi` yeni ölçüm kodu satır satır
    okunmadı; pencere yeniden açılmadı; `olcum.md` (K9) bakılmadı; payların fiziksel bir gerileme (ör. fren torku yarıya) karşısında
    denenmesi yapılmadı, yalnız sayılarla akıl yürütüldü. Ek: F10 / F12 tuşları gerçek klavyeyle denenmedi (B'nin pencere denemesi
    sentetik tuş olaylarıyla, `Y0f-kontrol.md` § 5).
  - **Fizikte de modellenmeyenler:** lastik esnekliği ve temas yaması, akım sınırı ve motor endüktansı, akü gerilim düşümü (13,1 V sabit),
    dişli boşluğu, servo iç dinamiği, esnek parçalar, sensör gürültüsü, IMU; çarpışma ilkel şekillerle (`kod/SIMULASYON.md` "Fizikte de
    modellenmeyenler").
  - **Fizik bağımlılığı:** MuJoCo 4.0.1, Python 3.14, depo dışı sanal ortam (`%LOCALAPPDATA%\lale-sim-venv`); kurulum adımları
    `kod/SIMULASYON.md` "Fizik simülasyonu (Y0f)" bölümünde (`py -3.14 -m venv …`, `pip install -r kod\fizik\gereksinimler.txt`).
    mujoco yokken fizik testleri "atlandı" der.
  - **B'nin düşük önemli notları (`Y0f-kontrol.md` § 7):** K8 hakem 1e-4 m/s kırpması arka uçta (belgede yazılı); K9 `olcum.md`
    6.004 satırlık JSON dökümü, okunur özet değil; `dur_fren_yolu` payı +5 mm (ölçülen fazlalık 0,1 mm), engel değil (§ 10.2).
  - **Y0f eki (23.11; 3B pencere kumandası, hareket hâlinde dönüş, dönüş varyantları; `Y0f-gunluk.md` § 12–13, `Y0f-kontrol.md` § 11):**
    karar K75'in güncellemesinde. İş:
    - Lastiğin viraj sertliği ölçülmedi ve modelde yok (Coulomb temas): hareket hâlinde dönüşte model kötümser.
    - Çatallı (dönen) sarhoş teker ve arkada sarhoş teker modellenmedi; V4 bilyalı teker modeli.
    - 3B pencere acil stop basılıyken firmware'in reddettiği `sur`u göstermiyor (küçük kullanım eksiği, `Y0f-kontrol.md` § 11.5).
    - Eski pencere `sur.v`'yi 0,39'a bölüp gönderiyordu (düzeltildi); ölçümleri etkilemedi, yalnız `Y0f-gunluk.md` § 7'deki pencere
      gözlemlerinde gönderilen hız yazılandan büyüktü.
    - **B'nin bakmadıkları (§ 11.7):** pencerede Enter (kol pozu) ve Shift+6–9 denenmedi; `gorunum3b.py`'nin kumanda dışı yeni kısımları
      satır satır okunmadı; `olcum_donus_hareket.py` yeniden koşulmadı (md5 ve sayılar okundu); V3 / V4 yan eğim ve yanal itme
      sayıları, kolon dolaşma süreleri ve 20 tekrarlı manevra yeniden üretilmedi; gerçek klavyeyle (insan eli) deneme B tarafından
      yapılmadı (Ahmet'in elle denemesi A'nın günlüğünde).
  - **Y0f ikinci eki (23.11; K75 omni yönü: öneri firmware modeli, enkoder arızası koruması, ONERI varyantları, pencere düzeltmeleri;
    `Y0f-gunluk.md` § 15–16, `Y0f-kontrol.md` § 12–13):** karar K75'te. İş:
    - Göbek ile tekerin cıvata deseni uyumu (satıcıya sorulacak).
    - Motor mil boyu ve D kesimi (CAD'deki 15 mm tahmin).
    - Standart teker siparişi verildi mi (verildiyse iki teker artar, verilmediyse listeden düşer).
    - CAD, `maliyet.json` ve rehber omniye göre güncellenmedi. → **CAD'e işlendi** (23.11, `omni-gunluk.md`); `maliyet.json` ve rehber açık.
    - Depoda iki tutarsızlık: omni merkezinin içeri kayması `arayuz.py` ile `taban_lib.py` arasında farklı; rehberde teker ekseni
      ±178, CAD'de 216. → ilki kapandı (tek değer `arayuz.OMNI_X`, `bc006c9`); rehber ±178 açık.
    - `enk_ariza` telemetri alanı (protokol önerisi, protokol değiştirilmedi).
    - Katman 1'in 500 ms içindeki çıkış sınırı için test.
    - Enkoder kilidinin kullanıcıya görünmesi.
    - PI kapalı derlemenin 0.5.0 ile ikili karşılaştırması (bugün yalnız koddan okundu).
    - Pi tarafında dönüşü erken durdurma (aşma ≈ 5°).
  - **Y0f üçüncü eki (23.11; makaralı omni modeli, arka enkoder düzeltmesi, web demosunda omni; `Y0f-gunluk.md` § 18–19,
    `Y0f-kontrol.md` § 14):** karar K75'te, rampa sorusu K80'de. İş:
    - İki parametre dosyasının (`kod/fizik/omni_teker.json`, `tasarim/cad/omni-teker.json`) tek kaynakta birleştirilmesi (CAD adımı).
    - Teker merkezi kararı: 14,5 mm içeri mi (fizik modeli), lastikle aynı mı (demo); CAD içinde de `arayuz.py` ile `taban_lib.py` çelişiyor.
      → CAD 14,5 mm içeri (kaplin oturma düzleminin sonucu, 201,5), çelişki kapandı; demo hâlâ 216 (dokunulmadı).
    - 12 mm altıgen kaplin ile 6 mm delikli göbek uyuşmazlığı (demoda kaplin göbeğe ≈ 1 mm giriyor; adaptör tasarımı yok).
      → CAD'de PETG adaptör (altıgen yuva kaplini 25,5 mm kavrar); Nexus göbeği alınmaz.
    - CAD omniye göre güncellenmedi (Ahmet'in onayını bekliyor). → **CAD'e işlendi** (23.11, `omni-gunluk.md`).
    - Efe notundaki (`ONERI-donus.md`) tek teker kilidi sayısı (w 0,97 → 0,73) ön enkoderle ölçüldü, arka enkoderle yeniden
      ölçülmedi (notta işaretli). Notun enkoder cümleleri öneri dalında A'nın yerel commit'i `95b7066` ile arkaya göre güncellendi
      (push yok; bu kapanışta dala dokunulmadı).
    - `elektrik.md` ≈ 204 "ön enkoderler" cümlesi 495 ile çelişiyor.
    - **B'nin bakmadıkları (§ 14.9):** demoda parça tıklama ve `?teker=lastik`; kaplinin göbeğe girme ölçüsü; makara çapı ve kapsül
      eşik taraması, titreşim ve hız tablosu yeniden üretilmedi; 9 kg·cm 15° rampa kilitleri; `omni-makara.json` yeniden üretimi;
      gerçek teker ve karta yükleme. Rampa teşhisi de bağımsız kontrol edilmedi.
