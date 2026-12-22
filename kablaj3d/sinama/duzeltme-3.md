# Düzeltme turu 3: bulgu → ne yapıldı → nasıl denendi

22.12.2026. Dayanak: `teknik-3.md`, `acemi-3.md`, `TASARIM.md` § 10 (karar metni). Son yapı: `index.html`, md5 `ca59a8d6d5fdd296447377d3b8713702`.

**Deneme yolları**
- **[tur]** Son yapıda "baştan"dan bitiş kartına tek kesintisiz tur: 48 adım, 315 sn, takılma 0, konsol hatası 0. Hareketler sayfaya **betikle gönderilen** fare olayları; insan eli değil. Turdan sonra kaynak ve yapı değişmedi.
- **[ekran]** Adım açıldı, ekran görüntüsüne bakıldı.
- **[mantık]** `node sinama/mantik.mjs`: 1979 denetim, 0 hata; taramadaki 25 bağlantı arızasının 25'i yakalanıyor.
- **[bozma]** `node sinama/bozma.mjs`: 48 bozmanın 48'inde sınama kalıyor, temiz kopya geçiyor; 16 sn, en çok 3 süreç.
- **[klavye]** `olc-12v` ve `olc-komsu` baştan sona klavyeyle; geri al, "baştan yap" ve adım ortasında yenileme (`olc-12v` 6/7) ile.
- **[okundu]** Yalnız yazı değişti; kaynakta okundu.

## Önemli

| Bulgu | Ne yapıldı | Durum / nasıl denendi |
| --- | --- | --- |
| Teknik Ö1: siyah uç kayarsa sessizlik "geçti" sayılıyor | `olc-12v` 7 dokunuş: siyah M+, kırmızı öter, dört ince tel susar, **kırmızı yeniden öter**. "İkinci bir kişi siyah ucu vidaya bastırsın"; timsah ağzı sözü kalktı. `olc-kirmizi` "farklı" önce kayan ucu soruyor | kapandı: kayan uç ikinci kırmızıda yakalanıyor [mantık] [bozma] [tur] [ekran] [klavye] |
| Teknik Ö2: M+–B+ köprüsü yakalanmıyor | Yeni adım `olc-komsu`: siyah uç M+'da, kırmızı uç B+ vidasına, sürekli ötmemeli. İki `sik-*` adımına "Klemensin dışında bakır görünmemeli" | kapandı: köprü yakalanıyor [mantık] [bozma] [tur] [ekran] [klavye]. Sınırı: "Açık" 1 |
| Acemi 1: havyanın halkası sıcak boruda | Halka kauçuk sapta, sap kadrajda; "yalnız sapından tut, metal kısmı yakar" ana metinde | kapandı [ekran] [tur] |
| Acemi 2: doğru ölçümden sonra uyarı | Kabul edilen noktadan uç kalkmadan yeniden değerlendirme yok; bütün ölçüm adımlarında | kapandı: bırakınca ve tıklayıp bırakınca başarı sözü kalıyor, yanlış yere değince uyarı sürüyor [ekran: `olc-12v`] |

## Teknik denetim, küçük (numaralar rapordaki)

| No | Ne yapıldı | Durum |
| --- | --- | --- |
| 1 | "Beyaz tel de kopuk değil" | söz düzeldi; beyazın ekindeki 2 Ω'luk kötü lehim **hâlâ yakalanmıyor** (ayrı ölçüm eklenmedi) |
| 2, 4, 8, 9, 10 | Metinler rapordaki öneriyle yazıldı | kapandı [okundu] |
| 3 | Yazı kendi pininin altında, GND ikinci satırda, pine çizgi; "kısa bir çizgi çek" | kapandı; hiza [mantık] [bozma] ile korunuyor. 3V3 ile D15 yan yana **sıkışık**, okunuyor [ekran] |
| 5, 6, 7 | "Önden bakınca sağ"; listenin başında "Aşağıdaki bakılacakların hepsine baktın."; "Şarj aleti takılı değil."; "kollardan uzak dur" | kapandı: 10 madde 1440x860'ta kaydırmadan görünüyor [ekran]. Daha küçük pencerede yeniden ölçülmedi |

## Acemi denetimi, orta

