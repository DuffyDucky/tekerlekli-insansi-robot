# Montaj 0: hazırlık (baskılar, ısıl gömme somun, ayırma)
25.12.2026. Kayıttaki adım: 0. Güven: C CAD, K kayıt, S satıcı ya da web, H hesap.

## Isıl gömme somun
| Konu | Değer | Kaynak |
|---|---|---|
| M3 somun | dış Ø4,6, boy 5,7 mm | C `arayuz.INSERT`; ruthex M3×5,7 |
| M3 deliği | CAD Ø4,0; 3,9–4,1 denenecek | K kupon C; [QIDI](https://qidi3d.com/blogs/guides/heat-set-inserts-3d-prints) 4,0 (4,0–4,3 dene) |
| M5 deliği | CAD Ø6,4, tahmin; kuponda 6,6–6,8 de var | K |
| Delik derinliği | somun boyu + 1 mm (M3: 6,7) | QIDI; [CNC Kitchen](https://cnckitchen.com/blog/tipps-amp-tricks-fr-gewindeeinstze-im-3d-druck-3awey) aynı payı verir |
| Havya, PETG | **245 °C** | CNC Kitchen |
| Aynı iş, kural | baskı sıcaklığı + 10–20 °C, numunede dene | QIDI; [Prusa](https://www.prusa3d.com/product/heat-set-inserts-m3-standard-100-pcs/) +10 (–20) |
| Basma derinliği | havyayla yaklaşık **%90**, kalanı düz metalle, yüzle aynı hizaya; birkaç saniye tut | CNC Kitchen |

- Neden %90: havya geri çekilirken sıcak somun da geri gelir. Düz metal hem iter hem soğutur.
- İnce (kılavuz) uç önce girer. Eğri giren somun hafif ısıtılıp düzeltilir, soğukken zorlanmaz (QIDI).
- Vidadan önce tamamen soğusun. Sıcak pirinç deriyi yakar, havya ucu daha çok: ikisine de değme; uç soğukken takılır; ortam havalansın (QIDI).
- Somun iyi bastıysa: düz durur, vida elle girer, sıkınca **dönmez** (K, kupon C'nin ölçütü).
- PETG-CF ayrı denenir: kayıtta sıcaklığı yok, kuponu ayrı.
- Sayı: kayıt 168 M3 (`maliyet.json`, pay dahil), 6 M5. "Yaklaşık" yazılır. Türkiye'deki satıcının seçenekleri dış Ø4 ve Ø5 (`raporlar/kaynaklar/05-fiyat-arastirmasi.md`), ikisi de 4,6 değil: **somun gelince ölç, delik kuponla seçilir**; baskıdan önce.
- Bu bölümde basılanlar: kuponda bir, iki bara tutucusunda dört (C: yıldız x ±60, anahtarlı x ±47,5; alt yüzden, altıgen ceplerle aynı yüz). Montaj 6 bunları hazır bulur.

## Baskılar
- 72 parça (K `baski-listesi.md`), PETG ve PETG-CF; 13'ü destekli.
- Örnek parça **omuz göbeği**: PETG-CF, destek 5,9 g, x = 150 yüzü tablada (`baski-analiz.json`). Desteğin çoğu flanşın altında, göbeğin çevresinde 13 mm yüksek bir halka. Simülasyonda parça ters durur (göbek yukarıda), halka yukarı çekilir. İkinci bölgesi (dişin ve çatal yarığının içi) çizilmez.
- Sağ ve sol göbek **ayna** (C, ağ eşleşmesi: ayna 1,00, dönüş en çok 0,06). Tabladan alınca ayırt etmek zor: üstüne "SOL" yazılır (K). Aynı durumda: S1 tamburu, dirsek çatalı, el, sonar tutucusu.
- **Omuz yuvası, rulman kapağı, kol çatalı ve bilek flanşının sağı ile solu aynı parçadır** (dönünce ya da olduğu gibi tutar): onlara işaret gerekmez. Kayıt bunu ayırmıyor.
- Destek penseyle çekilir; kalan kırıntı rulman ve vida yuvasında parçayı eğri oturtur.

## Profil, plaka, ayırma
- Profiller: 2 × 500, 3 × 190, direk 1115,5, travers 200 mm. Ucu dik ve çapaksız olmalı: gizli köşe eğri kesimi kapatmaz.
- Alt plaka 3 mm alüminyum, iki kontrplak kat 5 mm; delikler kumpasla.
- Bağlantı elemanları adım başına bir kutu (K). Karışması kolay olanlar: M4×16 ile M6×16; M3×6 ile M3×8 (0,5–2 mm farkla biri kısa kalır, biri dibe dayanır).
- Alet: alyan 2 / 2,5 / 3 / 4 / 5 (5'liğin uzunu ≥ 150), PH0, PH1, 5,5 ve 7 mm anahtar, lokma, havya, perçin somun pensesi (K).

## Bırakınca yerinde durur mu, el ve alet sığar mı
Kupon ve tutucu tezgâhta düz durur; somun soğukken deliğin ağzında kendi durur (kılavuz ucu girer). Havya elde ya da **altlığında**: tezgâha bırakılmaz.

## Parça gelince bak
Somunun dış çapı ve boyu; kupon C'de hangi delik; PETG-CF sıcaklığı; plaka delikleri.
- Deneme vidası M3×6: kupondaki delik 6,7 mm ve kör. M3×10 dibe dayanır, sıkılınca somunu söker (blok 5 teknik denetimi).
