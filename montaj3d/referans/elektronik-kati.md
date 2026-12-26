# Montaj 7: elektronik katı ve sonarlar
25.12.2026. Kayıttaki adımlar: B6a (mekanik yanı), B6, B7. Güven: C CAD, K kayıt, S satıcı, H hesap. Kablo işi yok (kablaj 7, 11).

## Kat ve kartlar (C)
270 × 226 × 5 mm kontrplak, z 24,25…250. Ortada kablo geçidi (x ±60, z 150–175).
| Kart | Yer (x; z) | Delik (x × z) | Yön |
|---|---|---|---|
| Arayüz kartı | −90,5; 80 | 65 × 45 | klemensler solda |
| ESP32 taşıyıcısı | 80; 75 | 65 × 45 | USB sağda |
| Dağıtım A (sağ kol) | 72; 205 | 65 × 45 | klemens solda, servo çıkışları önde |
| Dağıtım B (sol kol) | −72; 205 | 65 × 45 | aynı |
| PCA9685 | 83; 125 | 55,9 × 19,1 | kanal sırası önde |
| BNO055 | 0; 60 | 20 × 12 | X oku öne |

- Yönlerin kaynağı kablaj 7 (`kablaj3d/src/dersler/elektronik-kati.js`): kartlar orada böyle duruyor, teller ona göre. **Çelişki:** B6a "servo dağıtım çıkışları direğe bakar" diyor; kablaj 7 çıkışları öne koyuyor. Simülasyon kablaj 7'ye uyar.
- **Tuzak:** her kartın delikleri simetrik, yarım tur dönmüş de vidalanır. Dört büyük kartın deliği aynı: birbirinin yerine de girer.
- ESP32 ters takılırsa USB kablosu içeriden girer; pin sıraları yer değiştirir, 5 V yanlış pine gelir (K).
- BNO055'in X oku öne bakmazsa robot öne düştüğünü arkaya düşme sanır (H).
- BNO055 muadilinde vida deliği yok (S): küçük bir plakete lehimlenir. Plaketin **iki** deliği var, arkadaki iki burç yalnız destek; iki M2,5×5 artar.

## Burçlar (K, C, H)
16 naylon M3×8 (alt M3×8, üst M3×6), 8 pirinç M2,5×8 (alt M2,5×8, üst M2,5×5). Alyan 2,5 ve 2.
- Üst ve alt vida boyunun yeri değişmez: M3 için montaj 6'daki hesap. M2,5: alttan 3, üstten 3,4 mm; 8 mm burçta 1,6 mm pay.
- **Uyuşmazlık:** `maliyet.json`'daki M2,5 distans **6 mm plastik**. 3 + 3,4 = 6,4: vidalar ortada çarpışır. 8 mm alınmalı ya da alttaki vida M2,5×6 olmalı. Kayıt değişmedi.
- M2,5 ile M3 delikleri 2,9 ve 3,4 mm: M3 vida küçük deliğe girmez.

## Katın inişi (C, H)
- Direğin önünden düz iner, ön dört burca (x ±115, z 40 ve 230). 4 × M5×12 + pul, alyan 4.
- **Çentik:** arka kenarda, önden bakınca solda 1,5 mm (x −135…−60,75). Kat inerken güç katındaki ön şarj kartının iki ön burcunun yanından geçer: en küçük boşluk burçlara **1,07 mm**, güç katının kenarına **0,5 mm**; düz inişle ölçüldü; eğik iniş ölçülmedi (K `F10s-K53-olcum.json`). İki kat da burçların üstünde, kat arası 0,5 mm.
- Kat ters konursa: delikler 4 mm kaçar (burçlar z 40 / 230, katın ortası 137), oturmaz (H).
- Altında: sürücü kartları. 28 mm yükseltilince üstleri 143,5; katın altından sarkan M3 başları 172,7. **Arada 29 mm** kalır (H). Etek braketi başlarına 28 mm.
- Geniş pul katı 1,2 mm kaldırır: iki kat birlikte yükselir, aralarındaki 0,5 mm değişmez. Pullar yalnız bir yanda konursa kat eğilir.
- Kayışın 0,8 mm'si bu katı etkilemez: akü arkada.

## Sonarlar (C, K, S)
3 × HC-SR04 (45 × 20 × 15, 4 pin). Ön ara rayın ön yüzüne, y 110,5; ortaları x −79,4 / 0 / +79,4. Kart tutucunun raylarına **yandan** sürülür (kanal 1,8 mm). **CAD'deki hâliyle yandan girmiyor:** dört pin alt kenardan öne çıkıyor (z 254,6–257,1; y 92,5–100) ve tutucunun alt rayına çarpıyor (hesap: sinama/dunya-bolum.mjs, 25 adımın 13'ü). Simülasyonda alt rayın giriş yarısı kesik çizildi ve ekranda "bizim önerimiz" diye yazıldı. CAD değişmedi; karar Ahmet'in.
- **Pin sırası aşağı:** tutucunun alt rayı ortada kesik (x ±6,5), pinler oradan çıkar (C `taban_parcalar.sonar_tutucu`). Kart ters sürülürse pinler üst raya çarpar, girmez. Kayıttaki "pin blokları içe baksın" sözü CAD'de aşağı; kabloları kablajda takılır.
- **Sol ve sağ tutucu birbirinin aynası** (C: iki ağ x'te ayna). Kayıt "aynı parçadan 2" diyor: baskıda biri aynalanmalı. Vida kulağı **içte** (x ±48). Yanlış yana konursa kulak dışta kalır (x ±110), ray ±95'te biter: vidanın tutunacağı kanal yok.
- 4 × M6×14 ISO 7380 + T-somun, alyan 4 (yanlarda 1, ortada 2). Tutucu 3 mm: cıvata kanala 11 mm girer, tabana 2 mm kalır (H).
- Tek vidalı tutucu döner: sıkarken yatay tut. Yüzler dışa ve yere paralel (K). Görüş ≈ 15° (S); etek delikleri bu hizaya açılır.

## Parça gelince bak
Bütün kart delikleri, HC-SR04'ün kart kalınlığı ve boyu, M2,5 distans, ESP32'nin pin sayısı.
