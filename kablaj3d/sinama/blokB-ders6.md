# Ders 6 · Kart yapımı: yapım raporu

24 Aralık 2026. Aday: `sinama/blokB-aday/d6.html` (altı ders birlikte, 4,53 MB), md5 `0c420632f059fab4e66e5e8311e18738`. Canlı `index.html` değişmedi (`ee1b8fd3…`). Commit yok.
Yeniden üretmek: `LALE_CIKTI=<windows yolu> node uret.mjs`. Doğrudan açmak: `#kart-yapimi`.
Dersi bir ajan yazdı, 16:50'de kullanım limitinde durdu; ikinci oturum kareleri inceledi, yedi kusuru düzeltti, takımı son adayda koştu.

## Ne var
28 adım, 46 iş, 43 el hareketi (hedef ≤ 45).

| Aşama | Adım | Öğrencinin elinde kalan |
| --- | --- | --- |
| Tanış | 4 | plaketi mengeneye koy, topuzla çevir, ses kademesi, komşu iki ada ötmüyor |
| Lehim | 6 | başlığı tak; havya, tel, teli çek, havyayı çek; eğri başlığı düzelt; ikinci bacak; iyi lehimi seç; köprüyü bul ve erit |
| Dağıtım kartı | 4 | klemens yönü, V+ barası boydan boya, kondansatör şeridi GND'ye, bacağı lehimle ve kes |
| Arayüz kartı | 5 | 4,7 kΩ ile 10 kΩ, iki bacağı bilerek birleştir, 1N5819 bandı, Q1 düz yüzü |
| Son başlıklar | 3 | B etiketi, PCA9685 sağ başlığı (tek bacak), BNO055 başlığı |
| Ölç | 6 | V+ ile GND (kısa bip), IN2 ile Ç2 / Ç3 / V+, 20k, sonar bölücüsü, diyot kademesi, diyot yönü |

**Lehim:** havya adaya ve bacağa birlikte değmezse, tel havyaya ya da bacağın ucuna giderse, havya telden önce çekilirse ayrı sözle reddedilir. Lehim basılı tutuldukça akıp koni olur; yarıda bırakınca akan geri çekilmez. Soğuk, iyi ve köprü örneği yan yana, dokuz kat büyük.
**Ölçüm modeli** (`kaliplar/kart-olcer.js`): ekran değeri, kondansatörün kısa bipi ve “biz ölçtük” satırları devre listesinden hesaplanır. `uret-kart.mjs` BG § 2.2 listesini, ölçüm modelini ve 3B kartın yollarını üretimde karşılaştırır (104 uç); uyuşmazsa üretim durur.

## Kararlar
- Kademeler: süreklilik `ses`, bölücü `ohm20k`, diyot `ohm2000`. Söz yüzdeki işareti tarif eder.
- Q1 yalnız yönüyle öğretiliyor, ölçülmüyor: TASARIM § 14.3 “Q1” ölçümünü istiyordu. Uçtaki ölçüm C ile E'yi ayırmıyor, tek başına ölçümü ders 5'te yapıldı. Bilerek sapma.
- GND barası, ikinci kondansatör, kalan bacaklar ve başlıklar “biz yaptık”: her hareket bir kez elde.
- Ön şarj kartının yapımı ders 9'da; burada yalnız adı var.
- **İşe özel karar** (`isi.karar`, `src/ana.js`): “Önce hangisini çekersin?” işinde havya ile tel sekiz saniye eşit parlar. Alan yoksa davranış eskisi gibi; ders 1–5'te kullanan iş yok.

## İkinci oturumda bulunup düzeltilen
| Kusur | Nasıl bulundu |
| --- | --- |
| Yan keskinin tutma halkası iki sapın arasındaki boşluktaydı | piksel denetimi kırmızıydı |
| “Önce hangisini çekersin?” derken yalnız doğru cevap halkalıydı | kareye bakınca; `mantik-ders6` artık denetliyor |
| “Sarı, mor, kırmızı direnç” yazısı ekranın solundan taşıyordu | kareye bakınca |
| “VIN pini” yazısı robot resminin altındaydı | kareye bakınca |
| “B etiketi” adı etiketteki B harfini örtüyordu | kareye bakınca |
| “SAĞ giriş” yazısı yazı kartının altına giriyordu | yeni araç `kirpik.cjs` |
| 1366×650'de Ç3'ün S pini yazı kartının altındaydı | örtü denetimi, bu boy ilk kez koşulunca |

Söz-halka denetimi ilk oturumda boşa geçmişti (0 söz bakıldı: araca fazladan alan verilmiş). Doğru biçimde yeniden koşuldu: 111 söz.

