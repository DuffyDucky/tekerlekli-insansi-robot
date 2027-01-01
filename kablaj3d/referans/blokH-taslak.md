# Blok H taslağı: ders 17 “İlk enerji” (01.01.2027)

**Taslak: ders yazılmadı, hiçbir adım robotta denenmedi.** [K] kayıtta · [H] kayıttan hesap · [Ö] öneri, denenmedi.
**§ 4’teki yedi öneriyi Yönetim 01.01.2027’de kabul etti: teknik karardır, proje sorumlusunun onayı değildir.** Yönetim’in ek şartları § 6’da.
Ana fikir: robot **akım sınırlı tezgâh kaynağıyla** sınanır, akü en son takılır. Derste hiçbir şey dönmez.

## 1. İşlerin sırası

**Her tak ve çıkardan önce:** anahtar OFF, kaynağın çıkışı OFF (ya da akü fişi ayrı), USB çıkık; A3 ve kartlar ölçülür, 2 V üstü 1 kΩ dirençle boşaltılır [Ö]. Ölçü uçları elektrik yokken kıskaçlanır. F3, F6 ve şarj yuvası hep **boş**.

| # | Ne yapılır | Beklenen | Tutmazsa |
|---|---|---|---|
| 1 | Robot takozda; mantar ile anahtar kutularında, yan yana; iki kişi. Dört motor fişi ve kartlardaki on servo fişi çıkar. Bara somunları yeniden sıkılır | ESP32’nin USB’si önden bakınca sağda [K] | Ters kart: elektrik yok |
| 2 | Boştaki dört uç bağlanır: G18 → F4, G19 → arayüz, SV1 → A kartı, SV2 → B kartı (karar 4) | + uçtan uca öter, − ile susar | Sökülür, yeniden |
| 3 | Şase, akü ayrı: dersin sigortaları takılı, anahtar ON, mantar serbest. Robot fişinin iki pimi, A3, ÇEVRE 5 V, üç kartın V+’sı ↔ şase (Ω) | 1 MΩ’dan çok [Ö] | 120 Ω ve altı: elektrik yok [K]. Arası: nedeni aranır |
| 4 | **Ana 30 A, F4 5 A, F5 2 A kalır**, öbürleri çıkar. Ses bölümü, anahtar ON: fişin −’si ↔ Y3; fişin +’sı ↔ sigorta kutusunun girişi; + ↔ Y3; A3, ÇEVRE 5 V, F1, F4, F5 çıkışı ve üç kol hattı ↔ Y3 | İlk ikisi öter; kalanı susar (kısa bip olabilir) [K; kol hatları Ö] | İlk ikisi: kutup ters ya da tel kopuk, elektrik yok. Sürekli bip: son uçtan geri sökülür |
| 5 | Kaynak **13,0 V, 1 A**; kablosunun kutbu önce boşta ölçülür. Mantar basılı, ON. ÇEVRE çıkışı; şase ↔ Y3; PC817 IN1 + ↔ Y3 | 4,90–5,10 V; 0’a yakın; mantar basılı 0, serbest ≈ 13 V [K]; A3 0 V; akım ≈ 0,1 A [H] | Akım 2 s sınırda [Ö]: OFF, 4’e dön. ÇEVRE: kart tezgâha. Mantar: A01, A02 |
| 6 | G19’un **2 A**’i takılır. ESP32 VIN, 3V3, akü bölücüsünün ortası | 4,5–4,9 V [H]; 3,2–3,4 V [Ö]; 1,93–2,03 V [K] | USB takılmaz. Bölücü: G07, 18 kΩ |
| — | **Yazılım hazır değilse gün burada biter** | | Röle elle kapatılmaz |
| 7 | Dizüstü (pilde, adaptörsüz) USB’ye. `ping`: mantar serbest, basılı. Serbestken iki bobinin uçları | `acil` false, true; `bara` hep false; bobinler en çok 0,12 V [K] | A06, PC817 yolu. Bobin: sürücüye bakılır, `arm` yok |
| 8 | **F1 boşken** `arm`: yalnız K2’nin sınaması | K2 çeker, ≈ 0,5 s sonra `bara_yok`; K1 çekmez | K2 bırakmazsa ya da K1 çekerse OFF, ders biter |
| 9 | **F1 20 A, G22’nin 2 A’i** takılır; kaynak **3 A**. `arm` | ≈ 0,6 s’de `devrede`; A3 ≈ 13 V; `bara` true; K1− ↔ Y3 en çok 0,3 V [K]; akım ≈ 0,4 A [H] | **2 s sonra akım 1 A üstündeyse [Ö] hemen OFF.** A3 var, `bara` false: G22. En çok 2 deneme, arada 1 dk [Ö] |
| 10 | `devrede` iken mantara bas, 15 s bekle, bırak | `acil` true; A3 düşer (≈ 15 s’de 2 V altı, ≈ 1 V kalabilir [K]); bırakınca **geri gelmez** | 10 s sonra hâlâ ≈ 13 V: kontak yapışık; OFF, ders biter |
| 11 | Hat sigortaları **tek tek**, her birinde `arm`, ölç, kapat: A 7,5 A, B 7,5 A, C 5 A | Kartta 5,95–6,05 V [K]; sigortası daha takılmamış kart 0 V | Sigorta çıkar, fiş takılmaz, kart tezgâha |
| 12 | Kaynak ayrılır. Akünün kendi fişi ölçülür | +12,8–14,4 V [K] | Eksi: G01 ters. 14,4 V üstü: takma, sor. 12,8 V altı: akü robottan ayrıyken şarj (§ 6) |
| 13 | **Akü:** anahtar OFF, mantar basılı; fiş, sonra ON. 5, 6, 7, 9, 10’un ölçümleri yinelenir | BMS kesmez; bölücü = akü × 0,1525 (±%2,5) [K]; bara düşer ve geri gelmez | **BMS kestiyse gerilim ≈ 10 s sonra kendiliğinden döner:** OFF, fişi çek, sor |
| 14 | `birak`, OFF, akü fişi ayrılır, USB çıkar. Kartlar ölçülür. On servo fişi geri takılır (koyu tel GND’de); motor fişleri çıkık, etiketli kalır | 2 V altı, direnç çekilince yükselmez [Ö] | Yeniden boşaltılır |

