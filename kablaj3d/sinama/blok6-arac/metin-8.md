# Ders 8: Ana hat ve şarj
Akünün akımını robota taşıyan yolu kurarsın: ana sigorta, ana anahtar, sigorta kutusu, şarj girişi. Robota hiç elektrik gelmez. En sonda gelen akü ise canlıdır, önünde sigorta yok.
Önce: Alt kat kurulurken yapılır. Kalın tel lehimi ve pabuç için önce 2. ve 6. ders.


## 1. yuva  [Tanış]
- talimat: Ana sigortanın yuvasını seç: kuyruğu doğru kalınlıkta olanı tut, yerine koy.
- bilgi: Bu dersin hiçbir yerinde robota elektrik gelmez. Akü en sonda gelir ve ayrı durur, fişi robota ilk kez 17. derste takılır.
- neden: Robotun bütün akımı bu yuvadan geçer. İnce kuyruk, 30 A sigorta atmadan ısınıp erir.
- bak: Yuvada en az 30 A, kuyruğunda 12 AWG yazıyor mu? Yazmıyorsa satıcıya sor, tahminle kullanma.
- ekrandaki etiketler: yuvanın yeri
- doğru hareket 1: koy Kalın kuyruklu yuva → yer:sy
  - yanlış (İnce kuyruklu yuva): İnce kuyruklu yuvayı koyardın. 30 A sigorta sağlam dururken kuyruk kızarır, yangın çıkarabilirdi.
- tamam: Kalın tel, kalın kuyruk.

## 2. sigorta-cikar  [Tanış]
- talimat: Yuvayı içinde 30 A sigortayla koyduk. Sigortadan tut, yukarı çek.
- neden: Yuva boşken aküden gelen artı buradan öteye geçemez. Biri aküyü yanlışlıkla taksa yalnız bu yuvaya kadar olan tel canlanır.
- bak: Sigortayı poşetine koy, üstüne “17. ders” yaz.
- doğru hareket 1: cek yeşil 30 A sigorta → cikti
- tamam: Yuva boş. Sigorta 17. derste takılacak.

## 3. makaron  [Ana sigorta]
- talimat: Lehimden önce makaronu telin üstüne geçir. Sonra geçiremezsin.
- neden: Lehimlenince ucun önü kapanır. Makaron unutulursa artı kabı çıplak kalır, yanındaki eksiye değince kısa devre olur.
- doğru hareket 1: koy makaron → mk:g02
- tamam: Makaron telin üstünde, geride bekliyor.

## 4. g02-arti  [Ana sigorta]
- talimat: Kırmızı teli robot fişinin artı kabına sok.
- bilgi: Fişin gövdesinde + ve − yazar. Robot tarafına erkek fiş gelir: akü de şarj kablosu da takılı değilken pimleri ölüdür.
- neden: Kutup bir kez burada ters olursa sonraki her şey ters olur.
- bak: Gerçek fişte yazıyı büyüteçle oku. Artı, gövdenin düz kenarındadır.
- ekrandaki etiketler: + · −
- doğru hareket 1: bagla kırmızı kalın tel (a:g02) → xr:+
  - yanlış (xr:-): Kırmızı teli eksi kabına sokardın. Akü takılınca bütün kartlar ters beslenir, yanardı.
- tamam: Kırmızı tel artı kabında.

## 5. g02-lehim  [Ana sigorta]
- talimat: Havyanın ucunu dolu kaba değdir, basılı tut. Kap da tel de ısınsın.
- bilgi: Lehimlerken boştaki bir eş fişi ağzına tak, pimler kaymaz: öneri. Aküye bağlı fişi asla takma.
- neden: Kalın tel ısıyı çeker. Kap ısınmadan verilen lehim dışarıda top olur, tel ilk sarsıntıda çıkar.
- bak: Soğuyunca teli çek. Kap içinde oynuyorsa yeniden ısıt.
- doğru hareket 1: isitbakir alet:havya → bir:xr:+
  - yanlış (bir:xr:-): Boş eksi kabını ısıtırdın. Artı tel lehimsiz kalır, plastik yumuşayıp pim kayardı.
- iş 2 talimatı: Şimdi lehim telini kaba değdir. Kap dolana kadar basılı tut.
- doğru hareket 2: lehim alet:lehimteli → bir:xr:+
  - yanlış (bir:xr:-): Lehimi boş eksi kabına verirdin. Kap siyah tel gelmeden dolar, artı tel lehimsiz kalırdı.
- tamam: Kap doldu. Makaronu üstüne sürüp büzdük.

## 6. g02-yuva  [Ana sigorta]
- talimat: Telin öbür ucunu ana sigorta yuvasının fişe yakın kuyruğuna değdir.
- bilgi: Bundan sonraki lehimleri ve makaronları biz yaptık. Gerçekte her birini sen aynı böyle yapacaksın.
- neden: Akünün artısı ilk iş olarak sigortaya girer. Sigortadan önce başka hiçbir tel ayrılmaz.
- doğru hareket 1: bagla kırmızı kalın tel (b:g02) → sy:a
  - yanlış (sy:b): Bu kuyruk anahtara gidecek. Yuva yönsüzdür, çalışırdı; ama tel dolanır, sigortasız kalan parça uzardı.
- tamam: Fişin artısı sigorta yuvasında.

