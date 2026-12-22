# Teknik denetim 3: arka sağ motor hattı

22.12.2026, bağımsız denetçi. Kaynak değiştirilmedi. Sınanan yapı: `index.html`, md5 `f64db9dd98e71058b1f93394b8f6ba93`. Kapsam: ikinci turda değişenler ve onların bozabileceği yerler.

**Hüküm: gerçek robotta rehber olarak kullanılabilir; koşul, Ö1 ve Ö2'nin düzeltilmesi ya da kişinin o iki denetimi elle eklemesi.** 0 kritik, 2 önemli, 10 küçük bulgu.

Etiketler: `[ölçüldü]` çalışan sayfada ya da betikle · `[okundu]` kod, kayıt, belge · `[genel]` genel uygulama bilgisi, gerçek parçada denenmedi.

## Önemli

### Ö1. 12 V ölçümünde siyah ucun dört sessizlik boyunca yerinde kaldığı kanıtlanmıyor
- **Yer:** `src/adimlar.js:212-217` (`olc-12v`), `:221` (`olc-kirmizi` "farklı").
- **Kapanan kısım:** Başta kırmızı ötüyor; hiç değmeyen uç artık geçemiyor `[ölçüldü]`.
- **Açık kalan:** Kırmızı bir kez öttükten sonra siyah uç M+ vidasından kayarsa dört telin dördü de susar. Kişi o sırada plakanın altındadır, ucu görmez.
- **Sayfanın önerdiği tutturma zor:** "Timsah ağızlı kabloyla vidaya tuttur" deniyor. Klemensin vidası yuvanın içinde gömülü (sayfadaki modelde de öyle), timsah ağzı gömülü vida başını kavrayamaz `[ekranda görüldü; genel, gerçek klemenste denenmedi]`.
- **Sonraki adım kaymayı gösteriyor ama yanlış yönlendiriyor:** `olc-kirmizi` 1 okur. Metin "eke, vidaya ve fişe bak" diyor, kayan uçtan söz etmiyor. Kişi ucu yerine koyar, 0,3 okur ve geçer; bir şey onarmadığı için "baştan yap" sözü de işlemez.
- **Kanıt:** Kırmızı–mavi kısa devresi ile kayan siyah ucu birlikte verdim: dört ince telde sapma çıkmadı. Uç kaymış kalırsa ilk sapma `olc-kirmizi`de; uç o arada yerine konursa hiçbir ölçümde sapma yok `[ölçüldü]`.
- **Düzeltme:**
  1. `olc-12v`nin sonuna bir dokunuş: "Yeniden kırmızının deliğine değdir, hâlâ ötmeli."
  2. Bilgi satırı: "Gerçekte siyah ucu ikinci bir kişi vidaya bastırsın."
  3. `olc-kirmizi` "farklı": "Önce siyah uç M+ vidasından kaymış mı bak; kaydıysa 12 V ölçümünü de yinele."

### Ö2. M+ ile B+ arasındaki köprü hiçbir ölçümde yakalanmıyor
- **Yer:** `src/adimlar.js:58` (tehlike yalnız "Neden?"de), `:73` (`sik-beyaz`), `:212` (`olc-12v`), `:251` (bitiş listesi).
- **Ne olur:** M+ ile B+ klemenste yan yana; M+ ağzına iki motorun kırmızı teli birden giriyor. Taşan tek bakır damar B+ gözüne değerse motor, anahtarlı baraya elektrik gelir gelmez döner ve ESP32 onu durduramaz; sürücü de yanabilir. Sayfa aynı sonucu kırmızı telin B+ ağzına girmesi için kendisi yazıyor (`kurallar.js`: "motor durdurulamaz").
- **Kanıt:** Devre modeline `bts:M+`–`bts:B+` köprüsü verdim, bütün ölçümler geçti `[ölçüldü]`. Taşan damara bakmayı isteyen bir adım ya da liste satırı yok `[okundu]`.
- **Olasılığı düşük; ilk denemede robot takozda ve anahtar elin altında.** Yine de ölçülmeden geçen en tehlikeli arıza bu.
- **Düzeltme:** Siyah uç zaten M+ vidasındayken bir dokunuş ekle: "Kırmızı ucu yandaki B+ vidasına değdir, sürekli ötmemeli." `sik-beyaz`a da `bak`: "Klemensin dışında bakır damar görünmemeli."

## Küçük

