# kablaj: Lale kablolama rehberi

Kabloyu bağlayacak kişi için tek dosyalık, internetsiz açılan rehber. Aşama aşama hangi telin nereye gittiğini,
nasıl kesileceğini, etiketleneceğini ve hangi ölçümle kontrol edileceğini gösterir.

## Açmak
`index.html` dosyasına çift tıkla; tarayıcıda açılır. İnternet gerekmez.
İşaretlerin o tarayıcıda saklanır; başka cihaza taşımak için Açık sorular › İlerleme kaydı'ndan dışa / içe aktar.

## Kablo tahtası
Üst şeritte **Kablo tahtası** (`#tahta`), Başla sayfasında da bağı var. Her bölge ayrı bir tahta; bölge kendi bakışıyla çizilir (üstten, önden ya da arkadan; tahtanın kenarında nerede durduğun yazar). Her adımda tek uç:
hangi tel, hangi renk, nereye. Hedef uç yanıp söner, yanında "BURAYA" yazar; tel takılınca **Taktım**'a bas, sıradakine geçer.
Telefonda ilk ekranda kaydırmadan: kısa talimat, uyarı şeridi (dokununca tam metin), tahta, Taktım. Telin öbür ucu ekrana sığmıyorsa tahta "Bu uç" / "Öbür ucu" diye ikiye bölünür.
Liste 11 bölgeyi ilk aşamalarına göre sıralar, her birinin yanında "hazır" ya da "henüz hazır değil" yazar; üstte "Sıradaki iş" satırı işaretlenmemiş ilk ucu gösterir.
Hangi bölgenin hazır olduğu listede yazar. Çok damarlı fiş tek adımda takılır; bu yüzden bir tahtada uç sayısı uç adımı sayısından fazla olabilir. Hazır olmayan bölgenin tahtası açılmaz; o uçları kablo kartında işaretle.
Akü pabuçlarından önce bir durak var (adım 81): ilk enerji kapı 10'daki tezgâh kaynağıdır, durak ondan önce bütün bölgelerin akü öncesi
uçlarını ve kapı 1–9'u sayar. Eksik varken **Sıradaki** önce eksik listesini gösterir, geçmek için ayrıca onay ister (kilit değil).
Aynı enerji kapısı kutusu kapı 10, 11 ve 13 sayfalarının başında da var (doğrudan bağ, Kontrol kapıları listesi, aşama sayfası, yazdırma):
eksik varken ölçümler perdenin arkasındadır, görmek için ayrıca onay istenir. Kapı şeridi enerji kapısı eksikken kapı 10'a ve sonrasına değil,
onaylı durağa ya da ilk eksik uca götürür. Kapı 13'ün başında servo fişlerini enerji yokken çıkarma eylemi, yükte ölçümünün önünde
"enerjiyi kes, o hattın servolarını tak" sözü yazar.
Kapı 10'un alt adım 1 ve 2'si tahtada ayrı adımdır (82, 83); akü pabuçları 85 ve 86. Akü pabucu işaretliyken akü öncesi bir adım açılırsa üstte uyarı çıkar. Enerji kapısı eksikken akü ucunu işaretlersen (tahtada da kablo kartında da) kaç uç / kapı eksik olduğu ve ilk eksiğe bağ çıkar; işaretlemek için iki ayrı onay gerekir. Katları ayrı yerden bakılarak çizilen bölgede her panel ve her kat kendi sağ / sol yazısını taşır. Pin adı parçanın üstünde yazmıyorsa tahta kablo kaydındaki damar adını yazar; pin sırası kayıtta yoksa çizimde "sıra temsilî" yazar: pini renkten tanı.
Tahtadaki yerler ve tel yolları öneridir (ölçekli değil); uç ve tel bilgisi kayıttan. Güvenlik uyarıları kablo kartından gelir.
Adım adresi: `#tahta/taban-k1/24`; yakından bakış `#tahta/taban-k1/24/a`; damar ucuyla: `#tahta/taban-k1/G05.1b`.

## Telefona taşımak
- `index.html` tek dosyadır; kabloyla, bulut klasörüyle ya da kendine e-postayla telefona at.
- Android'de dosya yöneticisinden dosyaya dokun, tarayıcıyla (ör. Chrome) aç. iPhone'da Dosyalar uygulamasından açmak denenmedi; açılmazsa bilgisayarda kullan.
- İşe başlamadan dene: bir kutuyu işaretle, tarayıcıyı kapat, dosyayı yeniden aç. İşaret duruyorsa saklama çalışıyor.
- Montaj rehberi bağları yan klasördeki `rehber/index.html` dosyasını açar; yalnız bu dosyayı taşırsan o bağlar telefonda açılmaz (kablolama için gerekmez).

## Yazdırmak: hangi set
Üst şeritte **Yazdır** (`#yazdir`): her seçeneğin yanında yaklaşık sayfa sayısı yazar. Bağlantı önce önizleme açar, oradaki “Yazdır”a bas.
A4 dikey, ölçek %100; kutular boş basılır, kalemle doldurulur. Siyah-beyaz yazıcı yeter.

| set | ne basılır | sayfa (A4) |
| --- | --- | --- |
| **En az kâğıt** (kartlara ekrandan bakacaksan) | her aşamanın “özet + kapı” föyü, etiket yazma listesi, uç malzemesi | ≈ 44 |
| **Tam kâğıt** (yalnız kâğıtla çalışacaksan) | kurallar ve sözlük, kesim listesi, etiket listesi, uç malzemesi bir kez; her aşamadan önce o aşamanın föyü | ≈ 165 (çift yüzde ≈ 83 yaprak) |