## 7. yakin  [Ana sigorta]
- talimat: Hangi tel kısa kalmak zorunda? 150 mm’lik şeridi onun yanına koy.
- bilgi: Bu sınır bizim önerimiz: akünün artı kutbundan bu yuvaya kadar bütün boy. Kesmeden önce gerçek parçalarla ölç, sayıyı buradan alma. Sığmıyorsa kesme, önce ekibe sor.
- neden: Sigortadan önceki teli ana sigorta koruyamaz. O tel ezilip eksiye değerse akım aküden doğruca akar.
- ekrandaki etiketler: sigortadan önce · sigortadan sonra
- doğru hareket 1: koy 150 mm’lik şerit → ar:once
  - yanlış (ar:sonra): Bu tel sigortadan sonra, 30 A onu korur. Şeridi buraya koysaydın korumasız tel uzun kalır, ezilince alev alırdı.
- tamam: Sigortadan önceki tel kısa kalır.

## 8. kutu  [Ana anahtar]
- talimat: Anahtarı yalıtkan kutusunun deliğine oturt. Kolu öbür yanda kalır, saplamaları sana bakar.
- bilgi: Anahtar ile acil stop şimdilik gövdenin dışında durur. Kendi yerlerine montajın son derslerinde geçerler.
- neden: İki saplama çıplak metaldir. Üstlerine düşen bir tornavida OFF’taki robota elektrik verirdi.
- bak: Anahtarın gövdesini ölç: çizimde 50 mm, satıcıda 58 mm yazıyor. Kutunun deliğini ona göre aç.
- doğru hareket 1: koy ana anahtar → yer:sw
- tamam: Anahtar kutusunda, kolu OFF’ta.

## 9. kadran-ses8  [Ana anahtar]
- talimat: Anahtarı bağlamadan önce deneyeceğiz. Düğmeyi ses bölümüne çevir.
- neden: Bozuk bir anahtar kabloların altında zor bulunur.
- doğru hareket 1: cevir kadran → ses
- tamam: Ekranda 1: uçlar boşta.

## 10. olc-anahtar  [Ana anahtar]
- talimat: Kırmızı ucu soldaki saplamaya değdir. Ona GİRİŞ diyeceğiz.
- bilgi: Anahtarın üstünde giriş, çıkış yazmaz. İki saplama aynıdır, adını biz koyup kutuya yazarız.
- neden: OFF gerçekten kesiyor mu, bilmeden aküye bağlanmaz.
- farkli: OFF’ta da ötüyorsa anahtar bozuk, kullanma. ON’da ötmüyorsa kol tam dönmemiştir.
- ekrandaki etiketler: GİRİŞ · ÇIKIŞ
- doğru hareket 1: olc prob:kirmizi → olc:sw:GIRIS
  - yanlış (olc:sw:CIKIS): Burası sağdaki, ÇIKIŞ diyeceğimiz saplama. Uçlar ters olurdu, sonraki yazılar tutmazdı.
- iş 2 talimatı: Siyah ucu öbür saplamaya değdir. Kol OFF’ta: ötmemeli.
- doğru hareket 2: olc prob:siyah → olc:sw:CIKIS
  - yanlış (olc:sw:GIRIS): Orada zaten kırmızı uç var. İkisi aynı saplamada hep öter, anahtarı OFF’ta kesmiyor sanırdın.
  - alet: ekran 1
  - olunca: Ses yok: OFF yolu kesiyor.
- iş 3 talimatı: Uçlar yerinde duruyor, öbür yana geçtik. Kolu ON’a çevir: ötmeli.
- doğru hareket 3: don kol → acik
  - alet: ekran 0, ötüyor
  - olunca: Öttü: ON yolu bağlıyor.
- iş 4 talimatı: Kolu OFF’a geri çevir. Ses kesilmeli.
- doğru hareket 4: don kol → kapali
  - alet: ekran 1
- tamam: OFF’ta sustu, ON’da öttü. Kol yine OFF’ta, ölçüm dışında hep orada durur.

## 11. pabuc-sec  [Ana anahtar]
- talimat: Tele basmadan önce halkayı saplamada dene. Geçecek olanı tut, GİRİŞ saplamasına geçir.
- neden: Halkanın bütün yüzü saplamanın tabanına oturmalı. Akım oradan geçer.
- bak: Saplamayı kumpasla ölç. 10 mm’den biraz inceyse 3/8 inçtir, M10 halka ona da uyar. 8 mm çıkarsa M8 halka gerekir.
- ekrandaki etiketler: GİRİŞ
- doğru hareket 1: koy geniş delikli pabuç → sp:GIRIS
  - yanlış (dar delikli pabuç): Bu halkanın deliği 5 mm, saplama 10 mm. Delip büyütseydin halkanın kenarı incecik kalır, 30 A’de kızarırdı.
- tamam: M10 halka oturdu. Kalın tele sarı, 16 AWG tele mavi kovanlısı basılır. Akü ölçümünde mavi kovana 100 kΩ direncin bacağı girer: plastiğini çıkar, sık, lehimle.

## 12. g03-giris  [Ana anahtar]
- talimat: Sigortadan gelen kalın teli GİRİŞ saplamasına geçir.
- bilgi: Pabucu biz bastık. Telin öbür ucu sigorta yuvasında.
- neden: GİRİŞ akü tarafıdır. Akü takılıyken kol OFF’ta da olsa bu saplama gerilimlidir.
- ekrandaki etiketler: GİRİŞ · ÇIKIŞ
- doğru hareket 1: bagla sigortadan gelen kalın tel (b:g03) → sw:GIRIS
  - yanlış (sw:CIKIS): Teli ÇIKIŞ’a geçirirdin. Kutuya giden tel de oraya gelecek: ikisi aynı saplamada olunca OFF hiçbir şeyi kesmezdi.
