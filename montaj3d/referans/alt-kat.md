# Montaj 5: alt kat (kartlar, akü, kat burçları, etek braketleri)
25.12.2026. Kayıttaki adımlar: B3 (yalnız mekanik yanı), B4, C0. Güven harfleri `tahrik-diger.md` ile aynı.
Kablo işi yok: B3'ün klemens bağlantıları kablaj 1–4'tür.

## Kartlar (C, K)
Burçlar 2. bölümde takılı (8 mm naylon, kart altı y 102,5). 20 × M3×6 üstten, alyan 2,5. Naylon ezilir: dayanınca dur.
| Kart | Yer | Delikler (x × z) | Yön |
|---|---|---|---|
| Sağ motor sürücü | önde sağ, x 42,5–92,5, z 140–190 | 42 × 42 | vidalı klemens öne |
| Sol motor sürücü | önde sol | 42 × 42 | vidalı klemens öne |
| Dönüştürücü A (6 V, sağ kol) | önde ortada, x ±32,5 | 58 × 26 | girişi solda, çıkışı sağda |
| Dönüştürücü B (6 V, sol kol) | arkada sol, z 51,5–98,5 | 58 × 26 | aynı |
| Dönüştürücü ÇEVRE (5 V) | arkada sağ | 58 × 26 | aynı |

Yönün kaynağı kablaj dersleri (`kablaj3d/src/dersler/arka-sag.js`, `donusturucu.js`): kartlar orada döndürülmeden duruyor, klemensler ona göre bağlanıyor.
- **Tuzak 1:** üç dönüştürücü aynı kart, farklı ayarlı. B'nin yerine ÇEVRE konursa kol servosu 5 V alır; ÇEVRE'nin yerine 6 V'luk konursa ESP32'nin beslemesi fazla gelir. Etiketi kablaj 5'te yapıştırıldı.
- **Tuzak 2:** delikler simetrik. Sürücü kartı dört yönde, dönüştürücü iki yönde de vidalanır. Doğrusu biri.
- Alyan: kartın yanındaki uzun ray (iç yüzü x ±95, tepesi y 134,5) ve kartın soğutucusu kısa kolla döndürmeyi keser; üretimde hesaplanır (`alt-kat-veri.js`).

## Akü (S, C)
Victron SuperPack 12,8 V 20 Ah: 181 × 167 × 77 mm, 3,0 kg, M5 kutuplar. Yeri x ±90,5, z −205…−38, tabanı plakada. Kutuplar **öne** (takoza). Önü takozla 0,5 mm aralık.
- Ray ile akü arası 4,5 mm, 77 mm derin: parmak girmez. **Kayış aküden önce** yuvalardan geçirilir.
- Kayış: yuvalar x ±92,5, z −140 ve −80. Çevre ≈ 536 mm (H: 2 × 185 + 2 × 83). Alınan kayış 20 × 400 mm, 4 adet (`maliyet.json`): **tek kayış yetmez, ikişer ikişer uç uca eklenir**. CAD'deki 25 mm tahmindi.
- Kayış plakanın altından geçer (y 90): altta motor kablosu varsa ezilir, kontrol et. Tokası yanda ya da üstte, plaka altında değil.
- Aküyü bu bölümde **bağlama**: ucu (XT60) ayrık, kutuplar bantlı (K). İki kutba aynı anda metal değerse kıvılcım ve yanık olur.

## Kat burçları (K, C)
8 × M5×40 dişi-dişi burç (anahtar ağzı 8), 8 × M5×16 set vida, 8 × M5 T-somun (kanal 10). Yer: uzun ray üst kanalı x ±115, z ±40, ±230.
- **Bulgu (H):** burcun köşeden köşeye boyu 9,24 mm, kanal ağzı 10,2 mm. Burç rayın yüzüne **oturmaz, kanala batar**. M5 DIN 125 pul (Ø10) da düşer. Simülasyonda araya geniş pul konur: DIN 9021 M5, Ø15 × 1,2 mm ([Würth](https://eshop.wuerth.ee/Washer-with-large-outside-diameter-DIN-9021-with-large-outside-diameter-A2-stainless-steel-plain-WSH-DIN9021-A2-140HV-D53/04195.sku/en/US/EUR)). Kayıtta ve alım listesinde yok; 8 tane alınmalı. Kat 1,2 mm yükselir, sekizi de aynı.
- Burç Türkiye'de bulunamadı (`maliyet.json`). Yerine M5 uzatma somunu olabilir: **parça gelince bak**, boyu ve anahtar ağzı değişir.
- Saplama (H): 16 mm; T-somunun içinden geçip burca 4,7–7 mm girer. Set vida somunun altından taşarsa kanalın dibine dayanır ve burcu itiyormuş gibi gevşetir: önce burca sonuna kadar, sonra somuna.
- Dikliği gözle, boyu metreyle bakılır: kat dört yandan sekiz burca basar, biri kısa kalırsa plaka esner.

## Etek braketleri (K, C)
6 × L, 2 mm alüminyum. Uzun ray üst kanalı, z −105 / 0 / +105, ayakları **dışa** (x 252'ye) bakar. 6 × M6×14 + pul + M6 T-somun, alyan 5. Ucundaki M3 perçin somun tezgâhta çakılmış gelir.
- **Kattan önce:** kat gelince M6 başının üstünde 30 mm kalır (K).
- Kat burçları z ±40 ve ±230'da: braketlerle (±15 mm en) çakışmaz (H).

## Bırakınca yerinde durur mu
Robot tekerleri üstünde, plaka yatay: kart burçların üstünde, akü plakada, braket rayda durur. T-somun üst kanalda yatay: konduğu yerde kalır. Kat burcu tek saplamayla dik durur ama elle sıkılmadan sallanır.
Robotun kendisi: tekerler serbest döner, robot **kayar**. Tekerlere takoz koy.

## Parça gelince bak
Kartların delik aralığı ve klemens yönü, akünün kutup tarafı, kayışın gerçek boyu, burcun boyu ve ağzı, M5 T-somunun ölçüsü.
