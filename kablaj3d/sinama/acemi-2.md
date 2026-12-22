# Acemi denetimi 2: "Lale: kablo takma alıştırması"

Tarih: 2026-12-22. Adres: http://127.0.0.1:8792/index.html . Rol: hiç lehim yapmamış, ölçü aleti tutmamış lise öğrencisi.

**Hüküm: sahibine gösterilebilir, ama önce aşağıdaki üç "önemli" bulgu düzeltilmeli.** Üçü de tam onun şikâyet ettiği yere (kafa karışması) denk geliyor. Kritik bulgu yok: 44 adımın 44'ü elle bitti.

## Dört şikâyet

| Şikâyet | Durum | Neden |
| --- | --- | --- |
| İleri seviye simülasyon gibi hissettirmiyor | büyük ölçüde giderildi | Soyma, lehim, klemens vidası ve ölçü aleti gerçek davranıyor. Hissi bozanlar: taşırken masaya batan parçalar, havada kesik ölçü kablosu, oyuncak blok kartlar. |
| Adım adım kablolama deneyimi vermiyor | giderildi | Enerjiyi kesmekten ölçmeye 44 küçük el hareketi, her biri tek iş. |
| İnsanın kafası karışıyor | büyük ölçüde giderildi | Tek halka + tek cümle + çok iyi yanlış cevapları. Kalan: bakır uçtan tutunca sessizlik, sürücünün alt yüz sorusu, ekranda olmayan "mavi halka". |
| Neyin ne olduğu karışıyor | büyük ölçüde giderildi | Etiketler, tıklayınca "Bu: Servo kartı", altı noktalı sözler. Kalan: adsız blok kartlar, Uzat 8'de kırmızının altında kalan yeşil tel. |

## Nasıl denendi

- 1440x860'ta "Baştan başla"dan bitiş kartına kadar kaynak, TASARIM.md ve eski raporlar okunmadan oynandı. Adım atlanmadı.
- Sürüklemelerin çoğu gerçek fare aracıyla. **PointerEvent ile yapılanlar:** basılı tutmalar (havya, lehim, ısı tabancası, pense, son ışık), döndürmeler (vida, ölçü aleti düğmesi) ve taşırken ekran görüntüsü almak için yavaş sürüklemeler.
- **Takılma: 2**, ikisi de aynı hata (bulgu 1). "Bana göster" takılınca hiç gerekmedi; tur bittikten sonra bir kez yalnız ne yaptığını görmek için basıldı.
- 1280x720, 1920x1080 ve tur sonrası yineleme denemelerinde `__sinama.git(id)` kullanıldı.

## Bulgular

### Kritik
Yok.

### Önemli

1. **Uzat 3/8 ve Sürücüye tak 3/7: bakır uç tutulmuyor, sayfa da susuyor.**
   - Gördüğüm: metin "bakır ucunu" tut / sok diyor. Bakırdan tutup sürükleyince hiçbir şey olmuyor, uyarı da çıkmıyor. Uzat 3'te 3 kez, Sürücü 3'te 1 kez; tur sonrası Sürücü 3'te yeniden denendi, aynı. Tutulan yer 50-60 px ötedeki renkli kılıf.
   - Düzeltme: tutma alanını bakırın ucuna kadar uzat, halkayı kılıf-bakır sınırına koy. Tutma alanı dışına basılan her sürüklemede kısa cevap ver ("Teli biraz geriden, halkadan tut").
2. **Uzat 1/8: makaron taşınırken görünmüyor.**
   - Gördüğüm: elime alır almaz tezgâhın içine batıyor, ancak hedefe değince beliriyor. Turda 2 kez, sonra 1 kez daha: hep aynı. Aynı kusur Uzat 3/8'de (telin bakır ucu kayboluyor) ve Ölç 8/10'da (siyah iğne tahtanın altına giriyor) var. Acemi "elimden düştü mü" diyor.
   - Düzeltme: taşınan nesnenin düzlemini altındaki yüzeyin en az bir nesne yarıçapı üstünde tut (imleç ışınının değdiği yüzey + pay), gölgesini yüzeye düşür.
3. **Tanış 1/3 (motor sürücüsü): aranan şey görünmeden "Buldun" diyor, sonra göremediğim şeyi soruyor.**
   - Gördüğüm: "Buldun" anında yeşil klemensin tel ağızları kondansatörün arkasında, M+ / M− / B+ yazısı yok. Ardından "Kendi kartının ALT yüzünü oku: M+ ile B+ ortada, yan yana mı?" soruluyor; ekrandaki kartın altı siyah soğutucu, karşılaştıracak bir şey yok ve kart o sırada çevrilemiyor.
   - Düzeltme: bulma şartını "dört ağız kameraya bakıyor" yap; soru gelince kartı ağızlar öne gelecek biçimde kendin çevir, dört etiketi yak, sorunun yanına alt yüzün küçük etiketli resmini koy.

