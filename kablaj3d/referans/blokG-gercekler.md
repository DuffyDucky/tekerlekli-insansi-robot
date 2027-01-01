# Blok G (kablaj 16 “Kollar”) gerçekler dosyası

Hazırlık: 01.01.2027. Ders kodu ve model yok. Yalnız okuma ve hesap: hiçbir şey elle denenmedi, sınama koşulmadı.
Kapsam: S01–S08 (iki kolun dörder servo uzatması; 8 kablo, 24 damar) ve sekiz kol servosunun kendi kabloları.

İşaret: **[K]** kayıtta, **[Ö]** öneri (ekranda “öneri”), **[Ölç]** parça gelince ölçülür, **[T]** tahmin, **[Ç]** çıkarım, **[H]** bu dosyada hesaplandı, **[M]** bilgisayar modeli (elle denenmedi).

Sağ = robota önden bakanın sağı = +X. Y yukarı, Z ileri, mm.
S1 = omuz öne-arka, S2 = omuz yana açma. **Servo adı S1/S2 ile kablo adı S01/S02 karışmasın**: ekranda “omuz öne-arka”, “omuz yana” yazılsın [Ö].

| Kısa ad | Dosya (sayı satır numarasıdır) |
|---|---|
| kablolar | `planlama/adim3/kablolar.json` |
| elektrik, pin | `planlama/adim3/elektrik.md`, `planlama/adim3/pin-haritasi.md` |
| M1, S1-kaset | `planlama/adim2/M1-kablo-yolu.md`, `planlama/adim2/S1-kaset.md` |
| s1_boy | `tasarim/freecad/dirsek/dirsek-analiz.json` 6749 |
| arayuz | `tasarim/freecad/arayuz.py` |
| kart-ek, sira, yuzler, ek | `kablaj/kaynak/*.json` |
| rehber | `rehber/veri/rehber-veri.json` |
| maliyet | `planlama/maliyet.json` |
| T8 | `planlama/d158/testler/T8-servo-hatlari.md` |
| kol, etek, gövde | `montaj3d/referans/kol.md`, `kabuk-etek.md`, `kabuk-govde.md` |
| m8, m13, m14, m15, m16 | `montaj3d/src/bolumler/` içinde `omuz.js`, `gogus.js`, `omuz-eklemi.js`, `dirsek-el.js`, `kol-takma.js` |
| PLAN | `montaj3d/PLAN.md` |
| TASARIM | `kablaj3d/TASARIM.md` |
| yollar | `kablaj3d/src/harita-yollar.json` |

---

## 0. Açık cevap: şimdi yazılabilir mi?

**Evet, şartlı.** Ders tek sayfa, üç gün; her günün sonunda “dur” ekranı (ders 15’teki gibi, TASARIM § 16.1-6).

| Gün | Ne zaman | Robotta ne var | Neye el girer | Ne yapılır | Montajda nerede durulur |
|---|---|---|---|---|---|
| **A** | Kablaj 14 günü; kablaj 17’den, montaj 11’den (etek) ve montaj 13’ten önce [verilmiş karar] | Montaj 8 bitti: iki S1 servosu omuz yuvasında, kabloları travers arkasından sarkıyor (m8:152). Kol, etek, gövde kabuğu **yok** | Kart A ve B, direğin arkası, travers arkası: hepsi açık (rehber 13847 “arkadan ve önden düz erişim”) | Sekiz uzatmayı ekle, kes, etiketle, ölç, karta tak, döşe; S01 ve S05’i S1 servolarına tak [Ö] | Montajda durak yok |
| – | Montaj 13 `uc:s`, `uc:l` (m13:107) | Gövde kabuğu kapalı | Üst arka açıklık (y 815–1005) | Kablaj işi yok: altı uç yarıktan çıkar | – |
| **B** | Montaj 14, `ek` işi (m14:50); sol için aynı yer | Göbek S1 hornunda, kaset gövdesi üç uca **geçirilmiş**, S2 servosu daha takılmamış | Göbeğin arkası | S02 (sonra S06) eki: lehim + makaron | `kas:sag`’dan sonra, `s2:sag`’dan önce |
| **C** | Montaj 16, `ek:sag` ve `ek:sol` (m16:29, 37) | Modül tüpün 75 mm altında, takozda; iki uç tüpün altından çıkmış | Tüp ile modül arasındaki boşluk | S03, S07 JR fişle; S04, S08 lehim + makaronla | `uz`’dan sonra, `sok`’tan önce |
| – | Kablaj 18 (m16:43) | Kollar takılı, kapaklar açık | – | Enerjili ilk deneme. **Bu derste enerji yok** | `dur` |

**Şartlar:**
1. S02, S04, S06 ve S08 ekinin türü kayıtta çelişkili ve “DUR, sor” notlu (§ 9-3). Cevap gelene kadar ders lehim + makaronu “öneri” diye gösterir; montaj 14 ve 16 da böyle söylüyor.
2. S01 ve S05’in boyu kayıtta yok: ders sayı vermez, “iple ölç” der; 1700 mm’yi “tahmin” diye yazar (§ 2.3).
3. Montaj 14’ün bir sözü bu dersle birlikte düzeltilmeli: **etek takılıyken uzatmanın ucu dağıtım kartından çıkarılamaz** (§ 9-1).

---

## 1. Değişmez kurallar

