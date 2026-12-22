# Teknik denetim 1: arka sağ motor hattı

22.12.2026, bağımsız denetçi. Kaynak dosyalar değiştirilmedi. Sınanan yapı: `index.html`, 22.12 01:15.

**Hüküm: bağlantılar ve modeller doğru; ölçüm bölümü ile ilk güvenlik adımı bu haliyle gerçek robota taşınmamalı.**
1 kritik, 12 önemli, 13 küçük bulgu.

## Nasıl ölçüldü

- Kendi sunucum (8793) ve kendi sekmem; `mantik.mjs` sonucuna dayanılmadı. Karşılaştırma için ayrı node betiği yazıldı.
- Tarayıcı bölmesi gizliydi: ekran görüntüsü alınamadı. Kareler sayfanın kendi çiziciyle üretilip kaydedildi.
  Bu karelerde halka, ok ve uç etiketi katmanı **yok**.
- `[ölçüldü]` çalışan sayfada ya da betikle; `[okundu]` kod, kayıt ya da belgeden; `[hesap]` buradaki sayılardan.

## Kritik

### K1. İlk güvenlik adımı yanlış güvence veriyor
- **Yer:** `src/adimlar.js:64-67` (`guc`).
- **Metin:** "Fiş ayrılınca robot tarafında gerilim kalmaz" ve "Artık güvenle çalışabilirsin."
- **Kanıt:**
  1. Kayıtta şarj girişi XT60'tan **sonra**, ana sigortanın yük tarafında (`kablolar.json`, O-17 ve 1013. satırdaki not). Şarj aleti takılıysa XT60 ayrılsa bile robot tarafı enerjilidir `[okundu]`.
  2. Şarj aleti uyarısı yalnız kapalı duran "Neden?" panelinde; kullanıcı görmeden geçebilir `[okundu]`.
  3. Ana anahtar, ESP32'nin USB kablosu ve kondansatör boşalması hiçbir adımda geçmiyor `[okundu]`. USB takılıysa 3V3 pini canlıdır.
- **Düzeltme:** Adımı şu sıraya çevir: ana anahtarı kapat, şarj aletini ve ESP32 USB'sini çıkar, XT60'ı gövdesinden tutup ayır, 1 dakika bekle (süre öneri). Şarj ve USB kontrolü ana kartta görünsün. "Gerilim kalmaz" cümlesi kalksın.

## Önemli

### Ö1. Sarı tel ölçümünde prob direncin yanlış tarafında
- **Yer:** `adimlar.js:155-158`; `dunya.js` `probHedef`; `modeller/esp32-tasiyici.js`.
- **Kanıt:** Siyah prob, sarı jumper'ın takıldığı dış pinde duruyor (z 54,7). Direnç bu pin ile ESP32 başlığı arasında (z 57,2) `[ölçüldü]`. Bu iki nokta arasında direnç yok; gerçek okuma ≈0 Ω olur. Ekran ise 998 yazıyor ve "0'a yakınsa direnç atlanmış" diyor.
- **Düzeltme:** Siyah prob ESP32 kartının kendi RX2 pinine (direncin öbür ucuna) değsin; talimat da bunu söylesin.

### Ö2. Gerçek robotta ön sağ motor paralel; beklenen değerler değişiyor
- **Yer:** `adimlar.js:144-151` (`olc-sargi`, `olc-kirmizi`).
- **Kanıt:** M03 ve M04 aynı M+ / M− klemensinde `[okundu]`. İki motor takılıyken M+ ile M− arası ≈2,6 Ω olur `[hesap]`; metin "4 ile 8 Ω arası iyidir" diyor.
- Ayrıca kırmızı tel kopuk olsa bile yol ön motor + beyaz tel + arka motor üzerinden kapanır: ≈10 Ω. DT830 kılavuzunda ötme eşiği ≈50 Ω, yani alet **öter** ve "kırmızı tel sağlam" sonucu yanlış çıkar `[hesap]`.
- **Düzeltme:** Ölçümü ön motorun fişi çıkarılmışken yaptır ya da iki durumu ayrı yaz. Tel sağlamlığında sese değil sayıya baktır (1 Ω altı).
- BTS7960 bağlıyken ≈5 Ω değeri tek motor için geçerli: ölçü gerilimi sürücünün diyotlarını açmaz `[hesap]`.

