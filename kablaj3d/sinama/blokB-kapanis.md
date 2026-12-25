# Blok B kapanışı (ders 5–7): düzeltme ve sınama raporu

25 Aralık 2026. Aday: `sinama/blokB-aday/blokB.html` (yedi ders birlikte), md5 `edaf9ba70899c757e389546db1e62cb6`. Canlı `index.html` değişmedi (`ee1b8fd3…`). Commit yok.

## Düzeltilen
| Kusur | Çözüm | Dosya |
| --- | --- | --- |
| `esp-tak` adayların adı cevabı söylüyordu | “Birinci duruş” / “İkinci duruş”; üstüne gelince çıkan ad da yalnız “ESP32” | `elektronik-kati.js` |
| “IS: TAKMA” etiketi kenarda “TAKMA”, “IS: TA” diye kesiliyordu; `vcc`'den başka sekiz adımda da | Yazı ders 3'teki gibi “IS · BEKLE”, kesilse de ters anlam vermez. `vcc` ve `esp-tak` kamerası yazıyı dört boyda kadraj dışına alıyor | `elektronik-kati.js` |
| Bir adıma doğrudan geçince (kayıttan devam) IS etiketi bandın üstünde değil, sahne dışında duruyordu | Etiket, teller yerine geçtikten sonra konuyor | `kaliplar/dunya-kat.js` |
| Ders 3–4'te ret sözü halkaya biniyordu | `mesajYer` ders 3'ten başlıyor, eski soluklaşma yolu kaldırıldı | `arayuz.js`, `stil.css` |

Karar adımlarındaki 8 saniyelik ipucuna dokunulmadı.

## Sınamalar (aksi yazmıyorsa bu adayda)
| Denetim | Sonuç |
| --- | --- |
| `mantik` / `ariza` / `harita` / `kalip` | 25189 / 0 · yeni kaçan yok · 817 / 0 · 399 / 0 |
| `bozma` 281– (ders 7; ikisi yeni: aday adı, etiket yazısı) | 50 / 50 yakalandı |
| Gerçek fare, 1280×720: ders 2, 3, 4, 7 | 108, 91, 92, 41 hareket; takılan 0 |
| `kirpik`, `etiket`, `gor4`, `ortu`, `alet-ekran`, ders 7 adım 10–29, dört boy | 0 |
| `piksel`, ders 7 adım 10–29, 1280×720 | 34 tutma, 17 iğne, görünmeyen 0 |
| `soz-halka`, ders 3, 1280×720 | 779 söz (37 adımın hepsi), halkaya binen 0 |
| `soz-halka`, ders 4, 1280×720 | 392 söz, halkaya binen 0 |
| Karşılaştırma: eski aday `81199aab…`, ders 3 adım 4–11 ve 16–19, ders 4 adım 0–14 | 184 söz, halkaya binen 24; yeni adayda aynı adımlarda 0 |
| Konsol ve sayfa hatası | 0 |

## Denenmeyen
- Gerçek kart ve öğrenci eli.
- Ders 7'nin 0–9. adımlarının görünürlük takımı ile klavye ve acemi turları bu adayda yinelenmedi (`81199aab…`'da temizdi).
- Ders 1, 5, 6 fare turu ve `bozma` 0–281 bu adayda yinelenmedi (önceki adaylarda temizdi). Ortak dosyalardan yalnız `arayuz.js` ile `stil.css` değişti.
- `soz-halka` yalnız 1280×720.

## Bilinen
- IS etiketi `v1-vida`, `sag-kol`, `sol-kol` ve bazı ölçüm adımlarında hâlâ kısmen kadrajda; yeni yazıyla yanlış anlaşılmıyor.
- Ders 3–4'te söz bazen kartın üst yarısını birkaç saniye örter; halka ve hedef açıkta kalır.

## Canlıya alma (25.12.2026)
Dayanak: Ahmet'in sözü, Yönetim aktardı: “Kablaj B: denedim, ders 5, 6, 7'yi ana rehbere al”.

| Denetim | Sonuç |
| --- | --- |
| Aday ile bugünkü `src`'den üretim | aynı: `edaf9ba70899c757e389546db1e62cb6` |
| Eski canlının yedeği | `kablaj3d/yedek-blokB-oncesi/index.html`, `ee1b8fd345d37bcd7eaefc65cbbe2c9a` (commit'te yok) |
| Yeni canlı `kablaj3d/index.html` | `edaf9ba70899c757e389546db1e62cb6` |
| Seçim ekranı, `file://`, sessiz başsız Edge, 1280×720 | yedi ders; hepsi kendi düğmesiyle açıldı |
| Ders 1–4'ün eski kaydı | eski canlıda bırakılan kayıtlar (ders 1 bitmiş, 2–4 yarıda) yeni sayfada aynı adımda sürüyor, metinleri değişmedi |
| Konsol ve sayfa hatası | 0 |

Sınama: `sinama/canliya-alma.mjs`, 48 / 0. Dersler bu denemede baştan sona oynanmadı; o denemeler yukarıda, aynı dosyada yapıldı.
Geri dönmek için yedeği `index.html` üstüne kopyala. Eski sürümde ders 5–7 görünmez, kayıtları silinmez.
