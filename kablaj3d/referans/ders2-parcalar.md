# İkinci dersin parçaları: görünüm ve ölçü kaynakları

Tarih: 22.12.2026. Yazan: MODEL ajanı. Modeller `src/modeller/`, vitrin `sinama/vitrin.html`, sınama `node sinama/vitrin-ders2.mjs`.
Fotoğraflar yalnız bakıldı; depoda ve sayfada yok. "Tahmin" yazan satır parça gelince bakılacak.

| Parça | Kaynak | Güven | Tahmin ya da öneri olan |
|---|---|---|---|
| `bara` | CAD `parts.json`, `taban-analiz.json` (saplama ekseni, tutucu, saplama ucu) | ölçü CAD, görünüm tahmin | PETG rengi (siyah). Köprülerin kıvrıldığı yan ve yığındaki sıra |
| `pabuc` | Motorobit ölçü tablosu + VIOX RV5.5-5 | satıcı | basılma izinin biçimi |
| `pabuc-pensesi` | IWISS HS-30J üretici fotoğrafları | yaygın düzen | kayıtta alet yok; ölçüler fotoğraftan oranla, yuva derinlikleri tahmin |
| `somun-takimi` | CAD (pul, yaylı pul, somun M5) | CAD | yaylı pulun serbest açıklığı |
| `anahtar8` | Sonic ve Gedore 8 mm ürün sayfaları (DIN 3113) | yaygın düzen | kayıtta alet yok; sap biçimi |
| `arayuz-karti` | `yuzler.json` önerisi, 6x13 plaket fotoğrafı | öneri | bütün yerleşim; dirençlerin hangi deliğe oturduğu |
| `tel12` | Robocombo 12 AWG fotoğrafı | satıcı | dış çap 4,4 ve damar 2,4 yaygın ölçü |
| `y-ek` | `kablolar.json` B02 | öneri | ekin yeri, kol boyu |
| `makaron-kapak` | Motorobit makaron seti (birinci ders) | satıcı | telin ucundan 5 mm taşma |
| `xl4016` | Robocombo fotoğrafı, `yuzler.json` | satıcı | soğutucu yüksekliği CAD zarfına göre kısaltıldı |
| `bts7960` | değişmedi | yaygın düzen | sekiz sinyal ucu zaten vardı |

## pabuç (RV 5.5-5)
- Motorobit tablosu: D4 (kılıf çapı) 6,3 · A (kılıf boyu) 13 · D2 (delik) 5,3 · L (deliğin merkezinden arkaya) 22 mm. M5, 4,0–6,0 mm².
- Halka eni 9,5 ve sac 1,0 mm aynı kodun VIOX sayfasından; satıcı tablosunda yok. VIOX kılıf çapını 6,7 ve toplam boyu 26,0 veriyor: 22 + 4,75 = 26,75 ile yaklaşık uyuşur.
- Kayıttaki 4,8 mm yığın (4 pabuç, tane başı 1,2) ile fark: 1,0 mm sacla 4,0 mm. Modelde 1,0 kullanıldı.
- 12 AWG = 3,3 mm², pabucun alt sınırı 4 mm². Kayıttaki "deneme sıkışı" uyarısı geçerli.

## pense
- Uçtan mafsala doğru: kırmızı (0,5–1,5), mavi (1,5–2,5), sarı (4–6). Nokta yalnız bir çenede, yuvanın yanında.
- İki sac yanak arasında sökülür kalıp, birer yıldız vida, mafsal, mandal dişlisi. Boy yaklaşık 220–230 mm (satıcı ilanı 230).
- Modelde −X çenesi sabit, +X çenesi ve sapı oynar. Mandal düzeneği yalnız görünüş; `cene(k)` iki açıyı birlikte sürer.

## 12 AWG tel
- Satıcı fotoğrafında damar GÜMÜŞ renkli, çok ince telli (kalaylı bakır). İstenen "bakır" yerine fotoğraf esas alındı; `metal: 'bakir'` seçeneği duruyor.
- Kayıtta aynı ürün için "PVC, 80 °C" notu var, başlık "silikon". Gelince yumuşaklığına ve yalıtımına bak.

## XL4016
- Satıcı fotoğrafı: mavi kart, iki siyah soğutucu, iki TO-220, dik halka bobin, iki kondansatör, mavi klemensler, mavi vidalı trimpot (Radj).
- `yuzler.json` "büyük ayar düğmesi" diyor (başka bir XH-M401 türü). Satın alınacak ilanın fotoğrafı esas alındı. Kondansatör yazısı temsili.

## bara çevresinde boşluk
- Robottaki yerlerinde iki baranın köprüleri arasında en yakın yüzey noktaları 2,9 mm (köşe noktalarından ölçüldü). Biri +12 V, biri GND: gerçekte köprüler birbirine değmeyecek yana kıvrılmalı.
- A2 / Y2'ye gelen pabuç öndeki köprüden 49° sola çıkınca köprü kılıfına 3,9 mm kalır (`uclar.S2.cikis`).

## Parça gelince bakılacaklar
1. Pabuç: delik M5'e geçiyor mu, sac kalınlığı, 12 AWG deneme sıkışı ve çekme.
2. Tel: damar rengi, dış çap, 12 AWG'nin BTS klemensine girip girmediği (modelde kafes ağzı 2,6 x 3,1, damar 2,4).
3. Pense: yuva sırası ve renk noktası.
4. XL4016: trimpot mu düğme mi, IN / OUT / + yazıları, gerçek yükseklik.
5. Bara: PETG rengi, köprülerin yönü, somun sıkılınca köprü ve pabuçların dönmemesi.
6. Arayüz kartı yapılınca yerleşim ve kalem yazıları; model ona göre güncellenir.

## Kaynaklar
- https://www.motorobit.com/rv-55-5-40-60-mm-yellow-round-type-insulated-cable-end-10-pieces
- https://viox.com/product/rv-rvd-pvc-insulated-ring-terminals/ (arama özetinden okundu, sayfa açılmadı)
- https://iwiss.com/products/iws-30j-kit-five-die-terminal-crimping-tool-set/
- https://robocombo.com/12awg-kirmizi-silikon-kablo-1m
- https://robocombo.com/xl4016-8a-dc-dc-step-down-voltaj-regulatoru-2991
- https://one.sonic-equipment.com/Product/41508-Combination-wrench-8mm ve https://kramp.com/shop-us/en/p/combination-spanner-8mm-gedore--SL1B8 (arama özetinden)
- https://www.direnc.net/6x13-delikli-plaket
