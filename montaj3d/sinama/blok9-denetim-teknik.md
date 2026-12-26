# Blok 9 teknik denetimi: Etek (11), "etek orta sağ" (27.12.2026)

**Karar: düzeltilince çoğaltılabilir.** Kritik bulgu yok. Bandın parça bilgisi (vida, adet, delik, yön) doğru. Çoğaltmadan önce Ö1–Ö12 kapanmalı. Kalıp bugünkü hâliyle yalnız orta sol için küçük işle uyar; köşe bantlara ve dolgu şeritlerine yetmez.

Denetlenen aday: md5 `a296d689…`. Ölçümler CAD ağından, projenin çarpışma ve ölçüm kodu kullanılmadan, ayrı bir Python betiğiyle yapıldı. Tarayıcı açılmadı. Proje dosyası değiştirilmedi.

Satır numaraları `montaj3d/` altındaki kaynağa göredir. `referans` = `referans/kabuk-etek.md`.

## Bulgular

### Önemli

| # | Dosya:satır | Ne yanlış | Kanıt | Önerilen düzeltme |
|---|---|---|---|---|
| Ö1 | `src/bolumler/etek-bolum.js:38`, `etek.js:29` | Kabuktan önce bitmesi gereken kablaj hiç söylenmiyor. "Önce" yazısı yalnız kafayı sayıyor, ilk iş yalnız akü fişini. | `PLAN.md:122–123`: önce kablaj 12, 13, 14 ve 17 (ilk enerji, kabuk kapanmadan), sonra montaj 11. `etek*.js` içinde "kablo" ekrana çıkan hiçbir sözde yok. | "Önce" yazısına ekle: kablaj 1–14 ve ilk enerji (17) bitmiş olmalı. İlk işin kısa uyarısına da yaz. |
| Ö2 | `etek.js:37` | Bandı iterken kabloların arada kalabileceği söylenmiyor. Geçici kutudaki acil stop ve ana anahtarın telleri de o sırada gövdeden dışarı çıkıyor. | Rehberin F1 kablo notu: "Etek bandını takarken K1 hatları sıkışmasın" (`../rehber/veri/rehber-veri.json:14770`). Geçici kutular: `referans` § 1. | İtme işinin kısa uyarısına: "Bandın yolunda kablo kalmasın, iterken arkasına bak." |
| Ö3 | `etek-olcu.js:18`, `etek.js:14`, `etek-veri.js:32`, `sinama/tur-bolum.mjs:36` | "Önden girmez: öndeki etek braketine çarpar, yerine **124 mm** kala durur" yanlış. Bant brakete çarpmıyor, braketin **perçin somununa** takılıyor ve **114 mm** kala duruyor. | Kendi ölçümüm: 300 mm'den 114 mm'ye kadar çarpma yok; 113 mm'de `Percin somun M3 (… z+105)`, x 252,8. Projenin kendi `carpan` işlevi de bant yana yalnız 0,001 mm kaydırılınca 124, 123, 120, 116, 114,5'te boş, 113,5'te perçin somun veriyor. Sebep: bandın kabarığı ile braket yüzü ikisi de x 252,0'da. Bu yüz yüze değme çarpma sayılmış. Öbür denetimler 0,05 mm payla ölçüyor, bu satır paysız. | `carpan(pi, [0.05, 0, z], s)` ile ölç, `on: 114`, beklenen ad perçin somun. Söz: "Öndeki braketin perçin somununa takılır, yerine 114 mm kala durur." Köşe bantlarda aynı yanlış yeniden çıkar. |
| Ö4 | `etek-bolum.js:41` (`BOS.m`) ile `kabuk-kalip.js:17` | Bant yerinde ve vidası takılıyken kullanıcı M3×6'yı alırsa ret yanlış sebep söylüyor: "Vida bandın üstünden girer. Önce bandı yerine it." Bant zaten yerinde. | `bantHedefler(OS, 'm36', 2 ya da 3)` boş liste döner; `etkilesim.js:112` boş listede `BOS.m` sözünü yazar. Olası bir hareket: iş bitince 2–7'ye kısa vida takmak. | Bant yerindeyken M3×6 için delikler hedef kalsın, `kabuk-kalip.js:21`'deki "komşu bant gelince" sözü çıksın. `BOS` duruma göre söz versin. |
| Ö5 | `kabuk-kalip.js:22` | M3×14'ü dikiş deliğine takmanın reddi zararı söylemiyor, yalnız "dikiş deliği" diyor. Parçayı asıl bozacak yanlış bu. | Ölçüm: dış yüz x 258,5, deliğin dibi x 252,3, dibin arkası 251,3. M3×14'ün ucu 244,5'e gitmek ister: 7,8 mm fazla. `referans` § 3: ısıl gömmeyi söker ya da 1 mm tabanı deler. | "2 numaranın dibi kapalı, 6 mm derin: M3×14 dibe dayanır, zorlarsan pirinç somunu söker. Bu vidayı 1 numaraya tak." |
| Ö6 | `etek.js:39`, `:45` | Vida komşu bant gelmeden sonuna kadar sıkılıyor. Referansın kendi önerisi tersi. | `referans` § 4: braket vidası dikişten önce sonuna kadar sıkılırsa dikiş delikleri tutmayabilir; önce hepsi gevşek, sonra sırayla. Ölçüm: komşu bandın deliği Ø3,4, vida Ø3, yani her yana 0,2 mm pay. Dikiş delikleri 1 numaradan 100–122 mm uzakta: bandın 0,1° dönük sıkılması payı bitirir. | Orta bantta "dayanınca dur, komşu bant gelince yarım tur gevşetip dikişten sonra yeniden sık" de ve öneri olduğunu yaz. Çoğaltmada sıkma işini dikiş vidalarından sonraya al. |
| Ö7 | `etek.js:29` | "Oynuyorsa önce raydaki cıvatasını sık" 5. bölümle çelişiyor; alyan boyu ve yer darlığı da yazmıyor. | `alt-kat.js:66`: "O gelince alyan buraya girmez, gevşek kalan braket öyle kalır." Cıvata M6×14, alyan 5; tepside yalnız 2, 2,5 ve 3 var. Başın üstünde ölçülen boşluk 30,3 mm. Sığma hesabı 5 mm alyanın kısa kolunun girdiğini, uzun kolunun girmediğini veriyor. | "5 mm alyanın kısa ucuyla sık, üstte 30 mm yer var." 5. bölümdeki "girmez" sözü ayrıca düzeltilmeli. |
| Ö8 | `etek.js:33`, `:97` | 35 mm'lik sert takoz deliği somunun karşısına kendiliğinden getirmez. Söz "karşısına gelir" diyor. | Pay ölçüsü: delik Ø3,4 ile vida Ø3 (0,2 mm), kabarıktaki cep Ø7,6 ile flanş Ø7 (0,3 mm). Oysa ön omni teker 127 mm, CAD 125 mm sayıyor ve lastik ezilir. Yükseklik 0,3 mm’den fazla şaşarsa flanş cebe girmez. | "33–34 mm tahta koy, üstünü kartonla doldurup deliği somuna denk getir" (öneri). Bant itilince "bırakma, elinle tut" da eklensin: ağırlık merkezi x 208'de, takozun (x 215–285) dışında kalıyor. |
| Ö9 | `elektronik-kati-bolum.js:42`, `omuz-bolum.js:55`, `boyun-bolum.js:43`; `sinama/blok9-yapim.md:57` | Rapordaki "Boyunun bitiş kartındaki Sıradaki bölüm artık eteği açar" doğru değil. Boyunda bu düğme **yok**. Zincir 7. bölümde kopuyor. | `sonraki` alanı 0–6. bölümlerde var; 7, 8, 9 ve 11'de yok. Düğme yalnız bu alanla çizilir (`src/arayuz.js:107`). Canlı sayfada da adayda da aynı. | Aşağıda § "Boyundan sonra". |
| Ö10 | `kabuk-kalip.js`, `kabuk-dunya.js`, `etek-dunya.js` | Kalıp ikinci tür bantta kırılıyor. | Aşağıda § "Kalıbın sınırları"; üçü çalıştırılarak görüldü. | Aynı bölümde. |
| Ö11 | `sinama/mantik-etek.mjs`, `dunya-bolum.mjs`, `etek-veri.js:30` | Sınama metnin anlamını ve yol taramasının kendisini korumuyor. | 22 yeni bozmadan 16'sı yakalanmadı (aşağıda). | Aynı bölümde. |
| Ö12 | `dizin.js:13`, `src/secim.js:11–12`, `etek.js:68` | Tek bant bitince seçim ekranı 11. bölümü "✓ Bitti" gösterir; eteğin yedi bandı daha takılmamıştır. Yeni bantlar eklenince eski kayıt geçersiz olur ve sessizce silinir. | `secim.js:11–12` `q.bitti` olunca ✓ ve "Bitti" yazar; `gecerli` yalnız `S.b.os` alanını tanır. | Kart adı "Etek (ilk bant)" olsun. Çoğaltırken `SURUM` 2 yap ve eski kaydı `b.os` korunarak taşı. `../rehber3d` listesine tek bantla "bitti" yazılmasın. |

