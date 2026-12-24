# Blok A · düzeltme turu 2

24.12.2026. Tarif: `blokA-arac/duzeltme-2.md`, kanıt: `blokA-denetim-2.md`.
Aday: scratchpad `blokA/cikti/d2.html`, md5 `ffc8b2fdb6827e1f24d592700427a53c` (önceki `df659d4f…`). Canlı `index.html` ve robot kayıtları değişmedi.

## Yapılanlar

| Madde | Durum | Ne değişti |
| --- | --- | --- |
| E3 | yapıldı | `olc-tx2` son işine beklenen değer verildi, ekranda “Ekran 1000” yazıyor |
| E4 | yapıldı | motorun altından bakılan görünümde yalnız arka tahta takoz gizleniyor (`takozsuz`) |
| Ö3 | yapıldı | öğrenci 5 V teli ↔ ÇEVRE IN+ ölçüyor; aynı tel ↔ A1, A OUT+, B OUT+, şase “biz ölçtük” satırı |
| Ö4 | yapıldı | ders 3: mavi ↔ ek 3V3 öğrencide, sarı kutuda. Ders 4: SV1 kırmızısı ↔ A OUT+ öğrencide |
| k1 | yapıldı | dört satır `olc-kisa` kutusunda, kaydırma çubuğu yok; “gözle bak” üç kartı anıyor |
| k2, k4, k5 | yapıldı | tarifteki sözler |
| k3 | yapıldı | gerekçe düzeltildi, ek 3V3 ↔ VIN satırı eklendi |
| k6 | yapıldı | yalnız 720 px'ten alçak ve 1100 px'ten geniş pencerede: robot resmi ve küçük resim kısaldı, yazı “Geri al”ın üstünde bitiyor. O boylarda ders 1–2'de de geçerli |
| k7 | yapıldı | dönüştürücüye tel takılan bütün adımlarda (A kartı dahil) çizgi var |
| k8 | yapıldı | ÇEVRE adını örten ikinci ders telleri `tanis-c`'de gizlendi. `tanis-a` aynı görünüm olduğu için orada da |
| k9 | bırakıldı | tarif gereği |

## Sayılar (önceki aday → bu aday)

| | Ders 3 | Ders 4 |
| --- | --- | --- |
| Adım | 37 → 37 | 33 → 33 |
| İş | 111 → 111 | 97 → 100 |
| Ayrı el hareketi | 44 → 44 (hedef ≤ 45) | 38 → 40 (hedef ≤ 40) |
| Dokunuş | 63 → 63 | 44 → 47 |
| “Biz ölçtük” satırı | 14 → 15 | 11 → 18 |
| Yakalanan arıza | 37 / 53 → 38 / 54 | 56 / 66 → 65 / 75 |

Arıza listesine 10 yeni arıza girdi (ders 3'e 1, ders 4'e 9).

## Yeni denetimler (önce kırmızı, sonra yeşil)

- **Son durum** (`mantik-kalip.mjs`): iş bitince ekranda kalan sayı ve söz beklenene uymalı. Eski kaynakta `olc-tx2` için 3 hata, yenide 0. Aynı hesap ders 1–2'de elle koşuldu, bulgu yok.
- **Alet ekranı** (`blokA-arac/alet-ekran.cjs`): ekranın dört köşesi açıkta olmalı. Eski adayda 1280×720'de ders 3'te 16 bulgu: `olc-ayri` 2–10, `olc-n01` 1, `olc-sase` 3–6, `olc-tx2` 3 (işin başı ve sonucu). Yenide dört boyda 0. Eski adayda ders 1, 2 ve 4'te örtülü ekran yoktu.
  - İlk sürümü ders 1 `olc-rx2` için yanlış alarm verdi: o adımda sonuç kartı açılmıyor. Betik düzeltildi, ders 1 iki boyda yeniden koştu.

## Sınama (hepsi `ffc8b2fd…` üzerinde)

| Sınama | Sonuç |
| --- | --- |
| mantik / kalip / harita | 18650 / 399 / 812 denetim, 0 hata |
| vitrin blok A / ders 2 | 1038 / 133 denetim, 0 hata |
| ariza | geçti, gerekçesiz kaçan yok |
| bozma | 205 bozmanın hepsi yakalandı (11'i yeni), temiz kopya geçti |
| Fare turu 1280×720, ders 3 ve 4 | sona vardı, olmayan iş 0, konsol hatası 0 |
| etiket / gor / ortu / piksel 1280×720, ders 3 ve 4 | 0 kusur; piksel istisnası eskisi gibi `olc-sase` 4–6 |
| etiket / gor / ortu 1366×650, 1254×627, 1870×861, değişen adımlar | 0 kusur |
| Alet ekranı, dört ders, dört boy | örtülü ekran 0. Ders 1–2 ve 1280×720'de ders 3–4 baştan sona, öbür üç boyda ders 3–4'ün değişen adımları |
| Ders 1–2 iş iş | 84 + 126 iş, önceki adayla fark 0 |
| Ders 1–2 yazı ve görüntü, 1280×720 | yazı farkı 0. Eski iki koşuya karşı görüntü farkı 1 / 2 (ders 1) ve 0 / 4 (ders 2) adım, en çok 3,0 / 255. Eski iki koşu birbirinden 1'er adım ayrılıyor |

Değişen adımlar: ders 3 no 12, 24–35; ders 4 no 0–1, 9–17, 28–30.

## Kalan açıklar

1. **5 V teli (yuvadan sonra) ↔ A IN+ ve B IN+ ölçülmüyor.** Tarifte yoktu, eklemedim. Kol yuvaları boş olduğu için A1 satırı da bunu göstermez; teller aynı açıklıktan geçiyor. Kol sigortası takılınca 12 V ESP32'ye gidebilir. İki “biz ölçtük” satırı el hareketi eklemeden kapatır. `ariza.mjs`'te AÇIK NOT diye duruyor.
2. Ölçülmeyenler: A1 ↔ ÇEVRE OUT+, A OUT+ ↔ B OUT+, komşu ince pinler, 12 V ↔ enkoder telleri (fiş dışında).
3. 1280×720'de küçük resmin yazı kutusu “Geri al”ın altına 3 px giriyor, yazı okunuyor. Ders 1–2 görüntüsü donuk olduğu için dokunulmadı.
4. Tarifin bıraktıkları: ders 2'deki A2, çatal pabuç çelişkisi (Ahmet'e sorulacak), haritanın 900×700 altı.
5. Denenmedi: gerçek kart, ölçü aleti, insan eli, ses. Klavye, hızlı bırakma ve 1870×861 tam tur bu yapıda koşmadı (tarif). Bağımsız göz bu turu görmedi.

## Ek (Echo, 24.12 12:08): kalan açık 1 kapandı
`olc-cikis` kutusuna iki "biz ölçtük" satırı eklendi: 5 V teli (G19) ↔ A kartı IN+ ve ↔ B kartı IN+. El hareketi değişmedi (40), satır 18 → 20.
Yeni aday `cikti/d3.html`, md5 `ee1b8fd345d37bcd7eaefc65cbbe2c9a`. mantik 18656 / 0, ariza ders 4 67 / 75, iki yeni bozma eklendi. Ders 1–2 iş iş aynı. 1254×627'de kutu sığıyor, kaydırma çubuğu yok (gözle). Tarayıcı takımı: `d3.txt`.