- tamam: Akü tarafı GİRİŞ’te.

## 13. g04-cikis  [Ana anahtar]
- talimat: Sigorta kutusuna giden kalın teli ÇIKIŞ saplamasına geçir.
- neden: Kol OFF’a dönünce ÇIKIŞ’ın arkasındaki her şey ölür. Robotun bütün hatları buradan sonra ayrılır.
- ekrandaki etiketler: GİRİŞ · ÇIKIŞ
- doğru hareket 1: bagla kutuya giden kalın tel (a:g04) → sw:CIKIS
  - yanlış (sw:GIRIS): Teli GİRİŞ’e geçirirdin. Akım anahtara hiç uğramaz, kol OFF’tayken de robot enerjili kalırdı.
- tamam: Robot tarafı ÇIKIŞ’ta.

## 14. g07-cikis  [Ana anahtar]
- talimat: Akü ölçümünün ince teli de ÇIKIŞ’a, kalın halkanın üstüne gelir.
- bilgi: Telin saplama yanında 100 kΩ direnç var. Bantlı ucu dokuzuncu derste arayüz kartına gider.
- neden: Program akünün gerilimini bu telden okur. Direnç 12 V’u karttaki dirençle birlikte düşürür; o olmazsa ESP32 yanar.
- bak: Direnci ölç: saplama ile bantlı uç arası, 200k bölümünde 100 kΩ dolayı. Başka bir sayı çıkarsa bu teli karta bağlama.
- ekrandaki etiketler: GİRİŞ · ÇIKIŞ
- doğru hareket 1: bagla akü ölçümünün ince teli (a:g07) → sw:CIKIS
  - yanlış (sw:GIRIS): İnce teli GİRİŞ’e geçirirdin. Kol OFF’tayken de canlı kalır, elektriksiz duran ESP32’ye gerilim giderdi.
- tamam: ÇIKIŞ’ta iki halka: altta kalın, üstte ince.

## 15. sw-somun  [Ana anahtar]
- talimat: Somun anahtarını GİRİŞ somununa oturt, saat yönünde çevir.
- bilgi: Somunları elle biz taktık. Yalnız ana anahtarın paketinden çıkan somunu kullan.
- neden: Gevşek halka 30 A’de ısınır, kutuyu eritir. Çok sıkarsan saplama gövdesinden kopar.
- bak: Kaç Nm sıkılacağını bulamadık. Ölçün şu: halka elle dönmüyorsa yeter. Saplama somunla dönmeye başlarsa hemen dur.
- ekrandaki etiketler: GİRİŞ · ÇIKIŞ
- doğru hareket 1: sik alet:anahtar → somun:sw:GIRIS
  - yanlış (somun:sw:CIKIS): Bu ÇIKIŞ somunu, sırası gelecek. Önce akü tarafındaki GİRİŞ somununu sık.
- iş 2 talimatı: Şimdi ÇIKIŞ somununu sık. Altında iki halka var.
- doğru hareket 2: sik alet:anahtar → somun:sw:CIKIS
  - yanlış (somun:sw:GIRIS): GİRİŞ sıkıldı. Bir daha zorlarsan saplama gövdesinden kopabilir.
- tamam: İki somun da sıkı.

## 16. kapak  [Ana anahtar]
- talimat: Derin kapağı kutuya kapat. Teller yandaki çentiklerden çıkar.
- neden: Akü takılıyken GİRİŞ kol OFF’ta da gerilimlidir. İki saplamaya birden değen metal anahtarı atlar, robot OFF’tayken çalışır.
- bak: Kapağı bantla değil vidayla tut. Bant ısınınca gevşer, saplama açığa çıkar.
- doğru hareket 1: koy derin kapak → yer:kapak
- tamam: Çıplak saplama kalmadı.

## 17. olc-giris  [Sigorta kutusu]
- talimat: Altı giriş kutunun içinde birleşik mi? Kırmızı ucu F1’in giriş diline değdir.
- bilgi: Kutunun giriş yanı sana bakıyor, çıkışlar arkada. Gelen kutuda bir yanın dilleri birbiriyle ötüyorsa giriş odur; iki yan da susuyorsa girişi sen seç, yaz.
- neden: Elimizdeki belgelerde bu yazmıyor. Birleşik değilse yalnız F1 beslenir, öbür beş hat elektriksiz kalır.
- farkli: Senin kutunda ötebilir. O zaman girişler içeride birleşiktir, köprüyü hiç takma.
- ekrandaki etiketler: F1 giriş · F2 · F6
- doğru hareket 1: olc prob:kirmizi → olc:sk:G.F1
  - yanlış (olc:sk:G.F2): Burası F2, siyah ucun yeri. Önce kırmızıyı en sağdaki F1’e değdir.
  - yanlış (olc:sk:G.F3): Burası F3. Kırmızı uç en sağdaki F1’de duracak, siyah sırayla gezecek.
  - yanlış (olc:sk:G.F6): Burası F6, öbür uç. Kırmızı uç en sağdaki F1’de duracak.
