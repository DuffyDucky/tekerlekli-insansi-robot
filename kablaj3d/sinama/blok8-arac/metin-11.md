# Ders 11: Sonarlar
Üç sonarı arayüz kartına ve servo kartına bağlar, 5 V’luk cevabın ESP32’ye güvenle indiğini ölçersin. Robota elektrik gelmez.
Önce: Önce 7. ve 10. ders: arayüz ve servo kartı yerinde, bağlı olmalı.


## 1. sn-cevir  [Hazırlık]
- talimat: Üç sonar robotun önüne bakar. Sağdakini kenarından tut, sayfa gibi çevir ve arkasına bak.
- bilgi: Akü fişi ayrı, sigortalar çıkık olmalı. Arayüz kartında 5V ile GND arasını DC 20’de ölç, 0 olmalı: barayı ölçmek yetmez, bu hat röleden önce ayrılır. Sağ ve sol, robota önden bakana göredir.
- neden: Pinlere robotun içinden, arkadan ulaşırsın. Çevirince pinlerin sırası ayna gibi ters döner.
- bak: Pinlerin adı ön yüzde yazıyor. Kendi sonarında oku: Vcc, Trig, Echo, Gnd sırası her satıcıda aynı olmayabilir.
- ekrandaki etiketler: sağ · orta
- doğru hareket 1: evir kart:onS → alt
- tamam: Arkada sıra ters: Gnd, Echo, Trig, Vcc. Öbür ikisini biz çevirdik.

## 2. q1-5v  [Sağ sonar]
- talimat: Önce kart ucundan başlıyoruz. Sağ sonarın kırmızı telini arayüz kartında, S-SAĞ’ın yanındaki 5V pinine tak.
- bilgi: Arkalarına yapışkanla SAĞ, ORTA, SOL yazdık: öneri. Her sonarın bu kartta üç pini yan yana: 5V, S ve GND.
- neden: Sonar boştayken kart tarafını ölçebilirsin. Yanlış pin şimdi bulunursa sonara 5 V ters gitmez.
- bak: Robotun içinden bakınca sağ ile sol yer değiştirir. Yönüne değil, arkadaki yazıya güven.
- ekrandaki etiketler: 5V · S-SAĞ · GND
- doğru hareket 1: bagla sağ sonarın 5 V teli (b:q1v) → ars:5VS
  - yanlış (ars:ES, ars:EO, ars:EL): 5 V telini Echo girişine takardın. Sonar beslenmez, cevap da hiç gelmezdi: program önünde engel yok sanırdı.
  - yanlış (ars:GS, ars:GO, ars:GL): 5 V telini GND pinine takardın. Sonarın iki besleme ucu da eksiye gider, sonar çalışmazdı.
  - yanlış (ars:5VO): Orta sonarın 5V pinine takardın. Elektrik aynı yerden gelir ama o sonara yer kalmaz. Üç pin birlikte S-SAĞ başlığında.
  - yanlış (ars:5VL): Sol sonarın 5V pinine takardın. Elektrik aynı yerden gelir ama o sonara yer kalmaz. Üç pin birlikte S-SAĞ başlığında.
  - yanlış (ars:P39): 5 V telini 39 pinine takardın. Sonar beslenmez, cevap da hiç gelmezdi.
  - yanlış (ars:P34): 5 V telini 34 pinine takardın. Sonar beslenmez, cevap da hiç gelmezdi.
  - yanlış (ars:P35): 5 V telini 35 pinine takardın. Sonar beslenmez, cevap da hiç gelmezdi.
- tamam: Beslemenin artısı 5V pininde.

## 3. q1-echo  [Sağ sonar]
- talimat: Sarı tel Echo, sonarın cevabı. Onu S-SAĞ pinine tak.
- neden: Echo 5 V verir, ESP32’nin pini en çok 3,6 V’a dayanır. Bu pindeki iki direnç onu 3,4 V’a indirir.
- bak: Kartın sağ kenarındaki 39, 34 ve 35 pinleri ESP32’ye gider. Echo oraya takılırsa ESP32 5 V görür.
- ekrandaki etiketler: S-SAĞ · S-ORTA · S-SOL
- doğru hareket 1: bagla sağ sonarın Echo teli (b:q1e) → ars:ES
  - yanlış (ars:GS, ars:GO, ars:GL): Echo telini GND pinine takardın. Çıkış toprağa kısa devre olur, sonar ısınırdı.
  - yanlış (ars:5VO, ars:5VL): Echo telini 5V pinine takardın. Echo bir çıkıştır: 5 V ile çarpışır, sonar bozulabilirdi.
  - yanlış (ars:EO): S-ORTA pinine takardın, orası orta sonarın girişi. Robot engeli yanlış yönde görür, yanlış yana kaçardı.
  - yanlış (ars:EL): S-SOL pinine takardın, orası sol sonarın girişi. Robot engeli yanlış yönde görür, yanlış yana kaçardı.
  - yanlış (ars:P39): Echo telini 39 pinine takardın. Orası bölücünün çıkışı, doğruca ESP32’ye gider: pin 5 V görür, bozulurdu.
  - yanlış (ars:P34): Echo telini 34 pinine takardın. Orası bölücünün çıkışı, doğruca ESP32’ye gider: pin 5 V görür, bozulurdu.
  - yanlış (ars:P35): Echo telini 35 pinine takardın. Orası bölücünün çıkışı, doğruca ESP32’ye gider: pin 5 V görür, bozulurdu.
