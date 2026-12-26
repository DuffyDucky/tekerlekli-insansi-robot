# İskelet ve alt plaka: gerçek ürün bilgisi

23.12.2026, MODEL ajanı. Ölçüler `src/duzeltme-iskelet.js` içinde, modeller `src/modeller/` altında.
Güven: **üretici** / **satıcı** / **genel bilgi** / **hesap** (çizimden okunan ölçüyle) / **tahmin** / **bulunamadı**.

## BÖLÜM için kısa cevap
- **Sıra tuzağı KALIR.** Üreticinin montaj videosunda gizli köşenin uzun ayağı profilin yalnız UCUNDAN sürülüyor, öbür profil sonra üstten kısa ayağa geçiyor. Ağızdan (yandan) takma hiçbir kaynakta yok ve geometri hesabı da girmediğini söylüyor (§ 2).
- **Uzun ayak (40,5) uzun raya, kısa ayak (27) ara raya** girer (videoda uzun ayak kesintisiz profilde).
- **Gizli köşenin deliği M8, listedeki set vida M6×10: UYMAZ.** M8 set vida, alyan **4 mm** (3 değil). Simülasyon M8 göstersin; vidanın boyu yazılmasın.
- **40'lık profile sığması BELİRSİZ.** Ürün 45'lik profil için. Bitiş kartına ve "parça gelince bak"a: "8 tane almadan önce bir taneyle dene".
- **T-somun:** ağızdan uzunlamasına girer, **saat yönünde 90°** çevrilince enine oturur ve dayanır. Profil ucu kapalıyken de, sonradan da takılır. "Önce yerleştir, sonra kanal kapanır" bu somun için YANLIŞ.
- Boyun için iki T-somun iş değil, bitişte not (somun üstten sonradan girer).
- **Geniş köşenin deliği 9 mm:** M6 başı (Ø10) kenara ancak basar, pul şart. Ayak kalınlığı CAD'dekinden fazla (≈ 7): M6×16 somuna ≈ 4,5 mm diş verir, M6×20 daha uygun (hesap; parça gelince ölç).
- Alyan: M6 cıvata 5, M8 set vida 4, M3 cıvata 2,5.

## 1. 40×40 ağır, kanal 10 kesiti
| Ölçü | Satın alınan (CNC Marketi çizimi [3]) | CAD | Fark |
|---|---|---|---|
| Kanal ağzı | 10,2; ilk 1,5 mm'de 12 | 10,2 | basamak yok |
| Dudak kalınlığı | 5,9 | 4,3 | +1,6 |
| İç genişlik | 20,3 | 20 | ≈ aynı |
| Dudak altı derinlik | ≈ 7,05 (çizimden ölçüldü) | 7,5 | −0,45 |
| Yüzden kanal tabanı | ≈ 12,95 (çizimden ölçüldü) | 11,8 | +1,15 |
| Düz taban eni | ≈ 8,3; iki yanı R3 ve 45° duvar | 13 | dar |
| Orta delik | Ø8,8, sekiz çentikli | Ø9 | |
| Köşe boşlukları | 5,85 kare | Ø5,1 yuvarlak | biçim farklı |
| Dış köşe | R2 | R1,5 | |
| Ağırlık | 1,650 kg/m, 608,9 mm² | 1,99 kg/m, 732 mm² | CAD ≈ %20 ağır |

Güven: satıcı. Doğuş Kalıp'ın K10 ağır profili de 1,64 kg/m, 6,12 cm² (üretici [7]), ama köşe delikleri Ø5,1 yuvarlak: iki satıcının profili aynı kalıptan değil.
CAD'in 1,99 kg/m değeri Doğuş'un **kanal 8** ağır profilinin değeri (kod 1.1.08.040040.01, 7,32 cm², 1,99 kg/m [8]); alan da birebir aynı.