- iş 2 talimatı: Siyah ucu yanındaki F2’nin giriş diline değdir. Tahmin et: ötecek mi?
- doğru hareket 2: olc prob:siyah → olc:sk:G.F2
  - yanlış (olc:sk:G.F1): Orada zaten kırmızı uç var. İkisi aynı dilde hep öter, girişleri birleşik sanırdın.
  - yanlış (olc:sk:G.F3): Burası F3. Ölçseydin yine susardı, ama sırayla gidelim: şimdi F2.
  - yanlış (olc:sk:G.F6): Burası F6, öbür uç. Onu biz ölçeceğiz, sen F2’ye değdir.
  - alet: ekran 1
- biz ölçtük: F1 girişi ile F6 girişi: ses yok / ekran 1
- biz ölçtük: F1 çıkışı ile F6 çıkışı: ses yok / ekran 1
- biz ölçtük: F1 girişi ile F1 çıkışı, sigorta yokken: ses yok / ekran 1
- tamam: Ses yok: bu kutuda girişler ayrı, köprü gerekecek.

## 18. kopru  [Sigorta kutusu]
- talimat: Köprüyü bir dil sırasına it: altı hat aküden beslensin, ama sigortalar ayrı kalsın.
- bilgi: 12 AWG telden, altı dişi uçlu. Hazırını bulamadık, sen yapacaksın: öneri.
- neden: Köprü girişte durursa her hat yine kendi sigortasından geçer.
- ekrandaki etiketler: girişler · çıkışlar
- doğru hareket 1: koy giriş köprüsü → yer:girisler
  - yanlış (yer:cikislar): Çıkışları birleştirirdin. Bütün hatlar F1’in 20 A’lik sigortasından beslenir, 2 A’lik ince tel korumasız kalıp yanardı.
- tamam: Altı giriş birleşti, altı çıkış ayrı.

## 19. g04-kutu  [Sigorta kutusu]
- talimat: Anahtardan gelen kalın teli kutunun girişine tak. Köprünün F1 ucunun sırtında boş bir dil var.
- bilgi: Sarı dişi uç 6,4 mm’lik dile sürtünerek geçer. Taktıktan sonra hafifçe çek: çıkmamalı.
- neden: Akım önce sigortaya, sonra robota gitmeli. Ters yandan girerse sigorta yolun dışında kalır.
- bak: Köprüsüz bir kutu geldiyse tel doğruca ortak girişe takılır.
- ekrandaki etiketler: F1 giriş · F1 çıkış
- doğru hareket 1: bagla kutuya giden kalın tel (b:g04) → sk:G.F1
  - yanlış (sk:F1, sk:F2, sk:F3, sk:F4, sk:F5, sk:F6): Çıkış diline takardın. O hat kendi sigortasına uğramadan beslenir: ince tel eksiye değince önünde yalnız 30 A’lik ana sigorta kalır, tel ondan önce yanardı.
  - yanlış (sk:G.F2, sk:G.F3, sk:G.F4, sk:G.F5, sk:G.F6): Bu da giriş, köprüyle hepsi bir. Ama bu dilde köprünün ucu var, ikinci uç tutmaz. Boş dil F1’in sırtında.
- tamam: Anahtar kutuyu besliyor. Altı çıkış daha boş.

## 20. g05-yildiz  [Yıldız ve şarj]
- talimat: Fişin siyah telini yıldız barasında Y3 saplamasına geçir.
- bilgi: Fişin eksi kabını biz lehimledik. Y3 baranın ortasıdır, halka M5.
- neden: Bütün eksi teller tek yerde buluşur. Ortadan girince akım iki yana kısa yoldan dağılır.
- ekrandaki etiketler: Y3 · şase
- doğru hareket 1: bagla siyah kalın tel (b:g05) → yb:S3
  - yanlış (yb:S1, yb:S2, yb:S4, yb:S5): Akünün eksisini baranın yanına takardın. Ortadan girmezse bir yandaki parçalar uzun yoldan döner, köprüler fazla akım taşırdı. Kayıtta yeri Y3.
  - yanlış (sas:vida): Akünün eksisini şaseye bağlardın. Soyulan her artı tel iskelete değince kısa devre olurdu. Şase iki kutba da bağlanmaz.
- tamam: Akünün eksisi yıldızda. Şaseye bağlı değil.

## 21. panel-arti  [Yıldız ve şarj]
- talimat: Şarj girişinin arkasındasın. Kırmızı teli + kabına sok.
- bilgi: Bu tel 16 AWG, kendi küçük sigortası var: 7,5 A. Yuvası şimdi boş.
- neden: Şarj aleti buraya dışarıdan takılır. Kutup burada ters olursa akü ters şarj görür.
- bak: Girişin dışa bakan yanı dişi olmalı. Listede erkek yazıyor: gelen erkekse takma, pimleri açıkta canlı kalır.
- ekrandaki etiketler: + · −
- doğru hareket 1: bagla şarj girişinin kırmızı teli (b:g06p) → pn:+
  - yanlış (pn:-): Kırmızıyı eksi kabına sokardın. Şarj aleti aküye ters bağlanır, akü ya da alet bozulurdu.
- tamam: Şarjın artısı kendi sigortasından geçiyor.

