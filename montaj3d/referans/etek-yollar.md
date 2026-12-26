# Montaj 11 · Etek: sekiz bandın yeri, delikleri, giriş yolu (ölçüm)

Ölçüldü 27.12.2026. Yalnız CAD ağı: hiçbir bant basılmadı, hiçbir adım gerçek parçayla denenmedi. Aynı sayılar kod için `etek-yollar.json` içinde.

İşaretler `kabuk-etek.md` ile aynı: **[C]** CAD ağından ölçüm · **[K]** proje kaydı · **[S]** satıcı bilgisi · **[H]** hesap · **[Ö]** öneri · **[T]** tahmini. "Eski" = `kabuk-etek.md`.
Koordinat (mm): x sağ (önden bakana göre), y yukarı, z öne. Kısa adlar: **os** orta sağ, **ol** orta sol, **ns** ön sağ, **nd** ön dolgu, **nl** ön sol, **as** arka sağ, **ad** arka dolgu, **al** arka sol.

## Önce bunu bil

1. **Sıra:** os → ol → ns → nd → nl → as → ad → al. Zorunlu olan: orta, köşeden önce; sağ köşe → dolgu → sol köşe (§ 4).
2. **İki dolgu şeridi tek düz çizgiyle girer.** Öndeki önden, arkadaki arkadan (ya da yukarıdan). Kayıttaki iki parçalı yol da doğru ama gerekmez (§ 3).
3. **Ön köşe bantları önden düz gelir, yerine 8,9 mm kala perçin somuna takılır.** Düz itilirse braket ucunun 0,8 mm dışa açılması gerekir. Modelde 0,09° döndürülürse esnemeden de geçer, ama payı yalnız 0,05 mm: güvenme, kupon yine gerekli (§ 3).
4. **Ön sol bant yarım tur dönünce arka sağın yerine girer ve dört vidası da tutar.** Yanlış, ancak arka dolgu gelince belli olur (§ 6).
5. **Gerçek ana anahtar (Ø58 × 73) en kötü durumda altındaki kat cıvatasının başına 0,5 mm kalır.** Eski dosya 5 mm diyordu. Saplamalara yalıtkan kapak için yer yok (§ 7).

## Nasıl ölçüldü

