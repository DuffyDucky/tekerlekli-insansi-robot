# Montaj 14, 15, 16 · Omuz eklemi, dirsek ve el, kolu takma ve kapaklar (G0–G4, H0a–H0f, H1, F5)

Derlendi 31.12.2026. Yalnız okuma ve ölçüm: hiçbir parça basılmadı, hiçbir adım elle denenmedi.
İşaretler: **[C]** CAD ağından ölçüldü · **[K]** proje kaydı · **[H]** bu dosyada hesap · **[Ö]** öneri (karar değil) · **[T]** tahmin.
Koordinat (mm): X sağ-sol, Y yukarı, Z ileri (yüz +Z). **"Sağ" = robota önden bakanın sağı = +X.** Sayılar sağ kolun; sol kol x'te aynası (0,00 fark [C]).
Ölçüm betikleri: `sinama/blok12-arac/kol_*.py` (`YAN=sag|sol`; montaj3d klasöründen koşulur). Kaynaklar: `rehber/veri/rehber-veri.json` adım 37–49, `planlama/adim4/M6-montaj-sirasi.md`, `planlama/adim1/A1-dirsek.md`, `A2-omuz-sinirlar.md`, `planlama/adim2/M4-omuz-baski.md`, `S1-kaset.md`, `planlama/d158/karar-kuyrugu.md` (K40, K56, K57, K71), `servo-10-oneri.md`, `kod/ortak/eklem_sinirlari.json`.

## 1. Gerçek kusurlar (CAD ve liste değişmedi)

1. **Bilek servosunun dört somununa anahtar girmiyor [C].** Somun (7 mm) ön kolun yan duvarı ile servo gövdesi arasında, 8,2 mm'lik aralıkta duruyor: duvara 0,3, servoya 0,9 mm. Rehber "7 mm açık ağız, tek yönden" diyor; açık ağız ≈ 15 mm, lokma ≈ 10 mm geniştir [T]. Kol başına 4, toplam 8 somun.
   Geçici yol [Ö]: arka açık yüzden, somun ile servo arasındaki 0,9 mm aralığa 0,8 mm kalınlıkta düz uç (küçük düz tornavida, çelik cetvel) sürülür. Kalan 7,4 mm'de köşeden köşeye 8,08 mm olan somun dönemez [H]. Tek uç iki somunu birden tutar. Denenmedi. Kalıcı çözüm: ön kola altıgen cep (dirsek somunlarındaki gibi).