- tamam: Cevap, bölücüden geçecek.

## 4. q1-trig  [Sağ sonar]
- talimat: Mavi tel Trig, sonara giden soru. Servo kartında K10’un sarı pinine tak.
- bilgi: Siyah teli S-SAĞ’ın yanındaki GND’ye biz taktık. K10, K9’un hemen sağında.
- neden: ESP32’de boş pin kalmadı, soruyu servo kartı gönderir. Sıra belli: sağ K10, orta K11, sol K12.
- bak: K9 tilt motorunun kanalı, onuncu derste doldu. Yanlışlıkla onu çıkarma.
- ekrandaki etiketler: K9 · K12
- doğru hareket 1: bagla sağ sonarın Trig teli (b:q1t) → pca:K10
  - yanlış (pca:K0): K0’a takardın. Orası sağ kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K10.
  - yanlış (pca:K1): K1’e takardın. Orası sağ kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K10.
  - yanlış (pca:K2): K2’ye takardın. Orası sağ kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K10.
  - yanlış (pca:K3): K3’e takardın. Orası sağ kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K10.
  - yanlış (pca:K4): K4’e takardın. Orası kafanın kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K10.
  - yanlış (pca:K5): K5’e takardın. Orası sol kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K10.
  - yanlış (pca:K6): K6’ya takardın. Orası sol kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K10.
  - yanlış (pca:K7): K7’ye takardın. Orası sol kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K10.
  - yanlış (pca:K8): K8’e takardın. Orası sol kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K10.
  - yanlış (pca:K9): K9’a takardın. Orası kafanın kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K10.
  - yanlış (pca:K11): K11’e takardın. Orası orta sonarın kanalı: program sağa sorunca bu sonar susardı. Doğrusu K10.
  - yanlış (pca:K12): K12’ye takardın. Orası sol sonarın kanalı: program sağa sorunca bu sonar susardı. Doğrusu K10.
  - yanlış (pca:K13): K13’e takardın. Orası boş bir kanal, program oraya soru göndermez: sonar hep susardı. Doğrusu K10.
  - yanlış (pca:K14): K14’e takardın. Orası boş bir kanal, program oraya soru göndermez: sonar hep susardı. Doğrusu K10.
  - yanlış (pca:K15): K15’e takardın. Orası boş bir kanal, program oraya soru göndermez: sonar hep susardı. Doğrusu K10.
- tamam: Dört telin kart uçları yerinde.

## 5. kadran-20k  [Sağ sonar]
- talimat: Sonarı takmadan önce ölçelim. Düğmeyi Ω bölümünde 20k yazan yere çevir.
- neden: Sonar takılınca içindeki devre ölçüme karışır. Şimdi yalnız kartı ölçüyorsun.
- doğru hareket 1: cevir kadran → ohm20k
- tamam: Ekranda 1: uçlar boşta.

## 6. olc-bolucu  [Sağ sonar]
- talimat: Siyah ucu siyah telin boş ucuna değdir.
- neden: Bölücü iki dirençtir: 4,7 kΩ ile 10 kΩ. Echo ile toprak arasında ikisinin toplamı okunmalı.
- farkli: Echo’da 10 civarı okursan tel bölücünün çıkışında. ESP32 yuvasındayken sayı biraz düşük çıkabilir, tahmin: çıkarıp yeniden ölç. 5 V’ta 1 yerine sabit bir sayı kalırsa bağlı kartları okuyor olabilirsin: ESP32’yi ve sürücülerin 5 V telini çıkar, yeniden ölç. 0’a yakınsa kısa devre var, sonarı takma.
- ekrandaki etiketler: 5 V · Echo · toprak · Trig
- doğru hareket 1: olc prob:siyah → olc:ua:q1g
  - yanlış (olc:ua:q1v): Burası 5 V’un ucu. Siyah uç hep toprakta durur, yoksa iki ölçüm birbirini tutmaz.
  - yanlış (olc:ua:q1e): Burası Echo’nun ucu. Birazdan kırmızı uçla ölçeceğiz, siyahı toprağa koy.
  - yanlış (olc:ua:q1t): Burası Trig’in ucu, servo kartına gidiyor. Oradan ölçseydin bölücüyü göremezdin.
