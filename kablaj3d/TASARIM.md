# Lale kablaj simülasyonu (3B): tasarım

Tarih: 22.12.2026. Durum: ilk örnek (arka sağ motor hattı) kuruluyor.

## 1. Amaç

Daha önce hiç kablo bağlamamış biri, bu simülasyonda işi bir kez yaptıktan sonra gerçek robotta aynı işi yapabilsin.

Eski rehber (`kablaj/`) neden bırakıldı (Ahmet, 22.12.2026): "ileri seviye simülasyon gibi hissettirmiyor", "adım adım
kablolama deneyimini vermiyor", "insanın kafası karışıyor", "gerçek modeller kullanılmıyor neyin ne olduğu falan karışıyor".

Ahmet'in onayladığı kararlar (22.12.2026, "herşey önerdiğin gibi olsun"):
1. Hedef: robotu kablolayan kişi, tezgâhın yanındaki bilgisayarda. Fare + klavye. Telefon hedef değil.
2. Önce adım adım yönlendirmeli kip. Serbest kip sonra.
3. Modeller şimdilik internetteki satıcı fotoğrafı ve ölçü çizimlerinden. Parçalar gelince Ahmet fotoğraf çekecek; hem model
   hem donanım onayı ona göre güncellenecek.
4. Uzun, kesintisiz çalışma blokları; her blok sonunda açılıp denenebilen bir şey.

## 2. Deneyim ilkeleri (bir özellik bunlarla çelişirse özellik gider)

1. **Yaptırır, okutmaz.** Her adımda kullanıcının eliyle yaptığı bir hareket vardır. "İleri" düğmesiyle geçilen iş adımı yok.
2. **Ekranda tek iş.** Bir anda bir talimat: en çok iki kısa cümle. Ayrıntı isteyene "Neden?" düğmesinde.
3. **Neyin ne olduğu her an belli.** Fare bir parçanın üstüne gelince adı ve tek cümlelik görevi çıkar. O adımın parçaları
   canlı, gerisi soluk.
