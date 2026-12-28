# Montaj 12 · Gövde bantları: kayıt ile CAD karşılaştırması

28.12.2026. `kabuk-govde.md`'deki ölçüler CAD ağından yeniden okundu. Araçlar: `sinama/blok10-arac/olc.py` (kutu, delik, vida), `yol-olc.mjs` (yollar), `dikis-olc.mjs` (dikişteki pay). Bölümün kullandığı her sayı üretimde `src/bolumler/govde-veri.js` ile bir daha ölçülür; tutmazsa üretim durur.
**Yalnız model ölçüldü.** Hiçbir bant basılmadı, gerçek parçayla hiçbir şey denenmedi. İşaretler: **[C]** CAD · **[Ö]** öneri · **[T]** tahmini ya da temsilî.

## 1. Tutanlar

| Ne | Kayıt | CAD |
|---|---|---|
| Sekiz bandın dış kutusu | § 2 tablosu | aynı (0,02 mm içinde) |
| M3×6 dikiş vidası | 32; bantlara dağılımı 0, 4, 3, 7, 3, 7, 3, 5 | aynı, 32 vidanın her biri kendi deliğinde |
| M5×18 braket vidası | 6; y 425, 555,25, 712,75 | aynı; baş 0,3 mm gömülü |
| M3×20 kelepçe vidası | 2; pirinç somunda ≈ 5 mm | aynı |
| Isıl gömme | 47; 7, 3, 7, 3, 7, 3, 11, 6 | aynı |
| Alt bant ile etek arası | 1,00 mm | aynı |
| Takma yönü | yandan düz | aynı: 150 mm'den (orta sağ hoparlörle 200 mm'den) yerine kadar iç içe geçme yok |
| Sıra | aşağıdan yukarı | aynı; önden, yukarıdan, içi dışa ve baş aşağı denenince sekizi de çarpıyor |

## 2. Farklar

| # | Kayıtta | CAD'de | Bölümde ne yapıldı |
|---|---|---|---|
| 1 | Yolda engel yok, dil ile dudak arası 0,25 mm (§ 3, § 4) | Vida deliklerinin çevresindeki Ø8 halkalar dilden 0,25 mm yüksek: üst bandın kenarı oraya **sıfır payla** yaslanır. Uzatmalar ve orta bantlar son ≈ 51 mm'yi sürterek gelir. Parçalar iç içe geçmiyor | "Son 51 mm'de sürtünür, takılırsa zorlama" sözü yazıldı. **Karar gerekli** (§ 4) |
| 2 | Dikiş vidaları x ±48 (§ 3) | 47,85; orta banda gelen dikişte 48,14 | CAD |
| 3 | Orta dikiş y 506,2, 616,2, 663,8, 773,8 (§ 3) | 506,25, 616,25, 663,75, 773,75 | CAD (kayıt yuvarlamış) |
| 4 | Uzatma 1 ile 2 yer değişirse "dikiş oturmayabilir" (§ 2) | Uzatma 2 sağ, uzatma 1'in yerine çarpmadan giriyor: yanlışlık takarken anlaşılmaz | Seçme sorusu ve "1" / "2" yazısı kondu [Ö] |
| 5 | Rehber, uzatmaların sırasına "doğrulanmadı" diyor | Ölçüm sırayı zorunlu buluyor | Ölçüm; gerçek parçayla denenmedi |
| 6 | Hoparlör baskı listesinde 8 Ω | Satın alma listesi, rehber ve model 4 Ω | 4 Ω. Baskı listesi eski |
| 7 | — | `parts.json`'daki kutular kabuk bantlarında yanlış | Kutular ağdan okunuyor |
| 8 | Kelepçe vidası M3×20, iki tane | İkincinin CAD adı `M3x001` (ad kısalmış), boyu 20 mm | Yerinden bulunuyor; CAD'e dokunulmadı |

## 3. Kayıtta olmayan ya da varsayım olan

| Ne | Durum | Bölümde |
|---|---|---|
| Sıkma değeri (M5, M3) | Kayıtta yok | "Başı banda dayanınca dur"; sayı yazılmadı |
| M5 perçin somunun flanşı, gövdesi, dişi | Tahmini; bandın cebinde pay yalnız 0,09 mm | Parça gelince ölçülecek |
| Hoparlörün çapı, boyu; kap ve kelepçe | Varsayım | Bölüm "hoparlör gelince ölçülecek, sonra basılacak" diyor |
| Lehim uçlarının yeri | Kayıtta yok | Temsilî, bölümde söyleniyor |
| Hoparlörün sıradaki yeri | Rehber "masada" diyor, hangi banttan sonra olduğu yazmıyor | Uzatma 2'den sonra, orta sağdan önce [Ö] |
| Lehim için bandın ne kadar açıkta bekleyeceği | Kayıt 100–150 mm öneriyor | 120 mm [Ö]; AU3 1.030 mm, yol 824 mm, kalan pay 206 mm |
| Alt bandın altındaki karton | Kayıtta öneri | 1 mm, iki yanda birer şerit [Ö] |
| Sıfır paylı halkaların gerçek baskıda girişi | Kuponu yok | Denenmedi |

## 4. Proje sorumlusunun kararı

1. **Vida deliği halkalarına CAD'de pay verilsin mi** (örneğin 0,1–0,2 mm [T]), yoksa önce bir dikiş kuponu mu basılsın. Bantlar basılmadan karar verilmeli.
2. **Uzatma 1 ve 2'nin işareti:** CAD'e kabartma mı, baskıdan sonra kalemle mi. Bölüm şimdi kalemi varsayıyor.
3. **Kablaj 15 ve 16 bölünsün mü:** S01–S08, G21 ve U06 direk boyunca bantlardan önce döşenmeli. Bölüm ilk adımda bunu söylüyor, ders sırası değişmedi.
4. **AU3 1.030 mm yeter mi:** kesmeden önce yol gerçek robotta ölçülsün.
