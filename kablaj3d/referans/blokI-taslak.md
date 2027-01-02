# Blok I taslağı: ders 18 “Devreye alma” (02.01.2027)

**Yalnız taslak. Ders yazılmadı, hiçbir adım robotta denenmedi.** Dayanak: `blokI-gercekler.md` (aşağıda G § …). [K] kayıtta · [H] kayıttan hesap · [Ö] öneri, denenmedi · [T] tahmin. Kaynağı yazılmayan her sıra ve sayı [Ö]’dür.
Ana fikir: **robot etek takılmadan önce kımıldar.** Tekerler ve yük sınaması etekten önce, taşınan mantar ve anahtar etek kapanırken, kollar en son. Sökülüp takılan her tel yine önce elektriksiz, sonra akım sınırlı kaynakla, en son aküyle sınanır. Yere inmek ayrı derstir.

## 1. Bölümler: ne bugün yazılır, ne bekler

| Bölüm | Robottaki an | İçerik | Yazılır mı | Robotta ne bekler |
|---|---|---|---|---|
| **A · Tekerler ve yük** | Kablaj 17 bitti, montaj 11 (etek) başlamadı | Gizli hatalar, hat hat yük, motor ve enkoder yönü, hareket hâlinde acil stop, iki omuz servosu kolsuz | **Şimdi** | Motorlar, yazılım (§ 6), soğutuculu 1,33 Ω direnç |
| **B · Eteğe taşınınca** | Montaj 11’in içinde, iki durak | Taşınan mantar ve anahtar yeniden sınanır, hat sigortaları son kez takılır | **Şimdi** | İlk şarj, anahtar saplamalarının örtüsü (§ 8, 7), akü fişinin yeri (§ 8, 1) |
| **C · Kollar** | Montaj 16’nın “burada dur” işi, kapaklar açık | Servolar tek tek, yükte gerilim ve akım | **Şimdi**; sayıların bir bölümü boş | Yazılım; açı düzeltmesi (G § 1.1) |
| **D · Sonarlar** | Yazılım gelince; en iyisi etekten önce | Üç sonarın uzaklığı ve yönü | **Yer tutucu** | Sonar sürücüsü, tutucunun CAD düzeltmesi |
| **E · Kafa, ekran ve Pi** | Kafa takılınca | F3, kafanın iki 5 V’u, pan ve tilt, Pi’den `arm`, hub | **Yer tutucu** | Kafa CAD’i, ders 12 ve 13, montaj 10 |

Tek tek: **F3 ve kafa:** kafa CAD’inden sonra. **F6:** ders 15’in ekran gününde takılıyor; göğüs ekranının ilk açılışı orada sınanır, ders 18’de kalan yalnız Pi’den görüntü (kafa bölümü). **Pi’den `arm`:** kafa bölümü; o güne kadar komut dizüstünden gider. **Sonar:** kabloları ders 11’de ölçüldü; uzaklık okumak için yazılım yok.

Ders tek sayfa kalır, ders 15 ve 16 gibi günlere bölünür; her bölüm “dur” ekranıyla biter. D ve E ekranda “bekliyor: nedeni” diye görünür, bitti sayılmaz.

## 2. Nereye el giriyor, ne taşındı

Tam tablo G § 2. Kablaj 18’in bugünkü yerinde (kabuk kapalı) yalnız kutudaki sigortalara, ana sigortaya, motor fişlerine ve ESP32’nin USB ucuna el girer. Bu yüzden:

| Ölçüm | Bugünkü yeri | Yeni yeri |
|---|---|---|
| Sürücünün kopuk B− teli, IS telleri | Ders 18 | **A**: etekten sonra sürücüye hiç ulaşılmaz |
| Kart V+’sı yükte (K13-6) ve soğutucunun sıcaklığı | Ders 18 | **A** |
| G01–G05 kılıfının sıcaklığı (K13-7’nin öbür yarısı) | Ders 18 | **Açık kalır:** A’da G01’den akım geçmez, öbürlerinden ≈ 2,8 A geçer; yoğun akım 12,8 A [K: elektrik 436]. T8 C’de, aküyle |
| Motor ve enkoder yönü | Ders 18 | **A**: ters çıkan tel o gün düzelir |
| Hat sigortalarının tek tek takılması | Ders 18 | **B**: montaj 12’den sonra yuvalara ulaşılmaz |
| A3’te bara gerilimi | Ders 18 | **B**; C’de yalnız programın `bara` alanı kalır |
| Servo ucunda gerilim | Bilek fişi (T8) | **C**, ama omuz servosunun fişinde: bilek eki tüpün içinde kalıyor |

## 3. İşlerin sırası

**Her tak ve çıkardan önce** ders 17’nin kuralı: `birak`, anahtar OFF, kaynağın çıkışı OFF (aküdeyse § 8, 1’deki kesme noktası), A3 2 V altı. Ölçü uçları elektrik yokken kıskaçlanır. Hareket varken ölçü ucuna ve hareketli parçaya el uzatılmaz [K: genel 49].

