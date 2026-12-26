# Ders 10: Panel çıkışları
Göğüs ekranının regülatörünü tezgâhta ayarlar, kafanın ve ekranın hatlarını panele bağlarsın. Robota elektrik gelmez.
Önce: Önce 5. ve 9. ders: C kartı ayarlı, bara ve sigorta kutusu hazır olmalı.


## 1. g20-ped  [Lehim]
- talimat: Göğüs ekranının regülatörü bu. Kırmızı teli girişin artı pedine getir.
- bilgi: Bu kartın vidası yok, teller lehimlenir. Telin öbür ucunda sigorta kutusuna gidecek dişi uç var, onu biz bastık.
- neden: Kartı şimdi, robota takmadan ayarlayacağız. Panele girince trimpotlarına rahat ulaşamazsın.
- bak: Bu kartın yazıları satıcı fotoğrafından. Kendi kartında IN ve OUT hangi kenarda, büyüteçle oku.
- ekrandaki etiketler: IN− · IN+ · OUT+ · OUT−
- doğru hareket 1: bagla kırmızı tel (b:g20p) → rg:IN+
  - yanlış (rg:IN-): Kırmızı teli IN−’ye lehimlerdin, giriş ters olurdu. Bu kartta ters bağlantı koruması yok, ilk elektrikte bozulurdu.
  - yanlış (rg:OUT+): Kırmızı teli çıkışa lehimlerdin. Akü gerilimi kartı atlayıp doğruca ekrana giderdi, ayarın hiçbir işe yaramazdı.
  - yanlış (rg:OUT-): Kırmızı teli çıkışın eksisine lehimlerdin. Eksiler kartta ortak sayılır: artı ile eksi birleşir, kısa devre olurdu.
- tamam: Kırmızı tel IN+ pedinde.

## 2. g20-lehim  [Lehim]
- talimat: Havyanın ucunu pede ve tele birlikte değdir, basılı tut.
- neden: Ped ısınmadan verilen lehim topak olur. Dışarıdan sağlam görünür, sarsıntıda kopar.
- bak: Soğuyunca teli çek, oynamamalı. İki ped arasında lehim köprüsü var mı, ışığa tutup bak.
- ekrandaki etiketler: IN− · IN+
- doğru hareket 1: isitbakir alet:havya → bir:rg:IN+
  - yanlış (bir:rg:IN-): Boş IN− pedini ısıtırdın. Kırmızı tel lehimsiz kalır, ısınan bakır karttan soyulabilirdi.
- iş 2 talimatı: Şimdi lehim telini pede değdir. Ped dolana kadar basılı tut.
- doğru hareket 2: lehim alet:lehimteli → bir:rg:IN+
  - yanlış (bir:rg:IN-): Lehimi boş IN− pedine verirdin. Kırmızı tel lehimsiz kalır, siyah telin deliği de dolardı.
- tamam: Kırmızı tel lehimli. Siyahı IN−’ye biz lehimledik, ikisine de makaron geçirdik.

## 3. kadran-ses10  [Lehim]
- talimat: Kaynağı getirmeden önce lehimi denetle. Düğmeyi ses bölümüne çevir.
- neden: Bu kartta ters bağlantı koruması yok. Yanlış lehim ilk elektrikte kartı bozar, şimdi bulunursa bir şey olmaz.
- doğru hareket 1: cevir kadran → ses
- tamam: Ekranda 1: uçlar boşta.

## 4. olc-kutup  [Lehim]
- talimat: Kırmızı ucu kırmızı telin boş ucuna değdir.
- neden: Tel rengine değil bakıra güveniyoruz: hangi tel hangi pede gerçekten bağlı?
- farkli: IN− ile bir an ötüp susarsa kondansatör doluyor, 2 saniye bekle. Ötmeye devam ediyorsa iki ped köprülenmiş ya da tel yanlış pedde: kaynağa bağlama, lehimi düzelt.
- ekrandaki etiketler: kırmızı telin ucu · siyah telin ucu · IN− · IN+
- doğru hareket 1: olc prob:kirmizi → olc:ua:g20p
  - yanlış (olc:ub:g20n): Burası siyah telin ucu. Oradan başlasaydın kırmızı telin nereye gittiğini görmezdin.
  - yanlış (olc:rg:IN+): Burası varış yeri, siyahın sırası. Önce kırmızı telin boş ucuna.
  - yanlış (olc:rg:IN-): Burası girişin eksisi. Kırmızı telin ucundan başla, yoksa teli denememiş olursun.
- iş 2 talimatı: Siyah ucu IN+ pedine değdir. Ötmeli.
- doğru hareket 2: olc prob:siyah → olc:rg:IN+
  - yanlış (olc:ua:g20p): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:ub:g20n): Burası siyah telin ucu. Ölçseydin susardı, ama kırmızının hangi pedde olduğunu söylemezdi.
  - yanlış (olc:rg:IN-): Bunun da sırası gelecek. Önce ötmesi gereken yer: IN+.
  - alet: ekran 0, ötüyor
  - olunca: Öttü: kırmızı tel IN+’da.
- iş 3 talimatı: Şimdi yanındaki IN− pedine. Kısa bir bip olabilir, sürekli ötmemeli.
- doğru hareket 3: olc prob:siyah → olc:rg:IN-
  - yanlış (olc:ua:g20p): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:ub:g20n): Burası siyah telin ucu. Ölçseydin susardı, ama kırmızının hangi pedde olduğunu söylemezdi.
  - yanlış (olc:rg:IN+): IN+’yı ölçtün, öttü. Şimdi ötmemesi gereken ped: IN−.
  - alet: ekran 1
- biz ölçtük: Siyah telin ucu ile IN−: öttü
- biz ölçtük: Kırmızı ile siyah telin ucu: ses yok / ekran 1
- tamam: Kırmızı IN+’da, siyah IN−’de. Kaynak bağlanabilir.

## 5. kadran-dcv10  [Ayar]
- talimat: Çıkışı ölçeceğiz. Düğmeyi DC gerilimde 200 yazan yere çevir.
- bilgi: Kaynak daha bağlı değil.
- neden: Yeni gelen kart 25 V’a kadar verebilir. 20 bölümü ona yetmez, ekranda yalnız 1 yazardı.
- doğru hareket 1: cevir kadran → DCV200
- tamam: Alet 25 V’u da gösterebilir.

