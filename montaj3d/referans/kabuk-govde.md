# Montaj 12 · Gövde bantları (F2): alt, uzatma 1, uzatma 2, orta bant ve hoparlör

Derlendi 27.12.2026. Yalnız okuma ve ölçüm: hiçbir bant basılmadı, hiçbir adım gerçek parçayla denenmedi.
İşaretler: **[C]** CAD ya da CAD analizi · **[K]** proje kaydı · **[S]** satıcı bilgisi · **[H]** bu dosyada yapılan hesap · **[Ö]** öneri (karar değil) · **[T]** tahmini.
Koordinat (mm): X sağ-sol, Y yukarı (yer = 0), Z ileri (yüz +Z). **"Sağ" = robota önden bakanın sağı = +X = robotun kendi solu.**

Kısaltılan yollar: `rehber` = `rehber/veri/rehber-veri.json` · `arayuz` = `tasarim/freecad/arayuz.py` · `analiz` = `tasarim/freecad/kabuk/kabuk-analiz.json` · `bom` = `tasarim/freecad/kabuk/kabuk-bom.csv` · `baskı` = `planlama/baski-listesi.md` · `kablolar` = `planlama/adim3/kablolar.json` · `elektrik` = `planlama/adim3/elektrik.md` · `M6` = `planlama/adim4/M6-montaj-sirasi.md` · `F10d` = `planlama/d158/F10d-gunluk.md` · `ders-plan` = `kablaj3d/src/dersler/dizin.js:15–21` · `kablaj-tasarım` = `kablaj3d/TASARIM.md`.
"glb" = `rehber/veri/robot.glb` köşe noktalarından okunan gerçek kutu. "Yol ölçümü" = glb ağıyla, `tasarim/freecad/rehber/rehber_giris.py` yöntemi (ışın aralığı 0,5 mm, eşik 0,2 mm); plastiğin esnemesi hesaba katılmaz.

**Dikiş nasıl çalışır, vida neden dışarıdan girer, kavrama ve yanlış vida tuzakları: `kabuk-etek.md` § 3.** Burada yalnız gövdeye özgü olan yazılı.

## Önce bunu bil

1. **Gövde bantları kolay bölümdür:** sekizi de yandan düz girer, K55 (esneterek geçirme) burada yok. Yol ölçümünde engel çıkmadı (§ 4).
2. **Sıra aşağıdan yukarı, bu zorunlu.** Üst bandın dudağı alttakinin dilinin dışına biner. Üst bant önce takılırsa alttaki ne yandan ne alttan girer (§ 4).
3. **Aynı katta sağ ile solun sırası modelde fark etmiyor.** Rehber sağı önce takar; o sıra korunsun, ama "yoksa girmez" deme (§ 4).
4. **Orta bantların braketi yok.** Öteki altı bandı M5×18 tutar; orta bandı yalnız üçer dikiş vidası ve öndeki iki vida tutar. Vida girene kadar elde tutulur (§ 3).
5. **Bu bölüm kablaj için kapıdır.** Direk boyunca çıkan kabloların hepsi, **kol servo uzatmaları dahil**, bundan önce döşenmiş olmalı. Ders planı kol kablolarını kabuktan sonraya koyuyor: çelişki (§ 5, § 8).
6. **Uzatma 1 ile uzatma 2 gözle aynı, gerçekte farklı:** üst dilin köşesi ≈ 1 mm başka. Baskıdan çıkınca etiketle (§ 2).
7. **Hoparlör orta bant sağa masada takılır,** kablosu bant yerine itilmeden lehimlenir (§ 5).

---

## 1. Kapsam ve ön koşul

**Kapsam:** F2 = 8 bant, hoparlör ve kabı (`montaj3d/PLAN.md:109`, `rehber:15038`). Arka servis kapağı bu bölümde **takılmaz**, F5'te gelir (`PLAN.md:113`).

### Sıradaki yeri

| Konu | Durum | Kaynak |
|---|---|---|
| Önce bitenler | Montaj 1–11; kablaj 1–14 ve 17 (ilk enerji) | `PLAN.md:119–123` |
| Yanında giden | Kablaj 15; bir kısmı montaj 11'den de önce bitmeli [Ö], § 5 | `PLAN.md:123` |
| Sonra gelen | Montaj 13 (göğüs, ekran, omuz bantları) → 14–16 (kollar) → kapaklar | `PLAN.md:110–113` |

