# Blok 1: iskelet ve alt plaka modelleri (MODEL ajanı, 23.12.2026)

Kaynaklı cevaplar: `referans/iskelet.md`. Ölçüler: `src/duzeltme-iskelet.js` (her satırda kaynağı). Sınama: `node sinama/modeller-iskelet.mjs` → 217 geçti, 0 kaldı (≈ 9 sn).
Var olan kaynak dosyaların hiçbiri değişmedi. Modeller sayfaya bağlanmadı; `mantik.mjs` ve `uret.mjs` koşulmadı.

## Modeller (`src/modeller/`, birim mm, `yap()` → `{ grup, uclar, oynar }`)
| Dosya | Çağrı | Uçlar | Oynar | Üçgen |
|---|---|---|---|---|
| profil | `yap({ boy })`, eksen Z, ortalı | `uc+ uc- kanal:x+ x- y+ y-` | | 1022 |
| gizli-kose | `yap({ vidali, sik })`; kısa ayak +X (ara ray), uzun ayak +Z (uzun ray) | `kisa uzun vidaKisa vidaUzun` | `sik('vidaKisa' ya da 'vidaUzun', 0…1)` | 1050 |
| setvida | `yap({ d, boy, uc: 'duz' ya da 'cukur' })` | `uc alyan` | | 303 |
| t-somun | `yap({ kilit })`; orijin dudağın altı, yüzden 5,9 içeride | `dis dudak` | `kilitle(0…1)`: saat yönünde 90° | 362 |
| genis-kose | `yap({ kavis })`; varsayılan düz yanlı (Doğuş) | `A B` | | 444 |
| burc | `yap()`; ısıl somun için `gomme()` | `alt ust`; `agiz` | | 216 |
| gonye / kalem | `yap()` / `yap({ kapakli })`, `onIsareti()` | `ic dis lama sapka` / `uc`, `orta` | "ÖN" yazısında `ciz(0…1)` | 504 / 868 |
| serit-metre | `yap({ acik })` | `sifir govde` | `uzat(mm)` | 3722 |
| su-terazisi | `yap()` | `taban yatay dikey` | `egim(derece, 'yatay' ya da 'dikey')` | 4920 |

- Çok sayıda parça için `ornekle(kalipVer(), matrisler)` (`ornek.js`): 22 T-somun 4 çizim çağrısı.
- **M6 cıvata ve pul için yeni dosya yok:** `civata(M6, boy)`, `pul(M6)`; `M6` `duzeltme-iskelet.js`'te. Pulsuz: `.pul.visible = false`.
- **Alyan 4 ve 5 için yapılacak iş:** `duzeltme.js` ALYAN tablosunda yoklar. `ALYAN_EK` satırları oraya eklenmeli, yoksa `alyan(5)` çalışmaz.
- Akü takozu yazılmadı: CAD ağı yeterli (1.532 üçgen).

## Bakınca bulunup düzeltilenler
Ölçü sınaması geçtiği hâlde görüntüde üç kusur vardı: gizli köşenin flanşları ters yüzlüydü (delik gibi), T-somunun deliği içeriden kapalıydı, dişler çizilmiyordu. Metrenin altında da ters yazı görünecekti. Hepsi düzeldi; sınamaya yüz yönü ve ışın denetimi eklendi. Gizli köşe, T-somun, profil, burç ve geniş köşe satıcı görselleriyle kıyaslandı.

## CAD ve satın alma listesiyle çelişkiler
1. **Gizli köşenin deliği M8, listede 16 × M6×10 set vida var: uymaz.** Alyan 3 değil 4. Vida boyu kaynaklarda yok, ürünle gelip gelmediği belirsiz.
2. **Gizli köşe 45'lik profil için; 40'lığa girmesi belirsiz,** üretici "mukavemet gerektirmeyen" iş için diyor. Önce bir taneyle denenmeli. Ayaklar 27 ve 40,5 (CAD 26 + 26).
3. **Kanala yalnız uçtan girer: sıra tuzağı kalır.** Köşeler önce uzun raya sürülürse ara rayların sırası serbesttir.
4. **Geniş köşenin deliği 9 mm (CAD 6,6): pul şart.** Ayak ≈ 7 ±1 (CAD 4,5): M6×16 yalnız 4,5 mm diş verir, M6×20 8,5 mm.
5. T-somun ağızdan ve sonradan takılır; eski rehberdeki "önce yerleştir" bu somun için yanlış.
6. Profil: dudak 5,9 (CAD 4,3), taban 12,95 (CAD 11,8), 1,65 kg/m (CAD 1,99). Listede direk 1.185,5, CAD'de 1115,5.

## Tahminler ve yapılmayanlar
- Tahmin: set vida boyu 10, geniş köşenin kaması 9,8 × 1,2, burç ağzı 5,5, tırtıl yüksekliği, gizli köşenin arka kırığı, somunun alt köşe yarıçapı, alet boyları.
- Gönye direk–ara ray iç köşesine giremez (geniş köşe orada). Diklik için terazinin dikey tüpü ya da köşe takılmadan ölçüm önerilir.
- Gerçek parça ölçülmedi. Modeller asıl sahnenin ışığında ve kare hızıyla denenmedi.
