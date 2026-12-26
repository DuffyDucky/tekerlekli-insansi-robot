# veri/model.json alan başvurusu

`uret.py` üretir; `index.html` içinde `<script id="lale-model" type="application/json">` olarak da gömülüdür
(`<`, `>`, `&` → `<` vb. kaçışlı; `JSON.parse(document.getElementById("lale-model").textContent)`).
Elle düzenleme: kaynağı (`planlama/adim3/kablolar.json`, `kaynak/*.json`) düzelt, `uret.py`'yi yeniden çalıştır.

## Sınıf (her türetilmiş alanda `sinif`)
| değer | anlam |
| --- | --- |
| `kayit` | kablolar.json'da yazılı |
| `arastirma` | veri sayfası / yaygın düzen (yuz `guven`: `veri-sayfasi`, `yaygin-duzen`) |
| `oneri` | bizim önerimiz, kayıtta yok (yuz `guven: elde-yapilan`, ek.json önerileri) |
| `bilinmiyor` | bilinmiyor; yerinde teyit gerekir |

Metinleri `siniflar` (sınıf → {ad, tarif}) ve `guven_damgalari` verir. Arayüz `oneri`/`bilinmiyor`'u kesin bilgi gibi göstermemeli.

## Kimlikler
- Kablo `G01`; damar `G01.1` (1 tabanlı sıra); uç = damar + `a`/`b`.
- Fiziksel taraf `A`/`B`: kablonun `uc_a`/`uc_b` parçası. Damarın `a`/`b` düğümü her zaman A tarafında değildir → `damar.taraf.a` bakılır.
- Teyit: kablo kısa `G01-k1`, kablo tam `G01-t1`, parça `P-<parça>-<n>`; kapı ölçümü `K5-1`.
- Bara saplaması kısaltması `A1…` (Anahtarlı bara, anahtarlı +12 V), `Y1…` (Yıldız barası, GND); saplama numarası robota önden bakarken soldan sağa, `yigin_sira` yığında alttan üste.
- Kablonun `bolge` alanı kablolar.json'dan aynen gelir ve çoğunlukla null'dur; arayüz bölge süzgecinde `demet` kullanır (demet adları `konum.bolgeler[].ad` ile aynı).

