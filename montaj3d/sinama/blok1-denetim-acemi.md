# Blok 1 acemi denetimi: İskelet ve Alt plaka (23.12.2026)

Gerçek fare olaylarıyla (CDP), ekran görüntüsüne bakarak, 1280×720. Zor 12 iş ayrıca 1870×861'de yalnız görüntü olarak bakıldı.
Görüntü klasörü (aşağıda **G**): `<ev>\AppData\Local\Temp\claude\s\496867673011\scratchpad\denetim-acemi\`

## Sayılar
| Bölüm | İş | İlk denemede | Tekrar gereken | Gerçekten takıldığım |
| --- | --- | --- | --- | --- |
| İskelet | 55 | 50 | 5 | 3 (ilk köşeyi sürme, havada kalan köşe, orta rayı ortalama) |
| Alt plaka | 45 | 43 | 2 (sağ ray ve arka ray: yanlış raya götürdüm) | 0 |

Bilerek yaptığım yanlışlar sayıya girmedi. 100 işin hepsi bitti, Geç kullanmadan. Yakalanmamış JavaScript hatası görmedim (yalnız ben komut verirken dinlendi).
Yaklaşık 20 yanlış denedim; çoğunda mesaj hem nedeni hem doğrusunu söyledi.

## Önemli
1. **Köşe rayın yanında havada kalıyor** (İskelet, Gizli köşeler 5/10 ve 7/10). Köşeyi mavi halkaya götürüp hemen bıraktım. Köşe rayın 30-40 px yanında, masanın üstünde asılı kaldı. Yazı "Basılı tut ve ok yönünde sonuna kadar sür" diyor ama ok da halka da yok; "basılı tut, sür" etiketi köşenin yanında değil, eski yerinde duruyor. İş metni ise "Uçtan kendi kayar" diyor. 4 denemede oldu, 3 hemen bırakmada kendi oturdu. Köşeyi elle yeniden tutunca düzeliyor. Beklentim: kendi kaysın ya da halka köşenin üstünde olsun.
   G`21b.png`, G`k6-1.png`
2. **O durumda Geri al yanlış işi siliyor.** Köşe havadayken Geri al'a bastım: havadaki köşe tepsiye döndü, ama ondan önce bitirdiğim sağ ray ön uç köşesi de söküldü (7/10 → 6/10). 2/2 tekrar.
   G`u1.png`
3. **İlk köşeyi sürmek tek harekette bitmiyor** (Gizli köşeler 3/10). Ok yönünde ≈ 500 px çektim: köşe rayın ortasında, halka tamamen yeşil, ok kayboldu, ama iş bitmedi. ≈ 565 px isteniyor, imleç pencerenin üst kenarına (y ≈ 7) dayanıyor. Bırakınca olmayan bir oku izlememi söylüyor. İlk seferde 3 çekişte bitti. Beklentim: halka dolunca bitsin.
   G`k3.png`, G`k4.png`
4. **Köşegen ölçüsünün mesajları sıraya göre ters** (Kareye al 3/8). İki halka da açık, sağ alttakinden başladım. Daha tek ölçü varken "563 mm. İkisi eşit değil: çerçeve çarpık." dedi, yazı 3/8'de kaldı. İkinciden sonra "573,5 mm. Öbürü de aynı çıkmalı." dedi. 2/2 tekrar; sağ üstten başlayınca doğru.
   G`41.png`, G`42b.png`
5. **Sıra dışı ama kabul edilen işte yazı yerinde sayıyor.** "Sağ uzun raya 4 somun" derken alttaki (sol) raya götürdüm: "Dizildi, hepsi kilitli" dedi, ama iş yazısı ve 4/7 aynı kaldı. Doğru mu yaptım, boşa mı gitti anlamadım. Aynısı: arka ara ray (6/7), ilk cıvata "ortadaki deliğe" (Sık 1/6), kart burçları, köşegen, gizli köşeler. Beklentim: "Bu sol raydı, o da tamam. Şimdi sağ."
   G`123.png`, G`125a.png`, G`132.png`
6. **Yatık iskelette sağ, sol, ön, arka belli değil** (Alt plaka, Somunlar 4-7/7). Yanındaki plakada "ÖN" sağda yazıyor, iskelette ise ön solda. Arka rayı bu yüzden yanlış seçtim. "ÖN" bandı bu açıdan görünmüyor, etiketi ancak bir sonraki işte çıkıyor. İskelet bölümündeki "arka uç / ön uç" için de sahnede işaret yok.
   G`124.png`, G`126.png`
7. **İlk sıkma ters yönde ve nedeni yazmıyor** (Kareye al 6/8). Oklar saatin tersine. Set vidasını takarken ve hafif sıkarken öğrendiğim saat yönünde çevirdim: "Ters yön: bu gevşetir." Hemen sonraki 7/8'de aynı tür vidalar yine saat yönünde. Vida bu açıda rayın arkasında, hiç görünmüyor; sağ tuşla 320 px döndürünce de göremedim. Acemi "set vidası ters sıkılır" diye öğrenebilir.
   G`45a.png`, G`46a.png`, G`47a.png`

## Küçük
1. **Körlemesine yapılanlar:** direğin sağ yüzündeki somun (Direk 3/17, G`57a.png`), sol geniş köşenin iki cıvatası (10-11/17, halkalar da üst üste, G`64z.png`), hafif sıkmada 16 vida (Kareye al 2/8, alyan minicik, G`39a.png`). 1870×861'de de aynı (G`w-topla0.png`, G`w-topla4.png`).
2. **Orta rayı ortalama** (Kareye al 1/8): normal hızda itince 190'ı atlayıp 187/193'e geçti, 3. denemede piksel piksel iterek oldu. "Yavaşça it" ipucu ancak bırakınca geliyor. Otomasyonumun hızı payı olabilir. G`36a.png`
3. **Çelişen ipucu:** "Çeyrek turu kendi atar" yazısının altında "Bırakmadan önce dönüp dayandığından emin ol" (Direk 3-5/17). G`56b.png`
4. **Hâlâ yanlış duruşta yeşil onay:** plakayı bir kez çevirdim, "Çevrildi. Plakayı tut, raylara götür." dedi; götürünce yanlış çıktı (Oturt 1/2). G`127c.png`
5. **Kenar ölçüsü kendiliğinden bitiyor** (Kontrol 2/3): metre halkaya varır varmaz, çekmeden "38 mm" dedi (2/2). İşin öğreteceği hareket yapılmamış oluyor. G`r6b.png`
6. **"Yol kapalı... Önce birini geri çek"** dedi, ama tuzak sıradaki rayda değilse hemen çekemedim: "Bu köşe rayın içinde." Geri çekme işi ancak öbür ray bitince geldi. Sıradaki rayda tuzak kusursuz. G`26b.png`
7. **Kamera kayması:** aynı türden art arda işlerde görüntü her seferinde 20-60 px oynuyor (Direk 2-5 ve 8-11, Sık 1-4). G`132.png`, G`134.png`, G`135.png`
8. **Etiket örtmesi:** "Elinde: 5 mm alyan" mavi hedefin üstünde (G`141.png`); "ÖN ucu" elle yazılan "ÖN"ün üstünde (G`126.png`, 1870'te düzgün); "plakanın kenarı" halkaya değiyor (G`145.png`).
9. **Yazı:** "sol yanına yatır... geriye doğru indir" iki ayrı yön gibi okunuyor (G`117.png`); "1 deliği kaldı, onlara tıkla"; "Kama kanala oturdu" derken kama hiç anlatılmamış; "Naylon burç" ilk geçtiği yerde altı çizili değil (Neden? anlatıyor).
10. **"Bölüm" iki anlamda:** seçim ekranında İskelet bir bölüm, "Bu bölümü baştan yap" ise yalnız o anki parçayı (ör. Sık) başa alıyor. Korkup basmadım; bastığımda Geri al tek tıkla düzeltti. G`150b.png`
11. **Bitişte sıradaki bölüme düğme yok:** "Sırada alt plaka var" yalnız yazı, Bölümler'den geçiliyor. G`84.png`
12. **Tekrar:** Burçlar 21 işin 19'u tek tık. Hızlı geçiyor, ama öğretici olan ilk ikisi.
13. **Görüntü:** yatay duran M6 başları beyaz çizgili parlıyor, yanındaki dikey başlar koyu; aynı cıvata gibi durmuyor. G`66z.png`

Görüntüde 1. önemli bulgu dışında havada duran ya da iç içe giren parça görmedim. T-somunun yatık girip dönünce dudağın altına oturması ikna edici (G`120a.png`, G`121a.png`).

## İyi çalışan 5 şey
1. Yanlış mesajları sayı ve sonuç veriyor: "Köşegenler 573,5 ve 563 mm: çarpık. Böyle sıkarsan alt plakanın delikleri tutmaz." Alyan, vida boyu, pulsuz cıvata, yanlış delik hepsi böyle.
2. Karar sorduran işler: direk hangi raya, plakanın önü hangisi, sıkmaya nereden başlanır. Plakanın denediğim üç duruşundan ikisi yanlıştı, ikisine de ayrı neden verdi.
3. Yol kapalı tuzağı (sıradaki rayda): yaptırıyor, sıkışan köşeyi kırmızı gösteriyor, geri söktürüyor. G`r5t.png`
4. Yarım bırakma: metre, vida, somun kaldığı yerde bekliyor; dönmemiş somun için yazı kendini değiştiriyor.
5. Yardımcılar sağlam: Bana göster (imleçle yapıp geri alıyor), Geç, Ses, Esc, yenileyince kaldığın yerden, seçim ekranındaki ilerleme.

## Ezber sınavı
**Dürüstlük notu:** Alt plakayı bitiş listesini görmeden yazdım. İskelet için yazmayı atladım, liste açıldıktan sonra yazdım; o yarısı tam sınav sayılmaz.

**Alt plaka (listeden önce):** 1) Önü bul: 14 cıvata iki yönde de girer; kayış yuvası arka, kart delikleri ön. 2) 20 burç, arkadan M3×6 elle; 8'lik kart vidasına çarpar; kartın altı lehimli, plakaya değmesin. 3) Akü takozu iki M3×8, dayanınca dur. 4) İskeleti takozlara yatır, plaka 38 mm taşar. 5) 14 somun plakaya bakan kanala: orta 2, uzunlar 4+4, uçlar 2+2. 6) Burçlar içeri, ÖN banda. 7) Kaçık somunu alyan ucuyla it. 8) M6×14 pulsuz (16'lık dibe dayanır), hepsi elle, sonra 5 mm alyanla ortadan dışa. 9) Kenar iki uçta 38 mm, çek dene.
Listeyle karşılaştırma: altı adımın hepsi, sırasıyla aklımda. Listede olmayan ama öğrendiklerim: 7 ve 9. Kaçırdığım: "ilk üç cıvataya kadar biri tutsun".

**İskelet (listeden sonra):** 200'lüğü ayır → set vidaları gevşek → köşeler uçtan, önce orta → üç ara ray, en son sol ray → ortala, hafif sık, köşegen, kareye al, sık, yeniden ölç → direk orta raya, somunu kilitle, pullu M6×16, terazi, 5 mm → travers: somunlar önceden, ortala, terazile, sık → ÖN bandı.

**Öğretmediği:** ilk vidanın neden ters döndüğü (ö. 7); yatık iskelette yön bulma (ö. 6); "sıkı"nın ne kadar sıkı olduğu; gizli köşenin 45'lik profil için olduğu ve sığmayabileceği, yalnız bitiş listesinde.
