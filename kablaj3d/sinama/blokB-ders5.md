# Ders 5 · Tezgâh ayarı: yapım raporu

24 Aralık 2026. Aday: scratchpad `blokB/cikti/d5-aday.html`, md5 `e14b8a73f1c8c4e165633ea1b60cb7b8`, 4,47 MB. Canlı `index.html` değişmedi. Commit yok.
Yeniden üretmek: `LALE_CIKTI=<windows yolu> node uret.mjs`. Doğrudan açmak: `#tezgah-ayari`.

## Ne var
26 adım, 32 el hareketi (hedef ≤ 32).

| Aşama | İş | Öğrencinin elinde kalan |
| --- | --- | --- |
| Tanış | 1 | kartı sayfa gibi çevirip altındaki IN / OUT yazısını okumak |
| Kaynak | 2 | çıkış kapalıyken 12,00 V ve 0,50 A |
| A kartı | 10 | kıskaçlar, ölçü aleti, DCV 20, aç, 6,00'ı bul, boya, kapat, etiket |
| B ve C | 2 | karar: B 6,00 (boya), C 6,40 (tuzak, yeniden ayar) |
| ÇEVRE kartı | 3 | 5,00 (tuzak: 6'da durmak), kapat, doğru etiketi seç |
| PC817 | 5 | direnç 3V3'e, 12 V IN1'e, ölçü ucu V1'e, 12 V var / yok |
| Küçük parçalar | 9 | iki diyotu ölçerek ayır, ters yön, kutu, BC337 |

**Devre modeli** (`src/dersler/kaliplar/enerji.js`): kaynak, dönüştürücü, PC817, diyot, transistör ve ölçü aletinin kendi direnci tek ağda çözülür. Ekrandaki sayı, kaynağın göstergesi, CV / CC ve kırmızı ışık oradan gelir; adımlarda ekran değeri yok. Kapalıyken 0.00, uç havadayken 0.00, ters uçta −8.73, kademe büyükse 8.7. Diyot yalnız Ω `2000` kademesinde ölçülür; `ses` ve öbür Ω kademelerinde model sayı vermez (`bilinmiyor`), çünkü bu aletin orada ne yazdığı bilinmiyor. Metinde elle yazılmış ölçüm sayıları (584, 175, 661, 6,40, 4,08 …) sınamada modelle karşılaştırılıyor.

## Kararlar
- **Boya çıkış açıkken** yapılıyor (BG § 1.3: oku, boya, yeniden oku, kapat). TASARIM § 14.2 "kapat, boya" diyor: bilerek sapma.
- Çevirme yönü baştan söylenmiyor. İlk yanlış bırakmada söz sayıyı, ne olacağını ve yönü söylüyor. Bant içinde "Tamam, bırak" yazıyor, kabul bırakınca.
- Öğrencinin bulduğu değer saklanıyor (6,02 bıraktıysa sonraki adımlarda da 6,02 yazar).
- Kart sayfa gibi yana çevriliyor: yazı ancak böyle düz okunuyor (model notu). IN o sırada sağda kalıyor, ders bunu söylüyor.
- ÇEVRE'de çıkışı biz açtık, ters diyotta kırmızı ucu biz koyduk (32'de kalmak için).
- İlk değerler (A 8,73, B 6,00, C 6,40, ÇEVRE 8,40) kurmaca: "ilk değer her kartta başkadır" deniyor.
- Kart kimlikleri `tzA` … `tzD`. Ders 4'ün `xlA` … kimlikleri kullanılınca ders 4'ün 26 sözü sessizce değişiyordu (yer adları ortak); mantik yakaladı. Artık çakışma üretimi durduruyor.
- **Diyot kademesi Ω `2000`** (`ohm2000`, 198°), süreklilik `ses` (162°): alet yüzü ve `referans/parcalar.md` böyle. İlk sürüm `ses`e çevirtiyordu, hataydı. Bazı aletlerde ikisi aynı konumdadır (lygte-info DT-830D UK incelemesi, sayfadan okundu); ders "işarete bak" diyor. Simgelerin yeri artık `multimetre.js` `SIMGE`; sınama açıyı kademeyle eşleştiriyor.
- **Kart çevirme:** kart eli izler; bırakınca 82 px'ten (k ≥ 0,55) sonrası kendisi devrilir, azı geri yatar. Ok 100 px.
- **Ret sözünün yeri:** ders 5 ve sonrasında söz, hiçbir halkaya binmeyen en yakın yere kayar (`arayuz.js` `mesajYer`); fare ipucu sözü örtmez. `K.ayar` kamerası 6 mm aşağı bakıyor, trimpot sözün üstünde kalıyor.
- Bitiş kartının arkasında dört etiketli kart duruyor (`SAHNE.son`). Ders listesinde "önceki dersin bıraktığı yerden" yerine `onceSoz`.

