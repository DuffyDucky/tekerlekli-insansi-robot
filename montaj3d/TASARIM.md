# Lale montaj simülasyonu (3B): tasarım

Tarih: 22.12.2026. Durum: ilk örnek (arka sağ tahrik) kuruluyor. Kardeş iş: `kablaj3d/TASARIM.md`.

## 1. Amaç

Daha önce hiç robot toplamamış biri, burada işi bir kez yaptıktan sonra gerçek robotta aynı işi yapabilsin.
Hedef: tezgâh yanındaki bilgisayar, fare + klavye, Edge. Çift tıkla açılan tek `index.html`, internetsiz. Telefon hedef değil.

`kablaj3d/TASARIM.md` § 2'deki sekiz deneyim ilkesi burada da aynen geçerlidir. Ahmet kablaj örneğinin tarzını beğendi
(22.12.2026: "tarzını beğndim"): görünüm, panel, yazı dili ve kamera davranışı ona benzer; iki sayfa aynı ailedendir.

## 2. Kapsam: yalnız arka sağ tahrik

Eski rehberin 6, 7, 8. adımları, tek motor için: braket → motor → kaplin → teker.
Parçalar (kayıt: `rehber/veri/rehber-veri.json` B2a / B2b / B2 ve `Documents/Lale-film/kaynak/model/parts.json`, "arka sag"):
braket 1, motor 1, kaplin 1, teker 1; braket için 2 × M4×16 + 2 pul + 2 naylon somun; motor için 4 M3 cıvata; teker için 1 × M4×16 + pul.
Şase ve alt plaka takılı gelir (gerçek CAD ağı). Öbür üç tahrik gösterilmez; ekranda "gerçek robotta bunu dört kez yaparsın" denir.

**Duruş (öneri, kayıtta kesin değil; eski rehber "yan yatık ya da sehpada" der):** robot SOL yanına yatık, sağ taraf yukarı bakar.
Mil böylece yukarı bakar, teker üstten iner. Sahne bütün CAD grubunu döndürür; hesaplar CAD koordinatında kalır.

## 3. Ölçü kararları

Satıcı ölçüsü CAD'den önce gelir (dayanak `kablaj3d/referans/parcalar.md` § 2). CAD ve kayıt DEĞİŞMEZ; farklar
`src/duzeltme.js` içinde kaynağıyla durur.

