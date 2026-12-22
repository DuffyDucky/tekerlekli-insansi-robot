# Teknik denetim: ders 2, sağ sürücü

22.12.2026, bağımsız denetçi. Kaynak değiştirilmedi. Sınanan yapı: `index.html`, md5 `63412981fcb7f31f8e42a0eb46d31523`.

**Hüküm: bağlantı haritası doğru, ama bu hâliyle gerçek robotta rehber olmasın; önce Ö1–Ö8 düzeltilsin.** 0 kritik, 8 önemli, 16 küçük bulgu.

Kritik yok: sözü birebir izleyen kişi yanlış uca tel takmıyor, robot ders sonunda elektriksiz kalıyor. Önemlilerin çoğu, tehlikeli bir arızanın "hepsi öttü / ses yok" diye geçmesi ya da sağlam kartın arızalı görünmesi.

Etiketler: `[ölçüldü]` dersin kendi devre modelinde betikle · `[okundu]` kod, kayıt, web sayfası · `[özet]` web sayfasının kendisi açılmadı, arama özetinden · `[görüldü]` hazır ekran görüntüsünde · `[genel]` genel uygulama bilgisi, gerçek parçada denenmedi.
`S` = `src/dersler/sag-surucu.js`, `K` = `src/dersler/sag-surucu-kural.js`.

## Kayıtla karşılaştırma: temiz

`kablolar.json` M03, G13, B02 kayıtlarını dersin ürettiği tellerle tek tek karşılaştırdım `[okundu + ölçüldü]`.

| Kablo · damar | Kayıt | Ders | Sonuç |
| --- | --- | --- | --- |
| M03 M+ | BTS sağ M+ ↔ ön sağ motor +, kırmızı | aynı | uyuyor |
| M03 M− | BTS sağ M− ↔ ön sağ motor −, BEYAZ (siyah değil) | aynı, siyah ayrıca uyarılıyor | uyuyor |
| M03 kesit | motorun kendi kablosu; uzatma gerekirse **12 AWG** (`teyit`, O-16) | kesit hiç söylenmiyor | **Ö4** |
| G13 + | anahtarlı bara 2. saplama ↔ B+, 12 AWG kırmızı | A2 ↔ B+ | uyuyor |
| G13 − | B− ↔ yıldız barası 2. saplama, 12 AWG siyah | B− ↔ Y2 | uyuyor |
| G13 uç | sarı M5 halka pabuç; klemens almazsa çatal pabuç | aynı | **Ö5, Ö8** |
| B02 IN1 / IN2 | GPIO27 / GPIO14 | RPWM → D27, LPWM → D14 | uyuyor (ad varsayımı: küçük 3) |
| B02 EN1+EN2 | arayüz EN düğümü, 10 kΩ → GND | R_EN + L_EN → EN | uyuyor |
| B02 IS1+IS2 | sağ IS bölücü; önce ölçülür | boşta, etiketli | uyuyor (değer: **Ö1**) |
| B02 VCC / GND | arayüz çevre 5 V / GND | aynı | uyuyor |
| Bara komşuları | 1: sol sürücü · 3: besleme · 4: algı · Y3 akü, Y4 kafa, Y5 göğüs | `K`:16 aynı | uyuyor |

Kayıttaki 2 cm turuncu / mor uç makaronu (`renk_kurali`) derste yok: küçük 12.

## Kritik

Yok.

## Önemli