## 6. prob10  [Ayar]
- talimat: Ölçü aletini elektrikten önce tak. Siyah kıskaçlı ucu OUT− teline tuttur.
- bilgi: Çıkış pedlerine ölçmek için iki kısa tel lehimledik: öneri. Onlara göğüs ekranı da başka bir şey de bağlı değil.
- neden: Ayarlanmamış kart ekrana bağlı olsaydı ona 25 V’a kadar gerilim gidebilirdi. Çıkışta yalnız ölçü aleti duracak.
- farkli: Sayı görüyorsan karta bir yerden elektrik geliyor. Dur, tellerin neye değdiğine bak.
- ekrandaki etiketler: OUT+ · OUT−
- doğru hareket 1: olc prob:siyah → olc:rg:OUT-
  - yanlış (olc:rg:OUT+): Siyah ucu OUT+’ya takardın. Uçlar ters olunca ekran eksi yazar, ayarlarken şaşırırdın.
  - yanlış (olc:ua:g20p): Burası giriş teli. Kartın verdiğini değil kaynağın verdiğini ölçerdin.
  - yanlış (olc:ub:g20n): Burası girişin siyah teli. Biz çıkışı ölçeceğiz, OUT−’nin kısa teline tak.
- iş 2 talimatı: Kırmızı kıskaçlı ucu OUT+ teline tuttur.
- doğru hareket 2: olc prob:kirmizi → olc:rg:OUT+
  - yanlış (olc:rg:OUT-): Orada zaten siyah uç var. İki uç aynı telde hep 0 gösterir, kartı bozuk sanırdın.
  - yanlış (olc:ua:g20p): Burası giriş teli. Ekranda kaynağın 12,8 V’unu okurdun, vidayı çevirsen de değişmezdi.
  - yanlış (olc:ub:g20n): Burası girişin siyah teli. Orası eksi, ekran hep 0 gösterirdi.
  - alet: ekran 0.0
- tamam: Ölçü aletinde 0.0: kartta elektrik yok. Alet çıkışta, elin boş.

## 7. volt10  [Ayar]
- talimat: Kaynağı getirdik, çıkışı kapalı. VOLTAJ düğmesini 12,80’e çevir.
- bilgi: Kaynağın kabloları boşta, hiçbir yere bağlı değil.
- neden: Robotta bu karta akü gerilimi gelecek. Akünün anma gerilimi 12,8 V.
- doğru hareket 1: ayarla dugme:V → deger:V
- tamam: Gerilim 12,80 V.

## 8. akim10  [Ayar]
- talimat: AKIM düğmesini 0,50’ye indir.
- bilgi: 0,50 A bizim önerimiz. Kart boştayken çok az akım çeker, bu ona yeter.
- neden: Gözden kaçan bir köprü varsa akım burada durur, hasar küçük kalır. Kart yine de bozulabilir. Yüklü ölçümde sınır 2 A olacak, on beşinci derste.
- doğru hareket 1: ayarla dugme:A → deger:A
- tamam: Akım sınırı 0,50 A.

## 9. kiskac10  [Ayar]
- talimat: Kaynağın kırmızı kıskacını kırmızı telin boş ucuna tuttur.
- bilgi: Kart robota bağlı değil. Kaynak yalnız bu karta gidecek.
- neden: Çıkış kapalıyken bağlanır. Kıskaç elinden kayarsa ucunda elektrik olmaz.
- ekrandaki etiketler: kırmızı tel · siyah tel
- doğru hareket 1: kiskac k:arti → ua:g20p
  - yanlış (ub:g20n): Kırmızı kıskacı siyah tele taktın: giriş ters olurdu. Bu kartta ters bağlantı koruması yok, çıkışı açınca bozulurdu.
  - yanlış (rg:OUT+): Kırmızı kıskacı kartın çıkışına taktın. 12,8 V tersten girerdi, kart bozulabilirdi. Kırmızı telin boş ucuna götür.
  - yanlış (rg:OUT-): Kırmızı kıskacı çıkışın eksisine taktın. Eksiler kartta ortak sayılır: çıkışı açınca kısa devre olurdu.
- iş 2 talimatı: Siyah kıskacı siyah telin boş ucuna tuttur.
- doğru hareket 2: kiskac k:eksi → ub:g20n
  - yanlış (ua:g20p): Siyah kıskacı kırmızı tele taktın. Orada kaynağın artısı var: çıkışı açınca artı ile eksi doğrudan birleşirdi.
  - yanlış (rg:OUT+): Siyah kıskacı OUT+’ya taktın. Kartın çıkışı kaynağın eksisiyle kısa devre olurdu. Siyah telin boş ucuna götür.
  - yanlış (rg:OUT-): Siyah kıskacı çıkışın eksisine taktın. Akım giriş telinden değil karttan dönerdi, lehimlediğin siyah tel denenmemiş kalırdı.
- tamam: Artı kırmızıda, eksi siyahta.

## 10. ac10  [Ayar]
- talimat: Kaynağın çıkış düğmesine bas. Kaynağın ışığına ve ölçü aletine bak.
- bilgi: CV ışığı yanmalı. CC bir an yanabilir, yanık kalırsa hemen kapat.
- neden: İlk bakılacak yer kaynak: 12,8’de duruyorsa bağlantı doğru.
- farkli: İlk sayı her kartta başkadır, 1 ile 25 V arası olabilir. 0 yazıyorsa kapat, lehimi yeniden ölç.
- doğru hareket 1: bas dugme:cikis → acik
  - alet: ekran 17.4
- tamam: Çıkış 17.4 V: göğüs ekranına fazla. İyi ki bağlamadık.