1. Ders boyunca robot enerjisiz: ana anahtar OFF, akü fişi (XT60) ayrı, A/B hat sigortası yuvaları boş [K: sira 1471, TASARIM 296].
2. Sekiz kablonun hepsi acil stopta **kesilir** (`acil_stopta_enerjili: false`) [K: kablolar 5653–6451]. Servo gücü kesilince kol tutulmaz, **düşer** [K: sira aşama 13; elektrik 262].
3. Bağlama renge ya da kart yazısına göre, sağ/sol **önden bakana** göredir [K: sira aşama 12; pin 79]. Kol ters hareket ederse kablo değil yazılım düzeltilir [K: ek 1679].
4. Koyu tel (kahverengi ya da siyah) GND, **kırmızı ortada** V+, açık renk (turuncu, sarı, beyaz) sinyal [K: sira aşama 12]. DS3235’in renkleri **doğrulanmadı** [K: yuzler 5975–6437; Ölç].
5. Ek; kasette (U), tamburda, omuz lopunda, dirsekte olmaz [K: kart-ek S01 `ek`; rehber 13861]. Son ek (servo yanı) bunun istisnası değil, kayıtlı yeri var (§ 3.4).
6. Makaron lehimden **önce** tele geçer [K: kart-ek, sira aşama 12].
7. Üç uzatma (dirsek, bilek, omuz yana) omuz yarığından çıkar. S01 ve S05 **yarıktan çıkmaz**: S1 servosu gövdededir, kol dönse de kablosu oynamaz [K: m13:107; Ç].
8. PCA9685’in V+ ucu boş kalır; servo gücü yalnız dağıtım kartından gelir [K: elektrik 226].

---

## 2. Sekiz kablo

### 2.1 Kablo tablosu

Hepsinde aynı: 22 AWG (0,33 mm²), ince duvarlı PVC, **yan yana düz** 3 damar; makaron rengi sarı; iki uç kayıtta `konnektor`; devre “servo gücü + sinyal”; durum “kesin” [K: kablolar].

| Kablo | Kart ucu | Servo ucu | PCA | Kayıttaki boy | Kesilecek boy | Son ek | Kayıt satırı | Rehber adımı |
|---|---|---|---|---|---|---|---|---|
| **S01** | A **Ç1** | sağ omuz öne-arka, DS3235 | K0 `sag_omuz` | **yok** (`null`) | **iple ölç**; 1700 [T] | JR fiş | 5653 | K2 (32), F4 (36), G4 (41) |
| **S02** | A **Ç2** | sağ omuz yana, DS3235 | K1 `sag_omuz_yan` | 1700 | 1700 | lehim + makaron, göbekte (ya da JR çifti) | 5772 | K2, F4, G2 (39) |
| **S03** | A **Ç3** | sağ dirsek, MG996R | K2 `sag_dirsek` | 1856 | **1936** | JR fiş, tüpün içinde | 5881 | K2, F4, G3 (40), H1 (48) |
| **S04** | A **Ç4** | sağ bilek, MG996R | K3 `sag_bilek` | 1856 | **1936** | lehim + makaron, tüpün içinde | 5995 | S03 gibi |
| **S05** | B **Ç1** | sol omuz öne-arka, DS3235 | **K5** `sol_omuz` | **yok** | **iple ölç**; 1700 [T] | JR fiş | 6109 | S01 gibi |
| **S06** | B **Ç2** | sol omuz yana, DS3235 | K6 `sol_omuz_yan` | 1700 | 1700 | S02 gibi | 6228 | S02 gibi |
| **S07** | B **Ç3** | sol dirsek, MG996R | K7 `sol_dirsek` | 1856 | **1936** | S03 gibi | 6337 | S03 gibi |
| **S08** | B **Ç4** | sol bilek, MG996R | K8 `sol_bilek` | 1856 | **1936** | S04 gibi | 6451 | S04 gibi |

- **K4 sol kolun değil**, kafanın pan servosudur (kart C); K9 tilt [K: pin 118–126].
- 1936 = 1856 + 80 mm ek payı [verilmiş karar; PLAN 125; kol § 1-6]. Kayıt değişmedi.
- 1700 ve 1856’nın içinde 30 mm “konnektör payı” var [T: kablolar `boy.not`].

### 2.2 Damar tablosu (sekiz kabloda aynı)

| Damar | Kart pini | Servo fişi | Renk | Yanlış giderse |
|---|---|---|---|---|
| V+ | Ç… **+** (orta) | orta | kırmızı | V+ ile GND yer değişirse servo yanar |
| GND | Ç… **−** | kenar | koyu | – |
| Sinyal | Ç… **S** (kartın IN1–IN4’ünden) | öbür kenar | açık | GND ile yer değişirse servo çalışmaz |

Kartta pin sırası her çıkışta S, +, − ve GND yanı işaretli [Ö: yuzler 1545, 1765]. Ders 5 ve 7’deki kart bunu gösteriyor: Ç1–Ç4, IN1–IN4 (`kablaj3d/src/dersler/kart-yapimi.js` 74, 92).

### 2.3 S01 ve S05 için bütün dayanaklar

| Dayanak | mm | Kaynak |
|---|---|---|
| Parça merkezleri arası dik açılı uzaklık | 1325 (sağ), 1329 (sol) | kablolar `boy_tahmin.manhattan_mm` [M] |
| Aynısı × 1,25, 50’ye yuvarlı | **1700** | kablolar `boy_tahmin` [T] |
| Haritadaki yolun boyu, karttan servoya | ≈ 1376 | yollar S01 [H] |
| Servonun kendi kablosu | 300 ± 5 | M1; `planlama/adim2/K2-s1-kontrol.md` 256 [K]. Gelen servoda [Ölç] |
| Servo kablosu düşülünce en az gereken | ≈ 1076 + pay | 1376 − 300 [H] |
| Kayıttaki not | “S1 için satır yok, ölçülecek” | kablolar `boy_not`; s1_boy |

**Sonuç [Ö]:** tek parça (1000) yetmez, iki parça gerekir. İple ölç, her uca 20 mm ekle [Ö: kart-ek S01 `kes`]; 1700’den uzun kesme. Ölçü 1700’ü %30’dan çok aşarsa (2210) dur, proje sorumlusuna sor [Ö: kart-ek]. Artan kablo direğin arkasında toplanır; toplama yeri kayıtta yok.

### 2.4 Koruma ve enerji dalı

Akü → ana sigorta 30 A → ana anahtar → F1 20 A → röle kontağı → anahtarlı bara → hat sigortası **7,5 A mini** (G14: kart A, G15: kart B) → XL4016 A / B (6,00 V; akım sınırı ≈ 10 A tipik) → SV1 / SV2 (16 AWG) → dağıtım kartı → uzatma [K: kablolar `besleme_zinciri`; elektrik 222–223].

