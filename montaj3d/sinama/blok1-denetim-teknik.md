# Blok 1 teknik denetim: İskelet (55 iş) + Alt plaka (45 iş)
23.12.2026, bağımsız denetçi. Yapı md5 e25bd472…, hiçbir şey düzeltilmedi. Yöntem: kaynak okuma, CAD (`parts.json`, ağ), `rehber-veri.json`, satıcı sayfaları, Node ile akış ve 13 yeni bozma. **Gözle bakılmadı** (tarayıcı açılmadı); tam durum taraması yeniden koşulmadı.

**Kritik 1 · Önemli 9 · Küçük 6**

## Kritik
**K1. Cıvatasız T-somun dikey kanalda durmaz: 14 plaka somununun 6'sı ve direkteki 4 somunun 2'si kayar.**
`alt-plaka.js:15, 29-31`, `iskelet.js:56-57`.
- 2. bölümde iskelet sol yanına yatık, yani x ekseni dikey (`alt-plaka-dunya.js:51-52`). Ara rayların kanalı x boyunca uzanır; orta, ön ve arka raydaki 6 somun (x ±50; no 0, 1, 6–9) dikey kanalda kalır.
- Somunun boynu 9,8, ağız 10,2 mm; onu bastıran bir şey yok. Satıcı sayfası yayla yerinde durmayı yalnız ayrı "yaylı somun" grubu için söylüyor. Somun alttaki sol raya kadar iner (x ≈ −90): deliklerinden 40 ve 140 mm uzağa. Plaka kapanınca alyan ucuyla da erişilemez.
- Direğin yan kanalındaki iki somun (`somun:1`, `somun:3`) da ray üstüne iner: merkezi ≈ 5 mm'de kalır, köşe deliği cıvatayı 15–26 mm arasında ister.
- Makine doğru yolu reddediyor: "İki somun da köşenin altında kalır, delikten geçmez. Önce onları kanala koy." Oysa aynı bölümün travers işi (`iskelet.js:68`) somunu cıvatanın ucunda köşeyle birlikte sokuyor; üreticinin geniş köşe videosundaki sıra da bu (`referans/iskelet.md` § 7).
- Öneri: direkte travers işindeki yol kullanılsın (cıvata + pul + somun köşeye gevşek takılı). Plakada en az ara rayların 6 somunu cıvatanın ucuna birkaç diş takılıp plakayla birlikte kanala girsin. Ya da somun bant / gresle tutulsun ve bu yazılsın.
- Mekanik çıkarım kesin sayılır, gerçek somunla denenmedi.

## Önemli
**Ö1. Tepedeki köşeler hiçbir şeye tutunmadan duruyor.** `iskelet.js:69, 73`. Köşe, cıvatası gevşek ve somunu dönmemişken direğin yan yüzüne konuyor ve "ucuyla aynı hizada" kalıyor; gerçekte aşağı kayar. Makine sıkmayı da yasaklıyor ("Travers yokken köşeleri sıkma"; Node ile denendi). Öneri: köşe hizalanınca direğe basan cıvatası hafif sıkılsın, sonra travers gelsin.

**Ö2. Tepede çalışırken devrilme uyarısı yok.** `iskelet.js:69-75`. İskelet ≈ 4,8 kg, taban yarı eni 135 mm: travers üstünden (1195 mm) yana yalnız ≈ 5,3 N (yarım kilo) iter ya da çekersen devrilir. "Direği tut ve çek" kontrolünde tutulan yerde (≈ 385 mm) ≈ 16 N yeter. "Biri tutsun" yalnız `direk-koy`da yazıyor. Öneri: travers aşaması ve `salla` boyunca "biri çerçeveyi masaya bastırsın" ya da mengeneyle bağla.

**Ö3. Direğin sağ-sol ortası hiç ölçülmüyor.** `iskelet.js:55, 145`. Direk orta ray boyunca serbestçe kayar; doğru yerde iki yanında uzun raylara 75'er mm kalmalı (95 − 20). Hiçbir iş ölçmüyor, ama bitiş "Direk ortada" diyor. Travers direğe göre ortalandığı için hata omuzlara taşınır. Öneri: sıkmadan önce 75 / 75 ölçümü.

