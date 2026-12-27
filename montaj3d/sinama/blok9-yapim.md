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