## Varsayımlar (`EN` içinde işaretli)
Yüksüz kart ≈ 10 mA; ters girişte tek kısıt akım sınırı; kart 6 V'un altında çalışmaz; giriş çıkıştan en az 1,2 V büyük; ölçü aleti 1 MΩ; diyot kademesi 2,8 V / 2,2 kΩ. 1 MΩ yüzünden 12 V yokken V1 3,30 değil 3,15 okunuyor; ders nedenini söylüyor. Trimpot 1,5 V / tur: gerçek kartta tur sayısı bilinmiyor (10 ya da 25).

## Sınamalar
| Denetim | Sonuç |
| --- | --- |
| **Son adayda (`e14b8a73…`)** | |
| `mantik.mjs` (5 ders) | 19893 / 0 hata (ders 5: 1237) |
| `kalip.mjs`, `harita.mjs` | 399 / 0, 812 / 0 |
| `ariza.mjs` | ders 5: 36 arıza, 35 yakalandı (32 öğrenci, 3 "biz"), 1 bilerek kaçan; yeni kaçan yok |
| `bozma.mjs 208-` (ders 5) | 36 / 36 yakalandı |
| `regres4.mjs` (ders 1–4, durum, söz, ölçüm) | 0 fark |
| `vitrin-blokA`, `-ders2`, `-blokB`, model izi | 1038 / 0, 133 / 0, 2457 / 0, 53 iz 0 fark |
| Gerçek fare 1280×720 | 31 hareketle 32 iş, yedek yol 0 |
| Klavye 1280×720 | 32 / 32 |
| Acemi (fırlat, yarıda bırak) 1280×720 | sorun 0 |
| Kart çevirme, gerçek fare | 60 ve 80 px geri yatar; 86, 100, 140 px tamamlanır |
| Etiket, görünürlük, örtü, alet ekranı: 1280×720, 1254×627, 1366×650, 1870×861 | hepsi 0 |
| Ret sözü halkaya biniyor mu (77 söz × 4 boy) | 0 |
| Ders 4 fare turu | 92 iş, takılan 0 |
| Konsol / sayfa hatası | 0 |
| **Üç düzeltmeden önceki adayda (`4ba96e09…`), yeniden koşulmadı** | |
| `bozma.mjs 0-207` (ders 1–4 ve ortak) | hepsi yakalandı |
| Piksel denetimi 1280×720 | 0 |
| Ders 1, 2, 3 fare turu | 76, 108, 91 iş, takılan 0 |

Yeni denetimin önce kırmızı görüldüğü yerler: 36 ders 5 bozmasının hepsi (dördü diyot kademesi için). İlk koşuda biri kaçtı ("584" ile "175" yer değişince), denetim eklendi, yeniden koşuldu.

