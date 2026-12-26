# Ders 9: Röle, ön şarj, acil stop
Mantara basınca motorları ve servoları kesen devreyi kurarsın. Hepsi elektriksiz.
Önce: Önce 8. ders: ana hat ve sigorta kutusu hazır olmalı.


## 1. kadran-dcv9  [Tanış]
- talimat: İşe başlamadan bak: barada gerilim var mı? Düğmeyi DC gerilimde 20 yazan yere çevir.
- bilgi: Akü fişi kapaklı ve ayrı. Ana sigorta da öbür altı sigorta da çıkık. Ders böyle biter.
- neden: Güç katına el sokmadan önce her seferinde ölçülür.
- bak: Aleti önce bir pilde dene. Pilde sayı göstermiyorsa buradaki 0’a güvenme.
- doğru hareket 1: cevir kadran → DCV20
- tamam: Alet gerilim ölçmeye hazır.

## 2. olc-sifir  [Tanış]
- talimat: Kırmızı ucu anahtarlı baranın A3 saplamasına değdir.
- neden: Robotta servoların kondansatörleri bara sıfırken de bir süre dolu kalabilir. O gün ikisi de ölçülür: bara ve servo hattı.
- farkli: Birkaç volt bile görürsen dur. Akü fişini ve ana sigortayı kontrol et.
- ekrandaki etiketler: A3 · Y3
- doğru hareket 1: olc prob:kirmizi → olc:ab:S3
  - yanlış (olc:yb:S3): Burası eksi bara, siyahın yeri. Ölçerdi ama önüne eksi koyardı.
- iş 2 talimatı: Siyah ucu yıldız barasının Y3 saplamasına değdir. 0 olmalı.
- doğru hareket 2: olc prob:siyah → olc:yb:S3
  - yanlış (olc:ab:S3): Orada zaten kırmızı uç var. İki uç aynı yerde hep 0 gösterir, canlı hattı ölü sanırdın.
  - alet: ekran 0.00
- tamam: 0.00 V: barada gerilim yok. Röle çekmeden burası hep 0 okunur, öteki teller canlı olabilir: akü fişinin ayrı olduğuna gözünle bak.

## 3. kadran-ohm9  [Tanış]
- talimat: Şimdi rölenin uçlarını tanıyacağız. Düğmeyi Ω bölümünde 200’e çevir.
- bilgi: Uçların yeri bu çizimde temsili. Gerçekte numarayı soketin üstünden oku.
- neden: Beş uç dışarıdan birbirine benzer. Yanlış uca giden kalın tel acil stopu işe yaramaz kılar.
- doğru hareket 1: cevir kadran → ohm200
- tamam: Ekranda 1: uçlar boşta.

## 4. olc-bobin  [Tanış]
- talimat: Önce bobin: kırmızı ucu 86’ya değdir.
- neden: Bobin ince sarılı bir teldir, direnci vardır. Kontak ya öter ya susar: ikisi böyle ayrılır.
- bak: Diyot bölümünde bir düz, bir ters ölç: iki sayı birbirine yakın olmalı. Farklıysa rölenin içinde diyot var: yönünü bulmadan bağlama.
- farkli: Senin rölende sayı biraz başka olabilir: 85 Ω bir tahmin. 1 ya da 0 yazıyorsa bobin bozuk ya da yanlış uçtasın.
- doğru hareket 1: olc prob:kirmizi → olc:r1:86
  - yanlış (olc:r1:85): Burası 85, siyahın yeri. Direnç yönsüzdür, ama sırayı bozmayalım.
  - yanlış (olc:r1:87a): Burası kontak ucu, bobinle bağı yok. Ekranda 1 kalır, bobini kopuk sanırdın.
- iş 2 talimatı: Siyah ucu 85’e değdir. 85 Ω dolayı bekliyoruz, tahmin.
- doğru hareket 2: olc prob:siyah → olc:r1:85
  - yanlış (olc:r1:86): Orada zaten kırmızı uç var. İki uç aynı yerde 0 gösterir, bobini kısa devre sanırdın.
  - yanlış (olc:r1:87a): Burası kontak ucu, bobinle bağı yok. Ekranda 1 kalır, bobini kopuk sanırdın.
  - alet: ekran 85.2
- tamam: Bobin 85.2 Ω okudu: sağlam.

## 5. kadran-ses9  [Tanış]
- talimat: Sıra kontakta. Düğmeyi ses bölümüne çevir.
- neden: Kontağın soruları evet ya da hayır: yol var mı, yok mu?
- doğru hareket 1: cevir kadran → ses
- tamam: Ses bölümü hazır.

## 6. olc-kontak  [Tanış]
- talimat: Kırmızı ucu 30’a değdir. Ortak uç odur.
- neden: Röle enerjisizken 30, 87a’ya dayalı durur. Bobin çekince 87’ye geçer.
- farkli: Tersi çıkıyorsa soketin numaraları başka sırada. Çizime değil ölçtüğüne güven.
- doğru hareket 1: olc prob:kirmizi → olc:r1:30
  - yanlış (olc:r1:87): Bu uç 87. Ortak uç 30’dan başlamazsan 30’un hangi uca bağlı olduğunu göremezsin.
  - yanlış (olc:r1:87a): Bu uç 87a. Ortak uç 30’dan başlamazsan 30’un hangi uca bağlı olduğunu göremezsin.
  - yanlış (olc:r1:85): Burası bobin ucu. Kontakla bağı yok, susardı ve bir şey öğretmezdi.