## Sınamalar
| Denetim (son adayda, `0c420632…`) | Sonuç |
| --- | --- |
| `mantik.mjs` (6 ders) | 21446 / 0 hata (ders 6: 1553; 109 yanlış denendi) |
| `kalip.mjs`, `harita.mjs` | 399 / 0, 812 / 0 |
| `ariza.mjs` | ders 6: 42 arıza, 34 yakalandı (17 öğrenci, 17 “biz”), 8 bilerek kaçan; yeni kaçan yok |
| `regres5.mjs` (ders 1–5: durum, söz, ölçüm) | 0 fark |
| Model izi | 53 iz, 0 fark |
| Gerçek fare 1280×720 | 43 / 43 hareket, yedek yol 0 |
| Klavye 1280×720 | 46 / 46 |
| Acemi (fırlat, yarıda bırak, geri al) 1280×720 | sorun 0 |
| Piksel, söz-halka 1280×720 | 0 görünmeyen; 111 söz, 0 binen |
| Etiket, görünürlük, örtü, alet ekranı, kırpık yazı: 1280×720, 1254×627, 1366×650, 1870×861 | hepsi 0 |
| Fare turu ders 1, 4, 5 (üç kat hızda) | 76, 92, 31 hareket, takılan 0 |
| Konsol / sayfa hatası | 0 |

| Denetim (son küçük düzeltmelerden önceki kaynakta) | Sonuç |
| --- | --- |
| `bozma.mjs 244-` (ders 6) | 37 bozmanın 36'sı yakalandı; biri kalıbı eskidiği için uygulanamadı. Kalıp güncellendi, son kaynakta tek başına koşuldu, yakalandı. Arada değişen: bir kamera |
| `bozma.mjs 0-243` (ders 1–5 ve ortak) | 243 / 243, temiz kopya geçti. Koşu sırasında ders 6 düzeltmeleri yazıldı |
| `vitrin-blokA`, `-blokB`, `-ders2`, sözleşme | 1038 / 0, 2457 / 0, 133 / 0, tamam. Sonra model dosyası değişmedi |

Kareler: 1280×720'de her işin başı (43 kare) ve bitiş ekranı gözle incelendi; düzeltilenlere yeniden bakıldı.

## Bu ölçümlerin göremediği (derste ya da listede söyleniyor)
Kondansatörün ters takılması (şerit seçtiriliyor), 270 Ω ile 2,2 kΩ'un yer değişmesi (bantlara baktırılıyor), Q1'in ters takılması (düz yüz seçtiriliyor), tek kondansatörün tutmaması, Ç1 + pininde soğuk lehim, sinyal 1 ile 3 köprüsü. Sağ IS dirençleri ile K2'nin 2,2 kΩ'u bitişteki ölçüm listesinde.

## Denenmeyen
Gerçek kart, gerçek havya, insan eli ve ses. Fare, klavye, acemi, piksel ve söz-halka yalnız 1280×720'de. Ders 2 ve 3'ün fare turu yeniden koşulmadı (mantık karşılaştırması 0 fark).

## Zayıf yanlar, gözle bakılacaklar
- “Gri şerit” deniyor, kondansatörün şeridi ekranda beyaza yakın. **Ders 7 görevinde giderildi.**
- r2 / r3 adımında “sinyalden” yazısı kartın “K2−” yazısını örtüyordu (**ders 7 görevinde giderildi**); diyot adımında “VIN pini” yazısı bandın solunu biraz örtüyor.
- “Önce hangisini çekersin?” sorusunda sekiz saniye beklenirse halka yalnız doğru olana döner (bütün karar adımlarında böyle).
- 1366×650 ve 1254×627'de ölçüm adımlarında kartın alt kenarı yazı kartına yakın.
- Lehim makarası bara adımında kartın sol üstünü örtüyor; hedef açıkta.

## Kayıtla çelişen, alımda eksik (kayıt değişmedi)
- 18 kΩ direnç sette yok; 100 nF alım listesinde yok; kart mengenesi ve yan keski alımda görünmüyor. Bitiş kartında yazıyor.
- Yerleşim, 16 AWG bara, 330–350 °C, sünger ve BNO055 plaketi bizim önerimiz; derste “öneri” deniyor.

## Araçlar
`sinama/blokB-arac/`: `regres5.mjs` (ders 1–5), `kare.cjs` (fareyle oynar, her işin karesini çeker), `kirpik.cjs` (yazı pencereden taşıyor ya da panel altında mı), `son-d6.sh` (son takımın sırası). `soz-halka.cjs`'nin dördüncü alanı adım süzgecidir: süre yazılırsa hiçbir söze bakmaz.
