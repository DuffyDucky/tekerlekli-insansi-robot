# Robotun ilk çalıştırılması için yazılımdan gerekenler (02.01.2027)

**Kime:** ESP32 yazılımını ve bilgisayardaki deneme programını yazan kişiye. Bu sayfa tek başına okunur; 01.01 tarihli sayfanın (`blokH-yazilim-ihtiyaci.md`) yerine geçer.
**Dayanak:** `main` dalı, 71cf76d, ESP32 yazılımı **0.5.0**. Satır numaraları o sürüme aittir. Kısa adlar: `servolar.cpp`, `motorlar.cpp`, `guc.cpp`, `seri_protokol.cpp`, `watchdog.cpp` → `kod/esp32/src/` · `pinler.h` → `kod/esp32/include/` · `seri.py` → `kod/robot/` · `kanallar.yaml`, `jest_uret.py` → `kod/jestler/`.
**Durum:** 0.5.0 derlendi, **kartta hiç denenmedi**. Aşağıdaki iki hata kod ve montaj ölçüsü okunarak bulundu; robotta görülmedi. “Öneri” yazan her sayı denenmemiştir.

---

## Önce iki hata: kollar takılıyken `arm` verilmesin

### Hata 1. Omuz yana ve dirsek açısı montaja uymuyor

| Eklem | Montajda servo ortadayken (1500 µs) eklem | Yazılımın sandığı | Fark |
|---|---|---|---|
| Omuz yana (kanal 1, 6) | ≈ 64° (62–66) | 90° (`kanallar.yaml` 64, 70) | ≈ 26° |
| Dirsek (kanal 2, 7) | 52,5° | 90° (`kanallar.yaml` 65, 71) | 37,5° |
| Omuz öne-arka, bilek | 45° ve 0° | 45° ve 0° | 0 |

Kaynak: `montaj3d/referans/kol.md` 91–94. Ev pozu (`jest_verisi.h` 58: omuz yana 5, dirsek 0) yazılınca servo kolu gerçekte **−21°** ve **−37,5°**’ye götürmek ister. Kol 4,3°’deki dişe ve 0°’deki dayanağa bastırır, servo kilitli kalıp durma akımı çeker: kol başına ≈ 4,6–5,5 A. Çözüm: **şart 12**.

### Hata 2. İlk `arm`da bütün servolar birden gider

`servolar_baslat()` on kanalın hepsine ev darbesini yazar (`servolar.cpp` 65–68). `arm` gelip 6 V açılınca on servo oraya **aynı anda, tek seferde, hız sınırı olmadan** gider (`servolar.cpp` 9–11). Sol kolun `ters: true` değeri tahmindir (`kanallar.yaml` 50); yanlışsa sol kol aşağıda durmak yerine öne yataya savrulur. Çözüm: **şart 13**.

---

## Hangi şart hangi işi açıyor

| Sıra | Robotta açılan iş | Gereken şartlar |
|---|---|---|
| 1 | Robota ilk elektrik (ders 17) | § 1’in on satırı, şart 1–11 |
| 2 | Tekerler havada motor denemesi (ders 18, A4–A8) | 16, 17, 19, 20, 23 |
| 3 | Kolsuz iki omuz servosu (ders 18, A9) | 24, 13, 14, 18 |
| 4 | Kolların denenmesi (ders 18, C) | 12, 15 |
| 5 | Sonar, Pi’den çalıştırma | 21, 22 |

Ortak masa düzeni (**“köprülü masa”**): kart robottan ayrı, yalnız USB. Röle, motor sürücüsü, akü bağlı **değil**. PCA9685 takılı (VCC 3,3 V, V+ boş). 23 ↔ GND ve 5 ↔ GND köprülü: böylece `arm` → `devrede` olur. 4, 19, 13’e yalnız ölçü aleti ya da seri dirençli LED değer.

---

## 1. Robota elektrik gelmeden

### Kartın masa denemesi

