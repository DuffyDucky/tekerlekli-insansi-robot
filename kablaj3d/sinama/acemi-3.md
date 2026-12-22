# Acemi denetimi 3: "Lale: kablo takma alıştırması"

Tarih: 2026-12-22. Adres: http://127.0.0.1:8792/index.html . Rol: hiç kablo lehimlememiş, multimetre tutmamış lise öğrencisi.

**Hüküm: sabah sahibine gösterilmeye hazır; ama göstermeden önce aşağıdaki iki "önemli" bulgu düzeltilmeli.** Kritik bulgu yok, 47 adımın 47'si elle bitti. Bu hüküm alıştırmanın gösterilmesi içindir; gerçek robotta rehber olarak kullanılması için değil.

## Dört itiraz

| İtiraz | Durum | Neden |
| --- | --- | --- |
| İleri seviye simülasyon gibi hissettirmiyor | giderildi | Lehim, büzülen makaron, kuyruğu çekilen kablo bağı, dönen vida, kademeli ölçü aleti inandırıcı. Kalan: telin motorun içinden geçmesi, arkadaki soluk blok kartlar. |
| Adım adım kablolama deneyimini vermiyor | giderildi | Elektriği kesmekten ön motor fişini geri takmaya 47 küçük adım, sonda yolun ışıkla gezilmesi. |
| İnsanın kafası karışıyor | büyük ölçüde giderildi | Hiç takılmadım. Kalan: Ölç 7'de doğru yapınca gelen yanlış uyarı (bulgu 2). |
| Neyin ne olduğu karışıyor | büyük ölçüde giderildi | Etiketler, "Robotun burasındasın", karta yazılan el yazısı işe yarıyor. Kalan: ESP32'de üst üste binen mavi ve siyah tel (bulgu 3). |

## Nasıl denendi

- "desktop" ayarında (1024x768) "Baştan başla"dan bitiş kartına kadar; kaynak ve eski raporlar okunmadan, adım atlamadan.
- **Takılma: 0. "Bana göster" hiç kullanılmadı.**
- Basılı tutma, çember çevirme, yavaş sürükleme ve son adımların taşımaları betikle gönderilen PointerEvent ile; öbür tıklama ve sürüklemeler fare aracıyla. İnsan eli değil.
- Tur bittikten sonra `__sinama.git` yalnız şunlar için kullanıldı: batma denemesi, ısı tabancası, Tanış 1/3 ve Ölç 7/13 yinelemesi, telefon ve tablet boyu. Tur sonunda sayfanın kendi hata listesi ve konsol boştu.

## Bulgular

### Kritik
Yok.

### Önemli

1. **Uzat 4/8 (lehim): "buradan tut" halkası havyanın sıcak metal borusunda.**
   - Gördüğüm: turuncu halka delikli metal borunun üstünde; plastik sap ekranın üst kenarında kalıyor. "Yalnız sapından tut" uyarısı kapalı duran "Neden?"in içinde. Hiç havya tutmamış birine öğretilen ilk hareket, yakacak yerden tutmak oluyor.
   - Düzeltme: halkayı siyah kauçuk sapa taşı, sap görünecek kadar kamerayı kaydır; "Sapından tut, metal kısım yakar" cümlesini ana metne al.
2. **Ölç 7/13: doğru yapınca sarı uyarı geliyor (2 denemede 2 kez).**
   - Gördüğüm: kırmızı ucu kırmızı telin deliğine değdirip tuttum, "Kırmızı: öttü. İki uç da metale değiyor" dedi. Ucu bırakınca "Öttü, çünkü kırmızı telin deliği bu noktayla birleşik. Etiketi yanan yere değdir" uyarısı başarı sözünün yerine geçti. Metin o anda "Hiçbirinde ötmemeli"ye dönmüş olduğu için acemi kısa devre bulduğunu sanabilir. Aynı adımın öbür tellerinde görülmedi.
   - Düzeltme: ölçüm kabul edildikten sonra uç o noktadan kalkmadan yeni hedefe göre değerlendirme yapma.

### Orta

3. **ESP32'ye tak 3/5'ten sonra mavi (3V3) ve siyah (GND) tel aynı eğride, üst üste.** Bazı açılarda mavi tel yarı yolda siyaha dönüyor gibi duruyor. Düzeltme: iki telin sarkma yolunu birkaç mm ayır.
4. **Ayır'dan sonra kırmızı tel motorun metal gövdesinin içinden geçiyor**, Uzat boyunca görünüyor. Düzeltme: teli gövdenin üstünden dolaştır.
5. **Tanış 1/3: klemensin arka yüzünde de dört yarık var.** Onlar bana bakarken "aradığın yer sana dönsün" dedi; acemi "dönmüş ya" diyor. Düzeltme: arka yüzü düz çiz.
6. **Son: ışık yalnız kırmızı-beyaz yolu geziyor.** Metin "Yaptığın yolu baştan sona izle" diyor, dört ince telin ESP32'ye giden yolu gösterilmeden "Hepsi yerinde" geliyor. Düzeltme: ayrılma yerinden ikinci bir ışık da ESP32'ye gitsin ya da metin "motor akımının yolu" desin.