### Ö3. "5.2" ve "0.3" süreklilik kademesinde okunamaz
- **Yer:** `adimlar.js:144, 148`.
- **Kanıt:** All-Sun DT830 kılavuzu: 0,1 Ω çözünürlük yalnız Ω 200 kademesinde; süreklilik diyot kademesiyle birlikte ve orada mV gösteriliyor. `yapilis.md` § 4 de sargı için Ω 200 diyor. DT-830D'de süreklilik ayrı konumda; o konumda tam ne yazdığı doğrulanamadı.
- **Düzeltme:** Seste yalnız "ötüyor / ötmüyor" sor. Sargı ölçümünden önce Ω 200'e çevirme adımı ekle.

### Ö4. Yanlış cevap metni teknik olarak yanlış
- **Yer:** `adimlar.js:150`, `olc-kirmizi`.
- **Kanıt:** Prob beyaz tele götürülünce "Bu başka bir tel, alet ötmez" deniyor `[ölçüldü]`. Beyaz, motor sargısı üzerinden M+'ya bağlı; alet öter (≈5 Ω). Bir önceki adım tam bunu öğretiyor.
- **Düzeltme:** Beyaz için ayrı cevap: "Beyaz tel de öter, çünkü arada motor sargısı var. Kırmızıya değdir."

### Ö5. 3V3–GND ölçümü ESP32 takılıyken "1" gösteriyor
- **Yer:** `adimlar.js:137-143`.
- **Kanıt:** `yapilis.md` § 4 ESP32'nin çıkarılmasını istiyor. Espressif: takılı kartta normal değer genelde 1000 Ω üstü, 100 Ω altı kısa devre; kondansatör dolarken değer düşük başlayıp yükselir. Yani gerçek ekranda sayı görülebilir, kısa bir bip de olabilir. Bu bilgi yalnız "Neden?"de, kısa bip hiç yok.
- **Düzeltme:** ESP32'yi yuvasından çıkarmayı ayrı el hareketi yap. Olmazsa kartta görünen not: "Sayı görebilirsin, kısa bir bip olabilir; sürekli ötmemeli."

### Ö6. Fişteki tele nasıl değileceği söylenmiyor
- **Yer:** `adimlar.js:148, 155`.
- **Kanıt:** Telin kılıfı yalıtkan. "Kırmızı tele değdir" diyen metni izleyen kişi kılıfa değer, bip duymaz, sağlam teli kopuk sanır.
- **Düzeltme:** "Prob ucunu fişin arkasından, telin girdiği delikteki metale değdir."

### Ö7. En tehlikeli karışma ölçülmüyor
- **Yer:** Ölç aşaması.
- **Kanıt:** `yapilis.md` § 4 tablosunda kırmızı ya da beyaz ile dört enkoder teli arasının ve motor gövdesinin açık devre olması isteniyor. Bu, 12 V'un ESP32'ye geçmesini yakalayan ölçüm; hiçbir metinde yok `[okundu]`. Mavi, siyah, yeşil ve beyazın uçtan uca ölçümü de yalnız `olc-kirmizi` "Neden?"inde.
- **Düzeltme:** En az bir "kırmızı ↔ enkoder telleri: ötmemeli" adımı ekle.

### Ö8. Lehim ve makaron anlatımı eksik
- **Yer:** `adimlar.js:94-109`.
- **Kanıt:** Talimat yalnız havyayı değdirtiyor; lehim teli sahnede yok, sözü "Neden?"de geçiyor. Lehim soğumadan makaron kaydırılmaması, makaronun ekten 5 cm uzakta beklemesi ve ekin çekilerek denenmesi (`yapilis.md` § 3) hiç yok. Yanık uyarısı yalnız havya ipucunda. Sahnede makaron ekin ≈18 mm yanında bekliyor `[hesap]`.
- **Düzeltme:** Lehim telini ayrı nesne yap; "soğumasını bekle" ve "eki çek" ekle.

