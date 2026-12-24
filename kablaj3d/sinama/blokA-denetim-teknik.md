# Teknik denetim: blok A (ders 3, ders 4, robot haritası)

24.12.2026, bağımsız denetçi. Kaynak değiştirilmedi, tarayıcı açılmadı. Aday yapı `s5.html`, md5 `5cbd036ae56b7a95190107ae41f1eedf` (uyuştu).

**Hüküm: bağlantı haritası doğru, ama önce Ö1–Ö6 düzelsin, sonra canlıya konsun.** 0 kritik, 6 önemli, 10 küçük bulgu.

Kritik yok: sözü birebir izleyen kişi yanlış uca tel takmıyor, ders kilitlenmiyor, iki ders de robotu elektriksiz bırakıyor. Önemlilerin dördü, tehlikeli bir arızanın "hepsi öttü / ses yok" diye geçmesi. Biri yanlış sigorta günü, biri uç yapma sırası.

Etiketler: `[ölçüldü]` dersin kendi devre modelinde ya da betikle · `[okundu]` kod, kayıt · `[genel]` genel uygulama bilgisi, gerçek parçada denenmedi. Bu denetimde web'e bakılmadı.
`S3` = `src/dersler/sol-surucu.js`, `S4` = `src/dersler/donusturucu.js`, `DK` = `src/dersler/kaliplar/devre-kalip.js`.

## Kayıtla karşılaştırma: temiz `[ölçüldü + okundu]`

Derslerin son durumunu motorla üretip `kablolar.json` damarlarıyla karşılaştırdım.

| Kablo | Ders sonunda | Sonuç |
| --- | --- | --- |
| G12 | A1 ↔ sol B+, Y1 ↔ sol B−; 12 AWG, sarı pabuç | uyuyor |
| M01, M02 | iki kırmızı M+, iki beyaz M−; siyahın motor eksisi olmadığı söyleniyor | uyuyor |
| N01 | siyah ek GND, mavi ek 3V3, sarı D18 (A), yeşil TX2 = GPIO17 (B) | uyuyor; ek pinler öneri: **Ö2** |
| B01 | RPWM → D25, LPWM → D26, R_EN + L_EN → EN, VCC → 5V, GND; IS boşta ve etiketli | uyuyor |
| G14, G15 | A1 → 7,5 A yuva (bara ucunda) → IN+; IN− → Y1; 16 AWG, mavi pabuç | uyuyor |
| G18 | IN− → Y4 (18 AWG, kırmızı pabuç); + ucu "kutu F4" etiketiyle boşta | uyuyor |
| G19 | OUT+ dibinde 2 A yuva; iki uç boşta ve etiketli | uyuyor |
| SV1, SV2 | A ve B çıkışında; öbür uçlar boşta ve etiketli | uyuyor |
| Bara yığını | A1 ve Y1'de köprüyle 4 pabuç; 12 AWG altta | uyuyor |

## Önemli

### Ö1. Ders 3: 12 V'un enkoder tellerine değip değmediği hiç ölçülmüyor
- **Yer:** `S3`:147 `olc-n01`, :154 `olc-sase`, :160 `olc-12v`.
- **Ne oluyor:** Arka sol motorun kablosunda kırmızı ve beyaz (12 V) ile ESP32'ye giden dört ince tel aynı fişte. `olc-12v` yalnız sürücünün sekiz pinine bakıyor. `olc-sase` ÖN fişin kapalı dört telini ölçüyor, ESP32'ye bağlı ARKA fişi ölçmüyor.
- **Kanıt `[ölçüldü]`:** Şu kısa devrelerin hepsi dersten sessizce geçti: arka fişte kırmızı–mavi, kırmızı–siyah, beyaz–siyah; A1–mavi; A1–sarı; 3V3–5V; arka mavi–şase.
- **Neden önemli:** Ekte ya da fişte kırmızı ile mavi değerse ilk elektrikte ESP32'nin 3,3 V hattına 12 V gider. Ders 1 bunu sağ motorda ölçtürüyordu (`arka-sag.js`:213); ders 3'te kaybolmuş.
- **Öneri:** Fişler çıkıkken ekle: kırmızı uç arka fişin kırmızı deliğinde, siyah uç sırayla siyah, sarı, yeşil, mavi; hepsi susmalı. Aynısını beyaz için yap. `olc-sase`'ye arka fişin dört telini de kat.

