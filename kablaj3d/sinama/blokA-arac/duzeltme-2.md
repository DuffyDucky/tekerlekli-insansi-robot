# Blok A · düzeltme turu 2 (tarif)

Echo, 24.12 10:13. Aday: `df659d4f…` (scratchpad `blokA/cikti/d1.html`). Echo ders 3 ve 4'ü 1280×720'de fareyle baştan sona oynadı, ikisi de sona vardı. Bağımsız ikinci denetim bitti: `sinama/blokA-denetim-2.md` (0 kritik, 4 önemli, 9 küçük); aşağıya işlendi.

## Echo'nun bulguları

**E3 (önemli) · ders 3 `olc-tx2`, son ekran yanlış.** Ekranda "Ekran 1: 1 kΩ direnç yerinde, yeşil tel sağlam" yazıyor; hemen altında "1 görürsen yeşil tel kopuk" diyor. Doğrusu 1000.
- Neden: `src/dersler/sol-surucu.js:171` son iş `kir('arkaL:yesil', …, G.arka)` bk almadan çağrılmış. `dok` (`kaliplar/uretici.js:52`) bk yoksa öbür ucu null yapıyor; `ana.js:59` ölçümü iş bittikten sonraki durumla hesapladığı için siyah uç havada kalıyor.
- Düzeltme: bk olarak `{ ohm: [900, 1100] }` ver.
- Sınama açığı: `mantik-kalip.mjs` ölçümü işten ÖNCEKİ durumla hesaplıyor. Yeni denetim: `beklenen`i olan her adımda, bütün işler bittikten sonraki durumla `olc()` beklenene uymalı ve `{ekran}` yerine konan sözü de denetlenmeli. Bozma kaydı da ekle.

**E4 (önemli) · ders 3, motorun altından bakılan görünümde ölçü aleti görünmüyor.** Robotun altındaki ahşap takoz (`sahne.js:51`, z = −234) aletin önünde. Tarama sonucu (altı noktanın altısı da örtülü): `olc-ayri` iş 2, 3, 7, 8, 9, 10; `olc-n01` iş 1; `olc-sase` iş 3; `olc-tx2` iş 3. Son adımda "1000 dolayında bir sayı görmelisin" diyor ama okunacak ekran yok.
- Düzeltme: bu görünümlerde takozu gizle / solgunlaştır ya da aleti takozun önüne al (`aletYer`). Ders 1–2 görüntüsü değişmesin.
- Sınama açığı: `etiket` / `gor` / `piksel` denetimleri yalnız hedefe ve uca bakıyor. Yeni denetim: ölçüm işlerinde alet ekranının dört köşesi hiçbir opak nesnenin (takoz dahil) ve panelin arkasında kalmasın; dört boyda, ders 1–4.

## Bağımsız denetçinin bulguları (kanıt: `sinama/blokA-denetim-2.md`)

Önemli 1 = E3, önemli 2 = E4. Ek olarak:

**Ö3 · ders 4, G19'un yuvadan sonraki 5 V teli.** `olc-cikis`'te kırmızı uç zaten 5 V kırmızı telinin boştaki ucundayken siyah uç ÇEVRE IN+'a değsin, susmalı (öğrencide). Aynı tel ↔ A1, A OUT+, B OUT+ ve şase "biz ölçtük" satırı olsun. Kapanıştaki "yeniden ötmeli" denetimi en sonda kalsın. Arızalar `ariza.mjs`'e.

**Ö4 · öğrencide kalması gerekenler.**
- Ders 3 `olc-n01`: temsilci sarı yerine MAVİ (mavi ↔ ek 3V3'ün hattı), sarı kutuya geçsin. Ters 3V3 / GND'yi öğrenci yakalamalı.
- Ders 4: SV1 kırmızısı ↔ A OUT+ öğrencide kalsın (ötmeli). SV2, B kartı ve G15 kutuda kalabilir.

**Küçükler (yap):**
- k1: "biz ölçtük" satırları: ÇEVRE IN+ ↔ B OUT+, B OUT+ ↔ ÇEVRE OUT+, A OUT+ ↔ ÇEVRE OUT+, A1 ↔ ÇEVRE IN+. "Gözle bak" sözü üç kartı da ansın. Kutu uzayıp paneli taşırıyorsa satırları iki adıma böl, kaydırma çubuğu açma.
- k2: bitiş kartında G18 maddesine "önce A1 ile ötmediğini ölç".
- k3: `ariza.mjs:58` gerekçesi (VIN 5 V'tur; ek 3V3 ↔ VIN). Ders 3'e ek 3V3 ↔ VIN "biz ölçtük" satırı ucuzsa ekle.
- k4: "1000–1500 arası". k5: "öbür şase vidası".
- k6: dar pencerede (1254×627, 1366×650) küçük resmin yazısını "Geri al" örtmesin. 1280×720 ve üstünde ders 1–2'nin görüntüsü değişmesin.
- k7: `tak-b`, `tak-c`'de de kutup yazısını vidaya bağlayan çizgi. k8: `tanis-c`'de ÇEVRE adı okunsun.
- k9: BIRAK.

**Bilerek bırakılanlar:** ders 2'deki A2 (ders donuk); çatal pabuç çelişkisi (kayda dokunma, ders yasaklamayı sürdürsün; Ahmet'e sorulacak); haritanın 900×700 altı.

## Sınama (dar tut)

1. Yeni iki denetim (E3 son durum, E4 alet ekranı görünür) önce ESKİ adayda (`df659d4f…`) kırmızı vermeli, sonra yenide yeşil. E4 denetimi dört derste koşsun; ders 1–2'de bulgu çıkarsa yalnız yaz, dokunma.
2. mantik, kalip, harita, ariza, vitrin; bozma'nın yeni kayıtları + tam takım bir kez.
3. Ders 3 ve 4 için 1280×720'de birer fare turu + etiket / gor / ortu / piksel; öbür üç boyda yalnız değişen adımlar. Klavye, hızlı bırakma, 1870×861 tam tur yok (değişen adım dışında).
4. Ders 1–2 iş iş karşılaştırma. Ders 1–2 fare turu yok.
5. Hedefler sürsün: el hareketi ders 3 ≤ 45, ders 4 ≤ 40 (SV1 yüzünden 41 olursa kabul, yaz).

Çıktı: aday scratchpad `blokA/cikti/d2.html`, rapor `sinama/blokA-duzeltme-2.md` (kısa), günlüğe satır. Canlı `index.html`'e dokunma, commit yok.