**Yazılım değişecekse ders durur** [Ö]. Ders 17’de ders boyunca yükleme yok, çünkü röle sürücülerinin yükleme anındaki hâli denenmedi [K: `blokH-yazilim-ihtiyaci.md` § 1]. Burada tek güvenli yükleme: kutudaki sigortalar ve ana sigorta masada, mantar basılı, yalnız USB. Sonra `ping` ile sürüm okunur, değişen işlev hangi işteyse oradan yeniden başlanır.

**Her işin başındaki hâl** (ders bunu ekranda sorar, uymayan hâlde iş açılmaz) [Ö]

| İş | Takılı sigorta | Kaynak | USB | Takılı fiş |
|---|---|---|---|---|
| A1–A3 | Yok | Yok | Yalnız A3b’de | Yok: 4 motor, 10 servo fişi çıkık |
| A4 | Ana, F1, F4, F5, G19, G22 ve **yalnız ölçülen hat** | 13,0 V, 4 A | Takılı | Yok |
| A5–A8 | Ana, F1, F4, F5, G19, G22. A, B, C **çıkık** | 13,0 V, 4 A | Takılı | A5’te bir motor, sonra dördü. Servo yok |
| A9 | Aynısı + önce yalnız A, sonra yalnız B | 13,0 V, 4 A | Takılı | Önce yalnız S01, sonra yalnız S05. Motor yok |
| A10 | Yok | Yok | Çıkık | 14 fiş takılır |
| B1 | İşin içinde adım adım | Yok → 1 A → 3 A | Son adımda | Motor ve servo fişleri kartta; **S01 ve S05 servodan ayrık** |
| B2 | Ana, F1, F4, F5, G19, G22, sırayla A, B, C | 13,0 V, 3 A | Takılı | B1 gibi |
| B3 | Yok → B2’deki gibi | Yok → 13,0 V, 3 A → akü | Son adımlarda | B1 gibi |
| C1–C7 | Ana, F1, F4, F5; küçük beşi B2’den beri yerinde. F3 ve F6 boş | 13,0 V, 4 A (§ 7, 9) | Hub ucundan | Sekiz kol servosu. Dört motor fişi **çıkık** |
| C8 | C1 gibi | Akü | Hub ucundan | C1 gibi |

Mantar her işin başında **basılıdır**; komuttan hemen önce bırakılır. Tekerler yere değiyorsa dört motor fişi çıkıktır.

### A · Tekerler ve yük (baştan sona tezgâh kaynağı, akü odada değil)