- iş 2 talimatı: Siyah ucu 87a’ya değdir. Ötmeli.
- doğru hareket 2: olc prob:siyah → olc:r1:87a
  - yanlış (olc:r1:30): Orada zaten kırmızı uç var. İkisi aynı yerde hep öter.
  - yanlış (olc:r1:87): Bunun da sırası gelecek. Önce ötmesini beklediğimiz yer: 87a.
  - yanlış (olc:r1:85): Burası bobin ucu. Kontakla bağı yok, susardı ve bir şey öğretmezdi.
  - alet: ekran 0, ötüyor
  - olunca: Öttü: röle dinlenirken 30 ile 87a birleşik.
- iş 3 talimatı: Şimdi 87’ye. Bobin enerjisiz: ötecek mi?
- doğru hareket 3: olc prob:siyah → olc:r1:87
  - yanlış (olc:r1:30): Orada zaten kırmızı uç var. İkisi aynı yerde hep öter.
  - yanlış (olc:r1:87a): 87a’yı ölçtün, öttü. Şimdi 87: röle dinlenirken orası susmalı.
  - yanlış (olc:r1:85): Burası bobin ucu. Kontakla bağı yok, susardı ve bir şey öğretmezdi.
  - alet: ekran 1
- tamam: Dinlenirken 30–87a bağlı, 30–87 kopuk. Barayı 87’den alacağız.

## 7. kadran-diyot9  [Diyot]
- talimat: Rölenin yanına bir diyot takacağız, önce onu dene. Düğmeyi diyot işaretine çevir.
- bilgi: Diyot henüz masada, hiçbir yere bağlı değil.
- neden: Lehimledikten sonra röle soketteyken ölçemezsin: bobin diyoda paralel kalır, onu gizler.
- doğru hareket 1: cevir kadran → ohm2000
- tamam: Alet diyot ölçmeye hazır.

## 8. olc-diyot9  [Diyot]
- talimat: Kırmızı ucu diyodun çizgisiz bacağına değdir.
- neden: Bozuk bir diyot bobinden çıkan ters gerilimi söndüremez, BC337 bozulur.
- farkli: İki yönde de 1 ise kopuk, iki yönde de 0 dolayıysa kısa devre. İkisini de kullanma.
- ekrandaki etiketler: çizgili · çizgisiz
- doğru hareket 1: olc prob:kirmizi → olc:dy:A
  - yanlış (olc:dy:K): Çizgili yandan başlardın. Diyot o yönde geçirmez, sağlam parçayı kopuk sanırdın.
- iş 2 talimatı: Siyah ucu çizgili bacağa değdir. 400 ile 800 arası bir sayı bekliyoruz.
- doğru hareket 2: olc prob:siyah → olc:dy:K
  - yanlış (olc:dy:A): Orada zaten kırmızı uç var. İki uç aynı bacakta 0 gösterir, diyodu kısa devre sanırdın.
  - alet: ekran 584
- biz ölçtük: Uçları ters değdirdik: ses yok / ekran 1
- tamam: 584: bu yönde geçiriyor, diyot sağlam.

## 9. diyot-yon  [Diyot]
- talimat: Diyodu bobinin iki ucuna lehimleyeceğiz. Çizgisi doğru yana bakanı tut, yerine koy.
- bilgi: Artı 86’dan gelir, eksi 85’ten çıkar. Diyot normalde akımı geçirmemeli, yalnız bobin bırakınca çalışmalı.
- neden: Bobin bırakınca ters yönde yüksek bir gerilim fırlatır. Diyot onu kendi içinde döndürüp söndürür.
- bak: Lehimden sonra röleyi soketten çek, diyodu ölç: kırmızı 85’te, siyah 86’da 400 ile 800 arası, tersi 1. Bacaklarına makaron geçir.
- ekrandaki etiketler: 85 (eksi) · 86 (artı)
- doğru hareket 1: koy Birinci duruş → yer:diyot
  - yanlış (İkinci duruş): Çizgi 85’e gelirdi. Program röleyi çekmek isteyince akım bobine uğramaz, diyottan geçer: BC337 kısa devrede kalır, yanardı.
- tamam: Çizgi 86’da. Lehimini biz yaptık.

