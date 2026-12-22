# Düzeltme turu 2: bulgu → ne yapıldı → nasıl denendi

22.12.2026. Dayanak: `teknik-2.md`, `acemi-2.md`, `TASARIM.md` § 9 (karar metni). Son yapı: `index.html`, md5 `f64db9dd98e71058b1f93394b8f6ba93`.

**Deneme yolları**
- **[tur]** Son yapıda "baştan"dan bitiş kartına tek kesintisiz tur: 47 adım, 301 sn, takılma 0, konsol hatası 0. Yenileme ve "Bana göster" yok. Hareketler sayfaya **betikle gönderilen** fare olayları (`yardim-tarayici.js`): tut, taşı, çevir, basılı tut, bırak. İnsan eli değil; his ve gerçek süre bununla ölçülmez. Turdan sonra kaynak ve yapı değişmedi.
- **[ekran]** Adım açıldı, hareket yarıda durduruldu, ekran görüntüsüne bakıldı. Küçük düzeltmelerin çoğu bakarken çıktı; hepsi son yapıda.
- **[mantık]** `node sinama/mantik.mjs`: 1834 denetim, 0 hata; 22 bağlantı arızasının 22'si ölçümlerde yakalanıyor.
- **[bozma]** `node sinama/bozma.mjs`: temiz kopya geçiyor, 22 bozmanın 22'sinde sınama kalıyor (denetçinin kaçan 11'i dahil).
- **[klavye]** Tab, Enter ve oklarla denendi.

## Teknik denetim, önemli

| Bulgu | Ne yapıldı | Durum / nasıl denendi |
| --- | --- | --- |
| Ö1 "ses yok = geçti" | `olc-12v`de önce kırmızı ötmeli, sonra dört ince tel susmalı. `olc-kisa`dan önce uçtan uca ötme. Her ölçümün "farklı" metninde onarımdan sonra baştan ölçme. Timsah ağız / ikinci kişi ve ince iğne yazıldı | kapandı: [mantık] [bozma] [tur] [ekran] |
| Ö2 mavi–siyah ters | Yeni `olc-uctan-uca`: 3V3–mavi, GND–siyah, D15–yeşil, üçü de ötmeli | kapandı: ters, kopuk ve VIN arızaları yakalanıyor [mantık] [tur] |
| Ö3 yeniden elektrik verme | Bitiş kartının başında kalıcı, sıralı 8 maddelik "Elektrik vermeden önce" | kapandı: 1280x720 ve 1440x860'ta kaydırmadan görünüyor [ekran]; sırası [bozma] ile korunuyor |
| Ö4 pin adı kalmıyor | Yeni `isaretle`: ESP32 çıkmadan 3V3, GND, D15, RX2 ve USB kalemle yazılıyor; ölçümde bu el yazısı okunuyor. Delik sayısı "Neden?"de | kapandı: [tur] [ekran] [klavye]; geri al, baştan yap ve yenileme denendi |

## Teknik denetim, küçük (numaralar rapordaki)

| No | Ne yapıldı | Durum |
| --- | --- | --- |
| 1, 3, 4, 5, 7, 8, 9, 10, 11, 13 | Metinler rapordaki düzeltmeye göre yazıldı (D23; "ya da beyaza"; çevir-bırak-dursun; başka kartlar; COM / VΩ ve otomatik kademe; öbür el; Raspberry Pi, priz, kollar; gözlük, pencere, tutucu; takoz; "Bizim önerimizde") | kapandı; okundu, önemli yanlış sözleri [mantık] arıyor |
| 2 | Üst katı kaldırma `olc-12v`nin ilk cümlesinde ve sahnede | kapandı [ekran] |
| 6 | Kırmızı / beyaz ↔ motor gövdesi ölçümü `olc-sargi`nin "Kendi parçanda bak" satırında | kapandı (yalnız yazı, el hareketi değil) |
| 12 | Etiket pinin altında, basılı yazı açık | kapandı [ekran] |
| 14 | Sarı–yeşil gibi ince tel kısa devreleri ölçülmüyor; "Neden?"de söyleniyor | **bilerek açık** (rapor: "yalnız bilinsin") |

## Acemi denetimi, önemli

| Bulgu | Ne yapıldı | Durum / nasıl denendi |
| --- | --- | --- |
| Bakır uçtan tutunca sessizlik | Bakır, sınır ve kılıf tutma alanı; boş ya da yanlış yer her zaman cevap veriyor | kapandı: Uzat 3/8'de 4 noktadan, Sürücü 3/7'de bakırdan tutuldu; boş ve yanlış yerde cevap geldi [ekran] |
| Taşınan nesne batıyor | Taşınan her şey imlecin altındaki yüzeyin üstünde kalıyor. Bakarken şasi profilinin kanalına gömülme de bulundu, düzeltildi | kapandı: makaron, uzatma, kırmızı tel [ekran]; ölçü ucu turda yarıda durdurulup bakılmadı |
| Tanış 1/3 | Kart ağızları izleyene dönük duruyor, dört ağız etiketli, soru yanında alt yüz çizimi | kapandı [ekran] |