| # | Yapılan | Beklenen |
|---|---|---|
| 1 | `esptool.py chip_id` | PSRAM yazmaz; revizyon v0.0 değil |
| 2 | 0.5.0 yüklenir; hiçbir şey bağlı değilken `{"k":"ping"}` | `surum` 0.5.0 · `pca9685` false · `guc` birakik · `acil` **true** (23 boşta) · `bara` false · `aku` null |
| 3 | `{"k":"arm"}` | `hata` acil_stop |
| 4 | 4, 19 ve 13 ↔ GND | Üçü de 0 V |
| 5 | PCA9685 takılır; yalnız 23 ↔ GND köprüsü; `arm` | `onsarj`, ≈ 0,5 s sonra `ariza`, neden `bara_yok`. 19 yaklaşık 0,5 s yüksek kalıp düşer; 4 hiç yükselmez |
| 6 | 5 ↔ GND köprüsü de; `arm` | ≈ 0,6 s sonra `devrede`; 4 ve 13 yüksek kalır, 19 düşer |
| 7 | 5’in köprüsü çekilir | `ariza`, neden `bara_gitti`; 4 ve 13 düşer |
| 8 | Yeniden `devrede`; 23’ün köprüsü çekilir, geri takılır | `ariza`, neden `acil_stop`; güç **kendiliğinden gelmez** |
| 9 | Yeniden `devrede`; 5 s hiçbir şey yazılmaz | `ariza`, neden `sessizlik` |
| 10 | `birak`; sonra `reset` | İkisinde de 4, 19, 13 düşük; `hazir` gelir, `guc` birakik |

### Bilgisayardaki deneme programı

Tek dosya; Windows’ta çift tıkla ya da tek komutla açılır. Bütün komutlar **aynı programdan** gider: seri portu aynı anda tek program açabilir. `seri.py`’deki `SeriBaglanti` ve `port_ac` kullanılabilir; 2, 9 ve 10. şartlar onda yok.

| # | Şart ve beklenen davranış | Dosya, satır | Masada nasıl sınanır |
|---|---|---|---|
| 1 | Portu listeden seçtirir, 115200; açılışta `hazir` ya da `ping` cevabını bekler (port açılınca kart yeniden başlayabilir) | `seri.py` 255 `port_ac`; `seri_protokol.cpp` 281 | Program iki kez kapatılıp açılır, ikisinde de sürüm görünür |
| 2 | Port açılamazsa ya da cevap yoksa **açıkça hata yazar**, sahte bağlantıya düşmez | `seri.py` 394 `seri_sec` bugün sahteye düşüyor | USB takılı değilken açılır: hata yazmalı, “bağlı” dememeli |
| 3 | `surum` beklenen değilse `arm` düğmesi kapalı (bugün 0.5.0; aşağıdaki işlerden sonra yeni sürüm) | `seri_protokol.cpp` 17 | Programdaki beklenen sürüm geçici değiştirilir: düğme kapanmalı |
| 4 | Beş alan sürekli ve Türkçe: güç, mantar, bara, akü gerilimi, arıza nedeni. Yanında son cevabın kaç saniye önce geldiği | `seri_protokol.cpp` 77–91 | 23 ve 5’in köprüleri tek tek çekilir, yalnız o alan değişir |
| 5 | Saniyede bir `ping`; `odo` satırlarını kullanıcıya dökmez | `guc.cpp` 189 (5 s sessizlik) | `devrede` iken 1 dakika beklenir, güç düşmez |
| 6 | `arm` yalnız düğmeyle, her basışta **bir kez**. Kendiliğinden yeniden denemez (ön şarj direnci her denemede ısınır) | `guc.cpp` `guc_arm` | 5’in köprüsü yokken basılır: kayıtta tek `arm` |
| 7 | `guc` olaylarını zamanıyla sırayla yazar: `onsarj`, `devrede` ya da `ariza` + neden | `guc.cpp` `guc_olay_gonder` | Üstteki 5 ve 6. satır |
| 8 | `birak` düğmesi büyük, her ekranda ve her an basılabilir; klavyede tek tuş | `seri_protokol.cpp` 226 | `devrede` iken tuşa basılır, 4 ve 13 düşer |
| 9 | Pencere kapanınca ve program hata verince önce `birak` gider | `seri.py` 382 `SeriBaglanti.kapat` yalnız `dur` gönderiyor, güç 5 s açık kalıyor | `devrede` iken pencere kapatılır: 4 **hemen** düşer, 5 s beklemez |
| 10 | 3 s cevap gelmezse kırmızı “bağlantı yok”. **“Güç kapandı” demez**: onu yalnız ölçü aleti söyler | – | USB çekilir |
| 11 | Ders 17’nin ekranı `sur`, `servo`, `jest` **göndermez**. Motor ve servo ayrı ekranlardadır (şart 19) | – | O ekranda böyle bir düğme yok; kayıtta böyle bir satır yok |