**İki haber ayrı sınanır:** 7’de yalnız mantar (A06) değişir, 9’da mantar sabitken yalnız bara (G22). Komutsuz 5 s’de yazılım gücü bırakır [K]; `ping`, `arm` ve `birak` aynı programdan gider, çünkü seri portu tek program açar. Bu program daha yok.

## 2. İlk elektrik nereden, hangi sınırla

| İş | Kaynak | Sınır | Gerekçe |
|---|---|---|---|
| 5–8 | Tezgâh, 13,0 V | 1 A | Kayıt 0,5–1 A. Yanlış bağlantıda akım 30 A’e çıkamaz |
| 9–11 | Tezgâh, 13,0 V | 3 A | Ön şarj 13 ÷ 5,6 Ω = 2,3 A + bekleme ≈ 0,3 A [H]; 1 A’de gerilim çökebilir |
| 13 | Akü | 30 A sigorta | Akım sınırı yok: yalnız hepsi geçtikten sonra |

3 A sınırının yakalamadığı: bara kısa ve K2 yapışıksa akım ≈ 2,6 A’de kalır [H], taş direnç kızarır, sigorta atmaz, mantar kesmez. 9’daki 1 A kuralı bunun içindir.

## 3. Dur kuralları

**Hemen kapat:** duman, koku, cızırtı; akım 2 s sınırda ya da `arm`dan 2 s sonra 1 A üstünde; ÇEVRE 5,10 V, bir kart 6,05 V üstünde; eksi okuma; `arm`sız A3’ün yükselmesi; atan sigorta; kıpırdayan motor ya da servo.

- **Kaynakla:** 1) kaynağın çıkışı OFF, 2) anahtar OFF, 3) USB’yi çek.
- **Aküyle:** 1) **ana anahtar OFF**, 2) **akü fişini gövdesinden çek**, 3) USB’yi çek. Duman akü fişi, ana sigorta ya da anahtardaysa önce fiş: anahtar o bölümü kesmez.
- Akünün kendisi ısınıyor, şişiyor ya da duman çıkarıyorsa dokunma, uzaklaş, 112.

**Mantar kapatma düğmesi değildir:** kutu, ÇEVRE 5 V ve ESP32 canlı kalır. İkinci kişinin eli 5–8’de anahtarda, 9’dan sonra bir eli mantarda, öbürü anahtarda [Ö]. Sigorta büyüğüyle değiştirilmez; nedeni bulunmadan yenisi takılmaz. Yanında CO₂ ya da kuru toz söndürücü [K], gözünde gözlük.

## 4. Çelişen, eksik, ölçülmeden bilinmeyen

