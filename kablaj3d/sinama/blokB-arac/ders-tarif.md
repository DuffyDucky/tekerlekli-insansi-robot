# Blok B · ders yapım tarifi (ders 5, 6, 7; her dersi bir ajan, sırayla)

## Oku (bu sırayla)
`TASARIM.md` § 9, § 13, § 14 · `referans/blokB-gercekler.md` (kendi dersinin bölümü + § 5, 6) · `sinama/blokB-model.md` · `sinama/blokA-yapim.md`, `blokA-duzeltme-1.md`, `blokA-duzeltme-2.md`, `blokA-denetim-acemi.md` (aynı hataları baştan yapmamak için) · `src/dersler/kaliplar/*`, `src/dersler/donusturucu.js` + `-kural.js` (üslup örneği), `src/motor.js`, `src/devre.js`, `src/etkilesim.js`, `src/ana.js`, `uret.mjs`, `uret-bloka.mjs` · `sinama/blokA-arac/son-d3.sh`, `zincir.sh`, `kos.cjs`.

## İlkeler
- Kullanıcı robotu elleriyle kuracak bir öğrenci. Hissettirmek istediği: "ileri seviye simülasyon", adım adım gerçek kablolama; neyin ne olduğu karışmasın. Bir işte tek hareket, tek soru.
- Veriyle çağrılan kalıp varsa onu kullan; yeni hareket gerekiyorsa kalıba ekle, derse gömme. Var olan kalıbın ders 3–4'teki davranışı değişmez.
- **Ders 1–4 donuk.** Ortak dosyaya ekleme küçük ve geriye uyumlu olsun; `regres.mjs` ile kanıtla (önce `src/`'yi scratchpad `blokB/yedek-dersN/src`'ye kopyala).
- Doğru iş bir kez elle, tekrarı kısa. Yanlışı parça yakan seçim asla hızlandırılmaz. El hareketi hedefi § 14'te; aşarsan önce kısalt.
- Reddedilen her yanlışın sözü iki şey söyler: ne yaptın, ne olurdu. Uydurma sayı yok: sayılar BG'den.
- "Biz ölçtük" yalnız öğrencinin bir eşini yaptığı ölçüm için. Can alıcı ölçüm (kart yakan) öğrencide.
- Kayıt dosyaları salt okunur. `index.html`'e yazma: `LALE_CIKTI` ile scratchpad `blokB/cikti/`.
- Metin tam Türkçe karakterli; kısa cümle; uzun çizgi ve üç nokta yok; tahmin "tahmin", öneri "öneri".

## Bitirmeden
1. Yeni `sinama/mantik-dersN.mjs` (mantik.mjs'e bağlı), `bozma.mjs`'e yeni bozmalar (yön, değer, pin, sınır, güvenlik sözü), `ariza.mjs`'e BG'deki arızalar. Yeni denetim önce bozuk kopyada kırmızı görülür.
2. Tam takım: mantik, kalip, harita, ariza, üç vitrin, bozma (parça parça, `KOL=1`), regres; sonra tarayıcı: fare turu 1280×720 (baştan sona, yedek yola düşen iş 0), klavye, varır varmaz bırak + Geri al, etiket / gor / ortu / piksel / alet-ekran 1280×720'de; 1366×650, 1254×627, 1870×861'de etiket / gor / ortu / alet-ekran.
3. **Kendin de bak:** her adımın ekran görüntüsünü çek, en az aşama başına bir kare aç ve gözle değerlendir (tıkanan görüş, okunmayan yazı, boşta duran parça, içinden geçen tel). Otomatik denetimin görmediğini burada bul.
4. Rapor `sinama/blokB-dersN.md`: adım / iş / el hareketi sayısı, kararlar, sınama tablosu (hangi md5'te), zayıf yanlar, kayıtla çelişen. `gunluk.md`'ye satırlar (saat `date`'ten).

## Makine
Başsız Edge yalnız `kos.cjs` deseniyle, `--mute-audio`, aynı anda bir tane, profili scratchpad'de, yalnız kendi sürecini kapat. Bellek 2 GB altındaysa bekle. İşlemciyi doldurma (bozma `KOL=1`). Uzun takımı arka planda, parçalı ve kayıt dosyalı koş; bitince haber gelir, yoklama yapma, beklerken turu bitir. Onay penceresi açtırma, başka ajan açma, commit yok, kullanıcının açık Edge / Chrome'una dokunma.
