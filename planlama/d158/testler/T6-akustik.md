# T6 · Akustik: tavan delikleri, mikrofon–hoparlör, girişim

Kâğıt T6 / 13 · Lale 1,58 m · sürüm 15.12.2026 (mikrofon ReSpeaker 2-Mic Pi HAT v1; 14.12 sürümü ReSpeaker Lite içindi; ölçütler gönderilen 2209-B v14'e göre. Önceki sürüm 08.11.2026: Mic Array v2.0, `oneri-taslak-v8.md`)

| Tarih | Ölçen | Yazan | Kontrol eden | Ses seviyesi ölçer markası/modeli |
|---|---|---|---|---|
| | | | | |

Bu kâğıtta **v14** = `tubitak-2209b/teslim/TYBS-arastirma-onerisi-v14.md` (TYBS'ye gönderilen metnin kopyası). Ölçütler v14'ten;
`oneri-taslak-v8.md` atıfları yalnız yöntem ayrıntısı içindir.

## Amaç

Mikrofon dizisinin (ReSpeaker 2-Mic Pi HAT v1, WM8960, 2 mikrofon; kart üstünde işlemci yok: AEC / NS yazılımda (PipeWire / WebRTC), geliş yönü (DOA) çıktısı yok) robotun üstündeki yerinde ne kadar iyi
duyduğunu üç bölümde ölçmek: **A** ölçü (delikler, mikrofon–hoparlör uzaklığı), **B** servo, motor ve fan açılınca dizideki girişim (H1),
**C** delikli tavanın ve robotun kendi hoparlörünün (yankı) etkisi.

## Neden önemli

Dizi kafa tavanının altında, tavandaki delikten duyuyor; delik çapı **varsayım** (`secenekler.md:215`, `secenekler.md:274`, `uygulama-notu.md:45`),
delik sayısı ve yeri Mic Array v2.0'a göre çizildi (4 delik); kafa CAD'i 2-Mic HAT'e henüz güncellenmedi. Araştırma önerisinin H1 hedefi: dizi
hoparlörden en az 40 cm uzakta; motorlar çalışırken dizideki girişim **35 dB(A)**'yı geçmez (v14:52). Girişim dizinin **işlenmemiş** kanalında,
servo, motor ve fan kapalıyken ve açıkken **60'ar saniyelik beş çift kayıtla** ölçülür (v14:148; İP3 ölçütü v14:264). Bu değerlerin hiçbiri ölçülmedi.

### Doğruladığı varsayım

| Değer | Kaynak | Durum |
|---|---|---|
| Tavanda 2-Mic HAT'in iki mikrofon portunun üstünde birer delik, Ø3 | `uygulama-notu.md:45`, `secenekler.md:215`, `secenekler.md:274` (v2.0 için 4 delik) | **Varsayım** (çap); sayı ve yer kafa CAD'i 2-Mic HAT'e güncellenince kesinleşir |
| Mikrofon portu → tavan iç yüzü 4,9 mm, port → dış hava 7,4 mm | `secenekler.md:213-214` | Model (v2.0 yerleşimi) |
| Mikrofon–hoparlör ≥ 400 mm (H1); model: ev pozu 595,7 mm, en az 574,3 mm (pan −90°, tilt −15°) | v14:52, `dongu-158.md:25`, `uygulama-notu.md:24-25`, `secenekler.md:231` | Model (v2.0 yerleşimi; 2-Mic HAT yerleşimiyle yeniden ölçülecek); korunan değer |
| Servo, motor ve fan açıkken dizideki girişim ≤ 35 dB(A), beş çift kayıt | v14:52, v14:148, v14:264 | Hedef; ölçülmedi |
| Kapağın (delikli tavanın) 1–4 kHz yanıt etkisi ≤ 6 dB | v14:136, v14:263 (İP2) | Hedef; ölçülmedi |
| Tilt yazılım sınırı ±13° | `kararlar:19` | Karar |
| Hoparlör ekseni duvara paralel (yatayın 35° altı) | `uygulama-notu.md:59`, `karar-kuyrugu.md:21` (K6) | Model; K6 açık |

**Sapma notu:** v14:136 ve İP2 ölçütü (v14:263) "dizinin bildirdiği geliş yönü, yön ≤ 15°" der. ReSpeaker 2-Mic HAT geliş yönü bildirmez (kart üstü işlemci yok; 2 mikrofonla yazılımda kestirim planlanmadı); bu ölçüt
ölçülemez. Yerine C1'de 0°–45° düzey farkı ölçülür (aşağıda); sapma 2209-B sonuç raporunda (destek gelirse TÜBİTAK'a) bildirilir.

## Gereken alet

- Şerit metre, kumpas, Ø3,0 ve Ø3,5 matkap ucu (ölçü pimi olarak, sap tarafı)
- Ses seviyesi ölçer, A ağırlıklı, yavaş yanıt (`oneri-taslak-v8.md:160`); H1 ölçütü dB(A) olduğu için B ve C'de **zorunlu**. Telefon uygulaması
  yalnız ayar tekrarı içindir; ölçer yoksa B sonucu **KOŞULLU** yazılır
- Test hoparlörü (kutulu, kablolu) + bilgisayar; pembe gürültü dosyası (60 s), konuşma dosyası (30 s); tripod
- Pi'de: `arecord`, `sox`
- İşlenmemiş kanal yoksa (aşağıdaki ön adım): araştırma bütçesindeki I2S MEMS mikrofon modüllerinden biri (`tubitak-2209b/teslim/TYBS-butce-v14.md:58-64`),
  dizinin hemen yanında, aynı yükseklikte

**Ön adım: 2-Mic HAT'in kanal düzeni** (bir kez, sonuç aşağıdaki kutuya yazılır). Kart numarasını `arecord -l` ile bul, sonra:

```
arecord --dump-hw-params -D hw:KART,0 -d 1 /dev/null     # CHANNELS ve RATE aralığı
```

2-Mic HAT (WM8960) iki işlenmemiş mikrofon kanalı verir (beklenen, doğrulanmadı); işlenmiş akış donanımdan değil, yazılım AEC / NS'nin
(PipeWire `module-echo-cancel`) kaynağından ayrı kaydedilir. Kanal sayısı: ____ · işlenmiş kanal no: ____ · işlenmemiş kanal no: ____ (yoksa "yok"; o zaman "ham" ölçümler MEMS modülünden alınır).

Seviye ölçme komutları (kanal numaraları `remix` için 1'den başlar; `-c` kanal sayısı ön adıma göre):

```
arecord -D plughw:KART,0 -c 2 -r 16000 -f S16_LE -d 60 olcum.wav
sox olcum.wav -n remix 1 stats 2>&1 | grep "RMS lev"                 # işlenmiş kanal (2-Mic HAT'te ayrı kayıt: echo-cancel kaynağı)
sox olcum.wav -n remix 2 stats 2>&1 | grep "RMS lev"                 # işlenmemiş kanal (varsa)
sox olcum.wav -n remix 2 sinc 707-1414 stats 2>&1 | grep "RMS lev"   # C1: 1 kHz oktav bandı (2 kHz: 1414-2828, 4 kHz: 2828-5657)
rm olcum.wav                                                           # kayıt tutulmaz
```

Seviye dBFS olarak okunur (negatif sayı).

**dBFS → dB(A) çevrimi (kalibrasyon, B'den önce):** test hoparlöründen pembe gürültüyü, ses seviyesi ölçer dizi konumunda **60 dB(A)** okuyacak
seviyede çal; aynı anda ham kanalı (ya da MEMS'i) 60 s kaydet: düzeltme **Kal = 60 − dBFS_kal**. Sonraki her ölçüm: dB(A) ≈ dBFS + Kal. Kayıt A
ağırlıklı değildir; çevrim pembe gürültü tayfına göre bir yaklaşımdır (yöntem önerisi, 14.12 taraması; v14 çevrim yöntemini yazmaz). Mikrofon
kazancı ve AGC kalibrasyondan sonra değişmemeli (ham kanalda AGC olmamalı; ön adımda bakılır).

## Güvenlik

- **B bölümünde servolar güçlü ve konum tutuyor:** kolların erişim alanında kimse durmaz; acil stop [00-genel.md](00-genel.md) ortak kural 1'e göre hazır (görevi yalnız mantar olan ayrı kişi; "devreden çıkar" komutu varsa düz zeminde denenmiş). Servo gücü verilmeden
  önce yazılım servo hedeflerini son konuma yazmış olmalı (`elektrik.md:224`), yoksa kollar ani hareket eder.
- Motor gücü açıkken tekerlerin altı takozlu, robot zeminden kaçamaz.
- Akü: ana sigorta ve dal sigortaları takılı.
- Hoparlör testlerinde kulak hoparlöre yakın tutulmaz.
- **Ses kaydı saklanmaz:** seviye hesaplanınca dosya silinir (`oneri-taslak-v8.md:199`).

## Yöntem

**A. Ölçü (robot kapalı)**

1. Tavandaki delikleri say. Her deliğe Ø3,0 ucunu sap tarafından sok: giriyor mu? Ø3,5 giriyor mu? Kumpasla bir deliğin çapını ölç.
   Deliklerin 2-Mic HAT'in iki mikrofon portunun tam üstünde olduğuna bak (portu delikten görebiliyor musun).
2. Kafa ev pozunda: dizinin merkezinden (iki mikrofon portunun ortası) hoparlör ızgarasının merkezine şerit metreyle düz çizgi ölç.
3. Kafayı elle ya da yazılımla **pan −90°, tilt −13°** konumuna getir (en kötü pozun izinli sınırı); 2. adımı tekrarla.

**B. Girişim (v14:148 yöntemi)**

4. Oda: kapı ve pencere kapalı. Hoparlörler susarken ses seviyesi ölçerle odanın gürültüsünü oku: **≤ 40 dB(A)** olmalı (`oneri-taslak-v8.md:260`;
   v14'te oda şartı yok, korundu: oda 35 dB(A)'lık girişimi ölçülemez kılmasın); değilse daha sessiz saate al. Kalibrasyonu (yukarıda) yap.
5. **Kapalı:** servo, motor ve fan güçleri kapalı (röle K1 çekmemiş, soğutucu fanı durdurulmuş). 60 s kaydet, işlenmemiş kanalın (ya da MEMS'in)
   ve işlenmiş kanalın seviyesini yaz.
6. **Açık:** röle çekili (anahtarlı 12 V var), servolar ev pozunda konum tutuyor, motor sürücüsü etkin, fan tam hız. 60 s kaydet, aynı iki seviyeyi yaz.
   Motor: v14:52 "motorlar çalışırken" der; PWM 0 bunu tam karşılamaz. Tekerler yerden kesikse (gövde takozda) motorlar düşük hızda dönerken
   kaydet; değilse PWM 0 ile kaydet ve sonuçta "PWM 0" yaz (yöntem açık, ekip kararı).
   Fanı Pi 5'te `/sys/class/thermal/cooling_device0/cur_state` ile 0 ve en yüksek değere almak mümkün olabilir (**doğrulanmadı**; yöntemi yazılım ekibi belirler).
7. 5 ve 6'yı art arda **beş çift** yap (v14:148).
8. Her çift için ham seviyeleri dB(A)'ya çevir (Kal) ve girişimi enerji farkından hesapla:
   **Girişim = 10 · log10(10^(Açık/10) − 10^(Kapalı/10))** dB(A). Açık − Kapalı < 0,5 dB ise girişim ölçülemeyecek kadar küçüktür:
   "≤ Kapalı − 10 dB" yaz (v14:148: düzeyin 10 dB altındaki girişim toplamı yalnız 0,4 dB artırır).

**C. Delik etkisi ve yankı**

9. **C1 delik etkisi (v14:136):** test hoparlörünü robotun önüne, 1,0 m uzağa, 1,6 m yüksekliğe koy (`oneri-taslak-v8.md:175`, `:185`). Pembe gürültüyü
   hoparlörün 1 m önünde 60 dB(A) okunacak sesle çal (`oneri-taslak-v8.md:187`). Ses ayarını kaydet ve değiştirme.
   - Önce **tavansız**: **Pi'yi kapat ve kafanın enerjisini kes** (dizi şeritle Pi başlığına bağlı; servo gücü de kapalı). Dizi tutucusundan sökülür
     (vida sayısı 2-Mic HAT tutucusuna göre), aynı yükseklikte ve aynı yöne bakacak biçimde kafanın üstüne açıkta konur (bant ya da küçük sehpa;
     `secenekler.md:248` "kapaksız diziyle karşılaştırma"). Enerji ver, Pi'yi aç. 30 s kaydet; işlenmemiş kanalın (yoksa MEMS'in; o zaman MEMS de
     dizinin yanında aynı biçimde açıkta / tavan altında durur) 1, 2 ve 4 kHz oktav bandı seviyelerini ve işlenmiş kanalın geniş bant seviyesini yaz.
   - Sonra **tavan takılı**: yine Pi'yi kapat, enerjiyi kes, diziyi tavanın altındaki tutucusuna tak, enerji ver; aynısını yap.
   - Test hoparlörünü sağ 45°'ye al (aynı 1,0 m), iki durumu tekrarla.
10. **C2 yankı:** test hoparlörü sessiz. Robotun kendi hoparlöründen (PAM8403; ses 2-Mic HAT'in 3,5 mm çıkışından) pembe gürültüyü, robot hoparlörünün
    1 m önünde 60 dB(A) okunacak seviyede çal (varsayım: ziyaretçi konuşmasıyla aynı düzey). 30 s kaydet. İşlenmemiş ve işlenmiş kanalın
    seviyesini yaz. Bastırma = işlenmemiş − işlenmiş. İşlenmemiş kanal yoksa iki seviye de Kal ile dB(A)'ya çevrilir; MEMS (dB(A)) − işlenmiş
    (dB(A)) (yaklaşım: farklı mikrofonlar). İşlenmiş kanalda AGC varsa bastırma küçük görünebilir; not et.
    Not: ses 2-Mic HAT'in kendi codec'inden (kayıtla aynı saat) çalındığı için yazılım AEC'si çalma akışını referans alabilir; çalma echo-cancel
    çıkışı üzerinden yapılmalı. Ayar ve etki **doğrulanmadı**; sonuç bunu gösterir.

## Kayıt tablosu

**A. Ölçü**

| Ölçüm | Değer | Birim |
|---|---|---|
| Delik sayısı | | adet |
| Ø3,0 uç giriyor (her delikte) | ☐ evet ☐ hayır | |
| Ø3,5 uç giriyor | ☐ evet ☐ hayır | |
| Kumpasla delik çapı | | mm |
| Delikler iki mikrofon portunun üstünde | ☐ evet ☐ hayır | |
| Mikrofon–hoparlör, ev pozu | | mm |
| Mikrofon–hoparlör, pan −90° tilt −13° | | mm |

**B. Girişim** Oda gürültüsü: ______ dB(A) · Kalibrasyon: dBFS_kal ______ → Kal ______ dB · Ham ölçüm: ☐ 2-Mic HAT işlenmemiş kanal ☐ MEMS · Motor: ☐ dönüyor ☐ PWM 0

| Çift | Kapalı, ham (dBFS) | Açık, ham (dBFS) | Kapalı (dB(A)) | Açık (dB(A)) | Girişim (dB(A)) | Kapalı, işlenmiş (dBFS) | Açık, işlenmiş (dBFS) |
|---|---|---|---|---|---|---|---|
| 1 | | | | | | | |
| 2 | | | | | | | |
| 3 | | | | | | | |
| 4 | | | | | | | |
| 5 | | | | | | | |

**C. Delik etkisi ve yankı** Test hoparlörü ses ayarı: ______

| Durum | Açı | Ham 1 kHz (dBFS) | Ham 2 kHz (dBFS) | Ham 4 kHz (dBFS) | İşlenmiş, geniş bant (dBFS) |
|---|---|---|---|---|---|
| Tavansız | 0° | | | | |
| Tavan takılı | 0° | | | | |
| Tavansız | 45° | | | | |
| Tavan takılı | 45° | | | | |

| C2 yankı | Ham (dBFS / dB(A)) | İşlenmiş (dBFS / dB(A)) | Bastırma ham − işlenmiş (dB) |
|---|---|---|---|
| Robot hoparlörü, 60 dB(A) @ 1 m | | | |

## Geçer / kalır sınırı

| Ölçüt | GEÇER | Kaynak |
|---|---|---|
| A: mikrofon–hoparlör, iki pozda | **≥ 400 mm** | v14:52 (H1), `dongu-158.md:25` |
| A: delik sayısı, yeri ve çapı | 2-Mic HAT'in **iki** mikrofon portunun üstünde birer delik, Ø3,0 uç giriyor | `uygulama-notu.md:45`, `secenekler.md:215` (çap varsayım); sayı kafa CAD'i 2-Mic HAT'e güncellenince kesinleşir |
| B: girişim, beş çiftin büyüğü | **≤ 35 dB(A)** | v14:52 (H1), v14:148, v14:264 (İP3). "Büyüğü" temkinli okuma; v14 beş çiftin nasıl birleştirileceğini yazmaz |
| B: oda gürültüsü | **≤ 40 dB(A)**, değilse ölçüm geçersiz | `oneri-taslak-v8.md:260` (v14'te yok; korundu) |
| C1: tavan takılı − tavansız, ham kanal, 1, 2 ve 4 kHz bantlarının her biri, 0° ve 45° | **≤ 6 dB kayıp** | v14:136, v14:263 (İP2: "kapak etkisi ≤ 6 dB"); bant başına okuma bu kâğıdın yorumu |
| C1: 0°–45° düzey farkının (işlenmiş kanal) tavanla değişimi | **≤ 3 dB** | **Öneri, kaynaksız** (14.12 taraması; v14'teki "yön ≤ 15°" ölçütünün yerine, 2-Mic HAT DOA vermediği için) |
| C2: yankı bastırma (ham − işlenmiş) | **≥ 10 dB** | **Varsayım, kaynakta sınır yok** |

C1'in ikinci satırı ve C2 kaynaksız olduğu için onlarda kalma **KOŞULLU** sayılır ve karara gider; A, B ve C1'in ilk satırında kalma **KALIR**'dır.
Ses seviyesi ölçer yoksa B ve C1 **KOŞULLU** yazılır.

## Sınır aşılırsa

- **A, 400 mm altı:** korunan değer bozulmuş demektir (`dongu-158.md:25`): durdur, orkestratöre ve **Ahmet Yorulmaz**'a bildir. Delik sayısı/çapı
  farklıysa kafa kabuğu betiği (`tasarim/freecad/kafa/kafa_parcalar.py`) için tasarım ajanına.
- **B, 35 dB(A) üstü:** H1 hedefi tutmuyor. v14 4. risk (v14:297): ferrit halka, yeni kablo yolu; sürmezse motor ve servo hatları ölçümde röleyle
  kesilir. Ayrıca dizi USB'si güç kablolarından ayrı kanal, servo ve motor hatlarıyla mantık devrelerinin tek noktada topraklanması
  (`oneri-taslak-v8.md:199`). Tasarım ajanı + Ahmet Yorulmaz. [T4](T4-pam8403-ses-karti.md) uğultu gözlemiyle birlikte değerlendir.
- **C1, 6 dB üstü:** v14:136 "aşılırsa 2. riski uygularız"; delik çapı ya da tavan biçimi için tasarım ajanına; hoparlör ekseni kararı
  `karar-kuyrugu.md` **K6** (varsayılan "paralel, ölçümden sonra yeniden").
- **C2:** yankı giderme referansı sorusu yazılım ekibine (Efe). Karar Ahmet Yorulmaz'da.

## Sonuç

A ☐ GEÇER ☐ KALIR   B ☐ GEÇER ☐ KALIR ☐ KOŞULLU   C ☐ GEÇER ☐ KALIR ☐ KOŞULLU

Ölçen imza: ____________  Kontrol eden imza: ____________

Kaynak dosyalar için kısaltma tablosu: [00-genel.md](00-genel.md).
