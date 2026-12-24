# Blok A parçaları: görünüm, ölçü, hareket ve tuzak (ders 3 ve 4)

23.12.2026, MODEL ajanı. Fotoğraflar yalnız bakıldı; depoda yok. Kısaltmalar: **KJ** `planlama/adim3/kablolar.json`, **MJ** `planlama/maliyet.json` (kalem no), **YJ** `kablaj/kaynak/yuzler.json`,
**SJ** `kablaj/kaynak/sira.json`, **CAD** `Lale-film/kaynak/model/parts.json`, **F** satıcı fotoğrafından okundu ya da oranla ölçüldü, **[n]** sondaki kaynak. Güven: *satıcı / belge / yaygın / tahmin / bilinmiyor*.

## 0. Önce bunları oku (kayıtla çelişen ya da dersi değiştiren bulgular)
1. **Sıra.** SJ aşama 2: G12, G14, G15, G18, G19, SV1, SV2'nin yalnız ALT KAT KARTINDAKİ ucu takılır; bara, sigorta kutusu, dağıtım ve arayüz kartı uçları "etiketli, bantlı, boşta", aşama 5'te bağlanır
   ("baralar ve güç paneli henüz robotta değil"; "o ucu şimdi yapma, kabloyu uzun bırak"). `TASARIM.md` § 13.4 ise bara yığınını ders 4'te yaptırıyor; ders 2 de G13'ü baraya bağladı. Karar ana oturumun.
