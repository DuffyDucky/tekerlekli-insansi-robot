# Blok 6: kablaj 8 (Ana hat ve şarj) ve 9 (Röle, ön şarj, acil stop), 26.12.2026

**Dayanak:** Ahmet 25.12 22:42 “Başla”; Yönetim görevi 26.12. Bu, canlıya alma onayı değil.

**Canlıya konmadı.** Aday: `kablaj3d/sinama/blok6-aday/index.html` (9 ders), md5 `c77a5246afc3a07e61f5bad9de8d6072` (düzeltmeden önce `9335a3e6…`). Canlı kablaj `edaf9ba7…`, montaj `c3702ee9…`, rehber `982669da…`, blok 7 adayı `0ea8ba5e…` aynı.

## Ne yapıldı
| Ders | İçerik |
|---|---|
| 8 | 33 adım, 48 iş. Ana sigorta yuvası, fiş lehimi, ana anahtar ve kutusu, sigorta kutusu ve köprü, yıldız barası, şarj girişi, ölçümler, en sonda akü |
| 9 | 28 adım, 40 iş. Bara 0 mı, röle uçları, diyot, güç yolu, ön şarj, mantar, bobinler, haber telleri, ölçümler |
| Ortak | `dunya-guc.js`, `guc-olcer.js` (devre modeli), `guc-parca.js`; `arayuz.js`: bitiş kartında isteğe bağlı, açık gelen “önce oku” bölümü |

Robot iki derste de enerjisiz: ana sigorta ve bütün sigortalar çıkık, akü fişi ayrı ve kapaklı. **Tek canlı ölçüm** 8. dersin sonunda, robota bağlı olmayan akünün kendi fişinde. Bunu dersin kendi denetimi her işte sınıyor.
Kablo boyları, anahtar gövdesi, sıkma değeri ekranda “ölç” ya da “öneri”; kesin sayı verilmiyor.

## Sınama (hepsi 9335a3e6… adayında, 1280×720; ayrısı yazılı)
| Koşu | Ders 8 | Ders 9 |
|---|---|---|
| Mantık (toplam 30.575) | 2.902 / 0 | 2.484 / 0 |
| Bilerek bozma | ikisi birlikte 40 / 40 yakalandı | |
| Devre arızası | 31’in 28’i yakalandı | 36’nın 29’u yakalandı |
| Fare, baştan sona | 46 hareket / 0 | 39 / 0 |
| Klavye | 48 / 0 | 40 / 0 |
| Acemi (bırakma, geri alma) | 46 / 0 | 39 / 0 |
| Ret sözü halkaya biniyor mu | 83 / 0 | 85 / 0 |
| Neden ve sonuç kartı taşması (1280 ve 1254) | 0 | 0 |
| Ölçü ucu hedefinde mi | 6 adım / 0 | 7 adım / 0 |
| Etiket, görünürlük, örtülme, alet ekranı (4 boy) | 0 | 0 |

Sayfa hatası 0, konsol 0. Yakalanmayan 10 arıza gerekçeli: kopuk tel gibi, tehlikesiz olan ya da bitiş listesinde ve 17. derste ölçülenler (`sinama/ariza.mjs` çıktısı).

**Ders 1–7:** iş iş mantık ve ölçüm karşılaştırması commit b7d4a19 ile birebir aynı. Yedi ders fareyle baştan sona, takılan 0, konsol 0, örtülen 0. Dört derste kırpık etiket var (9, 1, 4, 1); canlı dosyada da satır satır aynı.

## Bu turda bulunup düzelen iki önemli kusur
- Ölçüm bitip sonuç kartı açılınca kırmızı uç fişten kalkıp şasenin üstüne gidiyordu.
- Akü kutbunu örtmek yalnız sözde kalıyordu; başlıklar artık sahnede, örtülmeden ders bitmiyor.

## Denetimler
| Tur | Bulgu | Sonuç |
|---|---|---|
| Teknik (elektrik) | 17 A, 26 B, 16 C | işlendi; `blok6-denetim-teknik.md` |
| Acemi | 8 A, 14 B, 9 C | A ve B işlendi, C’nin dördü bırakıldı; `blok6-denetim-acemi.md` |
| Söz düzeltmelerinden sonra elektrik bakışı | 0 A, 10 B, 6 C | işlendi |
| Yalnız değişen satırlara kapanış bakışı | 0 A, 0 B, 2 C | işlendi, “yayına engel yok” |

Son iki bakışı ilk teknik denetçi yaptı (alt ajan sınırı 2). Yazan ben değilim, ama ilk raporu da o yazdı: bütünüyle taze bir göz sayılmaz. En son iki küçük söze (parmak değmesin, kovanın plastiği) ayrıca bakılmadı; ikisi de onun önerisi.

## Bilinen küçükler
Küçük pencerede dört etiket panelin altına 5–20 piksel giriyor (1366×650: ders 8’de 1, ders 9’da 1; 1254×627: ders 9’da 2). 1280×720 ve 1870×861’de yok.

