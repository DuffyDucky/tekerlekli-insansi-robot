# Blok 5 teknik denetim: montaj 0 (hazırlık), 6 (güç katı), 7 (elektronik katı ve sonarlar)

25.12.2026. Bağımsız denetçi; kodu yazmadı, kaynak dosya değiştirmedi. Yöntem: kaynak ve kayıt okuma, CAD kutularıyla (parts.json) ve CAD betikleriyle hesap, üç web kaynağı, asıl kaynakta temel sınama, kopyada 27 yeni bozma. Tarayıcı açılmadı.

**Kritik 0 · Önemli 7 · Küçük 13**

Kısaltmalar: haz = `src/bolumler/hazirlik.js`, guc = `src/bolumler/guc-kati.js`, el = `src/bolumler/elektronik-kati.js`, TP = `tasarim/freecad/taban/taban_parcalar.py`. t / u / n / o = iş metni / uyarı / neden / oldu. Satırlar 25.12, 12:40 hali.

## Önemli

**Ö1. Deneme vidası kuponun kör deliğinden uzun; ekran sağlam somunu bozdurur.** haz:36 (`dene0`), haz:37 (`cek0`), `hazirlik-olcu.js`:6 (`DENEVIDA = 10`), `hazirlik-dunya.js`:73 (`vidaYol`), `hazirlik-parca.js`:29–31.
- Delik 5,7 + 1 = 6,7 mm ve kör (kupon 14 mm yüksek). M3×10 vida dibe dayanır, 3,3 mm dışarıda kalır. Sahne ise vidayı başına kadar sokuyor, yani plastiğin içinden geçiriyor.
- n: "Girmiyorsa somun eğri batmıştır: hafifçe ısıt, düzelt." Vida 3,3 mm dışarıda durunca öğrenci bunu "girmedi" sayar ve sağlam somunu yeniden ısıtır.
- `cek0` u: "Gerçekte bir de sık". Dibe dayanmış vidayı sıkmak somunu yukarı söker. Bölümün kendi kaynağı QIDI bunu uyarıyor.
- Öneri: vidanın altına en az 4 mm ara parça koy (sıkılan parça gibi) ya da M3×6 + pul kullan. "Vida dibe dayanırsa dur, bu somunun hatası değil" sözünü ekle. Üretim denetimine "deneme vidası − ara ≤ 6,7" koşulu gelsin.

**Ö2. "Acil stop düğmesi aküyü bununla kesecek" yanlış.** guc:54 (`role` n).
- Röle K1 yalnız F1'den sonraki anahtarlı barayı keser: iki motor sürücü ve servoların üç dönüştürücüsü (`planlama/adim3/elektrik.md`:252, 441–443).
- Mantar basılıyken akü, ana sigorta, sigorta kutusu, F3 (kafa), F4 (ESP32, çevre), F5 ve F6 (göğüs ekranı) enerjili kalır (`kablolar.json`, `acil_stopta_enerjili`).
- Buna inanan biri düğmeye basıp gerilimli kutuya elini sokar.
- Öneri: "Acil stop, motorların ve servoların gücünü bununla keser. Akü ve sigorta kutusu enerjili kalır."

**Ö3. "Akünün kablosu … buraya bağlanacak" toprak barasında artıyı da çağırıyor.** guc:45 (`tut:y` n).
- Buraya yalnız **eksi** gelir (G05: yıldız 3. saplama, sağ yarıktan; TP:749). Artı sol yarıktan çıkar ve ana sigortaya gider (TP:743).
- Cümle "yarıklar" diye çoğul konuşuyor. Artı da toprak barasına takılırsa kısa devre olur.
- Öneri: "Akünün yalnız eksi kablosu … buraya bağlanacak. Artı kablo ana sigortaya gider."

