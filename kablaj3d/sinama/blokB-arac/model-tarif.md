# Blok B · model tarifi

Oku: `referans/blokB-gercekler.md` (§ 1.3, 1.5, 1.6, 2, 3.2–3.6, 7), `TASARIM.md` § 14, `sinama/blokA-model.md`, `src/modeller/ortak.js`, `blokA-ortak.js`, `dagitim-karti.js`, `arayuz-karti.js`, `esp32-tasiyici.js`, `xl4016-yakin.js` (üslup ve sözleşme: uclar, oynar, bilgi). Fotoğraflar scratchpad `blokB/foto`.
Yalnız `src/modeller/` altına YENİ dosya ekle; `dizin.js`'e yalnız ekleme yap. Var olan modelin varsayılan görüntüsü değişmez (seçenek eklenebilir, varsayılanı kapalı). Ders ve motor dosyalarına dokunma.

## Modeller
Ders 5: `tezgah-kaynagi` (V ve A göstergesi yazılabilir, V / A düğmesi döner, çıkış düğmesi, CV / CC ışığı, + − ve yeşil toprak soketi) · `kiskac` (kırmızı / siyah; ağzı açılır, tele tutunmuş hâli) · `pc817-modulu` (IN1 G IN2 G / V1 G V2 G, iki jumper takılı, iki kırmızı LED yanar / söner, vidalar döner) · `diyot` (1N4007, 1N5819: yazı ve bant okunur; bacak düz / bükülmüş) · `bc337` (düz yüz yazısı, 3 bacak) · `direnc` (değer → doğru renk halkaları: 270, 2,2k, 4,7k, 5,1k, 6,8k, 10k, 18k, 47k; %5 dört halka) · `boya` (küçük fırçalı şişe ya da kalem) · `parca-kutusu` (etiketli iki göz).
  XL4016'nın trimpotu `xl4016-yakin`'de çevrilebiliyor mu bak; değilse seçenek olarak ekle.
Ders 6: `plaket` (70 × 50 boş; üst yüz çıplak, alt yüz tek tek bakır adalar; delik ızgarası `dagitim-karti` ve `arayuz-karti` ile AYNI) · **yapım aşamalı** `dagitim-karti` ve `arayuz-karti` (her parça ayrı ayrı yerinde / değil; bitmiş hâli mevcut modelle aynı görünür: mevcut modelin parçalarını kullan, ikinci bir tasarım çizme) · `baslik` (erkek, n pinli; dişi) · `kondansator-2200` (eksi şeridi, uzun / kısa bacak) · `bara-tel` (16 AWG soyulmuş) · `lehim-noktasi` (iyi / soğuk / köprülenmiş) · `kart-mengenesi` (kartı üst ya da alt yüz yukarı tutar) · `yan-keski`.
  Arayüz kartının ALT yüzü de gerekir: adalar, köprü telleri, lehimler; düğümler BG § 2.2'deki JSON'a uymalı.
  Hazır duran kartlar için basit ama tanınır: `kafa-giris-karti`, `acil-stop-dugumu`, `on-sarj-karti` (yalnız tanıma).
Ders 7: `pca9685` (BG § 3.5: sol başlık lehimli, sağ başlık takılı / değil; kanal pinleri üst sarı PWM, orta kırmızı V+, kenar siyah GND) · `bno055` (BG § 3.6; pin yazısı ARKADA, bu yüzden taşıyıcı plaketin üstünde el yazısı pin adları) · `kat-plakasi` (elektronik katı, kontrplak 270 × 226 × 5, delikleri CAD'den) · `esp32-tasiyici`'ya `GND.5` seçeneği (varsayılan kapalı) ve ESP32'siz boş hâli, "USB" yazısı.

## Kurallar
- Ölçü ve yazı kaynaktan; kaynağı olmayan `guven: 'tahmin'`. Pin adı uçta okunur olmalı.
- Kapalı yüzey, NaN yok, uç yönü dışa. Üçgen: tek model ≤ 15 bin, küçük parça ≤ 1500.
- Metin tam Türkçe karakterli.
- Sınama: `sinama/vitrin-blokB.mjs` (blokA'dakinin deseni) + uç adlarını BG'deki listelerle, kart düğümlerini JSON ile karşılaştıran denetim. `vitrin-blokA`, `vitrin-ders2`, `vitrin-sozlesme` yine geçmeli; `node sinama/mantik.mjs` 0 hata.
- Göz: kolajları kendin çek ve BAK; her modeli en az iki yönden, gerçek fotoğrafla yan yana karşılaştır. Yanlış görüneni düzelt.
- Tarayıcı yalnız `sinama/blokA-arac/kos.cjs` deseniyle: başsız Edge, `--mute-audio`, aynı anda bir tane, kendi profilini kapat. Bellek 2 GB'ın altındaysa bekle. İşlemciyi doldurma. Onay penceresi açtırma. Başka ajan açma. Commit yok. `index.html`'e yazma (`LALE_CIKTI` ver).
- Çıktı: `sinama/blokB-model.md` (model tablosu, uç adları, `yap` seçenekleri, hareketli parçalar, bilinmeyenler) ve `gunluk.md`'ye başlangıç / bitiş satırı (saat `date`'ten).
