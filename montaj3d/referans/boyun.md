# Bölüm 9 · Boyun: ölçü ve sıra kaynağı

25–26 Aralık 2026. Kayıt: rehber-veri.json E1a, E1, E2a, E2b, E2c, E2. Koordinat ve işaretler: [omuz.md](omuz.md).

## Ölçüler

| Parça | Ölçü | Kaynak |
| --- | --- | --- |
| Boyun plakası | 3 mm Al, x ±48, z −25…45; 2 delik x ±40 | [C] |
| Servo yuvası | 43 yüksek, z −30…44; cep milin 10,4 mm arkasından 30,7 mm önüne; arka kablo kanalı 20 × 7,8, alt çıkış 20 × 12 | [C][K] |
| Pan servosu | MG996R; mil gövde ortasından 10,15 mm kaçık; 4 M3×8 + pul → ısıl gömme | [C][K] |
| Rulman yuvası | 36 yüksek; alt 6808 **alttan**, yalnız sıkı geçme; üst 6808 üstten, tablaya oturur; kulaklar önde z 32, arkada z 24 | [C] |
| Rulman yuvası cıvatası | 4 × M3×10 | [C] |
| Boyun cıvatası | 2 × M6×20 + pul, flanş 5 + plaka 3 mm'den geçer | [C] |
| Boyun mili | 48,1 yüksek, içi Ø32; dibinde 4 M3×8 (başlar ağızdan 40 mm derinde); arka pencere 20 × 10; flanşta 4 gömme r 25 | [C] |
| Adaptör | 58,9 yüksek, içi Ø32 | [C]; E2c metnindeki 62,8 eski |
| Saplama | 4 × M3 × 73; gömmeye 5,5 mm; somundan 1 mm taşar | [C][K]; metindeki 77 eski |
| Çatal | taban 3 mm; servo plakası sağda (x 9–14), pim duvarı solda, ağ önde | [C] |
| Eğme servosu | MG996R, mil x 26,9'da; altı y 1469, saplama somununun üstü y 1452,4: arada **17 mm** | [C][H] |
| Eğme cıvatası | 4 × M4×16 + DIN 985; öndeki iki somun cepte, arkadaki ikisi 7 mm açık ağızla | [C][K] |

## Zincir: horn → mil → çatal → eğme servosu

| Ters sıra | Neden olmaz | Dayanak |
| --- | --- | --- |
| Mil, horn vidasından önce | Horn ve merkez vidası milin tabanının altında kalır | [K] E2a, [C] |
| Çatal, mil–horn vidalarından önce | Vidalara milin içinden inilir; çatal ve adaptör gelince ağız 100 mm yukarı taşınır, 2,5 mm alyanın uzun kolu 56 mm | [K] E2b, [H] |
| Eğme servosu, saplama somunlarından önce | Somunların üstünde 17 mm kalır, lokma girmez | [H] |
| Eğme hornunun merkez vidası şimdi | Kafa inerken vidanın başına takılır; kafa bölümünde sağ yanağın deliğinden takılır | [K] E2 |

## Sıra ve kaynak

- Ortalama, omuzdakiyle aynı: test cihazı + ayrı 6 V [Ö] ([omuz.md](omuz.md)). Pan ve eğme servosunda servo ortası = kafa düz;
  horn delikleri **çapraz (X)** (kafa_rapor.py).
- Rulmanlar: kuvvet dış bileziğe ([NSK](https://www.nsk.com/am-en/tools-resources/bearings/maintenance/bearing-mounting/)). Alt rulmanı
  tutan başka bir şey yok: gevşek giriyorsa düşer, baskı ölçüsü düzeltilir.
- Boyun plakasını tezgâhta yuvaya bağlayan vida yok (yalnız iki M6 birlikte sıkar). Cıvatalar pul ve T-somunla hazır takılınca
  boyun, plaka ve cıvatalar tek parça gibi taşınır [Ö]. Kayıt "somunlar A3'te bırakıldı" diyor; montaj 1 ise sonradan girdiğini
  söyleyip bırakmıyor. Burada cıvatanın ucunda giriyorlar.

## Bırakınca durur mu, el ve alet sığar mı?

| Parça | Bırakınca | El / alet |
| --- | --- | --- |
| Pan servosu | Durur: kulakları tablada | 2,5 mm alyan üstten düz |
| Alt rulman (yuva ters, ağzı yukarı) | Durur | Halka takozla basılır |
| Rulman yuvası servo yuvasında | Durur | 2,5 mm alyan, kulaklar dışarıda |
| Boyun traverste, cıvatalar gevşek | Kabaca durur, yana kayar | 5 mm alyan düz; plakanın iki yanında 22 mm |
| Mil | Durur: omzu üst rulmanda | 2,5 mm alyanın uzun kolu 40 mm derine |
| Saplama | Durur: 5,5 mm diş | Elle; pense dişi ezer |
| Adaptör, çatal | Durur: saplamalar geçiyor | 5,5 mm lokma üstten |
| Eğme servosu | **Durmaz**: sağdan girer, eğilir | Elle tutulur, ilk cıvatalar elle |
| Eğme hornu | Durur (dişli mil), vidasız | – |
