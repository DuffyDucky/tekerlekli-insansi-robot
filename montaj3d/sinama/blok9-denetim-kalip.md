# Blok 9 kalıp denetimi: orta sol, ön sağ ve kabuk kalıbı (27.12.2026)

**Karar: üç bantlık aday düzeltmeyle kullanılabilir (Ö1). Kalıp ise kalan bantlara bu hâliyle verilmesin.** Orta sol ile ön sağın deliği, vidası, yolu ve sayıları doğru. Durum makinesinde çıkmaz yok. Ama kalıp braketsiz dolguda kaydı siliyor ve çöküyor; M5 vidalı gövde bantlarına yanlış alyan söylüyor; göğüs ile omuzun iki yönlü yolunu kuramıyor.

Bakılan: donmuş kaynak. Satırlar `montaj3d/` altına göre; kısa yazılan dosyalar `src/bolumler/` içinde. Ölçümler `robot.glb` üstünden, ayrı bir Python betiğiyle; projenin çarpışma kodu ve `parts.json` kullanılmadı. Tarayıcı açılmadı, proje dosyası değiştirilmedi.

## Bulgular

"Bugün" sütunu: üç bantlık adayda kullanıcı bunu görüyor mu.

### Kritik (kalan bantlara geçmeden)

| # | Dosya:satır | Bugün | Ne yanlış | Kanıt | Öneri |
|---|---|---|---|---|---|
| K1 | `kabuk-kalip.js:22` | hayır | Braketsiz bantta takoz çekilince kayıt geçersiz sayılıyor. `n` braketsizde 0, `x.tc && n < 2` hep doğru. Sayfa yeniden açılınca bütün etek baştan başlar | Ön ve arka dolgu ölçülen delik kaydıyla kuruldu, bütün işleri bitti, `tc: true` yapıldı: `bantGecerli` ikisinde de `false`. Braketli üç bantta `true` | Koşulu ayır: braket varsa braket vidası, yoksa kenar vidaları sıkılı olsun. Dolguyu takoz çekilene kadar yürütüp kaydet, yükle |
| K2 | `kabuk-dunya.js:44`, `:46`, `:66`; `etek-bolum.js:38`, `:49`, `:57` | hayır | Dolgu itilirken sayfa çöker: braket deliği aranıyor, yok | `somunYeri`, `yerliSomun` ve `delikYeri(b, null)` ön dolgu kaydıyla çalıştırıldı, üçü de "Cannot read properties of undefined". Sayfadaki üç çağrı okumayla bulundu | Braketsizde ilk kenar deliği ile altındaki pirinç somun gösterilsin, ya da köşe görüntüsü ve halka atlansın |
| K3 | `etek.js:37`, `:41`, `:44` | hayır | Dolgu hiç "bitmiş" sayılmaz: `vidaAl(b, x, null)` −1 döner. Sıra dolguda kalır, kart 8 / 8 olamaz | `vidaAl` braketsizde −1 (sınama da böyle bekliyor), koşul `> 1` | "Bant bitti" tanımını kalıba al: varsa braket, yoksa bütün kenar vidaları |

### Önemli