## 22. g06-yildiz  [Yıldız ve şarj]
- talimat: Şarjın siyah teli de Y3’e, kalın halkanın üstüne gelir.
- neden: Şarj akımı da akünün eksisine aynı noktadan döner. Kalın halka altta kalır.
- ekrandaki etiketler: Y3
- doğru hareket 1: bagla şarj girişinin siyah teli (b:g06n) → yb:S3
  - yanlış (yb:S1, yb:S2, yb:S4, yb:S5): Şarjın eksisini başka saplamaya takardın. Çalışırdı, ama kayıtta akünün eksisiyle yan yana durur: Y3. Arayan orada bulsun.
  - yanlış (sas:vida): Şarjın eksisini şaseye bağlardın. Şaseden aküye yol yok: şarj başlamaz, aletin eksisi iskelete çıkardı.
- tamam: Y3’te iki halka var.

## 23. yb-somun  [Yıldız ve şarj]
- talimat: Y3 somununu sık.
- bilgi: Yaylı pul ezilip düzleşince yeter.
- neden: Eksi yol gevşerse kartlar bir açılır bir kapanır. Arızası en zor bulunan yer burasıdır.
- doğru hareket 1: sik alet:anahtar → somun:yb:S3
- tamam: Y3 sıkı.

## 24. ilk-sarj  [Yıldız ve şarj]
- talimat: Şarj telinin anahtar ucu bugün bağlanmaz, biz bantladık. “İLK ŞARJ” etiketini üstüne koy.
- bilgi: Yeri GİRİŞ saplaması. İlk şarj günü akü fişi ayrılır, GİRİŞ’in ölü olduğu ölçülür, uç ondan sonra bağlanır. Sırası bitiş kartında.
- neden: Bağlansa boş yuvanın bir yanı anahtar OFF’ta da canlı olurdu. Ölçülmemiş bir uç canlı bırakılmaz.
- bak: Şarj ederken ana sigorta ve akü fişi takılı, anahtar OFF, bilgisayarın USB kablosu çıkık olur. Program LiFePO4, 4 hücre. Başından ayrılma.
- doğru hareket 1: koy İLK ŞARJ etiketi → is:g06
- tamam: Bantlı, etiketli, sigortasız: şarj teli ölü.

## 25. olc-arti  [Ölç]
- talimat: Artı yol: kırmızı ucu robot fişinin + pimine değdir.
- bilgi: Bip yalnız yol olduğunu gösterir, ekin 30 A’i taşıyacağını göstermez. Her lehimi çekerek, her somunu elinle yokla.
- neden: Tek soru: artı, gitmemesi gereken bir yere değiyor mu? Şaseye değen ilk tel sigorta attırmaz, sessiz kalır; ikincisi kısa devre yapar.
- farkli: Eksi ya da şase ötüyorsa dur, aküyü yaklaştırma. Son lehimin makaronuna ve tellerin ezilen yerine bak.
- ekrandaki etiketler: + · − · fiş yanı · şase
- doğru hareket 1: olc prob:kirmizi → olc:xr:+
  - yanlış (olc:xr:-): Burası eksi pimi. Buradan başlasaydın artı yolu denenmemiş kalırdı.
  - yanlış (olc:sy:a): Burası varış yeri, siyahın sırası. Önce fişin + pimine.
  - yanlış (olc:sy:b): Burası yuvanın anahtar yanı. Sigorta takılı değil, susardı: teli kopuk sanırdın.
  - yanlış (olc:sas:vida): Şaseden başlardın. Artı yolu ölçülmemiş kalırdı, önce fişin + pimine.
- iş 2 talimatı: Siyah ucu sigorta yuvasında fişe yakın metale değdir. Ötmeli.
- doğru hareket 2: olc prob:siyah → olc:sy:a
  - yanlış (olc:xr:+): Orada zaten kırmızı uç var. İkisi aynı yere değerse hep öter, yolu sağlam sanırdın.
  - yanlış (olc:xr:-): Burası − pimi, artıyla arası susmalı. Şimdi sıra mavi halkadaki yerde.
  - yanlış (olc:sy:b): Burası yuvanın anahtar yanı. Sigorta takılı değil, susardı: teli kopuk sanırdın.
  - yanlış (olc:sas:vida): Burası şase, artıyla arası susmalı. Şimdi sıra mavi halkadaki yerde.
  - alet: ekran 0, ötüyor
  - olunca: Öttü: yol var.
- iş 3 talimatı: Şimdi yanındaki − pimine. Ötmemeli.
- doğru hareket 3: olc prob:siyah → olc:xr:-
  - yanlış (olc:xr:+): Orada zaten kırmızı uç var. İkisi aynı yere değerse hep öter, yolu sağlam sanırdın.
  - yanlış (olc:sy:a): Yuvayı ölçtün, öttü. Şimdi ötmemesi gereken yerlere bakıyoruz.
  - yanlış (olc:sy:b): Burası yuvanın anahtar yanı. Sigorta takılı değil, susardı: teli kopuk sanırdın.
  - yanlış (olc:sas:vida): Burası şase, artıyla arası susmalı. Şimdi sıra mavi halkadaki yerde.
  - alet: ekran 1
  - olunca: Ses yok: artı ile eksi ayrı.
- iş 4 talimatı: Son olarak şasenin vidasına. Ötmemeli.
- doğru hareket 4: olc prob:siyah → olc:sas:vida
  - yanlış (olc:xr:+): Orada zaten kırmızı uç var. İkisi aynı yere değerse hep öter, yolu sağlam sanırdın.
  - yanlış (olc:xr:-): Burası − pimi, artıyla arası susmalı. Şimdi sıra mavi halkadaki yerde.
  - yanlış (olc:sy:a): Yuvayı ölçtün, öttü. Şimdi ötmemesi gereken yerlere bakıyoruz.
  - yanlış (olc:sy:b): Burası yuvanın anahtar yanı. Sigorta takılı değil, susardı: teli kopuk sanırdın.
  - alet: ekran 1