| # | Ne yapılır | Beklenen | Tutmazsa |
|---|---|---|---|
| A1 | Robot takozda, dört teker havada ve elle serbest dönüyor; iki kişi; mantar ile anahtar geçici kutularında. Dört motor fişi ile on servo fişi çıkık, **sayılır**. T1, T4, T6 ve T7’nin kâğıtları elde | 14 fiş; dört kâğıt dolu | Kâğıt eksikse motor işi (A5–A8) yapılmaz |
| A2 | **Gizli hatalar, elektrik yok.** İki sürücünün sinyal fişi çekilir: B− ↔ Y3 ve B+ ↔ A3, sonra teller çekilir; fişler geri. Ön şarj rölesinin diyoduna ikinci göz bakar: çizgili ucu artıda, iki bacağı da lehimli | Öter; fiş çekikken de öter | Sökülür, pabuç yeniden. Diyot kuşkuluysa kart tezgâha |
| A3 | IS: sürücünün IS teli boşta ve bantlı kalır. Yalnız arayüz kartından 32 ve 33’e giden iki tel takılır (§ 7, 5). Takmadan: arayüz IS çıkışı ↔ GND | ≈ 5,1 kΩ [K] | Takılmaz, yazılım sorumlusuna sor |
| A3b | **Servo kartının saati, robotun kendi kartında.** Yalnız USB. Ölçü aletinin Hz kademesi, yoksa osiloskop: 0. kanalın sinyal pini ↔ GND | ≈ 49,9 Hz. Yazılımda düzeltme yapılmadıysa 42,5–49,9 arası çıkabilir [H: G § 5] | 49,4–50,4 dışındaysa [Ö] sayı yazılım sorumlusuna gider, düzeltilip yüklenir, yeniden ölçülür. **Düzelmeden A9 ve C yok** |
| A4 | **Yükte.** Direnç soğutucusuna vidalı, plastiğe ve kabloya değmiyor, masadan ayrı. Hatlar tek tek: kartın + ve −’sine direncin telleri, o hattın sigortası, `arm`, 1 dk. Ölçülür: kart V+’sı; kaynak fişi + ↔ A3 ve Y3 ↔ fiş − arası düşüm; XL4016 soğutucusu. A hattı bir kez 10 dk sürer. **Direnç 27 W ısıtır, yakar:** hat değişirken gövdesine dokunulmaz, yalnız kart ucundaki teller taşınır; yeri değişecekse 10 dk soğur [K: T8 55] | Kart **≥ 5,85 V** [K, varsayım]; soğutucu 80 °C altı [K]; düşüm **boş** (§ 5) | Önce programa bak: güç duruyor mu. Sonra: düşüm hangi bağlantıdaysa o somun. Kart düşükse hat o gün servo almaz |
| A5 | **Motorlar tek tek.** Yalnız bir fiş takılı: arka sağ, arka sol, ön sağ, ön sol. İleri düğmesi, `v` 0,05, yarım saniye; kımıldamazsa 0,10, 0,15, en çok 0,20. Sonra geri | Doğru teker **ileri** döner, düğme bırakılınca durur; kaynağın akımı ve kımıldadığı `v` yazılır | **Dönmüyorsa yarım saniyeden uzun basılmaz**; 0,20’de de dönmüyorsa dur: mil sıkışık, T4 ya da fiş. Akım sıkışmayı haber vermeyebilir (§ 5). Yön: § 4 |
| A6 | **Enkoder**, arka iki teker. İleri dönüşte sayı; sonra güç **bırakılmışken** teker elle 10 tur | İleride artar; 10 turun onda biri yazılır, iki teker aynı | Azalıyor: yazılımda `ENKODER_TERS`. Hiç değişmiyor: A, B, 3V3 teli |
| A7a | Dört fiş takılı. `v` 0,05, 5 s basılı tut | Dört teker aynı yöne, sürtme yok | Aynı yandaki iki teker ters: § 4 |
| A7b | **Taraf.** `v` 0, `w` 0,2 (kımıldamazsa en çok 0,9 [H]). Sonra güç bırakılmışken arka tekerler elle, tek tek | **Önden bakınca soldaki** tekerler ileri, sağdakiler geri döner. Soldaki arka teker yalnız `sag`, sağdaki yalnız `sol` sayacını değiştirir [K: `sag-sol-karari.md` § 5] | **Bugünkü yazılımla ters çıkması beklenir.** Kablo değiştirilmez; robot yere inmez, şart 23 beklenir, sonra A5–A8 baştan |
| A8 | **Hareket hâlinde durdurma, üçer kez.** a) düğmeyi bırak, b) mantara bas, c) USB’yi çek | a) ≈ 0,2 s’de durur (`dur` komutu); b) güç gider, teker kendi sürtünmesiyle durur, **süresi yazılır**; mantar bırakılınca hiçbir şey dönmez; c) **bekçinin tek sınaması:** 0,5 s’de motor, ≈ 5 s’de güç | Biri bile tutmazsa robot bir daha çalıştırılmaz |
| A9 | **Kolsuz iki omuz servosu**, tek tek. Elektrikten önce hornun kenarından servonun gövdesine ince bir çizgi çekilir. Programın “kolsuz omuz” ekranı (şart 13): ilk darbe 90. Sonra 90 → 95 → 110 → 90 | İlk darbede horn çizgide kalır (± 2° [Ö]); 110’da horn **kolu öne kaldıran** yöne döner; sonunda çizgiye döner | Çizgiden kayıyor: montaj 8’in ortası ile yazılımın ortası farklı, A3b’ye dön. Ters: yazılımda `ters`. Titriyor: hat, fiş |
| A10 | Servo **çizgide, 90’da bırakılır**, kapatılır, kartlar 2 V altına iner. On servo fişi ve dört motor fişi takılır, **S01 ve S05 servodan yeniden ayrılır**, kol uçları tek tek bantlanır, bütün sigortalar masaya | 14 fiş; iki horn çizgide | Çizgide değilse A9 |

A9 neden burada: kol yokken servonun yönü yanlış çıkarsa hiçbir şey çarpmaz. Montaj 14 göbeği servo ortadayken bağladığı için 90’da bırakmak şarttır [K: kol 91]. Bu yüzden **montaj 14’e kadar S01 ve S05 servodan ayrık kalır**: takılı olsalar B’deki ilk `arm` onları 90’dan ev pozuna (45) götürür, kol 45° yanlış bağlanır. Söz B’nin her işinde ve dur ekranında yazar.

### B · Eteğe taşınınca (montaj 11’in içinde)

Ders 17’nin 5., 7. ve 10. işi yinelenir; taşınan parçalar: A01, A02, mantar; G03, G04, G06, **G07**, anahtar.

