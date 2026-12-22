# Acemi sınaması 1: "Lale: kablo takma alıştırması"

Tarih: 2026-12-22. Adres: http://127.0.0.1:8792/ . Rol: hiç kablo takmamış, elektronik bilmeyen biri.

**Hüküm: düzeltmeyle gösterilebilir.** İş baştan sona anlaşılıyor ve yanlış tel / yanlış ağız açıklamaları çok iyi. Ama son adım elle bitmiyor ve ıskalanan bırakmalarda oyun susuyor.

## Nasıl sınandı

- Yalnız ekrandan ilerledim; kaynak kod, belge ya da iç kapı kullanmadım.
- Sayfa daha önce bitirilmiş bir oturumun "Son" adımında açıldı. Geri al ile (yaklaşık 76 basış) başa döndüm, bütün işi oynadım. Sonra "Baştan yap" ile ikinci bir geçiş yaptım; bu geçişte yalnız denetim için "Bana göster" ile hızlı ilerledim. Aşağıdaki deneme sayıları ilk geçişe ait.
- Hiç kullanılmamış bir tarayıcı profilinde (gerçek ilk açılış) denemedim.
- **Aracın sınırı:** benim sürüklemem bir anda olup bitiyor, nesne ise fareyi gecikmeyle izliyor. Bu yüzden bazı ıskalarım gerçek elde olmayabilir; ilgili yerlerde "(araç payı)" yazdım. El hissini bu nedenle ancak kısmen değerlendirebildim.
- Araç tuşu basılı tutamadığı için şu üç yerde javascript ile canvas'a pointerdown / pointerup gönderdim: havya, ısı tabancası, son adımdaki ışık.
- Ekran görüntüsü gecikmesi küçüktü, oyunun kusuru saymadım.
- Boyutlar: çoğu iş yaklaşık 1024 px genişlikte; birer kez 1600x900 ve 1280x720.

## Sorunlar, önem sırasıyla

### Kritik

1. **Son: ışığı elle sona götüremedim.** Işığı tel boyunca sürükleyince kamera, robotun altındaki kahverengi bloğun arkasına geçiyor; blok ışığı ve teli tamamen kapatıyor, halka kahverengi duvarın üstünde kalıyor. İkinci geçişte ilk sürüklemede aynen tekrarladı. Basılı tutarak (javascript) ışık ilerledi, ama yolun ortasında blok yine önüne geldi. Kamera dönüp fare yerinde kalınca ışık iki kez geri kaçtı, biri plakanın altına kadar. Bırakınca başa dönüyor. Ancak "Bana göster" ile bitti.

### Önemli