### Ö1. `olc-is`: "1000 Ω yaygın değer" bu kart için büyük olasılıkla yanlış; 10 kΩ'luk sağlam kart "uç değmiyor" gibi görünür
- **Yer:** `S`:175-179, bitiş listesi `S`:235, `sag-surucu-devre.js`:10.
- **Kaynak:** DCC-EX'in IBT_2 kurulum sayfası, karttaki R5 ve R6'nın IS dirençleri olduğunu, "103" yazdığını yani 10 kΩ olduğunu, iki IS birleşince ≈5 kΩ kaldığını söylüyor: https://dcc-ex.com/reference/hardware/motorboards/IBT_2-motor-board-setup.html `[okundu]`. Bir Arduino forumu incelemesi de aynısını yazıyor: şemada 1K, kartın kendisinde ve bakılan fotoğraflarda IS ve SR için 10K: https://forum.arduino.cc/t/bts7960-btn7960n-ibt-2-motor-drive-module/1142926 `[okundu]`.
- **Sayfa kendisiyle çelişiyor:** 3B kartın üstündeki sekiz direncin hepsinde "103" (10 kΩ) yazıyor (`src/modeller/bts7960.js`:112-113), alet aynı kartta 1000 gösteriyor `[okundu]`.
- **Ne olur:** 10 kΩ, 2000 kademesinde "1" gösterir; devre modeli de `ekran=1` veriyor `[ölçüldü]`. Ders buna "ucun pine değmiyor olabilir, yeniden dene" diyor ve 20k kademesinden söz etmiyor. Ahmet sağlam ölçümü hata sanıp takılır ya da "1000'e yakındı" diye geçer.
- **Neden pahalı:** Kayıttaki bölücü (6,8k / 5,1k) birleşik 500 Ω varsayıyor. 5 kΩ'da hata akımı IS ucunu besleme gerilimine dayandırır, pine ≈ 12 × 0,43 ≈ 5 V gider ve ESP32 yanar (kayıttaki D7 formülüyle hesap).
- **Düzeltme:** `bilgi`: "Ekrandaki 1000 Ω yalnız örnek. Bu kartların çoğunda 10 kΩ bildiriliyor; üstünde 103 yazan direnç 10 kΩ'dur." `farkli`: "Ekranda 1 kalırsa düğmeyi 20k'ya çevir ve yeniden ölç: 10.00 görürsen direnç 10 kΩ'dur. Değeri yaz ve bildir; arayüz kartının dirençleri baştan hesaplanır. 20k'da da 1 kalırsa kartta bu direnç yoktur, onu da bildir." Teyit sorusu "1000 Ω'a yakın mı?" yerine "Kaç Ω okudun?" olmalı. Örnek değeri 10 kΩ yapıp 20k kademesiyle ölçtürmek en temizi.
- **Kayda da gitmeli:** `pin-haritasi.md` D7 "birleşik 500 Ω, yaygın kart değeri" diyor.

### Ö2. Dört tehlikeli kısa devre hiçbir ölçümde yakalanmıyor: M+ ↔ M−, M+ / M− ↔ B−, 12 V ↔ şase, motor teli ↔ şase
- **Yer:** `S`:203-210. Rapordaki "41 arızanın 41'i yakalandı", bu arızalar listede olmadığı için doğru (`sinama/mantik-ders2.mjs`, TARA).
- **Kanıt:** Modele tek tek verdim; hepsi `YAKALANMADI` `[ölçüldü]`: M+–M−, M+–B−, M−–B−, B+–şase, A2–şase, M+–şase, B−–şase.
- **Neden önemli:** M+ ile M− klemenste yan yana, ikisine de burulmuş iki tel giriyor; taşan damar için en olası yer burası. G13'ün 12 V teli alüminyum ön rayın üstünden, M03 alüminyum plakadaki delikten geçiyor. Kılıf kesilirse 12 V robotun gövdesine çıkar. Ders kenara sürtmeye karşı uyarıyor ama ölçtürmüyor.
- **Düzeltme:** Fişler çıkıkken `olc-komsu`ya: "Bir uç M+, öbürü M−: ötmemeli" ve "B− ile M+, sonra M−: ötmemeli". `olc-yalitim`de siyah uç zaten şase vidasındayken: "Kırmızı ucu A2'ye, sonra M+ ve M− vidalarına değdir. Hiçbiri ötmemeli."
- B−–şase ayrı: şasenin toprağa bağlanıp bağlanmayacağını kayıtta bulamadım; ölçtürmeden önce karar gerek.

