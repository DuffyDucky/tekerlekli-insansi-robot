# Teknik denetim: blok 6 (ders 8 ana hat ve şarj, ders 9 röle ve acil stop)

26.12.2026, bağımsız denetçi. Kaynak değiştirilmedi, tarayıcı açılmadı, web'e bakılmadı.

**Hüküm: böyle yayına çıkmasın.** 17 A, 26 B, 16 C bulgu var. Telleri doğru yere takan öğrenci doğru devre kuruyor. Sorun üç yerde:
1. Bazı yanlış bağlantılar bütün ölçümlerden sessizce geçiyor. İkisi acil stopu etkisiz bırakabiliyor (A2, A3).
2. Bazı ret sözleri tehlikeli bir yanlışı zararsız gösteriyor (A5, A7).
3. İlk şarj notu, öğrenciyi canlı saplamaya tel bağlamaya götürüyor (A1).

Etiketler: `[ölçüldü]` yanlış bağlantı dersin kendi ölçüm modeline (`guc-olcer.js`) verildi, sonuç okundu · `[okundu]` metin, kod ya da kayıt · `[genel]` genel elektrik bilgisi, gerçek parçada denenmedi.
Ağırlık: **A** tehlikeli ya da elektrikçe yanlış, **B** yanıltıcı ya da eksik uyarı, **C** küçük.

## A: önce bunlar