- tamam: Artı yalnız sigortaya gidiyor. Eksiye de şaseye de değmiyor.

## 26. olc-eksi  [Ölç]
- talimat: Eksi yol: kırmızı ucu fişin − pimine değdir.
- neden: Eksi kopuksa akım başka yol arar, sinyal tellerinden geçer.
- bak: Şasede yalnız sese güvenme. Ω’un en büyük bölümünde de ölç: 1 yazmalı, bir sayı çıkarsa kaçak var. İğnelerin metaline parmağın değmesin.
- farkli: Şase ötüyorsa yıldız barasının ayağına ve siyah tellerin geçtiği köşelere bak.
- ekrandaki etiketler: + · − · şase
- doğru hareket 1: olc prob:kirmizi → olc:xr:-
  - yanlış (olc:xr:+): Burası artı pimi, onu ölçtük. Eksi yolu denenmemiş kalırdı.
  - yanlış (olc:yb:S3): Burası varış yeri, siyahın sırası. Önce fişin − pimine.
  - yanlış (olc:yb:S2): Burası Y2. Aynı bara, yine öterdi; ama akünün eksisi Y3’e gelir, hep orada ölçeriz.
  - yanlış (olc:sas:vida): Şaseden başlardın. Eksi yolu ölçülmemiş kalırdı, önce fişin − pimine.
- iş 2 talimatı: Siyah ucu Y3 saplamasının tepesine değdir. Ötmeli.
- doğru hareket 2: olc prob:siyah → olc:yb:S3
  - yanlış (olc:xr:+): Artı ile eksiyi az önce ölçtük. Şimdi eksi yolun öbür ucuna.
  - yanlış (olc:xr:-): Orada zaten kırmızı uç var. İkisi aynı yere değerse hep öter.
  - yanlış (olc:yb:S2): Burası Y2. Aynı bara, yine öterdi; ama akünün eksisi Y3’e gelir, hep orada ölçeriz.
  - yanlış (olc:sas:vida): Bunun da sırası gelecek. Önce ötmesi gereken yer: Y3.
  - alet: ekran 0, ötüyor
  - olunca: Öttü: eksi yol yıldıza varıyor.
- iş 3 talimatı: Şimdi şasenin vidasına. Ötmemeli.
- doğru hareket 3: olc prob:siyah → olc:sas:vida
  - yanlış (olc:xr:+): Artı ile eksiyi az önce ölçtük. Şimdi eksi yolun öbür ucuna.
  - yanlış (olc:xr:-): Orada zaten kırmızı uç var. İkisi aynı yere değerse hep öter.
  - yanlış (olc:yb:S3): Y3’ü ölçtün, öttü. Şimdi ötmemesi gereken yere bakıyoruz: şase.
  - yanlış (olc:yb:S2): Burası Y2. Aynı bara, yine öterdi; ama akünün eksisi Y3’e gelir, hep orada ölçeriz.
  - alet: ekran 1
- biz ölçtük: Y3 ile şarj girişinin eksisi: öttü
- biz ölçtük: Y3 ile Y1: öttü
- biz ölçtük: Şarj yuvası ile şarj girişinin artısı: öttü
- biz ölçtük: Şarj girişinin artısı ile eksisi: ses yok / ekran 1
- tamam: Eksi yıldıza varıyor, şaseye değmiyor.

## 27. olc-yol  [Ölç]
- talimat: Sigortadan kutuya giden yol: kırmızı ucu yuvanın anahtara yakın metaline değdir.
- neden: Bu yolda bir lehim, iki pabuç, iki somun, bir dişi uç ve anahtar var. Biri kopuksa kol ON’dayken de susar.
- farkli: ON’da ötmüyorsa somunları ve dişi ucu yokla. OFF’ta ötüyorsa iki kalın tel aynı saplamada ya da anahtar bozuk.
- ekrandaki etiketler: fiş yanı · anahtar yanı
- doğru hareket 1: olc prob:kirmizi → olc:sy:b
  - yanlış (olc:sy:a): Burası fiş yanı, ölçtük. Yuva boş olduğu için yol buradan kutuya varmaz, susardı.
  - yanlış (olc:sk:G.F1): Burası varış yeri, siyahın sırası. Önce yuvanın anahtar yanına.
  - yanlış (olc:sk:F1): Burası çıkış dili. F1 sigortası takılı değil, ON’da da susardı.
- iş 2 talimatı: Siyah ucu kutuda F1’in giriş diline değdir. Kol OFF’ta: ötmemeli.
- doğru hareket 2: olc prob:siyah → olc:sk:G.F1
  - yanlış (olc:sy:a): Burası yuvanın öbür yanı. Sigorta yok, susardı; kutuya giden yol denenmezdi.
  - yanlış (olc:sy:b): Orada zaten kırmızı uç var. İkisi aynı yere değerse hep öter.
  - yanlış (olc:sk:F1): Burası çıkış dili. F1 sigortası takılı değil, ON’da da susardı.
  - alet: ekran 1
  - olunca: Ses yok: OFF kutuyu kesiyor.
- iş 3 talimatı: Kolu ON’a çevir. Ötmeli.
- doğru hareket 3: don kol → acik
  - alet: ekran 0, ötüyor
  - olunca: Öttü: sigortadan kutuya yol var.