| Konu | CAD | Simülasyon |
|---|---|---|
| Mil göbeği | Ø12 × 2 | Ø12 × 6 |
| Mil | motor yüzünden 15 | motor yüzünden 21, düz yüz uçtan 12 boyunca |
| Motorda M3 delik derinliği | 6 | 3,5 |
| Kaplinin başladığı yer | motor yüzünden 3,5 | motor yüzünden 7 (mil 14 mm'lik deliğin dibine dayanır, göbekle 1 mm boşluk kalır). Teker aynı kadar dışarı kayar |
| Motorun kablo yuvası | arkadaki iki motorda öne (+z), öndeki ikisinde arkaya (−z): sol motorlar sağdakinin aynadaki hâli | arka sağda öne. Motor aynalanamaz: sol yana takmak için dik eksende 180° döner, yuva ters yana geçer (arka solda arkaya). CAD'in sol motorları bu yüzden gerçekte takılamayacak bir duruşta çizili (kutu: arka sağ ve arka sol z −203,5 … −163, mil z −185). CAD'e dokunulmadı; bitiş kartı “yuva bu kez arkaya bakabilir, motoru zorla çevirme” der (22.12.2026, teknik denetim) |

**Motor cıvatası.** Kayıt M3×6 diyor. Braket 1,5 mm (tahmin), delik 3,5 mm: M3×6 4,5 mm girmek ister, dibe vurur, braketi sıkmaz.
M3×5 tek başına 3,5 mm girer, o da tam dibe değer; pay yok. Simülasyon **M3×5 + bir M3 pul (0,5)** gösterir: 3,0 mm diş, 0,5 mm pay.
Bu bir hesaptır, gerçek motorda ölçülmedi. Bu yüzden adım olarak öğretilir (§ 4, adım 5) ve bitiş listesine "satın almadan önce motorla dene" yazılır.

Kaplin set vidasının yeri ve alyanı (2 mm varsayıldı), arka tekerin 12 mm altıgeni ve braket delik düzeni bilinmiyor:
"parça gelince bak" kontrolü. Set vidasının çapı kayıtta, CAD'de ve satıcı sayfalarında yazmıyor; alyan 2 mm kabulü M4 demektir
(ISO 4026: M3 = 1,5 mm, M4 = 2 mm), simülasyon M4 çizer. Kaplinin mil deliği (14 mm) de tahmin: göbekle arada 1 mm bırakmak esas, dibe dayanmak değil.

**Naylon somun.** M4×16 plakadan 10,7 mm taşar; naylon halka somunun 3,6 mm'sinde başlar (model, tahmin). Elle ilerleme naylonda durur:
somunla plaka arasında 7,1 mm, yaklaşık 10 tur kalır. İlk turlar elle bire bir, kalanı aynı hareket sürerken hızlanır; ekranda "3 / 10 tur" yazar.

## 4. Akış

Her madde kullanıcının el hareketidir. Aynı cıvatanın ilki ayrıntılı, sonrakiler tek hareket.

1. **Tanış:** braketi, motoru, kaplini eline al, çevir. Motorda mil ortada değil, 7 mm kaçık: bunu kullanıcı bulur. Milin düz yüzünü bul.
2. **Cıvataları ayır:** M4×16 ile M3'leri doğru kaba koy. Alyan 3 ve 2,5 uçları cıvata başına denenir.
3. **Braketi oturt:** flanş alt plakanın altına gelir, iki deliği üst üste getir. Ters / yan çevrilmiş braket oturmaz.
4. **Braketi bağla:** pul + M4×16 plakanın altından, naylon somun öbür yüzden. İkisini önce elle, sonra 7 mm anahtar somunu tutarken alyan 3 ile sık.
   Anahtar tutulmazsa somun da döner, cıvata sıkışmaz.
   **Dene ve gör (a):** iki somun elle takılınca, sıkmadan hemen önce, motor yerinde yarı saydam belirir; kullanıcı alyan 3'ü M4 başına götürür, sığmadığını sayısıyla görür. Hiçbir şey takılmaz.
5. **Cıvata boyunu dene:** M3×6'yı motorun deliğine elle, braketsiz çevir; başının altında boşlukla durur. Braket sacını boşluğun yanına getir:
   sac boşluktan ince, yani cıvata braketi sıkamaz. M3×5 + pul aynı yolla uyar. "Boşluk sacdan inceyse" M3×6 da olur; bunu "Neden?" anlatır.
   Denenen cıvata sonra geri çevrilir (ayrı iş): delikte kalırsa motor brakete oturmaz.
6. **Motoru oturt:** motoru braketin iç yüzüne getir, mil büyük delikten çıksın, kablo yuvası robotun içine / doğru yöne baksın (yönü CAD'den al).
   Delikler hizalanana dek döndür.
7. **Motoru bağla:** 4 × (M3×5 + pul), dördü de önce elle birkaç diş, sonra ÇAPRAZ sırayla alyan 2,5.
   **Dene ve gör (b):** sıkmadan hemen önce aynısı yarı saydam teker ve alyan 2,5 ile. Teker işinin önünde değil burada: o anda alyan zaten bu cıvatalara gidiyor, "neden şimdi sıkıyorum" sorusu burada doğuyor; tekere gelindiğinde cıvatalar çoktan sıkılı.
   İki denemenin sayısı tuzakla aynı sığma çizelgesinden gelir (`olsaydi`); tuzağa düşen kişi denemeyi görmüş sayılır.
   Aynı aletli art arda işlerde alyan elde bekler; ilk vida tam çevrilir, sonrakiler kısalır ("hızlandırıldı" yazar).
8. **Kaplin:** set vidası milin DÜZ yüzüne baksın; yanlış açıda sıkılırsa kaplin elle dönünce kayar ve bu görülür. Göbekle 1 mm boşluk.
9. **Teker:** altıgeni hizala, indir, pul + M4×16, alyan 3; tekeri elinle tut, yoksa birlikte döner.
10. **Kontrol:** tekeri çevir (serbest, yalpasız), braketi oynat (kıpırdamaz), motor tellerini plaka üstüne al ve "arka sağ" etiketini tak.
11. **Son:** kısa tur + bitiş kartı: yaptıkların, "aynısından üç tane daha", parça gelince ölçülecekler, kablaj simülasyonuna geçiş cümlesi.

## 5. Sıra gerçekten bozulabilir

Bu örneğin kalbi. Parçalar tezgâhta serbesttir; önerilen sıradaki parlar ama öbürleri de tutulur.
- **Motor brakete önce bağlanırsa** (braket plakaya bağlanmadan): sonra braketin M4 cıvatasına alyan sığmaz.
- **Teker önce takılırsa** (motor cıvataları sıkılmadan): motor cıvatalarına alyan sığmaz.
İki durumda da alet gerçekten sokulmaya çalışılır, çarptığı parça kızarır, kalan boşluk mm olarak görünür, tek cümle sebep söylenir,
"sök" yolu önerilir. Sökmek de el hareketidir; en kısa yol seçilir.

**Sığma tahmin değildir:** alyanın kısa kolu, uzun kolu ve çevirme açısı (süpürülen hacim) takılı parçaların ağıyla karşılaştırılır.
Alet ölçüsü DIN 911 kısa/uzun kol (kaynağı yazılır). M6 analizinin 3,2 mm ve 11,5 mm değerleri yalnız karşılaştırma içindir;
ekrana simülasyonun kendi geometrisinden hesaplanan sayı yazılır. **Hesap "sığıyor" derse yalan söylenmez:** durum rapora yazılır, tuzak kaldırılır ya da
gerçekte neyin zorlaştığı gösterilir.

## 6. Teknik yapı

- Kaynak `montaj3d/src/`, üretim `montaj3d/uret.mjs`, paketler `<ev>\Documents\Araclar\lale-kablaj3d-npm\` (yalnız `three`, `esbuild`).
- `kablaj3d/` altında hiçbir dosya DEĞİŞMEZ. Genel olan modüller oradan içe aktarılır (sahne, kamera, ses, yardım, `jgb37` modeli, tornavida...);
  kablaja özel olan (tel, devre, kurallar, adım metni) alınmaz. Az değişiklikle işe yarayacak dosya `montaj3d/src`'ye kopyalanır, başına kaynağı yazılır.
- Durum = takılı parçalar ve cıvatalar kümesi. Her iş: `{ kimlik, gerekir, hareket, alet, sonuc }`. Talimat durumdan türetilir ("sıradaki öneri"),
  adım numarasından değil; böylece yanlış sıra, sökme ve geri al aynı makineden çıkar. Kayıt / yükleme sürümlü.
- Cıvata, pul, somun, alyan, anahtar: ölçüyle üretilen tek model (DIN 912 / 125 / 985 / 911). Cıvata dönerken dişine göre ilerler (M4 0,7; M3 0,5 mm / tur).
- Sıkma: elle tur + alyanla son bölüm. Dayanınca hareket durur, ses değişir. Tork sayısı YAZILMAZ; "parmakla dayanana kadar, sonra biraz" türü söz "öneri"dir.
- Adet ve boy kayıttan okunur, uyuşmazsa üretim durur. Bilinen tek istisna M3×6 → M3×5 + pul, `duzeltme.js`'de.
- Boşta 3B çizim yok (`kablaj3d/TASARIM.md` § 11). Kare hızı üst sınırı aynı.
- `window.__sinama`: duruma atla, hareketi yap, durumu oku.

## 7. Bitti ölçütü

1. Baştan sona gerçek fare olaylarıyla biter; konsol hatası yok; `file://` ile açılır.
2. Otomatik sınama `sinama/mantik.mjs`: adet ve boylar kayıtla aynı; her yanlış sıra, yanlış cıvata, yanlış alet reddedilir ve sebebi söylenir;
   her durumdan sona giden bir yol vardır (kilitlenme yok); sökme sonrası da biter; alet sığma sonuçları.
3. `sinama/bozma.mjs`: bilerek bozulan kaynak sınamada yakalanır.
4. Projeyi bilmeyen bir göz, yalnız ekrana bakarak her anda ne yapacağını söyleyebilir.
5. Son söz Ahmet'in: his onaylanmadan öbür adımlara geçilmez.

## 8. Yazı dili

Düz Türkçe, en çok iki kısa cümle; terim ilk geçtiğinde altı noktalı ve açıklamalı (braket, flanş, kaplin, set vidası, naylon somun, alyan).
Ekranda iç kod (B2a, K56, x 216) yok. "Sağ": robota önden bakınca sağ. Kesin olmayan bilgi "parça gelince bak" diye geçer.

## 9. Blok 1: "İskelet" ve "Alt plaka" bölümleri (23.12.2026, Echo)

Ahmet ilk örneği beğendi (23.12.2026 12:58: "Beğendim, devam"). Sayfa artık **bölümlerden** oluşur:
1 İskelet (eski adım A1, A2, A3) · 2 Alt plaka (B1a, B1) · 3 Arka sağ tahrik (bugünkü örnek). Sıradakiler seçim ekranında "sırada" diye görünür, tıklanmaz.
Açılışta sade seçim ekranı: ad, bir cümle, iş sayısı, kaldığı yer. Adres karması: `#iskelet`, `#alt-plaka`, `#arka-sag`. Kayıt bölüm başınadır.
**3. bölümün davranışı DEĞİŞMEZ:** `mantik`, `bozma` ve tam tur aynen geçer; kullanıcının eski kaydı kaybolmaz.

### 9.1 Yapı
- `src/bolumler/<kimlik>.js`: durum, işler, sökme, sebep cümleleri, metin, üretim denetimi. Ortak `Montaj` makinesi, etkileşim, arayüz ve kamera tektir ve bölümü parametre alır. Sahne de bölüm başınadır.
- **Kalıplar:** tekrar eden hareketler hazır iş üreticisidir ve sonraki bloklarda da kullanılacak: `cıvata + pul + T-somun`, `somunu kanala yerleştir`, `cıvata ısıl gömmeye`, `burç + vida`, `kaydırarak geçir`, `gönyeyle ölç`, `iki boyu karşılaştır`. Bir bölüm bunları veriyle çağırır.
- Adet, boy ve yer `rehber-veri.json` ile CAD'den okunur, uyuşmazsa üretim durur. Gerçek ürün CAD'den farklıysa düzeltme `duzeltme.js`'de kaynağıyla durur.
- Tekrar kuralı: aynı hareketin ilki elle, kalanı hızlandırılmış; ekranda kaç tane olduğu yazar. **Yer seçimi hızlandırılmaz** (hangi delik, hangi kanal, hangi yön): yanlış yapılabilecek olan odur.

### 9.2 İskelet
Parça: 2 uzun ray 500, 3 ara ray 190, direk 1115,5, travers 200 (sigma 40×40 ağır, kanal 10); 8 gizli köşe + 16 set vida M6×10; 4 geniş köşe + 8 × (M6×16 + pul + T-somun). Alyan 3 (set vida) ve 5 (M6).
1. **Tanış:** profil kesitini uçtan gör: ağzı dar, içi geniş kanal. T-somun ağızdan yan girer, çevrilince içeride kilitlenir. Kesik boylar masada; hangi parça hangisi şerit metreyle ayrılır (190 ile 200 yalnız 1 cm farklı: gerçek tuzak).
2. **Gizli köşeler ara raylara:** arka ve ön raya 2'şer (yalnız içe bakan yüz), ortadakine 4. Set vidalar gevşek.
3. **Uzun raya geçir.** Gizli köşenin ayağı kanala ağızdan giremiyorsa yalnız uzun rayın UCUNDAN kayar. **Sıra tuzağı:** arka ve ön ray iki ucu da kapatırsa ortadaki ray artık giremez. Sonra ikinci uzun ray hepsinin üstünden kaydırılır.
4. **Kareye al:** set vidalar hafif sıkılı; ortadaki ray yerine ölçülür (iki yanı eşit); iki köşegen ölçülür (dış ölçü 270 × 500, köşegen 568,2 mm); fark varsa çerçeve itilir. Kare olmadan sıkılırsa plaka delikleri 2. bölümde tutmaz: neden cümlesi bunu söyler. Sonra 16 set vida sıkılır.
5. **Direk:** orta ara rayın üstüne, tam ortaya. İki geniş köşe, 4 cıvata. T-somun kilitlenmeden sıkılırsa çekince çıkar: ilk cıvatada "çek, dene" işi. Gönye iki yönden, sonra tam sıkma.
6. **Travers:** direğin tepesine, iki yana eşit (80 / 80), su terazisi. İki geniş köşe, 4 cıvata.
7. **Kontrol ve bitiş kartı.** Boyun için travers üst kanalına iki T-somun: somun gerçekten üstten sonradan da girebiliyorsa iş değil, bitişte not.

### 9.3 Alt plaka
Parça: alt plaka 346 × 500 × 3; 20 naylon burç M3×8 + 20 M3×6; akü ön takozu + 2 M3×8 (ısıl gömme somunlar takılı gelir); 14 × (M6×14 + T-somun). Alyan 2,5 ve 5.
1. **Tanış ve yönü bul:** plakanın önü, arkası, üstü, altı. **Yön tuzağı:** 14 M6 deliği iki eksende de simetrik; plaka 180° dönük ya da ters yüz takılsa da bütün cıvatalar girer, yanlışlık ancak kartlar takılırken çıkar. Kullanıcı önü başka deliklerden bulur, üstüne "ÖN" yazar.
2. **Burçlar:** beş kart, dörder burç. Burç üstten, M3×6 alttan; elle sıkı (naylon ezilir). İlki elle; sonra her kartın dört deliğini kullanıcı gösterir, burçlar hızlı takılır.
3. **Akü takozu:** iki M3×8 alttan ısıl gömmeye. M3×6 ile M3×8 karışırsa ne olduğu gösterilir (kısa: az diş).
4. **Robotu yatır, T-somunları diz:** 14 somun raylara, yaklaşık yerlerine.
5. **Plakayı oturt**, delikten somunu gör, gerekiyorsa alyan ucuyla kaydır. 14 cıvata önce elle, sonra ortadan dışa / çapraz sıkılır; ilk üçü elle, kalanı hızlı. Pul yok (kayıt).
6. **Kontrol:** plaka oynamıyor, kenarlar raylara paralel. Bitiş kartı: sırada tahrik (3. bölüm) var.

### 9.4 Önce doğrulanacaklar (tahmin yazılmaz)
- Satın alma satırı gizli köşe için **45 × 45 K10** ürünü gösteriyor, CAD "tahmini ölçü". Ürün 40'lık ağır profile sığıyor mu, ayağı ağızdan girer mi, yoksa yalnız uçtan mı? 9.2 / 3'teki tuzak buna bağlı: ürün ağızdan giriyorsa **tuzak kaldırılır**.
- T-somun: liste "tırtıllı, üstten yerleştirilir" diyor, eski rehber "sonra kanal kapanır, önce yerleştir" diyor. Gerçek davranış üreticiden.
- Set vida: kayıt DIN 913, alınan DIN 916 (çukur uç); alyan 3 ikisinde de aynı mı.
- Plakanın gerçekten simetrik olan / olmayan delikleri CAD ağından sayılır; yön tuzağı hesapla kanıtlanır.
- Alet sığma: § 5 yöntemi (süpürülen hacim) set vida, geniş köşe ve plaka cıvataları için de koşar.
- Tork yazılmaz. Bilinmeyen ölçü bitiş kartında "parça gelince bak".

### 9.5 Yapılan hâli ve denetim kararları (23.12.2026; 9.2–9.4 ile çelişirse burası geçerli)
- **İskelet 56 iş (55 yeter), Alt plaka 43 iş.** Ayrıntı ve gerekçe: `sinama/blok1-yapim.md`, `sinama/blok1-duzeltme.md`.
- Gizli köşe 45'lik ürün, set vidası **M8**, alyan 4. Köşe yalnız uzun rayın ucundan girer, ortadakiler önce.
- **Cıvatasız T-somun dik kanalda durmaz:** direkte, traverste ve plakanın altı ara ray cıvatasında somun cıvatanın ucunda, parçayla birlikte girer; sonra çeyrek tur dönüp kilitlenir. Ayrı somun yalnız yatay duran uzun raylara (4 + 4) konur.
- Sıradakinden başka ama doğru yapılan işin sözü ne yapıldığını ve sıradakini adıyla söyler (`sirasiz`, `yerAdi`).
- Yarıda bırakılan hareket parçanın üstünde bekler; "Geri al" önce onu bırakır, bitmiş işe dokunmaz (`yarimBirak`, yalnız 1. ve 2. bölüm).
- **Sıkılan vidaya hep başından bakılır:** ok her zaman saat yönünde. Toplu sıkarken çevrilen vida köşedeki yakın görünümde durur. Yeni bölümde `dunya-bolum.mjs` ve `tur-bolum.mjs` bunu denetler.
- Sahnede yön yazısı (ÖN, ARKA, SAĞ, SOL) yönü soran her işte sabittir; plaka sehpada iskeletle aynı yöne bakar.
- Yeni bölümün fare turuna `acemi` kipi de girer: her taşıma varır varmaz bırakılır, yarıda Geri al denenir.