| # | Yer | Bulgu | Düzeltme |
| --- | --- | --- | --- |
| 1 | `adimlar.js:226` | "Beyaz tel de sağlam" fazla kesin. Beyazın ekinde 2 Ω'luk kötü lehim varken okunan ≈7,5 Ω, 4–8 aralığında kalıyor `[ölçüldü]`. Böyle bir ek motor akımında ısınır | M− ↔ fişteki beyaz için de Ω 200 ölçümü; ya da söz: "Beyaz tel kopuk değil" |
| 2 | `adimlar.js:221` | 1 Ω'un üstü ama sayı okunan durum (3 Ω gibi) "farklı"da yok | "1 Ω'dan büyükse ek ya da vida gevşek" |
| 3 | `adimlar.js:189`, `dunya.js:75` | Kalem yazıları ≈6,6 mm, delik aralığı 2,54 mm. D15 yazısı ve mavi halka aslında D2'nin altında duruyor (kayma 2,9 mm); doğru deliğe ince bir çizgi gidiyor. Metin çizgi çekmeyi söylemiyor, gerçekte üç yazı yan yana sığmaz | "Yazıdan pine kısa bir çizgi çek"; halka çizginin ucunda olsun |
| 4 | `adimlar.js:190` | "USB tarafından sayınca 1. delik 3V3": iki sıra var, öbür sıra VIN ile başlar | "3V3 yazan sırada" ekle |
| 5 | `adimlar.js:251` | "USB girişi robotun sağ kenarında": sağın tanımı yalnız ilk adımda ve küçük görünümde. Arkadan bakan ters anlar, ters takılan kart yanar | "USB yazdığın kenarda (önden bakınca sağ)" |
| 6 | `adimlar.js:251` | Gövde ölçümü ve üç teyit sorusu kapalı başlıkta; elektrik listesi onları istemiyor | Listenin başına: "Aşağıdaki bakılacakların hepsine baktın" |
| 7 | `adimlar.js:251` | Şarj aletinin takılı olmadığı ve ilk açılışta kolların oynayabileceği yazmıyor `[genel]` | "Şarj aleti takılı değil"; "kollardan uzak dur" |
| 8 | `adimlar.js:212`, `:227` | Dört ince tel ESP32 pinlerine takılıyken üst kat kalkıp iniyor. Mavi, siyah ve yeşil bundan ÖNCE ölçülüyor, sonra bir daha bakılmıyor `[okundu]` | `olc-rx2` bilgi satırı: "Dört ucun pinlerde tam oturduğuna bak" |
| 9 | `adimlar.js:233` | Sarı yanlış pindeyse de 1 okunur (TX2 ve D4 denendi `[ölçüldü]`); metin yalnız "yol kopuk" diyor | "yol kopuk ya da tel yanlış pinde" |
| 10 | `adimlar.js:217` | Gerçek robotta M+ ile siyah arasında ekranda sayı görünebilir: sürücünün içindeki diyot `[genel]`. Sayfa ekranda hep 1 gösteriyor | "Farklı"ya: "Ekranda sayı görünüp ses çıkmıyorsa sorun değil" |

Küçük 3, 4 ve 9’da yanlış delik güvenli tarafa düşer (ötmez ya da 1 okunur, yani geçmez).

## Ölçüm aşaması, adım adım

| Adım | Sonuç |
| --- | --- |
| `on-fis`, `esp-cikar`, `kadran`, `on-tak` | Metin ve sebep doğru |
| `isaretle` | İş doğru; küçük 3 ve 4 |
| `olc-uctan-uca` | Mavi–siyah ters, yanlış pin ve kopuk tel burada kalıyor |
| `olc-kisa` | Doğru; iki deliğe de az önce öterek değilmiş oluyor |
| `olc-12v` | Ö1, Ö2, küçük 10 |
| `olc-kirmizi`, `olc-sargi` | Ö1'in son maddesi, küçük 1 ve 2 |
| `olc-rx2`, `olc-sari` | 1000 Ω doğru yerden ölçülüyor; küçük 8 ve 9 |
| `esp-tak` | "5 V, D23 pinine gelir" pin sırasıyla doğrulandı |

### Kendi arıza taramam

28 arıza verdim; 11’i yakalandı, 17’si geçti (`[ölçüldü]`, devre modelinde).
- **Yakalanan:** kırmızı B+ ağzında, beyaz B− ağzında, ikisi de M+'da, siyah M−'de, sarı TX2 ya da D4'te, 3V3–GND köprüsü, M+–3V3 teması, kopuk sarı ile birlikte M+–RX2 teması, kırmızıda +0,9 Ω, siyah uç kaymış ve öyle kalmış.
- **Geçen, tehlikeli:** M+–B+ (Ö2), kayan ve geri konan siyah uç (Ö1), kırmızının gövdeye değmesi (yalnız yazıda, küçük 6).
- **Geçen, daha hafif:** beyazda +2 ve +2,4 Ω (küçük 1), kırmızıda +0,5 Ω, mavi ve siyahta +40 Ω, sarı–mavi, sarı–siyah, yeşil–mavi, yeşil–siyah (eski küçük 14, sayfada söyleniyor).
- **Geçen, bu hattın dışında:** M−–B−, taşıyıcı kartta 3V3–VIN, GND–D15 ve D4–RX2 köprüleri, M+'nın boş D5 pinine değmesi. Bunlar taşıyıcı kart yapılırken ayrıca ölçülmeli.
- Fişin motora ters zorlanması da ölçümle görülmez; `fis` adımının "Neden?"i bunu söylüyor.

## "Elektrik vermeden önce" ve bitiş kartı

- Sıra doğru: akü fişi OFF iken, ana anahtar en son. `[okundu]`
- 1024 x 768'de ve 1280 x 640'ta bütün liste, uyarı satırı ve düğmeler kaydırmadan görünüyor (kart 499 px) `[ölçüldü]`.
- Liste kalıcı; "Robotta gez"den sonra "Bitiş listesine dön" düğmesi var `[okundu]`.
- Eksikler: küçük 5, 6, 7.