- Uzatmanın kendi sigortası yok: 22 AWG burada 2,46 A ile sınırlı, hat 10 A verebilir. **Kayıtlı istisna** `servo-uzatmasi` (kablolar 178). Şartı: bir kez yapılan kısa devre denemesinde XL4016’nın ≤ 10 A’de kesmesi ya da düşürmesi ve kablonun 80 °C’nin altında kalması (T8 bölüm E). Deneme daha yapılmadı.
- Hat akımı hesapta yoğun 4,87 A, tepe 7,24 A [T: elektrik 122]. Servo ucunda durma akımında ≈ 0,50 V düşüm, ≈ 5,5 V kalır [H: elektrik 109].

---

## 3. Uzatmanın yapılışı

### 3.1 Hazır ürün

| Konu | Kayıt |
|---|---|
| Ürün | “22AWG Servo Uzatma Kablosu, 100 cm”, 23 adet, 44,71 TL, Robotistan, **stok yok** (maliyet 53) |
| Bu derste gereken | 8 kablo × 2 parça = **16 adet** [H]. S09 ve S10 ile 20; 3 yedek kalır, biri kısa devre denemesine gider |
| Uçlar | Kayıt “fabrika JR uçlu” (ek 753) ↔ satıcı yazısı “iki ucu erkek”, fotoğraf **uçsuz makara** (`blokF-gercekler.md` § 6-7). Teslimde bak |
| Damar çapı | ≤ 1,5, tercihen ≤ 1,4 mm; **almadan önce kumpasla** (S1-kaset K1; rehber 13860) |
| Uyarı [Ç] | Ürün bağlantısında “60 çekirdek” yazıyor. arayuz 902, kasete sığmayan 22 AWG silikon teli de “60 × 0,08, dış çap 1,7” diye tarif ediyor. Aynı tel olduğu kanıtlı değil, ama siparişten önce satıcıya kılıf cinsi ve damar çapı sorulmalı |
| Neden önemli | Tambur kanalı 4,8 mm; üç damar yan yana 3 × 1,4 = 4,2 sığar, 3 × 1,7 = 5,1 sığmaz [H: arayuz 898–904] |

**Kart ucu dişi, servo ucu erkek** fiştir: kartta erkek pin, servoda dişi fiş var [K: kart-ek S01 `ek.yontem`; yuzler]. “İki ucu erkek” gelirse kart ucu uymaz.

### 3.2 İki parçanın eklenmesi (sekiz kabloda aynı) [Ö: kart-ek S01–S08]

1. Kart yanı parçanın **dişi** fişi, kol yanı parçanın **erkek** fişi kalır. Birleşecek iki uç kesilir. Başka fiş kesilmez.
2. Boya kes (§ 3.3). Damarları ayır, 10 mm soy (10 mm: ders 14’teki gibi [T]).
3. Geniş makaron + üç ince makaronu **şimdi** geçir.
4. Aynı renk aynı renge. Ekler 10 mm kaydırılır ki yan yana gelmesin.
5. Lehimle. Makaronu büzmeden ölç (§ 6). Sonra her eke ince, hepsine geniş makaron.

Ders 14 bunu S09’da öğretti (`s9-makaron` … `olc-s9`, `kablaj3d/src/dersler/boyun-govde.js` 96–101). Ders 16’da bir kabloda (S03) tam yapılır, öbür yedisi kısaltılır.

### 3.3 Parça boyları ve ek yeri

Ek iki sınırla belirlenir: her parça en çok 1000 mm; ek gövdede, direğin düz kısmında kalmalı.

| Kablo | Kart parçası | Kol parçası | Ek yeri (yaklaşık y) |
|---|---|---|---|
| S03, S07 | 940 | 996 | ≈ 940 |
| S04, S08 | 990 | 946 | ≈ 990 |
| S02, S06 | 880 | 820 | ≈ 880 |
| S01, S05 (1700 ise) | 830 | 870 | ≈ 830 |

- Bütün sayılar [Ö]; y değeri yollar’daki noktalardan hesap [H] (y 400’e kadar ≈ 399 mm, y 1215’e kadar ≈ 1214 mm kablo). Kesim sırasında üst üste binme payı eklenmedi: 2 × 1000 − 1936 = 64, yani ≈ 60 mm pay var [H].
- **Neden bu aralık:** dört ek birbirinin yanına gelmez (50 mm arayla), eklem ve kasetten uzaktır, arka servis açıklığının (y 815–1005, arayuz 431) karşısındadır; kabuk kapandıktan sonra da görülebilir.
- **Kol parçası 1000 mm olunca ek kasete giremez** [H]: dirsekte uçtan içeri 80 + 175,7 + 23,9 + 171,4 + 238,0 = 689 mm sonra gövdenin içindeyiz (s1_boy).

### 3.4 Son ekler (servo yanı)

| Ek | Yer | Nasıl | Sınır |
|---|---|---|---|
| S01, S05 | Travers arkası, y ≈ 1270 [Ö] | Servonun dişi fişi uzatmanın erkeğine; kablo bağıyla sabitle | Kesme yok. Ek yeri için ayrı karar yok (kart-ek) |
| S02, S06 | Göbeğin arka iç şeridi, G2’den ≈ 20 mm önce [T: rehber 16864] | Servo kablosu **yerinde ölçülüp kısaltılır**; uzatmanın erkek fişi kesilir; lehim | Makaronla çap ≤ 4,5, boy ≈ 25 mm (S1-kaset B10) |
| S03, S07 | Tüpün içinde, omuz ekseninden 62–122 mm aşağıda (y −122…−62), hedef −105 (rehber H1; arayuz 911–912) | JR fiş fişe. Kesme yok | Eşleşik fiş 10,3 × 4 × ≈ 26 mm [T: arayuz 908] |
| S04, S08 | Tüpün içinde | Uzatmanın erkek fişi ve servonun fişi kesilir; lehim | Çap ≤ 4,5; bilek kablosunda ≈ 0,5 mm artan (kol § 1-6) |

