# Bölüm 8 · Gövde braketleri ve omuzlar: ölçü ve sıra kaynağı

25–26 Aralık 2026. Kayıt: rehber-veri.json C1, D1a, D1b, D1c, D1. Koordinat CAD (mm): x sağ, y yukarı (zeminden), z ön.
İşaretler: **[C]** CAD, **[K]** kayıt, **[S]** satıcı/üretici, **[H]** hesap, **[Ö]** bu alıştırmanın önerisi, **[T]** tahmin.

## Ölçüler

| Parça | Ölçü | Kaynak |
| --- | --- | --- |
| U braket | 3 mm Al, 30 mm en; iç bacak 50, dış bacak 40 yüksek; boy 91,9 (y 400) / 95 (y 530,25 ve 687,75) / 122 (y 1095) | [C] |
| Braket cıvatası | 2 × M6×14 pulsuz + T-somun; alttan 15 ve 40 mm yukarıda; baş ile dış bacak arası 60 mm ve üstü | [C][K] |
| Perçin somun | M5, delik Ø7,1, flanş Ø10 × 1 dış bacağın **dış** yüzünde, gövde Ø7 × 9 içeride; braketin altından 25 mm | [C]; gerçek ölçü paketten [T] |
| Kabuk cıvatası | M5×18 ISO 7380, 3 mm alyan | [C] |
| Omuz yuvası | kovan x 70–103, iç boşluk yanda 0,2; servo plakası x 127–132; delikler mil ekseninden +14,75 ve −34,75 | [C] omuz_parcalar.py |
| S1 servosu | DS3235: 40 × 20 gövde, mil gövde ortasından 10 mm kaçık; 4 M4×16 + DIN 985 | [C][K]; gövde ölçüsü "DS3218 ile aynı kabul" [T] |
| Rulman kapağı | x 146–160; 6808 yuvası Ø52 × 7 **dış** yüzde; 4 M3×12, kulaklarda | [C] |
| Horn | Ø25 disk, 4 delik, r 8,5; M3×5 merkez vidası (PH1) | [C][K] |
| Omuz cıvatası | 4 × M6×16 pulsuz + T-somun, x 86, kovanın dört yüzünde | [C] |

Metreyle ölçü: robot takozun üstünde durduğu için "zeminden y" ölçülemez. Traversin alt yüzünden (y 1250) braketin üst kenarına
**105 / 512 / 670 / 800 mm** [H].

## Üreticinin / kaynağın sırası

- **Perçin somun:** mandrele vidala, deliğe sok, flanşı yüze bastır, kolu sık, mandreli geri çevir
  ([Matco kılavuzu](https://www.matcotools.com/productassets/web-documents/MNTS8_InstructionManual_01.pdf)). Kavrama aralığı pakete yazılır.
  T12 notu: 3 mm sacda kavrama 2 dişe inebilir, önce hurda sacda bir kupon.
- **Rulman:** kuvvet, sıkı geçen bileziğe. Yuvaya basarken dış bileziğe; iç bilezikten ya da çekiçle basılmaz
  ([NSK](https://www.nsk.com/am-en/tools-resources/bearings/maintenance/bearing-mounting/)).
- **Servo ortası:** aşağıda.

## Servo neyle, ne zaman ortalanır? [Ö]

Kayıt "orta komutun nasıl verileceği kaynakta yok" diyor (D1c, E2); robotun ilk enerjisi kablaj 17'de, yani bu bölümden sonra.
**Öneri:** tezgâhta CCPM servo test cihazı. "Neutral" kipinde 1,5 ms (1500 µs) gönderir, 4,8–6 V ister
([Components101](https://components101.com/misc/ccpm-servo-tester)). Besleme robotun aküsü değil, ayrı 4×AA pil yatağı (≈6 V).
Cihaz [Robotistan'da 94,18 TL](https://www.robotistan.com/servo-tester) (25.12.2026'da stokta okundu; 26.12.2026 00:35'te aynı sayfa **“Out Of Stock”** yazıyordu); üç kipi var, çalışma gerilimi 4,8–6 V [S].
Alım listesinde **yok**; pil yatağı ve piller de yok. Açılış kipi modele göre değişebilir: LED'e bak.
Pilin tek servoyu boşta oynatmaya yettiği ölçülmedi [T]; servo titrer ya da durursa pil zayıftır.

- S1 sınırı −45…135° ve servo ortası (90°) = kol 45° önde ([eklem_sinirlari.json](../../kod/ortak/eklem_sinirlari.json)). CAD kol aşağıdayken
  çizildi: orada horn delikleri çapraz (X). Servo **ortadayken** delikler **artı (+)** durmalı [H].
- 25 diş = 14,4°. Dört dönüşten en iyisi seçilince adım 3,6°, hata en çok ±1,8° [H]. Kalanı yazılımda (Y2).

## Bırakınca durur mu, el ve alet sığar mı?

| Parça | Bırakınca | El / alet |
| --- | --- | --- |
| Perçin somun (dış bacak yukarı) | Durur: flanş taşır | Pense üstten; bacağın altı 85 mm ve üstü açık |
| Braket, somunları kanalda ama dönmemiş | **Durmaz**: kayar, düşebilir | Bir el tutar; 5 mm alyan, çeyrek turdan sonra kendisi durur |
| Metre | Ucu traversin altına elle dayanır | Direğin ön yüzünde yol açık |
| Servo yuvada (yuva ağzı yukarı) | Durur: kulakları plakada | Somun 7 mm açık ağızla, üç yandan |
| Rulman, kapağın ağzında | Durur | Mengene ya da masada halka takoz |
| Kapak yuvanın üstünde | Durur | 2,5 mm alyan düz |
| Horn | Durur (dişli mil) | PH1 düz |
| Omuz kutusu, traverse geçmiş | Durur: kovan 30 mm biner | 3 cıvata düz, alttaki L ile (141 mm boşluk) [K] |

## Kayıtla farklar (kayıt değişmedi)

1. **"Sol parça aynalı, karıştırma" (D1a):** CAD ağında iki yuva aynı parçanın yarım tur dönmüşü (0 / 6240 nokta fark). Kapak ve
   horn da öyle. Aynadan iki dosya gerekmez. Gerçekten ayna olanlar omuz göbeği ve S1 tamburu: ikisi de montaj 14'te (G adımları).
2. **"Rulmanı yuvaya bastır" (D1b):** CAD'de rulman **kapağın** dış yüzündeki yuvaya girer.
3. **"Önce 2 somunu kanala sür" (C1):** düşey kanalda sıkılmamış somun dibe kayar. Somun cıvatanın ucunda, braketle birlikte girer [Ö].
4. Yuvanın kovanı üstten alta simetrik: baş aşağı da geçer. O zaman servo gövdesi yukarı gelir ve yuva eksenden 42 mm yukarı çıkar
   (y 1312); omuz bandının tepesi y 1300 [C]. Kabuk kapanmaz.