| # | Ders, adım | Metin | Neden yanlış (akım yolu) | Önerilen |
|---|---|---|---|---|
| A1 | 8 `ilk-sarj` bilgi; bitiş notu “İlk şarjdan önce” | “girişin artısı ile eksisini ölç, şarj ucunu GİRİŞ’e bağla, 7,5 A sigortayı tak” | İlk şarj 17. dersten sonra yapılır. O gün akü fişi takılı ve ana sigorta yerindeyse GİRİŞ kol OFF’ta da canlıdır. Kapağı açıp somun sökmek akünün artısında çalışmaktır; metin “önce aküyü ayır” demiyor. `[okundu]` | “İlk şarjdan önce akü fişini ayır, GİRİŞ’in ölü olduğunu ölç. Sonra şarj ucunu bağla, kapağı kapat, 7,5 A sigortayı tak.” |
| A2 | 9 `a06-in1` ret IN2; `olc-bara` | “program mantar ile barayı birbirine karıştırırdı” | Ders 10’da baranın teli (G22) aynı IN2’ye gelir. Yol: bara → G22 → IN2 → haber teli → düğüm → 86. Röle çekiliyken bobin baradan beslenir, **mantara basınca röle bırakmaz.** Hiçbir ölçüm göstermiyor: G22 takılınca A3 ile 86 ötüyor, ama bu ikili listede yok. `[ölçüldü]` | Ret: “İkinci girişe takardın. Orası baraya bağlanacak: bobin baradan beslenir, mantara bassan da röle bırakmazdı.” Listeye: “A3 ile 86: ses yok”. Ders 10’da G22’den sonra yinelensin. |
| A3 | 9 `olc-acil`; bitiş listesi | “F5 çıkışı ile 86” (K2’nin artısı hiç ölçülmüyor) | A04 mantardan önceki uca bağlanırsa mantar basılıyken F5 ile K2’nin + vidası ötüyor, ama liste temiz geçiyor. Program K2’yi tutarsa acil stopta bara 5,6 Ω üstünden canlı kalır. `[ölçüldü]` | Listeye: “F5 çıkışı ile ön şarj bobininin + vidası: serbest öter, basılı susar”. |
| A4 | 9 `olc-acil`, `olc-bara`; bitiş listesi | Bobinlerin eksisi (A03, A05) hiç ölçülmüyor | Üç yanlış da listeden temiz geçti. A03 GND’deyse mantar bırakıldığı an röle programsız çeker. A05 GND’deyse bara kendiliğinden dolar. A03 ile A05 yer değişirse ana röle önce çeker, ön şarj işe yaramaz. `[ölçüldü]` | Listeye: “85 ile K1−, ön şarj bobininin − vidası ile K2−: öter” ve “K1− ile GND, K2− ile GND: ses yok”. |
| A5 | 9 `a03-k1` ve `a05-k2` ret “akü ölçümü” | “röle çekmez, akü ölçümü de yanlış okurdu” | Bu uç doğrudan ESP32’nin 36 numaralı bacağına gider. Mantar serbestken 12 V yalnız bobinden (85 Ω ya da 400 Ω) geçip bacağa ulaşır; sınırı 3,6 V. Kart yanar. Ölçümler de yakalamıyor. `[ölçüldü + okundu]` | “Bobinin eksisini akü ölçümünün ucuna takardın. 12 V bobinden geçip ESP32’ye ulaşır, kartı yakardı.” (ikisi için) |
| A6 | 8 `g07-cikis`; 9 `g07-aku` neden | “Kartın bölücüsü 12 V’u ESP32’nin dayanacağı değere indirir.” | Kartta yalnız 18 kΩ var; bölücünün üst yarısı teldeki 100 kΩ. Direnç unutulursa akünün gerilimi doğrudan ESP32’ye gider, 22 AWG tel de yalnız 30 A’in arkasında kalır. Direnci hiçbir adım ölçmüyor. `[okundu]` | Neden: “12 V’u teldeki 100 kΩ ile karttaki 18 kΩ birlikte düşürür. Teldeki direnç yoksa ESP32 yanar.” Kart ucunu bağlamadan ölç: “ÇIKIŞ saplaması ile bantlı uç, 200k: 100 kΩ dolayı”. |
| A7 | 9 `g10-giris` ret ÇIKIŞ | “Akım yine geçer, ama direnç ve kartın yarısı röle açıkken de hep canlı kalırdı.” | Bir sonraki adımda baraya giden tel (G11) aynı ÇIKIŞ’tan çıkıyor. İkisi aynı uçta olunca F1 baraya doğrudan bağlanır, direnç de röleler de aradan çıkar. A3 ile F1 ötüyor. `[ölçüldü]` | “Teli ÇIKIŞ’a takardın. Baraya giden tel de oradan çıkıyor: F1 baraya doğrudan bağlanır, mantar hiçbir şeyi kesmezdi.” |
| A8 | 9 terim “diyot”; sahnedeki diyot açıklaması | “Çizgili ucu eksi yandır.” | Adımlar “Çizgi 86’da, artıya bakar” diyor. Terime uyan öğrenci diyodu ters takar: 86 → diyot → 85 → BC337, bobinsiz kısa yol. | “Akımı çizgisiz uçtan çizgili uca geçirir. Bobinde çizgi artıya, 86’ya bakar.” |
| A9 | 9 `kadran-diyot9` neden; bitiş listesi | “Lehimledikten sonra diyodu tek başına ölçemezsin: bobin de ona paralel kalır.” | Röle takılıyken doğru: diyot doğru da ters de olsa alet 85 gösteriyor. Yani ters lehim hiçbir ölçümde çıkmıyor. Ama röle soketli ve diyot sokette: röle çekilince diyot yalnız kalır, ölçülür. `[ölçüldü]` | Neden: “Röle soketteyken bobin diyodu gizler.” Lehimden sonra: “Röleyi soketten çek, kırmızı 85’te, siyah 86’da ölç: 400 ile 800 arası. Tersi 1 olmalı.” |
| A10 | 9 `olc-sifir` tamam | “0.00 V: hat ölü, çalışabiliriz.” | Bara rölenin arkasında. Akü takılı, anahtar ON ve F1 yerinde olsa bile röle çekmeden A3 0 V okunur; 30, 87a, F1 ve F5 canlıdır. Bu ölçüm “unutulmuş sigorta”yı göstermez. | “0.00 V: bara boş. Bu, kutunun ve anahtarın ölü olduğunu göstermez: akü fişinin ayrı olduğuna gözle bak.” Bir de “F1 girişi ile Y3: 0 V” ölçülsün. |
| A11 | 8 `aku-arti`, `aku-eksi`, `kapakla` neden | “Şu an robotta tek canlı şey akü fişi.” | Akünün iki kutup cıvatası da çıplak ve canlı. Öneri belgesi (2. bölüm tablosu, satır 1) “bantla ört” diyor, derste hiç geçmiyor. Artının üstü açıkken eksi sıkılırsa anahtarın iki kutba değmesi sigortasız kısa devredir. | `aku-arti` tamam: “Artı bağlı. Cıvatasını biz sıktık, üstünü yalıtkan başlıkla örttük.” `kapakla` neden: “Akü fişi hep canlı. Kutupların başlığı da takılı kalsın.” |
| A12 | 8 `olc-giris`, `kopru`; iki bitiş listesi | Yalnız giriş yanı ölçülüyor | Öğrenci kutuyu ters tutarsa ve ortak yan arkada kalırsa: önündeki dil susar, köprüyü oraya takar, öbür yan zaten birleşiktir. Altı sigorta paralel kalır, 2 A’lik tel korumasız olur. Çıkışların ayrı olduğunu gösteren ölçüm yok. `[okundu]` | `olc-giris` biz ölçtük: “F1 çıkışı ile F2 çıkışı: ses yok”. Listeye: “Köprüden sonra F1 girişi ile F6 girişi: öter; F1 çıkışı ile öbür beş çıkış: ses yok”. |
| A13 | 8 `kopru` ret çıkışlar | “Altı sigorta tek kalın sigorta gibi çalışır” | Köprü çıkıştaysa girişler ayrı kalır, kalın tel yalnız F1’i besler. Akım: F1 girişi → 20 A → bütün çıkışlar. Öbür beş sigortadan akım geçmez. | “Çıkışları birleştirirdin. Bütün kollar F1’in 20 A’lik sigortasından beslenir, 2 A’lik ince tel korumasız kalıp yanardı.” |
| A14 | 8 `g06-yildiz` ret şase | “Akım iskeletten dönerdi, dokunan her soyuk tel kısa devre yapardı.” | Şase akünün eksisine bağlı değil. Akım şasede biter, dönecek yolu yoktur: şarj hiç başlamaz. Kısa devre de ancak şarj aleti takılıyken olabilir. | “Şarjın eksisini şaseye bağlardın. Şaseden aküye yol yok: şarj başlamaz, aletin eksisi iskelete çıkardı.” |
| A15 | 8 `kapak` neden; `kutu` neden | “Bir anahtar iki saplamaya ya da şaseye değse kıvılcım ve yanık olur.” | İki saplama aynı artı yolun iki ucu. Aralarına metal girerse kısa devre olmaz, **OFF’taki anahtar atlanır ve robot enerjilenir.** Yalıtık şaseye tek değme de akım geçirmez. Asıl tehlike (OFF’un kesmemesi) hiç söylenmiyor. | `kapak`: “GİRİŞ kol OFF’ta da canlıdır. İki saplamaya birden değen metal anahtarı atlar, robot OFF’tayken çalışır.” `kutu`: “İki saplama çıplak metaldir. Üstlerine düşen bir tornavida OFF’taki robota elektrik verirdi.” |
| A16 | 8 `olc-arti` “lehimler ve tel sağlam”; `olc-yol` “Hepsi tek ölçümde denenir”, “yol sağlam” | Bip, ekin sağlam olduğunun kanıtı gibi | Alet yaklaşık 1 mA verir ve modelde 50 Ω’un altında öter. Soğuk lehim ya da gevşek somun da öter. 0,1 Ω’luk bir ek 30 A’de 90 W ısınır. `[okundu + hesap]` | “Öttü: yol var. Ekin 30 A’i taşıyacağını bip göstermez: lehimi çek, somunu yokla.” |
| A17 | 8 ve 9 bitiş listeleri | Ana sigortadan sonraki artı ile eksi arası ölçülmüyor | Ders 8’de sigortadan önceki parça ve “F1 girişi ile şase” var, “F1 girişi ile Y3” yok. Ders 9’da F1 ve F5 çıkışları ile Y3 yok. Kalın tel eksiye değiyorsa ilk haber, ana sigorta takılırken ya da kol ON’a dönerken çıkan arktır. | Ders 8: “Kol ON’dayken F1 girişi ile Y3, F1 girişi ile şase: ses yok”. Ders 9: “F1 çıkışı ile Y3, F5 çıkışı ile Y3 (mantar serbest): ses yok”. |

