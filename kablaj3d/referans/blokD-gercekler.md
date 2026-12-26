# Blok D (kablaj 10 ve 11) gerçekler dosyası

Kapsam: ders 10 “Panel çıkışları” (SV3, G16, G20, G22, P03), ders 11 “Sonarlar” (Q01, Q02, Q03). Yalnız aday; canlı sayfa değişmez.
Kaynak sırası: `planlama/adim3/kablolar.json` → `kablaj/kaynak/yuzler.json` ve `sira.json` → satıcı sayfası. Kararlar (26.12.2026): `sinama/blok8-elektrik-onerisi.md`.
İşaret: **[K]** kayıtta, **[Ö]** öneri (ekranda “öneri”), **[Ölç]** parça gelince ölçülür, **[T]** tahmin, **[Ç]** çıkarım.

## 1. Değişmez kurallar
1. Robot iki derste de enerjisiz: akü fişi ayrı, bütün sigortalar ve hat yuvaları boş. Robotun ilk enerjisi ders 17.
2. Tezgâh kaynağı yalnız göğüs regülatörünün ayarı için ve yalnız robota bağlı olmayan karta açılır (karar A).
3. Sağ / orta / sol: robota önden bakanın sağı / ortası / solu.
4. PCA9685’in V+ pinine ve klemensine tel takılmaz.

## 2. Ders 10 bağlantıları
| Kablo | Uçlar | Kesit | Uç |
|---|---|---|---|
| SV3 (tezgâh, montaj 6’dan sonra) | XL4016 C OUT+ / OUT− → dağıtım kartı C V+ / GND | 16 AWG, sarı makaron | klemens / klemens |
| G16 + | anahtarlı bara **2** → 5 A mini yuva (bara ucunda) → XL4016 C IN+ | 16 AWG, turuncu | mavi M5 pabuç, ek lehim + makaron / klemens |
| G16 − | XL4016 C IN− → yıldız **2** | 16 AWG siyah | klemens / mavi M5 pabuç |
| G20 + | F6 çıkışı → göğüs regülatörü IN+ | 18 AWG, kırmızı makaron | dişi uç / lehim pedi |
| G20 − | göğüs regülatörü IN− → yıldız **5** | 18 AWG siyah | lehim pedi / kırmızı M5 pabuç |
| G22 + | anahtarlı bara **4** → 2 A mini yuva (bara ucunda, 16 AWG kuyruk) → PC817 IN2 | 22 AWG, turuncu | mavi M5 pabuç, ek lehim + makaron / klemens |
| G22 − | PC817 IN2’nin G’si → 5 cm 18 AWG siyah ara parça → yıldız **5** | 22 AWG siyah | klemens / kırmızı M5 pabuç |
| P03 | PCA9685 K4 → kart C PAN IN; K9 → TILT IN | 22 AWG, mor | dişi uç / dişi uç, yalnız sinyal |

- Acil stopta: G16, SV3, G22 enerjisiz; **G20 enerjili kalır** (F6 ana anahtardan sonra, röleden önce), P03 sinyali de.
- SV3 çıkışında ayrı sigorta yok (kayıtlı istisna, O-20).
- Kart C ve XL4016 C güç panelinde, önden bakınca sağda. Adındaki “kafa” beslediği servoları söyler. Kart C ders 6’da hazır geldi, XL4016 C ders 5’te 6,00 V’a ayarlandı.
- Kart C’nin düzeni [T]: klemens −X yanında, girişler PAN IN / TILT IN arkada, çıkışlar önde S + −.
- Göğüs regülatörü (XW036FR4, satıcı fotoğrafı): sol kenarda üstten IN−, IN+; sağ kenarda OUT+, OUT−; üst kenarda üç trimpot; dört delikli lehim pedi, vidalı klemens yok. Giriş 4–35 V, çıkış 1,25–25 V, ters kutup koruması yok. Ölçü ve hangi trimpotun gerilim olduğu [Ölç]. Paneldeki yeri [Ö]: sigorta kutusunun sağı, x 56…93, z −247…−170 (karar a); pay yok, sığmazsa yeniden seçilir.
- PC817: kart üstü yazılar IN1 G IN2 G / V1 G V2 G (düzen A, [T]); köprülerin ikisi takılı. G22’nin + damarı IN2’ye, − damarı G’ye; ters bağlanırsa ışık yanmaz, D5 “bara yok” okur.