## Beş sahte an

| An | Ne yapıldı | Durum |
| --- | --- | --- |
| Siyah ölçü kablosu | Kablo ekranın kenarından çıkıyor, kıvranmıyor; köşede iğnenin durduğu yeri gösteren küçük pencere | kapandı [ekran] |
| Batma | yukarıda | kapandı |
| Çekme denemesi | İki uç arası düz ve gergin, makaron telde kilitli; klemensteki deneme de aynı | kapandı [ekran] |
| Kablo bağı | Bağ gevşek oturuyor, kuyruk çekiliyor, ilmek daralıyor, artan kuyruk kesiliyor | kapandı [ekran] [klavye]; sesi dinlenmedi |
| Üst kat kartları | PCA9685, BNO055, servo dağıtım (2) ve arayüz kartı ayrıntılı modellerle değişti | kapandı [ekran]; gerçek kart fotoğrafıyla karşılaştırılmadı |

## Acemi denetimi, küçük

| Yer | Ne yapıldı | Durum |
| --- | --- | --- |
| Geçir 2/4 mavi halka | Hedef halkası baştan soluk, uyarıda belirgin | kapandı [ekran]; uyarıdaki 3 sn gözle ölçülmedi |
| Yanlış "halkayı atladın" | Yalnız gerçekten atlanınca; başarı sözü demet durunca | kapandı: üç geçirme adımında iletiler kaydedildi, yanlış alarm yok |
| Uzat 8/8 | Teller ayrı satırlarda, kangallar kadrajda | kapandı [ekran] |
| Uzat 6/8 | Makaron bırakıldığı yerde kalıyor, sözü de öyle | kapandı [ekran] |
| Ölç 12 V | Her telden sonra "Yeşil: ses yok, 3/4" | kapandı [tur] |
| Ölç RX2 direnç | Halka ve "1000 Ω direnç, fişin arkasında" etiketi | **kısmen**: yeri belli, parçanın kendisi fişin arkasında kalıyor |
| Ölç kısa devre, GND | İğne yukarıdan giriyor, işaretler ayrık | kapandı [ekran] |
| "Robotun burasındasın" | Yazı ve nokta adıma göre (tezgâh, ön motor, üst kat, akü) | kapandı [ekran] |
| Ön motor fişi | Yeni `on-tak` | kapandı [tur] [ekran] [klavye] |
| Bitiş kartı | Elektrik listesi açık, öbür iki bölüm kapalı başlıkta | kapandı [ekran] |
| Güvenlik 1/4 | Ok OFF'ta bitiyor, ters yöne ayrı cümle | kapandı [ekran] |
| Güvenlik 2–4 | Ok yanık, akü tarafına ayrı cümle, kamera bekliyor | kapandı; fişin sağ kenarında robot tarafı sayılan birkaç piksellik geçiş var; kamera beklemesi gözle ölçülmedi |
| Geçir 1, ESP32 1 | Motor kayarak robota oturuyor, üst kat iniyor | motor: konumu kare kare okundu; **üst katın inişi hareket hâlinde izlenmedi** |
| Ayır etiketi | Boş yanda | kapandı [ekran] |
| Sürücü 3/7, 7/7 | Tel şasinin üstünde, vidada tek halka | kapandı [ekran] |
| 1280x720, "Neden?" açık | Sahne panelin üstüne kayıyor ve uzaklaşıyor | kapandı: Motor fişi, işaretle, pin, 12 V, RX2 [ekran]; öbür adımlara bu durumda bakılmadı |
| Tornavida sapı | Tornavida küçüldü, bakış kaydı | **kısmen**: sapın alt yarısı görünüyor, üstü adım şeridinin arkasında |
| İpucu kutusu pinlerin üstünde | Kutu etiket ve halkalardan kaçıyor, bir süre sonra kapanıyor | **kısmen**: kod var; tarayıcı paneli gizliyken kutu açılmadı, gözle denenemedi |

## Kayıtlı ilerleme

Yarıda bırakılan `isaretle` yenilemeden sonra işaretleriyle açıldı. Eski sürüm (2) kaydı konunca sayfa sorusuz, hatasız ilk adımdan başladı.

## Açık

- İnsan eliyle his, akıcılık (panel gizli olduğu için kare hızı ölçülemedi), sesler ve bir acemi için gerçek süre.
- 1920x1080'de iki adıma bakıldı; 1024 genişlik denenmedi.
- Son yapı `file://` ile çift tıklanarak açılmadı (yerel sunucudan denendi).
- Gerçek parça ve ölçü aletiyle hiçbir şey denenmedi. **Yeniden bağımsız denetim yapılmadan gerçek robotta rehber olarak kullanılmamalı.**
