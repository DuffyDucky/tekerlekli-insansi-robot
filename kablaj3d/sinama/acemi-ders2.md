# Acemi denetimi: 2. ders "Sağ motor sürücüsü"

Tarih: 2026-12-22. Adres: `index.html#sag-surucu`, 56 adım, 114 el hareketi (index.html md5 `63412981…`). Rol: hiç elektrik bilmeyen, robotu ilk kez gören biri.

**Hüküm: bu hâliyle gösterilmemeli; önce kritik bulgu kapanmalı.** İlk 45 adım sağlam bir kablolama hissi veriyor. Ölç aşamasında ise dört adımda tutulacak ölçü ucu ekranda yok ve insan orada takılır. Kritik düzelince geriye kalanlar duraksatan ama durdurmayan şeyler.

## Üç şikâyet

| Şikâyet | Durum | Neden |
| --- | --- | --- |
| Kafa karıştırıyor | Ölç'e kadar büyük ölçüde giderildi, Ölç'te sürüyor | Tek cümle, tek halka ve nedenini söyleyen yanlış cevapları iyi. Bozanlar: kayıp ölçü ucu, havada "0" yazan ekran. |
| Neyin ne olduğu karışıyor | büyük ölçüde giderildi | Etiketler ve altı noktalı sözler çalışıyor. Kalan: "bara" geç açıklanıyor, "SAĞ" başlığı solda duruyor. |
| Adım adım kablolama hissi vermiyor | giderildi | Soyma, burma, pabuç basma, pul-pul-somun sırası, çekip deneme gerçek iş gibi. |

## Nasıl denendi