- iş 2 talimatı: Kırmızı ucu sarı telin boş ucuna değdir. 14,70 civarı olmalı.
- doğru hareket 2: olc prob:kirmizi → olc:ua:q1e
  - yanlış (olc:ua:q1v): Bunun da sırası gelecek. Önce Echo ucuna: sayı orada okunacak.
  - yanlış (olc:ua:q1g): Orada zaten siyah uç var. İki uç aynı yerde 0 gösterir, kısa devre var sanırdın.
  - yanlış (olc:ua:q1t): Burası Trig’in ucu. Ekranda 1 kalırdı, Echo telini kopuk sanırdın.
  - alet: ekran 14.70
  - olunca: 14,70 kΩ: iki direnç de yolda.
- iş 3 talimatı: Şimdi kırmızı telin boş ucuna. Ekranda 1 kalmalı.
- doğru hareket 3: olc prob:kirmizi → olc:ua:q1v
  - yanlış (olc:ua:q1e): Echo’yu ölçtün, 14,70 okudun. Şimdi 5 V’un ucu.
  - yanlış (olc:ua:q1g): Orada zaten siyah uç var. İki uç aynı yerde 0 gösterir, kısa devre var sanırdın.
  - yanlış (olc:ua:q1t): Burası Trig’in ucu. Ekranda 1 kalırdı, Echo telini kopuk sanırdın.
  - alet: ekran 1
- biz ölçtük: S-ORTA ile GND: ses yok / ekran 14.70
- biz ölçtük: S-SOL ile GND: ses yok / ekran 14.70
- biz ölçtük: 39 pini ile GND: ses yok / ekran 10.00
- biz ölçtük: 34 pini ile GND: ses yok / ekran 10.00
- biz ölçtük: 35 pini ile GND: ses yok / ekran 10.00
- tamam: 5 V ile toprak arasında yol yok. Üç bölücü de sağlam, sonarlar takılabilir.

## 7. q1-gnd  [Sağ sonar]
- talimat: Şimdi sonara geç. Siyah teli Gnd pinine tak: arkadan bakınca en solda.
- neden: Pinler alttayken önden bakınca Gnd en sağdadır. Ön yüzdeki sırayı ezberleyip arkadan takarsan besleme ters olur.
- ekrandaki etiketler: Gnd · Echo · Trig · Vcc
- doğru hareket 1: bagla sağ sonarın toprak teli (a:q1g) → snS:GND
  - yanlış (snS:VCC): Toprak telini Vcc pinine takardın. Besleme ters olurdu, sonar ilk elektrikte bozulurdu.
  - yanlış (snS:Trig): Toprak telini Trig pinine takardın. Sonarın eksisi açıkta kalır, hiç çalışmazdı.
  - yanlış (snS:Echo): Toprak telini Echo pinine takardın. Çıkış toprağa kısa devre olur, sonar ısınırdı.
- tamam: Eksi Gnd’de.

## 8. q1-vcc  [Sağ sonar]
- talimat: Kırmızı teli öbür baştaki Vcc pinine tak.
- neden: 5 V ile toprak iki uçta durur. Biri doğruysa öbürünü karıştırmak zorlaşır.
- ekrandaki etiketler: Gnd · Echo · Trig · Vcc
- doğru hareket 1: bagla sağ sonarın 5 V teli (a:q1v) → snS:VCC
  - yanlış (snS:Trig): 5 V telini Trig pinine takardın. Sonar beslenmez, sorusu da hep açık kalırdı.
  - yanlış (snS:Echo): 5 V telini Echo pinine takardın. Echo bir çıkıştır: 5 V ile çarpışır, sonar bozulabilirdi.
- tamam: Besleme doğru yönde.

## 9. q1-ec  [Sağ sonar]
- talimat: Sarı teli Gnd’nin yanındaki Echo pinine tak.
- neden: Echo ile Trig ortada, yan yana. Yer değiştirirlerse iki çıkış karşılaşır.
- bak: Dört uç da sonuna kadar girdi mi? Yarım giren uç robot sallanınca çıkar.
- ekrandaki etiketler: Gnd · Echo · Trig · Vcc
- doğru hareket 1: bagla sağ sonarın Echo teli (a:q1e) → snS:Echo
  - yanlış (snS:Trig): Echo telini Trig pinine takardın. Cevap hiç gelmez, program önünde engel yok sanırdı.