## 10. g08-30  [Güç yolu]
- talimat: F1’den gelen kalın teli rölenin giriş ucuna değdir: ortak uç, 30.
- bilgi: Kutuyu çevirdik, çıkışlar sana bakıyor. Öbür ucu F1’in çıkış dilinde; yuvası boş, sigortası 20 A olacak.
- neden: Akım 30’dan girer, röle çekince 87’den çıkar.
- bak: Soketin 30 ve 87 kuyruğu 12 AWG’den ince mi? İnceyse uzatma, o iki uca doğrudan 12 AWG’lik uç tak.
- ekrandaki etiketler: 30 · 87 · 87a · F1 çıkış
- doğru hareket 1: bagla F1’den gelen kalın tel (b:g08) → r1:30
  - yanlış (r1:87): Kalın teli 87’ye lehimlerdin. Baraya giden tel de oraya gelecek: bara hep enerjili kalır, mantar kesemezdi.
  - yanlış (r1:87a): Kalın teli 87a’ya lehimlerdin. Röle çekince bu uç boşta kalır, bara hiç beslenmezdi.
  - yanlış (r1:85): Kalın teli bobinin eksi ucuna lehimlerdin. BC337 açılınca F1 onun üstünden toprağa kısa devre olur, kart yanardı.
  - yanlış (r1:86): Kalın teli bobinin artı ucuna lehimlerdin. Bobin F1’den, mantara uğramadan beslenir, acil stop işe yaramazdı.
- tamam: F1 rölenin girişinde.

## 11. g09-87  [Güç yolu]
- talimat: Baraya giden kalın teli rölenin hangi ucundan alacaksın? Teli o uca değdir.
- bilgi: Bara yalnız röle çekiliyken enerjili olmalı.
- neden: Mantara basılınca bobin bırakır. O anda baranın yolu kesilmeli, açılmamalı.
- ekrandaki etiketler: 87 · 87a · 85 · 86
- doğru hareket 1: bagla baraya giden kalın tel (a:g09) → r1:87
  - yanlış (r1:87a): 87a’dan alırdın. Röle bırakınca bara enerjili kalır: mantara basınca robot durmaz, çalışmaya başlardı.
  - yanlış (r1:85): Bobinin eksi ucundan alırdın. Motorlara yalnız bobinden geçen küçük akım kalır, program röleyi çekince de bara toprağa bağlanırdı.
  - yanlış (r1:86): Bobinin artı ucundan alırdın. Bara bobinle birleşir: mantara bassan da bara bobini besler, röle bırakmayabilirdi.
- tamam: Bara 87’den beslenecek.

## 12. g09-bara  [Güç yolu]
- talimat: Öbür ucundaki halkayı anahtarlı baranın A3 saplamasına geçir.
- neden: A3 ortadadır: akım iki yana kısa yoldan dağılır.
- bak: İki bara yan yana benzer durur. Etiketini oku: A artı, Y eksi.
- ekrandaki etiketler: A3
- doğru hareket 1: bagla baraya giden kalın tel (b:g09) → ab:S3
  - yanlış (ab:S1, ab:S2, ab:S4): Başka saplamaya takardın. Akım baranın bir ucundan öbür ucuna yürür, köprüler fazla akım taşırdı. Kayıtta yeri A3.
  - yanlış (yb:S1, yb:S2, yb:S3, yb:S4, yb:S5): Artıyı yıldız barasına bağlardın. Orada bütün eksiler var: röle çekince akü kısa devre olurdu.
- tamam: Röle baraya bağlı.

## 13. bant-87a  [Güç yolu]
- talimat: 87a boş kalacak. Metal ucunu bantla ört.
- bilgi: Bant geçici: ısınınca gevşer. Gerçek sokette üstüne makaron geçirip büz.
- neden: Röle dinlenirken 87a, 30 ile birleşiktir: F1’in gerilimi bu boş uçta bekler. Eksiye değse kısa devre olur.
- ekrandaki etiketler: 87a
- doğru hareket 1: koy yalıtım bandı → yer:87a
- tamam: 87a örtülü.

## 14. g10-giris  [Güç yolu]
- talimat: F1’den ikinci bir tel daha çıkıyor. Ucunu ön şarj kartının GİRİŞ teline değdir.
- bilgi: F1’in dilinde tek uç var. İki kalın teli kısa bir 12 AWG tele lehimle, dişi ucu ona bas: öneri.
- neden: Baradaki kondansatörler boşken ana röle birden çekerse akım bir anda fırlar, kontak yapışabilir. Bu kart barayı önce dirençten doldurur.
- ekrandaki etiketler: GİRİŞ · ÇIKIŞ · A3
- doğru hareket 1: bagla ön şarja giden kalın tel (b:g10) → ks:GIR
  - yanlış (ab:S1, ab:S2, ab:S3, ab:S4): F1’i doğrudan baraya bağlardın. Akım röleye de ön şarja da uğramaz, mantar barayı kesemezdi.
  - yanlış (ks:CIK): Teli ÇIKIŞ’a takardın. Baraya giden tel de oradan çıkıyor: F1 baraya doğrudan bağlanır, mantar hiçbir şeyi kesmezdi.
  - yanlış (ks:B+): F1’i bobin vidasına takardın. Oradan iki bobine de ulaşır, mantara bassan da röleler çekili kalabilirdi.
  - yanlış (ks:B-): F1’i bobinin eksi vidasına takardın. BC337 açılınca F1 onun üstünden toprağa kısa devre olur, kart yanardı.
