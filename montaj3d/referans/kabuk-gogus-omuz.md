# Montaj 13 · Göğüs ve omuz bantları (F3, F4): göğüs ekranı, çerçeve, kol kablolarının yarığı

Derlendi 27.12.2026. Yalnız okuma ve ölçüm: hiçbir parça basılmadı, ekran elde değil, hiçbir adım denenmedi.
İşaretler: **[C]** CAD ya da CAD analizi · **[K]** proje kaydı · **[S]** satıcı bilgisi · **[H]** bu dosyada yapılan hesap · **[Ö]** öneri (karar değil) · **[T]** tahmini.
Koordinat (mm): X sağ-sol, Y yukarı (yer = 0), Z ileri (yüz +Z). **"Sağ" = robota önden bakanın sağı = +X = robotun kendi solu.**

Kısaltılan yollar: `rehber` = `rehber/veri/rehber-veri.json` · `arayuz` = `tasarim/freecad/arayuz.py` · `analiz` = `tasarim/freecad/kabuk/kabuk-analiz.json` · `bom` = `tasarim/freecad/kabuk/kabuk-bom.csv` · `baskı` = `planlama/baski-listesi.md` · `maliyet` = `planlama/maliyet.json` · `kablolar` = `planlama/adim3/kablolar.json` · `elektrik` = `planlama/adim3/elektrik.md` · `M6` = `planlama/adim4/M6-montaj-sirasi.md` · `kk` = `planlama/d158/karar-kuyrugu.md` · `F10d` / `P108b` = `planlama/d158/F10d-gunluk.md` / `P108b-gunluk.md` · `kupon` = `tasarim/freecad/test/README.md` · `T7` = `planlama/d158/testler/T7-gogus-ekrani-12v.md` · `kablaj-tasarım` = `kablaj3d/TASARIM.md` · `ders-plan` = `kablaj3d/src/dersler/dizin.js:15–21`.
"glb" ve "yol ölçümü": `kabuk-govde.md` başındaki tanım. **Dikiş, vida yönü, kavrama ve yanlış vida kuralı: `kabuk-etek.md` § 3.**

## Önce bunu bil

1. **Beş parça düz yoldan girmiyor (K55):** iki göğüs bandı, iki omuz bandı ve ekran çerçevesi. Geçici karar "esneterek"; kuponu basılmadı, omuz ve çerçevenin kuponu hiç yok (§ 4).
2. **Ekran göğüs bantlarından sonra takılır, sebebi ölçüldü:** bandın yerine 16–24 mm yukarıdan inmesi gerekiyor, ekran takılıyken yukarıda yalnız 5 mm yer var (§ 4).
3. **Ekranın üç fişi, ekran cebe girmeden takılır.** Portlar kasanın yan girintisinde; ekran girince ne önden ne servis açıklığından rahat ulaşılır (§ 5).
4. **Ekran 12 V'u hazır mı, önce kablaj 15'in yüklü ölçümü söyler.** Rehberin "F3'te akü takıp regülatörü ölç" adımı eskidi (§ 5, § 8).
5. **Omuz bandı kollardan önce, bu geri dönüşsüz:** göbek takıldıktan sonra bant çıkmaz (§ 4).
6. **Ekran tek kişiyle takılmaz** [H]: 1.079 g'ı önden biri tutar, öteki arkadan dört vidayı sıkar (§ 4).

---

## 1. Kapsam ve ön koşul

**Kapsam:** F3 = 2 göğüs bandı, VESA taşıyıcı, 11,6" ekran, 2 parça çerçeve. F4 = 2 omuz bandı, kol servo uçlarının yarıktan çıkarılması (`montaj3d/PLAN.md:110`, `rehber:15848, 16318`). Üst arka servis kapağı ve USB hub bu bölümde **takılmaz**, F5'te gelir (`rehber:18617`).

### Bölüme gelindiğinde