- tamam: Sağ sonar tamam. Trig’i de biz taktık.

## 10. q2-echo  [Orta sonar]
- talimat: Sıra orta sonarda. Sarı telini S-ORTA pinine tak.
- bilgi: Kırmızı ile siyahı aynı başlığın 5V ve GND pinlerine biz taktık.
- neden: Her cevap ESP32’nin ayrı bir pinine gider. Karışırsa robot engeli yanlış yönde görür.
- ekrandaki etiketler: S-SAĞ · S-ORTA · S-SOL
- doğru hareket 1: bagla orta sonarın Echo teli (b:q2e) → ars:EO
  - yanlış (ars:5VL): Echo telini 5V pinine takardın. Echo bir çıkıştır: 5 V ile çarpışır, sonar bozulabilirdi.
  - yanlış (ars:EL): S-SOL pinine takardın, orası sol sonarın girişi. Robot engeli yanlış yönde görür, yanlış yana kaçardı.
  - yanlış (ars:GL): Echo telini GND pinine takardın. Çıkış toprağa kısa devre olur, sonar ısınırdı.
  - yanlış (ars:P39): Echo telini 39 pinine takardın. Orası bölücünün çıkışı, doğruca ESP32’ye gider: pin 5 V görür, bozulurdu.
  - yanlış (ars:P34): Echo telini 34 pinine takardın. Orası bölücünün çıkışı, doğruca ESP32’ye gider: pin 5 V görür, bozulurdu.
  - yanlış (ars:P35): Echo telini 35 pinine takardın. Orası bölücünün çıkışı, doğruca ESP32’ye gider: pin 5 V görür, bozulurdu.
- tamam: Orta sonarın cevabı yerinde.

## 11. q2-trig  [Orta sonar]
- talimat: Mavi telini servo kartında K11’in sarı pinine tak.
- neden: Üç sonar sırayla sorulur. Aynı anda konuşsalar biri öbürünün sesini duyardı.
- ekrandaki etiketler: K9 · K12
- doğru hareket 1: bagla orta sonarın Trig teli (b:q2t) → pca:K11
  - yanlış (pca:K0): K0’a takardın. Orası sağ kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K11.
  - yanlış (pca:K1): K1’e takardın. Orası sağ kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K11.
  - yanlış (pca:K2): K2’ye takardın. Orası sağ kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K11.
  - yanlış (pca:K3): K3’e takardın. Orası sağ kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K11.
  - yanlış (pca:K4): K4’e takardın. Orası kafanın kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K11.
  - yanlış (pca:K5): K5’e takardın. Orası sol kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K11.
  - yanlış (pca:K6): K6’ya takardın. Orası sol kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K11.
  - yanlış (pca:K7): K7’ye takardın. Orası sol kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K11.
  - yanlış (pca:K8): K8’e takardın. Orası sol kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K11.
  - yanlış (pca:K9): K9’a takardın. Orası kafanın kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K11.
  - yanlış (pca:K12): K12’ye takardın. Orası sol sonarın kanalı: program ortaya sorunca bu sonar susardı. Doğrusu K11.
  - yanlış (pca:K13): K13’e takardın. Orası boş bir kanal, program oraya soru göndermez: sonar hep susardı. Doğrusu K11.
  - yanlış (pca:K14): K14’e takardın. Orası boş bir kanal, program oraya soru göndermez: sonar hep susardı. Doğrusu K11.
  - yanlış (pca:K15): K15’e takardın. Orası boş bir kanal, program oraya soru göndermez: sonar hep susardı. Doğrusu K11.
- tamam: Orta sonarın sorusu K11’de.

## 12. q2-vcc  [Orta sonar]
- talimat: Orta sonarda kırmızı teli Vcc pinine tak: arkadan bakınca en sağda.
- neden: Ters besleme sonarı bozan en kolay yanlıştır. Kırmızıyı takmadan önce pinin adını bir daha düşün.
- ekrandaki etiketler: Gnd · Echo · Trig · Vcc
- doğru hareket 1: bagla orta sonarın 5 V teli (a:q2v) → snO:VCC
  - yanlış (snO:Trig): 5 V telini Trig pinine takardın. Sonar beslenmez, sorusu da hep açık kalırdı.
  - yanlış (snO:Echo): 5 V telini Echo pinine takardın. Echo bir çıkıştır: 5 V ile çarpışır, sonar bozulabilirdi.
  - yanlış (snO:GND): 5 V telini Gnd pinine takardın. Besleme ters olurdu, sonar ilk elektrikte bozulurdu.
