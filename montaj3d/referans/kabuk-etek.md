# Montaj 11 · Etek (F1): kabuk bantları, acil stop, ana anahtar

Derlendi 26.12.2026. Yalnız okuma: hiçbir bant basılmadı, hiçbir adım gerçek parçayla denenmedi.
İşaretler: **[C]** CAD ya da CAD analizi · **[K]** proje kaydı · **[S]** satıcı bilgisi · **[H]** bu dosyada yapılan hesap · **[Ö]** öneri (karar değil) · **[T]** tahmini.
Koordinat (mm): X sağ-sol, Y yukarı (yer = 0), Z ileri (yüz +Z). **"Sağ" = robota önden bakanın sağı = +X = robotun kendi solu** (`rehber-veri.json` `koordinat`).

Kısaltılan yollar: `rehber` = `rehber/veri/rehber-veri.json` · `arayuz` = `tasarim/freecad/arayuz.py` · `kp` = `tasarim/freecad/kabuk/kabuk_parcalar.py` · `analiz` = `tasarim/freecad/kabuk/kabuk-analiz.json` · `kablolar` = `planlama/adim3/kablolar.json` · `elektrik` = `planlama/adim3/elektrik.md` · `M6` = `planlama/adim4/M6-montaj-sirasi.md` · `kk` = `planlama/d158/karar-kuyrugu.md` · `F10d` / `F10e` = `planlama/d158/F10d-gunluk.md` / `F10e-gunluk.md` · `blok6` = `kablaj3d/sinama/blok6-elektrik-onerisi.md` · `blokC` = `kablaj3d/referans/blokC-gercekler.md`.
"glb" = `rehber/veri/robot.glb` köşe noktalarından okunan gerçek kutu (parça kimliğiyle).

## Önce bunu bil

1. **Sıra dilden gelir:** orta → ön sağ → ön dolgu → ön sol → arka sağ → arka dolgu → arka sol. Sağ ile sol bant arasında dolgu şeridi vardır; sol bant dolgudan önce takılırsa dolgunun dili arkasına giremez (§ 4).
2. **Rehberin kablo sırası ana anahtarda uygulanabilir görünmüyor:** rehber son bandı vidalayıp *sonra* dört ucu bağlatıyor. O anda etek kapalıdır, en yakın açıklık 56–60 mm uzaktadır (§ 5).
3. **Ön iki bant düz yoldan girmiyor (K55).** Geçici yol "10 mm önde yandan, sonra geri it ve hafif esnet"; kuponu hazır, basılmadı (§ 4).
4. **Gerçek ana anahtar CAD'dekinden büyük** (Ø58 × 73 ↔ 50 × 50 × 40), nasıl tutturulacağı kayıtta yok (§ 2, § 9).
5. **GİRİŞ saplaması anahtar OFF iken de canlıdır.** Geçici kutudaki yalıtkan kapağın etek altındaki karşılığı kayıtta yok (§ 5).

---

## 1. Kapsam ve ön koşul

**Kapsam:** F1 = 6 bant + 2 dolgu şeridi, acil stop, ana anahtar (`montaj3d/PLAN.md:108`, `rehber:14419`). Servis kapakları H1 ve H2 bu bölümde **takılmaz**, F5'te gelir (`PLAN.md:113` "Kapaklar deneme bittikten sonra").

### Sıradaki yeri

| Konu | Durum | Kaynak |
|---|---|---|
| Önce bitenler | Montaj 1–10; kablaj 1–14 ve 17 (ilk enerji) | `PLAN.md:119–122` |
| Yanında giden | Kablaj 15 (göğüs ve USB) | `PLAN.md:123`, `kablaj3d/src/dersler/dizin.js` `PLAN` |
| Sonra gelen | Montaj 12–13 (gövde, göğüs, omuz bantları) → 14–16 (kollar) → kablaj 18 → kapaklar | `PLAN.md:123` |

### Bölüme gelindiğinde

| Ne | Durum | Kaynak |
|---|---|---|
| 6 etek braketi (L, 2 mm Al) | **Takılı**, montaj 5'te: uzun ray üst kanalı, z −105 / 0 / +105, ayak x ±252'de. Ucundaki M3 perçin somun tezgâhta çakılmış | `montaj3d/referans/alt-kat.md:35`, `arayuz:461` |
| Sonarlar | **Takılı**, montaj 7'de. Burunları ön bandın deliklerinden dışarı çıkacak | `PLAN.md` bölüm tablosu; § 3 |
| Katlar, sürücüler, akü, röle, sigorta kutusu, boyun, kafa | Takılı | `PLAN.md` bölüm tablosu |
| Kollar | **Yok** (montaj 14–16) | `PLAN.md:111–113` |
| Gövde kabuğu | **Yok** (montaj 12) | `PLAN.md` bölüm tablosu |
| Acil stop | Geçici, kendi kutusunda, gövde dışında | `role-acil-stop.js:90`, `PLAN.md:122` |
| Ana anahtar | Geçici, vidalı kapaklı yalıtkan kutuda, gövde dışında | `ana-hat.js:99, 107` |
| Bantların ısıl gömmeleri | **Hazırlıkta basılmış** olmalı: 30 adet M3 | `rehber:14821, 14927, 14984`; sayım § 2 |

Geçici tahta önerisi: ikisi bir tahtaya vidalansın (`montaj3d/gunluk.md:93`, Echo önerisi). Yapılıp yapılmadığı kayıtta yok.

### Enerji durumu: işe başlamadan [Ö]