## 11. ayar10  [Ayar]
- talimat: Tornavidayı en soldaki trimpota götür. Ölçü aletinde 12,0 okuyana kadar çevir.
- bilgi: Hangisinin gerilim olduğu satıcıda yazmıyor, en soldaki bizim tahminimiz. Seninkinde sayı değişmiyorsa öbürünü dene.
- neden: Gerçek kartta kural şu: sayıyı değiştireni bul. Bir tur çevir, sayı kımıldamıyorsa geri al, öbürüne geç.
- bak: Çevirdiğin vidanın üstüne kalemle V yaz. Öbür ikisine bir daha dokunma.
- farkli: Üçü de sayıyı değiştirmiyorsa soldaki vida sona dayanmış olabilir. Onu on tur kadar ters yöne çevir. Yine kımıldamazsa kartı kullanma.
- ekrandaki etiketler: 1 · 2 · 3
- doğru hareket 1: ayarla alet:tornavida → ayar:rg
  - yanlış (ayar:rg2): Ortadakini çevirirdin. Bu çizimde o gerilimi değiştirmez, akım ayarını bozmuş olurdun. Gerçekte de sayı kımıldamıyorsa geri al.
  - yanlış (ayar:rg3): Sağdakini çevirirdin. Bu çizimde o gerilimi değiştirmez, akım ayarını bozmuş olurdun. Gerçekte de sayı kımıldamıyorsa geri al.
  - alet: ekran 12.0
- tamam: Ölçü aletinde 12.0 V. Göğüs ekranının istediği bu.

## 12. boya10  [Ayar]
- talimat: Ayarladığın vidanın üstüne bir damla boya bırak.
- neden: Robot sallanırken vida dönerse boya çatlar, gerilimin değiştiğini görürsün.
- farkli: Sayı oynadıysa boya kurumadan yeniden ayarla.
- doğru hareket 1: boya alet:boya → ayar:rg
  - yanlış (ayar:rg2): Ortadaki vidayı boyardın. Ayarladığın vida açıkta kalır, sallanınca döndüğünü kimse görmezdi.
  - yanlış (ayar:rg3): Sağdaki vidayı boyardın. Ayarladığın vida açıkta kalır, sallanınca döndüğünü kimse görmezdi.
  - alet: ekran 12.0
- tamam: Boyadan sonra da 12.0 V.

## 13. kapat10  [Ayar]
- talimat: Sökmeden önce kaynağın çıkışını kapat. Ölçü aletinde sayının 0’a inişini izle.
- neden: Karttaki kondansatörler biraz elektrik tutar. Sayı 0 olmadan uçlara dokunma.
- doğru hareket 1: bas dugme:cikis → kapali
- tamam: Ölçü aletinde 0,0. Kaynağı söküp kaldırıyoruz.

## 14. ortu10  [Ayar]
- talimat: Kaynak gitti. Yalıtım bandını çıkış pedlerinin üstüne koy.
- bilgi: Kısa tellerin uçlarını ayrı ayrı sardık. Göğüs ekranının telleri buraya on beşinci derste lehimlenecek.
- neden: Çıkış o güne kadar boş kalacak. Açık ped bir metale değerse kısa devre olur.
- bak: Bu ayar yüksüz yapıldı. Yüklü ölçüm on beşinci derste, ondan önce ekran bağlanmaz.
- ekrandaki etiketler: çıkış pedleri
- doğru hareket 1: koy yalıtım bandı → yer:ortu
- tamam: Regülatör 12,0 V’a ayarlı, boyalı, çıkışı örtülü.

## 15. sv3-arti  [C kartı]
- talimat: Kafanın iki motoru C kartından beslenecek. XL4016 C’den gelen kırmızı teli C kartında V+ vidasına tak.
- bilgi: XL4016 C soldaki kart, beşinci derste 6,00 V’a ayarlandı. Telin öbür ucunu onun OUT+ vidasına biz taktık.
- neden: Bu tel hâlâ tezgâhta takılır. Kartlar robota girince vidalar dar yerde kalır.
- bak: XL4016’nın üstünde “C 6 V” etiketi ve boya duruyor mu? Boya çatlaksa önce yeniden ayarla.
- ekrandaki etiketler: OUT+ · V+ · GND
- doğru hareket 1: bagla 6 V’un kırmızı teli (b:sv3p) → dc:V+
  - yanlış (dc:GND): Artıyı GND vidasına takardın, siyah tel de V+’ya kalırdı. Karttaki büyük kondansatör ters gerilim görür, patlayabilirdi.
  - yanlış (dc:PAN, dc:TILT): 6 V’u bir sinyal pinine takardın. Oraya servo kartının ince çıkışı gelecek: 6 V o çıkışı bozabilirdi.
- tamam: 6 V’un artısı V+’da. Siyahı OUT−’den GND’ye biz taktık.

## 16. kadran-sv3  [C kartı]
- talimat: İki teli hemen ölçelim. Düğmeyi ses bölümüne çevir.
- neden: Buradaki ters kutup iki motoru birden bozar.
- doğru hareket 1: cevir kadran → ses
- tamam: Ses bölümü hazır.

## 17. olc-sv3  [C kartı]
- talimat: Kırmızı ucu XL4016’nın OUT+ vidasına değdir.
- neden: C kartında büyük bir kondansatör var. Ters gerilimde şişer, patlayabilir.
- farkli: GND ile kısa bir bip olup susması olağan: kondansatör doluyor. Sürekli ötüyorsa artı ile eksi bir yerde değiyor, teli sök ve bak.
- ekrandaki etiketler: OUT+ · OUT− · V+ · GND
- doğru hareket 1: olc prob:kirmizi → olc:xc:OUT+
  - yanlış (olc:xc:OUT-): Burası OUT−. Oradan başlasaydın artı teli denenmemiş kalırdı.
  - yanlış (olc:dc:V+): Burası varış yeri, siyahın sırası. Önce XL4016’nın OUT+ vidasına.
  - yanlış (olc:dc:GND): Burası C kartının eksisi. Artı telin başından, OUT+’dan başla.
- iş 2 talimatı: Siyah ucu C kartının V+ vidasına değdir. Ötmeli.
- doğru hareket 2: olc prob:siyah → olc:dc:V+
  - yanlış (olc:xc:OUT+): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:xc:OUT-): Burası aynı kartın eksisi. Ölçseydin susardı, ama telin nereye gittiğini söylemezdi.
  - yanlış (olc:dc:GND): Bunun da sırası gelecek. Önce ötmesi gereken yer: V+.
  - alet: ekran 0, ötüyor
  - olunca: Öttü: artı yol tamam.
- iş 3 talimatı: Şimdi yanındaki GND vidasına. Kısa bir bip olabilir, sürekli ötmemeli.
- doğru hareket 3: olc prob:siyah → olc:dc:GND
  - yanlış (olc:xc:OUT+): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:xc:OUT-): Burası aynı kartın eksisi. Ölçseydin susardı, ama telin nereye gittiğini söylemezdi.
  - yanlış (olc:dc:V+): V+’yı ölçtün, öttü. Şimdi ötmemesi gereken vida: GND.
  - alet: ekran 1
