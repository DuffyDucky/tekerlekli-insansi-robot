# Blok A · ders yapım raporu (kalıplar, robot haritası, ders 3, ders 4)

24 Aralık 2026. Aday yapı: scratchpad `blokA/cikti/s5.html`, md5 `5cbd036ae56b7a95190107ae41f1eedf`, 4,32 MB. Canlı `index.html` değişmedi (md5 `7ee66ee1…`). Commit yok.
Adayı yeniden üretmek: `LALE_CIKTI=<yol> node uret.mjs`. CAD yolları değişirse önce `py -3 harita-uret.py`.

## Ne var
- **Kalıplar** (`src/dersler/kaliplar/`): hareketler veriyle çağrılıyor. Ders 1–2 kodu kalıba taşınmadı.
- **Ders 3, Sol motor sürücüsü** (`#sol-surucu`): 36 adım, 115 iş (66'sı ölçüm dokunuşu). M01, M02, N01, G12, B01.
- **Ders 4, Dönüştürücüler** (`#donusturucu`): 34 adım, 95 iş (40'ı ölçüm dokunuşu). G14, G15, SV1, SV2, G18, G19.
- **Robot haritası** (ders seçimi, `src/harita.js`): 73 kablo: 47'si CAD yolundan, 10'u kısmen, 16'sı şematik ve bunu söylüyor. Listeyle birlikte yanıyor, tıklayınca ders açılıyor. Dosya artışı ≈ 0,04 MB.

| Ders 3 aşaması | İş | Ders 4 aşaması | İş |
| --- | --- | --- | --- |
| Hangisi sol? | 1 | Üç kart | 2 |
| Motor kabloları | 4 | Sigorta yuvası (tezgâh) | 9 |
| Aynı vidaya iki tel | 7 | A kartı | 11 |
| 12 V besleme | 17 | B kartı | 7 |
| Sinyal | 12 | ÇEVRE kartı | 8 |
| Akım ucu | 7 | Üst kata | 3 |
| Enkoder | 5 | Baralar | 9 |
| Ölç | 61 | Ölç | 41 |
| Son | 1 | Etiketle / Son | 4 / 1 |

İş sayısı § 13'teki hedefin (≈ 45 ve 45–55) üstünde. Fazlalık ölçümden geliyor: ölçüm dışında ders 3'te 49, ders 4'te 55 iş var. Ahmet'e gitmeden kısaltma kararı koordinatörde.

## Kararlar
- Koordinatörün 11 kararı uygulandı: hat baştan sona gösteriliyor; gerçek sıra (aşama 2 ve 5) girişte bir cümle, bitiş kartında liste. G18 + bağlatılmıyor, etiketleniyor.
- Ders 3'te A1 ile Y1 somunu yalnız elle çevriliyor; ders 4'te sıkılıyor. A1 / Y1'de köprüyle 4 pabuç var, "5. pabuç konmaz" deniyor.
- Aynadaki motorun dönüş yönü kayıtta yok: ders "ilk elektrikte denenecek" diyor.
- Yakın çekimlerde önü kapatan öbür teller gizleniyor (ders 2'nin sinyal telleri ÇEVRE ölçümünde, G12 ile G13 akım ucu etiketinde).
- Y1 ve Y4 somunları kendi kamerasından sıkılıyor; Y1 yazı panelinin altında kalıyordu.
- Sırası gelmeyen dersler listede yalnız adıyla duruyor, açılmıyor.
- Ortak dosyalarda küçük eklemeler: `ana.js`, `sahne.js` (CAD verisi bir kez açılıyor), `motor.js` (sıra dışı söz), `devre.js` (yer adları), `ders-secimi.js`, `stil.css`, `dizin.js`, `uret.mjs`.

## Kayıtla çelişenler (hiçbir kayıt dosyası değişmedi)
1. `sira.json` bara, sigorta kutusu ve üst kart uçlarını aşama 5'e koyuyor; § 13.4 bara yığınını ders 4'te yaptırıyor. Karar: hat gösteriliyor, gerçek sıra söyleniyor.
2. § 13.4 A1 / Y1 için 3 pabuç diyor; köprüyle 4.
3. `sira.json` / G12 "girmiyorsa çatal pabuç" diyor; ders 2'nin ilk düzeltme turu bunu kaldırdı (çatal yandaki vidaya değer), ders 3 de "dur ve sor" diyor.
4. Sigorta kutusunun ucu kayıtta "vidalı", satıcı fotoğrafında 6,4 mm yassı dil. Dişi faston alışverişte yok, pabuç pensesi de yok.
5. N01'in uzatma teli notu (+ kırmızı, GND siyah, sinyaller sarı / mavi) ile derslerdeki telin renkleri farklı; dersler motorun kendi tel rengini sürdürüyor.
6. Dağıtım kartının çıkış sayısı: `kablolar.json` 4, `elektrik.md` 6. Dönüştürücü deliği ve sigorta kutusu ölçüsü CAD'den farklı.
7. Harita: H01, K04, U01, AU1, AU2 yolları CAD'de eski parçalara (QLED ekran, ReSpeaker) göre çizilmiş. Şematik gösterildi.
8. CAD'de yolu olmayanlar: G06, G10, G11, G20, A04, A05, I01, I02, P01–P03. Kollarda omuzdan sonrası (S01–S08) ve S09, S10'un panel bölümü şematik.

## Sınamalar
s5 = son yapı `5cbd036a…`. s4 = `30375854…`: s5'ten tek farkı ders 4'te bir ölçümün kamerası (`olc-kisa`, 7. dokunuş).
| Denetim | Sonuç | Yapı |
| --- | --- | --- |
| `mantik.mjs` | 17852 / 0 hata (ders 1–4: 1979, 5267, 7941, 2665) | s5 kaynağı |
| `kalip.mjs`, `harita.mjs`, model vitrinleri | 399, 733, 1038, 133 denetim; 0 hata | s5 kaynağı |
| `bozma.mjs` | 168 bozma + 1 temiz kopya, 0 sorun; ders 4'ün 26 bozması s5'te yeniden, 0 sorun | s4, s5 |
| Gerçek fare 1280×720, normal hız | dört ders de sona vardı, yedek yol 0, konsol hatası 0 | s5 |
| Gerçek fare 1870×861 | ders 4 (s5) ve ders 1 (s4) normal hız; ders 2, 3 (s4) 3 kat hız. Hepsi sona vardı, yedek yol 0 | s5, s4 |
| Klavye 1280×720 | ders 3 ve 4: klavyeyle olmayan iş 0; ders 4'ün 31. adımdan sonrası s5'te yeniden | s4, s5 |
| Varır varmaz bırak + Geri al, 1280×720 | ders 3 ve 4: 0 sorun; ders 4'ün 31. adımdan sonrası s5'te yeniden | s4, s5 |
| Görünürlük, piksel, panel altı; iki boy | ders 4: 95 işte 0 / 0 / 0 (s5). Ders 3: 115 işte 0 / 0 / 0 (s4) | s5, s4 |
| Tel ↔ CAD (`t2`) | ders 3: 36 adım (s4), ders 4: 34 adım (s5); kesişen 0 | s4, s5 |
| Robot haritası | 1280×720, 700×900, 1870×861: 73 / 73 kablo fareyle bulundu, hata 0; 1280×720 s5'te yeniden | s4, s5 |
| Ders 1–2 eski ↔ yeni | 48 + 57 adım: yazı farkı 0; görüntü farkı doğal oynama kadar | s4, s5 |

Koordinatörün sorduğu dört sonuç:
1. **Ders 1 faresi "ilerlemedi 10":** sınama aracıydı. 3 kat hızda soyma hareketi canlı yapıda da aynı yerde takılıyor; normal hızda ikisi de geçiyor. Ders 1 normal hızda iki boyda sona vardı.
2. **`t2` "sonuç yok":** denetim koşmuştu (bütün adımlar "temiz"), ama son satırı yazmadığı için zincir öyle dedi. Araç artık sayıyı yazıyor. Teller 12 mm kaydırılınca iki adımda da kesişme buldu, yani boşa çalışmıyor.
3. **Haritada "sayfa hatası undefined":** boş alandı, ders açık değilken o liste yok. Araca gerçek konsol ve istisna dinleyicisi eklendi (denenen iki yapay hatayı yakaladı); üç boyda 0.
4. **6'şar adımda görüntü farkı:** ilk ölçü kaydı bozuktu; canlı yapı da ona göre aynı adımlarda aynı farkı veriyor (`ust-in2` 238 blok, 86,9). Yeniden ölçünce eski ↔ eski en çok 5 blok / 2,5; eski ↔ yeni en çok 9 blok / 5,3. Farklar yalnız hareketli adımlarda (`gecir-…`, `son`). `son2`'deki 9 blok eski ↔ eski'den biraz büyük, ama aynı adımda s5 ile fark 0.

## Yol boyunca bulunup düzeltilenler
- A kartı çıkış vidasında tornavida hedefe çok yakın bekliyordu ve ucu yanlış vidaya iniyordu.
- Yarım çevrilen anahtar Y1'de ekran dışında kalıyor, geri tutulamıyordu.
- Y1 somunu ve ilk etiketin yeri yazı panelinin altındaydı. Bunun için yeni sınama yazıldı: `blokA-arac/ortu.cjs`.
- IS etiketinin önünden kalın kırmızı tel, ÇEVRE ölçümünde probun önünden ince teller geçiyordu.
- 1870×861'de B kartından ÇEVRE'ye geçerken kırmızı prob ölçü aletinin arkasında kalıyordu.
- Üç bozma ders 4 metninden kaçıyordu (kesit yazısı, ayar sorusu, ÇEVRE'nin gerilimi). Denetim eklendi, artık yakalanıyor.

## Zayıf yanlar
- ÇEVRE kartının ölçüm görünümü hâlâ kalabalık: iki yuva, dört tel ve iki prob aynı yerde. `olc-kisa` 8. dokunuşta probun tutma çevresinin %15–19'u görünüyor (eşik %12).
- Ders 3'ün ölçme bölümü uzun (61 iş). Kısaltılacaksa ilk aday `olc-n01` ile `olc-b01`.
- B+ ile M+ karışmasını ölçüm yakalamıyor; ders ikinci kişiye okutuyor.
- Tellerin yolu ve sarkması temsili. Kart, pabuç ve yuva modelleri fotoğraf ve satıcı ölçüsünden; `blokA-model.md`'deki bilinmeyenler geçerli.
- Haritadaki şematik kablolar gerçek yol değildir.

## Denenmedi
Ders 1–2'de klavye ve "varır varmaz bırak" turu bu kez koşmadı. Gerçek parça ve kart, gerçek ölçü aleti, insan eli, ses, dokunmatik ekran, grafik hızlandırması kapalı Chrome, bağımsız denetçi (sıra onda).
