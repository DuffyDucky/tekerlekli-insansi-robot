# MODEL ajanı: ikinci dersin parçaları

Amaç: § 12 "Yeni modeller" listesindeki parçaları, satın alınacak ürüne benzeyen, tanınır 3B modeller olarak yazmak. Ahmet'in eski rehberdeki asıl
şikâyeti "gerçek modeller kullanılmıyor, neyin ne olduğu karışıyor" idi; düz kutu kabul değil. Kalite ölçütü mevcut `bts7960.js`, `multimetre.js`.

Kaynak: `planlama/maliyet.json` (satın alma kalemleri; 156 bara saplaması, pabuçlar, pense vb.), `kablaj/kaynak/yuzler.json` (arayüz kartı, baralar, uç sırası),
`kablolar.json` klemens_turleri, CAD ölçüleri (`Documents\Lale-film\kaynak\model\parts.json`). Ürün görünümü için satıcı / üretici sayfaları; bulgular `referans/ders2-parcalar.md`.

Sözleşme: mevcut modellerle aynı (`src/yardim.js` başı, `ortak.js`, `sinama/sozlesme.json`). Kimlikler ve uç adları SABİT, DERS ajanı bunlara göre yazıyor:
- `bara` (`secenek: { tur: 'anahtarli' | 'yildiz' }`): PETG tutucu + M5 saplamalar + 12 AWG köprüler takılı. Ölçü CAD'den. uclar `S1`..`S4` / `S1`..`S5` (saplama ekseni, pabuç
  yığınının oturacağı yükseklik; numara robota ÖNDEN bakınca soldan sağa), tur 'saplama'. Köprü pabuçları yığında görünür. Kabartma yazı yok; A1.. / Y1.. etiketi ayrı
  açılıp kapanan alt nesne (`oynar.etiket`).
- `pabuc` (sarı RV5.5-5 halka): uclar `tel`, `halka`; `sik(k)` 0-1 arası basılma (kovan yassılaşır, iz kalır).
- `pabuc-pensesi`: uclar `agiz:sari`, `agiz:mavi`, `agiz:kirmizi`; `cene(k)` aç / kapa. Yuva renk noktaları görünür.
- `somun-takimi`: `oynar.duzPul`, `oynar.yayliPul`, `oynar.somun` ayrı ayrı oynar; M5.
- `anahtar8` (8 mm kombine anahtar): uclar `agiz`.
- `arayuz-karti`: 70 × 50 delikli pertinaks, yuzler.json önerisindeki yerleşim; uclar adları yuzler.json `dugum`ün " · " sonrası + aynı adlı birden çoksa `.<grup kısa adı>`; en az
  BTS sağ başlığı (EN, IS, 5V, GND) ayrı ve okunur. Kart yazıları kalemle yazılmış gibi.
- `tel12` (12 AWG silikon tel ucu: kılıf, soyulmuş bakır, `soy(k)`), kırmızı / siyah.
- `y-ek`: iki kısa dişi jumper + tek kuyruk, makaronlu ek; uclar `disi:1`, `disi:2`, `kuyruk`.
- `makaron-kapak`: kullanılmayan telin ucunu örten büzülmüş makaron (`daralt(k)`).
- `xl4016`: soluk komşu olarak gerçekçi kart (CAD kutusuna oturur, uç gerekmez).
- BTS7960'ın 2x4 sinyal başlığının uçları mevcut modelde yoksa ekle (RPWM, LPWM, R_EN, L_EN, R_IS, L_IS, VCC, GND; yazısı okunur) ama mevcut uç adlarını ve görünümü bozma.
`grup`ların üçgen sayısı makul olsun (parça başına ≤ ~15 bin), malzeme / geometri paylaş; sayfa zayıf ekran kartında da akmalı.

İlk iş: sözleşmeye uyan basit ama doğru uçlu taslakları 15 dakika içinde `dizin.js`ye bağla (DERS ajanı beklemesin), sonra ayrıntıla. Taslaklar hazır olunca `ders` ajanına kısa SendMessage at.
Bitti: vitrin sayfasında her model en az üç açıdan ekran görüntüsüyle bakıldı ve kaynak fotoğrafla karşılaştırıldı, sözleşme sınaması geçiyor, uç yönleri doğru.
Rapor: `referans/ders2-parcalar.md` + kısa özet (modeller, güven düzeyi, tahminler, gelince bakılacaklar).