| # | Ne zaman | Ne yapılır | Beklenen | Tutmazsa |
|---|---|---|---|---|
| B1 | Mantarın bandı takılı, arka sol bant **daha açık**, ilk şarj bitti, anahtar hâlâ kutusunda | **1 Elektriksiz**, sigorta yok: F5’in çıkışı ↔ rölenin 86’sı, mantar serbest ve basılı. **2 Kaynak 1 A**; ana, F4, F5: *(5. iş)* 86, K2 bobin + ve PC817 IN1 + ↔ Y3, mantar basılı ve serbest. **3** G19 ve USB: *(7. iş)* `ping`, basılı ve serbest; iki bobinin uçları. **4 Kaynak 3 A**; F1, G22: *(10. iş)* `devrede` iken bas, 15 s, bırak; A3 | 1: öter, basınca susar [K: montaj 11’in bitiş notu]. 2: basılıyken üçü de 0 V, serbest ≈ 13 V. 3: `acil` true ve false; bobinler en çok 0,12 V [K]. 4: A3 düşer, **geri gelmez** | Bant sökülür, A01 ve A02. Robot o hâlde bırakılmaz |
| B2 | Aynı gün | Sırayla A, B, C sigortaları; her birinde `arm`. A ve B’de kola giden boş uçta V+ ↔ GND; **C’de kart C’nin V+’sında** (C’nin fişleri kafaya gider). Sonra A, B, C, G19 ve G22 **yerinde kalır**, kutudakiler ve ana sigorta çıkar | 5,95–6,05 V [K]; A ve B’de uzatmalar da sınanmış olur | Hattın sigortası çıkar, o uzatma |
| B3 | Arka sol bant takıldı, montaj 12 başlamadı | **1 Elektriksiz**, akü fişi ayrı: ana sigorta çıkışı (H2) ↔ kutu girişi (H1), OFF ve ON; **ON iken kutu girişi ↔ robotun metal gövdesi**. **2 Kaynak 3 A**: OFF iken kutu girişi ↔ Y3; ON’da `ping`; 7. ve 10. iş bir kez daha (son bant A01’i çekmiş olabilir). **3 Akü**, yalnız saplamalar örtülüyse (§ 8, 7): aynısının kısası | 1: OFF susar, ON öter; **gövdeye karşı susar** [K: montaj 11’in bitiş notu]. 2: OFF’ta 0 V; `acil` ve `bara` doğru değişir; `aku` OFF’ta boş, ON’da kutu girişindeki gerilimle en çok 0,5 V farklı [Ö] (G07). 3: aynı | Arka sol sökülür: iki tel aynı saplamada, gevşek ya da saplama cıvataya değiyor. Gövdeye ötüyorsa **ne kaynak ne akü**. `aku` yanlışsa G07 |
| B4 | Kapanmadan | **Akü fişi nerede kalacak** (§ 8, 1) çözülmüş mü | Dışarıdan hem **kesilebiliyor** hem **kaynak takılabiliyor** | Montaj 12 başlamaz |

B1’de akü gerekmez: taşınan teli kaynak da sınar. **Sınır:** arka sol kapanınca 86’ya el girmez. B3’teki 10. iş mantarın teli kestiğini tek başına kanıtlamaz, röleyi yazılım da bırakır [K: `blokH-taslak.md` § 1]; kanıt B1’in 1. ve 2. adımıdır. Ders bunu söyler, o telden sonra çekilen bir şey olursa B1 yinelenir.

### C · Kollar (montaj 16’nın “dur” işi)

Ön koşul: her kolun ortası ölçülüp yazılıma girdi ve masada doğrulandı (şart 12); A3b tuttu; kanallar kapalı başlıyor (şart 13). Biri eksikse **C hiç açılmaz**. Dizüstü, ESP32 kablosunun hub ucuna takılır.

| # | Ne yapılır | Beklenen | Tutmazsa |
|---|---|---|---|
| C1 | Alan boşaltılır: uzanmış kolun ucundan 0,5 m öteye kadar [K: T8 51, varsayım]. Kollar aşağıda, altları boş, bilekler elle ortaya (avuç içe) çevrilir. Biri mantarda, komutu veren de alanın dışında | – | Kaynak dışarıdan takılamıyorsa C başlamaz (§ 7, 9) |
| C2 | `arm`, hiçbir servo komutu yok | **Hiçbir servo kımıldamaz** | Hemen mantar. C biter: yazılım kanalları kapalı başlatmıyor |
| C3 | Sağ kol, kanal kanal: bilek, dirsek, omuz yana, omuz öne-arka. Her biri: ev pozu → 5° → 15° → ev. Arada `birak`, **sonra mantar basılır**, ancak ondan sonra kol elle yoklanır | İlk komutta eklem **en çok birkaç derece** oynar; doğru eklem, doğru yön; ses ve titreme yok | Başka eklem oynuyor: kablo etiketi. Ters yön: `ters`. Vınlıyor ya da dayanağı itiyor: hemen `birak`, açı düzeltmesi yanlış |
| C4 | Sol kol, aynı sıra. **Hızlandırılmaz** | Aynı | Aynı |
| C5 | Her eklem sınırlarına 10°’lik adımlarla; önce yana 30° açılır, sonra öne. Çarpmadan önceki açı yazılır. **Bitirirken eklem ev pozuna indirilir, sonra `birak`** | S1 −45…135, yana 5…120, dirsek 0…105, bilek ±90 [K]; **öne-arka 120 üstündeyken yana 117 altı** | Sınıra varmadan dayanıyor: o açı yazılır, sınır yazılımda daralır. Zorlanmaz |
| C6 | **Yükte.** Elektrik yokken omuz öne-arka servosunun fişine Y kablo ve ölçü telleri; teller alanın dışına. Kol aşağıda dirsek ve bilek oynarken, sonra kol öne uzanmış 2 dk | Kol aşağıda **≥ 5,85 V** (kartınkine eşit [H]); uzanmışken ≥ 5,5 V [K]; titreme ve yeniden başlama yok; hat akımı ≤ 5 A, kaynaktan hesaplanır | 5,5 V altı ya da titreme: jest yapılmaz, sonuç proje sorumlusuna |
| C7 | Bir kol 30° öndeyken mantar; yeniden, bu kez USB çekilir. Her seferinde sonra yeniden `arm` | Kol düşer, kimseye ve gövdeye çarpmaz; USB’de ≈ 5 s sonra düşer; mantar bırakılınca kalkmaz; **yeniden `arm`da da kımıldamaz** | Çarpıyorsa sınır pozu daralır. `arm`da sıçrıyorsa şart 13 eksik, C biter |
| C8 | Saplamalar örtülüyse (§ 8, 7) aynı denemenin kısası aküyle: C2, bir kanal, mantar | Aynı | Gerilim çöküyorsa A4’ün sonuçlarına bak |