- tamam: Kırmızı Vcc’de. Öbür üçünü biz taktık: Gnd, Echo, Trig.

## 13. q3-echo  [Sol sonar]
- talimat: Sol sonarın sarı telini S-SOL pinine tak.
- bilgi: Kırmızı ile siyahı yine biz taktık.
- neden: Bu kartta sıra soldan sağa: sağ, orta, sol. Sonarların dizilişinin tersi, yazıya bak.
- ekrandaki etiketler: S-SOL
- doğru hareket 1: bagla sol sonarın Echo teli (b:q3e) → ars:EL
  - yanlış (ars:P39): Echo telini 39 pinine takardın. Orası bölücünün çıkışı, doğruca ESP32’ye gider: pin 5 V görür, bozulurdu.
  - yanlış (ars:P34): Echo telini 34 pinine takardın. Orası bölücünün çıkışı, doğruca ESP32’ye gider: pin 5 V görür, bozulurdu.
  - yanlış (ars:P35): Echo telini 35 pinine takardın. Orası bölücünün çıkışı, doğruca ESP32’ye gider: pin 5 V görür, bozulurdu.
- tamam: Sol sonarın cevabı yerinde.

## 14. q3-trig  [Sol sonar]
- talimat: Mavi telini K12’nin sarı pinine tak. K11’den sonra küçük bir boşluk var, onu atla.
- neden: Kanallar dörder dörder durur. Boşluğu kanal sayarsan bir kayarsın.
- ekrandaki etiketler: K9 · K15
- doğru hareket 1: bagla sol sonarın Trig teli (b:q3t) → pca:K12
  - yanlış (pca:K0): K0’a takardın. Orası sağ kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K12.
  - yanlış (pca:K1): K1’e takardın. Orası sağ kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K12.
  - yanlış (pca:K2): K2’ye takardın. Orası sağ kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K12.
  - yanlış (pca:K3): K3’e takardın. Orası sağ kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K12.
  - yanlış (pca:K4): K4’e takardın. Orası kafanın kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K12.
  - yanlış (pca:K5): K5’e takardın. Orası sol kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K12.
  - yanlış (pca:K6): K6’ya takardın. Orası sol kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K12.
  - yanlış (pca:K7): K7’ye takardın. Orası sol kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K12.
  - yanlış (pca:K8): K8’e takardın. Orası sol kolun kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K12.
  - yanlış (pca:K9): K9’a takardın. Orası kafanın kanalı: sonar motorun komutunu alır, kendi sorusu boşa giderdi. Doğrusu K12.
  - yanlış (pca:K13): K13’e takardın. Orası boş bir kanal, program oraya soru göndermez: sonar hep susardı. Doğrusu K12.
  - yanlış (pca:K14): K14’e takardın. Orası boş bir kanal, program oraya soru göndermez: sonar hep susardı. Doğrusu K12.
  - yanlış (pca:K15): K15’e takardın. Orası boş bir kanal, program oraya soru göndermez: sonar hep susardı. Doğrusu K12.
- tamam: Üç soru da yerinde: K10, K11, K12.

## 15. q3-ec  [Sol sonar]
- talimat: Sol sonarda sarı teli Echo pinine tak.
- bilgi: Gnd ile Vcc’yi biz taktık.
- neden: Kalan iki pin Echo ile Trig. Sarı cevap, mavi soru.
- ekrandaki etiketler: Gnd · Echo · Trig · Vcc
- doğru hareket 1: bagla sol sonarın Echo teli (a:q3e) → snL:Echo
  - yanlış (snL:Trig): Echo telini Trig pinine takardın. Cevap hiç gelmez, program önünde engel yok sanırdı.
- tamam: Üç sonar da bağlı. Son Trig’i biz taktık.

## 16. kadran-ses11  [Ölç]
- talimat: On iki tel takıldı, elektrik vermeden deneyelim. Düğmeyi ses bölümüne çevir.
- neden: Karışan iki tel şimdi ses verir. Robot yürürken bulmak çok zor olurdu.
- doğru hareket 1: cevir kadran → ses
- tamam: Ekranda 1: uçlar boşta.