| # | Dosya:satır | Bugün | Ne yanlış | Kanıt | Öneri |
|---|---|---|---|---|---|
| Ö1 | `kabuk-kalip.js:42`, `:50` | **evet** | İlk kenar vidasını 3 ya da 4 numaraya takan, sonra doğru alyanı o vidaya götüren kullanıcı "2 mm alyan M3 vidanın başı için." sözüyle reddediliyor. Alyan da vida da doğru; asıl sebep öbür deliklerin boş olması | İlk vida 2'deyken: "Boş delik varken sıkarsan…". 3 ve 4'teyken yukarıdaki söz. Alyan ilk takılı vidaya gidiyor, sıkma işi ise sabit 2 numarada | `bul()` içinde alyan için de herhangi bir kenar deliğini `ks:` işine bağla. Sınama ilk vidayı 2, 3 ve 4 ile ayrı denesin |
| Ö2 | `kabuk-kalip.js:30`; `etek-dunya.js:69`, `:110` | hayır | Yol parçaları tek doğrultuda. Göğüs ve omuz bantları önce yandan, sonra aşağı iner; kurulamaz. Yapım raporu "itme tek düz çizgi: kapandı" diyor | Kayıtta tek `it` var, `yolu` yalnız mesafe. `referans/kabuk-gogus-omuz.md` § 4: göğüs 16 ve 24 mm yukarıda yandan, sonra aşağı; omuz 12 ile 16 mm yukarıda | Her parçaya kendi yönünü ver: `{ yon, bas, son }`. Duruş, saydam yer oku ve `kayYol` parçanın yönünü okusun |
| Ö3 | `kabuk-kalip.js:40`, `:42`, `:44`, `:54`, `:57` | hayır | Alyan 2 mm ve vida "M3" koda gömülü. Gövdede 6, göğüste 2 braket vidası M5×18 ve 3 mm alyan ister | M5×18 kaydıyla çalıştırıldı. Doğru olan 3 mm alyana: "bu başın yuvasına girmez. 2 mm olanı al." Vidaya: "M3×18 olanı al" | Vida kaydına `dis` ve `alyan` ekle, söz ve iş oradan gelsin |
| Ö4 | `kabuk-olcu.js:5`, `:9`, `:14`; `kabuk-dunya.js:46`; `etek-dunya.js:38` | hayır | "Bölüme özel sayı buraya girmez" yazıyor, ama somunun içerideliği 7,2, flanş yarıçapı 3,5, sac 2 ve diş M3 burada sabit. Gövdede sac 3, flanş Ø10 × 1 | `vidaHesap` M5×18 kaydına da M3'ün 7,2 ve 2 mm'siyle cevap veriyor | Bu dört sayı bant kaydındaki brakete taşınsın |
| Ö5 | `kabuk-kalip.js:8`, `:44`; `etek.js:128` | hayır | "Sonra yeniden sık" işinin üreticisi yok. Hazır `braketSik` kullanılamaz: "bitti" koşulu gevşetilmiş vidayı (3) da bitmiş sayar. `gecerli` de yeniden sıkılmış orta sağı ve gevşetilmiş orta solu reddeder | Orta sağ `tam` yapılıp yüklendi: `false`. Eksik olduğu yapım raporunda da yazılı | `yenidenSik` üreticisi (3 → 4) ekle. `gecerli` içindeki sınırlar komşu listesinden türesin. İlk gereken yer arka sağ |
| Ö6 | `etek.js:126`–`:135`, `:145`; `src/kabuk.js:20`–`:21` | olabilir | Tek bant bozuksa sağlam bantlar da gidiyor, kullanıcıya söz yok. İlk hareket eski kaydın üstüne yazıyor. K1 gibi bir kural hatası bütün eteği siler | Yalnız ön sağın kaydı bozuldu, orta sağ ve orta sol sağlam: `yukle` `false` | Bozuk bandı ve sonrasını başa al, öncekileri koru. Olmuyorsa eskisini yedek anahtara yaz ve söyle |
| Ö7 | `kabuk-kalip.js:56`, `:60`, `:62`, `:66` | hayır | Sözler eteğin orta bandına göre: "orta bandın pirinç somunu", "duvar braketin ucuna çarpar", "kanatlı kenar üste, dik duvar alta", kenar adı yalnız z işaretinden | Ön sol 6 numaranın eşi ön dolgu, arka sol 7'nin eşi arka dolgu; ikisinde de "orta bandın" çıkıyor. Dolguda "null numaralı delik". `kenarNo` arka sağın altı deliğini tek kenar sayıyor | Komşu adı `es.bant` kaydından, yön sözü bant kaydından (zorunlu alan), kenar `kenar` kaydından |
| Ö8 | `etek-bolum.js:51` | hayır | Kenar vidası işinde bütün bantların `vi_` parçasına bakılıyor; dolgunun braket vidası yok. Dolgu listeye girince ön sağın eski işi de çöker | Okuma: `etek-dunya.js:38` `vi_` parçasını yalnız braketli bantta kuruyor. Çalıştırılmadı | Olmayan parçayı atla |
| Ö9 | `sinama/mantik-etek.mjs`, `sinama/dunya-bolum.mjs` | evet | Yeni bantların sözleri ve yaklaşma halkaları korunmuyor | 25 yeni bozmadan 20'si iki takımdan da kaçtı (aşağıda) | Aşağıda |