### Ö9. Kabloyu sabitleme ve hareketli parça uyarısı yok
- **Yer:** `adimlar.js:116-121`.
- **Kanıt:** Metin tellerin "tekerleğe ve yere sarkmayacağını" söylüyor ama kablo bağı, kelepçe ya da tekerlek ve kaplinden uzaklık geçmiyor `[okundu]`. Plaka altındaki bölüm tutturulmazsa sarkar. Delik kenarı uyarısı var ve doğru; CAD'de delik gerçekten Ø16.
- **Düzeltme:** Plaka altına en az iki bağ noktası ve "tekerleği elle çevir, tele değmesin" kontrolü.

### Ö10. "Sağ" hiçbir yerde tanımlı değil
- **Yer:** `src/` genelinde; son panel "Arka sağ motor hattı bitti".
- **Kanıt:** K65: sağ, robota **önden bakanın** sağı. Sayfada bu tanım yok, hangi motorda çalışıldığı da baştan söylenmiyor `[okundu]`. Kullanıcı arkadan bakarken "arka sağ" derse karşı motora gider. İşaretin kendisi doğru yerde: x 146, z −183, küçük görünüm önden.
- **Düzeltme:** İlk adımda ve küçük görünümün altında: "Arka sağ motor: robota önden bakınca sağda, arkada."

### Ö11. Uzatma boyu söylenmiyor, sahnedeki boy tutmuyor
- **Yer:** `adimlar.js:94-114`; `dunya.js` `kur` (`U.hBas`, `U.hUc`).
- **Kanıt:** Robotta çizilen hat kırmızı 468, beyaz 479, enkoder telleri 613–622 mm. Tezgâhtaki uzatmalar yalnız 80–110 mm `[ölçüldü]`. 150 mm motor kablosuyla kırmızı-beyaz için ≈35 cm, enkoder için ≈50 cm uzatma gerekir `[hesap]`. Hat boyu kayıttaki 600 mm tahminle uyumlu.
- **Düzeltme:** "Kaç cm kes" bilgisini "tahmin, robotta ölç" etiketiyle ver; tezgâhtaki teli uzun ya da kangal göster.

### Ö12. Teyit bekleyen bilgiler görünür değil
- **Yer:** `arayuz.js` `adim()`; `adimlar.js` `bak` alanları.
- **Kanıt:** Bütün "Kendi parçanda bak" kontrolleri kapalı "Neden?" panelinde ve en sondaki listede; iş yapılırken sorulmuyor. `TASARIM.md` ilke 8 bunların kontrol olarak sorulmasını istiyor.
  - Klemens sırası kartın alt yüzünden okunmalı; kart takıldıktan sonra o yüz görünmez.
  - **Sarı = A, yeşil = B ataması `yuzler.json`'da "öneridir"**; ekranda kesin bilgi gibi sunuluyor.
- **Düzeltme:** `bak` satırını kartta göster, en az klemens sırası ve tel renginde onay iste. Sarı/yeşil için: "Sayım ters çıkarsa yazılımda çevrilir."

## Küçük

1. **Delik kenarı:** mavi ve siyah tel plakadaki deliğin arka kenarına giriyor (merkez 0,39 ve 0,10 mm, yarıçap 0,85). Kırmızı ve beyaz ray yüzeyine 0,1–0,2 mm giriyor `[ölçüldü]`.
2. **Konsol hatası:** "Tanış"ta parça bulunduktan sonraki 0,75 sn içinde Z'ye basınca `TypeError ... reading 'tur'` (`etkilesim.js` `isleBul`, `ana.js:37`). Sayfa kilitlenmiyor.
3. **Klavye tarifi yok:** sol alttaki yardım yalnız fareyi anlatıyor; Tab, Enter ve oklar hiçbir yerde yazmıyor.
4. **Odak kaybı:** bırakma olayı gelmezse nesne elde kalıyor; `blur` ve `buttons` denetlenmiyor. Bir sonraki tıklama düzeltiyor.
5. **R_IS / L_IS** "komut pini" diye anlatılıyor (`kurallar.js:35`); bunlar akım ölçüm çıkışı.
6. **"GND yazan pine tak":** taşıyıcının pin sırasında yazı yok; ad üstteki ESP32'den okunuyor. Bir pin kayma 3V3 ile GND'yi karıştırır, metin bunu söylemeli.
7. **20 AWG notu** kayıtta 12 AWG yazdığını ve kararın beklediğini söylemiyor (`adimlar.js:43`, O-16).
8. **XT60:** hangi yarının aküde olduğu kayıtta "teslimde"; ekranda belirtilmiyor.
9. **Sargı ölçümü:** mili biraz çevirip birkaç kez ölçme ve prob direncini çıkarma yok.
10. **Pense:** hangi AWG yuvasının kullanılacağı sayıyla yazmıyor.
11. **BTS7960 yüksekliği:** modelde soğutucu altta ve ≈22 mm; CAD'deki 8 mm burç bu kartı taşıyamaz. Ekipte biliniyor, ekranda not yok.
12. **Motor teli ucu** sahnede bakır renkli; satıcı fotoğrafında kalaylı, gümüş renkli.
13. **Klavyeyle son gezi** ≈335 ok basışı istiyor (basılı tutulabilir).

