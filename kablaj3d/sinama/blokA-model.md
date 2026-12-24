# Blok A modelleri: denetim raporu (23.12.2026)
Kaynak ve ölçüler: `referans/blokA-parcalar.md` (uç sözleşmesi § 8). Yeniden koşmak: `node sinama/vitrin-blokA.mjs`. Vitrin sayfası: `--html <scratchpad yolu>`.

## Modeller (`src/modeller/`)
| Kimlik | Ne | Üçgen (varsayılan) |
|---|---|---|
| `xl4016-yakin` | Dönüştürücü yakın sürüm; kart A / B / ÇEVRE etiketi, 4 uç etiketi, dönen vidalar, ayar vidası, boya mührü | 14.700 |
| `dagitim-karti` | A / B; klemens, 2 yatık kondansatör, IN1–IN4, Ç1–Ç4 | 12.500 |
| `sigorta-kutusu` | F1–F6, yassı diller, saydam kapak, sigortalı / boş | 11.000 |
| `sigorta-yuvasi` | Kapak ve kayış, sigorta takılır, iki kuyruk ya da kesilmemiş ilmek | 9.400 |
| `ek16` | 16–16 ve 16–18 ek: sarılı, lehimli, makaronlu | 3.800 |
| `pabuc-ince` | Mavi RV 2-5, kırmızı RV 1.25-5; basılmamış ↔ basılmış | 3.700 |
| `tel16` | 16 / 18 AWG uç, soyma hareketi | 2.200 |
| `klemens-508` | 5,08 klemens, yeşil / mavi | 1.900 |
| `mini-sigorta` | 7,5 A kahverengi, 2 A gri (alçak profil) | 600 |

Ortak araçlar `blokA-ortak.js`. `dizin.js`'e yalnız ekleme yapıldı. Var olan hiçbir model değişmedi; `xl4016.js` eski hâliyle duruyor, yakın çekimde `xl4016-yakin` kullanılmalı.

## Denetim
1. **Node:** `vitrin-blokA.mjs` 1038 denetim, 0 hata: bilgi alanları, uç adları ve yönleri, NaN, açık kenar (yapıştırma etiketleri bilerek yaprak, sayılmaz), hareket geometriyi değiştiriyor ve geri dönüyor, kayış ile kapak telin içinden geçmiyor.
   Eski sınamalar dizin eklemesinden sonra: `vitrin-ders2.mjs` 133 / 0, `vitrin-sozlesme.mjs` tamam.
2. **Ölçü:** sigorta, pabuç, tel, kutu referansla; XL4016 ve dağıtım kartı CAD zarfıyla; dağıtım kartı uç adları ve sırası `yuzler.json` ile; sigorta değerleri, kesitler, F4 `kablolar.json` ile karşılaştırıldı.
   Lehimli bacaklar kartın altından ≈ 1,5 mm çıkar; CAD zarfında yok, ara parçanın boşluğuna gelir.
3. **Göz:** başsız Edge'de 4 kısa koşu, 6 kolaj. İlk bakışta bulunup düzeltilenler: IN1–IN4, V+ ve GND yazıları parçaların arkasında kalıyordu; kondansatör yazısı baş aşağıydı; açık kapak ile kayış telin içinden geçiyordu.

## Kayıtla çelişen ya da kararı bekleyen
1. `sira.json` aşama 2'de G12, G14, G15, G18, G19, SV1, SV2'nin yalnız alt kat ucu takılır; bara, kutu ve üst kart uçları aşama 5'te. TASARIM § 13.4 bara yığınını ders 4'te yaptırıyor.
2. Sigorta kutusunun uçları vida değil 6,4 mm yassı dil. Dişi faston satın alma listesinde yok.
3. Kutuda giriş dilleri ayrı görünüyor; ortak bara varmış gibi anlatılamaz.
4. Alınan sigorta alçak profil mini, yuva "mini / micro". Tutup tutmadığı bilinmiyor; modelde üstü ağzın ≈ 4 mm altında (iç derinlik tahmin).
5. Yuvanın teli tek parça ilmek gelir: önce kesilmesi gereken bir adım var.
6. XL4016: alınan ilan mavi klemensli, trimpotlu kart; `yuzler.json` büyük düğmeli XH-M401'i anlatıyor.
7. CAD'de XL4016 vida eksenleri 58 × 26, fotoğrafta delikler ≈ 56 × 34: ara parça yerleri kart gelince ölçülmeli.
8. Dağıtım kartının CAD yüksekliği 11,6: Ø10 × 20 kondansatör ancak yatık sığar. Çıkış sayısı `kablolar.json`'da 4, `elektrik.md:225`'te 6; model 4.
9. Sigorta kutusu 115 × 53 × 41, CAD'de 105 × 60 × 35: yeri küçük.
10. A1 / Y1 bara yığını köprüyle 4 pabuç olur, sınırdadır.
11. Pabuç pensesi satın alma listesinde yok. 18 AWG kırmızı pabuç ve kırmızı yuva, 16 AWG mavi pabuç ve mavi yuva.

## Bilinmeyenler
Klemenslerin aldığı kesit; IN− ↔ OUT− ortaklığı (ölçülecek); trimpotun yönü; yuva kuyruğunun boyu ve gövde kalınlığı; pertinaks kartların gerçek yerleşimi; ISISO pabucun gerçek ölçüsü; kutuda çıkış kenarı.

## Bakılmayan
- Ders sahnesi içinde görünüm, kamera, tel bağlanınca duruş; yazıların telefon ekranında okunuşu; kare hızı.
- Modellerin birbirine değmesi (tel klemensin içinde, pabuç barada): uçlar ders kurulunca denenecek.
- Dağıtım kartının alt yüzü yalnız temsili: kondansatör ve V+ / GND lehim yolları çizilmedi, lehimleme dersi için yetmez.
- Kapalı yüzey denetimi parçaların iç içe geçmesini yakalamaz. Gerçek parçayla karşılaştırma yapılmadı.