| No | Ne yapıldı | Durum |
| --- | --- | --- |
| 3 ESP32'de mavi–siyah üst üste | Dört telin sarkması ve başlangıcı ayrıldı | kapandı [ekran] |
| 4 Kırmızı tel motorun içinden | Motor gövdesi tele engel oldu | kapandı [ekran] |
| 5 Klemensin arkasında yarıklar | Arka yüz düz | kapandı [ekran] |
| 6 Işık yalnız kırmızı–beyazı geziyor | Metin "motor akımının yolunda" diyor; ikinci ışık eklenmedi | kapandı [okundu] [tur] |

## Acemi denetimi, küçük

| Adım | Ne yapıldı | Durum |
| --- | --- | --- |
| Güvenlik 1/4 | Ok OFF yazısında bitiyor | kapandı [ekran] |
| Motor fişi | Çevirince eski uyarı kapanıyor; iki yerde de "Fişi çevir" | kapandı [ekran] |
| Geçir 1, 4 | Halkalar mavi | kapandı [ekran] |
| ESP32 1/5 | Hızlı harekette ara noktalar da denetleniyor | kapandı: hızlı geçiş temiz, gerçek atlama hâlâ uyarıyor [ekran] |
| Ölç etiketleri | Etiket panel ve düğmelerden kaçıyor | kapandı: 1024x768'de `olc-kisa` ve `olc-sargi`de "Kırmızı ölçü ucu" açıkta [ekran]; siyah ucun etiketi bu boyda ayrıca denenmedi |
| 1000 Ω direnç | Köşede yakın görünüşü | kapandı [ekran] |
| Ekrandaki "1" | `kadran` bilgisinde açıklanıyor | kapandı [okundu] |
| Düğme başka kademede | Bırakılan yere göre değer | kapandı; ekranda yalnız A konumu görüldü |
| Ölç sonu kamera | Plakayı kenardan dolaşıyor | **kısmen**: plakanın içinden geçmediği hesapla doğrulandı, uçuş gözle izlenmedi |
| Ön motor | Soluk braket ve teker | kapandı [ekran] |
| Sürücüye tak | "Beyaz tel" etiketi yukarıda; takılı tel profilin üstünde | kapandı: iki açıdan bakıldı [ekran] |
| Bekleyen dört fiş | Üst katta yatıyor | fişler kapandı [ekran]; demetin dirseği **kısmen**, bağdan sonra hâlâ belirgin |
| Sağ üst kart | Resim ile yazı arasındaki boşluk doldu | kapandı [ekran] |
| Bitiş kartı | "Seninki farklı." ardından Tanış'taki uyarı cümlesi | kapandı: ESP32 sorusuyla [ekran] |
| Telefon boyu | Ölçü aleti küçülüyor, kadraja sığıyor | **kısmen**: 375x812'de `olc-komsu`ya bakıldı; kırmızı uç hâlâ metin panelinin arkasından geçiyor, baştan sona oynanmadı |

## Sınama

- `teknik-3.md`deki kaçan 16 bozmanın 16'sı artık yakalanıyor; 10 yeni bozma daha eklendi [bozma].
- Arıza taramasına M+–B+ köprüsü, kayan siyah uç ve kayan uçla birlikte ince tele temas eklendi [mantık].
- Eski kayıt (sürüm 3) sorusuz ilk adımdan başlıyor [ekran].

## Açık

1. `olc-komsu`da sessizlik "geçti" demek: iğne B+ vidasına hiç değmezse de ses çıkmaz. Yalnız "İğneyi vidanın metal başına bastır" yazısı var; siyah ucun yerinde olduğunu bir önceki adımın son ötmesi gösteriyor.
2. Sarı–yeşil gibi ince teller arası kısa devre ölçülmüyor (bilerek; "Neden?"de yazıyor). Kırmızının gövdeye değmesi yalnız yazıda.
3. Taşıyıcı kartın kendi kısa devreleri ve M−–B− bu hattın dışında; kart yapılırken ayrıca ölçülmeli.
4. Taban plakasındaki soluk komşu kartlar hâlâ düz blok.
5. **Hiç denenmedi:** gerçek parça ve ölçü aleti, insan eli ve süresi, sesin kulakla dinlenmesi, dokunmatik ekran. Bu turda çift tıkla (`file://`) açılış da denenmedi.
6. Bu tur bağımsız denetimden geçmedi; buradaki sonuçlar yapanın kendi denemesi.