- biz ölçtük: OUT− ile GND: öttü
- biz ölçtük: C kartında V+ ile GND: ses yok / ekran 1
- tamam: Artı artıya, eksi eksiye gidiyor.

## 18. kadran-dcv10b  [Kafa hattı]
- talimat: Buradan sonrası robotun üstünde. Düğmeyi DC gerilimde 20 yazan yere çevir.
- bilgi: Akü fişi ayrı, bütün sigortalar çıkık olmalı. Önceki derslerin tellerini çizimde gizledik, robotta yerlerinde kalır.
- neden: Fişe ve sigortalara baksan da el sokmadan önce ölçülür. Unutulan tek bir sigorta hattı canlı tutar.
- bak: Aleti önce bir pilde dene. Pilde sayı göstermiyorsa buradaki 0’a güvenme.
- doğru hareket 1: cevir kadran → DCV20
- tamam: Alet gerilim ölçmeye hazır.

## 19. olc-sifir10  [Kafa hattı]
- talimat: Kırmızı ucu anahtarlı baranın A3 saplamasına değdir.
- neden: Yanlışlıkla takılı kalmış bir sigorta ya da akü fişi burada görünmeyebilir. O yüzden fişe ve yuvalara gözünle de bak.
- farkli: Birkaç volt bile görürsen dur. Akü fişini ve ana sigortayı kontrol et.
- ekrandaki etiketler: A3 · Y3
- doğru hareket 1: olc prob:kirmizi → olc:ab:S3
  - yanlış (olc:yb:S3): Burası eksi bara, siyahın yeri. Ölçerdi ama önüne eksi koyardı.
- iş 2 talimatı: Siyah ucu yıldız barasının Y3 saplamasına değdir. 0 olmalı.
- doğru hareket 2: olc prob:siyah → olc:yb:S3
  - yanlış (olc:ab:S3): Orada zaten kırmızı uç var. İki uç aynı yerde hep 0 gösterir, canlı hattı ölü sanırdın.
  - alet: ekran 0.00
- tamam: 0.00 V: barada gerilim yok. Öteki teller canlı olabilir: akü fişinin ayrı olduğuna gözünle bak.

## 20. g16-bara  [Kafa hattı]
- talimat: XL4016 C elektriği baradan alır. 5 A’lik sigorta yuvasının kısa telini A2 saplamasına geçir.
- bilgi: Yuva şimdi boş. İki kuyruğunu biz lehimledik, makaron geçirdik.
- neden: Kafa motorları anahtarlı baradan beslenir: mantara basınca onlar da durur. Yuva baraya yakın durur ki arkasındaki tel korunsun.
- ekrandaki etiketler: A1 · A2 · A3 · A4
- doğru hareket 1: bagla yuvanın kısa teli (a:g16u) → ab:S2
  - yanlış (ab:S1, ab:S3): Dolu bir saplamaya takardın: orada köprülerle birlikte dört halka var. Beşincisiyle somun iyi tutmaz, ek yeri ısınır. Yeri A2.
  - yanlış (ab:S4): Başka saplamaya takardın. Çalışırdı, ama arıza ararken kayıttaki yerinde bulamazdın. Yeri A2.
  - yanlış (yb:S1, yb:S2, yb:S3, yb:S4, yb:S5): Artı hattını eksi baraya takardın. Yuvaya sigorta konunca artı yerine eksi gider, C kartı çalışmazdı.
- tamam: Kafa hattı A2’de.

## 21. g16-giris  [Kafa hattı]
- talimat: Yuvadan çıkan teli XL4016 C’nin girişinde IN+ vidasına tak.
- neden: Akü gerilimi girişten girer, 6 V çıkıştan çıkar. Tel OUT+’ya takılsaydı kafa motorlarına 6 V yerine 12 V giderdi.
- bak: Teli taktıktan sonra çek. Kalın tel vidada ezilmeden kalıyorsa kolayca kayar.
- ekrandaki etiketler: IN+ · IN− · OUT+
- doğru hareket 1: bagla yuvadan gelen kırmızı tel (b:g16p) → xc:IN+
  - yanlış (xc:IN-): Artıyı eksi vidasına takardın, giriş ters olurdu. Bu kartta da ters bağlantı koruması yok, ilk elektrikte bozulurdu.
- tamam: Artı girişte. Siyahı IN−’ye biz taktık.

## 22. g16-yildiz  [Kafa hattı]
- talimat: XL4016 C’nin siyah telini yıldız barasında Y2’ye geçir.
- neden: Artısı A2’de, eksisi Y2’de: aynı numara. Arıza ararken ikisini birlikte bulursun.
- ekrandaki etiketler: Y1 · Y2 · Y3
- doğru hareket 1: bagla XL4016 C’nin siyah teli (b:g16n) → yb:S2
  - yanlış (ab:S1, ab:S2, ab:S3, ab:S4): Kartın eksisini artı baraya takardın. Röle çekince C kartının eksisi 12 V’a çıkar: kafa çalışmaz, sinyal telinden servo kartı bozulabilirdi.
  - yanlış (yb:S1, yb:S3, yb:S4): Dolu bir saplamaya takardın: orada köprülerle birlikte dört halka var. Beşincisiyle somun iyi tutmaz, ek yeri ısınır. Yeri Y2.
  - yanlış (yb:S5): Başka saplamaya takardın. Çalışırdı, ama arıza ararken kayıttaki yerinde bulamazdın. Yeri Y2.
- tamam: Eksi Y2’de.

## 23. a2-somun  [Kafa hattı]
- talimat: A2 somununu sık.
- bilgi: A2’de ikinci dersten sağ sürücünün halkası da var, burada göstermedik. İki halkayı birlikte sık.
- neden: Gevşek halka sallandıkça temas eder, bırakır. Kafa bir an çalışır bir an durur.
- doğru hareket 1: sik alet:anahtar → somun:ab:S2
- tamam: A2 sıkı. Y2’yi biz sıktık.