### Küçük

| Adım | Ne gördüm | Düzeltme |
| --- | --- | --- |
| Geçir 2/4 | Metin "mavi halkadaki yere götür" diyor; kablo bağını tutmadan ekranda mavi halka yok (1440 ve 1920'de aynı). Boşa bırakma cevapları da yok olan halkayı anıyor: Motor fişi, Ölç 8 ("mavi halkanın ortasına"), Ölç 10 ("mavi halkanın üstüne"). | Hedef halkayı baştan soluk göster; uyarı çıkınca 3 sn yak. |
| Geçir 1, 4; ESP32 1 | Doğru halkaya giderken "Bir halkayı atladın" sarı uyarısı (3 kez). Demet daha yoldayken başarı yazısı. | Uyarıyı ancak ikinci halka ilkinden önce geçilince ver; başarıyı demet durunca yaz. |
| Uzat 8/8 | Kırmızı eklenince yeşil uzatma tam altında kalıyor; "Yeşil uzatma teli" halkasının içindeki tel kırmızı görünüyor. | Eklenen teli yana al ya da sıradaki uzatmayı öne çek. |
| Uzat 6/8 | Yarıda bırakınca "sola kaydırmaya devam et" diyor, makaron ise başa dönmüş. | Makaronu bırakıldığı yerde tut. |
| Ölç 5/10 | Dört telden biri doğru ölçülünce cevap yok, yalnız etiket değişiyor. | "Siyah: ses yok, 1/4" yaz. |
| Ölç 8/10 | "1000 Ω'luk bir direnç var" deniyor, direnç gösterilmiyor (pimlerin arkasında krem renkli küçük bir parça zor seçiliyor). | Direnci bir an parlat ve etiketle. |
| Ölç 4/10 | GND halkası mavi telin üstüne biniyor; iğne deliğe değil yuvanın yan yüzüne dayanıyor. | Telleri yana al, iğneyi deliğin üstünden sok. |
| Ölç 1/10, tezgâh adımları | "Robotun burasındasın" hep "Arka sağ motor" diyor; Ölç 1'de iş ÖN sağ motorda, Uzat'ta tezgâhta. | Metni ve noktayı adıma göre değiştir. |
| Ölç 10 / Son | Çıkarılan ön motor fişi alıştırmada geri takılmıyor, yalnız bitiş listesinde (12. madde) yazıyor. | Ölç 10'a tek hareketlik "fişi geri tak" ekle. |
| Bitiş kartı | 13 madde tek duvar; WROVER, 22 mm yükseltici gibi bazıları hiç işlenmemiş. | "Başlamadan / yaparken / bitince" diye üçe böl. |
| Güvenlik 1/4 | Dönen turuncu ok OFF'ta bitmiyor; ters yöne çevirince de "Biraz daha çevir" diyor. | Oku OFF'ta bitir, ters yöne ayrı cümle. |
| Güvenlik 2-4 | Fiş çıkar çıkmaz kamera kaçıyor; bırakınca "ok yönünde çek" diyor ama ok artık yok; akü tarafını tutunca da "Tuttun". | Kamerayı 1 sn beklet, oku yanık bırak. |
| Geçir 1, ESP32 1 | Motor birden robotta, üst kat birden yerinde; tek yan cümle açıklıyor. | 1-2 sn'lik takma sahnesi. |
| Ayır | Etiket sıradaki telin ucunu kapatıyor. | Etiketi boş yana koy. |
| Sürücü 3/7, 7/7 | Tel şasinin içine giriyor; vidada iç içe üç halka var. | Teli şasi üstünden geçir, tek halka bırak. |
| Motor fişi, 1280x720, "Neden?" açık | Fişin halkası yarı yarıya, etiketi tamamen panelin altında. | Panel açılınca kamerayı panel yüksekliği kadar kaydır. |

## Bilerek yapılan yanlışlar (yaklaşık 40)

Biri dışında hepsi yardımcı cevap verdi. O biri bulgu 1 (bakır uçtan tutmak).

| Yanlış | Cevap |
| --- | --- |
| Anahtar yerine şarj fişine tıklamak; motor, servo kartı, robot kablosu tutmak | "Bu: … Şimdi … gerekiyor, turuncu halkadan tut." |
| Kısa çekmek; USB'yi içeri itmek | "Biraz daha çek…" |
| Ters fiş | "çıkıntılar yuvanın duvarına çarpıyor" |
| Fişi, demeti, bağı, ESP32'yi boşa bırakmak | Nereye gideceğini söylüyor |
| Kırmızı ESP32 tutucusuna / sarı sürücü tutucusuna | "Motor akımı ESP32'yi yakar" / "12 V onu yakar" |
| Makaronu ya da penseyi yanlış tele; mavi uzatmayı siyaha | Doğru teli söylüyor |
| Pense, havya, makaronu erken bırakmak; ısıtmadan lehim | "Erken bıraktın. Halka dolana kadar basılı tut" |
| Halka atlamak | Söylüyor (ama yanlış alarm da veriyor) |
| B+ vidası; vidayı ters çevirmek | "B+ akünün vidası, ona dokunmuyoruz" / "Bu yön gevşetir…" |
| Kırmızı B+'ya / beyaz M+'ya | "sürücü devre dışı kalır, motor durdurulamaz" / "motor ters yöne döner" |
| Siyah 3V3'e / mavi D15'e | "ESP32 kısa devre olur" / "D15 besleme veremez, yeri 3V3" |
| Düğme voltta | "Düğme şu an gerilim (V) konumunda" |
| Uçlar değmeden bırakmak | "Uçlar birbirine değmedi. Kırmızı iğneyi siyah iğnenin ucuna getir" |
| İki ucu da 3V3'e; M+ ile kırmızı tele | "Öttü, çünkü … bu noktayla birleşik" |
| Mavi tele / B+'ya direnç ölçümü | "Ekran 1'de kaldı: … buraya bağlı değil" |

## Yenileme, geri alma, klavye

- Sayfa yenileme (14. adım): "Kaldığın yer kayıtlı", lehimli hâliyle aynı yerden açıldı. Geçti.
- "Geri al": Ayır'da yalnız son teli, Ölç 7'de ölçümü geri aldı (ekran 5,5'ten 1'e döndü). Geçti.
- "Bu adımı baştan yap": Sürücü 6/7 ve Motor fişi (çevrilmiş fiş yeniden ters oldu). Geçti.
- Yalnız klavye, 6 adım: Ayır, ikinci kablo bağı, tekerlek, M+ vidasını sıkma, sarı → RX2, yeşil → D15. Geçti.
- "Bana göster" (1 kez): işi yaptı, "Kendin denemek istersen Geri al'a bas" dedi, sonraki adıma geçti.

## Pencere boyları

- **1280x720, 11 adım** (anahtar, tanis-bts, fis, ayir, lehim-siyah, gecir-ust, tak-kirmizi, pin-sari, olc-12v, olc-sargi, son): "Neden?" kapalıyken iş görünür, yazı okunur, hedef kadraj içinde. "Neden?" açıkken Motor fişi halkası panelin altına, Ölç 5'in "siyah uç" etiketi üst şeridin arkasına kaçıyor.
- **1920x1080, 9 adım** (sarj, guc, tanis-motor, makaron, isit-siyah, bag, sik-beyaz, pin-mavi, olc-kisa): örtme ve kadraj sorunu yok. Yazı boyu pencereyle büyümüyor; "Robotun burasındasın" ve sağ düğme yazıları uzaktan küçük kalır.

## Eski bulgular (acemi-1.md) kendi gördüğümle

| No | Bulgu | Durum |
| --- | --- | --- |
| 1 | Son ışık elle bitmiyor | kapandı: bırakınca yerinde bekliyor, sona elle gitti |
| 2 | Iskalayınca susuyor | **kısmen**: her yerde cevap var, bakır uçtan tutunca hâlâ sessiz |
| 3 | Bırakma noktası kaymış | kapandı: pin, vida ve delikte halkanın ortası kabul ediliyor |
| 4 | Pense anlaşılmıyor | kapandı: neden soyduğumuz metinde, en iyi adımlardan |
| 5 | Motor yuvası kabul edilmiyor | kapandı |
| 6 | Çevrilmiş fiş hatırlanıyor | kapandı ("Bu adımı baştan yap" ile; yenilemeyle denenmedi) |
| 7 | Geri al sonrası ölçüm hazır | kapandı (Ölç 7'de denendi) |
| 8 | Yarıda açılınca başa dönüş yok | kapandı |
| 9 | Dar pencerede kutu işin üstünde | 1280x720'de kapandı; 1024 denenmedi |
| 10 | Güven kıran notlar | kapandı: kartlarda görmedim |
| 11 | ESP32 1 sıra çelişkisi | kapandı: ölçerken üst kat kaldırılıyor ve söyleniyor |
| 12 | Açıklanmayan sözler | kapandı: altı noktalı, üstüne gelince cümle |
| 13 | Lehim teli yok | kapandı |
| 14 | Isı tabancası, tornavida tanınmıyor | **kısmen**: tabanca tanınıyor, tornavidanın sapı üst kenarda kesiliyor |
| 15 | Lehim makarondan taşıyor | kapandı |
| 16 | İç içe teller | **kısmen**: Uzat 8'de yeşil kırmızının altında, tel şasiye giriyor |
| 17 | İpucu ve "Neden?" işi örtüyor | **kısmen**: "Neden?" açıkken fişi örtüyor, ipucu kutusu ESP32 pinlerinin üstünde kaldı |
| 18 | Tanış çabuk bitiyor | **kısmen**: soru bekletiyor ama sürücünün ağızları ve yazıları hâlâ görünmüyor (bulgu 3) |
| 19 | Bitiş kartına dönüş yok | kapandı: "Bitiş listesine dön" |
| tablo | Ölç 4: siyah ucun kablosu boşlukta bitiyor | **açık**: şimdi Ölç 5, 6 ve 9'da; duzeltme-1.md bunu hiç anmıyor |

**duzeltme-1.md'deki öbür maddeler.** Oynarken gördüklerim (kapandı): dört kaynağı kesme ve 1 dakika bekleme (K1), RX2 deliğinden 1000 Ω (Ö1), ön motor fişi (Ö2), ses ile sayının ayrılması (Ö3), ESP32'yi çıkarma (Ö5), delikteki metal (Ö6), 12 V ayrılığı (Ö7), lehim sırası (Ö8), bağ ve tekerlek (Ö9), "sağ" tanımı (Ö10), uzatma boyu (Ö11), üç teyit sorusu (Ö12; sürücüdeki soru bulgu 3 yüzünden **kısmen**), "AKÜ TARAFI" etiketi, sargı ölçüm usulü, sürücü yüksekliği satırı, gümüş fabrika ucu, tek halka, havya halkasının yeri, düzgün demet. Denemediğim: beyaz teli M+ ile seste ölçmek (Ö4), sekme değişince nesneyi bırakma (K4), son geziyi klavyeyle yapmak (K13).

## En gerçekçi 3 an

1. **Lehim (Uzat 4/8):** havya bakırı ısıtıyor, sonra lehim teli değiyor, gümüş yayılıyor, "soğuyor: dokunma, üfleme".
2. **Ölçü aleti (Ölç 3-9):** düğme kademe kademe dönüyor, ekran boşta "1", uçlar değince 0, motorda 5,5. Yanlış noktada da gerçek bir devre gibi cevap veriyor.
3. **Klemens (Sürücü 2-7):** vida dönünce ağız açılıyor, tel giriyor, sıkılıyor, çekince kıpırdamıyor.

## En sahte duran 5 an

| An | Neden sahte | Düzeltme |
| --- | --- | --- |
| Ölç 5, 6, 9: siyah ölçü kablosu | Ucu havada kesik, "M+ vidasında" etiketi boşlukta, tel yılan gibi kıvrılıp hiç durmuyor. | Kabloyu ekranın üst kenarından dışarı çıkar ve orada sabitle ya da köşeye iğnenin vidada durduğu küçük bir pencere koy; benzetimi 1 sn'de söndür. |
| Uzat 1 ve 3, Ölç 8: taşınan parça masaya batıyor | Elimdeki şey yok oluyor. | Bulgu 2'deki düzeltme. |
| Uzat 5/8: çekme denemesi | Tel gerileceğine ilmek yapıyor, makaron sıçrıyor; "ek tuttu" sözünü görüntü desteklemiyor. | Çekerken iki uç arasını düz ve gergin çiz, makaronu tele kilitle, 1-2 mm esneyip dönsün. |
| Geçir 2/4: kablo bağı | Yaklaşınca kendiliğinden kapanıyor; bağın asıl işi olan sıkma yok. | Yerine oturunca kuyruğu çektir: diş sesi, daralan ilmek. |
| Üst kattaki kartlar | Gerçek gibi ESP32 ve sürücünün yanında düz mavi ve yeşil bloklar oyuncak duruyor. | En azından üst yüz fotoğrafı ve konektörler; olmazsa hepsini soluk gri yapıp adını yaz. |

## Denenmeyenler

Sesin kendisi (duyamıyorum), sağ tuşla çevreye bakma, dokunmatik ekran, 1024 px genişlik, gerçek insan elinin hissi, kare hızı, `file://` ile açılış.

Not: tarayıcıdaki kayıtlı ilerleme benim denemelerimden kaldı; göstermeden önce "Baştan başla"ya basın.