**Ö4. Orta rayın yeri ±0,5 mm ister, metre bunu garanti etmez; yanlışsa çıkış yolu yok.** `iskelet.js:47, 145`. Plakada delik 6,6 (±0,3) ve somun boynu (±0,2) toplam ±0,5 mm pay bırakır; ara ray somunu yalnız x yönünde kayar, z hatasını almaz. "190 ve 190" şerit metreyle ≈ 1 mm okunur. Ortalama işi bitişteki "gerçek robotta sıra" listesinde de yok. 2. bölüm "cıvata somunu bulmuyorsa" ne yapılacağını söylemiyor. Öneri: listeye ekle; set vidaları tam sıkılmadan plakayı şablon gibi üstüne koyup delikleri dene.

**Ö5. Yatırırken direğin altına takoz gerektiği söylenmiyor.** `alt-plaka.js:29, 106`. Ağırlık merkezi çerçevenin ortasından ≈ 303 mm direk yönünde, çerçevenin dayandığı yüz yalnız 40 mm: direk desteklenmezse iskelet o yana düşer. Sahnede 175 mm'lik üçüncü takoz var (`alt-plaka-dunya.js:27`), yazıda yok. Ayrıca çerçeve 60 mm'lik takozlara KALDIRILACAK, ama iş "direği tut, indir" diyor; 1. bölümün bitişi ise "direğinden tutup kaldırma" (`iskelet.js:146`). Öneri: "biri çerçeveyi alttan, öbürü direği tutsun; iki takoz rayın, bir uzun takoz direğin altına".

**Ö6. 2. bölümün sonu 3. bölümün başıyla uyuşmuyor.** `alt-plaka.js:106-109` ↔ `durum.js:11, 38`, `metin.js:11`. 2. bölüm iskelet yatıkken bitiyor, 3. bölüm ayakta başlayıp ilk iş olarak yatırtıyor. Hiçbir metin "yatık bırak" demiyor; öğrenci ağırlaşmış iskeleti boşuna kaldırıp yeniden yatırır. Öneri: 2. bölümün bitişine "yatık bırak, sıradaki bölümün yatırma işi yapılmış olacak".

**Ö7. Traversin somunları hiç denenmiyor.** `iskelet.js:73, 75`. Somunların sıkarken kendi döndüğü varsayılıyor, ama son kontrolde yalnız DİREK çekiliyor. 1. bölüm "Gerçekte her somunda dene" diyor (`:61`). Kollar ve boyun traverse bağlanacak. Öneri: sıkmadan sonra traversi tutup yukarı çekme ve burma işi.

**Ö8. Metal çapağı ve parmak uyarısı yok.** İki bölümde "çapak", "keskin" hiç geçmiyor: 7 kesik profil ve lazer kesim plaka çıplak elle tutuluyor. `yatir` işinde 3. bölümdeki "Parmağını altında bırakma" sözü de yok. Öneri: ilk profil ve ilk plaka işine "kenarları eğele, eldiven tak"; yatırmaya parmak uyarısı.

**Ö9. Sınamalar metindeki yönü, parçayı ve güvenlik sözünü korumuyor.** 13 yeni bozmanın 13'ü kaçtı; biri eşdeğer (engel zaten başka işte var), kalan 12'si gerçek kaçak. Kaçanlar: köşe yerinde ön/arka ters, somun yerinde sağ/sol ters, uzun ayak → kısa ayak, bitişte "önce uçtakiler", set vidasını "dibe kadar çevir", sol/sağ sürücü adı, "sağ yanına yatır", M3×6 → M3×8, braket/kablo deliği sözü, bitişte "burçlar dışarı", "biri tutsun" ve "iki kişi" silinmiş. Şimdiki metinlerde bu hatalar YOK. 60 durumluk taramayla koşuldu; bu bozmalar yalnız metni değiştirdiği için derin tarama sonucu değiştirmez. İlk örneğin denetiminde de aynı açık bulunmuştu (Ö7). Öneri: yön ve parça sözlerini koordinattan türeten ya da karşılaştıran sınama.