**JR çifti S2’de neden zor [Ç]:** kablo 300 mm, yolu çok kısa. Kısaltmak fişi kesmek demek; yeni fiş için krimp pensesi listede yok (ek 753–757).

**İşaret tuzağı [Ç]:** montaj 14 işaretleri “kablonun ucundan” ölçüyor: dirsek 280, bilek 315, yana 45 mm (m14:48). S02’de ve S04’te fiş sonradan kesiliyor. 45 mm’lik payda fiş gövdesi (18 mm) sayılırsa ek için 27 mm kalır. Ölçü **fiş kesilecek çizgiden** başlamalı ya da fiş işaretlemeden önce kesilmeli.

### 3.5 Etiket

Her kabloya iki etiket, uçtan ≈ 5 cm geride. Her uç **öbür ucun** yerini söyler [K: ek 620–628]:

| Uç | Yazı |
|---|---|
| S03 kart ucu | `S03 → sağ dirsek` |
| S03 servo ucu | `S03 → dağıtım A çıkış 3` |

Servo ucuna ayrıca büyük harfle OMUZ YANA / DİRSEK / BİLEK yazılsın [Ö]: montaj 14, 15 ve 16 uçları bu adla seçtiriyor. Kol kablosunda etiket kasetin yarığından (12 × 6) geçecek kadar yassı sarılsın [Ö].

---

## 4. Yol

### 4.1 Noktalar (sağ kol; sol x’te aynası, direkte x −5) [M: yollar S01–S04]

| # | Yer | x; y; z | Karttan uzaklık [H] |
|---|---|---|---|
| 1 | Kart A, çıkışlar öne bakar | 72; 200; 205 | 0 |
| 2 | Katın üstünden direğe | 40; 205; 180 → 25; 230; 26 | – |
| 3 | Etek üst plakasının açıklığı (x ±100, z ±70), direğin arkasına geçiş | 25; 262; −26 | ≈ 259 |
| 4 | Direğin **arka** kanalı, düz yukarı | 0; 400…1215; −26 | ≈ 399 … 1214 |
| 5 | Travers arkası | 60…100; 1270; −26 | ≈ 1335 |
| 6a | S1 servosu (S01) | 124,5; 1289; 0 | ≈ 1376 |
| 6b | Omuz yarığı (S02–S04) | 152; 1227; 29 (m13 ölçü) | – |
| 7 | Yarık → kaset (U) → tambur bağı → göbek → lop → tüp penceresi | kol içi **şema** | – |

Kol içi kısım haritada kesik çizgidir (`"d": "kismen"`). Yolu, bağı ve lopu **montaj** yapar (kol § 5); bu ders öğretmez.

### 4.2 Demet ve bağ

- Direğin arkası: sağ kolun dördü ile sol kolun dördü ayrı iki demet [Ö]; yanlarında S09, S10, G21, U06 var (`blokF-gercekler.md` § 3.1). Ön kanal kafanın gücüne (G17) ayrılmış.
- Bağ aralığı **kayıtta yok**. Öneri: ≈ 150 mm’de bir, ek yerinin **üstüne değil** iki yanına.
- Bağ malzemesi: 2,5 × 100 mm kablo bağı (maliyet 177), yapışkan kroşe (178).
- Gövde bantları kapanınca y 263–815 arasında açıklık yok: orası gün A’da biter (gövde 257–262).
- Omuza gidecek altı uç travers arkasında, arka açıklığın (≈ 62; 1118; −135) hizasında bekler (`gogus-olcu.js` 46, temsilî).

### 4.3 Kol içi sayılar (bilgi kutusu için) [K]

| Ne | Değer | Kaynak |
|---|---|---|
| Omuz kabuğundaki ve kasetteki yarık | 12 × 6 | S1-kaset 114 |
| JR erkek gövde | 10,3 × 4,0 × 18 | arayuz 907 |
| JR dişi gövde | 7,9 × 2,75 × 14 | arayuz 906 |
| Kaset lopu (S1 dönüşü) | 171,4 (−5 … 0) | S1-kaset 110 |
| Omuz yana lopu | 80 | arayuz 927–929 |
| Dirsek lopu | 120 | arayuz 924–926 |
| En küçük büküm | hareketli 10,5; sabit 5,6 | M1 |
| Sınırlar | S1 −45…135, S2 5…120, dirsek 0…105, bilek −90…90; S1 ≥ 120 iken S2 ≤ 117 | `kod/ortak/eklem_sinirlari.json` |

### 4.4 Kenarlar

| Yer | Dikkat |
|---|---|
| Omuz yarığı | “Yarığın kenarında ezme” (m13:107). Fişin geçtiği **denenmedi**; geçmezse Ø84 delikten geçirip yarığa kaydır [Ö, aynı yer] |
| Kaset gövdesinin yarığı | **Kapalı delik**: ek yapıldıktan sonra kaset geçmez (kol § 1-5) |
| Tüp penceresi | 10 mm geniş, ≈ 24 boy; erkek fiş 10,3: boyuna tutulur, **geçtiği doğrulanmadı** (rehber G3; arayuz 920) |
| Direk ve travers ağzı | Kesik alüminyum profil kenarı: çapağını al ya da bantla [Ö] |

---

## 5. Yanlış takılırsa