## 3. Ders 11 bağlantıları (22 AWG, mor makaron, dişi uçlar)
| Sonar | VCC | Trig | Echo | GND |
|---|---|---|---|---|
| Q01 sağ (x +79) | arayüz 5V | PCA **K10** sinyal | arayüz **S-SAĞ** (→ 39) | arayüz GND |
| Q02 orta (x 0) | arayüz 5V | PCA **K11** sinyal | arayüz **S-ORTA** (→ 34) | arayüz GND |
| Q03 sol (x −79) | arayüz 5V | PCA **K12** sinyal | arayüz **S-SOL** (→ 35) | arayüz GND |

- Echo 5 V’tur: yalnız bölücü girişine. 4,7 kΩ / 10 kΩ → 3,40 V. ESP32 pinine doğrudan takılmaz.
- Trig 3,3 V, PCA9685’ten; kayıt yeterli diyor (`elektrik.md:233`).
- Besleme F4 → XL4016 ÇEVRE → 2 A mini; acil stopta **enerjili**.
- Sonarın baskısı Vcc Trig Echo Gnd [Ölç]. Pinler içe bakar: arkadan bakınca sıra aynalanır (Gnd Echo Trig Vcc). Yazıya bakılır, yere değil.
- Arayüz kartında her sonarın üç pini yan yana: 5V, S-…, GND. Trig buraya gelmez, PCA’ya gider.
- X01 (39, 34, 35) ders 7’de takıldı; ders 11 bölücü girişinden ESP32 pinine kadar yolu ölçebilir.

## 4. Ölçüm beklentileri
| Ders | Ölçüm | Beklenen | Kaynak |
|---|---|---|---|
| 10 | Kart C V+ ↔ GND | kısa öter, susar | K3-1 |
| 10 | XL4016 C OUT+ ↔ kart C V+, OUT− ↔ GND | öter; çapraz susar | K3 SV3 kutbu |
| 10 | Bara 2 ↔ XL4016 C IN+ (yuva boş) | susar; yuvanın iki yanı ayrı ayrı öter | [Ç] |
| 10 | F6 çıkışı ↔ regülatör IN+; yıldız ↔ IN− | öter; çapraz sürekli ötmez | sira.json:560 |
| 10 | PC817 IN2’nin G’si ↔ yıldız; IN2 ↔ yıldız | öter; susar | K5-5 |
| 10 | PCA K4 / K9 V+ pini ↔ kart C V+ | susar | K7-1 |
| 11 | Sonar Echo ↔ S-…; Trig ↔ K10 / K11 / K12 | yalnız kendi eşi öter | K7-2 |
| 11 | Sonar Echo ↔ GND | ≈ 14,7 kΩ (sonar takılı değilken) | blokB § 2.5 |
| 11 | Sonar VCC ↔ GND | sürekli ötmez | [Ç] |

## 5. Tuzaklar
SV3 artı–eksi · G16’yı bara 1’e takmak · F6 yerine F5 (acil stop kolu) · IN+ ile IN− pedi · G22’yi IN1’e takmak (mantar bilgisi bozulur) · P03’te K4 yerine K5 (sol kol) · servo kablosunu üç telle takmak (V+ üç XL4016’yı birleştirir) · sağ / sol sonar · Echo ile Trig · Echo’yu bölücü çıkışına takmak (ESP32 5 V görür) · aynalı pin sırası.
