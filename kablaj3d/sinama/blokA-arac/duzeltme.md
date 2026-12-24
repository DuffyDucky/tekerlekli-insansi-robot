# Blok A · düzeltme turu 1 (Echo, 24.12.2026)

Kaynak: `sinama/blokA-denetim-teknik.md` (T-Ö1…, T-k1…), `sinama/blokA-denetim-acemi.md` (A1…, A-k1…), Echo'nun denemesi (E1, E2). Önce iki raporu bütünüyle oku.
Tek tur. Canlı `index.html`'e dokunma, commit yok. Kayıt dosyaları (kablolar.json, sira.json, elektrik.md, maliyet.json, CAD) DEĞİŞMEZ.

## 1. Güvenlik ve doğruluk (hepsi yapılacak)

- **T-Ö1.** Ders 3: ARKA sol fişte, fişler çıkıkken: kırmızı uç kırmızı delikte, siyah uç sırayla siyah, sarı, yeşil, mavi: hepsi susmalı. Aynısı beyaz için. Tek "basılı gezdir" hareketi olabilir. `olc-sase`: ESP32'ye bağlı ARKA fişin dört teli de şaseye karşı ölçülür.
- **T-Ö2.** Ders 3: ek 3V3 ↔ ESP32 3V3 pini ötmeli; ek GND ↔ GND pini ötmeli; ek 3V3 ↔ ek GND ötmemeli; TX2 deliği ↔ yeşil tel 2000 kademesinde ≈ 1000. Ters köprü ve eksik direnç bozması yakalanmalı. Not: "Takılı dişi ucun arkasındaki metale değdir."
- **T-Ö3.** Ders 4: IN+ ↔ OUT+ üç kartta da adımın içinde: önce ÇEVRE, sonra A ve B. G19 yuvasının iki yanı birbirine ötmemeli (boş), G19 artı ucu ↔ eksi ucu ötmemeli.
- **T-Ö4.** Ders 4: şase ölçümü. Şase ↔ şase öter, A1 ile üç kartın IN+ ve OUT+ vidaları ve Y4 susar, sonda şase yeniden öter. Y4 beklentisini uydurma: B− ↔ şase bağlantısı AÇIK karar (Ahmet'te); bugünkü kayıtta bağ yoksa "susmalı", ama söz "ileride eksi bilerek şaseye bağlanırsa bu ölçüm öter" demeli. Kaynağı kontrol et.
  Soru ekle: "Soğutucular metal plakaya değiyor mu, naylon burçlar yerinde mi?" (kaynak `elektrik.md`:312).
- **T-Ö5.** Sigorta günü: G19'un 2 A'i ilk elektrik gününde, ÇEVRE çıkışı yüksüz 4,90–5,10 V ölçüldükten SONRA; G14 ve G15'in 7,5 A'i daha sonra, servo gününde, tek tek, her hatta önce 6,00 V ölçülerek. `GEZI`, `kes`, ipuçları ve bitiş kartı aynı şeyi söylesin. Değer ve gün metinleri sınamada kayıttan (`kablolar.json`, `sira.json`) okunup karşılaştırılsın.
- **T-Ö6.** Ders bara ucunu tezgâhta yaptırmayı sürdürür (öğretmek için), ama sigorta yuvası aşamasının ilk adımında tek cümle: "Gerçekte bu ucu tel robottan geçtikten sonra yap; o güne kadar uzun bırak (G14 ≈ 60, G15 ve G18 ≈ 55 cm, tahmin)." Bitiş kartında da bir madde. Ders 3'te G12 için aynı bilgi.
- **E1.** Çelişen not: talimat "ötmeli" derken alttaki not "ses sürerse dur" diyor. Yerler: `sag-surucu` olc-komsu 8/8 ve olc-12v 9/9; `sol-surucu` olc-komsu 8/8 ve olc-12v 9/9; `donusturucu` olc-kisa 10/10. Son işin kendi notu olsun ("Bu kez ses SÜRMELİ: kırmızı uç kaymamış demektir."). Ders 2'de YALNIZ bu iki söz değişir. `mantik`e genel kural: beklenen bip true ise nota "sürerse dur" yazılamaz.
- **A2.** Bir uç bile havadaysa ekran her zaman 1 (Ω'da da). Ders 3 `olc-besleme` iş 3 ve `olc-is` iş 3. Genel sınama: her ölçüm işinde uç taşınırken ekran "1".
- **A1.** `iska` sözü işe göre: hangi uç, nereye değmedi. Genel sınama: iska sözü o işin hedefinin adını içerir ya da hedefsizdir.
- **A4.** ÇEVRE (ve A) kartında IN− / IN+ yazısı öbür kutbun telinin üstüne düşmeyecek; vida ve hedef halkası telle örtülmeyecek; mavi halka mavi klemenste seçilecek (o hedeflerde beyaz kenarlı ya da turuncu halka). Piksel denetimi: kutup etiketinin merkezi karşı kutbun telinin üstünde olamaz.
- **T-k1, T-k2, T-k5, T-k6, T-k9:** makaron sözü (başka renk uzatma), ders 4 ölçümünde üst katı telleriyle yana yatırma sözü, `olc-g15`'te olmayan etikete gönderme (ya etiketi taktır ya sözü değiştir), ölçümün göremediği karışmalar için bir `bak` satırı, komşu pin / komşu uç için gözle bakma satırı.
- **T-k3.** OUT+ ↔ eksi ölçümünde sabit sayı kalabileceği (kartın kendi dirençleri) söylensin: "ses sürerse dur; sayı kalırsa yaz ve sor". Kaynak yoksa genel bilgi olarak, kesin sayı verme.
- **T-k7.** Haritada kayıtta "tasarlanmış yol yok" diyen 38 kablo için söz: "Yol çizimden, robotta ölçülmedi." Göstergede "şematik yol" bir cümleyle açıklansın.

## 2. Ölçme bölümü: ekle ama kısalt

İlke: tehlikeyi yakalayan ölçüm öğrencide kalır; aynı hareketin tekrarı "biz ölçtük" olur ve sonucu ekranda satır satır görünür. Model yine HEPSİNİ hesaplar (arıza taraması düşmez) ve söz açık: "Gerçekte her birini sen ölçeceksin." Bitiş kartında "ölçülecekler listesi" (açılır) tam listeyi verir.
- Ders 3: `olc-n01` 1 temsilci tel + T-Ö1 + T-Ö2; `olc-b01` sarı komut teli + EN çatalı; `olc-motor` ve `dene-motor` en çok 2'şer temsilci. Kalır: `olc-besleme`, `olc-komsu`, `olc-12v`, `olc-5v`, `olc-sase`.
- Ders 4: `olc-g15`, `olc-eksi`, `olc-cikis` tek kart öğrencide (ÇEVRE), öbürleri biz; `dene-a` 2 çekiş. Kalır: `olc-g14` (ötmemeli işiyle), `olc-kisa`, yeni şase ölçümü.
- "Basılı gezdir" uygun olan yerde kullanılsın (`olc-12v`'deki gibi).
- Hedef: ders 3 ölçüm dokunuşu ≤ 45, ders 4 ≤ 40. Güvenlik için aşılırsa nedenini yaz, güvenlikten kısma.
- Sayaç: "55 dokunuş" sözü ya kartta gerçekten görünen "ölçüm 12 / 40" olsun ya kalksın (A13). Aşama çubuğu geri gitmesin (T-k8): akım ucu işi Sinyal'in içine alınabilir ya da sıraya konur.

## 3. Anlaşılırlık

- **A9 / A-k25.** Kod tek başına kullanılmaz: önce iş, sonra kod: "sağ kolun 12 V teli (G14)". Kodlar altı noktalı terim. AWG: "sayı küçüldükçe tel kalınlaşır". ÇEVRE adı ilk geçtiği yerde: "ESP32 ve sensörlerin 5 V kartı". Haritada da iş adı önce.
- **A10.** "aşama 2, 5, 7, 10" numarası yerine adıyla: `sira.json` aşama adlarından kısa söz ("alt kat günü", "baraların bağlandığı gün", "ilk elektrik günü"). Numara bitiş kartında parantezde kalabilir.
- **A11.** "aynadaki gibi" sözü tek anlama insin: "Kart aynı, yerler ve ESP32 pinleri farklı."
- **A12.** Ders 3–4 bitiş kartı: en üstte kaydırmadan görünen tek kırmızı satır "Akü fişini ve şarj aletini takma, ana anahtar OFF kalsın"; "Yapılacaklar" en çok 6 madde ve hepsi gerçekten yapılacak iş; ölçü / alışveriş notları ayrı açılır bölüm "Parça gelince bak"; "…baktın" gibi bitmiş madde yok, cevap "Parça gelince" ise açık iş olarak yazılır. T-k4: ders 3'ün açık işleri (IS onayı, B+ / M+ yazısını ikinci kişi okusun, vidaları bir saat sonra yeniden sık) ders 4 kartında da. Sıradaki ders hazırsa "Sıradaki ders" düğmesi.
- **A3, A5, A6, A7, A8 + E2.** IS etiketinin halkası telin üstünde ve etiket kartın önünde; `gecir-arka`da delikte halka; `gecir-besleme` / `gecir-cikis`te tutulacak teller görünür (uçları delikten çıkmış); `olc-cikis`te aletin ekranı okunur; `etiket-bos`ta etiketler ayrı dizilir ve bütün yazısı okunur, hangi çiftin hangi karttan geldiği görünür (geçici A / B / ÇEVRE işareti ya da teli izleten kısa parlama), sırası gelmeyen doğru iş "doğru yer, sırası sonra" der.
- **A14.** `tanis-c`: yanlış karta bırakınca o kartın sözü çıkar; bu soruda halka ilk denemede gösterilmez, bir yanlıştan ya da ≈ 8 sn'den sonra görünür. "Bana göster" hep çalışır.
- **Küçükler, yapılacak:** A-k1 (tel zemine batmasın), k2, k3, k4 (ipucu kutusu ve başarı sözü tutma noktasını örtmesin; yalnız ders 3–4 ile sınırlayamıyorsan ortak düzeltme olabilir, ders 1–2'yi yeniden sına), k5, k6, k7, k9, k10, k12, k13, k14, k15, k17, k19, k20, k21, k22, k24.
- **Yapılmayacak:** k8 (Geri al'ın adım başındaki davranışı onaylı derslerle ortak), k11, k16, k18, k23. Raporda "bilerek bırakıldı" de.

## 4. Sınama

- T-10 ve "Yeni bozmalar": kaçan 17 bozmanın hepsi `bozma.mjs`'e girsin ve yakalansın. Ders 3 ve 4 için arıza taraması (teknik raporun tablosu) kalıcı betik olsun: `sinama/ariza.mjs`; kaçanların listesi nedeniyle birlikte ("bara köprülü, zararsız" gibi) yazsın; yeni kaçan çıkarsa kalsın.
- Yeni piksel denetimi: kutup etiketi (A4) ve etiket yazısının okunurluğu (A8), tutulacak telin görünürlüğü (A6).
- Pencere boyları: 1280×720, 1870×861, ek olarak 1366×650 ve 1254×627'de tutma ve hedef noktası taraması.
- Son yapıda: `mantik`, `kalip`, `harita`, `bozma`, `ariza`; dört dersin 1280×720 gerçek fare turu; ders 3–4'ün 1870×861 turu, klavye ve "varır varmaz bırak + Geri al" turu. Ders 1–2: E1'in iki sözü (ve olabilecek k4) dışında fark 0 olduğunu göster.
- Beklenen her sonuç dosyasının varlığını ve "sona vardı" satırını betik denetlesin. Yavaş koşular ≈ 1 dakikalık bağımsız parçalar; aynı anda bir başsız Edge; `--mute-audio`.

## 5. Çıktı

`sinama/blokA-duzeltme-1.md`: her bulgu için yapıldı / bilerek bırakıldı / yapılamadı (neden), sınama tablosu (yapı md5'iyle), iş sayıları önce → sonra. `gunluk.md`'ye başlangıç ve bitiş satırı, uzun sürerse aşama satırları. Aday: scratchpad `blokA/cikti/d1.html`.