### Bölüme gelindiğinde

| Ne | Durum | Kaynak |
|---|---|---|
| Etek | 8 dikişte ve 6 brakette vidalı; acil stop ve ana anahtar etekte; H1 ve H2 delikleri açık | `kabuk-etek.md` § 1 "Ders bitince değişen" |
| 6 gövde braketi (y 400, 530, 688; sağ ve sol) | **Takılı**, montaj 8'de. 3 mm Al, dış ayağında M5 perçin somun | `PLAN.md` bölüm tablosu; `montaj3d/referans/omuz.md`; `arayuz:456` |
| y 1095 braketleri | Takılı; montaj 13'te kullanılır | aynı |
| Direk, travers, omuz yuvaları, boyun, kafa | Takılı | `PLAN.md:119–122` |
| Kollar | **Yok** (montaj 14–16) | `PLAN.md:111–113` |
| Bantların ısıl gömmeleri | **Hazırlıkta basılmış**: 47 adet M3 | § 2; `rehber:15524` |
| Gövde kabloları | Direğe bağlı, uçları yerinde bekliyor | K2, `rehber:13847`; § 5 |

### Neden kollardan önce

- Bir yan bant yerine girerken yanda **138 mm** (sağ) ya da **126 mm** (sol) boş yol ister [H, yol ölçümü]. Kol takılıyken üst kol tüpü x ±157'de başlar [C, glb]: yol kapalıdır.
- Omuz bandı da kollardan önce olmak zorundadır ve göğüs bandına, o da orta banda biner. Zincir gövdeden başlar (`M6:151` "Kollar kabuk bittikten sonra takılır"; `planlama/proje-plani.md:143–147`).

### Enerji durumu

İşe başlarken robot enerjisizdir: şarj kablosu çıkık, anahtar OFF, mantar basılı, akü fişi (XT60) ayrı, ana sigorta çıkık. Sıra ve ölçüm `kabuk-etek.md` § 1 "Enerji durumu" ile aynı [Ö]. Kaynak kaydı: K2 "Enerjisiz çalış: akü XT60 ayrık" (`rehber:13851`).
Bu bölümde lehim var (hoparlör): lehim robotun dibinde yapılacağı için akü fişinin ayrı olması şarttır.

### Bölüm bitince değişen

Gövde y 263'ten y 1018'e kadar kapalı [C]. Arkada servis açıklığı (x ±80, y 815–1005, `arayuz:431`) F5'e kadar açık. Hoparlör bağlı. Direğin altı ve gövde braketlerinin M6 cıvataları artık bantların arkasında (§ 5).

---

## 2. Parça listesi

### Bantlar

Hepsi PETG, duvar 3 mm (`arayuz:324`), basılmadı (☐, `baskı:276–283`). Desteksiz, alt kenarı tablada.

| # | Ad | Kimlik | x | y | z | Ağırlık merkezi x / y / z | Kütle g | Baskı sa |
|---|---|---|---|---|---|---|---|---|
| 1 | Alt bant sağ | p0205 | −12 ile 125 | 263 ile 488,5 | −85 ile 85 | 77 / 375 / 0 | 284,9 | 6,23 |
| 2 | Alt bant sol | p0206 | −125 ile 0 | 263 ile 488,5 | −85 ile 85 | −82 / 375 / 0 | 266,8 | 5,84 |
| 3 | Uzatma 1 sağ | p0207 | −12 ile 125 | 476,5 ile 646 | −85 ile 85 | 81 / 561 / 0 | 213,6 | 4,67 |
| 4 | Uzatma 1 sol | p0208 | −125 ile 0 | 476,5 ile 646 | −85 ile 85 | −86 / 561 / 0 | 200,6 | 4,39 |
| 5 | Uzatma 2 sağ | p0209 | −12 ile 125 | 634 ile 803,5 | −85 ile 85 | 81 / 719 / 0 | 213,6 | 4,67 |
| 6 | Uzatma 2 sol | p0210 | −125 ile 0 | 634 ile 803,5 | −85 ile 85 | −86 / 718 / 0 | 200,6 | 4,39 |
| 7 | Orta bant sağ | p0211 | −12 ile 149,8 | 791,5 ile 1018,4 | −88 ile 126,2 | 98 / 906 / 20 | 259,0 | 5,66 |
| 8 | Orta bant sol | p0212 | −149,8 ile 0 | 791,5 ile 1018,4 | −88 ile 126,2 | −102 / 907 / 18 | 249,1 | 5,45 |

