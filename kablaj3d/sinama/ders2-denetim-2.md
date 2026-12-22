# Ders 2, ikinci denetim (düzeltmeden sonra)

22.12.2026, bağımsız denetçi. Yapı: `index.html` md5 `182e8ae1f98a6d60e060ae5ac3ae998c`. Hiçbir kaynak değiştirilmedi.

**Hüküm: 0 kritik, 5 önemli, 8 küçük.** İlk raporların 19 maddesinden 14'ü kapandı, 5'i kısmen, açık kalan yok. Gerçek robotta kullanmadan önce Ö1 ile Ö2 düzelsin: ikisi birlikte, 12 V'un yanlış vida çiftine bağlandığı durumu ölçümlerden kaçırıyor.

Etiketler: `[ölçüldü]` dersin devre modelinde betikle · `[görüldü]` 1870×861 ekran karesinde · `[okundu]` kodda ya da web sayfasında · `[genel]` genel elektronik bilgisi, gerçek kartta denenmedi.
`S` = `src/dersler/sag-surucu.js`. Kareler: `<ev>\AppData\Local\Temp\claude\s\496867673011\scratchpad\ders2\ekran\` (geçici).

## Kritik

Yok.

## Önemli

### Ö1. B çifti ile M çifti karışırsa hiçbir ölçüm yakalamıyor
- **Adım:** `tak-arti` (S:145) ve bütün Ölç aşaması.
- **Ne oluyor:** Gerçek kartın klemens sırası ekrandakinden farklıysa ve kişi ekrandaki sıraya uyarsa 12 V, M+ / M− vidalarına girer. Sürücünün iç diyotları üstünden motorlar beslenir ve denetimsiz döner `[genel]`. Bütün ötme / susma ölçümleri yine "doğru" çıkar.
- **Kanıt:** Üç karışma `YAKALANMADI`: kart kayıttaki sırada (B+ B− M+ M−) ama teller ekrandaki yerlere takılmış; iki çift yer değişmiş; yalnız B+ ile M+ yer değişmiş. B+ ile B− tersliği ise `olc-12v`nin GND dokunuşunda yakalanıyor `[ölçüldü, den2-ters.mjs]`.
- **Neden olası:** Sıra gerçekten belirsiz: kayıt (`kablaj/kaynak/yuzler.json`) B+ B− M+ M− yazıyor, ekran M− M+ B+ B− gösteriyor. Adım "Sağdaki iki vida" diyor. "Birinci derste not aldığın sıraya bak" sözü de boşa düşebilir: ders 1 not almayı yalnız "Farklı" diyene söylüyor (`arka-sag.js`:110). Koruyan ölçüm (GND ile B− öter) yalnız kapalı "Neden?" bölümünde.
- **Düzeltme:** Ölç aşamasına bir dokunuş ekle: "Sürücüdeki GND pini ile B− vidası: ÖTMELİ." İlk iki karışmayı yakalar, sonuncuyu yakalamaz. `tak-arti`nin görünen satırı: "Yazı kartın ALT yüzünde, önce onu oku. Ekrandaki sıra seninkinden farklı olabilir."

### Ö2. "Ekranda sayı görünüp ses çıkmıyorsa sorun değil" sözü artık yanlış yerde
- **Adım:** `olc-komsu` ve `olc-12v`, "Sende farklı çıkarsa" (S:88, S:221, S:225).
- **Ne oluyor:** Bu söz eski uç yönü içindi. Şimdi kırmızı uç artı tarafta, iç diyotlar ters kalıyor; ekranın sonunda 1'e dönmesi beklenir `[genel]`. Aynı adımın "Neden?"i de sayının uçlar ters tutulunca çıktığını söylüyor.
- **Neden önemli:** Alet yaklaşık 50 Ω altında öter. B+ ile ince bir pin arasında 100 Ω'luk kaçak ses çıkarmaz, sayı gösterir; 12 V'ta ESP32'yi yakmaya yeter. Ö1'deki karışmada da tek ipucu bu sayıdır (B+ sanılan uç aslında M+ ise diyot iletir). Ders ikisine de "sorun değil" diyor.
- **Düzeltme:** "Sayı bir an görünüp 1'e dönerse sorun değil, kondansatör doluyordur. Sayı sabit kalıyorsa dur: önce kırmızı ucun B+'da olduğuna bak. Doğruysa elektrik verme, sayıyı yaz ve sor."
- **Emin değilim:** Sağlam kartın her noktada tam 1'e döndüğünü gerçek kartta kimse ölçmedi. İlk kartta denenip söz ona göre kesinleşmeli.

### Ö3. `olc-is` son dokunuşu: sağlam kartta 1 yerine 19.xx ya da 2.00 çıkabilir, ders bunu söylemiyor
- **Adım:** `olc-is` 6. iş, R_IS ile L_IS arası (S:179-184). Bu dokunuş düzeltmede eklendi.
- **Ne oluyor:** İki direnç toprak üstünden arka arkaya ölçülür. Model `[ölçüldü]`:

| Kartın iki direnci | R_IS ile L_IS arası |
| --- | --- |
| 10,0 kΩ | 1 (20k kademesi tam sınırda taşıyor) |
| 9,8 kΩ | 19.60 |
| 9,5 kΩ | 19.00 |
| 1 kΩ | 2.00 |

- **Sonuç:** Ders "1: birbirine bağlı değil" ve "0'a yakın: birleşik" diyor. 19.60 gören ne yapacağını bilmez. 1 kΩ'luk kartta 2.00 gören bunu "0'a yakın" sayıp yanlış bildirebilir, arayüz kartının dirençleri o bilgiye göre seçilir. Akım teli boşta kaldığı için hemen yanan bir şey yok.
- **Düzeltme:** "İki sayının toplamını (≈20 ya da ≈2) ya da 1 görürsen ayrıdırlar. 0.00 görürsen birleşiktir."

### Ö4. `surucu-in2`: boş pin hâlâ görünmüyor; `surucu-gnd`: etiket öndeki VCC pininin üstünde
- **Ne oluyor:** Takılı uç soluklaşıyor ama saydam değil. LPWM pini soluk sarı telin ucunun tamamen arkasında, mavi halka da o dolu ucun üstünde. GND arka sırada, VCC tam önünde; "GND" etiketi öndeki pinin dibine düşüyor, halka havada duruyor.
- **Kanıt:** `den2-pin-0.jpg`, `den2-yk-0.jpg` `[görüldü]`. `surucu-vcc`de boş pin artık seçiliyor.
- **Neden önemli:** Dersin kendi sözüyle VCC ile GND ters girerse sürücünün çipi yanar. Hangi pinin önde olduğu hiçbir yerde yazmıyor.
- **Düzeltme:** Bu beş adımda da ölçümdeki yan kamerayı (`K.olcPin`) kullan; orada iki sıra ayrı görünüyor. `surucu-gnd` satırına: "GND arka sırada, VCC tam önünde."

### Ö5. `kadran-ses` 2. iş: değdirilecek siyah uç görünmüyor
- **Ne oluyor:** "Kırmızı ucu siyah uca değdir" derken siyah iğne gövde direğinin içinde. Mavi halka boş gri yüzeyin üstünde duruyor.
- **Kanıt:** `den2-yk2-0.jpg` (üst orta), `den2-yal-2.jpg` (sol üst) `[görüldü]`.
- **Aynı neden:** Bara görünümünde bekleyen uçların iğnesi de direğe gömülü: `olc-besleme` 1 ve 4, `olc-yalitim` 9, `olc-komsu` 8, `olc-12v` 9. Oralarda sap ve etiketi görünüyor, iş yapılabiliyor.
- **Düzeltme:** Bara görünümünde uçların bekleme yerini direğin önüne al. Görünürlük denetimi yalnız tutma noktasına bakıyor; iğne ucuna ve hedefe de baksın.

## Küçük

| # | Adım | Bulgu | Düzeltme |
| --- | --- | --- | --- |
| 1 | `olc-komsu` 2-4 | Sondaki A2 denetimi yalnız B+'daki kırmızı ucu doğrular. İlk üç dokunuşta duran uç kayarsa M+–M− ve M−–B− kısası kaçıyor `[ölçüldü, den2-ariza2.mjs]`; "dört vida birbirine değmiyor" sözü fazla kesin | İlk üçü için: "Duran ucun vidaya bastığını gözünle denetle" |
| 2 | `olc-yalitim`, `olc-komsu` | Bir uç uzun süre tek yerde duruyor; "ikinci bir kişi bastırsın" yalnız `olc-12v`de | Aynı cümleyi ikisine de koy |
| 3 | `olc-yalitim` | İki şase vidası da plakada. Kalın tel ön rayın üstünden geçiyor; kaplama yüzünden ray plakaya elektrikçe bağlı değilse raya kaçak görünmez. Emin değilim, robotta bakılmalı | "Ön raydaki bir vidayla da yinele" |
| 4 | `dene-son` | Tel çıkarsa ne yapılacağı yazmıyor, oysa ölçümler bitmiş | "Çıkarsa yeniden tak, sık ve ölçümleri baştan yap" |
| 5 | `fisler-geri`, bitiş listesi | Ön motorun sargısı ve gövdeye kaçağı bu derste hiç ölçülmüyor | Listeye: "Fişler takılıyken M+ ile M− ≈2,6 Ω; motor telleri ile motor gövdesi ötmemeli" |
| 6 | `tak-cift-kirmizi`, `esle-on` | "Damar kesme" ve "kesiti sormadan kesme" yalnız "Neden?"de; açmayan görmez | Birer kısa cümleyi görünen satıra al |
| 7 | `arti-bara` | "Numaralar ÖNDEN bakınca soldan sağa: küçük resme bak" diyor, küçük resim ARKADAN bakıyor (`den2-ac-1.jpg`) | "Küçük resim arkadan görünüş: orada A2 sağdan ikinci" |
| 8 | `ust-gnd`, `ust-vcc`, `ust-en` | Halka pinin biraz üstünde, turuncu etiket pinlerin önünü örtüyor (`den2-yk-0.jpg`) | Etiketi pinlerin altına indir |

## Önceki bulgular tek tek

### Teknik rapor

| Madde | Durum | Kanıt |
| --- | --- | --- |
| Ö1 IS direnci | KISMEN | 20k, 10.00, "ölçülmedi" ve değer kutusu çalışıyor; yeni son dokunuş eksik anlatılmış (Ö3) |
| Ö2 yakalanmayan kısalar | KAPANDI | M+–M−, M+–B−, M−–B−, B+ / A2 / M+ / M−–şase yakalanıyor `[ölçüldü]` |
| Ö3 uç yönü ve diyot | KISMEN | Uç yönü doğru; "sayı sorun değil" sözü kalmış (Ö2) |
| Ö4 iki 12 AWG | KAPANDI | S:112, S:128; yeri için küçük 6 |
| Ö5 çatal pabuç | KAPANDI | S:143 "Dur ve sor" |
| Ö6 B+ / B− yazısı | KISMEN | Söz eklendi; not aldırma ve denetleyen ölçüm eksik (Ö1) |
| Ö7 EN hattı | KAPANDI | S:23, S:77 |
| Ö8 sarı pabuç | KAPANDI | S:160, `pabuc.js` notu |

### Acemi raporu

| Madde | Durum | Kanıt |
| --- | --- | --- |
| K1 tutulacak uç ekranda yok | KISMEN | Baktığım bütün ölçüm karelerinde tutma halkası ekranda. Ana oturum 1536×730'da `olc-sinyal` 9. işte ucun üst katın arkasında kaldığını buldu; ben o boyu denemedim |
| 1 havadayken 0 | KAPANDI | Uç yerine konmadan ekran 1 |
| 2 R_IS sayısı siliniyor | KAPANDI | 10.00 iş bitince ekranda kalıyor |
| 3 `kapak-siyah` sorusu | KAPANDI | Kamera fişe yaklaşıyor, kırmızı ve beyaz iki uçta (`den2-s-kapak.jpg`) |
| 4 "sağ başlık" | KAPANDI | "(ekranda soldaki)" |
| 5 dolu ucun arkasındaki pin | KISMEN | `surucu-vcc` ve `olc-5v` düzeldi, `surucu-in2` düzelmedi (Ö4) |
| 6 bara tanımı | KAPANDI | `arti-bara` kartında görünüyor |
| 7 kalın tel gövdeye batıyor | KAPANDI | Üç adımın taşıma ortasında tel tek parça ve üstte (`den2-t.jpg`) |
| 8 yaylı pul anahtarın altında | KAPANDI | Anahtar ortada yok, halka pulda |
| 9 çekme adımında söz değişmiyor | KAPANDI | "Biri sağlam, 1/2…" ve "Tel yerinde kaldı." |
| 10 uzun Ölç aşaması | KAPANDI | "iş 3 / 11" sayacı ve "51 dokunuş" sözü var; aşama kısalmadı |

## Yeni ölçüm sırası için teknik sonuç

- **Doğru:** Fişler ölçümden önce çıkıyor, sonra takılıyor. `olc-besleme`, `olc-motor`, `olc-sinyal` beklentileri doğru. `olc-komsu` ve `olc-12v`de kırmızının artı tarafta durması doğru yön. `olc-5v` yönü doğru. EN ile GND arasındaki 10 kΩ ötmez, bitiş listesindeki söz doğru.
- **10 kΩ sözü destekleniyor:** DCC-EX sayfası IS dirençlerini "103" (10 kΩ) diye tarif ediyor, iki uç birleşince ≈5 kΩ diyor ve kartındaki değeri denetlemeni istiyor `[okundu]`: https://dcc-ex.com/reference/hardware/motorboards/IBT_2-motor-board-setup.html. Arduino forumunda şema 1K, bakılan kartlar 10K; GND ile B− kartta ortak `[okundu]`: https://forum.arduino.cc/t/bts7960-btn7960n-ibt-2-motor-drive-module/1142926
- **IS için ne yapılacağı güvenli:** Hangi sayı çıkarsa çıksın tel onaya kadar boşta kalıyor.
- **Hâlâ kaçan arızalar:** B / M çifti karışması (Ö1), 50 Ω üstü kaçak (Ö2), kayan uçla ilk üç dokunuş (küçük 1), raya kaçak (küçük 3), ön motorun kendi arızası (küçük 5), VCC ile R_EN arası kısa `[ölçüldü]` (fabrika fişlerinde olasılığı düşük), B− ile şase arası (karar bekliyor).

## Birinci ders

`olc-uctan-uca`, `olc-kisa`, `olc-12v`, `olc-komsu`, `olc-kirmizi`, `olc-sargi`, `olc-rx2` karelerinde bozulma görmedim: tutma halkası, hedef ve ekran sözle uyuşuyor (`den2-d1a-*.jpg`, `den2-d1b-*.jpg`). `arka-sag.js` bu turda değişmemiş (dosya saati 14:52).

## Denemediklerim

- Gerçek kart, gerçek ölçü aleti, ses. Diyot ve kaçak yorumları genel bilgi.
- 1870×861 dışındaki pencere boyları; elle fareyle baştan sona geçiş.
- Ders 1'in `olc-sari` adımı (karesi alınmadı) ve ölçüm dışındaki adımları.
- `olc-12v`nin 2-8. işleri: kare aracım bu işleri atladı, yalnız ilk ve son dokunuşu gördüm. `olc-yalitim`in sarı, yeşil ve mavi dokunuşlarını da göremedim.
- İstenen "yeniden koşma" listesi: mantik, bozma, gerçek fare geçişi, yanlış hareketler.
- Bir koşum `ac.sh`nin 130 saniyelik sınırında kesildi ve tarayıcı kilidi artık kaldı; ana oturum temizledi. Sonraki koşular temiz kapandı.