## 2. 45×45 K10 gizli köşe (stok kodu 2.1.010.10.00, Doğuş Kalıp; satıcı CNC Marketi)
| Soru | Cevap | Güven |
|---|---|---|
| Ayaklar | 27 ve 40,5 mm (dıştan dışa; eşit değil), boyun eni 10, flanş eni 17 | üretici çizimi [1], satıcı [2] |
| Kalınlık | bir ayak toplam ≈ 8,1; flanş ≈ 4,7; flanş iki yanda boyundan ≈ 1,7 içeride | hesap (üretici çiziminden ölçüldü, ±0,2) |
| Vida | ayak başına bir **M8** dişli delik, M8 başsız vida | üretici çizimi [1], satıcı [2] |
| Vida ürünle geliyor mu | Fotoğrafta takılı görünüyor, metinde yazmıyor | belirsiz |
| Malzeme | zamak (çinko döküm), 41 g | üretici [1] |
| Ağızdan girer mi | **Hayır, yalnız uçtan.** Montaj videosunda uzun ayak profil ucundan sürülüyor, ikinci profil kısa ayağın üstüne iniyor | üretici videosu [1] + hesap (aşağıda) |
| 40'lık profile girer mi | **Belirsiz.** Satıcı uyumlu profil olarak yalnız 45×45 hafif / ağır / radyuslu sayıyor. Dudağın altı 45'likte 9,5, 40'lık ağırda ≈ 7,05 mm derin; keskin köşeli flanş 40'lığın eğik kanal duvarına ≈ 0,8 mm (derinlikte) çarpar. Gerçek dökümün köşeleri yuvarlak (fotoğraf), bu yüzden kıl payı girebilir | satıcı [2][3][4] + hesap |
| 40'lık seçenek | Yok: üretici yalnız 20×25, 30×30 ve 45×45 yapıyor | üretici listesi [5] |
| Dayanım | "Çerçeve ve pano gibi mukavemet **gerektirmeyen** uygulamalar" | üretici [1] |

CAD farkı: CAD ayak 26 + 26 eşit, M6 delik, M6×10 vida, çelik (hepsi "tahmini"). Gerçek: 40,5 + 27, M8, zamak.

### Neden "yalnız uçtan" (hesap)
Üretici çiziminden okunan kesit (en 17, flanş 4,7, toplam 8,1) ile iki profilin kesit çizimi, yana kaydırma + yuvarlama uzayında arandı
(ızgara 0,1–0,2 mm, açı 2°; öbür ayak var / yok, flanş köşesi 0 / 0,8 / 1,5 mm kırık): 40'lık ve 45'lik profilde **hiçbir duruşta ağızdan girmiyor**.
Denetim: aynı arama 10,1 mm enli düz parçayı ağızdan içeri sokabiliyor, yani yöntem "girer" de diyebiliyor.
Kısa ayağı somun gibi çevirerek sokmak da olmaz: flanşı kanal boyunca ≈ 13,7 mm, ağız 10,2.
Aynı hesapta 40'lık profile UÇTAN girmesi flanş köşesinin en az ≈ 0,8 mm kırık olmasına bağlı.
**Tuzak ne zaman geçerli:** köşeler önce ara raya takılıp uzun raya sürülürse. Üreticinin videosundaki yolda (dört köşe önce uzun rayın ucundan
sırayla sürülür, ara raylar sonra kısa ayakların üstüne geçer) ara rayların sırası serbesttir; ortadaki rayın iki köşesi yine de önce sürülmelidir.

## 3. Tırtıllı T-somun M6 K10 (2.1.001.10.06)
| Soru | Cevap | Güven |
|---|---|---|
| Ölçü | boy 19, en 10, yükseklik 8,7; ağızdaki boyun 9,8 en, 3 yüksek; kanatlar 5,7. Üretici çizimi 8,5 ve 2,5 yazıyor (kanatlar 6,0) | satıcı çizimi [6], üretici çizimi [19] |
| Nasıl girer | Kanala önden, uzunlamasına (10 mm en, 10,2 mm ağızdan geçer) | satıcı [6] |
| Nasıl kilitlenir | Saat yönünde çevrilir; 19 mm boy kanalın içinde enine gelir, boyun ağızda kalır. Boynun iki çapraz köşesi yuvarlak, öbür ikisi köşeli: 90°'de dayanır, ters yöne dönmez | satıcı metni + montaj çizimi [6]; ters yöne dönmeme çizimden yorum |
| Kapalı uçlu profile sonradan | **Evet.** "Profil ucunu açmanız gerekmediği için kurulmuş çerçeveye sonradan parça eklerken kullanılır" | satıcı [6] |
| Tırtıl | Kanatların ÜST (dışa bakan) yüzünde; cıvata sıkılınca kanal dudağının altına tutunur | satıcı [6] |
| Cıvata boyu | parça kalınlığı + 8,7 civarı; fazla uzun cıvata kanal tabanına dayanır ve parçayı sıkmaz | satıcı [6] |