### Küçük

| Adım | Ne gördüm | Düzeltme |
| --- | --- | --- |
| Güvenlik 1/4 | Okun ucuna kadar çevirdim, "Biraz daha çevir" dedi; ok OFF'tan önce bitiyor. | Oku OFF'a kadar uzat. |
| Motor fişi | Çevirince eski "Fiş ters" uyarısı "Fiş şimdi düz duruyor" ile 2-3 sn birlikte kaldı, düğme vurgulu kaldı. Çevirmeden bırakınca "Önce R ile çevir" diyor, ekrandaki düğmenin adı "Fişi çevir". | Çevirince uyarıyı kapat; iki yerde aynı adı kullan. |
| Geçir 1, 4 | Geçilecek halkalar turuncu; öbür her yerde turuncu "tut", mavi "hedef". | Mavi yap. |
| ESP32 1/5 | Hızlı sürükleyince doğru yolda bir kez "Bir halkayı atladın"; yavaş tekrarda çıkmadı. | Hareketin ara noktalarını da denetle. |
| Ölç 5, 7, 10 | "Siyah ölçü ucu" etiketi sağdaki Geri al düğmesinin altında. | Etiketi sola koy. |
| Ölç 10/13 | "1000 Ω direnç" halkası tellerin üstünde; direncin kendisi görünmüyor. | Köşede küçük resmini göster. |
| Ölç 4-8 | Ekrandaki "1"in "bağlantı yok" demek olduğu ancak Ölç 8'de açıklanıyor. | İlk göründüğü adımda bir cümle. |
| Ölç 4 | Düğme V ya da Ω konumunda bırakılınca ekran boş; gerçekte sayı ya da "1" görünür. | Konuma göre değer göster. |
| Ölç 12 → 13 | Kamera plakanın içinden geçiyor, kısa süre düz gri ekran. | Kamerayı kenardan dolaştır. |
| Ölç 1, 13 | Ön motor braketsiz ve tekersiz, havada. | Soluk braket ve teker ekle. |
| Sürücüye tak | "Beyaz tel" etiketi panelin altında (5/7); telin altı alüminyum profile gömülüyor. | Etiketi ve teli yukarı al. |
| ESP32'ye tak | Bekleyen dört fiş havada; demet plakanın üstünde sivri dirsek yapıyor. | Fişleri plakaya yatır, dirseği yuvarla. |
| Sağ üst kart | Bazı adımlarda resimle yazı arasında saydam boşluk, arkadaki sahne görünüyor. | Kart zeminini doldur. |
| Bitiş kartı | "Kendi parçanla karşılaştırdıkların"da yalnız "seninki farklı" yazıyor. | Tanış'taki cümleyi yinele: kendi kartındaki M+ / M− yazısına uy. |
| Telefon boyu | Ölçü aletinin sol kenarı kadraj dışında, kırmızı uç metin panelinin arkasından geçiyor. | Dar ekranda aleti küçült. |

## Yeni hareketler

| Hareket | Acemi gözüyle |
| --- | --- |
| Kablo bağının kuyruğunu çekmek | Çok iyi: ilmek daralıyor, az çekince söylüyor, artan kuyruk kesiliyor. |
| Kalemle pin işaretlemek | Çok iyi: yazdığım 3V3 / GND / D15 / RX2 / USB kartta kalıyor, ölçerken onu okuyorum. |
| Üç teli baştan sona ölçmek | Anlaşılır: köşedeki küçük resim siyah ucun nerede durduğunu gösteriyor. |
| Ön motorun fişini geri takmak | Kolay ve gerçek gibi: tek hareket, "Klik". Telden tutunca ve boşa bırakınca doğru cevap verdi. |

## Bilerek yapılan yanlışlar (25'ten çok; hepsi cevap verdi)

Anahtarı ters çevirmek; USB'yi içeri itmek; akü fişini kablosundan ve akü tarafından çekmek; fişi ters takmak; siyahı sürücü tutucusuna koymak; makaronu sarı tele takmak; penseyi ve havyayı erken bırakmak; havyayı bakırın dışına değdirmek; makaronu yarım kaydırmak (bırakılan yerde kalıyor); kırmızıyı beyaza eklemek; demette halka atlamak; bağ kuyruğunu az çekmek; tekerleği yarım çevirmek; tornavidayı B+'ya koymak; vidayı ters çevirmek; kırmızıyı B+ ağzına sokmak; siyahı 3V3'e ve D15'e, sarıyı TX2'ye takmak; motor fişini telinden çekmek; kalemi boşa bırakmak; düğmeyi V'de, Ω 200'de ve ters yönde bırakmak; ucu yanlış pine, yanlış tele (mavi) ve B+ vidasına değdirmek; ESP32'yi yanındaki kartın üstüne bırakmak; ön motor fişini telinden tutmak ve boşa bırakmak.