## 17. olc-echo  [Ölç]
- talimat: Sağ sonarın cevabı: kırmızı ucu Echo pinindeki uca değdir.
- bilgi: Telin plastik başlığında küçük bir pencere var. Ölçü ucunu oradan metale değdir.
- neden: Bir tel iki ucunda da doğru görünüp yine karışık olabilir. Ses, gerçekten nereye gittiğini söyler.
- farkli: S-ORTA’da ötüyorsa iki sarı tel yer değiştirmiş. Uçlarını çek, teli elinle izle, yeniden tak.
- ekrandaki etiketler: Gnd · Echo · Trig · Vcc
- doğru hareket 1: olc prob:kirmizi → olc:snS:Echo
  - yanlış (olc:snS:Trig): Burası Trig, soru teli. Onu birazdan ayrı ölçeceğiz. Echo’dan başla.
  - yanlış (olc:ars:ES): Burası varış yeri, siyahın sırası. Önce sonardaki Echo’ya.
  - yanlış (olc:ars:EO): Burası orta sonarın girişi. Sağ sonarın teli sonardan başlar.
  - yanlış (olc:ars:P39): Burası bölücünün çıkışı. Arada direnç var, ötmezdi: teli kopuk sanırdın.
- iş 2 talimatı: Siyah ucu arayüz kartında S-SAĞ’daki uca değdir. Ötmeli.
- doğru hareket 2: olc prob:siyah → olc:ars:ES
  - yanlış (olc:snS:Echo): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:snS:Trig): Burası aynı sonarın Trig pini. Susardı, ama Echo telinin nereye gittiğini söylemezdi.
  - yanlış (olc:ars:EO): Bunun da sırası gelecek. Önce ötmesi gereken yer: S-SAĞ.
  - yanlış (olc:ars:P39): Burası bölücünün çıkışı. Arada direnç var, ötmezdi: teli kopuk sanırdın.
  - alet: ekran 0, ötüyor
  - olunca: Öttü: sağ sonar S-SAĞ’da.
- iş 3 talimatı: Şimdi S-ORTA’daki uca. Ötmemeli.
- doğru hareket 3: olc prob:siyah → olc:ars:EO
  - yanlış (olc:snS:Echo): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:snS:Trig): Burası aynı sonarın Trig pini. Susardı, ama Echo telinin nereye gittiğini söylemezdi.
  - yanlış (olc:ars:ES): S-SAĞ’ı ölçtün, öttü. Şimdi ötmemesi gereken yer: S-ORTA.
  - yanlış (olc:ars:P39): Burası bölücünün çıkışı. Arada direnç var, ötmezdi: teli kopuk sanırdın.
  - alet: ekran 1
- biz ölçtük: Orta Echo ile S-ORTA: öttü
- biz ölçtük: Sol Echo ile S-SOL: öttü
- biz ölçtük: Sağ Echo ile 39 pini: arada direnç var: ses yok / ekran 1
- tamam: Sağ sonarın cevabı yalnız S-SAĞ’a gidiyor.

## 18. olc-trig  [Ölç]
- talimat: Sağ sonarın sorusu: kırmızı ucu Trig pinindeki uca değdir.
- neden: Program sağa sorup ortadan cevap alırsa uzaklık hep yanlış çıkar.
- farkli: K11’de ötüyorsa mavi teller bir kaymış. K9’dan başlayıp yeniden say.
- ekrandaki etiketler: Gnd · Echo · Trig · Vcc
- doğru hareket 1: olc prob:kirmizi → olc:snS:Trig
  - yanlış (olc:snS:Echo): Burası Echo, onu az önce ölçtün. Soru teli hemen yanındaki Trig’de.
  - yanlış (olc:pca:K10): Burası varış yeri, siyahın sırası. Önce sonardaki Trig’e.
  - yanlış (olc:pca:K11): Burası orta sonarın kanalı. Sağ sonarın soru teli sonardaki Trig’den başlar.
  - yanlış (olc:pca:K12): Burası sol sonarın kanalı. Sağ sonarın soru teli sonardaki Trig’den başlar.
- iş 2 talimatı: Siyah ucu servo kartında K10’daki uca değdir. Ötmeli.
- doğru hareket 2: olc prob:siyah → olc:pca:K10
  - yanlış (olc:snS:Trig): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:snS:Echo): Burası aynı sonarın Echo pini. Susardı, ama soru telinin nereye gittiğini söylemezdi.
  - yanlış (olc:pca:K11): Bunun da sırası gelecek. Önce ötmesi gereken kanal: K10.
  - yanlış (olc:pca:K12): Burası sol sonarın kanalı. Susardı, sağ sonarın telini denememiş olurdun.
  - alet: ekran 0, ötüyor
  - olunca: Öttü: soru teli K10’da.
- iş 3 talimatı: Şimdi K11’deki uca. Ötmemeli.
- doğru hareket 3: olc prob:siyah → olc:pca:K11
  - yanlış (olc:snS:Trig): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:snS:Echo): Burası aynı sonarın Echo pini. Susardı, ama soru telinin nereye gittiğini söylemezdi.
  - yanlış (olc:pca:K10): K10’u ölçtün, öttü. Şimdi ötmemesi gereken kanal: K11.
  - yanlış (olc:pca:K12): Burası sol sonarın kanalı. Susardı, sağ sonarın telini denememiş olurdun.
  - alet: ekran 1
