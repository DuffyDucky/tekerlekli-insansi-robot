# Ders 2 düzeltme turu 1: iş emri (Echo, 22.12.2026)

Kaynak raporlar: `sinama/acemi-ders2.md` (kısaltma A), `sinama/teknik-ders2.md` (T). İkisini de baştan sona oku. Aşağıdaki kararlar raporlardaki seçeneklerin önüne geçer.

## 1. Önce bunlar
1. **A-kritik, tutma noktası ekranda yok.** Ölçü uçları kamera yeni yere uçunca yeni kadrajın içine gelsin; tutulacak uç hiçbir ekran boyutunda ekran dışında, kartın, düğmelerin ya da aletin arkasında kalmasın. Genel çözüm: her işin başında tutma noktası güvenli alanda değilse oraya taşı ("İşe dön" de aynı işi yapsın). İki derste de geçerli olsun.
2. **Sınama yardımcısı kusuru.** `yardim-tarayici.js` ve gerçek fare geçişi ekran dışındaki ya da örtülü tutma noktasını "geçti" saymasın: nokta görünür alanda ve üstteki öge tuval (`elementFromPoint`) değilse iş KALDI. Her adımın her işinde 1280×720 ve 1870×861'de denetle, iki derste de. Denetimin çalıştığını düzeltmeden önceki yapıda kalarak göster (kritik yerler listede çıkmalı).
3. **A-önemli 1:** uç havadayken ekran "1" göstersin (yalnız iki uç da değiyorsa ölçüm).

## 2. Ölçüm kararları (T Ö1, Ö2, Ö3)
- **olc-is:** örnek değer 10 kΩ, kademe 20k; ekranda aletin göstereceği biçimde 10.00. Söz: "Ekrandaki 10 kΩ örnek; bu kartların çoğunda böyle bildiriliyor, bazılarında 1 kΩ. Lale'nin kartı daha ölçülmedi." 20k'da 1.00 = 1 kΩ olduğunu, 1 kalırsa önce teması denetlemeyi, sonra "direnç yok" diye bildirmeyi söyle. Teyit sorusu evet/hayır yerine değeri yazdırsın. Yapı izin vermiyorsa "Sayıyı okuyup yazdın mı?". Sayı, kişi okuyana kadar ekranda kalsın (A-önemli 2). `sag-surucu-devre.js` ve sınamalar buna uysun; Lale'nin kartı ÖLÇÜLMEDİ notu kalsın.
- **olc-komsu ve olc-12v:** KIRMIZI uç B+'da dursun, siyah gezsin (iç diyotlar ters kalır). Yine de `farkli`/`bilgi`ye: "Sayı görünüp ses çıkmıyorsa sorun değil, sürekli sese bak." Metindeki uç renkleri, kaçış denetimi (A2) ve ret sözleri birlikte değişsin.
- **Yeni dokunuşlar:** olc-komsu: M+ ↔ M−; kırmızı M+ ve M− iken siyah B− (hepsi ötmemeli). olc-yalitim: siyah şasedeyken kırmızı A2, M+, M− (ötmemeli). B− ↔ şase ÖLÇTÜRME (karar yok), rapora açık soru yaz.
- Devre arıza taramasına bu kısalar eklensin: M+–M−, M+–B−, M−–B−, B+–şase, A2–şase, M+–şase, M−–şase; hepsi yakalanmalı.
- Uç kaydıysa sessizlik yanıltmasın: olc-komsu ve olc-yalitim sonunda "yeniden ötmeli" dokunuşu (T küçük 6).
- **A-önemli 10:** kartta adım içi sayaç ("3 / 7") görünsün; ölç aşaması başında kaç dokunuş olduğu söylensin. Dokunuş sırası kamerayı en az uçuracak biçimde olsun. Aynı şeyi iki kez ölçtürme.

## 3. Söz kararları (T Ö4–Ö8)
- **Ö4:** esle-on ve tak-cift-*: rapordaki sözler (20 AWG gösterim, kayıtta 12 AWG, iki 12 AWG sığmaz; sığmazsa damar kesme, iki motoru klemensten önce tek telde birleştir, kesiti sormadan kesme).
- **Ö5:** çatal pabuç önerisi kalksın, "dur ve sor" gelsin. **Ö6:** "yazı ALT yüzde, ders 1'de not aldığın sıraya bak" + GND ↔ B− öter / GND ↔ B+ ötmez ipucu. **Ö7:** EN sözü ve sözlük. **Ö8:** sarı pabuç 12–10 AWG sözü; `src/modeller/pabuc.js` yorumu ve `ders2-yapim.md` da.
- T küçük 1-9, 11-14, 16: kısa sözle uygula. Küçük 10 (sıra): sırayı değiştirme, son kat kapanmadan B+ ve B−'yi yeniden çektir. Küçük 15: yalnız bitiş listesine.
- Kart metni şişmesin: ana talimat kısa kalsın, ayrıntı "Neden?" / "bak" / "farkli"ye gitsin. Acemi dili; terim ilk geçtiği yerde açık (bara: A-önemli 6; A = 12 V, Y = toprak kartta görünsün).

## 4. Görüntü ve yönlendirme (A-önemli 3-9 + A küçükler)
Raporlardaki öneriyle uygula. Kalın tel taşınırken gövdeye batmasın; yaylı pulun ve somunun halkası parçanın kendisinde, anahtarın altında kalmasın; çekme adımlarında her telden sonra talimat değişsin ve başarı sözü çıksın; dolu komşu ucun arkasındaki boş pin görünsün (kamera ya da yarı saydamlık). Yapmadığın küçük varsa nedenini yaz.

## 5. Bitti sayılması için (hepsi SON yapıda, md5 ile)
mantik, bozma (yeni kurallar için yeni bozmalar), iki dersin sanal geçişi, iki dersin 1280×720 ve 1870×861'de gerçek fare geçişi (yeni görünürlük denetimiyle; kısa parçalara böl), tel/CAD taraması, boşta çizim, eski kayıtların okunması (adım düzeni değiştiyse SURUM). Değişen her adımın karesine 1870×861'de gözle bak: iş ortası ve sonu.

## Koşullar
Yalnız `kablaj3d/`. Commit yok. `planlama/` ve öbür kayıtlar değişmez. Aynı anda tek başsız Edge, kos.cjs kilidiyle, boş bellek < 2 GB ise açma; başka oturumun (`montaj3d`) Edge'ine dokunma. Koşu başına ≈ 1 dakika, işlemciyi zorlama, ekranda pencere açtırma. Önce değişecek dosyaları scratchpad'e yedekle. Her aşamada `gunluk.md`'ye bir satır. Sonuç: `sinama/ders2-duzeltme-1.md` (bulgu bulgu: yapıldı / yapılmadı + neden).