- iş 4 talimatı: Kolu OFF’a geri çevir. Akü takılana kadar orada kalacak.
- doğru hareket 4: don kol → kapali
  - alet: ekran 1
- biz ölçtük: Sigorta yuvasının iki yanı: ses yok / ekran 1
- biz ölçtük: Şarj sigortası yuvasının iki yanı: ses yok / ekran 1
- biz ölçtük: F1 girişi ile Y3, kol ON: ses yok / ekran 1
- biz ölçtük: F1 girişi ile şase, kol ON: ses yok / ekran 1
- biz ölçtük: F1 girişi ile F6 girişi, köprüden sonra: öttü
- biz ölçtük: F1 çıkışı ile F6 çıkışı, köprüden sonra: ses yok / ekran 1
- tamam: Yol yalnız ON’da bağlanıyor. Kol OFF’ta kaldı.

## 28. aku-fis  [Akü]
- talimat: Aküyü getirdik. Tellerine lehimlenecek fişi seç: metali içeride kalanı al.
- bilgi: Telleri fişe akü bağlı değilken lehimleriz. Sırayı bozma: önce fiş, en son kutuplar.
- neden: Bu uç hep canlı olacak, sigortadan da önce. Pimleri açıkta kalırsa cebindeki anahtar bile kısa devre yapar.
- bak: Yüzüğünü ve metal saatini çıkar. Somun anahtarının sapını bantla: öneri.
- ekrandaki etiketler: akü telinin ucu
- doğru hareket 1: koy Birinci fiş → yer:xa
  - yanlış (İkinci fiş): Pimleri açık olan fişi seçerdin. Akü ucu hep canlıdır: iki pime bir metal değse akü sigortasız kısa devre olurdu.
- tamam: Dişi fiş akünün. Telleri lehimleyip örttük.

## 29. aku-arti  [Akü]
- talimat: Kırmızı teli akünün artı kutbuna getir.
- bilgi: Takarken önce artı, sonra eksi. Sökerken önce eksi, sonra artı.
- neden: Akünün kapatma düğmesi yok. Buradaki yanlışın önünde ne sigorta var ne anahtar.
- bak: Kutup işaretini aküden oku. Hangi yanda olduğunu çizimden değil, kutunun üstündeki + yazısından anla.
- ekrandaki etiketler: + · −
- doğru hareket 1: bagla akünün kırmızı teli (a:g01p) → aku:+
  - yanlış (aku:-): Kırmızı teli eksi kutba bağlardın. Fişten çıkan elektrik ters olur, robotun bütün kartları ilk anda yanardı.
- tamam: Artı bağlı, cıvatası sıkılı, üstü örtülü.

## 30. aku-eksi  [Akü]
- talimat: Şimdi siyah teli eksi kutba getir.
- bilgi: Artının üstünü yalıtkan başlıkla örttük: sen de eksiye dokunmadan önce ört. Eksi bağlanınca akü fişinin içi canlanır.
- neden: Eksi en son takılır: ondan önce fiş ölüdür, akımın dönüş yolu yoktur. Ama somun anahtarı iki kutba birden değerse sigortasız kısa devre olur.
- bak: Eksi de sıkılınca onun üstünü de ört. Çıplak kutup kalmasın.
- ekrandaki etiketler: + · −
- doğru hareket 1: bagla akünün siyah teli (a:g01n) → aku:-
  - yanlış (aku:+): Siyah teli artı kutba bağlardın. Orada kırmızı tel var: fişin iki yuvası da artıya bağlanır, ekranda 0 görür, robotu çalıştıramazdın.
- tamam: İki kutup da örtülü. Akü fişi canlı: yuvalarına ölçü ucundan başka metal sokma.

## 31. kadran-dcv8  [Akü]
- talimat: Bu kez canlı bir uç ölçülecek. Düğmeyi DC gerilimde 20 yazan yere çevir.
- bilgi: Kırmızı kablo aletin VΩ yuvasında olmalı. 10 A yuvasındaysa alet kısa devre yapar.
- neden: Ses ya da Ω bölümünde canlı uca değdirirsen alet bozulur. Dersin tek canlı ölçümü bu.
- doğru hareket 1: cevir kadran → DCV20
- tamam: Alet gerilim ölçmeye hazır.

## 32. olc-aku  [Akü]
- talimat: Kırmızı ucu akü fişinin + yuvasına sok.
- bilgi: İğnelerin metali birbirine değmesin, tek tek sok.
- neden: Fişin yazısı ile gerçek kutup aynı mı? Robota takmadan önce son şans bu.
- farkli: Önünde eksi varsa önce uçlara bak: yanlış yuvadaysa düzelt, yeniden ölç. Uçlar doğruysa kutuplar ters: aküden önce eksiyi, sonra artıyı sök. Kırmızı tel − kutuptaysa telleri değiştir, değilse fişi yeniden lehimle. 12 V’un altındaysa akü çok boş: robota takma, önce ekibe sor.
- ekrandaki etiketler: + · −
- doğru hareket 1: olc prob:kirmizi → olc:xa:+
  - yanlış (olc:xa:-): Burası eksi yuva. Ekranda eksi işareti çıkar, doğru bağlanmış aküyü ters sanırdın.