- tamam: Ön şarj hattı F1’den besleniyor.

## 15. g11-bara  [Güç yolu]
- talimat: Ön şarj kartından çıkan teli de A3’e, kalın halkanın üstüne geçir.
- bilgi: Karttaki taş direnç ısınır. Tele, plastiğe ve tahtaya değmesin.
- neden: Röle ile ön şarj aynı yere varır: önce direnç doldurur, sonra röle kısa yolu açar.
- ekrandaki etiketler: A3
- doğru hareket 1: bagla ön şarjdan gelen tel (b:g11) → ab:S3
  - yanlış (ab:S1, ab:S2, ab:S4): Başka saplamaya takardın. Çalışırdı, ama kayıtta kalın telle aynı yerde durur: A3. Arayan orada bulsun.
  - yanlış (yb:S1, yb:S2, yb:S3, yb:S4, yb:S5): Ön şarjın çıkışını eksiye bağlardın. K2 çekince direnç doğruca kısa devrede kalır, kızarırdı.
- tamam: A3’te iki halka var.

## 16. ab-somun  [Güç yolu]
- talimat: A3 somununu sık.
- bilgi: Yaylı pul ezilip düzleşince yeter.
- neden: Motorların bütün akımı bu iki halkadan geçer. Gevşek kalırsa bara ısınır.
- doğru hareket 1: sik alet:anahtar → somun:ab:S3
- tamam: A3 sıkı.

## 17. kadran-mantar  [Mantar]
- talimat: Mantarı bağlamadan önce dene. Düğmeyi ses bölümüne çevir.
- bilgi: Mantar şimdilik kendi kutusunda, gövdenin dışında durur. Eteğe montajın son derslerinde geçer.
- neden: Yanlış türden bir blok, basınca keseceğine bağlar. Bunu şimdi öğrenmek iyidir.
- doğru hareket 1: cevir kadran → ses
- tamam: Ses bölümü hazır.

## 18. olc-mantar  [Mantar]
- talimat: Kırmızı ucu mantarın 1 numaralı vidasına değdir.
- neden: Tel kopsa da mantara basılsa da sonuç aynı olmalı: robot durur. Bunun için serbestken ileten, basınca kesen blok gerekir. Adı NC.
- farkli: Tersi oluyorsa blok NO’dur, kullanma: basınca durdurmaz, çalıştırır.
- doğru hareket 1: olc prob:kirmizi → olc:mn:1
  - yanlış (olc:mn:2): Burası 2, siyahın yeri. Blok yönsüzdür, ama sırayı bozmayalım.
- iş 2 talimatı: Siyah ucu 2 numaralı vidaya değdir. Mantar serbest: ötmeli.
- doğru hareket 2: olc prob:siyah → olc:mn:2
  - yanlış (olc:mn:1): Orada zaten kırmızı uç var. İkisi aynı vidada hep öter, bozuk bloğu sağlam sanırdın.
  - alet: ekran 0, ötüyor
  - olunca: Öttü: serbestken yol var.
- iş 3 talimatı: Uçlar yerinde duruyor. Mantara bas: ses kesilmeli.
- doğru hareket 3: bas mantar → basili
  - alet: ekran 1
- tamam: Serbestken bağlı, basınca kesik: doğru blok. Mantar basılı kaldı.

## 19. a01-f5  [Mantar]
- talimat: Mantarın teli bir sigortadan beslenecek. Ucunu F5’in çıkış diline tak.
- bilgi: Öbür ucu mantarın 1 numarasında. 2 numaradan çıkan tel düğüm kartına gidiyor, ikisini biz taktık.
- neden: Bobinler az akım çeker, 2 A yeter. Tel eksiye değerse yalnız bu sigorta atar, robot durur.
- bak: Mantara giden ve dönen tel ezilip birbirine değerse mantar çalışmaz. İkisini ayrı yatır, her taşımadan sonra yeniden dene.
- ekrandaki etiketler: F5 · F2 · F6
- doğru hareket 1: bagla mantara giden tel (a:a01) → sk:F5
  - yanlış (sk:F2): F2’den alırdın. Oranın sigortası 15 A, bu ince tele büyük: tel ezilince sigorta geç atar, tel ısınıp yanardı.
  - yanlış (sk:F3, sk:F4, sk:F6): Başka bir hattın sigortasından alırdın. O hattın sigortası atınca röle de bırakır, robot sebepsiz dururdu. Bobinlerin kendi yuvası F5, 2 A.
- tamam: Acil stop hattı F5’ten besleniyor.

## 20. a02-86  [Bobinler]
- talimat: Mantardan geçen artı düğüm kartında bölündü. Bu teli bobinin artı ucuna değdir.
- bilgi: Diyodun çizgisi hangi uçtaysa artı oraya gelir.
- neden: Bobinin artısı mantardan geçer: mantara basılınca bobin söner, program ne derse desin röle bırakır.
- ekrandaki etiketler: 85 · 86
- doğru hareket 1: bagla bobinin artı teli (b:a02r) → r1:86
  - yanlış (r1:87a): Artıyı 87a’ya bağlardın. Röle dinlenirken 87a, F1’den gelen 30 ile birleşir: mantar basılıyken de bobin devresi canlı kalırdı.
  - yanlış (r1:85): Artıyı 85’e lehimlerdin. Oradan arayüz kartına tel gidecek: BC337 açılınca 12 V bobine uğramadan toprağa akar, kart yanardı.