CAD farkı: CAD "çekiç somun" 16 × 10 × 5, ağızda boynu yok. Eski rehberin "sonra kanal kapanır, önce yerleştir" sözü uçtan sürülen T kanal somunu için doğrudur, bu somun için değil.

## 4. Geniş köşe 40×40 K10
| Soru | Cevap | Güven |
|---|---|---|
| Dış ölçü | CNC Marketi: 37 × 37, en 37,7, yanlar kavisli [9]. Doğuş 2.2.001.10.4040.33 (Otomasyoncu'nun sattığı): 37 × 37 × 37, yanlar düz üçgen, 43 g [10][11] | satıcı / üretici |
| Delik | Ayak başına bir uzun delik, **eni 9 mm**. Boy ≈ 17, dış köşeden ≈ 12–29 (çizimden, ±1) | üretici / hesap |
| Kama | Ayak altında ağza giren çıkıntı var ("tırnaklar profil kanalına oturur" [9]); ölçüsü yazmıyor, modelde 9,8 × 1,2 | tahmin |
| Ayak kalınlığı | Yazmıyor. Doğuş çiziminden 6,6–7,2, 43 g ağırlıkla uyumlu; CNC Marketi çiziminden ≈ 9. CAD 4,5 | hesap, ±1 |
| M6×16 + pul diş payı | Ayak 7 ise cıvata yüzden 7,4 içeri girer, somunun ilk dişi 2,9'da: **4,5 mm diş** (≈ 4,5 tur). Ayak 9 ise 2,5 mm. CAD'in hesabı 5,6'ydı (ayak 4,5; somun 5) | hesap |
| M6×20 olursa | 11,4 içeri, 8,5 mm diş, tabana 1,5 mm kalır. Satıcının kuralı (parça + 8,7) da 17,3 mm ister | hesap |

CAD "9"u kama eni, deliği 6,6 sanıyor; iki çizimde de 9 deliğin eni. Sonuç: M6 başı (Ø10) deliğin iki yanına yalnız 0,5 mm basar, **pul (Ø12) şart**.
**Satın almadan önce:** bir geniş köşenin ayağını ölç; 5,5'ten kalınsa M6×20 al.

## Alt plaka cıvatası
M6×14, plaka 3, pul yok: 11 mm içeri girer, 8,1 mm diş, tabana 1,95 mm kalır (hesap). Uygun.

## 5. DIN 913 ve DIN 916
| | uç | M6 alyan | M8 alyan | M6 uç çapı | M8 uç çapı | Kaynak |
|---|---|---|---|---|---|---|
| DIN 913 (≈ ISO 4026) | düz | 3 | 4 | 4 | 5,5 | [12] |
| DIN 916 (≈ ISO 4029) | çukur (halka iz bırakır) | 3 | 4 | 3 | 5 | [13] |

Güven: standart tablosu (fasten.it). İkisinde alyan aynı; fark yalnız uçta. Ama gizli köşe M8 istiyor (soru 2): gereken 16 × M8, **alyan 4**.
Boy hiçbir kaynakta yok; model 10 mm çizer (tahmin: tabandan ölçülünce ucu yüzün 2,95 altında kalır).

## 6. Alyan kolları (dıştan dışa, mm)
| Ağız | kısa | uzun | Kaynak |
|---|---|---|---|
| 2,5 | 18 | 56 | [14], `src/duzeltme.js` ile aynı |
| 3 | 20 | 63 | [14], `src/duzeltme.js` ile aynı |
| 4 | 25 | 70 | [14] |
| 5 | 28 | 80 | [14] |

Güven: satıcı (RS). ISO 2936 kolları 3–5 mm daha uzundur; sığma kısa olanla hesaplanır.

## 7. Yaygın yapılış
- Köşeler gevşek kurulur, parçalar gönye / bloğa dayanıp kareye alınır, sonra sıkılır: Jubilee dış çerçeve kılavuzu [15]. Aynı kılavuz: iç köşenin bir vidası sıkılırken köşe kayar, bu yüzden sonuna yaklaşınca iki vida arasında gidip gelinir.
- Çerçeve düz bir yüzeyde kurulur, köşegenler ölçülüp düzeltilir: VertigoMk1 [16].
- İki köşegen eşitse çerçeve kare; hedef köşegen √(a² + b²): Firgelli [17]. Bizde dış ölçü 270 × 500 → 568,2 mm (hesap).
- Köşegen burulmayı göstermez; düz yüzeyde sallanıyor mu diye ayrıca bakılır (genel bilgi).
- Geniş köşede üreticinin sırası: cıvata + pul + somun köşeye gevşek takılır, somunla birlikte kanala oturtulur, öbür profil gelir, sonra sıkılır [10] (video).
Güven: genel bilgi, üç bağımsız kaynak. Tork yazılmadı.

## Burç
Robotistan 8 mm M3 dişi-dişi aralayıcı: altıgen, naylon, beyaz [18]. Anahtar ağzı sayfada yok; model CAD'inkini kullanır (tahmin). M3×6 alttan, plaka 3 mm: burca 3 mm diş girer (hesap).

## Satın alma listesiyle çelişkiler
1. Set vida satırı 16 × M6×10 DIN 916 → gizli köşenin deliği M8. M6 delikten boşa düşer.
2. Gizli köşe 45'lik profil için; 40'lığa girmesi belirsiz ve üretici "mukavemet gerektirmeyen" iş için diyor. Şasede kullanılacaksa bir taneyle dene.
3. M6×16 geniş köşede kısa kalabilir (M6×20 daha uygun görünüyor).
4. Profil satırı gövde direğini 1.185,5 yazıyor (1,65 m'lik robot); güncel CAD 1115,5. Kestirmeden önce boyu CAD'den al.

## Kaynaklar
[1] https://www.doguskalip.com.tr/Urun/2635/45x45-gizli-kose-baglanti-parcasi (ölçü çizimi + "Montaj Videosu")
[2] https://www.cnc-marketi.com/urun/45x45-gizli-kose-baglanti-90-k10
[3] https://www.cnc-marketi.com/urun/40x40-sigma-profil-10-kanal-agir-tip (kesit çizimi)
[4] https://www.cnc-marketi.com/urun/sigma-profil-45x45-sigma-profil-10-kanal-agir-tip (kesit çizimi)
[5] https://www.doguskalip.com.tr/Urunler/63/gizli-kose-baglanti-parcalari
[6] https://www.cnc-marketi.com/urun/10-kanal-profil-tirtilli-somunu-m6 (ölçü ve montaj çizimi)
[7] https://www.doguskalip.com.tr/Urun/5304/40x40-agir-sigma-profil
[8] https://www.doguskalip.com.tr/Urun/1090/40x40-agir-sigma-profil
[9] https://www.cnc-marketi.com/urun/genis-kose-baglanti-40x40-k10
[10] https://www.doguskalip.com.tr/Urun/7121/40x40-genis-kose-baglanti-parcasi (ölçü çizimi + "Montaj Videosu")
[11] https://www.otomasyoncu.net/urun/40x40-kose-baglanti-genis
[12] https://fasten.it/Norms/Norm/DIN_913
[13] https://fasten.it/Norms/Norm/DIN_916
[14] https://static.chipdip.ru/lib/085/DOC015085381.pdf (RS Hex Key Chart)
[15] https://jubilee3d.github.io/_static/jubilee_2/outer_frame.pdf
[16] https://automatedlayers.github.io/VertigoMk1/doc_tree/2_assembly/01_frame/1_frame.html
[17] https://www.firgelliauto.com/blogs/engineering-calculators/frame-squaring-diagonal-calculator
[18] https://www.robotistan.com/8mm-m3-disidisi-plastik-aralayici
[19] https://www.doguskalip.com.tr/Urun/2744/tirtilli-somun-m6---kanal-10
