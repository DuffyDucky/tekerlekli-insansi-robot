# DERS ajanı: ders yapısı ve ikinci ders

Amaç: TASARIM § 12'yi baştan sona çalışır hale getirmek. Bitti ölçütü § 6'nın aynısı, ikinci ders için; birinci dersin davranışı değişmeden.

Durum: motor şu an tek derse gömülü (`dunya.js` tel adları, konumlar, durumdan sahne kurma; `ana.js` etiketler). Kod satırları çok uzun ve sıkışık; böldüğün yerde okunur yaz,
dokunmadığını yeniden biçimlendirme.

Önerdiğim yol (daha iyisini görürsen seç, günlüğe sebebini yaz)
1. Ders yapısı: ortak çekirdek + `src/dersler/arka-sag.js`, `src/dersler/sag-surucu.js`; ders seçme ekranı; ders başına kayıt (eski `lale-kablaj3d-arka-sag` kaydı korunur).
   Bu adımın sonunda birinci ders birebir çalışmalı: mantik 0 hata, bozma tam, 48 adım tam geçiş. Sonra ikinci derse geç.
2. `uret.mjs`: M03, G13, B02 çapraz denetimi; gereken CAD parçaları (baralar, arayüz kartı, XL4016, ön sağ motor) konumlarıyla.
3. İkinci dersin adımları, dünyası, kuralları (`kurallar.js`: her tel × uç çifti için sebep), devre modeli (`devre.js`) ve ölçümler. Bilinen arızaların listesi yaz ve hepsinin
   ölçümle yakalandığını sına (en az: B+ / B− ters, siyah tel A2'de, tek kırmızı vidaya girmemiş, kopuk pabuç, VCC ile GND ters, RPWM ile LPWM yer değişmiş, EN ile IS yer değişmiş,
   yalıtılmamış enkoder ucu).
4. `sinama/mantik.mjs` ve `bozma.mjs` ikinci dersi de kapsar.
5. Başsız tarayıcıda: iki dersin tam geçişi, gerçek fare olaylarıyla en az yeni hareket türlerinin hepsi, 1280×720 ve 1870×861 ekran görüntüleri; her adımın görüntüsüne GÖZLE bak
   (tel plakanın / kartın içinden geçiyor mu, etiket doğru şeyi mi gösteriyor, hedef panel altında mı). İkinci dersin de "boşta çizim yok" kuralına uyduğunu ölç
   (`sahne.cizilen` 2 sn'de ≤ 6).

Modelleri ayrı bir ajan (`model`) aynı anda yazıyor; kimlik ve uç adları `<scratch>/ders2/model.md`de sabit. Hazır olana kadar yapıyla uğraş; ihtiyacın farklıysa ona SendMessage at.
Ekranda: tek iş, en çok iki kısa cümle, elle yapılan hareket; ayrıntı "Neden?"de. Yanlışta sebep söylenir. "Kendi parçanda bak" soruları § 12'de geçen yerlerde.
Bağlantı ve güvenlikle ilgili kayıt çelişkisi bulursan simülasyonda en güvenli olanı seç, raporda say; kaydı değiştirme.

Bitirmeden yarım bırakma; bölüm bölüm ilerle, her bölümde `index.html` çalışır durumda kalsın. Rapor: `sinama/ders2-yapim.md` + kısa özet
(adım listesi, sınama sayıları, gözle bakılanlar, tahminler, zayıf yanlar, kayıtla çelişkiler).