2. **Sigorta kutusunun ucu vida değil, 6,3–6,4 mm yassı dil (faston).** Satıcının ölçülü fotoğrafında dil 6,4 mm; iki uzun kenarda altışar dil **F [3]**. YJ ve KJ "vidalı klemens / uç tipi bilinmiyor" diyor.
   Dişi faston satın alma listesinde YOK (MJ'de "faston" geçmiyor; SJ `uc_turleri.sigorta-kutusu`: "listede yoksa dur, sor"). G18 + ucu bu yüzden şimdi yapılamaz: etiketle, bantla.
3. **Kutuda ortak giriş görünmüyor.** Altı giriş dili ayrı ayrı duruyor **F**; ortak bara varsa içeridedir. SJ kapı 1: süreklilikle ölç; ötmezse her yuvaya ara kablo.
4. **Sigorta ile yuva uyuşmayabilir.** MJ 86 / 88 "Mini **Alçak Profil**" (10,9 × 8,73 mm **[4][5]**), yuva MJ 85 "Mini/Micro" **[2]**. Littelfuse alçak profili "çatal uçlu" yuva için yaptığını yazıyor, dişi kutu uç için değil **[6]**.
   Bu yuvada sıkı tutup tutmadığı *bilinmiyor*: sigorta gelince (enerjisiz) tak, hafifçe çek; gevşekse normal boy mini (10,9 × 16,3) alınır.
5. **Yuvanın kuyruğu tek parça ilmek gelir:** kırmızı tel bir uçtan çıkıp öbür uca dönüyor **F [2]**. Önce ilmek KESİLİR, iki kuyruk öyle oluşur. Kayıtta bu adım yok. Kesilen yer iki kuyruğun boyunu belirler.
6. **XL4016 hangi tür?** Alınan ilan (MJ 46, Robocombo) mavi klemensli, küçük vidalı trimpotlu kart **F [1]**. YJ büyük metal düğmeli XH-M401'i anlatıyor **[7]**; Robotronik yedeği (MJ 46 `alt`) o türdür. "Düğme kapanır" uyarısı bizim karta uymaz.
7. **XL4016 vida delikleri CAD'e uymuyor görünüyor.** CAD vida eksenleri 58 × 26 mm; kartta delikler köşede, fotoğraftan ≈ 56 × 34 mm (kart 61 × 41 alınırsa) **F**. Kart gelince cetvelle ölç. Kablajı durdurmaz, montajı durdurabilir.
8. **Dağıtım kartında yükseklik.** CAD zarfı 11,6 mm (1,6 kart + 10). Kondansatör Ø10 × 20 (MJ 61): dik lehimlenirse kart üstünden ≈ 20 mm çıkar, zarfa ancak YATIK sığar. Model yatık çizer (öneri).
9. **Sigorta kutusu CAD zarfından büyük:** satıcı 115 × 53 × 41 **F [3]**, CAD 105 × 60 × 35 "tahmini zarf".
10. A1 ve Y1 yığını köprü pabucuyla birlikte **4 pabuç, yani sınırda** (KJ `kopruler.yerlesim`: 4 / 4 / 4 / 2; ABYC E-11 sınırı 4). § 13.4'teki "3 pabuç" köprüyü saymıyor. Y4'te de 4: iki köprü + G17 + G18.

## 1. XL4016 modülü (`xl4016-yakin`)
| Ne | Değer | Kaynak, güven |
|---|---|---|
| Ürün | Robocombo "XL4016 8A DC-DC Step Down", 4 adet | MJ 46 |
| Boy | satıcı 60 × 37; veri sayfası 61 × 41 × 27; CAD zarfı 65 × 47 × 23,5 | [1][7], CAD: çelişik, ölç |
| Yerleşim | soğutucular arkada, trimpot önde iken: IN solda, OUT sağda; **+ öndeki (trimpot tarafı) vida, − soğutucu tarafındaki vida** | F [1][7], satıcı |
| Kartta basılı yazı | iki klemensin önünde "+", sağ klemensin arkasında "OUT", trimpot yanında "Radj". "IN" fotoğrafta klemensin arkasında, görünmüyor. "−" basılı değil | F [1] |
| Ayar | "Radj": mavi, çok turlu trimpot, pirinç vidası üstte. Kaç tur, hangi yön artırır: *bilinmiyor* | F [1] |
| Akım | en çok 8 A, sürekli 5 A | [1] |
| Etiket (kayıt) | "A 6 V", "B 6 V", "ÇEVRE 5 V"; ayardan sonra trimpota bir damla boya; **etiketsiz modül robota takılmaz** | SJ aşama 1 |
| Klemens | 2 yollu mavi, aralık ≈ 5,08; aldığı kesit *bilinmiyor* | KJ `modul-vidali` |
| IN− ile OUT− ortak mı? | bu kart için belge bulunamadı. Çip yalıtımsız düşürücü, tek GND ucu var; aynı çipli XH-M404 "yalıtımsız" diyor [8]. **Beklenti: öter (≈ 0 Ω); gelen kartta ölç** | yaygın düzen |
| IN+ ile OUT+ | sürekli ötmemeli (arada anahtar ve bobin var). Ohm değeri *bilinmiyor*; kondansatör yüzünden ilk anda kısa bip olabilir | çıkarım |

- **Bırakınca durur mu?** Robotta 4 vidayla durur; tezgâhta soğutucu ağır, kart arkaya yatar. Tel klemense sıkılmadan bırakılırsa çıkar.
- **El / alet sığar mı?** Kart başına 65 × 47; üst kat plakasına aralık SJ'ye göre 69 mm (yanda 40–150): **uzun tornavida dik giremez, kısa saplı düz tornavida**. Vida üstte, tel yandan girer.
  Arka (−) vidanın hemen yanında soğutucu var: önce arkadaki − sıkılır, sonra öndeki + (öneri).
- **Sıra:** ayar ve etiket (tezgâh) → karta takma → uçlar → bara. IN ve OUT uçları kart üst kat kapanmadan takılır.
- **Yanlışsa:** IN ↔ OUT ters: 12 V çıkışa gider, kart ve arkasındaki servo ya da ESP32 yanabilir. + ↔ − ters: kartta ters bağlantı koruması yazmıyor, kart yanabilir. A / B kartı ile çevre karışırsa 5 V hattına 6 V gider.

## 2. Mini bıçak sigorta yuvası (`sigorta-yuvasi`) ve mini sigorta (`mini-sigorta`)
| Ne | Değer | Kaynak, güven |
|---|---|---|
| Yuva | "Su Geçirmez Mini/Micro Bıçak Sigorta Yuvası, 16AWG", en çok 20 A sigorta, 12 / 24 V, 6 adet | MJ 85, [2] |
| Biçim | siyah gövde, yanlarında parmak tırtığı, üstte halkalı boyun; kapak ayrı parça, kıvrık bir kayışla gövdeye bağlı | F [2] |
| Ölçü | gövde ≈ 22 × 12, boyunla ≈ 17 yüksek, iki kuyruk bileziğiyle ≈ 31 boy; kalınlık ≈ 10 | F (tele göre oran), kalınlık tahmin |
| Kapak | vidasız geçme: gövdeyi tut, kapağı tırtıklarından DÜZ YUKARI çek; kayışta asılı kalır. Kapatırken dibine kadar it | F + yaygın; satıcı tarif vermiyor |
| Kuyruk | kırmızı 16 AWG, tek ilmek (bulgu 5). Boyu *bilinmiyor* | F |
| Yön | yönsüz: iki kuyruk aynı. Hangisi baraya gidecekse etiketle | yaygın (YJ ana sigorta yuvası için aynısını yazıyor) |
| 7,5 A sigorta | **kahverengi**, 10,9 × 8,73 (kalınlık 3,81 [5]) | [4] F |
| 2 A sigorta | **gri**, aynı ölçü | [5] F |

- Yer (KJ `koruyucular`): hat-A ve hat-B **bara ucunda**, hat-cevre 2 A **XL4016 çevre OUT+ ucunun dibinde**. hat-A / B: kuyruk → mavi pabuç → A1; öbür kuyruk → tele lehim + makaron. hat-cevre: kuyruk → OUT+ klemensi; öbür kuyruk → G19 teli.
- **Bırakınca durur mu?** Hayır: havada bir teldir. Bir ucu bağlanınca öbür ucu sarkar; kablo bağıyla sabitlenir. Kapağı kayış tutar, düşmez.
- **El sığar mı?** Kapak iki parmakla çekilir, üstünde ≈ 20 mm boşluk ister (öneri): yuvayı kapağı erişilir yöne bakacak bağla, sigorta sonra takılacak.
- **Sıra:** ilmeği kes → makaronu tele GEÇİR → lehimle → makaronu çek, ısıt → öbür kuyruğa pabuç. Makaron unutulursa ek sökülür. Sigorta ilk enerjiye (SJ aşama 10) kadar takılmaz, kapak kapalı durur.
- **Yanlışsa:** yuva XL ucuna konursa baradan yuvaya kadar olan tel sigortasız kalır (yalnız F1 20 A korur; 16 AWG'nin etekteki sınırı 8,2 A), kısa devrede ısınır. 7,5 ile 2 karışırsa: 2 A kol hattında atar, 7,5 A çevre telini geç korur.
- Ölçerken prob ucu yuvanın metaline yalnız DEĞER, içine itilmez: yaylı kontak açılır, sigorta gevşek oturup ısınır (SJ K5-11).

## 3. Halka pabuç (`pabuc-ince`: mavi, kırmızı)
| | Mavi RV 2-5 | Kırmızı RV 1.25-5 | Sarı RV 5.5-5 (ders 2) |
|---|---|---|---|
| Tel (KJ / MJ) | 16 AWG, 1,5–2,5 mm² | **18 AWG**, 0,5–1,5 mm² | 12 AWG |
| Kim | G14, G15 (− ve yuva kuyruğu) | **G18 −** (Y4) | G12 |
| Delik | 5,3 (M5) | 5,3 | 5,3 |
| Halka eni B / toplam boy L | 8,5 / 21,7 | 8,0 / 21,0 | 9,5 / 26,0 |
| Kılıf boyu E / çapı D1 | 10 / 4,9 | 10 / 4,3 | 13 / 6,7 |
| Sac | 0,8 | 0,7 | 1,0 |
| Pense yuvası | **MAVİ nokta** | **KIRMIZI nokta** | sarı nokta |

- Ölçüler VIOX "S" boyu [9]; satılan marka ISISO (MJ 157, 164), satıcı sayfasında ölçü yok. Başka üretici ≈ 0,5–1 mm farklı verir. 16 AWG = 1,31 mm², mavinin 1,5 alt sınırının biraz altında; VIOX maviyi 16–14 AWG verir. Çekerek dene.
- Soyma ≈ 6–8 mm, tel kovandan 1 mm taşsın, yalıtım kovana girmesin (SJ, öneri). Sıkma pensesi satın alma listesinde yok (MJ).
- **Bırakınca durur mu?** Basılmadan önce telden kayar, düşer. Saplamaya geçince ağırlığıyla durur ama tel onu döndürür: aynı saplamada kovanlar yelpaze açılmalı, komşu iki kovan arası en az ≈ 45° (hesap: Ø4,9 ile Ø6,3, delikten 7,5 mm).
- **Sıra:** yığın alttan üste: köprü (sarı), G12 (sarı), G14 (mavi), G15 (mavi), düz pul, yaylı pul, somun. İnce pabuç altta kalırsa kalın pabuç düz oturmaz, ısınır.
- **Yanlışsa:** mavi pabuç sarı yuvada gevşek basılır, tel elde çıkar; kırmızı yuvada kovan ezilir, tel kesilir. 18 AWG'yi mavi pabuca koymak: tel ince kalır, gevşer.

## 4. Teller (`tel16`, `ek16`)
- 16 AWG: Robocombo (MJ 83, 84), dış çap 3,0, 252 × 0,08 mm. 18 AWG: Motorobit silikon (MJ 59, 60), dış çap 2,3, 150 × 0,08. Çaplar aynı sınıfın başka satıcısından [10]; demet çapı ≈ 1,5 ve ≈ 1,15 hesap. Satıcımızın sayfasında çap yok.
- Damar kalaylı bakır, gümüş renkli (ders 2'deki gibi). Renk: + kırmızı, − siyah (KJ). İşaret makaronu: G14 / G15 turuncu (sette turuncu yok: uç etiketi), SV1 / SV2 sarı, G18 kırmızı, G19 mavi.
- 16 ile 18 AWG yan yana: 18 belirgin ince (2,3 ↔ 3,0), kılıfında yazabilir. **G18 dışında hepsi 16.** Klemens için ≈ 6 mm soy, bük, kalaylama (SJ).
- **Yanlışsa:** 18 AWG'yi 7,5 A hatta kullanmak: tel sigortadan önce ısınır.

## 5. 5,08 vidalı klemens (`klemens-508`)
- Robocombo "2 Pin 1 No 5.08mm Klemens" yeşil (MJ 80); sayfada yalnız ad ve kod, kesit *bilinmiyor* [11]. Benzer sınıf KF128: 22–12 AWG, M2,5 vida [12]; benzeri 6–7 mm soyma, en çok 0,4 N·m [13].
- **Bırakınca durur mu?** Vida sıkılana kadar tel düşer: bir el teli tutar, öbür el tornavidayı. Kart vidalı değilse kart döner. **Yanlışsa:** yalıtım kafesin içine girerse sıkı görünür, iletmez.
- 12 AWG ve 22 AWG bu klemense girmez (KJ).

## 6. Dağıtım kartı A / B (`dagitim-karti`)
- Elde yapılacak: 70 × 50 delikli pertinaks (CAD, MJ 79), 1 klemens (KJ `klemens_yerleri`), 2 × 2200 µF 16 V Ø10 × 20 (KJ, MJ 61), erkek başlıklar (MJ 81; ilan BEYAZ başlık). Yerleşim **öneri** (YJ): giriş solda (V+ arkada, GND önde), sinyal girişleri IN1–IN4 arkada, servo çıkışları Ç1–Ç4 önde, sıra S, +, −.
- A sağ kol, B sol kol. `elektrik.md:225` 6 çıkış, KJ 4 çıkış der; model 4 çizer. Kart yapılınca model güncellenir.
- Kondansatörün eksi şeridi GND'ye; şerit okunmuyorsa takma (KJ). 16 V'luk kondansatör 6 V hattadır; 12 V yanlışlıkla gelirse kondansatörün sınırı aşılmaz ama servolar yanabilir.
- **Bırakınca durur mu?** Üst katta 4 vidayla. **El:** klemens kart kenarında, tel yandan. **Sıra:** SV1 / SV2'nin kart ucu SJ'de aşama 5: ders 4'te etiketli, bantlı kalır.
- **Yanlışsa:** V+ ↔ GND ters: iki kondansatör ters kutuplanır, ısınır, patlayabilir. SV1 ↔ SV2 yer değişirse kollar çalışır ama sigorta ve ayar yanlış kolu gösterir.

## 7. Sigorta kutusu (`sigorta-kutusu`)
- "6 Channel Auto Blade Fuse Box" (MJ 51): gövde 95, kulaklarla 115 × 53, kapakla 41 yüksek; saydam kapak; iki uzun kenarda 6'şar pirinç dil 6,4 mm; standart (ATO) bıçak **F [3]**. Numara basılı değil: soldan sağa F1–F6 sen yazarsın (YJ).
- F1 20 A, F2 boş, F3 5 A, **F4 5 A (soldan dördüncü) → G18 +**, F5 2 A, F6 3 A (KJ). Hangi uzun kenarın çıkış olacağı kayıtta yok; model çıkışı öne (+Z) koyar.
- **Bırakınca durur mu?** Dişi faston sıkı geçer, kendi durur. **El:** diller arası ≈ 16 mm, iki parmakla itilir. **Yanlışsa:** G18 F5'e takılırsa 2 A sigorta çevre hattında atabilir; giriş diline takılırsa hat SİGORTASIZ kalır.

## 8. Modellerin uçları (DERS ajanı için sözleşme)
Yönler: yön telin / fişin gittiği taraf. Vidalı uç `konum` ağzın dış yüzü, `ic` telin dayandığı yer (bts7960 ile aynı). Eksi işareti kodda düz `-`.
| Kimlik | seçenek | uclar | oynar / işlev |
|---|---|---|---|
| `xl4016-yakin` | `kart: 'A' / 'B' / 'CEVRE'`, `ayarli` (etiket + boya), `ucEtiket` | `IN+ IN- OUT+ OUT-` (IN −X, OUT +X kenarında; + önde), `vida:<uç>`, `ayar` | `vida:<uç>`, `ayar`, `etiket`, `boya`, `ucEtiket`; `klemensAyar(uç, k)`, `ayarCevir(tur)` |
| `sigorta-yuvasi` | `sigorta: null / '7,5' / '2'`, `kapak` 0 kapalı … 1 açık, `kuyrukA`, `kuyrukB` (mm), `soyma` (iki kuyruk ucunda çıplak boy), `ilmek: true` (satın alındığı gibi, tel kesilmemiş), `renk` | eksen Z: `tel:a` (−Z), `tel:b` (+Z) kuyruk uçları, `cikis:a / b`, `agiz` (sigorta girer), `kontak:a / b` (prob), `kapakTut` | `kapak`, `sigorta`, `kayis`; `kapakAc(k)`, `sigortaKoy(deger)` |
| `mini-sigorta` | `deger: '7,5' / '2'` | `uc` (bıçak ucu, −Y), `tut` | |
| `pabuc-ince` | `renk: 'mavi' / 'kirmizi'`, `k`, `tel` | `halka`, `tel`, `kovan` (`pabuc` ile aynı) | `kilif`; `sik(k)` |
| `tel16` | `awg: 16 / 18`, `renk`, `soyma`, `boy`, `k` | `uc`, `tel` (`tel12` ile aynı) | `kilif`; `soy(k)` |
| `ek16` | `renk1`, `renk2`, `durum: 'sarili' / 'lehimli'`, `makaron: null / 'bol' / 'dar'` | `tel1` (−Z), `tel2` (+Z), `orta` | `makaron`; `daralt(k)` |
| `klemens-508` | `renk`, `adlar` | iki göz, `vida:<ad>`; ağız +Z | `vida:<ad>`; `klemensAyar(ad, k)` |
| `dagitim-karti` | `kart: 'A' / 'B'` | `V+ GND` (−X kenarı), `vida:…`, `sinyal girişi 1..4`, `çıkış 1..4 sinyal / V+ / GND` | `vida:…`; `klemensAyar(ad, k)` |
| `sigorta-kutusu` | `kapak`, `sigortali: ['F1', …]`, `etiket` | `F1..F6` (çıkış, +Z), `giris:F1..F6` (−Z), `yuva:F1..F6` | `kapak`, `etiket`; `kapakAc(k)` |

Modelden ölçülen (tahminî iç derinlikle): alçak profil sigortanın üstü yuva ağzının ≈ 4 mm altında kalır, parmakla çekilmez. İlmeğin boyu ≈ 25 cm, fotoğraftan tahmin: ortadan kesilince kuyruk başına ≈ 12 cm.

## 9. Bilinmeyenler (gelince bak)
Klemenslerin aldığı kesit; IN− ↔ OUT− ortaklığı; trimpotun yönü; yuva kuyruğunun boyu, gövde kalınlığı; alçak profil sigortanın bu yuvada tutuşu; kutuda ortak bara; pertinaks kartların gerçek yerleşimi; ISISO pabucun gerçek ölçüsü.

## Kaynaklar (23.12.2026'da açıldı; "özet" yazan arama özetinden)
[1] robocombo.com/xl4016-8a-dc-dc-step-down-voltaj-regulatoru-2991 · [2] motorobit.com/su-gecirmez-minimicro-bicak-sigorta-yuvasi-16awg · [3] motorobit.com/6-channel-auto-blade-fuse-box · [4] motorobit.com/75a-mikro-oto-sigorta-bicak-sigorta ·
[5] motorobit.com/2a-mikro-oto-sigorta-bicak-sigorta; kalınlık 3,81: Wikipedia "Automotive fuse" (özet) · [6] farnell.com/datasheets/2288831.pdf (Littelfuse Low Profile MINI) · [7] cdn.shopify.com/s/files/1/1509/1638/files/XH-M401_Datasheet.pdf ·
[8] protosupplies.com/product/xh-m404-adjustable-dc-dc-step-down-module (özet) · [9] viox.com/product/rv-rvd-pvc-insulated-ring-terminals · [10] protosupplies.com/product/silicone-wire-16awg-ultra-flexible ve -18awg- (özet) ·
[11] robocombo.com/2-pin-1-no-508mm-klemens-2511201001 · [12] jlcpcb.com/partdetail/C474952, lcsc.com/product-detail/C475082.html (özet) · [13] WJEK508A veri sayfası, digikey (özet); `referans/yapilis.md` § 2