### Ö2. Ders 3: elde yapılacak ek 3V3 / GND pinleri ve TX2'nin 1 kΩ direnci ölçülmüyor
- **Yer:** `S3`:138 `esp-n01` (yalnız `bak` sorusu), :147 `olc-n01`.
- **Kanıt `[ölçüldü]`:** Kaynağın kopyasında ek 3V3 ile ek GND köprülerini yer değiştirdim; `mantik.mjs` 0 hata verdi, bütün ölçümler aynı sonucu gösterdi. 1 kΩ'u kaldırınca da ders bir şey görmüyor.
- **Neden önemli:** Bu pinleri biri elde lehimleyecek. Ters olursa enkoder ters beslenir; kayıttaki uyarı "ters bağlanmamalı". Kayıt 1 kΩ'a "zorunlu (D6)" diyor. Ders 1 aynı direnci RX2'de Ω ile ölçtürüyordu.
- **Yan etki:** `olc-n01` "TX2 pinine değdir, ötmeli" diyor ama telin dişi ucunu mu, kartın pinini mi söylemiyor. Direncin öbür yanına değen kişi 1000 görür, ses duymaz ve sağlam teli kopuk sanır.
- **Öneri:** Üç ölçüm ekle: ek 3V3 ↔ ESP32'nin 3V3 pini ötmeli, ek GND ↔ GND ötmeli, TX2 deliği ↔ yeşil tel 2000 kademesinde ≈ 1000. `bilgi`: "Takılı dişi ucun arkasındaki metale değdir."

### Ö3. Ders 4: en pahalı kısa devre (ÇEVRE'de IN+ ↔ OUT+) adımlarda ölçülmüyor
- **Yer:** `S4`:148-150 `olc-kisa`.
- **Ne oluyor:** IN+ ↔ OUT+ yalnız A kartında ölçülüyor. B ve ÇEVRE bitiş listesinde bir `bak` satırı. Öğrenci "sekizi sustu" yazısını görüp üç kartı da ölçtüğünü sanır.
- **Kanıt `[ölçüldü]`:** ÇEVRE IN+–OUT+ ve B IN+–OUT+ kısaları geçti. G19'un yuvadan sonraki artısı ile eksisinin kısası ve G19 yuvasında unutulmuş sigorta da geçti.
- **Neden önemli:** ÇEVRE'de bu kısa, 12 V'u arayüz kartına ve ESP32'ye verir. Dersin kendi sözü: "bütün kartlar yanar".
- **Öneri:** İki dokunuşu adıma al (önce ÇEVRE, sonra B). G19 için iki dokunuş ekle: yuvanın iki yanı birbirine ötmemeli, G19 artı ucu ↔ eksi ucu ötmemeli. Yer açmak için `olc-eksi` ile `olc-ortak` birleşebilir.

### Ö4. Ders 4'te hiç şase ölçümü yok
- **Yer:** `S4`:136-150, aşama 7'nin tamamı.
- **Kanıt `[ölçüldü]`:** A1, A IN+, ÇEVRE IN+, A OUT+, ÇEVRE OUT+, ÇEVRE IN− ve Y4 ile şase arasındaki yedi kısanın yedisi de geçti.
- **Neden önemli:** Ders 3'ün şase ölçümü bu tellerden önce yapıldı. Ders 4 on iki yeni tel, üç kart ve plaka kenarından geçen bir demet ekliyor. Kartların soğutucusu metal; kayıt kısa devreye karşı naylon burç istiyor (`elektrik.md`:312).
- **Öneri:** Ders 3'teki kalıpla: şase ↔ şase ötmeli, sonra A1, üç kartın IN+ ve OUT+ vidaları susmalı, sonda şase yeniden ötmeli. Şu soruyu da ekle: "Soğutucu metal plakaya değiyor mu, naylon burçlar yerinde mi?"

