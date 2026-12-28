# Blok 9: Etek (11), ilk bant: etek orta sağ (27.12.2026, ikinci tur, parça eşleme ve yakın görüntü ekleri)

**Hiçbir şey canlıya konmadı.** Aday: `montaj3d/sinama/blok9-aday/index.html` (11 bölüm), md5 `4583354ab7322831f25945eaa54ba195`. Canlı `0ea8ba5e2645c664d663c0eb210b7a8a` aynı. İki bağımsız denetimin (`blok9-denetim-teknik.md`, `blok9-denetim-acemi.md`) bulguları bu turda işlendi.

## Denetçinin ölçüleri: yeniden ölçüldü
| İddia | Kendi ölçümüm | Karar |
|---|---|---|
| Önden 124 değil 114 mm, perçin somun | Bant yana 0 mm kayıkken yüz yüze değme çarpma sayılıyor (125 mm'de braket). 0,001 ve 0,05 mm payla ilk temas 113,5 mm'de, öndeki braketin perçin somunu | Doğru. Söz, kayıt ve üretim denetimi düzeldi |
| Gevşek vidada 9° | Baş altında 0,05 mm boşlukla 7°, 1 mm ile 7,75°, 2 mm ile 8,75° | Doğru. "Dene ve gör" vida gevşekken yapıldığı için 9 kullanılıyor, ekranda "yaklaşık" yazıyor |
| Raydaki cıvatanın üstünde 30 mm, kısa uç girer | 30,4 mm; 5 mm alyanın kısa kolu sığıyor, uzunu sığmıyor (elektronik katı ve güç katı yerindeyken) | Doğru. 5. bölümdeki "alyan buraya girmez" gerçekten yanlıştı |
| Yukarıdan sıra | 400 mm'den 10 mm adımla tarandı: önce gövde, sonra etek braketleri | Söz doğruydu, denetimi tarama oldu |

## Ek: çarpma denetimi bütün parçaları görüyor
`referans/etek-yollar.md` uyarısı doğru çıktı: `etek-veri.js` önce takılan parçaları kayıttaki adla arıyordu ve 625 parça buluyordu. Ağdaki adlar farklı: tekrar eden adın sonuna 001 geliyor, omuzda (sag)/(sol) ekleniyor, ön omni tekerler kayıtta tek kalem, ağda 14 parça.

| Konu | Sonuç |
|---|---|
| Eşleme | Yeni dosya `src/bolumler/parca-esle.js`. Eşi bulunmayan ya da sayısı tutmayan tek parçada üretim durur |
| Sayı | **797** parça; dışarıda kalan 172 imiş, 60'ı etek yüksekliğinde. Referanstaki 793'ten farkı 4 parça: S1 servo horn diski ve merkez vidası, iki yanda. Kayıt bunları D1c adımında (21) takıyor, yani etekten önce yerindeler |
| Orta sağın sayıları | 797 parçayla yeniden ölçüldü, **aynı**: sağdan 700 mm serbest; önden ilk temas 113,75 mm (perçin somun); yukarıdan ilk 311 mm (gövde braketi y530); gevşek dönme iki yöne 8,75°; takoz yeri boş |
| Sınama | Gerçek kayıtla sayı ve örnek adlar; adı değişen, eksilen, hiç olmayan parçada üretim durmalı. Dört yeni bozma, biri eski ad eşlemesinin aynısı |
| Eski bölüm | `uret.mjs` içindeki `oncekiler` (4. bölümün denetimi, 1 ile 5 arası adımlar) aynı sebeple altı plaka parçasını görmüyor: üç M6x14 cıvata ve üç çekiç somun. Eski bölüme dokunulmadı, ayrı iş |

## Ek: köşedeki "Delik ve somun" görüntüsü
Eskiden bandın bütün kenar çizgileri iç içe görünüyor, somun hiç seçilmiyordu. Şimdi o küçük görüntüde bandın yerine yalnız deliğinin kesiti çiziliyor: CAD ağının somuna dayanan ilk 1 mm'si (damla biçimli kalın yer), çizgi olarak da yalnız delik kenarı. Perçin somun açık çelik, deliğinin içinde dişler var (gerçek adım bu boyda seçilmediği için çizgiler iki kat aralıklı). Kamera yandan baktığı için bant uzaktayken somun kenardan taşıyor, oturunca halkanın tam ortasında kalıyor. Altı ara konumda büyütüp bakıldı: yazıyı okumadan "mor yuvanın içinde dişli bir metal somun" okunuyor. Deliğin görüntüye girişi son 25 mm kadar; ondan önce yalnız somun görünüyor. Dünya sınaması kesitin somunu kapatmadığını ve yerini ölçüyor, iki bozması var.

## Teknik bulgular
| No | Durum | Ne yapıldı |
|---|---|---|
| Ö1 | kapandı | "Önce" yazısında kafa, kablaj 12, 13, 14 ve ilk enerji (17); ilk işin kısa uyarısında da var |
| Ö2 | kapandı | İtme işinde: "Bandın yolunda kablo kalmasın, iterken arkasına bak." Kabloların gerçek yolu CAD'de olmadığı için yer söylenmiyor |
| Ö3 | kapandı | 114 mm, perçin somun, 0,05 mm pay; üretim ilk temas eden parçanın adını da denetliyor |
| Ö4 | kapandı | Bant yerindeyken M3×6 için altı kenar deliği hep hedef; ret sözü bandın durumuna göre |
| Ö5 | kapandı | "2 numaranın dibi kapalı, 6 mm derin: M3×14 dibe dayanır, zorlarsan pirinç somunu söker." Derinlik üretimde ölçülüyor |
| Ö6 | kapandı | "Dayanınca dur" kaldı. Sıkma bitince ve bitiş kartında öneri: komşu gelince yarım tur gevşet, kenar vidalarından sonra yeniden sık; bütün etekte hepsi gevşek, sonra kenar vidaları, en son braket vidası |
| Ö7 | kapandı | İlk işin "Neden?" sözünde 5 mm alyanın kısa ucu ve 30 mm; üretim ikisini de ölçüyor. `alt-kat.js`: "O gelince buraya alyanın yalnız kısa ucu girer, sıkmak zorlaşır." |
| Ö8 | kapandı | "33 ya da 34 mm düz tahta, üstünü kartonla doldur (öneri)"; "Bandı bırakma, elinle tut". Çizilen takoz 35 mm |
| Ö9 | kapandı | 7. bölüm 8'e, 8. bölüm 9'a bağlandı; boyunda alan boş. `secim.js` iki koşulu birlikte yazıyor. Sınama kuralı: sıradaki bölüm yalnız numarası bir büyük olan |
| Ö10 | **açık, bilerek** | Kalıbın genelleşmesi öbür yedi bantla birlikte. Bu turda orta sağa özel yeni varsayım kalıp dosyalarına girmedi; yan halkalarının yeri ve takoz `etek-dunya.js` / `etek-olcu.js` içinde |
| Ö11 | kapandı | Kaçan 16 bozmanın hepsi listede ve yakalanıyor; ayrıca bu turun 13 kararı ve parça eşlemesi için 13 + 4 yeni bozma (yakın görüntüyle 2 daha) |
| Ö12 | kapandı | Kart adı "Etek (ilk bant)". `SURUM` yükseltmesi ve kayıt taşıma yeni bantlarla. rehber3d'ye dokunulmadı |
| K1, K2, K3, K4 | kapandı | Enerji üçlüsü; "bandın altındaki takoz" ve "teker takozu"; "1'den 7'ye numaralı delikler"; sol yan sözü |
| K5, K6, K7 | kapandı | Sebep ve ikinci cümle eklendi; sıkıldıktan sonra alyan: "Vida sıkıldı, alyanla işin bitti." |
| K8, K9, K10, K11 | kapandı | 9 ve "yaklaşık"; "Kolay yapılan yanlış"; "M3×6 vidayı"; tarama |

## Acemi bulguları
| No | Durum | Ne yapıldı |
|---|---|---|
| K1 | kapandı | İtişte bant yarı saydam; braketin ucu, perçin somun ve 1 numara görünüyor. Köşede yakından bakış açılıyor. Oturunca "1 numara somuna denk geldi", yaklaşık 3 saniye öyle kalıp opak oluyor |
| K2 | kapandı | Kalın yer ve altı kabartma CAD ağının kendi kenar çizgisiyle görünüyor; iç yüz bulununca bant eğik ve dik duruyor. Uydurma geometri yok |
| Ö1, Ö2 | kapandı | İpucu kartta: "delikli düz yüz dışa, kabartmalar içe, kanatlı kenar üste" + "Numaralar saydam yerdekilerle aynı sıraya gelene kadar çevir". "Numaralar yalnız ekranda, gerçek bantta yok" dış yüz işinde |
| Ö3 | kapandı | Doğru duruştaki bant saydam yerin altı ayrı noktasına bırakıldı, hepsinde girdi; ters duruşta hepsinde "İçi dışa" dedi. Yan halkaları sabit ve saydam yerin dışında |
| Ö4 | kapandı | Her çevirme 1,1 saniye, sözüyle ("1. çevirme: baş aşağı" gibi). Bandı sonra yine ters vermesi kaldı: karar kullanıcıda |
| Ö5, Ö6 | kapandı | Kart "1 numaralı deliğe" diyor; "Robotun önüne geç, ona bak: senin sağ elinin tarafı sağ yandır." |
| Ö7 | kapandı, bir yazı hariç | Eldeki bant yaklaşınca saydam yerin numaraları gizleniyor, aynı kenardaki numaralar birbirini itiyor, kenar adları alt köşenin dışında ve numaraya değince dışa kayıyor |

Tablodaki küçük maddelerden kapananlar: "sonra takılacak bant" ve "teker takozu" etiketleri (ikincisi braket ve "dene ve gör" işlerinde; takoz koyma işinde yazılar sıkıştığı için yok, orada renk ayırıyor); çevirme bitince bandın saydam yerle aynı duruşa gelmesi; pirinç somunun rozet altında kalmaması (nokta yerine ince halka); vidası takılan numaranın halkasız ve yeşil olması; 3 mm alyanın kart altında kalması; "yalnız ekranda dene, gerçekte yapma"nın başlığa çıkması; "somun görünmüyorsa kaydır, zorlama"; takozun ağırlığı taşıdığı; perçin somunun kartta tıklanabilmesi; "dikiş deliği" yerine "kenar deliği"; küçük ekranda köşe başlığının taşması (yalnız bu bölümde, başlık kısaldı); "Takılı hâline bak" görüntüsünde ÖN, ARKA ve 1; yeşil sözün yeni işin üstünde kalması (yalnız bu bölümde, iş açılınca kapanıyor); takozun renginin tezgâhtan ayrılması; tepsideki uzun vidanın küçük ekranda seçilmesi (bakışa yan yatıyor; bir önceki adayda 1254×627 fare turu bu yüzden bir kez kalmıştı).

## Kapanmayanlar
| Madde | Neden |
|---|---|
| Ö10, kalıbın genelleşmesi | Karar: öbür yedi bantla birlikte |
| 1254×627'de takoz işinde "Bandın altındaki takoz" yazısı saydam yerin 5 numarasının alt yarısını örtüyor | Son bakışta görüldü. Kalıbın geri kalanı kabul edildiği ve değişmemesi istendiği için dokunulmadı. Kolay çözüm (öneri): o işte saydam yerde yalnız 1 numara yazılsın |
| Yan adları bant elde değilken gizlensin (acemi 6. iş) | **Katılmıyorum:** dört mavi halka zaten görünüyor, adları gizlenince halkalar anlamsız kalıyor. Onun yerine kenar adları yalnız bant eldeyken çıkıyor |
| Sıkmanın sonunda vida başına ayrıca yakın bakış | Kamera çevirirken zaten yaklaşıyor; ikinci uçuş eklenmedi |
| "Kaldığın yer kayıtlı" kutusunda Tab arkadaki düğmeye gidiyor | Ortak ve eski davranış, bütün bölümleri etkiler; ayrı iş |
| Büyük ekranda rozetler büyümüyor, bitiş karesinin açısı değişiyor | Okunuyor; bitişte kamera bilerek yavaşça dönüyor |

## Sınama
Hepsi son adayda (`4583354a`), kapı 9333, aynı anda tek tarayıcı.

| Takım | Sonuç |
|---|---|
| Mantık, etek | 27.295 geçti, 0 kaldı |
| Mantık, eski on bölüm | hepsi 0 kaldı |
| Dünya (bütün yeni bölümler) | 50.844 geçti, 0 kaldı |
| Bozma, etek | 83 / 83 yakalandı (48 ilk tur + 16 denetçinin + 13 karar + 4 parça eşleme + 2 yakın görüntü) |
| Etek 1280×720 | fare 20/0, klavye 14/0, tuzak 66/0, acemi 38/0, durum 31/0, çekme 9/0 |
| Etek 1254×627 | fare 20/0, acemi 38/0 |
| Etek 1870×861 | fare 20/0, acemi 38/0 |
| Sayfa hatası, konsol | 0 |
| Eski bölüm fare turu 1280×720 | omuz 50/0, alt kat 41/0, **elektronik katı 42 geçti, 1 kaldı** |
| Eski kayıt adayda sürüyor | 20/0 |
| Tanımsız ad | 0 |

Elektronik katındaki kalan: iki küçük parça (`burc:kalan`, `pir:kalan`) tepside %7 görünüyor, sınır %12. Canlı sayfada aynı koşu aynı sonucu verdi, blok 7 kaydında da var; bu turdan gelmiyor.

## Ortak dosyalarda değişen
| Dosya | Değişiklik | Eski bölümler |
|---|---|---|
| `src/etkilesim.js` | Hedefe uzaklık ayrı işleve alındı (`uzaklik`), `tasiKoy`'a süre geçiyor, gösterirken isteğe bağlı çevirme sözü | Vermeyen bölümde hesap aynı |
| `src/secim.js` | İki "Önce" koşulu birlikte | Yazı aynı |
| `src/bolumler/elektronik-kati-bolum.js`, `omuz-bolum.js` | `sonraki` alanı | Bitiş kartında "Sıradaki bölüm" düğmesi çıkıyor (istenen değişiklik) |
| `src/bolumler/alt-kat.js` | Tek cümle | Yukarıda Ö7 |
| İlk turdan | `dizin.js`, `uret.mjs`, `govde-cad.js`, `ortak-sayfa.js` (`bakYazi`) | Aynı |

Düzeltme: ilk raporda "Boyunun bitiş kartındaki Sıradaki bölüm artık eteği açar" yazıyordu; yanlıştı. Boyunda bu düğme hiç yoktu, şimdi de yok; kafa hazır olunca kafaya bağlanacak.

## Kararlar (değişmeyen)
- Önü arkaya tuzağı yok: ön ve arka kenar ağda 0,01 mm'nin altında farkla aynı.
- Orta sol, orta sağın yarım tur dönmüşü; "aynı dosyadan iki tane basılır".
- Bant masada içi dışa bekler; hangi yandan gireceğine ve doğru duruşa kullanıcı karar verir.
- "Dene ve gör" kaldı.

## Bilinen kusur
- Ret sözü, bant kartın hemen üstüne bırakılınca bandın altını örtebiliyor; 6,5 saniyede kapanıyor.
- İtiş sırasında ilerleme halkası 1 numaraya yakın duruyor; köşedeki yakın bakış bunun için var.
- İç yüz işinde bant dönerken "ön kenar" yazısı bir an 3 numaranın üstünden geçiyor; bant durunca ayrılıyor.
- Yavaş bilgisayarda (saniyede 10 karenin altı) klavyeyle parça yerine 1 saniye kadar geç oturur; ortak davranış, değiştirilmedi.

## Kayıtla CAD arasındaki farklar (kayda dokunulmadı)
| Kayıt | CAD ağı ya da hesap |
|---|---|
| `parts.json`: orta sağ bandın kutusu z ±247,5 | Ağ z ±99,5 |
| Referans: 2 mm alyanın uzun kolu 80 mm | Derslerin ortak tablosu 50 mm; alyan gelince bakılmalı |

## Denenmedi
- Gerçek parça: bant basılmadı. 33 ya da 34 mm tahta, yarım tur gevşetme ve sıkma sırası öneridir, denenmedi.
- Kabloların gerçek yolu; dokunmatik ekran; Edge dışında tarayıcı.
- Eski bölümlerin tarayıcı turu yalnız tabloda adı geçenlerde koştu; bozma denemeleri yeniden koşulmadı.

Görüntüler: `blok9-aday/ekran/` altında beş kare (saydam yer ve bant, itiş, 1 numara somunda, vida ve alyan, bitmiş hâl). Yeniden çekmek için `bash sinama/blok9-arac/kare.sh`.

---

# Kalan bantlar, birinci tur: kalıp, etek orta sol, etek ön sağ (27.12.2026)

**Hiçbir şey canlıya konmadı.** Aday: `blok9-aday/index.html`, md5 `2793027930e0fd99517560f6ea12a1c4`. Canlı `0ea8ba5e2645c664d663c0eb210b7a8a` aynı. Yukarıdaki bölümler ilk bandın kaydıdır; sayılar değiştiyse bu bölüm geçerlidir.

Bölümde artık 24 iş var: ilk bandın 10 işi, orta sol 4, ön sağ 10.

## İkinci acemi denetiminin dört düzeltmesi
| İstenen | Yapılan | Nasıl korunuyor |
|---|---|---|
| Bekleyen bant tekerden ve saydam yerden uzakta | Masadaki yeri uzağa alındı. İç yüz işinin sonunda altı kabartmanın altısı da açıkta | Tarayıcı: her bandın başlangıç karesinde iki takım numara arası en az 24 px (ölçülen en az: 1280×720'de 123 px, 1254×627'de 76 px), numara panel altında değil, altı kabartma ışınla sayılıyor |
| Kalın yerin kalınlığı | Köşede bandın gerçek ağından alınan kesit: "duvar 3 mm, kalın yer 8 mm". Bant iç yüzünü biraz eğik gösteriyor | Dünya: kesitin eni ağdan ölçülüyor |
| Köşedeki yazı | "Mor: bandın deliği. Gri: somun." Renk adı banda göre değişiyor (Pembe, Sarı) | Mantık |
| Sözler numaraların üstünde | Bildirim numaralardan kaçıyor; çevirirken numaralar durana kadar görünmüyor, sonra boş yerinde beliriyor (yoksa dönen bandın üstünden kayıyordu); "basılı tut, sür" tutulan yerin hemen üstünde ya da altında, orada numara varsa bandın üstünde | Tarayıcı, üç bantta |

"Bana göster" başındaki donma: sebebi ses aygıtının ilk açılışıydı (429 ms). Yükleme ekranına alındı. Köşedeki görüntünün ilk açılışındaki yaklaşık 0,17 saniyelik ikinci takılmaya bakılmadı.

## Kalıp: denetimin "Kalıbın sınırları" tablosu
Kalıp dört dosya: `kabuk-olcu.js` (ortak ölçüler), `kabuk-kalip.js` (mantık), `kabuk-dunya.js` (üç boyut), `kabuk-etk.js` (el hareketi). Dördü de eteğin dosyalarını okumaz, Montaj 12 ve 13 kendi bant kayıtlarıyla kullanır.

| Sınır | Durum |
|---|---|
| Her bandın braket deliği var | Kapandı. Braketsiz bant kurulur; yapay bir dolguyla sınanıyor. Gerçek dolgu ikinci turda |
| Geliş yönü dikey olamaz | Kapandı, altı yön ve delik bakışında dört duruş ayrı. **Etekte gerekmiyor:** ölçüme göre iki dolgu da düz önden / arkadan girer. Montaj 12 ve 13 için kalıpta duruyor |
| Vida ekseni +x, baş yüzünün işareti | Kapandı: paylar delik yönü boyunca hesaplanıyor. Sola bakan (orta sol) gerçek bantta, z'ye bakan yalnız çizim ve numarada denendi |
| Durum tek sayı, tek vida | Kapandı: bant başına `{ sec, yer, v: [...], tc }`. Vida: yok, elle, sıkı, gevşetilmiş, yeniden sıkı |
| Vida hemen sıkılıyor | Kapandı: hepsi elle, sonra kenarlar, en son braket. Sırayı bozan sebebiyle dönüyor |
| Kısa vida hiçbir deliğe girmez, alyan yalnız brakete | Kapandı: ilk kenar vidası üç delikten hangisine götürülürse oraya takılıyor, kalan ikisi tek harekette |
| Kenar deliği hep "komşu gelince" | Kapandı: `dudak` (üste binen, şimdi vidalanır) ve `gomme` (bekler) ayrı |
| Yanlış duruşta hep braket ucu | Kapandı: bandın kendi sözü olabiliyor. Ön sağda ilk çarptığı parça sonar, üretim üç duruşta da ölçüyor |
| `orta` etek dosyasından | Kapandı, `kabuk-olcu.js` |
| Her kenar deliğinde pirinç somun | Kapandı, delik kaydından |
| Renk hep mor | Kapandı, kayıttan: mor, pembe, sarı |
| Numara yalnız sağa ya da sola | Kapandı: aynı kenardakiler birbirini itiyor. Ön yüzdeki 5 ve 6 üst üste gelmiyor (sınanıyor) |
| Kenarlar hep ön ve arka | Kapandı: kenar adı ve yeri kayıttan (ön sağda "yan kenar", "orta kenar") |
| Tek bant kimliği, tek masa, tek yol | Kapandı: bant listesinden dönüyor |
| İtme tek düz çizgi | Kapandı: yol parça listesi. Ön sağ iki parça, yapay bant üç parça |
| `it:os`, tek yön sorusu | Kapandı |

Bölüme bağlı kalan: hangi bantların birbirini gevşeteceği, takozların ne zaman çekileceği ve sözler. Bunlar `etek.js` içinde.

## Yeni iki bant
| Bant | Kullanıcı ne yapıyor | Tuzak |
|---|---|---|
| Orta sol | Masadaki iki banttan seçer, çevirir, yanını bulur, iter, M3×14 takar, sıkar | Yanında ön sağ durur: orta sola tutulursa arka tekere çarpar (ölçüldü) |
| Ön sağ | Seçer; önden getirir; son 10 mm'yi ayrıca bastırır; M3×14 elle; bir M3×6'yı istediği kenar deliğine; kalan ikisi; orta sağın vidasını yarım tur gevşetir; üç kenar vidasını sıkar; braket vidasını sıkar; orta sağın takozunu çeker | Yanında ön sol durur: sağ köşeye ancak baş aşağı döner, 1 numara somundan 55 mm kaçar |

- Adayların ikisi de gri ve eşit halkalı; renk ancak doğru seçince geliyor. Klavyede Enter cevabı tutmuyor, Tab ile geziliyor.
- İlk bandın "komşu gelince gevşet" sözü gerçek iş oldu. "Takozu çek, dönüyor mu" denemesinin karşılığı da: bağlı bantta takoz çekilince dönmüyor.
- Ön sağda sayılar ölçümden: önden gelirken 9 mm kala perçin somuna değer, duvarın 0,8 mm açılması yeter; yukarıdan 83 mm, yandan 74 mm kala sağdaki sonara çarpar. Esnetme "öneri", önce K55 kuponu.
- Alyan denetimi 2 mm alyanın kısa ucuyla (50 mm kol) her vidada tam tur buluyor. 80 mm kollu alyan 2 numarada yere değer; sözde yazılı.

## Kararlar
- Kayıt sürümü 2. Eski kayıt taşınıyor: takılmış ilk bant takılı kalıyor, sıradaki iş "masadan etek orta solu seç" oluyor.
- Kart "Etek (n / 8 bant)" diyor; sekiz bant bitmeden ✓ ve "Bitti" yok.
- Takoz işinde saydam yerde yalnız 1 numara yazıyor (1254×627'deki örtüşme kapandı).
- Üretim bütün bantları `etek-yollar.json` ve CAD ile karşılaştırıyor; delik, yol, takoz ya da sıra tutmazsa duruyor.
- Köşe bandının modelinde düz yüzde görünen kopuk çizikler ayıklanıyor. Çizgi, iki yanındaki yüzler gerçekten kırılıyorsa kalıyor; orta sağda hiçbir çizgi eksilmedi.
- 1254×627'de ön sağın vida işlerinde bakış alçaldı ve kart yazısı tek satıra indi: tepsideki M3×6 ile 2 mm alyan artık seçiliyor (32×32 pikselde %7'den %14'e, %8'den %24'e).
- Tam bozma koşusu iki boş denetim buldu: dünya sınamasında tepsi boş bir gruptu (hiçbir şeye değemezdi), ön sağın kenar yazıları ada göre değil sıraya göre bakılıyordu. İkisi de düzeltildi; tepsi yerleri ve yazılar zaten doğruydu.

## Ayrı iş: 4. bölümün `oncekiler` denetimi
`parca-esle.js` ile düzeltildi: 127 yerine 133 parça görüyor (üç M6×14 cıvata, üç çekiç somun). 3. ve 4. bölümün üretilen verisi **aynı**, ders metni değişmedi. Bu altıdan dördü (üç cıvata, bir çekiç somun) sayfanın gömülü çiziminde de eksikmiş, şimdi orada: 212'den 216 parçaya çıktı.

## Sınama
Tarayıcı satırlarının hepsi son adayla koşuldu; sayılar "geçti / kaldı".

| Takım | 1254×627 | 1280×720 | 1870×861 |
|---|---|---|---|
| Etek fare | 34 / 0 | 34 / 0 | 34 / 0 |
| Etek acemi (fareyle, ipucusuz) | 112 / 0 | 112 / 0 | 112 / 0 |
| Etek tuzak | 208 / 0 | 208 / 0 | koşulmadı |
| Etek klavye · durum · çekme | koşulmadı | 30 / 0 · 31 / 0 · 11 / 0 | koşulmadı |
| Omuz ve alt kat fare (ortak dosya değişti) | koşulmadı | 50 / 0 ve 41 / 0 | koşulmadı |

| Tarayıcısız | Sonuç |
|---|---|
| Etek mantığı | 253.530 / 0 |
| Eski on bölümün mantığı | hepsi 0 kaldı |
| Bütün dünyalar | 51.795 / 0 |
| Etek bozmaları | 128 bozma. Tam koşuda 126'sı yakalandı; kaçan ikisi sınama düzeltilince tek tek koşuldu, ikisi de yakalandı. Tam koşu ondan sonra yinelenmedi |
| Eski kaydın taşınması | 53 / 0 |

Sınamanın kendisinde düzeltilen: seçim işinde "aday panelin altında" ölçüsünün payı 20'den 8 px'e indi (kartın kutusu, kapalı bildirimin boş yerini de sayıyordu); bildirim denetimi, henüz görünmeyen bildirimi saymıyor.

## Kapanmayanlar
- Köşedeki görüntünün ilk açılışındaki yaklaşık 0,17 saniyelik takılma incelenmedi.
- Orta sağın braket vidası bu turun sonunda yarım tur gevşek kalıyor; arka sağ gelince yeniden sıkılacak. Durum (`tam`) kalıpta var, işi ikinci turda. Bitiş kartı bunu söylüyor.
- Orta solun takozu yerinde kalıyor; sol komşuları gelince çekilecek.
- Ön sağın yan kenarındaki 1, 2 ve 3 numara itiş işinin bakışında dar açıda; numaraları yanında yazılı, delikler vida işinde açıkta.
- Eski kusur: elektronik katı fare turu 42/1 (tepside %7 görünen iki küçük parça). Bu turda koşulmadı.

## Denenmedi
- Gerçek parça: hiçbir bant basılmadı. Esnetme, gevşetme sırası, 33 ya da 34 mm tahta öneridir.
- Kablolar CAD'de yok; "yolunda kablo kalmasın" yalnız söz.
- Dokunmatik ekran, Edge dışında tarayıcı.

Yeni görüntüler: `blok9-aday/ekran/` altında `6-hangi-bant.png` (seçim), `7-son-on-mm.png` (ön sağın ikinci itişi), `8-uc-bant.png` (bitmiş hâl).

# Kalan bantlar, ikinci tur (altı bant): ön dolgu, ön sol, arka sağ + acil stop (27.12.2026)

Aday `8626b009ab89c3822fb5e5124476891a`, 48 iş, kart "6 / 8 bant". Canlı sayfa değişmedi (`0ea8ba5e2645c664d663c0eb210b7a8a`).

## Yapılan
| Bant | Kullanıcı ne yapıyor | Tuzak |
|---|---|---|
| Ön dolgu | Seçer, önden iter, sağ kenarına iki M3×6 takar ve sıkar. Braketi yok, 1 numarası yok | Yanında arka dolgu durur: sonar deliği yok, ince dili ters yanda |
| Ön sol | Seçer, önden getirir, son 10 mm'yi bastırır, 1 numara ve beş kenar vidası; orta solun vidasını yarım tur gevşetir | Yanında arka sağ durur. Asıl tehlike tersi: ön sol yarım tur dönünce arka sağın yerine de girer ve dört vidası tutar |
| Arka sağ | Seçer; acil stopu geçici kutusundan söküp banda takar (baş üstte, somun ve kontak altta), bandı sağ yandan iter, vidalar, orta sağın gevşek vidasını yeniden sıkar, A01 ile A02'yi bağlar, iki takozu çeker | Yanında arka sol durur: üstündeki büyük delik ana anahtarın |

- Bütün sayılar CAD ağından ve `etek-yollar.json`'dan; üretim ikisini de karşılaştırıyor, tutmazsa duruyor.
- Acil stopun çizimi yeni dosyada: `src/modeller/acil-stop-parca.js`. Somunun ölçüsü kayıtta yok, çizim temsilî ve öyle yazıyor.
- "Mantar yeniden sınanmadan robot çalıştırılmaz" ve "mantar robotu gerilimsiz yapmaz" işte, parça adında ve bitişte yazılı.
- `govde-cad.js`'e üç bandın CAD kaydı girdi; o dosyayı kullanan omuz ve alt kat bölümleri bu yüzden yeniden koşuldu.

## Kalıp denetimi (`blok9-denetim-kalip.md`): kaynakta tek tek bakıldı
| Madde | Durum |
|---|---|
| K1 braketsiz bantta kayıt geçersiz | Kapandı: "bağlı" tanımı kalıpta, braket yoksa bütün kenar vidaları |
| K2 dolgu itilirken çökme | Kapandı: braketsiz bantta başvuru deliği ilk kenar deliği |
| K3 dolgu hiç bitmiş sayılmıyor | Kapandı: aynı "bağlı" tanımı |
| Ö1 doğru alyana yanlış sebep | Kapandı: söz artık boş delikleri söylüyor |
| Ö2 yol parçaları tek doğrultuda | **Açık, montaj 12–13 öncesi.** Etekte gerekmiyor: sekiz bandın yolu tek doğrultu. Göğüs ve omuz bantları önce yandan sonra aşağı iner, kurulamaz |
| Ö3 alyan ve M3 gömülü | Sözde ve mantıkta kapandı (vida kaydından okunuyor). **3B'de açık, montaj 12–13 öncesi:** vida modeli, diş adımı ve gevşeme payı hâlâ M3 |
| Ö4 bölüme özel ölçü kalıpta | Kapandı: somun, flanş ve sac bandın kaydından. Diş adımı Ö3 ile aynı kalıntı |
| Ö5 yeniden sıkma işi yok | Kapandı: `tamSik`; orta sağ arka sağla yeniden sıkılıyor |
| Ö6 tek bozuk bant bütün kaydı siliyor | Kapandı: `onar` sağlam bantları tutuyor, kullanıcıya söylüyor |
| Ö7 sözler orta banda göre | Kapandı: duruş sözleri bant başına, komşu adı delikten |
| Ö8 dolguda olmayan vidaya bakış | Kapandı |
| Ö9 korunmayan sözler | Kapandı: denetçinin bozmaları listeye girdi, hepsi yakalanıyor |
| k1–k5 | Kapandı |

## Sınama
Tarayıcı satırlarının hepsi bu adayla; sayılar "geçti / kaldı".

| Takım | 1254×627 | 1280×720 | 1870×861 |
|---|---|---|---|
| Etek fare | 58 / 0 | 58 / 0 | 58 / 0 |
| Etek acemi | 230 / 0 | 230 / 0 | 230 / 0 |
| Etek tuzak | koşulmadı | 381 / 0 | koşulmadı |
| Etek klavye · durum · çekme | koşulmadı | 57 / 0 · 31 / 0 · 15 / 0 | koşulmadı |
| Omuz fare | koşulmadı | 50 / 0 | koşulmadı |
| Alt kat fare | koşulmadı | 41 / 0 | koşulmadı |

| Tarayıcısız | Sonuç |
|---|---|
| Etek mantığı | 1.901.824 / 0, eski on bölümün mantığı 0 kaldı |
| Bütün dünyalar | 55.139 / 0 |
| Etek bozmaları | 216. Tam koşuda 210'u yakalandı; kaçan altısına sınama eklendi, altısı da tek tek yakalandı |

Mantık, dünya ve bozma `8852480d` adayının kaynağıyla koşuldu. Sonra yalnız `etek-bolum.js` (bakış ve yazı yerleri) ile `tur-bolum.mjs` değişti; o değişikliği tarayıcı koşuları gördü.

## Kapanmayanlar
- Yukarıdaki Ö2, Ö3 ve Ö4 kalıntısı: gövde bantlarına başlamadan.
- Sekiz bandın son ikisi (arka dolgu, arka sol) sonraki turda.
- Köşedeki görüntünün ilk açılışındaki yaklaşık 0,17 saniyelik takılma.

## Denenmedi
- Gerçek parça: hiçbir bant basılmadı. Esnetme, gevşetme sırası ve takoz boyu öneridir.
- Acil stopun markası kesin değil; boyun, somun ve kontak ölçüsü gelince bakılacak. Bandın altından tel bağlamaya elin sığdığı ölçülmedi.
- Dokunmatik ekran, Edge dışında tarayıcı.

# Kalan bantlar, üçüncü tur (sekiz bandın sonu): arka dolgu, arka sol + ana anahtar (28.12.2026)

Aday `4ad099b0f88977f8455dbcf12abd2def`, 64 iş, kart "8 / 8 bant", bitiş kartı yazıldı. Canlı sayfa değişmedi (`0ea8ba5e2645c664d663c0eb210b7a8a`).

## Yapılan
| Bant | Kullanıcı ne yapıyor | Tuzak |
|---|---|---|
| Arka dolgu | Seçer, arkadan iter, sağ kenarına üç M3×6 takar ve sıkar. Braketi yok | Yanında arka sol durur. Deliğin arkasında pirinç somun yoksa arka sağın yerine ön sol takılmış demektir: yanlışlık burada ortaya çıkar, iş bunu söylüyor |
| Arka sol | Ana anahtarı geçici kutusundan söker, masada banda alttan takar, bandı soldan 90 mm kalana kadar getirir, G03'ü GİRİŞ'e, G04 ile G07'yi ÇIKIŞ'a bağlar, bandı kapatır, 1 numara ve altı kenar vidası, orta solun gevşek vidasını yeniden sıkar, takozları çeker | Son bant, seçecek yanlış aday kalmadı. Yanlış saplama, telsiz kapatma ve anahtarı üstten sokma sebebiyle reddediliyor |

- Arka sol iki parçada geliyor, çünkü yerine oturunca saplamalara el girmiyor. Açıkta dururken altında uzun takoz var (öneri).
- G04'ün 200 mm'si geçici kutuya yetiyor, banda yetmiyor: yaklaşık 400 mm yenisi (öneri). G03 ile G07 90 mm açığa tahmin boylarla yaklaşık 7 mm payla yetiyor.
- Saplamaların verev dizilişi ve hangisinin GİRİŞ olduğu temsilî. Verev seçildi ki aralıktan ikisi de görünsün.
- Kalıba tek ek: iki parçalı itişin arasına engel konabiliyor (`ara`). Seçilecek adayı olmayan bant da artık sorunsuz sıraya giriyor.
- Yeni dosya: `src/modeller/ana-anahtar-parca.js`.

## Kareye bakınca düzelen
- Kutudaki G03 arka dolgunun içinden, takılı G04 arka solun duvarından geçiyordu.
- Bağlanacak tellerin ucu bandın arkasında saklıydı; şimdi arkadaki aralıktan dışarı sarkıyor.
- GİRİŞ saplaması bandın kenarının arkasında kalıyordu.
- Tepsideki kenar vidaları talimat kartının altındaydı.
- Seçim halkası arka solun yan kenarına, boşluğa düşüyordu.
- Küçük ekranda (1254×627) arka bantların kenar vidası tepside zor seçiliyordu (en çok %7–10 görünür); bakış ve tepsi yeri değişti, artık %12–13.

İlk üçü için kalıcı sınama eklendi; sonuncusunu tur denetliyor (sınır %12).

## Bağımsız denetim (`blok9-denetim-son-iki.md`)
Kritik yok. Ölçüler ve durum makinesi denetçinin kendi betiğiyle tuttu.

| Madde | Ne yapıldı |
|---|---|
| Ö1 G06 bant kapanınca erişilemez | İşlendi: önceden söyleniyor. 28.12 kararından sonra koşulsuz: G06 bağlı gelir, sökülür, G03'ün üstüne döner |
| Ö2 0 V ölçümü ve kapak | İşlendi: "0 okumadan saplamaya dokunma" |
| Ö3 şaseye kaçak ölçümü | İşlendi: bitişte ayrı satır |
| Ö4 adlar kutuda kalıyor | İşlendi: saplamaların yanına da yazılıyor |
| Ö5 "elin alttan girer" yanlış | İşlendi: 78 mm'lik aralık, alttan teker kapatıyor |
| Ö6 103 mm kesin deniyor | İşlendi: iki kayıttan küçüğü (97) ve "tahmin" |
| Ö7 fazla G04 tekere sarkar | İşlendi |
| Ö8 kaçan dokuz bozma | İşlendi: dokuzu da listede, ayrıca dokuz yeni bozma |
| k1 kart 8 / 8'i braket vidasında gösteriyor | Bilerek kaldı: kart takılı bandı sayar. "Bitti" yalnız her iş bitince |
| k2–k5 | İşlendi |

## Sınama
Hepsi bu adayla; sayılar "geçti / kaldı".

| Takım | 1254×627 | 1280×720 | 1870×861 |
|---|---|---|---|
| Etek fare | 74 / 0 | 74 / 0 | 74 / 0 |
| Etek acemi | 297 / 0 | 297 / 0 | 297 / 0 |
| Etek tuzak | koşulmadı | 503 / 0 | koşulmadı |
| Etek klavye · durum · çekme | koşulmadı | 74 / 0 · 31 / 0 · 19 / 0 | koşulmadı |

| Tarayıcısız | Sonuç |
|---|---|
| Etek mantığı | 4.334.121 / 0 |
| Eski on bölümün mantığı | hepsi 0 kaldı |
| Bütün dünyalar | 59.100 / 0 |
| Etek bozmaları | 299 / 299. İlk koşuda üçü kaçtı (iki söz, halkanın saplamadaki yeri); üç denetim eklendi, üçü tek tek yinelendi. Öbür 296 yinelenmedi: ürün değişmedi, sınamalar yalnız sıkılaştı |

## Karar bekleyen
- **Ana anahtarın iki saplamasını ne örtecek?** GİRİŞ akü takılıyken OFF'ta da gerilimli, altında geçici kutudaki gibi bir kapağa yer yok. Bölüm "karar verilmeden akü fişini takma" diyor.
- ~~İlk şarj arka soldan önce mi yapılacak?~~ **Kapandı (28.12): evet, önce.** Kablaj 17'den sonra, arka sol bant takılmadan. G06 bölüme bağlı gelir.

## Kapanmayanlar
- Kalıp denetiminin Ö2'si ve Ö3'ün 3B kısmı: montaj 12–13 öncesi.
- Anahtarın banda nasıl tutturulacağı kayıtta yok. Saplama ile alttaki cıvata başı arası hesapta en kötü 0,5 mm.
- G06 çizilmedi: şarj girişinin yeri CAD'de yok. XT60'ın hangi banda geleceği de belirsiz.
- `kamera.js` içindeki `sigdir` son kaydırmadan sonra yeniden bakmıyor: nokta kameraya çok yakınsa çerçevenin dışında kalabiliyor. 1870×861'de arka solun kenar vidası böyle ekranın altına düştü; en az uzaklık büyütülerek düzeldi. Ortak dosya öbür bölümleri de etkilediği için ona dokunulmadı.
- Köşedeki görüntünün ilk açılışındaki yaklaşık 0,17 saniyelik takılma.

## Denenmedi
- Gerçek parça: hiçbir bant basılmadı, anahtar elde değil. Uzun takoz, 90 mm açık durma, 400 mm tel ve sıkma sırası öneridir.
- Elin 78 mm'lik aralığa sığması.
- Dokunmatik ekran, Edge dışında tarayıcı.

Görüntüler: `blok9-aday/ekran/` altında `16`–`25`.
