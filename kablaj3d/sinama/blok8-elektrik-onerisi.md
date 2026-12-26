# Blok 8 (kablaj 10 ve 11): karar isteyen iki yer

Tarih: 26.12.2026. Durum: **karar verildi, ikisi de önerildiği gibi (A ve a).** Aşağısı kararın dayanağıdır.

## Yönetim kararı (Echo, 26.12.2026 14:19)
Teknik karar Echo'nun; Ahmet'e bildirilecek, itiraz ederse değişir.
1. **A.** Ayar ders 10'un tezgâh kısmında. Sıra değişmez: lehim → kaynak kapalıyken kutup ölçümü → 12,8 V ve düşük akım sınırı → çıkış 12,0 V → boya → kaynak kapalı ve sökülü. Ayardan önce çıkış 25 V'a kadar çıkabilir: çıkışa hiçbir şey bağlı değil, ölçü uçları önce takılır.
2. **F6 sigortası ders 15'teki yüklü ölçüme kadar BOŞ**, regülatörün açık çıkış pedleri yalıtılı kalır (ders 15, ilk enerji olan 17'den sonra gelir).
3. Gerilim trimpotu kesinleşmedi: ders “sayıyı değiştireni bul” der.
4. **a.** Yer sigorta kutusunun sağı, ekranda “öneri, kart gelince ölç”. 37 mm boşluğa 37 mm tahmini kart pay bırakmıyor: sığmazsa zorlama, delik açma, yeri yeniden seç. Delik ölçüsü, boy, kesin ifade yok; CAD'e ve kayda yazılmaz.
5. G20 pedi lehim, G22 − en son.
İşaret: **[K]** kayıtta (dosya:satır), **[Ç]** çıkarım. Kapsamın tamamı: `referans/blokD-gercekler.md`.

| Konu | Öneri |
|---|---|
| 1. Göğüs regülatörünün 12 V ayarı hangi derste | **Ders 10’un tezgâh kısmında, tezgâh kaynağıyla.** Yük altında ölçme ders 15’te kalır |
| 2. Regülatörün paneldeki yeri | **Sigorta kutusunun sağındaki boşluk**, ekranda “öneri, kart gelince ölç” |

Ders 11’de karar isteyen yer çıkmadı. İki karar da yalnız G20’yi etkiler.

## 1. 12 V ayarı hangi derste

**Çelişki**
- [K] K52: regülatör “tezgâhta 12 V’a ayarlandıktan sonra” panele takılır (`planlama/adim3/kablolar.md:244`). Aşama sırası da aynı: ayar aşama 1, panel aşama 3 (`kablaj/kaynak/sira.json:14, 369`).
- [K] Bizim tasarım ayarı ders 15’e bıraktı (`TASARIM.md:321`). Gerçek montaj sırasında 15, ilk enerjiden (17) de sonra geliyor (kasa notu `Kablaj-simulasyonu-plan.md:97`).
- [Ç] İkisi birlikte uygulanırsa ders 10’da ayarsız kart panele lehimlenir, robot da ayarsız kartla ilk enerjiye girer.

| Seçenek | Artı | Eksi |
|---|---|---|
| **A. Ayar ders 10’un tezgâh kısmında** (öneri) | K52 ve aşama sırasıyla uyumlu. Ders 5’in kaynağı ve hareketi hazır | Ders 10’da tezgâh kaynağı açılır; birkaç iş uzar |
| B. Kart ekrana “ayarlı, boyalı” gelir, ders yalnız lehimletir | Ders baştan sona enerjisiz | Ayar 15’te öğretilir. Gerçekte sırayı şaşıran ayarsız kart takar |
| C. G20’nin regülatör ucu ders 15’e gider | Regülatör tek derste biter | Ders 10’un tek lehim pedi işi kalkar, G20’nin bir ucu açık bekler |

**A nasıl olur**
1. G20’nin iki teli giriş pedlerine lehimlenir (G21’in çıkış telleri ders 15’te). Kartta ters kutup koruması yok; kutup lehimden sonra, kaynaktan önce ölçülür.
2. Kart robota bağlı değilken kaynak G20’nin öbür uçlarına takılır: 12,8 V, düşük akım sınırı, çıkış 12,0 V, trimpota boya. Ekran bağlı değil.
3. Kaynak kapanır, sökülür. Dersin kalanı enerjisiz. F6 dahil bütün sigortalar boş; **robotun ilk enerjisi yine ders 17.**
4. 24 Ω yükle ölçme (11,4–12,6 V) ders 15’te; bitiş kartı “gerçek kartı yükle ölçmeden panele takma” der.

**Kesinleşmeyen:** kartta üç trimpot var, hangisinin gerilim olduğu satıcıda yazmıyor. Benzer kartta en soldaki (`kablaj/kaynak/yuzler.json`, Göğüs regülatörü). Ders “ekrandaki sayıyı değiştiren trimpot” diye buldurur; akım trimpotuna dokunulmaz.

## 2. Regülatörün paneldeki yeri

- [K] Yeri, ölçüsü ve bağlantı elemanı kayıtta ve CAD’de yok (`kablolar.md:244`). Kart için 48 × 37 mm tahmin var; satıcı ölçü vermiyor.
- [K] Panelde ölçülmüş boşluklar var, seçim kart ölçüsü bilinmediği için yapılmamış (`planlama/d158/F10v-gunluk.md` § 3).

| Seçenek | Ölçü | Değerlendirme |
|---|---|---|
| **a. Sigorta kutusunun sağı**, x 56…93, z −247…−170 (öneri) | 37 × 77 mm | F6’ya yakın, üstünden bir yol geçiyor. [Ç] Kart dik durursa ancak sığar: tahmin 1–2 mm şaşarsa sığmaz |
| b. Anahtarlı bara ile sigorta kutusu arası, x −94…94, z −170…−129 | 188 × 41 mm | Kart yatık sığar, ama dört kablo yolunun geçidi |
| c. Yer gösterilmez, kart panelin yanında bekler | – | En az iddialı; G20’nin panel ucu havada kalır |

**a uygulanırsa:** ekranda “öneri” yazar, boy ve delik verilmez, kart gelince ölçülür. Kart burçla yükseltilir (altındaki pedler açıkta). CAD’e ve kayda yazılmaz.

## 3. Karar gerektirmeyen, bildirilen

- **Uç türü çelişkisi:** `kablolar.json` G20 için “vidalı klemens” yazıyor, satıcı fotoğrafında dört delikli lehim pedi var (bugün yeniden bakıldı). `sira.json:23` “ped ise lehim + makaron” diyor; ders öyle yapacak. Kayda dokunulmadı.
- **G22 −** en son takılır [Ç]: PC817’nin köprüleri takılıyken bu tel arayüz kartının GND’sini ikinci bir yoldan yıldıza bağlar. Sonra ölçülürse kopuk bir eksi teli gizleyebilir.
- **Listede olmayan:** 24 Ω / 10 W direnç (ders 15), F6 için 18 AWG dişi uç, regülatörün burç ve vidası. 22 AWG tel listede ama “stok yok”.

**Karar için yeterli cevap:** “A ve a” ya da değiştirilecek harf.