Jest (selam, işaret) bu derste yok: sekiz servo birlikte oynar, C6’nın sonucu okunmadan denenmez.

### D ve E · Yer tutucular

- **D:** önünde 50 cm’de düz karton; üç sonarın her biri tek tek kapatılır, doğru yanın sayısı değişir. Güç hattı açılmaz. Eşik: ölçü ± 2 cm [T].
- **E:** F3 (o sırada ikinci kişi ana anahtarda: mantar bu dalı kesmez); 4,80–5,20 ve 4,75–5,25 V [K]; pan, sonra tilt (±13°); Pi portu açınca ESP32 yeniden başlamaz [K]; Pi’den `arm`, saniyede bir `ping`; Pi programı kapatılınca motor 0,5 s’de durur.

## 4. Hareket güvenliği

**Neyi ne durdurur**

| Katman | Ne zaman | Neyi durdurur | Neyi durdurmaz |
|---|---|---|---|
| Düğmeyi bırakmak | ≈ 0,2 s | Motor | Servo |
| `birak` | Hemen | Motor, servo | Ekran, ESP32. **Kol düşer** |
| **Mantar** | Yazılımdan bağımsız: bobinin telini keser [K] | Motor, servo | F3, F4, F5, F6 dalları. Dönen teker ve kol kendi hızıyla devam eder |
| Kendi bekçileri | 0,5 s motor; 2 s döngü; 5 s güç [K] | Yazılım ya da USB koparsa | Açık kalmış röle kontağını |
| **Ana anahtar** | Mantar tutmazsa | Her şeyi | Akü fişi ile anahtar arasını |

Yazılım cevap vermezse sıra hep aynı: **mantar, sonra ana anahtar.** Programdan çare aranmaz.

**Kurallar**
1. Tekerler: takoz şasinin altında, dört teker yerden en az 2 cm; robot elle itilince oynamaz. Takoz sökülürse ders durur.
2. Aynı anda bir tek eklem ya da bir tek teker; yenisi öncekini ekranda durmuş gördükten sonra.
3. Motor gücü `v` 0,20’yi (≈ yarım güç), tek basış 5 saniyeyi geçmez. Mil kilitlenmez; durma ölçümü yalnız T1’de, tezgâhta.
4. Bir kişi yalnız mantarda ve elini çekmeden; komutu veren söyler, mantardaki “hazır” der, sonra basılır. Yalnız çalışılmaz [K].
5. Kola yalnız **mantar basılıyken** el sürülür; `birak` tek başına yetmez. Kol kalkıkken altında kimse, arkasında duvar olmaz. Güç kesilince düşeceği yer boş bırakılır. Saç, kordon, bol kol toplanır.
6. Robotun altına motor fişi için yalnız elektrik yokken girilir.

**Ters dönen teker:** tek başına denenen dört motorun sonucu birlikte okunur.
- Bir yandaki iki teker de ters: yazılımda o yanın `MOTOR_TERS`’i.
- Bir yanda **yalnız biri** ters: o motorun fişinde iki güç teli yer değişmiştir. Tel düzelir, yazılıma dokunulmaz; yoksa iki motor birbirini zorlar.
- **Taraf ayrı sorudur, A7b bakar.** Kayıtta yazılımın sağı robotun kendi sağı olmalı; 0.5.0’ın pinlerinde ise `SAG` **önden bakanın** sağıdır (GPIO 27) [K: pinler.h; `sag-sol-karari.md` § 3]. `v` ile görünmez, iki yan eşit sürülür. Düzelten yazılımdır (şart 23), kablo değil.

