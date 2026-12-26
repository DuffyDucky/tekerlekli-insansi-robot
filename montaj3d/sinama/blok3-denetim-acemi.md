# Blok 3 acemi denetimi: Öbür üç tekerlek, Alt kat ve kurma sırası sayfası (25.12.2026)

Gerçek fare olaylarıyla (CDP, başsız Edge), ekran görüntüsüne bakarak, 1280×720. Zor 8 işe ayrıca 1920×1080'de yalnız görüntü olarak baktım.
Görüntü klasörü (aşağıda **G**): `<ev>\AppData\Local\Temp\claude\s\461384217887\scratchpad\acemi\`

**Koordinat yardımı:** Önce yazıyı ve görüntüyü okudum. Fareyi nereye basacağımı 75 işin yaklaşık 21'inde (4. bölümün ilk 20 işi, 5. bölümün takozu) görüntüden, kalan yaklaşık 54'ünde `__sinama`'dan aldım. Yani "ilk denemede" sayısı parçayı bulmanın kolaylığını olduğundan iyi gösterebilir.
**Atlama:** 75 işin 75'ini `__sinama.git` ve Geç kullanmadan bitirdim. `git`'i sonradan üç yerde kullandım: 3. bölümün son işine gitmek, "aküyü kayıştan önce koyma" yanlışını yeniden denemek, 1920×1080 görüntüleri.

## Sayılar
| Bölüm | İş | İlk denemede | Tekrar gereken | Gerçekten takıldığım |
| --- | --- | --- | --- | --- |
| 4. Öbür üç tekerlek | 44 | 42 | 2 (omniyi çevirme 4 deneme, ön sağ kabloyu çekme 2 deneme; ikisinde de otomasyonumun payı var) | 0 |
| 5. Alt kat | 31 | 29 | 2 (kayışı germe; ilk etek braketini sıkma: alyan yerine cıvatayı tuttum, benim hatam) | 0 |
| 3. bölüm bitiş ekranı | yalnız bakıldı | – | – | – |

Bilerek yaptığım yanlışlar sayıya girmedi: 4. bölümde 17, 5. bölümde yaklaşık 14. Çoğunda mesaj hem nedeni hem doğrusunu söyledi; söylemeyenler aşağıda.
JavaScript hatası: 5. bölümün son oturumunda yardımcının hata listesine baktım, boştu. Öteki oturumlarda bakmadım.

## Önemli
1. **Robotu çevirirken yön etiketleri yerinde kalıyor** (4. bölüm, Çevir ve ayağa kaldırma). Ok yönünde çektim, robot döndü; "ÖN" yazısı arka lastiğin yanında, sol yan yukarı gelirken yüzeyde hâlâ "SAĞ YAN" yazıyordu. Ancak hareket bitince düzeldi. Sağ-sol tam burada karışıyor. Beklentim: etiketler robotla dönsün ya da dönerken gizlensin.
   G`am7.png`, G`am14.png`, G`am21.png`, G`btc7.png`
2. **Arka sol kabloda hedef görünmüyor** (4. bölüm, Arka sol 13/13). Yazı "plakanın yan kenarından robotun içine al" diyor, ama o kenar ekranın üstünde, ilerleme çubuğunun arkasında kalıyor. Kablo tekerin dibinden yukarı kayboluyor. "Kablo içeride, tekerden uzakta" denirken kablo lastiğin hemen altından geçiyor gibi duruyor; içeri girdiğini ancak kamerayı döndürünce gördüm. 1920×1080'de de aynı.
   G`bm1.png`, G`bmc20.png`, G`bnkablo.png`, G`bo4.png`, G`eb-tel_al.png`
3. **Son denemenin sonucu görülmüyor** (4. bölüm, Kontrol 3/3). "Ön kaymalı, arka yerinde kalmalı" diyor. Yaklaşık 32 px itince iş bitti ve bitiş paneli hemen açılıp robotun arkasını kapattı. Önün kayıp arkanın kaldığını göremedim; oysa denemenin amacı bu. Beklentim: panel birkaç saniye beklesin.
   G`bt2.png`, G`bu1.png`
4. **Kayışı yuvadan geçirme görünmüyor** (5. bölüm, Akü 2/5). Yazı üç hareket anlatıyor: yuvadan sok, plakanın altından geçir, öbür yuvadan çıkar. Ben tek sürükleme yaptım, gerisi kendi oldu. Yuva rayın arkasında kaldığı için hiç görünmüyor, mavi halka rayın üstünde duruyor. "Bana göster" de aynı açıdan gösteriyor. Gerçekte kayışı nereden sokacağımı öğrenemedim. 1920×1080'de de aynı.
   G`ci2.png`, G`cj1.png`, G`da2.png`, G`ea-kayis-gec.png`
5. **Kayışı yarıda bırakınca her şey siliniyor** (5. bölüm, Akü 4/5). Ok yönünde yaklaşık 340 px çekip bıraktım. Kayış tamamen başa döndü ve yalnız "Basılı tut ve ok yönünde çek." dedi; az kaldığını söylemedi. Bitmesi için tek çekişte yaklaşık 490 px gerekti. Beklentim: kaldığı yerde dursun ya da "az kaldı, bırakmadan çek" desin.
   G`cn_a.png`, G`cn_b.png`, G`co_b.png`
6. **Aynı ders bitince iki satır birden tikleniyor** (kurma sırası sayfası). Kablaj 1 hem 9. satırda ("yalnız sürücüye giden uçlar") hem 19. satırda ("bu kez telin ESP32'ye giden ucu") var. Dersi bitmiş gösterince 19. satır da "Bitti. Yeniden aç" oldu. Acemi ESP32 ucunu da yaptım sanıp atlar. Açılan ders de hangi kısmın sırası olduğunu söylemiyor, hep baştan ve tamamı açılıyor. (Bitmiş kaydı elle yazdım, dersi baştan sona oynamadım.)
   G`de1.png`, G`de2.png`, G`dc2.png`
7. **"Yarım tur çevir" diyor, Çevir düğmesi bazen çeyrek tur dönüyor.** Braket, motor ve sürücü kartında bir kez bastım, parça yan durdu, ikinci bir hata mesajı aldım; iki basış gerekti. Omni, güç kartı, akü ve etek braketinde tek basış yetti. Beklentim: her yerde aynı olsun ya da mesaj "iki kez bas" desin.
   G`an1.png`, G`an4.png`, G`bh1.png`, G`bi0.png`, G`cc_0.png`, G`cc_1.png`
8. **Karar vereceğim parça yazı kutusunun altında** (4. bölüm). Ön sol motorda "duruşuna sen karar ver" diyor, ama motorun mili ve delikleri kutunun altında. Takılacak omninin de çoğu yerde yalnız kenarı görünüyor. 1920×1080'de motor daha iyi, omni yine yarım.
   G`bnzs.png`, G`bq0.png`, G`af2.png`, G`bq6s.png`, G`eb-teker_os.png`

## Küçük
1. **Alyan rengi bölümden bölüme değişiyor.** 4. bölümde turuncu saplı alyan 3 mm, 5. bölümde turuncu saplı alyan 5 mm. Rengi ezberleyen yanlış aleti alır. G`z1.png`, G`cr8.png`
2. **Yazıda olup ekranda olmayan işler.** "Takozları önce diz: 13 ve 24,5 cm" (4. bölüm, Çevir), "Set vidasını önce biraz geri çevir" (kaplin), "metreyle ölç" (etek braketi, kat burcu), "fazlasını kes" (kayış). Hepsi "Gerçekte:" diye başlasa karışmazdı; bir işte öyle yazılmış ve anlaşılıyor. G`am7.png`, G`ad3.png`, G`cs4.png`, G`cn35.png`
3. **"Kat burcunun altına" derken halka üstte** (5. bölüm, Kat burçları 1/5). Burçlar masada ters duruyor, set vida üst uca giriyor. "Burcu ters çevirdik, alt ucu yukarıda" bilgisi yok. G`cu1d.png`, G`cu1s.png`
4. **"Takoz" iki ayrı şey.** "Aküyü indir, takoza dayansın" derken ekranda gördüğüm takozlar tekerlerin altındaki turuncular. Akünün takozunu seçemedim. (Kelimenin açıklama kutusunu açmadım.) G`cm1.png`, G`ea-aku.png`
5. **Yanlış sırada yanıltan mesaj.** Aküyü kayıştan önce yerine götürünce "Önce kayışlar. Akü gelince yuvalara el girmez." dedi, çok iyi. Biraz kenara bırakınca "Az kaldı: mavi halkanın tam üstüne getir." dedi; oysa akünün sırası değildi. G`cz3t.png`, G`cz5s.png`
6. **"Mavi halkaya kadar götür" nedenini söylemiyor.** Braketi, takozu ve kat burcunu yanlış yere bırakınca yalnız bu çıktı; neden orası olmadığı yok. G`w1.png`, G`ca1.png`, G`cw0s.png`
7. **Yanlış etikette doğrusu yazmıyor.** "Bu etikette 'ÖN SOL' yazıyor, burası arka sol." Anlaşılıyor, ama "ARKA SOL yazanı al" demiyor. G`bl0.png`
8. **Hangi kart belli değil** (5. bölüm, Sürücüler). Sol sürücüyü sırası gelmeden koyunca sonraki iş yalnız "Dört M3×6'sını tak" dedi; kart adı yok. Güç kartlarında ad yazıyor. G`ce5.png`
9. **Kart yazıları 1280'de çok küçük.** "IN solda olacak" deniyor, IN ve OUT zor okunuyor; turuncu halka "A 6 V" yazısının üstünde. G`cg_zoom.png`, G`cf2.png`
10. **Etiketler hedefi ya da oku örtüyor.** "boş cep" halkanın ve cebin üstünde, "Motor kablosu" okun üstünde, "omni" okun ucunda; "yeşil klemens" etiketi yazı kutusunun altında kalıyor. G`q1.png`, G`ak0.png`, G`bt2.png`, G`cd0.png`
11. **Omniyi çevirirken ok hedefi geçince ters dönüyor.** Hızlı çekince geçtim, "Az kaldı. Yeniden tut" dedi; yavaş çekince bitti. Ok yalnız tutunca görünüyor, bırakınca "ok yönünde çevir" yazısı oksuz kalıyor. (Hızda otomasyonun payı var.) G`o3.png`, G`p2.png`, G`p3.png`
12. **"Bırakma" iki anlamda.** Yeşil kutuda "fareyi bırakma", motorda "Bırakma, düşer" motoru elinden bırakma demek; oysa sonraki işe geçmek için fareyi bırakıyorum. G`ab1.png`
13. **"Dik yüz dışarıda" görüntüyle uyuşmuyor.** Robot yan yattığı için braketin dik yüzü ekranda yatay duruyor. G`x0.png`
14. **Robot dönerken masanın içinden geçiyor, kalkınca alyanlar ve anahtar havada kalıyor.** "Bunu yerde yap" derken zemin de kalın kenarlı bir masa gibi. G`am14.png`, G`btc7.png`, G`bs2.png`
15. **"Çerçevesinden tut" derken turuncu halka direkte** (ayağa kaldırma). G`bs2.png`
16. **Son teker denemesinde "kendine çek" yazıyor, ok yukarı bakıyor.** G`br3s.png`
17. **"Oynamıyor." tek başına belirsiz.** Neyin oynamadığını, bunun iyi mi kötü mü olduğunu söylemiyor. G`bs1.png`
18. **Küçük robot resminin altında hep "Sağ: robota önden bakınca sağ." yazıyor**, resim arkadan görünürken ve SOL'u gösterirken de. G`ao2.png`, G`eb-tel_al.png`
19. **Kayış gerilirken ortada bükülüp inceliyor.** Geçtikten sonraki kıvrık uçlar ve bitince iki düz kayış inandırıcı. Cırtın üst üste bindiği yer direğin arkasında kalıyor, göremedim. G`cn30.png`, G`cn35.png`, G`cl1.png`, G`co_b.png`
20. **"Motorun aynası olmaz" (Neden?)** cümlesini anlamadım. "Sağdaki motorla soldaki aynı parça, bu yüzden yarım tur döner" gibi bir şey bekledim.
21. **"Parça gelince ölç, sonra al" başlığı** (iki bitiş ekranı). Parça geldiyse neyi alacağım? Maddeleri okuyunca başka parçalar olduğu anlaşılıyor. G`bv1.png`, G`cy1.png`
22. **5. bölümün bitişinde sonraki adım en altta ve düğmesiz.** "Sırada kablolar var" yazısı ancak kaydırınca görünüyor, kablo alıştırmasına ya da kurma sırasına giden bağlantı yok; aynı bilgi iki kez yazıyor. G`cx2.png`, G`cy1.png`
23. **3. bölümün bitişinde eski yazı kalmış.** "Ön tekerler omni, bağlantıları farklı: öne geçmeden çizime bak." Hangi çizim, belli değil; sıradaki bölüm zaten bunu öğretiyor. G`bx0.png`
24. **Kurma sırası 1'den başlamıyor.** İlk üç satır "Hazır değil", kutu 4. satırdan başlatıyor; ilk üçü gerçekte yapmam gerekiyor mu, yazmıyor. Kablaj numaraları da sırayla gitmiyor (5, 6, 1, 2, 3, 4, 10, 7…); soldaki satır numarası kurtarıyor. G`db1.png`, G`dc3.png`

## İyi çalışan 10 şey
1. **Yanlış mesajları nedeni de söylüyor.** "Ön köşelere omni gelir. Lastik burada, robot dönerken yerde sürüklenirdi." G`ag1.png`
2. **Kart yanlışları tek tek ayrılmış.** "Burası A'nın yeri: önde, sürücülerin arasında. Elindeki kart B, sol kolu besler." G`cg0.png`
3. **Sıra dışı doğru iş kabul ediliyor ve söyleniyor.** "Bu sol sürücüydü, o da tamam. Şimdi sağ sürücüyü yerine koy." G`cd10.png`
4. **Yanlış alet mesajları** neyin neden uymadığını ve doğru boyu söylüyor. G`t1.png`, G`ad1.png`
5. **Geri al** yarım harekette yalnız o hareketi sildi: "Yarım kalan hareketi geri aldım. Biten işler duruyor." G`be2.png`
6. **Tekrarlı işler hızlanıyor**, küçük pencere hangi vidanın çevrildiğini gösteriyor. G`cw1d.png`
7. **Neden? yazıları** kısa ve gerçekten neden veriyor; zor kelimelerin altı noktalı ve açıklamalı.
8. **Bitiş ekranları okunuyor**: gerçek sıra, en sinsi yanlış, ölçülecekler. "Takılı hâline bak" güzel. G`bu3.png`, G`bv2.png`, G`cy2.png`
9. **"Sıradaki bölüm: Öbür üç tekerlek" düğmesi** 3. bölümün sonunda görünüyor ve doğru bölümü açıyor. G`bw2.png`, G`bx1.png`
10. **Kurma sırası sayfasında** ne yapacağım ilk bakışta belliydi: tek büyük kutu, tek düğme. Satıra tıklayınca doğru ders açıldı, geri dönünce aynı yere geldim. Yarım bıraktığım bölüm "Devam et", bitirdiğim bölüm yeşil tik oldu. G`b1.png`, G`dd2.png`, G`dc3.png`