2. **Iskalayınca ya da yanlış nesneyi tutunca oyun susuyor.** Belirgin yanlış hedefte mesaj çok iyi. Ama az ıskalama, yanlış nesne ya da atlanan halka sessizce geri dönüyor. Gördüğüm yerler: Güvenlik (akü tarafı), Tanış 1 (motor), Uzat 1 (sağdaki siyah tel), Uzat 2 (pense), Uzat 3 (mavi tel), Geçir 1 (halka atlama), ESP32 2 (3V3'e siyah), Ölç 1 (düğme voltta), Ölç 2 (ıska). Hedef olmayan nesneyi sürükleyince yalnız kamera dönüyor; acemi "bozuldu mu" diyor.
3. **Bırakma noktası görünen yerde değil.** ESP32 2'de tel pinin ucuna değil, yaklaşık 30 px aşağıdaki plastik dibine bırakılınca oturuyor. Ölç 2'de turuncu 3V3 / GND yazıları gerçek değme noktasının yaklaşık 115 px altında, üstelik GND yazısı D15'in altında duruyor. Uzat 3'te uçlar üst üste görünse de reddediliyor.
4. **Uzat 2 (pense) anlaşılmıyor.** Dev pense sahneyi kaplıyor, halka ağızda değil mil vidasında, numaralı yuvalardan hangisinin kullanılacağı yazmıyor. Tellerin ucu zaten soyulmuş görünüyor; neden soyduğumu anlamadım.
5. **Tanış 3: görünen yuva kabul edilmiyor.** Beyaz altı pinli yuva 3-4 açıdan açıkça görünüyordu, sayılmadı; tıklamak da işe yaramadı. Ancak ağzı tam kameraya bakınca geçti, bunu söyleyen bir ipucu yok.
6. **Motor fişi: çevrilmiş fiş hatırlanıyor.** Geri al, "Bu adımı baştan yap", "Baştan yap" ve sayfa yenileme fişi sıfırlamıyor. Ekranda "Fiş ters duruyor, önce R ile çevir" yazarken R'siz takınca "Klik" diyor; yazıya uyup R'ye basınca ise yanlış oluyor. Aynı bilgisayarda ikinci oynayanın başına gelir. İlk açılışta doğru olup olmadığını göremedim.
7. **Geri al sonrası ölçüm hazır geliyor.** Ölç 3, 4 ve 6'ya Geri al'dan sonra girince ekranda 5.2 / 0.3 / 998 zaten yazıyordu. "Bu adımı baştan yap" düzeltmedi. "Baştan yap" sonrası temiz geçişte bu yok, üçünde de ekran "1" gösterdi.
8. **Yarıda açılınca başa dönüş yok.** Sayfa son kalınan yerde açılıyor; "Baştan yap" yalnız bitiş kartında. Üstteki ilerleme çubuğu tıklanmıyor. Gösterimden önce elle başa almak gerekir.
9. **Dar pencerede "Robotun burasındasın" kutusu işin üstüne geliyor.** Uzat 4'te havyanın sapı ve halkası kutunun altında. Sağ düğmeler yazısız ikon, aşama adları ve fare yardımı gizli. Baktığım sahnelerde 1280x720 ve 1600x900'de bunlar düzeliyor; gösterimi geniş pencerede yap.

### Küçük

10. Kendine güveni kıran notlar: "kayıtta yok", "öneridir", "5 Ω hesapla bulundu, ölçülmedi", "Yeşil ve beyaz uzatma teli listede yok". Acemiye bir şey anlatmıyor; pin notu her ESP32 adımında tekrarlıyor.
11. ESP32 1'deki not "önce sürücü bağlantısını ölç, sonra katı kapat" diyor; alıştırma ise katı kapatıp sonra ölçtürüyor.
12. Açıklanmayan sözler: klemens, enkoder, toprak / GND, RX2, D15, AWG, damar. "İnce boru" ile "makaron" aynı şey ama ekranda söylenmiyor (yalnız fareyle üstüne gelince).
13. Lehim teli hiç görünmüyor; acemi yalnız havyanın yettiğini sanır.
14. Isı tabancası dev bir metal silindir, ne olduğu tanınmıyor. Tornavida sapsız gri bir çubuk.
15. "Bakır tamamen örtüldü" derken gümüş lehim makarondan dışarı çıkıyor.
16. Teller iç içe geçiyor: siyah tel mor tutucunun içinden, yeşil ile sarı birbirinden, kırmızı ile beyaz sürücünün sağ altında.
17. Fareyle üstüne gelince çıkan bilgi kutuları yararlı ama M+ yazısını, motoru ve halkayı kapatabiliyor. "Neden?" paneli Tanış 1'de ESP32'yi ve sürücünün yarısını örtüyor. "Fiş ters" mesajı fişin üstünde.
18. Tanış 1 ve 2'de aradığım şeyi ben bulmadan etiket çıkıyor, 1-2 saniyede adım bitiyor; hangi ağzın M+ olduğuna bakacak zaman yok.
19. "Robotta gez"den bitiş kartına dönüş görünmüyor; yalnız ↻ ile döndüm.

## Adım adım

"Deneme" yalnız doğru işi yapma girişimlerimdir; bilerek yaptığım yanlışlar ayrı bölümde.

| Adım | İlk bakışta anladım mı | Deneme | Kafamı karıştıran |
| --- | --- | --- | --- |
| Güvenlik | kısmen | 1 | "Robot tarafı" hangisi yazmıyor, iki yarı aynı; yalnız halka söylüyor. Mavi kutunun akü olduğu yazmıyor. |
| Tanış 1, sürücü | kısmen | 2 | Üç adsız nesne; klemens açıklanmıyor; adım kendi kendine bitiyor. |
| Tanış 2, 3V3 pini | kısmen | 2 | Pinde okunur yazı yok, etiketi oyun koyuyor. |
| Tanış 3, motor yuvası | hayır | yaklaşık 6 | Yuva görünüyor ama kabul edilmiyor. |
| Motor fişi | evet | 1 | Yazı ile fişin durumu uyuşmadı (sorun 6). |
| Ayır | evet | her tel 1 | Yok; en okunaklı adım. |
| Uzat 1, ince boru | kısmen | 1 | İki siyah tel var, hangisi yazmıyor. |
| Uzat 2, pense | hayır | 2 başarısız, Bana göster | Sorun 4. |
| Uzat 3, siyah uzatma | kısmen | 3 (araç payı) | Yanlış uzatmalarda da halka var; uçlar değse de reddediyor. |
| Uzat 4, havya | evet | 1 (javascript ile) | Havya kutunun arkasında; lehim teli yok. |
| Uzat 5, boruyu kaydır | evet | 2 (araç payı) | Lehim dışarıda kalıyor. |
| Uzat 6, ısı tabancası | evet | 1 (javascript ile) | Alet tanınmıyor. |
| Uzat 7, kalan beş tel | evet | her tel 1 | "Listede yok": hangi liste? |
| Geçir 1 | kısmen | 2 | Kamera robotun altında, söylenmiyor; ilk halka plakaya yarı gömülü; demet başta karmaşık. |
| Geçir 2 | evet | 2 | İkinci halka yarı gizli. |
| Sürücü 1, kırmızıyı soy | kısmen | 1 | "Damarları burup topladın": ben yapmadım. |
| Sürücü 2, M+ gevşet | evet | 1 | Yeşil yay dolu göründü ama biraz daha çevirmek gerekti. |
| Sürücü 3, kırmızı M+ | evet | 1 | Beyaz telde de halka var; bilgi kutusu M+'yı örtüyor. |
| Sürücü 4, sık | evet | 1 | Yok. |
| Sürücü 5, çek | evet | 1 | Halka B+ yazısının arkasında yarı gizli. |
| Sürücü 6-10, beyaz M− | evet | her biri 1 | Aynı beş adım; biraz uzun ama pekiştiriyor. |
| ESP32 1, kesikten geçir | kısmen | 2 | "Kesik" ne; not ile sıra çelişiyor. |
| ESP32 2, siyah GND | hayır | 2 başarısız, Bana göster | Bırakma noktası pinin dibinde (sorun 3). |
| ESP32 3, mavi 3V3 | evet | 1 | Yok. |
| ESP32 4, sarı RX2 | evet | 1 | RX2 ne demek; teller pinleri örtüyor. |
| ESP32 5, yeşil D15 | evet | 1 | Yok. |
| Ölç 1, ses işareti | evet | 1 | Yok. |
| Ölç 2, 3V3 ile GND | hayır | 2 başarısız, Bana göster (yalnız kırmızı uç) | Yazılar değme noktasında değil; ekrandaki "1" ancak 3. adımda açıklanıyor. |
| Ölç 3, M+ ile M− | evet | 1 | Ekran baştan doluydu (sorun 7). |
| Ölç 4, kırmızı tel | kısmen | 1 | Siyah uç "M+'da duruyor" ama kablosu boşlukta bitiyor; kırmızı uç tele değmiyor gibi. |
| Ölç 5, Ω 2000 | evet | 1 | Sarı telin neden farklı olduğu yalnız "Neden?"de. |
| Ölç 6, sarı tel | evet | 1 | Yok. |
| Son, ışık | evet | yaklaşık 6, elle bitmedi, Bana göster | Sorun 1. |

**Bana göster (ilk geçiş): 4 yer.** Uzat 2, ESP32 2, Ölç 2, Son. Çoğunda işi tamamen yapıp sonraki adıma geçiyor; "şimdi sen yap" demiyor. İlk geçişte Son'da ilk basış yalnız başa aldı, ikincide oynadı; ikinci geçişte ilk basışta çalıştı.

## Bilerek yaptığım yanlışlar

| Yanlış | Tepki | Yeterli mi |
| --- | --- | --- |
| Akü tarafını çektim | Yalnız kamera döndü | hayır |
| Sürücü yerine motoru tuttum | Yalnız kamera döndü | hayır |
| Fişi ters taktım | "Fiş ters: çıkıntılar yuvanın duvarına çarpıyor…" | evet |
| Siyah teli SÜRÜCÜ'ye koydum | "…enkoderin toprağı. Sürücüye giderse enkoder yanabilir." | evet, çok iyi |
| Boruyu mavi tele geçirdim | "Siyah telle başlıyoruz…" | evet |
| Boruyu sağdaki siyah tele geçirdim | Sessiz | hayır |
| Mavi uzatmayı siyaha götürdüm | Sessiz | hayır |
| Yeşil uzatmayı sarıya götürdüm | "Renkler aynı olmalı…" | evet |
| İlk halkayı atladım | Sessiz | hayır |
| B− vidasını tuttum | "B− akünün vidası, ona dokunmuyoruz." | evet |
| Vidayı sağa çevirdim | "Bu yön sıkar… sola çevir." | evet |
| Kırmızıyı B+'ya taktım | "…sürücü devre dışı kalır, motor durdurulamaz." | evet, çok iyi |
| Siyahı 3V3'e taktım (2 kez) | Sessiz | hayır; en tehlikeli yanlışlardan biri |
| Maviyi D18'e taktım | "D18 besleme veremez, yeri 3V3." | evet |
| Sarıyı TX2'ye taktım | "TX2 sol arka enkoderin pini…" | evet |
| Düğmeyi voltta bıraktım | Ekran boş, mesaj yok | hayır |
| Siyah probu TX2'ye değdirdim | "Bu uç buraya değil. Yazılara bak." | kısmen; yazılar da kaymış |
| Ölç 4 ve 6'da yanlış tele değdim | "Bu başka bir tel…" | evet |

Siyahı 3V3'e bırakışlarım da pinin ucuna yakındı; sessizlik yanlış pinden değil ıskadan gelmiş olabilir. Oyuncu ikisini ayırt edemiyor.

## Özellikle bakmam istenenler

- **Halka doğru şeyi gösteriyor mu?** Çoğunlukla evet. İstisnalar: pensede mil vidası, Son'da kahverengi blok, Geçir'de gömülü halkalar.
- **Birden çok halka:** Ayır'da sorun yok, hepsi doğru. Uzat 3 ve Sürücü 3'te yanlış tellerde de halka var; metindeki renk kurtarıyor.
- **Neredeyim?** "Robotun burasındasın" kutusu iyi. Robotun altına geçince (Geçir 1, Ölç 4) kamera tek başına anlatmıyor.
- **Sözler:** "Neden?" metinleri iyi ama terimleri tanımlamıyor. "Süreklilik" hiç kullanılmamış, iyi olmuş.
- **Tel karışıklığı:** Geçir 1'in başında ve ESP32 pinlerinde var; demet sonra güzel toplanıyor.
- **Panel bir şeyi kapatıyor mu?** Alt panel genelde hayır. Konum kutusu, bilgi kutuları ve "Neden?" paneli bazen evet.
- **El hissi:** vida, tel çekme, lehim ve büzülme inandırıcı. Pense ve prob bırakma değil.
- **Uzunluk:** beyaz telin beş adımı tam tekrar. Kalan beş teli soydurup lehimletmemek doğru karar.

## En iyi anlar

1. Lehim ve büzülme: uç kızarıyor, gümüş yayılıyor, yeşil halka doluyor, boru sarıyor.
2. Yanlış tel / ağız açıklamaları: ne olacağını da söylüyor (B+, D18, siyah tel).
3. Vidayı sıkıp teli çekerek denemek: "Tel kıpırdamadı. Bağlantı sağlam."

Ayrıca gerçekçi ölçü aleti ("kısa devre değil, motorun sargısı") ve bitişteki kontrol listesi.

## Gerçek robotta yapabilir miyim?

**Kısmen.** Sırayı, renkleri, M+ / M− ayrımını, çekme denemesini ve enerji vermeden önce ölçmeyi öğrendim.

Hâlâ bilmediklerim:
- Lehim teli nereden, ne zaman verilir.
- Pensede hangi numaralı yuva kullanılır.
- Vida ne kadar sıkılır.
- Gerçek akü fişi robotun neresinde.
- Enkoder, GND ve RX2 tam olarak ne demek.
- Üst kat kapalıyken sürücü vidalarına probla nasıl ulaşılır.