## İşaretleme

- Çizgilerin ucu doğru pinin hizasında; 3V3'te kayma 0,5 mm, delik aralığının beşte biri `[koddan hesap, yakından görüldü]`. Yazıların kendisi kayık (küçük 3).
- ESP32 çıkınca beş işaret kalıyor. Geri al yalnız son işareti siliyor, "baştan yap" hepsini siliyor `[ölçüldü]`.
- Siyah tel öbür GND'ye takılınca işaret de ölçüm deliği de o tarafa geçiyor `[ölçüldü]`.
- USB yazısı ve oku, USB girişinin baktığı kenarda; `esp-tak`ta kart aynı yöne bakıyor `[ekranda görüldü]`.

## Eski bulgular (`teknik-2.md`)

| Bulgu | Durum | Dayanak |
| --- | --- | --- |
| Ö1 "ses yok = geçti" | **kısmen** | Baştaki temas kanıtlanıyor, sonraki dört dokunuşta kanıt yok (yeni Ö1) |
| Ö2 mavi–siyah ters | kapandı | `olc-uctan-uca`da kalıyor |
| Ö3 yeniden elektrik verme | kapandı | Kalıcı, sıralı, kaydırmadan görünür |
| Ö4 pin adı kalmıyor | kapandı | İşaretler kalıyor, metinler onlara gönderiyor |
| Küçük 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 13 | kapandı | Metinler tek tek okundu; 2 ekranda da görüldü |
| Küçük 6 gövde ölçümü | **kısmen** | Yalnız "Neden?"de ve kapalı başlıkta (yeni küçük 6) |
| Küçük 12 etiket yazıyı örtüyor | kapandı | `pin-mavi`de basılı 3V3 açık |
| Küçük 14 ince teller arası kısa devre | **açık, bilerek** | `olc-sari` "Neden?"i söylüyor; "kartı yakmaz" sözü ESP32 için doğru |

Sayım: 4 önemliden 3 kapandı, 1 kısmen. 14 küçükten 12 kapandı, 1 kısmen, 1 bilerek açık.

## Sınamalar

- `mantik.mjs`: 1834 denetim, 0 hata. `bozma.mjs`: 22 bozmanın 22'si yakalandı, temiz kopya geçti. Yapanın iddiası doğru.
- **17 yeni bozmamın 16'sı `mantik.mjs`den KAÇTI:**

| Tür | Kaçan bozma |
| --- | --- |
| Beklenti ters | Kısa devre "sürekli ötmeli"; 12 V "hepsinde ötmeli"; "sürekli öterse elektrik verebilirsin"; sarıda "0'a yakınsa her şey yolunda" |
| Tehlikeli yön | "ON yazısına çevir"; "ana anahtarı kapatma"; "tekerlekler yerde"; "üst katı şimdi vidala"; ön yerine "ARKA sağ motorun fişini çıkar" |
| Ölçü aleti | COM ile VΩ yer değiştirdi; 200 yerine 2000; bip sesi hiç çalmıyor (`ana.js`) |
| Yer | "2. delik D15, 3. GND"; fiş modelinde kırmızı ile beyaz ters; D15 işareti D2 hizasında; GND işareti 3V3 hizasında |

Yakalanan: sargı aralığı 0–800 Ω. Bunlar bugünkü sayfada hata olduğunu göstermez; ileride biri metni bozarsa sınamanın susacağını gösterir.
**Öneri:** talimattaki "ötmeli / ötmemeli" = `beklenen.bip`; kademe sözü = hedef; `SIRA` (`motor-fisi.js`) sabit; işaret konumu + kayma = pin konumu; güvenlik cümleleri birebir karşılaştırılsın.

## Yan etkiler

- Yarıda kalan ölçüm yenilemeden sonra prob yeri ve işaretlerle açıldı. Sürüm 2 kaydı sorusuz, hatasız ilk adımdan başladı `[ölçüldü]`.
- `isaretle`den `son`a kadar sayfanın kendi sanal imleciyle gidildi: takılma ve konsol hatası 0.
- `olc-kirmizi`de beyaza değince 5,5 Ω ve sebebi, maviye değince "1'de kaldı" deniyor; fiziğe uygun.
- Değişen metinlerde yanlış ya da tehlikeli bir teknik iddia bulmadım; fazla kesin olanlar küçük 1 ve 9'da.

## Denenmeyenler

- Gerçek parça ve ölçü aleti: timsah ağzının klemens vidasına tutunması, iğnenin fiş deliğine sığması, sürücü diyotunun ekranda ne gösterdiği.
- Gerçek fare ve insan eli, sesin kulakla dinlenmesi, kare hızı, `file://` ile açılış.
- 0–7. aşamalar baştan oynanmadı; yalnız metin farkı okundu, `gevset-kirmizi` ve `pin-mavi`ye ekranda bakıldı.
- Bitiş kartı 1024 x 768 ve 1280 x 640 dışında ölçülmedi.
