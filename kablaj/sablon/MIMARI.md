# Arayüz mimarisi (kablaj/sablon)

`uret.py` bu klasördeki `*.css` dosyalarını ad sırasıyla `<style>`, `*.js` dosyalarını ad sırasıyla TEK bir `<script>` olarak
`sayfa.html`'e gömer; çıktı `kablaj/index.html` file:// ile çevrimdışı açılır. Model `#lale-model` JSON betiğinden okunur (alanlar: `../MODEL.md`).
Kurallar: CSS'te `</style`, JS'te `</script` geçmez; her JS dosyası kendi IIFE'si, yalnız `window.L` üstüne tanım yapar, açılış 99'da.

## Dosyalar
| dosya | iş |
| --- | --- |
| `sayfa.html` | üst şerit (bölüm bağları, `#ara-girdi`, `#genel-ilerleme`, `#tema-dugme`), `main#uygulama`, `#alt-cubuk`, üç yer tutucu |
| `stil.css` | renk belirteçleri (açık / koyu: `prefers-color-scheme` + `html[data-theme]`), bütün bileşenler, `bc-*` bağlantı, `yz-*` yüz, `sl-*` siluet, `tp-*` taban planı SVG sınıfları, ≤640 / ≤760 px dar ekran |
| `yazdir.css` | üstte baskı bileşenlerinin ekran görünümü (Yazdır sayfası, önizleme), altta `@media print`: siyah-beyaz renkler (kenar biçimiyle ayrım), kırılma kuralları, kalemle doldurulacak 4 mm kutular, sıkı kablo kartı. Küçültme (zoom) yok; en küçük yazı 8 pt, çizim yazısı ≥ 7 pt. Ayrıntı "Baskı" |
| `10-cekirdek.js` | `L` ad alanı: yardımcılar, model dizinleri, depo, bileşenler, yönlendirme, tema, arama |
| `15-ek.js` | bölümlerin ortak yardımcıları: `L.kaynakli` (kaynak parantezini küçük yazıya ayırır), `L.sadele`, `L.maddele`, `L.cubukHtml`, `L.devamKablo`, `L.kapiSeridi`, `L.rehberBag`, `L.renkKutu`, `L.altCubuk`; ← / → klavye; baskı öncesi `details` açma |
| `20-cizim.js` | `L.ciz.baglanti` (kablo bağlantı SVG'si; ara elemanlar tel ortasında simge + değer, etiketler çakışmasız yerleşir), `L.ciz.nerede` (siluet + kat planları; yakın numaralar "2,3" diye birleşir) |
| `22-yuz.js` | `L.ciz.yuz` → `yuzSvg` (kart yüzü; 2×4 ızgara + köprü), `serit`, `bara` (saplama + yığın; `o.yalnizVurgu` yalnız vurgulu saplamalar), `sigorta`, `ucSeridi` (kartın uç şeridi), `yuzLejant`, `buyut` ("Çizimi büyüt" tam ekran katmanı, `[data-buyut]`) |
| `26-tahta-ciz.js` | kablo tahtası SVG'si: `L.ciz.tahta(b, d)`, parça resimleri `L.ciz.tahtaResim[gorunus]`, `tahtaOdak`, `tahtaKamera`, `tahtaOk`, `tahtaMini`, `tahtaNokta`, `tahtaGecitYeri`, `tahtaTelBul`. Yalnız çizer; metin ve güvenlik kartta. Ayrıntı "Kablo tahtası" |
| `30-kablo.js` | `#kablo/K` kablo kartı (alt çubuk: önceki · aşama · sonraki). Okuma sırası ve iç yapı aşağıda "Kablo kartı" |
| `40-parca.js` | `#parca/<ad>` parça sayfası: uç tablosu (bara ise saplama başına satır grubu, köprü satırları `.ut-kopru`, yığın sırası `.yg-no`), güven damgası (`DAMGA_SINIF`: "Uç yerleri" + işaret), yazılım adı rozeti ikinci turda kaldırıldı (R1), sigorta kutusunda `table.sg-tablo#sigorta-takma` (sigorta → aşama), dar ekranda `.pr-serit` (bütün tel gelen uçlar) / geniş ekranda `.pr-yuz`, "aşama N'de bağlanır" rozeti, kaynaklar `L.kaynakDetay` içinde |
| `50-liste.js` | `#kablolar[/acil-enerjili\|acil-enerjisiz\|canli\|istisna]`, `#parcalar` listeleri ve süzgeçleri; `L.guvenlikSuzgec` (`[{v, t, f}]`, Güvenlik süzgeci; Başla'daki düğmeler bu rotalara gider) |
| `60-basla.js` | `#basla[/<id>]`: kaldığın yer → "Bir dakikada" (ne yapacaksın / nereden başla / neye dikkat) → Güvenlik (6 kritik kural, `li#kural-N`) → `details#kurallar` (öbür 14 kural) → Başvuru: işaretler, `details#sozluk` (yalnız `L.M.sozluk` + rehber terimleri; gömülü yedek ikinci turda kaldırıldı), `details#ornek-kart` (G12'nin canlı kartından), `#sag-sol` (ikinci turda en üstte, kaldığın yer kutusunun hemen altında), `#renk`, `#uc-turleri`, `#aletler`. `#basla/<id>` (ör. `kural-7`, `sozluk`) ana `details`'i açar, `.hedef-vurgu` verir ve kaydırır |
| `62-hazirlik.js` | `#hazirlik[/teslim\|tezgah\|kesim\|uc\|makaron\|etiket]`; `L.teyitMadde`, `L.teyitGruplari` (Açık sorular da kullanır). Uç bölümünde `h3#ara-eleman` ("Ara elemanlar" tablosu: `hazirlik.ara_eleman_sayimi`, `ara_eleman_notu`); pabuç ve makaron hesap ayrıntısı `L.kaynakDetay` içinde |
| `64-sira.js` | `#is-sirasi`, `#asama/N`; `L.asamaGovde`, `L.asamaKablolari` (baskı da kullanır), `L.asamaNotlari(a, kutusuz)` (kablo tahtası kutusuz kullanır), `L.bostaUclar()`. Aşama gövdesi: başlık → çubuk → amaç → rozetler (montaj rehberi "adım N" → `../rehber/index.html#N`) → DUR kutusu (aşama notlarındaki "DUR:" + kartların DUR maddeleri, yinelenmesiz) → "Bu aşamada tamamlanacak uçlar" → kablolar → "Boşta bırakılacak uçlar" (kural 17 bağı) → notlar → neden bu sırada → kaynaklar |
| `65-tahta.js` | `#tahta` (bölge listesi), `#tahta/<b>` (giriş), `/tum`, `/<n>` (adım), `/<n>/a\|b` (yakından), `/<damar><a\|b>` (takma ad, ör. `G05.1b`). Ayrıntı "Kablo tahtası" |
| `66-kapi.js` | `#kapilar`, `#kapi/N`; `L.kapiKart(g, {asamada})` (aşama sayfası ve baskı da kullanır). Ölçümler bloklara ayrılır: "alt adım N" varsa ona göre, yoksa enerjili kapıda ardışık enerjisiz / gözle / enerjili türüne göre (`.olc-blok-bas`). Her satır: kademe, prob yeri (DC V / diyotta kırmızı uç / siyah uç), ne zaman, "Dikkat:" notu. Tezgâh kapısında mantar metni yok (kural 2'nin önerisi) |
| `68-sorular.js` | `#sorular[/kararlar\|durduran\|celiski\|celiski-N\|kayitta-yok\|teyit\|kayit]`: en üstte `#bl-kararlar` (karar bekleyen damarlar), sonra `#bl-durduran` (kesmeden önce çözülecek çelişkiler, kablo kartlarının DUR maddeleri, karar bekleyen damarlar `ky:karar:<damar>`), çelişkiler (`#celiski-N`, işi durduranlar ve kablolu olanlar önce; 15 cm çelişkisi G01 / G02), kayıtta olmayanlar, teyitler, dışa / içe aktar / sıfırla |
| `70-yazdir.js` | `#yazdir` (ne basılır menüsü), `#yazdir/asama/N[/ozet]`, `/kablo/K`, `/kapi/N`, `/parca/<ad>`, `/kesim`, `/etiket`, `/uc`, `/kurallar`, `/tum`; `L.yazdirMenu(kisa)`, `L.baskiSetleri()`, `L.yuzBaskiSigdir(kok, geri)`, `L.baskiAltbilgi` (@page altbilgisi), Ctrl+P (`beforeprint` / `afterprint`). Ayrıntı "Baskı" |
| `71-sayfa.js` | `L.BASKI_SAYFA`: ölçülmüş baskı sayfa sayıları. ÜRETİLİR (`python kablaj/sayfa_olc.py`), elle değiştirme |
| `99-acilis.js` | hazirla → tercih/depo yükle → tema → arama → `hashchange` → ilk çizim → `html[data-hazir="1"]` |

## Yönlendirme
`#ad/arg[/alt]` → `L.sayfalar[ad](arg)`; bilinmeyen rota → `bulunamadi`. Sayfa işlevi `{baslik, bolum, html, altCubuk?, kaydirma?, sonra?(kok)}`
döndürür. `L.goster` html'i yazar, `[data-depo]` bağlar, `[data-ciz]` çizimlerini yapar, sayaçları yeniler, `sonra`yı çağırır.
Hata `L.hataBildir` → `html[data-hata]`. Başka sayfadan parça almak için sayfa işlevini çağırıp html'inden kesmek yeterli
(örnek kart, baskı böyle yapar); kimlikler ve `data-depo` gerekiyorsa kesilen parçada kaldırılır.

## Bileşenler (10-cekirdek)
- Dürüstlük: `L.isaret(sinif)` (öneri / yaygın düzen / veri sayfası), `L.isaretGenel(sinif)` (pin dışı metinler: `arastirma` → "veri / satıcı sayfası"), `L.yaziIsareti`, `L.isaretTeyit`, `L.kayitYok(anahtar, metin)` (sarı kutu + girdi `ky:`).
- `L.rozet`, `L.telKutu`, `L.makaronKutu`, `L.onay(anahtar, etiket)`, `L.yazma(anahtar, etiket, yer)`, `L.ucSimge`, `L.ucOzet`, `L.sonlandirma*`, `L.parcaBag`, `L.kabloBag`, `L.taraflar`.
- Metin: `L.gor(o, alan)` (`gorunen` varsa sade metin), `L.temiz` (kod parantezlerini, `kablolar.json` adını siler; "siz" ekli kalıpları "sen"e çevirir), `L.eksi` (sondaki `-` → `−`), `L.ozetDamga`, `L.siniflarTarif`, `L.KISA_TUR`.
- Görünen metin: `L.metinS(s, o)` = temiz + kaçış + atıf bağları; `L.metin(nesne, alan, o)` = `L.gor` üstünden aynısı (`o.bagsiz` bağ koymaz). `L.atifBag(html)` etiket bilir; "kural N[, M]" (önünde boy / kesit / renk / yığın / etiket yoksa), "aşama N", "kapı N" ve var olan kablo kimliklerini (`.kb-atif`; "K1 rölesi", "F3 sigortası" hariç) bağa çevirir.
- `L.de(n)` bulunma eki ("5'te", "10'da"), `L.kuralBul(re)` metni eşleşen ilk genel kural, `L.kaynakDetay(liste, baslik)` katlanır "Proje kaydı (kaynak)" bölümü (`details.kaynak-detay`), `L.bolgeAd`, `L.href.kural(no)` → `#basla/kural-N`.
- Üst şerit: `L.seritIpucu` etkin sekmeyi görünür alana kaydırır, taşma yönüne göre `.kayar-sag` / `.kayar-sol` (maske + ›/‹ işareti). Tema düğmesi ilk basışta etkin temanın (sistem ya da seçilmiş) tersine geçer; `.tema-ad` gidilecek temayı yazar.
- Arama: kablo, damar, parça, pin, kural, aşama, kapı, liste süzgeci ve sigorta ("F3" → sigorta önce); takma adlar (`TAKMA`: acil, mantar, B+ …); sonuç satırı sarar.
- Dizinler: `L.kablo[kimlik]`, `L.parca[ad]`, `L.damar[etiket]`, `L.asama[no]`, `L.kapi[no]`, `L.kapiAsama[asamaNo]`.
- Sayaçlar `[data-say=tür][data-arg]` (her işaretlemede yenilenir): `kablo-durum`, `parca-durum`, `liste-bitti`, `asama-cubuk`, `genel-cubuk`,
  `kapi-durum`, `kapi-sayac`, `kapi-serit`, `devam`, `teyit-say`, `depo-say`, `tamam-uc` (aşama: "n / t damar ucu"; üçüncü tur), `kapi-bos` (kapı: boş okunan değer sayısı).
- İkinci düzeltme turu (sayfa ajanı) yardımcıları:
  - Yönlendirme: `ROTA_TAKMA` (`#sira`, `#is-sira`, `#asamalar` → `#is-sirasi`, adres çubuğu `replaceState` ile düzelir); `L.seritOrtala()` etkin sekmeyi ortalar (yeniden boyutlanınca da).
  - Arama: `L.ara.sozcukler(q)` çok sözcüklü VE araması ("sol motor", "şarj artı": artı → +, eksi → −); `L.araAd` ara eleman sonuçları; "kanal N" / "PCA N" anahtarları; karar bekleyen satır `span.alt.karar-yazi`. Sonuç kutusu `hashchange`te kapanır.
  - Liste (50-liste.js): `L.telRenkleri`, `L.telRenkHtml`, `L.makaronHtml` (tel ve makaron ayrı), `L.kararEtiket(k)` (`span.ls-karar` "bağlama · karar bekliyor: …"). `#kablolar/hepsi` bütün `ks.*` süzgeçlerini sıfırlar ve adresi `#kablolar` yapar; `#ks-durum` "N / 74 kablo gösteriliyor · süzgeç açık" + `#ks-temizle`.
  - Başla (60-basla.js): `div.kart.sagsol-on#sag-sol` (üstten bakış SVG'si `us-*`, `L.M.sag_sol`), `div.kart#telefon`; `L.pinId(ad)`, `L.pinTarifleri(kablo, kapiNo)`, `L.pinBaglari(kablo, kapiNo)` (`#basla/pin-micro-b` / `pin-usb-a` / `pin-usb-c` / `pin-3-5-mm`); `L.devamKapi()` ve `devam` sayacının üzerine yazımı (sıradaki kartın aşamasından önce geçilmemiş kapı varsa önce o; kapının aşamasında kablo yoksa aşama sayfası). Örnek kartta `a[data-kaydir]` düz yazıya çevrilir (id'ler silindiği için).
  - Hazırlık (62-hazirlik.js): `#hazirlik/<bölüm>` yalnız o bölümü gösterir (gezinti `.etkin`, alt çubuk önceki / sonraki bölüm, son bölüm → Aşama 1); `#hazirlik` hepsini tek sayfada (baskı bunu kullanır). Pabuç satırları `li[data-pabuc="damar|parça|nokta|renk"]` (`hazirlik.uc_malzemesi.pabuc[].uclar_ayrinti`).
  - Aşama (64-sira.js): DUR kutusu kartların DUR maddelerini sözcük köküyle birleştirir; "1) 2) 3)" notlar `ol.akis-liste`; tamamlanacak uçlarda `.us-kutular` (`u:` anahtarı). Alt çubuk: ◀ önceki aşamanın kapısı, ▶ bu aşamanın kapısı.
  - Kapı (66-kapi.js): `L.kapiKaynaklari(g)` (enerjisiz / tezgâh kaynağı / akü rozeti `span.olc-kaynak.kay-*`), `div.kapi-akis` "Sıra (tek akış)", `p.kapi-alet`, `L.kapiBosOlcumler(g)`; `kapi:N` işaretlenince boş ölçüm varsa `L.uyariGoster` uyarısı ("Yine de geçti" / "Vazgeç"), yoksa "Aşama N+1 ▶" iletisi. Alt çubuk: ◀ aşama · kapılar · aşama +1 ▶.
  - Açık sorular (68-sorular.js): `L.kararlar()` (damar.karar_bekliyor), `#bl-kararlar`, sorumlu kutusu (`ky:sorumlu`), DUR listesi aşamaya göre gruplu (`h4.dl-asama`).
  - 30-kablo.js `L.uyariYaz` / `L.uyariGoster` dışa açıldı (kapı uyarısı kullanır). 22-yuz.js `L.ciz.buyut` ≤640 px'te geniş çizimi yan çevirir (`.yzb-sar`, `.yzb-don`); `ucSeridi` aynı yazılı iki ucu grup adıyla ayırır.
- Üçüncü düzeltme turu (arayüz), yeni depo anahtarı yok:
  - 22-yuz.js etiket sırası (`etiketMetni`): `u.nokta_etiketi` (Pi 5 VBUS / GND gibi aynı konnektördeki ayrı noktalar; konum anahtarına eklenir,
    ayrı çizilir) → klemens pini (`klemensPin`: düğüm adı "· IN+ / OUT−" ile bitiyorsa ve kart yazısı yoksa ya da yalnız +/− ise) →
    kart yazısı / uç adı / `yuzYazisiz` (hub "port N (boş)", "port N · uç yüzü (boş)", "sabit kablo").
  - Kenar grup adları `GS` (14) aralıkla, iki satırlı grupta üst satır gövdeye yakın; `bant(k)` gövdeyi grup bantları + parça adı sığacak
    kadar genişletir (parça adı grup adına binmez). Bara pabuç metninde iç içe parantez yerine " · ".
  - 64-sira.js `ucSayim`: "N uç grubu · M damar ucu" (eşitse "N uç"); "Kablolar sırayla" kablo yoksa basılmaz.
  - 10-cekirdek.js arama kutusu `hashchange`te boşalır. Koyu temada `--no` (#ff7a6e) ve `.bd-kutu.dikkat .bd-no` zemini; ≥ 4,5:1 ölçüldü.
  - ≤ 640 px: Başla `a.atif`, aşama `a.pbag`, kesim listesi alanı / kutusu ≥ 44 px.
- Çizimler `[data-ciz=tür]`: `baglanti`, `nerede`, `yuz`.

## Depo
İlerleme: localStorage'da tek öğe, anahtar `meta.depolama_anahtari` (kaynak değişince değişir; eski sürüm öğeleri Açık sorular › İlerleme kaydı'nda
görünür ve içe alınabilir); erişim yoksa bellek. `L.depo.disa()/ice(metin)/sifirla()`. Anahtarlar:
| anahtar | anlam |
| --- | --- |
| `k:<kablo>` | kablo bitti |
| `u:<damar><a\|b>` | uç takıldı (kablo kartı ve parça sayfası aynı anahtar) |
| `s:<damar>` | süreklilik ölçüldü |
| `t:<teyitId>` / `tc:<teyitId>` | teyit yapıldı / bulunan cevap (kart, parça, Hazırlık, Açık sorular ortak) |
| `boy:<kablo>` | ölçülen kesim boyu (kart, kesim listesi, Açık sorular ortak) |
| `boy:<damar>` | köprü satırının ölçülen boyu (kesim listesinde köprü satırı; köprünün `damar` kimliği varsa onunla, yoksa kablo kimliğiyle; üçüncü düzeltme turu R11, aynı `boy:` öneki, kablo kimlikleriyle çakışmaz) |
| `kk:<kablo>:bip:<a>-<b>`, `kk:<kablo>:cekme` | kart sonu kontrolleri |
| `ky:<anahtar>`, `ky:soru:<konu>:<kimlik>` | "kayıtta yok" kutusuna / Açık sorular'a yazılan değer |
| `kapi:<no>`, `kv:<olcumId>`, `ko:<olcumId>` | kapı geçti, ölçüm yapıldı, okunan değer |
| `an:<asama>.<i>` | kablosuz aşamanın ya da tezgâh aşamasının notu yapıldı |
| `et:<kablo>:<A\|B>`, `et:<damar><a\|b>` | etiket yazıldı |
| `dur:<kablo>:<i>` | kartın DUR kutusundaki i. madde doğrulandı (düzeltme turu, yeni) |
| `ucdur:<düğüm>` | sigorta kutusu çıkış ucunun elde bakılan tipi (uç DUR kutusu, ikinci düzeltme turu, yeni; aynı çıkışa giden kartlar ortak) |
| `ky:sorumlu` | Açık sorular'daki proje sorumlusu iletişim satırı (ikinci düzeltme turu, sayfa ajanı, yeni) |
| `ky:karar:<damar>` | karar bekleyen damarın öğrenilen kararı (kart ve Açık sorular › Karar bekleyenler ortak) |
| `kesildi:<damar\|kablo>` | sıkı kesim listesinde (baskı) satır kesildi; anahtar model satırının `kesildi_anahtari` alanından, damar / kablo satırında eskisiyle aynı |
| `kesildi:<damar>:ara` | ara parçanın kesildi kutusu (üçüncü düzeltme turu U10, yeni; önce ara parça satırı damarın kendi `kesildi:<damar>` kutusunu paylaşıyordu) |

Aşama sayfasındaki "Bu aşamada tamamlanacak uçlar" kutuları yeni anahtar açmaz: kartın uç anahtarı `u:<damar><a|b>` kullanılır
(kart, parça sayfası, aşama sayfası aynı işareti görür). Kapı ölçüm alanları da eski `kv:` / `ko:` anahtarlarıdır. Eski kayıtlar bozulmaz.

Görüntü tercihleri ayrı öğede `lale-kablaj-tercih`: `tema` (`?tema=` geçersiz kılar), `ks.*` / `ps.*` süzgeçler, `ef.hepsi` (bütün damar etiketleri),
`yz.dolu` (işaretlerle bas), `yz.cizim` (baskıda 1–3 damarlı kartın bağlantı çizimi, nerede, parça yüzleri). R11'de yeni anahtar yok
(baskı turu yalnız `boy:<damar>` değerini ekledi, yukarıda). "Başlamadan: Kapı N geçti" kutusu (`.yz-kapi-once`) var olan `kapi:N` anahtarını kullanır.

## Kablo kartı (30-kablo.js)
Okuma sırası: başlık → damarların A→B özeti (`.kb-ozet`, karar bekleyen satır `.oz-karar`) → DUR (`#dur-K`, `.dur-kutu`) ve karar bekleyen
uçlar (`.karar-kutu`) → rozetler (ikincisi `details.rozet-diger`, telefonda kapalı) → KES (`.kb-kes`, `kes.mod`: kes / hazir-kesilmez /
motor-kesilmez / ek; ek ise `.ek-kutu`) → bağlantı çizimi → ortak uç tarifleri (`.ortak-tarif#tarif-K`: 2+ uçta yinelenen metin bir kez, model `tarifler`,
uçta "Tarif N ↑") → damar blokları (uç, yapılış, ara eleman `.ara-eleman`, bara ucunda yığın çizimi `.uc-yigin`) → ÖNCE BAK (başta DUR
hatırlatması `.dur-hatirlat`) → KONTROL → robotta nerede → parça yüzleri (`.yuz-kucuk > .yk`: uç şeridi + küçük çizim + "Çizimi büyüt")
→ kablo notları (`details.kb-notlar`) → proje kaydı (`details.kb-ayrinti`, kaynaklar ve kayıt metinleri).
- `article.kablo-kart[data-kimlik=K]`. `data-kaydir="id"` bağlantıları rota değiştirmez, öğeye kaydırır (belge düzeyinde tıklama yakalayıcı).
- "Kayıtta bu uç" satırı yapılış kayıttan ya da damara özel kart-ek yapılışından geliyorsa gösterilmez (`sonUcGoster`); tam metin proje kaydında.
- Bağlanmayacak uç (`kart_ek.bu_asamada = "bosta"`): soluk kutu + "BU UCU ŞİMDİ TAKMA"; özet satırında "şimdi takma: aşama N".
- `sonra`: `details[data-genis-ac]` yalnız `(min-width: 641px)` eşleşince açılır.
- İkinci düzeltme turu (kart ajanı), yeni depo anahtarı yok:
  - Karar bekleyen damar / uç (R5): damar düzeyinde (`karar_bekliyor.damar_duzeyi`, `uc` boş) damar bloğunda yalnız `.karar-kutu` + yazma
    alanı `ky:karar:<damar>` (Açık sorular ile aynı anahtar); yer, yapılış, ara eleman yeri / nasıl / kontrol basılmaz. Yalnız bir ucu bekleyen
    damarda (`uc` A / B) o uçta `.uc.karar`. Çizimde damar düzeyi karar kesik tel + kırmızı etiket (`.bc-etk.karar`), uç satırında "KARAR BEKLİYOR: bağlama".
  - Tarif grupları: model `tarifler` aynı uç kümesine göre birleşir (kayıt + yapılış tek "Tarif N"); grubun bütün uçlarında aynı uç türü tarif
    başlığına çıkar, uçta yalnız simge + "Tarif N ↑". Tarif bağına tıklayınca tarifte `.ot-don` ("↩ <damar> damarına dön") belirir.
  - 6+ damarlı kart (`KATLA_ESIGI`): damar bloğu `details.damar-kat[data-katla][open]`; `sonra` telefonda (≤ 640 px) kapatır, masaüstünde açık;
    HTML'de `open` olduğundan baskı ve `beforeprint` açık basar. Başlıkta A → B ve `data-say="damar-durum"`; "Hepsini aç" `[data-katla-hepsi]`.
    Telefonda bu kartlarda `.kb-ozet.katli-ozet` gizlenir (aynı bilgi katlı başlıklarda). Parça yüzleri `details.kb-yuzler[open][data-dar-kapa]`:
    telefonda `sonra` kapatır.
  - R9 uyarıları (`window` capture `change`): `k:<kablo>` işaretlenirken işaretsiz DUR varsa onay sorulur (`L.M.uyari_metinleri.bitti_dur`);
    bitti olunca karar / sonra takılacak uçlar bildirilir (`bitti_kalan`, `bitti_karar`; sayaç `kart-kalan`, `kablo-durum` "bitti (N uç sonra)").
    `u:<damar><a|b>` "şimdi takma" ucu aşamasından önce işaretlenirse onay (`simdi_takma`). Yardımcılar `L.kalanUclar(k)`, `L.asamaGeldi(n)`.
    Kilit yok: "Yine de …" düğmesi depoya yazar.
    Üçüncü tur (arayüz): `bitti_dur` uyarısı kart DUR'una ek olarak `k.uc_dur_listesi` içinde `ucdur:<düğüm>` boş uçları ve `bosKutular(el, k)`
    sayımını (kartın `u:` / `s:` / `kk:` kutuları, tekil; `.uc.bosta`, `.uc.karar`, `.isr.karar` dışarıda) tek soruda söyler; DUR yoksa yalnız
    boş kutu varsa da sorar. Başla örnek kartındaki söz buna göre yazıldı. Katlı damar başlığında karar bekleyen damar / uç `.dk-karar` rozeti.
  - Alt çubuk ▶: aşamanın son kartında (sonraki kart başka aşamada ya da yok) o aşamanın kapısına (`L.kapiAsama`).
  - Damgalar en çok beş, Başla › İşaretler ile birebir: düz yazı, "veri sayfası" (araştırma; türü ipucunda), "öneri", "kayıtta yok"
    (`.isr.bilinmiyor`), "kartta yazı yok".

## Baskı
Rotalar (70-yazdir.js): `#yazdir` ne basılır menüsü; `#yazdir/asama/N` föy, `/asama/N/ozet` kartsız föy; `/kablo/K`, `/kapi/N`, `/parca/<ad>`;
`/kesim`, `/etiket`, `/uc`; `/kurallar` (üçüncü tur, yeni: Başla'dan `#sag-sol`, `#guvenlik`, `#kendini-koru`, İşaretler kartı, `#sozluk`; çizimsiz);
`/tum` bütün rehber (kapak, içindekiler, Başla, Hazırlık, her aşama föyü `.yz-asama-bolum`, kapı özeti, bölgeye göre parçalar `.yz-parca`, Açık sorular).

Sayfa işlevi html'i `<div class="yz-icerik">` içine koyar (eski adı `.yz-govde`: parça yüzü SVG gövdesinin `stroke` kuralıyla çakışıp bütün çizim
yazılarını kontürlü bastırıyordu; yazdir.css'te ayrıca `svg text{stroke:none}`). `sonra` → `baskiDuzelt(gv, dolu)`:
- 6+ damarlı kartın `details.damar-kat`'ı açılır ve sökülür (summary → `div.damar-bas`); bütün `details` açılır.
- Basılmayanlar silinir: `.ekran-yalniz`, `.kart-alt`, `.katla-dugme`, `.ilr-uyari` ("bitti" uyarıları), `.dur-hatirlat`, `.cizim-not .cn-oku`,
  `details.kaynak-detay` (üçüncü tur: föy ve kurallar baskısında dosya yolu / ölçüm kimliği kalmasın); Başla'daki fiş pin paragrafı `.pin-bag.ekran-yalniz`;
  `yz.cizim` kapalıyken `.kb-yuzler`, `.kb-nerede`, `.pr-nerede`.
- Bağlantı çizimleri 680 px'te (örnek kartta 600) `{baski:true}` ile yeniden çizilir (yazı 1:1, ≈ 9 pt).
- `L.yuzBaskiSigdir(kok, geri)`: `.yuz-kutu svg`, `.yk-svg svg` için en küçük yazı ≥ 7 pt olacak ölçek; sığmazsa parça föyünde 90° yan
  (`.yz-yan`, not "kâğıdı saat yönünde çevir"; föyde `.pr-yuz` föyün sonuna taşınır `.yz-yan-son`, yerinde `.yz-yan-yer` notu), kartta ya da
  yan da sığmazsa basılmaz (`.yz-dustu` + not). Kartta basılan yüz yoksa `.yk-not` "parçayı çizimdeki gibi tutunca" yerine "Bu kâğıtta
  parça çizimi yok …" olur.
- A | B uçları `table.yz-ucikili` satırına konur (ekranda blok gibi görünür): tablo satırı sayfa arasında iki sütunu birlikte böler. flex ve
  ızgara denendi: bölünen satırdan sonraki satırı üstüne bindiriyor (Chromium). Bölünen damarın devamında `.ara-eleman` / `.damar-alt` başında
  `b.yz-dmr` damar kimliği.
- `tekrarGizle(gv)`: her `.yz-foy` içinde, önceki kartta aynen basılmış ÖNCE BAK / Kablo notları maddesi (≥ 40 harf) silinir, listenin sonuna
  `li.yz-tekrar` "+ N not daha … kart X"; aynı teyit (`.sari-kutu .teyit`) ilk kartta cevap alanıyla kalır, sonrakilerde `p.yz-tekrar`;
  ≥ 90 harflik aynı `.uc-yapilis` "Yapılış: bu föyde <damar> A ucu ile aynı"; `.kes-not` ve `.kontrol-not` föyde bir kez. DUR, KARAR,
  ŞİMDİ TAKMA ve kontrol maddelerine dokunulmaz. Tek kart baskısında çalışmaz.
- "Tarif N ↑" → "Tarif N · damarların üstünde"; ikinci rozet satırı ilkine katılır; boş baskıda `data-depo` kaldırılır, sayaçlar ve
  boş kalan "()" silinir.

Föy (`asamaBaski`): `.yz-on` (`.yz-kapi-once` "Başlamadan: Kapı N−1 geçti ☐" `data-depo="kapi:N−1"`, aşama gövdesi, özet tablosu, kesim
satırları) → `.yz-kartlar` (yeni sayfada; `kartBaski`: `table.yz-kt`, thead "(devam)"; 1–3 damarda bağlantı çizimi yok, 6+ damarda çizim
kartın sonunda) → `.yz-kapi-bolum` (yeni sayfada) → `section.yz-kurallar` (`kurallarKutusu`: föyde ve kapıda geçen "kural N" bağları ve
düz yazı "kural N", iki sütun). Kartsız aşamada ve 9+ ölçümlü kapıda (formu sayfayı dolduruyor) kurallar kapıdan önce. Kartsız föylerde
"Bu aşamada tamamlanacak uçlar" satırında kâğıda özel `span.yz-yalniz.yz-nerede-yazili` "Nasıl takılır: kart K (aşama M föyü), damar, uç"
(64-sira.js). Tek kart baskısında da başta `.yz-kapi-once`.

Kırılma (yazdir.css): kart, damar bloğu, uç ve KONTROL bölünebilir; tek satırlık öğeler (uç satırları, ara eleman, onay, ölçüm satırı)
bölünmez. Tek kart baskısında 1 damarlı kart (`.yz-kt-kisa`) bölünmez, föyde bölünür. Siyah-beyaz ayrım kenar biçimiyle: DUR tek kalın,
ŞİMDİ TAKMA kesik, KARAR BEKLİYOR çift (`.karar-kutu`, `.uc.karar`, `.oz.oz-karar`; özet tablosunda "KARAR BEKLİYOR: bağlama", kutu yerine "—").
Yüz çiziminde bu kablonun ucu siyah, başka kablonunki gri (lejant aynı). Silüet numarası kâğıtta büyütülür (`.sl-no` 66 birim, ≥ 7 pt).

Ctrl+P (tarayıcının kendi Yazdır'ı, `#yazdir` dışındaki sayfalar): `beforeprint` altbilgiyi koyar, `html.yz-ctrlp` ekler, bağlantı çizimlerini
680 px'te yeniden çizer, `L.yuzBaskiSigdir(kok, geri)` çalıştırır, "Tarif ↑" yazısını çevirir; aşama sayfasında başa `p.yz-ctrlp-not`
("ekran sayfasının kısa baskısı … Föy için: Yazdır › Aşama N föyü"). `afterprint` hepsini geri alır (`geri` listesi).

Yazdır menüsü (`L.yazdirMenu(kisa)`; Başla'daki "ne basılır" kutusu `kisa=true`, aynı set metni): "En az kâğıt" (her aşamanın özet + kapı
föyü, etiket listesi, uç malzemesi) ve "Tam kâğıt" (kurallar, kesim, etiket, uç bir kez + bütün föyler) setleri, toplamları ve her seçeneğin
"≈ N s." sayısı `L.baskiSetleri()` ile `L.BASKI_SAYFA`'dan (71-sayfa.js). Sayı yoksa gösterilmez.

Sayfa sayılarını güncellemek: kart, föy, parça içeriği ya da yazdir.css değişince Robot klasöründen `python kablaj/uret.py`, sonra
`python kablaj/sayfa_olc.py` (tek başsız Edge, ≈ 180 PDF, sırayla; 71-sayfa.js'i yazar ve uret.py'yi yeniden çalıştırır; `--tumsuz` bütün
rehberi atlar, eski sayısını korur). Sayılar varsayılan ayarla (boş kutular, kartta çizim yok) ölçülür; yazıcıya göre ±1 değişebilir.

Altbilgi `L.baskiAltbilgi` ile eklenen `@page` kenar kutularında (ne basıldığı, sürüm, tarih, üretim zamanı, sayfa n / N); Ctrl+P de alır.
Denetim: R11'de PDF'ler başsız Edge `Page.printToPDF` ile basılıp PyMuPDF ile ölçüldü (sayfa, en küçük yazı, boş / az dolu sayfa, satır binmesi);
`printToPDF` `beforeprint` tetiklemez, Ctrl+P yolu olay elle gönderilerek denendi.

## Bölümlerin model alanları
| bölüm | alanlar |
| --- | --- |
| Başla | `meta`, `genel_kurallar` (no, kural, oneri, oneri_sinif, kritik, gorunen_kaynak), `renk_kurali`, `uc_turleri`, `siniflar`, `is_sirasi`, `hazirlik.etiket_malzemesi`, `gosterim.terim_satiri`, `sozluk` (yoksa gömülü yedek) |
| Hazırlık | `hazirlik.teslimde`, `tezgah_asamasi`, `kesim_listesi`, `kesilmeyenler(_aciklama)`, `olcum_kurali`, `uc_malzemesi`, `makaron`, `etiket_bicimi/malzemesi/foyu` |
| İş sırası / Aşama | `asamalar[]` (amac, nerede, sira_gerekcesi, adim_notlari, rehber_adimlari, kablolar, kapi_no), `is_sirasi`, uç `kart_ek` (bu_asamada, takilacagi_asama, asama_notu), kablo `kart_ek.dur` |
| Kontrol kapıları | `kapilar[]` (olcumler {ne, nereden, nereye, beklenen, kademe, zaman, not}, enerji, enerji_var, gecmezse, asama_no; `enerji_yeri` varsa kullanılır) |
| Açık sorular | `acik.celiskiler` (kablolar), `acik.kayitta_yok`, `acik.teyitler`, `acik.sayimlar`, kablo `kart_ek.dur` / `karar_bekleyen` |

## Türetilen alanlar
İkinci düzeltme turunda `uret.py` bunları modele geçiriyor (alan başvurusu: `kablaj/MODEL.md` "İkinci düzeltme turu alanları"):
- aşama `tamamlanacak_uclar[]` / `bosta_birakilacak_uclar[]` (sira.json'dan, birebir). `L.bostaUclar()` hâlâ uç `kart_ek`'ten türetiyor;
  64-sira.js'in model alanını kullanması sayfa ajanına bırakıldı.
- kapı `enerji_yeri` / `tehlike` (sira.json'dan). 66-kapi.js `enerjiYeri(g)` model alanı varsa onu kullanacak biçimde yazılmıştı.
- `sozluk[]` (sira.json'dan, `gorunen.tanim` ile). 60-basla.js `L.M.sozluk` gelince onu kullanır; `SOZLUK_YEDEK` yalnız yedek.
- aşama `adim_notlari_sinif[]` (not başına damga); aşama sayfası bunu kullanmalı (sayfa ajanı).
- kablo `tarifler[]` + uç `tarif_no`: 30-kablo.js `tarifKur` önce modeli kullanır, yoksa eski JS hesabı.
JS'te kalan türetimler: `L.taraflar`, `L.ucOzet`, `bosta(uc)`, `ortakUc`, parça uç tablosu gruplaması.
Yeni yardımcı: `L.parcaAd(ad)` → parçanın görünen adı (`ad_gorunen`); `L.parcaBag` bağlantı metninde bunu kullanır.

## Kapanış turu
- Kapı ölçümünde isteğe bağlı `zaman_sinif` (sira.json): "ne zaman" satırının damgası (66-kapi.js `L.isaret(o.zaman_sinif)`); ölçüm satırının `sinif`'inden ayrıdır.
- 30-kablo.js `g01UstBlok(k)`: `ana_anahtar_kapaliyken_canli.aku_tarafi` olan kablonun (G01) kırmızı canlı rozeti ve enerji kesme satırı kartın en üstünde; rozet satırında yinelenmez.
- `L.atifBag` damar kimliğini tek bağ yapar ("X01.13" → kablo X01'e tek `<a>`).
- Yazdır › Parça seçimi değeri parçanın `rota`'sı; `#yazdir/parca/<eski kayıt adı>` da açılır (`L.parca` iki anahtarla); başlık ve altbilgi görünen ad.
- `denetim.py` U1: şablon betikleri, kaynak JSON'lar ve üretilmiş index.html (gömülü model + betik) taranır; G01'i kapsayan metinde "XT60'tan ayır" G01 istisnasıyla yazılmazsa sınama kalır.

## Kablo tahtası (26-tahta-ciz.js, 65-tahta.js)
Tinkercad benzeri 2B tahta: her bölgenin (hangisinin hazır olduğu `#tahta` listesinde yazar) parçaları ve telleri, her adımda tek uç. Bölge kat başına üstten, önden ya da arkadan çizilir.
- Motor 2. iş (çok bölge): ortak kaynak `kaynak/tahta.json`, bölge verisi `kaynak/tahta/<kimlik>.json` (yeni bölge: `BOLGE-TARIFI.md`). 65-tahta.js `MB(b)` ortak yazıları bölgenin `metinler`iyle birleştirir; `bakisi(b, a)` adımın katının bakışını verir (adımda kat yoksa aynı aşamadaki sonraki adımın katı, yoksa ilk kat); `cerceve` üst / alt / sol / sağ yazısını, `cerceveNot` bakış sözünü ondan alır ("ters çevir" yalnız üstten bakışta). Liste `bolgeSirali()` ile ilk aşamaya göre; `tahta-siradaki` sayacı işaretsiz en küçük ucu (aşama, kablo iş sırası, kablo, damar, taraf) gösterir: bölge hazırsa o aşamadaki ilk işaretsiz uç adımına, değilse kablo kartına bağ (öneri). Öbür uç hazır başka bölgedeyse `oburAdim` / `uzakAdim` o bölgenin adımına bağlar. Yönü kayıtta olmayan parçada (`a.port_temsili`) kartta `th-not-yon` notu. 26-tahta-ciz.js: görünüş kitaplığı `R.<görünüş>`; kitaplıkta olmayan görünüş `bilinmeyen` (kesik kutu, "?") çizilir, ama üretim onu zaten durdurur; `L.ciz.tahtaGorunusVar(g)`. "bilinmiyor" sınıflı geçit kesik çizgili; etkin geçidin adı sığmazsa ek sözsüz kısa ad yazılır (ek bilgi alttaki kutuda).
- Model: `model.tahta.bolgeler[]` (`uret.py` `tahta_oku` + `tahta_alanlari`, kaynak `kaynak/tahta.json` + `kaynak/tahta/*.json` + kablolar.json + yuzler.json + konum.json). Adım türleri `asama`, `once`, `kopru`, `dur`, `uc`, `kapi`, `son`; `uc` adımı `teller`, `uclar[{damar, yan, anahtar}]`, `hedef{parca, noktalar, ad}`, `obur[{…, ad, asama, sonra}]`, `cumleler`, `fiil` (uç türü: `tahta.json` `fiiller` anahtarı), `fis[]` (çok damarlı fişte renk → pin), `pabuc_baska` (pabuç tele değil sigorta yuvası kuyruğuna ya da ara parçaya; kalıp `kuyruk`), `ilk_uc`, `guvenlik{g01, canli, acil}`, `yigin_uyari`, `ucdur`. `once` adımı (`once_adimi` ayarı, şimdilik aşama 10): G01 akü pabuçlarından önce başka bölgedeki uçların listesi (`bolge_disi`, kapı adımıyla aynı) ve aşamanın kayıttaki sıra notu (`not_i`). Uç adı (`uc_ad`) aynı parçada aynı yazılı başka uç varsa büyük adla ayrışır (ör. `klemens 1 (giriş) · ek noktası (+)`); damar kimlikleri sade süzgeçten yer tutucuyla korunur (`sade_korur`). `takma_adlar` damar ucunu adıma çevirir; `yigin_cakismalari` aynı saplamada sıra çelişkisi (Y5).
- Yerleşim: `konum` mm → SVG birimi; üstten bakışta (x, z) (ön aşağıda, +X ekranın sağı = robota önden bakanın sağı), önden bakışta (x, y) (üst yukarıda), arkadan bakışta (−x, y) (robotun sağı ekranın solunda). Ölçek bölge dosyasının `olcek`iyle değişir. Yeri kayıtta olmayan parça raftadır (kesik çerçeve), yeri yaklaşık olan ≈ rozetli. Tel yolları `oneri`: engel parçalar maliyetli, yasak değil; tel gövde üstünden geçebilir.
- Kat geçişi: numaralı geçit halkası; öbür uç başka bölgedeyse geçitte "öbür ucu: bölge · parça" yazar. Kat geçen telin geçidi tel başına seçilir (kabloyu anan geçit, yoksa en yakın katlar arası geçit; `uret.py` `arasi_sec`).
- Adım sayfası: üstte özet (güvenlik → tel satırı → iki cümle → yığın uyarısı → karar kutusu), sonra tahta, sonra kart (canlı rozet, öbür uç, onay kutusu, Yakından / Öbür uca bak / kablo kartı, "Bu ucun tam tarifi"). Güvenlik metni tahtaya ait değildir: `L.kart.g01UstBlok`, `guvenlikRozetleri`, `ucCanliRozet`, `kararKutu`, `durBlok` (30-kablo.js) çağrılır; `denetim.py` T4 tahta dosyalarında kendi güvenlik cümlesi arar.
- Kamera: `tahtaKamera` uç adımında hedefi ve öbür ucu sığdırır (en çok 1,25 kat); sığmazsa hedefe merkezli, öbür uca %25 kaydırılmış dar görünüm ve kenarda ok. ⤢ düğmesi bütün tahtayı gösterir. Tek hedefte hap "BURAYA · <uç adı>" (halka uç yazısının üstüne biner).
- Taktım düğmesi gerçek onay kutusunu işaretler ve `change` gönderir; R9 kilidi (aşama sırası) aynen geçerli, engellenirse uyarıya kaydırır. Kutu sayfada yoksa depoya doğrudan yazmaz, adım sayfasına gider. DUR adımında "Sıradaki" doğrulanmamış DUR maddesi varsa `L.kart.durUyari` açar; `once` adımında işaretsiz uç varsa uyarı. Uç olmayan adımda ikinci ▶ yok (klavye için gizli `data-ok` bağı). `L.depoDegisti` `u:` anahtarında tahtayı yeniden çizer. Tek ilerleme deposu: `u:<damar><a|b>`.
- Özet kartı kart işlevlerini çağırır: `L.kart.boyKisa`, `onceBakListe` (ilk uçta açık), `yiginMini` (bara), `araKutu` (kapalı), `simdiTakma` (öbür uç sonra takılıyorsa); `ucYakin(k, d, yan, {asama})` aşamada takılan uçta "şimdi takma" basmaz. Kapı ve `once` adımında `L.kapiEnerjiRozet` (64-sira.js). Kart çizimi olmayan parçada Yakından sayfası tahtadaki resmi büyütür.
- Çizim: uç ve parça yazıları çakışma kaydına girer (`KUTU`); ok yazısı (`d.ok[{n, metin, kisa}]`) ve tel etiketi bunlardan kaçar, boş yer yoksa en az bineni seçer. Dar görünümde BURAYA hapının ara parçaları düşer. Her uçta r 24 görünmez dokunma alanı. Öbür uç sonra takılacaksa kesik halka ve "SONRA · aşama N".
- İkinci düzeltme (resim önde, yazı arkada):
  - Telefon ilk ekranı (390x844, kaydırmasız): 1–2 satır talimat (`talimat`), kısa uyarı şeridi (`details.th-serit`; çipler ve tam metin `L.kart.uyariSeridi(k, uclar, {asama})`, uç DUR'u `L.kart.ucDurKutu`; kablonun `sigorta_takma`sı varsa `th-sc sigorta` çipi `sigorta_takma.kisa` "Sigortayı takma: aşama N'de", tam satır `sigortaSatiri` şeridin içinde, sayfada bir kez), tahta, alt çubuk. Kart (`ucKarti`) tahtanın altında. `yukseklikAyarla` tahta yüksekliğini kalan alana göre ayarlar (230–620). DUR ve DUR kutulu aşama adımında DUR kutusu ilk ekranda.
  - BURAYA hapı ve nabız yalnız şimdi takılan uçta (`d.ekHalka` öbür / SONRA uçta halka çizer, hap çizmez). Hap hedefe çizgiyle (`th-buraya-bag`) bağlıdır, sığmazsa 2–3 satıra kırılır; aday puanı çakışma × 20 + tel / şekil + uzaklık. /b sayfasında takma düğmesi yok, tek "Tahtaya dön".
  - Bölünmüş tahta (`L.tahtaPlan`): uç adımında kamera hedefi ve öbür ucu sığdıramazsa iki panel ("Bu uç" / "Öbür ucu"); dikey ekranda üst üste (bant 30), yatayda yan yana (başlık satırı 24). Öbür uç başka bölgedeyse ikinci panel geçide bakar; ayrıca mavi "öbür ucu: bölge · parça · uç" kutusu (`oburKutu`, bölge + parçaya göre gruplu).
  - Çizim çakışma kaydı: `KUTU` (yazılar, hap, rozet ≈, geçit numarası), `TELK` (parlak tel şeritleri), `SEKIL` (uç şekilleri). Uç şekli uç türünden (`ucTuru`: klemens, pin, saplama, kutup, faston, kuyruk, kap, ped). Yazı yerleşimi aday listesiyle (`yerlestir`; `atla` ile çok binen ikincil yazı düşer). Son çizim `L.ciz._son = {gorunum, kutular, tel, adim}` sınama içindir.
  - Aşama / kapı / `once` / DUR adımında o aşamanın telleri kesik önizleme, kartta kısa tel listesi (`asamaListe`); köprü adımında baralar parlar (`th-kopru-parilti`).
  - R9 "aşama geldi" türetimi: `L.tahtaAsamaGeldi(el, n, an)` (motor 1. iş): `model.tahta.uclar` (kayıttaki 350 uç, uç başına takılacağı aşama) içinde aşaması n'den küçük, karar beklemeyen bütün uçlar `u:` ile işaretliyse true; tahtası olmayan bölgelerin uçları da sayılır. Küme boşsa ya da depo boşsa false (tek aşamalı tahtada da). `an` ilk kapıdan sonra takılan uç (akü pabucu) ise ölçüt ilk kapının tamamı ve kapının tahtadaki ölçüm adımları. Yalnız tahta sayfasında; 30-kablo.js `ke.takilacagi_asama` ve `an` ile çağırır, yeni depo anahtarı yok. Akü ucunda (`L.tahtaAkuUcuMu(an)`, motor düzeltme 2: tahtada da kart sayfasında da) tek ölçüt ilk enerji kapısıdır (`L.tahtaEnerjiDurumu()`: akü öncesi uçlar, kapı 1..N−1, kapı N'nin tahtadaki ölçüm adımları boş değil); kartların `k:` bayrağı aşmaz. Eksikse 30-kablo.js `akuUyari`: `L.kart.akuUyariMetni(d)` (kaç uç / kapı / ölçüm eksik, ilk eksiğe bağ; HTML, `L.uyariGoster(..., html)`), "Yine de takıldı" ikinci onayı (`L.kart.akuOnay`) açar, işaret ancak ikincide (kilit yok). Öbür uçlarda kart kuralı değişmez (tahta_sina.js R9 "Taktım" sınaması).
  - İlk kapı (onaylı durak; K4): `kapiDurumu()` `tahta.ilk_enerji` ve `tahta.uclar`tan bölge başına sayaç (işaretli / toplam) ve ilk eksik bağı (hazır bölgede adım, tahtası olmayan bölgede kablo kartı `L.href.kablo(kablo, damar)`), kapı 1–9 (`L.kapiGecti`) ve ilk geçmemiş kapı. Yazı `L.kart.enerjiKapisi(d)` (kutu), `L.kart.enerjiEksikKisa(d)` (alt çubuk uyarısı), `L.kart.enerjiOnay(d)` (onay sorusu). `once` adımında `enerji_kapisi` ise "Sıradaki" eksik varken kutuya kaydırır ve `L.uyariGoster(..., "dur")` ile ayrı onay ister; kilit değil. Sayaç `tahta-durak` depo değişince yenilenir.
  - Ölçüm adımı (`olcum`): `olcumKarti` → `L.kapiOlcumBlok(g, ids, {perde})` (66-kapi.js; kapı sayfasındaki satırların aynısı, aynı `ko:` / `kv:` kutuları, alt adım ve blok başlığı, kaynağa göre tehlike yazısı). Sayaç `tahta-olcum`; "Sıradaki" boş ölçüm varken `L.kapiOlcumOnay(g, bos)` ile onay ister (`L.kapiOlcumBos`). Tahta bütün görünür, aşama önizlemesi yok.
  - Ters sıra: `tersMi(a)` akü ucu (`ilk_enerji.sonra`) işaretliyken akü öncesi uç adımında (takılmamışsa), ilk kapının `once` ve ölçüm adımında, listesinde işaretsiz (karar beklemeyen) akü öncesi uç olan kapı adımında en üstte uyarı: uç / önce / ölçüm adımında `L.kart.tersKapi()`, kapı adımında `L.kart.tersKapiListe()` (liste için ayrı metin; enerji kesme cümlesi `TERS_KES` tek kopya).
  - Son adım: `tahta-son` sayacı (bu tahtada eksik uçlar, başka bölgede işaretlenmemiş uçlar, uç sayısı ile uç adımı sayısı farkı `son_fark`); başka bölge listesi `tahta-disari` sayaçlı onay kutularıdır.
  - `tahta-once-uyari` sayacı (alt çubukta "Sıradaki"nin üstü): `once` adımında işaretsiz uç sayısı (`once_eksik_kisa`), ilk kapıda `L.kart.enerjiEksikKisa`, ölçüm adımında boş ölçüm sayısı. `once` kartının başında listenin uç sayısı ve işaretli sayısı (`once_liste_say`, `tahta-disari`), liste uzunsa kaydırma notu; giriş cümlesi ölçüm adımlarının numarasını yazar (`onceOlcumYazi`).
  - Önceki turdan kalan, burada yazılı olmayanlar: `fisYazilari` (26-tahta-ciz.js; fiş pinlerinin adları tel boyunca kendi pininde, en yakın pin kendi pini), `fisSirali(b, a)` (65-tahta.js; fişin renk → pin çiftleri tahtadaki pin sırasıyla, soldan sağa ya da yukarıdan aşağıya; renk çipleri, eşleme listesi ve öbür uç adları bu sırayla: `oburSirali`), `L.kart.g01KesSatiri(k)` (30-kablo.js; akü adımında ilk ekranda açık "Enerjiyi kes" satırı, öbür G01 adımlarında `G01_KES_KISA` çipi), `L.kart.yiginKisa(uc, uyari, yigin)` (bara pabucunda "Sıra önemli" satırı ve adımın yığın uyarısı; `yigin.alta_sonra` varsa "şimdi alttan k.; sonra altına N pabuç girecek"), `tahta-once-uyari` (yukarıda).
  - DUR çipi `L.kart.durCip(k)`: doğrulanmamış madde sayısı ve ilk maddenin kısa adı (`durKisaAd`, ≤ 40 harf).
  - Geniş ekran (≥ 900 px) tek talimat: kısa ve tam cümle farklıysa özet kartta iki liste (`th-dar` kısa, `th-genis` tam), alttaki karttaki tam cümle `th-dar`; şerit açıkken çipler gizli (kutuların tamamı açık).
  - Öbür uç satırı (`oburSatiri`) ve kutusu (`oburKutu`) parça başına bir satır, fişte uç adları "/" ile bu uçtaki fiş sırasıyla.
  - Satır sonu: 22/26/30/64/65 .js, stil.css, sayfa.html, MIMARI.md, uret.py ve kaynak/ek.json, tahta.json, tahta/*.json, BOLGE-TARIFI.md CRLF'tir (denetim.py ve tahta_sina.js LF); LF yazan bir araçla düzenlenirse CRLF'e geri çevir.
- Motor düzeltme 2 (bağımsız doğrulamanın açıkları):
  - Ayrı bakışlı katlar (65-tahta.js `karisik(b)`: kat bakışlarının tür / yatay ikilisi farklı): `L.tahtaPlan` sonunda `panelYon` her panelin görünümündeki katları bulur; tek bakış görünüyorsa `p.yon` (o katın sol / sağ / ad; bölünmüş tahtada `th-panel-yon` satırı), birden çok bakış görünüyorsa `p.svgKat` (26-tahta-ciz.js `katYonSatiri`: her kat plakasının üstünde kendi "◀ sağ / bakış adı / sol ▶" satırı, kayda `kat` türüyle girer; `L.ciz._son.katYon`). `plan.cerceve`: tek panel tek bakışta o katın yazıları, öbür durumlarda boş; `L.cizimler.tahta` çerçevenin `data-th-yon` yazılarını buna göre yazar. Tek bakışlı bölgede (taban-k1) `plan.cerceve` null, çerçeve değişmedi.
  - Pin adı: 22-yuz.js `L.ciz.ucEtiketiYuzden(u, p)` (yüzün kendi adı; aynı parçada başka pinle paylaşılan grup adı null), 26-tahta-ciz.js `ucAdKaynak` → "yuz" | "kayit" (pini kullanan damarın kablolar.json adı, `L.damar[et].d.ad`) | "yok" (`metinler.pin_ad_yok_kisa`); `L.ciz.tahtaUcAdKaynak(pt, n)`. 65-tahta.js `siraTemsili(b, a)`: ad yüzden değilse ya da çok pinli fişin yerleşimi `yaygin-duzen` / `bilinmiyor` ise çerçevenin üst satırında `sira_temsili_damga`, kartta `th-not-sira` (+ `pin_ad_kayit`), talimatta `sira-temsili` (renk çipi vurgulu).
  - Tel yolu cümlesi `telYoluCumle(b, a)`: adımın tellerinin geçitleri (uç adımı; öbür adımlarda bütün tahta) arasında `bilinmiyor` varsa `tel_yolu`, hepsi kayıtlıysa `tel_yolu_kayitli`, geçit yoksa `tel_yolu_ici`; uç olmayan sayfada kayıtlı ve `bilinmiyor` birlikteyse `tel_yolu_karisik`.
  - Bölge adı tahtada `bolgeAdi(s)` (görünen ad: bölge dosyası `ad`, ör. "taban güç paneli"; yoksa `L.bolgeAd`). İlk kapının ölçüm adımında alt çubuk (`tahta-once-uyari`) enerji kapısı eksikse `L.kart.enerjiEksikKisa` da yazar ("Yine de geç" ile gelinse de).
  - etek-duzelt-1: listedeki "Sıradaki iş" (`tahta-siradaki`) aşama içinde akü uçlarını (`ilk_enerji.sonra`) en sona koyar; sıra akü ucuna gelince ilk kapı eksikse onaylı durağa (`once`, `enerji_kapisi`), ölçüm boşsa ilk boş ölçüm adımına bağlar (akü adımına değil). Akü ucu adımının alt çubuğunda da `tahta-once-uyari` (Taktım'dan önce `L.kart.enerjiEksikKisa`; kapı tamamken boş). Kablosuz aşamanın (aşama 10) tahtadaki aşama adımı iş notlarını `L.asamaNotlari` (64-sira.js) ile gösterir; aynı aşamanın durak ve kapı adımında aşama adımına bağ. Sınama: tahta_sina.js 10 ve 11.
  - etek-duzelt-2: tahtanın aşama adımında notlar işaret kutusuz "Aşama notları" listesi (`L.asamaNotlari(A, true)`; aşama 10 notlarında kapı 10'un enerji veren alt adımları da var, kapıdan önce işaretlenecek liste gibi görünmez). Durak ve kapı adımında `th-asama-not` yalnız nötr bağ (`asama_not_bag` "Aşama N notları: adım M ›"); `tahta-asama-not` sayacı, ⚠ ve `L.asamaNotSayim` kalktı. Aşama sayfası kutularını korur. Ara eleman yalnız kart ekinde kayıtlıysa (A02.1) `L.kart.tahtaUcSatirlari` ilk ekranda ne ve yer satırını, `ucKarti` ara eleman kutusunu gösterir; talimat `tel_arasi` kalıbıyla adını söyler (uret.py). Listedeki "Sıradaki iş" satırında `</b>` ile bağ arasında boşluk. Sınama: tahta_sina.js 10 (boşluk), 11 ve 12.
  - 26-tahta-ciz.js `adYerlestir`: en iyi yer bir kutuya biniyorsa aynı yer ±4..24 birim dikey kaydırılarak denenir; ceza azalmazsa yer değişmez (kol sol adım 6 geniş ekran çakışması).
  - kol-duzelt-2: 15-ek.js `L.kapiSeridi(n)` (kart, aşama sayfası, tahta adımı) bağı işaretsiz önceki kapıların sonuncusuna verir; sonuncusu ilk enerji kapısı (`tahta.ilk_enerji.kapi_no`) ya da sonrasıysa işaretsiz İLK kapıya (aşama 11–13 sayfaları kapılar boşken aküden enerjili kapı 11'e göndermez; kapı 10'un kaynaksız ölçümleri ve tezgâh kaynağı atlanmaz). İlk enerji kapısından önceki kapılarda davranış aynı (hazır bölgelerin şeridi değişmedi). Kart ekinde S01–S10'un kısa devre notu (öneri) servonun takıldığı aşamayla çelişmez ve kapı 12'den sonra, kapı 13'ten önce dağıtım kartı fişinin çıkarılacağını söyler (kapı 13 "servo fişleri çıkık" ister). Sınama: tahta_sina.js 13, denetim.py T10.
- Motor düzeltme 2 sınamaları (tahta_sina.js): ayrı bakışlı bölgede her panelin / katın yazısı kendi bakışından (`bakisSina`, sayfanın çizim işlevi sahte öğeye çizdirilir; ayrıca ilk hazır bölgenin ikinci katı arkadan sayılan kopyası), pin adı kaynağı ve paylaşılan grup adı yok, "sıra temsilî" damgası, kısaltılmış kısa talimat fiilli, tel yolu cümlesi geçit sınıfına göre, ilk kapının ölçüm adımında enerji kapısı, akü ucu uyarısı tahtada ve kartta (enerji cümlesi, ilk eksiğe bağ, iki ayrı onay; öbür uçta kart kuralı aynı), kapı adımının ters metni, arkadan bakış cümlesi "robota önden bakan", liste adları ayırt edici. `denetim.py`: uç listesi boş uç adımı adıyla kalır (IndexError değil); `uret.py`: ilk enerji aşamasında önce / ölçüm adımı akü uçlarının arasına düşerse durur.
- Motor 2. işte: T9 hazır bölge başına ayrı `node tahta_sina.js --bolge <kimlik>` (zaman aşımı adım sayısıyla, çakışma tavanı bölge başına; bütün modele ait R9 ve bölge listesi kuralları bir kez sayılır); tahta_sina.js'e görünüş kitaplığı, adımın katının bakış sözü ve çerçeve yazıları, "ters çevir" yalnız üstten, "uç yeri temsilî" notu, bölge listesi sırası / hazır yazısı / hazır olmayan rota eklendi. T2 / T8 bölge dosyasından, T4 / T5 / T8 bölge dosyalarının dizgelerini de tarar, T6 komşuluğu katın bakışına göre, T7 hazır bayrağını bölge dosyasıyla karşılaştırır. T11: bölge dosyası (ad = kimlik = bölge adından, sha), bakış yazıları ve sağ / sol, geçit sınıfı, tel başına kat geçidi, görünüş kitaplığı, `port_temsili`.
- `denetim.py` T1–T8: uçlar kayıtla aynı, kapsam 64 uç / 48 tel, sıra, güvenlik metni kartın, G01 akü tarafı, yerleşim aralığı ≥ 8, rotalar; T8 renk / kesit kayıttan, fiil uç türünden, SONRA bayrağı ve kapı listesi, G01 öncesi `once` adımı, tek depo, XT60 / anahtar ile kesme fiili birlikte yok. T9 `node tahta_sina.js` (tarayıcısız; sablon/*.js node vm içinde, DOM taklidi, model.json ile): BURAYA / nabız yalnız hedefte, hap bağlı ve görünür alanda, hedef halkası görünür, öbür uç görünür ya da tahta bölünmüş, /b takma düğmesiz, tarif ve şerit aşamaya göre, uç / kablo DUR'u ve G01 şeritte, kutupsuz uçta "+ / −" notu yok, "DC / DC" yok, R9 türetimi, son sayaçları, köprü parlıyor, yazı çakışması tavanı (`--ayrinti` çakışanları yazar); motor 1. işte R9 (350 uç, boş depo, yalnız bu tahta, akü ucu), ilk kapı sayaçları ve bağları, ters sıra, ölçüm adımı, DUR çipi, yığın rozeti, öbür uç sırası, kısa talimatta ara eleman, geniş ekranda tek talimat, son fark; sigortalı kabloda "takma" çipi şeritte (adım ve /a) ve sigorta cümlesi sayfada bir kez, akü uyarısında Türkçe küçültme (U+0307 yok), uç olmayan sayfada karışık geçit cümlesi. Node 14+ gerekir. T10 kapsama: kayıttaki 350 ucun bölge haritası (`tahta.uclar`), hazır tahtada her uç en çok bir uç adımında, her hazır bölgenin uç kümesi beklenen kümeyle eşit, tahtası olmayan uç sayısı, ilk kapı (küme 315, kapı 1–9, kapı 10 alt adım 1'den önce, ölçüm kimlikleri kapıyla aynı) ve DUR'un ucun takıldığı aşamada olması; `uret.py` aynı kapsama kurallarında durur (`_th_kapsama`).
- Pilot A (taban alt kat, ikinci bölge):
  - Görünüş `motor` (26-tahta-ciz.js `R.motor`, stil.css `.th-motor`, `.th-motor-serit`; tahta.json `gorunusler.motor` [240, 100]): yatık silindir, mil yönü çizilmez.
  - Öbür uç yazısı (`kaynakHalka(x, y, sonra, s, komsu)`): aynı adımın 130 birimden yakın başka öbür ucu varsa (çok damarlı fişin öbür uçları komşu
    klemenslerde) üst aday y−25 (y−22 kendi halka kutusuna biniyordu), iki çapraz üst aday eklenir, komşuya doğru taşan aday 40 cezalı. Komşu yokken
    aday listesi önceki gibi (taban-k1'de böyle adım yok; çizimi bayt bayt aynı).
  - Parça adı yerleştirmede BURAYA hapı 4 birim (yatayda 2) payla sayılır (`hapPayi`): bitişik ad tarayıcıda hapa 3–4 px biniyordu
    (1280'de). taban-k1'de 7 panel çizimi değişti (adım 30, 48, 53, 59, 71 telefon; 40/b, 71/a); sınama ve ilk ekran ölçümü yeniden geçti.
  - Kalınlık sözü: `teller[].kalinlik_kayit` false (kesit kayıtta yok) ise 65-tahta.js tel satırı ve uret.py cümlesi kalınlık yazmaz.
  - tahta_sina.js: "o ucu şimdi yapma" notu yalnız adım kartın kendi aşamasında değilse ya da adımın hiçbir öbür ucu sonraya kalmıyorsa hata
    (önceki ölçüt notun varlığına bakıyordu; çok bölgede BTS ucu adımında bara ucunun boşta kalması notu doğru).
  - uret.py `_th_taslak_denetle`: hazır olmayan bölge dosyasının içeriği (parça kümesi, görünüş, geçiş adı, geçit katı / kablosu, kaydir, uc_sonra) HATA ile.
- Pilot A düzeltme 2 (taban alt kat doğrulamasının önemli 1–4 ve küçük a–j bulguları):
  - Pin yazısı yeri (26-tahta-ciz.js): `L.ciz.tahta` başında bütün parçaların pinleri `PINLER`e ({x, y, i, parca, s: pin yazısı}) toplanır.
    `pinIhlal(k, pin, pay)`: yazı kutusuna kendi pininden yakın (pay 2, fiş yazısında 4) başka adlı pin varsa aday 1e5 cezalı; en iyi aday
    da ihlalliyse yazı çizilmez (yanlış pine yakın yazı yerine yazısız pin). Pin yazısı görünür alana kısmen taşıyorsa çizilmez. Hedef yazıları
    `pin` ile geçer; ölçüt başka parçanın pinlerini de kapsar (1280'de XL4016 A ile BTS sağ arası). `L.ciz.tahtaYaziGenis` sınama içindir.
  - Uç satırları (30-kablo.js `L.kart.tahtaUcSatirlari(k, a)`, 65-tahta.js `ucSatirlari`; özetin ilk ekranında, tahtanın üstünde, sayfada bir kez):
    köprü ("İKİ PİN · Y EK": biri R_EN pinine, öbürü L_EN pinine + kayıt sözü), ara eleman (bu ucun dibindeki eleman ve kuyruklarının nereye
    girdiği, kayıttaki kuyruk satırından), ucun kart uyarısı (`kart_ek.uyari`, ör. uzatma teli rengi ≠ motor damarı rengi) ve aynı klemens
    ("AYNI KLEMENS · N TEL": öbür tel ve adımı; ilk telde "vidayı şimdi sıkma"; bara dışı aynı saplamada "AYNI SAPLAMA · N PABUÇ": alttaki /
    üstteki pabuç ve adımı, ilk pabuçta "şimdi sıkma"). Metin tek kopya kart işlevinde; tahta kendisi yazmaz.
  - İlk enerji cümlesi `L.kart.ilkEnerjiCumle(d)` ("İlk enerji kapı N alt adım T'deki tezgâh kaynağıdır (alt adım A enerjisiz)"): enerji kapısı
    kutusu ve akü ucu uyarısı (`akuUyariMetni`: "Akü pabucu ilk enerji değildir: …") aynı sözü kullanır (K4).
  - 22-yuz.js `etiketTemel`: yüzde yazı varsa (XL4016 girişinde yalnız "+") pin adı o yazı; düğüm adı (IN+ / IN− / OUT+ / OUT−) yalnız yazısız
    klemens ucunda. uret.py `buyuk_ad` aynı ölçüt (`KLEMENS_PIN`); Akü "+ kutup (M5)", ön şarj "K2 bobini +" gibi uçlar değişmez.
  - Uç yazısı yerleştirmede tel kimliği hapı ve BURAYA hapı yatayda 3, dikeyde 2 birim payla sayılır (`hapPayi(q, 3)`, `alan` `hapPay`):
    tarayıcıda döndürülmüş yazının kutusu tahminden geniş, alt kat adım 23 390'da RPWM yazısı SV1.2 hapına değiyordu.
    Parça adı yerleştirmede tel kimliği hapı da BURAYA hapı gibi payla ve 20 katla sayılır (alt kat adım 34 1280: ad hapın altına değiyordu);
    tel hapı adayları eşit binmede çevresi 3 birim boş olanı seçer (`telEtiketi`, pay 0,1 katla).
  - stil.css ≥ 900 px: şerit açıkken summary satırı (`th-sc-ac` "tamamı ▾") gizli, boş satır kalmaz.
  - tahta_sina.js: `pinYaziSina` (çizilen her pin yazısının gerçek, döndürmeli kutusundan en yakın pin kendi pini; JGB37 dikey yazıları
    kutuyla ölçülür; eski motorla alt kat 232, taban-k1 259 hata), `bakisSina` çizilen th-kat-yon yazılarını DOM'dan okur (sol / sağ yer
    değiştirince 39 hata), kayıttan kapılı adım sınamaları: köprü pinleri hedefte ve Y ek satırı, ara eleman (kayıtta bu uçta varsa adımda
    ve kısa talimatta değeriyle), hazır fişin damar sayısı yüz grubundan ve "fişe dokunma", aynı vidalı klemense giren tek teller
    (ortak klemens, son tel işareti, "sıkma" / "sık"), ucun kart uyarısı ilk ekranda, akü uyarısında ilk enerji cümlesi. Eski üretimin
    modeliyle 30 hata (alt kat), eski kart metniyle 72 hata.
- Motor kapanışı (m1): enerji kapısı tahta dışında da (K4).
  - 65-tahta.js `kapiDurumu(hedef)`: ilk enerji kapısından sonraki kapı için (kapı 11, 13) aynı uç sayımı, kapı listesi o kapıdan önceki bütün
    kapılar (`d.hedef`). Dışa açık: `L.tahtaKapiDurumu(no)` (ilk enerji kapısından önceki kapıda null), `L.tahtaEnerjiHedef(d)` (eksikken
    gidilecek yer: hazır tahtadaki onaylı durak, yoksa ilk eksik uç, yoksa ilk geçmemiş kapı).
  - 66-kapi.js `L.kapiKart`: aküden enerjili kapıda (enerji_var ve no ≥ ilk enerji kapısı) sayfanın başında `L.kart.enerjiKapisi(d)` kutusu
    (sayaç `kapi-enerji`; tahtadaki durakla aynı işlev, tek kopya). Eksik varken ölçümler, Geçmezse, "geçti" kutusu ve sonraki aşama bağı
    `.ek-perde` arkasında; düğme (`data-ek-gec`) `L.kart.enerjiOnay(d)` ile ayrı onay ister (tahtadaki durağın kuralı; kilit değil).
    `o.baski` (70-yazdir.js kapı baskısı) perdesiz, kutu sabit; `o.asamada` (aşama sayfası) kutuyu kartta yinelemez: 64-sira.js
    `L.asamaGovde` kutuyu aşama notlarının önüne koyar (`L.kapiEnerjiKutusu`). yazdir.css Ctrl+P'de perdenin arkasını gösterir.
  - 15-ek.js `L.kapiSeridi`: sırası gelen kapı ilk enerji kapısı ya da sonrası ve enerji kapısı eksikse kapıya bağ yok:
    `L.kart.enerjiSerit(d, L.tahtaEnerjiHedef(d), g, n)` (onaylı durağa ya da ilk eksik uca bağ).
- Motor kapanışı düzeltme 1 (K4):
  - `kapiDurumu(hedef)`: sonraki enerji kapısında (kapı 11, 13) sayılan uçlar o kapının aşamasından önceki aşamaların uçları ve akü
    pabucu; kapının kendi aşamasındaki uçlar sayılmaz (kayıt, aşama 11 notu: ekran kapı 11 ölçümünden sonra takılır). Kutu
    "aşama 1–N uçları (akü pabucu dahil)" der. `L.tahtaEnerjiHedef(d)` bu durumda ilk eksiği aşama sırasıyla verir (bölgenin ilk eksik
    ucu ya da ilk geçmemiş kapı).
  - `olcumKarti`: aküden enerjili kapının ölçüm adımlarında (taban-k1 82, 83; kapı sayfası gibi) enerji kapısı eksikse önce `L.kapiEnerjiKutusu(g)`, ölçüm satırları
    `.ek-perde` arkasında (`L.kapiOlcumBlok(g, ids, {perde: true})`; tehlike yazısı ve aletler perdenin önünde, onay `L.kart.enerjiOnay`).
    İlk enerji kapısından önceki kapıların ölçüm adımları perdesiz.
  - `onceKarti`: durak kutusu (`tahta-durak`) ölçüm adımı bağından önce; eksik varken ilk görünen yol kutudur.
  - Kapı adımında uçlar eksikken "Uçlar bitince kapı N ölçümlerini yap" (`metinler.kapi_git_eksik`), tamamken `kapi_git`.
  - Birden çok geçitli telde geçit sırası çıkarımdır: öbür uç kutusunda ve satırda `oneri` damgası.
  - 65-tahta.js `eksikHedef(b, a)`: "Kaldığın yerden devam", son adımın "İlk eksik" bağı, "Sıradaki iş" ve enerji kapısı listesinin ilk eksik bağı
    akü ucu adımına enerji kapısı eksikken gitmez (onaylı durak, sonra ilk boş ölçüm adımı); adımın hemen önünde aynı kablonun doğrulanmamış
    DUR adımı varsa DUR adımına gider (m1 B1). Bağ yazısı `L.kart.eksikHedefYazi`.
- Motor kapanışı düzeltme 2 (K4; doğrulama 2 Ö1):
  - `tahta.kapi_sonra` (uret.py `_th_kapi_sonra`, kaynak tahta.json): kapı ölçümünden sonra takılan uçlar (kapı 11: göğüs ekranı uçları).
    65-tahta.js `kapiSonraKapi(an)` ucun kapısını, `kapiOnceHedef(an)` kapı geçmemişken gidilecek yeri verir: kapının enerji kapısı eksikse
    `L.tahtaEnerjiHedef(d)` (kapıya bağ yok), değilse hazır tahtada o kapının ilk boş ölçüm adımı, yoksa kapı sayfası. Dönüş `{href, yazi, kapi, neden}`;
    yazı `L.kart.eksikHedefYazi("kapi" | "onkapi" | "olcum", …, bagsiz)` (iç kod "onkapi": 65-tahta.js dizgelerinde T4 yasak sözcüğü olmasın).
  - `kapiDurumu(hedef)`: sonraki enerji kapısı kendi aşamasının `kapi_sonra` dışındaki uçlarını da sayar (AU3; kapı 13'te hub uçları); `d.kendi`,
    `d.sonraParca`. Kutu (`L.kart.enerjiKapisi`) kapıdan sonra takılan parçanın "burada sayılmaz" olduğunu söyler. Bölge satırının ilk eksiği aşama
    içinde kapıdan sonraki uçları en sona koyar; tahtasız bölgede böyle bir uç kapı geçmeden kapıya / ilk eksiğe gider. İlk eksik bağı akü / DUR
    adımı yerine durak, ölçüm ya da DUR adımına gidiyorsa yazısı "Önce …" (`eksikHedefYazi`; "adım 82 · G01.1 A" değil).
  - `eksikHedef(b, a)` kapıdan sonraki uçta `{b, a: null, neden: "kapi", href, yazi}` döner (çağıranlar `ihHref(ih)` ve `ih.yazi` kullanır);
    "Sıradaki iş" (`tahta-siradaki`) aşama içinde bu uçları akü uçları gibi en sona koyar ve sıra onlara gelince kapı geçmediyse `kapiOnceHedef`.
  - `onceKarti`: bölgenin `once_baslik`ı bu aşamanın bu adımdan önceki uçları takılıyken; değilse `metinler.kapi_eksik` (kaç uç takılı).
  - `kapiKarti`: uçlar bitmiş ama enerjili kapının enerji kapısı eksikse `L.kart.kapiEnerjiCumle` ve `L.kart.enerjiEksikKisa` (cümle tahta.json'da değil: T4) ("Şimdi" denmez).
  - 66-kapi.js `L.sayfalar.kapi`: enerji kapısı eksikken alt çubukta sonraki aşama ve "Bu kapıyı yazdır" bağı yok.
  - 66-kapi.js servo fişleri (m1 A2): kapının aşama notu "servo fişleri dağıtım kartlarından çıkık" diyorsa fişleri çıkarma eylemi (öneri, tek
    kopya `FIS_CIKAR`) ölçümlerin başında, enerji verilmeden önce; notta "enerjiyi kes, … servolarını tak, … yükte ölç" sözü varsa o söz, notun
    damgasıyla, "yükte" ölçümünün hemen önünde.
  - Kapı adımı başlığı: bu tahtada o aşamanın bütün uçları takılı değilse `metinler.kapi_eksik` ("bitmedi: n / t uç takılı"), değilse `kapi_bitti`.
    Çerçeve notundaki ölçek sözü bölgenin sözünden (`MB(b).olcek`): yeri temsilî çizilen bölge "yer temsilî" der.
  - 64-sira.js `durKutusu`: ucu bu aşamada takılan (önceki aşamada boşta bırakılan) kabloların DUR maddeleri de aşamanın DUR kutusunda (m1 B7).
    Kartların DUR maddeleri kök benzerliğiyle birleşirken farklı metin düşerse uret.py `dur_birlesme_denetimi` uyarır (m1 B4).
  - tahta_sina.js 13b (durum uzayı: uçlar boş / bölge bölge yarım / her bölgede yarım / tam × kapı 1–9 × ölçümler × akü ucu; beklenen kendi
    sayımıyla), 13c (kapı 13 servo fişleri), 13d (B1–B5, B7). Eski motorla 509 hata; denetim.py T8 konnektör cinsi ve lehim DUR'u (eski
    modelle 42 hata).
- Motor kapanışı (m2): çizim ve yerleşim.
  - Sıralı geçit (A1): bölge dosyası `tel_gecitleri`, geçit `ara` (uret.py yolu A'dan B'ye geçit geçit kurar; T1 ardışık parça arasında
    katlar arası / yol noktası geçidini sınar). Model `obur[].gecitler` (bu uçtan öbür uca). 65-tahta.js `oburGecitleri` (`L.tahtaOburGecitleri`):
    öbür uç satırı "no · ad → …", kutu "geçit 4 → 2 → 3 → 1". `gecitZinciri`: bölünmüş tahtada sıralı geçitli telin "Bu uç" panelinde
    görünmeyen geçitleri öbür panele (ölçek ≥ `GECIT_OLCEK` 0,62), sığmayan "geçit N" okuyla (`panel.gecitOk` → `L.tahtaPanelSecenek`
    → 26-tahta-ciz.js `d.gecitOk`). Listesi olmayan telde öbür panel önceki gibi (hazır bölgeler değişmez).
  - Çerçeve kenarı (A2): 26-tahta-ciz.js `L.ciz.tahta` sarmalayıcı: `tahtaCiz` çizer, kutu kaydında kenarda kesilen yazı / işaret (kat ve
    sabit yazı hariç) ya da görünmesi istenen yazı (`ISTEK`: fiş pin adı, hedef pinin komşu pin adı, aşama / kapı önizlemesinde az kesilen
    plaka) varsa `cerceveGenis` görünümü ortadan, en-boy oranıyla genişletir (taşma görünümün %40'ını aşmıyorsa), en çok üç tur; planın
    `gorunum`u yerinde güncellenir (`genisledi`). Dışa açık: `L.ciz.tahtaCerceveGenis`. Uç adımında genişleme ölçeği okunur ölçeğin
    (`MIN_OLCEK`) altına düşürecekse görünüm büyümez, kayar (`cerceveKaydir`: önce görünmesi gereken kutular, tek yandan taşma; hedef
    halkası içeride kalmalı). Kayamazsa kenarda yarım kalacak geçit dairesi, ≈ rozeti (önce parçanın başka köşesi), sigorta yuva yazısı,
    öbür uç / geçit yazısı çizilmez; kutusu kayıtta `cizilmedi` işaretli kalır (tahta_sina.js tam görünende çizilmemişi hata sayar).
  - Komşu pin adı (A3): hedef parçada hedef pine 120 birimden yakın pinin adı atlanmaz (`atla` yok, `iste`), kenarda kalırsa çerçeve genişler
    ya da kayar. Bu adlar halkasız öbür adlardan önce yerleşir; ek aday yerleri: yana kayık, dik (pinin altına / üstüne), tel hapının ötesi;
    başka pinin önüne uzanan yer pahalı; aynı adlı (3 harf ve üstü) yan pinin adı yinelenmez.
  - İlk ekran (B1): 65-tahta.js `yukseklikAyarla` en az boyda tahta ya da öbür uç kutusu taşıyorsa tahtayı 190'a kadar kısaltır;
    `yakinSigdir` /a sayfasında en çok 40 px taşan tahtayı kısaltır (`L.tahtaYukseklik`, `L.tahtaYakinSigdir`; tahta_sina.js taklit DOM'la sınar).
    stil.css telefonda öbür uç kutusu ve uç satırları sıkı.
  - Çakışma (B2): BURAYA hapı satırı hapa sığmazsa yazı küçülür / satır bölünür; hap ve tel hapı komşu parçanın gövdesinden kaçar
    (gövde cezası); tel yolu yolunda olmayan geçidin dairesinin çevresini pahalı sayar (uret.py `izg[kat].gecit`). BURAYA hapı: tek satır
    her yerde binerse iki satır; fişte yine binerse yalnız "BURAYA" (pin adları pinlerin yanında); görünür alanda boş yer yoksa hemen
    dışındaki boş yer `ISTEK`e girer (çerçeve kayar); fiş çerçevesinin yanları aday; başka pini örten yer pahalı. Fişin pin adları
    (`fisYazilari`) hapa bir yanda yer bırakır (`burayaHapi(…, olcu)`). Tel hapı görünen her yerinde başka gövdeye biniyorsa çizilmez.
    Pin adı (komşu olmayan) 6 birimden çok yazıya binmez. Öbür uç panelinde "Öbür ucu" yazısı yer yoksa çizilmez; yan yana iki öbür uçta
    yazılardan biri bir satır yukarı / aşağı. 65-tahta.js `tekGorunum`: iki uç okunur ölçekte tek görünüme sığıyorsa tahta bölünmez.
    En son yerleşen parça adları soluk / önizleme telinin üstünden de kaçar (`TELS`; yalnız yazıya ve parlak tele binmeyen yerler
    arasında seçtirir; hedef ve öbür uç parçasının adı önceki gibi). tahta_sina.js kol-sag 2 ve 8'i sınar (modelde tahtası varsa).
  - 2 sıralı başlık (B3): uret.py `izg_kenar` (yuzler.json `izgara`): 1. sıra içte (`IZ_IC`), 2. sıra kenarda, aynı sütun çeyrek kaydırılır;
    `cikis` iç sıranın çıkışını kenardan ölçer. 65-tahta.js `siraTemsili` ızgaralı pinde "sıra temsilî". Çizimde kenar sırasının adı dışa,
    iç sıranınki içe yazılır; ızgaralı tek pinin halkası da küçük (fiş halkası, r 13; büyük halka komşu pinleri içine alırdı).
  - Ölçüm adımı bağı (B4): 30-kablo.js `L.kart.kapiAltBaglari(kapi, l, d)` (tek kopya metin), 65-tahta.js `kapiAltBag` durakta ve kapı
    adımında, kapının ölçüm adımları başka hazır tahtadaysa (ilk enerji kapısında kapı adımında eksik sayısı `L.kart.enerjiEksikKisa`).
  - tahta_sina.js m2 bölümü gerçek ekran boylarında (352 × 230, 352 × 420, 828 × 651) her adım / görünüm / panelde: kesik yazı, plaka,
    geçit işareti, geçit sırası, komşu pin adı, çakışma (yazı, halka, ad × parlak tel), hap × gövde, BURAYA satırı, tel × başka geçit, 2 sıralı
    başlık, ölçüm adımı bağları; B1 taklit DOM.

## Donmuş motor
Kol sağ hazır olunca motor donduruldu. Motor dosyaları: `uret.py`, `denetim.py`, `tahta_sina.js`, `sayfa_olc.py`, `sablon/` ve `sinama/` altındaki her dosya,
`kaynak/tahta.json`, `kart-ek.json`, `ek.json`, `yuzler.json`, `konum.json`, `sira.json`.
- Motor altı bölge için donmuştur: kol sol (`kol-sol`), taban elektronik katı (`taban-elektronik-kati`), taban sonar (`taban-sonar`), kafa içi
  (`kafa-ici`), boyun (`boyun`), gövde (`govde-k2`). Bu bölgeler yalnız kendi `kaynak/tahta/<kimlik>.json` dosyasını yazar (`BOLGE-TARIFI.md`);
  bölge işi sırasında motor dosyası değişmez.
- Motor dosyasına dokunmak gerekirse istek tek elden toplanır ve bütün hazır bölgelerin tam gerilemesiyle birlikte uygulanır: `uret.py` çıkış 0,
  `denetim.py` tam geçer, her hazır bölgenin 390x844 ilk ekranı açık ve koyu temada azalmaz, hazır bölgelerin sayfa dökümündeki her fark gerekçeli.
- Göğüs istisnası, kapı sırası eki (yapıldı; tek elden, hazır yedi bölgenin tam gerilemesiyle): kayıt (aşama 11) "önce AU3, sonra kapı 11
  ölçümü, enerji kesilip en son ekran uçları (H02.1b, G21.1b, G21.2b)" diyor. Ek bunu motorda kurar; göğüs bölgesi yalnız kendi bölge dosyasını
  yazar (`BOLGE-TARIFI.md` "Kapıdan sonra takılan uçlar"). Hazır yedi bölgenin sayfa dökümü değişmedi (yalnız saat).
  - uret.py: `kapi_sonra` uçları tahtada kapı durağından sonra sıralanır (sıra anahtarında durak bayrağı; hazır yedi bölgede hep 0). Kapı adımı
    (`durak`, `sonra[]`, `olcum_adimlari[]`) bu uçların ilk grubunun önüne, ölçüm adımı (`yer` verilmezse) ilk sonraki ucun önüne konur.
    `_th_durak_denetle`: tek durak kapı adımı, ölçüm adımları ondan önce, sonraki uçlar ikisinden sonra, aşamanın öbür (karar beklemeyen) uçları
    önce; ters sırada üretim durur (`uc_sonra` ya da ölçüm `yer`i bozsa da).
  - `olcum_adimi` alt adımı olmayan kapıda `{olcumler: [...]}` alır (kapının ölçüm kimlikleri, kapıdaki sırayla); ölçüm adımı `madde[]` taşır.
    Alt adımlı kapıda `olcumler`, ikisi birden ya da hiçbiri üretimi durdurur.
  - `kapi_sonra` girdisinin `cumle_icerir` sözü aşamanın sıra gerekçesinde tek cümleyi seçer (ilk ölçüm sözünden sonra, sonraki kabloların adlarıyla;
    değilse üretim durur); model `kayit_not` {alan, icerir, sinif "kayit"}. Tahta "enerjiyi kes, sonra tak" sözünü kendisi yazmaz: kapı adımı ve
    R9 uyarısı bu cümleyi kayıttan alıntılar (30-kablo.js `durakAlinti`); kesme tarifi 66-kapi.js `L.kapiKesCumle` (kapı sayfasının enerjisiz blok
    başlığıyla tek kopya), geçmezse notu `L.kapiGecmezse`, "kapı N geçti" kutusu `L.kapiGectiKutu` (kapı sayfasıyla tek kopya).
  - 65-tahta.js durak kapı adımı: başlık yalnız kapıdan önceki uçları sayar (karar bekleyen uç sayılmaz; `kapi_once_eksik` / `kapi_once_bitti`,
    hepsi takılıyken `kapi_bitti`); alıntı, geçmezse notu, geçti kutusu (enerji kapısı eksikken onaylı perdenin arkasında), kesme tarifi
    (`L.kart.durakKes`), sonraki uçların adım bağları. Gizli ▶ yok; "Sıradaki" kapı geçmeden ayrı onay (`L.tahtaDurakGec`, metin `L.kart.durakOnay`);
    alt çubukta `L.kart.durakEksikKisa`. Sonraki uç takılı, kapı geçmemişse ölçüm ve kapı adımında ters durak (`L.kart.durakTers`).
  - "Sıradaki iş" karar bekleyen uç adımına gitmez. "İlk eksik", "Sıradaki iş", kapı kutusu ve ▶ sonraki uca kapı geçmeden göndermez (`kapiOnceHedef`:
    enerji kapısı eksikse ilk eksik, değilse kapının ölçüm adımı ya da kapı sayfası).
  - 30-kablo.js R9: sonraki uç kapı geçmeden "takıldı" işaretlenirken kapı bağı ve kayıt alıntısıyla uyarı, iki ayrı onay (tahtada ve kartta; kilit
    değil). Kapı geçince eski kural.
  - `once_olcum_yok` ("alt adım 1 ve 2") yalnız ilk enerji kapısında; öbür kapıda `once_olcum_yok_genel`; alt adımsız ölçümde `once_olcum_madde`
    ve başlık `olcum_baslik_madde` ("Kapı 11 · madde 1–4"); ölçüm adımı bağı `L.kart.kapiAltBaglari` madde no'larıyla.
  - Sınama: tahta_sina.js 13d B1 (kapıdan sonraki uçta üç durum: kapı geçmeden ne DUR'a ne uca, enerji kapısı tamamken kapıya, kapı geçince DUR'a),
    13o (sıra, kapı adımı sözleri, alt çubuk, R9 iki onay, ters durak, sözler, kayıt notu), "Sıradaki yanında uyarı" sınaması iki yönlü
    (liste yokken uyarı da yok); denetim.py T10 (kayıttan bağımsız durak sırası), T12 (`sinama/gogus-ornek.json` geçici kopyada kaynak/tahta/gogus.json
    olarak üretilir, tahta_sina.js --bolge gogus, iki bozma üretimi durdurur; örnek gerçek rehbere girmez). Eski motorla: T12 üretimde düşer, 13o beş hata.
  - Ekin düzeltmesi (bağımsız doğrulamanın önemli 1–4'ü; tek elden, hazır yedi bölgenin tam gerilemesiyle):
    - Kapıdan sonra takılacak uç adımı (ve /a): uç takılı değil, kapı geçmemişse özetin başında, talimattan önce `L.kart.durakOnUyari(no)` (30-kablo.js;
      R9 uyarısıyla aynı gövde `durakGovde`: kayıt alıntısı ve `kapiOnceHedef` bağı); alt çubukta Taktım'dan önce `L.kart.durakEksikKisa` (65-tahta.js `durakOnNo`).
      Kilit değil: işaret R9 iki onayıyla. R9 ikinci onayı "Sıra kayıtta; durak rehberin önerisidir, kilit değil" der.
    - 66-kapi.js kapı sayfası: kapı sırası girdisi olan kapıda "Sonraki" satırı sayaç (`kapi-sonraki`): bu uçlardan işaretsiz (karar beklemeyen) varken kapı
      geçmeden boş, kapı geçince önce `L.kart.durakKes` (kesme tarifi) sonra bu uçlara bağ (`L.tahtaDurakSonraHedef`: hazır tahtada durak kapı adımı, yoksa
      kaydın iş sırasıyla ilk ucun kablo kartı); alt çubukta aşama N+1 yok; "geçti" iletisi "sonraki aşamaya geçebilirsin" demez. Uçlar işaretliyse eski bağ.
    - Karar bekleyen uç adımı `ilkEksik`, son adımın "ilk eksik"i ve eksik listesi değildir; son adım onu `son_karar` satırında adım bağıyla yazar, karar
      beklemeyenler bitince `son_karar_bitti` der ("bütün uçlar takıldı" demez); "Sıradaki iş" karar bekleyen uç kaldıysa `siradaki_yok_karar`. Sayaç
      (n / t) karar bekleyen ucu toplamda sayar. Hazır yedi bölgede karar adımı yok: tahta sayfaları değişmedi. Sayfa dökümünde fark yalnız kapı 11
      ve aşama 11 sayfalarının "Sonraki" satırı (ekran uçları işaretsizken aşama 12 bağı yok), listedeki "Sıradaki iş" (karar bekleyen uç) ve saat.
    - Sınama: tahta_sina.js 13p (P1 ön uyarı ve alt çubuk, P2 kapı sayfası, P3 ikinci onay, P4 karar adımı); eski motorla göğüs örneğinde 25 hata.
- Kafa istisnası (kapı 8 ara ölçüm): bu ekte yapılmadı. Aynı düzenek yetmez: kapı 8 ilk enerji kapısından önce (`kapi_sonra` yalnız ondan sonraki
  aküden enerjili kapıya izinli, kural korundu) ve kayıt bir kapının satırlarını üç ayrı ana bağlıyor. Kalan gereksinimler (kafa keşfinin listesi):
  kapı 8 için kapıdan sonra takılan uçlar; ölçüm alt kümesinin ölçüm kimliğiyle ayrı anlara bağlanması; tezgâh durağı (takılı olması ve OLMAMASI
  gerekenler, ters durumda uyarı); "tezgâh kaynağını kapat / ayır" eyleminin uç adımlarından önce görünmesi; bir ucun iki eylemi (K03 Pi ucu:
  test kartına lehim, ölçümden sonra Pi'ye takma); DUR'un ölçüme ya da uca bağlanabilmesi; aşama 8 sayfasında K04 DUR maddesinin K05'inkine
  katılıp kaybolması; aynı tahtada karar ucu ve takılan uçta uç başına karar etiketi; tezgâh kapısının ölçüm adımında aküden enerji perdesinin
  beklenmemesi; ilk enerji sözünün tezgâh / robot ayrımı. Kayıtta çözülmeden kalanlar (DUR olarak, düzeltilmedi): K04'ün takılma anı, K8-3 / K8-4 /
  K8-5'in anı, K03'ün Pi ucunun bir uç mu iki eylem mi olduğu, tezgâh kaynağının bağlandığı yer.
- Üç bölge (kol sol, boyun, gövde) doğrulamasından sonra tek elden motor eki (hazır bölgelerin tam gerilemesiyle):
  - `kart-ek.json`: S06 ve S08'e S02 / S04'teki K3 DUR maddesi (harfi harfine); kol sol tahtasında iki DUR adımı çıkar.
  - `uret.py`: telin "karar bekliyor: bağlama" etiketi yalnız kararı bekleyen uç o tahtadaysa (U05: karar ekran ucunda, hub tahtasında yok);
    hazır fişli uçta uç türünün genel tarifindeki jumper / lehim seçeneği basılmaz (U06).
  - `tahta.json` `kapi_baska`: kapı adımındaki liste yalnız o bölgeden geçen kabloları sayar; başlık bunu söyler.
  - `tahta_sina.js` 13k–13n: bu dört kusuru eski veriyle yakalayan sınamalar.
- Donma kaydı (manifest): motor dosyalarının ve ayrı `bolgeler` bölümünde bölge dosyalarının sha256, bayt ve satır sonu türü. Robot klasöründen (bash).
  Çıktı depo dışındaki bir çalışma klasörüne gider (`CIKTI`; Robot köküne ya da `kablaj/` içine yazılırsa izlenmeyen dosya doğar):
  `CIKTI="$TEMP/kablaj-dondur"; mkdir -p "$CIKTI"; py -3 -B -X utf8 -c "import hashlib,json,os;K='kablaj';f=lambda p:(lambda b:{'yol':p,'sha256':hashlib.sha256(b).hexdigest(),'bayt':len(b),'satir_sonu':'CRLF' if b'\r\n' in b else ('LF' if b'\n' in b else 'yok')})(open(os.path.join(K,p),'rb').read()) if os.path.exists(os.path.join(K,p)) else {'yol':p,'durum':'yok'};M=['uret.py','denetim.py','tahta_sina.js','sayfa_olc.py']+sorted('sablon/'+x for x in os.listdir(K+'/sablon'))+sorted('sinama/'+x for x in os.listdir(K+'/sinama'))+['kaynak/'+x for x in ('tahta.json','kart-ek.json','ek.json','yuzler.json','konum.json','sira.json')];B=sorted('kaynak/tahta/'+x for x in os.listdir(K+'/kaynak/tahta'));print(json.dumps({'motor':[f(p) for p in M],'bolgeler':[f(p) for p in B]},ensure_ascii=False,indent=1))" > "$CIKTI/motor-dondu-manifest.json"`
