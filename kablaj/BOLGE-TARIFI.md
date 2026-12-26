# Yeni bölge tahtası: adım adım tarif

Kablo tahtasına bir bölge eklemek için motora dokunulmaz; yalnız bir bölge dosyası yazılır.
Ortak kısım (yazılar, fiiller, bakışlar, parça görünüşleri) `kaynak/tahta.json` dosyasında,
bölgenin kendisi `kaynak/tahta/<kimlik>.json` dosyasında. Alanların tamamı `MODEL.md` "Kablo tahtası" bölümünde.

Temel kurallar (bütün bölgelerde aynı):

- Kayıtta olmayan şey uydurulmaz. Yer, yön, geçit kayıtta yoksa "kayıtta yok" ya da "temsilî" denir.
- Rehberin eklediği her şey (yerleşim, tel yolu, sıra, geçit seçimi) öneridir; bölge dosyası `"sinif": "oneri"` taşır.
- Güvenlik cümlesini tahta yazmaz: bölge dosyasına "canlı", "enerji", "DUR" gibi uyarı cümlesi girmez; uyarılar kablo kartından gelir.
- "BURAYA" ve nabız yalnız şimdi takılan uçta; hiçbir yazı enerjiyi erken vermeye itmez.
- Dosya CRLF satır sonuyla, UTF-8 (BOM'suz) yazılır.

## 1. Kimlik ve dosya

1. Bölgenin adını `kaynak/konum.json` içindeki parçaların `bolge` alanından al (ör. `kol sağ`).
2. Kimlik bu addan türer: küçük harf, Türkçe harfler sadeleşir, harf / rakam dışı her şey tire (`kol sağ` → `kol-sag`, `etek (F1)` → `etek-f1`).
   Listedeki kimliği `#tahta` sayfasındaki satırdan ya da `veri/model.json` `tahta.bolgeler[].kimlik` alanından da okuyabilirsin.
3. Dosyayı `kaynak/tahta/<kimlik>.json` adıyla aç. Dosya adı, `kimlik` alanı ve bölge adından türeyen kimlik aynı olmazsa üretim durur.
4. Bölgenin kodsuz adı başka bir bölgenin adının başı gibi okunuyorsa (`taban` ile `taban alt kat`) görünen ad ver: `"ad": "taban güç paneli"`.
   Ad listede, enerji kapısı kutusunda ve üst yolda yazar; kimlik ve rota (`#tahta/taban-k1`) değişmez. Ad 1–40 harf, kodsuz, bölgeler arasında tek.
5. İlk sürümde `"hazir": false` yaz. Bölge doğrulanmadan (bölüm 7) `true` yapılmaz; `false` iken liste "henüz hazır değil" yazar, tahta açılmaz.

```json
{
 "kimlik": "kol-sag",
 "bolge": "kol sağ",
 "hazir": false,
 "sinif": "oneri",
 "aciklama": "kol sağ: önden bakış. Yerleşim, geçitler ve bu bölgeye özgü sözler rehberin önerisidir.",
 "bakis": "onden",
 "metinler": {},
 "katlar": [],
 "parcalar": {},
 "gecitler": []
}
```

## 2. Bakış (nerede durulur)

Tahta işi yapanın durduğu yerden çizilir. Üç bakış var (`kaynak/tahta.json` `bakislar`):

| bakış | ekran | çerçeve yazıları | ne zaman |
| --- | --- | --- | --- |
| `ustten` | robotun önü aşağıda; ekranın sağı robotun sağı | ARKA / ÖN; "ekranı ters çevir" notu yalnız burada | plaka üstünde çalışılan katlar |
| `onden` | robotun önündesin; ekranın sağı robotun sağı | ÜST / ALT · robotun önündesin | dik duran parçalar, kol, göğüs ön yüzü |
| `arkadan` | robotun arkasındasın; robotun sağı ekranın solunda | ÜST / ALT · robotun arkasındasın; sağ / sol yazısı yer değiştirir | gövde hub'ı, göğüs ekranının arkası gibi arkadan çalışılan yer |

- Bakış kat başına seçilir (`katlar[].bakis`); verilmezse bölgenin `bakis` alanı geçerlidir.
- Hangi taraftan çalışıldığı kayıttan çıkmıyorsa `onden` seç ve bölge yazısında yerin temsilî olduğunu söyle.
- Sağ / sol sözü her yerde "robota önden bakanın sağı"dır; çerçevedeki etiketleri motor bakışa göre hesaplar.
- Katlar ayrı bakışla çiziliyorsa (ör. omuz `onden`, kol `arkadan`): tek çerçeve yazısı bütün katlar adına konuşmaz. Motor kendisi kurar:
  bölünmüş adımda ("Bu uç" / "Öbür ucu") her panelin üstünde o panelde görünen katın sağ / sol yazısı ve bakış adı; bir görünümde iki
  bakış birden görünüyorsa (bütün tahta, iki katı gören panel) her kat plakasının üstünde kendi yön satırı; çerçeve yalnız tek bir katın
  göründüğü tek panelde yazılı, öbür durumlarda boş. Bölge dosyasına bunun için alan yazılmaz; `tahta_sina.js` her paneli sınar.

## 3. Katlar

Her kat tahtada bir bant. Alanlar: `kimlik`, `konum_kat` (konum.json `kat` adı), `ad_anahtar` (bant adının `metinler` anahtarı), `bakis`, `sinir_mm`, `raf_w`.

- `sinir_mm` bakışa göre: üstten bakışta `x0, x1, z0, z1`; önden / arkadan bakışta `x0, x1, y0, y1` (mm, konum.json eksenleri: +X robotun sağı, +Y yukarı, +Z ileri).
- Sınırı parçaların konum.json merkezlerini ve boylarını kapsayacak kadar seç; bilmediğin kenarı uydurma, parçaların uç değerlerinden pay bırak.
- Çerçeve dar seçilirse yerleşim parçaları 50 birimden yakın dizer ve `uret.py` "… katında bazı parçalar arası 50 u'dan dar" uyarısı verir: komşu kartların pin yazıları birbirinin pinine yaklaşır. Önce çerçeveyi plakanın kayıtlı ölçüsüne kadar genişlet (taban-alt-kat üst kat: alt plaka 346 mm, çerçeve x ±135 mm), sığmıyorsa gerekçeyi bölgenin `aciklama`sına yaz.
- `konum_kat`: konum.json parçaların katını veriyorsa yazılır. Katı kayıtta yoksa (`kat` null, ör. kol servoları) `konum_kat` yazılmaz;
  her parçaya `kat` yazılır (bölüm 4) ve `sinir_mm` parçaların merkezlerinden seçilir.
- `raf_w`: yeri kayıtta olmayan parçaların durduğu raf şeridinin genişliği.
- Ölçek gerekirse bölgenin `olcek` alanıyla değişir (ortak değerin üstüne biner).

## 4. Parçalar

`parcalar` {parça adı: {gorunus, kat, raf, boyut, yon}}. Parça adı kablolar.json / konum.json adıyla birebir aynıdır.

- `gorunus`: kitaplıktaki çizim (aşağıda). Kitaplıkta olmayan görünüş üretimi durdurur.
- `kat`: parçanın katı; verilmezse konum.json'daki katı (`katlar[].konum_kat` ile eşleşen kat). Konumda kat yoksa (yeri kayıtta olmayan,
  rafa konan parça da) `kat` yazılır; yazılmazsa üretim "… parçasının katı belli değil" diye durur.