**Bakır uçtan tutmak** (Ayır, Uzat 3, kırmızı ve beyaz tel): tutuluyor, taşınıyor, takılıyor. Boşa bırakınca "Uç ağza girmedi" diyor.

## Yenileme, geri alma, klavye

- Yenileme (Geçir 2/4 ortasında, ilk bağ sıkılmışken): aynı yerden, sıkılmış bağ ile açıldı. Geçti.
- "Geri al": Uzat 8'de yalnız son teli geri aldı. "Bu adımı baştan yap": geçti.
- Yalnız klavye, 3 yeni adım (bağ takıp kuyruk çekme; pin işaretleme; uçtan uca ölçme): geçti.

## Eski üç önemli bulgu

| Bulgu | Durum |
| --- | --- |
| Bakır uçtan tutunca sessizlik | **kapandı** |
| Taşınan parçanın masaya batması | **kapandı**: ısı tabancası, havya, kırmızı uzatma, sürücüdeki kırmızı tel, altı telli fiş, siyah telin fişi ve ESP32 bilerek yüzeye ya da başka parçaların üstüne sürüklendi; hiçbiri batmadı. |
| Tanış 1/3'te görünmeden "Buldun" | **kapandı**: söz, dört ağız öne dönünce ve etiketler yanınca geldi; sorunun yanında alt yüz çizimi var. |

## Eski "en sahte 5 an"

| An | Durum |
| --- | --- |
| Havada kesik siyah ölçü kablosu | kapandı |
| Taşınan parçanın batması | kapandı (duran kırmızı tel hâlâ motorun içinden geçiyor, bulgu 4) |
| Çekince ilmek olan tel | kapandı; tutulan yerde küçük bir kıvrım kalıyor |
| Kendiliğinden kapanan bağ | kapandı |
| Düz blok kartlar | **kısmen**: üst kattaki kartlar ayrıntılı, taban plakasındaki soluk komşu kartlar hâlâ blok |

## acemi-2.md ve duzeltme-2.md'nin öbür maddeleri

| Madde | Benim gördüğüm |
| --- | --- |
| Uzat 6 makaron yerinde kalıyor; Uzat 8 teller ayrı satırda; Ölç 7 "3/4" sayacı; "Robotun burasındasın" yazısı adıma göre; bitiş kartı; ön motor fişi | kapandı |
| Güvenlik 1/4: "Ok OFF'ta bitiyor" (kapandı denmiş) | **kısmen**: ters yön cümlesi geldi, ok ise hâlâ OFF'tan önce bitiyor |
| Yanlış "halkayı atladın" (kapandı denmiş) | **kısmen**: ESP32 1/5'te hızlı sürüklemede 1 kez çıktı |
| Sürücü 3/7: "Tel şasinin üstünde" (kapandı denmiş) | **kısmen**: taşırken üstünde, takılı dururken alt kıvrımı profile giriyor |
| Havya halkasının yeri (acemi-2, duzeltme-1 maddesini kapandı saymıştı) | **açık**, bulgu 1 |
| 1000 Ω direnç | **kısmen**: duzeltme-2'de yazdığı gibi yeri belli, kendisi görünmüyor |
| Tornavida sapı üst şeridin arkasında | **kısmen**: duzeltme-2'de yazdığı gibi; anlamamı engellemedi |
| "Neden?" açıkken işi örtmesi; ipucu kutusunun yeri; üst katın iniş hareketi | ayrıca denetlenmedi |

## En gerçekçi 3 an

1. Lehim: bakır ısınıyor, tel eriyor, gümüş yayılıyor.
2. Ölçü aleti: kademeli düğme, 1 / 0 / 5.5 / 1000, yanlış noktada bile gerçek devre gibi cevap.
3. Kablo bağının sıkılıp kuyruğunun kesilmesi.

## En sahte 3 an

1. Kırmızı telin motorun metal gövdesinin içinden geçmesi (Uzat boyunca).
2. Ön motorun braketsiz, tekersiz havada durması ve oraya giderken kameranın plakanın içinden geçmesi (Ölç 12-13).
3. ESP32 önünde havada bekleyen dört fiş ve demetin sivri dirseği.

## Pencere boyları

375x812 ve 768x1024'te dört adımda yazı taşması ve yatay kaydırma yok (DOM ölçüsü); adımlar bu boylarda baştan sona oynanmadı. 1280x720 ve 1920x1080 bu turda denenmedi.

## Denenmeyenler

Ses, dokunmatik ekran, gerçek insan eli ve süresi, kare hızı, `file://` ile çift tıklayarak açma, sağ tuşla çevreye bakma, gerçek parça ve ölçü aleti. Elektrik doğruluğu bu raporun konusu değil.