Rehberde yalnız "Bağlarken akü ayrık (XT60 açık)" var (`rehber:14419`). İlk enerji artık bundan önce yapılmış olacağı için aşağıdaki sıra gerekir; dayanağı `role-acil-stop.js:108` (uyarı):

1. Şarj kablosunu çıkar.
2. Ana anahtarı OFF'a çevir, mantarı basılı bırak.
3. Akü fişini (XT60) robottan ayır. Ana sigortayı çıkar [Ö].
4. DC 20'de A3 ile Y3'ü, sonra servo dağıtım kartlarının + ve − ucunu ölç: hepsi 0.

- **Mantara basmak robotu gerilimsiz yapmaz**, yalnız barayı keser (`role-acil-stop.js:108`, `blokC:74`).
- Kablaj 17 daha yazılmadı: bittiğinde hangi sigortaların takılı kalacağı **kayıtta yok**.

### Ders bitince değişen

Acil stop arka sağ bandın, ana anahtar arka sol bandın üst plakasında. İki geçici kutu boşa çıkar. Etek 8 dikişte ve 6 brakette vidalı. H1 ve H2 delikleri açık. İkisi yeniden sınanmış (`PLAN.md:122`).

---

## 2. Parça listesi

### Bantlar

Hepsi PETG, duvar 3 mm (`arayuz:324`), basılmadı (☐, `planlama/baski-listesi.md:348–357`).

| # | Ad (CAD adı) | Kimlik | x | y | z | Ağırlık merkezi x / y / z | Kütle g | Baskı süresi sa |
|---|---|---|---|---|---|---|---|---|
| 1 | Etek orta sağ (`Etek orta sag`) | p0221 | 38…260 | 35…262 | −99,5…99,5 | 208 / 181 / 0 | 206,2 | 4,51 |
| 2 | Etek orta sol (`Etek orta sol`) | p0222 | −260…−38 | 35…262 | −99,5…99,5 | −208 / 181 / 0 | 206,2 | 4,51 |
| 3 | Etek ön sağ (`Etek on sag`) | p0223 | 26…260 | 35…262 | 87,5…262,5 | 166 / 168 / 207 | 354,2 | 7,75 |
| 4 | Etek dolgu şeridi ön (`Etek dolgu seridi on`) | p0226 | −50…38 | 35…262 | 70…262,5 | −3 / 198 / 212 | 102,2 | 2,24 |
| 5 | Etek ön sol (`Etek on sol`) | p0224 | −260…−38 | 35…262 | 87,5…262,5 | −169 / 169 / 206 | 345,3 | 7,55 |
| 6 | Etek arka sağ (`Etek arka sag`) | p0219 | 26…260 | 35…262 | −262,5…−87,5 | 167 / 166 / −209 | 348,3 | 7,62 |
| 7 | Etek dolgu şeridi arka (`Etek dolgu seridi arka`) | p0225 | −50…38 | 35…262 | −262,5…−70 | −4 / 189 / −214 | 93,3 | 2,04 |
| 8 | Etek arka sol (`Etek arka sol`) | p0220 | −260…−38 | 35…262 | −262,5…−87,5 | −170 / 168 / −206 | 344,7 | 7,54 |

Kaynak: kutu ve ağırlık merkezi glb **[C]**; kütle `tasarim/freecad/kabuk/kabuk-bom.csv:17–24` **[C]**; süre `baski-listesi.md:348–355`. `baski-listesi.md` kütlesi (ör. orta 216 g) biraz büyüktür: filament payı sayılır.
Toplam 8 parça: 206,2 × 2 + 354,2 + 345,3 + 348,3 + 344,7 + 102,2 + 93,3 = **2.000,4 g** [H]. Analizdeki 2.069,9 g (`analiz` `kutle_grup`) iki kapağı ve vidaları da içerir.

**Biçim** (`arayuz:442–445`) [C]: y 35'ten 140'a kadar dik duvar (x ±260, z ±262,5, köşe r 15). Sonra içeri yatar; y 262'de x ±188, z ±245, köşe r 60. Üst plakası vardır, altı açıktır. Üst plakanın ortasında kablo ve direk için x ±100, z ±70 açıklık durur (`arayuz:449`).