## 24. g20-f6  [Ekran hattı]
- talimat: Ayarladığın regülatör panelde. Kırmızı telini sigorta kutusunda F6’nın çıkışına tak.
- bilgi: Yeri sigorta kutusunun sağı: öneri, yerleştirmeden önce kartını ölç. Boşluk 37 mm, kart da 37 mm (tahmin): hiç pay yok.
- neden: F6 ana anahtardan sonra, röleden öncedir. Mantara basınca motorlar durur, göğüs ekranı açık kalır.
- bak: Sığmazsa zorlama, delik de açma. Başka bir yer seç, önce ekibe sor.
- ekrandaki etiketler: F4 · F5 · F6
- doğru hareket 1: bagla kırmızı tel (a:g20p) → sk:F6
  - yanlış (sk:F1): F1’den alırdın. Oranın sigortası 20 A, bu tele çok büyük: tel ezilince sigorta geç atar, tel yanardı.
  - yanlış (sk:F2, sk:F3, sk:F4): Başka bir hattın çıkışından alırdın. O hattın sigortası bu ekrana göre seçilmedi: ikisinden biri atınca ikisi de kesilirdi. Ekranın yuvası F6, 3 A.
  - yanlış (sk:F5): F5’ten alırdın. Orası mantarın hattı: göğüs ekranı akımı aşınca F5 atar, robot sebepsiz dururdu.
- tamam: Ekran hattı F6’dan beslenecek.

## 25. g20-yildiz  [Ekran hattı]
- talimat: Regülatörün siyah telini Y5’e geçir.
- neden: Eksi yolu da yıldızda biter. Şaseye ya da başka bir kartın eksisine bağlanmaz.
- ekrandaki etiketler: Y3 · Y4 · Y5
- doğru hareket 1: bagla siyah tel (b:g20n) → yb:S5
  - yanlış (ab:S1, ab:S2, ab:S3, ab:S4): Ekran hattının eksisini artı baraya takardın. Röle çekince kartın eksisi 12 V’a çıkar: ekran açılmaz, sonradan bağlanan görüntü kablosu da bozulabilirdi.
  - yanlış (yb:S1, yb:S2, yb:S3, yb:S4): Dolu bir saplamaya takardın: orada köprülerle birlikte dört halka var. Beşincisiyle somun iyi tutmaz, ek yeri ısınır. Yeri Y5.
- tamam: Ekran hattının iki ucu da yerinde.

## 26. f6-etiket  [Ekran hattı]
- talimat: “F6 BOŞ · DERS 15” etiketini F6 yuvasının üstüne koy.
- bilgi: Sigortası 3 A olacak. On yedinci derste öbür sigortalar takılırken bu yuva boş kalır.
- neden: Regülatörün yüklü ölçümü daha yapılmadı, çıkış pedleri de boş. F6 takılırsa denenmemiş kart elektrik alır.
- ekrandaki etiketler: F6 yuvası
- doğru hareket 1: koy F6 BOŞ etiketi → yer:f6
- tamam: F6 on beşinci derse kadar boş.

## 27. p03-k4  [Sinyaller]
- talimat: Pan, kafanın sağa sola dönüşü. Sarı teli servo kartında K4’ün sarı pinine tak.
- bilgi: Sayma K0’dan başlar. K0–K3 sağ kolun, K5–K8 sol kolun: onların tellerini çizimde gizledik.
- neden: Program her motora kanal numarasıyla seslenir. Bir kayarsan başka bir motor oynar.
- bak: K3’ten sonra küçük bir boşluk var. Yalnız sinyal takılır. Kırmızı V+ sırası boş kalır: 6 V motora C kartından gider.
- ekrandaki etiketler: K0 · K4 · K8 · K12
- doğru hareket 1: bagla sarı pan teli (a:p03p) → pca:K4
  - yanlış (pca:K0): K0’a takardın. Orası sağ kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K4.
  - yanlış (pca:K1): K1’e takardın. Orası sağ kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K4.
  - yanlış (pca:K2): K2’ye takardın. Orası sağ kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K4.
  - yanlış (pca:K3): K3’e takardın. Orası sağ kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K4.
  - yanlış (pca:K5): K5’e takardın. Orası sol kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K4.
  - yanlış (pca:K6): K6’ya takardın. Orası sol kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K4.
  - yanlış (pca:K7): K7’ye takardın. Orası sol kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K4.
  - yanlış (pca:K8): K8’e takardın. Orası sol kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K4.
  - yanlış (pca:K9): K9’a takardın. Orası tilt motorunun kanalı: program eğil deyince kafa dönerdi.
  - yanlış (pca:K10): K10’a takardın. Orası bir sonarın kanalı: sonar sorusu motora gider, kafa titreyebilirdi. Doğrusu K4.
  - yanlış (pca:K11): K11’e takardın. Orası bir sonarın kanalı: sonar sorusu motora gider, kafa titreyebilirdi. Doğrusu K4.
  - yanlış (pca:K12): K12’ye takardın. Orası bir sonarın kanalı: sonar sorusu motora gider, kafa titreyebilirdi. Doğrusu K4.
  - yanlış (pca:K13): K13’e takardın. Orası boş bir kanal, program oraya komut göndermez: kafa dönmezdi. Doğrusu K4.
  - yanlış (pca:K14): K14’e takardın. Orası boş bir kanal, program oraya komut göndermez: kafa dönmezdi. Doğrusu K4.
  - yanlış (pca:K15): K15’e takardın. Orası boş bir kanal, program oraya komut göndermez: kafa dönmezdi. Doğrusu K4.
  - yanlış (pca:K4V): V+ pinine takardın, orası kırmızı sıra. Sinyal yerine boş bir besleme pini gelir, kafa hiç kımıldamazdı. Sarı sıraya tak.
- tamam: Pan sinyali K4’ten çıkıyor.

## 28. p03-pan  [Sinyaller]
- talimat: Öbür ucunu C kartında PAN girişine tak.
- neden: Kart bu sinyali 6 V ile birleştirip motorun üç telli fişine verir.
- ekrandaki etiketler: PAN · TILT
- doğru hareket 1: bagla sarı pan teli (b:p03p) → dc:PAN
  - yanlış (dc:TILT): Pan telini TILT’e takardın. Program kafayı döndürmek isteyince kafa eğilir, yanlış motor zorlanırdı.
- tamam: Pan hattı tamam. Tilt teli de hazır: kart ucunu biz taktık.

