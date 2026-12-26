# Montaj 6: güç katı (panel, bara, sigorta kutusu, röle, dört kart)
25.12.2026. Kayıttaki adımlar: B5a (mekanik yanı), B5. Güven: C CAD, K kayıt, S satıcı, H hesap.
**Bu bölümde akü bağlı değil ve bağlanmaz.** Kablo işi yok (kablaj 9, 10). Sigortalar takılmaz (K).

## Panel (C)
270 × 274 × 5 mm huş kontrplak, x ±135, z −250…23,75. Direk cebi x ±22, z −22'den öne açık. Akü kablosu yarıkları x ±40…±80, z −37…−23.
| Parça | Yer (x; z) | Bağlantı |
|---|---|---|
| Yıldız bara tutucusu (toprak, 5 saplama) | 0; −55, yarıkların hemen arkası | alttan 2 × M3×10 ISO 7380, x ±60 |
| Anahtarlı bara tutucusu (+, 4 saplama) | 0; −115, röle hizası | alttan 2 × M3×10, x ±47,5 |
| Sigorta kutusu | arkada ortada | 2 × M4×16 + pul üstten, naylon somun alttan |
| Röle + soket | −112; −135 | 1 × M4×16 + pul, naylon somun |
| Dönüştürücü C (6 V, kafa) | 97,5; 0 | 58 × 26 |
| Ön şarj kartı | −97,5; −1 | 65 × 45 (arka sağ delik 5 mm içeride) |
| Acil stop düğüm kartı | −118; −90 | 25 × 25 |
| Dağıtım kartı C | 112; −77 | 31 × 25 |

Kart burçları: 16 naylon M3×8; **alttan M3×8, üstten M3×6** (K, C).
- H: alttaki vida burca 3 mm, üstteki 4,4 mm girer: toplam 7,4, burç 8. Üste M3×8 konursa 6,4 + 3 = 9,4: ortada çarpışır, kart gevşek kalır. Alta M3×6 konursa 1 mm tutar.
- Ön şarj kartının dört deliği dikdörtgen değil (C): tek yönde oturur.
- Dönüştürücü C'nin yönü kayıtta yok. Simülasyonda IN solda, öbür üç kart gibi (öneri).
- Üstünde "C 6 V" yazmıyorsa takılmaz: kablaj 5'te ayarlanır.

## Bara saplamaları (K, C)
Yıldız 5, anahtarlı 4: M5×25 altıgen başlı (DIN 933), aralık 25 mm. Baş tutucunun altındaki altıgen cebe girer, panele değmez (0,3 mm). Üstte pul, yaylı pul, somun elle; pabuçlar kablajda araya girer.
- Sıra: saplamalar cebe (tutucu ters) → çevir → somunlar elle → panele → alttan vidalar. Panele konduktan sonra başlara ulaşılmaz.
- Baş **altıgen** olmalı: silindir başlı gelirse cepte döner (K). Cep dar çıkarsa ısıyla oturtulur.
- Tutucular karışmaz: biri 136 mm ve 5 delik, öbürü 111 mm ve 4 delik. Toprak önde, artı arkada.

## Ölçü farkları (CAD ve kayıt değişmedi)
- Sigorta kutusu: CAD zarfı 105 × 60 × 35, delik x ±47. Satıcı ürünü 115 × 53 × 41, kulak delikleri ≈ ±52 (fotoğraftan, `kablaj3d/src/modeller/sigorta-kutusu.js`). Simülasyon ±52,3. **Kutu gelince ölç, paneli ondan sonra kestir.**
- Kulak kalınlığı 5 mm ise M4×16 naylon somunun ucuna ancak gelir (H: 16 − 5 − 0,8 − 5 = 5,2; somun 5). O zaman M4×20.
- Röle (MAH-112-C-4) ve kablolu soketi `maliyet.json`'da var; soketin zarfı ve kulağı tahmin. Bombe başlı M3×10 (4) listede yok; M3×14 dibe dayanır, ısıl somunu söker.
- Röle K1 yalnız anahtarlı barayı keser (motorlar ve servolar). Akü, ana sigorta ve sigorta kutusu acil stopta da enerjili (`planlama/adim3/elektrik.md`).
- Akünün eksisi sağ yarıktan toprak barasına, artısı sol yarıktan ana sigortaya çıkar. Alttan gelen uçlar panel inmeden yarıklardan (14 mm) geçirilir; pabuç ve fişin sığması doğrulanmadı.
- Röle: Tek cıvatayla durduğundan döner: pul altına ve soketin kulağına bak.
- Ana sigorta yuvası ve göğüs ekranı regülatörünün bağlantısı kayıtta yok: bu bölümde takılmaz, gelince bakılır.

## Panelin robota inişi (H)
- Üstten inemez: direğin tepesinde travers var. **Arkadan** gelir, direk cebe girer (yanlarda 2 mm), sonra iner.
- Kat burçları geniş pulla 1,2 mm yüksek (montaj 5): panelin altı 175,7 mm.
- Panelin altından sarkanlar: M3 başları 3 mm, tutucu vidaları 1,7 mm, M4 uçları 7 mm.
- Akünün üstü 171,5; iki kat kayış 174,9. İtilirken M4 uçları kayışın üstünden geçer: panel burçlardan en az 10 mm yukarıda itilir.
- İnince: sigorta kutusunun somunları (z −213) akünün 4 mm arkasında; tutucu vidaları (z −55 ve −115) kayışların (z −80, −140) arasında, akünün 2,5 mm üstünde; öbür başlar akünün yanında ya da önünde. Kayışla panel arası 0,8 mm: üçüncü kat kayış ya da araya giren kablo paneli kaldırır.
- 4 × M5×12 + pul, alyan 4: x ±115, z −230 ve −40. Pul 1, panel 5: burca 6 mm girer. Alyanın kısa ucu üretimde hesaplanır.

## Bırakınca yerinde durur mu, el ve alet sığar mı
Burç, tutucu, kutu ve röle iki yüzden iş ister: panel **dik** tutulur, iki el iki yüzde. Kartlar yatık panelde takılır. Panel dört burçta kendi durur, cıvatasız kayar.

## Geniş pul, 28 mm sürücü ve 0,8 mm'nin etkisi
Kat 1,2 mm yükselir; güç katının üstündekiler de. Röle tepesi 225,7: ana anahtar (z −225…−175) ile yan yana değil. Üstündeki etek servis kapağının vidaları y 259’da: 33 mm var. Sürücüler (28 mm) bu katın altında değil. 0,8 mm kayış boşluğu bu katta kritik.

## Parça gelince bak
Sigorta kutusunun delikleri ve kulağı, röle soketi, saplama başı, bara cebi, üç küçük kartın delikleri (elde yapılıyor, ölçüleri tahmin).