## B: yanıltıcı ya da eksik

| # | Ders, adım | Metin | Neden | Önerilen |
|---|---|---|---|---|
| B1 | 8 `yakin`, `g04-kutu`; 9 `bant-87a`, `a01-f5` | “ezilirse… akım doğruca akar”, “Şaseye… değse kısa devre olur”, “yalnız bu küçük sigorta atar” | Şase yalıtık: tek artı değince akım geçmez, sigorta atmaz, arıza **sessiz** kalır. Kısa devre ikinci değmede olur. Bu kural iki derste de yok. | Ders 8 `olc-arti` bilgi: “Şaseye değen tek tel sigorta attırmaz, sessiz kalır. İkincisi kısa devre yapar: o yüzden ölçeriz.” `bant-87a`: “Eksiye değse kısa devre olur.” |
| B2 | 9 `a01-f5` neden | “Tel ezilirse yalnız bu küçük sigorta atar, robot güvenli yanda durur.” | Mantara giden ve dönen tel birlikte ezilip birbirine değerse mantar atlanır, sigorta atmaz. | “Tel eksiye değerse yalnız bu sigorta atar, robot durur. Mantarın iki teli birbirine değerse mantar çalışmaz: her taşımadan sonra yeniden dene.” |
| B3 | 8 `g02-arti` bilgi | “akü takılmadıkça pimleri ölüdür” | Akü ayrıyken şarj kablosu takılırsa akım tersten gelir, erkek pimler canlanır (öneri belgesi, satır 9: yasak durum). | “Robot tarafına erkek fiş gelir. Akü de şarj kablosu da takılı değilken pimleri ölüdür.” |
| B4 | 8 `g02-lehim` ret (iki iş) | “Isıtsaydın lehim iki kabın arasına akar, artı ile eksi birleşirdi.” | İlk işte lehim yok, akacak bir şey de yok. İkincide lehim boş kabı doldurur; iki kap ayrı ayrı plastiğin içinde. `[genel]` | Isıtma: “Boş eksi kabını ısıtırdın. Artı tel lehimsiz kalır, plastik yumuşayıp pim kayardı.” Lehim: “Lehimi boş eksi kabına verirdin. Kap siyah tel gelmeden dolar, artı tel lehimsiz kalırdı.” |
| B5 | 8 `g02-lehim` bilgi | “Lehimlerken fişin eşini ağzına tak” | Eş olarak aküye bağlı fiş alınırsa havya canlı uca değer. Dersi ikinci kez yapan bunu elinde bulur. | “Lehimlerken boştaki bir eş fişi ağzına tak, pimler kaymaz. Aküye bağlı fişi asla takma: öneri.” |
| B6 | 8 `pabuc-sec` tamam | “ince tele mavi kovanlısını basacaksın” | Mavi kovan 16 AWG şarj teline uyar. Akü ölçümü 22 AWG: mavi kovanda sıkışmaz, çıkar. Kayıtta oraya direncin bacağı sıkılıp lehimleniyor. | “M10 halka oturdu. Kalın tele sarı, 16 AWG’ye mavi kovan basılır; 22 AWG mavi kovanda tutmaz, lehimlenir.” |
| B7 | 8 `pabuc-sec` bak | “10 mm’den biraz inceyse 3/8 inçtir” | Aynı adla satılan bir M8 sürüm var (öneri belgesi 1. bölüm). M10 halka 8 mm saplamada kenardan basar, ısınır. | “10 mm’den biraz inceyse 3/8 inçtir, M10 halka uyar. 8 mm çıkarsa M8 halka al.” |
| B8 | 8 `yuva` bak | Yalnız kuyruğun kalınlığı soruluyor | D maddesi: satıcı sayfasında yuvanın **akımı** da yok. Kalın kuyruklu ama 20 A’lik yuva yine erir. | “Yuvada en az 30 A, kuyruğunda 12 AWG yazıyor mu? Yazmıyorsa satıcıya sor, tahminle kullanma.” |
| B9 | 8 `g04-kutu` | 30 A’in tamamı tek 6,4 mm dişi uçtan geçiyor | Bu ucun, köprünün ve kutu dilinin akım değeri hiçbir belgede yok. Bu tür uçlar 30 A’de sınıra yakın olabilir, emin değilim. | Bitiş notu: “30 A tek dişi uçtan geçiyor. Kutu gelince ucun ve dilin akım değerini oku.” |
| B10 | 9 `g10-giris` bilgi | “iki kalın tel aynı dişi uçta birleşir, öneri” | İki 12 AWG 6,6 mm² eder; sarı uçların yazılı aralığı 4–6 mm². Sıkma tutmayabilir, F1’in akımı oradan geçer. | “İki kalın teli tek kısa 12 AWG tele lehimle, dişi ucu ona bas: öneri.” |
| B11 | 8 `olc-eksi` ret Y2 (üç iş) | “Y3’ün somununu denememiş olurdun” | Fişin eksisi baraya yalnız Y3’ten girer. Y2’de ölçülen yol da Y3’ün halkasından geçer, yani onu da dener. | “Burası Y2. Aynı bara, yine öterdi; ama akünün eksisi Y3’e gelir, biz hep orada ölçeriz.” |
| B12 | 8 `ilk-sarj` neden | “GİRİŞ’e bağlansa şarj girişi anahtar OFF’tayken de canlı olurdu.” | 7,5 A yuvası boşken şarj girişi canlanmaz. Canlanan, yuvanın anahtar yanıdır. | “Bağlansa boş yuvanın bir yanı kol OFF’ta da canlı olurdu. Ölçülmemiş bir uç canlı bırakılmaz.” |
| B13 | 8 `ilk-sarj` bak; bitiş notu “Şarj kablosu” | Anahtarın yeri, söküş sırası ve gözetim yok | Öneri belgesi: şarj anahtar OFF’ta; sökerken önce robottan; şarj gözetimsiz bırakılmaz. | “Şarjda anahtar OFF, akü fişi takılı, USB’li bilgisayar takılı değil. Başından ayrılma; sökerken kabloyu önce robottan çıkar.” |
| B14 | 8 `olc-aku` farkli | “12 V’un altındaysa akü boş, ilk şarja kadar kullanma.” | Çıkmaz: şarj için fiş robota takılı olmalı, fiş ise ilk kez 17. derste takılıyor. | “12 V’un altındaysa dur, aküyü takma. Nasıl şarj edileceğini proje sahibine sor.” |
| B15 | 8 `kapakla` bilgi | “anahtar OFF, kollar sigortasız, acil stop basılıyken” | Ana sigortanın da boş olacağı söylenmiyor. B maddesi: önce fiş, sonra ana sigorta. | “Fişler ilk kez 17. derste birleşir: ana sigorta ve kollar boş, anahtar OFF, mantar basılı.” |
| B16 | 8 ve 9 bitiş notu, şase kaçağı | “17. derste sigortalar takılıyken yeniden ölçülür” | Akünün ayrı olacağı ve sigortaların sonra çıkarılacağı yazmıyor. Böyle okuyan aküyü sigortalar takılıyken bağlar. | “Şase kaçağı 17. derste akü ayrı, sigortalar takılı, anahtar ON iken ölçülür. Akü takılmadan sigortalar yine çıkarılır.” |
| B17 | 8 `olc-arti`, `olc-eksi`; 9 “A3 ile şase: ses yok” | Şase bip ile ölçülüyor, sınır ise 120 Ω | Bip eşiği 50 Ω dolayı. 100 Ω’luk bir kaçakta da ses çıkmaz, oysa o değerde enerji yasak. | “Şasede sese güvenme, ekrana bak: 1 olmalı. Sonra en büyük Ω kademesinde yinele.” |
| B18 | 9 `olc-sifir` neden; bitiş uyarısı “barayı ölç” | “Bara sıfır olmadan tele dokunulmaz.” | Servo kondansatörleri dönüştürücünün çıkışında. Bara 0 iken onlar dolu olabilir (H maddesi: bara **ve** servo hattı). | Neden: “Servo kondansatörleri bara sıfırken de dolu kalabilir. Bu yüzden ikisi de ölçülür.” Uyarının sonu: “barayı ve servo hattını ölç.” |
| B19 | 9 `kadran-dcv9`, `olc-sifir` | 0 V okumak tek kanıt | Pili bitmiş alet ya da kopuk kablo da 0.00 gösterebilir. | “Önce bir pilde dene: alet gerilim gösteriyor mu? Göstermiyorsa buradaki 0’a güvenme.” |
| B20 | 9 `olc-bobin` | Tek yönde ölçüm | J maddesi: K1’in içinde diyot olup olmadığı bilinmiyor. İçte ters yönde diyot varsa 86’ya artı vermek kısa devredir. | “Diyot bölümünde iki yönde ölç: sayı aynı olmalı. Farklıysa rölenin içinde diyot var, yönünü bulmadan bağlama.” |
| B21 | 9 `g08-30` ret 87 | “bara 30’da kalır: röle bırakınca… 87a ucuna çıkardı” | Bara 30’a değil, bir sonraki adımda 87’ye bağlanıyor. Asıl sonuç F1 ile baranın aynı uçta birleşmesi: A3 ile F1 ötüyor. `[ölçüldü]` | “Kalın teli 87’ye lehimlerdin. Baraya giden tel de oraya gelecek: bara hep enerjili kalır, mantar kesemezdi.” |
| B22 | 9 `g09-87` ret 86 | “2 A’lik F5 atar, robot dururdu” | Bara ile bobinin artısı birleşir. F5 atsa bile F1 → K2 → 5,6 Ω → bara → 86 yolu bobinleri besler; mantar K2’yi bırakamaz. “Dururdu” güvenli gösteriyor. | “Bobinin artı ucundan alırdın. F5 atar, ama ön şarj bobinleri baradan besler: mantar robotu durduramayabilirdi.” |
| B23 | 9 `g10-giris` ret B+ | “Ön şarj rölesi mantara uğramadan beslenir” | B+ düğüm kartına bağlı. F1 oradan 86’ya da ulaşır (F1 ile 86 ötüyor): **ana röle de** mantarsız kalır. `[ölçüldü]` | “F1’i bobin vidasına takardın. Oradan iki bobine de ulaşır, mantara bassan da röleler çekili kalabilirdi.” |
| B24 | 9 `bant-87a` | “Metal ucunu bantla ört.” | 87a sürekli F1’in 20 A’indedir. Ders 8 `kapak` “Bant ısınınca gevşer” diyor: iki ders çelişiyor. | “87a boş kalacak. Üstüne makaron geçir ve büz; bant ısınınca gevşer.” |
| B25 | 9 `olc-bara` | “Artı ile eksi: ötmemeli”, ekran 1 | Ders 3 ve 4’ün sürücüleri ve dönüştürücüleri robotta baraya bağlı. Kondansatör dolarken kısa bir bip çıkabilir, sayı yavaş yükselir. Öğrenci ya kısa devre sanır ya da bipi önemsememeyi öğrenir. | Farklı: “Kısa bir bip olup susarsa kondansatör doluyor. 2 saniyeden uzun ötüyorsa dur: artı ile eksi değiyor.” |
| B26 | 9 bitiş uyarısı ve notları | “Akü, ana sigorta ve mantardan önceki teller canlı kalır.” | Kafa, çevre ve ekran kolları (F3, F4, F6) da canlı kalır. F maddesi de eksik: K2 uzun çekili kalırsa dirençte 32–38 W olur, F1 atmaz. | Uyarı: “Mantar yalnız barayı keser. Akü, ana hat, kafa, çevre ve ekran kolları canlı kalır.” Not: “Ön şarj rölesi en çok 1 saniye çekili kalır; uzarsa taş direnç kızarır, sigorta atmaz.” |