- `raf`: yeri kayıtta yoksa raftaki sıra (1, 2, …). Yeri kayıtta olan parça rafa konmaz.
- `boyut`: [en, boy] tahta birimi; verilmezse görünüşün varsayılan boyu.
- `yon`: parçanın robottaki yönü, yalnız kayıtta ya da CAD'de dayanağı varsa: `{"aci": 0 | 90 | 180 | 270, "ayna": false, "dayanak": "…"}`.
  Önce aynalanır, sonra saat yönünde döner. Yön yoksa uçların yeri temsilîdir; kartta "uçların yeri temsilî" notu kendiliğinden çıkar. Barada yön verilmez.

Pin adı (uydurulmaz). Tahtadaki her pinin adı şu sırayla bulunur:

1. Parça yüzünün pin adı: `kaynak/yuzler.json` ucunda `nokta_etiketi`, klemens adı, `kart_yazisi` ya da `uc_adi`; grup adı ancak o gruptaki tek
   pine düşüyorsa (aynı parçada başka pinle paylaşılan "servo fişi" pin adı değildir).
2. Yoksa pini kullanan damarın kablo kaydındaki adı (`planlama/adim3/kablolar.json` damar `ad`, ör. servo uzatmasında `V+` / `GND` / `sinyal`).
3. O da yoksa "adı kayıtta yok".