2. **S2 horn vidası çataldan önce takılırsa çatal girmez [C].** Rehber G3 madde 1 vidayı çataldan önce sayıyor. Vidanın başı hornun yüzünden 3 mm çıkık, çatal ise horna yapışık yandan geliyor. Çatalın ön kolunda Ø9 delik var: vida **çataldan sonra** oradan takılır (yol düz ve serbest). Dirsekte aynı kusur K57 ile düzeltilmiş, omuzda kalmış.
3. **S2 hornunun servo açısı hiçbir kayıtta tam değil.** Biri "servo 30°'deyken" diyor, kol pozunu yazmıyor; öteki "kol dişe dayalıyken (4,3°)" diyor, servo açısını yazmıyor. İkisi birlikte tutarlı: servo ortası = kol 64° açık, erişim −26…154° [H]. Ama servo test cihazının ortasında (1500 µs) kol aşağıdayken takan biri kolu en çok 94°'ye kaldırabilir (sınır 120°).
4. **Alım listesinde olmayanlar:** servo test cihazı ve pili (montaj 8'den beri açık), 0,3 / 0,4 mm sentil. Mumlu ip Ø0,4 (A154) ile JR seti (A152) listede ama satıcısı yok.
5. **Kayıttaki sırayla kaset takılamıyor [C].** Kaset gövdesinin arka plakasındaki kablo yarığı (ψ 211–217, r 48–56) **kapalı delik**; kabuktaki yarık ise Ø84'e açık. Uzatmanın bir ucu gövdedeki demette, öbür ucuna G2'de S2 eki yapılıyor; kaset G4'te geliyor. Ekten sonra kablo delikten geçirilemez. Rehberde sıra değişti: gövde üç uca **ekten önce** geçirilir ve asılı bekler. Kalıcı çözüm: deliği kenara açmak ya da fişli ek kullanmak. Kanıt: `sinama/blok12-arac/kol_yarik.py`.
6. **Uzatmanın ucu ek için yetişmiyor [H].** Kayıttaki uzatma boyu (dirsek ve bilek 1856 mm) kablonun son yerine göre hesaplı, montaj payı yok. Bilek servosunun kablosu tüpün girişine yalnız ≈ 0,5 mm artanla ulaşıyor; yani modül tüpün altında dururken ek yeri de modülle birlikte aşağıdadır. Elin girmesi için modül 75 mm aşağıda duruyor (seçim): uzatma ucu ≈ 75 mm kısa kalır. Omuzdaki bağ açılsa bile kol aşağıdayken 80 mm'lik paydan en çok ≈ 50 mm gelir. Rehberde çözüm [Ö]: montaj 14'te dirsek ve bilek uzatmasının ucunda **80 mm ek payı** (ilk işaret 200 → 280, 235 → 315 mm); ek yapılınca fazlası tüpün içinde katlanır, omuz bağı yerinde kaldığı için paya karışmaz. Denenmedi. İki uzatma kayıttaki boydan 80 mm uzun kesilmeli (kol başına 2, toplam 4 kablo).

## 2. Kaynaklar çelişince geçerli olan

| Konu | Eski ya da çelişen | Geçerli |
|---|---|---|
| 625ZZ, pul, M5×12 | M6: G2'de göbeğe | Rulman tezgâhta çatala; pul + M5×12 çataldan sonra (K56, ölçüm aynı) |
| Dirsek horn vidası | M6: H0b'de | Çataldan sonra, Ø9 delikten (K57) |
| Dirsek çatalı → horn | M6: M3×8 | M3×12 + ikişer pul. M3×8 horna **hiç değmez**, 1 mm kısa kalır [C] |
| S2 alt sınırı | A2: 3° | 5° (`eklem_sinirlari.json`); diş 4,3°'de |
| "S2 ve dirsek somunları tutulamaz" (C1–C3) | M6 | CAD'e işlenmiş: Ø6 kanal, cepler, Ø8 delik [C] |
| Bilek somunu "cepte" | M6 | Cep yok (kusur 1) |
| Kaset vidasına erişim | S1-kaset: ≥ 8 mm | S1 −45 / S2 90'da 150 mm serbest. S1 0 / S2 5'te ψ 200'ün önünde tüp, 7,2 mm [C] |
| Kablaj 16'nın yeri | rehber3d: montaj 16'dan sonra | **PLAN.md "montaj 14–16 + kablaj 16": iç içe.** Ekler üç yerde (§ 5) |
| Modeldeki duruş | S1 0°, S2 0° | S2 0° çalışma aralığının dışı: çatal tambura 2,1 mm giriyor [C]. Bölümde kol en az 5° açık çizilir |

## 3. Sıra ve sebebi

### Montaj 14 · Omuz eklemi (kol başına)

| # | İş | Vida, alet | Diş / uç [C] | Bu sıra neden |
|---|---|---|---|---|
| 1 | Masada: tamburun bağ yoluna 2 mumlu ip | uç 80 mm | – | Tambur göbeğe oturunca yol kapanır [K] |
| 2 | Masada: tambur → göbek, −x yüzünden | 3 × M3×8, alyan 2,5 | 5,5 | – |
| 3 | Göbek → S1 hornu, 6808 iç bileziğinin içinden | 4 × M3×12, alyan 2,5; öndeki ikisi Ø6 kanaldan | 3,0 | S2 takılınca vidanın önünde 12,9 mm kalır |
| 4a | Masada: S2'yi **kendi fişiyle** ortala, milden gövdeye ince çizgi çek, cihazın pilini ayır | test cihazı, kalem | – | Ekten önce: ek için fiş kesilir, sonra ortalanamaz. Solda kasetten önce |
| 4b | **Dur: S2 kablosunun eki** (kablaj 16); fiş şimdi kesilir | – | – | Servo oturunca ek yeri göbeğin arkasında kalır |
| 5 | S2 servosu → göbek, **önden** (+z), mili **altta** | 4 × M4×16 + 4 kontra; alyan 3 + 7 mm | 5,0, 3,5 taşar | – |
| 6 | Masada: 625ZZ → çatalın arka kolu | elle / mengene | – | Sonra bastırılamaz |
| 7 | S2 hornu (vidasız), çizgi yerinde, kol ≈ 64° açık gelecek dişte | – | – | § 4 |
| 8 | Çatal, **dışarıdan ya da alttan** kayar; 4 × M3×8 | alyan 2,5 | 3,0 | Önden giremez: iki kolu göbeği kıstırır |
| 9 | S2 horn merkez vidası, Ø9 delikten | PH1 | mil içinde | Kusur 2 |
| 10 | Pul + M5×12 arkadan | alyan 4 | 6,0 | Rulman göbeğe sıkılır, çatal döner |
| 11 | Üst kol tüpü → çatal, **penceresi arkada** | 2 × M3×8 (ön, arka), alyan 2,5 | 5,3 | – |
| 12 | Kablolar: yarık → tambur bağı ψ 145 → lop 80 → K → tüp penceresi | 2 düğüm (cerrah + kare) | – | Kaset U'nun üstüne kapanır |
| 13 | Kaset gövdesi (S2 ekinden **önce** üç uca geçirildi, kusur 5), **önden**; U elle, 171,4 mm (−5…0); duvar bağı 2 ip, düğüm dışarıda | – | – | Yandan sürülmez |
| 14 | Kaset kapağı, önden, 3,3 mm havada; sonra gövdeye it: 2 pim | – | – | – |
| 15 | 2 × M3×8, kol S1 −45 / S2 90 | alyan 2,5 | 3,5 | § 2 |

Dayanak: kaset sırası `S1-kaset.md` K5; tambur ve göbek ölçümü bu dosya.

### Montaj 15 · Dirsek ve el (tezgâhta, kol başına)

| # | İş | Vida, alet | Diş / uç [C] | Bu sıra neden |
|---|---|---|---|---|
| 1 | 4 kontra somun dirsek ceplerine, arka açık yüzden | cımbız / ince pense | – | Servo girince de yol açık |
| 2 | Dirsek servosu, **arkadan** (−z), mili **üstte** | 4 × M4×16, alyan 3; alt ikisi Ø8 delikten | 5,0 | Yandan 3 mm'lik duvara çarpar |
| 3 | Bilek servosu, **alttan** | 4 × M4×16 + 4 kontra | 5,0 | Kusur 1 |
| 4 | Bilek ve dirsek kablosu → çentik 6 × 5 → tırnak | kablo bağı | – | – |
| 5 | Dirsek hornu (vidasız), servo ortada = dirsek 52,5° | – | – | – |
| 6 | 625ZZ çatala; çatal **üstten** (+y) | 4 × M3×12 + 8 pul, alyan 2,5 | 3,0 | – |
| 7 | Horn vidası Ø9 delikten; sonra pul + M5×12 | PH1; alyan 4 | 5,0 | Pim robotta takılmaz: bant 4 mm ötede |
| 8 | Dirsek lopu 120 mm → oluk → Ø10 delik | sıcak tutkal | – | – |
| 9 | Bilek hornu + vidası, servo ortada = avuç içe | PH1 | – | Flanştan sonra vidanın önünde 0,2 mm |
| 10 | Flanş | 4 × M3×8, alyan 2,5 | 3,3 | Elden sonra 0,9 mm |
| 11 | El, yakasından, avuç içe | 2 × M3×6 bombe, alyan 2 | 3,0 | – |

### Montaj 16 · Kolu takma ve kapaklar

| # | İş | Vida, alet | Not |
|---|---|---|---|
| 1 | Dirsek modülünü tüpün altına getir (≈ 370 g [K]) | – | **İki kişi ya da destek:** bırakınca düşer |
| 2 | **Dur: dirsek ve bilek ekleri** (kablaj 16), tüpün içinde | – | Bilek kablosunda ≈ 0,5 mm artan: çekme |
| 3 | Pim tüpe, bilezik tüpün dışına; yarık arkada | 2 × M3×20 + 4 pul + 2 kontra; alyan 2,5 + 5,5 lokma | Diş 4,0, 1 mm taşar. **Kulaklar değmeden dur** (kupon D) |
| 4 | Öbür kol | – | Hızlı; ayna kontrolü hızlanmaz |
| 5 | **Dur.** Hub'ın kabloları (kablaj 15, kapak günü) ve ilk enerji 2. aşama (kablaj 18), kapaklar açık | sentil 0,3 / 0,4 | K40 a: S2 5'te 0,3 geçer, 0,4 geçmez |
| 6 | Arka servis kapağı, üst arka kapak (hub'la) | 7 + 7 × M3×6 bombe, alyan 2 | Diş 4,5 |
| 7 | Etek kapakları H1, H2 | 4 + 4 × M3×6 | Diş 3,0 |

## 4. Servo ortası ve horn [H]

25 diş 14,4° adım; dört vida deliğiyle 3,6° adım, hata en çok ±1,8°. Kalanı yazılım düzeltir.

| Servo | 1500 µs'de eklem | Göze |
|---|---|---|
| S1 (montaj 8'de) | S1 = 45° | Horn delikleri artı (+) durur; göbek **dört yönde de** vidalanır, doğrusu kolu 45° öne bakan |
| S2 | S2 ≈ 62–66° | Kol yataydan ≈ 26° aşağıda |
| Dirsek | 52,5° | Ön kol yarı bükük |
| Bilek | 0° | Avuç içe bakar |

S2'de çatalı 4 cıvatayla sıkmadan açıya bak; olmadıysa çatalı çek, hornu bir diş çevir. Sonra kolu elle yavaşça indir: diş 4,3°'de durdurmalı, servo önce bitmemeli.

**Fiş kesildikten sonra S2 yeniden ortalanamaz.** Kalan iz milden gövdeye çekilen çizgidir; horna kadar mil dönmez. Horn yanlış dişe geldiyse (kol 120°'ye kalkmadan ya da 4,3°'deki dişe inmeden servo biterse) tek yol hornu diş kaydırmaktır [H, servo ±90° varsayımıyla, denenmedi]: 1–2 diş kaçıklık kolu durdurmaz, 3 ve üstü durdurur; horn kolun gidemediği yöne üç diş kaydırılır. **Çatal sökülmeden olmaz:** horn milden çıkmak için 3,3 mm öne gelmeli (z 22,2 → 25,5), çatalın arka yanağı ise z −28,0'da göbeğe dayalı, boşluk 0.

## 5. Kablaj 16 ile sınır

Bölüm ek yapmaz: "burada dur" der, yapılacak eki söyler, derse bağlamaz. Üç durak: S2 eki (14, servo takılmadan), dirsek + bilek ekleri (16, modül tüpün altındayken), hub kabloları (kablaj 15 kapak günü). Kablonun **yolu, bağı ve lopu** montajın işidir: kaset ve tüp onların üstüne kapanır.

## 6. Bırakınca durur mu, el ve alet sığar mı?

| Parça | Bırakınca | El / alet |
|---|---|---|
| Tambur göbekte (masada) | Durur | Düz |
| Göbek hornda | **Durmaz**: ağırlığı dışta, ilk iki vidaya kadar tut [T] | 4 yol da 120 mm serbest [C] |
| S2 göbekte | Kulakları oturur, öne kayabilir: tut [T] | Üst iki somun cepte. Alttakiler alttan: **önce içteki, sonra dıştaki** (ikinciye dıştan eğik gir); ters sırada komşu somun ağza 6 mm kala engel [C] |
| Horn milde | Durur (dişli) | – |
| Çatal | **Durmaz**: ilk iki vidaya kadar tut | Vidalar düz |
| Tüp | **Durmaz**: ilk vidaya kadar tut | Düz |
| Kaset gövdesi | Ped ve arka plaka taşımaz: tut [T] | Kol S1 −45 / S2 90 |
| Kaset kapağı, pimler girince | Durur [T] | Düz |
| Dirsek somunu cepte | **Düşer**: cep içe açık; vida tutana kadar parmak ya da bant | Önünde 17 mm boşluk |
| Bilek somunu rafta | Bilek ucu aşağıdayken durur | Kusur 1 |
| Dirsek çatalı | Durur: iki yanağı kavrar | Düz |
| Dirsek modülü tüpte | **Durmaz** | Alyan düz; lokma tarafında bant, kol yana açılınca açık |
| Kapaklar | Durmaz: ilk vidaya kadar tut | Düz |

## 7. Tuzaklar

**Yanlış yandaki parça.** Gerçek ayna olanlar: göbek, tambur, kaset gövdesi ve kapağı, ön kol, dirsek çatalı, el [C]. Çatalın ve flanşın solu sağı yok (x'te simetrik); tüpün yalnız arkası var (pencere). STL'nin solu dilimleyicide aynalanır [K].

| Tuzak | Ne olur [C] |
|---|---|
| S2 göbekten önce göbek vidası unutuldu | Alyana 12,9 mm |
| S2 baş aşağı (mil üstte) | Kulak delikleri tutar, mil 20 mm yukarıda kalır: çatal rulmanla hizalanmaz |
| Dirsek servosu mili altta, bilek servosu mili ters yanda | Aynı: delikler tutar, mil kayar |
| Horn vidası çataldan önce | Çatal vidaya çarpar |
| S2 çatalına M3×12 | Uç horndan çıkıp servoya 1,7 mm girer |
| Dirsek çatalına M3×8 | Horna yetişmez |
| Flanşa M3×12 | Servoya 1,7 mm girer |
| Flanş ya da el erken | Arkadaki vidaya 0,2 / 0,9 mm |
| Göbek 90° dönük | Dört delik yine tutar; kolun yönü yanlış |
| Kaset kapağı S2 aşağıdayken | ψ 200'ün önünde tüp |
| Kulaklar değene kadar sıkmak | Bilezik tüpü sıkmaz |
| Kapakları denemeden kapatmak | Sentil ve sigortaya el girmez |

## 8. Bakılmadı

Somun ve rulmanların gerçek ölçüsü, baskı payı, kablo sertliği, elle sıkma hissi. K noktası tabanının (28 × 28) çatala ve erkek JR'nin (10,3 × 4) tüp penceresine sığması kayıtta da açık.

## 9. Denetimlerden ve bölümler yazılırken çıkanlar [C]

| Bulgu | Ölçü | Nerede işe yaradı |
|---|---|---|
| Tambur vidaları (3 × M3×8) | Dişi göbekte: ısıyla gömülen pirinç somunlar | 14 |
| S2 ortadayken kolun görünüşü | Göbek 45° öne dönük olduğundan kol yataydan yalnız 18° aşağıda görünür; açı göbeğin yan yüzünden ölçülür | 14 |
| Kablonun ilk işareti (kol ucundan) | Dirsek 200 + 80, bilek 235 + 80, yana 45 mm (rehber şemaları 32–41, 5 mm'ye yuvarlı; 80 mm ek payı, § 1 madde 6) | 14 |
| Kolun açık yüzü ve yarık | Tüpün penceresi, bileziğin yarığı ve ön kolun açık yüzü aynı yanda: arkada | 16'nın yön kuralı |
| Dirsek servosunun alt iki cıvatası | Kısa uca 13,9 mm yer var, 18 gerek: yalnız alyanın uzun ucu girer | 15 |
| Bilezik vidası | Baş dışta: içten alyan sığmaz. Somun 173,5–177,5, pul 177,5–178, yarık 183–187, kulak 178–192 | 16 |
| Tüp ve halka oluk | Tüpün altı y 1100, oluğun dibi 1099, bileziğin üstü 1125: 25 mm girer. Pencere y 1181–1205 | 16 |
| Arka servis kapağının kutusu | parts.json x −137…137 yazar, **yanlış**; ağdan ±80, y 815–1005, z −88…−82,5 | 16 (veri dosyası ağdan ölçer) |
| Kapak vidaları | 22 × M3×6; 2 mm alyan 22 yerin hepsinde her yönden girer | 16 |
| Kapak sırası | Kayıt arka kapağı önce sayar; bölüm hub'lı üst kapağı önce kapatır: üç kabloyla asılı beklemesin | 16 (bitiş kartında söylenir) |

### 15 ve 16'nın bağımsız denetiminden çıkanlar

- **Takılı ama sıkılmamış bilezik modülü taşımaz [C].** Vidalar tüpten geçmiyor: tüpün dış yarıçapı 28, vidanın eksene en yakın yeri 33,25 mm; tırnak ya da kilit yok. Bilezik sıkılana kadar biri ≈ 370 g'lık modülü alttan tutar, kol yana açılırken de. Bölüm bunu dört işte söylüyor.
- Bilek hornu artıdan çarpıya üç dişte döner (3 × 14,4 = 43,2°), bir dişte değil.
- Çatalın pulsuz M3×12'si servoya dayanmaz, hornun arkasından ≈ 0,7 mm çıkar; 1,7 mm girme yalnız flanşta geçerli.
- Arka kapak baş aşağıyken hiçbir delik denk gelmez (≈ 30 mm kaçık).
- 16'daki deneme kablaj 18 "Devreye alma"dır; "ilk enerji" kablaj 17'dir ve kabuk kapanmadan önce yapılmıştır. Kablaj 16, 17 ve 18 daha hazır değil.
- Hub'ın girişlerinin yeri ve hangi ucun aşağı baktığı kayıtta yok: bölüm yön söylemiyor, yalnız girişlerin önü boş kalsın diyor.