### Ö5. Ders 4: 7,5 A sigortalar için yanlış gün yazıyor
- **Yer:** `S4`:165 bitiş listesi. `GEZI` (:162) ve `kes` (:94) da "ilk elektrik günü" diyor.
- **Ne oluyor:** Ders "G14 ile G15'e 7,5 A, G19'a 2 A … aşama 10'da takılacak" diyor. `sira.json` aşama 10, XL4016 A / B / C hat sigortalarını **takılmayanlar** arasında sayıyor. Bunlar aşama 13'te tek tek takılıyor; her hatta önce yüksüz 6,00 V ölçülüyor.
- **2 A de eksik:** Kayıt önce ÇEVRE çıkışını yüksüz ölçtürüyor (4,90–5,10 V), sigortayı ondan sonra taktırıyor. Ders bunu söylemiyor.
- **Neden önemli:** Üçü birden takılırsa, ayarı kaymış bir kartı yakalayacak son denetim atlanır: ESP32 ve servolar ölçülmemiş gerilim alır.
- **Öneri `[okundu]`:** "G19'un 2 A'i (gri) aşama 10'da, ÇEVRE çıkışı yüksüz 4,90–5,10 V ölçüldükten SONRA. G14 ile G15'in 7,5 A'i (kahverengi) aşama 13'te, tek tek, her hatta önce 6,00 V ölçülerek."

### Ö6. Ders 4: bara ucunu telin boyu belli olmadan yaptırıyor
- **Yer:** `S4`:94-104 (`kes` … `pabuc-kirmizi`). Ders 3'te `S3`:113 `bara-g12` aynı bilgiyi atlıyor.
- **Ne oluyor:** Öğrenci tezgâhta yuvayı lehimliyor, pabucu basıyor, sonra kabloyu robota geçiriyor. Kayıt (`sira.json` aşama 2, öneri) G12–G15 ve G18 için tersini söylüyor: "bara ve sigorta kutusu uçlarını şimdi yapma: kabloyu tahminden uzun bırak, ucu aşama 5'te parça yerindeyken kısalt ve pabuçla".
- **Eksik sayı `[okundu]`:** G14 60, G15 55, G18 55 cm (tahmin) hiç söylenmiyor; yalnız SV1, SV2 ve G19'un boyu var. Ders "takılır" diyor, "yapılır" demiyor.
- **Neden önemli:** Kısa kalan tel gerilir, pabucu ve klemensi zorlar; pabuç ve yuva yeniden yapılır.
- **Öneri:** `kes` adımının `bilgi`'sine: "Gerçekte bu ucu aşama 5'te, tel robottan geçtikten sonra yap. O güne kadar uzun bırak: G14 60, G15 ve G18 55 cm tahmin." Aynı cümle bitiş listesine de girsin.

## Küçük