- iş 2 talimatı: Siyah ucu − yuvasına sok. 13 V dolayı bekliyoruz.
- doğru hareket 2: olc prob:siyah → olc:xa:-
  - yanlış (olc:xa:+): Orada kırmızı uç var. İki iğne aynı yuvada 0 gösterir, aküyü bitmiş sanırdın.
  - alet: ekran 13.20
- tamam: 13.20 V, önünde eksi yok: kutuplar doğru.

## 33. kapakla  [Akü]
- talimat: İki fiş yan yana, ama bugün birleşmeyecekler. Kırmızı kapağı canlı olana tak.
- bilgi: Fişler ilk kez 17. derste birleşir. O an ana sigorta da öbür sigortalar da çıkık, anahtar OFF, mantar basılı olacak.
- neden: Akü fişinin içi hep canlı. İki yuvasına birden giren bir metal sigortasız kısa devre yapar.
- bak: Kutupların üstü de örtülü kalsın. Aküyü robottan ayrı, kuru ve metal olmayan bir yere koy.
- ekrandaki etiketler: akü fişi · robot fişi
- doğru hareket 1: koy kırmızı kapak → ag:xa
  - yanlış (ag:xr): Robot fişini kapatırdın. O zaten ölü; canlı akü fişi açıkta kalır, iki yuvasına giren bir metal kısa devre yapardı.
- tamam: Akü kapaklı ve ayrı duruyor. Robot ölü.

## Bitiş: Aküyü takmadan önce
Ana hat bağlandı ve elektriksiz ölçüldü. Akü fişi hâlâ ayrı, ana sigorta yuvası hâlâ boş.
UYARI: Akü fişini robota takma. İlk enerji 17. derste, sırayla verilir. O güne kadar hiçbir sigorta takılı değil, hepsi poşetinde. Anahtar OFF’ta.
Sıra:
- Yuvayı, pabuçları ve dişi uçları almadan kesme: tel boyu gerçek parçalarla ölçülür.
- Önce makaronu geçir, sonra lehimle. Her eki çekip dene.
- Aküden ana sigortaya kadar olan teli en çok 150 mm tut (öneri).
- Anahtarın iki saplaması hep kapağın içinde kalsın.
- Aşağıdaki listeyi sırayla ölç. Akü satırı en sondadır: ondan önceki her satır tutmadan aküyü getirme.
- Akü tellerini önce fişe lehimle, en son kutuplara bağla. Her kutbu sıkınca başlığını ört. Gerilimi ölç, fişin kapağını tak.
Açık duran bölüm, İlk şarjdan önce oku:
- İlk şarj 17. dersten önce yapılmaz: öneri.
- Şarj kablosu takılı değilken akü fişini robottan ayır, anahtarı OFF’a çevir.
- Anahtar kutusunun kapağını aç. DC 20’de GİRİŞ ile Y3’ü ölç: 0 olmalı.
- Şarj telinin halkasını GİRİŞ’te kalın halkanın üstüne koy, somunu sık, kapağı kapat.
- Sigortadan önce ses bölümünde ölç: şarj girişinin + ile − ucu susmalı; + ucu şarj yuvasıyla, − ucu Y3 ile ötmeli.
- 7,5 A sigortayı tak. Ana sigorta takılıyken akü fişini robota tak: şarj akımı ana sigortadan geçer. Anahtar OFF kalsın.
- Program LiFePO4, 4 hücre. Bilgisayarın USB kablosu çıkık olsun, başından ayrılma.
- Şarj kablosu önce alete, sonra robota takılır. Sökerken önce robottan çıkar.
- Şarj teli ile 7,5 A sigorta takılı kalır. Şarj girişi artık OFF’ta da canlıdır: ağzını kapaklı tut.
Parça notları:
- Şarj girişi dişi olmalı (XT60E-F). Listede erkek yazıyor, almadan önce bak.
- 6,4 mm dişi uç ve M10 halka pabuç (sarı ve mavi) alışveriş listesinde yok.
- Sigorta kutusunun hangi yanı giriş, girişler içeride ortak mı: gelince ölç.
- Anahtarın gövdesi 50 mm mi 58 mm mi: gelince ölç, kutuyu ona göre yap.
- Anahtar saplamasının sıkma değeri bulunamadı. Halka elle dönmüyorsa yeter.
- Akü kutupları için yalıtkan başlık alışveriş listesinde yok.
- Şase kaçağı 17. derste akü ayrı, sigortalar takılı, anahtar ON iken yeniden ölçülür. Akü takılmadan sigortalar yine çıkarılır.
- 30 A tek bir dişi uçtan geçiyor. Kutu gelince ucun ve dilin akım değerini oku; 30 A’den azsa takma.
Ölçüm listesi:
- Anahtarın iki saplaması: OFF susar, ON öter
- Robot fişi + ile ana sigorta yuvası: öter
- Robot fişi + ile −, + ile şase, − ile şase: ses yok
- Robot fişi − ile Y3: öter
- Ana sigorta yuvası ile F1 girişi: OFF susar, ON öter
- Şarj girişi + ile şarj yuvası, − ile Y3: öter
- Şarj girişi + ile −: ses yok
- Kol ON: F1 girişi ile Y3, F1 girişi ile şase: ses yok
- F1 girişi ile öbür beş giriş: öter
- F1 çıkışı ile öbür beş çıkış: ses yok
- ÇIKIŞ ile akü ölçümünün bantlı ucu, 200k: 100 kΩ dolayı
- Akü fişi + ile −, DC 20 V: 13 V dolayı, önünde eksi yok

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