### Ö3. `olc-komsu` ve `olc-12v`: sağlam kartta gerçek alet "1" değil sayı gösterir, ders bunu söylemiyor
- **Yer:** `S`:193 ("Ekrandaki 1, iki uç arasında yol yok demektir"), `S`:203-206, `S`:215-218.
- **Neden:** Siyah uç B+'da, kırmızı uç öbür noktada. Bu yönde BTS7960'ın içindeki güç transistörlerinin diyotları iletir: M+ → B+ bir diyot, B− → B+ iki diyot; GND'ye bağlı ince pinler de aynı yoldan. Ses kademesi diyot denemesiyle ortak olan aletlerde (DT830 türü) ötmez, ama ekranda kabaca 400–1300 arası bir sayı kalır `[genel]`. Çipin P ve N kanallı güç katı ve diyot satırları veri sayfasında var `[özet]`. Sayfanın modeli diyotu hiç bilmiyor, 11 dokunuşun hepsinde "1" gösteriyor `[ölçüldü]`.
- **Sonuç:** Ahmet "1 = yol yok" öğrendi, 550 görecek ve sağlam kartı arızalı sanacak. Ders 1 bunu düzeltmişti (`arka-sag.js`:219, "Ekranda sayı görünüp ses çıkmıyorsa sorun değil"); ders 2'ye taşınmamış.
- **Düzeltme, iyisi:** Uçları değiştir: **kırmızı B+ üstünde dursun, siyah gezsin.** Diyotlar ters kalır, ekran gerçekten 1'e döner; B+ ↔ B−'de kondansatör dolarken sayı artar, sonra 1 olur.
- **En azı:** iki adımın `bilgi` ve `farkli`sine "Ekranda sayı görünüp ses çıkmıyorsa sorun değil: sürücünün içindeki diyot. Bizi ilgilendiren sürekli ses."

### Ö4. M+ / M−: kayıt uzatma için 12 AWG diyor; iki 12 AWG bu ağza girmez ve ders bunu söylemiyor
- **Yer:** `S`:107-109 (`esle-on`), `S`:122-126. Kayıt: M03 ve M04 `teyit[0]` "uzatma gerekirse 12 AWG (O-16)".
- **Ne yanlış:** İki motor da uzatmalı; kayda uyan kişi M+ ağzına 2 × 3,31 = 6,6 mm² sokmaya çalışır. Modeldeki ağız 2,6 × 3,1 mm (`bts7960.js`), ekrandaki teller ise 20 AWG. Ders 1 bu farkı bir cümleyle söylüyor (`arka-sag.js`:59), ders 2 hiç söylemiyor. `tak-cift-kirmizi`nin `bak`ı "deneyin" diyor, sığmazsa ne yapılacağı yok.
- **Tehlikesi:** Sığdırmak için damar kesmek; ince kalan uç ısınır.
- **Düzeltme:** `esle-on` `neden`: "Burada 20 AWG gösteriliyor, kayıtta uzatma 12 AWG. İki 12 AWG aynı vidaya girmez. Kesiti proje sorumlusuyla kararlaştırmadan tel kesme." `bak`: "İki tel ağza sığmıyorsa damar kesme: iki motoru klemensten önce tek telde birleştir (ek + makaron), ağza tek tel girsin." Kayıt için açık soru: O-16 aynı vidaya iki tel durumunu düşünmüyor.