### Küçük

| # | Dosya:satır | Ne yanlış | Kanıt | Öneri |
|---|---|---|---|---|
| k1 | `etek.js:100`, `:88`, `:106` | "Gevşetmek için erken" ve "Bu vidayı gevşettin, öyle kalsın" sözleri fareyle hiç görülmez: alyan o vidaya o sırada hedef olarak sunulmuyor | 82 durumun hepsinde sunulan hedefler denendi, iki söz de çıkmadı. Sınama doğrudan `kontrol` çağırdığı için geçiyor | Vida takılı oldukça hedef olarak sun |
| k2 | `kabuk-kalip.js:49` | İlk kenar vidasından sonra M3×6 için yalnız "kalan" yeri sunuluyor. 1, 5 ya da 6'ya götüren sebep duymuyor | Aynı tarama: o durumda bu retler yok | Yanlış delikler hedef kalsın |
| k3 | `etek.js:88` | Ön sağın braket vidası takılmadan orta sağ gevşetilebiliyor. O an iki bandın da sıkılı vidası yok; takozlar yerinde | `gev:os` işi `vida:ns` önerilirken kabul edildi | Engele "1 numara elle takılı" koşulunu da ekle |
| k4 | `kabuk-kalip.js:60` | Orta bantlarda baş aşağı reddi yalnız "55 mm kaçar" diyor. Sayı doğru, ama bant oraya varamaz | İki bantta da yerine 24 mm kala arka etek braketine çarpıyor (z −105) | "Yandaki etek braketine çarpar" eklenebilir |
| k5 | `etek.js:145` | `gecmis` dizi değilse `yukle` hata fırlatıyor | `{}` ve metin denendi. Çağıran yakalıyor, sonuç Ö6 ile aynı | `Array.isArray` |

## 1. Orta sol ve ön sağ: kendi ölçümlerim

| # | Ne | Ölçtüğüm | Sayfada | Sonuç |
|---|---|---|---|---|
| 1 | Orta sol, soldan | 150 mm boyunca serbest | düz it | doğru |
| 2 | Orta sol, önden | 113,99 mm kala sol ön perçin somun | 114 | doğru |
| 3 | Orta sol, yukarıdan | 311 mm kala gövde braketi y530 | önce gövde braketi | doğru |
| 4 | Ön sağ, önden | 8,97 mm kala sağ ön perçin somun | 9 | doğru |
| 5 | Ön sağ, yukarıdan | 82,94 mm, sağ sonar | 83 | doğru |
| 6 | Ön sağ, sağdan | 74,41 mm, sağ sonar | 74 | doğru |
| 7 | Somunu geçmek için açılma | 0,81 mm (0,01 adım) | 0,8 | doğru |
| 8 | Ön sağ içi dışa / baş aşağı / ikisi | sonar / sonar tutucusu / sonar | aynı üç parça | doğru |
| 9 | Orta sol içi dışa / ikisi | kendi braketinin ucu, 214 ve 201 mm | braketin ucu | doğru |
| 10 | Ön sağ, orta solun yerine | arka sol teker, 219 mm | arkadaki teker | doğru |
| 11 | Ön sol baş aşağı | delik y 176, kaçıklık 55,0 | 55 | doğru |
| 12 | Pirinç somunlu delik | dibi 6,2 mm'de, 1,0 mm kapalı | "6 mm derin" | doğru |
| 13 | Binen kenar | 1,5 mm; 4 numarada 1,29 | 1,5 | doğru |
| 14 | Vidalar | M3×14 ucu x 245,7; M3×6 brakette 0,9 mm kısa | 0,9 | doğru |
| 15 | Takozlar ve 130 mm çekme yolu | orta sağ, orta sol ve ön sağda boş | | doğru |

- Numaralar: orta solda 1 braket, 2, 3, 4 önde, 5, 6, 7 arkada. Ön sağda 1 braket, 2, 3, 4 orta sağa biner, 5 ve 6 ön dolguyu bekler. Yerler CAD'deki gömme ve vidalarla tutuyor.
- Eşler: ön sağ 2, 3, 4 ↔ orta sağ 2, 3, 4 aynı eksende.
- "Son 10 mm" ve "en son braket yanı" doğru: 9 mm'den 0,3 mm'ye kadar yolda yalnız o braketin somunu var, yerinde çarpma yok.