- tamam: Bobinin artısı mantardan geliyor.

## 21. a03-k1  [Bobinler]
- talimat: Bobinin eksisini arayüz kartında ana rölenin ucuna tak: K1−.
- bilgi: Kartı kolay gör diye yana koyduk. Robotta üst katta durur.
- neden: Program BC337’yi açınca bu uç toprağa bağlanır, röle çeker. İki koşul birden gerekir: mantar serbest ve program izin verdi.
- ekrandaki etiketler: K1− · K2−
- doğru hareket 1: bagla 85’ten gelen siyah tel (b:a03) → ak:K1-
  - yanlış (ak:K2-): Ana röleyi K2’nin anahtarına bağlardın. Program ön şarj derken ana röle çeker, bara bir anda dolar, kontak yapışabilirdi.
  - yanlış (ak:GND): Bobinin eksisini doğrudan GND’ye bağlardın. Program röleyi bırakamaz: mantar serbestken bara hep enerjili kalırdı.
  - yanlış (ak:AKU): Bobinin eksisini akü ölçümünün ucuna takardın. 12 V bobinden geçip ESP32’ye ulaşır, kartı yakardı.
- tamam: Ana röle programın elinde, mantarın gözetiminde.

## 22. a04-k2  [Bobinler]
- talimat: Düğüm kartının üçüncü teli ön şarj bobininin + vidasına gider.
- neden: Ön şarj rölesi de mantardan beslenmeli. Yoksa mantar basılıyken bara dirençten dolmaya devam ederdi.
- ekrandaki etiketler: + · −
- doğru hareket 1: bagla ön şarj bobininin kırmızı teli (b:a04) → ks:B+
  - yanlış (ks:B-): Artıyı eksi vidaya takardın. Oradan arayüz kartına tel gidecek: BC337 açılınca 12 V bobine uğramadan toprağa akar, kart yanardı.
- tamam: İki bobinin artısı da mantardan geliyor.

## 23. a05-k2  [Bobinler]
- talimat: Ön şarj bobininin eksisini K2−’ye tak.
- neden: Program iki röleyi ayrı ayrı çeker: önce ön şarj, bara dolunca ana röle.
- bak: Dört ucu bir daha oku. Kırmızı + vidasında, siyah − vidasında; ana röle K1−’de, ön şarj K2−’de.
- ekrandaki etiketler: K1− · K2−
- doğru hareket 1: bagla ön şarj bobininin siyah teli (b:a05) → ak:K2-
  - yanlış (ak:GND): Bobinin eksisini doğrudan GND’ye bağlardın. Mantar serbest kaldığı an ön şarj rölesi çeker, bara program istemeden dolardı.
  - yanlış (ak:AKU): Bobinin eksisini akü ölçümünün ucuna takardın. 12 V bobinden geçip ESP32’ye ulaşır, kartı yakardı.
- tamam: İki rölenin de anahtarı ayrı.

## 24. a06-in1  [Haber telleri]
- talimat: Düğüm kartının son teli mantarın haberini taşır. PC817 modülünün IN1 ağzına tak.
- neden: Program, mantara basıldığını buradan öğrenir. 12 V ESP32’ye değmez, haber ışıkla geçer.
- ekrandaki etiketler: IN1 · G · V1
- doğru hareket 1: bagla acil stop haber teli (b:a06p) → oc:IN1
  - yanlış (oc:G.IN1, oc:G.IN2, oc:G.V1, oc:G.V2): 12 V’u G ağzına takardın. G toprağa gidecek: siyah tel de takılınca kısa devre olur, F5 atardı.
  - yanlış (oc:IN2): İkinci girişe takardın. Orası baraya bağlanacak: bobin baradan beslenir, mantara bassan da röle bırakmazdı.
  - yanlış (oc:V1, oc:V2): 12 V’u modülün ESP32 yanına verirdin. Işık yalıtımı atlanır, 12 V doğruca ESP32’ye gider, yakardı.
- tamam: Mantarın haberi modülde.

## 25. a06-gnd  [Haber telleri]
- talimat: Aynı girişin siyah teli arayüz kartının GND deliğine gelir.
- bilgi: Öbür ucu PC817 modülünde, IN1’in yanındaki G ağzında: onu biz taktık.
- neden: Modülün içindeki LED’in akımı bu telden döner.
- ekrandaki etiketler: GND · akü ölçümü
- doğru hareket 1: bagla PC817 girişinin siyah teli (b:a06n) → ak:GND
  - yanlış (ak:AKU): LED’in eksisini akü ölçümünün ucuna takardın. ESP32’ye fazla gerilim gidebilir, mantarın haberi de gelmezdi.
- tamam: Girişin iki teli de yerinde.

