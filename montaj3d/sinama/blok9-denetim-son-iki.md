# Blok 9 denetimi: arka dolgu, arka sol ve ana anahtar (28.12.2026)

**Karar: ölçüler ve durum makinesi sağlam, kritik bulgu yok. Ama anahtarın sözleri düzeltilmeden yayına alınmasın (Ö1–Ö7).** Kablo eşlemesi doğru: G03 GİRİŞ'te, G04 ile G07 ÇIKIŞ'ta. Eksikler şurada: ilk şarj telinin bant kapanınca erişilemez kalması, 0 V ve şase ölçümünün yazılmaması, saplamaların adının kutuda kalması.

Satırlar `montaj3d/` altına göre; kısa yazılan dosyalar `src/bolumler/` içinde. **[ölçüm]** kendi ölçtüğüm ya da çalıştırdığım, **[okuma]** okuyarak bulduğum, **[hesap]** kayıttaki sayılardan. Ölçüm için ağ dosyalarını okuyan ayrı bir Python betiği yazdım; projenin çarpışma kodunu kullanmadım. Tarayıcı açmadım, proje kaynağını değiştirmedim. Tarayıcı koşusunda zaten çıkan üç kalan (ön solun ve arka solun takoz sözü, sökerken tel ucunun az görünmesi) burada yok.

## Bulgular

### Kritik

Yok. Gerilim verilmesini bitiş kartı zaten durduruyor: örtü kararı ve yeniden ölçüm olmadan akü fişi takılmıyor.

### Önemli

