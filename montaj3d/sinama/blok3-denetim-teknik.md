# Blok 3 teknik denetim: Öbür üç tekerlek (4) + Alt kat (5) + başlangıç sayfası (rehber3d)
25.12.2026, bağımsız denetçi. `montaj3d/index.html` md5 0499caab…, `rehber3d/index.html` md5 b2bdcb32… (denetimden önce ve sonra aynı), hiçbir şey düzeltilmedi. Yöntem: kaynak okuma, CAD (`parts.json`, `arayuz.py`, `taban_lib.py`), `rehber-veri.json`, üretici ve satıcı sayfaları, Node ile ölçü hesabı ve 22 yeni bozma (durum sınırı 120). **Gözle bakılmadı** (tarayıcı açılmadı); `dunya-bolum.mjs`, `rehber3d/sinama.mjs` ve derin durum taraması koşulmadı.

**Kritik 1 · Önemli 12 · Küçük 8**

Kısaltma: obur = `montaj3d/src/bolumler/obur-uc.js`, alt = `montaj3d/src/bolumler/alt-kat.js`, kayıt = `rehber/veri/rehber-veri.json`.

## Kritik
**K1. Robot takozların üstünde yatarken "Tepsiyi ve takozları önce kenara al" deniyor.**
obur:89 (`kaldir`, uyarı satırı).
- O anda şase 130 mm'lik takozlarda, alttaki iki teker raydan 113,5 mm taşıyor. Takoz çekilince robot 130 − 113,5 = 16,5 mm düşer ve bütün ağırlık iki tekerin, kaplinin ve motor milinin üstüne biner. Takozu çeken el de altta kalır.
- 3. bölümün kendi kuralıyla çelişiyor: "Robotu takılı tekere yaslama" (`metin.js:82`). Sahne de tersini yapıyor: takoz, robot kalktıktan sonra kayboluyor (`obur-uc-dunya.js:160`).
- Aynı işin talimatı "Direkten ok yönünde çek" diyor; 1. bölüm "İskeleti direğinden tutup kaldırma, altından tut" diyor (`iskelet.js:165`).
- Öneri: "Tepsiyi önce kenara al. İki kişi şaseden kaldırsın; takozları robot havadayken üçüncü kişi çeksin." Direk yalnız yön vermek için tutulsun.

## Önemli
**Ö1. İlk enerji, acil stop ve ana anahtar takılmadan önceye konmuş.**
`rehber3d/index.html:80–81`, `montaj3d/PLAN.md:122–123`.
- Sayfada kablaj 17 (ilk enerji) 4. grupta, montaj 11 (etek) 5. grupta. Mantar ve ana anahtar etek bantlarına takılıyor (kayıt F1: arka sağ bantta mantar, arka sol bantta ana anahtar).
- Kayıt: "K1'de enerji verilmez: ana anahtar ve acil stop mantarı F1'de takılır … uçları hiçbir zaman köprülenmez" (kayıt:11702). İlk enerji orada iki aşamalı: F1'in sonunda kafasız, F5'te kapaklar açık.
- Bu sırayla ya enerji verilemez ya da öğrenci anahtarın uçlarını köprüler. Kablaj 17 henüz yapılmadığı için bugün kimse buna çarpmaz; o yüzden kritik değil.
- "Kabuk kapanmadan" kararı korunabilir: etek önce, gövde kabuğu sonra. Öneri: ilk enerjiyi montaj 11'in hemen arkasına al ya da mantar ve anahtarın geçici takılacağı işi yaz. Kafanın o gün bağlı olup olmayacağını da kayda göre belirle. Sıra PLAN.md'den geldiği için karar Ahmet'in.

**Ö2. Kablaj 4'ün üst uçlarına geri dönülmüyor.**
`rehber3d/index.html:78–79`, `PLAN.md:121`. Dört ders de "Şimdilik yalnız alt kattaki uçlar" diye açılıyor, 3. grupta yalnız 1, 2 ve 3 yeniden geliyor. G14, G15 ve G18'in bara / sigorta uçları, SV1, SV2 ve G19'un kart uçları açıkta kalıyor. Ders kendi içinde "Bara uçlarını baraların bağlandığı gün yap" diyor, sayfa o günü göstermiyor.
Öneri: 3. gruba "4, aynı ders, bu kez üst uçlar" satırı; PLAN.md'deki "1–3'ün üst uçları" da 1–4 olsun.