| Ne | Durum | Kaynak |
|---|---|---|
| Etek, gövde bantları (y 1018'e kadar), hoparlör | Takılı | `kabuk-govde.md` § 1 |
| Alttaki servis açıklığı (x ±80, y 815–1005) | Açık | `arayuz:431` |
| 2 gövde braketi y 1095, M5 perçin somunlu | Takılı, montaj 8'de | `arayuz:456`; `omuz.md` |
| Omuz yuvası, S1 servosu, rulman kapağı, travers, boyun, kafa | Takılı | `PLAN.md` bölüm tablosu |
| Göbek, S1 tamburu, S2, kollar | **Yok.** Montaj 14–16 | `PLAN.md:111–113` |
| HDMI (H02), 12 V (G21), dokunmatik USB (U05) uçları | Ekran arkasında bekler | `rehber:16084, 14347` |
| Kol servo uçları, omuz başına 3 (S2, dirsek, bilek) | Travers arkasında bekler, etiketli | `rehber:13896, 16592` |
| Isıl gömmeler | Hazırlıkta basılı: 29 adet | § 2 |

**Montaj 9 ve 10 önce bitmeli:** omuz bandının üst kapağı boynu sarar; boyun cıvataları ve omuz yuvasının üst cıvatası onun altında kalır (`M6:149–150`). Omuz yuvası baş aşağı takılmışsa tepesi y 1312'ye çıkar, bandın tepesi 1300: **kapanmaz** (`omuz.md:64–65`). Bandı getirmeden bak.

### Neden kollardan önce

| Ölçüm [H, yol ölçümü] | Sonuç |
|---|---|
| Omuz bandı 16 mm yukarıda, göbek ve tambur takılıyken yana çekildi | Tambura 24,8 mm, göbeğe 11,3 mm girer: **çıkmaz da girmez de** |
| Aynı bant düz yukarı | Kafa kabuğu ve rulman kapağı ilk 5–7 mm'de keser |
| Göğüs bandı yandan | 174 / 162 mm boş yol ister (`P108b:66, 69`); üst kol tüpü x ±157'dedir |

Kayıt aynı şeyi söylüyor: "Bu adımdan sonra omuz bandı ancak göbek sökülünce çıkar" (`rehber:16325`). Sonradan sökmenin bedeli kol başına ≈ 25 cıvata (`planlama/proje-plani.md:143–147`, `M6:189`).

### Enerji durumu

İşe başlarken: akü fişi (XT60) ayrı, ana sigorta çıkık, anahtar OFF, mantar basılı; sıra `kabuk-etek.md` § 1 [Ö]. Bu bölüme özgü iki ek:

- **F6 yuvası (göğüs dalı) boş** olmalı. Yüklü ölçüme kadar "F6 BOŞ · DERS 15" etiketi durur (`kablaj-tasarım:372`).
- **Mantar göğüs ekranını kesmez:** F6 dalı ana anahtardan sonra, röleden öncedir (`elektrik:62, 371`). Bu dalı yalnız anahtar ya da F6 keser.

### Bölüm bitince değişen

Gövde ve omuz kapalı, ekran takılı ve fişli, çerçeve kapalı. Üst arka açıklık (x ±75, y 1030–1198, `arayuz:1056`) F5'e kadar açık. Altı kol ucu omuz yarıklarından dışarıda.

---

## 2. Parça listesi

### Baskılar ve ekran

| # | Ad | Kimlik | x | y | z | Ağırlık merkezi x / y / z | Kütle g | Baskı sa |
|---|---|---|---|---|---|---|---|---|
| 1 | Göğüs bandı sağ | p0213 | −12 ile 152 | 1005 ile 1240 | −88 ile 129,2 | 127 / 1105 / −8 | 208,3 | 4,90, destekli |
| 2 | Göğüs bandı sol | p0214 | −152 ile 0 | aynı | aynı | −130 / 1105 / −8 | 204,8 | 4,79, destekli |
| 3 | VESA taşıyıcı (**PETG-CF**) | p0231 | ±50 | 1059,7 ile 1159,7 | 20 ile 83,8 | 0 / 1109 / 48 | 107,7 | 3,05, destekli |
| 4 | 11,6" ekran, kasalı | p0407 | ±142,3 | 1023,3 ile 1206,9 | 48,3 ile 123,9 | 0 / 1115 / 86 | **1.079** (üst sınır) | satın alınır |
| 5 | Çerçeve sağ | p0229 | 0,1 ile 147,1 | 1016,7 ile 1218,8 | 65,8 ile 127,1 | 101 / 1118 / 97 | 29,5 | 0,65 |
| 6 | Çerçeve sol | p0230 | ayna | aynı | aynı | −101 / 1118 / 97 | 29,5 | 0,65 |
| 7 | Omuz bandı sağ | p0215 | −12 ile 152 | 1198 ile 1300 | −80,9 ile 75,3 | 93 / 1269 / −11 | 175,7 | 3,84, ters basılır |
| 8 | Omuz bandı sol | p0216 | −152 ile 0 | aynı | aynı | −96 / 1270 / −11 | 169,4 | 3,71, ters basılır |

Kaynak: kutu ve ağırlık merkezi glb [C]; kütle `bom:27–31, 43–44`, ekran `arayuz:350`; süre `baskı:284–287, 292–294`. 1, 2, 5–8 PETG, 3 PETG-CF. Hepsi ☐ basılmadı.
Göğüs bandının cep üst kenarı destekli köprüdür: destek temiz alınmadan ekran girmez (`baskı:284`, `rehber:16077`).

### Göğüs ekranı: CAD'deki ile alınacak aynı mı

| Özellik | CAD | Alım listesi | Sonuç |
|---|---|---|---|
| Model | Waveshare 11.6inch HDMI LCD (H), kasalı, 1920 × 1080 (`arayuz:347`) | 11,6 inç kapasitif, 1920 × 1080, HDMI, IPS, 9.367,79 TL (`maliyet:191`) | **Aynı ürün** |
| Kasa | 284,65 × 182,25 × 29,5 (`arayuz:348`); glb'den aynı [H] | `raporlar/kaynaklar/07-gogus-ekrani-ve-5v.md` tablo 1, satır 1: aynı | Aynı |
| V1 / V2 | tek model | Türk satıcılarda ayrım net değil (`07-gogus-ekrani-ve-5v.md:38`) | **Siparişten önce sor** |
| VESA | 75 × 75, M4, delik derinliği 8 | Yeri ve derinliği **doğrulanmadı** (`arayuz:351`) | Gelince ölç |
| Port yeri | −X kısa kenardaki girinti, port duvarı x ≈ −110 | Fotoğraftan [T] (`arayuz:358–360`) | Gelince ölç |
| Kütle | 1.079 g | Üretici "Actual Weight"; kutu dahil olabilir (`arayuz:349`) | Gelince tart |

`montaj3d/PLAN.md:107`'deki "CAD eski ekranı gösteriyor" sözü **kafa** ekranı içindir, göğüs ekranı günceldir. Alım listesinde eski 10,1" kasalı göğüs ekranı satırı da duruyor (`maliyet:70`, sürüm v2): bu cebe uymaz.

### Bağlantı elemanları

| Ne | Tip | Adet | Alyan | Kaynak |
|---|---|---|---|---|
| Göğüs bindirme | M3×6 ISO 7380 | 8 | 2 | `rehber:15853` |
| Göğüs braketi | M5×18 ISO 7380, pulsuz | 2 | 3 | `rehber:15853` |
| Taşıyıcı → direk ön kanalı | M6×18 DIN 912 + M6 pul + M6 çekiç somun | 2 | 5 | `rehber:15853`; `maliyet:167` |
| Ekran → taşıyıcı | M4×12 DIN 912 + M4 pul | 4 | 3 | `rehber:15853`; `maliyet:165` |
| Çerçeve | M3×6 ISO 7380 | 8 | 2 | `rehber:15853` |
| Omuz bindirme | M3×6 ISO 7380 | 8 | 2 | `rehber:16323` |

M3×6 toplamı 24. Gövde 32, etek 22 ve kapaklar 22 ile **100** eder; alım listesinde 128 var (`maliyet:164`) [H].
Isıl gömme: göğüs sağ 9 (y 1198 dikişi 3, x 0 ön 2, üst arka kapak 4), göğüs sol 6 (3 + 3), çerçeve 8 (yarı başına 4), omuz sağ 4 (x 0 2, S1 kaseti 2), omuz sol 2 (kaset). Toplam 29 [H, glb].

**Alet:** alyan 2, 3, 5 (`rehber:15854`). 3 mm için **saplı uzun alyan**: gerekçesi § 4. Sentil, multimetre.

---

## 3. Bağlantı noktaları

### Dikişler ve vidalar

| Dikiş | Dil (altta) | Dudak ve vida (üstte) | Vida yerleri | Adet |
|---|---|---|---|---|
| y 1005 | Orta bant | Göğüs bandı | Önde x ±78, y 1011; arkada x ±98, y 1011; yanda z 18, y 1010 | 3 + 3 |
| x 0, göğüs | Göğüs sağ | Göğüs sol | **Yalnız önde:** cep altı y 1022,7 ve cep üstü y 1222; x −6 | 2 |
| y 1198, arka | Göğüs bandı | Omuz bandı | x ±93 ve ±120, y 1204 | 2 + 2 |
| y 1198, ön | Göğüs bandı | Omuz bandı | x ±80, **y 1234**: dikiş önde basamakla 1228'e çıkar | 1 + 1 |
| x 0, omuz | Omuz sağ | Omuz sol | x −6, y 1255; bir önde, bir arkada | 2 |
| Çerçeve | Çerçeve flanşı bandın arkasında | Göğüs bandı, vida dışarıdan | x ±50 ve ±120; y 1022,8 ve 1216,2 | 8 |

Kaynak: `analiz` `vida_kontrol`; yerler glb; basamak `arayuz:373`. Bant başına: göğüs sağ 3, sol 5; omuz sağ 3, sol 5 [H].

- **Omuz bandının yanında vida yoktur** [H]: yanı Ø84 delik taşır, tutan arka ve ön vidalardır.
- **Göğüs bandının arkasında x 0 vidası yoktur** [H]: orada üst servis açıklığı var. F5'e kadar arka açık durur, bandı arkadan sıkma.
- Dikiş arkada, açıklık boyunca dilsizdir (x ±80 ile ±75 arası alın alına), `tasarim/freecad/kabuk/kabuk_parcalar.py` dil bölgesi [C].

### Öbür bağlantılar

| Bağlantı | Yer | Kavrama | Kaynak |
|---|---|---|---|
| Göğüs braketi M5×18 | baş altı x ±151,7, y 1120, z 0 | Uç braketten 5,3 mm içeride | [C] `analiz` `baglanti_kontrol` |
| Taşıyıcı M6×18 | x 0, y 1079,7 ve 1139,7; direğin ön kanalı | Uç yüzden **10,4 mm** (sınır 9,3–11,8) | [C] `analiz` `gogus_ekrani` |
| Ekran M4×12 | x ±37,5; y 1146 ve 1073,5 | 12 − 0,8 pul − 6 plaka = **5,2 mm** (delik 8 [T]) | [H]; `rehber:16087` |
| Çerçeve M3×6 | yukarıda | 6 − 2,9 = 3,1 mm | [H] |

**Yanlış vida tuzakları** [H]: ekrana M4×16 (omuzda kullanılan, `maliyet:165`) girerse 9,2 mm dalar, delik 8 mm sanılıyor: **kasanın içini zorlar**. Taşıyıcıya M6×20 girerse uç 12,4 olur, kanal tabanı 11,8: dibe dayanır, sıkılmış gibi gelir. M6×14 ise 6,4'te kalır, somunun üstüne (9,3) çıkmaz.

### Vida yönü

- Göğüs önü ve ekran **15° arkaya yatıktır** (`arayuz:333`): çerçeve ve x 0 ön vidalarında alyan hafif yukarıdan gelir.
- y 1011 ön vidalarında yüz aşağı ve öne bakar, eğim ≈ 35° [H: atan(41 / 58,8), `arayuz:417–419`]: alyan **önden ve aşağıdan** gelir.
- Arka ve yan vidalarda alyan yatay.

### Komşulara aralık

| Komşu | Aralık mm | Kaynak |
|---|---|---|
| Ekran kasası ↔ göğüs bandı | **5,0** çepeçevre | `analiz` `gogus_ekrani`; glb'den 5,00 [H] |
| Ekran kasası ↔ çerçeve | **0,2** | `analiz` |
| Ekran camı ↔ çerçeve önü | 2 geride | `arayuz:352` |
| Ekran kasası ↔ direk | 28,3 (şart 20) | `analiz` |
| Omuz bandı ↔ rulman kapağı | **1,0** | [H, glb] |
| Omuz bandı ↔ omuz yuvası / yuva cıvatası | 2,0 / 2,0 | [H, glb] |
| Omuz bandı ↔ pan servosu / boyun plakası | 5,0 / 6,4 | `analiz` `bolge.en_yakin` |
| Omuz bandı ↔ S1 tamburu (montaj 14'te gelecek) | **0,5** | [H, glb] |
| Göğüs bandı ↔ rulman kapağı | 24 | [H, glb] |
| Dil ↔ dudak, y 1005 | en az **0,184** (şart 0,15) | `analiz` `bindirme_bosluk` |
| Omuz bandı tepesi ↔ kafa altı | 65 (1300 ile 1365) | [H, glb; kafa ekranı modelde eski] |

---

## 4. Takma sırası ve sebebi

Kaynakta bu sıra "erişim notlarından çıkarıldı, doğrulanmadı" (`rehber:16088`). Aşağıdaki sebepler bu dosyada ölçüldü.

| Sıra | Ne | Nasıl gelir | Vida | Neden bu sırada | Kaynak |
|---|---|---|---|---|---|
| 1 | Göğüs sağ | Dikişin 16 mm üstünde +x'ten, sonra **aşağı**, esneterek | 3 × M3×6, M5×18 | Dili solun altında | `rehber:16132` |
| 2 | Göğüs sol | 24 mm üstünde −x'ten, sonra aşağı | 3 + 2 × M3×6, M5×18 | 16 mm'de sağ banda değer | `rehber:16168` |
| 3 | VESA taşıyıcı | Cepten, önden, düz | 2 × M6×18 | Cıvatalarına yalnız ekran yokken ulaşılır | `rehber:16205` |
| 4 | Üç fiş, sonra ekran | Önden, ≈ 14° yukarıdan | yok | Fişlere sonra ulaşılmaz (§ 5) | `rehber:16245` |
| 5 | Ekran → taşıyıcı | Arkadan, servis açıklığından | 4 × M4×12 + pul | Biri önden tutar | `rehber:16245` |
| 6 | Çerçeve sağ, sol | Önden, flanşını bandın arkasına esneterek | 8 × M3×6 | Ekranı kapatır; ondan sonra ekran çıkmaz | `rehber:16283` |
| 7 | Omuz sağ | Dikişin üstünde +x'ten, sonra aşağı, esneterek | 3 × M3×6 | Dili solun altında | `rehber:16441` |
| 8 | Omuz sol | −x'ten, aynı | 2 ön, 3 arka × M3×6 | Son bant | `rehber:16509, 16558` |
| 9 | Kol uçları | Travers arkasından ψ 214 yarığına, dışarı | yok | Bant olmadan yarık yok; göbek gelince yarığa ulaşılmaz | `rehber:16592, 16641` |

Süre: F3 43 dk, F4 16 dk [T] (`rehber:16098, 16419`).

### Ters sırada ne olur

| Yanlış sıra | Sonuç [H, yol ölçümü, aksi yazılmadıkça] |
|---|---|
| Ekran, göğüs bantlarından önce | Bant **yandan** gelse ekrana değmez. Ama bant 16–24 mm yukarıdan inmek zorunda; ekran takılıyken yukarı pay yalnız **5 mm**. Bant girmez |
| Ekran, taşıyıcıdan önce ya da ikisi masada birleşik | Birleşik parça önden cebe girer gibi durur, ama M6 başlarının önünde ekran vardır (30–46 mm): **alyan giremez**. Ayrıca düz önden 19 mm'de banda çarpar |
| Çerçeve, ekrandan önce | Ekran çerçevenin içinden geçemez (10,5 mm biner). Çerçeve sökülür |
| Omuz bandı, göğüsten önce | Göğsün dili yukarıdadır; omuz bandının dudağı yandan ve üstten yolu kapatır: göğüs girmez |
| Omuz bandı, ekran vidalarından önce | Olur, ama üstten ışık ve el yolu kapanır; yalnız arka açıklık kalır. Rehber sırası korunmalı |
| Omuz bandı, kollardan sonra | Girmez (§ 1) |
| Göğüs sol, sağdan önce | Yol ölçülmedi. x 0 dikişinde sağın dili solun arkasına iner; rehber sırası korunmalı |
| M5, dikiş vidalarından önce sonuna kadar | Delik tutmayabilir [Ö]: önce hepsi gevşek |

### K55: esneterek geçen beş parça

| Parça | Engel | Ölçü | Kupon |
|---|---|---|---|
| Göğüs sağ, sol | İnişin son 12 mm'sinde orta bandın dili | 10 mm kala önde 6,8, yanda 2,1, arkada 0; ön-yan köşede 7,8 mm girişim (`kupon:231–235`, `rehber:16132`) | `bant-kuponu-alt` ve `-ust` (≈ 42 + 46 dk, `baskı:245–246`), **basılmadı**, yalnız sağ yarı |
| Omuz sağ, sol | Dil değil, **Ø84 deliğin geçeceği rulman kapağı** | Aşağıda | **Yok** |
| Çerçeve sağ, sol | Flanşı bandın iç yüzünde; önden 1–9 mm (`rehber:16299`) | | **Yok** |

- **Yön önemli:** göğüs bandının alt kenarı dilin **dışından** geçer. "Dili arkasına sok" diyen eski metin terstir (`kupon` "Neden iki yol").
- **Göğüste kupon sırası:** önce arka ve yan bölümü indir, en son önü; dudağı dışa, dili içe hafifçe esnet, alet kullanma (`kupon` "Test", madde 1). Bu, gerçek banda da taşınabilir [Ö].
- **Karar:** a geçici (esneterek), oturmazsa b (geometri). Zorlama, bant kırılabilir (`kk:70`, `rehber:16132`). Kupon basılmadan göğüs bandı basılmasın [Ö].

**Omuz için yeni ölçüm [H]:** rehber 16 mm yukarıdan getiriyor. `P108b:248` "en küçük yükseklik aranmadı" diyor. Arandı:

| Yükseklik | Yandan gelirken | İnişte |
|---|---|---|
| 10 mm | Göğüs bandının diline çarpar | |
| **12–14 mm** | Yalnız son 4 mm'de rulman kapağı; kapak cıvatalarına değmez | 6 mm kalana kadar rulman kapağı; son 4 mm serbest |
| 16 mm | Rulman kapağı **ve** M3×12 kapak cıvataları | 16 ile 6 mm arası rulman kapağı |

12 mm'de ve yerinden **5 mm dışarıda** bant tümüyle serbesttir. Yani yan duvarın geçici olarak 5 mm kadar dışa esnemesi gerekir. **Öneri [Ö]:** 16 yerine 12 mm. Gerçek parçayla denenmedi, sol taraf ayna sayıldı.
Göğüs sağda 12, solda 20 mm de yandan serbest çıktı [H]; inişteki dil girişimi değişmez.

### Bırakınca durur mu, el ve alet sığar mı

| Durum | Durur mu [H] | El ve alet |
|---|---|---|
| Göğüs bandı, vidasız | Dudağı orta bandın omzuna oturur ama yana devrilir; ağırlık merkezi x 127 | İki el esnetmede: **ikinci kişi** vidayı tutar [Ö] |
| Göğüs bandı, yalnız M5 | Asılı kalır: ağırlık merkezi vidanın 15 mm altında | M5 yanda, y 1120, açık |
| Taşıyıcı, tek M6 gevşek | Kanalda aşağı kayar, döner | 108 g; tek elle tutulur. Alyan 5 mm, önden düz yol 300 mm açık |
| **Ekran, vidasız** | **Hayır.** Geriye yatıp taşıyıcıya yaslanır, ama altında oturacağı raf yok; cebin alt kenarı 5 mm aşağıda | Biri önden tutar, ya da cebe alttan 5 mm takoz [Ö] |
| Çerçeve | Hayır, vida girene kadar bastırılır | Vida önde, açık |
| Omuz bandı, vidasız | Travers ve yuva üstünde kalır, rulman kapağı yana kaçmasını sınırlar | Üst açık, kafa altı 65 mm yukarıda |

**Ekranın dört M4'ü** en zor alet işidir [H]:

- Vida başları ekranın arkasında, z ≈ 52 (üst) ve 71 (alt). Arka açıklığın düzlemi z ≈ −85. Eksen boyunca uzaklık **≈ 141 mm (üst) ve ≈ 160 mm (alt)**.
- 3 mm alyanın uzun kolu 100 mm (`tasarim/freecad/rehber/rehber_sira.py:62–63`): **dışarıdan yetişmez.**
- Eksen yolu üstte tümüyle boş. Altta 160 mm'de bandın alt kenarını sıyırır: bilyalı uçla birkaç derece eğik girilmeli.
- **Öneri [Ö]:** gövdesi en az 170 mm olan saplı, bilyalı 3 mm alyan. Alım listesinde aranmadı.
- Kısa kolu vidaya sokup uzun kolu dışa çevirmek de olur: 100 mm'lik kol dışa doğru ≈ 160–170° boş döner (bir tur için 60° yeter), içte direğe 13 mm'de çarpar. O zaman el açıklıktan girer: direk ile açıklık kenarı arası yanda 75 − 20 = **55 mm**. El ölçüsü modellenmedi.
- Rehber de "1,58 m'de alet erişimi ölçülmedi" diyor (`rehber:15855`); yukarıdaki ölçüm kabloları saymaz.

**Tek kişi:** göğüs bantları ve omuz bantları zor (iki el esnetir), ekran hayır, çerçeve ve taşıyıcı evet [H].

---

## 5. Ekranın ve kolların kablosu

### Ekrana gelen üç fiş

| Kablo | Nereden | Ekran ucu | Yol / önerilen boy, pay [H] | Kaynak |
|---|---|---|---|---|
| H02 HDMI | Pi, boyundan | 90° HDMI | 757 / 950, **193** | `kablolar:7714` |
| G21 12 V | Göğüs regülatörü (güç katı), direk arkası | 90° DC jak, 18 AWG | 1.376 / 1.720, 344 | `kablolar:3152` |
| U05 dokunmatik | USB hub, port 1 | 90° micro USB | 395 / 640, 245 | `kablolar:7457` |

Üç 90° parça alım listesinde koşullu adaydır (`maliyet:144–146`). HDMI kablosunun stoku bakıldığında yoktu (`maliyet:193`). Jak ölçüsü **doğrulanmadı** (`T7`, `elektrik:519`).

**Ne zaman takılır:** ekran cebin önünde tutulurken, içeri itilmeden [Ö]. En kısa pay 193 mm: ekranı 10 cm önde tutmaya yeter.

**Takılmadan kapanırsa erişilir mi** [H]: güvenme.
- Port duvarı x ≈ −110'da, fişler yana (−X'e) bakar. Üst açıklık x ±75'te biter: 35 mm yana ve köşe arkasına uzanmak gerekir.
- Kasa kenarı ile bandın içi arasında 5 mm var: önden parmak girmez.
- Çerçeve kapanınca ekran öne de alınamaz: 8 çerçeve vidası ve 4 VESA vidası sökülür.

**U05'in hangi ucu bekler:** rehber "dokunmatik USB ucu F5'e kadar boşta" diyor (`rehber:16077, 16245`), öbür yerde "U05 F5'te hub'a" (`rehber:16084`). Birlikte okunuşu: **ekran ucu şimdi takılır, hub ucu bekler.** Hub ucu etiketli, üst açıklığın yanında dursun.

### 12 V: önce ölçüm, sonra fiş

Geçerli kural kablajın 26.12.2026 kararıdır (`kablaj-tasarım:372, 382–383`):

1. İlk enerjide (ders 17) F6 boş kaldı.
2. Ders 15: akü fişi ayrı, tezgâh kaynağı 12,8 V, sınır 2 A, çıkışta 24 Ω / en az 10 W. **11,4–12,6 V** okunmalı.
3. Ancak o zaman ekran bağlanır, **sonra** F6'ya 3 A takılır.

Regülatör ve G20'nin uçları güç katında, eteğin altındadır (yeri öneri: x 56–93, z −247 ile −170, `kablaj3d/referans/blokD-gercekler.md:29`). Etek kapanınca en yakın açıklık H1, x ±32: 24 mm yanda [H]. **Bu yüzden 2. madde montaj 11'den önce yapılmalı** [Ö]. F6'ya sonradan H1'den ulaşılır (`elektrik:378`).
- Jak fişinin metal ucu ekrana takılana kadar bantlı kalır (`rehber:15852`).
- Kutup yönü ters bağlanırsa ekran yanar: fişin kutbu T7'de ölçülmüş olmalı (`T7` Güvenlik).

### İlk ekranlı açılış

Rehber bunu F5 aşama 2'ye koyuyor: F6 atmamalı (`rehber:18617` adımı, `rehber:15852`). Omuz bandı takıldıktan sonra ekran arızası çıkarsa ekran yine öne alınabilir (çerçeve 8, VESA 4 vida), omuz sökülmez [H]. Yine de **öneri [Ö]:** ekranı çerçeveden önce, fişleri takılıyken bir kez aç. Bunun için akü bağlanır: ayrı ve kısa bir enerji adımıdır, el robotun içinde değilken yapılır. Karar gerekli (§ 9).

### Kol servo uçları (F4 sonu)

- Omuz başına 3 uç: S2, dirsek, bilek. Yol: travers arkası → dışa → **ψ 214 yarığı, 12 × 6 mm** → dışarı (`rehber:16592`).
- El üst arka açıklıktan girer. Yolun beş köşesine elin 0,5–23 mm yakınına kadar engelsiz yol ölçülmüş; kabloyla denenmedi (`rehber:16322`).
- Fişin 12 × 6 yarıktan geçip geçmediği **kayıtta yok**: üç fiş ayrı ayrı mı, önce kabuksuz mu, denenmeli.
- Bu uçlar kabuktan önce döşenmiş olmalı; ders planı onları ders 16'ya koyuyor (`kabuk-govde.md` § 5 ve § 8, madde 1).

### Kapanmadan bitmiş olması gerekenler

| İş | Neden şimdi | Kaynak |
|---|---|---|
| Kablaj 12, 13, 14 ve 17 | Boyun ve kafa hatları travers çevresinden geçer | `PLAN.md:122` |
| Ders 15'in regülatör ve ESP32 uçları | Etek altında | yukarıda; `rehber:14189` |
| Hub uzatması (U03), ESP32 USB (U06) ve U05'in hub uçları y ≈ 1.085–1.157'de, etiketli | F5'te hub'a takılacak; ≈ 150 mm kapak payı | `rehber:14189`, K2 kontrolü |
| Pan ve tilt tam açıda elle çevrildi | Omuz bandı boynu sarar | K2 kontrolü |
| Boyun cıvataları ve omuz yuvası sıkı | Bandın altında kalır. Yuvanın üst M6'sına bantta Ø14 erişim deliği var (x ±86, `arayuz:429`) | `M6:149–150` |
| Kafa 12 V hattı direğin ön yüzünden geçiyorsa taşıyıcının M6 yerinde değil | Çakışma doğrulanmadı | `rehber:16090` |

---

## 6. Kontroller

| Ne zaman | Bak / dene | Beklenen |
|---|---|---|
| Başlamadan | Akü fişi ayrı; A3–Y3 DC 20; F6 yuvası | 0 V; F6 boş |
| Başlamadan | Omuz yuvasının tepesi | y 1300'ü aşmıyor; servo aşağıda, yuva doğru |
| Başlamadan | Isıl gömme say | 9, 6, çerçeve 4 + 4, omuz 4, 2 |
| Başlamadan | Cep üst kenarı | Destek temiz, kenar kırık değil (`rehber:16077`) |
| Göğüs bandı oturunca | Sentille y 1005 dikişi, ön, yan, arka | ≤ 0,5 mm (`kupon` karar ağacı) |
| Göğüs, omuz, çerçeve | Beyazlama, çatlak | Yok. Varsa dur (K55) |
| Taşıyıcı | İki M6'yı sıktıktan sonra aşağı bastır | Kanalda kaymıyor |
| Ekran cebe girmeden | Üç fiş takılı, jak kutbu T7 kaydıyla aynı | Fişler dibe oturdu; kablo kasayla direk arasında ezilmiyor |
| Ekran | Kasa ile cep arası | Çepeçevre ≈ 5 mm, değmiyor |
| Çerçeve | Camla açı, köşeler | Aynı açı, cam 2 mm geride, dört köşe eşit |
| Omuz bandı | Rulman kapağı çevresi | Değmiyor (pay 1 mm) |
| Omuz bandı | Boynu elle iki yana çevir | Banda sürtmüyor (`rehber:16408`) |
| Omuz bandı | Ø84 delik ve yarık | Temiz; tambur ile bant arası yalnız 0,5 mm kalacak |
| Son | Her omuzda 3 uç dışarıda, etiketli | 6 uç; çekince oynar, ezilmiyor |

---

## 7. Bölümü yazarken

- **İki yarı ayrılmalı** [Ö]: önce göğüs + ekran (sıra 1–6), sonra omuz (7–9). İkisinin sebebi de başka: biri kabloya ve ekrana, öbürü kollara bağlı.
- **Yanlış yol sorusu** [Ö]: "Ekran neden şimdi?" Doğru cevap 5 mm paydır.
- Rehberin uçuş çizgisi göğsü ve omzu düz yandan getiriyor. Çizimde önce yandan, sonra aşağı iki parçalı yol gösterilmeli (`P108b:215`).
- Esnetme gösterilirken "denenmedi" yazısı ekranda dursun; kupon sonucu gelince metin yenilenir (`kupon` karar ağacı).

---

## 8. Çelişkiler

| # | Bir kaynak | Öbür kaynak | Esas alınan ve neden |
|---|---|---|---|
| 1 | F3'te F6 takılır, akü bağlanır, regülatör ölçülür, sonra fişler (`rehber:15852`, 21.11) | F6 ders 15'in yüklü ölçümüne kadar boş; ölçüm tezgâh kaynağıyla, akü ayrı (`kablaj-tasarım:372, 383`, 26.12) | **kablaj-tasarım**: yeni ve daha güvenli |
| 2 | İlk enerji kabuktan sonra (`rehber` F1, F5) | Kabuktan önce, ders 17 (`PLAN.md:122`) | **PLAN** |
| 3 | Ders 15 montaj 11–13 ile birlikte (`PLAN.md:123`) | G21 ve U06'nın alt uçları kabuktan önce (`rehber:14189, 14347`) | **rehber**; ders bölünmeli |
| 4 | Göğüs bandının "dilini orta bandın arkasına sok" (eski rehber metni) | Dudak dilin dışından geçer (`kupon` "Neden iki yol"; `rehber:16132` düzeltilmiş) | **kupon** |
| 5 | Göğüs +x'ten düz çekilebilir gibi (çizim) | +x'te 1–159 mm iç içe (`rehber:16151`); burada da ölçüldü [H] | **Ölçüm** |
| 6 | Omuz bandı 16 mm yukarıdan (`rehber:16441`) | 12–14 mm'de kapak cıvataları engel olmuyor [H] | Rehber kayıtlı, 12 mm öneri; denenmedi |
| 7 | Göğüs ekranı Nextion, M3 vidalı, omuz 6 × M3×6 (`M6:130–131`) | 11,6" ekran, VESA M4, omuz 8 × M3×6 (`rehber:15852, 16323`) | **rehber** |
| 8 | Göğüs ekranı 10,1" (B) satırı (`maliyet:70`, v2) | 11,6" (`maliyet:191`, v3; `README.md:50`) | **191**; eski satır alınmamalı |
| 9 | "Dokunmatik USB ucu F5'e kadar boşta" (`rehber:16077`) | "U05 F5'te hub'a" (`rehber:16084`); uçlar hub ve ekran (`kablolar:7457`) | Ekran ucu şimdi, hub ucu F5 (§ 5) |
| 10 | Regülatör çıkışı "klemens" (`rehber:15852`, `kablolar:3152`) | Satıcı fotoğrafında delikli lehim pedi (`blokD-gercekler.md:29`) | **Ped**; parça gelince bakılır |
| 11 | Taşıyıcı rengi beyaz PETG (eski tablo) | PETG-CF (`baskı:73`, `bom:29`) | **PETG-CF** |

---

## 9. Bilinmeyenler

### Proje sorumlusunun kararı

1. **K55 kuponu ne zaman basılacak.** Göğüs bandı (≈ 9,7 sa) ondan önce basılmamalı [Ö]. Omuz ve çerçeve için kupon istenecek mi.
2. **Omuz 12 mm mi 16 mm mi:** rehber metni değişsin mi.
3. **Ders 15 ve 16'nın bölünmesi** (`kabuk-govde.md` § 9).
4. **Ekranın ilk enerjisi:** çerçeveden önce kısa bir deneme mi, F5 aşama 2 mi.
5. **Uzun 3 mm alyan** alınacak mı.

### Parça gelince ölçülecek

| Ne | Neden |
|---|---|
| Kasanın dış ölçüsü ve V1 / V2 | Cep payı 5 mm, çerçeve payı yalnız 0,2 mm. **Çerçeve ve taşıyıcı ekran gelmeden basılmasın** (`baskı:169–172`) |
| VESA deliklerinin yeri ve derinliği | Plaka yarığı ±8 mm ayar verir; vida 5,2 mm girer |
| Port duvarı, fiş yönü, jak çapı ve kutbu | Üç 90° fiş buna göre alınır |
| Ekranın ağırlığı | 1.079 g kutuyla olabilir |
| Servo uzatma fişinin eni ve kalınlığı | Yarık 12 × 6 mm |

### Denenmeden bilinmeyecek

- Beş parçanın esneyip yerine oturup oturmadığı, kaç kez sökülüp takılabildiği.
- Elin üst arka açıklıktan VESA vidalarına, travers arkasına ve yarığa kablolar varken ulaşıp ulaşmadığı.
- Taşıyıcının M6'larının ekran ağırlığını kaydırmadan tuttuğu; sıkma değeri kayıtta yok.
- Çekiç somunun kanala önden döndürülerek oturduğu: rehber ölçmedi (`rehber:16205` adımı).
- Boyun tam dönerken üst kapağın kabloya sürtüp sürtmediği.