---

## 2. Motor: tekerler havada

| # | Şart ve beklenen davranış | Dosya, satır | Masada nasıl sınanır |
|---|---|---|---|
| 16 | **Basılı tut** düğmeleri. Basılıyken 200 ms’de bir `sur` (`v` ya da `w`); bırakınca, pencere odağını yitirince ve 5 s dolunca `dur`. `v` seçenekleri 0,05 · 0,10 · 0,15 · 0,20, üstü yok; `w` en çok 0,9. Rampa kipi kapalı, ekranda yazar | `motorlar.cpp` 25 (bugün ±1’e kadar kabul), 268; `watchdog.cpp` 11 (500 ms); `seri_protokol.cpp` 123 | Köprülü masa, ölçü aleti 25, 26, 27, 14 ↔ GND: `v` 0,05’te ilgili iki pin ≈ 0,42 V, 0,20’de ≈ 1,7 V [hesap]; bırakınca ≈ 0,2 s’de 0. Düğme basılıyken USB çekilir: ≈ 0,5 s’de 0 |
| 17 | Sol ve sağ sayım, “sıfırla” düğmesi. Ekranda yazılımın adı (`sol`, `sag`) ile **“robota önden bakınca”** yanı birlikte yazar | `seri_protokol.cpp` 160; `odo` satırı | 18, 17 ya da 16, 15’e enkoderli bir motor bağlanır, mil elle döner; yalnız o sayı değişir |
| 19 | Motor ekranı ile servo ekranı ayrı; servo ekranında motor düğmesi hiç görünmez | – | Gözle |
| 20 | Her komut, cevap ve güç olayı saatiyle bir dosyaya yazılır | – | Bir deneme yapılır, dosya okunur |
| 23 | **Taraf takası.** Karar: yazılımın sağı robotun **kendi** sağıdır. 0.5.0’da `SAG` pinleri (27, 14, 16, 15, 33) robota önden bakanın sağına, yani robotun kendi **soluna** bağlı. Motor, enkoder ve IS pinleri **birlikte** yer değiştirir; `MOTOR_TERS` ve `ENKODER_TERS` de donanımıyla taşınır. Kablo değişmez | `pinler.h` 22–27, 35–38 (`kod/ortak/pinler.json`’dan üretilir); `motorlar.cpp` 43–46, 274–275; karar: `planlama/d158/sag-sol-karari.md` § 3 ve 5 | Köprülü masa, `v` 0, `w` +0,2: bugün **26 ve 14** ≈ 0,36 V; takastan sonra **25 ve 27** ≈ 0,36 V, 26 ve 14 sıfır [hesap, yön bayrakları bugünkü değerindeyken] |

Yapılmazsa: robot dönüş komutunda ters yana döner. Motor denemesi yine yapılır, ama robot yere indirilmez ve deneme takastan sonra baştan yinelenir. Önce yapılması önerilir.

