# Blok 3 ikinci bakış: yalnız düzeltilen yerler (25.12.2026)

Bağımsız denetçi, hiçbir şey düzeltilmedi. Yöntem: kaynak okuma, 1280×720 görüntülerin düzeltmeyle ilgili olanları (hepsi değil), ölçü hesabı, iki mantık sınaması (kısa sınır, 0 kaldı) ve geçici kopyada 19 bozma. Tarayıcı açılmadı; hareketli davranışlar koddan okundu.

**DÜZELDİ 41 · YARIM 5 · DÜZELMEDİ 0 · Yeni kusur: önemli 2, küçük 4**

obur = `src/bolumler/obur-uc.js`, alt = `src/bolumler/alt-kat.js`, G4-NN = `t-obur-uc-1280-NN`, G5-NN = `t-alt-kat-1280-NN`.

## Teknik bulgular
| Bulgu | Sonuç | Kanıt |
|---|---|---|
| K1 takoz | DÜZELDİ | obur:89 "robot havadayken üçüncü kişi alsın"; "çerçevesinden tutup"; G4-42a |
| Ö2 kablaj 4 üst uçları | DÜZELDİ | rehber3d SIRA 3. grupta `k: 4 … üst kattaki uçlar`. `PLAN.md:121` hâlâ "1–3'ün üst uçları" diyor, plan sayfadan geri kaldı |
| Ö3 kayış iki kat | DÜZELDİ | alt:58 "iki kattan kalın olmasın", pay 0,8 mm yazıda; `alt-kat-veri.js` payı denetliyor. Çaresi için Y2'ye bak |
| Ö4 ek yeri | DÜZELDİ | alt:56 "Ek yeri yuvadan geçmesin", "akünün yanında kalsın"; sahnede ek sağ yanda (`alt-kat-dunya.js:31`) |
| Ö5 uzatma burcu | DÜZELDİ | alt:37 "önce ölç, sonra al"; alt:135 6 mm uç için çare. Pul kalınlığı için Y3'e bak |
| Ö6 klemens | DÜZELDİ | alt:41 "teller önden girer, vidaları üstten sıkılır" |
| Ö8 ayarsız kart | YARIM | alt:48 "yazısı olmayan kartı takma" doğru, ama yalnız A kartının "Neden?" düğmesinin altında. Düğmeye basmayan görmez; bitişteki uyarı yazısız karttan söz etmiyor |
| Ö9 kablo yuvası | DÜZELDİ | obur:60 "zorlama: duruşu delikler belirler"; obur:154 ölçü satırı |
| Ö10 yana itme | DÜZELDİ | obur:90 yerde, direği biri tutsun, çerçeveden it; obur:153 "takozlu bırak" |
| Ö11 akünün yüzü | DÜZELDİ | alt:57 "aşağı bakmasın"; alt:135 |
| Ö12 sınama | DÜZELDİ | Kaçmış yön, yer ve güvenlik sözlerini yeniden bozdum: 19 bozmanın 19'u yakalandı |
| k1 set vidası | DÜZELDİ | obur:64, G4-12a |
| k2 tekeri çevirme | DÜZELDİ | obur:88, G4-41a |
| k3 "arka sırada" | DÜZELDİ | alt:50, 52, 85, 133 |
| k4 "yanabilir" | DÜZELDİ | alt:90 |
| k5 "itilince kayar" | DÜZELDİ | alt:36 |
| k6 pirinç somun | DÜZELDİ | obur:81 "boydan boya geçer" |
| k7 takoz boyları | DÜZELDİ | obur:86 "çerçeveye 13, direğe 24,5 cm" |
| k8 havadaki teker | DÜZELDİ | obur:89, 154 önce zemin, sonra braket |