## 2. Vida sırası ve durum uzayı

| Deneme | Sonuç |
|---|---|
| Ulaşılan bütün durumlar (yön gizlenmeden) | 82 durum, 106 geçiş; çıkmaz 0, geçersiz durum 0 |
| Her geçişten sonra geri al | Eski durum birebir döndü |
| Rastgele yürüyüş: geri al, baştan yap, çevir, kaydet ve yükle karışık | 25.099 adım, 1.003 "baştan"; bozuk durum 0, kayıp geçmiş 0 |
| İki kez yapılan ya da atlanan iş | Yok. Eksik olan yalnız Ö5 |

Sıra tutarlı: hepsi elle, orta sağ yarım tur gevşek, kenarlar, en son braket. Tek gevşek nokta k3.

## 3. Ret sözleri

108 ayrı ret okundu. Yanlış bant, duruş, yan, vida, delik, alyan ve sıra retlerinin sebebi ve sayısı doğru. Haksız sebep: Ö1. Sebepsiz kalan: k1 ve k2. Yanlış bir işin sessizce kabul edildiği yer bulunmadı.

## 4. Kayıt taşıma (1 → 2)

| Eski kayıt | Sonuç |
|---|---|
| İlk bant 0, 1, 2, 3 durumunda | Hepsi korunuyor; sıradaki iş sırayla itme, vida, sıkma, "orta solu seç" |
| Takoz denemesi atlanmış, bant bitmiş | Korunuyor |
| Çelişkili ya da bozuk ilk bant | Reddediliyor, sessizce (Ö6) |
| Geçmişte bozuk satır | Yalnız o satır atılıyor |
| Sürüm yok, "1" (metin) ya da 3 | Reddediliyor |
| Sürüm 2'de sonradan eklenen bant kayıtta yok | Baştan başlıyor, öbürleri duruyor |

Eski kayıt örnekleri `sinama/mantik-etek.mjs` içindeki biçime göre kuruldu; gerçek bir tarayıcı kaydı denenmedi.

## 5. Kalan bantlar kalıba sığar mı

| Bant | Sığar mı | Önce kapanacak |
|---|---|---|
| Arka sağ (acil stopsuz) | Büyük ölçüde | Ö5, Ö7 |
| Ön sol | Evet, sözler dışında | Ö7; iki ayrı komşunun kenarı tek harekette sıkılıyor |
| Arka sol | Evet, sözler ve yük dışında | Ö5, Ö7; anahtarın teli banttan önce, kalıpta yük yok |
| Ön ve arka dolgu | **Hayır** | K1, K2, K3, Ö7, Ö8 |
| Gövde alt, uzatma 1 ve 2 (6 bant) | **Hayır** | Ö3, Ö4 |
| Gövde orta (2 bant, braketsiz) | **Hayır** | K1, K2, K3 |
| Göğüs (2 bant) | **Hayır** | Ö2, Ö3, Ö4 |
| Omuz (2 bant, braketsiz) | **Hayır** | K1, K2, K3, Ö2 |

Eteğe ya da ilk üç banda özel kalan öbür yerler:

| Dosya:satır | Varsayım |
|---|---|
| `etek.js:37`, `:91`, `:100`, `:128` | Takoz çekme, gevşetme ve kayıt kuralı yalnız orta sağ ile ön sağı adıyla biliyor |
| `etek-dunya.js:49`, `:52`, `:57`, `:77`, `:113` | "Takoz" orta sağınki; çekme yönü hep orta sağın takozundan |
| `etek-dunya.js:117`, `:120` | Çevirip bakma yalnız orta sağ bantta |
| `etek-bolum.js:19` | Bakış yalnız adı `:ol` ile biten işte sola geçiyor: ön sol ve arka sola sağdan bakılır |
| `etek-bolum.js:24` | Yan, kutunun x ortasından: dolgular (ortası −6) "sol" sayılıyor |
| `etek-bolum.js:63` | Küçük resimde noktanın yeri yalnız ön sağ için ayrı |

## 6. Yeni bozmalar

Bozulmamış kopya iki takımdan da geçti: mantık 253.530 / 0, dünya 51.795 / 0. Her bozma iki takımla koşuldu. Tarayıcı turu koşulmadı; † işaretlileri o tur yakalayabilir.

