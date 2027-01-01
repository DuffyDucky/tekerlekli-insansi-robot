# Blok H (kablaj 17 “İlk enerji”) gerçekler dosyası

01.01.2027. `sinama/mantik-ders17.mjs` ile `sinama/ariza17.mjs`'in elle yazılmış beklentileri bu dosyadan gelir; ders verisi ayrı yoldan, `uret-blokh.mjs` ile kayıttan gelir. İkisi uyuşmazsa sınama kalır.
Gerekçe ve iş sırası: `blokH-taslak.md`. Yazılımdan beklenen: `blokH-yazilim-ihtiyaci.md`. **Robotta hiçbir şey ölçülmedi.**

İşaret: **[K]** kayıtta (dosya ve satır) · **[H]** kayıttan hesap · **[Ö]** öneri, denenmedi · **[T]** tahmin.
sira = `kablaj/kaynak/sira.json` · elektrik = `planlama/adim3/elektrik.md`.

## 1. Bu derste takılan tel uçları

| Kablo | Damar | Nereden | Nereye | Kesit |
|---|---|---|---|---|
| G18 | + | sigorta kutusu F4 çıkışı | ÇEVRE kartı IN+ (ders 4'te takıldı) | 18 AWG [K] |
| G19 | + | ÇEVRE OUT+, 2 A yuva (ders 4) | arayüz kartı 5 V | 16 AWG [K] |
| G19 | − | ÇEVRE OUT− (ders 4) | arayüz kartı GND | 16 AWG [K] |
| SV1 | V+, GND | A dönüştürücüsü (ders 4) | dağıtım kartı A | 16 AWG [K] |
| SV2 | V+, GND | B dönüştürücüsü (ders 4) | dağıtım kartı B | 16 AWG [K] |

Kayıttaki 73 kablonun 350 ucu `sinama/uc-kapsam.mjs` ile sayılır: ders 17'den sonra açık uç yok, istisnalar o dosyada adıyla durur.

## 2. Sigortalar

| Yuva | Değer | Ne zaman |
|---|---|---|
| Ana | 30 A [K] | 4. iş, robot ölü |
| F4, F5 | 5 A, 2 A [K] | 4. iş |
| G19 | 2 A [K: sira 1576] | 6. iş, ÇEVRE 4,90–5,10 V ölçüldükten sonra |
| F1, G22 | 20 A, 2 A [K] | 9. iş |
| A, B, C hattı | 7,5 A, 7,5 A, 5 A [K: elektrik 552–553] | 11. iş, tek tek; 12. işte geri çıkar [Ö] |
| F2, F3, F6, şarj | boş | bu derste takılmaz |

## 3. Sınırlar

| Ölçüm | Sınır | Dayanak |
|---|---|---|
| Şase ile her hat, 2000k | ekranda yalnız solda 1 | [Ö]: en az 1 MΩ isteyen kuraldan sıkı |
| Akü ölçümü üst direnci | 95–105 kΩ | [K: sira 594] |
| Akü ölçümü alt direnci | 14–19 kΩ | [H]: 18 kΩ, ona paralel yollar aşağı çekebilir |
| Ön şarj direnci, 200 Ω | 5–7 Ω | 5,6 Ω [K: elektrik 446], bant [Ö] |
| K1 diyodu | 400–800, tersi 1 | ders 9 |
| Kaynak | 13,0 V; 1 A, 9. işten sonra 3 A | 0,5–1 A [K], 3 A [Ö]: ön şarj 13 ÷ 5,6 ≈ 2,3 A [H] |
| arm'sız akım | en çok 0,3 A | [Ö] |
| arm'dan 2 s sonra akım | en çok 1 A | [Ö] |
| ÇEVRE çıkışı | 4,90–5,10 V | [K: sira 1576] |
| ESP32 VIN, 3V3 | 4,4–4,9 V; 3,2–3,4 V | [H]; [Ö] |
| Akü bölücüsü, 13,0 V'ta | 13 × 18 / (R + 18) ± 0,05 V; R = 100 kΩ'da 1,93–2,03 V | [K: sira 1596], R 4. işte okunur [H] |
| Bırakılmış bobin | en çok 0,12 V | [K: sira 1614] |
| Çekili sürücü, K1− ile Y3 | en çok 0,3 V | [K: sira 1614] |
| Bara, mantardan sonra | 2 V altına inene kadar beklenir; ≈ 15 s, LED yüzünden uzayabilir [H]. 10 V üstünde kalırsa röle yapışık [Ö] | [K: sira 2099] |
| Servo kartları | 5,95–6,05 V | [K] |
| Akü | 12,8–14,4 V | [K: sira 1632] |
| Bara, ses kademesinden sonra boşaltılınca | en çok 0,1 V; 1 kΩ, 10 s | [Ö] |
| Aküyle arm'dan sonra A3 | akünün en çok 0,5 V altı | [Ö] |

## 4. Akü 12,8 V altındaysa (12. işin “tutmazsa” dalı)

Robottan ayrı şarj [Ö]. Alet IMAX B6, en çok 50 W, 14,4 V'ta ≈ 3,4 A [K: elektrik 418]. Araya 7,5 A mini sigorta [K: elektrik 372]. Program LiFePO4, 4 hücre; 14,4 V'ta durur; 0–45 °C.

## 5. Ölçü modelinin kabulleri (`kaliplar/sistem-olcer.js`)

Yalnız alıştırma modundaki örnek sayılar bunlardan çıkar; robot modunda ekranda sayı yoktur.
ESP32'nin 5 V'tan çektiği 0,09 A [T] · yüksüz dönüştürücü 10 mA [T] · rölenin çekme gerilimi 8 V [T] · baranın boşalma süresi 6,6 s (2 mF × 3,3 kΩ) [T] · 1N5819 düşümü 0,28 V + 0,6 Ω [T] · dönüştürücü verimi 0,85 [T].

## 6. Tek arıza sınaması

Soru: hangi tek hata hiçbir satırda görünmeden aküye kadar gelir? 165 tek arızadan 156'sı aküden önce yakalanıyor. Kalan dokuzu gerekçesiyle `ariza17.mjs`'in NEDEN listesinde:

| Arıza | Neden kaçıyor |
|---|---|
| G17'nin ya da G20'nin artısı kopuk; F3 ya da F6 çıkışı eksiye değiyor | Hat bu derste ölü, sigortası boş. Açılacağı derste ölçülür |
| G18, G19, G22, A06 eksilerinden biri kopuk | Eksi öbür eksi tellerden dolaşır. Yalnız çekerek bulunur (1. iş); tek başına zararsız |
| F4 ile F5 çıkışı birbirine değiyor | İkisi de sigortalı; mantar yine kesiyor |

Model bir hesaptır: modele yazılmamış arızayı görmez, aynı anda iki arızayı denemez. Yüksüz sıkı görünen gevşek pabuç da burada yoktur; ders 18'e yazıldı.