## "ÖN" noktaları
Segoe Print'te Ö / Ü / İ noktası yazı boyunun ≈ 0,73 katı yukarıda; `bantYazi` bandı bunu hesaba katmıyordu, noktalar koyu karta düşüyordu. Bant artık mürekkebe göre büyüyor (`src/modeller/blokB-ortak.js`). İki modelde de gözle doğrulandı; model izi 53 / 0 fark.
Dokunulmayan iki küçük kusur: `on-sarj-karti` GİRİŞ yazısının altı taş direncin altında; `bno055` BOOT yazısı bandın kenarında.

## Zayıf yanlar
- Ders 3 ve 4'te eski söz kaçırma (`mesajKacir`) geçiş sürerken kendi kaymasını yanlış okuyor: kodda görülen hata, söz büyük olasılıkla hiç kaymıyor. O dersler donuk olduğu için dokunulmadı; düzeltmek için `mesajYer` koşulundaki `> 4` yerine `> 2` yeter, sonra iki ders yeniden bakılmalı.
- Söz bazen uç etiketinin (IN+, G) ya da kartın bir parçasının üstünde kalıyor; birkaç saniye sonra kapanır.
- Gerçek kart, gerçek kaynak, insan eli ve ses denenmedi.
- Bu ölçümler BC337'nin C ile E'sini ayırmaz (661 ile 674); yalnız "gövde yazısına bak" satırı var.
- PC817'nin ikinci kanalı ve C–E yönü "biz ölçtük".
- Pinlerin önünde kabloların bir kısmı hâlâ kalabalık: ÇIKIŞ düğmesi karelerinde kart küçük, yazı panelinin hemen üstünde.
- Etiket seçiminde halkalar etiket yazısının alt kenarına değiyor; altında adı yazıyor.
- Kıskaçlı ölçü ucu ve kıskaçlı kaynak kablosu alışveriş listesinde görünmüyor (bitiş kartında yazıyor).

## Kayıtla çelişen (kayıt değişmedi)
- `sira.json` K1-6 "modül 3,3 V ile beslenirken" diyor; bu modülde besleme ucu yok. Ders 47 kΩ ile 3V3'ten çekiyor.
- `sira.json` ters diyotta "OL" diyor; DT-830 sınıfı alet `1` gösterir.
- Klemensteki kısa teller ve 47 kΩ ile deneme düzeni öneri; kayıtta yok.

## Ders 6 ve 7'ye
- **Kademe:** süreklilik = `ses`, diyot / TVS = `ohm2000`. Enerjili tezgâhta `ohm2000` mV verir (diyot); direnç ölçümü `devre.js` `olc()` yolundan gelir.
- Yeni kalıplar: `uretici-tezgah.js` (`tek, cok, kiskac, prob, kprob, dugme, trimpot, cikis, boya, koy, evir`), `dunya-tezgah.js` (robotsuz tezgâh, sahne tamamen veriden), `enerji.js` (`enerjiEkle(kimlik, D)`; diyot, transistör, dönüştürücü, optokuplör ögeleri hazır). Alan açıklamaları dosya başlarında.
- Adım alanları: `uclar, adlar, karar, yerler, olcYer, kisYer, probYer, aletYer, egimUc` (yan yana bacaklarda uçlar çaprazlaşmasın).
- `yerde` alanı olan parçanın kimliği bütün derslerde tek olmalı; çakışırsa üretim durur.
- Üretimden sonra `mantik.mjs`'in tamamını koşun: ortak haritalar yüzünden eski dersin sözü değişebiliyor.
- Yeni araçlar `sinama/blokB-arac/`: `yanlis.cjs` (her yanlış nesne ve hedef, gerçek fareyle), `ayaryan.cjs` (yanlış değerde bırakma), `ara.cjs` (hareket sürerken kareler), `kol.py` (kolaj), `regres4.mjs` (ders 1–4), `soz-halka.cjs` (her ret sözü bir halkaya biniyor mu), `evir.cjs` (kartı şu kadar px sürükle, bırak). `kos.cjs`'yi `blokA-arac`'tan scratchpad'e kopyalayıp oradan koşun.