### Küçük

| # | Dosya:satır | Ne yanlış | Kanıt | Önerilen düzeltme |
|---|---|---|---|---|
| K1 | `etek.js:29`, `:64` | Enerji durumu eksik: yalnız akü fişi. | `referans` § 1 sırası: şarj kablosu, ana anahtar OFF, akü fişi, sigorta (sigorta orada da öneri). İlk enerji bu bölümden önce verilmiş oluyor. | "Şarj kablosu çıkık, ana anahtar kapalı, akü fişi ayrı." |
| K2 | `etek.js:41`, `:42`, `:96` | "Takoz" iki ayrı şeyin adı: arka tekerlerin önündeki takozlar ve bandın altındaki. "Takozu çekme" karışabilir. | Aday görüntüsünde üçü birden görünüyor; önceki bölümler "Robot takozlu kalsın" diyor. | "Bandın altındaki takoz"; ilk işte "teker takozları yerinde kalsın". |
| K3 | `etek.js:31` | "yedi numaralı delik var" iki anlamlı: "7 numaralı delik" diye de okunur. | Okuma. | "üstünde 1'den 7'ye numaralı delikler var". |
| K4 | `etek.js:15` | Sol yan reddi parça oraya olmazmış gibi. Oysa aynı parça yarım tur dönünce sola da olur; bitiş kartı da bunu söylüyor. | Ağ farkı 0,0013 mm. | "Aynı parça oraya da olur, ama şimdi sağ yanı takıyoruz." |
| K5 | `etek.js:36` | İki ret tek cümle: "Önce bandın dış yüzüne bak: numaraları tanı." ve iç yüz olanı. Sebep yok. | Bütün 25 durum tarandı; hedefe bırakınca çıkan retlerden tek cümlelik yalnız bu ikisi. | Sebep cümlesi ekle: "Numaraları tanımadan hangi kenarın nereye geldiği bilinmez." |
| K6 | `etek.js:63`, `:64` | Dokunma sözlerinden dördü tek cümle ("Tepsi.", "Vida sıkılı.", "Braketi yokladın, sağlam.", "Vida daha gevşek: bandı çekme."). | Aynı tarama. | İkinci cümleyle sıradaki işi söyle. |
| K7 | `etek-bolum.js:41` (`BOS.alyan`) | Vida sıkıldıktan sonra 2,5 ya da 3 mm alyan alınırsa "sıkılacak vida daha yok" diyor. | `bantHedefler` 3. durumda boş. | "Vida sıkıldı, alyanla işin bitti." |
| K8 | `etek-olcu.js:18`, `etek.js:41` | 7° sıkı bant için ölçülmüş; "dene ve gör" ise vida 2 mm gevşekken yapılıyor. | Kendi ölçümüm: boşluk 0,05 mm iken 7°, 2 mm iken 9°. Dayandığı parça doğru: yandaki etek braketi. | Ekrandaki "7° döndü" yazısına "yaklaşık" ekle ya da 9 kullan. |
| K9 | `etek.js:96` | "En sık yanlış" bir ölçüme dayanmıyor. | Bant daha basılmadı. | "Kolay yapılan yanlış". |
| K10 | `etek.js:97` | "Her birine M3 vidayı elle çevirip dene": hangi boy olduğu yok. | Delik 6,2 mm; M3×14 dibe dayanır (Ö5). | "M3×6 vidayı". |
| K11 | `etek.js:14` | "Yukarıdan" sözü doğru, ama denetimi yalnız iki yükseklikte (300 ve 60 mm) bakıyor. | Kendi taramam: 300'de y530 gövde braketi, 150'de y400 gövde braketi, 80'den aşağı etek braketleri. | Sıra taramayla ölçülsün. |