| # | Dosya:satır | Ne yanlış | Kanıt | Öneri |
|---|---|---|---|---|
| Ö1 | `etek.js:165` (neden), `:160` (sonuç), `:162` | Şarj teli G06 için "daha bantlıysa öyle kalsın, ilk şarjda bağlanır" deniyor. Ama yeri GİRİŞ saplaması ve bant kapanınca oraya el girmiyor. Sözü dinleyen, ilk şarj günü arka solu sökmek zorunda kalır, bunu da önceden bilmez. Bağlı G06'nın sökülmesi de `sok:al` sonucunda sayılmıyor | [okuma] Aynı dosya, satır 162: "Bant kapanınca saplamalara el girmez". `referans/kabuk-etek.md:292` de aynısını söylüyor. Kablaj 8 bitiş listesi: ilk şarjda halka "GİRİŞ'te kalın halkanın üstüne" | `gir:al` neden: "Ana sigortadan gelen akım anahtara buradan girer. Şarjın teli G06 daha bantlıysa bil: bant kapanınca GİRİŞ'e el girmez, ilk şarj günü bu bandı sökmen gerekir. Bağlanmışsa şimdi G03'ün üstüne, GİRİŞ'e döner." `sok:al` sonucu: "G04'ün yerine 400 mm'lik yenisini taktım. G03, G07 ve bağlıysa G06 da söküldü: uçları sigorta kutusunun üstünde, anahtar masada." İlk şarjı bu banttan önce yapmak daha kolay; karar proje sahibinin |
| Ö2 | `etek.js:160` | Saplamaya dokunmadan önce ölçüm istenmiyor, kapağın açılması da yazmıyor. Bu bölüm ilk enerjiden sonra yapılıyor, yani GİRİŞ daha önce canlıydı | [okuma] Kablaj 8, ilk şarj listesi: "Anahtar kutusunun kapağını aç. DC 20'de GİRİŞ ile Y3'ü ölç: 0 olmalı." Aynı dersin "ölü" tanımı: "Ölçmeden ölü sayma." `sok:al` yalnız fişi, kolu ve şarj kablosunu sayıyor | Uyarı: "Önce enerji: anahtar OFF, şarj kablosu çıkık, akü fişi ayrı. Kapağı aç, DC 20'de GİRİŞ ile yıldız barasını (Y3) ölç: 0 okumadan saplamaya dokunma." Şimdiki ikinci cümle ("Akü takılıyken GİRİŞ…") nedene taşınabilir |
| Ö3 | `etek.js:273`, `:164` | Yeniden ölçme listesi yalnız OFF/ON'a bakıyor, şaseye kaçağı sormuyor. Oysa saplamanın ucu metal bir cıvata başının 0,5 mm üstünde. Değerse OFF/ON ölçümü yine doğru çıkar, hata gizli kalır. `it:al:2` de bunu yalnız takılma diye anlatıyor | [ölçüm] Zarfın altı y 186,0, M5×12 başının üstü y 185,5. [okuma] Kablaj 8 ölçüm listesinde bu satır var: "Kol ON: F1 girişi ile Y3, F1 girişi ile şase: ses yok". Cıvatanın şaseye iletken bağlı olup olmadığına bakmadım | Bitiş listesine yeni satır: "Arka sol kapandıktan sonra, akü fişi ayrıyken anahtarı ON yap: sigorta kutusunun girişi ile şase arasında ölçü aleti susmalı. Öterse saplama alttaki cıvataya değiyor olabilir, akü fişini takma. Sonra OFF'a çevir." |
| Ö4 | `etek.js:160`, `:161`, `:165` | "GİRİŞ saplaması" gerçek anahtarda bulunamaz. Adlar anahtarda değil, geçici kutuda yazılı; anahtar kutudan çıkınca yazı geride kalıyor | [okuma] Kablaj 8, `olc-anahtar`: "Anahtarın üstünde giriş, çıkış yazmaz. İki saplama aynıdır, adını biz koyup kutuya yazarız." Etek bölümünde adı anahtara geçiren cümle yok | `sok:al` nedenine: "Adlar kutuda yazılı: anahtarı çıkarmadan GİRİŞ ve ÇIKIŞ'ı saplamaların yanına da yaz." Saplamalar eş olduğu için yer değişmesi tehlike değil; önemli olan G03 ile G04'ün ayrı saplamada olması |
| Ö5 | `etek.js:165` | "Elin aralıktan ve alttan girer" sözünün alttan kısmı yanlış yönlendiriyor: bant 90 mm açıkken anahtarın tam altında arka sol teker var, eteğin altında da yalnız 35 mm | [ölçüm] Açıkta anahtarın zarfı x −236 ile −178, z −229 ile −171. Teker x −245 ile −187, z −247,5 ile −122,5, üstü y 125. Arkadaki aralık x −128 ile −50, yani 78 mm; anahtarın ekseni aralığın kenarından 79 mm içeride | Uyarı: "Anahtarın kendi somunuyla sık, sonra teli çekip dene. Elin arkadaki 78 mm'lik aralıktan girer, alttan teker kapatıyor; sığıp sığmadığı ölçülmedi." |
| Ö6 | `etek.js:163`, `etek-olcu.js:92` | "G03 ile G07 bandın en çok 103 mm açık durmasına yetiyor" kesin söyleniyor. Tel boyları tahmin, 103 parça merkezleri arasından hesap. Kayıttaki öbür uzaklıkla sayı 97. G06 bağlıysa onun payı da 101 | [hesap] `etek-yollar.json`: 450 − 347 = 103. `kablolar.json` G07: 450 − 353 = 97; G06: 400 − 299 = 101 (ucu CAD'de yok, vekil nokta). 90 mm açıkta kalan pay 7 ile 13 mm | Neden: "Yolu iki parça: önce düz gelir, son 90 mm'de durur. Teller orada bağlanır. Tahmin boylarla G03 ile G07 buna az payla yetiyor: tel gergin gelirse çekme, bandı biraz içeri al." Sayı kalacaksa 97 yazılsın |
| Ö7 | `etek.js:164` | Yeni G04 bant kapanınca yaklaşık 24 cm fazla geliyor, G03 ile G07 de 10 cm dolayında. Fazlalığın nereye konacağı yazmıyor. Güç katının kenarından sarkan tel arka sol tekere değebilir | [hesap] 400 − 159 = 241 mm (`etek-yollar.json` dik yol). [ölçüm] Panelin kenarı x −135, tekerin iç yüzü x −187; teker panelin altında, yanında | `it:al:2` neden: "Bu köşede esnetmek gerekmez. Fazla teli önce güç katının üstüne topla: sarkarsa yandaki tekere sürtünür. Bandın bir kenarı orta solun, öbürü arka dolgunun üstüne biner." |
| Ö8 | `sinama/mantik-etek.mjs:117`, `sinama/dunya-bolum.mjs` | Elektrik sözünü ya da ekrandaki GİRİŞ / ÇIKIŞ yazısını ters çeviren sekiz bozma kaçıyor | [ölçüm] Aşağıda "Sınama boşluğu" | Aşağıda |

### Küçük

| # | Dosya:satır | Ne yanlış | Kanıt | Öneri |
|---|---|---|---|---|
| k1 | `etek.js:72`, `:73` | Kart 8 / 8'i her iş bitince değil, arka solun braket vidası sıkılınca gösteriyor. Orta solun yeniden sıkılması ve takoz o sırada bekliyor. "Bitti" yazısı doğru, yalnız sonda | [ölçüm] Ulaşılan 19 durumun 3'ünde kart 8 / 8, `tamam` hayır. Sınama da bunu bekliyor (`tam:ol` → 8) | Bilinçliyse kalsın. Değilse sayıyı `bitenBant` ile say |
| k2 | `etek.js:164` | "0,5 mm kalıyor" kesin. Bitiş kartı aynı sayıya doğru olarak "Hesapta en kötü" diyor | [ölçüm] Sayı doğru, ama satıcı ölçüsü ve çizimden | "hesapta en kötü 0,5 mm kalıyor" |
| k3 | `etek.js:161` | Anahtarın nasıl sabitleneceği bilinmiyor, ama tutturmadan devam etme denmiyor. Gevşek anahtar kol çevrilince döner, telleri burar | [okuma] Uyarı yalnız "paketinden çıkan parçalara bak" diyor | "Nasıl sabitleneceği kayıtta yok: paketinden çıkan parçalara bak, oynuyorsa banda devam etme." |
| k4 | `etek.js:165`, `:166` | Somunun ne kadar sıkılacağı yok. Kablaj 8 ölçüyü veriyor | [okuma] Kablaj 8: "halka elle dönmüyorsa yeter. Saplama somunla dönmeye başlarsa hemen dur." | `cik:al` nedenine: "Halka elle dönmüyorsa yeter; saplama somunla dönerse dur." |
| k5 | `etek.js:276` | "Önce arka solu çıkar, ama çekme" cümlesi ne yapılacağını söylemiyor | [okuma] | "Sökerken önce arka solu çıkar: en çok 90 mm aç, telleri sök, sonra çek." (Ö6'daki pay notuyla) |

## Kendi ölçümlerim

| Ne | Ölçtüğüm | Sayfada | Sonuç |
|---|---|---|---|
| Arka dolgu, arkadan | 150 mm serbest | düz it | doğru |
| Arka dolgu, sağdan | 306 mm'de arka sağ | 306 | doğru |
| Arka dolgu, soldan | 227 çarpar, 228 boş; orta sol | 228 | doğru |
| Arka dolgu baş aşağı | 17 çarpar, 18 boş; arka sağ | 18 | doğru |
| Arka sol önce takılırsa dolgu | 8 çarpar, 9 boş | 9 | doğru |
| Arka sol, soldan | 150 mm serbest | düz it | doğru |
| Arka sol, yukarıdan ve arkadan | ikisinde de 8 çarpar, 9 boş; perçin somun | 9 | doğru |
| Arka sol, arkadan ilk değme | 60 mm, arka dolgu | 60 | doğru |
| Kenar delikleri | yarıçap 1,7; komşunun pirinç somunuyla aralık 1,3 ile 1,5 mm | eşler aynı | doğru, 9'u da |
| Arka dolgunun boş delikleri | yarıçap 2,0, dip 6,2 mm | 5, 6, 7 boş | doğru |
| Takozların yeri ve çekildiği yol | üçünde de parça yok, uzun hâliyle | boş | doğru |
| Anahtarın deliği | yarıçap 15, plaka 3 mm | 30 mm | doğru |
| Saplama ile cıvata başı | 186,0 − 185,5 = 0,5 mm | 0,5 | doğru |

Süpürme adımı 5 mm, eşiklerde 1 mm, pay 0,05 mm. Takılmış bandın kendi vidaları ve pirinç somunları çarpma sayılmadı.

## Durum makinesi

- [ölçüm] Arka dolgunun seçilmesinden sona kadar 19 durum var. Denenen her nesne, hedef ve duruşla çıkmaz yok; önerilen iş hiçbir durumda reddedilmiyor; her durum kaydedilip aynen yükleniyor.
- [ölçüm] Sıra dışı kabul edilen yalnız iki hareket var, ikisi de zararsız: kenar vidalarını 1 numaradan önce elle takmak ve takozu orta sol yeniden sıkılmadan çekmek. Erken takoz çekme, telsiz kapatma ve yarım telle kapatma reddediliyor.
- [ölçüm] Kaydın tek alanı bozularak 1273 deneme: 1200'ü onarıldı, 73'ü olduğu gibi kabul edildi, hiçbiri çökmedi ve hepsi sona vardı. Kabul edilenlerden 43'ü olağan yolda oluşmayan ama zararsız durumlar.

## Sınama boşluğu

Geçici kopyada 14 bozma denendi: 5'i yakalandı, 9'u kaçtı. Bozulmamış kopya iki takımdan da geçti. Söz bozmaları yalnız `mantik-etek.mjs`, ekran bozmaları yalnız `dunya-bolum.mjs` ile koşuldu; takoz bozması ikisiyle de.

| Kaçan bozma | Yer | Kapatacak denetim |
|---|---|---|
| Yeni G04 "daha ince bir telden" (en tehlikelisi: 30 A ince telden geçer) | `etek.js:160` | `sok:al`: `/Aynı kalınlıkta/` |
| Bağlı G06 "ÇIKIŞ'a döner" | `etek.js:165` | `gir:al`: `/G06.*GİRİŞ/`, aynı sözde ÇIKIŞ geçmesin |
| Sonuç: "G04 ile G07 GİRİŞ'te" | `etek.js:166` | `cik:al`: `/^G04 ile G07 ÇIKIŞ’ta/` |
| "G03 ile G04 … yetiyor" | `etek.js:163` | `it:al`: `/G03 ile G07/` |
| Dokununca söylenen söz: G04 "GİRİŞ saplamasına girer" | `etek.js:193` | Üç telde de sözdeki ad `GTEL[k].sp` ile aynı olsun |
| Parça adı: G03 "ÇIKIŞ'ına" | `etek.js:264` | Aynısı |
| Tel takarken ekranda GİRİŞ ile ÇIKIŞ yer değiştirmiş | `etek-bolum.js:58` | Yazıyı `sapYeri(1)` = GİRİŞ kuralıyla ölçü dosyasından üret, dünya sınaması oradan okusun |
| Geçici kutuda GİRİŞ yazısı ÇIKIŞ'ın üstünde | `etek-bolum.js:55` | Aynısı |
| Arka solun arka takozu 90 yerine 40 mm uzun | `etek-olcu.js:66` | `ek` değeri `ACIK_AL`'den küçük olmasın. Etkisi küçük: bant açıkta yine de takozun 52 mm'sine basıyor |

Yakalananlar: yeniden ölçme sözü ters, örtü uyarısı silinmiş, sıradaki iş sözünde G03 ÇIKIŞ'a, somunlar ters görünüyor, G07 kalın halkanın altında.

## Doğru bulduklarım

- G03, G04, G07'nin uçları `kablolar.json` ve kablaj 8 ile aynı. Üç yanlış bağlama sözü de elektrik olarak doğru; kalın halka altta, ince üstte.
- Yeniden ölçme sözü (ana sigorta yuvası ile sigorta kutusu, OFF susar, ON öter) kablaj 8'deki satırla aynı.
- G04'ün kısalığı ve 400 mm önerisi hesapla tutuyor: 90 mm açıkta 249 mm, 150 mm açıkta 309 mm dik yol gerekiyor.
- Örtünün kararsız olduğu hem iş sonunda hem bitiş kartında, "akü fişini takma" ile söyleniyor.
- On altı işin karelerinde (pano ve sekiz büyük kare) sözde geçen parça ekranda görünüyor; yukarıda dışarıda bıraktığım tel ucu ayrı.

## Bakamadıklarım

- Bölümün tarayıcıdaki davranışı: fare, geri al düğmesi, sayfa yenileme. Durum makinesini yalnız node ile denedim.
- Gerçek parça, elin ve somun anahtarının sığması, telin bükülmesi, plastiğin esnemesi.
- G06'nın gerçek boyu ve yolu: şarj girişinin yeri CAD'de yok.
- Kablaj 17 (ilk enerji) daha yazılmamış; bu bölümle sırası oradan denetlenemedi.
