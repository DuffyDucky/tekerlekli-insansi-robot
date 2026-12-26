# Blok 5 acemi denetimi: Hazırlık, Güç katı, Elektronik katı (25.12.2026)

Gerçek fare olaylarıyla (CDP, başsız Edge), ekran görüntüsüne bakarak, 1280×720. Yedi zor işe ayrıca 1920×1080'de yalnız görüntü olarak baktım.
Görüntü klasörü (aşağıda **G**): `<ev>\AppData\Local\Temp\claude\s\461384217887\scratchpad\acemi5\`

**Koordinat yardımı:** Fareyi nereye basacağımı 85 işin neredeyse tamamında `__sinama`'dan aldım. Okların yönünü görüntüden okudum. Yani "ilk denemede" sayısı, parçayı ve hedefi bulmanın kolaylığını olduğundan iyi gösterir. Bulunabilirlik yargılarım görüntülere dayanıyor.
**Atlama:** 85 işin 85'ini `__sinama.git` ve Geç kullanmadan bitirdim. `git`'i sonradan yalnız 1920×1080 görüntüleri için kullandım. "Bana göster"e bir kez bastım (güç panelini robota koyma).

## Sayılar
| Bölüm | İş | İlk denemede | Tekrar gereken | Gerçekten takıldığım |
| --- | --- | --- | --- | --- |
| Hazırlık | 19 | 18 | 1 (destek sökme: Neden? açılınca kamera kaydı, eski koordinata bastım; otomasyonumun payı) | 0 |
| Güç katı | 33 | 32 | 1 (ön şarj kartı: yönünü ancak deneyerek buldum) | 0 |
| Elektronik katı | 33 | 32 | 1 (katı yatırma: yanlış yöne çektim; otomasyonumun payı) | 0 |

Bilerek yaptığım yanlışlar sayıya girmedi. İki çekme işinde yön vermeden yaptığım ilk çekişler de girmedi, onlar da otomasyonun payı.
JavaScript hatası: güç ve elektronik katının sonunda yardımcının hata listesi ve konsol boştu. Hazırlıkta yalnız konsola baktım, boştu.

## Önemli
1. **Neden? açıkken son işi bitirince bitiş ekranı boş masayı gösteriyor** (üç bölümde de). Biten işin yerinde boş ahşap var. "Takılı hâline bak" ve "İşe dön" da düzeltmiyor. Elektronik katında aynı son işi üç kez bitirdim: Neden?'e hiç basmadan ve açıp kapatınca robot görünüyor, açık bırakınca boş masa geliyor. Bir kez açık bırakılınca, sayfa yeniden açılana kadar sonraki bitişlerde de boş kaldığını gördüm. Beklentim: her durumda biten robot görünsün.
   Boş: G`j7c.png`, G`gv9.png`, G`ex0.png`, G`ex3.png`, G`ey2.png`. Doğru: G`ey0.png`, G`ey1.png`, G`gx0.png`
2. **Havya kapanınca "SICAK, yakar" etiketi hemen siliniyor** (Hazırlık, Bara tutucuları 6/6). Yazı "Kapalı havya da dakikalarca yakar", yeşil mesaj "ucu daha sıcak" diyor. Ama aynı anda etiket kayboluyor, ucun kızıllığı gidiyor. Göz "soğudu" diye anlıyor. Beklentim: etiket kapattıktan sonra da kalsın.
   G`i18a.png`, G`i18c.png`, G`i19a.png`
3. **Yön sensöründeki X oku görülmüyor** (Elektronik katı, Kartlar 11/12). "X oku hangi yanı gösterecek, sen karar ver" diyor. Ok, kartın üstünde birkaç piksellik kırmızı bir uç. Turuncu halka tam üstünü örtüyor, kartın yazısı masada ters duruyor, "X oku" etiketi de boşlukta. Tekerlekle yaklaşınca bakış ekranın ortasına gidiyor, kart kenardan çıkıyor. 1920×1080'de de okunmuyor. Yönü deneyerek bulmak kalıyor. Beklentim: bu işte kart büyük görünsün, halka oku örtmesin.
   G`ek2a.png`, G`el0.png`, G`em0.png`, G`fb4.png`
4. **Karar verdiren "çentikli kenar" yazı kutusunun altında** (Elektronik katı, Kat 1/5). "Hangi kenarı öne bakacak, sen bul" diyor. 1280×720'de katın bize yakın yarısı ve "çentikli kenar" etiketi kutunun arkasında kalıyor. 1920×1080'de kat sığıyor, ama o kenar kutunun hemen arkasına denk geliyor, etiketi yine görünmüyor.
   G`em2a.png`, G`en9.png`, G`en0.png`, G`fb5.png`
5. **Güç panelinin öne sürülüp inmesi görülmüyor** (Güç katı, Robota 2/6). Yazı üç hareket anlatıyor: direğin arkasına getir, 12 mm yukarıda öne sür, direk yarığa girince indir. Ben tek sürükleme yaptım, gerisi kendi oldu. Panelin direğin arkasından geldiği anlaşılıyor. Ama önden bakınca yuva direğin arkasında, "ARKA" etiketi de mavi halkanın üstünde. "Bana göster" 2-3 saniye ve aynı açıdan. Ayrıca aynı yuvaya Kutu ve röle 1/11'de "direk cebi", burada "yarık" deniyor; "yarık" orada kablo yarıklarıydı. Beklentim: iniş sırasında bakış yana ya da arkaya geçsin, ad tek olsun.
   G`gs1a.png`, G`gsg1.png`, G`gt1.png`, G`gu_10.png`, G`gd0.png`, G`fc2.png`
6. **"Alt kenarını çek" derken halka ve ok üst kenarda** (Elektronik katı, Burçlar 7/7). Alt kenardan çekince de oluyor, ama ekran ile yazı ters şey söylüyor. Güç katındaki aynı işte halka doğru yerde.
   G`ed0.png`, G`ee0.png`, G`ee1.png`; doğrusu G`gi0a.png`
7. **Küçük bağlantılar yalnız halka ve etiketle bulunuyor** (1280×720). M4 naylon somun yaklaşık 8 piksel; "mavi halkası dışarı baksın" denen halka seçilmiyor. "Kalan on beş", "kalan yedi" ve "kalan üç" vidada kamera bütün masayı gösteriyor, vida ve delik birkaç piksel. Hedefe yaklaşınca parça kendi oturduğu için takılmadım, ama neyi neye taktığımı görmedim. "Çevrilen vida" küçük penceresi çok yardım ediyor. 1920×1080'de somunun mavi halkası görünüyor, vidalar yine küçük.
   G`ha1.png`, G`gh1a.png`, G`ec0.png`, G`ec22a.png`, G`gv1a.png`, G`ep1a.png`, G`fb1.png`, G`fb2.png`, G`fc1.png`
8. **"Sen karar ver" deniyor, karar için gereken bilgi Neden?'de yok.** ESP32'nin USB yönü (Elektronik katı, Kartlar) ve sonar pinlerinin yönü (Sonarlar) böyle. Sonarda Neden? yönü değil, çizimdeki tartışmayı anlatıyor. Doğrusunu ancak yanlış yapınca gelen mesajdan öğrendim. Beklentim: Neden? en az bir ipucu versin.
   G`ef4.png`, G`er0.png`
9. **Sonar tutucusunun çizimden farklı olduğu iş yazısında söylenmiyor** (Elektronik katı, Sonarlar). Ekrandaki tutucunun giriş rayı kesik; bu yalnız Neden?'de ve bitiş listesinde yazıyor. İkisini de okumayan, elindeki kesilmemiş baskıda pinleri sokamaz ve nedenini anlamaz.
   G`eq3a.png`, G`er0.png`

## Küçük
1. **A ve B dağıtım kartını kart üstünden ayıramadım** (Elektronik katı, Kartlar 5/12). Yazı "A yazan kart" diyor; masadaki kartta harf ters ve çok küçük. "A dağıtım kartı" etiketi ve halka doğru kartı gösteriyor, ama 1280×720'de "servo çıkışları" etiketi B kartının üstünde duruyor. Takılınca harfler okunuyor. G`eg4.png`, G`eh0.png`, G`fb3.png`, G`ei10c.png`
2. **"Az kaldı: mavi halkanın tam üstüne getir" yanlış yere bırakınca da çıkıyor.** Cıvatayı kısa tutucuya, M3×8'i başka deliklere, acil stop kartını yanlış burçlara bıraktım; hep doğru yoldaymışım gibi söyledi. G`g2.png`, G`gb1.png`, G`gb2.png`, G`gp0.png`
3. **Bazı mesajlar nedeni söylemiyor.** Somunu altıgen yuvaya, paneli direğin önüne götürünce yalnız "Mavi halkaya kadar götür" dedi. Uzun tutucu dururken kısayı alınca "Bunun gideceği yer daha hazır değil" dedi, önce hangisi olduğunu söylemedi. G`i13.png`, G`gt0.png`, G`i8.png`
4. **"Arka" ve "ön" iki anlamda kullanılıyor** (Güç katı, Kutu ve röle). Bir yerde panelin arka kenarı, bir yerde arka yüzü. "Öbür elinle tut, vidaları arkadan." cümlesi de yarım kalmış. G`gd0.png`, G`gh2b.png`
5. **3,9'luk deliğe götürdüğüm somun sessizce 4,0'a oturdu** (Hazırlık, Somun denemesi). Yanlış yaptığımı öğrenmedim. G`h20.png`, G`h25.png`
6. **Etiketler ve mesajlar birbirini örtüyor.** "SICAK, yakar" düz metalin halkasını örtüyor, küçük robot penceresinin üstüne taşıyor ve yeşil mesajın altında kalıyor. ÖN ve SAĞ yazıları vidanın ve halkanın üstünde. Yeşil mesaj "1/15" sayacını örtüyor. G`i16c.png`, G`i7.png`, G`h26.png`, G`go0c.png`, G`ef20c.png`, G`ec1b.png`
7. **Proje içi dil var.** "Kayıt bu kartın yönünü söylemiyor", "Kayıtta bir yerde… burada ona uyduk", "bu bizim önerimiz". Acemi "kayıt"ın ne olduğunu bilmez. G`gi1b.png`, G`eg4.png`, G`er0.png`
8. **"Gerçekte" diye ayrılmayan işler var.** "Çapağı önce eğeyle al", "M3×6 ile yan yana koy" (masada M3×6 yok), "79 mm, cetvelle ölç", "akünün kayışına alttan bak". "Fişini çek" de böyle; ben çekmedim, bitişte "Havyanın fişi çekili" yazdı. G`j6a.png`, G`ev2.png`, G`gv3a.png`, G`i18a.png`
9. **"Onda biri dışarıda kalsın" ile "sonuna kadar sür" çelişiyor** (Hazırlık, somun gömme). Somun o kadar küçük ki onda biri zaten görülmüyor. G`h28.png`, G`i15b.png`
10. **Poşetin hangi bölüme gideceği ekrandan bilinemiyor** (Hazırlık, Ölç ve ayır). Yalnız Neden? söylüyor; en azından "Neden?'e bak" dense iyi olur. G`j0.png`
11. **"Hangisi, sen bul" derken turuncu halka cevabı gösteriyor** (Elektronik katı, Sonarlar). G`ev2.png`
12. **Aynı şeye iki ad, üç şeye bir ad.** Servo sürücüde yazı "uzun pin sırası", etiket "kanallar" diyor. "Burç" ise naylon kart burcu, pirinç kart burcu ve pirinç kat burcu için ortak. G`ej0.png`, G`gr3a.png`
13. **Güç katının burç işinde yanlış delikler etiketli, doğrusu etiketsiz.** Elektronik katında üçü de etiketli, orası daha iyi. G`ga3a.png`, G`ha2.png`; iyisi G`e0.png`
14. **Sol ve sağ göbeğin etiketi parçadan uzak, kaleme yakın** (Hazırlık, Baskılar). G`h8.png`
15. **Bitişte Geri al'a basınca düğmeler kayıyor**, fare "Bu aşamayı baştan yap"ın üstünde kalıyor. Bir kez daha basan yanlış düğmeye basar. G`gy0.png`
16. **"Parça gelince ölç, sonra al" başlığı belirsiz.** Parça geldiyse neyi alacağımı anlamadım.

## Bilerek yaptığım yanlışlar
**Neden + doğrusu söylenenler**
- Hazırlık: SOL göbeği sağa koyma; somunu ters uçtan takma; tutucuyu ters yüz koyma; M6×16'yı yanlış kutuya, M5×16'yı yanlış kutuya koyma.
- Güç katı: naylon burcu 4 mm ve 5 mm deliğe takma; uzun tutucuyu kısanın yerine koyma; C kartını sağ arkaya, sol öne ve çevirmeden koyma; karta M3×8 takma (en iyi mesajlardan biri, G`gl0.png`); ön şarj kartını çevirmeden koyma.
- Elektronik katı: naylon burcu küçük kart deliğine, pirinç burcu robotun deliğine takma; arayüz kartını ESP32'nin yerine koyma; A ile B'yi yer değiştirme; arayüz, ESP32, A, servo sürücü, yön sensörü ve katı çevirmeden koyma; sonar pinlerini ters takma; orta tutucuyu yana, sol tutucuyu sağa, sağı sola koyma; 3 mm alyan alma.

**Mesajı eksik ya da yanıltıcı olanlar** (Küçük 2, 3 ve 5)
- Somunu altıgen yuvaya, paneli direğin önüne götürme; kısa tutucuyu önce alma; cıvatayı kısa tutucuya, M3×8'i iki yanlış deliğe, acil stop kartını yanlış yere bırakma; somunu 3,9'luk deliğe götürme.

**Kısa ama yeten mesajlar**
- Desteği aşağı çekme; kalemi ve M5×12'yi boş yere bırakma; dik duran paneli sürükleme ("Panel şimdilik dik dursun."). Somunu gömerken havyayı yarıda bırakınca mesaj çıkmadı, ama kaldığı yerden sürdü.

## İyi bulduklarım
- **Sağ ile solu hiç karıştırmadım.** SOL, SAĞ, ÖN, ARKA yazıları kartlarda ve robotta doğru yerde.
- **Akünün bağlı olmadığı açık.** İş yazısında, ipucunda ve iki katın bitiş listesinde yazıyor; ESP32'ye USB takma uyarısı da var.
- **Havya uyarısı açıkken görünür:** sıcaklık yazıyor, uç kızarıyor, etiket çıkıyor.
- **Yanlış mesajlarının çoğu öğretiyor:** önce neyin olacağını, sonra ne yapacağımı söylüyor. G`en0.png`
- **Alyan renkleri üç bölümde aynı** (yeşil 2, turuncu 3, mor 4, mavi 5). "Çevrilen vida" penceresi ve tekrarlı vidaların hızlanması iyi.
- **Belirsiz ölçüler saklanmamış:** listede olmayan röle, kutunun 94 ya da 104,6 mm delik aralığı, burç boyu.
- **Noktalı altı çizili sözcükler** bilmediğim adların çoğunu karşılıyor.
- **Bitiş listeleri işe yarar:** gerçek sıra, en sinsi yanlış, ölçülecekler. Hazırlık ve güç katında sıradaki bölüme düğme var; elektronik katı sıradaki bölümün hazır olmadığını söylüyor.
- **Kaldığım yer korundu.** Oturum iki kez iş ortasında kapandı, "Kaldığın yerden" doğru işten sürdü. Geri al da doğru çalıştı.

## Otomasyonun payı olabilecekler (bulgu saymadım)
- Ön şarj kartını yanlış yere bırakınca kart ilerleme çubuğunun arkasında kaldı (G`gm1c.png`, G`go0a.png`). Araya giren kendi yukarı çekişim yüzünden olabilir.
- Sağ tuşla çevirince bakış masanın altına girdi (G`ha4.png`). Uzun ve hızlı sürükledim.
- Neden? açılınca kamera kayıyor. Elle yapan görüp düzeltir; benim eski koordinatım boşa düştü.

## Denenmeyenler
- Ses; R ve H tuşları; "Bu aşamayı baştan yap" ve "Baştan yap"; Yardım ve Bölümler menüsü; Geç.
- "Bana göster" panel dışındaki işlerde; noktalı sözcüklerin açıklamalarını tek tek açma.
- Telefon ve dokunmatik; 1920×1080'de fareyle yapma; gerçek ekranda akıcılık (başsız tarayıcıda ölçülemez).
- Yazılardaki ölçü ve parça bilgisinin doğruluğu: acemi gözüyle baktım, kaynakla karşılaştırmadım.
