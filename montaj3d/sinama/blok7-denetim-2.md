# Blok 7 ikinci bakış: bölüm 8 (omuz) ve bölüm 9 (boyun)

26 Aralık 2026. Bakılanlar: iki söz dökümü (72 işin t/u/n/o sözü, yanlış yön sebepleri, bitiş, terimler), `omuz.js` ve `boyun.js` içindeki ret sözleri, `arayuz.js`, 1280×720 kareler (72 işin 58'inden, "a" ve "b" karışık), CAD kutuları ve ağ kesitleri, rehber C1, D1a–D1, E1a–E2 (K2 bağlam için), `maliyet.json`.

Yapılmadı: tarayıcı, fare, mantık/dünya sınaması, gerçek parça. Web'e bakılmadı; ilk raporun web kaynakları yeniden okunmadı.

**Sonuç: 0 kritik, 6 önemli, 10 küçük yeni bulgu.** Önceki 24 önemlinin 16'sı düzeldi, 8'i kısmen, düzelmeyen yok. Yeni önemlilerin dördü (Y1, Y2, Y4, Y5) düzeltme sözlerinin kendisinden doğuyor, ikisi (Y3, Y6) iki denetçinin de kaçırdığı.

Kare adları: **o-08b** = `t-omuz-1280-08b.png`, **b-22a** = `t-boyun-1280-22a.png`.

## Yeni bulgular

Önerilen sözlerin hepsi harf ve cümle sınırına göre sayıldı, sığıyor.

| No | Önem | Yer | Sorun | Kanıt | Önerilen söz |
| --- | --- | --- | --- | --- | --- |
| Y1 | önemli | 9 `mdene` u, `cat` u | "Pencereyi yeniden tam arkaya getir" ve "Önce bak: milin penceresi arkada mı?" dışarıdan yapılamaz: mil inince pencere rulman yuvasının kapalı duvarının arkasında kalır. Yalnız milin içine yukarıdan bakınca görülür; adaptör takılınca o da yaklaşık 10 cm derinde. | CAD ağ kesiti: pencere y 1343–1353; rulman yuvasının arka duvarı y 1336–1372 boyunca kesintisiz (z −30…−27,5). b-17b'de pencere görünmüyor. | `mil` o: "Milin omzu üst rulmana oturdu, pencere arkada. Gerçekte flanşın arkasına kalemle ARKA yaz: pencere artık dışarıdan görünmez." `mdene` u: "Gerçekte fişi çıkar, mili yavaşça iki yana döndür: sürtmemeli. Sonra flanştaki ARKA yazısını yeniden tam arkaya getir." `cat` u: "Önce bak: flanştaki ARKA yazısı arkada mı? Çevirmek için R ya da Çevir düğmesi." |
| Y2 | önemli | 8 `bolc` u; `br:k`, `br:o`, `bsik:sag`, `br:s` | "Köşe bağlantının dışından ölç" yalnız ilk brakette olur. Alttaki üç brakette (512, 670, 800) metrenin yolunu az önce takılan uzun braket keser. Söz sahneyle de tutmuyor: sahnede metre direğin ön yüzünün önünden iniyor, traversin altına dayanmıyor. | CAD: köşe x 18–57; uzun braket x 20–142, z ±15; traversin altı z ±20, yanda yalnız 5 mm kalır. Direğin ve traversin ön yüzü aynı düzlemde (z 20), önünde bu aşamada parça yok. `omuz-dunya.js` 169: metre x 31, z 27,6. o-08b. | `bolc` u: "Hedef 105 mm: metreyi direğin ön yüzüne yasla, sıfırını traversin alt kenarına getir. Gerçekte braketin üst kenarını gönyeyle öne taşı." `br:k` u: "Yeri 800 mm: gerçekte yine direğin ön yüzünden ölç, üstteki braket yolu kapatmaz. Hafif sıkıp ölçmek burada kendi tamamlanıyor." Parça açıklaması "Ucu traversin altına dayanır" da değişmeli. |
| Y3 | önemli | 9 `phv`, `mm3`, `somsik` | Sıkarken mili tutmak söylenmiyor: sıkma kuvveti servonun dişlilerine biner. Omuzda "öbür elinle hornu tut" var, boyunda üç işte de yok. Bitiş ise "servoların dişlileri ince, zorla çevirme" diyor. | Üç işin t/u/n sözü. Horn boyunda deliğin yaklaşık 34 mm içinde (y 1337,9; ağız 1372), parmakla tutulmaz. MG996R'nin gücü (yaklaşık 9 kg·cm) M3 sıkma kuvvetiyle aynı mertebede: genel bilgi, ölçülmedi. | `phv` u: "Şimdi iyi sık: mil gelince üstü kapanır. Gerçekte hornun bir deliğine uzun bir M3 vida tak, sıkarken ondan tut." (hornun deliği dişliyse; gelince bakılmalı) `mm3` n: "Servonun dönüşü kafaya bu dört vidadan geçer. Gerçekte önce dördünü gevşek tak, sonra çapraz sık. Sıkarken öbür elinle milin flanşını tut: yük servonun dişlilerine binmesin." `somsik` u: "Öbür elinle adaptörü tut, yük servoya binmesin. Uçlar somundan 1 mm taşmalı, fazla sıkma: plastik ezilir." |
| Y4 | önemli | 9 `som`, `somsik` | "Başka cıvatada alıştır" doğru bir yol, ama geç söyleniyor: dört somun bir önceki işte takılmış oluyor. Ayrıca somunu geri çıkarırken saplama da onunla dönüp yukarı gelebilir; söz bunu söylemiyor. Az dişle kalan saplama eğme servosunun altında görünmez. | Saplama yalnız elle vidalı (`sap`), mavi halkalı somun dişi sıkar. CAD: saplama ucu y 1453,4, çatal tabanının üstü 1447,9: doğru taşma 5,5 mm. Birlikte dönme olasılığı yargım, denenmedi. | `som` u: "Gerçekte somunları önce başka bir M3 cıvatada bir kez çevirip alıştır. Mavi halka dişe gelince zorlaşır: elle dönebildiği kadar." `somsik` n: "Eğme servosu gelince lokma sığmaz: şimdi sık. Saplama birlikte dönüyorsa dur, somunu çıkar. Saplama da gevşemiş olabilir: çatalın tabanından yine 5,5 mm taşana kadar elle çevir, sonra yeniden dene." |
| Y5 | önemli | 8 `horn:sag` o, `horn:sol`; 9 `phorn` o, `thorn`; iki bitiş | Dört çeyrek duruş yalnız iş bitince çıkan kısa bildirimde var. Sol omuz, eğme hornu ve iki bitiş listesi anmıyor. "Dört çeyrek duruşu da dene" acemiye ne yapacağını söylemiyor (hornu çıkarıp çevireceği yazmıyor). | Söz dökümü; `arayuz.js` `mesaj` süresi varsayılan 5,2 sn (kareler: o-25b'de belirirken, o-26a'da duruyor). Hesap doğru: 25 dişte çeyrek tur 6,25 diş, adım 3,6°, hata en çok 1,8°. | `horn:sag` o: "Delikler artı gibi. Gerçekte tam düz değilse hornu çıkar, çeyrek tur çevirip yeniden geçir: dört denemenin en düzgününü seç, kalanı yazılım düzeltir." `horn:sol` n: "Kural sağdakiyle aynı: servo ortada, delikler artı gibi. Yine çeyrek tur çevirerek en düzgün duruşu ara. Sol servo kod tarafında ters döner, hornun duruşu değişmez." `thorn` o: "Delikler çarpı gibi. Gerçekte burada da dört çeyrek duruştan en düzgününü seç. Hornun vidası yok: çekersen yerinden çıkar." İki `bitis` sırasına da ekle. |
| Y6 | önemli | 8 `fis`, iki `bitis` olc | Pil yatağının cihaza nasıl bağlanacağı hiç yazmıyor. Sahnede hazır bağlı geliyor; gerçekte kullanan bağlayacak. Artı ile eksi ters olursa cihaz ve servo bozulabilir. | Sözlerde yalnız servo fişinin yönü var; o-23a'da pil kablosu takılı. Pil yatağı alım listesinde yok. Cihazın giriş uçları modele göre değişir, görülmedi. | Bitiş olc'a yeni satır: "Pil yatağını cihazın giriş uçlarına bağla: kırmızı tel “+”, siyah tel “−”. Servoyu takmadan önce iki kez bak, ters bağlarsan bozulur." |
| Y7 | küçük | 8 `per:0`, `mand` | Delikte duran somuna pense vidalanırken somun da döner. Üreticinin sırası ters: önce pensenin ucuna vidala, sonra deliğe sok. `referans/omuz.md` bunu yazıyor, sayfa söylemiyor. | `referans/omuz.md`, "Perçin somun: mandrele vidala, deliğe sok". | `mand` u: "Uç, somunun dibinden biraz çıkana kadar çevir. Gerçekte somun delikte döner: önce pensenin ucuna vidala, sonra deliğe sok." |
| Y8 | küçük | 8 `sik` t, bitiş | "Kollarını sonuna kadar kapat" bazı penselerde fazla sıkar ve dişi sıyırır. Emin değilim: penseye bağlı, pense seçilmedi. | Genel bilgi; kaynak aranmadı. | `sik` u: "Flanş saca tam değsin, pense yatmasın. Gerçekte kollar sertleşince dur: zorlarsan dişi sıyırır." |
| Y9 | küçük | 9 `ubas` → `mil` | Mil büyük olasılıkla ilk seferde sıkı gelir (boşluk 0). Bunu robotun üstünde, horn ve servo takılıyken öğrenmek geç: zımparadan sonra tozu da rulmana gider. | CAD: mil Ø40, rulman içi Ø40. | `ubas` o: "İki rulman da yerinde, elle serbest dönüyor. Gerçekte boyun milini burada bir kez dene: zımpara gerekirse tezgâhta yap." |
| Y10 | küçük | 8 `orta:sol` t; 9 `tort` t | "Cihazın düğmesine bas" kaç kez, neye kadar demiyor; `orta:sag` ve `port` diyor. Cihaz arada kapandıysa kip baştan başlar. | Söz dökümü. | `orta:sol` t: "Sol servoyu da ortala: “Neutral” ışığı yanana kadar düğmeye bas." |
| Y11 | küçük | 8 `orta:sag` u, n | u "sonraki kipte servo durmadan gidip gelir" diyor, n "kiplerin sırası cihaza göre değişir". İkisi birlikte kesin değil. | Söz dökümü. | u'da "sonraki kipte servo … gidip gelir" yerine "başka kipte servo … gidip gelebilir". |
| Y12 | küçük | 8 `fis`, 9 `pfis`, `tfis` u | "Koyu tel" belirsiz: MG996R'de kahverengi, kırmızı, turuncu üç tel var. | Genel bilgi; sahnedeki tel renkleri de öyle (o-23a). | "Kahverengi ya da siyah tel “−” yazan uca gelir. Mil hemen dönebilir, parmağını uzak tut: cihaz robotun aküsünden değil, kendi pilinden beslenir." |
| Y13 | küçük | `omuz-dunya.js` 41 | Bölüm 8'deki halka modelinin içi hâlâ 47 mm; söz ve bölüm 9'un modeli 49,5 diyor. Gözle fark edilmez. | `M.halka(47, 51.5, …)`; `boyun-dunya.js` 35 `HALKA.ic` kullanıyor. | Aynı `HALKA` sabitini kullan. |
| Y14 | küçük | iki bitiş olc, halka satırı | 51,5 / 49,5 mm doğru, ama duvar 1 mm kalır. Boydan boya boru basılırsa mengenede ezilebilir; "basan ağzının" sözü bunu açıkça söylemiyor. | (51,5 − 49,5) / 2 = 1 mm. Dayanım hesaplanmadı. | "…Yalnız ağzını oy, gerisi dolu kalsın. Contaya değmesin, yalnız çelik halkaya bassın." |
| Y15 | küçük | `omuz.js`, `omuz-bolum.js` | İş sözünden kalkan "çak" ret sözlerinde ve bitişte duruyor (6 yerde): "Kalan yedi somunu çak", "önce hurda sacda bir tane çak". Acemi çekiç anlar. | `per:kalan` ve `perdene` engelleri, `SIMDI`, `takiliSoz` (2), `BOS.m518`, bitiş olc. | Hepsinde "sık". |
| Y16 | küçük | 8 terimler | Yeni eklenen "gönye" altı çizili değil. Boyunda "kabuk" geçiyor (`bort` n, `boy` reddi), sözlüğünde yok. | `TERIM` listeleri; o-08a. | gönye: "İki kenarı dik açılı ölçü aleti." kabuk: bölüm 8'deki tanım. |

## Yeni sözlerin denetimi

| Söz | Sonuç |
| --- | --- |
| Horn, dört çeyrek duruş | Sayı doğru; yeri ve anlatımı eksik (Y5). Omuzda artı, boyunda çarpı: CAD'deki göbek, mil ve yanak vidalarıyla tutuyor |
| Halka 51,5 / 49,5 mm, en az 20 mm | Doğru: 52'lik deliğe girer, 18 mm derine yeter; iki bölümde aynı (Y13, Y14) |
| Saplama üstte 67,5 mm | Doğru: 73 − 5,5; adaptör 58,9 + taban 3 + pul 0,5 + somun 4 = 66,4, taşma yaklaşık 1 mm. "Yetecek diş kalmaz" biraz sert: dibe vurursa yaklaşık 0,4 mm taşar |
| Kontra somunu alıştırma | Yol doğru, yeri yanlış (Y4) |
| "Neutral" | `orta:sag` ve `port` doğru; Y10, Y11 |
| "−" ucu | Sahnede etiket var, sözle tutuyor (o-23a, b-13a, b-28a); Y12 |
| Metrenin yolu | İlk brakette olur, ötekilerde olmaz (Y2) |
| Milin denenmesi, pencere | Çekme ve döndürme sözü doğru; pencere görünmez (Y1) |
| Alttaki cıvatayı yukarı itme (`om:sag` n) | Doğru yön: cıvata sarkınca somun kanalın ağzına iner |
| Şarjlı pil | Bitişte doğru. DS3235'in en düşük gerilimi hâlâ satıcıya sorulmalı |

- **Dil:** belirgin yazım yanlışı yok. Harf ve cümle sınırını aşan söz yok (betikle sayıldı).
- **Çelişki:** iki bölüm ve bitişler arasında Y3 ve Y11 dışında çelişki bulmadım. Rulman direnci, horn duruşu, fişin çıkarılması, sıra ve adetler birbirini tutuyor.
- **Terim çizimi:** büyük harfli terimler (Mil, Rulman, Servo, Flanş) ve uyarı satırı karelerde çizili. Üstüne gelince açılan kutuyu görmedim.

## Önceki bulguların durumu

### Önemliler (24)

| No | Durum | Kanıt |
| --- | --- | --- |
| Ö1 mil zor girerse | düzeldi | `mil` u "zorlanırsa bastırma", n alt rulmanı ve zımparayı söylüyor |
| Ö2 mili çekme | düzeldi | `mdene` t "iki parmakla… hafifçe", n "asılma"; `son` n "çataldan tutup kaldırma" |
| Ö3 pencerenin geri gelmesi | kısmen | Söz eklendi, ama pencere görünmüyor (Y1) |
| Ö4 test cihazının kipleri | düzeldi | `orta:sag`, `port`, `orta:sol`, `tort` ve fiş uyarıları; kalan Y10, Y11 |
| Ö5 horn dişi | kısmen | Yalnız iki hornun bildiriminde (Y5) |
| Ö6 metrenin yolu | kısmen | Yüksek bacak ve gönye eklendi; alt üç brakette yol kapalı (Y2) |
| Ö7 horn "kol" diye satılıyor | düzeldi | İki bitiş listesinde de var |
| Ö8 eğme servosunun kablosu | düzeldi | `tilt` u ve n |
| Ö9 saplama | kısmen | 67,5 mm doğru; birlikte dönme çözümü geç ve eksik (Y4) |
| 1 braket boy etiketi | düzeldi | o-06a, o-11a, o-14a: yalnız tutulacak braketin boyu yazıyor |
| 2 somunu anahtarla tut | düzeldi | `m4sik:sag` ve `tm4sik` "Gerçekte" diye başlıyor |
| 3 fişin eksi ucu | düzeldi | o-23a, b-13a, b-28a: "−" etiketi |
| 4 "Neutral" etiketi | kısmen | Etiket doğru satırda (o-24a). Boyunda cihaz küçük, bildirim üstünü örtüyor (b-14b, b-29b) |
| 5 artı mı, çarpı mı | düzeldi | Köşe penceresi hornu ve duruşunu gösteriyor (o-25a, b-15a, b-30a); neden yeniden yazılmış |
| 6 fişin çıkarılması | düzeldi | `hv:sag`, `hv:sol`, `mdene`, `son` bildirimleri |
| 7 sağ kutuyu sıkma | düzeldi | `omsik:sag` t ve u; "alyanın uzun kolu" |
| 8 rulman yuvasının önü | kısmen | Uzak kulak ve uzak delik etiketleri görünüyor; soru "öne" diyor, karede ÖN yazısı yok (b-06a) |
| 9 ön ve arka yazıları | düzeldi | b-10a, b-25a: ÖN ve ARKA var |
| 10 22 mm etiketi | düzeldi | b-11a 30 / 14, b-11b 27 / 17 |
| 11 milin penceresi | düzeldi | b-17a: "Boyun mili arkadan" köşe penceresi. Takılınca görünmemesi gerçekte de öyle (Y1) |
| 12 ipucu vermeyen nedenler | düzeldi | `plk`, `cat`, `thorn` n |
| 13 çatal küçük | kısmen | "servo plakası" etiketi var; çatal hâlâ küçük, altını bildirim örtüyor (b-22a) |
| 14 rulmanın direnci | düzeldi | `bas` u "direnmesi normal", `abas` u "parmakla giriyorsa dur" |
| 15 sözlük | kısmen | Rulman, mil, kulak, kabuk, mengene eklendi, uyarı satırı çiziliyor. "Yuva", "milin omzu", "pirinç somun" yok; Y16 |

### Küçükler

| Durum | Bulgular |
| --- | --- |
| düzeldi (teknik) | k1, k2, k3, k4, k5, k6, k7, k8, k9, k11, k12, k13, k14 (k2'nin modeli için Y13) |
| düzeldi (acemi) | 16, 19, 21, 23, 26, 27, 28, 29, 31, 32, 33, 34 (2,5 mm alyan tepside: yeşil saplı, o-18a) |
| kısmen | 18 (Y15), 22 (`m4:sag` bildirimi düzeldi; ilk halka hâlâ milin yanında o-17a, "cep" etiketi yok b-26a), 25 (bildirim kutunun altına indi, "servo" etiketi hâlâ yazının dibinde o-35a), 30 (masada köşe penceresi var, takılınca yok b-15b), 35 ("bizim önerimiz" `pfis` n'de duruyor) |
| bırakılmış | k10 (`referans/omuz.md` 37. satır hâlâ "25.12.2026, stokta"), 17 (arka plan, o-00a, o-02a), 20 (halkaların yanında ölçü yok, o-06a, o-11a), 24 (çember iki kutunun arasında, o-34b), 36 (küçük parçalar, b-20a, b-23a, b-24a) |

Bırakılanların hiçbiri gerçek montajda yanlış iş yaptırmaz; dördü görüntü, biri kaynak notu.

## Emin olmadıklarım

- Hornun deliklerinin dişli olup olmadığı (Y3'teki `phv` önerisi buna bağlı).
- Saplamanın gerçekte somunla birlikte dönüp dönmeyeceği (Y4) ve MG996R'nin sıkma kuvvetine dayanıp dayanmayacağı (Y3).
- Pensenin fazla sıkıp sıkmayacağı (Y8), test cihazının giriş uçlarının düzeni (Y6).
- Kafanın kabloları boyun kapandıktan sonra pencereden kapalı odaya geçecek. Rehber K2 bunun için ayrı bir deneme parçası istiyor; mil takılmadan önce kılavuz ip geçirmek işe yarayabilir, denenmedi.