## 29. p03-k9  [Sinyaller]
- talimat: Tilt, kafanın öne arkaya eğilişi. Mavi teli K9’un sarı pinine tak.
- bilgi: K8, sol kolun son kanalı. K9 hemen sağında.
- neden: Tilt motoru kafanın ağırlığını taşır. Yanlış komut alırsa kafa bir anda düşer.
- ekrandaki etiketler: K4 · K8 · K12
- doğru hareket 1: bagla mavi tilt teli (a:p03t) → pca:K9
  - yanlış (pca:K0): K0’a takardın. Orası sağ kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K9.
  - yanlış (pca:K1): K1’e takardın. Orası sağ kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K9.
  - yanlış (pca:K2): K2’ye takardın. Orası sağ kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K9.
  - yanlış (pca:K3): K3’e takardın. Orası sağ kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K9.
  - yanlış (pca:K5): K5’e takardın. Orası sol kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K9.
  - yanlış (pca:K6): K6’ya takardın. Orası sol kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K9.
  - yanlış (pca:K7): K7’ye takardın. Orası sol kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K9.
  - yanlış (pca:K8): K8’e takardın. Orası sol kolun kanalı: kol oynarken kafa da oynardı. Doğrusu K9.
  - yanlış (pca:K10): K10’a takardın. Orası bir sonarın kanalı: sonar sorusu motora gider, kafa titreyebilirdi. Doğrusu K9.
  - yanlış (pca:K11): K11’e takardın. Orası bir sonarın kanalı: sonar sorusu motora gider, kafa titreyebilirdi. Doğrusu K9.
  - yanlış (pca:K12): K12’ye takardın. Orası bir sonarın kanalı: sonar sorusu motora gider, kafa titreyebilirdi. Doğrusu K9.
  - yanlış (pca:K13): K13’e takardın. Orası boş bir kanal, program oraya komut göndermez: kafa eğilmezdi. Doğrusu K9.
  - yanlış (pca:K14): K14’e takardın. Orası boş bir kanal, program oraya komut göndermez: kafa eğilmezdi. Doğrusu K9.
  - yanlış (pca:K15): K15’e takardın. Orası boş bir kanal, program oraya komut göndermez: kafa eğilmezdi. Doğrusu K9.
  - yanlış (pca:K4V): V+ pinine takardın, orası kırmızı sıra. Sinyal yerine boş bir besleme pini gelir, kafa hiç kımıldamazdı. Sarı sıraya tak.
- tamam: Kafanın iki sinyali de yerinde.

## 30. g22-in2  [Sinyaller]
- talimat: Bu ince tel “bara enerjili mi” haberini taşır. PC817 modülünde IN2 ağzına tak.
- bilgi: Öbür ucu A4 saplamasında, kendi 2 A yuvasından geçiyor: biz bağladık. Yuva şimdi boş.
- neden: Program röleye “çek” der, sonra buradan bakar: bara gerçekten açıldı mı? Kontak yapışırsa da buradan anlar.
- bak: IN1’de dokuzuncu dersin teli var, ona dokunma. O mantarın haberi.
- ekrandaki etiketler: IN1 · IN2
- doğru hareket 1: bagla bara haberinin kırmızı teli (b:g22p) → oc:IN2
  - yanlış (oc:IN1): IN1’e takardın. Mantardan gelen artı da orada, ikisi birleşirdi: mantara bassan da bobin baradan beslenir, röle bırakmazdı.
  - yanlış (oc:G.IN1, oc:G.IN2): Artıyı G ağzına takardın. G toprağa gidecek: yuvaya sigorta konunca kısa devre olur, sigorta atardı.
- tamam: Baranın haberi IN2’de.

## 31. kadran-son10  [Ölç]
- talimat: Hiçbir yerde elektrik yok. Düğmeyi ses bölümüne çevir.
- bilgi: Bir tel daha kaldı: haberin siyah teli. Onu bilerek en sona bıraktık.
- neden: Yuvalar boş, her hattı iki parça halinde ölçeceğiz.
- doğru hareket 1: cevir kadran → ses
- tamam: Ses bölümü hazır.

## 32. olc-kafa  [Ölç]
- talimat: Kafa hattı: kırmızı ucu A2 saplamasına değdir.
- neden: Yuva boşken iki yanı ayrı durmalı. Ayrı değilse akım sigortayı atlar, tel korunmaz.
- farkli: Kart yanı da ötüyorsa yuva köprülenmiş ya da içinde sigorta var. Yuvayı aç, bak.
- ekrandaki etiketler: A2 · bara yanı · kart yanı
- doğru hareket 1: olc prob:kirmizi → olc:ab:S2
  - yanlış (olc:y5:a): Burası varış yeri, siyahın sırası. Önce A2’ye.
  - yanlış (olc:y5:b): Burası yuvanın kart yanı. Baradan başlamazsan ilk parçayı ölçmemiş olursun.
  - yanlış (olc:yb:S2): Burası eksi bara. Artı yolu A2’den başlar.
- iş 2 talimatı: Siyah ucu yuvanın baraya yakın metaline değdir. Ötmeli.
- doğru hareket 2: olc prob:siyah → olc:y5:a
  - yanlış (olc:ab:S2): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:y5:b): Bunun da sırası gelecek. Önce ötmesi gereken yer: bara yanı.
  - yanlış (olc:yb:S2): Burası eksi bara. Susardı, ama yuvayı denememiş olurdun.
  - alet: ekran 0, ötüyor
  - olunca: Öttü: baradan yuvaya yol var.
- iş 3 talimatı: Şimdi yuvanın öbür metaline. Sigorta yok: ötmemeli.
- doğru hareket 3: olc prob:siyah → olc:y5:b
  - yanlış (olc:ab:S2): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:y5:a): Bara yanını ölçtün, öttü. Şimdi yuvanın öbür yanı.
  - yanlış (olc:yb:S2): Burası eksi bara. Susardı, ama yuvayı denememiş olurdun.
  - alet: ekran 1
- biz ölçtük: Yuvanın kart yanı ile IN+: öttü
- biz ölçtük: IN− ile Y2: öttü
- biz ölçtük: IN+ ile Y2: ses yok / ekran 1
- tamam: Yol sigortadan geçiyor, atlayan tel yok.