| Yanlış | Ne olur | Ders ne yapar |
|---|---|---|
| **Lehimde kırmızı ile koyu yer değişir** (S02, S04, S06, S08 ya da orta ek) | Servo **yanar** | **Hızlandırılmaz**, sol kolda da yeniden sorulur |
| JR fiş ters | Kırmızı ortada kaldığı için V+ doğru yere gider; sinyal ile GND yer değişir. Servo çalışmaz, PCA çıkışı zorlanabilir [Ç] | **Hızlandırılmaz** |
| Fiş bir pin kaymış | V+ GND pinine gelebilir | Kart yazısını okutur |
| Dirsek ↔ bilek (S03 ↔ S04) | Yanmaz; “dirseği bük” deyince el döner. Yazılım sınırları da yanlış ekleme uygulanır | Etiket sorulur |
| Omuz yana ↔ omuz öne-arka | Kol beklenmedik yöne gider, kabuğa dayanabilir | Çıkış numarası sorulur |
| Sağ kol B kartına | Kollar yer değiştirir | Kart seçtirilir |
| Dirsek ve bilek 1856 kesilir | Gün A’da her şey doğru görünür, **montaj 16’da ek yetişmez** | 1856 / 1936 sorulur |
| Makaron unutulur | Ek sökülür, baştan | Lehimden önce sorulur |
| Ek kasetten geçecek yere gelir | Kol dönerken takılır, lehim kırılır | Parça boyu sorulur |
| Kaset geçmeden S2 eki | Kaset takılamaz; ek kesilir | Gün B’nin ilk işi |
| Servo ucundaki erkek fişin pinleri açıkta bırakılır | Enerji verilince 6 V açıkta: metale değerse kısa devre | Bantlama işi |

**En sinsi yanlış: dirsek ve bilek kablosunu kayıttaki 1856 mm’ye kesmek.** Ölçümlerin hepsi geçer, robot kapanır; hata ancak montaj 16’da, modül tüpün altında dururken 75 mm’lik boşluk olarak çıkar. O an uzatmanın kart ucuna etek ve kabuk yüzünden ulaşılamaz.
**En tehlikeli yanlış:** servo yanındaki lehim ekinde kırmızı ile koyunun yer değişmesi. Oradan sonra uçtan uca ölçüm yapılamadığı için (§ 6, tuzak 1) hatayı yalnız göz yakalar.

---

## 6. Ölçümler

Hepsi enerjisiz; ses (bip) kademesi. Kapı dayanağı: sira K9-1, K9-2, K12-1 … K12-6.

| # | Ne zaman | Ne | Beklenen | Tuzak |
|---|---|---|---|---|
| 16-a | Gün A, başta | Kart A ve B’de **+** ↔ **−**, DC 20 V | ≈ 0 V | Kartta 2 × 2200 µF var: 0 değilse bekle |
| 16-b | Gün A, ek sonrası, **karta takmadan** | Kart fişi ↔ servo fişi, aynı damar | öter | Uçlar fişin metaline değmeli |
| 16-c | Aynı an | Komşu damarlar | susar | Önce öten bir yerle dene |
| 16-d | Gün A, döşeme sonrası | Sağ uçların V+’ı ↔ sol uçların V+’ı (K12-1) | susar | Kola kadar gelen uçtan ölçülür, karta uzanmak gerekmez [Ç] |
| 16-e | Gün A, döşeme sonrası | Sağ GND ↔ sol GND (K12-4) | öter | GND ortak; bu kusur değil |
| 16-f | Gün A, son | Kart A ve B’de + ↔ − | **Kısa bir bip sonra susar** | Kondansatör dolarken öter. Sürekli ötüyorsa kısa devre |
| 16-g | Gün B ve C, makaron büzülmeden | Ekte komşu damarlar (uzatma yanı) | V+ ↔ GND için 16-f gibi; sinyal susar | Servo bağlı: iç direnci sayı gösterebilir. Kesin karar gözle, renk renge |

**İki tuzak [Ç]:**
1. **Karta takılı uzatmada “hangi kablo” ölçümle bulunmaz.** Aynı karttaki dört V+ ve bütün GND’ler birbirine bağlıdır, hepsi öter. Yalnız sinyal ayırır, onun da öbür ucu eteğin altındadır. Bu yüzden 16-b ve 16-c **takmadan önce** yapılır ve etikete güvenilir. K12-6’nın “kart çıkışından servo fişine” ölçümü gün B ve C’de yapılamaz.
2. Kapı kâğıtlarındaki “OL”, DT-830 türü alette solda `1` görünür (`blokB-gercekler.md` § 1.5).

---

## 7. İlk enerji ve ilk hareket: bu derste yok

| İş | Nerede | Kayıt |
|---|---|---|
| XL4016 A ve B’nin 6,00 V ayarı | Ders 5’te yapıldı | `tezgah-ayari.js`, sira aşama 1 |
| A/B hat sigortası 7,5 A, yüksüz 6,00 V (± 0,05) | Ders 17 (TASARIM 296) **ya da** 18 (sira aşama 13): çelişki, § 9-2 | sira K13-5 |
| Acil stopun enerjili sınaması | Ders 17 | sira K13-4 |
| Kısa devre denemesi | Robotta döşenmemiş **yedek** 1 m uzatmayla, kart A Ç1, en çok 2 s | sira K13-11, T8 E |
| İlk servo hareketi | Ders 18, tek servo, tek komut | sira aşama 13; m16:43 |
| Servo ucunda yükte gerilim ≥ 5,5 V, hat ≤ 5 A | Ders 18 | T8 D |

- **Test cihazı mı PCA mı? İkisi ayrı işte:** servo test cihazı yalnız hornu takmadan önce mili ortaya getirir (montaj 8, 14, 15; robot enerjisiz, cihazın kendi pili). Robotun kendi gücüyle ilk hareket PCA’dandır: ana anahtar → mantar serbest → `{"k":"arm"}` → `{"k":"servo","kanal","aci"}` (`kod/ortak/protokol.json` 127–134) [K].
- İlk komut ev pozu olsun [Ö]: S1 45, S2 5, dirsek 0, bilek 90 derece (servo çerçevesi, `protokol.json` 229–237).
- Yazılım 5 s komut almazsa gücü bırakır, kol düşer [K: sira aşama 13]. İki kişi: biri hep mantarda; kollar aşağıda başlar; altında kimse yok; tekerler yerden kesik.
- **Ders 17’ye not [Ö]:** o gün kollar yok, altı uç boşta ve pinleri açıkta; S01 ile S05 servoya bağlı. Kayıt “servo fişleri dağıtım kartından çıkık” istiyor (sira aşama 13). Ders 17, A/B sigortasını takmadan önce **sekiz kart fişini çıkarmalı**, 6,00 V’u ölçmeli, aküyü ayırıp fişleri geri takmalı. Etek takıldıktan sonra buna yer yok.