Bilgi: 0’a inen `sur` ve `dur` sürücüyü **frende** tutar (EN yüksek, iki PWM 0: `motorlar.cpp` 175–176); `birak` ve mantar motoru **boşa** bırakır, teker kendi sürtünmesiyle durur.

---

## 3. Servo: kolsuz iki omuz

| # | Şart ve beklenen davranış | Dosya, satır | Masada nasıl sınanır |
|---|---|---|---|
| 24 | **Servo kartının saati.** Kod 27 MHz yazıyor; aynı satırın notu kartların 23–27 MHz arasında değiştiğini söylüyor. Hata tek yönlü: 25 MHz’te 1500 µs yerine 1620 µs çıkar (orta 10,8° kayar), 23 MHz’te 1761 µs (23,5°). Doğrusu ölçülen frekanstan yazılır: **27 000 000 × okunan Hz ÷ 49,94** | `servolar.cpp` 56–59 | Robota takılacak **aynı** PCA9685’te 0. kanalın sinyal pini ↔ GND, Hz kademesi ya da osiloskop. Düzeltmeden sonra 49,4–50,4 Hz. Sayı karta yapıştırılır; kart değişirse yeniden |
| 13 | **Kanallar kapalı başlar.** a) Açılışta on kanalın hepsine açıkça “kapalı” yazılır; ESP32 yeniden başlarken PCA9685’in eski darbeyi sürdürüp sürdürmediği bilinmiyor. b) `arm` hiçbir kanalı açmaz. c) Kanal yalnız `devrede` iken, kendi ilk `servo` komutuyla açılır ve **ilk darbesi ev pozudur**; oradan hedefe hız sınırıyla gider. d) `birak` ve her arızada bütün kanallar kapanır; `hedef[]` de `simdiki[]` da **eve döner**. Yoksa kol düşer, yazılım eski açıyı hatırlar ve sonraki açılışta kol oraya sıçrar. e) Rampa kipi ve jest sonu kapalı kanalı açmaz. f) Tek istisna “kolsuz omuz” ekranı: kanal 0 ve 5, ilk darbe **90** (servo ortası) | `servolar.cpp` 28–29, 65–68, 101–125; `guc.cpp` 122, 272; `seri_protokol.cpp` 38–46, 171; `jestler.cpp` 72 | Köprülü masa, kanalın sinyal pini ↔ GND: `arm`dan sonra on kanalda da 0 V. `servo` 0 → yalnız o kanalda ≈ 0,2 V. 120’ye götür, `birak`, `arm`: yine 0 V; yeni komutta ev pozundan başlar. Kart `reset`lenir: on kanalda 0 V |
| 14 | **Masada iki servo**, kolsuz, kendi 6 V kaynağından (eksiler ortak): bir DS3235, bir MG996R. 90 → 95 → 110’da mile **karşıdan bakınca** dönüş yönü yazılır; sekiz kol servosunun `ters` değeri buradan ve montaj yönünden çıkar. Darbesiz servo gevşek mi, yoksa duruşunu mu tutuyor, o da yazılır | `kanallar.yaml` 63–73 | İki servo, iki satır sonuç |
| 18 | Servo ekranı: kanal seçimi, −5 ve +5 düğmeleri, istenen ve **uygulanan** açı yan yana; farklıysa kırmızı. Aynı anda tek kanal | `seri_protokol.cpp` 188–193 (sınıra sessizce kırpıyor) | Omuz yana’ya 130 yazılır: kırmızı “120 uygulandı” |

---

## 4. Kollar

