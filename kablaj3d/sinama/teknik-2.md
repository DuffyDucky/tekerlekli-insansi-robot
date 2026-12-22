# Teknik denetim 2: arka sağ motor hattı

22.12.2026, bağımsız denetçi. Kaynak değiştirilmedi. Sınanan yapı: `index.html`, 22.12 02:49 (adım metinleri `src/adimlar.js` ile birebir aynı; özetle karşılaştırıldı).

**Hüküm: bağlama kısmı (güvenlik, uzatma, geçirme, klemens, pinler) gerçek robotta rehber olabilir. Ölçüm kısmı, Ö1–Ö4 kapanmadan "elektrik verilebilir" kararına dayanak olmamalı.**
0 kritik, 4 önemli, 14 küçük bulgu.

Etiketler: `[ölçüldü]` çalışan sayfada ya da betikle · `[okundu]` kod, kayıt, belge · `[hesap]` · `[genel]` genel uygulama bilgisi, belgeye bağlanmadı.

## Önemli

### Ö1. En kritik iki ölçümde "ses yok = geçti"; probun gerçekten değdiği hiç sınanmıyor
- **Yer:** `olc-12v` (`adimlar.js:196`), `olc-kisa` (`:192`), `olc-kirmizi` (`:200`).
- **Ne olur:** Prob metale değmezse, siyah uç M+ vidasından kayarsa ya da kırmızı tel kopuksa alet yine susar. Kişi "12 V, ESP32'nin tellerine geçemez" sonucunu okur.
- **Kanıt:**
  1. "Kırmızı eki kopuk + fiş tarafında kırmızı sarıya değiyor" arızasını modele verdim: 12 V ölçümü **geçti**, sonra kırmızı ölçümü kaldı `[ölçüldü]`. `olc-kirmizi`nin "farklı" metni yalnız "eke, vidaya ve fişe bak" diyor; onarımdan sonra 12 V ölçümünü yinele demiyor. Kısa devre öylece kalır, enerji verilince 12 V ESP32 hattına geçer.
  2. Siyah uç M+ vidasında tek başına duruyor ("biz koyduk"), kişi ise plakanın altında. Gerçekte ucu kimin ya da neyin tutacağı yazmıyor `[okundu]`.
  3. Fişin arkasındaki delik modelde 1,7 x 1,45 mm, içindeki tel Ø1,35 (`modeller/motor-fisi.js`). Kalın ölçü ucu metale ulaşmayabilir `[hesap; gerçek fişte denenmedi]`.
- **Düzeltme:**
  - `olc-12v`: önce fişteki **kırmızı** deliğe değdir, **ötmeli** (yol ve temas sağlam). Sonra dört ince tel, ötmemeli.
  - `olc-kisa`: önce 3V3 deliği ↔ fişteki mavi ve GND deliği ↔ fişteki siyah, ötmeli. Bu, Ö2'yi de kapatır.
  - Ölçüm "farklı" metinlerine: "Bir şeyi onardıysan bütün ölçümleri baştan yap."
  - "Neden?"e: siyah ucu timsah ağızlı kabloyla ya da ikinci kişiyle tut; iğne kalınsa ince iğne kullan.