---

## 8. Güvenlik uyarıları (ekranda)

1. Akü fişi ayrı değilse ders başlamaz. Mantara basmak robotu gerilimsiz yapmaz (etek § geçiciden eteğe).
2. Havya: robotta lehim yapılıyor (gün B, C). Altına yanmaz bez, kabuğa ve kasete sıcak hava tutma: parçalar plastik [Ö].
3. Isı tabancası kablonun PVC kılıfını da büzer: kısa ve uzaktan [Ö].
4. Kolu kablodan çekme. Bilek kablosunda ≈ 0,5 mm artan var.
5. Bitmemiş eki bantlayıp bırakma: o kolun iki eki aynı gün biter ya da karta takılı uzatma “bağlama” etiketi alır [Ö].
6. Kısa devre denemesi bu derste ve döşenmiş kabloda **yapılmaz** (kart-ek S01).

---

## 9. Çelişkiler

| # | Kaynaklar | Geçerli / güvenli çözüm | Kim |
|---|---|---|---|
| **1** | Montaj 14 iki kolda da “uzatmanın ucunu **dağıtım kartından çıkar**, cihaza tak”, sonra “geri tak” der (m14:56, 80, 88, 99, 169) ↔ kart A ve B eteğin altında, x ±72, y 200, z 205’te; etek üst açıklığı x ±100, z ±70 ve gövde bandı kapatıyor; H1, H2 kapakları arkada (z −100 … −228) | El ulaşmaz [Ç, denenmedi]. **Öneri:** omuz yana servosu **kendi fişiyle**, `ek`’ten önce ortalansın; sonra fişi kesilsin, mile horn takılana kadar dokunulmasın. “Çıkar / geri tak” sözleri kalksın | Montaj 14’ün düzeltmesi; teknik |
| **2** | Hat sigortaları ders 17’de (TASARIM 296) ↔ aşama 13, yani kablaj 18’de, “tek tek” (sira) ↔ yuvalar bara ucunda (≈ −38; 194; −105), etek altında; H1’in deliği z −178’den arkada | Ders 17’de, etek yokken tak ve ölç. Montaj 11’in sonunda geri takılma kuralı zaten var (TASARIM 408). Kabuktan sonra erişim **denenmedi** | Ders 17 tasarımı |
| **3** | S02, S04, S06, S08 ucu “konnektör” (kablolar) ↔ “kısaltılıp lehimle” (sira aşama 12) ↔ S2’de “lehim ya da JR çifti” (S1-kaset B10, rehber 16864). kart-ek: **DUR, sor** | Lehim + makaron, “öneri” yazısıyla. Montaj 14 ve 16 ile uyumlu | **Proje sorumlusu** |
| 4 | S01, S05 “S1 kaseti yarığından geçer”, adım F4 ve G4 (kablolar `sonlandirma`, `rehber`) ↔ omuz başına üç uç: omuz yana, dirsek, bilek (m13:107, rehber 17145) | S01 ve S05 gövdede kalır. Kayıttaki ortak cümle sekiz kabloya kopyalanmış [Ç] | Teknik |
| 5 | 1856 (kablolar, rehber) ↔ 1936 (PLAN, m13) ↔ eski 1926 / 1770 (maliyet 53), 1,3 m (elektrik 227), 1541–2038 (`K2-s1-kontrol.md`) | 1936; S02 ve S06 1700 | Karar verildi |
| 6 | Kartta “6 adet 3 pinli çıkış” (elektrik 225) ↔ 4 çıkış kullanılıyor (kablolar; ders 5’in kartı) | 4 | Teknik |
| 7 | “Ek yeri kaynakta yok” (rehber 13861) ↔ “yolun sabit kısmında” (kart-ek) | kart-ek; § 3.3’teki sayılar öneri | Teknik |
| 8 | Uzatma JR uçlu ↔ “iki ucu erkek” ↔ uçsuz makara (§ 3.1) | Teslimde bak. Uçsuz gelirse kesme: krimp pensesi yok | **Proje sorumlusu** (sipariş) |
| 9 | Aşama 12 “kol takıldıktan sonra”; gövde 314 “montaj 16’dan sonra” ↔ ekler montaj 14 ve 16’nın **içinde** (kol § 5, PLAN 124) | İç içe | Karar verildi |
| 10 | m13:107 döşeme için “kablaj 16” diyor ↔ gün kablaj 14’ünki | İkisi de doğru: ders 16’nın **A günü**. Söz “kablaj 16, birinci gün” olabilir | Teknik |
| 11 | Rehberde S2 eki kasetten önce (G2, G4) ↔ kaset gövdesi ekten önce geçer (kol § 1-5) | Önce kaset | Montaj 14’te düzeltildi |
| 12 | Omuz aralığı “yana ≥ 30°, öne-arka 0…135” (sira aşama 12) ↔ S2 5…120, S1 −45…135 (eklem_sinirlari) | eklem_sinirlari | Teknik |
| 13 | S01, S05 aşama 12’de bağlanır (sira) ↔ S1 servosu montaj 8’den beri yerinde | Gün A’da bağlanır [Ö]: travers arkası sonra daralır | Teknik |
| 14 | `sag_…` adı önden bakana göre (pin 79, kablolar) ↔ yazılımda robotun kendi sağı (`protokol.json` 225) | Kablo önden bakana göre takılır. Kol ters çıkarsa kablo sökülmez, yazılım düzeltilir (ek 1679) | Yazılım sorumlusu |

### Yalnız proje sorumlusunun cevaplayabileceği sorular

| Soru | Cevap gelene kadar | Öneri |
|---|---|---|
| Omuz yana ve bilek servosunun **fişi kesilsin mi**? (Kesilen servo iade edilemeyebilir) | Ders “öneri” diye lehim gösterir | Evet, lehim + makaron. Kesmeden önce servo cihazda denenmiş olsun |
| Servo uzatması nereden alınacak? Listedeki ürün tükendi | “Gelince bak” | Dişi + erkek JR uçlu, 22 AWG, PVC, damar ≤ 1,4 mm, 100 cm, 23 adet |