1. **N01 uzatma telinin rengi** (`S3`:138). Alınan 22 AWG tel dört renk. Kayıtta mavi uzatma B sinyali, kırmızı uzatma 3V3; ders "mavi teli 3V3'e tak" diyor. `olc-n01` karışmayı yakalıyor `[ölçüldü]`. Ders 1'deki "başka renkse iki ucuna aynı renk makaron tak" sözü burada da olmalı.
2. **Ders 4 ölçümünde üst kat** (`S4`:136 sonrası). Vidalara üst katın altından ulaşılıyor, ama katı yana yatırmak söylenmiyor; ders 3 `olc-besleme` söylüyordu `[okundu]`.
3. **`olc-kisa` ve sabit sayı.** OUT+ ↔ eksi arasında kartın geri besleme dirençleri ekranda sabit sayı bırakabilir `[genel]`. Ders 3 "sayı kalırsa dur" öğretti, ders 4 bu farkı açıklamıyor. Modeldeki 5 kΩ varsayım (`DK`:5).
4. **Ders 4'ün bitiş listesi ders 3'ün açık işlerini taşımıyor:** SOL IS onayı, B+ / M+ yazısını ikinci kişinin okuması, B+ ve B− vidalarını bir saat sonra yeniden sıkmak.
5. **Olmayan etiket** (`S4`:140 `olc-g15`). "Hangisinin G15 olduğunu telin üstündeki etiketten oku" diyor, ama G14 ve G15'e etiket takılan adım yok. Kayıt her hattı iki ucundan etiketletiyor; ders 2'deki turuncu işaret makaronu da 3 ve 4'te anılmıyor.
6. **Ölçümün göremediği karışmalar söylenmiyor.** G12, G14, G15 yanlış A saplamasında; G18 eksisi Y1'de; SV1 ile SV2 eksileri yer değişmiş: hepsi "öttü" `[ölçüldü]`. Baralar köprülü olduğu için elektriksel zarar yok, ama Y1'de 5. pabuç olur. A ile ÇEVRE kartının yeri yalnız etiketten anlaşılır. Bir `bak` satırı yeter.
7. **Haritada 38 kablo "tasarlanmış" görünüyor**, kayıtta ise aynı kablolar için "CAD'de tasarlanmış yol yok" yazıyor (G12, G14, G15, G18, M01, B01, SV1, SV2 …) `[ölçüldü]`. Ders 3 ve 4 de "kayıtta çizilmiş bir yol yok" diyor. Söz: "Yol çizimden, robotta ölçülmedi."
8. **Ders 3'te aşama sayacı geri gidiyor:** 4 (Sinyal) → 5 (Akım ucu) → 4 → 6 `[ölçüldü]`.
9. **Komşu pin ve komşu çıkış kısaları** ölçülmüyor: D25–D26, D18–3V3, RPWM–LPWM, 5V–R_EN, A OUT+–ÇEVRE OUT+ `[ölçüldü]`. En azından "komşu uçlar birbirine değmiyor" gözle bakılmalı.
10. **Sınama metindeki tehlikeli sayıları korumuyor** (aşağıdaki tablo).

## Arıza tablosu `[ölçüldü]`

Ders 3: 53 arızanın 32'si, ders 4: 66 arızanın 45'i yakalandı. Görevde sorulanlar:

| Arıza | Ders 3 | Ders 4 |
| --- | --- | --- |
| Kartta + ile − ters | yakalandı | A, B, ÇEVRE yakalandı |
| Pabuçlar A1 / Y1 ters | yakalandı | G14, G15 yakalandı |
| Komşu vida (B+ ↔ M+, B− ↔ M−) | modelde yakalandı; gerçek kartta yazıyı yanlış okuyan yakalayamaz, ders ikinci kişiye okutuyor | – |
| Kopuk eksi | kalın tel yakalandı; ince GND ölçülemez, ders çekerek deniyor | üçü de yakalandı |
| + ile − köprüsü | B+–B−, 5V–GND, 3V3–GND yakalandı | üç kartın girişi ve çıkışı yakalandı; G19 yuvadan sonrası **kaçtı** |
| SV1 / SV2 yer değişimi | – | artılar yakalandı; yalnız eksiler kaçtı (zararsız) |
| IN ile OUT ters | – | üç kartta da yakalandı |
| IN+ ↔ OUT+ kısa | – | A yakalandı; B ve ÇEVRE **kaçtı** |
| ÇEVRE hattı ile A hattı karışmış | – | yakalandı |
| Unutulmuş sigorta | – | G14, G15 yakalandı; G19 **kaçtı** |
| G12 yanlış saplamada (A2, Y2) | kaçtı (bara köprülü) | – |
| 12 V ↔ enkoder telleri | **kaçtı** | – |
| 12 V ↔ şase | A1, M+ yakalandı | **hepsi kaçtı** |