- biz ölçtük: Orta Trig ile K11: öttü
- biz ölçtük: Sol Trig ile K12: öttü
- biz ölçtük: Sağ sonarda Trig ile Echo: ses yok / ekran 1
- tamam: Sağ sonar K10’dan soruluyor.

## 19. olc-besleme  [Ölç]
- talimat: Son ölçüm, besleme. Kırmızı ucu Vcc pinindeki uca değdir.
- neden: Ters besleme sonarı ilk elektrikte bozar. Gözün pin sırasında yanılsa da ses yanılmaz.
- farkli: 5V’ta susup GND’de ötüyorsa sonarda kırmızı ile siyah ters, hemen düzelt. İkisinde de ötüyorsa kısa devre var: sonarları tek tek çıkar, hangisinde sustuğuna bak.
- ekrandaki etiketler: Gnd · Echo · Trig · Vcc
- doğru hareket 1: olc prob:kirmizi → olc:snS:VCC
  - yanlış (olc:snS:GND): Burası Gnd, siyah telin ucu. Oradan başlasaydın kırmızı telin yolunu denememiş olurdun.
  - yanlış (olc:ars:5VS): Burası varış yeri, siyahın sırası. Önce sonardaki Vcc’ye.
  - yanlış (olc:ars:GS): Burası kartın toprağı. Vcc’nin yolu sonardan başlar.
- iş 2 talimatı: Siyah ucu arayüz kartında 5V’taki uca değdir. Ötmeli.
- doğru hareket 2: olc prob:siyah → olc:ars:5VS
  - yanlış (olc:snS:VCC): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:snS:GND): Burası aynı sonarın Gnd pini. Susardı, ama kırmızı telin nereye gittiğini söylemezdi.
  - yanlış (olc:ars:GS): Bunun da sırası gelecek. Önce ötmesi gereken yer: 5V.
  - alet: ekran 0, ötüyor
  - olunca: Öttü: Vcc 5V’a bağlı.
- iş 3 talimatı: Şimdi GND’deki uca. Kısa bir bip olabilir, sürekli ötmemeli.
- doğru hareket 3: olc prob:siyah → olc:ars:GS
  - yanlış (olc:snS:VCC): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:snS:GND): Burası aynı sonarın Gnd pini. Susardı, ama kırmızı telin nereye gittiğini söylemezdi.
  - yanlış (olc:ars:5VS): 5V’u ölçtün, öttü. Şimdi ötmemesi gereken yer: GND.
  - alet: ekran 1
- biz ölçtük: Sağ Gnd ile GND: öttü
- biz ölçtük: Orta Vcc ile 5V: öttü
- biz ölçtük: Orta Gnd ile GND: öttü
- biz ölçtük: Sol Vcc ile 5V: öttü
- biz ölçtük: Sol Gnd ile GND: öttü
- tamam: Vcc yalnız 5V’a gidiyor. Sonarlar elektriğe hazır.