Yüzde ad yoksa ve parçanın gerçek pin yazısı biliniyorsa ad `yuzler.json` ucuna (`kart_yazisi` ya da `nokta_etiketi`) kaynağıyla yazılır;
tahta dosyasına pin adı girmez. Pin sırası kayıtta yoksa (çok pinli fişte yerleşim `yaygin-duzen` / `bilinmiyor`, ya da ad kayıttan geliyorsa)
çizimin üst satırında "sıra temsilî" damgası, kartta not çıkar; renk çipi ve tel rengi vurgulanır. Bu kendiliğinden olur, alan yazılmaz.

Görünüş kitaplığı. Yeni görünüş üç yere birden eklenir:

1. `sablon/26-tahta-ciz.js`: `R.<görünüş> = function (pt, p, o) { … }` (ya da `R["<görünüş>"]`) çizicisi; yalnız şekil çizer, yazı ve uyarı yazmaz.
2. `sablon/stil.css`: `.th-<görünüş>` ve parçalarının renkleri (açık ve koyu tema değişkenleriyle).
3. `kaynak/tahta.json` `gorunusler`: `"<görünüş>": [en, boy]`.

Bugün kitaplıkta: `aku`, `xt60`, `sigorta-yuvasi`, `bara`, `sigorta-kutusu`, `role`, `modul`, `delikli-kart`, `servo`, `motor`
(dişli motor: üstten yatık silindir; mil yönü kayıtta olmadığı için çizilmez).

## 5. Geçitler

Bölgenin dışına ya da katlar arasına giden tel geçitten çıkar. Alanlar: `kimlik`, `no`, `ad`, `kayit_gecis`, `yer` {kat: {x, z} ya da {x, y}}, `katlar_arasi`, `ara`, `hedef_bolgeler`, `hedef_parcalar`, `sinif`, `dayanak`, `ayni_plaka_kat`, `kablolar`, `not`.

Her geçidin sınıfı açık yazılır:

| sınıf | ne zaman | zorunlu |
| --- | --- | --- |
| `kayit` | kayıtta adı geçen geçiş (konum.json geçişleri) | `kayit_gecis` kayıttaki adla aynı |
| `ayni-plaka` | iki kat aynı plakada, arada delik yok | `ayni_plaka_kat`, `dayanak`; konum.json `taban_plani` ile denetlenir |
| `bilinmiyor` | geçiş yeri kayıtta yok | `kayit_gecis` null; çizimde kesik daire, yazıda "geçiş yeri kayıtta yok" |

- `kayit_gecis` doluysa sınıf verilmese de `kayit` sayılır; boşsa sınıf yazılmazsa üretim durur.
- `yer` anahtarları katın bakışına göre: üstten katta `x, z`, önden / arkadan katta `x, y`.
- Kat geçen tel geçidi tel başına seçer: `kablolar` listesinde kabloyu anan katlar arası geçit, yoksa iki katta da yeri olan en yakın katlar arası geçit. Hiç yoksa üretim durur.
- `tel_gecitleri` yazılmamış tel en çok bir katlar arası geçitten geçer ve bölge dışına tek geçitten çıkar (önceki biçim).
- Sıralı geçit (yol noktası): yol üstündeki kayıtlı geçiş (ör. kolda ön kol ara duvar çentiği, gövde yan duvarındaki omuz deliği) `ara: true`
  geçittir: tek katta yeri olur, `katlar_arasi` ve hedefi olmaz; tel o katta geçidin yerinden geçer. Kayıtta olmayan geçiş uydurulmaz.
- `tel_gecitleri` {kablo: [geçit kimliği, ...]}: telin geçitleri, bu bölgedeki uçtan öbür uca sırayla (iki ucu da bölgedeyse A ucundan B ucuna).
  Bölge dışı ucun çıkış geçidi listenin ucundadır; aradaki her geçit ya katlar arasıdır (kat değiştirir) ya da yol noktasıdır (`ara`). Listedeki
  çıkış geçidi tek olmalı, son geçitten sonra tel öbür ucun katında olmalı; değilse üretim durur. Liste yalnız kayıttaki geçiş sırasından yazılır;
  sıra kayıtta açık değilse çıkarım `aciklama`ya ve açık sorulara yazılır.