**Ö3. Kayış akünün üstünde iki kat gelirse güç katı oturmayabilir.**
alt:58, `alt-kat-olcu.js:18`, `alt-kat-dunya.js:30`.
- Kayış 740, çevre 536 mm: 204 mm üst üste biner. Akünün eni 181 mm, yani cırt üstte yapışınca üst yüzün tamamı iki kat olur.
- 171,5 + 2 × 1,7 = 174,9 mm. Güç panelinin altı 174,5 mm (`parts.json`), geniş pulla 175,7 mm. Kalan pay en iyi durumda 0,8 mm; sahnenin kendi çizimi 175,75 mm ile onu da aşıyor. Ek yeri de üste gelirse üç kat olur.
- 1,7 mm'nin kaynağı yok (CAD 1,5 diyor). Satıcılarda 20 mm cırt şeritte 1,35 ve 2,35 mm görüldü; 2,35 ile üst 176,2 mm olur.
- Üretim denetimi (`alt-kat-veri.js:22`) bu payı hesaplamıyor. Öneri: fazlayı kes, binmeyi kısa tut ya da yana al; kalınlığı "Parça gelince ölç"e, payı üretim denetimine koy.

**Ö4. "Ek yeri plakanın altında kalmasın" deniyor, ama tarif onu tam oraya getiriyor.**
alt:55, 56, 58. Ek, 740 mm'lik kayışın 340–400 mm arasında, yani ortasında. Kayış iki yandan eşit çıkınca (sahne böyle çiziyor) ek plakanın altının ortasına düşer. Yanda kalması için kayışı en az ≈ 122 mm kaydırmak gerekir; metin bunu söylemiyor. Yuva 3,5 mm (CAD x 90,75–94,25), iki kat kayış ≈ 3,4 mm: ek yuvadan da zor geçer.
Öneri: "Kayışı eksiz ucundan sok, bir yandan uzun bırak: ek akünün yanında kalsın." Sahnede de kaydırılmış çiz.