Tek tek: `#yazdir/asama/N` föy (kartlarıyla), `#yazdir/asama/N/ozet` kartsız föy, `#yazdir/kablo/G12` tek kart, `#yazdir/kapi/10`,
`#yazdir/parca/ESP32`, `#yazdir/kesim`, `#yazdir/etiket`, `#yazdir/uc`, `#yazdir/kurallar`, `#yazdir/tum` (bütün rehber, ≈ 296 sayfa).
Altbilgide ne basıldığı, kablo tablosu sürümü, üretim zamanı ve sayfa n / N; uzun kartın devam sayfasında “kimlik (devam)”.

## Yeniden üretmek
Robot klasöründen (Windows konsolunda Türkçe karakter sorunu olursa önce `PYTHONIOENCODING=utf-8`):
```
python kablaj/uret.py        # doğrular, veri/model.json ve index.html yazar (yalnız Python standart kütüphanesi)
python kablaj/denetim.py     # model.json'u kablolar.json'la bağımsız karşılaştırır; hata varsa çıkış 1 (T9 tahta sınaması için Node gerekir)
python kablaj/sayfa_olc.py   # Yazdır menüsündeki sayfa sayılarını ölçer (Edge ile, ≈ 10 dk), sablon/71-sayfa.js yazar, uret.py'yi yeniden çalıştırır
```
`uret.py` doğrulama hatasında hiçbir şey yazmadan çıkış 1 verir. kablolar.json ya da `kaynak/*.json` değişince ilk ikisini,
kart / föy içeriği ya da baskı biçimi değişince üçüncüsünü de çalıştır (`--tumsuz`: bütün rehberi atlar).

## Klasör: elle düzenlenen ve üretilen
| yol | ne | kim yazar |
| --- | --- | --- |
| `../planlama/adim3/kablolar.json` | tek kablo kaynağı (74 kablo, 175 damar); rehber onu yalnız okur | elle (proje kaydı) |
| `kaynak/yuzler.json` | parça yüzleri: uç yerleşimi, kart yazıları | elle |
| `kaynak/sira.json` | 13 aşama, iş sırası, 13 kapının ölçümleri, sözlük | elle |
| `kaynak/ek.json` | etiket biçimi, 22 AWG renk önerisi, kısa teyitler, çelişkiler | elle |
| `kaynak/kart-ek.json` | kart ekleri: DUR maddeleri, yapılış, ara eleman, EK, boşta kalan uçlar, karar bekleyen damarlar | elle |
| `kaynak/konum.json` | parçaların gövdedeki yeri | elle |
| `kaynak/tahta.json` | kablo tahtası, bütün bölgelere ortak: tahta metinleri, bakışlar, parça görünüşleri | elle |
| `kaynak/tahta/<bölge>.json` | bir bölgenin tahtası: katlar, parçaların tahtadaki yeri, geçitler, bölgeye özgü yazılar; yeni bölge için `BOLGE-TARIFI.md` | elle |
| `sablon/` | `sayfa.html`, `stil.css`, `yazdir.css`, `*.js`; yapısı `sablon/MIMARI.md` | elle (kod) |
| `sablon/71-sayfa.js` | baskı sayfa sayıları | `sayfa_olc.py` üretir, elle değiştirme |
| `veri/model.json` | birleşik model; alanlar `MODEL.md` | `uret.py` üretir, elle değiştirme |
| `index.html` | rehberin kendisi (CSS, model, JS gömülü; dış kaynak yok) | `uret.py` üretir, elle değiştirme |

## Bilgi nereden: dört sınıf
| rehberde | anlamı |
| --- | --- |
| düz yazı | kayıt: kablolar.json'da ya da proje belgesinde yazılı |
| `yaygın düzen` / `veri sayfası` | araştırma: veri sayfası ya da yaygın kart düzeni; kart üstü yazıyla eşleştirilir |
| `öneri` (kesik çerçeve) | bu rehberin önerisi |
| `kayıtta yok` | hiçbir kaynakta yok; yerinde bakılıp kutuya yazılır |

Kayıtta olmayan yer, ölçü ya da değer uydurulmaz. `tahmin ≈` boylar kesme ölçüsü değildir: önce yerinde iple ölçülür.

## Bilinen sınırlar
- Çok damarlı kartlar bir A4'ten uzun; kâğıtta kart, damar bloğu ve uç sayfa arasında bölünür, devam sayfası başlığı ve damar kimliği yazar.
- Kablo yolu ve demet içi sıra kayıtta yok: bağlantı çizimi yalnız iki ucu gösterir, yolu değil.
- Kart üstü yazıların bir kısmı araştırma (klon kartlar değişir); kart gelince eşleştir.
- Kablo tahtasında yalnız listede "hazır" yazan bölgeler açılır; tahtadaki tel yolu gerçek geçiş yeri değildir. Yeri kayıtta olmayan geçit kesik çizgili daire, parçanın robottaki yönü kayıtta yoksa uçların yeri temsilîdir (kartta yazar). Bazı uçlarda (ör. bara uçları) aşama uyarısı çıkar: uyarıda yazan aşamadan önceki bütün bölgelerin uçları işaretli değil (tahtası olmayan bölgeler de sayılır; o uçları kablo kartında işaretle).
- İlerleme yalnız o tarayıcıda; tarayıcı verisi silinirse gider. Uzun işte ara ara dışa aktar.