| Kaçan (20) | Dosya |
|---|---|
| Takozu çekilmiş, vidası gevşek bant kaydı geçerli | `kabuk-kalip.js` |
| Orta solun takozu çekilmiş kaydı geçerli | `etek.js` |
| Orta sol gevşetilmiş kaydı geçerli | `etek.js` |
| Bozuk aşama başı süzülmeden yükleniyor | `etek.js` |
| Gevşetme: "üç dört tur, vida iyice boşalsın" | `etek.js` |
| Ön sağ braket vidası: "hemen sonuna kadar sık" | `etek.js` |
| "En son 1 numarayı" yerine "İlk önce" | `etek.js` |
| "Ön sağın yan duvarı solda kalır" | `etek.js` |
| 5 ve 6 numaraya "şimdi vida tak" | `etek.js` |
| Kenar sırası yukarıdan aşağı | `etek.js` |
| Son 10 mm'de "önce braket yanı" | `etek.js` |
| "önden" ile "yukarıdan" adları yer değişmiş † | `etek.js` |
| Önden ile yandan halkalarının yeri değişmiş † | `etek-olcu.js` |
| Saydam yerin alanı bütün yaklaşmalara sayılıyor † | `kabuk-etk.js` |
| Bant sürüklenirken imlecin altında kalmıyor † | `kabuk-etk.js` |
| "Ön sağın iki takozunu yerinde bırak" | `etek.js` |
| Kenar vidasının durumu 1 numaradan okunuyor | `etek.js` |
| Orta sol: "braketi yoklamana gerek yok" | `etek.js` |
| Bitiş: "bütün takozlar çekildi" | `etek.js` |
| Bitişte orta sağın gevşek vidası söylenmiyor | `etek.js` |

Yakalanan 5: orta sol halkası sağda, binen kenar 1,7 mm, alyanın gittiği kenar vidası, orta sol "ayna parça", ön sağın yön sözü.

**Öneri:** (1) Güvenlik ve sıra sözü denetimine (`guvenlik`) orta sol ve ön sağın işlerini ekle; bugün listede yalnız ilk bandın işleri var. (2) Her yaklaşma halkası, adının söylediği yanda mı diye CAD yönüyle bakılsın. (3) Bitiş listesindeki takoz ve gevşek vida sözü son durumdan denetlensin. (4) Kalıp sınaması yapay bant yerine `etek-yollar.json` içindeki beş gerçek bantla dönsün; K1 o zaman görünürdü.

## Doğru bulduklarım

- Yukarıdaki 15 ölçü, bütün delik numaraları ve eşleri.
- Orta sağ ile orta solun reddinde "aynı parça" sözü; ön sağ ile ön solun ayrımı (26 ve −38: ince dil yalnız sağda).
- İlk kenar vidasının seçilen deliğe takılması, kalan ikisinin doğru deliklere gitmesi.
- Gevşetme yönü ve yarım tur; bağlı bandın takoz çekilince dönmemesi.
- Esnetme, sıra ve tahta "öneri" diye yazılı; hiçbirinin denenmediği bitişte söyleniyor.
- Üç yol parçası, altı yön ve z'ye bakan delik mantık yanında çalışıyor (tek doğrultuda).

## Bakamadıklarım

- Tarayıcı: görüntü, fare, klavye, bildirimlerin yeri.
- Yapanın 128 bozması ve eski on bölümün mantık sınamaları yeniden koşulmadı. Bütün bölümlerin dünya sınaması koşuldu.
- K2'nin sayfa içindeki çökmesi ve Ö8 okumayla bulundu; işlevlerin kendisi çalıştırıldı.
- Gövde, göğüs ve omuz yolları için `referans/` dosyalarına dayanıldı, yeniden ölçülmedi.
- Alyanın sığması bağımsız ölçülmedi; üretim denetimine dayanıyor.
- Gerçek parça, plastiğin esnemesi ve kablolar.

Yöntem notu: `uret.mjs` üretim için çalıştırılmadı, çıktı yazılmadı. Sınama takımları onu veri okumak için içe aktarıyor; bu, geçici kopyada oldu. Takımlar CAD ağını kendi varsayılan yerinden okudu.