### Ö2. Mavi ile siyahın ters takılması ekrandaki hiçbir ölçümde yakalanmıyor
- **Yer:** Ölç aşaması; tek kontrol `esp-tak`ın `bak` satırı (`adimlar.js:215`); `arayuz.js:76`.
- **Kanıt:** Modelde mavi GND'ye, siyah 3V3'e takılınca **beş ölçüm de geçti**. Mavi VIN'deyken (5 V) ve yeşil, mavi ya da siyah kopukken de öyle `[ölçüldü]`. 3V3 ile GND yan yana; en olası el hatası bu ve enkoder ters beslenir.
- Bunu yakalayan tek söz bitiş listesinin **en son** satırı. 1024 x 768'de o satır kaydırmadan görünmüyor; panelin başında ise "Altı teli de doğru yere bağladın" yazıyor `[ölçüldü]`.
- **Düzeltme:** Mavi ve siyahı uçtan uca ölçme el hareketi olsun (Ö1'deki sıra yeter). Beyaz `olc-sargi` ile zaten sınanıyor; yeşil listede kalabilir ama en üste taşınsın.

### Ö3. Yeniden elektrik verme anlatılmıyor, koşulu 4,6 saniye görünüp kayboluyor
- **Yer:** `esp-tak.tamam` (`adimlar.js:215`), `ana.js:50`, bitiş listesi (`ana.js:34`).
- **Kanıt:** "Elektriği ancak bütün hatlar ölçülünce ver" yalnız geçici ileti: 1,67. sn'de çıktı, 6,28. sn'de kapandı, bu sırada sayfa son adıma geçti `[ölçüldü]`. Bitiş listesinin 13 satırında elektrik verme koşulu ya da sırası yok `[ölçüldü]`.
- **Ne olur:** Sayfa dört kaynağı kestiriyor, sonra kişiyi kesik robotla bırakıyor; fişi ana anahtar açıkken takabilir ya da ilk denemeyi tekerlek yerdeyken yapabilir.
- **Düzeltme:** Listenin başına sıralı ve kalıcı "Elektrik vermeden önce" bölümü (sıra önerimdir, `[genel]`): altı hat da ölçüldü → ölçü aleti ayrıldı → ön sağ motorun fişi takıldı → ESP32 doğru yönde → üst kat vidalandı → tekerlekler boşta, takozda → ana anahtar OFF iken akü fişini tak → en son ana anahtar. Koku, ısınma ya da duman olursa anahtarı kapat.

### Ö4. ESP32 çıkınca yuvada pin adı kalmıyor, ama metin "3V3 deliği", "GND deliği", "RX2 deliği" diyor
- **Yer:** `esp-cikar` (`adimlar.js:185`), `olc-kisa` (`:192`), `olc-rx2` (`:208`).
- **Kanıt:** Taşıyıcının kendi notu: "Pertinaksta yazı yoktur; pin adı ESP32'nin kendi yazısından okunur" (`esp32-tasiyici.js`). O kart bir adım önce çıkarılıyor. Ekrandaki turuncu etiket gerçekte yok; delik sayma ya da işaretleme hiçbir metinde geçmiyor `[okundu, ekranda görüldü]`.
- **Ne olur:** Yanlış deliğe değen kişi sessizlik duyar ve "en önemli ölçüm" yanlışlıkla geçer.
- **Düzeltme:** `esp-cikar`dan önce: "3V3, GND, RX2 yerlerini ve USB tarafını kalemle taşıyıcıya işaretle." Ek bilgi: USB tarafından sayınca 1. delik 3V3, 2. GND, 6. RX2 (30 pinli kartta).

## Küçük

| # | Yer | Bulgu ve kanıt | Düzeltme |
| --- | --- | --- | --- |
| 1 | `esp-tak` neden, `:215` | "Ters takılırsa 3V3 ile VIN karşılaşır" yanlış. 180° dönünce taşıyıcının 5 V'u (VIN) kartın **D23** pinine, 3V3'ü **EN**'e gelir (`esp32.js` pin sırasından). Sonuç (kart zarar görür) doğru | "Ters takılırsa 5 V, D23 pinine gelir ve kart yanar" |
| 2 | `olc-12v`, `olc-kirmizi` | Siyah uç M+ vidasındayken üst kat yerinde; kat, vidanın 28 mm üstünü kapatıyor (ışın denetimi). "Üst katı kaldırdık" ancak iki adım sonra, `olc-sargi`de söyleniyor | Üst katı kaldırmayı 12 V ölçümünden önce söyle |
| 3 | `olc-12v` farklı | "O telin eki kırmızıya değiyordur": beyaza değerse de öter (modelde ≈6 Ω) | "kırmızıya ya da beyaza" |
| 4 | `olc-sargi`, `teker` neden | "Mili çevirip ölç": mil dururken ölçülmeli, dönen motor gerilim üretir (`yapilis.md` § 4). Redüktörü zorlamama uyarısı yok | "Çevir, bırak, dursun, sonra ölç; zorlama" |
| 5 | `esp-cikar` neden | "Yalnız senin tellerin ölçülür": kayıtta 3V3'e servo kartı, denge sensörü ve arka sol enkoder de bağlı (I01, I02, N01) | "Başka kartlar da bağlıysa sayı görebilirsin, sürekli ötmemeli" |
| 6 | Ölç aşaması | `yapilis.md`deki "kırmızı/beyaz ↔ motor gövdesi" ölçümü yok; delik kenarında soyulan teli bu yakalar | Listeye satır |
| 7 | `kadran`, `:188` | Uçların hangi yuvaya takılacağı (siyah COM, kırmızı VΩ) talimat ve "Neden?"de yok; yalnız ipucunda. Otomatik kademeli alette 200 / 2000 yazmaz | "Neden?"e iki cümle |
| 8 | `guc`, `:98` | Yalnız robot tarafını tutmak söyleniyor; gerçekte öbür yarı da tutulmazsa akü teli çekilir | "Öbür elinle akü tarafının gövdesini tut" |
| 9 | `anahtar`, `sarj` | Anahtardan önce Raspberry Pi'yi kapatma ve şarj aletini prizden çekme yok; elektrik kesilince kolların düşebileceği yazmıyor `[genel]` | "Neden?"e ekle |
| 10 | `lehim-siyah`, `:139` | Gözlük, havalandırma ve teli sabitleme yok `[genel]` | Tek cümle |
| 11 | `gecir-alt`, `teker` | Robotun takozda ve sabit olması gerektiği yazmıyor; sahnede takoz var, metinde yok | "Neden?"e ekle |
| 12 | Pin adımları | Turuncu etiket, karttaki basılı "3V3" ve "GND" yazılarının üstünü örtüyor; metin ise o yazıyı okutuyor (ekranda görüldü) | Etiketi pinin altına al |
| 13 | `olc-rx2` neden | Direncin yeri kesin bilgi gibi; kayıt yalnız "pine yakın" diyor, model notunda "ÖNERİ" | "Bizim önerimizde…" |
| 14 | Ölç aşaması | Sarı–yeşil, sarı–mavi, sarı–siyah, yeşil–mavi, yeşil–siyah kısa devreleri yakalanmıyor. Yanma tehlikesi düşük, sayım bozulur | Yalnız bilinsin |

## Ölçüm değerleri

Kendi hesabım: uçlar 0,2 Ω, tel + ek 0,06 Ω, sargı 12 V ÷ 2,3 A = 5,2 Ω, seri direnç 1000 Ω.

| Ölçüm | Hesabım | Sayfa |
| --- | --- | --- |
| M+ ↔ kırmızı | 0,26 | 0,3 |
| M+ ↔ M− | 0,2 + 0,06 + 5,2 + 0,06 = 5,52 | 5,5 |
| RX2 deliği ↔ sarı | 1000,3 | 1000 |
| M+ ↔ beyaz, seste | ≈5,5 Ω, 50 Ω eşiğinin altında, öter | öter, "arada sargı var" |

**Arıza taraması (devre modeline verdim):** yakalananlar: kırmızı ya da beyazın dört ince telden birine değmesi, kırmızı–beyaz, mavi–siyah kısa devresi, kopuk kırmızı / beyaz / sarı, sarı↔yeşil ters, kırmızı↔beyaz ters. Yakalanmayanlar: Ö1, Ö2 ve küçük 14.

## Eşleme ve modeller

- Altı telin ucu `kablolar.json` M04 ve N02 ile aynı. (Kayıt `planlama/adim3/kablolar.json`da; `kablaj/` altında bu dosya yok.)
- Klemens önden soldan sağa M− · M+ · B+ · B− [kondansatör]: referansla aynı, ekranda etiketler doğru vidada.
- ESP32 pin sırası, USB yönü (robotun sağ kenarı) ve kadran açıları (ses 162°, 200 = 180°, 2000 = 198°) referansla aynı.
- Fişte yukarıdan aşağı kırmızı, siyah, sarı, yeşil, mavi, beyaz: referansla aynı.
- Hat boyları 430–435 mm (kırmızı, beyaz) ve 562–564 mm; 150 mm motor kablosu düşünce ≈35 ve ≈50 cm uzatma tutuyor.
- Tahminler çoğunlukla öyle yazılmış (şarj girişi, bağ noktaları, pin sırası, uzatma boyu, 20 AWG). İstisna: küçük 13.

## Uyarıların zamanı

13 yanlış hareket denendi (yanlış pin, vida, tutucu, prob yeri): hepsi reddedildi. İleti bırakma anında, kartın hemen üstünde çıkıyor ve sebebi doğru. Bekleme sayacı 60'tan 0'a iniyor ve "hızlı gösterim" yazıyor. Tek zaman kusuru Ö3.

## Sınamalar

`mantik.mjs`: 1605 denetim, 0 hata. `bozma.mjs`: 6 / 6 yakalandı. 44 adım sanal imleçle baştan sona bitti, konsol hatası 0.

**12 yeni bozmamın 11'i `mantik.mjs`den KAÇTI:**

1. Mavi pin metni "VIN yazan pine tak" diyor
2. 12 V ölçümünden mavi tel çıkarıldı
3. M− vidası sıkılmadan kalıyor
4. "Ön sağ motorun fişini geri tak" satırı silindi
5. Klemens modelinde M+ ile B+ yer değiştirdi
6. ESP32 modelinde 3V3 ile GND yer değiştirdi
7. Siyah telin M− uyarısı tersine çevrildi
8. ESP32 geri takılmadan bitiyor
9. Güç kesme sonrası bekleme kalktı
10. "USB sol kenara baksın"
11. Sıkma adımında "sola çevirip sık"

Yakalanan: 3V3 ölçümü VIN deliğine kaydı. `vitrin-sozlesme.mjs` de 5 ve 6'yı görmez: yalnız uç adı ve yönüne bakıyor, konuma bakmıyor (kodu okundu, çalıştırılmadı).
**Öneri:** en az şu denetimler: talimattaki pin / vida adı = hedef; klemens ve ESP32 uçlarının x sırası; `olc-12v` dört ince telin hepsini kapsıyor; son durumda iki vida sıkılı, ESP32 takılı.

## Eski bulguların durumu (kendim doğruladım)

| Eski | Durum | Dayanak |
| --- | --- | --- |
| K1 yanlış güvence | kapandı | Dört el hareketi + bekleme çalışıyor, "gerilim kalmaz" yok |
| Ö1 sarı prob yeri | kapandı | Prob yuvada, 1000 Ω |
| Ö2 ön motor paralel | kapandı | Fiş çıkarılıyor; geri takma listede |
| Ö3 seste sayı | kapandı | Seste yalnız ötme, sayı için ayrı kademe |
| Ö4 beyaz cevabı | kapandı | Denendi: "öter, çünkü arada motorun sargısı var" |
| Ö5 ESP32 takılıyken ölçüm | kapandı | Kart çıkarılıyor; bundan Ö4 (yeni) doğdu |
| Ö6 fişte nereye değilir | kısmen | Metin doğru; iğnenin deliğe sığması ve temas denetimi açık (yeni Ö1) |
| Ö7 karışma ölçümü | kısmen | 12 V ölçümü var; gövde yok, uçtan uca kalan hatlar yalnız listede (yeni Ö2) |
| Ö8 lehim, makaron | kapandı | Lehim teli, soğuma, çekme, 5 cm |
| Ö9 sabitleme | kapandı | İki bağ, tekerlek çevirme |
| Ö10 "sağ" tanımı | kapandı | İlk adımda ve küçük görünümde |
| Ö11 uzatma boyu | kapandı | Hat boyuyla tutuyor |
| Ö12 teyitler | kapandı | Üç soru, cevap listeye geçiyor |
| Küçük 1 delik kenarı | denenmedi | Işın denetimi yinelenmedi |
| Küçük 2 Z hatası | kapandı | Denendi, hata listesi boş |
| Küçük 3 klavye tarifi | kapandı | Kodda tam liste; ekranda açılmadı |
| Küçük 4 odak kaybı | kapandı | `blur` ile tel elden bırakıldı |
| Küçük 5, 7, 8, 10, 11 | kapandı | Metin okundu |
| Küçük 6 pin yazısı | kapandı (dış pin) | Yuva delikleri için yeni Ö4 |
| Küçük 9 sargı usulü | kısmen | "Mil dursun" eksik (küçük 4) |
| Küçük 12 kalaylı uç | kapandı | Kodda gümüş malzeme; yakından bakılmadı |
| Küçük 13 klavyeyle gezi | denenmedi | |

## Denenmeyenler

- Gerçek parça, gerçek ölçü aleti: iğnenin fiş deliğine sığması, DT-830D'nin ses kademesinde ne yazdığı, klemens yazısı.
- İşletim sisteminin gerçek faresi: hareketler sayfanın sanal imleciyle (`jest`) ve PointerEvent ile yapıldı. Kare hızı ve `file://` açılışı da denenmedi.
- Ekran görüntüsüyle bakılan adımlar: sarj, guc, tanis-bts, fis, lehim-siyah, gecir-alt, teker, gevset-kirmizi, kat, pin-siyah, pin-mavi, on-fis, olc-kisa, olc-12v, olc-sargi, olc-rx2, esp-tak ve bitiş. Öbürlerinin metni ve verisi okundu, görüntüsüne bakılmadı.
- Yalnız 1024 x 768. Tel–CAD çakışması ölçülmedi. Referanstaki web kaynakları yeniden açılmadı.