## Yeni bozmalar: 23 deneme, 6 yakalandı, 17 kaçtı `[ölçüldü]`

Kaynağın kopyasında `mantik.mjs` ile. İki denemem daha (ÇEVRE 6 V, makaron lehimden sonra) `bozma.mjs`'te zaten varmış, yakalandı; sayıya katmadım. Yapım raporundaki 168 bozmayı yeniden koşmadım.
- **Yakalanan:** IS "sonra takabilirsin", bitişten IS satırı, yuva kart ucunda, "ötmezse devam et", "etiketsiz takılabilir", IN− / OUT− ayrı.
- **Kaçan, ders 3:** 1 kΩ sorusu silindi; 65 → 25 cm; çatal pabuç uyarısı silindi; "kart yazıları aynadaki gibi"; 1.00 = 10 kΩ; "siyah motorun eksisi"; ek 3V3 pini kopuk.
- **Kaçan, ders 4:** 7,5 A → **30 A**; 2 A → **20 A**; aşama 10 → 5; yuva değeri 15; "mavi 18, kırmızı 16 AWG"; "IN'den 6 V çıkar, OUT'a 12 V girer"; G18 etiketi F1; SV1 etiketi "dağıtım B"; B / ÇEVRE sözü silindi; "yaylı pulu zorla".
- **Öneri:** sigorta değeri, yeri ve günü, AWG–renk eşleşmesi ve boşta uç etiketleri `kablolar.json` ile `sira.json`'dan okunup metinle karşılaştırılsın.

## Temiz

- **Ayna tuzakları:** SAĞ sürücü, D27 / D14, RX2 / D15, B ↔ ÇEVRE ve IN ↔ OUT yanlışları doğru sebeple reddediliyor `[okundu + ölçüldü]`.
- **Yarım kalan uçlar:** A1 / Y1 somununun sıkılmadığı ders 3 listesinin ilk maddesi, ders 4 sıktırıyor. G18 artısı ve sigortasız yuvalar listede. İki bitiş kartı da "HÂLÂ hazır değil" diyor.
- **Fizik ve el işi:** sigortanın bara ucunda durması, pabuç–pense renkleri, makaronun lehimden önce geçmesi, kondansatörün kısa bip'i, "vida sıkılana kadar tel kendi durmaz" doğru.
- **Harita:** 73 kablonun her biri tam bir derste. İki ucu ayrı ayrı denetledim: modelde parçası olan hiçbir uç 45 mm'den uzak değil. 25 kabloda en az bir ucun parçası eşleşmedi, o uçlar denetlenmedi.
- **Ders 1–2:** HEAD ile çalışma kopyasını iş iş karşılaştırdım (84 + 126 iş, 58 974 kayıt: durum, ret sözü, ölçüm): fark 0. Görüntüye bakmadım.
- **Mevcut sınamalar:** `mantik` 17852, `kalip` 399, `harita` 733 denetim, 0 hata.

## Yapım raporuyla tutarsızlıklar (rapor en son okundu)

- N01 renk farkını "kayıtla çelişen 5" diye biliyor, ama öğrenciye söylenmiyor (küçük 1).
- "47 kablo CAD yolundan" ve "CAD'de yolu olmayanlar" listesi, kayıttaki 38 "tasarlanmış yol yok" notundan söz etmiyor (küçük 7).
- Sigorta günü (Ö5) ve uçların tezgâhta yapılması (Ö6) çelişki listesinde yok.

## Bakılmadı

Görüntü, fare ve klavye; gerçek kart, ölçü aleti ve el. XL4016'nın geri besleme direnci ve IN− / OUT− ortaklığı için web'e bakılmadı.