---

## 10. Parça gelince ölçülecekler

| # | Ne | Dosyadaki değer |
|---|---|---|
| 1 | Damar dış çapı; üç damarın toplam eni | ≤ 1,5; 4,2 [T] |
| 2 | Uzatmanın gerçek boyu, fişleri ve renkleri | 1000; dişi + erkek |
| 3 | S01 ve S05 yolu (ip) | 1376 [H], 1700 [T] |
| 4 | S02, S06 yolu (ip) | 1700 [M] |
| 5 | S03, S04, S07, S08 yolu (ip) ve ek payı | 1856 [M] + 80 [Ö] |
| 6 | Parça boyları ve ek yerleri | § 3.3, hepsi [Ö] |
| 7 | İki parçadan artan | ≈ 60 [H] |
| 8 | DS3235 ve MG996R’nin kendi kablo boyu ve renkleri | 300 ± 5 [K, veri sayfası] |
| 9 | JR erkek fişin yarıktan (12 × 6) ve pencereden (10 mm) geçişi | 10,3 × 4 |
| 10 | Lehim ekinin makaronla çapı ve boyu | ≤ 4,5; ≈ 25 |
| 11 | Bilek kablosunun artanı | ≈ 0,5 [H] |
| 12 | Tüpün altındaki çalışma boşluğu | 75 [Ö] |
| 13 | S2 servo kablosunun kısaltılacağı yer | yerinde; G2’den ≈ 20 önce [T] |
| 14 | Kart fişlerine etek takılıyken ulaşma | ulaşılmaz [Ç] |
| 15 | Kısa devrede akım ve sıcaklık (yedek uzatma) | ≤ 10 A, < 80 °C |

### Alım listesinde olmayanlar

| Ne | Durum |
|---|---|
| Servo test cihazı ve pili | Yok (kol § 1-4). Bu ders kullanmaz; montaj 8, 14, 15 ister |
| Krimp pensesi | Yok (ek 753–757). JR seti (maliyet 54) var ama satıcısı ve pensesi yok |
| Lehim, havya, ısı tabancası | maliyet’te satır bulunamadı; atölyede var sayılıyor |
| Mumlu ip Ø0,4 | Listede ama satıcısı yok (kol § 1-4); montajın işi |
| Makaron ölçüsü | Set var (maliyet 100); hangi çapların geldiği kayıtta yok. Gereken: damar için ≈ 2, üçü için ≈ 5–6 mm iç çap [T] |

---

## 11. Modeller

| Parça | Durum |
|---|---|
| Dağıtım kartı A, B (`dagitim-karti`), PCA9685, kat | Hazır, ders 7 sahnesi. Sahnede **kol teli yok**; yalnız `sag-kol`, `sol-kol` adları var (`elektronik-kati.js` 88–89) |
| Kablo yarısı (`kablo-yarim`, `fis: 'servodisi'` / `'servoerkek'`), servo fişi (`servo-ucu`), servo yakın (`servo-yakin`), direkteki kablo (`direk-kablo`) | Hazır (`kablaj3d/src/modeller/blokF-parca.js` 25–106) |
| Geniş makaron (`kalin-makaron`), havya, ısı tabancası, yan keski, kablo bağı, multimetre | Hazır |
| DS3235, göbek, kaset gövdesi, tüp, ön kol modülü | montaj3d’de var (`kol-parca.js`, `on-kol-parca.js`, `cad-parca.js`); kablaj3d’ye yakın plan için taşınır |
| Yeni | Boyu kesilen uzun kablo + şerit metre; üç uçlu omuz demeti; etiket yuvaları (12 etiket) |

---

## 12. Önerilen adım listesi (64 iş)

Her satır bir el hareketi. **(Y)** = hızlandırılmaz, sol kolda da sorulur.

### Gün A · Masada ve açık gövdede (41 iş)

| # | İş | Tuzak / not |
|---|---|---|
| 1 | Akü fişini robottan ayır | Anahtarı kapatmak yetmez |
| 2 | Kart A’da + ile − arasını ölç (B’yi sayfa ölçer) | 16-a |
| 3 | Kumpası damara tut | 1,7 çıkarsa kablo geri gider |
| 4 | Uzatmanın hangi ucu karta: dişi fişi seç | Erkek ucu karta götürmek |
| 5 | İpi karttan omuza kadar yoldan çek | – |
| 6 | Dirsek kablosunun boyunu seç: 1856 / **1936** / 2000 | **(Y)** en sinsi yanlış |
| 7 | Kart parçasını işaretten kes | Fişli ucu kesmek |
| 8 | Kol parçasını işaretten kes | Aynı |
| 9 | Geniş makaronu geçir | Lehimi öne almak |
| 10 | Kırmızıyı kırmızıya getir | **(Y)** |
| 11 | Koyuyu koyuya getir; açığı sayfa getirir | **(Y)** |
| 12 | Kırmızı eki lehimle | Ekleri kaydır |
| 13 | Kadranı ses yerine çevir | – |
| 14 | Uçtan uca ölç, sonra komşuya değdir | 16-b, c |
| 15 | Isı tabancasını makarona tut | – |
| 16 | Kart ucuna etiketi koy | Etiket öbür ucu söyler |
| 17 | Servo ucuna etiketi koy | Aynı |
| 18 | Bilek kablosunun (S04) ek yerini seç | S03’ün ekiyle yan yana |
| 19 | Omuz yana (S02) boyunu seç: 1700 | 1936 kesmek |
| 20 | Omuz öne-arka (S01) boyunu seç: ipin ölçüsü | 1700’ü kesin sanmak |
| 21 | Solun dört kablosundan 1936’lık ikisini ayır | **(Y)** S07, S08 |
| 22 | Sol dört kablonun ölçüm sonuçlarından kusurluyu bul | Öteni “sağlam” sanmak (komşu da ötüyor) |
| 23–26 | S01 → Ç1, S02 → Ç2, S03 → Ç3, S04 → Ç4 (kart A) | **(Y)** koyu tel GND’ye |
| 27–30 | S05 → Ç1, S06 → Ç2, S07 → Ç3, S08 → Ç4; ilkinde kart da seçilir | **(Y)** A kartına takmak |
| 31 | Sağ demeti direğin arka kanalına yatır | Ön kanal G17’nin |
| 32 | Sol demeti yanına yatır | – |
| 33 | İlk bağı sık, ekten uzağa | Ekin üstüne bağ |
| 34 | Sağ demeti travers arkasından sağa çevir | Öne geçirmek |
| 35 | Sol demeti sola çevir | – |
| 36 | S01’i sağ omuz servosunun fişine tak | **(Y)** S02’yi takmak |
| 37 | S05’i sol omuz servosuna tak | **(Y)** |
| 38 | Sağ uç V+ ile sol uç V+’a değdir | 16-d: susmalı |
| 39 | Kart A’da + ile −’ye değdir | 16-f: kısa bip normal |
| 40 | Altı boş uca bant sar | Pinler açıkta |
| 41 | **Dur:** “Sıra kablaj 17’de. Sonra montaj 11–13; altı ucu montaj 13’te yarıktan çıkaracaksın” | “Bitti, akü takayım” |

