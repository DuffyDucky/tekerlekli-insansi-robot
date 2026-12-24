# Blok A · bağımsız acemi denetimi (ders 3 `#sol-surucu`, ders 4 `#donusturucu`, robot haritası)

Tarih: 24.12.2026. Sayfa md5 `5cbd036a…`. Yapım raporu ve teknik denetim okunmadı.

## Hüküm

**Gösterilebilir, ama önce önemli 1, 2, 3 ve 4 kapanmalı.** İki ders de baştan sona takılmadan bitiyor. Hiçbir yanlış hareket dersi bozmadı.
Asıl zayıf yer ölçme bölümü: araç bir işte yanlış yere yolluyor, ekranı bir işte yalan söylüyor, etiketler yanlış renkte telin üstünde duruyor.

**Kritik 0 · Önemli 14 · Küçük 25**

## Dört şikâyetin durumu

| Şikâyet | Durum |
| --- | --- |
| "ileri seviye simülasyon gibi hissettirmiyor" | **Büyük ölçüde giderildi.** Vida döndürme, lehim, büzme, pense inandırıcı. Bozan: taşınan kalın tel zemine batıp kopuk görünüyor. |
| "o adım adım kablolama deneyimini vermiyor" | **Giderildi.** En iyi yer ders 4 sigorta yuvası (kes, makaron, lehim, büz, pabuç). Bozan: üç adımda tutulacak ya da takılacak yer görünmüyor (önemli 3, 5, 6). |
| "insanın kafası karışıyor" | **Kısmen sürüyor.** Bağlama adımları açık. Ölçme bölümünde ve çelişen sözlerde (önemli 1, 2, 10, 11) karışıyor. |
| "neyin ne olduğu karışıyor" | **Ders 3'te az, ders 4'te sürüyor.** Aynı kartın beş adı var: A kartı, 6 V, sağ kol, G14, SV1 (önemli 9). |

## Nasıl denendi