Kaynak: kutu ve ağırlık merkezi glb [C]; kütle `bom:32–39` [C]; süre `baskı:276–283`.
Toplam 8 bant: **1.888,2 g**, 41,3 saat baskı [H].

- Sağ bant hep **12 mm daha geniştir** (x −12'den başlar): dil sağdadır, solun dudağı üstüne gelir.
- Her bandın üst ucu dikişten 12 mm yukarı çıkar: 476,5 + 12 = 488,5 [H]. O 12 mm, bir üst bandın arkasında kalan dildir.
- **Uzatma 1 ile uzatma 2 aynı görünür ama aynı değildir.** Dış kutuları ve kütleleri eştir; üst uçtaki dilin köşesinde ≈ 1 mm fark vardır (en çok 0,96–1,18 mm) [H, glb yüzey karşılaştırması]. Dil ile dudak arası yalnız 0,25 mm olduğu için yer değiştirirlerse dikiş oturmayabilir. Baskıdan çıkınca **1 ve 2 diye etiketle** [Ö].

### Hoparlör grubu

| Ne | Kimlik | Kütle g | Kaynak |
|---|---|---|---|
| Hoparlör 4 Ω 3 W, 40 × 20 | p0438 | 27,0 | `bom:54`; satın alınan: "Speaker 4 ohm 3W 40mm" `planlama/maliyet.json:79` |
| Kap ön halka | p0236 | 2,7 | `bom:41` |
| Kap arka (flanşlı) | p0237 | 7,0 | `bom:40` |
| Kelepçe | p0238 | 4,3 | `bom:42` |
| Köpük ped | p0443 | kayıtta yok | `rehber:15168` |

Grup 41,0 g [H]. Orta bant sağ ile birlikte ≈ 300 g. Yeri x 45, y 982,5 (`arayuz` `SES_USB.hoparlor`). **Kap, kulak ve kelepçe ölçüsü varsayımdır**, ürün görülmeden kesinleşmez (`rehber:15469`).

### Bağlantı elemanları

| Ne | Tip | Adet | Alyan | Kaynak |
|---|---|---|---|---|
| Bindirme vidası | M3×6 ISO 7380 | **32** | 2 | `rehber:15043`; sayım § 3 |
| Braket vidası | M5×18 ISO 7380, pulsuz | **6** | 3 | `rehber:15043`; `arayuz:1035–1040` |
| Hoparlör kelepçesi | M3×20 DIN 912 | **2** | 2,5 | `rehber:15043` |
| Perçin somun | M5, braketlerde hazır (flanş Ø10 × 1, gövde Ø7 × 9; ölçüler [T]) | 6 | yok | `arayuz:1039–1041` |
| Isıl gömme | M3, hazırlıkta basılı | 47 | yok | aşağıda |

Isıl gömme dağılımı [H, `rehber` ve glb sayımı]:

| Alt sağ | Alt sol | Uz. 1 sağ | Uz. 1 sol | Uz. 2 sağ | Uz. 2 sol | Orta sağ | Orta sol |
|---|---|---|---|---|---|---|---|
| 7 | 3 | 7 | 3 | 7 | 3 | **11** (y 1005 dikişi 3, x 0 ön 2, arka kapak 4, hoparlör 2) | **6** (y 1005 dikişi 3, arka kapak 3) |

**Alet:** alyan 2, 2,5 ve 3; havya (`rehber:15044`). Multimetre.

---

## 3. Bağlantı noktaları

### Dikişler ve vidalar

| Dikiş | Dil ve ısıl gömme (altta) | Dudak ve vida (üstte) | Vida yerleri | Adet |
|---|---|---|---|---|
| y 476,5 | Alt bant | Uzatma 1 | y 482,5: ön ve arkada x ±48, yanlarda z 0 | 3 + 3 |
| y 634 | Uzatma 1 | Uzatma 2 | y 640: aynı yerler | 3 + 3 |
| y 791,5 | Uzatma 2 | Orta bant | y 797,5: aynı yerler | 3 + 3 |
| x 0, alt bant | Sağ | Sol | x −6: ön ve arkada y 330, 420 | 4 |
| x 0, uzatma 1 | Sağ | Sol | x −6: ön ve arkada y 506,2 ve 616,2 | 4 |
| x 0, uzatma 2 | Sağ | Sol | x −6: ön ve arkada y 663,8 ve 773,8 | 4 |
| x 0, orta bant | Sağ | Sol | x −6: **yalnız önde** y 865, 955 | 2 |

Toplam 18 + 14 = **32** [H]. Dikiş yükseklikleri `arayuz:424–427`; kim altta kim üstte `analiz` `vida_kontrol` (`ic` / `dis`); vida yerleri glb.
Bant başına vida: alt sağ 0, alt sol 4, uzatma sağ 3'er, uzatma sol 7'şer, orta sağ 3, orta sol 5.
Üst dikişte (y 1005) vida yok: oraya göğüs bandı biner, montaj 13.

**Orta bandın arkasında x 0 dikişi yoktur:** orada servis açıklığı var. İki yarı arkada F5'e kadar birbirine bağlı değildir [H, `arayuz:431`].

### Braket vidaları

| Bant | Braket adı | M5 yeri | Baş altı x |
|---|---|---|---|
| Alt sağ / sol | y 400 | y 425, z 0 | ±121,56 |
| Uzatma 1 sağ / sol | y 530 | y 555,25, z 0 | ±124,70 |
| Uzatma 2 sağ / sol | y 688 | y 712,75, z 0 | ±124,70 |

Braket adı alt kenarın yüksekliğidir; M5 deliği 25 mm üstündedir (baş altı `analiz` `baglanti_kontrol`; yükseklik `arayuz:456–457`: 400 + 25, 530,25 + 25, 687,75 + 25) [H]. Rehberdeki "y 400 braketine" sözünü vida yeri sanma.

**Vida yönü** [H, `arayuz:413–423`]: alt bant ve uzatmalarda duvar neredeyse dik (yanda en çok atan(13 / 213,5) = 3,5°), alyan yatay tutulur. Orta bandın ön yüzü y 960'tan sonra öne açılır, ama bu bölümün vidaları (en üst y 955) o eğimin altındadır.

### Kavrama ve sıkışma

| Bağlantı | Sonuç | Kaynak |
|---|---|---|
| M3×6 dikişte | 4,45 mm diş; kurallar `kabuk-etek.md` § 3 ile aynı | [C] `analiz` `vida_kontrol` |
| M5×18 brakette | Ucu braket iç yüzünden **5,3 mm** içeride, perçin somunda 0,7 mm kalır; baş 0,3 mm oturmanın içinde | [C] `analiz` `baglanti_kontrol`; `rehber:15458` |
| M5 perçin somunun flanşı | Bandın cebinde, kabuğa **0,09 mm** pay | [C] `analiz`; ayrı yoldan 0,09 [H] |
| Hoparlör M3×20 | Isıl gömmede ≈ 5 mm | [H] |

**Yanlış vida tuzakları** [H]: brakete M5×16 girerse 3,3 mm tutar, kararla 18'e çıkarıldı (`arayuz:1035`). M5 deliğine 2 mm alyan boşa döner, 3 mm ister. Dikişe M3×8 dibe vurur (`kabuk-etek.md` § 3).
Sıkma değeri (N·m): **kayıtta yok.**

### Komşulara aralık

| Komşu | Aralık mm | Kaynak |
|---|---|---|
| Alt bant ↔ etek üst plakası | **1,00** | `arayuz:381`; glb'den aynı [H] |
| Dil ↔ dudak | 0,25; y 791,5'te 0,249; orta bandın x 0 dikişinde 0,205 | `analiz` `bindirme_bosluk` |
| Bant ↔ braket ayağı | 0 (dayanır) | `analiz` `baglanti_kontrol` |
| Alt bant ↔ direk | 54 | [H, glb] |
| Uzatma 1 ve 2 ↔ direk | 56 | [H, glb] |
| Orta bant ↔ direk | 57 | [H, glb] |

Yani bant ile direk arasında kablo için bolca yer var; sıkışma ancak braket ayağında ve dikişte olur [H].

---

## 4. Takma sırası ve sebebi

| Sıra | Ne | Nasıl gelir | Vida | Neden bu sırada | Kaynak |
|---|---|---|---|---|---|
| 1 | Alt sağ | +x'ten düz | M5×18 | En altta; dili hem yukarıda hem x −12'de | `rehber:15524` |
| 2 | Alt sol | −x'ten düz | 4 × M3×6, M5×18 | Sağın diline biner | `rehber:15549` |
| 3 | Uzatma 1 sağ | +x'ten | 3 × M3×6, M5×18 | Alt bandın diline biner | `rehber:15583` |
| 4 | Uzatma 1 sol | −x'ten | 3 + 4 × M3×6, M5×18 | Aynı | `rehber:15614` |
| 5 | Uzatma 2 sağ | +x'ten | 3 × M3×6, M5×18 | Uzatma 1'in diline biner | `rehber:15650` |
| 6 | Uzatma 2 sol | −x'ten | 3 + 4 × M3×6, M5×18 | Aynı | `rehber:15684` |
| 7 | *Masada:* orta bant sağ + hoparlör | ön halka → hoparlör → arka kap → köpük → kelepçe | 2 × M3×20 | Yalnız bandın iç yüzünden takılır | `rehber:15726`, `15045` |
| 8 | Hoparlör kablosu, sonra orta bant sağ | Lehim, sonra +x'ten | 3 × M3×6 | Lehim ucu bant yerine girince arkada kalır | `rehber:15754` |
| 9 | Orta bant sol | −x'ten | 3 + 2 × M3×6 | Son parça | `rehber:15801` |

Süre 70 dk [T] (`rehber:15474`). Rehber uzatmaların sırası için "doğrulanmadı" diyor (`rehber:15042`); aşağıdaki ölçüm onu destekliyor, gerçek parçayla yine denenmedi.

### Yol ölçümü [H]

Bant, kendi ısıl gömmeleriyle birlikte yandan dışarı çekildi; o ana kadar robotta olan her parça engel sayıldı.

| Bant | Yön | Sonuç |
|---|---|---|
| Alt sağ / sol | ±x | 261 mm boyunca engel yok |
| Uzatma 1 sağ / sol | ±x | 138 / 126 mm'de ayrılır, engel yok |
| Uzatma 2 sağ / sol | ±x | 138 / 126 mm, engel yok |
| Orta sağ (hoparlörle) / sol | ±x | 138 / 126 mm, engel yok |

`F10d:196–197` aynı sonucu veriyor (±x serbest, 138–157 mm).

### Ters sırada ne olur

| Yanlış sıra | Sonuç |
|---|---|
| Uzatma 1 alt banttan önce | **Alt bant hiç girmez.** Yandan: dili, uzatmanın dudağının içinden geçmek zorunda kalır, ilk milimetrede çarpar. Alttan: etek üst plakası 1 mm altında, yol yok [H, yol ölçümü] |
| Uzatma 2, uzatma 1'den önce | Uzatma 1 yandan girmez; alttan çekince y 530 perçin somunu bandın cebinde kalır (8,5 mm) [H] |
| Orta bant, uzatma 2'den önce | Uzatma 2 aynı iki sebeple girmez [H] |
| Aynı katta sol önce, sonra sağ | **Modelde girer**, dört katta da engel yok [H]. Sağın dili solun dudağının arkasına yandan kayar. Rehber sırası kolaylık içindir: sağdaki dil, sola dayanak olur |
| Bir katın iki yarısı bitmeden üst kat | Aynı yandaki üst bant takılıysa alttaki yarı giremez [H, birinci satırdan]. Çapraz durum (üstte sağ, altta sol eksik) ölçülmedi: katı bitirmeden çıkma [Ö] |
| Hoparlör, orta bant takıldıktan sonra | Vidaları ve kabı iç yüzde. Arka açıklıktan (160 × 190 mm) direğin önüne uzanmak gerekir; erişim **ölçülmedi** |
| M5, dikiş vidalarından önce sonuna kadar | Delikler tutmayabilir [Ö]: önce hepsini gevşek tuttur, dikiş kapanınca sık. Rehber de "bindirmeleri bağla, sonra M5" diyor (`rehber:15042`) |

### Bırakınca durur mu, el ve alet sığar mı

| Durum | Durur mu [H] | El ve alet |
|---|---|---|
| Alt bant, yalnız M5 gevşek | Asılı kalır: vida y 425, ağırlık merkezi y 375, yani **50 mm altında**. Etekteki gibi dönüp devrilmez | Vida yanda, y 425, önü açık |
| Alt bant, vidasız | Hayır; 1 mm düşüp eteğin üst plakasına oturur, dışa devrilir | **1 mm karton ya da pul** koy: bant tam yüksekliğinde durur, M5 deliği karşılaşır [Ö] |
| Uzatma, vidasız | Dudağı alttaki bandın omzuna oturur; yana devrilmesine yalnız braket ve dil karşı koyar. Güvenme | M5 y 555 ve 713; ağırlık merkezi vidanın ≈ 6 mm üstünde, tek vidayla nötre yakın |
| Orta bant, vidasız | Hayır. Ağırlık merkezi dikişten ≈ 109 mm yukarıda, braketi yok | Bir el bantta; önce yan vida (z 0), sonra ön ve arka |

- **Tek kişi yapabilir mi:** evet görünüyor [H]. En ağır parça ≈ 300 g; bütün vidalar dışarıda, y 330 ile 955 arasında. Orta bantta ikinci el işe yarar. Denenmedi.
- **Alyan sığar mı:** kollar yokken bandın dışında engel yok; kısa kol 16 mm, uzun kol 80 mm (2 mm alyan, `tasarim/freecad/rehber/rehber_sira.py:62–63`) serbest döner [H].
- Arkada x 0 vidaları için robotun arkasına geçmek gerekir.

---

## 5. Kablo tarafı

### Bu bölümde bağlanan tek kablo: hoparlör (AU3)

| Özellik | Değer | Kaynak |
|---|---|---|
| Yol | Kafadaki PAM8403 → boyun → travers arkası → sağ ön → göğüs altı | `rehber:15464` |
| Tel | 2 × 0,50 mm² kordon, iki ucu lehim | `rehber:15464`; `kablolar:8080` |
| Boy | Yol 824, önerilen 1.030 mm; pay **206 mm** [H] | `kablolar:8080` kaydı |
| Kutup | L+ → +, L− → −. Hangi damarın + olduğu, kafa ucu lehimlenmeden önce ölçülüp işaretlenir | `rehber:15754, 14294` |

- **Ne zaman:** hoparlör banda masada takılır; bant robotun sağında, yerinin 100–150 mm dışında tutulurken lehimlenir; sonra itilir [Ö]. 206 mm pay buna ancak yeter: lehimden önce ölç.
- Lehimlenmeden kapanırsa arka açıklıktan ulaşmak gerekir; hoparlör direğin önündedir (z ≈ 92–106), erişim ölçülmedi.
- Bant sökülürse kablo banda bağlıdır: çekme.

### Bant kapanmadan bitmiş olması gerekenler

Kaynak K2 "Kabuktan önce dur" (`rehber:13847–14415`). Dersler `ders-plan`.

| Kablo | Ne bitmiş olmalı | Ders planında nerede | Kaynak |
|---|---|---|---|
| Kafa 12 V, pan ve tilt, hub uzatması, HDMI, hoparlör (G17, S09, S10, U03, H02, AU3) | Boyundan inmiş, direğe bağlı, kafa uçları takılı | Ders 14 | `rehber:14232, 14294` |
| Kol servo uzatmaları (S01–S08) | Kart ucu takılı; direk arka yüzü → travers arkası; kol uçları orada bekler | **Ders 16**, yani kabuktan sonra: **çelişki** | `rehber:13896`; `PLAN.md:123` |
| Göğüs ekranı 12 V (G21) | Regülatör ucu bağlı; jak ucu ekran arkasında, bantlı | Ders 15 | `rehber:14347` |
| ESP32 USB (U06) | ESP32 ucu takılı; üst ucu y ≈ 1.085–1.157'de bekler | Ders 15 | `rehber:14189` |

**Neden:** bu kabloların alt uçları eteğin altında, yolları direğin arkasında, y 263–815 arasındadır. Bantlar kapanınca o aralıkta **hiç açıklık yoktur** [H: servis açıklığı y 815'te başlar]. Kablo bağı takılamaz, yeni kablo ancak yukarıdan sarkıtılır.
**Öneri [Ö]:** ders 16 ikiye bölünsün: "uzatmaları döşe" montaj 11'den önce, "servolara bağla" montaj 16'dan sonra. Ders 15 de öyle: regülatör yüklü ölçümü, G21'in regülatör ucu ve U06'nın ESP32 ucu **montaj 11'den önce**; ekran uçları montaj 13'te; hub uçları F5'te.

### Kapanmadan yapılacak denetimler

| Denetim | Beklenen | Kaynak |
|---|---|---|
| Kablaj 17 (ilk enerji) bitti mi | Bitti; kabuk onun için açık bırakılmıştı | `PLAN.md:122` |
| Her hat iki ucundan etiketli, süreklilik ölçüldü | Evet | K2 kontrol listesi, `rehber:13847` adımı |
| Pan ve tilt elle tam açıda | Boyundaki 5 kablo gerilmiyor | aynı |
| Göğüs regülatörü ekransız 12,0 V'a ayarlı | Ders 10'da yapıldı; F6 yuvası **boş** | `kablaj-tasarım:372` |
| Üçü sağda üçü solda, 6 braketin M6 cıvataları | Sıkı. Bu bölümden sonra y 415–728 arasındaki 12 M6'ya bant sökmeden ulaşılmaz | [H]: M6 yerleri braket tabanı + 15 ve + 40 (`arayuz:457`) |

### Kapanınca erişilemeyenler

- y 400, 530 ve 688 braketlerinin M6 cıvataları; direğin y 815 altındaki bütün kablo bağları.
- Güç katına üstten bakış: eteğin üst açıklığı alt bandın içinde kalır.
- Yeniden ulaşmak için o kattaki bant sökülür; ama üstteki bant sökülmeden alttaki çıkmaz (§ 4). Alt banda ulaşmak = sekiz bandı ve göğüs grubunu sökmek [H].

---

## 6. Kontroller

| Ne zaman | Bak / dene | Beklenen |
|---|---|---|
| Başlamadan | Akü fişi ayrı; A3–Y3 DC 20 | 0 V |
| Başlamadan | Altı M5 perçin somuna vidayı elle birkaç tur ver | Somun dönmez, vida rahat girer |
| Başlamadan | Isıl gömme say (§ 2) | 7, 3, 7, 3, 7, 3, 11, 6 |
| Başlamadan | § 5 tablosundaki kabloların uçları yerinde mi | Hepsi; eksik varsa **bant takma** |
| Alt bant | Etekle arası | Çepeçevre ≈ 1 mm, değmiyor |
| Her M5 | Baş yuvasında mı | 0,3 mm oturmanın içinde (`rehber:15458`) |
| Her dikiş | Tırnağı gezdir | Basamak yok, dil görünmez |
| Her bant | Arkasına el feneriyle bak | Kablo ve bağ ucu dikişte ya da braket ayağında sıkışmamış (`rehber:15458`) |
| Hoparlör, masada | Kap ızgara deliklerine ortalı, kelepçe tutuyor | Sallanmaz |
| Hoparlör, lehimden sonra | İki damar arası direnç, ses bölümü değil Ω | ≈ 4 Ω [T]; kafa ucu bağlıysa farklı okunabilir |
| Hoparlör kablosu | Kelepçe köprüsünün altı | Ezilmiyor; kutup işaretli |
| Son | Pan'i elle iki yana çevir | Kablo bantlara takılmıyor |

---

## 7. Bölümü yazarken

- **Bir kat öğretilir, ikisi tekrarlanır:** uzatma 1 ayrıntılı, uzatma 2 aynı iş (`PLAN.md:115` kuralı). Fark yalnız yükseklik: 476,5 / 634 ve M5 y 555 / 713 [Ö].
- **1 ile 2'yi karıştırma tuzağı:** iki uzatma gözle ayırt edilmez (§ 2). Parça seçme sorusu buraya uygun [Ö].
- **Yanlış yarı tuzağı:** sağ ile sol ayna değil; ayırt eden x 0'daki 12 mm dil. Bunu bir soruyla sor [Ö].
- **Numara önerisi [Ö]** uzatma 1 sol için: 1 = M5 (y 555); 2–4 = alt dikiş (ön x −48, yan z 0, arka x −48); 5–6 = ön orta (y 506, 616); 7–8 = arka orta (aynı y'ler).

---

## 8. Çelişkiler

| # | Bir kaynak | Öbür kaynak | Esas alınan ve neden |
|---|---|---|---|
| 1 | Kol uzatmaları (S01–S08) ders 16, montaj 14–16'dan sonra (`ders-plan`, `PLAN.md:123`) | K2: kabuktan önce, travers arkasına kadar (`rehber:13896`); F4 o uçları hazır bekler (`rehber:16592`) | **rehber.** Kabuk kapanınca yol kalmıyor [H]. Karar gerekli |
| 2 | Ders 15 (G21, U06) montaj 11–13 ile birlikte (`PLAN.md:123`) | K2: kabuktan önce (`rehber:14189, 14347`) | **rehber**; alt uçlar etek altında. Ders bölünmeli |
| 3 | AU3 ders 14'te (`ders-plan`) | Hoparlör ucu F2'de lehimlenir (`rehber:15754`) | İkisi de doğru: kafa ucu ders 14, hoparlör ucu montaj 12. Ders 14 ucu işaretli bırakmalı |
| 4 | 12 × M3×6; içeriden 2 × M5×10 + pul; uzatma bandı yok (`M6:129`) | 32 × M3×6; dışarıdan 6 × M5×18; 4 uzatma (`rehber:15042–15043`) | **rehber** (1,58 m; M6 eski boy) |
| 5 | `KABUK_GOVDE_BRAKET` notu "M5×10 + pul + M5 ısıl gömme" (`arayuz:457–459`) | M5×18, perçin somun (`arayuz:1035–1040`) | **arayuz:1035** (29.10 kararı) |
| 6 | Hoparlör 8 Ω (`baskı:295–297`, `planlama/d158/karar-kuyrugu.md:51` K36) | 4 Ω 3 W (`maliyet.json:79`; `rehber:15042`; `bom:54`) | **4 Ω**: satın alma listesi, rehber ve model aynı. Baskı listesi eski |
| 7 | Orta bant sağ ile uzatma 2 sağ dururken 5,53 mm iç içe (`F10d:374`) | Daha ince ölçümde 0,28 mm ya da 0 (`F10d:574`); `analiz` `cakisma` boş | **Çakışma yok**: ağ ölçümünün yanılgısı |
| 8 | "Uzatmaların sırası doğrulanmadı" (`rehber:15042`) | Bu dosyadaki yol ölçümü sırayı zorunlu buluyor (§ 4) | **Ölçüm**; gerçek parçayla denenmedi |

---

## 9. Bilinmeyenler

### Proje sorumlusunun kararı

1. **Ders 16 ve 15 bölünsün mü** (§ 5). Bölünmezse bu bölüm "kol kablolarını döşedin mi" diye durdurmalı.
2. Uzatma 1 ile 2'yi ayıran işaret CAD'e kabartma olarak eklensin mi, yoksa baskıdan sonra kalemle mi yazılsın.

### Parça gelince ölçülecek

| Ne | Neden |
|---|---|
| Hoparlörün çapı, boyu, kulağı, lehim ucu | Kap ve kelepçe varsayım (`rehber:15469`); üç küçük parça ondan sonra basılır |
| M5 perçin somunun flanşı ve gövdesi | Ölçüler [T]; cep payı yalnız 0,09 mm |
| AU3'ün gerçek boyu | Pay 206 mm; lehim sırası buna bağlı |

### Denenmeden bilinmeyecek

- Bantların gerçek baskı payıyla girişi: dil ile dudak arası 0,25 mm, y 1005 dışında kuponu yok.
- Hoparlörün duvara paralel yerleşimde duyulup duyulmadığı (K6, `planlama/d158/karar-kuyrugu.md:21`).
- Arka açıklıktan elin aşağı ne kadar uzandığı.
- Vidaların titreşimde gevşeyip gevşemediği, sıkma değeri: kayıtta yok.
