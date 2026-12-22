# Düzeltme turu 1: bulgu → ne yapıldı → nasıl denendi

22.12.2026. Dayanak: `teknik-1.md`, `acemi-1.md`, `TASARIM.md` § 8 ve koordinatörün gördükleri.

**Deneme yolları**
- **[tur]** "Baştan başla"dan bitiş kartına, yenilemeden, "Bana göster" kullanmadan oynanan tek tur (44 adım, 486 sn, konsol hatası 0). Sürüklemeler tarayıcı aracının fare sürüklemesi; basılı tutma ve döndürme (havya, lehim teli, ısı tabancası, pense, vida, tekerlek, problar, son ışık) sayfaya gönderilen PointerEvent.
- **[ekran]** tarayıcıda açılıp ekran görüntüsüne bakıldı. **[prova]** önceki yapılarda aynı fareyle denendi.
- **[mantık]** `node sinama/mantik.mjs` (1605 denetim, 0 hata). **[bozma]** `node sinama/bozma.mjs` (temiz kopya geçiyor, 6 bozmanın 6'sında sınama kalıyor).
- Turdan sonra iki küçük değişiklik yapıldı: sargı ölçümünde probların duruşu ve "Bana göster"in kamera yoldayken beklemesi. Tur bu iki değişiklikle **yinelenmedi**; ölçüm adımı fareyle yeniden denendi, son yapının 44 adımı sanal imleçle baştan sona geçti (hızlandırılmış, 88 sn, 0 hata).

## Koordinatörün gördükleri

| Bulgu | Ne yapıldı | Nasıl denendi |
| --- | --- | --- |
| Siyah tel mor tutucunun içinden geçiyor | Tutucuya dişler kondu, her tel iki diş arasındaki oluktan geçiyor | [tur] ekran |
| "tak-kirmizi"de beyazda da halka | Tek asıl hedef parlıyor; öbür teller tutulabilir ama halkasız | [tur] ekran |
| Havya halkası konum panelinin altında | Alet yeri ve kamera değişti; halka panellerin dışında tutuluyor | [tur], 1024 genişlik [ekran] |
| "gecir-alt"ta yumak, baş aşağı bakış | Demet baştan düzgün; kamera yandan-alttan, motor solda, delik sağda; metin "plakanın ALTINA bakıyorsun" diyor | [tur] ekran |
| Fabrika ucu gümüş olmalı | Motor telinin ucu kalaylı, soyulunca ve uzatmada bakır; klemense giren uç taze soyuluyor | [tur] ekran |

## Teknik denetim

| Bulgu | Ne yapıldı | Nasıl denendi |
| --- | --- | --- |
| K1 yanlış güvence | Dört el hareketi: ana anahtar, şarj fişi, USB, akü fişi; sonra 1 dakikalık bekleme (hızlı gösterim). "Gerilim kalmaz" kalktı | [tur], [mantık]: sonraki 19 elektrikli adım dört kaynağın kesik olmasını şart koşuyor, [bozma] |
| Ö1 sarı prob yanlış tarafta | Siyah prob ESP32 yuvasının RX2 deliğine giriyor, değer direnci kapsıyor | [tur] 1000 Ω, [bozma] |
| Ö2 ön motor paralel | Ölçmeden önce ön sağ motorun fişi çıkarılıyor; "Neden?" 2,6 Ω'u açıklıyor | [tur], [bozma] |
| Ö3 seste sayı okunamaz | Seste yalnız ötme soruluyor; sayı için Ω 200 ve Ω 2000'e çevirme ayrı hareket | [tur] |
| Ö4 beyaz cevabı yanlış | Yanlış delikte cevap devre modelinden: beyaz öter, arada sargı var | [mantık], [prova] |
| Ö5 3V3–GND ESP32 takılıyken | ESP32'yi yuvasından çıkarma adımı eklendi | [tur] |
| Ö6 fişteki tele nasıl değilir | Metin "deliğin içindeki metale değdir" diyor; hedef fişin arkasındaki delik | [tur] |
| Ö7 12 V – enkoder karışması | M+ ile dört ince tel ölçülüyor, amaç "Neden?"de ve sonuç cümlesinde | [tur], [mantık] |
| Ö8 lehim ve makaron | Lehim teli ayrı nesne; önce bakır ısınıyor, sonra lehim; soğuma sayacı, çekme denemesi, makaron 5 cm uzakta | [tur] |
| Ö9 sabitleme, tekerlek | İki kablo bağı ve tekerleği elle çevirme adımı | [tur] |
| Ö10 "sağ" tanımsız | İlk adımda ve küçük görünümün altında: "robota önden bakınca sağda, arkada" | [tur] ekran |
| Ö11 uzatma boyu | ≈35 / ≈50 cm kartta yazılı, tezgâhta kangal ve boy etiketi; "tahmin, robotta ölç" | [tur] ekran |
| Ö12 teyit görünmüyor | Üç yerde soru: klemens alt yüzü, ESP32 pin sayısı, tel renkleri. Cevap bitiş listesine geçiyor. Sarı = A / yeşil = B için "yazılımda çevrilir" | [tur]: üç ayrı cevap da verildi, bitiş kartında görüldü |
| K1 (küçük) delik kenarı, ray | Yol noktaları kaydırıldı | Işın denetimi: altı telin yüzeyi, alt şasinin 8 parçasıyla kesişmiyor (delikte her nokta, gerisinde her 6. nokta) |
| K2 "Tanış"ta Z hatası | Geri alınan bulma işi iptal ediliyor | [prova], hata listesi boş |
| K3 klavye tarifi | H ile açılan tam liste, sol altta kısa yardım | [ekran] |
| K4 odak kaybı | `blur`, görünürlük ve basılı düğme denetimi: nesne elden bırakılıyor | [prova] |
| K5 R_IS / L_IS | "Akım ölçüm çıkışı" diye düzeltildi | [mantık] |
| K6 taşıyıcıda yazı yok | "Yazı ESP32'nin üstünde, pinin hizasında"; 3V3 ile GND'nin bir pin kayması "Neden?"de | [tur] |
| K7 20 / 12 AWG | "Kayıtta 12 AWG yazıyor, motor gelince kesinleşecek" ("Neden?") | metin |
| K8 XT60'ın hangi yarısı | "AKÜ TARAFI" etiketi, "akü gelince belli olacak", bitiş listesinde satır | [tur] ekran |
| K9 sargı ölçüm usulü | Mili çevir, 4-5 kez ölç, en küçüğü al, uç direncini çıkar ("Neden?") | metin |
| K10 pense yuvası | Motor teli için 24, uzatma için 20 ("Neden?"); pensede numaralar okunuyor | [tur] ekran |
| K11 sürücü yüksekliği | Bitiş listesinde: "≈22 mm, yükselticiler yetiyor mu?" CAD'e dokunulmadı | [ekran] |
| K12 motor teli ucu | Gümüş | [tur] ekran |
| K13 klavyeyle son gezi | Tek Enter ile başlıyor, ≈17 sn'de bitiyor | [prova] klavye |

## Acemi sınaması

| Bulgu | Ne yapıldı | Nasıl denendi |
| --- | --- | --- |
| 1 son gezi elle bitmiyor | Işığı tutmak yetiyor, kendisi ilerliyor; bırakınca yerinde bekliyor, geri kaçmıyor; kamera önü kapalı yerden geçmiyor | [tur], ≈16 sn |
| 2 sessiz ıskalar | Boşa bırakma, yanlış nesne, atlanan halka ve boş tıklama kısa cevap veriyor; boşa basınca kamera dönmüyor | [prova]: 10'dan çok yanlış denendi |
| 3 kaymış bırakma noktaları | Kabul noktası pinin ucu, vidanın başı, deliğin ağzı; etiket yanında | [tur] |
| 4 pense anlaşılmıyor | Pense telin ucunu da kabul ediyor, halka ağızda, neden soyduğumuz yazıyor | [tur] |
| 5 yuva kabul edilmiyor | Açıkça görünmesi yetiyor | [tur], tek sürüklemede |
| 6 çevrilmiş fiş hatırlanıyor | Fişin yönü durumun parçası; geri al ve baştan yap sıfırlıyor. Çevirince metin de değişiyor | [mantık], [prova] |
| 7 ölçüm hazır geliyor | Prob yerleri de geri alınıyor | [mantık], [bozma], [prova] |
| 8 başa dönüş yok | Açılışta "Kaldığın yerden / Baştan başla" | [tur] |
| 9 dar pencerede kutu işin üstünde | 1024'te küçük kutu, ikon düğmeler, hedefler panellerin dışında | 1024x700, 1280x720, 1920x1080 [ekran] |
| 10 güven kıran notlar | Karttan kalktı; "Neden?" ve bitiş listesinde | [tur] |
| 11 sıra çelişkisi | Metin değişti: üst katı ölçümler bitmeden vidalama | metin |
| 12 terimler | Altı noktalı, üstüne gelince tek cümle | [ekran] |
| 13 lehim teli yok | Makaralı lehim teli eklendi | [tur] |
| 14 ısı tabancası, tornavida tanınmıyor | Tabanca küçültüldü ve ağzı işe dönük; tornavidanın sapı ancak kullanırken kısmen görünüyor → **kısmen** | [tur] ekran |
| 15 lehim dışarıda kalıyor | Makaron eki iki yandan örtüyor | [tur] ekran |
| 16 iç içe teller | Kırmızı ile beyaz klemenste ayrı sarkıyor, demet telleri ayrı. Uzun demette teller yer yer birbirine değiyor → **kısmen** | [tur] ekran |
| 17 ipuçları işi örtüyor | İpucu ≈4 sn sonra ve adım değişince kapanıyor; ölçüm sonucu kartın içinde. "Neden?" açılınca kart yukarı büyüyor ve işin altını örtebiliyor → **kısmen** | [ekran] |
| 18 "Tanış" çabuk bitiyor | İlk ikisinde soru gelene ve cevap verilene kadar bekliyor, üçüncüde ≈2 sn | [tur] |
| 19 bitiş kartına dönüş yok | "Bitiş listesine dön" düğmesi | [prova] |
| "Bana göster" kendin dene demiyor | "Kendin denemek istersen Geri al'a bas" | [prova] |
| "Kesik", "robot tarafı", "damarları topladın" | "Açıklık"; "AKÜ TARAFI" etiketi; "gerçek telde damarları hafifçe bur" | [tur] |

## Bu turda ayrıca bulunup düzeltilenler

- Ölçüm bitince kart boş kalıyordu; sonuç ve "sende farklı çıkarsa" cümlesi artık kartta.
- Sargı ölçümünde iki iğne çaprazlaşıp birbirine değiyordu (gerçekte kısa devre okutur); artık ayrı vidalarda duruyor.
- Klavyede ilk Tab yanlış teli seçiyordu ve anahtar okla dönmüyordu; ikisi de klavyeyle denendi.
- "Bana göster" kamera daha yoldayken basılınca hedefi kaçırıyordu; artık kamerayı bekliyor.
- "İşe dön" boş yere koyulaşıyordu; siyah prob kordonu motorun önünden geçiyordu; açılış penceresi bitiş kartının üstüne biniyordu.

## Kapanmayan

| Konu | Neden |
| --- | --- |
| Kare hızı | Tarayıcı bölmesi gizli, gerçek kare hızı ölçülemiyor. Tek kare çizimi tümleşik AMD ekran kartında 1800x1075'te ortanca 8-14 ms |
| İşletim sisteminin gerçek faresi, el hissi | Araç sürüklemesi anlık; hissi ancak bir insan söyler |
| 12-15 dakika hedefi | Yeni başlayan biriyle ölçülmedi. Bilen bir aracın turu 8 dakika sürdü |
| `file://` ile açılış | Denenmedi, yalnız 127.0.0.1 |
| Şarj girişi ve ana anahtarın gerçek yeri | Şarj girişinin yeri kayıtta yok; "Neden?"de söyleniyor |
| Gerçek parçalar (klemens yazısı, pin sayısı, tel renkleri) | Parça gelince; üçü de adımda soruluyor |