**Ö4. Artı ile eksiyi ayıran denetim, gerçek parçada olmayan bir yazıya dayanıyor.** guc:47 (`tut:a` n): "Yazılarına bak: 'TOPRAK' önde, 'ARTI' arkada."
- Yazıları yalnız sahne modeli çiziyor (`hazirlik-parca.js`:38). CAD parçasında kabartma ya da yazı yok (TP ve `arayuz.py`'de iki söz de geçmiyor).
- Öneri: gerçek ayırt ediciyi söyle: 5 saplamalı, 136 mm = toprak; 4 saplamalı, 111 mm = artı. Yazı kalsın isteniyorsa montaj 0'da "etiketle / kalemle yaz" diye bir iş olsun.

**Ö5. Panel inmeden yarıktan geçmesi gereken kablolar hiç söylenmiyor; ekran tersini söylüyor.** guc:67 (`bak` n: "Kabloları burçların arasından yana çek") ve guc:68 (`panel`).
- CAD'de akünün iki kablosu ile alt kattaki motor sürücü ve dönüştürücü besleme hatları panelin iki yarığından **yukarı** çıkıyor (x ±40…±80, z −37…−23; TP:734–776, `yarik_inis`).
- `PLAN.md`:120–121 sırasında kablaj 1–4'ün alt uçları montaj 6'dan önce bağlı. Panel gelirken bu uçlar alt katta bekliyor. Yana çekilirlerse panel üstlerine iner.
- Akünün kutupları (z −29, y ≈ 150) da panelin altında kalıyor: panel inince kutba üstten ulaşılmaz.
- Öneri: `panel` işinden önce "bantlı kablo uçlarını iki yarıktan yukarı geçir, kalan kablo ezilmesin" sözü (iş ya da `bak`'ın uyarısı) ve bitişte bir satır. Akü kutbuna takılacak kısa kablo da panelden önce hazır olmalı; bağlantı yine ayrık, uçlar bantlı.
- Doğrulanmadı: halka pabuçlar ve akü bağlantı fişi 14 mm'lik yarıktan geçiyor mu; kayıtta bu geçişin sırası yazmıyor.

**Ö6. Bara tutucusunun M3×10 bombe başlı vidası alışveriş listesinde yok, ekran da söylemiyor.** guc:46, guc:48, guc:137 (`olc`).
- `planlama/maliyet.json`:164: ISO 7380 M3 yalnız ×5, ×6 ve ×14.
- Eldeki M3×14 konursa 9 mm girer, delik 6,7: dibe dayanır, ısıl somunu söker. M3×10 silindir baş konursa akü payı 2,5'ten yaklaşık 1,2 mm'ye iner.
- Öneri: `olc`'a "M3×10 bombe başlı dört vida listede yok; M3×14 kullanma, dibe dayanır" satırı. Listeye eklemek ayrı iş.

**Ö7. Sınama yön ve güvenlik sözlerinin çoğunu görmüyor: 27 yeni bozmanın 23'ü kaçtı** (tablo aşağıda).
- `yanDogru` ve konum denetimi yalnız kartların talimatına bakıyor. Bara sırası, röle yanı, sonarın sürme yönü, `n` metinleri ve bitiş listesi denetlenmiyor.
- Kaçanların içinde tehlikeliler var: bitişte toprak ile artının yer değiştirmesi, "akünün artı kablosu toprak barasına", "vidayı hemen çevir", "başları kapat" sözünün silinmesi.
- Öneri: `guvenlik()` listelerine ve bitiş denetimine bu sözleri ekle; kaçanları `bozma-bolum.mjs`'e al.

## Küçük

**K1. "Röle ve soketi alışveriş listesinde yok" yanlış.** guc:54 (u), guc:137, `referans/guc-kati.md`:33. İkisi de listede: `maliyet.json`:107 (MAH-112-C-4, doğrulandı) ve :108 (kablolu soket, tahmini). Doğrusu: "ölçüsü tahmin; soketin vida kulağı var mı, gelince bak."

**K2. Kafa dağıtım kartının iki alt vidası kayışın yanına 0,4 mm.** `guc-kati-olcu.js`:48 (`dcKayis`), `guc-kati-veri.js`:23 yalnız > 0 istiyor. 112 − 15,5 − 2,75 − 93,35 = 0,4. Kayış kalınlığı tahmin (1,7). Kayışın ek yeri yan üst köşeye kayarsa iki kat bant başa değer. Ekranda yok. Öneri: `cek` uyarısına "kayışın yanına da bak, ek yeri yukarı kaymasın".

**K3. 0,5 mm yanlış parçaya yazılmış.** el:61 (`kat` u) ve `referans/elektronik-kati.md`:29: "güç katının burçlarından 0,5 mm". `planlama/d158/F10s-K53-olcum.json`: ön şarj burçlarına **1,07 mm**; 0,5 mm iki katın kenarları arası (23,75 / 24,25). Öneri: "arka kenar güç katına 0,5 mm". el:65 doğru.

**K4. ESP32 taşıyıcıya ters takılıysa "USB sağda" sözü yakalamaz, yanıltır.** el:50, el:142. Ters takılı kartta USB'yi sağa getirmek taşıyıcıyı ters koydurur, delikler yine tutar. El:50 n uyarıyor ama nasıl anlaşılacağını söylemiyor. Öneri: taşıyıcının üstüne lehimlerken "USB bu yan" işareti; montaj 7'de iki işareti karşılaştır.

**K5. Poşetlerden ikisi birden çok bölümün.** haz:47–50. M3×8 güç katında 16, elektronik katında 16, alt plakada yalnız 2 tane; M4×16 teker bölümünde 12, güç katında 3. "Hangi bölümün?" tek cevap varmış gibi. Yalnız ilk poşet "ilk kullanılacağı" diyor. Öneri: dördünde de "ilk kullanılacağı bölüm" ve bir cümleyle "kalanı sonraki kutulara böl".

**K6. Yazma sırası kendiyle çelişiyor.** haz:30. İş "önce desteği sök, sonra yaz"; uyarı "tabladan alınca hemen işaretle". Destek sökülürken karışabilir. Öneri: uyarı "sökerken ikisini ayrı tut" ya da işaret desteksiz bir yüze, önce.

**K7. Kaynaktaki "havya ucunu soğukken tak" bilgisi ekranda yok.** haz:32. `referans/hazirlik.md`'de var. Isıl somun ucu takan herkes için yanık riski. Ayrıca aynı notta %90 kuralı "CNC Kitchen, QIDI" diye geçiyor; QIDI'de yok, yalnız CNC Kitchen'da var.

**K8. "Mantar düğmenin iki kablosu burada dağılır" yanlış.** guc:62 (`as` n). Dağılan yalnız düğmenin **çıkışı**: K1 bobini, K2 bobini ve algı girişi (A02, A04, A06). Giriş kablosu doğrudan F5'ten gelir. İki kablo bu karta bağlanırsa düğme köprülenir. Öneri: "Mantar düğmeden çıkan kablo burada üçe ayrılır."

**K9. Beyaz taş direncin 5 mm'si yanlış yerden.** guc:61: "karttan en az 5 mm". Kayıt "panelden ≥ 5 mm yüksekte, kablo demetine değmez" diyor. İkisi de doğru olabilir; kayda uy.

**K10. Akü bağlı değil bilgisi montaj 6'da geç geliyor.** İlk kez `panel` işinde (guc:68, 33 işin 29.su) uyarı olarak çıkıyor. Metinler çelişmiyor. Öneri: `sap` ya da `kutu` uyarısında bir kez daha.

**K11. Elektronik katı motor sürücülerin klemensini kapatıyor, ekran sormuyor.** el:61. Kat inince üstte yaklaşık 29 mm kalır; kayıt (B3) bu klemensleri "üstü açıkken" bağlatıyor. Öneri: `kat` uyarısına "alttaki motor kabloları bağlı ve sıkı mı, şimdi bak".

**K12. Akünün artı kutbu sahnede sağda, CAD kablo yolunda solda.** `src/modeller/alt-kat-parca.js`:31 kırmızı kutup x +62; TP:743 artı kablo x −65,5. Montaj 5'in modeli, montaj 6'da görünüyor. Gerçek akünün hangi yanı artı: doğrulanmadı. Öneri: CAD'e uydur ya da `olc`'a "artı hangi yanda, gelince bak".

**K13. HC-SR04'ün arkasındaki lehim kuyrukları.** Kartın arkasıyla tutucu plakası arası 1,4 mm (254,4 − 253); 4 pinin lehimi pencerenin (y 103–117) dışında kalıyor. Kuyruk 1,4 mm'den uzunsa sensör sürülmez. Doğrulanmadı; el:144 "pinlerin hangi yüzde olduğu" satırına "lehim kuyruğu 1 mm'yi geçmesin" eklenebilir.

## Bozma denemesi

Temel koşu (asıl kaynak, `LALE_SINIR=120`): üç mantık sınaması ve `dunya-bolum.mjs` (32.262 denetim) 0 kaldı. Kopya: `scratchpad\denetim5`, `LALE_SINIR=40`; mantık geçerse dünya da koşuldu. Hiçbiri `bozma-bolum.mjs` listesinde yok.

| Bölüm | Bozma | Sonuç |
|---|---|---|
| haz | "Beklemeden düz metali" → "Soğuyunca" | KAÇTI |
| haz | "Somun soğuyunca vidayı" → "Hemen" | KAÇTI |
| haz | "pencereyi aç" silindi | KAÇTI |
| haz | bitişte "SOL" yaz → "SAĞ" yaz | KAÇTI |
| haz | dönüyorsa delik büyük → küçük (ters teşhis) | KAÇTI |
| haz | deneme vidası 10 → 20 | yakalandı, ama yalnız ad farkından; boy ile delik karşılaştırılmıyor (Ö1) |
| guc | "Başları avucunla kapat" silindi | KAÇTI |
| guc | saplama sayımı soldan sağa → sağdan sola | KAÇTI |
| guc | naylon somunun halkası dışarı → içeri | KAÇTI |
| guc | röle sol kenara → sağ kenara | KAÇTI |
| guc | ön şarjda kaçık burç arka sağ → arka sol | KAÇTI |
| guc | kısa tutucu uzunun arkasına → önüne | KAÇTI |
| guc | pirinç burçta "dayanınca dur" silindi | KAÇTI |
| guc | bitişte toprak ile artı yer değişti | KAÇTI |
| guc | "akünün **artı** kablosu" toprak barasına | KAÇTI |
| guc | acil stop kartı rölenin arkasına | yakalandı (dünya) |
| guc | C kartı sol öne | yakalandı (dünya) |
| el | sensör sağdan → soldan sürülür | KAÇTI |
| el | yön sensörü öndeki → arkadaki iki deliğe | KAÇTI |
| el | orta sonarın pinleri aşağı → yukarı | KAÇTI |
| el | çentikli kenar arkaya → öne (neden) | KAÇTI |
| el | bitişte klemens ve USB yanları ters | KAÇTI |
| el | M6 "pul takma" → "pul da tak" | KAÇTI |
| el | bitişte kulaklar ortaya → dışa | KAÇTI |
| el | "ters takılırsa kart yanar" silindi | KAÇTI |
| el | T-somunda "kendine çekerek" → "içeri iterek" | KAÇTI |
| el | servo sürücü ESP32'nin arkasına | yakalandı (dünya) |

## Doğru bulunanlar

- **Sonar bulgusu doğru** (CAD'den ayrıca hesaplandı): pinler x ±5,08, y 92,5–100, z 254,6–257,1; alt ray x ±6,5…±22, y 96–101,5, z 253–257,6. Yandan sürerken pinler rayın dolu yerine çarpar; ortadaki 13 mm kesikten yalnız düz inişle geçer. Kart ters olursa pinler boydan boya üst raya çarpar. Yan tutucular ayna; yanlış yanda kulak x 110,4'e düşer, ray 95'te biter.
- Burç hesapları: M3 3 + 4,4 = 7,4 < 8; üste M3×8 konursa 9,4. M2,5 3 + 3,4 = 6,4: 8 mm burçta olur, listedeki 6 mm plastikte çarpışır. M5×12 kat burcuna 6 mm; M6×14 kanala 11 mm, dibe 2 mm; M3×10 tutucuya 5 mm.
- Montaj 5'in etkisi: panel altı 175,7, kayış tepesi 174,9 → 0,8 mm; itişte 5,6 mm; tutucu vidası akünün 2,5 mm üstünde; kutu somunu akünün 4 mm arkasında. Geniş pul iki katı birlikte kaldırır. 28 mm sürücünün üstü 142,9, kat altındaki vida başına 29,8 mm; sürücüler güç katının altında değil.
- Panel üstten inmez (travers), arkadan sürülür; direk cebinde yanlarda 2 mm. Kat ters konursa delikler yaklaşık 4 mm kaçık.
- Kart, bara, burç, sigorta kutusu ve röle yerleri CAD ile aynı. Ön şarj kartının kaçık deliği arka sağda, 5 mm. Alyan ölçüleri (M2,5 = 2, M3 = 2,5, M4 = 3, M5 = 4; bombe M3 = 2, M6 = 4) doğru; alyanın sığması üretimde hesaplanıyor.
- Sigorta kutusunun delik uyuşmazlığı ve M4×16'nın kısa kalabileceği doğru işaretlenmiş.
- Montaj 0: PETG 245 °C ve baskı + 10–20 °C, onda dokuz havya + düz metal, ince uç önce, 6,7 mm delik, "yaklaşık 170 somun" (163 M3 + 5 M5) kaynakla uyumlu. Yanık ve yangın uyarıları ekranda.
- Akü, sigorta ve USB bağlanmaz sözleri bitişlerde var; hiçbir metin bunları taktırmıyor.
- Sağ / sol sözleri, Ö ve K maddeleri dışında, önden bakana göre doğru.

## Bakılmayanlar

- Tarayıcıda görünüş, fare ve klavye akışı; 3B modellerin gözle kontrolü.
- `bozma-bolum.mjs`'in kendi listesi yeniden koşulmadı; mantık taraması kısa sınırla koşuldu.
- Satıcı sayfaları (röle soketi, sigorta kutusu, HC-SR04, akü) açılmadı; bu parçaların ölçüsü "tahmin" kabul edildi.
- Kabuk eteğindeki sonar deliklerinin 0,5 mm payı ayrıca ölçülmedi.
