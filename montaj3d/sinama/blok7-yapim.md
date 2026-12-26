# Blok 7: Gövde braketleri ve omuzlar (8), Boyun (9) (26.12.2026)

**Dayanak:** Yönetim mesajı; Ahmet "montaj rehberine devam et ya toplu denerim" dedi. Bu, canlıya alma onayı değil.

**Hiçbir şey canlıya konmadı.** Aday: `montaj3d/sinama/blok7-aday/index.html` (10 bölüm), md5 `0ea8ba5e2645c664d663c0eb210b7a8a`. Canlı `c3702ee9…` aynı.

## Ne yapıldı
| Parça | İçerik |
|---|---|
| Montaj 8 | 40 iş. Perçin somun, U braketler, servoyu ortalama, omuz yuvası, rulman bastırma, horn, omuz kutularının traverse girişi |
| Montaj 9 | 32 iş. Pan servosu, iki 6808, boynun traverse inişi, horn → mil → saplama → adaptör → çatal → eğme servosu |
| Ortak | CAD ağından gelen parçalar (`modeller/cad-parca.js`); `arayuz.js`: büyük harfli terimler ve uyarı satırı artık açıklamalı |

Referanslar: `referans/omuz.md`, `referans/boyun.md`.

## Servo nasıl ortalanıyor
Kaynakta yöntem yok; robotun ilk enerjisi kablaj 17'de, bu bölümlerden sonra. Rehberdeki çözüm **öneridir** ve ekranda öyle yazar: tezgâhta CCPM servo test cihazı ("Neutral" ışığı) ve ayrı 4×AA pil yatağı, şarjlı pille.

## Ayna parçalar
Omuz göbeği ve S1 tamburu bu iki bölümde **yok**, montaj 14'te (G adımları) takılıyor. Ayna reddi orada yazılacak. Omuz yuvası, kapak ve horn sağda ve solda aynı parça; kayıttaki "sol aynalı" notu yanlış (CAD ağında 0 / 6240 nokta fark). Burada yön hataları (servonun mili, rulman yüzü, horn duruşu, çatalın önü) sebebiyle reddediliyor.

## Sınama
Koşan her şey 0ea8ba5e… adayında; omuz kipleri bir önceki üretimde (70d3ee37…). Aradaki değişiklik yalnız boyundaki pul ve somun tepsisi ile bir cümle.

| Koşu | Omuz (8) | Boyun (9) |
|---|---|---|
| Mantık | 571.798 geçti, 0 kaldı | 419.814 geçti, 0 kaldı |
| Bozma (bilerek bozulan kod) | 33 / 33 yakalandı | 59 / 59 yakalandı |
| Fare 1280×720 | 50 / 0 | 42 / 0 |
| Fare 1920×1080 | 50 / 0 | 42 / 0 |
| Klavye | 44 / 0 | 36 / 0 |
| Tuzak | 31 / 0 | 35 / 0 |
| Durum (kaydet, geri al, bölüm geçişi) | 31 / 0 | 31 / 0 |
| Acemi (erken bırakma) | 178 / 0 | 108 / 0 |
| Çekme | 7 / 0 | 7 / 0 |

İki yeni bölümde sayfa hatası 0, konsol 0. Boyunun ilk 1280 turunda pul ve somun tutma yerinde %10 görünüyordu (ölçüt %12); tepsi 15 mm yükseltildi, cümle kısaltıldı, yeniden koşuldu.

**Eski sekiz bölüm (0–7), aynı adayda:** mantık ve dünya sınamasında kalan 0; bozma 485 / 485. Tarayıcıda 1280'de fare, klavye, tuzak, durum ve acemi; 1920'de yalnız hazırlık, güç katı ve elektronik katı koştu. Üç 1280 fare turunda 1'er madde kaldı, üçü de bilinen "küçük vida" kusuru:
| Bölüm | Tutma yerinde az görünen |
|---|---|
| Güç katı | M4 somunu %8, M5 %9 |
| Elektronik katı | burç %7, pirinç aralayıcı %7 |
| Arka sağ | üç M3 vidası %11 |

