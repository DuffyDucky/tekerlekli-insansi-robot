# Blok 5 ikinci denetim: düzeltmeler tuttu mu (montaj 0, 6, 7)

25.12.2026. Bağımsız ikinci denetçi; kodu yazmadı, kaynak değiştirmedi. Sınanan yapı: `acemi5\aday.html`, md5 `64f1744c…`, `sinama/blok5-aday/index.html` ile aynı; kaynaklarda ondan yeni dosya yok. Yöntem: metin ve hesap kaynağa karşı, başsız Edge'de gerçek fare olayı (koordinatlar `__sinama`'dan, işe `git` ile atlayarak), kopyada 16 yeni bozma.

**Açık kalan ya da yeni: Kritik 0 · Önemli 1 (bilinen: küçük vidalar) · Küçük 13 (3 eski, 10 yeni)**

Görüntüler (**D**): `<ev>\AppData\Local\Temp\claude\s\461384217887\scratchpad\acemi5\d2\`. haz, guc, el = `src/bolumler/` altındaki `hazirlik.js`, `guc-kati.js`, `elektronik-kati.js`.

## Teknik bulgular

| Bulgu | Durum | Kanıt |
|---|---|---|
| Ö1 deneme vidası | DÜZELDİ | `hazirlik-olcu.js` DENEVIDA = 6; delik 6,7, somun 5,7. `hazirlik-veri.js` koşulu 10'a dönünce üretim duruyor (denendi). "Dibi kapalı" sözü `dene0` n'de |
| Ö2 acil stop neyi keser | DÜZELDİ | guc:54. `elektrik.md`:91, 252: K1 yalnız anahtarlı barayı keser (motorlar, servo A, B, C). Akü ve kutu enerjili sözü var |
| Ö3 toprak barasına artı | DÜZELDİ | guc:45 "yalnız eksi kablosu sağ yarıktan". TP yolu: eksi x +62, artı x −57; G05 yıldıza gider |
| Ö4 TOPRAK / ARTI yazısı | DÜZELDİ | guc:47 beş ve dört saplamayı, yazının kalemle atıldığını söylüyor. Yazma işinin yeri için Y5 |
| Ö5 kablolar yarıktan | DÜZELDİ | guc:67 n, guc:68 u, bitiş sırası 7, `olc` 4. Pabuç ve fişin 14 mm'den geçtiği hâlâ doğrulanmadı; ekran da "gelince bak" diyor |
| Ö6 M3×10 bombe listede yok | DÜZELDİ | guc:46 u, bitiş `olc` 2. `maliyet.json`:164'te hâlâ ×5, ×6, ×14: liste değişmedi, ekran doğru |
| Ö7 sınama kaçırıyor | DÜZELDİ | Kaçanlar `bozma-bolum.mjs`'e alınmış; o liste yeniden koşulmadı. 16 yeni bozmanın 10'u yakalandı, 6'sı kaçtı (Y9) |
| K1 röle listede | DÜZELDİ | guc:54 u, bitiş, `referans/guc-kati.md` |
| K2 kayış 0,4 mm | DÜZELDİ | guc:72 u uyarıyor; sözcük yanlış (Y2) |
| K3 0,5 mm nerede | DÜZELDİ | el:61 "güç katına 0,5 mm"; referans: burçlara 1,07 (`F10s-K53-olcum.json`: 1,0746) |
| K4 ESP32 ters takılı | DÜZELDİ | el:50 n, bitiş "USB bu yan" |
| K5 poşetler | DÜZELDİ | dördü de "ilk" diyor; ek cümlede sayı yanlış (Y3) |
| K6 yazma sırası | DÜZELDİ | haz `yaz` u: "ikisini ayrı yere koy" |
| K7 uç soğukken | DÜZELDİ | haz `isit` u; referansta %90 yalnız CNC Kitchen |
| K8 acil stop kartı | DÜZELDİ | guc:62; `kablolar.json` A01 düğmeye F5'ten, A02 / A04 / A06 çıkıştan |
| K9 direnç 5 mm | DÜZELDİ | guc:61 "panelden"; `elektrik.md`:454 |
| K10 akü bağlı değil erken | DÜZELDİ | guc:36, ilk işin uyarısı |
| K11 motor kabloları | DÜZELDİ | el:61 u |
| K12 artı kutup yanı | DÜZELDİ | `alt-kat-parca.js`: kırmızı kutup artık x < 0, CAD yoluyla aynı. Gerçek aküde hangi yan: doğrulanmadı |
| K13 lehim kuyruğu | DÜZELDİ | el:144 "1 mm'yi geçmesin" |

## Acemi bulguları

| Bulgu | Durum | Kanıt |
|---|---|---|
| Ö1 bitişte boş masa | DÜZELDİ | Üç bölüm, Neden? açık: 1280×720'de ilk bitiş, Geri al + yeniden bitiş, "Takılı hâline bak"; 1920×1080'de ilk bitiş. D`s0`, `s1`, `s2`, `s3` |
| Ö2 havya soğumuş görünüyor | DÜZELDİ | "hâlâ sıcak, değme" kapatınca, sonraki işlerde ve bitişte duruyor; halka ya da hedef örtmüyor. D`s6`, `b0b` |
| Ö3 X oku, A / B harfi | DÜZELDİ | Köşede okunuyor; elde ve R'den sonra doğru dönüyor. D`s9`. Yan etkileri: Y6, Y7 |
| Ö4 çentikli kenar | DÜZELDİ | İki yönde ve 1920×1080'de görünüyor. D`q0`, `q1`, `q5` |
| Ö5 panelin inişi | DÜZELDİ | Yandan bakış arkadan gelişi, öne sürmeyi ve inişi gösteriyor; halka ve hedef karede, ARKA örtmüyor. Tepsideki panelin sol ucu 1280×720'de kare dışında. D`s15`, `p0`. Yan etkisi: Y8 |
| Ö6 alt kenarı çek | DÜZELDİ | Halka alt kenarda, aşağı çekince yatıyor. D`k0`, `k0b` |
| Ö7 küçük vidalar | DÜZELMEDİ (bilinen) | 1280×720'de naylon somun ve kalan vidalar hâlâ birkaç piksel. D`r_m4n`, `r_bk` |
| Ö8 Neden? ipucu | DÜZELDİ | ESP32: "ağız dış kenara bakmalı". Sonar: "Pinler bu kesikten geçer". D`q3`, `q4` |
| Ö9 kesik ray | DÜZELDİ | İş uyarısında; kesik ekranda da görülüyor. D`q2` |
| K1 A / B ayırt etme | DÜZELDİ | Köşe görünümü. D`s9` |
| K2 "Az kaldı" | DÜZELDİ | Yanlış karta sebep, boş yere "mavi halkanın tam üstüne getir" |
| K3 sebep söylemeyen mesajlar | KISMEN | Kısa tutucu artık açıklıyor. Paneli direğin önüne, cıvatayı kısa tutucuya bırakınca yine yalnız "Mavi halkaya kadar götür". Somunu ilk altıgen yuvaya bırakınca yanındaki deliğe oturuyor, söz yok |
| K4 "arkadan" | DÜZELDİ | guc:45–53 hep "alt yüz" |
| K5 3,9 ve 4,1 delikleri | DÜZELDİ | İki yönde de kendi sebebini söylüyor, oturmuyor. D`s5` |
| K6 etiketler örtüşüyor | KISMEN | SICAK yazısı halkayı ve küçük pencereyi örtmüyor. "1/15" sayacı denenmedi. Yeni örtüşme: Y1 |
| K7 proje içi dil | DÜZELDİ | "Kayıt" sözü kalkmış |
| K8 "Gerçekte" | DÜZELDİ | çapak, M3×6, 79 mm, kayış ve fiş cümlelerinde var |
| K9 onda biri | DÜZELDİ | "Yeşil halka dolunca dur" |
| K10 poşetin yeri | DÜZELDİ | "ipucu Neden düğmesinde"; yanlış kutuda sebep çıkıyor |
| K11 halka cevabı gösteriyor | DÜZELMEDİ | el:71 "sen bul"; halka her zaman önerilen nesnede (`ortak-sayfa.js`). Kodla bakıldı |
| K12 aynı şeye iki ad | DÜZELDİ | "Kanalların uzun pin sırası", etiket "kanallar"; burçlar naylon / pirinç / kat |
| K13 doğru delik etiketsiz | KISMEN | 1920×1080'de doğru, 1280×720'de etiketler yer değiştiriyor (Y1) |
| K14 sol / sağ etiketi | DÜZELDİ | Parçanın hemen altında. D`u0` |
| K15 düğmeler kayıyor | DÜZELDİ | Geri al bitişte ve sonrasında aynı yerde. D`s1` |
| K16 başlık | DÜZELDİ | "Parça gelince ölçülecekler" |

**Eski bölümler:** alt-kat (`burc-bak`) ve obur-uc (`yana`) son işi Neden? açıkken bitirildi: robot görünüyor, hata listesi boş. D`s4`.

## Yeni bulgular (hepsi küçük)

- **Y1. "Naylon burç" ile "kart deliği" yazıları yer değiştiriyor.** Güç katı, Kart burçları 1/3, yalnız 1280×720. "Naylon burç" hedef deliğin halkasını örtüyor, "kart deliği" burç yığınının üstünde duruyor. Acemi deliğin adını yanlış okur; halkalar doğru. D`g0k.png`. Neden: `arayuz.etiket()` yakın iki yazıyı iki yana itiyor. Öneri: "kart deliği" yazısını deliğin üstüne al ya da burcun adını halkanın altına sabitle.
- **Y2. "Kafa kartının vida uçlarına" yanlış.** guc:72. Panelin altında kalan, M3×8'in **başı**; ucu burcun içinde. 0,4 mm'lik hesap da başa göre (`dcKayis`, `M3.basR`). Öneri: "vida başlarına".
- **Y3. "M3×8'in çoğu iki üst katın kartlarına gider" yanlış.** haz `m38` n. `rehber-veri.json`: 76 vidanın 32'si (16 + 16). M4×16'da da "üçünü ayır" eksik: 51'in 12'si teker, 3'ü güç katı, 36'sı sonraki adımlar. Öneri: "Kalanı sonraki bölümlerin: gerçekte onları ayrı kutula."
- **Y4. "Havya kapalı, ucu daha sıcak" ters okunuyor.** haz `kapat` o. "Eskisinden daha sıcak" gibi anlaşılıyor. Öneri: "ucu hâlâ sıcak".
- **Y5. TOPRAK / ARTI yazmak yalnız Neden?'de.** haz `duz1` n. guc:47 ise "hazırlıkta kalemle yazdın" diyor. Neden?'e basmayan yazmamış olur; iki barayı ayıran işaret bu. Öneri: `duz1` uyarısına ve hazırlık bitiş listesine al.
- **Y6. B kartı taşınırken tahtaya gömülüyor.** Elektronik katı, Kartlar 7/12. Tepsiden kata geçerken kartın yarısı kayboluyor, köşe görünümünde yazı da kesiliyor; hedefe yaklaşınca düzeliyor. D`m_B10.png`. Neden: `etkilesim.js` `faz_tasi` alt sınırı tepsiye göre. Eski kusur olabilir. Öneri: katın üstündeyken alt sınır katın üst yüzü olsun.
- **Y7. "Yakından" kutusu A kartının sol ucunu örtüyor.** Kartlar 5/12, 1280×720. Halka ve ad açıkta, kart tutulabiliyor. D`k_A0.png`. Öneri: `solPay` 70 yerine yaklaşık 130.
- **Y8. "ÖN" yazısı tepsideki panelin arka kenarının yanında.** Güç katı, Robota 2/6. Yandan bakışta robotun ÖN'ü, paneldeki sigorta kutusunun hemen yanına düşüyor; panelin önü sanılabilir. D`p0.png`. Öneri: bu işte ÖN'ü robotun ön rayının üstüne al.
- **Y9. Altı söz bozması hâlâ kaçıyor.** Bitişten "M3×14 yerine geçmez" cümlesini silmek; "sağdan bak" → "soldan"; direnç "5 mm" → "1 mm"; C kartı "sağ öndeki" → "sol öndeki"; orta sonar tutucusu "İki kulaklı" → "Tek kulaklı"; yön sensörü "arkaya düşme sanır" → "doğru okur". Kayıt D`boz.txt`. Öneri: `mantik-guc-kati.mjs` ve `mantik-elektronik-kati.mjs` söz denetimlerine ekle.
- **Y10. Referans ile ekran farklı.** `referans/elektronik-kati.md` ters BNO055 için "yana düşme sanır" diyor, el:58 "arkaya düşme". Yarım turda doğrusu ekrandaki. Öneri: referansı düzelt.

## Denenmeyenler

- `bozma-bolum.mjs`, `dunya-bolum.mjs` ve tam tarama yeniden koşulmadı (ağır koşu yasağı); mantık sınamaları `LALE_SINIR=40` ile koştu, üçü de 0 kaldı.
- Bölümler baştan sona oynanmadı; işlere atlanarak bakıldı. 1920×1080'de yalnız son işler fareyle yapıldı.
- Kısa tutucuyu uzunun yerine koyma ekranda denenemedi (tutma noktası yazı kutusunun altındaydı); kural mantık sınamasında geçiyor.
- 1920×1080'de Geri al + yeniden bitirme; "1/15" sayacının örtülmesi; "Bana göster"in yeni bakışı.
- Ses, klavye ile oynama (yalnız R denendi), dokunmatik, gerçek ekranda akıcılık.
- Satıcı sayfaları açılmadı; röle soketi, sigorta kutusu ve sonar ölçüleri hâlâ tahmin.