**Ö5. Uzatma burcunda pay sıfır, piyasada yaygın olan parça uymuyor.**
alt:37, 39, 135, `alt-kat-olcu.js:8`. 8 mm burçta alttan gelen vida 3 mm, uzatmanın ucu 5 mm: 3 + 5 = 8, uçlar tam değer. Bakılan M3×20 dişi-erkek aralayıcıların ucu 6 mm (audiophonics.fr "M3x20+6", direnc.net "Vida Boyu 6mm"): 1 mm açık kalır. Metin 5 mm sınırını doğru uyarıyor, ama 6 mm gelince ne yapılacağını söylemiyor. Ayrıca :37 "sekiz tane almayı unutma", :135 "boyuna ölçünce karar ver" diyor.
Öneri: "Önce soğutucuyu ölç, sonra al" tek söz olsun; 6 mm uç için çare yaz (alttaki vidaya pul ya da 28 mm'lik tek parça burç).

**Ö6. "Tornavida oradan girer" yanlış: klemensin vidası üstte, önden giren tel.**
alt:41 (neden satırı). `kablaj3d/referans/parcalar.md` §1 ve "Arka sağ motor" dersi (`arka-sag.js:111`) vidayı üstte gösteriyor. "Motor kabloları önden gelir" de yalnız ön motorlar için doğru. Tel ağzı y ≈ 127,6'da, ≈ 19 mm önünde üstü 134,5'te olan ön ray var: 12 AWG için dönüş dar, bu söylenmiyor.
Öneri: "Klemens öne bakmalı: teller önden girer, vidası üstten sıkılır."

**Ö7. Kablaj dersi, sürücüyü 20 mm yükselten kararı bilmiyor.**
alt:37–39 ile `kablaj3d/src/dersler/donusturucu.js:158`. Montaj 5 sürücüyü 28 mm'ye (y 122,5) kaldırıyor. Kablaj 4'ün çaresi "Kartların altına 8 mm naylon burçları koy", kablaj sahnesi sürücüyü de 8 mm'de (y 102,5) çiziyor. Bunu sürücüye uygulayan öğrenci ≈ 22 mm'lik soğutucuyu alüminyum plakaya dayar: kaçınılmak istenen kısa devre.
Öneri: kablajda "güç kartı 8, motor sürücüsü 28 mm" diye ayır, sahneyi eşle. Klemensin üstünden güç katına ≈ 36 mm kalıyor: "sürücü klemensleri kat gelmeden bitsin" notu da eklensin.

**Ö8. Güç kartının ayarlı olduğu bir koşul olarak sorulmuyor.**
alt:48–53. Metin yazıya bakmayı söylüyor, yazısı olmayan kart için bir şey demiyor. Kayıt: ayar tezgâhta, takmadan önce (kayıt:11702); "etiketsiz modül robota takılmaz" (`kablaj3d/referans/blokA-parcalar.md:30`). Ayarsız XL4016'nın çıkışı girişe yakın olabilir; servo ve ESP32 hattını yakar.
Öneri: "Yazısı yoksa takma: önce tezgâhta 6 ya da 5 volta ayarla."

**Ö9. Motorun kablo yuvasının yönü kesin yazılmış, "zorla çevirme" uyarısı düşmüş.**
obur:59–60, 153. 3. bölüm "bakabilir; motoru zorla çevirme" diyordu (`metin.js:81`). Vektör hesabı sahnedeki modelde yönü doğruluyor, ama arka kapağın motora göre duruşu gerçek motorda ölçülmedi. Yuvası başka yana gelen bir motorda öğrenci doğru oturan motoru söker.
Öneri: "Duruşu delikler belirler. Yuva başka yana bakıyorsa zorlama" ve "Parça gelince ölç"e bir satır.

**Ö10. Robotu yana itme denemesinde yer, tutma noktası ve sonrası söylenmiyor.**
obur:90 (uyarı satırı yok), :153, `obur-uc-dunya.js:165`. Direk ≈ 1,25 m; sahne robotu raydan (y 104) itiyor, yazı yalnız "önünü yana it" diyor. Yüksekten iten robotu devirebilir. Masada mı yerde mi olduğu da belli değil; bitiş kartı tekerlekli robotu takozsuz "tekerlerinin üstünde bırak" diyor, takoz ancak sonraki bölümün ilk işinde geliyor.
Öneri: "Yerde yap. Biri direği tutsun, öbürü çerçeveden, aşağıdan itsin. Bitince tekerlere takoz koy."

**Ö11. Akünün hangi geniş yüzünün altta kalacağı söylenmiyor.**
alt:57, 135. Yalnız kutupların öne bakması soruluyor. Victron veri sayfası dipnot 4 yatık kullanıma izin veriyor, ama iki kutup birden aşağı bakmayacak. Fotoğrafta kutuplar gövdenin üst köşelerindeki oyuklarda; akü ters yüz konursa oyuk plakaya bakabilir.
Öneri: "Kutuplar öne baksın, aşağı bakmasın." Oyuğun yönünü "Parça gelince ölç"e ekle.

**Ö12. Mantık sınaması yön, parça ve güvenlik sözlerinin çoğunu hâlâ korumuyor: 22 yeni bozmanın 18'i kaçtı.**
Bugünkü metinde bu hataların hiçbiri YOK; bozulursa sınama haber vermez. Düzeneğin bozuk kopyayı okuduğu, yakalanan iki denetim bozmasıyla doğrulandı.

| Bölüm | Kaçan bozma |
|---|---|
| 4 | çevirirken "sol yanı yukarı" → sağ · ön sağ motorda yuva "öne" → arkaya · arka sol kablonun deliği · "ön kaymalı, arka yerinde" → tersi · göbek parçası "dışa baksın" · "çapraz" → yan yana · set vidası "düz yüze" → yuvarlak · "Kapline vurma" silindi |
| 4 | robot kaldırılmadan "yana" işi yapılabiliyor (`kaldir` koşulu silindi; sınır 400'de de kaçtı) |
| 5 | klemens "önde" → arkada · akü kutupları "öne" → arkaya (neden) · bitişte kutuplar arkaya, etek uçları içe · bitişte "aküyü şimdi bağlayabilirsin" · "bandı sök" · ek yeri "plakanın altında kalsın" · B kartı "sağ kol" · takoz "ön tekerin dibine" |
| 5 | burç yeri "40 ve 230" → "40 ve 58" |

Yakalanan 4: teker yokken teker cıvatası, set vidası sıkılmadan teker, akü yokken braket, set vidasız somun.
Öneri: yön ve güvenlik sözlerini ölçüden (koordinat işareti) türeten kısa bir denetim listesi; `yana` için ayrı bir akış sınaması.

## Küçük
**k1. Kaplin işinde 3. bölümün iki uyarısı yok.** obur:64. "Set vidasını önce birkaç tur geri çevir" ve göbekle arada boşluk (`metin.js:37`). Vida içeri taşıyorsa kaplin girmez, öğrenci vurmaya kalkar. "Mil dibe dayandı" da 14 mm'lik tahmine dayanıyor. Öneri: uyarıyı "Set vidasını önce geri çevir. Vurma." yap.

**k2. Tekeri elle çevirme (sürtme, yalpa) bir iş değil, yalnız bitiş notunda.** obur:88, 154. Kayıt bunu kontrol olarak istiyor (kayıt:8900). Göbek parçası ile cıvata başları arasındaki 6,5 mm hesap. Öneri: "Son tekeri çek" işine "sonra bir tam tur çevir" ekle.

**k3. B ve ÇEVRE kartları "arkada" değil, direğin önünde.** alt:50, 52, 85, 134. İkisi de z +75'te, robotun ön yarısında; sahnedeki ARKA yazısı z −290'da. Yalnız A kartına göre arkadalar, `mantik-alt-kat.mjs` de bu sözü kilitliyor. Öneri: "direğin hemen önünde, solda / sağda".

**k4. "Yanarlar" fazla kesin.** alt:90. Aynı bölüm :52'de "yanabilir" diyor. Öneri: ikisi de "yanabilir".

**k5. "Dokununca kayar" 3. bölümle çelişiyor.** alt:36. Motorlu teker ağır döner, bırakınca durur (`metin.js:45`). Kolay kayan, ön omnilerin yana hareketi. Takoz yine doğru. Öneri: "itilince kayar".

**k6. "Pirinç somuna 7 mm girer" olamaz.** obur:81. Somun 5,7 mm: 5,7 mm diş tutar, uç 1,3 mm geçer (delik 8,2 mm, sığar). Öneri: "somunu boydan boya geçer".

**k7. Çevirme işinde takozun yüksekliği ve önceden dizilmesi yok.** obur:86. Yükseklik yalnız nedende. Ray 130, direğin altı ≈ 245 mm ister; robot iki kişinin elindeyken takoz aranır. Öneri: "Takozları önce diz: çerçeveye 13, direğe ≈ 24,5 cm."

**k8. "Biri havada kalıyorsa braketi eğik sıkılmıştır" tek neden değil.** obur:89, 154. Eğri zemin, burulmuş çerçeve ve teker farkı (omni 63,5, lastik 62,5 mm yarıçap) da yapar. Öneri: "önce zemini, sonra braketi kontrol et".

## Doğrulanmadı
- Akünün kutup oyuğunun yönü (yalnız fotoğraf), kayışın gerçek kalınlığı, soğutucunun boyu.
- Uzatma burcunun köşesi soğutucunun kenarına ≈ 0,3–0,7 mm binebilir (soğutucu ≈ 43, burç ekseni 45,5, yarı eni 5,5 mm); iki ölçü de tahmin. Parça gelince bak.
- Güç kartının delik aralığı (58 × 26 mm): metin zaten "Kart gelmeden plakayı kestirme" diyor, doğru uyarı.
- Kablaj 17 ve 8 daha yazılmadı; Ö1 ve Ö2 plana ve kayda göre.
- El ve alet sığması yalnız ölçüyle bakıldı; sahnedeki görünüş, kamera ve oklar görülmedi.

## Doğru bulunanlar
- Sol motor yarım tur döner, aynalanmaz; kablo yuvası solda arkaya (vektör hesabı). Yanlış duruşların sözleri koordinatla uyuşuyor.
- Robot 130 mm takozda yatınca tekerler (113,5 mm) havada. Motor kablosunun yolu 105–136 mm, kablo 150 mm: yeter.
- M3×35 = 0,5 + 27,5 + 7; omnide M4×16 9,2 mm diş tutar, dibe vurmaz. Kart vidası M3×6 8 mm burçta 0,6 mm payla sığar, M3×8 dayanır.
- T-somunlar kanala girer, set vidalar tabana değmez. Kat burcunun köşesi 9,2, kanal ağzı 10,2 mm: geniş pul gerçekten gerekli.
- Kart yerleri ve yönleri: IN solda, OUT sağda; A sağ kol, B sol kol, sağ sürücü sağ motorlar. Etek braketleri kattan önce takılmalı (30,4 mm kalıyor), burçlarla çakışmıyor.
- Akü 181 × 167 × 77 mm, 3 kg; yatık kullanım izinli. Kayış çevresi 536 mm, tek 400 mm'lik kayış yetmez; kayış aküden önce geçmeli.
- Kablaj 1–4'ün alt uçlarını kat gelmeden bağlamak doğru sıra. `rehber3d` sırası PLAN.md ile birebir aynı (Ö1 ve Ö2 plandan geliyor).
- Bozmasız mantık: 4. bölüm 840.738, 5. bölüm 537.627 denetim, 0 kaldı (sınır 120).

Kaynaklar: Victron "12,8V & 25,6V Lithium SuperPack" veri sayfası (victronenergy.com), audiophonics.fr ve direnc.net (M3×20 aralayıcı), cnc-marketi.com (M5 kanal 10 somun), RS (20 mm cırt şerit).
Betikler (geçici, silinebilir): `<ev>/AppData/Local/Temp/claude/s/461384217887/scratchpad/denetim-teknik/` — `hesap.mjs`, `bozma.mjs`, `bozma2.mjs`, `bozma3.mjs`.