## Bitiş: Elektrik vermeden önce
Üç sonar bağlandı, hepsi elektriksiz ölçüldü.
UYARI: İlk enerji on yedinci derste. Echo telini hiçbir zaman ESP32’nin pinine ya da 39, 34, 35 pinlerine takma: o pinler 5 V’a dayanmaz.
Sıra:
- Elini sokmadan ölç: arayüz kartında 5V ile GND, DC 20’de 0 olmalı.
- Sonarı çevir, arkasına yönünü yaz. Pin adını ön yüzünden oku.
- Kart uçlarını tak: 5V, S ve GND arayüz kartına, Trig servo kartına.
- Sonar takılmadan üçünü de ölç: Echo ile toprak arası 14,70 kΩ civarı, 5 V ile toprak arasında yol yok.
- Sonra sonara tak: pinler alttayken arkadan bakınca Gnd, Echo, Trig, Vcc.
- Aşağıdaki listeyi üç sonar için de ölç.
- Bizim taktığımız ve ölçtüğümüz her şeyi robotta sen yapacaksın.
Açık duran bölüm, Çalıştırmadan önce bil:
- Sonarlar ÇEVRE 5 V’undan beslenir. Mantara basınca da açık kalırlar, yalnız motorlar durur. Sonar tellerine dokunmadan önce ana anahtarı kapat, akü fişini ayır.
- Echo 5 V verir, bölücü onu 3,4 V’a indirir. ESP32’nin pini en çok 3,6 V’a dayanır.
- Program üç sonarı sırayla sorar. Aynı anda sorulursa biri öbürünün sesini duyar.
- Sağ, orta ve sol, robota önden bakana göredir. İçeriden bakınca yer değiştirir.
Parça notları:
- Sonarın pin sırası satıcıya göre değişebilir. Kartın ön yüzündeki yazıyı oku.
- 22 AWG tel listede var, ama satıcıda stok yok yazıyor.
- Dişi uçlar gevşekse robot sallanınca çıkar. Bir damla sıcak silikon tutar: öneri.
Ölçüm listesi:
- Başlamadan: arayüz kartında 5V ile GND, DC 20: 0 V
- Sonar takılmadan: Echo teli ile toprak teli, Ω 20k, üç sonarda da: 14,70 kΩ civarı
- Sonar takılmadan: 39, 34 ve 35 pinleri ile GND, Ω 20k: 10,0 kΩ civarı
- Sonar takılmadan: 5 V teli ile toprak teli, Ω 20k: ekran 1
- Sağ Echo ile S-SAĞ, orta ile S-ORTA, sol ile S-SOL: öter
- Sağ Echo ile S-ORTA: ses yok
- Sağ Trig ile K10, orta ile K11, sol ile K12: öter
- Sağ Trig ile K11: ses yok
- Her sonarda Vcc ile kartın 5V’u, Gnd ile GND’si: öter
- Her sonarda Vcc ile kartın GND’si: sürekli ötmez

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
- GND: Toprak: bütün kartların ortak eksisi.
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
- köprü: İki yeri birleştiren metal. Lehim köprüsü yanlışlıkla olur, temizlenir.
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
- regülatör: Akü gerilimi değişse de çıkışını sabit tutan kart.
- regülatörün: Akü gerilimi değişse de çıkışını sabit tutan kart.
- regülatörü: Akü gerilimi değişse de çıkışını sabit tutan kart.
- ped: Kartın üstündeki açık bakır yer. Tel oraya lehimlenir.
- pedine: Kartın üstündeki açık bakır yer. Tel oraya lehimlenir.
- pedlerini: Kartın üstündeki açık bakır yer. Tel oraya lehimlenir.
- trimpot: Mavi kutudaki küçük pirinç vida. Çevirdikçe kartın ayarı değişir.
- trimpottan: Mavi kutudaki küçük pirinç vida. Çevirdikçe kartın ayarı değişir.
- akım sınırı: Kaynağın verebileceği en çok akım. Bir hata olursa akım burada durur.
- CC: Akım sınıra dayandı demek. Bu derste yanık kalırsa bir şey yanlış, hemen kapat.
- CV: Gerilim sabit demek: her şey yolunda.
- kıskaç: Teli ısıran uç. İki elin boş kalır.
- pan: Kafanın sağa sola dönmesi.
- Pan: Kafanın sağa sola dönmesi.
- tilt: Kafanın öne arkaya eğilmesi.
- Tilt: Kafanın öne arkaya eğilmesi.
- köprüsü: İki pedi yanlışlıkla birleştiren lehim.
- Yüklü ölçüm: Çıkışa akım çeken bir parça bağlayıp ölçmek.
- yüklü ölçüm: Çıkışa akım çeken bir parça bağlayıp ölçmek.
- anma gerilimi: Akünün üstünde yazan gerilim. Dolu akü bundan yüksek ölçülür.
- kanal: Servo kartının bir motora ayrılan çıkışı. On altı tane var: K0’dan K15’e.
- kanala: Servo kartının bir motora ayrılan çıkışı. On altı tane var: K0’dan K15’e.
- servo: Söylenen açıya dönen motor.
- sonar: Sesle uzaklık ölçer: Trig ile sorar, Echo ile cevap verir.
- Sonar: Sesle uzaklık ölçer: Trig ile sorar, Echo ile cevap verir.
- sonarı: Sesle uzaklık ölçer: Trig ile sorar, Echo ile cevap verir.
- sonarın: Sesle uzaklık ölçer: Trig ile sorar, Echo ile cevap verir.
- Trig: Sonarın soru ucu. Kısa bir sinyal gelince sonar ses gönderir.
- Echo: Sonarın cevap ucu. Ses engelden dönene kadar 5 V verir.
- VCC: Sonarın 5 V girişi.
- bölücü: İki dirençle gerilimi küçülten devre. Arayüz kartında hazır.
- bölücünün: İki dirençle gerilimi küçülten devre. Arayüz kartında hazır.
- bölücüye: İki dirençle gerilimi küçülten devre. Arayüz kartında hazır.
- kΩ: Bin ohm. Ohm, direncin birimidir.