4. **Gerçek görünüm.** Parça, satın alınan ürüne benzer: renk, kart yazısı, klemens, pin, konnektör. Düz kutu yok.
5. **Fizik hissi.** Tel sarkar ve bükülür, fiş oturunca klik, vida dönerek sıkılır, telin kılıfı soyulunca bakır görünür.
6. **Yanlışa izin var, sonucu anlatılır.** Yanlış uca götürülen tel oturmaz; ne olacağını tek cümleyle söyler ("Siyah tel
   motorun eksisi değil, enkoderin toprağı. Buraya takılırsa enkoder yanabilir."). Ceza ve puan yok.
7. **Kamera kafa karıştırmaz.** Adım başında kamera işe yumuşakça gider; kullanıcı döndürebilir; tek tuşla işe döner.
   Her adımda küçük bir "robotun neresindeyiz" görünümü vardır.
8. **Emin olunmayan şey gizlenmez.** Kayıtta "teyit edilecek" olan bilgi, gerçek parçada bakılacak bir kontrol olarak sorulur.

## 3. Doğruluk kuralları

- Elektrik bağlantısının tek kaynağı `planlama/adim3/kablolar.json`. Elle kopyalanmaz; üretimde okunur, uyuşmazsa üretim durur.
- `kablaj/kaynak/yuzler.json` ve `kart-ek.json` pin yüzü için yardımcı kaynaktır; kayıtla çelişirse kayıt kazanır.
- Kayıtta olmayan yapılış bilgisi (soyma boyu, sıkma, sıra) "öneri" olarak işaretlenir ve kaynağı yazılır.
- `kablaj3d/` dışındaki hiçbir dosya değişmez.
- Fotoğraflar yalnız bakılır; dosya olarak depoya konmaz, sayfaya gömülmez.

## 4. İlk örnek: arka sağ motor hattı

Kablolar: **M04** (motor uçları → BTS7960 sağ, M+ / M−) ve **N02** (enkoder → ESP32: A GPIO16, B GPIO15, 3V3, GND).
Motorun tek 6 telli kablosu ikiye ayrılır: kırmızı ve BEYAZ sürücüye, öbür dördü ESP32'ye.
Tuzak: **siyah tel motorun eksisi değil, enkoderin toprağıdır.**

Akış:
1. **Güvenlik:** akünün XT60 fişi ayrık mı? Kullanıcı fişi kendisi ayırır.
2. **Tanış:** motor, sürücü, ESP32 tezgâhta. Her birini eline alıp çevirir.
3. **Motor fişi:** 6 yollu fişi motorun arkasındaki enkoder kartına takar (yön kılavuzu görünür).
4. **Geçir:** kabloyu tabandaki yolundan götürür (yol tutamakları).
5. **Ayır:** altı teli iki gruba ayırır.
6. **Uzat (altı tel):** motorun kablosu yalnız 150 mm, hiçbir hedefe yetişmez. Makaronu geçir, soy, lehimle, daralt.
   İlk tel ayrıntılı yaptırılır, öbür beşi hızlandırılır.
7. **Tak (kırmızı, beyaz → sürücü):** 6-7 mm soy, klemens vidasını gevşet, kart kenarına bakan ağızdan sok, sık, çekerek
   dene. **Tak (enkoder dörtlüsü → ESP32):** jumper'ın dişi ucu dört pine.
8. **Ölç:** `referans/yapilis.md` § 4. İki öğretici sürpriz: sarı (A) hattında bip ÇALMAZ, ≈1 kΩ okunur (doğrusu bu);
   kırmızı-beyaz arasında bip ÇALAR, ≈5 Ω (kısa devre değil, motor sargısı).
9. **Son:** ne yaptığını kendi kablolarının üstünde gösteren kısa tur.

Dürüstlük notu (ekranda görünür): gerçek robotta ön sağ motorun telleri (M03) aynı M+ / M− vidalarına girer; iki motorun
teli aynı anda sıkılır. Bu örnek yalnız arka sağ motoru gösterir.

## 5. Teknik yapı

- Three.js + küçük modüller, tek `index.html` olarak paketlenir: çift tıkla açılır, internet istemez.
- Kaynak `kablaj3d/src/`, üretim `kablaj3d/uret.mjs`. `node_modules` OneDrive'a konmaz:
  `<ev>\Documents\Araclar\lale-kablaj3d-npm\`. İzinli paketler yalnız `three` ve `esbuild`.
- Birim mm, eksenler CAD ile aynı. Robot bağlamı (taban) gerçek CAD ağından alınır:
  `<ev>\Documents\Lale-film\kaynak\model\` (`v.bin` float32 konum, `n.bin` int16 normal, `i.bin` uint32,
  `parts.json` dizini). Yalnız gereken parçalar, sıkıştırılmış.
- Elektronik parçalar kodla modellenir (`src/modeller/<kimlik>.js`); kart yazısı canvas dokusu.

Parça arayüzü (motor ile modeller bu sözleşmeyle ayrı yazılır):

```js
// src/modeller/<kimlik>.js
export const bilgi = { kimlik, ad, gorev, guven: 'satıcı' | 'yaygın düzen' | 'tahmin', kaynaklar: [url] };
export function yap(THREE, yardim) {
  return {
    grup,                       // THREE.Group, mm, merkezi gövde merkezi, montaj yüzü -Y
    uclar: { 'M+': { konum: Vector3, yon: Vector3 /* telin girdiği yön */, tur: 'vidali' | 'pin' | 'soket' } },
    oynar: { 'vida:M+': Object3D },   // dönen / hareket eden alt parçalar
  };
}
```

- Tel: Verlet zinciri ya da eğri + sarkma; önemli olan görüntünün inandırıcı ve kararlı olması. 60 kare / sn hedefi (RTX 4060).
- Durum makinesi: adım = { hedef, izin verilen hareketler, yanlış hareket cevapları, bitti koşulu, kamera }. Adımlar veri
  dosyasında, motor kodunda değil; öbür bölgeler aynı motorla kurulacak.
- `window.__sinama`: adıma atla, hareketi yap, durumu oku (otomatik sınama için).

## 6. Bitti ölçütü (ilk örnek)

- Baştan sona gerçek fare hareketiyle tamamlanabiliyor; takılma ve konsol hatası yok.
- Bağlantılar kablolar.json ile aynı (otomatik sınama).
- Her yanlış bağlantı reddediliyor ve sebebi söyleniyor (otomatik sınama, bütün tel × uç çiftleri).
- Modeller satıcı fotoğrafıyla yan yana konunca tanınıyor (bağımsız göz).
- Projeyi bilmeyen bir göz, yalnız ekrana bakarak her adımda ne yapacağını söyleyebiliyor.
- Son söz Ahmet'in: his onaylanmadan öbür bölgelere geçilmez.

## 7. Araştırmadan gelen kararlar (22.12.2026 00:30, Echo)

- Görünüm ve yapılışın kaynağı `referans/parcalar.md` ve `referans/yapilis.md`.
- **Kırmızı-beyaz uzatması: 20 AWG, geçici.** Kayıttaki O-16 "uzatma gerekirse 12 AWG, 18 AWG'den inceyse orkestratöre"
  diyor. İki 12 AWG aynı göze sığmaz (KF128 sınıfı en çok 2,5 mm²). Simülasyon 20 AWG gösterir, "motor gelince
  kesinleşecek" diye işaretler. `kablolar.json` değişmedi; kayıt değişikliği ayrıca yapılacak.
- **BTS7960 klemens sırası** (parçalı yüz bize, klemens üst kenarda): [kondansatör] B− · B+ · M+ · M−.
  `yuzler.json`'daki B+ B− M+ M− sırası kullanılmaz. Ekranda "kendi kartının yazısına bak" kontrolü sorulur.
- Bağlantı fişteki sıraya göre değil **renge göre** anlatılır.
- Taşıyıcı kartta tellerin takılacağı pin sırası kayıtta yok; simülasyondaki yerleşim "öneri" olarak işaretlenir.
- ESP32 30 pin varsayıldı; "kart gelince pin say" kontrolü.

## 8. Düzeltme turu 1 kararları (22.12.2026, Echo; dayanak `sinama/teknik-1.md`, `sinama/acemi-1.md`)

**Güvenlik aşaması** ("gerilim kalmaz" cümlesi kalkar), her biri el hareketi:
1. Ana anahtarı kapat. 2. Şarj fişini çek. 3. ESP32'nin USB kablosunu çek. 4. XT60'ı gövdesinden tutup ayır.
Sonra kısa bekleme (1 dakika: öneri; simülasyonda birkaç saniyelik gösterim). Kapanış sözü: "Şarj ve USB takılıyken fişi ayırmak yetmez."
Ana anahtar ve şarj girişi sahnede yoksa CAD konumunda sade ama tanınır model eklenir; yeri kayıtta olmayan öyle işaretlenir.

**Ölçüm aşaması** baştan kurulur. Koşul baştan söylenir ve gösterilir: akü ayrık, ön sağ motorun fişi çıkarılmış.
1. ESP32'yi yuvasından çıkar (el hareketi).
2. Kadran ses: iki probu birbirine değdir, öter (alet sağlam mı).
3. Ses: mavi (3V3) ↔ siyah (GND): sürekli ötmemeli.
4. Ses: M+ ↔ dört enkoder teli: ötmemeli. 12 V'un ESP32'ye geçmesini yakalayan ölçüm budur; bunu tek cümleyle söyle.
5. Kadran Ω 200: M+ ↔ fişteki kırmızının metali ≈0,3; ardından M+ ↔ M− ≈5 Ω (sargı, kısa devre değil).
6. Kadran Ω 2000: sarı, ESP32 yuvasının RX2 deliği (direncin ÖBÜR ucu) ↔ fişteki sarının metali ≈1 kΩ.
7. ESP32'yi geri tak (yön: USB tarafı).
Prob "tele" değil "fişin arkasındaki deliğin içindeki metale" değer. Ses kademesinde ekran sayısına anlam yüklenmez.
Yanlış cevaplar fiziğe uyar: beyaz da öter, çünkü arada motor sargısı var. İki motor takılıyken ≈2,6 Ω okunacağı "Neden?"de.
Kalan üç hattın (beyaz, mavi/siyah, yeşil) aynı yolla ölçüleceği bitiş listesinde kontrol satırı olur.

**Uzatma:** lehim teli ayrı nesne (sol el / ikinci hareket); soğumayı bekle; eki çekerek dene; makaron ekten uzakta bekler.
Kesim boyu yazılır: kırmızı-beyaz ≈35 cm, öbür dördü ≈50 cm; "tahmin, robotta ölç, kısa kesme". Tezgâhta uzatma kangal / uzun görünür.
**Geçirme:** yumak yok. Teller baştan düzgün demet; kamera "nereden nereye" anlaşılır. Plaka altında iki bağ noktası (kablo bağı) ve
"tekerleği elle çevir, tele değmesin" kontrolü.
**"Sağ" tanımı:** ilk adımda ve küçük görünümün altında: "Arka sağ motor: robota önden bakınca sağda, arkada."
**Teyit:** parça üstünde bakılacak şey adımın içinde kısa kontrol olarak sorulur (en az: klemens yazısı kart takılmadan ALT yüzden,
motor teli renkleri, ESP32 pin sayısı). Tek düğme "Benimki de böyle" / "Farklı": farklıysa ne yapılacağı. Küçük "kayıtta yok" notları
ekrandan kalkar, "Neden?" ve bitiş listesinde toplanır; dille güven kırmadan ("kart gelince bak").
Sarı = A, yeşil = B: "sayım ters çıkarsa yazılımda çevrilir".

**His ve yönlendirme**
- Sessiz ıska yok: boşa bırakınca, yanlış nesneyi tutunca, halka atlanınca kısa ve yardımcı cevap.
- Aynı anda tek asıl hedef parlar. Serbest sırada bile sıradaki önerilen tek halka; öbürleri tutulabilir ama halkasız.
- Kabul noktası, göz neyi uç sanıyorsa orası (pinin ucu, vidanın başı). Etiket değme noktasının hemen yanında. Yakalama payı cömert.
- Halka her zaman tutulacak nesnenin üstünde ve panellerin dışında; 1024 genişlikte de.
- "Tanış": yuva açıkça görünüyorsa sayılır, tam kameraya dönmesi beklenmez.
- Terimler (klemens, makaron, enkoder, GND, RX2, 3V3) ilk geçtiğinde altı noktalı; üstüne gelince bir cümle.
- Son gezi: ışık hiç kaybolmaz, geri kaçmaz; kısa olsun (≤20 sn), klavyeyle de.
- Açılışta kayıt varsa sayfa içi seçim: "Kaldığın yerden" / "Baştan başla". Geri al ve "Baştan yap" bütün durumu geri alır (fişin yönü,
  probların yeri dahil).
- Klavye yardımı görünür. Odak kaybında elde nesne kalmaz.

## 9. Düzeltme turu 2 kararları (22.12.2026, Echo; dayanak `sinama/teknik-2.md`)

**İlke: "ses yok" tek başına geçer not değildir.** Ötmemesi gereken her ölçümden önce, aynı problarla ötmesi gereken bir yere değilir.
Altı telin altısı da simülasyonda uçtan uca ölçülür; "kalanını sen ölç" satırı kalkar.

**Ölçüm aşamasının yeni sırası**
1. `on-fis`: ön sağ motorun fişini çıkar (aynı).
2. YENİ `isaretle`: ESP32 daha yuvadayken kalemle taşıyıcı karta 3V3, GND, D15, RX2 hizasını ve USB tarafını işaretle (el hareketi).
   Kart çıkınca bu el yazısı işaretler sahnede KALIR; sonraki adımların etiketi bu işaretlerdir. "Neden?": kart çıkınca yazı kalmaz;
   30 pinli kartta USB tarafından sayınca 1. delik 3V3, 2. GND, 3. D15, 6. RX2.
3. `esp-cikar` (aynı; "Neden?" küçük 5'e göre).
4. `kadran`: ses, problar birbirine (küçük 7: siyah COM, kırmızı VΩ; otomatik kademeli aletin farkı).
5. YENİ `olc-uctan-uca`, ses: yuvadaki 3V3 ↔ fişteki mavi, GND ↔ siyah, D15 ↔ yeşil. Üçü de ÖTMELİ. Mavi-siyah ters takılması burada yakalanır.
6. `olc-kisa`, ses: 3V3 ↔ GND ötmemeli.
7. `olc-12v`, ses: üst katın kaldırıldığı BURADA söylenir ve görünür. Siyah uç M+ vidasında (gerçekte timsah ağızlı kablo ya da ikinci kişi tutar).
   Önce fişteki KIRMIZI, ötmeli; sonra dört ince tel, ötmemeli.
8. `olc-kirmizi` (Ω 200), `olc-sargi`, `olc-rx2` + `olc-sari` (Ω 2000), `esp-tak` (işaretlenen USB tarafına göre).
Her "farklı" metninde: "Onardıysan bütün ölçümleri baştan yap." İğne deliğe sığmazsa ince iğne ("Neden?").

**Bitiş kartı:** en üstte sıralı ve kalıcı "Elektrik vermeden önce" bölümü, kaydırmadan görünür:
robotun KALAN kabloları da bitti ve ölçüldü (bu alıştırma tek motorun hattı) → ölçü aleti ayrıldı → ön sağ motorun fişi takıldı →
ESP32 doğru yönde → üst kat vidalandı → robot takozda, tekerlekler boşta → ana anahtar OFF iken akü fişi → en son ana anahtar.
Koku, ısınma, duman: anahtarı hemen kapat. Teyit cevapları ve "parça gelince bak" satırları bunun altında.

**Küçük bulgular:** 1-13'ün hepsi raporda önerildiği gibi. 14 yalnız "Neden?"de ya da bitiş listesinde bir satır.

**Sınama:** denetçinin kaçan 11 bozması `bozma.mjs`ye eklenir ve hepsi yakalanır: talimattaki pin / vida adı = hedef; klemens ve ESP32 pinlerinin
modeldeki KONUM sırası; `olc-12v` dört ince teli de kapsar; son durumda vidalar sıkılı, ESP32 takılı; güç kesme sonrası bekleme;
geri takma satırı; yön sözleri (sağa / sola, USB tarafı). Arıza taramasına eklenir: mavi-siyah ters, mavi VIN'de, kopuk mavi / siyah / yeşil,
kopuk kırmızı + kırmızı-sarı teması; hepsi ölçümle yakalanır.

**Acemi denemesinden (`sinama/acemi-2.md`) kararlar.** Üç önemli bulgu ve "en sahte 5 an" bu turun his kısmıdır; Ahmet'in asıl şikâyeti buydu.
- Bakır uç da tutulur; yakalama alanı telin ucuna kadar. Hiçbir basış sessiz kalmaz.
- Taşınan nesne hiçbir zaman yüzeye batmaz: imleç ışınının değdiği yüzey + nesne payı; gölgesi yüzeye düşer (bütün nesne ve iğneler için ortak kural).
- Tanış 1/3: bulma koşulu dört ağzın kameraya bakması; soru gelince kart ağızlar öne dönük durur, dört etiket yanar, sorunun yanında
  alt yüzün küçük etiketli çizimi. Çizim bizim, "örnek" diye yazılı; satıcı fotoğrafı konmaz.
- Hedef halkası adım başında soluk görünür, nesne tutulunca parlar. Metinler o anda ekranda olmayan bir şeyi anmaz.
- Siyah ölçü kablosu: kadraj kenarından çıkar ve sabittir; ucun nerede durduğunu gösteren küçük köşe görünümü (M+ vidasında / yuvada).
  Tel benzetimi yaklaşık 1 sn'de söner, kıvranma yok.
- Çekme denemesi: ek gerilir, düz durur, makaron tele kilitli, 1-2 mm esner.
- Kablo bağı: yerine oturunca kuyruğu çekilerek sıkılır (yeni küçük hareket, diş sesi), sonra fazlası kesilmiş görünür.
- Üst kattaki öbür kartlar: tanınır konektör ve parçalar; yetişmezse hepsi aynı soluk gri + adı. İkisi arası oyuncak görünüm kalmaz.
- Küçükler: tabloda önerildiği gibi. Ön motorun fişini geri takmak el hareketi olur (Ölç'ün sonu). Bitiş kartı §9'daki güvenlik bölümü +
  "parça gelince bak" + "yaptıkların"; tek duvar yok. "Motor birden robotta / üst kat birden yerinde": 1-2 sn'lik oturma hareketi.
- Bu tur yeni özellik eklemez; yukarıdakiler dışında kapsam büyümez.

## 10. Düzeltme turu 3 kararları (22.12.2026, Echo; dayanak `sinama/teknik-3.md`, `sinama/acemi-3.md`)

Kısa kapanış turu; yeni özellik yok.
1. `olc-12v`: siyah M+ → kırmızı ÖTMELİ → dört ince tel ötmemeli → **yeniden kırmızı, ÖTMELİ** (siyah uç kaymamış). Bilgi satırı: "ikinci bir kişi
   siyah ucu vidaya bastırsın"; timsah ağzı önerisi kalkar. `olc-kirmizi` "farklı": önce siyah uç kaymış mı bak; kaydıysa 12 V ölçümünü yinele.
2. YENİ kısa ölçüm, siyah uç hâlâ M+ vidasındayken: kırmızı uç B+ vidasına, sürekli ötmemeli (taşan damar motoru denetimsiz döndürür).
   Kısa bip olabilir. `sik-kirmizi` / `sik-beyaz`: "klemensin dışında bakır görünmemeli".
3. Havya: tutma halkası SAPTA, sap kadrajda; "yalnız sapından tut, metal kısmı yakar" ana metinde.
4. Kabul edilen ölçümden sonra uç yerinden kalkmadan yeni hedefe göre değerlendirme yapılmaz; başarı sözü kalır (bütün ölçüm adımları).
5. Orta ve küçükler: raporlardaki öneriyle, ucuz olanların hepsi. Özellikle: ESP32'de mavi-siyah ayrımı; D15 yazısı ve halkası doğru pinin altında;
   "beyaz tel de sağlam" → "beyaz tel de kopuk değil"; "sağ kenar"a "önden bakınca"; kırmızı telin motor gövdesinden geçmesi; ön motorun havada durması
   ve kameranın plakanın içinden geçmesi; bekleyen dört fiş; OFF oku; yanlış "halkayı atladın".
6. Sınama: denetçi-3'ün kaçan 16 bozmasından en az şunlar yakalanır: ötmeli / ötmemeli tersliği, OFF → ON, COM ↔ VΩ, kalem işaretinin deliğe hizası,
   12 V'ta ikinci kırmızı denemesi, M+–B+ ölçümü. Arıza taramasına M+–B+ köprüsü ve kayan siyah uç eklenir.

## 11. Hız ve tutucu (22.12, Ahmet'in ilk denemesinden sonra)

- **Kasmanın nedeni:** Ahmet'in Chrome'unda grafik hızlandırma kapalıydı, 3B'yi işlemci çiziyordu. Ölçüm (başsız Edge, 1870×861): ekran kartıyla 144 kare/sn, işlemciyle 1 kare/sn.
- **Boşta çizim yok:** `Sahne.imza()` nesnelerin ve kameranın özetini tutar; değişmediyse 3B kare çizilmez (yarım saniyede bir güvenlik tazelemesi var). Yeni bir hareketli şey eklenirse değişen özelliği imzada olmalı.
- Gölge yalnız nesneler değişince hesaplanır. Üst sınır ≈72 kare/sn. Küçük robottaki atan halka CSS.
- **İşlemciyle çizen tarayıcı** (SwiftShader, Basic Render): yarı çözünürlük, gölge ve kenar yumuşatma yok, açılışta ne yapılacağını söyleyen kutu çıkar.
- **Tutucu:** dişler inceldi, gövde tel için katı; yuvadaki tel gergin durur, fazlası motor tarafında sarkar. Son tel de soru ekranından önce yerine oturur; SÜRÜCÜ/ESP32 etiketleri soru sırasında da görünür.

## 12. İkinci ders: sağ sürücüyü tamamla (22.12.2026 14:45, Echo)

Ahmet ilk dersi onayladı (22.12.2026: "Tamam, devam"). Sayfa artık **derslerden** oluşur; ilk ders "Arka sağ motor", ikincisi "Sağ sürücü".
Kablolar: **M03** (ön sağ motor), **G13** (12 V besleme), **B02** (altı sinyal damarı). Hepsi BTS7960 sağ'a gelir.
Yeni el becerileri: iki teli aynı vidaya sıkmak, halka pabuç basmak, saplamaya somunla bağlamak, Y ek, kart başlığına fiş takmak.

**Dersin yapısı.** Dersler `src/dersler/<kimlik>.js`; ortak motor, tel, etkileşim ve arayüz tektir. Açılışta sade ders seçimi: ad, bir cümle, süre
değil adım sayısı, kaldığı yer. Kayıt ders başınadır; eski birinci ders kaydı kaybolmaz. Birinci dersin davranışı DEĞİŞMEZ
(mantik, bozma ve tam geçiş aynen geçer). Sonraki bölgeler (sol sürücü, güç paneli, sinyal katı, kollar, kafa) aynı yapıya eklenir; dersler arası
"sonra ne var" listesi hazır olmayanı "sırada" diye gösterir, tıklanmaz.

**Akış** (dersin başlangıç durumu: birinci ders bitmiş, akü ayrık)
1. *Güvenlik, kısa:* ana anahtar, şarj, USB, akü fişi ayrık mı? Kullanıcı akü fişinin ayrık olduğunu gösterir (bir ya da iki el hareketi). Ders 1'in
   uzun anlatımı yinelenmez.
2. *Ön sağ motor (M03):* yalnız kırmızı ve BEYAZ kullanılır. Ön motorun enkoderi bu robotta bağlanmaz: sarı, yeşil, mavi, siyah KESİLMEZ, her ucu ayrı
   makaronla yalıtılır, katlanır, bağlanır. İlki elle, kalan üçü hızlandırılır. Uzatma ders 1'deki yöntemle, hızlandırılmış; boy "tahmin, robotta ölç"
   (motorun 150 mm kablosu plaka deliğinden dolaşınca yetmez; kayıttaki 200 mm tahmini bu yolu saymıyor).
3. *Aynı vidaya iki tel:* M+ vidası gevşer, arka motorun kırmızısı çıkar, iki kırmızı birlikte bükülür, birlikte girer, sıkılır, HER tel ayrı ayrı
   çekilerek denenir. M− için aynı (beyazlar). Lehimleme / kalaylama yok ("Neden?": kalay ezilir, vida gevşer).
4. *12 V besleme (G13):* 12 AWG kırmızı B+, siyah B−. "Kendi parçanda bak": klemens 12 AWG alıyor mu? Almazsa çatal pabuç. B+ / B− ters girerse sürücü yanar.
   Öbür uçlar: sarı halka pabuç (RV5.5-5) pensenin SARI yuvasında basılır, çekilerek denenir. Kırmızı → anahtarlı bara 2. saplama (A2), siyah → yıldız
   barası 2. saplama (Y2). Kalın pabuç altta, üstüne düz pul, yaylı pul, somun. Köprüler takılı gelir. Sonradan G16 da buraya gelecek: bir cümle.
   Numara robota ÖNDEN bakınca soldan sağa sayılır; arkadan çalışan için sıra ters görünür, ekranda bunu göster.
5. *Sinyal (B02):* IN1 = RPWM → GPIO27, IN2 = LPWM → GPIO14, VCC → arayüz kartı çevre 5 V, GND → arayüz kartı GND. R_EN + L_EN bir Y ek ile arayüz EN düğümüne,
   R_IS + L_IS bir Y ek ile IS bölücüsüne. Kart yazısına göre takılır, sıraya göre değil. **IS teli takılmadan önce IS direnci ölçülür** (kayıt: değer
   proje sorumlusuna bildirilmeden takma): ölçme bir adımdır, sonuç not edilir, tel etiketlenip boşta bırakılır; takılı gösterilmez.
6. *Ölç:* ilke § 9 ("sessizlik geçer not değildir"). En az: A2 ↔ B+ öter, Y2 ↔ B− öter, B+ ↔ B− sürekli ötmez (kondansatör ilk anda kısa ötebilir),
   M+ ↔ B+ ötmez, iki motorun kırmızısı ↔ M+ öter, B+ ↔ her sinyal pini ötmez, VCC ↔ GND ötmez, sinyal telleri uçtan uca. Yalıtılan dört uç metale değmiyor.
7. *Son:* kısa gezi ve kalıcı "Elektrik vermeden önce" listesi; bu ders bitince robot HÂLÂ enerjiye hazır değildir (köşe: röle, sigorta, arayüz kartı yapılmadı).

**Düzeltme turu 1 (22.12 akşam; ayrıntı `sinama/ders2-duzeltme-1.md`):** 4. maddedeki çatal pabuç önerisi kalktı, "dur ve sor" geldi. Ölçüme M+ ↔ M−, M+ / M− ↔ B−, şase ↔ A2 / M+ / M− eklendi;
B+ kırmızı uçta kalır, siyah gezer. IS örneği 10 kΩ (20k kademesi). Kat son kez kapanmadan B+ ve B− yeniden çekilir. B− ↔ şase kararı açık.

**Yerler** CAD'den okunur (`parts.json`): ön sağ motor, iki bara tutucusu ve saplamaları (anahtarlı z −115, yıldız z −55), arayüz kartı, XL4016'lar. G13'ün
CAD'de tasarlanmış yolu yok; seçilen yol "öneri"dir, gerçek kesik / deliklerden geçer, plakanın içinden geçmez, tekerleğe ve keskin kenara değmez.
Arayüz kartı elde yapılacak: yerleşimi `yuzler.json`'daki öneridir ve öyle söylenir. `uret.mjs` M03, G13, B02 kayıtlarını birinci dersteki gibi çapraz denetler.

**Yeni modeller:** bara tutucusu + saplama + köprü, halka pabuç (sarı, basılmamış / basılmış), pabuç pensesi, somun + düz pul + yaylı pul, 8 mm anahtar,
arayüz kartı, 12 AWG silikon tel ucu, Y ek; gerekirse XL4016 (soluk komşu).

## 13. Blok A: kalıplar, robot haritası, "Sol sürücü" (ders 3) ve "Dönüştürücüler" (ders 4) (23.12.2026, Echo)

Dayanak: Ahmet'in 23.12 onayladığı bütün rehber planı (`montaj3d/PLAN.md` sonu, blok 2). Tek kaynak yine `kablolar.json`; uyuşmazsa üretim durur.
**Ders 1 ve 2'nin davranışı, görünümü ve kaydı DEĞİŞMEZ** (mantik, bozma, geçiş, piksel denetimi aynen geçer).

### 13.1 Kalıplar (`src/dersler/kaliplar/`)
Ders 1–2'nin hareketleri veriyle çağrılan üreticiler olur: soy, bur, uzatma eki (lehim + makaron), klemense tel, aynı vidaya iki tel, halka pabuç bas,
saplamaya yığ, başlığa fiş, Y ek, ucu yalıt, halkalardan geçir, bağla, etiketle + bantla, çek-dene, ölç. Yeni ders yalnız veri + kendi tuzakları + metindir.
Ders 1–2 kodu kalıba TAŞINMAZ (onaylı); kalıp onlardan türetilir. Kalıp sınaması: ders 3 iki dersin verisiyle aynı devreyi kurabilmeli.
Montajın denetiminden gelen kurallar kalıba baştan girer (`montaj3d/TASARIM.md` § 9.5): varır varmaz bırakılan parça havada kalmaz; "Geri al" önce yarım hareketi
bırakır, bitmiş işe dokunmaz; sıra dışı ama doğru işin sözü ne yapıldığını ve sıradakini adıyla söyler; vidaya başından bakılır, sıkma saat yönünde görünür;
yön yazısı (ÖN, ARKA, SAĞ, SOL) yönü soran işte sahnededir; tekil / çoğul doğru.

### 13.2 Robot haritası
Ders seçimi ekranında bütün robot saydam, 73 kablo üstünde: yapılan renkli, hazır ders canlı, kalan soluk. Kabloya ya da listedeki derse gelince ikisi birlikte yanar; tıklayınca ders açılır.
Hazır olmayan ders "sırada" der, açılmaz. Eski sade liste kalır, harita onun yanındadır (küçük ekranda liste önce). CAD'de tasarlanmış yolu olan kablo o yoldan, olmayan uçtan uca
yumuşak eğriyle çizilir ve "yolu tasarlanmadı, şematik" der. Robot ağı sadeleştirilir; dosya artışı en çok ~1 MB. Harita boşta çizim yapmaz.

### 13.3 Ders 3: Sol sürücü (M01, M02, N01, G12, B01; 16 damar)
Yeni beceri yok. Amaç: dersin 1 ve 2'de öğrendiğini az yardımla, hızlı yapmak ve **ayna tuzaklarını** görmek. Hedef en çok ~45 iş.
- Sıkıcı tekrar yok: uzatma, soyma, yalıtım toplu ya da tek hareket. Hangi tel, hangi uç, hangi pin seçimi hiçbir zaman hızlandırılmaz.
- Tuzaklar: sol tarafın pinleri farklı (IN1 → GPIO25, IN2 → GPIO26; enkoder A → GPIO18, B → GPIO17; sağın 27 / 14 / 16 / 15'i yanlış cevaptır ve sözü bunu söyler);
  siyah tel yine enkoder toprağı; ön motorun dört enkoder teli yalıtılır; G12 **1. saplamaya** (A1 / Y1), sağınki 2.'deydi; önden / arkadan bakınca sol-sağ yer değiştirir.
- A1 ve Y1'in somunu bu derste elle bırakılır, SIKILMAZ: ders 4 aynı saplamaya iki pabuç daha koyar. Bitiş kartı bunu söyler.
- Aynadaki motorun hangi yöne döndüğü (kabloyu çevirmek mi, yazılım mı) kayıttan bulunur; kayıt yoksa "ilk enerjide yön sınanır" denir, uydurulmaz.
- IS teli ders 2'deki gibi: direnç ölçülür, tel etiketlenip boşta kalır.

### 13.4 Ders 4: Dönüştürücüler (G14, G15, SV1, SV2, G18, G19; 12 damar)
Üç XL4016: A ve B kolların servosu için 6 V, "çevre" 5 V. Yeni öğrettiği: **IN / OUT ayrımı** ve **hat sigortası**. Hedef ~45–55 iş.
- Tanış: üç kart aynı görünür, etiketi farklı; IN tarafı 12 V, OUT tarafı düşük gerilim. Tuzak: girişle çıkışı karıştırmak kartı yakar.
- Ön koşul sorusu: "Bu kart tezgâhta ayarlandı mı?" Ayar ders 5'tedir. Ayarlanmamış kartın çıkışına yük bağlanmaz; ders bunu etiketle sorar, ayarı burada yaptırmaz.
- G14 / G15: + damarında 7,5 A mini sigorta yuvası **bara ucunda** (kaynağın dibinde). Kuyruk ucu mavi halka pabuç, öbür kuyruk tele lehim + makaron. Neden bara ucunda: sigorta kendinden sonraki teli korur.
- G19: 2 A yuva "çevre" kartın OUT+ ucunun dibinde. **Bütün yuvalar BOŞ kalır**, sigortalar ilk enerjide takılır (ders 17).
- Saplama yığını: A1 / Y1'de G12 + G14 + G15 = 3 pabuç (sınır 4), kalın pabuç altta; pul, yaylı pul, somun ve şimdi son sıkma. G18 −: Y4, + ucu sigorta kutusu F4 (o uç ders 8'e kadar etiketli ve bantlı kalabilir: kayıttaki aşamaya bak).
- SV1 → dağıtım kartı A, SV2 → B, G19 → arayüz kartı çevre 5 V: üst kat uçlarının ne zaman takıldığı kayıttan alınır; o gün takılmayan uç etiketlenip bantlanır.
- G18 18 AWG, öbürleri 16 AWG: renk ve kesit karışmasın.
- Ölç: her + hat uçtan uca (boş yuva yüzünden ötmemesi DOĞRU olan yerler ayrıca sorulur), + ↔ − kısa devre yok, IN+ ↔ OUT+ ile IN− ↔ OUT− beklentisi kart kaynağından; § 9 ilkesi geçerli.

### 13.5 Bitti ölçütü
`mantik`, `bozma`, gerçek fare (1280×720, 1870×861), klavye varsa klavye, piksel görünürlüğü, "varır varmaz bırak + Geri al" kipi, tel ↔ CAD kesişmesi; ders 1–2 yeniden. Yedek yola düşen iş 0, konsol hatası 0.
Yönü, boyu, saplamayı, GPIO'yu ve güvenlik sözünü değiştiren bozmalar metinde de yakalanır. Sonra Echo + bağımsız teknik ve acemi denetçi.

## 14. Blok B: "Tezgâh ayarı" (ders 5), "Kart yapımı" (ders 6), "Elektronik katı" (ders 7) (24.12.2026, Echo)

Dayanak: Ahmet 24.12.2026 "Beğendim, devam" (blok A). Gerçekler, devre listeleri, ölçüm değerleri: `referans/blokB-gercekler.md` (kısaca BG). Bu bölümle çelişirse bu bölüm geçerli; elektrik değeri için BG ve `kablolar.json`.
**Ders 1–4'ün işleri, yazıları, görünümü ve kayıtlı ilerlemesi DEĞİŞMEZ** (`regres.mjs`, `mantik`, `bozma` aynen geçer). § 13.1'deki kalıp kuralları ve blok A denetimlerinin dersleri geçerli.

### 14.1 Kararlar (BG § 5'in cevapları)
1. **X01.12 yapılmaz:** seçili PC817 modülünde VCC ucu yok. Sahnede bu tel yoktur, bir cümleyle söylenir. Kapsam denetiminde "yapılmaz, gerekçeli" diye geçer.
2. **PC817 jumper'larının ikisi takılı kalır**, X01.13 bir çıkış `G`'sine gider. Dışarıdan 10 kΩ pull-up takılmaz; tezgâh denemesi 47 kΩ ile yapılır.
3. **PC817 modülü arayüz kartının yanında** ayrı parça; "yeri öneri" denir.
4. **1N5819 arayüz kartında**, bant ESP32 VIN tarafında.
5. **Taşıyıcıya `GND.5` pini** eklenir, yalnız ders 7'nin sahnesinde (model seçeneği). Ders 1–4'ün görüntüsü değişmez.
6. **BNO055** iki vida delikli küçük bir taşıyıcı plakette gösterilir ("öneri": kartın kendi vida deliği yok).
7. **PCA9685'in sağ başlığı ile BNO055'in başlığı ders 6'nın son işi.**
8. **Dağıtım kartının sinyal girişi tek pin** (mevcut model). V+ teli takılacak yer olmadığı söylenir.
9. **18 kΩ** derste doğru değeriyle görünür; "sette yok, ayrıca al" bitiş kartında.
10. Göğüs regülatörünün **ayarı ders 10'da** (tezgâhta, yüksüz), **yüklü ölçümü ders 15'te** (26.12.2026 kararı, § 15); mantar ders 9'a, sigorta kutusu ders 8'e gider. **Ön şarj kartı ders 9'a gider** (röle pimleri orada öğretiliyor); ders 6'da yalnız adı geçer.
11. **Kart mengenesi** gösterilir: kart elde tutulmaz.

### 14.2 Ders 5: Tezgâh ayarı (hedef: el hareketi ≤ 32)
Yeni öğrettiği: **enerjili ilk ders**. Kaynağı sınırlamak, ekrana bakarak ayarlamak, küçük parçaları sınamak.
- *Tanış:* aynı görünen dört dönüştürücü, hiçbiri ayarlı değil. Tezgâh kaynağı: V, A, çıkış düğmesi, CV / CC ışığı. Yeşil soket − değildir.
- *Kaynak:* çıkış KAPALI iken 12 V ve 0,5 A ayarlanır.
- *A kartı elle:* kart çevrilip alt yazı okunur (IN+ IN− OUT+ OUT−) → kaynak kıskaçları klemensteki kısa tellere → ölçer DCV 20, kıskaçla OUT'a → çıkışı AÇ → trimpotu çevir, ekran akar → 6,00 → çıkışı KAPAT → boya → etiket. Ekrandaki sayı eldeki dönüşe bağlıdır; hızlı ve ince çevirme olmalı, kabul aralığı 5,95–6,05. İlk değer her kartta farklı. "Saat yönü artırır, ama kendi kartında ekrana bakarak doğrula."
- *B ve C:* "A gibi, biz ayarladık"; öğrenci yalnız ekran değerini okuyup karar verir (biri 6,00, öbürü tuzak: 6,40 gösterir, yeniden ayarlanır).
- *ÇEVRE elle:* hedef 5,00 (4,90–5,10). Tuzak: 6'da bırakmak. Sebebi söylenir: ESP32'nin pinine 4,08 V gider, sınırı 3,6 V.
- *PC817:* 12 V → IN1, 47 kΩ ile 3,3 V → V1. 12 V varken ≈ 0,3–0,4 V, yokken ≈ 3,3 V: iki durum da öğrencide. İkinci kanal "biz ölçtük".
- *Küçük parçalar (enerjisiz):* 1N4007 ile 1N5819 aynı görünür → gövde yazısı + diyot kademesi (≈ 600 ↔ ≈ 170) → ayrı kutuya. Bant = katot. BC337: düz yüz sana, C-B-E.
- **Kurallar:** çıkış AÇIKKEN bağlantı değiştirilmez (denenirse reddedilir, sebebi söylenir). Ters giriş, OUT'a 12 V, 5 V ile PC817: reddedilir. CC yanarsa "bir şey yanlış, kapat". Gerçek kısa devre canlandırılmaz.

### 14.3 Ders 6: Kart yapımı (hedef: el hareketi ≤ 45)
Yeni öğrettiği: **delikli karta lehim**. Yön, alçaktan yükseğe sıra, bakır yüz, kısa devre ölçümü.
- *Tanış:* sekiz kart tek bakışta; hangisi elle, hangisi hazır. Plaketin iki yüzü: üst boş, altta her delik ayrı bakır ada, komşu delikler birleşik DEĞİL.
- *Dağıtım kartı A (tamamı):* çıkış başlıkları ve IN pinleri → klemens (ağzı kenara) → V+ ve GND barası (soyulmuş 16 AWG, boydan boya lehim) → iki 2200 µF, yatık, **eksi şeridi GND'ye**. Her lehim aynı hareket değildir: ilk başlıkta "tek bacak → dik mi bak → kalanlar" elle, sonrakiler toplu.
- *Lehim hareketi:* havya ada + bacağa birlikte, 1–2 s sonra tel birleşime. İyi / soğuk / köprülenmiş lehim yan yana gösterilir; köprü tuzağı bir kez bulunup temizlenir. Süre sayacı baskı kurmaz.
- *Arayüz kartının üç parçası elle:* sağ sonarın bölücüsü (4,7 kΩ girişten, 10 kΩ toprağa: yer değişirse ölçüm yakalar) · Q1 (BC337, C-B-E; 270 Ω ve 2,2 kΩ hazır) · 1N5819 (bant VIN'e). Kalan parçalar hazır gelir.
- *Kalanlar:* B "A'nın aynısı", C yarısı, taşıyıcı, kafa girişi, acil stop düğümü: birer cümle, elle iş yok.
- *İki başlık:* PCA9685'in sağ ucu, BNO055.
- *Ölç (enerjisiz):* BG § 2.5'ten: dağıtımda V+ ↔ GND (kondansatör kısa öter, sonra susar: **2 saniye bekle**), IN n ↔ Ç n; arayüzde sonar çıkışı ↔ GND ≈ 10 kΩ, girişi ≈ 14,7 kΩ, +5V ↔ GND, diyot iki yön, Q1. Hepsi öğrencide değil: her türden biri öğrencide, eşleri "biz ölçtük".
- Yerleşim "öneri"dir, devre kayıttandır: sahnedeki kartların düğümleri BG'deki JSON ile üretimde karşılaştırılır, uyuşmazsa üretim durur.

### 14.4 Ders 7: Elektronik katı (X01, I01, I02, P01, P02; hedef: el hareketi ≤ 42)
Yeni öğrettiği: **pin saymak** ve I2C zinciri. Kat tezgâhtadır, enerji yoktur, ESP32 başta taşıyıcıdan sökülüdür.
- *Tanış:* kat, kartların yeri ve yönü (USB önden bakınca sağda). ESP32'nin iki sırası, USB ucu.
- *5 V (X01.14) ve toprak:* tek tek, elle. Tuzak: 5 V telini 3V3'e takmak. Önce ölç, sonra tak.
- *Sinyaller:* X01.1–4 dörtlü demet (sıra korunur: VP, VN, D34, D35; D34 ile D35 kartta sıralı dizilmez, öğrenci kendi sayar), X01.7, 8, 11 elle; X01.5 ve 6 (IS) takılmaz, etiketlenir. D12, D2, EN, TX0, RX0 boş kalır.
- *PC817:* V1 → D23, V2 → D5, G → GND; vidalı uç, çıplak tel.
- *I2C:* ESP32 → PCA (VCC ile V+ yan yana: tuzak) → PCA'nın sağ ucu → BNO055 (sıra farklı, teller çaprazlanır; VIN ile GND tuzağı).
- *Servo sinyalleri:* P01 K0–K3 → A, yalnız sarı sıra. P02 K5–K8 → B: **K4 atlanır**, öğrenci yalnız başlangıç kanalını seçer.
- *ESP32'yi tak:* USB yönü; 180° ters tuzağı.
- *Ölç:* BG § 3.10 (düzeltilmiş kapı 4). ESP32 takılmadan yapılacaklar takmadan önce.
- Gerçek sıra (önce ders 5, 6, sonra alt kat) girişte bir cümle, bitiş kartında liste.

### 14.5 Bitti ölçütü (her ders)
- § 13.5'in tamamı; `ariza.mjs`'e bu derslerin arızaları (BG § 2.3, § 2.5, § 3.9'un her satırı ya yakalanır ya gerekçeyle kaçar).
- İş bitince ekranda kalan sayı beklenene uyar; ölçü aletinin ekranı dört boyda örtülmez; "biz ölçtük" kutusunda kaydırma yok; 1280×720 ve 1254×627'de yazı üstüne düğme binmez.
- Ekran metni acemiye: kısa cümle, ilk geçen terim açıklamalı, uzun çizgi yok. Tahmin olan "tahmin", öneri olan "öneri".
- Kayıtlar (`kablolar.json`, `sira.json`…) değişmez; çelişki rapora yazılır.

## 15. Blok D: "Panel çıkışları" (ders 10), "Sonarlar" (ders 11) (26.12.2026, Echo)

Dayanak: Yönetim'in 26.12.2026 kararı "A ve a" (seçenekler: `sinama/blok8-elektrik-onerisi.md`). Gerçekler: `referans/blokD-gercekler.md`. Robot iki derste de enerjisizdir.

### 15.1 Kararlar
1. **Göğüs regülatörünün ayarı ders 10'un tezgâh kısmında** (karar A, K52 ile aynı). Robota bağlı olmayan kart, tezgâh kaynağıyla. Ders 10 iki parçadır: tezgâh kısmı montaj 6'dan sonra, kalanı robotun üstünde.
2. **Sıra değişmez:** lehim → kaynak yokken kutup ölçümü → ölçü uçları → 12,8 V, 0,50 A (öneri) → kıskaçlar → çıkış → 12,0 V → boya → kaynak kapalı ve sökülü → çıkış pedleri örtülü. Bu sıra dışında kart kaynağa takılamaz (`dersDenetle`, `mantik-ders10.mjs`).
3. Ayardan önce çıkış 25 V'a kadar çıkabilir: çıkışta yalnız ölçü aleti durur.
4. **F6 sigortası ders 15'teki yüklü ölçüme kadar boş kalır**, çıkış pedleri yalıtılır, F6'ya "F6 BOŞ · DERS 15" etiketi konur.
5. **Yeri sigorta kutusunun sağı** (karar a): öneri, kart gelince ölçülür. Boşluk 37 mm, kart 37 mm tahmin: pay yok. Sığmazsa zorlanmaz, delik açılmaz, yer yeniden seçilir. CAD'e ve kayda yazılmadı.
6. Gerilim trimpotu kesinleşmedi: ders "sayıyı değiştireni bul" der, en soldaki tahmindir.
7. G20 pedleri lehimli. **G22 − en son takılır:** önce takılırsa üst kattaki kopuk bir eksi teli gizler.
8. Ders 11: önce kart uçları, sonra sonar takılmadan üç bölücünün ölçümü (14,70 kΩ ve çıkış pinlerinde 10,0 kΩ), sonra sonar. Arkadan bakınca pin sırası Gnd, Echo, Trig, Vcc. Echo yalnız bölücü girişine.
9. Ders 11'in son ölçümü Vcc'yi kartın 5V pinine kadar izler. Yalnız Vcc ile Gnd arası ölçülseydi ters besleme yakalanmazdı (arıza sınaması buldu).
10. A1–A3 ve Y1–Y4 köprülerle birlikte dörder pabuçla dolu (sınır 4). Yanlış saplama sözü bunu söyler; “çalışırdı” yalnız A4 ve Y5 için doğrudur.
11. Ders 11'de el sokmadan önce arayüz kartının 5V'u da ölçülür: bu hat F4'ten, röleden önce gelir, bara 0 iken canlı olabilir.

### 15.2 Ders 15 ve 17 için not
- **Sıra: ders 17 (ilk enerji) ders 15'ten önce yapılır.** Ders 17 sigortaları takarken **F6'yı boş bırakır** ve bunu söyler; regülatörün çıkış pedleri o sırada yalıtılı olmalı.
- Ders 15: tezgâh kaynağı 12,8 V, sınır 2 A, çıkışta 24 Ω / en az 10 W direnç; 11,4–12,6 V okunursa ekran bağlanır, sonra F6'ya 3 A takılır. O sırada regülatör panelde ve Y5'e bağlı: ölçümden önce akü fişi ayrılır, G20'nin iki teli F6'dan ve Y5'ten çıkarılır (öneri).
- Acil stopta G20 (göğüs regülatörünün girişi) ve sonarların 5 V'u **enerjili kalır**; G16, SV3, G22 kesilir.
- Ders 17'de bara haberi (G22) ile mantar haberi (A06) ayrı ayrı sınanır.

### 15.3 Yeni ortak parçalar
`dunya-panel.js` (kaynak + ince dişi uç + boş uca ölçü ve kıskaç), `panel-olcer.js` (iki dersin ağı), `uret-blokd.mjs` (kayıttan damarlar), `blokD-parca.js` (göğüs regülatörü, çıkış örtüsü, HC-SR04). `gucDenetle`'ye `HER` (her işte ek kural) ve `sahne.kaldirilan` (masadan kalkan parçanın telleri) eklendi.

## 16. Blok F: "Boyun ve gövde" (ders 14), "Göğüs ve USB" (ders 15) (27.12.2026)

Dayanak: Yönetim'in 27.12.2026 kararı. Gerçekler: `referans/blokF-gercekler.md`. Bu bölümdeki kararlar teknik ve geçicidir; ekranda "öneri" yazar. Kayıt (`kablolar.json`) değişmedi.

### 16.1 Kararlar
1. **U03 kesilir (öneri).** Hazır USB uzatmanın dişi ucuna yakın kesilir, kesik uç yukarıdan aşağı iner, dört damar eki gövdede yapılır. Sebep: USB fişi boyun tünelinden geçmiyor (bilgisayar modeli; deneme parçası basılmadı).
2. **H02'nin tünel adımı "bekle" ile biter.** Ürün seçilmedi. Ders yerini gösterir, etiketi koydurur, kablo takılmış saymaz.
3. **S10 kesik uçla iner**, eki tünelin altında yapılır. Erkek servo fişi tünele sığmaz.
4. **G17 kafa ucu fişsiz geçer**, uçları en son yapılır. Y4'e dördüncü pabuç olarak girer, Y4 dolar. F3 dişi ucu son iştir; F3 ders 17'ye kadar boş kalır.
5. **Kafa kartlarının yeri temsilî.** Tek dosya: `src/dersler/kafa-yer.js`. Montaj 10 bitince yalnız o dosya değişir. Ekranda "temsilî" yazar.
6. **Ders 15 tek ders, üç bölüm:** A ders 17'den sonra ve montaj 11'den önce; B ekran günü; C kapak günü. Bölüm sonunda "dur" ekranı var.
7. **G21, yüklü ölçümden sonra lehimlenir.** Sıra: ölçüm, ekran, F6'ya 3 A. F6 yuvası ders 15'in ikinci bölümüne kadar boş.
8. U06 diyodundan önce ESP32 kartında diyot aranır. Kartta varsa kablo kesilmez. Ders "yok" sonucuyla akar, öbür sonucu sözle anlatır.
9. Ekran jakının kutbu kullanıcının kendi adaptöründen ölçülür. Derste iç kontak artıdır; "sende eksi çıkarsa dur, sor" der.
10. Ekran ve mikrofon kartının ürün adı iki derste de geçmez.

11. **Haritada yeri ayrılan kablo "bitti" sayılmaz.** Ders bitince H02 "yeri ayrıldı, bekliyor" der, ayrı renktedir ve "Yapılan kablo" sayısına girmez. Kimliği ve sebebi dersin verisindeki `bekleyen` listesinden gelir (`uret-blokf.mjs`). Ürün seçilip ders değişince listeden silmek yeter.
12. **G17 ve S10 haritada boyun tünelinden geçer.** Noktalar CAD'deki üç kablonun (HDMI, hub uzatması, hoparlör) ortak yolundan okunur (`harita-uret.py`). Kafa giriş kartı modelde olmadığı için G17'nin son parçası kesik çizgidir.
13. **İlk şarjın yeri (kullanıcı kararı, 28.12):** ders 17’den sonra, montaj 11’de arka sol bant takılmadan önce; bant kapanınca GİRİŞ saplamasına el girmez. Şarj bitince G06 ile 7,5 A sigorta takılı kalır, ama montaj 11’e devam etmeden önce şarj kablosu ile akü fişi ayrılır, bütün sigortalar çıkarılır. G06 orada bir kez sökülüp bant kapanmadan geri bağlanır. Sigortalar, montaj 11’in sonundaki ölçümler tutunca geri takılır: o ölçümler GİRİŞ’te değil, ana sigorta yuvasının çıkışı ile sigorta kutusunun girişi arasındadır. Sözler: ders 8’in bitiş kartı.

### 16.2 Dosyalar
`harita-durum.js` (haritadaki kablonun durumu, sözü ve sayacı), `sinama/blokF-arac/` (tarayıcı turları: `sirala.sh`, tek Edge kapısı `kos.sh`, `ozet.sh`; kadraj denetimi `cerceve.cjs`: her işte tutma yeri, hedef ve yazılar panellerin ya da ölçü aletinin altında mı; bölünebilir tam bozma: `bozma.sh`), `govde-olcer.js` (iki dersin ölçü ağı), `dunya-govde.js` (fişler, elle çevrilen boyun, çekilen tel uçları), `govde-denetle.js` (dersin kendi üretim denetimi: sökülen tel ve takılan sigorta burada serbest), `kafa-yer.js`, `blokF-parca.js`, `uret-blokf.mjs`.

## 17. Blok G: "Kollar" (ders 16) (01.01.2027)

Dayanak: Yönetim'in 01.01.2027 kararı (kablolar kablaj 14 gününde ve montaj 13'ten önce döşenir, ekler montaj 14–16'da yapılır). Gerçekler: `referans/blokG-gercekler.md`. Kararlar teknik ve geçicidir; kayıtta olmayan söz ekranda "öneri", "hesap" ya da "tahmin" yazar. Kayıt (`kablolar.json`, `sira.json`, CAD) değişmedi.

### 17.1 Kararlar
1. **Tek ders, üç gün.** A: ders 14'le aynı gün (kes, ekle, karta tak, döşe, öne-arka servosunu bağla, ölç). B: montaj 14'ün içinde, yana açma servosu takılmadan. C: montaj 16'nın içinde, ön kol tüpün altında dururken. A ve B "dur" ekranıyla biter.
2. **Baştan sona enerjisiz.** Her gün, el sürülecek uçta 0 V ölçümüyle açılır. Kolun elektrikle denemesi ders 18.
3. **Boy 1936 mm** (S03, S04, S07, S08): kayıttaki 1856 mm ile 80 mm ek payı (`montaj3d/PLAN.md` 125). Hazır uzatma 100 cm olduğundan iki parça eklenir, ek yerine ≈60 mm kalır. S02 ve S06 1700 mm (kayıt). S01 ve S05 kayıtta yok: "iple ölç", 1700 mm tahmin.
4. **Lehimli ek, yana açma ve bilekte öneridir.** Kayıtta aynı uç için hem fiş hem lehim yazıyor. Bitiş kartı bunu söyler.
5. **Servonun fişi kesilmeden önce servo kendi fişiyle denenir ve ortalanır** (öneri): fiş gidince test cihazına takılmaz.
6. **Kimlik, yalnız sarı telden ölçülür.** Kartta artılar ve eksiler ortak bara; kırmızı ve siyah hangi uca değse öter.
7. **Ekler komşu kablodan ölçülür.** Omuz ve kol gününde kartlara el girmez. Dirsek fişinin artısı ve eksisi kart barasından öbür kabloya döner. Dirsek fişi bu yüzden en son takılır.
8. **Ders 17 için not:** kol kartlarına ilk 6 V gelmeden sekiz kol fişi çıkarılır, 6,00 V ölçülür, sonra takılır (öneri). Bitiş kartında yazar; ders 17 yazılınca oraya taşınır.
9. Kablo boyları sahnede kısaltılmıştır, ekran bunu söyler. Sol kol sözle geçer: "biz yaptık, robotta sen yapacaksın".
10. **Rehberde iki satır:** birinci gün kablaj 14'ün hemen ardında, ekler montaj 14'ün hemen ardında.

### 17.2 Dosyalar
`src/dersler/kollar.js`, `kollar-kural.js`, `kaliplar/dunya-kol.js` (kesilen uzatma), `src/modeller/blokG-parca.js`, `uret-blokg.mjs`, `sinama/mantik-ders16.mjs`, `sinama/blokG-arac/` (`sirala.sh`: blok F turlarını bu adayla koşar; `rehber.py`: rehber3d değişikliği, canlıya alma kararıyla işlenir).

## 18. Blok H: "İlk enerji" (ders 17) (01.01.2027)

Dayanak: Yönetim'in 01.01.2027 kararı (teknik karar, proje sorumlusunun onayı değil). Gerekçe `referans/blokH-taslak.md`, sınırlar `referans/blokH-gercekler.md`. Kayıt değişmedi, robotta hiçbir adım denenmedi.

### 18.1 Kararlar
1. **İlk elektrik akım sınırlı tezgâh kaynağından** (1 A, baradan sonra 3 A). Akü fişi en son. Aküde yalnız F1, F4, F5, G19 ve G22 takılıdır.
2. **Ölçüm okuma satırıdır, el hareketi değil.** Kullanıcı kendi okuduğunu yazar ya da seçer. Sınır dışında ders durur, "tutmazsa" sözü açılır, o işin başından yeniden başlanır.
3. **İki mod.** Robotun başındayken ekranda hiçbir ölçü yoktur. Alıştırmada modelden gelen sayı "ÖRNEK" damgasıyla durur ve sonuç listesine girmez.
4. **Üç kapı:** yazılım hazır mı (7. iş), baraya ilk gerilim (9), ilk akü (13). Son ikisi yanında elektrik bilen biri olmadan açılmaz (öneri).
5. **DUR kartı** her anda tek dokunuşla açılır: kaynakla ve aküyle kapatma sırası ayrı.
6. Kısa devre denemesi ve ilk şarj bu derste yok. Akü düşükse robottan ayrı şarjın adımları 12. işin "tutmazsa" dalında.
7. Ders 4, 8 ve 9'un "önce akü fişi" ve "sigortalar takılıyken şase ölç" diyen cümleleri bu sıraya çevrildi.
8. **İşe dönüş ölü robotla başlar.** Robot modunda “işi baştan yap”, “N. işe dön” ve DUR, önce o işin başında robotun nasıl durması gerektiğini okutur (`GUVENLIK.hazir`, `GUVENLIK.basla`). Canlı başlayan iş (8, 10) bir öncekine döner.
9. **Yarıda kapanıp açılan ders** önce robotun kapalı olduğunu sorar, işi baştan yaptırır, o işten sonraki bütün cevapları siler. 11. işte yanındaki kişi yeniden sorulur; 13. iş yarıda kaldıysa akü yeniden ölçülür (12. iş) (`devamNo`, `unut`; sınama `blokH-arac/devam.cjs`).
10. **Öbür dersler etkilenmez:** `guvenlik` alanı olmayan derste katman kurulmaz. `canliya-alma.mjs` on dört dersin öğelerini, dinleyicilerini, tuşlarını ve kaydını eski sayfayla karşılaştırır.

### 18.2 Dosyalar
`src/dersler/ilk-enerji.js`, `ilk-enerji-kural.js`, `src/guvenlik.js` (modlar, okuma satırları, DUR kartı), `kaliplar/dunya-enerji.js`, `kaliplar/sistem-olcer.js` (bütün güç yolunun örnek değerleri), `src/modeller/blokH-parca.js`, `uret-blokh.mjs`, `sinama/mantik-ders17.mjs`, `sinama/ariza17.mjs` (165 tek arıza), `sinama/uc-kapsam.mjs`, `sinama/blokH-arac/`.