## 26. g07-aku  [Haber telleri]
- talimat: Geçen dersin bantlı ucu: akü ölçümünün ince telini aç, kartta GND’nin yanındaki deliğe getir.
- bilgi: Bağlamadan önce teli uçtan uca ölç: 200k bölümünde 100 kΩ dolayı. Öbür ucu ana anahtarın ÇIKIŞ’ında.
- neden: 12 V’u teldeki 100 kΩ ile karttaki 18 kΩ birlikte düşürür. Teldeki direnç yoksa ESP32 yanar.
- bak: 100 kΩ yerine küçük bir sayı çıkarsa direnç unutulmuş ya da köprülenmiştir. Bağlama.
- ekrandaki etiketler: GND · akü ölçümü
- doğru hareket 1: bagla akü ölçümünün ince teli (b:g07) → ak:AKU
- tamam: Bütün teller yerinde.

## 27. olc-acil  [Ölç]
- talimat: Acil stop zinciri: kırmızı ucu F5’in çıkış diline değdir.
- bilgi: Mantar şimdi basılı. Son iki işte onu sen oynatacaksın.
- neden: F5’ten bobine giden yol yalnız mantardan geçmeli. Atlayan bir tel varsa mantar basılıyken de öter.
- farkli: Basılıyken ötüyorsa mantarı atlayan bir tel var: mantara giden ve mantardan dönen tele bak. Serbestken ötmüyorsa düğüm kartının vidalarını yokla.
- ekrandaki etiketler: F5 · F1
- doğru hareket 1: olc prob:kirmizi → olc:sk:F5
  - yanlış (olc:sk:F1): Burası F1, güç yolunun başı. Mantarın zinciri F5’ten başlar.
  - yanlış (olc:r1:86): Burası varış yeri, siyahın sırası. Önce F5’in çıkış diline.
  - yanlış (olc:r1:85): Burası bobinin öbür ucu. Arada 85 Ω dolayı bobin var, çoğu alet susar: zinciri kopuk sanırdın.
- iş 2 talimatı: Siyah ucu 86’da diyodun çizgili bacağına değdir. Mantar basılı: ötmemeli.
- doğru hareket 2: olc prob:siyah → olc:r1:86
  - yanlış (olc:sk:F5): Orada zaten kırmızı uç var. İkisi aynı yerde hep öter.
  - yanlış (olc:sk:F1): Burası F1, başka bir hat. Susardı: zinciri kopuk sanırdın.
  - yanlış (olc:r1:85): Burası bobinin öbür ucu. Arada 85 Ω dolayı bobin var, çoğu alet susar: zinciri kopuk sanırdın.
  - alet: ekran 1
  - olunca: Ses yok: mantar yolu kesiyor.
- iş 3 talimatı: Mantarı ok yönünde çevir, bıraksın. Ötmeli.
- doğru hareket 3: don mantar → serbest
  - alet: ekran 0, ötüyor
  - olunca: Öttü: zincir tamam.
- iş 4 talimatı: Yeniden bas. Ses kesilmeli.
- doğru hareket 4: bas mantar → basili
  - alet: ekran 1
- biz ölçtük: F5 ile ön şarjın + vidası, mantar serbest: öttü
- biz ölçtük: F5 ile ön şarjın + vidası, mantar basılı: ses yok / ekran 1
- biz ölçtük: 85 ile K1−: öttü
- biz ölçtük: Ön şarjın − vidası ile K2−: öttü
- biz ölçtük: K1− ile GND: ses yok / ekran 1
- biz ölçtük: K2− ile GND: ses yok / ekran 1
- tamam: Mantar zinciri kesiyor. Basılı bıraktık, 17. derse öyle girer.

## 28. olc-bara  [Ölç]
- talimat: Son soru: baraya röleden başka bir yol var mı? Kırmızı ucu A3 saplamasına değdir.
- neden: Artı bara eksiye değiyorsa ilk enerjide kısa devre olur. F1’e değiyorsa mantar hiçbir şeyi kesmez.
- farkli: Y3 ile kısa bir bip olup susarsa kondansatör doluyor. Ötmeye devam ediyorsa dur: artı ile eksi bir yerde değiyor. F1 ile ötüyorsa kalın tel 87 yerine 87a’da olabilir. F1 ile 86 ötüyorsa bobin mantara uğramadan besleniyor: acil stop çalışmaz.
- ekrandaki etiketler: A3 · Y3
- doğru hareket 1: olc prob:kirmizi → olc:ab:S3
  - yanlış (olc:yb:S3): Burası eksi bara, siyahın sırası. Önce A3.
  - yanlış (olc:yb:S4): Burası Y4. Aynı bara, sonuç aynı olurdu; ama biz hep akünün eksisinin geldiği Y3’te ölçeriz.
  - yanlış (olc:sk:F1): Burası varış yeri, siyahın sırası. Önce A3.