## Üst düzey
| alan | tür | anlam |
| --- | --- | --- |
| `meta` | nesne | `model_surumu` (1), `kablolar_surum` (5), `kablolar_tarih`, `kablolar_ozet` (sha256[:8]), `kaynak_ozetleri` {dosya: sha8}, `uretim_zamani` (ISO), `depolama_anahtari` (localStorage öneki; kaynak değişince değişir), `sayimlar`, `sinif_dagilimi`, `uyarilar[]` |
| `renk_kurali` | nesne | `ilke`, `siniflar`, `tel_renkleri`, `damar_renk_onerisi` (22 AWG, oneri), `not_22awg` |
| `genel_kurallar` | liste | {no, kural, kaynak, kritik: bool, sinif}; `kritik` seçimi (kural 1, 2, 3, 4, 14, 16) bizim önerimiz |
| `uc_turleri` | nesne | anahtar → {ad, kisa, tarif, sinif} |
| `kablolar` | liste | 74 kablo, kablolar.json sırası |
| `parcalar` | liste | 57 parça (dugumler'deki parça adlarıyla birebir) |
| `asamalar`, `kapilar` | liste | 13 aşama, 13 kapı (sira.json) |
| `is_sirasi` | liste[str] | 74 kablo kimliği yapım sırasıyla |
| `hazirlik` | nesne | kesim listesi, uç malzemesi, makaron, etiket föyü |
| `acik` | nesne | çelişkiler, kayıtta yok, teyitler |
| `konum` | nesne | `kaynak/konum.json` aynen (bölgeler, siluet, taban_plani, parcalar{ad: {bolge, cumle, kutu…}}, gecisler); dosya yoksa `null` |
| `uc_sayimlari` | nesne | `toplam` (350), `uc_turu` {anahtar: n}, `eslesme` {yöntem: n} |

## Kablo (`kablolar[]`)
`kimlik`, `ad`, `devre`, `demet`, `dal`, `bolge` (null olabilir), `asama` {no, ad}, `is_sirasi` (int), `onceki`/`sonraki` (kimlik | null),
`uc_a`/`uc_b` {parca, …}, `taraflar` {A,B: [{parca, uclar[]}]},
`kesit` {awg, mm2, metin "12 AWG · 3,31 mm²", kalinlik 1–4 (çizgi kalınlığı), not, istisna, sinif},
`malzeme` {anahtar, ad, sinif}, `iletken_rengi`, `makaron` {sinif_anahtari, ad, cizim, devre, sette_var: bool|null, sinif},
`koruma` {kimlik, ad, tur, akim_a, akim_metin, yer, kaynak, sinif} (kimlik null = korumasız),
`acil_stopta_enerjili` {deger: bool, metin "ACİL STOPTA ENERJİLİ|ENERJİSİZ", sinif},
`boy` {tur "cad"|"tahmin", mm, tahmin: bool, kes_metni, etiket, not, yontem, kaynak, sinif} — `tahmin: true` ise kesin boy gibi gösterme,
`sema_boy`, `sonlandirma`, `rehber[]`, `durum`, `notlar[]`, `eksik[]`, `kaynaklar[]`, `besleme_zinciri[]`,
`ortak_donus`, `gerilim_dusumu_kontrol`, `hazir` (hazır kablo değilse null),
`teyitler` {kisa[{id, metin, ne_zaman, sinif}], tam[…]}, `etiket` {A, B} (kablo ucu bayrağı), `damar_sayisi`, `damarlar[]`.
Null olabilenler: `bolge`, `sema_boy`, `ortak_donus`, `gerilim_dusumu_kontrol`, `hazir`, `koruma.kimlik`, `onceki`, `sonraki`.

## Damar (`damarlar[]`)
`etiket` "G01.1", `sira`, `ad` ("+", "SDA"…), `tel_rengi` {ad, hex, sinif, dayanak, ham} (hazır kabloda ad null, sinif bilinmiyor),
`ag` {kimlik, ad, gerilim, kutup, sinif}, `gerilim`, `taraf` {a: "A"|"B", b}, `uclar` {a, b},
`gpio`, `pin`, `pca_kanal`, `pca_ad` (null olabilir), `not`, `rozetler[]` {kod, metin, sinif},
`etiket_metni` {metin, zorunlu: bool (yalnız sinyal-22 kablolarında true), dayanak, sinif}.
Rozet kodları: `siyah-gnd-degil`, `3v3`, `3v3-mantik`, `tvs-katot`, `tvs-anot`, `uc-turu-celiski`, `ortak-nokta`, `motor-eksi-beyaz`.

## Uç (`uclar.a` / `uclar.b`)
| alan | not |
| --- | --- |
| `dugum`, `parca`, `nokta`, `taraf`, `ag` | kablolar.json düğümü |
| `kart_yazisi` | {metin, sinif} kart üstündeki yazı |
| `yuz_uc` | {parca, uc_no, kenar, sira, satir, grup, tur, not, eslesme, sinif}; eşleşme belirsizse yerine `adaylar[]`. `eslesme`: tek, saplama, kablo-alani, not-kimlik, not-parca, not-parca-kelime, not-nokta |
| `uc_turu` | {anahtar, ad, kisa, tarif, sinif, celiski?} |
| `sonlandirma` | {ham, sinif, pabuc {renk sarı/mavi/kırmızı, tip RV…, delik, dayanak, ham, sinif} | null} |
| `bara` | {saplama, kisaltma, yigin_sira, yigin_iletken, kopru_ucu, pabuc_toplam, besleme_saplamasi, yigin[], aciklama, sinif} ya da null |
| `gpio`/`pin` | yalnız ESP32 ucunda; `pca_kanal`/`pca_ad` yalnız PCA9685 ucunda |
| `ara` | hat sigortası vb. ara eleman {koruyucu, ad, tur, akim_a, metin, yer, yuz, sinif} ya da null |
| `kuyruk`, `rozetler` | uç kuyruğu (null olabilir), uca özel rozetler |

## Parça (`parcalar[]`)
`ad`, `model`, `sinif`, `guven`, `guven_damgasi`, `cizim` ("yuz" kart yüzü | "serit" yalnız uç şeridi), `bakis`, `govde`,
`konum` (konum.json kaydı | null), `konum_durumu` ("var" | "kayitta-yok"), `demetler[]`, `asamalar[]`, `tel_sayisi`, `kablolar[]`,
`gelen[]` (bu parçaya inen damar başvuruları, öbür uç dahil), `dugumler[]` {…, tel_sayisi, ortak, metin "burada N tel birleşir"},
`yuz_uclari[]` (kullanılan ve boş uçlar, `kullanan[]`), `kutuplu` (kondansatör/TVS | null),
`bara` {saplamalar[{no, kisaltma, iletkenler, kopru_uclari, pabuc_toplam, besleme}], kopruler, …} | null,
`sigorta` (yalnız Sigorta kutusu: [{yuva F1–F6, akim_a, ad, bos, besledigi, kaynak, sinif}]; F2 kablolar.json'da yok, `elektrik.md:366`'dan boş yedek yuva) | null,
`uyarilar[]`, `teslimde_teyit[]`, `yuz_kaynak`, `birlesim` (birden çok yuz dosyasında geçen parçada {kaynak_dosyalar, esas, gerekce, ayrilik} | null).

## Aşama ve kapı
Aşama: `no`, `ad`, `amac`, `nerede`, `sira_gerekcesi`, `adim_notlari`, `kablolar[{kimlik, ad, damar_sayisi, demet}]` (1, 10, 12, 13 boş: hazırlık / kapanış aşamaları), `kablo_sayisi`, `damar_sayisi`, `rehber_adimlari`, `kapi_no`, `sinif` (oneri), `sinif_notu`.
Kapı: `no`, `asama_no`, `ad`, `enerji`, `enerji_var: bool`, `olcumler[{id, …, sinif}]`, `gecmezse`.
  Ölçüm `id` (`K<kapı>-<n>`) ikinci düzeltme turunda `kaynak/sira.json`'da dondurulur: yerleşim değişse de `ko:<id>` / `kv:<id>` ilerleme kayıtları aynı ölçümde kalır; yeni ölçüm kullanılmamış yeni numara alır (kapı 10: K10-13…16, kapı 5: K5-8…13, kapı 6: K6-7…9, K1-10, K8-7), kalkan ölçümün numarası (K6-3) yeniden kullanılmaz. Yeni depo öneki yok. Kapıda isteğe bağlı `enerji_yazi` (rozet alt yazısı, ör. kapı 10 "önce tezgâh kaynağından, sonra aküden").

## Hazırlık ve açık işler
`hazirlik`: `teslimde`, `teslimde_dur[]` ({metin, sinif, kaynak}: Teslimde bak bölümünün başındaki DUR kutusu; kaynak ek.json `teslimde_dur`), `tezgah_asamasi`, `kesim_listesi` (malzeme → renk → {toplam_mm, tahminli_mm, siparis_mm = ×1,3}), `kesilmeyenler` + `kesilmeyenler_aciklama`, `olcum_kurali`, `uc_malzemesi` (renk başına pabuç sayısı, köprü pabuçları dahil; uç türü sayıları), `makaron`, `etiket_bicimi`, `etiket_malzemesi`, `etiket_foyu` (148 kablo ucu + 350 damar ucu satırı).
`acik`: `celiskiler[{konu, a, b, kablocuya_etkisi, kaynaklar, sinif}]`, `kayitta_yok[{konu, parca, metin, sinif}]`, `teyitler[{id, metin, ne_zaman, sinif, tur, kablo|parca}]`, `sayimlar`.

## Arayüz için yeni alanlar

Düzeltme turu (kararlar K1–K12). Hepsi `uret.py` içindeki `arayuz_alanlari()` ile, eski alanların **yanına** eklenir; eski alan silinmez, adı değişmez. Her türetilmiş alan `sinif` taşır. `meta.arayuz_alanlari = {surum: 3, belge, kart_ek_kablo}` bu katmanın varlığını gösterir (ikinci düzeltme turuyla 3).

### Görünen (sade) metin (K2)
Metin taşıyan her nesneye `gorunen` {alan: sade metin | [sade metin]} ve `gorunen_kaynak` [çıkarılan kaynak göndermeleri] eklenir. Ham alan olduğu gibi kalır; arayüz `gorunen.<alan>` gösterir, `gorunen_kaynak` yalnız "kaynak" açılırında.
Sadeleştirilen alanlar: kablo `ad`, `notlar`, `eksik`, `kesit_not` (ham alan `kesit.not`), `koruma.ad/yer`, `sonlandirma.metin`, `boy.not/kes_metni/etiket/yontem`, `durum.metin`, `teyitler.kisa[]/tam[].metin`, `hazir.ek.ne/nereden/nereye/eksik`, `hazir.kayit.tur/liste`, `kes.metin`; damar `not`; ara eleman `ad/yer/nasil/yon`; parça `bakis`, `uyarilar`, `model`, `teslimde_teyit[].metin`, `kutuplu[].yon/isaret/teyit/yer`, `yuz_uclari[].not/grup`, `bara.gerekce/kural/yon`; aşama `ad`, `amac`, `nerede`, `sira_gerekcesi`, `adim_notlari`, `kablolar[].gorunen.ad`; kapı `ad`, `gecmezse`, `olcumler[].ne/nereden/nereye/beklenen/kademe/not`; `genel_kurallar[].kural`; `uc_turleri.*.ad/kisa/nasil/malzeme/not/iletken_not`; `acik.celiskiler[].konu/a/b/kablocuya_etkisi`, `acik.kayitta_yok[].konu/metin`, `acik.teyitler[].metin`; `hazirlik.teslimde[]`, `teslimde_dur[]`, `olcum_kurali`, `etiket_malzemesi`, `etiket_bicimi`, `uc_malzemesi`, `makaron`, `kesilmeyenler_aciklama`; kart-ek `dur[]`, `uyarilar[]`.
Atılanlar: dosya yolları ve satırları, `kalem N`, `EL:/MJ:/KOK/IDF/ER/AR/DS:N`, `O-N`, `P10.x`, `K NN` karar kodları, `KTn`, `F10i-kontrol`, "bağımsız kontrol / n. bakış §", tarihli karar parantezleri. Okunur karşılık verilenler: `P10.7b'de` → "kablolamada", `yuz-kafa.json` → "kafa yüz kaydı", `KT3'te` → "masa denemesinde", `X.json'a` → "kayda", `K65'e` → "kayıtlı karara", tek başına özne olan rehber kodu `B3 sırası` → "montaj rehberi B3 sırası". Sigorta: `F1` → "F1 sigortası (20 A)" (ekli biçimler: "F1 sigortasından (20 A)").
Örnek: `kablolar[G07].boy.gorunen.not` = "kablolamada ölçülecek (CAD'de tasarlanmış yol yok)", `gorunen_kaynak` = ["P10.7b'de"].
Denetim 13 bütün `gorunen` değerlerinde dosya uzantısı, `O-`, `P10.`, `K NN`, `KT`, `§`, `kalem N`, kişi adı arar.

### Gösterim adları (K1)
- `gosterim` (üst düzey): `demet` {ham ad: kodsuz ad} ("etek (F1)" → "etek"), `bolge`, `sigorta` {F1: "F1 sigortası (20 A)", …, hat-A: "Hat sigortası A (7,5 A)"}, `role` {K1: "K1 rölesi"}, `asama` açıklaması, `terim_satiri`.
- kablo `demet_ad` ("etek"), `koruma.gosterim` ("F1 sigortası (20 A)"), `rehber[].gosterim` ("montaj rehberi adım 3"); aşama `rehber_adimlari[].gosterim`, `kablolar[].demet_ad`; parça `demetler_ad[]`, sigorta kutusu `sigorta[].gosterim`.

### Uç (K3, K4, K5, K11, K12)
- `buyuk_ad` {metin, sinif, kaynak: kart_yazisi | dugum | bara | pca | uc_adi | ara_dugum, not?} — kartın büyük yazısı. Kart yazısı yalnız "+"/"−" ise düğüm adı; bara ucunda "3. saplama (Y3)"; PCA'da "kanal 4"; bir fişin iki pini aynı yazıyı taşıyorsa ("DC", "Power") düğüm adı ("12 V jak +"). Örnek: `{"metin": "RPWM", "sinif": "arastirma", "kaynak": "kart_yazisi"}`.
- `alt_ad` {metin, parcalar[]} — grup, "kartta yazı: …", "düğüm: …". Örnek: "sol başlık (15 pin) · düğüm: GPIO25".
- `ipucu` {metin, sinif, kaynak[]} | null — yüz notunun fiziksel kısmı ("kablo: …" eki atılmış, sade).
- `yer_damga` {yer, not, kod, metin, sinif} — örnek `{"yer": "yüz", "not": "parçayı resimdeki gibi tutunca", "kod": "yaygin-duzen", "metin": "yaygın düzen: kart üstündeki yazıya göre bağla", "sinif": "arastirma"}`; baralarda `kod: "proje-cad"`, metin "proje CAD'i: …" (yuzler.json `yer_damga`).
- `ozet_damga` {metin: "yaygın düzen" | "veri sayfası" | "öneri" | "kartta yazı yok" | "teyitsiz", sinif} | null — özet satırı için kısa damga.
- `iki_uclu` {eleman, uc_adi, obur_uc_adi, ayni_vida_uyarisi, sinif: oneri} | null — ana anahtar, acil stop NC, ana sigorta yuvası. Örnek: `{"eleman": "ana anahtar", "uc_adi": "giriş saplaması (akü tarafı)", "obur_uc_adi": "çıkış saplaması (yük tarafı)", "ayni_vida_uyarisi": "İki teli aynı vidaya bağlama: …"}`.
- `pin_no` {deger, metin "pin 3", sinif: arastirma, kaynak} | null — BTS7960 8 pinli başlık ve JGB37 motor kablosu (veri sayfası numarası).
- `izgara` {satir, sutun, satir_sayisi: 2, sutun_sayisi: 4, sinif} | null — BTS7960 2x4 başlık. Örnek RPWM: `{"satir": 1, "sutun": 1}`.
- `kopru` {ile, metin, sinif: kayit, kaynak, yontem, yontem_sinif: oneri, fiziksel_uclar[]} | null — BTS7960 R_EN/L_EN, R_IS/L_IS.
- `yazilim_adi` {metin, uyari "yazılım adı; bağlarken kart adına bak (önden bakana göre)", sinif} | null — PCA kanal adı ya da ESP32 pin adı ("SOL_ILERI_PWM").
- `kapaliyken_canli: bool` — uç akü + tarafında, ana anahtardan önce.
- `ara_elemanlar[]` — bu uçta duran ara elemanların damar `ara_elemanlar` dizinleri.
- `ara_dugum` {metin, uclar[], sinif} | null — kablo içi ek noktası (A02: A02.1 B ucu = A02.2 A ucu).
- `bara` (bara uçlarında, eski alanlar korunur) + `yigin_tam[]` {sira, tur: damar | kopru, kim, kablo, damar, damar_ad, iletken, awg, iletken_metni, pabuc_renk, kayit_sira, sinif}, `yigin_sira_tam`, `yigin_toplam`, `yigin_metni`, `yigin_kurali` {metin, sinif: oneri}. Örnek G05.1 b: "yığında alttan 3. pabuç (toplam 4: 1 köprü Y2–Y3, 2 köprü Y3–Y4, 3 G05.1, 4 G06.2)". Eski `yigin_sira` (kayıttaki sıra, köprüsüz) değişmedi.
- `sonlandirma.pabuc.iletken` {tur: kablo teli | sigorta yuvası kuyruğu | ara parça | direnç bacağı, awg, metin, kablo_teline, sinif}. Örnek G06.1 a: "pabuç sigorta yuvasının 16 AWG kuyruğuna, mavi".
- `sonlandirma_uc` {metin, parcalar[], ham[], sinif, kaynak[]} | null — kablonun sonlandırma metninin bu uca düşen bölümleri (+ ara eleman / kuyruk notu).
- `genel_tarif_goster: bool` — uç türünün genel tarifi gösterilsin mi (kabloya özgü tarif varsa ya da genel tarif başka kesit söylüyorsa false).
- `uc_isi` {tur: hazir-fis | yapilacak, metin, yapilis {metin, sinif, kaynak, gorunen} | null, sinif}. Öncelik: kart-ek damar `yapilis_a/b` > kart-ek uç `yapilis` > `sonlandirma_uc` > dişi jumper önerisi > uç türü tarifi.
- `kart_ek` {bu_asamada, takilacagi_asama, yapilis, yapilis_sinif, karar_bekliyor, uyari} | null.

### Damar (K6, K11)
- `ara_elemanlar[]` {tur: sigorta | direnç | diyot, deger, ad, koruyucu, uc, baglanti: seri | paralel…, yon?, yer, yer_sinif?, nasil, nasil_sinif, kaynak[], yuz?, iki_uclu?, uclar?, kontrol {beklenen, not, sinif}, sinif, gorunen}. Kapsam: hat sigortaları (G06, G14, G15, G16, G19, G22), 100 kΩ (G07.1), 5,6 Ω (G11.1), 1 kΩ seri (N01.2, N02.1), 1N5819 (X01.13, U06.1; telin üstünde, `uc: null`), 1N4007 geri tepme (A03.1, A05.1; paralel). Örnek N01.2: `{"tur": "direnç", "deger": "1 kΩ", "uc": "b", "baglanti": "seri", "yer": "ESP32 pinine yakın", "kontrol": {"beklenen": "≈ 1 kΩ (A↔B; bip ötmez)", "sinif": "oneri"}}`.
- `kopru_talimati` {metin, kayit_kismi, kayit_sinif, yontem, yontem_sinif, parca, yan, kaynak} | null — B01.3/B01.4/B02.3/B02.4.
- `yazilim_adi` {metin, yonlu, uyari, sinif} | null.
- `kart_ek` | null (kart-ek.json `damarlar[<etiket>]` olduğu gibi).
- `etiket_metni` (eski) + `goster: bool`, `gerekce` (1–2 damarlı güç kablosunda damar etiketi gerekmez). + uçlu zorunlu etikete gerilim adı eklenir: X01.12 → "X01.12 PC817 çıkış beslemesi · 3V3".

### Kablo (K3, K6, K8, K10, K11)
- `kablo_turu` {kod: makaradan | hazir | motor-kendi | servo-uzatma, ad, kesit_rozeti, sinif}. AU3 kordon "makaradan kesilir (kordon)".
- `kes` {mod: kes | hazir-kesilmez | motor-kesilmez | ek, metin, sinif, kaynak, pay_mm_uc_basi, gorunen}. Tahminli boyda metin "+ her uç için 20 mm; %30'dan çok aşarsa sor" kuralını taşır. kart-ek `kes` verilmişse onun metni.
- `kontrol` {sureklilik[{damar, anahtar "s:<etiket>", beklenen, ara_elemanlar[], sinif}], bip_yok[{a, b, neden "+ ile −" | "farklı gerilimli artılar (3V3 ↔ 5 V)", beklenen "bip YOK (OL)", anahtar "kk:<kablo>:bip:<a>-<b>" (arayüzün depo anahtarıyla aynı), sinif}], kondansator_notu {metin, sinif: oneri} | null, cekme {metin, anahtar, sinif}, sinif}.
- `ortak_uc[]` {parca, uc, dugum, uc_no, tel_sayisi, damarlar[], bu_kablodan[], obur_kablolar[], metin "bu uca 4 tel gelir: X01.12, N01.3, N02.3, I01.3", dagitim {metin, sinif}, sinif} — bara dışı, aynı fiziksel uca ≥ 2 tel.
- `ana_anahtar_kapaliyken_canli` {deger, metin "ANA ANAHTAR KAPALIYKEN DE CANLI" | null, neden, enerjiyi_kes, sinif: kayit} — besleme zincirinde ana anahtar yoksa (G01, G02, G03, G05, G06).
- `istisna` {ad, asiyor, koruma_a, kablo_siniri_a, bolge, rozet "KAYITLI İSTİSNA", metin, sart, kontrol, gerekce, kaynak[], sinif: kayit} | null — `kesit_kurali.istisnalar`; sınır = tablo × ortam katsayısı. 18 kablo aşıyor (G01–G05, SV1–SV3, S01–S10). Örnek G03: "Koruyan eleman 30 A, bu kablonun etek bölgesindeki sınırı 20,5 A: kablo kısa devrede korunmaz, kayıtlı istisna. Şartı: …".
- `iletken_rengi.durum` gecerli | fabrika-kablosuna-uymaz (+ `uyari`, `uyari_sinif`) — M01–M04.
- `hazir.uzlasma[]` {metin, sinif, celisen} — U01/U03/U04 USB numarası, M01–M04 renkler (ek.json'daki "kayıtta yok" cümlesiyle çelişen kayıt).
- `sonlandirma.genel[]` — hiçbir uca düşmeyen bölümler.
- `kart_ek` {dur[], kes, ek, uyarilar[], karar_bekleyen[]}.

### Parça
`yer_damga`, `iki_uclu`, `demetler_ad[]`, `ortak_uclar[]` {uc_no, kart_yazisi, tel_sayisi, damarlar, metin}; `yuz_uclari[]` + `uc_adi`, `kopru`, `pin_no`, `izgara`; bara `saplamalar[]` + `yigin_tam[]`, `pabuc_sayisi` (köprü uçları dahil), `metin`; `bara.yigin_kurali`. Bara parçalarında eski `guven` değişmedi, `guven_damgasi` metni "proje CAD'i: …".

### Hazırlık ve açık işler
`hazirlik.ara_eleman_sayimi[]` {tur, deger, ad, adet, damarlar[], sinif} (ör. 7,5 A × 3: G06.1, G14.1, G15.1), `hazirlik.ara_eleman_notu`. `acik.celiskiler` sonuna: "Akü ile ana sigorta arası sigortasız boy" (15 cm kuralı ↔ G01 + G02 tahmini 250 mm), "Motor kablosu renkleri ve proje renk kuralı" (`kablolar` alanı ile); `acik.sayimlar` ve `meta.sayimlar` buna göre.

### İkinci düzeltme turu alanları (R1–R8, `meta.arayuz_alanlari.surum = 3`)
Hepsi `uret.py` `ikinci_tur_alanlari()` (ve işaretli yerde `arayuz_alanlari()`) ile eklenir. Eski alan silinmedi; **KIRICI** olanlar ayrıca yazılı.

Sağ / sol (R1)
- üst düzey `sag_sol` {tanim, baglama_kurali, sinif: kayit, kaynak[]}. Örnek `tanim`: "Bu rehberde sağ / sol, robota ÖNDEN bakan kişinin sağı / soludur (robotun kendi sağı / solu değildir). Kablo adları, etiketler ve kart üstü yazılar da böyledir."; `baglama_kurali`: "Kart üstündeki / etiketteki ada göre bağla."
- parça `fiziksel_yer` {yan: sağ | sol, metin, yer (konum cümlesi), robot_cercevesi, sinif: kayit, kaynak[]} | null — adında sağ / sol geçen parça ve dağıtım kartı A / B. Örnek `sağ dirsek servosu`: `{"yan": "sağ", "metin": "önden bakınca sağdaki kolun dirseği", "robot_cercevesi": "robotun kendi sol kolu"}`. `robot_cercevesi` yalnız Proje kaydı içindir, kablocu görünümünde basılmaz.
- parça `ad_gorunen` (sade ad: "sağ S1 (omuz öne-arka) servosu" → "sağ omuz öne-arka servosu"); `gosterim.parca` {kayıt adı: görünen ad}. Bağlantı ve anahtar yine kayıttaki `ad`.
- uç `fiziksel_yer` {metin, yer, kendi: bool, sinif, kaynak} | null. Kendi parçası sağ / sol ise `kendi: true` ("önden bakınca soldaki motor sürücüsü"); arayüz kartındaki "BTS sağ başlığı" / "sonar sol başlığı" için "bu başlık önden bakınca sağdaki sonar içindir"; öbür ucu sağ / sol ise "öbür ucu: önden bakınca sağ arkadaki teker motoru".
- kablo `fiziksel_yer[]` {parca, metin, sinif}; `baglama_kurali` {metin, tanim, sinif, kaynak} | null (sağ / sol parçalı ya da adında sağ / sol geçen kablo; ses kanalı "sol girişi" sayılmaz).
- damar / uç `yazilim_adi` + `goster: false`, `yer: "proje_kaydi"`, `uyari` (yeni metin). **KIRICI**: arayüz `goster === false` iken kablocu görünümünde basmaz.

Karar bekleyen (R5)
- damar `karar_bekliyor` {deger: true, metin (sade), uc: "A" | "B" | null, damar_duzeyi: bool, sinif: bilinmiyor, kaynak} | null. `uc` FİZİKSEL taraf; null = iki uç da bağlanmaz (X01.12, X01.13). Kaynak tablo `KARAR_UCU` = {U05.1: B, C01.1: A, AU2.1: A}; kart-ek damar girdisine `karar_ucu` yazılırsa o geçerli. Örnek U05.1: `{"deger": true, "uc": "B", "damar_duzeyi": false}`.
- uç `karar_bekliyor: bool`; karar öbür uçtaysa uç `kart_ek.karar_bekliyor` silinir (U05.1 A ucunda yok).
- kablo `karar_bekliyor` {deger, sayi, damarlar[]}; `kart_ek.karar_bekleyen[]` öğelerine `uc` eklendi.
- ara eleman `karar_bekliyor: bool`; true ise `yer` = null, `gorunen.yer` silinir, eski değer `yer_kayit`; kart-ek `ara_eleman` kopyası `yer: null`, `karar_bekliyor: true`.
- ara eleman `arama_adi` (her ara elemanda). Örnek: "U06.1: USB VBUS diyodu (1N5819)", "X01.13: VIN diyodu (1N5819), karar bekliyor", "G14.1: 7,5 A hat sigortası (7,5 A)".

Uç tarifi ve KONTROL (R7)
- kablo `tarifler[]` {no, tur: kayit | yapilis, metin, sinif, hazir, uclar ["G18.1 B", …], uc_sayisi, anahtar "tur|metin"}; eşik `tarif_esigi` = 2 (R10: aynı metin 2 ve daha çok uçta). `uc_sayisi` = `uclar` uzunluğu (başlıktaki sayı listeyle aynı). Uç `tarif_no` {kayit?: N, yapilis?: N} | null. 30-kablo.js `tarifKur` önce bunu kullanır.
- uç `tur_satiri` {metin "lehim pedi (kayıtta vidalı klemens; satıcı fotoğrafında ped)", simge: lehim, sinif: arastirma, kaynak} | null — G20, G21, K02, K04 ped uçları; bu uçta `genel_tarif_goster` false ve `uc-turu-celiski` rozeti düşer.
- uç `uc_dur` {metin, sinif: bilinmiyor, tablo[{tip, yap}], tablo_sinif: oneri, kaynak} | null — sigorta kutusu çıkış uçları (G08, G10, G17, G18, G20, A01).
- uç `uc_turu.tarif` artık uç türünün fiilli kısa tarifi (öneri, `tarif_sinif`); eski ilk madde `tarif_ilk_madde`. **KIRICI** (metin değişti).
- uç `uc_isi.yapilis.fiilsiz: bool`; fiilsiz yapılışta (73 uç) `genel_tarif_goster` true. Yapılış genel tarifle aynıysa false (dil#16).
- uç `sonlandirma_uc`: bölme parça adına göre (yalnız tek taraf ya da tek parça); eşleşmeyen bölüm `kablo.sonlandirma.genel[]`. Değişen 72 uç (M01–M04 B, K03 A, A02.1 A, G18.1 A, SV3, Q01–Q03, P01–P02 …).
- `kontrol.sureklilik[].tur` gozle | bip. Hazır kablo (`malzeme.anahtar = hazir`, iki uç hazır fiş, ara eleman yok): `beklenen` = "gözle: fiş tam oturdu, kilit kapalı, kablo ezik değil", `sinif: oneri`, eski değer `beklenen_bip`. Bütün damarlar gözle ise `kontrol.hazir_gozle: true`, `bip_yok` = [] (eskisi `bip_yok_hazir`), `cekme` = null. Kapsam: C01, H01, H02, U01, U03, U04, U05.
- AU3: `malzeme.ad` "ayrı satın alınan 2 × 0,50 kordon" (eski `ad_kayit`), `kablo_turu` "makaradan kesilir (kordon)" tek görünüm.

Güvenlik (R8)
- kablo `acil_stopta_enerjili` + `rozet_metin`, `rozet_sinif` (tehlike | notr); **KIRICI**: enerjisiz kabloda `metin` "ACİL STOPTA KESİLİR" (eski "ENERJİSİZ"); `rozet_metin` "acil stopta kesilir; üzerinde çalışmak için ana anahtarı OFF yap, aküyü ayır".
- kablo `sigorta_takma` {koruyucu, ad, asama, alt_adim, metin, kisa, genel, sinif, kaynak} | null. Örnek G17: "Bu kabloyu koruyan F3 sigortası (5 A) aşama 13'te, 1. alt adımda takılır; kablolarken takma." G06: "… şarj sigortası (7,5 A): ne zaman takılacağı kayıtta yok; takma, proje sorumlusuna sor." (sinif bilinmiyor). `kisa` kablo tahtası ilk ekranının çipi: "Sigortayı takma: aşama 13'te" (aşama kayıtta yoksa "Sigortayı takma: proje sorumlusuna sor").
- `hazirlik.sigorta_takma_tablosu` {satirlar[{koruyucu, ad, asama, alt_adim, metin "aşama 13, alt adım 2", kablolar[], sinif, kaynak}], genel, sinif, not}; aynı nesne parça `Sigorta kutusu.sigorta_takma_tablosu`.
- uç `canli_kosul` {metin, her_zaman, sinif, kaynak} | null (yalnız `kapaliyken_canli` uçta). G06.1 a: "akü bağlıyken her zaman canlı"; G06.1 b: "şarj sigortası (7,5 A) takılıyken canlı".
- kablo `canli_ayrinti` {metin, sinif, kaynak} | null — G06: "Ana anahtar giriş ucundan sigorta yuvasına kadar akü bağlıyken her zaman canlı; sigortadan XT60E-F şarj girişi + ucuna kadar sigorta takılıyken canlı. …".
- ara eleman `kontrol.beklenen`: 1N5819 "≈ 0,15–0,45 V"; 1N4007 "lehimlemeden ÖNCE tek başına ölç …, lehimden sonra gözle" (soketteyken OL çıkmaz, `kontrol.not`).

Aktarımlar ve küçük alanlar
- üst düzey `sozluk[]` {terim, tanim, sinif, gorunen{tanim}} (sira.json'dan; ilk terim "sağ / sol").
- üst düzey `basvuru` (sira.json'dan aynen): `kendini_koru[{metin, sinif}]`, `aletler[{ad, ne_icin, sinif}]`, `aletler_notu`, `pin_tarifleri[{ad, satirlar[], sinif, nerede}]`, `telefon[{metin, sinif}]`; Başla sayfası bunları gösterir (60-basla.js).
- üst düzey `uyari_metinleri` (sira.json'dan aynen): R9 ilerleme uyarılarının metinleri (`bitti_dur`, `bitti_kalan`, `bitti_karar`, `simdi_takma`, `kapi_bos`, `kapi_gecti`); `{n}`, `{liste}`, `{asama}` yer tutucudur.
- aşama `adim_notlari_sinif[]`, `tamamlanacak_uclar[]`, `bosta_birakilacak_uclar[]`; kapı `enerji_yeri`, `tehlike` (sira.json'dan).
- yüz ucu `grup_kisa` (parantez, `;`, `:`, `→` öncesi: "8 pinli kontrol başlığı"), `uc_adi_sinif`; kart yazısı ve uç adı yoksa `uc_adi`: USB hub "port 1" (öneri), Pi 5 "üst port" / "alt port" (U03 / U04 ayrımı).
- uç `uc_turu.gorunen` {ad, kisa, tarif}; uç `ara.gorunen`; uç `nokta_gorunen` ("kanal 3", "2. saplama (A2)"); uç `alt_ad` sade (S1 / S2 yok, PCA uçta "düğüm:" yok).
- hazırlık: `uc_malzemesi.pabuc[].uclar` satırı **KIRICI** "G12.2 · Yıldız barası 1. saplama (Y1)" (eski "G12.2 b"); yanına `uclar_ayrinti[]` {damar, kablo, taraf (fiziksel), parca, nokta, uc_turu, pabuc_renk, metin}. Kesim listesi ara parça satırı `damar_ad` "ara parça · <parça nokta>" + `taraf`, `parca`, `nokta`; `boy_etiket` sade (eski `boy_etiket_ham`).
- `bara.yigin_kurali.metin` "öneri:" öneki olmadan (damga `sinif`'te).
- etiket yedeği "· GPIO%d".

### kart-ek.json (içerik ajanının kart ekleri)
`kaynak/kart-ek.json` yoksa, yarım yazılmışsa ya da `kablolar` sözlüğü yoksa uyarı verilir ve boş sayılır. Bilinmeyen kablo / damar uyarıyla atlanır. `uclar` anahtarları "a"/"b" (ya da "A"/"B") **kablonun A / B tarafı**dır, bütün damarların o yandaki ucuna uygulanır; `damarlar[<etiket>].yapilis_a/_b` o damarın `uclar.a/b` ucudur.

### Üçüncü düzeltme turu alanları (U1, U9–U12; `uret.py` `ucuncu_tur_alanlari`)
Hepsi ek alandır; eski alanların adı ve anlamı değişmez. Ham metin değiştiyse eski değer `*_ham` alanında kalır (görünür metin değildir).

- **U1** kablo `ana_anahtar_kapaliyken_canli`: yeni `aku_tarafi` (true yalnız akü kutbu ↔ XT60 akü tarafı kablosunda, bugün G01), `neden_sinif`, `enerjiyi_kes_sinif`, `zincir_ham` (iç düğüm adları; görünmez). `neden` artık iç kod taşımaz.
  Örnek G01: `{"deger": true, "aku_tarafi": true, "neden": "Akünün pabuçları takılıyken bu kablo ve XT60'ın akü tarafındaki iki kontak HER ZAMAN akü gerilimindedir. XT60'ı ayırmak ya da ana anahtarı OFF yapmak bu kabloyu kesmez. …", "neden_sinif": "oneri", "enerjiyi_kes": "önce − pabucunu, sonra + pabucunu aküden sök; …", "enerjiyi_kes_sinif": "oneri"}`.
  G02 / G03 / G05 / G06: `aku_tarafi` false, `neden` "… Enerjiyi kesmek için ana anahtarı OFF yap ve aküyü XT60'tan ayır." (`kayit`). G01 uçlarının `canli_kosul.metin`: "akünün pabuçları takılıyken her zaman canlı; XT60'ı ayırmak kesmez" (`oneri`).
- **U9** sade süzgeç: "anahtar kapalıyken / KAPALIYKEN" → "anahtar OFF iken", "anahtar açıkken" → "ON iken", "K1 / K2 kapalıyken" → "çekiliyken", "Anahtar AÇIK kalmalı" → "Anahtarı ON (devrede) kalmalı". Servo renk adı "açık renkli: turuncu / sarı / beyaz", "koyu renkli: …".
- **U10 kesim** `hazirlik.kesim_listesi[].renkler[].satirlar[].kesildi_anahtari`: kutunun depo anahtarı. Damar / kablo satırında eski anahtar aynen ("kesildi:G22.2"), ara parça satırında ayrı ("kesildi:G22.2:ara"). Ara parça rengi kuyruğun kendi tanımından ("… 18 AWG siyah ara parça…" → siyah).
- **U10 etiket** damar `etiket_metni.metin`: yazılım adı ve "PCA <n>" yok; PCA damarında "P01.1 · kanal 0 · sağ omuz öne-arka" (servo adı aynı kanalın servo uzatmasının parçasından), sonar "Q01.2 Trig · kanal 10"; eskisi `etiket_metni.metin_ham`. Kablo `etiket.A/B` parça adı görünen adla, PCA "kanal 4 / 9" (eskisi `etiket.ham.A/B`). `hazirlik.etiket_foyu[]`: `metin` yeni etiket, `parcalar` / `parca` görünen ad (`parcalar_ham`, `parca_ham`), `nokta` uç `nokta_gorunen` ("kanal 0"; `nokta_ham`).
- **U10 parça** `parcalar[].rota`: adres adı. S1 / S2 taşıyan parçada görünen ad ("sağ omuz öne-arka servosu"), öbürlerinde `ad`. Arayüz `L.parca[rota]` takma adını kurar, eski `#parca/<ad>` adresi açılmaya devam eder. `hazirlik.teslimde[].parca_gorunen`; `hazirlik.olcum_kurali.gorunen.metin` (S1 yok).
- **U10 uç malzemesi** `uc_malzemesi.pabuc[].uclar_ayrinti[].iletken_notu`: pabuç tele değil başka iletkene sıkılıyorsa kart alanından (`sonlandirma.pabuc.iletken`) üretilen not, yoksa null. Örnek: G06.1 "sigorta yuvası kuyruğuna", G07.1 "100 kΩ direncin bacağına", G22.2 "18 AWG ara parçaya". `metin` değişmez (uclar ↔ uclar_ayrinti eşlemesi metinle). `uc_turu_sayimi[].ad` iç kod yok (`ad_ham`), `klemens_508.yerler[].not` sade (`not_ham`). `pabuc_hesap` ve `makaron.hesap` alan adı taşımaz (eski kaynak notu `pabuc_hesap_kaynak`, `hesap_kaynak`).
- **U10 aşama** `asamalar[].tamamlanacak_sayim`, `asamalar[].bosta_sayim`: `{"grup": 13, "damar_ucu": 16, "metin": "13 uç grubu · 16 damar ucu", "sinif": "kayit"}` (64-sira.js `L.bostaUclar` gruplamasıyla aynı: kablo · taraf · parça · aşama).
- **U10 tarif** karar bekleyen uç tarife girmez: `tarif_no` null, `tarifler[].uclar` ve `uc_sayisi` onu saymaz.
- **U10 diğer** uç `uc_isi.yapilis.gorunen`: kayıt metninde aynı işi yineleyen parça atılır (G07.1 A; `gorunen_ham`, `yineleme_atildi`), o uçta `kuyruk.ne` sade (`ne_ham`). G05 `gorunen.ad` A ucundan: "XT60 (robot tarafı) − → Yıldız barası 3. saplama (Y3)" (`gorunen.ad_ham`, `baslik_kaynagi`). `parcalar[].konum.cumle`: "(F1)" bölge kodu yok, "modelde yok" → "kayıtta yok" (`cumle_ham`). Pabuç `delik` "M5, varsayım" (iç içe parantez yok).
- **U11** uç `ozet_damga.gorunen`: "teyitsiz" damgasında "yeri kayıtta yok". Uç `yazi_damgasi`: `{"metin": "yeri kayıtta yok", "sinif": "bilinmiyor", "ipucu": …}` ya da null. M01–M04'te konnektör ucunda `genel_tarif_goster` false, `genel_tarif_neden`.
- **U12** kablo `uc_dur_listesi[]` `{damar, taraf, parca, anahtar: "ucdur:<düğüm>", ayni_anahtar_once}` ve `uc_dur_sayisi` (ayrı kutu sayısı; G08, G10, G17, G18, G20, A01'de 1). Yüz ucu `yuz_uclari[].nokta_etiketi`: aynı kenar / sırayı paylaşan, yazısı farklı iki kullanılan uçta ayrı etiket (Pi 5: "A4 · A9 · B4 · B9 (VBUS)", "A1 · A12 · B1 · B12 (GND)"), yoksa null; `ayni_nokta` [uc_no] ya da null; `nokta_etiketi_sinif`.
- Sınamalar: `denetim.py` 22–25 (U1; U9; U10; U11 + U12).

## Kablo tahtası (`tahta`)
- `tahta.metinler` (kapı sırası eki): `kapi_once_eksik`, `kapi_once_bitti`, `kapi_isaretle`, `kapi_durak_gecti`, `kapi_durak_sonra`, `once_olcum_yok_genel`, `once_olcum_madde`, `olcum_baslik_madde`.
- `tahta.metinler` (karar bekleyen uç; kapı sırası ekinin düzeltmesi): `son_karar` (son adımda karar bekleyen uçların satırı, adım bağlarıyla), `son_karar_bitti` (karar beklemeyen bütün uçlar takılı, karar bekleyen uç kaldı), `siradaki_yok_karar` ("Sıradaki iş": karar beklemeyen bütün uçlar işaretli, `{n}` uç karar bekliyor).
- `tahta.sinif` "oneri"; `metinler`, `fiiller` (uç türü → cümle kalıbı; `tel_ikinci`, `tel_kuyruk`, `bara-kuyruk`, fiş grubunda `grup` + `<uç türü>_grup` dahil), `fiiller_kisa` (adım sayfasındaki iki kısa cümlenin kalıbı; `yigin_rozet` yığın sırası rozeti; çok damarlı fişte `konnektor-fis` fişin takıldığı parçayı `{hedef}` ile adlandırır, 52 harfe sığmazsa `konnektor-fis_dar`) ve `bolgeler[]` (11, konum.json sırasıyla; liste sayfası ilk aşamaya göre sıralar). Ortak kaynak `kaynak/tahta.json` (metinler, fiiller, `bakislar`, `gorunusler`, `kuyruk` {iletken türü: {ara, yer}}, `ilk_enerji`); bölge verisi `kaynak/tahta/<kimlik>.json` (motor 2. iş, adım adım tarif `BOLGE-TARIFI.md`).
- Bölge dosyası: dosya adı = `kimlik` = bölge adından türetilen kimlik (`_th_kimlik`); `bolge` 11 bölgeden biri; isterse `ad` (görünen ad, 1–40 harf, kodsuz, bölgeler arasında tek; bölgenin `gorunen.ad`ı olur: liste, enerji kutusu, üst yol; ör. taban-k1 "taban güç paneli"; kimlik / rota değişmez); `hazir` true / false (false ise liste "henüz hazır değil" yazar, rota açılmaz); `sinif` "oneri"; `bakis` (ilk katın bakışı), `olcek`, `metinler` (bölgeye özgü yazılar ortak yazıların üstüne biner: `giris`, `kat_alt`, `once_*`, `aku_not`, isterse `baslik`), `katlar`, `parcalar`, `gecitler`, `once_adimi` {aşama: {not_basi, yer, dayanak}}, `olcum_adimi`, `uc_sonra`, `fis_grubu`, `kaydir`, `yol_duzelt`, `tamamlanacak_*`. Her bölge dosyasının sha'sı `meta.kaynak_ozetleri` içinde. Bilinmeyen alan, bozuk dosya ya da kuralı tutmayan değer üretimi durdurur (HATA dosya adıyla).
- Bakış (kat başına `bakis`: "ustten" | "onden" | "arkadan"): ekran koordinatı üstten bakışta (x, z), önden / arkadan bakışta (x, y); arkadan bakışta x ters (robotun sağı ekranın solunda). Kat modelinde `bakis{tur, yatay, ad, cumle, ust, alt, sol, sag, ters_cevir}` (+ `gorunen`): çerçeve yazıları tahta.json `bakislar`tan; `sol` / `sag` yatay −1'de yer değiştirir; `ters_cevir` yalnız üstten bakışta. Katın bakışı ilk katınkinden farklıysa kat bandına " · <bakış adı>" eklenir. Katlar ayrı bakıştaysa yön yazıları modelde yeni alan istemez: çizim planı panel başına kurar (`sablon/MIMARI.md` motor düzeltme 2). Katın `sinir_mm` anahtarları bakışa göre (x0 / x1 ile z0 / z1 ya da y0 / y1).
- Hazır bölge: `dosya`, `uc_sayisi`, `asamalar` [ilk, son], `metinler`, `tuval`, `katlar`, `parcalar[]` (yer, noktalar, `konum_merkez{x, y, z}`, `yon`, `port_temsili`), `teller[]` (renk, kalinlik, kesit kablolar.json'dan; `kalinlik_kayit` false ise kesit kayıtta yok: cümlede kalınlık sözü yok, çizgi kalınlığı temsilî; yol `oneri`), `gecitler`, `adimlar[]`, `takma_adlar` {damar+yan: adım}, `sayimlar` {uc, tel, adim, kablo}, `demet_disi`, `yigin_cakismalari`. Hazır olmayan bölgede de `uc_sayisi` ve `asamalar` var (liste sayfası).
- Parça `yon` (bölge dosyası, öneri; {aci 0 | 90 | 180 | 270, ayna true | false, dayanak}): uç yerleri önce aynalanır, sonra saat yönünde döner (90 / 270'te en ve boy yer değiştirir). `yon` yoksa uç yerleri parçanın kendi yüz çerçevesinden ve `port_temsili` true: kartta "uçların yeri temsilî" notu (`metinler.uc_yon_yok`, öneri). Barada `yon` verilmez.
- Geçit `sinif`: "kayit" (kayıttaki geçiş adı `kayit_gecis` var), "ayni-plaka" (aynı plakada iki kat, arada delik yok; `ayni_plaka_kat` ve konum.json `taban_plani` y0 ile denetlenir, `dayanak` zorunlu), "bilinmiyor" (geçiş yeri kayıtta yok; çizimde kesik çizgili). `kablolar[]`: bu geçidi kullanan kablolar (öneri). Kat geçen tel geçidi tel başına seçer: kabloyu `kablolar` içinde anan katlar arası geçit, yoksa iki katta da yeri olan en yakın katlar arası geçit; hiç yoksa HATA. Motor kapanışı m2 (A1): geçit `ara` true (yol noktası; tek katta yer, katlar arası değil, hedefi yok; tel o katta geçidin yerinden geçer). Bölge dosyası `tel_gecitleri` {kablo: [geçit kimliği, ...]} (öneri): telin geçitleri bu bölgedeki uçtan öbür uca sırayla (iki ucu bölgedeyse A'dan B'ye); bölge dışı ucun çıkış geçidi listenin ucunda, aradakiler katlar arası ya da `ara`. Yol `[{kat, noktalar}, {gecit[, ara: true]}, {kat, noktalar}, ...]`: ardışık iki parça arasında tek geçit; kat değişiyorsa katlar arası, aynıysa `ara` (T1 sınar). Tel yolu, yolunda olmayan geçidin dairesinin çevresini pahalı sayar (B2). Adım `uc` `obur[].gecitler`: öbür ucun geçitleri bu uçtan öbür uca sırayla (sıralı listesi olmayan telde yalnız çıkış geçidi `[gecit]` ya da `[]`). Parça noktası `izgara` {satir, sutun} (m2 B3): kayıtta 2 sıralı başlık (yuzler.json `izgara`) iki sırada: 1. sıra kenardan `olcek.izgara_ic` (20) birim içte, 2. sıra kenarda, aynı sütunun iki pini çeyrek sütun kaydırılır (kenar boyunca sıra pin numarasıyla aynı); sıra temsilî.
- Görünüş kitaplığı: parça `gorunus` üç yerde tanımlıdır: `sablon/26-tahta-ciz.js` `R.<görünüş>` (çizici), `sablon/stil.css` `.th-<görünüş>*` (renk), `kaynak/tahta.json` `gorunusler` {görünüş: [en, boy]}. Kitaplıkta olmayan görünüş üretimi durdurur.
- Fiş grubu (`fis_grubu[{kablo, taraf A | B, dayanak}]`, öneri): aynı kablonun aynı taraftaki, aynı parçaya giden damarları tek uç adımı; adımda `grup{tur "fis_grubu", dayanak, sinif}` ve `fiil` "<uç türü>_grup". Kullanılmayan giriş HATA.
- Adım `uc`: `kablo`, `teller`, `uclar[{damar, yan, anahtar "u:<damar><a|b>"}]`, `hedef{parca, noktalar, ad}`, `obur[{damar, yan, parca, bolge, bolgede, nokta_i, gecit, anahtar, ad, asama, sonra}]`, `cumleler` (+ `gorunen`), `kisa` (adım sayfasında iki kısa cümle, her biri en çok 52 harf; tam cümleler /a sayfasında) ve `rozet` (bara pabucunda yığın sırası, ör. "alttan 2. pabuç"), `fiil`, `fis[{damar, renk, hex, renk_sinif, uc}]` ya da yok, `pabuc_baska{metin, sinif}` ya da null, `ilk_uc`, `yigin`, `yigin_uyari`, `ucdur`, `guvenlik{g01, canli, acil}`, `karar`, `asama`, `sinif` "oneri".
- Adım `once`: `asama`, `kapi_no`, `not_i` (aşamanın `adim_notlari` indisi), `enerji_kapisi` (ilk kapı durağı mı), `bolge_disi[]` (kapı adımıyla aynı liste; `tahtada` false ise tel bu tahtada çizilmez; tahtada teli olan kablonun bütün damarları, ör. G06.1 a / b), `olcum_adimlari[{no, alt_adim}]` (alt adımsız ölçümde `alt_adim` null ve `madde[]`), `yer`, `dayanak`, `sinif` "oneri". Adım `kapi`: `bolge_disi[]` aynı alanlarla; kapıdan sonra takılan uçlar bu tahtadaysa (kapı sırası eki) `durak` (kapı no, dizge), `sonra[]` (bu tahtadaki o uçların anahtarları), `olcum_adimlari[{no, alt_adim, madde}]` (bu tahtadaki o kapının ölçüm adımları); yoksa bu alanlar yok.
- Adım `olcum` (motor 1. iş): kapı ölçümünün bir alt adımı tahtada ayrı adım: `asama`, `kapi_no`, `alt_adim`, `olcumler[]` (yalnız ölçüm kimlikleri; metin kapı kaydından, `L.kapiOlcumBlok`), `yer`, `dayanak`, `sinif` "oneri". Alt adımı olmayan kapıda (kapı sırası eki; bölge dosyası `olcumler` verir) `alt_adim` null ve `madde[]` (ölçümlerin kapıdaki sıra no'ları, 1'den). Alt adım, kapı ölçümünün `ne` metnindeki "alt adım N" sözünden (yoksa önceki alt adım; `L.kapiKaynaklari` ile aynı kural).
- `yer` (bölge dosyası `once_adimi` / `olcum_adimi`): {`kablo`: K} ya da {`uc`: "u:X"}, `konum` "once" (varsayılan) | "sonra". Adım o kablonun ilk adımından (DUR ve köprü dahil) ya da o uçtan önce / sonra konur (etek-f1: `u:G06.2a` sonrası, kapı 10 adımından önce onaylı durak); yer verilmezse aşama adımının hemen arkası. Bulunamazsa üretim durur. İlk enerji aşamasında önce / ölçüm adımı akü uçlarının (`ilk_enerji.sonra_parca`) arasına düşerse üretim durur.
- Bölgede `uc_sonra` {"u:X": "u:Y"} (bölge dosyası, öneri): X ucu aynı aşamadaki Y ucundan hemen sonra takılır; farklı aşama ya da bulunmayan uç üretimi durdurur. taban-k1'de kullanılmıyor; taban-alt-kat'ta aynı klemense giren iki motorun aynı damarı art arda (sırayla uygulanır).
- DUR adımı: kablonun bu tahtada uç adımı olan her aşamasında, o kablonun ilk uç adımından önce (ucun takıldığı aşamada da; taban-k1'de G01 aşama 5 ve aşama 10). Maddeler aynı (`dur:<kablo>:<i>`).
- Adım `uc` ek alanları: `yigin.simdi` (şu an alttan kaçıncı: altındaki pabuçlardan yalnız önceki adımlarda takılanlar ve köprüler sayılır), `yigin.alta_sonra` (sonra altına girecek pabuç sayısı); `alta_sonra` > 0 ise rozet `fiiller_kisa.yigin_rozet_sonra` ("şimdi alttan 2.; sonra altına 1 girecek"). Kısa talimatta ara eleman adı kalır (`fiiller_kisa.tel_kuyruk` "{ara}" ile; `kuyruk.*.kisa_ara`; 52 harfi aşarsa `tel_kuyruk_dar` "{Renk} teli al: {damar} ({ara})."). Düz telde kısa cümle 52 harfi aşarsa (uzun renk adı) `fiiller_kisa.tel_dar` "{Renk} teli al: {damar}." (kalınlık tel satırında ve tam cümlede). Kısaltma fiilli kalır.
- Pilot-a düzeltme 2 (adım sayısı değişmez; alanlar yalnız gereken adımda):
  - `fis_kendi{ad, damar_sayisi, kes, uc_isi, sinif "kayit"}`, `fiil` "konnektor-fis_kendi": parçanın kendi kablosu (kesit `istisna` "motor-fabrika-kablosu", `kes.mod` "motor-kesilmez"). Ad kesit notundan ("Motorun kendi kablosunu al"), damar sayısı kayıttaki yüz grubundan (motor fişi 6 damar; bu adımda takılan damar sayısı değil), ikinci cümle "Hazır fişi yalnız tak, fişe dokunma". Öteki hazır fişte damar sayısı da yüz grubundan (`konnektor-fis`).
  - Hedefi dişi fiş olan tek tel ucu (kayıtta uç türü konnektör, yuzler.json grup "… dişi …", ör. servonun kendi fişi; `uret.py konnektor_disi_fiil`): genel "Dişi ucu bu pine tak" kullanılmaz. Kayıt (sonlandırma ya da yapılış) erkek uç diyor, lehim seçeneği yok ve kablonun DUR maddesi yoksa `fiil` "konnektor_erkek" ("Erkek ucu servo fişine tak"); öbür durumda (K3: uç türü fiş, aşama notu lehim) yönsüz "konnektor_yonsuz" ("Ucu servo fişine bağla"). `{fise}` yüz grubunun adından ("servo fişi" → "servo fişine"; başka adda "bu fişe"). T8 fiili bağımsız hesaplar, hedefi dişi fiş olan adımda "dişi ucu" sözünü ve kısa talimatta fişin adının yokluğunu, her adımda doldurulmamış kalıp yerini sayar.
  - Motor kapanışı m1 A4: hedef yüz ne dişi ne erkek (grup / tür "erkek" ya da "pin başlığı" değil; JGB37 motor kuyruğu, DC jak, PC817 vidalı klemens yüzü) ise hedefin cinsi kayıtta yok: `konnektor_disi_fiil` yönsüz "konnektor_yonsuz", `{fise}` "buraya" ("Ucu buraya bağla: …"). Köprülü uç (iki pin) kendi dalında kalır. 350 uçta tarama: 218 konnektör ucu; 118'i erkek pine dişi uç (kayıt "dişi", fiil doğru), 100'ü yönsüz (76 hazır fiş, 12 K3, 12 cinsi kayıtta yok).
  - m1 B6: kablonun DUR maddesi bu ucun parçasını anarak lehimlemeyi bir karara bağlıyorsa ("karar verilmeden / onaylamadan / doğrulanmadan … lehimleme"; ölçüme bağlı DUR değil) `fiil` "lehim_dur" ("Ucu buraya bağla: …"; emir kipi yok, karar DUR adımında). T8 aynı ölçütle bağımsız sayar, bu adımda "lehimle" sözünü hata sayar.
  - m1 B5: hazır fişli uçta (kablo kesilmez) kayıttaki sonlandırma "… / lehim ek" seçeneği taşıyorsa yapılış yalnız fişli seçenek (kayıttaki söz aynen).
  - `tahta.metinler.kapi_eksik` (kapı adımı: bu tahtada o aşamanın uçları bitmediyse), bölge `metinler.olcek` (ölçek sözü bölgeye göre; etek, kol sağ "yer temsilî").
  - `meta.uyarilar`: aşama sayfasında kartların DUR maddeleri benzer sayılıp birleşince düşen farklı metin (m1 B4; `dur_birlesme_denetimi`).
  - `kopru{pinler, y_ek, kart_ustunde, sinif "oneri"}`, `fiil` "konnektor_kopru": kayıtta aynı düğümün iki fiziksel pini (`uc.kopru.fiziksel_uclar`, BTS7960 R_EN / L_EN, R_IS / L_IS). İki pin de `hedef.noktalar`ta, `hedef.ad` "R_EN / L_EN"; tek uç adımı, tek "Taktım" (T10 kapsaması aynı). İlk ekran satırı `L.kart.tahtaUcSatirlari`: kartın yapılışı Y ek ise "biri R_EN pinine, öbürü L_EN pinine", kayıt "kart üstünde" diyorsa o söz.
  - `ara_uc{deger, tur, kuyruk_bu_uca, kalip, klemens_fiil?, sinif "kayit"}`: kayıtta bu ucun ara elemanı (`ara_elemanlar[].uc`). Kısa talimat adıyla ve değeriyle söyler (`fiiller_kisa.tel_kuyruk` / `tel_yaninda`, `kuyruk.direnç` / `kuyruk.diyot`); paralel eleman (`baglanti` "paralel…") "bu uçta: …" kalıbıyla. `kuyruk_bu_uca` (elemanın kuyruk satırı bu parçayı adıyla anıyor) ve uç vidalıysa `fiil` "kuyruk_klemens": klemense yuvanın kuyruğu girer (G19.1).
  - Ara eleman yalnız kart ekinde kayıtlıysa (`ara_elemanlar` boş, `kart_ek.ara_eleman` var; A02.1 el acil stopu köprülü klemensi): hangi uca yakın olduğu kayıtta yok; telin iki uç adımında da tam cümle `fiiller.tel_arasi` ("telin arasında … var"), kısa cümle `fiiller_kisa.tel_arasi` / `tel_arasi_dar` ("; arada …"), adı `ne` alanının ":" öncesi. İlk ekran satırı (`L.kart.tahtaUcSatirlari`) ne ve yer; tahtanın altındaki ara eleman kutusu `L.kart.araKutu` (nerede, nasıl). Adım ve uç sayısı değişmez (etek-duzelt-2).
  - `ortak_klemens{sira, toplam, son, digerleri[{damar, anahtar, adim}], sinif "oneri"}`: aynı vidalı klemense (fiil `modul-vidali` / `klemens-508` / `bts-guc` / `sigorta-kutusu`) birden çok tek tel. İkinci cümle `fiiller.klemens_ilk` ("vidayı şimdi sıkma, … de bu klemense girecek") ya da son telde `klemens_son` ("birlikte sok, vidayı sık, çekerek dene"); kısa `fiiller_kisa.klemens_ilk` / `klemens_son`. Teller ayrı aşamadaysa uyarı. Alt kat BTS M+ / M− (adım 2–5, 8–11), taban-k1 sigorta kutusu F1 çıkışı (adım 24, 30). Bara dışı aynı saplamaya (fiil `pabuc`) birden çok pabuç da aynı alanla, ek `tur` "saplama": kalıp `saplama_ilk` ("pabucu saplamaya alta geçir; şimdi sıkma") / `saplama_son` ("üstüne geçir, şimdi sık"), sıra adım sırası (alttan üste; tahta_sina kartın "alttan üste" notuyla karşılaştırır). etek-f1 ana anahtar giriş (G03 alt, G06 üst) ve çıkış (G04 alt, G07 üst).
  - Liste satırı `kablo_sayisi`: bölgenin uçlarındaki ayrı kablo sayısı (`tahta.uclar[].kablo`); `meta.sayimlar` ile tutmazsa üretim durur.
  - Yüzde yalnız "+" yazan klemens ucunda (XL4016 girişi, düğüm IN+) pin adı yüz yazısı "+"; düğüm adı alt satırda "düğüm: IN+". Yazısız klemens ucunda düğüm adı (IN−, OUT+, OUT−) kalır (`KLEMENS_PIN`, 22-yuz.js `klemensPin` ile aynı ölçüt).
- `tahta.uclar` {anahtar: {asama, bolge, kablo, damar, taraf, parca, karar, hazir, adim}}: kayıttaki 350 uç; `asama` ucun takılacağı aşama, `bolge` bölge kimliği, `adim` hazır tahtadaki uç adımı (yoksa null). "Aşama geldi mi" (R9) ve ilk kapı bundan hesaplanır.
- `tahta.ilk_enerji` (öneri; kaynak tahta.json `ilk_enerji` {asama, kapi, alt_adim, sonra_parca, dayanak}): `asama` 10, `kapi_no` 10, `alt_adim` 1 (kapının durduğu alt adım), `kapilar` [1..9], `sonra[]` (kapıdan sonra takılan uçlar: aşama 10'da akü parçasına takılanlar), `kume_sayisi` 315 (aşaması < 10 bütün uçlar + aşama 10'da `sonra` dışındakiler), `karar_sayisi` 6 (bağlanmaz, sayılmaz).
- `tahta.kapi_sonra` (öneri; kapanış düzeltmesi 2; kaynak tahta.json `kapi_sonra` [{kapi, sonra_parca, dayanak}]): {"<kapı no>": {`kapi_no`, `asama`, `sonra[]`, `sonra_parca`, `dayanak`, `sinif`}}. İlk enerji kapısından sonraki, aküden enerjili kapıda kapının kendi aşamasında kapı ölçümünden SONRA takılan uçlar (bugün kapı 11: aşama 11'de Göğüs ekranı parçasına takılan, karar beklemeyen uçlar G21.1b, G21.2b, H02.1b; kayıt: aşama 11 sıra gerekçesi "regülatör çıkışı ölçülür; enerji kesilip H02 ve G21 ekrana takılır"). uret.py her ucun kablosunun aşamanın `sira_gerekcesi`'nde adıyla, ilk ölçüm sözünden ("ölçül…") sonra geçtiğini ve bir ucun iki kapıda olmadığını denetler. Kapı sırası eki: kaynak girdisi `cumle_icerir` alır; model `kayit_not` {`alan` "sira_gerekcesi", `icerir`, `sinif` "kayit"}: söz sıra gerekçesinde tam bir kez geçer ve sonraki kabloların hepsini adıyla taşıyan tek cümleyi seçer (değilse üretim durur); rehber cümleyi kayıttan keser (tek kopya). Hazır tahtada bu uçlar kapı ve ölçüm adımlarından sonra, aşamanın öbür uçları önce (`_th_durak_denetle`; ters sıra üretimi durdurur). Kapı N'nin enerji kutusu kapının kendi aşamasının bu liste dışındaki uçlarını da sayar (AU3; kapı 13'te hub uçları); "Sıradaki iş" ve "ilk eksik" bu uçlara kapı N geçmeden göndermez. Bölge dosyasında bu alan yok: ortak kayıt sırasıdır.
- `meta.sayimlar.tahta.tahtasiz_uc`: hazır tahtası olmayan uç sayısı (bugün 286).
- `metinler` ikinci düzeltmede eklenenler: `serit_ac`, `tarif_baslik`, `gecit_yolu`, `gecit_panel`, `gecit_kisa`, `son_tahta_hepsi`, `son_disari` (ekran yazısı; güvenlik metni değil, o kart işlevlerinden gelir). Motor 1. işte: `once_olcum`, `once_olcum_ek`, `once_olcum_yok`, `once_liste_say`, `once_kaydir`, `olcum_baslik`, `olcum_giris`, `olcum_say`, `olcum_tamam`, `olcum_bos_kisa`, `son_fark`.
- `metinler` motor 2. işte: `baslik` "Kablo tahtası", `liste_sira`, `liste_uc`, `liste_asama`, `liste_asamalar`, `siradaki_is`, `siradaki_adim`, `siradaki_kart`, `siradaki_yok` (liste sayfasındaki "Sıradaki iş" satırı: işaretsiz en küçük uç, aşama → akü ucu en son → kablo iş sırası → damar; akü ucunda ilk kapı eksikse onaylı durak ya da boş ölçüm adımı), `asama_not_bag` (kablosuz aşamanın notları: durak ve kapı adımında aşama adımına nötr bağ, sayaç ve ⚠ yok; etek-duzelt-2'de `asama_not_say` kalktı), `yan_sol`, `yan_sag`, `yan_ad_sol`, `yan_ad_sag`, `gecit_ayni_plaka`, `uc_yon_yok`, `disari_adim`. Bölgeye özgü yazılar bölge dosyasına taşındı. Motor düzeltme 2: `tel_yolu_kayitli`, `tel_yolu_ici` (tel yolu cümlesi geçit sınıfına göre; `tel_yolu` yalnız kayıtta yeri olmayan geçitte), `tel_yolu_karisik` (uç olmayan sayfada kayıtlı ve yeri kayıtta olmayan geçit birlikte), `pin_ad_yok_kisa` (pin adı yüzde ve kayıtta yok), `pin_ad_kayit`, `sira_temsili`, `sira_temsili_damga` (pin sırası kayıtta yok). `bakislar.arkadan.cumle` sağı "robota önden bakanın sağı" diye tanımlar.
- Sınamalar: `denetim.py` T1–T11 (T9: `tahta_sina.js`, Node ile, hazır bölge başına ayrı çağrı `--bolge`, zaman aşımı adım sayısıyla, çakışma tavanı bölge başına; T10 kapsama: 350 uç haritası, uç en çok bir adımda, bölge kümesi, tahtası olmayan uç sayısı, ilk kapı ve DUR yeri; T11 çok bölge: bölge dosyası kuralları ve sha, bakış ve sağ / sol, geçit sınıfı, tel başına kat geçidi, görünüş kitaplığı, hazır olmayan dosyanın parça kümesi / görünüşü / geçit katı). Hazır olmayan bölge dosyası `uret.py` `_th_taslak_denetle` ile de içerikçe denetlenir (parça kümesi, görünüş, kayıtlı geçiş adı, geçit katı ve kablosu, `kaydir` / `uc_sonra` adları); tahtası üretilmez. `uret.py` aynı kapsama kurallarında `R.hata` ile durur.

## Şablon yer tutucuları
`sablon/sayfa.html` içinde her biri tam bir kez: `<!--STIL-->` (sablon/*.css birleşir, `<style>`), `<!--MODEL-->`, `<!--BETIK-->` (sablon/*.js, ad sırasıyla, `<script>`). CSS/JS içinde `</style` / `</script` geçerse üretim durur.