Eski bölümlerde sayfa hatası 0. Konsol, arka sağın eski tuzak betiği dışında 0. O betikte 104 satır var, hepsi aynı uyarı: tarayıcı, kullanıcı tıklamadan ses başlatmıyor ("AudioContext was not allowed to start"). Canlı dosyada da aynı betik aynı 104 satırı veriyor; blok 7 getirmedi.

## Denetimler
| Tur | Kritik | Önemli | Küçük | Sonuç |
|---|---|---|---|---|
| Teknik denetçi | 0 | 9 | 14 | tek düzeltme turunda işlendi |
| Acemi denetçi | 0 | 15 | 21 | aynı turda işlendi, bir kısmı bilerek bırakıldı |
| Bağımsız ikinci bakış | 0 | 6 | 10 | önceki 24 önemlinin 16'sı düzelmiş, 8'i kısmen; 16 yeni bulgunun hepsi sözlere işlendi |

İkinci bakıştan sonraki söz düzeltmelerine **ayrıca bağımsız bakılmadı**; yalnız sınamalar yeniden koştu. İkinci bakışın raporu: `blok7-denetim-2.md`.

**Bilerek bırakılanlar:** acemi bulguları 17, 20, 24, 34, 36; 22 ve 25'in bir kısmı; sıkma kuvvetinin sayıyla tarifi.

**Emin olunmayanlar (parça gelince bakılacak):** horn deliklerinin dişli olup olmadığı, saplamanın sıkarken dönüp dönmediği, test cihazının giriş uçlarının düzeni, boyun kapandıktan sonra kafa kablolarının pencereden geçip geçmediği (kılavuz ip denenebilir).

## Satın alma bulguları (dosyalara dokunulmadı)
| Bulgu | Ne yapılmalı |
|---|---|
| Servo test cihazı, 4×AA pil yatağı, 4 şarjlı pil listede yok | Eklensin. Dört yeni alkalin pil 6 V'u aşar. [Robotistan'daki test cihazı](https://www.robotistan.com/servo-tester) 94,18 TL, sayfa 26.12'de "Out Of Stock" gösterdi; öbür üç satıcıda bulunamadı |
| Horn ilanı "kol" görünüyor; çizim Ø25, dört delikli (r 8,5) disk istiyor | Gelince ölçülsün; uymuyorsa omuz göbeği ve boyun mili basılmasın |
| Rulman bastırma halkası yok | Basılsın: dış 51,5, basan ağzın içi 49,5, boy en az 20 mm |
| Perçin pensesi alım görünümünden çıkarılmış; perçin somunda pay yalnız 2 | Pense bulunsun; 3 mm hurda sacda bir deneme yapılsın |
| DS3235 ve MG996R gövde ölçüsü ilandan doğrulanmadı; DS3235'in en düşük gerilimi de belirsiz | Yuva basılmadan kumpasla ölçülsün, gerilim satıcıya sorulsun |

## Kayıtla CAD arasındaki farklar (kayda dokunulmadı)
| Kayıt | CAD ya da hesap |
|---|---|
| Rulmanı yuvaya bastır (D1b) | Rulman kapağın dış yüzündeki yuvaya girer |
| Önce iki somunu kanala sür (C1) | Düşey kanalda somun dibe kayar; somun cıvatanın ucunda girer (öneri) |
| Adaptör 62,8, saplama 77 (E2c) | 58,9 ve 73 mm |

## Karar bekleyen
1. Servo test cihazı ve pil yatağı alınsın mı (rehberdeki ortalama buna dayanıyor).
2. Kayıttaki "sol aynalı" notu ve eski ölçüler düzeltilsin mi.

## Denenmedi
Ahmet ya da öğrenci denemesi, gerçek ekran kartı ve tarayıcı penceresi, dokunmatik ekran, sesin kulakla dinlenmesi, gerçek servo ve rulman. Görünen tarayıcı başsız Edge.