## Kalıbın sınırları

Çalıştırılarak görülenler:

| Yer | Gömülü varsayım | Ne olur |
|---|---|---|
| `kabuk-kalip.js:6` | Her bandın braket deliği var | Dolgu şeritlerinin braketi yok: `Cannot read properties of undefined (reading 'no')`, kalıp hiç kurulmaz |
| `kabuk-dunya.js:19` | Geliş yönü dikey değil (`it × Y`) | Yukarıdan inen dolguda 1. ve 2. duruş aynı, 3. duruş sıfır dördey (0, 0, 0, 0): bant bozuk çizilir |
| `etek-olcu.js:27–28` | Vida ekseni +x | Orta sol kaydıyla `kisaKala` −518,5, `vidaAcik` 526,5 |
| `etek-dunya.js:51`, `:54` | `bas − p[0]` işareti +x'e göre | Solda baş yüzü 0,3 mm içeride değil 0,3 mm dışarıda durur |

Okuyarak bulunanlar:

| Yer | Gömülü varsayım | Hangi bantta yetmez |
|---|---|---|
| `kabuk-kalip.js:2`, `:9` | Bandın durumu tek sayı (0–3), bir vida | Ön sağ 4, ön sol 6, arka sol 7 vida: hangisi takılı, hangisi sıkı tutulamaz |
| `kabuk-kalip.js:12–13` | Vida, sonra hemen o vidanın sıkılması | "Önce hepsi elle, sonra sırayla sık" kurulamaz (Ö6) |
| `kabuk-kalip.js:17` | Kısa vida hiçbir deliğe takılmaz, 2 mm alyan yalnız braket deliğine gider | Bütün M3×6 dikişleri |
| `kabuk-kalip.js:21–22` | Dikiş deliği hep "komşu bant gelince" | Üste binen bantta kısa vida şimdi takılır |
| `kabuk-kalip.js:26` | Yanlış duruşta duvar braketin ucuna çarpar | Dolguda braket yok; sağ ile sol köşe bandı karıştırma hiç yok (ön ve arka sağ 12 mm daha geniş) |
| `kabuk-dunya.js:7` | `orta` etek dosyasından alınır | Montaj 12–13 için ortak bir dosyaya taşınmalı |
| `kabuk-dunya.js:11` | Her dikiş deliğinin arkasında pirinç somun var | Ön solda hiç yok; ön sağda 5 dikiş deliğinin 2'sinde var. Kayda `gomme` alanı gerekir |
| `kabuk-dunya.js:16`, `:29` | Kenar çizgisi ve numara rengi mor | Başka renkli bantta "aynı renk" bozulur |
| `kabuk-dunya.js:29` | Numara yalnız sağa ya da sola yazılır | Ön ve arka dikişlerde numaralar üst üste gelebilir |
| `kabuk-dunya.js:34` | Ön ve arka kenar z yönünde, yer x yarı eninin 0,95'i | Köşe bantta kenarlardan biri x yönünde |
| `etek-dunya.js:13`, `:18`, `:35–36`, `:41`, `:71` | Tek bant kimliği, sağdan gelen yollar, tek masa yeri, tek vida, tek dönme değeri | İkinci bandın hepsi |
| `etek-dunya.js:68` | İtme tek düz çizgi | Ön bantlar 10 mm önde gelir, sonra geri itilir ve esnetilir (K55) |
| `etek.js:11`, `:18–23`, `:69` | `it:os`, `S.b.os`, tek yön sorusu | Bant listesi üstünden dönmeli |