- iş 2 talimatı: Siyah ucu Y3’e değdir. Artı ile eksi: ötmemeli.
- doğru hareket 2: olc prob:siyah → olc:yb:S3
  - yanlış (olc:ab:S3): Orada zaten kırmızı uç var. İkisi aynı saplamada hep öter, kısa devre var sanırdın.
  - yanlış (olc:yb:S4): Burası Y4. Aynı bara, sonuç aynı olurdu; ama biz hep akünün eksisinin geldiği Y3’te ölçeriz.
  - yanlış (olc:sk:F1): Bunun da sırası gelecek. Önce eksi bara: Y3.
  - alet: ekran 1
  - olunca: Ses yok: artı ile eksi ayrı.
- iş 3 talimatı: Şimdi F1’in çıkış diline. Röleler dinleniyor: ötmemeli.
- doğru hareket 3: olc prob:siyah → olc:sk:F1
  - yanlış (olc:ab:S3): Orada zaten kırmızı uç var. İkisi aynı saplamada hep öter, kısa devre var sanırdın.
  - yanlış (olc:yb:S3): Y3’ü ölçtün, sustu. Şimdi F1’in çıkışı.
  - yanlış (olc:yb:S4): Burası Y4. Aynı bara, sonuç aynı olurdu; ama biz hep akünün eksisinin geldiği Y3’te ölçeriz.
  - alet: ekran 1
- biz ölçtük: A3 ile 87: öttü
- biz ölçtük: F1 çıkışı ile 86: ses yok / ekran 1
- biz ölçtük: A3 ile 86: ses yok / ekran 1
- biz ölçtük: F1 çıkışı ile Y3: ses yok / ekran 1
- biz ölçtük: F5 çıkışı ile Y3, mantar serbest: ses yok / ekran 1
- tamam: Bara eksiye de F1’e de bağlı değil. Yolu yalnız röleler açar.

## Bitiş: Elektrik vermeden önce
Röle, ön şarj ve acil stop bağlandı, hepsi elektriksiz ölçüldü. Acil stopun çalıştığını henüz bilmiyoruz: onu 17. derste gerçek gerilimle sınayacağız.
UYARI: Mantara basmak robotu gerilimsiz yapmaz, yalnız barayı keser. Akü, ana hat, kafa, çevre ve ekran hatları canlı kalır. El sokmadan önce şarj kablosunu çıkar, ana anahtarı OFF’a çevir, akü fişini ayır. DC 20’de A3 ile Y3’ü, sonra servo dağıtım kartlarının + ve − ucunu ölç: hepsi 0 olmalı.
Sıra:
- Rölenin beş ucunu soketten oku, ölçerek doğrula. Çizimdeki sıra temsili.
- Diyodu lehimlemeden önce ölç. Çizgisi 86’ya, artıya bakar.
- Barayı 87’den al, 87a’yı makaronla kapat.
- Bobinlerin artısını mantardan, eksisini arayüz kartından geçir.
- Aşağıdaki listeyi sırayla ölç. Bir satır bile tutmuyorsa 17. derse geçme.
- Mantarı basılı, ana anahtarı OFF’ta bırak. Hiçbir sigorta takılı kalmasın.
Açık duran bölüm, 17. dersten önce oku:
- Başlarken hiçbir sigorta takılı değil, anahtar OFF, mantar basılı. Önce akü fişi, sonra ana sigorta, sonra anahtar. Öbür sigortalar tek tek: anahtar OFF iken tak, sonra ON yap, öneri.
- Acil stop sınaması: mantara basınca bara 0 V’a inmeli ve orada kalmalı. Rölenin tık sesi yetmez: sayı akü gerilimine yakın kalıyorsa kontak yapışmıştır. Birkaç voltta yavaş iniyorsa kondansatör boşalıyordur, 0’ı bekle.
- Ön şarj rölesinin ilk denemesi baraya yük bağlı değilken yapılır. En çok 1 saniye çekili kalır, öneri: uzarsa taş direnç kızarır, sigorta atmaz.
- Şase kaçağı: akü ayrı, sigortalar takılı, anahtar ON. Ω’un en büyük bölümünde önce robot fişinin iki pimini, sonra A3’ü şaseyle ölç. 120 Ω’un altındaysa elektrik verilmez; 1 MΩ’un altındaysa nedeni aranır, öneri. Sonra sigortalar yine çıkarılır, anahtar OFF olur.
Parça notları:
- Röle soketinin 30 ve 87 kuyruğu 12 AWG’den ince mi: gelince bak. İnceyse o iki uca doğrudan 12 AWG’lik uç tak.
- F5 için 2 A sigorta sette yok, ayrıca alınır.
- Bobin direnci 85 Ω bir tahmin, kardeş rölenin tablosundan. Kendi rölende ölç.
- İki kalın tel F1’in tek diline ortak bir dişi uçla gelir: öneri, kutu gelince kesinleşir.
- Ön şarj kartını ve düğüm kartını da sen lehimleyeceksin: yapımları bu derslerde yok. Ön şarj rölesinin de 1N4007’si var: çizgisi bobinin + ucuna.
- PC817’nin IN2 ağzı onuncu derste baraya bağlanacak. O gün A3 ile 86’yı yeniden ölç: ötmemeli.
- Mantar ve anahtar eteğe taşınınca ikisi yeniden sınanır.
Ölçüm listesi:
- Röle 85 ile 86 (diyot takılmadan): 85 Ω dolayı, tahmin
- Röle 30 ile 87a, 30 ile 87: öter, susar
- 1N4007, kırmızı çizgisizde: 400–800, tersi 1
- Lehimli diyot, röle soketten çekili: kırmızı 85, siyah 86: 400–800, tersi 1. Ölçünce röleyi geri tak
- Mantar 1 ile 2: serbest öter, basılı susar
- F5 çıkışı ile 86, F5 çıkışı ile ön şarjın + vidası: serbest öter, basılı susar
- 85 ile K1−, ön şarjın − vidası ile K2−: öter
- K1− ile GND, K2− ile GND: ses yok
- A3 ile Y3: ses yok
- A3 ile F1 çıkışı: ses yok
- F1 çıkışı ile 86, A3 ile 86: ses yok
- Mantar serbest: F1 ile Y3, F5 ile Y3: ses yok
- Akü ölçümünün teli uçtan uca, 200k: 100 kΩ dolayı
- A3 ile şase: ses yok, ekranda 1