### Ö5. `soy-besleme`: "uca çatal pabuç bas, vidanın altına koy" bu klemenste yapılamaz
- **Yer:** `S`:139. Kaynağı kayıt (`klemens_turleri.bts-guc`), yani kayıtta da yanlış.
- **Neden:** Modeldeki ve ders 1'in anlattığı klemens kafesli: "içinde metal bir kafes var" (`arka-sag.js`:62). Vidanın altı kapalı, çatal giremez. 12 AWG'nin sarı çatal pabucu ≈9 mm geniş (https://www.awcwire.com/product/sv5-5-yellow `[özet]`), kutup aralığı ≈5 mm; girse bile komşu kutba değer: B+ ile B− ya da M+.
- **Klemensin kesiti:** Bu modülün klemensi için hiçbir satıcı değer vermiyor (Robotistan ve Direnc sayfaları `[okundu]`). Benzer 5,08 mm vidalı klemensler: Same Sky TB004-508 24–12 AWG; Rapid 24–12 AWG, UL 0,25–4 mm², IEC 2,5 mm²; KLS2-128 24–12 AWG / 2,5 mm² `[özet]`. Yani **tek** 12 AWG sınırda ama olağan; iki 12 AWG aralık dışı. Rapordaki "≈2,5 mm²" tahmini IEC değeriyle uyumlu.
- **Düzeltme:** "Zorlama ve damar kesme. Çatal pabuç bu kafesli ağza girmez, yandaki vidaya da değer. Dur ve proje sorumlusuna söyle: iğne uçlu pabuç ya da kartın altına lehim onun kararı."

### Ö6. `tak-arti`: "takmadan önce yazıyı oku" o anda yapılamıyor
- **Yer:** `S`:141, ekrandaki B+ / B− etiketleri.
- **Neden:** Yazılar kartın yalnız ALT yüzünde (`bts7960.js` notları). Ders 1 bunu biliyor: "Kart takılınca alt yüz görünmez, yazıları şimdi not al" (`arka-sag.js`:110). Ders 2'de kart takılı ve ekrandaki etiketler gerçek kartta yok. Kayıttaki sıra da (B+ B− M+ M−, `yuzler.json`) modelden farklı. Dersin kendi sözüyle "en pahalı yanlış" bu adımda.
- **Güvence:** Sıra gerçekten ters çıkarsa `olc-12v`deki GND dokunuşu yakalar; ama o zamana kadar her şey sıkılmış olur.
- **Düzeltme:** "Yazı kartın ALT yüzünde: ders 1'de not aldığın sıraya bak." Takmadan önce bir dokunuş: "Bir ucu sinyal başlığındaki GND'ye, öbürünü B− sandığın vidaya değdir: ötmeli. B+ sandığın vidada ötmemeli." GND ile B− kartta ortaktır (forum kaynağı, Ö1).

### Ö7. EN hattı için yanlış güven: "ESP32 susarsa direnç hattı sıfıra çeker ve motorlar durur"
- **Yer:** `S`:76, sözlük `S`:23 ("Bu hat kesilince motorlar durur").
- **Neden:** 10 kΩ yalnız ESP32'nin pini boşta kalınca çalışır: reset ya da elektriksizlik (`pin-haritasi.md`:230). Program donarsa pin son hâlinde kalır; HIGH ise motorlar **dönmeye devam eder** `[genel]`. Tel kopması da ayrı: direnç arayüz kartında, tel koparsa sürücü tarafında bir şey garanti değil. Bazı kartlarda giriş direnci var deniyor (forum kaynağı), bizim kartta ölçülmedi.
- **Düzeltme:** "ESP32 kapanır ya da yeniden başlarsa direnç hattı sıfıra çeker, motorlar durur. Program donarsa bu direnç yetmez: acil stop bunun için var." Sözlük: "Sürücüyü açan hat. Sıfıra inince motorlar durur."

### Ö8. "Sarı pabuç 4–6 mm² içindir, 12 AWG alt sınırın altında" yanlış
- **Yer:** `S`:156 (`bak`), `src/modeller/pabuc.js`:7, `sinama/ders2-yapim.md`.
- **Üretici ve satıcı verisi:**

| Ürün | Aralık | Kaynak |
| --- | --- | --- |
| JST FVWS5.5-5 (sarı, M5) | 12–10 AWG, 2,6–6,6 mm² | https://uk.rs-online.com/web/p/ring-terminals/1667410 `[özet]` |
| TE PLASTI-GRIP sarı | 12–10 AWG, 2,6 (2,7)–6,6 mm²; bir parçada 3–6 | https://uk.rs-online.com/web/p/ring-terminals/7951918 `[özet]` |
| AWC / KS RV5-5 sarı | 12–10 AWG, delik 5,3 mm | https://www.awcwire.com/product/rv5-5-yellow `[özet]` |
| RS PRO sarı, 5,3 mm | **aynı ürün hem 4–6 mm² hem 12–10 AWG** | https://uk.rs-online.com/web/p/products/1788668 `[özet]` |

- **Sonuç:** "4–6 mm²" metrik tel adımlarıyla yazılmış etiket; aynı pabuç 12 AWG (3,31 mm²) için de yapılıyor. 12 AWG aralığın **içinde, ince ucunda**. Kayıt bunu zaten söylüyor: "Sarı pabuç JST R5.5-5 sınıfı 12–10 AWG için yapılmış … teslimde bir deneme sıkışı" (`klemens_turleri.bara-pabuc.not`). Aynı kayıttaki `maliyet.json` notu ise "alt sınırın altında" diyor; o not da düzelmeli.
- **Zararı:** Doğru pabucu şüpheli gösteriyor, mavi pabuca yöneltebilir; mavi (1,5–2,5 mm²) 12 AWG'ye küçüktür.
- **Yeni söz:** "Sarı pabuç 12–10 AWG tel içindir; bizim telimiz 12 AWG, yani aralığın ince ucunda. Pakette 4–6 mm² yazabilir, aynı pabuçtur. Yine de bir artık parçada dene: sarı yuvada sık, kuvvetle çek. Çıkıyorsa kullanma. Mavi pabuca geçme."
- **Açık kalan:** Alınacak markanın (ISISO) kendi AWG tablosunu bulamadım. Deneme sıkışı bu yüzden kalmalı.

## Küçük

| # | Adım · yer | Bulgu | Düzeltme |
| --- | --- | --- | --- |
| 1 | `surucu-in2`, `ust-in2` · `S`:68, 73; `K`:43, 58 | "Robot ileri komutunda geri gider": yalnız SAĞ sürücü ters olur, robot **olduğu yerde döner**. `K`:25 doğrusunu söylüyor | "Sağ tekerlekler ters döner, robot düz gitmek yerine kendi çevresinde döner" |
| 2 | `ust-gnd` · `S`:74 | "Sağ başlıkta": kamera arkadan bakıyor, SAĞ SÜR. başlığı ekranda SOLDA `[görüldü]` | "Üstünde SAĞ SÜR. yazan başlıkta" |
| 3 | `surucu-in1` · `S`:67 | "Kartın üstünde RPWM yazar" kesin söylenmiş. Satıcı sayfası EN1 / IN1 diyor, EN'e "PWM girişi" diyor `[okundu]`; kayıt T4 hangi ucun ne olduğunu ölçtürüyor | "Kartında IN1 / EN1 yazıyorsa dur: önce T4 denemesi." Bitiş listesine T3 ve T4 |
| 4 | `surucu-en` · `S`:69 | "Biri R_EN, biri yanındaki pin": R_EN'in boş iki komşusu var, öbürü R_IS. Doğru ad yalnız küçük yazıda | "Bir ucu R_EN, öbürü L_EN yazan pine tak" |
| 5 | `olc-yalitim` · `S`:209-210 | İki şase vidası ötmezse ne yapılacağı yok. Eloksal ya da kaplı vidada sağlam robotta da olur; kişi takılır | "Ötmezse başka bir vida başı dene ya da görünmeyen bir yerde kaplamayı kazı. İki uç ötmeden sessizliğe güvenme" |
| 6 | `olc-komsu`, `olc-yalitim` · `S`:205, 209 | Siyah uç arada kayarsa sessizlik yanıltır; M+–B+ köprüsü kayan uçla geçiyor `[ölçüldü]`. Yalnız `olc-12v`de son denetim var | İkisinin sonuna "yeniden ötmeli" dokunuşu (A2; öbür şase vidası) |
| 7 | `olc-besleme` · `S`:197 | Y2 ↔ B− ölçümü sinyal telleri takılıyken yapılıyor. Arayüz GND'si ileride baraya bağlanınca kopuk kalın siyah da öter `[ölçüldü]`; motor akımı ince GND telinden döner. Bugünkü sırada sorun yok | "Bu ölçümü ileride yinelersen önce sürücünün ince GND fişini çıkar" |
| 8 | `cikar-kirmizi`, `bur-kirmizi` · `S`:120-123 | Vidada ezilmiş eski uç olduğu gibi buruluyor; ezik damar kopar | "Ezilen ucu kes, yeniden soy, sonra bur" |
| 9 | `soy-besleme` · `S`:138 | 7-8 mm soy deniyor, modelde ağız derinliği 6,8 mm; "dışarıda metal görünmemeli" ile çelişir | "Önce ağzın derinliğini ölç, o kadar soy" |
| 10 | sıra · `S`:151-181 | IS ölçümü ve sürücü tarafındaki sinyal fişleri, G13 baraya bağlandıktan SONRA. Üst kat bir daha kalkıyor, sert 12 AWG B+ / B− vidalarını çekiyor | `olc-is` … `surucu-en`i `gecir-besleme`den önceye al; olmazsa son kat kapanmadan "B+ ve B−'yi yeniden çek" |
| 11 | `aku-uzak` · `S`:90-93 | "Robotta elektrik yok" yalnız sözle; ölçülmüyor | "Gerçekte aleti DC 20 V'a al, A2 ile Y2 arası 0 olmalı" |
| 12 | `pabuc-tak` · `S`:156 | Kayıttaki 2 cm turuncu makaron pabuçtan ÖNCE geçirilir, sonra girmez; ders anmıyor | "Pabuçtan önce turuncu işaret makaronunu tele geçir" |
| 13 | `olc-is` · `S`:175-178 | Alet denenmeden ölçülüyor (deneme 14 adım sonra); kayıt T6'daki "IS1 ile IS2 birleşik mi" sorusu yok | Başa "iki ucu değdir, ≈0 olmalı"; sona R_IS ↔ L_IS ölçümü |
| 14 | `olc-12v`, `olc-komsu` `tamam` · `S`:206, 218 | "12 V ince pinlere geçemez" fazla kesin | "Şu anda 12 V ince pinlere değmiyor" |
| 15 | `olc-sinyal` · `S`:211-214 | Yan yana pinlerin kısası ölçülmüyor: VCC–R_EN (sürücü hep açık), RPWM–R_EN, RPWM–LPWM `[ölçüldü]`. Fabrika fişlerinde olasılık düşük, elde yapılan arayüz kartında yüksek | Arayüz kartı yapılınca: EN ↔ 5V ve EN ↔ GND ötmemeli; bitiş listesine |
| 16 | bitiş kartı · `S`:233-237 | Ders 1'deki "Aşağıdaki bakılacakların hepsine baktın" satırı düşmüş; "bir saat sonra yeniden sık" ve "robotta ölç" kapalı başlıkta kalıyor. Açık saplamaların kapatılması ve ilk denemede iki sağ tekerin aynı yöne döndüğü de yok | Üç satır ekle |

## Emin olmadıklarım

- Ahmet'in alacağı kartın klemens sırası, IS değeri, yazıları: kart gelmeden bilinmez. Ö1'in kaynakları aynı görünüşlü IBT_2 kartı içindir. Bir forum yazarı 10 kΩ'ların IS'te değil SR'de olduğunu söylüyor; ölçüm bu yüzden şart.
- Diyot okumasının sayısı (Ö3) alete göre değişir; bazı aletlerde ses kademesi yalnız ohm gösterir. Yön ve olgu genel bilgi, gerçek kartta denenmedi.
- Klemensin gerçekten kafesli olduğu modelden ve ders 1'in sözünden; fotoğrafla doğrulamadım (Ö5).
- "Yaylı pul düzleşti" M5 için yeterli ölçü mü, baskı tutucuda cıvata döner mi: tork kaydı yok.

## Temiz bulduklarım

- Aşama sırası: makaron → katlama → ek → fiş → geçirme; önce GND; pabuç, düz pul, yaylı pul, somun; kalın pabuç altta.
- Vida altında lehim / kalay yasağı, iki telin ayrı ayrı çekilmesi, her enkoder ucunun ayrı makaronu.
- Motor ölçümünden önce iki fişin de çıkarılması: sargı yanıltmasını doğru önlüyor.
- B+ ↔ B−'de "kısa bip" sözü, VCC ↔ GND ölçümünün yönü, A2 ↔ B+ ve sinyal uçtan uca ölçümleri.
- Yanlış uç sebepleri (`K`): küçük 1 dışında elektrikçe doğru.
- "HÂLÂ elektriğe hazır değil" kartı ve IS telinin boşta bırakılması.
- Kabloların ekrandaki rengi, ucu ve pin etiketi metinle uyuşuyor (küçük 2 dışında).

## Nasıl baktım, neye bakmadım

- 56 adımın bütün metni, ret sebepleri ve devre modeli okundu; hazır ekran görüntülerinin sekizi de tarandı.
- Kendi arıza taramam: 22 durum, betikler `scratchpad\ders2\teknik-ariza.mjs` ve `teknik-ariza2.mjs`.
- **Bakmadım:** tarayıcıda canlı geçiş (hiç açmadım), "Bana göster" canlandırmaları, `sag-surucu-dunya.js`nin tamamı, tel geçiş yollarının CAD ile çakışması (yalnız görüntüden), ders 1.
- RS, AWC ve Same Sky sayfaları açılmadı (403 / 503); o değerler arama özetinden. PDF indirmedim, Infineon veri sayfasının kendisini okumadım.