**Yere indirme ayrı ders olsun (ders 19).** Gerekçe:
1. Yerdeyken ölçülecek şey başka: fren yolu, düz gitme, dönüş. Güvenliği de başka: boş alan, robotla yürüyen kişi, devrilme.
2. Hız denetimi kapalı; hız, sayım ve iz genişliği tahmin. Değerler ancak A5 ve A6’dan sonra yazılıp yüklenir.
3. T1 9 kg·cm çıkarsa robot standart tekerle yerinde dönemez [K: elektrik 169]; ön teker kararı önce verilmeli.
4. Robot 26 kg ve 1,58 m. Rampa ayrıca T9 ve T13’e bağlıdır, derse girmez.

Ders 18 “robot havada, her eklem doğru yönde” ile biter.

## 5. Ölçülmeden boş kalan eşikler

Ders bunları sayıyla **vermez**. Kutu boş açılır, “kâğıttaki sonucun” diye sorar; boşsa o iş açılmaz.

| Eşik | Nereden gelecek | Derste nasıl sorulur |
|---|---|---|
| Durma akımı ve torku | T1 | “T1’de okuduğun durma akımı kaç amper?” 1,2 altı ya da 2,8 üstü: dur, proje sorumlusuna sor |
| Motorun boşta akımı | A5 | Yazılır, **dört motor birbiriyle** karşılaştırılır. Biri ötekilerin iki katıysa mil sıkışık olabilir [Ö]. T1’deki sayıyla karşılaştırılmaz: o 12 V ve tam güçte |
| Motoru kımıldatan en küçük `v` | A5 | Her motor için yazılır; büyük olanı ders 19’a gider |
| Turdaki sayım, en yüksek hız, iz genişliği | A6, A7a, şerit metre | Yazılır, yazılım sorumlusuna verilir. Ders karar vermez |
| Tekerin mantardan sonra dönme süresi | A8 | Yazılır. Sınır yok |
| Bağlantı başına gerilim düşümü | A4 | Her bağlantı ayrı okunur; en yükseği ötekilerin üç katıysa o somun açılır. Kesin sayı [Ö]: 20 mV |
| Servo başına akım | C6 | Yazılır; yoğun hat toplamı 5 A’i geçmez |
| Sıkışma algılama (süre, güç) | A5 | Yazılım sorumlusu yazar, ders beklemez |

**A5’te akım sıkışmayı çoğu kez göstermez** [H]: kaynaktan çekilen ≈ (güç oranı)² × durma akımı × 12/13. `v` 0,20’de kilitli motor 0,29 A (durma 1,2 A) ya da 0,68 A (durma 2,8 A) çeker, üstüne ≈ 0,4 A bekleme gelir. Asıl ölçüt gözle “dönüyor mu”dur.

Hemen kapatma eşikleri boş kalmaz: A5’te 1 A (kısa devre ve yanlış tel için, sıkışma için değil), soğutucuda 80 °C, servo kartında 6,05 V üstü, `arm`sız hareket, koku, duman.

## 6. Yazılımdan gerekenler (ders 17’nin 11 şartının devamı)

| # | Nerede | Şart | Yoksa |
|---|---|---|---|
| 12 | Yapılandırma | **Her kolun servo ortası ayrı ölçülür** (montaj 14 ve 15’te, horn takılınca açıölçerle) ve ofset = 90 − ölçülen orta yazılır; kayıttaki sayılarla omuz yana ≈ 26 (24–28), dirsek 37,5. Ev pozu dayanaktan pay bırakır: omuz yana ≈ 8, dirsek ≈ 3 [Ö]. Jest açıları da çevrilir | **C açılmaz** |
| 13 | ESP32 | Kanallar kapalı başlar; `arm` hiçbir servoya darbe vermez. Kanal yalnız `devrede` iken, ilk `servo` komutuyla açılır ve **ilk darbesi ev pozudur**. `birak` ve her arızada kanal kapanır, hedef de son yazılan açı da (`simdiki`) **eve döner**; yoksa düşmüş kol sonraki komutta eski açısına sıçrar. Rampa kipi kapalı kanalı açmaz. Tek istisna A9’un “kolsuz omuz” ekranı: kanal 0 ve 5, ilk darbe 90 | **C ve A9 açılmaz** |
| 14 | Masa | Bir DS3235 ve bir MG996R ile, kolsuz: 90 → 95 → 110’da milin dönüş yönü; darbesiz servo gevşek mi. Sekiz servonun `ters`i buradan yazılır. Kartın saati masada değil, **robotun kendi kartında** ölçülür (A3b): her kartta başka | C açılmaz |
| 15 | ESP32 | Deneme hızı ≤ 15 °/s; omuz öne-arka ≥ 120 iken yana ≤ 117 | C5 yapılmaz |
| 16 | Program | **Basılı tut** düğmeleri, motor için: 200 ms’de bir `sur` (`v` ya da `w`), bırakınca `dur`, 5 s’de kendiliğinden keser, `v` en çok 0,20, rampa ayarı ekranda | A, A4’te durur |
| 17 | Program | Sol ve sağ sayım ile “sıfırla”; ekranda yazılımın adı (`sol`, `sag`) ile “önden bakınca” yanı **birlikte** yazar | A6 ve A7b yapılmaz |
| 18 | Program | Servo için kanal seçimi, −5 / +5; cevapta **uygulanan** açı istenenden farklıysa kırmızı yazar | A9 ve C yapılmaz |
| 19 | Program | Motor ve servo ekranı ayrı; C’de motor düğmesi hiç görünmez | – |
| 20 | Program | Her komut, cevap ve güç olayı saatiyle dosyaya yazılır | – |
| 21 | ESP32 | Sonar okuma | D bekler |
| 22 | Pi | `arm`, saniyede bir `ping`, kapanınca `birak` | E bekler |
| 23 | ESP32 | **Taraf takası** [K: `sag-sol-karari.md` § 3]: motor, enkoder ve IS pinleri birlikte; `MOTOR_TERS` ve `ENKODER_TERS` de taraflarıyla taşınır | A sürer, **ders 19 açılmaz**; takastan sonra A5–A8 yinelenir |
| 24 | ESP32 | Servo kartının saati ölçülen frekanstan: 27 MHz × okunan ÷ 49,94 [H] | A9 ve C açılmaz |