Terimler:
- AWG: Telin kalınlık numarası. Küçüldükçe tel kalınlaşır: 12 AWG, 22 AWG’den kalındır.
- sigorta: İçinde ince bir tel olan parça. Akım fazla olursa o tel erir, yolu keser.
- saplama: Üstüne halka geçirilen vidalı çubuk. Somunla sıkılır.
- saplamaya: Üstüne halka geçirilen vidalı çubuk. Somunla sıkılır.
- bara: Akımı birçok kabloya dağıtan kalın metal parça.
- barada: Akımı birçok kabloya dağıtan kalın metal parça.
- barasının: Akımı birçok kabloya dağıtan kalın metal parça.
- kısa devre: Akımın yolunu kestirip geçmesi. Tel ya da kart yanar.
- canlı: Üstünde gerilim var.
- ölü: Üstünde gerilim yok. Ölçmeden ölü sayma.
- toprak: Bütün eksilerin birleştiği nokta, kartlarda GND. Şase toprak değildir.
- toprağa: Bütün eksilerin birleştiği nokta, kartlarda GND. Şase toprak değildir.
- GND: Toprak: bütün eksilerin birleştiği nokta. Şase değildir.
- kondansatör: İçinde elektrik biriktiren parça. Güç kesilince bir süre dolu kalabilir.
- yaylı pul: Somunun altındaki yarık halka. Ezilince somunun gevşemesini zorlaştırır.
- arayüz kartı: 6. derste lehimlediğin kart. Güç katı ile ESP32’nin arasında durur.
- anahtarlı bara: Rölenin bağlayıp kestiği 12 V barası. Ana anahtarla karıştırma.
- düğüm kartı: Mantardan gelen artıyı üç yere bölen küçük kart.
- XT60: Sarı, kalın akım fişi. Yanlış yöne girmez.
- pabuç: Telin ucuna basılan metal halka.
- makaron: Isıtınca daralan plastik boru. Lehimi örter.
- makaronu: Isıtınca daralan plastik boru. Lehimi örter.
- kutup: Akünün artı ya da eksi ucu.
- kutbu: Akünün artı ya da eksi ucu.
- şase: Robotun metal iskeleti.
- şaseye: Robotun metal iskeleti.
- köprü: Birkaç ucu birleştiren kısa tel.
- dişi: Metali içeride kalan fiş ya da uç. Eşi içine girer.
- M10: Vidanın çapı: 10 mm. M5’in çapı 5 mm.
- yıldız: Bütün eksi tellerin tek noktada buluşması.
- röle: Elektrikle çalışan anahtar. Bobini beslenince içindeki kontak yer değiştirir.
- rölenin: Elektrikle çalışan anahtar. Bobini beslenince içindeki kontak yer değiştirir.
- röleyi: Elektrikle çalışan anahtar. Bobini beslenince içindeki kontak yer değiştirir.
- bobin: Rölenin içindeki sarılı tel. Akım geçince mıknatıs olur, kontağı çeker.
- bobinin: Rölenin içindeki sarılı tel. Akım geçince mıknatıs olur, kontağı çeker.
- kontak: Rölenin içinde kapanıp açılan metal. Kalın akım buradan geçer.
- mantar: Kırmızı acil stop düğmesi. Basınca kilitlenir, çevirince bırakır.
- mantarın: Kırmızı acil stop düğmesi. Basınca kilitlenir, çevirince bırakır.
- diyot: Akımı çizgisiz uçtan çizgili uca geçiren parça. Bobinde çizgi artıya bakar.
- diyodun: Akımı çizgisiz uçtan çizgili uca geçiren parça. Bobinde çizgi artıya bakar.
- BC337: Arayüz kartındaki küçük transistör. Program onu açınca bobinin eksisi toprağa bağlanır.
- PC817: Haberi ışıkla geçiren parça. Böylece 12 V, ESP32’ye değmez.