## 33. olc-ekran  [Ölç]
- talimat: Ekran hattı: kırmızı ucu F6’nın çıkış diline değdir.
- neden: Kart tezgâhtan panele taşındı. Lehim bu sırada kopmuş ya da teller yer değiştirmiş olabilir.
- farkli: IN− ile bir an ötüp susarsa kondansatör doluyor. Sürekli ötüyorsa pedler köprülenmiştir.
- ekrandaki etiketler: F6 · IN+ · IN−
- doğru hareket 1: olc prob:kirmizi → olc:sk:F6
  - yanlış (olc:sk:F5): Burası F5, mantarın hattı. Oradan ölçseydin susardı, ekran hattını kopuk sanırdın.
  - yanlış (olc:rg:IN+): Burası varış yeri, siyahın sırası. Önce F6’nın çıkışına.
  - yanlış (olc:rg:IN-): Burası girişin eksisi. Artı yolu F6’dan başlar.
- iş 2 talimatı: Siyah ucu regülatörün IN+ pedine değdir. Ötmeli.
- doğru hareket 2: olc prob:siyah → olc:rg:IN+
  - yanlış (olc:sk:F5): Burası F5, başka bir hat. Susardı, regülatörün lehimini denememiş olurdun.
  - yanlış (olc:sk:F6): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:rg:IN-): Bunun da sırası gelecek. Önce ötmesi gereken yer: IN+.
  - alet: ekran 0, ötüyor
  - olunca: Öttü: F6’dan karta yol var.
- iş 3 talimatı: Şimdi IN− pedine. Kısa bir bip olabilir, sürekli ötmemeli.
- doğru hareket 3: olc prob:siyah → olc:rg:IN-
  - yanlış (olc:sk:F5): Burası F5, başka bir hat. Susardı, regülatörün lehimini denememiş olurdun.
  - yanlış (olc:sk:F6): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:rg:IN+): IN+’yı ölçtün, öttü. Şimdi ötmemesi gereken ped: IN−.
  - alet: ekran 1
- biz ölçtük: IN− ile Y5: öttü
- biz ölçtük: F5 çıkışı ile IN+: ses yok / ekran 1
- biz ölçtük: F6 çıkışı ile Y5: ses yok / ekran 1
- tamam: F6 yalnız regülatörün artısına gidiyor.

## 34. olc-6v  [Ölç]
- talimat: Servo kartında K4’ün ortadaki V+ pinine kırmızı ucu değdir.
- neden: Dağıtım kartlarının 6 V’u servo kartında birleşmemeli. Birleşirse üç XL4016 birbirine karşı çalışır, ısınır.
- farkli: Ötüyorsa servo kartına üç telli bir kablo takılmıştır. Yalnız sinyal teli kalmalı.
- ekrandaki etiketler: K4 V+ · V+
- doğru hareket 1: olc prob:kirmizi → olc:pca:K4V
  - yanlış (olc:dc:V+): Burası varış yeri, siyahın sırası. Önce servo kartının V+ pinine.
  - yanlış (olc:dc:GND): Burası C kartının eksisi. Biz iki artıyı karşılaştırıyoruz, servo kartının V+ pininden başla.
- iş 2 talimatı: Siyah ucu C kartının V+ vidasına değdir. Ötmemeli.
- doğru hareket 2: olc prob:siyah → olc:dc:V+
  - yanlış (olc:pca:K4V): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:dc:GND): Burası GND. Susardı, ama iki 6 V’un ayrı olduğunu göstermezdi.
  - alet: ekran 1
- biz ölçtük: K4 ile PAN: öttü
- biz ölçtük: K9 ile TILT: öttü
- biz ölçtük: K4 ile TILT: ses yok / ekran 1
- tamam: Kafanın 6 V’u servo kartına değmiyor.

## 35. olc-haber  [Ölç]
- talimat: Bara haberi: kırmızı ucu 2 A yuvasının modüle yakın metaline değdir.
- neden: Dokuzuncu dersin sonunda söz vermiştik: baraya yeni tel gelince mantarın hattı yeniden ölçülür.
- farkli: IN1 ile ötüyorsa bara bobini besler, acil stop çalışmaz. Teli IN2’ye al, yeniden ölç.
- ekrandaki etiketler: modül yanı · IN1 · IN2
- doğru hareket 1: olc prob:kirmizi → olc:y2:b
  - yanlış (olc:y2:a): Burası yuvanın bara yanı. Yuva boş, buradan modüle yol yok: teli kopuk sanırdın.
  - yanlış (olc:oc:IN2): Burası varış yeri, siyahın sırası. Önce yuvanın modül yanına.
  - yanlış (olc:oc:IN1): Burası mantarın haberi. Önce yuvanın modül yanına.
- iş 2 talimatı: Siyah ucu IN2 vidasına değdir. Ötmeli.
- doğru hareket 2: olc prob:siyah → olc:oc:IN2
  - yanlış (olc:y2:a): Burası yuvanın öbür yanı. Sigorta yok, susardı; modüle giden tel denenmezdi.
  - yanlış (olc:y2:b): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:oc:IN1): Bunun da sırası gelecek. Önce ötmesi gereken ağız: IN2.
  - alet: ekran 0, ötüyor
  - olunca: Öttü: haber teli yerinde.
- iş 3 talimatı: Şimdi IN1 vidasına. Ötmemeli.
- doğru hareket 3: olc prob:siyah → olc:oc:IN1
  - yanlış (olc:y2:a): Burası yuvanın öbür yanı. Sigorta yok, susardı; modüle giden tel denenmezdi.
  - yanlış (olc:y2:b): Orada zaten kırmızı uç var. İki uç aynı yerde hep öter, teli sağlam sanırdın.
  - yanlış (olc:oc:IN2): IN2’yi ölçtün, öttü. Şimdi ötmemesi gereken ağız: IN1.
  - alet: ekran 1
- biz ölçtük: A4 ile yuvanın bara yanı: öttü
- biz ölçtük: A3 ile IN1, yani rölenin 86 ucu: ses yok / ekran 1
- biz ölçtük: IN2’nin G ağzı ile Y5, siyah tel takılmadan: öttü
- biz ölçtük: A3 ile Y3, artı ile eksi bara: ses yok / ekran 1
- biz ölçtük: IN2 ile Y5: ses yok / ekran 1
- tamam: Baranın haberi yalnız IN2’de. Mantarın hattına değmiyor.