**Öneri:** durumu bant başına `{ yer, v: ['yok' | 'elle' | 'siki', …] }` yap, `kaliplar.js` içindeki `civatalar` ve `sikma` kalıplarını kullan. İtmeyi yol parçaları listesi yap. İlk sınama bandı olarak orta solu değil **arka sağı** (acil stopsuz) seç: 3 dikiş ve 1 braket vidası birlikte sınanır.

## Boyundan sonra

Bugünkü davranış: boyun bitince "Sıradaki bölüm" düğmesi çıkmaz, metin "Sırada kafa var" der. Yani etek yanlışlıkla açılmıyor; tersine zincir 7 → 8 → 9 arasında da kopuk.

1. 7. bölüme `omuz`, 8. bölüme `boyun` için `sonraki` ekle.
2. Boyuna etek **yazma**. Kafa hazır olunca `sonraki: kafa`. O güne kadar düğme çıkmasın.
3. Sınamaya kural koy: `sonraki` her zaman numarası bir büyük olan bölüm olmalı; yoksa alan boş kalmalı ve bitiş sözü sıradakinin adını vermeli.
4. `secim.js:12`: `b.once` varken boyunun bitip bitmediği artık sorulmuyor. İki koşul birlikte yazılsın.

## Eski bölümler

Davranış değişmiyor. Son kayıtlı sürümle bugünkü kaynak yan yana koşuldu: 9 bölümün üretim verisi ve 22 gövde parçasının ağı birebir aynı, tek fark eklenen `etek` ve `etekOS`. `once` ve `bakYazi` alanlarını hiçbir eski bölüm vermiyor; vermeyince eski kod yolu çalışıyor.

