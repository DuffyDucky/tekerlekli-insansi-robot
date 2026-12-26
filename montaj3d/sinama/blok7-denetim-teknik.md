# Blok 7 teknik denetim: bölüm 8 (gövde braketleri ve omuzlar) ve bölüm 9 (boyun)

26 Aralık 2026. Bağımsız okuma: `src/bolumler/omuz*.js`, `boyun*.js`, `referans/omuz.md`, `referans/boyun.md`, rehber C1, D1a–D1, E1a–E2 (E3 bağlam için), CAD `parts.json` + ağ kesitleri, `tasarim/freecad/omuz/omuz_parcalar.py`, `kafa/kafa7_parcalar.py`, `kafa/kafa10_lib.py`, `eklem_sinirlari.json`, `maliyet.json`.
Sayfa tarayıcıda açılmadı; sözler kaynaktan okundu. Hiçbir kaynak dosya değiştirilmedi.

**Sonuç: 0 kritik, 9 önemli, 14 küçük.** Ana sıra, adetler, vida boyları, alyanlar, sağ/sol/ön/arka ve horn duruşları (omuzda artı, boyunda çarpı) kaynakla tutuyor. Önemli bulguların çoğu, sözün doğru ama gerçek işte eksik kalmasından.

## Bulgular

| No | Önem | Bölüm, iş | Sorun | Kanıt | Önerilen söz ya da düzeltme |
| --- | --- | --- | --- | --- | --- |
| Ö1 | önemli | 9 `mil` | Mil zor girerse ne yapılacağı söylenmiyor. Yukarıdan bastırmak alt rulmanı yuvasından aşağı iter (onu yalnız sıkı geçme tutuyor), kuvvet horn üstünden dönme servosunun miline de biner. | CAD: mil Ø40,0, rulman içi Ø40, boşluk 0. Alt rulman y 1354–1361, altı açık (Ø52 yuva, sonra Ø55 oda). Mil tabanı 1337,9 = horn üstü 1337,9. | u: "Elle, döndürerek girmeli. Zorlanırsa bastırma: alt rulmanı yerinden iter, servoya yük bindirir. Mili çıkar, hafifçe zımparala." |
| Ö2 | önemli | 9 `mdene`, `son` | "Yukarı çek: kıpırdamamalı" denemesi servonun çıkış milini çeker. Mili yukarı doğru tutan başka parça yok: omzu üst rulmana yalnız üstten oturuyor. `son` sözü "Traversten çatala kadar her şey bu çekmeye dayanır" sert çekmeye çağırıyor. | `kafa7_parcalar.py` boyun mili: rulmanların içinde düz Ø40, omuz (r 22) üst rulmanın üstünde. Yük yolu: 4 M3 → horn → M3×5 → servo mili. | "İki parmakla, hafifçe yukarı çek: boşluk olmamalı. Asılma: mili yukarı doğru yalnız servonun vidası tutar." `son` n: "Robotu ya da boynu çataldan kaldırma." |
| Ö3 | önemli | 9 `mdene` → `cat` | Mil denemede iki yana döndürülüyor, ama pencerenin yeniden arkaya getirileceği söylenmiyor. Çatal robotun sağına göre takılıyor; mil dönük kalırsa kafa servo ortasından 90° ya da 180° kaçık olur ve dışarıdan belli olmaz. | Çatal dört saplamaya dört yönde oturur (r 25, 90° ara); `YON_SOZ.cat` yalnız sağı soruyor. | `mdene` u sonuna: "Sonra pencereyi yine tam arkaya getir." `cat` u: "Önce bak: milin penceresi arkada mı?" |
| Ö4 | önemli | 8 `orta:sol`; 9 `port`, `tort` | Cihaz bir önceki servodan sonra Neutral'da kalmışsa düğmeye basmak kipi Auto'ya geçirir: mil bir uçtan öbürüne sürekli döner. Söz "düğmeye bas" diyor. Ayrıca cihaz Manuel kipte açılır: fiş takılınca mil, düğmenin durduğu yere hemen dönebilir. | [microcontrollerslab](https://microcontrollerslab.com/ccpm-servo-tester-pinout-modes-features-how-to-test-servo-motors/), [Robo India](https://roboindia.com/tutorials/servo-tester/) (arama özeti): sıra Manuel → Neutral → Auto. Modele göre değişebilir. | t: "“Neutral” ışığı yanana kadar düğmeye bas; zaten yanıyorsa basma." `fis`, `pfis`, `tfis` u: "Mil hemen dönebilir, parmağını uzak tut. Işık Neutral'dayken bir daha basma: servo kendi kendine gidip gelir." |
| Ö5 | önemli | 8 `horn:*`; 9 `phorn`, `thorn` | "Bir dişten az kaçıklığı yazılım düzeltir" yarım doğru. En yakın dişe takılan horn 7,2°'ye kadar kaçık kalabilir. Omuz (−45…135) ve dönme (±90) servonun 180°'sinin tamamını kullanıyor: yazılım açıyı düzeltir, kaybolan aralığı geri vermez. | 25 diş = 14,4°. Dört çeyrek dönüş denenirse adım 3,6°, hata en çok 1,8° (`referans/omuz.md` biliyor, sayfa söylemiyor). `eklem_sinirlari.json`. | "Tam denk gelmiyorsa hornu çıkar, çeyrek tur çevirip yeniden dene: dört duruştan en düzgününü seç. Kalan bir iki dereceyi yazılım düzeltir." |
| Ö6 | önemli | 8 `bolc` | Ölçü yolu gerçekte kapalı. Direk–travers köşe bağlantısı direğin iki yanında traversin altını kaplıyor; sayfadaki metre x 31, z 27,6'da, traversin (z 20'de biter) önünde duruyor. Ayrıca "üst kenar" belirsiz: dış bacak 10 mm alçak, ondan ölçen 105 yerine 115 okur ve braketi yanlış yere taşır. | CAD: köşe x 18–57, z ±18,85, y 1213–1252; travers z ±20. `omuz-dunya.js` satır 169. Braket kesiti: iç bacak üstü +50, dış bacak üstü +40. | t: "…braketin direğe bakan **yüksek** bacağının üst kenarına kadar ölç." u: "Gerçekte köşe bağlantının dışından, traversin altından ölç; üst kenarı gönyeyle metreye taşı." |
| Ö7 | önemli | 8 `horn:*`, `bitis`; 9 `phorn`, `thorn`, `bitis` | Alınan horn büyük olasılıkla çizimdeki parça değil. Liste "25T Servo Motor **Kolu**" ve notu "CAD disk tipi; Türkiye'de disk tipi bulunamadı" diyor. Sayfa bunu yalnız "delik düzeni yazmıyor" diye geçiyor; bölüm 9'un bitişinde hiç yok. | `maliyet.json` "Servo horn 25T alüminyum" notu; satıcı sayfasında biçim okunamadı. CAD: Ø25 disk, 4 × M3, r 8,5. | olc (iki bölüm): "Listedeki horn ‘kol’ diye satılıyor, çizim Ø25 mm, dört delikli disk istiyor (delikler ortadan 8,5 mm). Gelince ölç; uymuyorsa göbeği ve boyun milini basma." |
| Ö8 | önemli | 9 `tilt`, `tm4` | Eğme servosunun kablosu hiç anılmıyor. Servonun arkasıyla çatalın sol kolu arasında yalnız 0,5 mm var; sıkışan kablo ezilir. Dönme servosunda uyarı var, burada yok. | CAD: servo x −12,7, sol kol x −13,2 (`X_DUVAR`). Kablo yolu: çatal tabanındaki delik → milin içi (`kafa7_parcalar.py` YOL). | `tilt` u: "Kablosunu servonun altından al, sol kola sıkıştırma; sonra çatalın tabanındaki delikten milin içine inecek." |
| Ö9 | önemli | 9 `sap`, `somsik` | "Dibe değince dur: 5,5 mm girer" tutmuyor: delik 6,2 mm. Dibe vuran saplama 1 yerine yaklaşık 0,4 mm taşar, naylon halka tam kavramayabilir. Kontra somun sıkılırken saplamanın da dönüp dibe inebileceği söylenmiyor; altında yalnız 2,8 mm plastik var. | `ortak_lib.insert_hole`: 5,7 + 0,5; mil kesiti x 25: delik dibi 1379,8, flanş altı 1377,0. 1379,8 + 73 − 1452,4 ≈ 0,4. | `sap` u: "Ucun 67,5 mm'si dışarıda kalınca dur; dördü aynı boyda olsun." `somsik` u: "Saplama somunla dönüyorsa dur: üst uca iki somunu birbirine sıkıp onlardan tut." |
| k1 | küçük | 9 `cat` n | "Kafa bu çatalın iki kolu **arasında** eğilir" yanlış: kafanın yanakları çatalı **dıştan** sarar. | Rehber E3: "yanaklar eğme çatalının iki yanından geçer"; CAD sol yanak x −35,2…−24,2, sol kol −23,2…−13,2. | "Kafa bu çatalın iki kolunu dıştan sarar ve öne arkaya eğilir." |
| k2 | küçük | 9 `bitis` olc, `HALKA`; 8 `bas` | Halkanın içi 47 mm: dış bileziğin iç kenarından küçük, contanın üstüne taşar. | [SKF 61808-2RS1](https://www.skf.com/group/products/rolling-bearings/ball-bearings/angular-contact-ball-bearings/single-row-angular-contact-ball-bearings/productid-61808-2RS1): dış bilezik girintisi D2 ≈ 49,3 (arama özeti). CAD iç kenar 48,8. Alınan KWC ölçülmedi. | İçi 49,5, dışı 51,5 mm. "Contaya değmesin, yalnız çelik halkaya bassın." |
| k3 | küçük | 8 `bitis` olc | Bastırma halkası ilk bölüm 8'de gerekiyor, ama listede olmadığı yalnız bölüm 9'da yazıyor. | `maliyet.json`'da yok. | Aynı satırı bölüm 8'in bitişine de koy. |
| k4 | küçük | 8 `om:*`, `thaz` | Kovan sürülürken alttaki cıvata kendi ağırlığıyla aşağı sarkar; somunu traversin ucuna çarpabilir. | Hesap: hazır somunda baş 3,9–5,1 mm açıkta durmalı; altta yerçekimi tersine çeker. Gerçekte denenmedi. | `om:sag` u: "Alttaki cıvatanın başını parmağınla yukarı it, somunların uzun yanı kanala uzansın." |
| k5 | küçük | 8 `br:u` | T-somunun uzun yanının kanal boyunca durması söylenmiyor (boyunda söyleniyor). | Somun 19 × 10, ağız 10,2 mm. | "Somunların uzun yanını yukarı aşağı çevir, yoksa kanala girmez." |
| k6 | küçük | 9 `mm3` | Sıkmanın kendi tamamlandığı yazmıyor; bu dört vida bir adım sonra örtülüyor, gerçekte atlanabilir. | Öteki M3 işlerinde `HIZ25` var, burada yok. | "Burada sıkma kendi tamamlanır. Gerçekte dördünü de çapraz sık, sonra bir tur daha dolaş." |
| k7 | küçük | 9 `son` n | "Oynuyorsa … somunları yeniden sık" tek sebep sayıyor; oynama M6'lardan, milden ya da horn vidasından da gelebilir. | Zincir: M6 → M3×10 → mil–horn → saplama. | "Önce nerenin oynadığını bul: yuva traverste mi, mil yuvada mı, çatal milde mi?" |
| k8 | küçük | 8 `son`; 9 `son` | Robot takozun üstünde, tutulan yer 1,27–1,45 m yukarıda. Yukarı çekme ve sıkma sırasında robotu tutmak söylenmiyor. | Yükseklikler CAD; devrilme hesabı yapılmadı. | "Öbür elinle direği tut; robot takozda." |
| k9 | küçük | 8 `fis`; 9 `pfis` | Dört yeni alkalin pil boşta 6 V'u aşar (yaklaşık 6,4); cihazın üst sınırı 6 V. | [Robotistan](https://www.robotistan.com/servo-tester): 4,8–6 V. Pil gerilimi genel bilgi, ölçülmedi. | "Şarjlı (NiMH) dört pil kullan: yaklaşık 5 V verir." DS3235'in en düşük gerilimi satıcıdan sorulmalı. |
| k10 | küçük | referans/omuz.md | "stokta" sözü artık tutmayabilir: 26.12 okumasında sayfa "Out Of Stock" gösterdi. Fiyat 94,18 TL aynı. | Aynı sayfa; metin kırpık geldi. | Yeniden bak, tarihle yaz. |
| k11 | küçük | 8 `bitis` olc | Perçin pensesi alım görünümünden çıkarılmış ("biz ayarlarız"); sayfa anmıyor. Perçin somunda pay toplam 2 (M3 + M5): hurda sac denemesi yedeği bitirebilir. | `maliyet.json`: 16 adet, CAD 8 + 6; pense satırı v1, v2. | "Perçin pensesi alım listesinde yok: önceden bul. Deneme için iki fazla M5 perçin somun al." |
| k12 | küçük | 8 `per:0` n | "3 mm sacda açılan diş cıvatayı taşımaz" fazla kesin. | M5'in adımı 0,8: 3 mm'de yaklaşık 3,7 diş. | "…diş sök tak derken çabuk sıyrılır." |
| k13 | küçük | 9 `boy` | Rehber kontrolü "ortada ve **dik**"; dikliğe bakmak sayfada yok. | Rehber E1. | `bsik` o: "Boyun sabit. Ortada ve dik mi, bir daha bak." |
| k14 | küçük | 9 `boy` | Rehber somunlar için "A3'te bırakıldı" diyor, sayfa cıvatanın ucunda takıyor. Fark yalnız referansta; kullanan bunu görmüyor. | Rehber E1; `referans/boyun.md`. | `bhaz` n: "Rehber bu somunları önceden kanala bırakıyor; burada cıvatayla birlikte giriyor." |

## İş iş karşılaştırma

"Tamam": sıra, adet, ölçü, yön, alet ve ret sebebi kaynakla tutuyor.

| Bölüm 8 işleri | Sonuç |
| --- | --- |
| `per:0`, `mand`, `sik`, `per:kalan`, `perdene` | Tamam; k11, k12. Tezgâhta çakma sırası rehberde "doğrulanmadı" |
| `bhaz`, `br:u`, `bhaf`, `bolc`, `bit`, `bsik:u` | Ö6, k5; kalanı tamam |
| `br:k`, `br:o`, `bsik:sag`, `br:s`, `bsik:sol` | Tamam (3 × 2 = 6 cıvata, iki yanda da) |
| `sv`, `m4`, `m4sik` (sağ), `sv`, `m4` (sol) | Tamam |
| `rul`, `bas`, `kap`, `km3` (sağ), `kap`, `km3` (sol) | Tamam; k2, k3. Rulmanın kapakta olduğu doğru, rehberin sözü CAD'le çelişiyor ve sayfa bunu söylüyor |
| `fis`, `orta`, `horn`, `hv` (iki yan) | Ö4, Ö5, Ö7, k9 |
| `thaz`, `om`, `omsik` (iki yan), `son` | k4, k8; kalanı tamam |

| Bölüm 9 işleri | Sonuç |
| --- | --- |
| `pan`, `pm3`, `aru`, `abas`, `uru`, `ubas`, `ry`, `ry3`, `plk`, `bhaz` | Tamam; k2, k14 |
| `boy`, `bort`, `bsik` | Tamam; k13 |
| `pfis`, `port`, `phorn`, `phv` | Ö4, Ö5, Ö7, k9 |
| `mil`, `mm3`, `mdene` | Ö1, Ö2, Ö3, k6 |
| `sap`, `adp`, `cat`, `som`, `somsik` | Ö3, Ö9, k1 |
| `tilt`, `tm4`, `tm4sik`, `tfis`, `tort`, `thorn`, `son` | Ö2, Ö4, Ö5, Ö7, Ö8, k7, k8 |

"Olur" denip yanlış olan iş ya da reddedilip doğru olan bir hamle bulunmadı.

## Doğrulanan sayılar (CAD'den kendi hesabım)

- Braket boyu 91,9 / 95 / 95 / 122 mm; traversin altından üst kenara 800 / 670 / 512 / 105 mm (tam: 669,75 ve 512,25). Cıvatalar 15 ve 40, perçin somun 25 mm'de.
- M6×14 kanala 11 mm girer, dibe 2 mm kalır (kanal derinliği 12,95 alınınca; CAD 11,8 çiziyor, fark `duzeltme-iskelet.js`'te kayıtlı).
- Omuz: servo 20 mm kaçık, ters kapak 8 mm havada, ters yuva banttan 12 mm yukarıda (1312 / 1300), alttaki cıvatanın altı 141 mm.
- Sol yuva, sağın yarım tur dönmüşü: çizim z'ye göre simetrik, iki yan için aynı dosya basılabilir.
- **Omuz hornu artı:** çizimde (kol aşağıda) delikler 45°'de, yani çarpı. S1 aralığı −45…135°, ortası 45° önde; horn 45° döner, artı olur. Yanlış takılırsa 45° kayar.
- **Boyun hornları çarpı:** dönme ±90, eğme ±13, ortaları 0; çizimdeki çarpı duruş servo ortasıdır.
- Boyun: servo 20 mm kaçık, kulak farkı 8, plaka farkı 19, omuzlara 22'şer mm; alt rulman 18 mm derinde.
- Mil vidaları 40 mm, çatal gelince 102 mm derinde; 2,5 mm alyanın uzun kolu 56 mm. Eğme servosunun altında 17 mm kalır. Zincirin üç sebebi de doğru.
- Adaptör 58,9 mm (rehber metnindeki 62,8 eski), saplama 73 mm (77 eski); adaptör dört yönde aynı.
- Alyanlar: M3 2,5; M4 3; M6 5 mm. Bütün cıvatalarda sığıyor; milin içindekilere yalnız uzun kol. En kısa braketlerde (y 400) alyanın kısa ucu girer, uzun ucu girmez.
- Alımda yeterli: M6×14 40, M6×16 18, M6×20 2 (yedeksiz), M4×16 56, 6808 4, servo test cihazı ve pil yatağı yok.
- `node sinama/mantik-omuz.mjs` 571.750 / 0; `mantik-boyun.mjs` 419.771 / 0.

## Doğrulanamayanlar

- Servo test cihazının kip sırası ve açılış kipi (alınacak modele bağlı); dört pilin DS3235'i oynatmaya yettiği.
- 1,5 ms'in DS3235 ve MG996R'de tam 90° olduğu; DS3235'in gerilim aralığı, gövde ve kulak ölçüsü ("DS3218 ile aynı kabul"), kulağının plastik olduğu.
- Alınan hornun biçimi ve delikleri; horn vidasının boyu (rehber M3×5).
- Perçin somunun kavrama aralığı ve gerçek ölçüsü.
- Baskı parçalarda rulman ve mil geçmesi (çizimde boşluk 0); kuponla belirlenecek.
- Sol servonun kodda ters döneceği: `eklem_sinirlari.json` "tahmini" diyor.
- Kovanı dört hazır somunla traverse sürmek ve robotun takozda devrilmeye payı gerçekte denenmedi.