- Sıralı geçitli telde her geçidin numaralı dairesi çizilir; öbür uç kutusu ve satırı geçitleri bu uçtan öbür uca sırayla yazar
  ("geçit 4 → 2 → 3 → 1"); bölünmüş tahtada "Bu uç" panelinde görünmeyen geçitler öbür panele alınır (okunur ölçeğe sığdığı kadar), sığmayan
  geçit kenarda "geçit N" okuyla gösterilir. Listesi olmayan telde öbür uç kutusu yalnız çıkış geçidini yazar (hazır bölgeler değişmez).
- Tel, yolunda olmayan geçidin dairesinin üstünden geçmez (üretim yolu o dairenin çevresini pahalı sayar; sınama sayar).
- Bölge dışına giden tel de önce `kablolar` listesinde kabloyu anan (katlar arası olmayan) geçidi seçer; yoksa öbür ucun parçasını ya da
  bölgesini hedefleyen ilk geçit. Aynı bölgeye iki geçit varsa (ör. etekte mantar deliği ve güç paneli yanı, ikisi de taban (K1)'e)
  kayıtlı geçidin `kablolar` alanını yaz, yoksa tel ilk geçide düşer.
- Geçidin çizimdeki yeri (kayıtta yoksa temsilî yer) plaka adı yazısının satırına (plakanın üst kenarından ilk ~15 mm) ve başka bir geçidin
  işaretinin tel yolu üstüne konmaz: yazıya ya da işarete binen ya da başka geçidin işaretinden geçen tel yanlış okunur (sınama yazı-işaret
  binmesini ve telin başka geçit işaretinden geçmesini sayar; görüntüde de bak, gerekirse `kaydir`).

## 6. Sıra, yazılar ve gruplar

- `metinler`: bölgeye özgü yazılar (giriş cümlesi, kat bant adları, `once_*` yazıları, isterse `baslik`). Ortak yazının üstüne biner; kişi adı, iç kod, tarih yazma.
  Hangi taraftan çalışıldığı kayıtta yoksa ve tahta yer temsilî çizildiyse (giriş ya da kat adı "yer temsilî" diyorsa) `olcek` sözünü de ver:
  "Ölçekli değil, yer temsilî." (ortak söz "Ölçekli değil, yer doğru." yalnız yeri kayıttan çizilen bölgede doğru; tahta_sina.js 13d sınar).
- `once_adimi` {aşama: {not_basi, yer, dayanak}}: aşamanın kayıttaki sıra notu ve başka bölgedeki uç listesi ayrı adım olarak; `yer` {`kablo`: K} ya da {`uc`: "u:X"}. Kullanınca `once_baslik`, `once_giris`, `once_eksik` yazıları zorunlu.
  `yer` {`uc`: "u:X", `konum`: "sonra"} adımı X'in adımından hemen sonraya koyar (varsayılan "once": hemen önce).
- İlk enerji aşamasının (kapı 10) uçları bu tahtadaysa `once_adimi` o aşama için zorunlu: onaylı durak (bütün bölgelerin sayacı) kapı adımından
  ve kapı ölçüm adımlarından önce gelir; yoksa T8 kalır. Akü pabuçları bu tahtada değilse (ör. etek-f1) yer son ucun hemen sonrası
  (`konum: "sonra"`); bölge dışı uç yoksa liste çıkmaz, yalnız sayaçlar çıkar. `once_*` yazılarında T4'ün yasak sözcükleri (ör. "enerji") geçmez;
  `dayanak` alanı da sınanır.
- Aynı saplamaya (bara dışı, fiil `pabuc`) iki pabuç giriyorsa adımlar kendiliğinden "ilk pabuç alta, sıkma / üstteki pabuçla sık" olur; sıra
  `uc_sonra` ile kartın "alttan üste" sırasına göre kurulur (alttaki pabuç önce). Ters sıra T9'da kalır.
- `olcum_adimi` {aşama: [{`alt_adim`, `yer`, `dayanak`}]}: kapı ölçümünün alt adımı tahtada ayrı adım (yer aynı biçimde). Alt adımı olmayan
  kapıda (kapı 11) `alt_adim` yerine `olcumler`: kapının ölçüm kimlikleri, kapıdaki sırayla (`["K11-4", "K11-1", "K11-2", "K11-3"]`). İkisi birden,
  hiçbiri, kapıda olmayan, yinelenen ya da sırası bozuk kimlik, alt adımlı kapıda `olcumler` üretimi durdurur. Sayfa başlığı ve "önce" sözü madde
  no'larıyla ("Kapı 11 · madde 1–4"); "alt adım 1 ve 2" sözü yalnız ilk enerji kapısında (kapı 10).
- Kapıdan sonra takılan uçlar (göğüs: ekran uçları G21 B, H02 B kapı 11 ölçümünden sonra; kayıt: aşama 11 sıra gerekçesi "regülatör çıkışı ölçülür;
  enerji kesilip H02 ve G21 ekrana takılır") motorun ortak kaydındadır (`tahta.json` `kapi_sonra`); bölge dosyasına yazılmaz, `uc_sonra` ile öne
  alınmaz. Yalnız ilk enerji kapısından sonraki aküden enerjili kapıda vardır (kapı 8 için yok: `sablon/MIMARI.md` "Donmuş motor", kafa istisnası).
  Motor sırayı kendisi kurar: aşamanın öbür uçları, ölçüm adımı, kapı adımı (durak), en son bu uçlar (kablonun DUR adımı varsa uçtan hemen önce).
  Bölge yazarı ölçüm durağı için yalnız `olcum_adimi` yazar (`olcumler` ya da alt adım); `yer` vermezse ölçüm adımı ilk sonraki ucun hemen önüne
  düşer (göğüste ekran fişinin önü). `yer` verirse sonraki uçlardan birinin arkasına düşmemeli. Kapı adımının yeri yazılmaz. Ters sıra (bu
  uçlardan biri kapı ya da ölçüm adımından önce, aşamanın öbür ucu sonra, ölçüm kapı adımından sonra) üretimi durdurur. Kapı adımı kayıt
  cümlesini alıntılar, "kapı N geçti" kutusunu, geçmezse notunu ve kesme tarifini gösterir; başlık yalnız kapıdan önceki uçları sayar. Kapı kutusu,
  "Sıradaki iş", "ilk eksik" ve ▶ kapı geçmeden bu uçlara göndermez; işaretlenirken R9 kapı ve kayıt alıntısıyla iki ayrı onay ister.
  Bu uçların adımında (ve /a) kapı geçmemişse ilk ekranın başında "KAPI N GEÇMEDİ · BU UCU ŞİMDİ TAKMA" uyarısı (kayıt alıntısı, önce gidilecek
  yere bağ) ve alt çubukta Taktım'dan önce "⚠ Kapı N geçti işaretli değil" çıkar. Kapı sayfası bu uçlar işaretsizken aşama N+1'e bağ vermez: kapı
  geçince önce enerjiyi kesme tarifi, sonra bu uçlara bağ (hazır tahtada kapı adımı, yoksa kablo kartı). Karar bekleyen uç adımı (göğüste U05) "ilk
  eksik" ya da "kaldığın yerden" olmaz; son adım onu ayrı satırda adım bağıyla yazar ve "bütün uçlar takıldı" demez.
  Sınama örneği `sinama/gogus-ornek.json` (gerçek göğüs tahtası değil; `kaynak/tahta/`ya konmaz; denetim.py T12 geçici kopyada üretip sınar).
- `uc_sonra` {"u:X": "u:Y"}: X ucu aynı aşamadaki Y'den hemen sonra. Sırayla uygulanır: zincir kurmak için her satır bir öncekinin
  sonucuna göre yazılır (ör. aynı klemense giren iki motorun aynı damarı art arda: `"u:M02.1a": "u:M01.1a"`, `"u:M01.2a": "u:M02.1a"`, …).
  Dayanak `aciklama` alanına yazılır.
- `fis_grubu` [{kablo, taraf: A | B, dayanak}]: aynı kablonun aynı taraftaki, aynı parçaya giden damarları tek adım; fiil kayıttaki uç türünden (`<tür>_grup` kalıbı tahta.json'da yoksa üretim durur).
- `tamamlanacak_yer`, `kaydir`, `yol_duzelt`: yalnız sınama bir çakışma ya da sıra boşluğu gösterirse (ya da görüntüde tel başka geçidin
  işaretinden geçiyorsa). `kaydir` {parça adı: [dx, dy]} tahta birimi; parça CAD yerinden bu kadar kayar (komşuluk bozulmaz, T6 sınar).
- Ucun işi kayıtta "hazır fiş: yalnız takılır" olan damarlar (aynı kablo, aynı taraf, aynı parça; ör. motorun fabrika fişi) kendiliğinden
  tek adımdır; `fis_grubu` yalnız kendin yaptığın uçlar aynı fişe giriyorsa gerekir.
- Kesit kayıtta yoksa (AWG yok) cümlede kalınlık sözü yazılmaz ("çok ince" gibi söz uydurulmaz); çizgi kalınlığı temsilîdir.
- Kartın "bu aşamada … boşta kalır: o ucu şimdi yapma" notu kartın kendi aşamasındaki uç adımında çıkar (öbür uç sonraki aşamaya
  kalıyorsa, ör. alt kattaki BTS ucu takılırken güç panelindeki bara ucu); öbür ucun kendi aşamasında çıkmaz.
- İlk enerji aşamasında `once_adimi` / `olcum_adimi` yeri akü uçlarının arasına düşemez (ölçüm akü pabuçlarından önce biter); düşerse üretim durur.
- Kısa talimat (adım sayfasında tahtanın üstü) en çok 52 harf ve fiilli. Uzun renk adında (ör. "koyu renkli: kahverengi / siyah") motor dar kalıba
  geçer (`fiiller_kisa.tel_dar`: renk ve damar kalır, kalınlık tel satırında ve tam cümlede). Çok damarlı fişin kısa talimatı fişin
  takıldığı parçayı adlandırır ("Fişi buraya tak: sağ dirsek servosu."); sığmazsa `konnektor-fis_dar`. Bölge dosyasında kalıp yazılmaz.

### Kayıt çelişkisi: DUR (K3)

Kayıttaki iki bilgi birbirini tutmuyorsa (ör. kol servo uçları S02, S04, S06, S08: uç türü "konnektör", aşama 12 notu "lehimle eklenir")
kayıt değiştirilmez, tahta dosyasına uyarı cümlesi yazılmaz. DUR maddesi kablo kartının ekine girer: `kaynak/kart-ek.json` → `kablolar` →
kablonun kimliği → `dur` listesi:

```json
"S06": {
 "dur": [
  {"metin": "DUR: kayıt çelişkili: servo ucunun uç türü konnektör (fiş), aşama 12 notu \"omuz yana servosunun kablosu kısaltılıp lehimle eklenir, dirsek servosu JR fişiyle takılır, bilek servosunun kablosu lehimle eklenir\" diyor. Doğrulanmadan takma / lehimleme; proje sorumlusuna sor.", "sinif": "kayit"}
 ]
}
```

Motor bu maddeden kablonun bu tahtada uç adımı olan her aşamasında, ilk uç adımından önce DUR adımı kurar; metin kart işlevlerinden
(`L.kart.durBlok`) gelir, tek kopya. Madde doğrulanmadan "Sıradaki" ayrı onay ister. Çelişki açık sorular listesine de yazılır.
Kayıttaki notu özetleme, tırnak içinde tam aktar. Aynı aşamada birden çok kablo aynı çelişkiyi taşıyorsa (kol sağda S02 ve S04) metin
hepsinde harfi harfine aynıdır: aşama sayfasındaki DUR kutusu benzer kart maddelerini ilk kablonun metninde birleştirir, ifade farklıysa
öbür kablonun alıntısı düşer.

## 7. Üret, sına, hazır yap

1. `py -3 kablaj/uret.py` (Windows; başka yerde `python3`; seçeneği yok, her çalıştırma tam üretimdir: `index.html` ve `veri/model.json`).
   Çıkış 0 değilse HATA satırı dosya adını ve alanı söyler; düzelt, yeniden çalıştır.
2. Bölge `hazir: false` iken liste satırını ve uç sayısını kontrol et (`veri/model.json` `tahta.bolgeler[].uc_sayisi`). Hazır olmayan
   dosya da içerikçe denetlenir: parça kümesi bölgenin kayıttaki parçaları, görünüş kitaplıkta, kayıtlı geçiş adı konum.json'da, geçit yeri
   dosyanın katında, geçidin andığı kablo kayıtta, `kaydir` ve `uc_sonra` adları bu bölgeden; yanlışsa üretim durur (T11 de sınar).
3. `hazir: true` yap, yeniden üret. Önce `node kablaj/tahta_sina.js --bolge <kimlik>` yalnız bu bölgeyi sınar (`--ayrinti` çakışanları yazar;
   çıktı JSON, `hatalar` boş olmalı). Sonra `py -3 kablaj/denetim.py` bütün sınamalardan geçmeli (T1–T11; çıkış 0).
4. Telefon ölçüsünde (390x844), açık ve koyu temada her uç adımının ekran görüntüsüne bak (aşağıdaki liste); bütün tahtaya
   (`#tahta/<kimlik>/tum`, 1280) da bak: tel yolları başka geçidin işaretinden, kat yazısının üstünden geçmesin.
5. Liste geçmezse bölge `false`a döner; geçmeyen sınama silinmez, gevşetilmez, nedeni düzeltilir.
6. Son olarak yeniden `py -3 kablaj/uret.py` ve `py -3 kablaj/denetim.py`: ikisi de çıkış 0.

## 8. Doğrulama listesi (her bölgede)

1. Veri: her adımın teli, ucu, parçası, rengi, kalınlığı kayıtla aynı; bölgenin uç kümesi beklenenle eşit.
2. "BURAYA" yalnız şimdi takılan uçta; sonraya kalan uç "SONRA · aşama N"; o sayfada "taktım" yok.
3. Telefonda (390x844) her uç adımında talimat, uyarı şeridi, tahta, hedef halka ve düğme kaydırmadan görünür.
4. Güvenlik uyarıları ilk ekranda okunur (açılır kutunun içinde kalmaz): canlı uç, DUR, yığın sırası, enerji.
5. Çok pinli fişte her pin adının en yakın pini kendi pinidir; renk çipi, tel rengi ve pin adı aynı sırada.
6. Etiket çakışması ve kenarda kesik yazı 0 (gerçek ekran boylarında: 390'da tahta 352 × 230…420, 1280'de 828 × 651; pin yazısı, parça adı,
   geçit dairesi, ≈ rozeti, hap): kenarda kalan yazı için çerçeve kendiliğinden genişler. Hap başka parçanın gövdesinde değil, BURAYA hapının
   satırı hapa sığar, parça adının üstünden parlak tel geçmez, tel yolunda olmayan geçidin dairesinden geçmez. Hedef pinin komşu pin adları
   bölünmüş tahtada da görünür.
7. İki uç birlikte görünür; öbür uç başka bölgedeyse "öbür ucu: bölge · parça · uç" kutusu.
8. Geçit: kayıtlı / aynı plaka / kayıtta yok ayrımı doğru; sıralı geçitli telde bütün geçitler işaretli ve öbür uç kutusunda sırayla.
   Kapının ölçüm adımları başka hazır tahtadaysa durak ve kapı adımı o adımlara bağ verir (`L.kart.kapiAltBaglari`; ilk enerji kapısında eksik sayısıyla).
9. Bakış: nerede durulduğu yazıyor; sağ / sol etiketleri doğru; ayrı bakışlı katlarda her panel ve her kat kendi yazısını taşıyor.
10. Pin adı yüzden ya da kayıttaki damar adından; sırası kayıtta olmayan pinde "sıra temsilî" damgası. Kayıtta 2 sıralı başlık (yuzler.json
    `izgara`, ör. BTS7960 2x4) iki sırada çizilir: 1. sıra içte, 2. sıra kenarda, kenar boyunca sıra pin numarasıyla aynı; iki sıranın soldan
    sağa yeri kayıtta yoksa "sıra temsilî".
10a. Her pin yazısının en yakın pini kendi pini (390 ve 1280, açık ve koyu; başka parçanın pini de sayılır); çok pinli uçta (köprü) bütün hedefler işaretli; ara eleman, aynı klemense giren ikinci tel ve ucun kart uyarısı 390x844 ilk ekranda (`L.kart.tahtaUcSatirlari`); hattın sigortası varsa "Sigortayı takma: aşama N'de" çipi şeritte, ilk ekranda (`L.kart.uyariSeridi`). Bunlar kayıttan kendiliğinden türer, bölge dosyasına alan gerekmez.
11. Koyu tema ve 1280 genişlik; hata, konsol iletisi, taşma 0.