## Yeni bozmalar

Geçici kopyada denendi. Bozulmamış kopya: mantık 17.476 / 0, dünya 50.824 / 0. Yapanın 48 bozması yeniden koşulmadı.

| Bozma | Mantık | Dünya |
|---|---|---|
| 2, 3, 4 arka kenarda; 5, 6, 7 ön kenarda yazıyor | **kaçtı** | bakılmadı |
| Bitiş listesi: numaralı yüzü içeride, dik duvarı üstte | **kaçtı** | bakılmadı |
| Neden: eğik yüz altta kalır | **kaçtı** | bakılmadı |
| Baş aşağı reddi: "dik duvar üste gelsin" | **kaçtı** | bakılmadı |
| Sıradaki iş sözü: 3 mm alyan | **kaçtı** | bakılmadı |
| Terim: perçin somun "yapıştırılan plastik halka" | **kaçtı** | bakılmadı |
| `BOS`: "Bu vidayı 2 numaralı deliğe tak" | **kaçtı** | bakılmadı |
| Bitiş: orta sol ayrı dosyadan, ayna | **kaçtı** | bakılmadı |
| "Yuva çatlaksa da bandı takabilirsin" | **kaçtı** | bakılmadı |
| "Biraz oynaması olağan, devam et" | **kaçtı** | bakılmadı |
| Robotun adı: "Akü takılı" | **kaçtı** | bakılmadı |
| Somun reddi: "kısasıyla da olur, zorla" | **kaçtı** | bakılmadı |
| "ön kenar" ile "arka kenar" etiketi ters | **kaçtı** | bakılmadı |
| "ÖN" ile "ARKA" yazısı ters | **kaçtı** | bakılmadı |
| `yol()` hiç bakmadan "çarpma yok" diyor | **kaçtı** | **kaçtı** |
| Takoz robotun içine doğru çekiliyor | **kaçtı** | **kaçtı** |
| Takoz bandın altında değil | kaçtı | yakalandı |
| Dönme ekseni 60 mm yukarıda | kaçtı | yakalandı |
| Pirinç somunlar iç yüzde | kaçtı | yakalandı |
| Vida ters giriyor | bakılmadı | yakalandı |
| Elle takılan vida sıkı duruyor | yakalandı | gerekmedi |
| Alyan boyları sözde yer değiştirmiş | yakalandı | gerekmedi |