| # | Karar gerektiren | Önerim |
|---|---|---|
| 1 | Kayıt barayı ilk kez aküyle açıyor (aşama 13) | Kaynakla, 3 A (§ 2) |
| 2 | Ders 9’un kartı “önce akü fişi, sonra ana sigorta” der; kayıt sigortayı akü ayrıkken taktırır (genel kural 20) | Kayıt geçerli, akü fişi en son. Ders 9’un cümlesi düzelsin |
| 3 | Röleyi yalnız ESP32 yazılımı çektirir; 0.5.0 `main` dalında, **kartta denenmedi**. Yükleme ve masa denemesi hiçbir derste yok | Yazılım sorumlusu önceden yapar (yazılım notu § 7, 1–2; `ping` programıyla). Ders iki güne bölünür, yazılım yoksa 6’da durur |
| 4 | **G18’in F4 ucunu, G19, SV1 ve SV2’nin kart uçlarını hiçbir ders bağlamıyor** (kayıt: aşama 5). ESP32 ve iki kol kartı elektriksiz kalır | Ders 17’nin 2. işi olsun |
| 5 | “Sekiz kol fişi” deniyor; kafa kartındaki pan ve tilt (S09, S10) de aynı 6 V’u alır | On fiş çıkar |
| 6 | Kısa devre denemesi (K13-11, K13-12) fişler çıkıkken yapılır; etek kapanınca kartlara el girmez | Aynı gün, elektrik bilen biriyle, ders dışında. Ekran yalnız “dur” der |
| 7 | Akü 12,8 V altında gelirse: ilk şarj bu dersten sonra, çıkmaz | Akü robottan ayrıyken, 7,5 A sigortalı kabloyla şarj; adımları 12. işin “tutmazsa” dalında |

**Motor hattı:** siparişler 14.12’de verildi, 26.12’de motorlar daha gelmemişti (Yönetim’in bilgisi, 01.01; `planlama/proje-plani.md`’deki “sipariş verilmedi” eski). Ders 2 ve 3’ün sonunda dört motor fişi **takılı**. Bu derste çıkık durur: sürücülerin kendi hat sigortası yok, akım telleri (IS) boşta.

**Kararsız çözülenler**
- Kol hattı sigortası: ders 4’ün kartı ve kayıt “servo günü”, `TASARIM.md` § 13.4 “ders 17”. Ders 17 geçerli; ders 4’ün cümlesi düzeltme listesine.
- Ders 9 “bara 0 V’a iner”, kayıt “≈ 1 V kalabilir”. Ölçüt: düşüyor ve geri gelmiyor. Kol hatları takılıyken uzun sürebilir.
- Ön şarj 300 ms (kayıt), 500 ms (yazılım): 500 ms. IS pinleri boşta: yazılım yanlış `is_sol`, `is_sag` arızası verebilir. Olursa dur, yazılım sorumlusuna sor.

**Bilinmeyen, ölçülecek:** ESP32 kartında USB diyodu var mı (yoksa dizüstünden önce diyotlu kablo) · bara kapasitesi (2 mF tahmin) · BMS’in ilk açılışı · VIN 4,5 V’ken 3V3 · sigorta kutusunun girişi ortak mı. **Alım listesinde görünmeyen:** kaynaktan robota dişi XT60’lı hazır kablo, kıskaçlı ölçü uçları.

## 5. Ders 17 ile 18’in sınırı

| Ders 17: elektrik doğru yere geliyor | Ders 18: robot hareket ediyor |
|---|---|
| Ana hat, F1, F4, F5, üç kol hattı, iki haber, acil stop; yük yok | F3 ve kafa, F6 ve ekran, Pi ile `arm`; ilk servo, motor ve enkoder yönü, sonar, yükte gerilim ve ısı |
| Biter: akü ayrı, servo fişleri takılı, **bir daha `arm` yok** | Başlar: ilk şarj, ders 15 ve montaj 11’den sonra; taşınan mantar ile anahtar yeniden sınanmış olur (5, 7, 10) |

## 6. Yönetim’in ek şartları (01.01.2027, teknik karar)

1. **9. ve 13. iş** (baraya ilk gerilim, ilk akü) yanında elektrik bilen biri olmadan yapılmaz; ders işin başında “dur” ekranıyla sorar [Ö, kayıtta yok].
2. Her ölçümde kullanıcı **kendi okuduğu değeri** söyler ya da seçer. Sınır dışındaysa ders ilerlemez, “tutmazsa” dalına gider. Sayfadaki örnek sayı “ölçüldü” gibi durmaz.
3. **Dur kartı** (kaynakla ve aküyle kapatma sırası) dersin her anında tek dokunuşla açılır.
4. Kısa devre denemesi ders dışında; yapılışı anlatılmaz.
5. Yazılım sorumlusuna verilecek sayfa: `blokH-yazilim-ihtiyaci.md`. Ders 4 ve 9’un cümleleri bu blokla birlikte düzelir.