## C: küçük

| # | Ders, adım | Metin | Neden | Önerilen |
|---|---|---|---|---|
| C1 | 8 `yuva` | “Akü ortada yok”; “yangın çıkardı” | Akü aynı dersin son bölümünde geliyor. Yangın kesin değil. | “Akü en sonda gelir, robota takılmaz.” ve “yangın çıkarabilirdi.” |
| C2 | 8 `sigorta-cikar` neden | “Biri aküyü yanlışlıkla taksa bile robot ölü kalır.” | Fişten yuvaya kadar olan tel ve yuvanın bir yanı canlanır. | “Biri aküyü taksa bile yalnız yuvaya kadar olan tel canlanır.” |
| C3 | 8 `kadran-ses8` neden | “Bozuk ya da ters takılmış bir anahtar” | Sonraki adım “İki saplama aynıdır” diyor. Ters takılamaz. | “Bozuk bir anahtar kabloların altında zor bulunur.” |
| C4 | 8 `olc-anahtar` tamam | “dersin sonuna kadar öyle kalır” | `olc-yol` kolu ON’a çevirtiyor. | “Kol yine OFF’ta. Ölçüm dışında hep orada durur.” |
| C5 | 8 `g07-cikis` ret GİRİŞ | “akü… yavaş yavaş boşalırdı” | Akım 0,11 mA: 20 Ah’lik aküyü boşaltması 20 yıl sürer. | “İnce teli GİRİŞ’e geçirirdin. Kol OFF’tayken de canlı kalır, kapalı ESP32’ye gerilim giderdi.” |
| C6 | 8 `g07-cikis` neden | “ne kadar dolu olduğunu bu telden okur” | LiFePO4’ün gerilimi orta bölgede neredeyse düzdür, doluluğu iyi göstermez. `[genel]` | “Program akünün gerilimini bu telden okur, bitmeye yaklaşınca uyarır.” |
| C7 | 8 `yakin` bilgi | 150 mm sığmazsa ne olacağı yok | Kayıttaki tahmin 100 + 150 = 250 mm. | “150 mm’ye sığmıyorsa kesme, proje sahibine sor.” |
| C8 | 8 `olc-giris` bilgi | “hangi yanın giriş olduğunu ayrıca ölç” | Nasıl ölçüleceği yok. | “Bir yanın dilleri birbiriyle ötüyorsa giriş odur. İki yan da susuyorsa girişi sen seç, yaz.” |
| C9 | 8 `olc-yol` neden | “iki lehim, iki pabuç, iki somun, bir anahtar” | Yolda bir lehim ve bir de dişi uç var. | “bir lehim, iki pabuç, iki somun, bir dişi uç, bir anahtar” |
| C10 | 8 `olc-yol` iş 2 olunca, farklı | “OFF bütün robotu kesiyor”; “iki kalın tel aynı saplamadadır” | Ölçülen yalnız kutu girişi. Bozuk anahtar da OFF’ta öter. | “OFF kutuyu kesiyor.” ve “OFF’ta ötüyorsa iki tel aynı saplamada ya da anahtar bozuk.” |
| C11 | 8 `kapakla` neden ve ret | “bir vida bile kısa devre yapar”, “değen ilk metal kıvılcım çıkarırdı” | Kısa devre için metalin iki yuvaya birden girmesi gerekir. | “İki yuvaya birden giren bir metal sigortasız kısa devre yapar.” |
| C12 | 8 bitiş sırası | “Bir satır bile tutmuyorsa aküyü yaklaştırma.” | Listenin son satırı akünün kendisinde ölçülüyor. | “İlk yedi satır tutmadan aküyü getirme.” |
| C13 | 8 sahne, kırmızı tel (g02) açıklaması | “Sigortasız tek parça budur” | Akünün kendi artı teli de sigortasız. | “Akünün teliyle birlikte sigortasız kalan parça budur, kısa kalır.” |
| C14 | 9 `olc-diyot9` neden; `a01-f5` ret F3, F4, F6 | “BC337 bir iki açmada ölür”; “acil stop da ölür” | Birinci sayı kaynaksız. İkincisi “durduramaz” diye okunur, oysa röle bırakır. | “BC337 zamanla ya da hemen bozulabilir.” ve “O sigorta atınca röle de bırakır, robot sebepsiz dururdu.” |
| C15 | 9 `a06-gnd` ret; terim “PC817” | “akü ölçümü yanlış okur”; “12 V yanı, ESP32 yanına elektrikle değmez” | LED yolu bacağı boştayken 8 V dolayına çeker (sınır 3,6 V); akım küçük, yakar mı emin değilim. Jumper takılıyken iki yanın toprağı birleşik. | “LED’in eksisini akü ölçümüne takardın. ESP32’nin bacağına fazla gerilim gider, mantarın haberi de gelmezdi.” ve terim: “12 V’u ESP32’ye değdirmeden haberi ışıkla geçiren parça.” |
| C16 | 9 `olc-acil` ret 85; bitiş “bara 0 V’a inmeli” ve “A3 ile şase” | “Arada bobin var, susardı” | 85 Ω bazı aletlerde öter, eşik alete göre değişir. Bara kondansatör yüzünden 0’a yavaş inebilir. “A3 ile şase” derste hiç ölçülmüyor. | “Arada 85 Ω’luk bobin var, çoğu alet susar: zinciri kopuk sanırdın.” Sınamaya: “Sayı düşüp 0’da kalmalı; bir değerde takılırsa ön şarj kontağı yapışmıştır.” |