16 bozma koşulan hiçbir sınamada yakalanmadı. "Bakılmadı" olanlar yalnız yazı ya da sayfa bozması; dünya sınaması bu yazıları okumuyor. İki etiket bozmasını tarayıcı turu yakalıyor mu, bakılmadı.

**Öneri:** numara ile kenar, yön ve boy sözlerini kayıttan türet ya da beklenen sözle karşılaştır. `TERIM`, `SIMDI`, `BOS` ve bitiş listesini de denetle. `yol()` için bilinen bir engelle "çarpmalı" denemesi ekle.

## Bakıp doğru bulduklarım

| Ne | Kendi ölçümüm |
|---|---|
| Bandın kutusu | x 38…260, y 35…262, z ±99,5; `parts.json` kutusu (±247,5) gerçekten yanlış |
| Duvar | 3,0 mm (260 → 257); üst plaka 3,0 mm |
| Ön ve arka kenar aynı | En büyük fark 0,0011 mm |
| Orta sol yarım tur dönmüşü | En büyük fark 0,0013 mm |
| Ağırlık merkezi | y 180,8, z 0; vidanın 59,8 mm üstünde (sözde 60) |
| 1 numaralı delik | y 121, z 0, Ø3,4, baştan başa açık; kabarık x 252,0'da braketin dış yüzüne dayanıyor |
| Dikiş delikleri | y 60, 85, 200; z ±93,5; Ø4,0, 6,2 mm derin; ağzı dışa açık, dibi 1,0 mm kapalı |
| Eğik yüz | 30,5° |
| Braket vidası | M3×14, baş altı x 259,7, uç 245,7; perçin somunun flanşı 252,8 |
| M3×6 kısa kalır | Ucu 253,7: somuna 0,9 mm |
| Adet | 6 × M3×14, 22 × M3×6, 30 ısıl gömme; orta sağda 6 pirinç somun |
| Baş aşağı | 1 numara 55 mm kaçar |
| Sağdan giriş | 0,5–150 mm arası serbest, yerinde çarpma yok (625 önceki parçayla) |
| Vida gevşekken içeri yatma | 15°'ye kadar başka parçaya değmiyor |
| Alyan | 2 mm doğru; 2,5 ve 3 mm reddi doğru |
| Vidasız takoz çekme, takozsuz itme, sıkmadan bitirme | Üçü de doğru sebeple reddediliyor |
| Öneri ve tahmin | Takoz "öneri", perçin somun ölçüsü "tahmin", sıkma değeri "belli değil" diye yazılı |
| Uzun çizgi ve üç nokta | Etek ve kabuk dosyalarında ekrana çıkan sözlerde yok |

## Bakamadıklarım

- Tarayıcı: görüntü, etiket çakışması, fare ve klavye turu. Yalnız iki hazır ekran görüntüsüne bakıldı.
- Gerçek parça: bant basılmadı; perçin somun, plastiğin ezilmesi ve lastiğin çökmesi ölçülemez.
- Kabloların gerçek yolu CAD'de yok: Ö2'nin nerede olacağı ölçülemedi.
- Ö8'deki 33–34 mm ve Ö6'daki yarım tur benim önerim, denenmedi.
- Eski bölümlerin mantık ve tarayıcı sınamaları yeniden koşulmadı; verileri ve dünya sınaması koşuldu.
- Köşe ve dolgu bantlarının yolları ölçülmedi; kalıp yalnız kayıt uydurularak zorlandı.
