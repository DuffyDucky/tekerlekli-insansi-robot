# Blok B modelleri (ders 5, 6, 7) · 24.12.2026
Kaynak: `referans/blokB-gercekler.md` (BG), tarif `blokB-arac/model-tarif.md`. Denetim: `node sinama/vitrin-blokB.mjs`; kolaj sayfası: `--html <scratchpad yolu>`. Ders 1–4'ün modelleri: `node sinama/blokB-arac/model-izi.mjs` (53 iz; "yaz" argümanı kaydı ezer, kullanma).
Birim mm; önden bakış +Z, sağ +X. Kart ucunun `yon`'u takılma yönüdür (dik pin: 0, −1, 0). `altY`: kartın alt yüzü.

## Modeller (`MODELLER['<kimlik>'].yap(null, null, seçenek)`)
| Kimlik | Seçenek (varsayılan) | Uçlar | Hareket / işlev | Güven | Üçgen |
|---|---|---|---|---|---|
| `tezgah-kaynagi` | v '12.00', a '0.500', acik false, isik null, fisler true | `+` `-` (fişli tel ucu), `soket:+ / - / toprak`, `dugme:V / A / cikis`, `gosterge:V / A`, `isik:CV / CC` | `yaz(v, a)`, `isik('CV' / 'CC' / null)`, `cikis(bool)`, `dugmeCevir('V' / 'A', tur)` | tahmin | 7.800 |
| `kiskac` | renk 'kirmizi' / 'siyah', tel (tutulan çap), k (0 kapalı, 1 açık), kablo 12 | `uc` (−Z), `tel` (+Z) | `ac(k)`, `tut(cap)` | yaygın düzen | 2.100 |
| `pc817-modulu` | jumper [true, true], led [false, false] | `IN1` `G.IN1` `IN2` `G.IN2` / `V1` `G.V1` `V2` `G.V2`, `vida:<uç>`, `led:1 / 2`, `jumper:1 / 2` | `led(n, bool)`, `klemensAyar(uç, sıkılık 0–1, tur)` | satıcı | 11.600 |
| `diyot` | tur '1N4007' / '1N5819', bacak 'duz' / 'bukuk' | `A` `K` (bant, +X), `olc:A` `olc:K`, `bant` | | satıcı | 400–1.000 |
| `bc337` | boy 13 | `C` `B` `E` (düz yüz önde, soldan sağa), `olc:*`, `yazi` | | satıcı | 580 |
| `direnc` | deger '270' '2k2' '4k7' '5k1' '6k8' '10k' '18k' '47k' (varsayılan '10k'), halka 4 / 5, bacak | `1` `2` | dönüşte `deger`, `halkalar` | satıcı | 760–1.040 |
| `boya` | parca 'sise' / 'firca', renk | `agiz`, `tut` | `kapakAc(0–1)` | yaygın düzen | 920 |
| `parca-kutusu` | etiketler ['1N4007', '1N5819'], goz, derin, yuk | `goz:1`, `goz:2` … | | yaygın düzen | 660 |
| `plaket` | | `ust`, `alt`, `ada:1`, `ada:2` | `delik(i, j, yuz)`, `delikVar(i, j)` | satıcı | 1.300 |
| `baslik` | n 3, tur 'erkek' (beyaz) / 'disi', renk 'siyah' | `pin:n`, `bacak:n` | | satıcı | n × 92 |
| `kondansator-2200` | bacak 'duz' (uzun bacak +) / 'bukuk' | `+`, `-`, `serit` | | satıcı | 900–1.300 |
| `bara-tel` | tur 'duz' / 'V+' / 'GND' (dağıtım kartına göre bükülmüş), renk, boy 62 | `bas`, `son`, `orta` (yalnız düz) | | tahmin | 800–1.400 |
| `lehim-noktasi` | tur 'iyi' / 'soguk' / 'kopru' / 'yok', ada, bacak, erime 0–1 | `ada`, `komsu` (+X 2,54), `tepe` | `durum(tur)`, `erit(0–1)` | yaygın düzen | 700–1.630 |
| `kart-mengenesi` | en 70, derin 50, yuz 'ust' / 'alt' | `kart`, `topuz` | `cevir(0–1)`, `kartKoy(grup, altY)`, `oynar.tutucu` | yaygın düzen | 2.200 |
| `yan-keski` | k 1 (açık) | `uc` (kesilen bacak Z'de), `tut` | `kes(0 kapalı – 1 açık)` | yaygın düzen | 1.800 |
| `kafa-giris-karti`, `acil-stop-dugumu`, `on-sarj-karti`, `dagitim-c-karti` | | `giriş +12V`, `çıkış 1 GND` … / `+ 1` … `+ 4` / `giriş` `çıkış` `bobin +` `bobin −` / `V+` `GND` `pan sinyal girişi` `pan sinyal` `pan V+` `pan GND`, `tilt …` | yalnız tanımak için | tahmin | 5.000–7.600 |
| `pca9685` | sagBaslik false, sagLehim, kanalEtiket false | sol: `GND` `OE` `SCL` `SDA` `VCC` `V+` (yatık, takılma +X); sağ: aynı ad + `.sag` (dik; başlık yoksa `acik: false`); `delik:<ad>`, `ada:<ad>` (sağ sıra); `K0 PWM` … `K15 GND`; `klemens V+ / GND` | `sagTak(bool, lehimli bacak)` | satıcı | 12.200 |
| `bno055` | plaket true, baslik true, lehim, etiketli | `VIN` `GND` `SCL\Rx` `SDA\Tx` `ADD` `INT` `BOOT` `REST` (tek ters bölü), `ada:<ad>`, `yer:baslik`, `delik:1 / 2`, `ok` | `baslikTak(bool, lehimli bacak)` | satıcı | 6.400 |
| `kat-plakasi` | burc true | `yer:arayuz / dagitim-a / dagitim-b / pca / bno / esp`, `kesik` | | yaygın düzen | 4.700 |

## Var olan modellere eklenen seçenekler (hepsi varsayılanda kapalı)
- `esp32-tasiyici`: `gnd5: true` → `GND.5` pini; `usbYazi: true` → "USB ▸" bandı; ESP32'siz hâli `esp: false` (zaten vardı).
- `xl4016-yakin`: `altYazi: true` → alt yüzde OUT− / OUT+ / IN− / IN+ ve temsili lehimler. Alttan bakınca OUT solda, IN sağda: kart sayfa gibi (Z ekseninde) çevrilirse düz okunur. Trimpot zaten dönüyordu: `ayarCevir(tur)`, saat yönü.
- `dagitim-karti`, `arayuz-karti`: `yapim: true` (aşağıda).

## Yapım aşamalı kartlar
`yap(null, null, { kart: 'A' / 'B', yapim: true, ayri, takili, altDetay })` (`kart` yalnız dağıtımda)
- `ayri`: `'hepsi'` ya da kimlik listesi; yalnız bunlar tek tek oynar. Elle yapılacakları yaz: çizim çağrısı azalır (dağıtım 19 ↔ 63, arayüz 21 ↔ 133). `takili: false`: ayrı parçalar başta yok.
- İşlevler: `tak(id, bool)`, `lehimle(id, n / true)`, `ters(id, bool)` (yerinde 180°), `hepsi(bool)`, `etiketli(bool)` (kâğıt etiketli / boş üst yüz). `devre` ve `parcalar` (ad, değer, bacak sayısı; dirençte `is`) dönüşte. `tak(id)` lehimi açmaz, `lehimle` ayrıca çağrılır.
- Hareketli: `oynar['parca:ID']` (`userData.ev` yerindeki konum), `oynar['lehim:ID']`, `oynar['yol:DÜĞÜM']`. Uçlar: `yer:ID`, alt yüzde `ada:ID.bacak` (kablo başlığında damar adı: `ada:S01.1`, `ada:X01.14`). Varsayılan modelin bütün uç adları da durur.
- **Dağıtım kimlikleri:** BAS1–BAS4, IN1–IN4, KL1, `BARA+`, `BARA-`, C1, C2, yol:SINYAL1–4, yol:V+, yol:GND. Kondansatör uçları `ada:C1.+` ve `ada:C1.−` (gerçek eksi işareti, U+2212); bara kimliğinde kısa çizgi.
- **Arayüz kimlikleri:** R1–R16 (BG § 2.2 numaraları), C1, Q1, Q2, D1, KL1, KL2, B01, B02, Q01, Q02, Q03, X01, G07, A06. Sağ sonar bölücüsü R2 (4,7k) ve R3 (10k). Q1 / Q2 transistör, Q01–Q03 sonar kablosudur.
- `altDetay: false`: alt yüzün teli ve lehimi çizilmez. Arayüz 22.600 → 14.400 üçgen: **ders 7'de bunu kullan.** Ders 6'da alt yüz gerekir, kart tek başına 15 bin sınırını aşar (varsayılan arayüz kartı da 18.900).
- Vida dönmesi yalnız dağıtımda (`klemensAyar`). Arayüz kartının klemensi varsayılanda da dönmüyordu.

**Varsayılandan farklar:** arayüzde D1 (1N5819) eklendi, X01'in `5V` etiketi `→VIN` oldu; direnç ve transistörler en yakın deliğe oturdu (≤ 3,3 mm; varsayılanda bacaklar ızgarada değil). D1 etiket şeridinin kenarına biner, `→33`, `→13`, `GND` yazılarının başı kısmen örtülür. Dağıtımda V+ barasında iki ek lehim var (kondansatör inişi). Kablo uçlarının hepsi aynı yerde (0,00 mm).

## Denetim (24.12)
- `vitrin-blokB.mjs`: 2457 denetim geçti, 0 hata (bilgi alanları, uçlar ve yönleri, NaN, açık kenar, hacim, üçgen sınırı, hareket ve geri dönüş, direnç halkaları, pin sıraları).
- Devre: dağıtım A ve B 6'şar düğüm / 24'er uç, arayüz 21 düğüm / 80 uç; BG § 2.2 JSON ile fazla 0, eksik 0. Bir delikte iki bacak yok, iki düğümün teli aynı delikten geçmiyor.
- Kat: DXF'teki 28 çember = modeldeki 28 delik (±0,02); kartların vida delikleri kat deliklerine ±0,3 oturuyor.
- Ders 1–4: 53 model izi 0 fark; başsız Edge'de eski ve yeni kodla 106 görüntü bire bir aynı. Blok B modelleri aynı sayfada önce kurulursa bazı görüntülerde 1–3 piksel oynuyor (üst üste binen kenarların çizim sırası; eski modeller arasında da var).
- Eski sınamalar: vitrin-blokA 1038 / 0, vitrin-ders2 133 / 0, vitrin-sozlesme tamam, mantik 18.656 / 0, kalip 399 / 0, harita 812 / 0, ariza geçti.
- Göz: kolajlar fotoğraflarla karşılaştırıldı. Düzeltilenler: BNO055 arka yazılarının yönü, PCA pin adlarını örten direnç kutusu ve klemens vidası, XL4016 alt yazılarının yeri, soluk LED, altın halka, tellerin örttüğü kart etiketleri.

## Bilinmeyen / tahmin
- Tezgâh kaynağının ön yüzü (marka yok), kıskaç, yan keski, mengene, boya ve parça kutusu: alım listesinde yok, yaygın biçim.
- Bütün kart yerleşimleri öneri. Kafa giriş, acil stop, dağıtım C kart boyları ve taş direncin ölçüsü tahmin. XL4016 alt yüzündeki lehimlerin yeri temsili.
- PCA9685 kanal numarası fotoğrafta okunmuyor (`kanalEtiket` bizim kâğıt şeridimiz); klemensin eksi ucunda yazı görünmüyor. PCA alt yüzü ve pin yazıları tahmin.
- BNO055 pin sırası ve ölçüsü aynı görünen kartın belgesinden (tek kaynak). PC817 modülünün katta yeri yok.
- Direnç setinin ilanında iki fotoğraf var: bej dört halka ve mavi beş halka. Hangisi gelirse `halka` ile seçilir.
- `blokA-ortak.js` `gHortum`'un üçgenleri içe bakıyor (boruların iç yüzü çiziliyor). Onaylı görüntü değişmesin diye dokunulmadı; blok B kendi düzeltilmiş sürümünü kullanır (`blokB-ortak.js`).