## A–K tablosu ve Yönetim kararı

| Madde | Durum |
|---|---|
| A anahtar kutusu | var, gerekçesi yanlış (A15) |
| B enerji sırası | var; fişin yanında “ana sigorta boş” eksik (B15), şase ölçümünden sonra sigortaların çıkarılması eksik (B16) |
| C 150 mm | var; sığmazsa ne olacağı yok (C7) |
| D ana sigorta yuvası | kesit var, akım yok (B8) |
| E röle kuyrukları | var |
| F ön şarj direnci | “yüksüz deneme” var; süre sınırı ve “önce kısa devre ölçümü” yok (B26) |
| G bara gerilimiyle sınama | var; K2’nin yapışmasına özgü belirti yok (C16) |
| H servo hattı | eksik (B18) |
| I BTS7960 klemensi | bu iki dersin konusu değil |
| J bobin diyotu | yönü var; terim çelişiyor (A8), lehimden sonra denetlenmiyor (A9), iç diyot sorulmuyor (B20). Ön şarj kartındaki diyot da ders 9’da geçmiyor |
| K sigorta kutusu | iki durum anlatılıyor; ters tutulan kutu yakalanmıyor (A12) |
| Yönetim kararı | Enerjisiz bitiş, M10, XT60 cinsleri, 7,5 A ve yalıtık şase metne uygun. İhlal bulunmadı |

## Kontrol edilen başlıklar

Her adımın talimat, bilgi, neden, bak, farklı ve tamam satırı; her ret sözünün akım yolu; akü bölümünün sırası; bütün ölçüm beklentileri; bitiş listeleri, notlar, terimler; ders 8 ile 9 arası çelişki; kayıtla uç, kesit ve pabuç uyumu.

## Yöntem ve sınırlar

- On bir yanlış bağlantı ders 9’un ölçüm modeline verildi; listedeki ve önerilen ölçümler karşılaştırıldı. Listeden sessizce geçenler: A03/A05 yer değişimi, A03 GND, A05 GND, A03 akü ölçümü, haber teli IN2 (G22’li ve G22’siz), A04 mantardan önce, diyot ters.
- Ders 8’in bulguları modelde koşulmadı; akım yolu metin, kod ve kayıttan izlendi.
- Model kondansatörü ve ders 3, 4’ün yüklerini içermiyor. B25 bu yüzden gerçek robota göre yazıldı.
- Sınama dosyaları (`mantik-ders8.mjs`, `mantik-ders9.mjs`) bazı eski cümleleri ve liste uzunluğunu kilitliyor. Metin değişince onlar da güncellenmeli.