## Satın alma bulguları (kayda dokunulmadı)
| Bulgu | Ne yapılmalı |
|---|---|
| Şarj girişi listede erkek | Panel dişi XT60E-F olmalı; erkek gelirse pimleri açıkta canlı kalır |
| 6,4 mm dişi uç, M10 halka pabuç (sarı, mavi) listede yok | Eklensin. Dişi ucun 30 A taşıyıp taşımadığı bilinmiyor |
| F5 için 2 A sigorta sette yok | Ayrı alınsın |
| Akü kutup başlığı listede yok | Eklensin (öneri) |
| 18 kΩ ve 100 nF | Önceden bilinen eksik |

Ön şarj kartı ile düğüm kartının yapımı hiçbir derste yok; 9. ders ikisini hazır sayıyor ve bunu söylüyor.

## 26.12 düzeltmesi: yarıda bırakılan iş ve “Bana göster”
Yönetim denetiminde çıktı. Yeni aday md5 `c77a5246afc3a07e61f5bad9de8d6072`; yukarıdaki tablolar bir önceki aday `9335a3e6…` içindir. Aradaki fark yalnız `src/etkilesim.js` içindeki gösteri yolu (`jest`); elle yapılan iş, sözler, kurallar ve ölçümler değişmedi.

| Kusur | Düzeltme |
|---|---|
| Yarım çevrilmiş vida ya da somun: “Bana göster” hiçbir şey yapmıyordu | Alet işin başında bekliyorsa gösteri oradan, kaldığı açıdan sürüyor |
| Yarım soyulmuş telde aynı boşluk | Aynı düzeltme |
| İş eldeyken G tuşu | Bekleyen alet kaldığı yerden sürüyor, taşınan parça yerine dönüp baştan götürülüyor; kendi devrilen kart beklenip bitiyor |
| Ters yöne yarım döndürülmüş tekerlek | Gösteri başlanan yönde sürüyor |
| Kısa yolda gösterinin ucu imlecin gerisinde kalıp yandaki deliğe takılıyordu (ders 3 `olc-ayri`, ders 7 `olc-v1`). Yalnız iş yarıda bırakılınca çıktı; ders 3'teki eski adayda da var | Uç oturmadıysa kayıklık sönüyor, yetmezse uç halkanın ortasına gidiyor |

Yarıda kalabilen öbür fazlar (tut, kadran, çek, kaydır, ayar, evir, incele, gez, taşı) da incelendi ve denendi.

| Koşu (c77a5246…, 1280×720) | Sonuç |
|---|---|
| Her işi yarıda bırak (tuşu bırak, odak gitsin ya da elde kalsın), “Bana göster” ya da G ile bitir | dokuz ders, 573 iş, kalan 0; vida, somun, soyma ve ayar kaldığı yerden |
| Düz “Bana göster”, gerçek hız, baştan sona | dokuz ders, 567 iş, kalan 0 |
| Gerçek fare | ders 8: 46 / 0, ders 9: 39 / 0 |
| Bilerek bozma 331–371 | 40 / 40 (`n-bozma.txt` bu koşunun çıktısı) |
| Konsol ve sayfa hatası | 0 |

Aynı yarım iş sınaması eski adayda (`9335a3e6…`) ders 8'de iki yarım somunda kaldı. Eski adayın dokuz derslik karşılaştırması 26.12 23:21'de bitti: 24 iş bitmedi, 8 iş baştan başladı; düzeltilmiş hâlde ikisi de 0 (tablo `blok8-yapim.md`).

**Bu düzeltmede atılan iki ara aday:** `321f62c3…` ders 3 `esp-n01`'de, `3c0270b2…` ders 2 ve 3 `olc-is`'te takılıyordu (ikisi de benim ek düzeltmemden, canlıda yok). Koşu yakaladı.
**Sınama betiğinin kendi kusurları (derste değil):** ders 5 adım 25'teki `reading 'tut'` hatası ve ders 1'deki `bag/2`; önceki gösteri bitmeden sıradaki işe basıyordu.

**Montaj blok 7 adayı (`0ea8ba5e…`, yalnız bakıldı):** on bölümde 28 yarım vidanın hepsinde “Bana göster” ve “Geç” işi bitiriyor. Kaldığı yerden değil, baştan başlıyorlar; “Bana göster” sonunda işi geri aldığı için yarım çevirme siliniyor. Çıktı `blok6-arac/n-montaj-yarim.txt`.

Betikler: `blok6-arac/yarim.cjs`, `goster.cjs`, `montaj-yarim.cjs`, hepsi `yarim-hepsi.sh`; çıktılar `n-yarim-yeni-*`, `n-goster-*`.

## Denenmedi
Ahmet ya da öğrenci denemesi, görünen tarayıcı ve gerçek ekran kartı (koşular başsız Edge), dokunmatik, sesin kulakla dinlenmesi, gerçek parça. Ekrandaki ölçümler devre modelinden geliyor, gerçek devreden değil.