**Yazılım hiç yoksa** ders A3’te durur. Ders 17’nin programı varsa A4 de yapılır. Ders 17’nin 11. şartı (“`sur`, `servo` göndermez”) o dersin ekranında aynen kalır.

Açık sorular: IS girişleri A3’teki gibi bağlanınca yanlış arıza verir mi · USB kopunca 5 s dolmadan yeniden bağlanırsa ne olur · yükleme sırasında röleler kıpırdıyor mu. Açılışta güç `birakik` başlar [K: guc.cpp `guc_baslat`].

## 7. Yönetim’in kararı gerekenler

Hepsi teknik karardır, proje sorumlusunun onayı yerine geçmez.

| # | Karar | Önerim |
|---|---|---|
| 1 | “Ders 18 ilk şarjdan, ders 15’ten ve montaj 11’den sonra başlar” sözü (blok H § 5) | A bölümü **montaj 11’den önceye** alınsın. `PLAN.md` ve başlangıç sayfasının sırası değişir |
| 2 | Açı uyuşmazlığı: yazılım mı, montaj mı değişsin | Yazılım, her kolun **ölçülen** ortasıyla (≈ 26 ve 37,5). Yazılım sorumlusuna **hemen** yazılsın; montaj 14 ve 15’e yalnız “ortayı açıölçerle oku, yaz” işi eklenir |
| 3 | Kanallar kapalı başlamadan kollar denenir mi | Hayır. C’nin ön koşulu |
| 4 | Yere indirme | Ayrı ders 19 |
| 5 | IS telleri | Sürücününki boşta kalsın, arayüz kartından ESP32’ye gidenler takılsın. T6 sonucu gelirse o gün hepsi bağlanır. Etek kapanınca bir daha ulaşılmaz |
| 6 | Mantarın sınanması arka sol bant açıkken, anahtarınki kapanınca (B1, B3) | Kabul. Montaj 11’e iki “burada dur” sözü eklenir |
| 7 | “Bütün sigortalar çıkarılır, montaj 11’in sonunda takılır” kararı (TASARIM § 16.1-13) | Kutudakiler ve ana sigorta için kalsın; A, B, C, G19 ve G22 B2’de takılıp **yerinde bırakılsın** |
| 8 | Bilek ucunda gerilim (T8 D) | Omuz servosunun fişinde ölçülsün. Bilek ucunu isteyen ölçü telini kablaj 16’nın üçüncü gününde koymalı |
| 9 | C’de kaynak mı, akü mü | Önce kaynak (akım görünür), sonunda kısa bir akü denemesi. Kaynak ancak akü fişi dışarıdan ulaşılır yere alınırsa takılır (§ 8, 1). Alınmazsa C yapılmasın: akım sınırı olmadan ilk kol hareketi önermem |
| 10 | 30 dakikalık etek içi ısı denemesi (T8 C) | Ders dışında, kâğıdıyla |
| 11 | Canlı metinler: montaj 16’nın “aküyü kendi fişinden ayır” sözü ve ders 17’nin DUR kartı, gövde kapandıktan sonra yapılamayan bir iş söylüyor | 8. bölümün 1. kararı çıkınca birlikte düzelsin |
| 12 | Taraf takası (şart 23) A’dan önce mi | Önce. Hata kayıtta bilinen bir hata; önce düzelirse A5–A8 bir kez yapılır |
| 13 | Etek kapanırken S01 ve S05 | Montaj 14’e kadar servodan ayrık. Montaj 11–13’e aynı söz bir satır eklenir |

**Değişmeyen:** kısa devre denemesi ders dışında; yapılışı burada da derste de anlatılmaz.