| # | Şart ve beklenen davranış | Dosya, satır | Masada nasıl sınanır |
|---|---|---|---|
| 12 | **Her kolun servo ortası ayrı ölçülür** (montajda, horn takılınca açıölçerle) ve yazılıma girer. Öneri: yeni bir alan, örneğin `servo_kaydirma` = 90 − (ölçülen ortanın robot açısı), yalnız darbe hesabında: `servo açısı = robot açısı + servo_kaydirma`, sonra `ters`. Kayıttaki sayılarla omuz yana ≈ +26, dirsek +37,5. Böylece robot açısının anlamı, sınırlar, aynalama ve jest dosyaları **değişmez**. `eklem_ofset`i değiştirmek de olur, ama o zaman ev pozu, bütün jestler ve iki kol farklıysa aynalama da çevrilmelidir. Ev pozu dayanaktan pay bırakır: omuz yana ≈ 8, dirsek ≈ 3 (öneri; bugün 5 ve 0) | `servolar.cpp` 39–45; `kanallar.yaml` 63–73; `jest_uret.py` 99–127, 415 (tablo üretimi); `jest_verisi.h` 58; `kod/jestler/bosta.yaml` | Kaydırma 26 iken robot açısı 64 → **1500 µs**; kaydırma 37,5 iken dirsek 52,5 → 1500 µs. Aralıklar 31…146 ve 37,5…142,5: 0–180’in içinde. Sol kolda aynı açı, 1500’e göre aynadaki darbeyi verir |
| 15 | Deneme ekranında hız ≤ 15 °/s (bugün 85–120). Omuz öne-arka eklemi 120° ve üstündeyken omuz yana 117°’yi geçemez; kural bugün yalnız jest üretirken denetleniyor, `servo` komutunda değil | `servolar.cpp` 101–105, 111–125; `kanallar.yaml` 10; `jest_uret.py` 171 | 90’dan 105’e en az 1 s sürer. Omuz 165 (eklem 120) iken yana 120 istenir: reddedilir ya da 117 uygulanıp kırmızı yazar. Tersi sırayla da denenir |

---

## 5. Sonra

| # | Şart | Açtığı iş |
|---|---|---|
| 21 | Sonar okuma: echo 39, 34, 35; trig PCA9685 kanal 10, 11, 12 (`pinler.h` 19–21, 50–52). Önde 50 cm’de düz kartonla sınanır; üçü tek tek kapatılır, doğru yanın sayısı değişir | Sonar bölümü |
| 22 | Pi: önce `arm`, `devrede` iken saniyede bir `ping`, kapanırken `birak`. Pi programı öldürülünce motor 0,5 s’de, güç 5 s’de düşer | Pi bölümü |

---

## 6. Yükleme kuralı

Robotun üstündeki karta yazılım ancak şu hâlde yüklenir: kutudaki sigortalar ve ana sigorta çıkık, mantar basılı, yalnız USB takılı. Röle sürücülerinin yükleme anında kıpırdayıp kıpırdamadığı denenmedi. Her yüklemede sürüm numarası değişsin; ders sürümü `ping`den okur.

## 7. Cevabı beklenen sorular

1. **Akım telleri (IS).** Sürücülerin IS uçları bağlanmayacak; karttaki 5,1 kΩ girişi toprağa çekecek. Bu hâlde yanlış `is_sol` / `is_sag` çıkar mı (`guc.cpp` 32–33, 175–180)? Masada 32 ve 33 önce boş, sonra 5,1 kΩ ile GND’ye bağlıyken birer dakika `devrede` tutulur.
2. **Akü ölçeği** (`guc.cpp` 43, 196) kalibre edilmedi. Ölçü aletiyle arasında ne kadar fark kabul edilir? Cevap gelene kadar ders `aku` alanıyla karar vermez.
3. **Kısa USB kopması.** Motor ya da güç açıkken USB 5 s dolmadan geri takılırsa ne olur; port açılınca kart yeniden başlıyor mu?
4. **Programsız açılış.** Kart USB’siz, yalnız robotun 5 V’undan açılınca güç `birakik` kalıyor mu? Kod öyle diyor (`guc.cpp` 236), görülmedi.

## 8. Derse verilecek sonuç

Her sıra bitince üç satır yeter: yüklenen sürüm ve tarih · masada tutmayan satır var mı · programın adı ve nasıl açıldığı. Sıra 3’te bunlara servo kartının Hz’i ve iki servonun dönüş yönü eklenir.