Sağ ve sol **tam ayna değildir**: ön sağ ve arka sağ, dil yüzünden 12 mm daha geniştir (x 26'dan başlar). Orta sağ ile orta sol eştir.

Bu bölümde takılmayan kapaklar: H1 p0227 (x ±56, z −234…−172, 23,1 g), H2 p0228 (x 84…140, z −165…−95, 13,0 g); y 262…265 (glb; `kabuk-bom.csv:25–26`).

### Bağlantı elemanları

| Ne | Tip | Adet | Yer | Kaynak |
|---|---|---|---|---|
| Bindirme vidası | M3×6 ISO 7380 (bombe baş, alyan 2) | **22** | Bant–bant dikişleri, dışarıdan | `rehber:14420`; `analiz` `vida_kontrol`; `kp:591, 630–635` |
| Braket vidası | M3×14 ISO 7380, alyan 2 | **6** | Bant → L braket, dışarıdan | `rehber:14420`; `arayuz:1041` |
| Perçin somun | M3, düz flanşlı; flanş Ø7 × 0,8, gövde Ø5 × 7, braket deliği Ø5,1 (ölçüler tahmini) | 6 | Brakette, montaj 5'ten hazır | `arayuz:1041`; `T12-percin-somun.md` |
| Isıl gömme | M3, Ø4,6 × 5,7; baskı deliği Ø4,0 | 30 | Bantların boss'larında, hazırlıktan | `arayuz:85–86` |
| Pul | **Yok** | 0 | Etek vidalarında pul kaydı yok. M6 pulları braket–ray içindir, montaj 5'te takıldı | `rehber` F1 bağlantıları |

30 ısıl gömmenin dağılımı (22 bindirme + 8 kapak) [H, `rehber` + `analiz`]:

| Orta sağ | Orta sol | Ön sağ | Ön dolgu | Ön sol | Arka sağ | Arka dolgu | Arka sol |
|---|---|---|---|---|---|---|---|
| 6 | 6 | 2 | 2 | **0** | 9 (3 bindirme + H1 2 + H2 4) | 3 | 2 (H1) |

M3×6 başı ile M3×14 başı aynıdır: Ø5,7 × 1,65 (`arayuz:465`). Karıştırma kolay, sonucu § 3'te.

### Acil stop

| Özellik | Değer | Kaynak |
|---|---|---|
| Yer | Arka sağ bandın üst plakası, x 117,4, z −200 | `arayuz:451`: (340/2 − 70) × 270/340 + 38 = 117,41 [H] |
| Delik | Ø22,4 (Emas B200E60'a göre) | `arayuz:451` |
| CAD'deki mantar (p1250) | Ø60; y 262…290 | glb; `arayuz:481` |
| CAD'deki kontak gövdesi (p1251) | 42 × 30, y 214…262 (plakanın 48 mm altına) | glb; `arayuz:478–480` |
| Alınacak ürün | NP2 BE102 NC metal acil stop, 10 A, IP40 | `planlama/maliyet.json:87`; `raporlar/kaynaklar/06-onayli-satici-A.md:21` |
| Tutturma | Kendi panel somunu; ölçüsü ve anahtar ağzı **kayıtta yok** | `rehber:14421` "ayrıca anahtar", `:14927` |
| Baş çapı ve kilitlenme | Satıcı sayfasında yok: **doğrulanmadı** | `06-onayli-satici-A.md:70`; `T12-percin-somun.md:39` |

### Ana anahtar (ASW-A01)

| Özellik | CAD | Satıcının ölçülü resmi | Kaynak |
|---|---|---|---|
| Yer | Arka sol üst plakanın altı, x −117,4, z −200 | — | `arayuz:690` |
| Gövde | 50 × 50 × 40 zarf [T]; y 216…256 | **Ø58**, toplam boy **73** | `arayuz:690, 781`; `blok6:38` |
| Saplama | yok | 3/8" (M10), Ø10, boy 22; iki tane | `blok6:37–38` |
| Plaka deliği | Ø30 [T] | — | `arayuz:1053–1054` |
| Düğme | Ø40 gösterim, y 262…284 | Kol biçimi ve çapı ölçülmedi | glb p1110; `M6:218` |
| Tutturma | **Modelde yok, doğrulanmadı** | Montaj deliği ölçüsü kayıtta yok | `rehber:14984` |

Aynı adla çok benzer bir **M8** sürüm satılıyor (`blok6:40`): gelen parçada saplamayı ölç.

**Alet:** 2 mm alyan (kısa kol 16, uzun 80 mm, `M6:245`), acil stop panel somunu ve anahtar saplaması için anahtar (ağızları kayıtta yok), multimetre.

---

## 3. Bağlantı noktaları

### Dikiş nasıl çalışır

Bant kenarları alın alına değil, **bindirmeli**. Bir bantta dışarı taşan **dil** (12 mm, yarı kalınlık ≈ 1,5 mm), komşuda onun üstünü örten **dudak** vardır (`arayuz:324–325`). Isıl gömme dilin arkasındadır, vida dışarıdan, dudaktan girer. Dil ile dudak arası tasarımda 0,25 mm (`arayuz:93`), etekte ölçülen 0,215–0,248 (`analiz` `bindirme_bosluk`).
**Üst plakada dil yoktur**: orada kenarlar yalnız yan yana gelir, vida da yoktur (`kp:216–218, 232`).

### Dikişler ve vidalar

| Dikiş | Dil + ısıl gömme kimde (altta) | Dudak + vida kimde (üstte) | Vida yerleri | Adet |
|---|---|---|---|---|
| z +88 sağ | Orta sağ | Ön sağ | z +93,5; y 60, 85, 200 | 3 |
| z +88 sol | Orta sol | Ön sol | z +93,5; y 60, 85, 200 | 3 |
| z −88 sağ | Orta sağ | Arka sağ | z −93,5; y 60, 85, 200 | 3 |
| z −88 sol | Orta sol | Arka sol | z −93,5; y 60, 85, 200 | 3 |
| x +38 ön | Ön sağ | Ön dolgu | x +32; y 60, 200 | 2 |
| x −38 ön | Ön dolgu | Ön sol | x −44; y 60, 200 | 2 |
| x +38 arka | Arka sağ | Arka dolgu | x +32; y 60, 115, 200 | 3 |
| x −38 arka | Arka dolgu | Arka sol | x −44; y 60, 115, 200 | 3 |

Toplam 12 + 4 + 6 = **22**. Yerler `kp:630–635`; kim altta kim üstte `analiz` `vida_kontrol` (`ic` / `dis`). Tam dikiş düzlemi z ±87,5 ve x ±38 (`arayuz:447–448`); "z ±88" rehberin yuvarlamasıdır. Sekiz dikiş: yanlarda dört z dikişi, ön ve arkada ikişer x dikişi.

### Braket vidaları

| Bant | Braket | Baş altı | y | z |
|---|---|---|---|---|
| Orta sağ / sol | orta | x ±259,7 | 121 | 0 |
| Ön sağ / sol | ön | x ±259,7 | 121 | +105 |
| Arka sağ / sol | arka | x ±259,7 | 121 | −105 |

6 × M3×14, dışarıdan içeriye. Dolgu şeritlerinin braketi **yok**, yalnız iki yan bant tutar. Kaynak `arayuz:461–462`; `analiz` `baglanti_kontrol` (baş altı 259,70).

### Vida yönü

- y 60, 85, 115, 121: duvar dik, alyan **yatay** tutulur.
- y 200: duvar eğik. Yanlarda atan(72 / 122) = **30,5°**, ön ve arkada atan(17,5 / 122) = **8,2°** [H, `arayuz:443–445`; 72 = 260 − 188, 122 = 262 − 140]. Alyan yüzeye dik tutulur, yani ucu yanlarda belirgin biçimde yukarıdan aşağı bakar.
- y 200'de dış yüz: yanda x = 260 − 72 × 60/122 = 224,6; ön ve arkada z = 262,5 − 17,5 × 60/122 = 253,9 [H].

### Kavrama ve sıkışma

| Bağlantı | Hesap | Sonuç |
|---|---|---|
| M3×6 dikişte, dik duvar | 6 − 1,5 dudak − 0,05 | **4,45 mm** diş; analiz aynı [C, H] |
| M3×6, y 200 | — | 4,47 (ön ve arka), 4,66 (yan) [C, `vida_kontrol`] |
| M3×6 uç payı | delik 6,2 − 4,45 (`kp:572`) | 1,75 mm: dibe vurmaz [H] |
| M3×14 brakette | 14 − 7,7 (259,7 − 252) − 2 (braket) | braket içinden **4,3 mm** çıkar; perçin somun gövdesinde 0,7 mm kalır [H; `analiz`] |

**Yanlış vida tuzakları** [H]:

| Yanlış | Ne olur |
|---|---|
| Dikişe M3×8 | 8 − 1,55 = 6,45 > 6,2: dibe vurur, dikiş kapanmadan sıkılmış gibi gelir |
| Brakete M3×6 | Ucu x 253,7'de kalır, somunun flanşı 252,8'de başlar: **hiç tutmaz**, boşa döner |
| Dikişe M3×14 | 14 − 1,55 = 12,45 > 6,2: kör deliğin dibine dayanır; zorlanırsa ısıl gömmeyi söker ya da 1 mm'lik tabanı deler (`kp:572`) |

Sıkma değeri (N·m): **kayıtta yok.**

### Komşulara aralık

| Komşu | Aralık mm | Kaynak |
|---|---|---|
| Ön omni ↔ ön bandın içi | **11** (hedef 12) | `planlama/d158/omni-gunluk.md:28, 90`; [H] 259,5 − (185 + 63,5) = 11,0 |
| Ön omni ↔ yan duvar | 30 | `omni-gunluk.md:90` |
| Arka teker ↔ bant | 12 | `analiz` `bolge.en_yakin` |
| Elektronik katı ↔ ön sol | **3,8**; kat burçlarına 1,2 mm pul konursa ≈ 3,6 [H: 3,8 − 17,5/122 × 1,2] | `analiz`; `guc-kati.md:51` |
| Alt plaka ↔ arka sağ | 9,5 | `analiz` |
| Sonar kartı ↔ ön bant | 3,0; tutucusu 1,9 | `analiz` |
| Üst plaka ↔ gövde alt bandı (montaj 12) | 1 | `arayuz:381` |
| Alt kenar ↔ yer | 35 | `arayuz:443` |

Sonar burnu Ø17 delikten (r 8,5, `arayuz:452`) geçer, dış yüzden 5,5 mm taşar (`arayuz:691`; 268 − 262,5).

---

## 4. Takma sırası ve sebebi

"Çarpar" sütunları modeldeki giriş yolu ölçümüdür; plastiğin esnemesi hesaba katılmaz. Hiçbiri gerçek parçayla denenmedi.

| Sıra | Ne | Nasıl gelir | Vida | Neden bu sırada | Kaynak |
|---|---|---|---|---|---|
| 1 | Orta sağ | **+x'ten** düz; başka yön yok | M3×14, z 0 | Dili z ±99,5'e taşar; ön ve arka bant onun üstüne kapanır | `rehber:14821`; `F10d:189` |
| 2 | Orta sol | −x'ten düz | M3×14, z 0 | Aynı | `rehber:14838` |
| 3 | Ön sağ | Yerinin 10 mm önünde +x'ten, sonra −z it | 3 × M3×6, M3×14 z +105 | Dolgu bunun diline biner | `rehber:14861, 14866` |
| 4 | Ön dolgu | Yukarıdan, 10 mm önde indir; sonra −z it | 2 × M3×6 (x +38) | Sol bant bunun diline biner | `rehber:14882, 14887` |
| 5 | Ön sol | −x'ten 10 mm önde, sonra −z it | 3 + 2 × M3×6, M3×14 z +105 | Önü kapatır | `rehber:14902, 14909` |
| 6 | *Masada:* acil stop → arka sağ | Mantar üstten, kontak gövdesi **yalnız alttan** | Panel somunu | Bant takılınca altına el zor girer | `rehber:14927` |
| 7 | Arka sağ birimi | **Yalnız +x'ten** | 3 × M3×6, M3×14 z −105 | Dolgudan önce | `rehber:14948`; `F10d:191` |
| 8 | Arka dolgu | **Yalnız yukarıdan** | 3 × M3×6 (x +38) | Arka sağ takılıyken tek yol | `rehber:14969` |
| 9 | *Masada:* ana anahtar → arka sol | Gövde alttan | Kayıtta yok | Bant takılınca erişilmez | `rehber:14984` |
| 10 | Arka sol birimi | **Yalnız −x'ten** | 3 + 3 × M3×6, M3×14 z −105 | Son parça, eteği kapatır | `rehber:15008`; `F10d:191` |

Süre: 51 dk [T] (`rehber:14776`).

### Ters sırada ne olur

| Yanlış sıra | Sonuç |
|---|---|
| Ön ya da arka bant ortadan önce | Orta bandın dili (z ±99,5) komşunun içine giremez: orta bant yalnız yandan girer, dudak yolu kapatır [H, dil yönlerinden] |
| Sol bant dolgudan önce | Dolgunun dili x −50'ye taşar ve sol bandın **arkasında** durmalıdır; sol bant oradaysa giremez [H] |
| Acil stop ya da anahtar bant takıldıktan sonra | İkisi de yalnız alttan girer (`rehber:14927, 14984`); altında katlar ve kablolar var |
| Braket vidası dikiş vidalarından önce sonuna kadar sıkılırsa | Dikiş delikleri tutmayabilir. **Öneri [Ö]:** bir bandın bütün vidalarını önce gevşek tuttur, dikiş kapanınca sırayla sık. Kaynakta sıkma sırası yok |

### Ön bantlar: K55

- **Neden düz yol yok:** sonar burunları (z 268'e kadar) bandı önden gelmeye zorlar; braketteki perçin somunun flanşı ise bandın cebine yandan girmek ister. İki kavrama birbirine dik [H, `F10d:190`].
- **Ölçülen:** +z yolunda tek engel perçin somunu, son 1–7 mm; sonra serbest. +x'te sonar 1–73 mm boyunca engel, −x'te 1–61 (`rehber:14866, 14909`).
- **Geçici karar (K55 a):** 10 mm önde yandan getir, sonra geri it, somunun üstünden **hafifçe esneterek** geçir. Oturmazsa zorlama; K55 b (geometri değişikliği) bekler (`rehber:14861`, `kk:70`, 17.11.2026).
- **Ne kadar esnemesi gerekir:** flanş 0,8 mm (`arayuz:1041`); köşeyi ≈ 1 mm dışa açmak yetmeli [T, H]. Denenmedi.
- **Kupon:** `etek-kuponu-ust.stl` + `etek-kuponu-alt-flansli.stl` (≈ 6 + 15 dk, `baski-listesi.md:247–248`), **basılmadı**. "Geçti" kanıt sayılır; "geçmedi" belirsizdir, çünkü dilim gerçek banttan serttir. Yalnız sağ için kesildi (`tasarim/freecad/test/README.md:288–302`).
- Arka bantlarda sonar olmadığı için bu sorun yok: yandan düz girerler (`F10d:191`).

### Bırakınca durur mu, el ve alet sığar mı

| Durum | Durur mu | El / alet |
|---|---|---|
| Orta bant, tek M3×14 gevşek | **Hayır, döner:** vida y 121, ağırlık merkezi y 181, yani 60 mm üstünde [H] | Vida dışarıda, y 121, önü açık |
| Orta bant sıkılı, komşu yok | Tek vida; dönmeye karşı yalnız sıkma tutar. **Destekle** [H] | — |
| Ön ya da arka bant, vidasız | Hayır | İki el bantta: ikinci kişi ya da takoz [Ö] |
| Dolgu, vidasız | Doğrulanmadı; dil arkada durur, ama ona güvenme | Vidalar önde / arkada, açık |

**Öneri [Ö]:** alt kenarın altına 35 mm takoz. Bant kendi yüksekliğinde durur, iki el vidaya kalır. (35 = alt kenarın yerden yüksekliği, `arayuz:443`; robot tekerlerinin üstündeyse.)
Bütün bant vidaları dışarıdandır (`rehber:14422` "Düz, dışarıdan"). El hacmi modellenmedi (`M6:266`).

---

## 5. Kablo tarafı

CAD'de bu kabloların tasarlanmış yolu **yok**; boylar tahmindir.

### Altı uç

| Tel | Nereden → nereye | Kesit | Uç | Tahmini boy / düz yol | Pay [H] | `kablolar` satırı |
|---|---|---|---|---|---|---|
| A01 | F5 (2 A) çıkışı → mantar 1 | 18 AWG | kontak vidası | 200 / 158 | **42** | 3372, 3440–3441 |
| A02 | mantar 2 → acil stop düğümü | 18 AWG | kontak vidası | 450 / 332 | 118 | 3464, 3541–3542 |
| G03 | ana sigorta yuvası → anahtar **GİRİŞ** | 12 AWG | sarı M10 pabuç | 450 / 346 | 104 | 657, 724–725 |
| G04 | anahtar **ÇIKIŞ** → sigorta kutusu | 12 AWG | sarı M10 pabuç | 200 / 160 | **40** | 746, 814 |
| G06 + | anahtar GİRİŞ → 7,5 A yuva → şarj girişi | 16 AWG | mavi M10 pabuç | 400 / 299 | 101 | 918, 1000–1001 |
| G07 | anahtar ÇIKIŞ → 100 kΩ → arayüz kartı | 22 AWG | mavi M10 pabuç | 450 / 353 | 97 | 1025, 1102–1103 |

Pabuç istifi: kalın halka altta, ince üstte (`rehber:15008`, `ana-hat.js` `g07-cikis`). M10 pabuç: `blokC:20–25`, `blok6:46–48`.

**A01 ile G04'ün payı 4 cm.** Bandı yanda tutup bağlamaya yetmeyebilir. Bu iki tel kablaj 8 ve 9'da geçici kutuya göre kesiliyor; kesim boyu etek yerine göre de ölçülmeli [Ö].

### Erişim: rehberin sırası neden sorunlu

Rehber her iki arka bandı vidaladıktan **sonra** uçları bağlatıyor (`rehber:14948, 15008`).

| Uç | Bant takılınca en yakın açıklık | Uzaklık [H] |
|---|---|---|
| Ana anahtar (gövde x −142…−92, z −225…−175) | H1 deliği: x ±32, z −228…−178 (`arayuz:1050`) | 92,4 − 32 = **60 mm**; gerçek Ø58 gövdeyle 88,4 − 32 = **56 mm** |
| Acil stop kontağı (x 96…138, z −215…−185) | H1: 96,4 − 32 = **64 mm**; H2 (x 94…130, z −160…−100, `arayuz:1052`): 185 − 160 = **25 mm** arkada | — |
| İkisi | Üst açıklığın arka kenarı z −70: anahtara 105 mm, kontağa 115 mm | — |

- **Ana anahtar:** arka sol **son** parçadır. Takılınca saplamalara yalnız H1'den (64 × 50 mm) yana uzanarak ya da üst açıklıktan ulaşılır. Orada 12 AWG pabuç ve somun sıkmak gerçekçi görünmüyor; el sığması **ölçülmedi**. Alttan yol da ölçülmedi.
- **Acil stop:** arka sağ takıldığında arka dolgu ve arka sol daha yoktur, yandan el girebilir. Rehberin sırası burada olabilir; ölçülmedi.
- **Öneri [Ö]:** iki birimde de uçları bant **yerine itilmeden**, bant robotun yanında takozda dururken bağla. Ana anahtarda bunu zorunlu say. Koşulu: tel boyları yetmeli.

F10d da aynı şeyi görüyor: iki gövde, birim bağlanırken etek altında kalıyor (`F10d:299`).

### Geçiciden eteğe taşıma [Ö]

Kaynakta adım adım yazılı değil; aşağıdaki sıra § 1'deki enerjisizlik ve mevcut derslerden kuruldu.

1. Enerjisiz olduğunu ölç (§ 1).
2. Telleri etiketle: 1, 2, GİRİŞ, ÇIKIŞ. Anahtarın üstünde giriş, çıkış yazmaz; adları kablaj 8'de biz koyduk (`ana-hat.js` `olc-anahtar`).
3. Mantarın iki kontak vidasını, anahtarın iki somununu sök. Parçaları geçici kutudan çıkar.
4. Masada bandın deliğine tak, düğmenin **OFF** yönünü işaretle, enerjisiz sına (§ 6).
5. Bandı yana getir, telleri bağla, teli çekerek dene, saplamaları yalıt, sonra bandı yerine it.

- Mantar 1–2'nin yönü yoktur, ama düzen A01 → 1, A02 → 2 (`role-acil-stop.js:91`).
- Anahtarda karıştırmak önemlidir: G03 ile G04 aynı saplamaya gelirse anahtar hiçbir şeyi kesmez.
- G06 anahtar ucu **ilk şarja kadar bağlanmaz**, bantlı ve "İLK ŞARJ" etiketli durur (`blokC:28`, `blok6:147`). Montaj 11'de ilk şarj yapılmış mı: **kayıtta yok**; iki durumu da yaz.
- **GİRİŞ saplaması akü takılıyken OFF'ta da gerilimlidir** ve 22 mm çıplaktır (`blok6:95, 202`). Geçici kutuda kapak koruyordu. Etek altında ne koruyacak: **kayıtta yok** (§ 9).

### Sıkışma ve kapanınca erişilemeyenler

- Bantları takarken K1 hatları (güç katı kabloları) bant ile kat kenarı arasında kalmasın (`rehber:14769–14772`). En dar yer ön solda 3,8 mm.
- Bantlar kapanınca zorlaşanlar: anahtar saplamaları, mantar kontak vidaları, iki baranın dokuz M5 somunu, sürücü kartları. Somunlara üstten erişim ölçülmedi (`rehber:14762`). **Öneri [Ö]:** dokuz somunu ilk banttan **önce** yeniden sık.
- H1'den sigortalara erişilir (`elektrik:378`), H2'den ana sigortaya (`arayuz:1051`). İkisi F5'e kadar açık kalır.
- Etek sökülebilir: bütün vidalar dışarıda. Sökme sırası takmanın tersi; önce arka sol. Sökerken teller banda bağlıdır: çekme.

---

## 6. Kontroller

| Ne zaman | Bak / dene | Beklenen |
|---|---|---|
| Başlamadan | Akü fişi ayrı; A3–Y3 DC 20 | 0 V |
| Başlamadan | Altı braketi elle yokla; perçin somuna M3 vidayı elle birkaç tur ver | Braket oynamaz; somun dönmez |
| Başlamadan | Her bantta ısıl gömme say (§ 2 tablosu) | 6, 6, 2, 2, 0, 9, 3, 2 |
| Orta bant | Alt kenar yatay mı, vida deliği braketle aynı eksende mi | Vida elle girer; zorlanmaz |
| Her dikiş | Tırnağı dikişte gezdir | Dudak komşuyla düz; dil görünmez |
| Her vida | Baş oturmada mı | Baş gömülür, boşa dönmez. Boşa dönüyorsa braket vidası yerine kısa vida girmiştir |
| Ön bantlar | Üç sonarın altı burnu delik ortasında mı | Burun plastiğe değmez |
| Ön bantlar | Beyazlama, çatlak | Yok. Varsa dur (K55) |
| Tekerler | Dört tekeri elle çevir | Banda değmez; önde 11, arkada 12 mm |
| Mantar, masada | Ses bölümü, 1–2 arası | Serbestken öter, basınca susar (`role-acil-stop.js:91`) |
| Mantar, masada | Bas, bırak | Basılı kalır. **Kalmıyorsa takma:** kilitlenme doğrulanmadı |
| Anahtar, masada | Ses bölümü, GİRİŞ–ÇIKIŞ | OFF susar, ON öter (`ana-hat.js:136`) |
| Teller bağlanınca | Teli çek; halkayı elle döndür | Çıkmaz, dönmez |
| Bant kapanınca | Aynı iki ses sınaması, bu kez ana sigorta yuvası ile F1 girişi arası | OFF susar, ON öter (`ana-hat.js:136`) |
| Bant kapanınca | F5 çıkışı ile rölenin 86 ucu; mantar serbest / basılı | Öter / susar (`blokC` § 4) |
| Son | Robotu hafifçe salla | Tıkırtı yok, dikişler açılmaz |

### Enerjili yeniden sınama

Taşınınca ikisi yeniden sınanır (`PLAN.md:122`, `blokC:74`). Acil stop **röle sesiyle değil bara gerilimiyle** geçer: mantara basınca 0 V'a inmeli ve orada kalmalı (`role-acil-stop.js:110`, `blok6` Yönetim kararı 3).
Enerji sırası: anahtar OFF, mantar basılı → akü XT60 → ana sigorta → anahtar → kollar tek tek (`blokC:74`).
Bu sınamanın montaj 11'in sonunda mı, ayrı bir kablaj adımında mı yazılacağı **kayıtta yok**.

---

## 7. İlk deneme bandı: ÖNERİ, karar proje sorumlusunun

**Öneri [Ö]: Etek orta sağ.**

| Neden | Dayanak |
|---|---|
| Gerçek sırada ilk takılan parça; robotta başka bant yok, görüntü yalın | `rehber:14821` |
| Tek yön (+x), tek vida (M3×14) | `rehber:14821`, `F10d:189` |
| K55 sorunu, kablo ve enerji işi yok | § 4, § 5 |
| Hem braket bağlantısını hem dikiş dilini gösterir: iki kenarında üçer ısıl gömme, sonraki bantların deliği | § 3 |
| Kalıp hemen sınanır: orta sol birebir aynası | § 2 |
| Asıl tuzak gerçek: tek vidayla döner, desteklemek gerekir | § 4 |

**Eksiği:** M3×6 bindirme vidasını denetmez; bu bantta komşu yoktur. Proje sorumlusu bindirmeyi de görmek isterse ikinci aday **orta sağ + arka sağ'ın yalnız bandı** (acil stopsuz): yandan düz girer, K55 yok, 3 dikiş vidası var.
Uygun olmayanlar: ön sağ (kupon beklenir), arka birimler (kablo ve kabuk aynı anda öğretilir).

Karşılanacak şikâyet: "neyi nereye monte ediliyor pek anlaşılmıyor" (`PLAN.md:72`). İstenen biçim `PLAN.md:116`: yer robotta saydam, eldeki bant aynı renkte, dikiş ve delikler numaralı. Bu bandın numaraları için öneri: 1 = braket (y 121, z 0); 2–4 = ön dikiş (z +93,5; y 60, 85, 200); 5–7 = arka dikiş (z −93,5; aynı y'ler).

---

## 8. Çelişkiler

| # | Bir kaynak | Öbür kaynak | Hangisi yeni |
|---|---|---|---|
| 1 | İlk enerji F1'in sonunda (`rehber:14764`, üretim 21.11.2026) | İlk enerji kabuktan önce, kablaj 17 (`PLAN.md:122`, 25.12.2026) | **PLAN** |
| 2 | Uçlar "K1'de bırakılmış", F1'de ilk kez bağlanır (`rehber:14948, 15008`) | Geçici kutularda zaten bağlı, taşınacak (`ana-hat.js:99`, `role-acil-stop.js:90`, 26.12.2026) | **Dersler** |
| 3 | Anahtar saplaması M5 varsayım (`kablolar:712, 10474`) | M10, 3/8" (`blok6:37`, 25.12.2026) | **blok6**; parça gelince ölçülür |
| 4 | Acil stop: Emas B200E60, Ø60, delik Ø22,4 (`arayuz:451, 481`) · "Elde B200E-E (40 mm mantar)" (`arayuz:692`) | NP2 BE102 (`maliyet.json:87`; `rehber:14761` "delik gerçek parçayla tutuyor mu bak") | Çözülmedi. Alım listesi NP2 diyor. `T12-percin-somun.md:38` da çelişki sayıyor |
| 5 | Anahtar 50 × 50 × 40, delik Ø30, ikisi tahmini (`arayuz:690, 1054`) | Ø58 × 73 (`blok6:38, 62`) | **blok6** (satıcı resmi) |
| 6 | Şarj girişi XT60E-**M** (`maliyet.json:111`) | XT60E-**F** (`elektrik:324`, `kk:1025` K50, `blokC:77`) | **F** |
| 7 | G06 F1'de anahtara bağlanır (`rehber:15008`) | İlk şarja kadar bağlanmaz (`blokC:28`) | **blokC** |
| 8 | 17 × M3×6 ve içeriden 6 × M3×8 (`M6:128`; `arayuz:462–464` not metni) | 22 × M3×6 ve dışarıdan 6 × M3×14 (`rehber:14420`; `arayuz:1041`) | **rehber / arayuz:1041** (1,58 m) |
| 9 | Ana anahtar x −79,4, plakada delik yok (`M6:218`; `taban_parcalar.py:548` "kabukta delik yok") | x −117,4, delik açık Ø30 (`arayuz:690`; `kp:191`) | **kp / arayuz** |
| 10 | Anahtar deliğinden H1 kapağına 8,4 mm, delik en çok Ø40,8 (`T12-percin-somun.md:36, 46`) | Eski x −79,4'e göre. Bugün 102,4 − 56 = 46,4 mm [H] | **Bugünkü hesap**; sınır eskidi |
| 11 | H1 küçük ve kaymış ölçülü anlatım (`M6:221–236`) | x ±32, z −228…−178 (`arayuz:1050`; `elektrik:378`) | **arayuz** |
| 12 | Somun engeli 1–7 mm (`rehber:14866`) · 1–8 mm (`rehber:14861`, `kk:1242`) | 0,5–8,5 mm (`etek-kuponu.json`, 19.11.2026) | Kupon en yeni; fark ölçü adımından, sonuç aynı |
| 13 | "Etek ön için kupon yok" (`kk:1243`) | Kupon hazır, basılmadı (`kk:1245`) | **kk:1245** |
| 14 | İki parçalı yol serbest değil (`F10e:275–281`) | Rehber 10 mm yolunu yazıyor (`rehber:14861`) | Çelişmez: rehber de son 10 mm'de engel olduğunu ve esnetmeyi söylüyor |
| 15 | Teker ↔ etek 12 mm (`analiz`, lastik ön tekerle) · 10,55 mm (`elektrik:196`) | Önde 11 mm (`omni-gunluk.md:28, 90`) | **omni-gunluk** (127 mm omni) |
| 16 | "Dolgu sırası doğrulanmadı" (`rehber:14419`) | Dolgu giriş yolu ölçülmüş (`rehber:14887, 14969`; `F10d`) | **Ölçüm**; gerçek parçayla yine denenmedi |
| 17 | XT60 ve ana anahtar hem arka sağ hem arka sol satırında (`baski-listesi.md:348–349`) | Ana anahtar arka solda (`rehber:14984`); XT60 "etek üst plakasının arkası" (`rehber:15008`) | Anahtar için rehber; XT60 bandı belirsiz |

---

## 9. Bilinmeyenler

### Proje sorumlusunun kararı

1. **İlk deneme bandı:** öneri Etek orta sağ (§ 7).
2. **Takılacak acil stop** hangisi: NP2 BE102, B200E60 ya da eldeki B200E-E. Delik çapı ve yer buna bağlı.
3. **Uçların bant yerine itilmeden bağlanması** (§ 5): rehberin sırası değişir.
4. **XT60E-F şarj girişinin yeri ve bandı:** CAD'de delik yok (`kablolar:1011`, `rehber:15008`). Arka bant basılmadan gerekli.
5. **Arka banda havalandırma yarığı** (E7): `elektrik:315, 505` açık iş diyor. Arka bant basılmadan gerekli.
6. **Yeniden enerjili sınamanın yeri:** montaj 11'in sonu mu, kablajda ayrı adım mı.

### Parça gelince ölçülecek

| Ne | Neden |
|---|---|
| Ana anahtar: gövde çapı, tutturma biçimi, panelden geçen çap, plaka kalınlığı aralığı, saplama çapı ve yönü | Delik Ø30 tahmini, bağlantısı yok. Boy sığar gibi: plaka altı 259 − 179,5 (güç katı üstü) = 79,5; pulla 78,3; anahtar 73 → en kötü ≈ **5 mm** [H]. Teller ve pabuçlar buna dahil değil |
| Acil stop: panel çapı, somun, kilitlenme, plaka kalınlığı aralığı | Üst plaka 3 mm |
| Mantar kontak vidasına 18 AWG giriyor mu | Kesit aralığı belgede yok (`kablolar:3425, 3526`) |
| A01 ve G04'ün gerçek boyu | Payları ≈ 40 mm |
| Perçin somunun flanşı | Ölçüsü tahmini; K55 buna bağlı |

### Denenmeden bilinmeyecek

- K55 kuponu: basılmadı. Ön bantların esneyerek geçip geçmediği.
- Etek altında anahtar saplamalarının nasıl yalıtılacağı: kayıtta yok.
- H1, H2 ve üst açıklıktan elin nereye yettiği: ölçülmedi.
- Etek vidalarının sıkma değeri: kayıtta yok.
- Etek vidalarının titreşimde gevşeyip gevşemediği ve kilit sıvısı gerekip gerekmediği: kayıtta yok.
- Kablaj 17 bittiğinde takılı kalan sigortalar ve ilk şarjın yapılıp yapılmadığı: ders yazılmadı.