**Ders 17’den devredilen iki düzeltme** (ders 18 ile birlikte yapılır; yerleri G § 8):
1. Robot modunun bitiş kartında “18. dersten önce oku” notları da görünsün. İçindeki üç gizli hatanın adresi artık A2 (kopuk B−, K2 diyodu) ve A4 (gevşek pabuç).
2. Aküyle A3 yüksek okununca “12. işe dön”, akü ölçümüne (`aku-olc`) dönsün; A, B, C sigortalarını geri taktırmasın.

## 8. Kullanıcının kararı gerekenler

| # | Karar | Neden ona ait | Önerim |
|---|---|---|---|
| 1 | **Gövde kapanınca akü nereden kesilecek?** Akü fişi alt bandın arkasında kalıyor | Donanım yeri ve etek baskısı değişir | Akü kablosu, fiş H2’nin altına gelecek kadar uzasın; ana sigortaya uzaklık ve kablonun korunması elektrik kaydında yeniden bakılsın. Önce robotta elle dene: yol çizimi yanlış olabilir, alttan erişim de denenmedi. **Ara çözüm:** anahtar OFF iken ana sigorta H2’den çıkarılır; geride yalnız akü ile sigorta arası canlı kalır. Günlük kapatmaya yeter; kaynak takmaya ve ısınan aküyü ayırmaya yetmez |
| 2 | Hat sigortalarının yuvaları H1’in altına uzatılsın mı | Yoksa atan bir sigorta için gövde sökülür | Uzatılsın; sigorta ile bara arasındaki korumasız tel en çok ne kadar olur, elektrik kaydında kararlaştırılsın |
| 3 | Alınacaklar ya da atölyeden bulunacaklar: 1,33 Ω / 30 W direnç **ve soğutucusu**, temassız termometre, pens ampermetre, sentil, Y kablo, servo test cihazı, Hz kademeli ölçü aleti ya da osiloskop | Para ve atölye bilgisi | Önce atölyeye bakılsın |
| 4 | Motorlar gelmeden etek kapatılsın mı | Takvim | **Kapatılmasın.** Motor etek varken takılamaz, A bölümü de kaçar |
| 5 | Sonar tutucusunun ve kafanın CAD düzeltmesi ne zaman | Tasarım sırası | Sonar tutucusu etekten önce; kafa montaj 10’dan önce |
| 6 | C’de yanında bulunacak kişiler: biri mantarda, biri komutta; kolun altına kimse girmez | Ekip | En az iki kişi, robotu tanıyan biri mantarda |
| 7 | **Anahtarın iki çıplak saplaması neyle örtülecek** | Canlı montaj 11 de bunu “karar bekliyor” diye yazıyor; örtü bulunmadan etekteyken akü takılmaz | Saplamaya geçen lastik başlık, olmazsa iki kat makaron [Ö]; altında yer dar, önce robotta denensin. Bantla sarmak önermem. Karar çıkana kadar etekte yalnız akım sınırlı kaynak kullanılır |

## 9. Bağımsız denetim (02.01.2027)

Taslağı yazmayan tek alt ajan iki dosyayı kaynaklarla karşılaştırdı: 10 ağır, 6 orta, 4 hafif bulgu. Hepsi kaynağında yeniden okundu, **hepsi işlendi**, reddedilen yok. Robotta bir şey denenmedi; bu hâl ikinci kez denetlenmedi.

| Bulgu | Ne değişti |
|---|---|
| Etekteki anahtar, örtüsüz saplama ve gövdeye kaçak ölçümü olmadan aküyle deneniyordu | B3 üç basamak; § 8, 7 |
| Taşınan teller doğrudan aküyle sınanıyordu, üç noktadan biri ölçülüyordu | B1: elektriksiz → kaynak; 86, K2 bobin +, IN1 + |
| Hangi sigortanın takılı olduğu yazmıyordu | § 3’ün hâl çizelgesi |
| B’deki `arm` ortalanmış omuz servosunu bozuyordu | S01 ve S05 montaj 14’e kadar ayrık |
| C’de kaynağın takılacağı yer yoktu | B4’ün ölçütü; § 7, 9 |
| `birak`tan sonraki ilk komut kolu eski açısına sıçratıyordu | Şart 13; C7 |
| Servo kartının saati tek yönlü, % 17’ye kadar kayıyor; A9 ortayı bozabilirdi | A3b, çizgi, şart 24 |
| Tek ofset yetmiyor | Şart 12: her kol ölçülür, ev pozu pay bırakır |
| Sağ/sol karışıklığı sınanmıyordu, açıklaması yanlıştı | A7b, şart 23, § 4 |
| Yük direncinin yanık uyarısı yoktu | A4 |
| Orta ve hafif | Yazılım yükleme kuralı; G07; K13-7 açık; A5’in ölçütü; önce mantar sonra el; ana sigortayla ara çözüm; A8a; C hattı kart C’de; uzaklıklar; kaynak adı |

Denetimin dışında bulunan: rampa kipi açılınca yazılım kolları ev pozuna gönderir (`seri_protokol.cpp` 44); şart 13’e girdi.