| Ne | Yöntem |
|---|---|
| Birinci yol | CAD ağı (`parts.json` + ağ dosyaları). Bandın kenarları engelin üçgenlerini deliyor mu, iki yönde; ayrıca iç içe kalma. Bu iş için yeniden yazıldı, `src/carpisma.js` kullanılmadı |
| İkinci yol | `rehber/veri/robot.glb` (aynı modelin ayrı üretilmiş ağı). Hareket yönünde 0,5 mm aralıklı ışınlar; çarpan yol aralığı doğrudan çıkar |
| Pay | 0,05 mm. Bant herhangi bir yöne 0,05 mm kayınca kurtuluyorsa çarpma sayılmaz (yüz yüze değme) |
| Engeller | 793 parça: kabuktan önce takılan her şey (iskelet, taban, boyun, kafa, omuz yuvası, braketler) + sırada önce gelen bantlar, gömmeleri ve vidaları. Kollar ve gövde kabuğu yok |
| Dahil olmayan | Kablolar (CAD'de yolu yok), plastiğin esnemesi, el, lastiğin ezilmesi |

"Kala": o yönden gelirken ilk çarpmada bandın yerine kalan yol.

**Kod için uyarı [C]:** bakıldığı sırada `etek-veri.js` önceki parçaları kayıttaki adla eşliyordu. 168 parça adı tutmadığı için dışarıda kalıyor: iki ön omni teker, acil stop düğüm kartı, dağıtım kartı C, omuz yuvaları. Etek yüksekliğinde 60 parça. Orta bantta sonucu değiştirmiyor. Köşe bantlarda alttan yaklaşmayı ve takoz yerini etkiler. Çözüm [Ö]: parçayı `modul` alanından seç.

---

## 1. Kimlik

| Bant | Kimlik | Ağ adı | Kutu x / y / z | Kütle g | Ağırlık merkezi x / y / z | Braket |
|---|---|---|---|---|---|---|
| os | p0221 | Etek orta sag | 38 ile 260 / 35 ile 262 / ±99,5 | 206,2 | 208,1 / 180,8 / 0 | z 0 |
| ol | p0222 | Etek orta sol | −260 ile −38 / 35 ile 262 / ±99,5 | 206,2 | −208,1 / 180,8 / 0 | z 0 |
| ns | p0223 | Etek on sag | 26 ile 260 / 35 ile 262 / 87,5 ile 262,5 | 354,2 | 166,2 / 168,0 / 207,1 | z +105 |
| nd | p0226 | Etek dolgu seridi on | −50 ile 38 / 35 ile 262 / 70 ile 262,5 | 102,2 | −3,3 / 198,2 / 212,2 | **yok** |
| nl | p0224 | Etek on sol | −260 ile −38 / 35 ile 262 / 87,5 ile 262,5 | 345,3 | −169,5 / 168,6 / 205,8 | z +105 |
| as | p0219 | Etek arka sag | 26 ile 260 / 35 ile 262 / −262,5 ile −87,5 | 348,3 | 166,9 / 165,6 / −208,8 | z −105 |
| ad | p0225 | Etek dolgu seridi arka | −50 ile 38 / 35 ile 262 / −262,5 ile −70 | 93,3 | −3,7 / 189,3 / −214,2 | **yok** |
| al | p0220 | Etek arka sol | −260 ile −38 / 35 ile 262 / −262,5 ile −87,5 | 344,7 | −169,4 / 167,8 / −206,1 | z −105 |

Kutu ve merkez [C]. Kütle = ağ hacmi × 1,27 g/cm³ × 0,90 doluluk [H]; `kabuk-bom.csv` ile en çok 0,1 g fark. Acil stop ile anahtarın kütlesi dahil değil. **`parts.json` içindeki kutular sekiz bandın hepsinde yanlıştır** (en çok 335 mm şaşar): kutuyu ağdan ölç ya da buradan al [C].

**Kalınlık [C]:** duvar 3,0 (yan, ön, arka, üst plaka). Dudak 1,5. Dil 1,25 (x 258,25; ön ve arkada z 260,75). Dudak ile dil arası 0,25; yalnız gömmelerin çevresi 0,25 yüksektir ve dudağa değer (x 258,5 / z 261,0). Dil 12 mm taşar.

### Kim kimin eşi [C]

| Çift | Dönüşüm | Sonuç |
|---|---|---|
| os ↔ ol | y ekseninde yarım tur | **Aynı parça.** En büyük fark 0,002 mm |
| ns ↔ nl | x aynası | Aynası **değil**: sağda x 26 ile 38 dili ve 2 gömme var, solda düz delikli dudak |
| as ↔ al | x aynası | Aynası değil: sağda dil ve 3 gömme; H2 açıklığı ve gömmeleri yalnız sağda; panel delikleri Ø22,4 ↔ Ø30 |
| ns ↔ as, nl ↔ al | z aynası | Dış biçim ayna (ortak yüzeylerde en çok 0,09 ve 0,11 mm). Fark: önde 2 sonar deliği; arkada y 115 deliği, kapak kabarıkları, panel deliği |
| nd ↔ ad | z aynası | Dış biçim ayna (0,002 mm). Önde 2 sonar deliği, arkada H1 açıklığı ve y 115 delikleri |

Ayna eşi olan parça döndürülerek öbürünün yerine konamaz. Yarım turla yer değiştirebilecek çiftler: os–ol, ns–al, nl–as, nd–ad (§ 6).

---

## 2. Delikler

**Numara kuralı [Ö]:** 1 hep braket deliğidir. Sonra z dikişi (y 60, 85, 200), sonra x dikişi (aşağıdan yukarı). Dolguda 1 numara **yoktur**, numara 2'den başlar.

**Üç delik türü [C]**

| Tür | Dıştan içe ölçü | Arkasında | Vida |
|---|---|---|---|
| **braket** | Ø6,7 × 0,3 baş yatağı, sonra Ø3,4, en içte Ø7,6 × 0,8 cep. Toplam 8,0, baştan başa açık | Braketteki M3 perçin somun (flanş Ø7 × 0,8) | M3×14, baş altı 259,7 |
| **dudak** | Ø3,4 düz delik, 1,5 derin (yan y 200'de 1,3) | Komşu bandın gömmesi | M3×6, **şimdi** takılır |
| **gömme** | Ø4,0 × 6,2, dibi 1,0 mm kapalı | Bandın kendi M3 ısıl gömmesi | Boş kalır; komşu gelince M3×6 |

M5 vida etekte **yoktur**. (M5×18 gövde kabuğunun vidasıdır.)

| Bant | No | Tür | Ağız x / y / z | Eksen (dışa) | Eşi |
|---|---|---|---|---|---|
| os | 1 | braket | 260 / 121 / 0 | +x | Etek braketi sag z+0 |
| os | 2, 3, 4 | gömme | 258,5 / 60, 85 / 93,5 · 223,09 / 200 / 93,5 | +x · yanda eğik | ns 2, 3, 4 |
| os | 5, 6, 7 | gömme | aynı, z −93,5 | aynı | as 2, 3, 4 |
| ol | 1 ile 7 arası | os ile aynı | x eksi işaretli | −x | 2–4 → nl 2–4 · 5–7 → al 2–4 |
| ns | 1 | braket | 260 / 121 / 105 | +x | Etek braketi sag z+105 |
| ns | 2, 3, 4 | dudak | 260 / 60, 85 / 93,5 · 224,20 / 200,66 / 93,5 | +x · yanda eğik | os 2, 3, 4 |
| ns | 5, 6 | gömme | 32 / 60 / 261 · 32 / 200 / 252,4 | +z · önde eğik | nd 2, 3 |
| nd | 2, 3 | dudak | 32 / 60 / 262,5 · 32 / 200,21 / 253,87 | +z · önde eğik | ns 5, 6 |
| nd | 4, 5 | gömme | −44 / 60 / 261 · −44 / 200 / 252,4 | +z · önde eğik | nl 5, 6 |
| nl | 1 | braket | −260 / 121 / 105 | −x | Etek braketi sol z+105 |
| nl | 2, 3, 4 | dudak | −260 / 60, 85 / 93,5 · −224,20 / 200,66 / 93,5 | −x · yanda eğik | ol 2, 3, 4 |
| nl | 5, 6 | dudak | −44 / 60 / 262,5 · −44 / 200,21 / 253,87 | +z · önde eğik | nd 4, 5 |
| as | 1 | braket | 260 / 121 / −105 | +x | Etek braketi sag z-105 |
| as | 2, 3, 4 | dudak | 260 / 60, 85 / −93,5 · 224,20 / 200,66 / −93,5 | +x · yanda eğik | os 5, 6, 7 |
| as | 5, 6, 7 | gömme | 32 / 60, 115 / −261 · 32 / 200 / −252,4 | −z · arkada eğik | ad 2, 3, 4 |
| ad | 2, 3, 4 | dudak | 32 / 60, 115 / −262,5 · 32 / 200,21 / −253,87 | −z · arkada eğik | as 5, 6, 7 |
| ad | 5, 6, 7 | gömme | −44 / 60, 115 / −261 · −44 / 200 / −252,4 | −z · arkada eğik | al 5, 6, 7 |
| al | 1 | braket | −260 / 121 / −105 | −x | Etek braketi sol z-105 |
| al | 2, 3, 4 | dudak | −260 / 60, 85 / −93,5 · −224,20 / 200,66 / −93,5 | −x · yanda eğik | ol 5, 6, 7 |
| al | 5, 6, 7 | dudak | −44 / 60, 115 / −262,5 · −44 / 200,21 / −253,87 | −z · arkada eğik | ad 5, 6, 7 |

Yanda eğik eksen (±0,861; 0,508; 0) = 30,5°. Ön ve arkada (0; 0,142; ±0,990) = 8,2°.
Toplam 6 braket + 22 dudak + 22 gömme. Her dudağın bir gömme eşi var; 22 çiftin hepsi karşılıklı denetlendi [C]. Çift ağızları arası 1,3 ile 1,5 mm.
**Ön dikişlerde y 115 deliği yoktur, arkada vardır** [C]. Gömmesi hiç olmayan tek bant nl'dir (al'nin yalnız 2 kapak gömmesi var). Kapak gömmeleri: as x 50 (2) ve H2 çevresi (4), al x −50 (2); bu bölümde kullanılmaz, boş kalır.

---

## 3. Giriş yolu

Önceki bantlar vidalarıyla takılı.

### Doğru yol

| Bant | Yön | Serbest | Esneme |
|---|---|---|---|
| os | +x'ten düz | baştan sona | yok |
| ol | −x'ten düz | baştan sona | yok |
| ns | +z'den düz, son 8,9 mm'de braket tarafını dışa aç | yerine 8,95 mm kalana dek | 0,77 mm (aşağıda) |
| nd | **+z'den düz** (ya da yukarıdan, en az 8,4 mm önde, sonra geri) | baştan sona | yok |
| nl | +z'den düz, son 8,9 mm ns gibi | yerine 8,95 mm kalana dek | 0,77 mm |
| as (acil stopla) | +x'ten düz | baştan sona | yok |
| ad | **−z'den düz** ya da yukarıdan düz | baştan sona | yok |
| al (anahtarla) | −x'ten düz | baştan sona | yok |

"Baştan sona": birinci yolda bitişe yakın 60 ile 160 mm en çok 1 mm adımla, ikinci yolda 700 mm'ye kadar kesintisiz [C].

### Yanlış yönler: ilk çarpan ve yerine kalan [C]

| Bant | Yukarıdan | Önden | Arkadan | Yandan (kendi yanı) | İçeriden |
|---|---|---|---|---|---|
| os, ol | Son 400 mm'de ilk gövde braketi y530, **311**; sonra y400, 181; sonra ön ve arka etek braketi, 80; en son kendi perçin somunu, 8,9 | z+105 perçin somunu, **113,9** | z−105 perçin somunu, **113,9** | doğru yön | Braketin ucu, 155 |
| ns | Sağ sonar, **82,9**; sonra z+105 somunu, 8,9 | z+105 somunu, **8,9** (doğru yön, esnet) | os, 358 | Sağ sonar, **74,4** | Braketin ucu, 155 |
| nl | Sol sonar, **82,9**; sonra somun, 8,9 | z+105 somunu, **8,9** (doğru yön, esnet) | ol, 358 | Sol sonar, **62,4** | Braketin ucu, 155 |
| nd | Orta sonar, **82,9** | doğru yön | ns'nin dili, 8,7 | Sağdan ns, 306; soldan ol, 228 | ns'nin dili, 8,7 |
| as | z−105 somunu, **8,9** | os, 358 | z−105 somunu, **8,9** | doğru yön | Braketin ucu, 155 |
| ad | doğru yön | as'nin dili, 8,7 | doğru yön | Sağdan as, 306; soldan ol, 228 | as'nin dili, 8,7 |
| al | z−105 somunu, **8,9** | ol, 358 | ad'nin dili, 60 (0,2 mm sıyırma); sonra somun, **8,9** | doğru yön | Braketin ucu, 155 |

- Aşağıdan hiçbiri gelmez: bandın altında yere 35 mm var, bant 227 mm yüksek [H].
- Orta bant daha yüksekten inerse önce kafa kabuğu (1321), omuz yuvası ve üst gövde braketleri çıkar.
- "İçeriden" ve karşı uçtan gelen yönlerde yazılan, yerine en yakın engeldir; daha uzakta şase ve plaka da var.
- Yalnız kalın yazılanı ekranda söz yap: o yönden gerçekten denenebilir.
- ns ile nl'nin yan sayıları farklıdır (74,4 ↔ 62,4): sağ bant 12 mm daha geniş.
- Arka bantlar yukarıdan ve arkadan da son 8,9 mm'ye kadar boştur. "Girmez" yerine "8,9 mm kala somuna takılır" de.

### Ön köşe bantları (K55)

Engel tektir: z+105 braketindeki perçin somunun flanşı (0,8 mm). Banda yerinin 0,35 ile 8,95 mm önünde değer [C].

| Yol | Gereken esneme | Kaynak |
|---|---|---|
| Düz geri it | braket ucu 0,77 mm dışa açılmalı | [C], 0,05 payla |
| Önce 0,54 mm dışa kaydır, sonra it | 0,23 mm. 0,54 = sonar burnunun (Ø16) delikte (Ø17) izin verdiği | [C] |
| Hafif döndür (aşağıda) | **modelde 0** | [C], iki bantta da |

Döndürerek geçiş, "dışa / öne / açı" sırasıyla, merkez braket deliği: 0 / 10 / 0 → 0,79 / 10 / 0,092° → 0,79 / 0,3 / 0,092° → 0,4 / 0,3 / 0,046° → 0 / 0 / 0. Yani bandı braket tarafı aralık dursun diye çevir, yerine it, en son braket tarafını içeri bastır.
Pay yalnız 0,05 mm. Baskı toleransı bundan büyüktür. **Sonuç: "biraz esnet" sözü kalsın, kupon basılsın.** Kazanç şu: zorlamak yerine "önce geri it, en son braket tarafını içeri bastır" sırası öğretilebilir [Ö].
Kupon yönergesi (`etek-kuponu.json`) üst parçanın dönmemesini istiyor; bu yüzden gerçek banttan daha zor bir denemedir.

Kayıttaki "10 mm önde yandan, sonra geri" yolu da serbesttir; en az 8,6 mm önde olmalı (8,4'te somuna değer) [C]. Önden düz gelmek aynı yere varır ve tek çizgidir.

---

## 4. Sıra ve vidalar

### Ters sırada ne olur [C]

| Yanlış | Sonuç |
|---|---|
| Köşe, ortadan önce | Köşe tek başına girer. Sonra gelen orta 9,8 mm kala köşenin dudağına çarpar. Orta yalnız yandan girebildiği için köşe sökülür |
| nd, ns'den önce | ns önden gelirken 8,7 mm kala dolgunun dudağına çarpar; yandan da sonar tutar. Dolgu sökülür |
| nl, nd'den önce | nd 8,7 mm kala nl'nin dudağına çarpar |
| al, ad'den önce | ad arkadan 8,7 mm, yukarıdan 143 mm kala al'nin dudağına çarpar. Dolguyu sağa kaydırıp sokmak da olmaz: os'ye çarpar |
| ad, as'den önce | as yandan yine girer, çarpma yok. Ama dolgu o sırada hiçbir yere vidalı değildir: as'nin diline ve al'ye tutunur |
| Ön yerine önce arka | Fark etmez: ön ve arka birbirine değmez |

### Alyan her vidaya ulaşır mı [C]

28 vidanın hepsine, bütün bantlar kapalıyken ve başlar 2 mm gevşekken bakıldı. **Hepsi 2 mm alyan, hepsine ulaşılır.** Baş ekseninde en az 300 mm boş. 16 mm kısa uç da uzun uç da tam tur döner (50 mm kolla).
Tek darlık y 60 vidaları: 80 mm kollu alyanın kısa ucu yuvadayken uzun kol yere değer, 277° serbest kalır [H]. Uzun ucu yuvaya sok. Y 85'te 80 mm kol yaklaşık 4 mm payla döner [H].
Yani "önce hepsi gevşek, sonra dikişler, sonra braketler" düzeni **kurulabilir**. Gevşek duran başlar sonraki bandın yoluna girmez.

### Neden önce dikiş, sonra braket [H]

Vida Ø3, delik Ø3,4: her yana 0,2 mm. Braket vidası çevresinde bu kadar dönme payı biter:

| Bant | En uzak delik | Açı |
|---|---|---|
| Orta | y 200, z ±93,5 | 0,09° |
| Köşe, yan dikiş | y 200 | 0,14° |
| Köşe, ön ya da arka dikiş | y 60, x 32 / −44 | **0,07°** |

Bant başına sıra [Ö]: 1 elle → dikişler elle → dikişleri sık → 1'i sık. Dolguda yalnız dikişler. Ortanın 1 numarası, iki köşesi bağlanınca yeniden sıkılır.

---

## 5. Bırakınca durur mu

| Bant | Kendi alt kenarında | Ne olur | Takoz (35 mm) x / z |
|---|---|---|---|
| os, ol | **Durmaz**: ağırlık merkezi kenarın 49 mm içinde | Robota doğru yatar; 0,1°'de braketin ucuna dayanır. Alt kenar dışa kayarsa düşer | ±250 ile ±320 / ±30 |
| ns, nl | **Durur**: L biçimli kenarın 41 ve 38 mm içinde; 17° ve 16° yatınca devrilir | Yerinde ama vidasızken önden tutan yok | ±250 ile ±320 / 150 ile 210 ve ±80 ile ±140 / 252 ile 322 |
| nd, ad | **Durmaz**: merkez kenarın 47 ve 45 mm içinde | İçe yatar; 0,1°'de sağ köşenin diline dayanır. Dışa doğru 20°'ye kadar tutan yok | ±30 / önde 252 ile 322, arkada −322 ile −252 |
| as, al | **Durur**: 43 ve 38 mm; 18° ve 16° | Aynı | ±250 ile ±320 / −210 ile −150 ve ±80 ile ±140 / −322 ile −252 |

- Merkez ve taban [C], açı [H]. Takozların yeri ve 80 mm dışa çekme yolu boş [C]. Köşede iki takoz: biri yan duvarın, biri ön ya da arka duvarın altında.
- Tek braket vidasında köşe bant da döner: merkez vidanın 101 ile 104 mm önünde ya da arkasındadır [C].
- **Takoz ne zaman çekilir [H]:** köşede kendi braket vidası ve bir dikiş vidası sıkılınca. Dolguda sağ dikişinin vidaları sıkılınca (aralarında 140 mm var). Ortada, komşu köşenin braketi ve en az iki dikiş vidası sıkılınca.
- Yükseklik ayarı: cep Ø7,6, flanş Ø7, yani 0,3 mm. Lastik ezilmesi bundan büyük olabilir; kartonla ayarla (denetim Ö8).

---

## 6. Karışabilecek bantlar [C]

| Eldeki → konan yer | Duruş | Sonuç |
|---|---|---|
| os ↔ ol | yarım tur | **Uyar**, aynı parça. Numaralar kayar: os'nin ön deliği ol'de arkaya geçer |
| **nl → as'nin yeri** | yarım tur | **Girer, 4 vidası da tutar.** Yanlış: x 38 dili ve 3 gömmesi yok, arka dolgunun 2, 3, 4 numarası boşa gelir. Arkada iki sonar deliği açık kalır, acil stop deliği yoktur |
| ns → al'nin yeri | yarım tur | 24 mm kala dili arka dolgunun diline çarpar |
| al → ns'nin yeri | yarım tur | 8,5 mm kala sağ sonara dayanır: önünde sonar deliği yok |
| as → nl'nin yeri | yarım tur | 9 mm kalana dek boş gelir. Sonra dili ön dolguya, az sonra ön yüzü sol sonara çarpar: sonar deliği yok |
| nd → ad'nin yeri | yarım tur | 8,7 mm kala as'ye çarpar: dili ters yanda |
| ad → nd'nin yeri | yarım tur | 8,7 mm kala ns'ye ve orta sonara çarpar |
| Sağ köşe → aynı uçtaki sol köşe | baş aşağı | Braket deliği y 176 olur, somun y 121: 55 mm kaçar |

**Tanıma [Ö]:** önde iki yuvarlak sonar deliği var. Arkada panel deliği var: küçük olan (Ø22,4) sağ, büyük olan (Ø30) sol. Sağ köşelerde x 26'ya taşan ince dil var, sol köşelerde yok.

---

## 7. Acil stop ve ana anahtar

| | Acil stop | Ana anahtar (ASW-A01) |
|---|---|---|
| Bant | as, üst plaka | al, üst plaka |
| Delik | x 117,41 / z −200, **Ø22,4** [C] | x −117,41 / z −200, **Ø30,0** [C], çap [T] |
| Nereden | Mantar üstten, kontak gövdesi alttan [K] | Gövde alttan [K] |
| CAD gövdesi | 42 × 30, y 214 ile 262 | 50 × 50 × 40, y 216 ile 256 [T] |
| Gövdenin altında boş | 34,5 mm (güç paneli y 179,5) [C] | 36,5 mm CAD ile |
| Plaka altı toplam | 79,5 mm [C] | 79,5 mm; kat cıvatası başının üstünde 73,5 mm [C] |
| Somunu nereden | Alttan [K, T]; ölçüsü **kayıtta yok** | Tutturması **kayıtta yok** |
| Alet için yarıçap | Delik ekseninden 42 mm; sonra bandın arka duvarı [C] | 42 mm [C] |
| Ne zaman takılır | Masada, banttan önce | Masada, banttan önce |

**Gerçek anahtar:** Ø58 × 73, saplama 22 [S]. 73 mm'nin hepsi plaka altında kalırsa alt yüzü y 186,0. Altında sol arka kat cıvatası M5×12 var: x −119, z −230, başının üstü y 185,5. **Kalan 0,5 mm** [C]. Kat burçlarına 1,2 mm pul konduysa cıvata yükselir ve çarpar [H]. Kol üstte kalıyorsa yer artar: gelince ölç. Yandan giriş bu zarfla da serbest [C].

### Teller

Boylar kayıttaki tahmin [K, T]. Uzaklık parça merkezleri arası [C]. "Yana": bant yerinden ne kadar açıkken tel yetişir.

| Tel | Düz / dik yol | Boy | Gergin en çok yana | Dik döşenirse yana | Bant 150 mm yandayken gereken dik yol |
|---|---|---|---|---|---|
| A01 | 124 / 161 | 200 | 78 | **39** | 311 |
| A02 | 241 / 330 | 450 | 214 | 120 | 480 |
| G03 | 244 / 346 | 450 | 212 | 104 | 496 |
| G04 | 124 / 159 | 200 | 78 | **41** | 309 |
| G07 | 284 / 347 | 450 | 323 | 103 | 497 |

- **Acil stop telleri:** as yerine oturunca arka taraf hâlâ açıktır (ad ve al yok). Kontak bandın iç kenarından 58 mm içeride, altında 34,5 mm boş [C]. Yani A01 ve A02 bant takıldıktan **sonra**, ad'den **önce** bağlanabilir. El sığması ölçülmedi. Tel uzunsa bant yerine itilmeden bağlamak daha rahat [Ö].
- **Anahtar telleri:** al son banttır, arkası kapanır. Teller bant **itilmeden** bağlanmalı. G04 bugünkü boyuyla bandı en çok 41 ile 78 mm açık tutar; iki pabuç ve somun için dar. G04 için en az 310 mm dik yol + pay, yaklaşık 400 mm [Ö].
- Bant itilirken teller katın üstünde, plakanın altında durmalı: al'nin dudağı ile ad'nin dili arası 0,25 mm, orada tel kalmamalı [C].
- G06'nın anahtar ucu ilk şarja kadar bantlı kalır (`blokC-gercekler.md` § 2).

---

## 8. Çelişkiler

| # | Bir kaynak | Bu ölçüm | Hangisi ve neden |
|---|---|---|---|
| 1 | Arka dolgu "yalnız yukarıdan" (eski § 4, `rehber` F1, `F10d:193`) | Arkadan düz de serbest: 0,5 ile 120 mm arası her 0,5 mm boş | **Bu.** İki yöntem aynı. Eski ölçümün neden kapalı dediği kayıttan anlaşılmıyor |
| 2 | Ön dolgu "düz yol yok, iki parçalı" (`F10d:192`) | +z düz serbest | **Bu.** Aynı kaynak da ilk 10 mm'yi +z'de serbest buluyor; devamında engel yok |
| 3 | K55: iki bacaklı yol yok, esnetme şart (`F10e` § 7) | 0,09° döndürerek modelde esnemeden geçer | İkisi de doğru: F10e döndürmeyi denemedi. Payı 0,05 mm olduğu için **karar değişmez** |
| 4 | Somun engeli 1–7 ya da 1–8 mm (`rehber`), 0,5–8,5 (kupon) | 0,35–8,95 | **Bu**; fark adım aralığından |
| 5 | Sonar engeli +x'te 1–73, −x'te 1–61 (`rehber`) | 74,4 ve 62,4 | **Bu**; rehber 2 mm adımla ölçmüş |
| 6 | Anahtar altında en kötü 5 mm (eski § 9) | 0,5 mm | **Bu.** Eski hesap panelin üstünü almış, kat cıvatasının başını almamış |
| 7 | Ders 8: iki saplama hep kapak içinde (`ana-hat.js`) | Etekte gerçek anahtarın altında en çok 6,5 mm, cıvata üstünde 0,5 mm | Derin kapak sığmaz. **Karar gerekli** |
| 8 | Kayıt telleri F1'de "K1'de bırakılan uç" sayıyor; saplama M5 (`kablolar.json`) | Ders 8 ve 9 geçici kutuya bağlıyor; saplama M10 | **Dersler** daha yeni. Söküp taşıma hiçbir derste yazılı değil |
| 9 | Rehber al vidalandıktan sonra telleri bağlatıyor | Arka kapalı, en yakın açıklık H1, 56 ile 60 mm (eski § 5) | **Önce tel, sonra bant** |
| 10 | Ön omni ↔ yan duvar 30 mm (eski § 3, `omni-gunluk`) | Teker yüzünden 41, cıvata başından 37,5 | **Bu**, bugünkü ağda teker x 187 ile 216, duvar 257 |
| 11 | A01 payı 42, G04 payı 40 (eski § 5) | 39 ve 41 | Önemsiz: merkez farkı |
| 12 | Alyan uzun kolu 80 mm (eski § 2) | Proje kodunda 50 mm (`duzeltme.js`) | Açık. İkisi de tahmin; yalnız y 60'ta fark eder |

Uyan sayılar: 113,9 mm (denetim Ö3: 114), elektronik katı payı 3,8, ön omni 11,0, arka teker 12,0, kütleler, 22 + 6 vida, 30 gömme.

---

## 9. İki yoldan ölçülenler

| # | Sayı | Birinci yol | İkinci yol |
|---|---|---|---|
| 1 | os önden | 113,94 | 113,92 |
| 2 | os arkadan | 113,94 | 113,95 |
| 3 | nl yukarıdan, sonar | 82,94 | 82,89 |
| 4 | nd yukarıdan, sonar | 82,95 | 82,89 |
| 5 | ns yandan, sonar | 74,38 | 74,36 |
| 6 | nl yandan, sonar | 62,38 | 62,36 |
| 7 | nl önden, somun | 8,94 | 8,95 |
| 8 | as arkadan, somun | 8,95 | 8,95 |
| 9 | al arkadan, somun | 8,96 | 8,93 |
| 10 | as ve al yukarıdan, somun | 8,95 | 8,89 |
| 11 | os, ns takılıyken | 9,5 (0,5 adım) | 9,81 |
| 12 | nd, nl takılıyken | 8,5 (0,5 adım) | 8,72 |
| 13 | os hacmi mm³ | 180.398 | 180.424 |
| 14 | as ağırlık merkezi | 166,9 / 165,6 / −208,8 | 166,7 / 165,7 / −208,8 |
| 15 | Delik yerleri (22 çift) | Banttaki silindir | CAD vida ve gömme kutuları |

**Tutmayan tek yer:** al arkadan gelirken 60 mm kala H1 kabarığı arka dolgunun dilini 0,2 mm sıyırıyor. Işın aralığı 0,5 mm olduğu için ikinci yol bunu görmedi.

---

## 10. Ölçülemeyen

- Gerçek esneme kuvveti, bandın çatlayıp çatlamayacağı, baskı çarpılması: kupon basılmadı.
- Perçin somunun gerçek flanşı (0,8 mm tahmini). K55 sayılarının hepsi buna bağlı.
- Kablo demetlerinin yeri ve bandın arkasında sıkışıp sıkışmayacağı: CAD'de yol yok.
- Elin sığması: yalnız boşluklar ölçüldü.
- Acil stop (NP2 BE102) ve anahtarın panel somunu, kolun plaka üstünde kalan payı, sıkma değerleri: kayıtta yok.
- XT60 şarj girişinin yeri: hiçbir bantta deliği yok.

## 11. Kalıbı zorlayacaklar

| Bant | Neden |
|---|---|
| nd, ad | Braket yok, 1 numara yok, yön z. Dikişin yarısı bugünün vidası, yarısı sonrakinin |
| ns, nl | İki parçalı yol (düz gel, son 8,9 mm bastır), iki yönde delik |
| nl, al | 6 ve 7 vida, hiç gömmesiz kenarlar, iki ayrı komşu |
| as, al | Bant bir yükle (acil stop, anahtar) birlikte gelir; telin sırası bandınkine bağlı |

İlk sınama için en uygunu **as**, acil stopsuz: düz yandan girer, 1 braket + 3 dudak + 3 gömme ile üç delik türünü birden gösterir. (Denetimin önerisiyle aynı.)