## Küçük
**k1. "M6×16 dibe dayanır" gösterilen cıvata için yanlış.** `alt-plaka.js:70`, `alt-plaka-olcu.js:27`. Ekrandaki M6×16 pullu; hesap pulu saymıyor. Pulla 16 − 3 − 1,6 = 11,4 mm girer, dibe 1,55 mm kalır. Pulsuz hâlde de fark 0,05 mm, ölçünün belirsizliğinden (±0,1) küçük. `mantik-alt-plaka.mjs:12` yanlışı kilitliyor. Öneri: cıvatayı pulsuz göster, "dibe değebilir" de.
**k2. "Sol yanına yatır … geriye doğru indir" çelişik okunur.** `alt-plaka.js:29`. Ekranda "geri" izleyiciden uzağa demek; robotun arkası değil. Öneri: 3. bölümdeki gibi "ok yönünde".
**k3. Dört cıvata sökülüp takılınca diklik yeniden sorulmuyor.** `iskelet.js:62-65`. Node: `dsik-ilk`te dördünü sök, geri tak; öneri doğrudan sıkmaya dönüyor, `dik` ve `tera` doğru kalıyor. Öneri: cıvata sökülünce ikisi de sıfırlansın.
**k4. Köşegende hangi yöne itileceği söylenmiyor.** `iskelet.js:50`. Sayılar ve sahne doğru, ama kural yok: "uzun köşegenin iki ucundan birbirine doğru bastır".
**k5. Kayıttaki düzlük kontrolü düşmüş.** `rehber-veri.json` A1: "Ara rayların üst yüzü uzun raylarla aynı düzlemde (cetvel üstten geçsin)". Bölümde yalnız "sallanıyorsa sıkma" var.
**k6. Plakayı tutma sözü tutarsız.** `alt-plaka.js:33` "bir elinle tut", bitiş `:107` "biri tutsun". Plaka 1,4 kg, dik duruyor, sıradaki iki iş el ister. "Biri tutsun" işin içinde yazmalı.

## Doğrulanmadı
- Gizli köşenin "mukavemet gerektirmeyen" iş için olduğu yalnız `referans/iskelet.md`de; üretici sitesi açılmadı, satıcı sayfasında yok. Doğruysa bitiş kartına girmeli: kart yalnız sığmayı söylüyor.
- Somunun yüzden 2,9 mm içerideyken parmakla çevrilip çevrilemediği; geniş köşe ayağının 7 mm oluşu; kanal tabanı 12,95.

## Doğru bulunanlar
- Çerçeve 270 × 500, köşegen 568,2; çarpıkken 573,5 / 563; ara boşluk 190; travers 80 / 80; taşma 38; 200'lük araya girerse 280.
- M6×14: 11 mm girer, 8,1 mm diş, 1,95 mm pay. M6×16 + pul geniş köşede 4,5 mm diş; M6×20 önerisi yerinde (8,5 mm diş, 1,55 mm pay).
- Burçta 3 + 4,4 = 7,4 < 8 mm. Takozda M3×8 5 mm, M3×6 3 mm. Takoz CAD'de önü arkası simetrik, ters takma tuzağı yok.
- 20 kart deliği doğru kartın, 14 M6 ve 2 takoz deliği yerinde (CAD ile). Yön tuzağı ve üç yanlış duruşun sözü doğru.
- Köşelerin uçtan sürülmesi ve kapanma tuzağı, sol rayın dört ayakla üç raya girmesi, M8 set vida / 4 mm alyan, terazi kabarcığının yönü, plakada ortadan dışa sıkma sırası.
- Alyan M6 cıvatalara sığıyor (üretim hesabının çıktısı okundu, ayrıca hesaplanmadı).
- "Sağ = önden bakınca sağ" üç bölümde ve CAD'de aynı. 1. bölümün sonu 2. bölümün başıyla tutuyor (ayakta, bant önde).

Betikler: scratchpad `denetim-teknik/` (hesap.mjs, dene.mjs, bozma.mjs, takoz.py).