- İki ders 1280×720'de gerçek PointerEvent ile baştan sona oynandı: 36 + 34 adım, 115 + 95 iş. Sayfa hatası yok. Her işin başı, ortası ve sonucu çekildi, büyük çoğunluğuna gözle bakıldı.
- 1870×861'de her aşamadan örnek: 16 + 16 adım. Aynı bulgular orada da var.
- Yaklaşık 70 bilerek yanlış (yanlış vida, pin, bara, ters çevirme, boşa bırakma, az çekme, erken bırakma) + Geri al, baştan yap, yenileme. Hepsi reddedildi ya da güvenli kaldı.
- Tutma ve hedef noktası örtülü mü taraması: ders 3 ve ders 4 1280×720'de 0 örtülü.
- Harita 1280, 1870, 900, 600, 390 px genişlikte.
- Görüntüler: `<ev>\AppData\Local\Temp\claude\s\496867673011\scratchpad\blokA-acemi\ekran\` (geçici klasör; aşağıda yalnız dosya adı).

## Kritik

Yok. Ders 4'te kırmızı telin üstünde IN− yazması (önemli 4) en yakın adaydı. Kritik saymadım: telleri takarken yer ve renk doğru anlatılıyor, + / − ters denenince ders nedenini söyleyip reddediyor.

## Önemli

1. **Ders 3 · `olc-besleme`, iş 3–7: araç yanlış yere yolluyor.**
   Gördüğüm: ucu boşa bırakınca "Uçlar birbirine değmedi. Kırmızı iğneyi siyah iğnenin ucuna getir." Oysa iş B+ / B− / GND / Y1'e değdirmek.
   Neden takılırım: söylenen yer yanlış, talimatla çelişiyor. Kaynak: `src/dersler/kaliplar/uretici.js:55`, `iska` sözü bütün adıma yayılıyor.
   Öneri: söz işe göre değişsin ("Kırmızı uç B+ vidasına değmedi"). `D-bes2.jpg` … `D-bes6.jpg`
2. **Ders 3 · `olc-besleme` iş 3, `olc-is` iş 3: siyah uç havadayken ekran "0" / "0.00" gösteriyor.**
   Uç bırakılınca da kalıyor; `olc-is` ayrıca "Burada 0.00 (0,00 kΩ) okunur" diyor. Öbür işlerde ekran doğru biçimde 1'e dönüyor.
   Neden takılırım: hiçbir şeye değmeden "bağlı" sonucu görüyorum. Ders 2'de de yazılan hata.
   Öneri: iki uç da yerinde değilse hep 1. `D-bes2-h.jpg`, `d3-14-2-b.jpg`, `E-is-siyahhavada.jpg`, `E-is-siyahbirak.jpg`
3. **Ders 3 · `etiket-is`: hedef yanlış yerde görünüyor.**
   "Çatallı mavi telin üstüne tak" diyor, mavi halka kartın çiplerinin üstünde. Etiket taşınırken kartın altına girip kayboluyor. Asıl mavi tel sağda.
   Neden takılırım: teli buluyorum ama halka orada değil. Öneri: halka görünen telin üstüne, etiket kartın önüne. `d3-18-0-a.jpg`, `d3-18-0-b.jpg`, `H-is0.jpg`, `B-etiket-is-b.jpg`
4. **Ders 4 · `olc-eksi` iş 4, `olc-cikis` iş 5 ve 9, `olc-kisa` iş 7 (ÇEVRE kartı): etiketler ters renkte telin üstünde.**
   IN− yazısı KIRMIZI telin, IN+ yazısı SİYAH telin üstünde. Teller vidaları ve ölçü aletinin yüzünü örtüyor; mavi halka mavi klemenste seçilmiyor (A kartında da).
   Neden takılırım: "eksi kırmızıymış" diye öğrenebilirim, gerçek kartta ters bağlamak kartı yakar.
   Öneri: kamera klemensi önden görsün, telleri yana al, etiketi ince çizgiyle vidaya bağla, halka rengini değiştir. `H-eksiC.jpg`, `H-kisaC.jpg`, `H-eksiA.jpg`, `d4-28-3-a.jpg`, `d4-30-4-a.jpg`
5. **Ders 3 · `gecir-arka`: hedef delikte halka yok.** Tel ile delik ekranın iki ucunda; sonraki `gecir-on` adımında büyük halka var.
   Neden takılırım: hangi deliğe götüreceğimi göremiyorum. Öneri: aynı halka burada da olsun. `d3-02-0-a.jpg`, `H-arka.jpg`, `B-gecir-arka-a.jpg`
6. **Ders 4 · `gecir-cikis`, `gecir-besleme`: tutulacak tel görünmüyor.** Turuncu halka çıplak tahtanın üstünde. `gecir-besleme`de "Altı besleme telinin ucu" etiketi 1280'de kartın altında kalıyor.
   Neden takılırım: neyi tuttuğumu bilmiyorum. Öneri: tel uçları delikten biraz çıkmış dursun. `d4-20-0-a.jpg`, `d4-21-0-a.jpg`, `B-gecir-cikis-a.jpg`
7. **Ders 4 · `olc-cikis` iş 10: ölçü aletinin ekranı gövde direğinin arkasında.** Sonuç okunamıyor.
   Öneri: aleti ya da kamerayı kaydır. `d4-30-9-a.jpg`
8. **Ders 4 · `etiket-bos`: hangi tel çifti A'dan geliyor, belli değil.**
   "A kartından gelen tellere tak" diyor, önde birbirinin aynısı üç kırmızı-siyah çift var. Dört etiket üst üste, "dağıtım A" okunmuyor. SV2 etiketini doğru yerine erken takınca "sıra onda değil" yerine "Bu teller B kartından geliyor" diyor.
   Neden takılırım: yalnız halkayı izliyorum, öğrenmiyorum; doğru yaptığım iş yanlış gibi reddediliyor.
   Öneri: ölçerken bulunan çifte geçici A / B / ÇEVRE işareti kalsın; etiketler ayrı dizilsin; sıra sözü eklensin. `d4-32-0-a.jpg`, `Y-k3-9.jpg`, `B-etiket-bos-a.jpg`
9. **Ders 3 ve 4, harita: kod adları açıklanmıyor.** G12, G14, G15, G18, G19, SV1, SV2, "kutu F4"; haritada M03, G13, B02. İlkin "Ek örtüldü. G15 ve G19 yuvalarını…" sözünde çıkıyor.
   Neden takılırım: talimat "G14 siyah telini sok" diyor, G14'ün ne olduğunu aklımda tutamıyorum. AWG'de küçük sayının kalın tel olduğu da açık değil.
   Öneri: önce iş, sonra kod: "sağ kolun 12 V teli (G14)". Kodlar altı noktalı terim olsun.
10. **Ders 3 `sol-etiket`, ders 4 `tanis-a` ve bitiş kartları: "aşama 2, 5, 7" sözü ders çubuğuyla çakışıyor.** Çubukta 5. sıra "Sinyal", 7. sıra "Enkoder". Ders 3 çubuğu ayrıca Sinyal → Akım ucu → yine Sinyal diye geri dönüyor.
    Öneri: robot aşamasını adıyla yaz ("ilk elektrik günü"). `d3-acilis.jpg`
11. **Ders 3: "aynadaki gibi" çelişkisi.** Ders kartı "Yerler ve pinler aynadaki gibi değişir" diyor; `tak-cift` "sağdakiyle AYNI, aynadaki gibi değil", `surucu-b01` "Pinler sağdakiyle aynı" diyor.
    Neden takılırım: sırayı ters mi düz mü takacağımı bilemiyorum. Öneri: tek cümle: "Kart aynı, yalnız robotun sol yanında ve ESP32 pinleri farklı." `d3-05-0-a.jpg`
12. **Ders 3 ve 4 bitiş kartı: en önemli cümle görünmüyor.** "Akü fişini takma" kaydırmadan görünmüyor (ders 3'te yarım kesik), düğmeler de altta. "Önce bunlar yapılacak" başlığı altında "…hepsine baktın" gibi bitmiş maddeler var, "parça gelince bakacağım" desem bile. Ders 4'te 13 madde. "Sıradaki ders" düğmesi yok.
    Öneri: en üstte tek kırmızı satır "Akü fişini takma: …"; en çok 5 madde; alışveriş ve ölçü notları ayrı açılır bölümde; "Sıradaki ders" düğmesi. `z2-son-sol-surucu.jpg`, `z2-son-donusturucu.jpg`, `d4-son.jpg`
13. **Ders 3 ve 4 ölçme bölümü fazla uzun ve nerede olduğum belli değil.** "Bu aşamada 55 dokunuş var. Kaçıncıda olduğun kartın üstünde yazar" diyor; kartta "Ölç · 3/11 · iş 1/6" var, 55 üzerinden sayı yok. En sıkıcı yer `olc-n01` (10 iş) + `olc-b01` (9 iş): aynı hareket, kamera robotun altı ile üst katı arasında gidip geliyor. Kısaltma önerisi aşağıda.
14. **Ders 4 · `tanis-c`: yanlış kart seçince neden söylenmiyor.** "Doğru kartı seç" sorusunda A ya da B'ye bırakınca "Etiket yerine denk gelmedi. Mavi halkaya getir." çıkıyor. Kaynakta "Bu kart 6 V verir…" sözleri yazılı, denediğimde çıkmadı.
    Neden takılırım: düşünme sorusu halka bulmaca oluyor. Öneri: ret sözü kartın üstüne bırakınca da çıksın; ilk denemede halka görünmesin. `H-tanisc-A.jpg`, `H-tanisc-B.jpg`

### Uzunluk: ne kısalsın, ne kalsın

| Adım | Öneri |
| --- | --- |
| `olc-n01` (10 iş) | Bir tel + mavi-siyah kısa devre bakışı kalsın, kalanı "biz ölçtük" |
| `olc-b01` (9 iş) | Sarı komut teli + çatal kalsın, kalanı biz |
| `olc-g15` | `olc-g14`'ün aynısı: biz ölçtük |
| `olc-eksi`, `olc-cikis` | Tek kart kullanıcıda, öbür ikisi biz |
| `dene-motor`, `dene-a` | 4 çekiş yerine 2 |
| **Güvenlik için kalmalı** | `olc-besleme` (B− ile GND), `olc-komsu`, `olc-12v`, `olc-5v`, `olc-kisa`, `olc-g14`'ün "ötmemeli" işi, `olc-sase`'nin başı ve sonu |

`olc-12v`'deki "basılı gezdir" tek harekette 8 pine bakıyor, çok iyi; öbür ölçümlere de yayılsın.

## Küçük

| # | Yer | Gördüğüm → öneri |
| --- | --- | --- |
| 1 | ders 4 `tak-b`, kalın teller | Taşınan tel zemine batıp iki kopuk parça oluyor → zeminin üstünde kalsın. `d4-14-0-b.jpg`, `B-tak-b-b.jpg` |
| 2 | ders 3 `surucu-b01` iş 4–5 | Tutulacak uç ince siyah çizgi, rengi yok → kamera biraz dönsün. `d3-15-3-a.jpg` |
| 3 | ders 3 `ara-b01` | "SOL SÜR." ters ve sarı telin altında, GND halkası soluk. `H-ara.jpg` |
| 4 | ders 3 `bara-g12` ve sonrası | Fare ipucu kutusu ve yeşil başarı sözü sıradaki tutma noktasını örtüyor. `d3-11-0-a.jpg`, `d4-20-0-a.jpg` |
| 5 | ders 3 `tak-g12` | "Yazı kartın ALT yüzünde, önce onu oku" diyor, alt yüz gösterilmiyor |
| 6 | ders 3 `sol-etiket` | SOL etiketi SAĞ sürücünün üstünde başlıyor |
| 7 | "Neden?" açıkken | M+ / B+ etiketleri üst üste biniyor. `F-3-neden.jpg` |
| 8 | Geri al | Yeni adımın başında basınca önceki adımın 7 işini birden siliyor → bir iş geri alsın. `F-1-geri1.jpg` |
| 9 | ders 4 | "Dağıtım ve arayüz kartları daha yapılmadı" diyor, ama kartlar sahnede ve az önce arayüze tel taktım |
| 10 | ders 4 `sik-*`, `olc-kisa` | "Bize IN− ya da IN+ lazım" (hangisi?), "Bu öbür somun" → adını söylesin |
| 11 | taşırken | Yoldan geçilen pin için uyarı çıkıyor ("D2 boş kalacak bir pin…") → yalnız durunca çıksın |
| 12 | ders 3 `olc-12v` | Kırmızı ucun B+'da olduğu görünmüyor |
| 13 | ders 3 `olc-sase` iş 3 | Hangi uç, yazmıyor |
| 14 | sözler | "proje sorumlusu", "bizim önerimiz", "kayıtta yok": proje içi dil, acemiye boş |
| 15 | ders 4 | "ÇEVRE" adı ne demek, bir kez söylensin (ESP32 ve sensörler) |
| 16 | "biz yaptık", ders 3 `yalit-on` | "Katladık, bağladık, motora taktık" görülmeden geçiyor → 2 saniyelik gösterim. Öbür yerlerde söz net |
| 17 | ders 4 lehim | Lehim telinin yuvaya mı eke mi değeceği bakışta belli değil |
| 18 | aşama çubuğu | Uzun adlar bitişik: "Aynı vidaya iki tel" ile "12 V besleme" |
| 19 | 1366×650 pencere | Ders 4 `tanis-a` hedefi talimat kartının altında (683, 423) |
| 20 | 1254×627 pencere | Ders 3 `bara-g12` iş 2 tutma noktası kartın altında |
| 21 | harita, ders üstüne gelince | Yalnız kod listesi ("3 kablo: M03, G13, B02") → iş adıyla |
| 22 | harita | Vurgu turuncusu "yapıldı" kırmızısıyla karışıyor, göstergede yok; "şematik yol" açıklanmıyor |
| 23 | harita 1280×720 | "Sırada" listesi ekranın altında, kablo onu yakınca görülmüyor |
| 24 | harita 900 px ve altı | Kart ile harita birlikte görünmüyor; 390 px'te gösterge kutusu taban kablolarını örtüyor |
| 25 | harita | Kablo adları teknik: "Anahtarlı bara → BTS7960 sol (B+ / B−)" |

## İyi olanlar (dokunma)

- Yanlış vida / pin sözleri çoğunlukla neden + doğru yeri söylüyor: OUT+ "12 V buraya girerse kart da servolar da yanabilir".
- Yanlış teli doğru yere götürünce "sıra onda değil, önce şu tel" (`bara-xl`).
- "Erken bıraktın. Halka dolana kadar basılı tut", "Tornavida vidada bekliyor", "Bu yön gevşetir".
- Yenileyince işin ortasından sürüyor. "Neden?" açıkken iş yapılabiliyor.
- "Ses yok ve bu DOĞRU: yuva boş" ve sonuç kartındaki "Sende farklı çıkarsa".
- Köşedeki "Robotun burasındasın" ve öbür ucun resmi.
- Harita: kablo ile ders iki yönde de birbirini yakıyor; açılmamış derse tıklayınca "sırada, daha açılmıyor" diyor.

## Denenmeyenler

Gerçek insan eli ve gerçek süre, sesin kendisi, klavye, dokunmatik ekran, "Farklı" cevapları, "Bana göster", 1870×861'de tam tur, telefon genişliğinde ders. Yanlış denemelerin çoğunda adıma doğrudan atlandı.