## Acemi bulguları
| Bulgu | Sonuç | Kanıt |
|---|---|---|
| Önemli 1 yön etiketleri | DÜZELDİ | `obur-uc-bolum.js` `yonler`: çekerken yazılar robotla döner; G4-19b |
| Önemli 2 arka sol kablo | DÜZELDİ | G4-32a, 32b: kenar, kablo ve "plakanın yan kenarı" yazısı görünüyor |
| Önemli 3 son deneme | DÜZELDİ | `obur-uc-bolum.js` `bittiEk`: panelden önce 3,8 sn (koddan) |
| Önemli 4 kayış yuvası | DÜZELDİ | G5-16a: yuvalar tepeden görünüyor, giriş ve çıkış yazılı |
| Önemli 5 yarıda bırakma | DÜZELDİ | `ortak-etk.js`: "Az kaldı. Yeniden tut, bırakmadan…"; çekme boyu 150 mm (koddan). Kayış yine başa döner |
| Önemli 6 çift tik | DÜZELDİ | rehber3d `yine` satırları tik almıyor, "Dersi aç" yazıyor. `rehber-1280-bitti.png` bu düzeltmeden eski, yeni görüntüsü yok |
| Önemli 7 yarım tur | DÜZELDİ | obur:28–29, alt:18 "iki basış" |
| Önemli 8 kutunun altında kalan parça | DÜZELDİ | G4-35a mil ve delikler, G4-14a ve 38a omni görünüyor |
| 2 ekranda olmayan işler | DÜZELDİ | "Gerçekte" eklendi: obur:64, 86; alt:58, 65, 71 |
| 3 burcun altı | DÜZELDİ | alt:68 "ters duruyor, alt ucu yukarıda" |
| 4 iki takoz | DÜZELDİ | alt:57 "akü takozuna" |
| 5 yanıltan "az kaldı" | DÜZELDİ | `yakinSoz`, iki bölümde de (koddan) |
| 7 yanlış etiket | DÜZELDİ | obur:108 "… yazanı al" |
| 8 kart adı | DÜZELDİ | alt:46 "Sol sürücünün" |
| 9 küçük kart yazısı | DÜZELDİ | G5-09a, 11a, 13a: IN ve OUT yazıları. Yan etkisi Y1 |
| 10 örten etiketler | YARIM | "boş cep" düzeldi (G4-01a). G4-43a'da ok omninin üstünde, ucu "omni" yazısının altında; G4-32a'da "Motor kablosu" okun gövdesini örtüyor; G5-07a'da "yeşil klemens" mesajın altında yarım |
| 12 "bırakma" | DÜZELDİ | obur:60 "Gerçekte öbür elin tutsun" |
| 13 dik yüz | DÜZELDİ | obur:52 "dışarısı şimdi yukarıda", "plakanın dış kenarı" yazısı |
| 14 masa, havada aletler | YARIM | Aletler ve tepsi gizleniyor (G4-42b, 43a). Zemin hâlâ kenarı kalın ahşap bir masa gibi; "Bunu yerde yap" derken karışıyor |
| 15 halka direkte | DÜZELDİ | G4-42a: halka çerçevede |
| 16 "kendine çek" | DÜZELDİ | obur:88 "ok yönünde çek" |
| 17 "Oynamıyor" | DÜZELDİ | obur:88 "Teker oynamıyor: iyi takılmış." |
| 19 kayışın görünüşü | YARIM | Kayış düzgün sarıyor (G5-19a), ama cırtın bindiği yer bu bakışta yine direğin arkasında |
| 20 "aynası olmaz" | DÜZELDİ | obur:60 "Solda da aynı motor var: yarım tur dönmüş durur" |
| 22 tekrar eden bilgi | DÜZELDİ | alt:134, 136 artık ayrı şeyler söylüyor |
| 23 3. bölümün bitişi | DÜZELDİ | `metin.js:82` "sıradaki bölümde onları takacaksın" |
| 24 "Hazır değil" satırları | YARIM | Giriş yazısı ne yapılacağını söylüyor. Kablaj numaralarının neden karışık gittiği (5, 6, 1, 2…) yazmıyor |

## Düzeltmenin getirdiği yeni kusurlar
**Y1 · Önemli. "B kartı" yazısı ÇEVRE kartının üstünde duruyor.** G5-11a. IN ve OUT yazıları eklenince parça adı sola, komşu kartın üstüne kaymış: "ÇEVRE 5 V" kartının ortasında "B kartı" yazıyor. Turuncu halka doğru kartta. Bölümün "en sinsi yanlış" dediği şey tam bu karışıklık. Öneri: kart adını bu işlerde halkanın altına ya da üstüne koy.

**Y2 · Önemli. Kalın kayış için verilen çare çalışmaz.** alt:135: iki kat 4,2 mm'yi geçerse "yapışan yeri akünün yanına al". Akünün yanındaki boşluk 4,5 mm (`hesap().akuBos`, aynı bölüm alt:56'da yazıyor). Çare yalnız 4,2–4,5 mm arasında işe yarar. Teknik denetimde görülen 2,35 mm'lik şeridin iki katı 4,7 mm: üste de yana da sığmaz. Sağ yanda zaten iki katlı ek var, o da sığmaz. Öneri: "2 mm'den ince kayış al; iki katı 4,2 mm'yi geçiyorsa kullanma."

**Y3 · Küçük. "1 mm'lik M3 pul" piyasadaki standart pul değil.** alt:135. DIN 125 M3 pul 0,5 mm (3. bölüm de öyle sayıyor, `metin.js` pul3). Tek pul koyan 0,5 mm açık bırakır. Öneri: "ikişer M3 pul (0,5 mm)".

**Y4 · Küçük. "Fazlasını kes" hangi ucun kesileceğini söylemiyor.** alt:58. Sahnedeki kayışın bir ucunda gri cırt parçası var (G5-15a). O uç kesilirse kayış yapışmaz. Öneri: "cırtsız ucundan kes".

**Y5 · Küçük. "buradan sok" ve "buradan çıkar" yazıları tekerlerin yanında duruyor.** G5-16a. Sağda halka yuvayı gösteriyor, solda halka yok: çıkış yuvası tekerin yanı sanılabilir.

**Y6 · Küçük. Çevirirken tutma halkası ilerleme çubuğunun arkasına giriyor.** G4-19b. Robotun üst kenarı da ekranın dışında kalıyor. İş yine bitiyor.

**Yeni olup olmadığı belirsiz, küçük:** alt:134 "Robot takozların üstünde kalsın". Robot takozun üstünde değil, tekerleri takozlu. Doğrusu "Robot takozlu kalsın".