### Gün B · Montaj 14’te (14 iş)

| # | İş | Tuzak / not |
|---|---|---|
| 42 | Kaset gövdesi üç uçta asılı mı, göster | Ekten sonra geçmez |
| 43 | Üç uçtan OMUZ YANA’yı seç | **(Y)** |
| 44 | Servo kablosunu yerine tut, kesim yerini işaretle | Masada ölçmek |
| 45 | Servonun fişini kes | Öncesinde servo ortalanmış olmalı (§ 9-1) |
| 46 | Uzatmanın erkek fişini kes | 45 mm’yi fişsiz uçtan say |
| 47 | Makaronu geçir | – |
| 48 | Kırmızıyı kırmızıya | **(Y)** servo yanar |
| 49 | Koyuyu koyuya | **(Y)** |
| 50 | Lehimle | Altına yanmaz bez |
| 51 | Komşu damarlara değdir | 16-g |
| 52 | Makaronu büz, çapı kumpasla oku | ≤ 4,5 |
| 53 | Sol kol: S06 ucunu seç | **(Y)** |
| 54 | Sol: kırmızıyı kırmızıya | **(Y)** |
| 55 | Sol: koyuyu koyuya; gerisini sayfa yapar. **Dur:** “montaj 14’e dön” | **(Y)** |

### Gün C · Montaj 16’da (9 iş)

| # | İş | Tuzak / not |
|---|---|---|
| 56 | Tüpün altındaki iki uçtan DİRSEK’i seç | **(Y)** |
| 57 | Dirsek servosunun fişine tak, koyu koyuya | **(Y)** kesmek gerekmez |
| 58 | Bilek ekinin makaronunu geçir | – |
| 59 | Bilek: kırmızıyı kırmızıya | **(Y)** |
| 60 | Bilek: koyuyu koyuya | **(Y)** |
| 61 | Lehimle; ölçümü ve makaronu sayfa yapar | Kabloya asılmak: ≈ 0,5 mm artan |
| 62 | Sol dirsek fişini tak | **(Y)** |
| 63 | Sol bilek: kırmızıyı kırmızıya | **(Y)** |
| 64 | Sol bilek: koyuyu koyuya. **Dur:** “montaj 16’ya dön; ilk hareket kablaj 18’de” | **(Y)** |

**Sol kolun kısaltılması [Ö]:** sayfa makaronu, lehimi, ölçümü, etiketi ve kesmeyi kendi yapar. Öğrenci yalnız hatanın parça yaktığı ya da sonradan düzelmediği yeri yapar: boy, kart, çıkış, fiş yönü, uç seçimi, kırmızı ve koyu damar.
**65’i aşma baskısı olursa** önce 3, 32 ve 35 birleştirilir; (Y) işleri çıkarılmaz.

---

## 13. Verilen sıra kararının aksini gerektiren kayıt var mı?

**Hayır.** S01–S08’in kablaj 14 gününde, montaj 13’ten önce döşenmesini destekleyenler:

| Kayıt | Ne diyor |
|---|---|
| sira aşama 9 | S01–S08, S09 ve S10 ile aynı aşamada döşenir, kol uçları boşta bekler |
| rehber K2 (13847, 13896) | “Kabuktan önce dur”; kol uzatmaları burada takılır |
| gövde 257–262 | Kabuk kapanınca y 263–815 arasında açıklık yok |
| m13:107 | Uzatmalar kabuk kapanmadan döşenmiş olmalı |

Kararla ters düşmeyen ama **yanına iş ekleyen** iki kayıt: (1) sıra kablaj 14 → 17 olduğu için ilk enerji, uçlar boştayken verilir; fiş ve bant işi § 7’de. (2) Kablolar erken takılınca kart uçları etek altında kalır; montaj 14’ün “karttan çıkar” sözü bu yüzden yürümez (§ 9-1).

---

## 14. Doğrulanamayanlar

- Hiçbir boy gerçek robotta ölçülmedi; 1936’nın 80 mm payı da denenmedi.
- Kart fişlerine ve hat sigortası yuvalarına etek takılıyken el girmediği, parça yerlerinden çıkarıldı; modelde el yolu ölçülmedi.
- Uzatma ürününün fişi, kılıfı ve damar çapı bilinmiyor.
- Eşleşik fişin tüpün içindeki ikinci kabloyla (bilek eki) yan yana geçtiği modelde görünüyor, elle denenmedi.
- Ders 17 ve 18 yazılmadı; bu dosyanın onlara verdiği işler öneridir.
- Elektronik katı ve direk arkasındaki demetin toplam kalınlığı (8 kol kablosu + S09, S10, G21, U06) kayıtta yok.
