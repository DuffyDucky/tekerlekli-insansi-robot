# Blok B · gerçekleri toplama tarifi (ders 5 Tezgâh ayarı, ders 6 Kart yapımı, ders 7 Elektronik katı)

Çıktı: `kablaj3d/referans/blokB-gercekler.md`. Bu dosyadan 3B dersler yapılacak; burada yanlış ya da eksik olan, derste yanlış öğretilir.
Kod yazma, ders tasarlama, kayıt dosyası değiştirme, commit yok. Her satırın yanında kaynağı olsun: dosya:satır ya da URL. Bilmediğine "bulunamadı" de, tahmini "tahmin" diye işaretle, tek kaynaklı bilgiyi "tek kaynak" diye.

## Kaynaklar (Robot klasöründe)
planlama/adim3/elektrik.md, pin-haritasi.md, kablolama-on-kararlar.md, kablolar.json; kablaj/kaynak/sira.json (aşama 1 ve 4 = dizin 0 ve 3, genel_kurallar, uc_turleri, basvuru), yuzler.json, konum.json, kart-ek.json; planlama/maliyet.json (hangi ürün alındı / seçildi, satıcı bağlantısı); kablaj3d/referans/*.md (önceden toplananlar, tekrar etme, işaret et); kablaj3d/src/modeller/ (hazır modeller).
Çelişirse: kablolar.json + elektrik.md'nin en yeni tarihli bölümü geçerli. Çelişkiyi ayrı listeye yaz.

## Ders 5 için
1. Tezgâhta ayarlanan / sınanan her şey, sırasıyla: XL4016 A, B, C → 6,00 V; ÇEVRE → 5,0 V; göğüs regülatörü → 12,0 V; PC817 modülü; diyotlar (1N4007, 1N5819), BC337-40 ayak sırası; sigorta kutusu ortak barası; mantar NC. Hangisi kablaj planındaki ders 5'e girer (6,00 V ve 5,0 V ayarı, etiket, PC817 / diyot / transistör), hangisi başka derse: gerekçeyle öner.
2. Her biri için: bağlantı (hangi uç nereye), kaynağın gerilim ve akım sınırı, ölçü aleti kademesi, siyah / kırmızı uç yeri, beklenen değer ve sınır, yanlış yapılırsa ne olur, geçmezse ne yapılır.
3. Ayarın gerçek davranışı: XL4016 trimpotu kaç tur, hangi yön artırır, çok turlu mu, yüksüzken değer nasıl oynar; kaynağı açma / kapama sırası; kıskaç mı prob mu, iki el yeter mi. Tezgâh kaynağının tipik ön yüzü (CV / CC ışığı, çıkış düğmesi, akım sınırını kısa devreyle mi yoksa göstergeyle mi ayarlarsın).
4. Ölçü aleti DT-830D'nin kademeleri: DC gerilim, diyot, hFE yuvası; transistör ayak sırası bununla nasıl bulunur. Diyot kademesi gerçekte ne yazar (mV).

## Ders 6 için: kart kart
Plandaki "sekiz küçük kart" hangileri, kayıttan say ve adlandır (aday: arayüz kartı, dağıtım A, B, C, acil stop düğüm kartı, kafa giriş kartı, ses bölücü, ESP32 taşıyıcı; doğrula). Her kart için:
- işi (bir cümle), kart boyu ve türü (pertinaks delikli mi, şeritli mi), hangi montaj aşamasında yapılır, hangi kabloları alır (kimlik + damar);
- TAM devre listesi: parça → değer → iki ucunun düğümü. Her düğümün bütün uçları. Bu liste makineyle denetlenecek, eksik düğüm bırakma;
- yönlü parçalar (diyot bandı, elektrolitik eksi şeridi, transistör düz yüzü, klemens ağzı) ve ters olursa ne olur;
- lehim sırası (alçaktan yükseğe), akım taşıyan hat (kalın tel mi, bakır mı, kaç amper), kart bitince yapılacak enerjisiz ölçümler ve beklenen değerleri (elektrolitik yüzünden süren sesin nasıl yorumlanacağı dahil);
- kayıtta yerleşim var mı. Yoksa "öneri yerleşim gerekir" yaz, uydurma.
Ayrıca: hangi kartlar aynı işi tekrarlıyor (A = B gibi), hangisi en çok yeni şey öğretiyor? Bir acemi hangi 2–3 kartı elle, hangilerini hızlı yapmalı: öner. Delikli pertinaksta parçanın bacağı nasıl tutturulur, kartı kim / ne tutar, havya ve lehim için kaç el gerekir, sıcaklık, süre.

## Ders 7 için (X01, I01, I02, P01, P02; 31 damar)
- 31 damarın tam listesi: hangi pinden hangi pine, telin rengi (kayıtta varsa), uç türü. Kayıtla karşılaştırıp sayıyı doğrula.
- ESP32 DevKit 30 pin başlığının iki sırası, pin sırasıyla (USB hangi uçta); aynı pine iki iş düşüyor mu (GND, 3V3). Ders 1–4'te hangi pinler doldu (src/dersler ve pin-haritasi.md).
- PCA9685 kartı: giriş ve çıkış başlığının pin sırası, V+ sırası, kanal dizilişi (GND / V+ / PWM hangi kenarda), OE. BNO055 kartı (hangi satıcı ürünü): pin sırası, adres. PC817 2 kanal modülü: gerçek fotoğraftan klemens yazıları, çıkış VCC pini VAR MI, jumper'ı.
- Seri diyot 1N5819: nerede, bant hangi yönde, neden. IS uçları neden takılmıyor.
- "Biri bağlanırsa kart yanar" listesi: her tehlikeli yanlış uç, ne olur.
- Bunların montajda yeri (elektronik katı) ve sırası; kat robota girmeden hangileri biter.
- Enerjisiz ölçümler ve beklenen değerler (sira.json kapı 4).

## Her parça için ayrıca
Ürün ölçüsü (en × boy × yükseklik, delik aralığı), en az bir gerçek ürün fotoğrafının adresi ve fotoğraftan okunan yazılar / renkler; "bırakınca yerinde durur mu, el ve alet sığar mı". Elimizde modeli var mı (src/modeller), yoksa yeni model gerekir listesine ekle (öncelik sırasıyla).

## Sonda
- **Çelişkiler** ve **karar bekleyenler** (her biri tek satır, simülasyonda ne gösterilsin önerisiyle).
- **Ahmet'e satın alma uyarıları** (listede olmayan ya da uymayan parça).
- Ders başına tahmini iş sayısı ve kısaltma önerisi.

## Çalışma kuralları
Başka ajan açma. Tarayıcı açma, sayfa üretme; kod çalıştırman gerekirse küçük okuma betiği yeter (PC'de bellek dar). İndirdiğin görseller yalnız scratchpad'e: <ev>\AppData\Local\Temp\claude\s\496867673011\scratchpad\blokB\foto (sessizce, komut satırından; onay penceresi açtırma). Site otomatik erişimi reddederse zorlamadan başka kaynağa geç. Kişisel bilgi ve proje adı dışarı gönderme. Dosyayı bölüm bölüm yaz (yarıda kesilirsen kalanı belli olsun); başta "sürüyor", bitince "bitti" yaz. gunluk.md'ye başlarken ve bitince birer satır, saati `date`'ten oku.