- 1870x861'de 56 adımın tamamı sayfaya gönderilen gerçek PointerEvent'lerle, normal hızda oynandı. 1280x720'de 18-50 arası (33 ve 34 hariç) aynı biçimde oynandı. Sayfa hatası yok.
- **Bu geçiş insan geçişi sayılmaz:** deneme yardımcısı ekran dışındaki noktayı da tutabiliyor. Kritik bulgu bu yüzden turda "geçti" göründü; tutma noktalarının ekranda olup olmadığı ayrıca ölçülünce çıktı.
- 25'ten çok adımın orta ve bitiş karesine bakıldı. Yaklaşık 39 bilerek yanlış yapıldı.
- Kaynağa yalnız bulgulardan sonra, nedeni göstermek için bakıldı. Yapım raporu okunmadı.
- Görüntü klasörü: `<ev>\AppData\Local\Temp\claude\s\496867673011\scratchpad\ders2\ekran\acemi\` (geçici; aşağıda yalnız dosya adları var).

## Bulgular

### Kritik

1. **`olc-motor` 3. ve 6. iş, `olc-sinyal` 5. iş, `olc-12v` 10. iş, `olc-yalitim` 3. iş: tutulacak ölçü ucu ekranda yok.**
   - Gördüğüm: kamera yeni yere uçuyor, taşınacak uç eski yerde kalıyor. Turuncu halka hiçbir yerde görünmüyor.

     | Adım, iş | Tutma noktası 1870x861 | Tutma noktası 1280x720 |
     | --- | --- | --- |
     | `olc-motor` 3 (arka fişte kırmızı) | −6192, 2494 | −5320, 2086 |
     | `olc-motor` 6 (arka fişte beyaz) | −6783, 3018 | −5814, 2523 |
     | `olc-sinyal` 5 (siyah uç, arayüz GND) | −349, 281 | −434, 235 |
     | `olc-12v` 10 (kırmızı uç, A2) | 2079, 2009 | ölçülmedi |
     | `olc-yalitim` 3 (ön fişte siyah) | ekranda, ölçü aletinin arkasında yarı gizli | −22, 285 |

   - Neden sorun: boşa basınca "Siyah ölçü ucu turuncu halkada, oradan tut" diyor, ama halka yok. "İşe dön", beklemek ve sayfayı yenilemek düzeltmiyor. "Bu adımı baştan yap" yalnız adımın başına götürüyor. Kurtaran iki yol var: "Bana göster" (işi kendisi yapıyor) ya da tekerlekle çok uzaklaşmak. Acemi ikisini de kendisi akıl edemeyebilir.
   - Nedeni: `src/dunya.js:222` (`probKoy`) ucu son değdiği noktada bırakıyor; `src/dersler/sag-surucu-dunya.js:165` yalnız uzakta kalan siyah ucun köşe resmini ele alıyor.
   - Öneri: iş değişip kamera başka bölgeye geçince taşınacak ucu yeni kadrajdaki park yerine getir, hedefe değen öbür uca dokunma. Sınamaya "her işte tutma noktası ekranın içinde ve bir panelin altında değil" denetimi ekle.
   - Görüntü: `1870-48-olc-motor-2-a.jpg`, `1870-48-olc-motor-5-a.jpg`, `1870-51-olc-sinyal-4-a.jpg`, `1870-52-olc-12v-9-a.jpg`, `1870-50-olc-yalitim-2-a.jpg`, `T1280-49-0.jpg`, `K1870-isedon.jpg` ("İşe dön" sonrası), `G-yenile.jpg` (yenileme sonrası), `M1870-uzak.jpg`.

### Önemli

1. **`olc-besleme` 3. iş (aynısı `olc-motor` 3-4, `olc-yalitim` 3): uç havadayken ekran "0" gösteriyor.** Kritiğe en yakın bulgu.
   - Gördüğüm: siyah uç saplamadan kalktı, 2 saniye sonra hâlâ "0". Bu derste 0 "yol var" demek.
   - Neden sorun: dersin öğrettiği tek ölçü kuralını bozuyor. Gerçek alette uç kalkınca 1'e döner.
   - Nedeni: `src/dunya.js:167` ekranı yalnız iş kurulurken yazıyor.
   - Öneri: uçlardan biri ele alınınca ekranı 1'e çevir.
   - Görüntü: `O-bes-havada2.jpg`, `1870-47-olc-besleme-2-b.jpg`.
2. **`olc-is` ilk ölçüm (R_IS): "Sayıyı yaz" derken ekran 1'e dönüyor.**
   - Gördüğüm: fare basılıyken 1000 yazıyor. Bırakınca uç hâlâ pinde görünürken ekran 1 oluyor ve "Sayıyı yaz" o anda çıkıyor.
   - Neden sorun: acemi 1 yazar ya da "bozdum" der. İkinci ölçümde sayı kalıyor ve sonuç kartı "Örnek kartta 1000 Ω" diyerek toparlıyor, ama o ana kadar kafa karışmış oluyor.
   - Öneri: sayıyı uç yeniden ele alınana dek ekranda tut, kartta "R_IS: 1000 Ω" yaz.
   - Görüntü: `O-ris-tut-4.jpg`, `O-ris-birak-0.jpg`, `Q-olc-is.jpg`.
3. **`kapak-siyah` sonundaki soru, ekrandaki resimle çelişiyor.**
   - Gördüğüm: "Kendi ön motorunun kablosunda da kırmızı ile beyaz iki kenarda mı?" Ekranda açılmış uçlarda kırmızı ile beyaz yan yana, öbür kenarda siyah var. "İki kenar" yalnız fişin dibinde doğru, orası da küçük.
   - Neden sorun: acemi neye bakacağını bilemez, doğru kabloya "Farklı" der.
   - Öneri: "Fişin içinde kırmızı bir uçta, beyaz öbür uçta mı?" de ve fişi yakından göster.
   - Görüntü: `Q-kapak-siyah.jpg`.
4. **`ust-gnd`: "sağ başlık" ekranda solda.**
   - Gördüğüm: "SAĞ SÜR" sağ sürücünün başlığı demek, ama hedef ekranda soldaki başlık. Acemi sağdakine gider. Verilen cevap iyi ("Burası SOL sürücünün başlığı…"), yine de tuzak metnin kendisinde.
   - Öneri: "'SAĞ SÜR' yazan başlık (ekranda soldaki)".
   - Görüntü: `1870-42-ust-gnd-0-a.jpg`, `Y-5-2-ust-gnd.jpg`.
5. **`surucu-vcc`, `surucu-in2`, `olc-5v`: hedef halkası dolu bir ucun üstünde duruyor.**
   - Gördüğüm: VCC'nin mavi halkası az önce takılan siyah telin ucunda, IN2'ninki sarı telin ucunda. Boş pin arkada kalıyor. `olc-5v`de GND halkası VCC'nin üstüne biniyor.
   - Neden sorun: "Dolu yere mi takacağım?" dedirtiyor.
   - Öneri: kamerayı yana al ya da takılı teli soldur.
   - Görüntü: `S-vcc.jpg`, `1870-37-surucu-in2-0-a.jpg`, `T1280-35-0.jpg`, `1870-53-olc-5v-1-a.jpg`.
6. **"Bara" açıklanmadan kullanılıyor.**
   - Gördüğüm: aşama adı "Baraya bağla", saplamanın tanımı "Baradan yukarı çıkan M5 vida". Baranın altı noktalı tanımı ilk kez son adımda (`son2`). A'nın 12 V, Y'nin toprak olduğu yalnız "Neden?"de ve fare ipucunda yazıyor.
   - Öneri: tanımı `arti-bara`ya taşı: "Bara: aynı elektriği birçok kabloya dağıtan parça. A = 12 V, Y = toprak."
7. **`tak-arti`, `tak-eksi`, `arti-bara`: kalın tel taşınırken gövdeye batıyor.**
   - Gördüğüm: tel şasinin ya da baranın içine giriyor, kopuk iki parça gibi görünüyor. Elle iş yapma hissini en çok bozan yer.
   - Öneri: taşırken teli yüzeyin üstünde tut.
   - Görüntü: `1870-19-tak-arti-0-b.jpg`, `1870-21-tak-eksi-0-b.jpg`, `1870-28-arti-bara-0-b.jpg`.
8. **`arti-somun` 2. iş: yaylı pul anahtarın altında.**
   - Gördüğüm: halka ve "Yaylı pul" etiketi 8 mm anahtarın üstünde duruyor, pul görünmüyor. Acemi anahtarı yaylı pul sanabilir.
   - Öneri: parçaları tezgâhta ayrı ayrı diz.
   - Görüntü: `1870-29-arti-somun-1-a.jpg`, `T1280-28-0.jpg`.
9. **`dene-mp`, `dene-mm`, `dene-besleme`, `dene-bara`: ilk tel çekilince yönlendirme değişmiyor.**
   - Gördüğüm: talimat aynı kalıyor, başarı sözü yok. İki kırmızı tel aynı; değişen yalnız küçük etiket ("Arka" / "Ön motorun kırmızı teli").
   - Neden sorun: acemi "olmadı mı, yine mi çekeyim" der.
   - Öneri: "Biri sağlam, 1/2. Şimdi öbürünü çek."
   - Görüntü: `1870-14-dene-mp-1-a.jpg`.
10. **Ölç aşaması göründüğünden beş kat uzun.**
    - Gördüğüm: kart "10 adım" diyor, içinde 49 el hareketi var (`olc-sinyal` 11, `olc-12v` 10, `olc-motor` ve `olc-yalitim` 6'şar). Dersin %43'ü aynı hareket: ucu al, değdir. "Öttü, 1/4" sayımı yardım ediyor, ama adımın kaç iş olduğu baştan yazmıyor.
    - Öneri: kartta "iş 3 / 11" göster; `olc-sinyal`de birkaç telden sonra kalanını "biz ölçtük" ile kısalt.

### Küçük (16)

| Adım | Ne gördüm | Öneri |
| --- | --- | --- |
| `tak-arti` | "Alttaki iki güç vidası" diyor; dört vida yan yana, "alt" yok. | "Sağdaki iki vida (B+ ve B−)" |
| `olc-is`, `etiketle` | "Akım ucunu takmadan önce ölç", ardından "Bu tel bugün hiçbir yere takılmıyor". Kimin onayının beklendiği yalnız "Neden?"de. | Kartta: "Direnç onaylanana kadar boşta kalacak." |
| Genel | "Kayıt", "proje sorumlusu", "Yol bizim önerimiz" gibi proje içi sözler acemiye yabancı. | Karttan çıkar, "Neden?"e al. |
| `pabuc-tak` "Neden?" | "Sarı pabuç 4-6 mm² için, bizim tel 3,3 mm²" güven sarsıyor, ne yapılacağı yazmıyor. | Bitiş listesindeki "bir parçada dene" cümlesini ekle. |
| `katla` | Taşırken dört tel düğüm olup mor tutucunun içine giriyor (`1870-04-katla-0-b.jpg`). | Demeti yukarıdan taşı. |
| `katla` | Kablo bağı demete göre dev, beyaz bir levha gibi; etiketi olmasa tanınmaz (`S-bag.jpg`). | Ölçeği küçült, tanıdık bağ biçimi ver. |
| `etiketle` | Etiket taşınırken kartın altına giriyor (`1870-33-etiketle-0-b.jpg`). | Üstte tut. |
| Birçok adım | Fare durunca çıkan koyu ipucu kutusu hedefi, başarı yazısını ya da talimatı örtebiliyor (`1870-24-gecir-besleme-0-a.jpg`, `T1280-18-1.jpg`). | İmlecin hedeften uzak yanında aç. |
| Arayüz kartı ölçümü | Ölçü aleti gri direğin arkasında yarı gizli. | Aleti yana al. |
| Sürücü adımları | Kartın kendi yazıları ekranda baş aşağı; "yazan pin" yalnız turuncu etiketle bulunuyor. | "Turuncu etiketli pin" de. |
| `gevset-mp` | Tornavida vidada beklerken dönüş oku üç küçük parça, halka belirgin değil (`Y-2-1-gevset-mp.jpg`). | Oku büyüt. |
| `son2` | Yürüyen ışık telin ve plakanın arkasında zor seçiliyor (`1870-55-son2-0-b.jpg`). | Kalınlaştır, öne al. |
| `arti-bara` sonrası | Kırmızı tel A1 yazısını örtüyor. | Yazıyı kaydır. |
| `olc-komsu` 2. iş, 1280x720 | Tutma noktası (1196, 461) sağdaki düğmelerin altında; ucun görünen kısmı var. | Park yerini sola al. |
| Bitiş kartı | Aşama çubuğunun ilk adlarını örtüyor (`S-bitis.jpg`). | Çubuğu gizle. |
| Ders seçimi | 1. ders bitmeden 2. ders açılıyor; tek uyarı "Sırayla git" yazısı. | 2. dersin kartına "önce 1. ders" notu. |

## İyi olanlar (dokunma)

- **Yanlış cevapları çok iyi.** Yaklaşık 39 yanlışın hepsi reddedildi, nedeniyle: "B+ 12 V girişi… motorlar durdurulamaz", "Sarı pabucu ezer, teli keser", "Bu yön sıkar. Gevşetmek için oku izle".
- Geri al, Bu adımı baştan yap, yenileme ("Kaldığın yer kayıtlı"), Dersler'e dönüp geri girme ve "Bana göster" (yalnız bir işi yapıyor) doğru çalışıyor.
- 1. dersten 2. derse geçiş anlaşılır: "Orada ön motoru bağlı saymıştık, bu derste onu sen bağlayacaksın."
- "Farklı" cevabı işe yarar bir öğüt veriyor ve Devam bekliyor (dört sorunun üçünde denendi).
- "Neden?" metinleri kısa ve somut. Makaron, klemens, pabuç, saplama, GND, VCC, RPWM/LPWM ve EN sade tanımlı.
- "Biz yaptık" cümleleri çoğunlukla net ve tekrarı kısaltıyor.
- Bitiş kartı "Robot HÂLÂ elektriğe hazır değil" diyor ve eksikleri tek tek sayıyor.

## Denenmeyenler

- Gerçek insan eli ve süre, sesin kendisi, klavye (Esc, H), dokunmatik, gerçek parça ve ölçü aleti.
- 1280x720'de 0-17, 33-34 ve 51-55 adımlarının oynanması; 17-28 ve 52-55 adımlarının, 1870x861'de 53-55 adımlarının tutma noktası ölçümü (53-55 ekrandan görüldü).
- 1. dersin elle baştan sona oynanması (yalnız bitişi ve derslere dönüşü görüldü).
- `olc-is` sorusuna "Farklı" demek; "Benimki de böyle" cevabı.
- Üst üste duran tutma noktalarında (26 pikselden yakın) yanlış nesneyi tutmak: iki deneme sonuç vermedi, bulgu sayılmadı.