## Bilinen dört kusurun ağırlığı

| Kusur | Ağırlık | Not |
| --- | --- | --- |
| "Geçir 1/2"de tel yumağı | önemli | Karede görüldü; yolun öğretildiği adım bu |
| Siyah tel mor tutucunun içinden geçiyor | küçük | Karede görüldü |
| Hava halkası panel altında | küçük | 1280x720 ve 1920x1080'de bütün tutma ve bırakma noktaları tuvalde; daha dar pencere sınanmadı |
| "tak-kirmizi"de beyazda da halka | küçük | Kodda bağlanmamış bütün teller aday (`etkilesim.js` `adaylar`); gözle görülmedi |

## Doğru çıkanlar

- **Elektrik:** altı bağlantı da `kablolar.json` M04 ve N02 ile aynı. Kırmızı M+, beyaz M−, siyah GND, mavi 3V3, sarı RX2 (GPIO16), yeşil D15.
- **BTS7960:** klemens sırası M− M+ B+ B− [kondansatör], satıcının alt yüz fotoğrafıyla uyuşuyor. Tel ağzı kart kenarına bakıyor.
- **ESP32:** 30 pinin sırası pin şemasıyla aynı.
- **XT60:** takılıyken + ile + aynı hatta (ikisi de z −233,6).
- **Modeller:** BTS7960, motor, ESP32 ve multimetre fotoğraflarla tanınıyor; tanınmayı bozan fark yok. El aletlerine yalnız göz atıldı, fotoğrafla karşılaştırılmadı.
- **Tel yolu:** küçük 1 dışında CAD parçalarının, sürücünün, ESP32'nin ve motorun içinden geçmiyor.
- **Klavye:** 37 adım yalnız klavye olaylarıyla bitti. "Tanış" ve kadran adımlarında betiğim yön için iç durumu okudu.
- **Sağlamlık:** hızlı sürükleme, pencere dışına bırakma, "Uzat" ortasında yenileme ve sondan başa geri alma sorunsuz. Yenilemeden sonra kalan adımlar sanal imleçle bitti.
- **Taşma:** iki boyutta da yok; 1280x720'de "Neden?" açıkken de denendi.
- **Dış istek:** sayfa kendi adresinden başka yere istek atmadı. `index.html` içindeki http adresleri yalnız kaynak metni. alert, confirm, prompt, print ve indirme yok.
- **Depo:** `kablaj3d/` dışında 22.12 00:10 sonrası değişen dosya yok. git'te görünen öbür değişiklikler daha eski.

## Doğrulanamadı

- Halka, ok ve uç etiketlerinin ekrandaki görünüşü; gerçek kare hızı; `file://` ile açılış.
- İşletim sisteminin gerçek faresi: sürüklemeler yapay PointerEvent ile yapıldı.
- DT-830D'nin süreklilik konumunda ekranda tam ne yazdığı.
- Elimizdeki gerçek parçalar: klemens yazısı, ESP32 pin sayısı, motor tel renkleri.

## Dış kaynaklar

- DT830 kılavuzu: https://surplustronics.co.nz/product/TT1005/info-319.pdf?1377833039
- Espressif, 3V3–GND: https://docs.espressif.com/projects/esp-techpedia/en/latest/esp-friends/advanced-development/hardware-troubleshooting/esp-devkit-short-circuit-analysis.html