## 36. g22-yildiz  [Ölç]
- talimat: Dersin son teli: haberin siyah telini Y5’e, öbür halkanın üstüne geçir.
- bilgi: Öbür ucu IN2’nin yanındaki G ağzında, biz taktık. Ucundaki 5 cm’lik kalın parça pabuç iyi tutsun diye.
- neden: Modülün G’si üst katın eksisine zaten bağlı, az önce ölçtük. Bu tel önce takılsaydı üst kattaki kopuk bir eksi teli gizlerdi.
- ekrandaki etiketler: Y3 · Y4 · Y5
- doğru hareket 1: bagla bara haberinin siyah teli (b:g22n) → yb:S5
  - yanlış (ab:S1, ab:S2, ab:S3, ab:S4): Haberin eksisini artı baraya takardın. PC817’nin iki G’si ortak: toprak artıya bağlanır, röle çekince kısa devre olurdu.
  - yanlış (yb:S1, yb:S2, yb:S3, yb:S4): Dolu bir saplamaya takardın: orada köprülerle birlikte dört halka var. Beşincisiyle somun iyi tutmaz, ek yeri ısınır. Yeri Y5.
- tamam: Bütün teller yerinde.

## 37. y5-somun  [Ölç]
- talimat: Y5 somununu sık.
- bilgi: Yaylı pul ezilip düzleşince yeter.
- neden: Ekranın ve bara haberinin eksisi bu somunda.
- bak: Bitirince bak: F6 boş, iki hat yuvası boş, akü fişi ayrı, regülatörün çıkışı örtülü.
- doğru hareket 1: sik alet:anahtar → somun:yb:S5
  - yanlış (somun:yb:S2): Burası Y2, onu az önce sıktık. Y5 gevşek kalır, ekranın eksisi sallandıkça kopardı.
- tamam: Y5 sıkı. Panelin çıkışları hazır, hiçbirinde elektrik yok.

## Bitiş: Elektrik vermeden önce
Göğüs regülatörü 12,0 V’a ayarlandı, kafanın ve ekranın hatları bağlandı. Hepsi elektriksiz ölçüldü.
UYARI: F6’yı takma, göğüs ekranını bağlama, regülatörün çıkışını örtülü bırak. On yedinci ders önce yapılır: ilk enerjide F6 boş kalır. Sonra on beşinci derste regülatörü yükle ölçersin, F6 ve ekran ondan sonra takılır.
Sıra:
- Regülatörün giriş tellerini lehimle, kaynak yokken kutbunu ölç.
- Kaynak: 12,80 V, akım sınırı 0,50 A (öneri). Önce ölçü uçları, sonra kıskaçlar, en son çıkış düğmesi.
- Çıkışı 12,0 V’a getir, vidayı boya. Kaynağı kapat, sök, çıkış pedlerini ört.
- C kartını tezgâhta bağla, ölç. Sonrası robotun üstünde: önce barayı ölç, 0 olmalı.
- Bizim taktığımız ve ölçtüğümüz her şeyi robotta sen yapacaksın.
- Aşağıdaki listeyi sırayla ölç. PC817’nin siyah telini en son tak.
- Hiçbir sigorta takılı kalmasın.
Açık duran bölüm, On beşinci ve on yedinci dersten önce oku:
- Rehberde on yedinci ders, on beşinci dersten önce yapılır: önce ilk enerji, sonra göğüs ekranı.
- İlk enerjide öbür sigortalar takılırken F6 boş kalır. Regülatörün çıkış pedleri yalıtılı durur.
- Yüklü ölçüm on beşinci derste: tezgâh kaynağı 12,8 V, sınır 2 A, çıkışta 24 Ω direnç. 11,4 ile 12,6 V arası okunmalı.
- O ölçümden önce akü fişini ayır, regülatörün tellerini F6’dan ve Y5’ten çıkar: öneri. Tezgâh kaynağı robota bağlı bir karta elektrik vermesin.
- Mantara basınca kafa motorları ve bara haberi kesilir. Göğüs regülatörünün girişi canlı kalır.
Parça notları:
- 24 Ω, en az 10 W direnç alışveriş listesinde yok. Yüklü ölçüm onunla yapılır.
- F6 için 18 AWG tele uyan 6,4 mm dişi uç alışveriş listesinde yok.
- Regülatörün altına burç ve vida alışveriş listesinde yok. Kartın altındaki pedler panele değmemeli.
- 22 AWG tel listede var, ama satıcıda stok yok yazıyor.
- Regülatörün ölçüsü tahmin: kart gelince ölç. Kutunun sağındaki 37 mm’lik boşluğa sığmazsa zorlama, yeri yeniden seç.
- Hangi trimpotun gerilim olduğu satıcıda yazmıyor. Sayıyı değiştireni bul.
- Kayıtta bu kartın ucu vidalı yazıyor, satıcı fotoğrafında lehim pedi var. Gelen karta göre bağla.
- PC817’nin IN ve G sırası tahmin. Kartın üstündeki yazıyı oku.
Ölçüm listesi:
- Kırmızı telin ucu ile IN+, siyah telin ucu ile IN−: öter
- Kırmızı telin ucu ile IN−: sürekli ötmez
- Regülatör çıkışı, yüksüz, DC 200: 11,9 ile 12,1 V arası
- XL4016 C OUT+ ile V+, OUT− ile GND: öter
- C kartında V+ ile GND: kısa öter, susar
- A3 ile Y3, DC 20: 0 V
- A2 ile 5 A yuvasının bara yanı, kart yanı ile IN+: öter
- XL4016 C’nin IN− vidası ile Y2: öter
- İki hat yuvasının iki yanı: ses yok
- F6 çıkışı ile regülatörün IN+ pedi, IN− ile Y5: öter
- Servo kartında K4 V+ ile C kartında V+: ses yok
- K4 ile PAN, K9 ile TILT: öter
- 2 A yuvasının modül yanı ile IN2: öter
- 2 A yuvasının modül yanı ile IN1, A3 ile 86: ses yok
- IN2’nin yanındaki G ile Y5, siyah tel takılmadan: öter
- En sonda: A3 ile Y3, IN2 ile Y5: sürekli ötmez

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
