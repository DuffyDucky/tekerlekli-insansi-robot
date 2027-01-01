# Blok H taslağı: ders 17 “İlk enerji” (01.01.2027)

**Ders yazıldı (`src/dersler/ilk-enerji.js`), canlıda değil. Hiçbir adım robotta denenmedi.** Sınırların kaynağı: `blokH-gercekler.md`. [K] kayıtta · [H] kayıttan hesap · [Ö] öneri, denenmedi.
**§ 4’teki yedi öneriyi Yönetim 01.01.2027’de kabul etti: teknik karardır, proje sorumlusunun onayı değildir.** Yönetim’in ek şartları § 6’da.
Ana fikir: robot **akım sınırlı tezgâh kaynağıyla** sınanır, akü en son takılır. Derste hiçbir şey dönmez.

## 1. İşlerin sırası

**Her tak ve çıkardan önce:** anahtar OFF, kaynağın çıkışı OFF (ya da akü fişi ayrı), USB çıkık; A3 ve kartlar ölçülür, 2 V üstü 1 kΩ dirençle boşaltılır [Ö]. Ölçü uçları elektrik yokken kıskaçlanır. F3, F6 ve şarj yuvası hep **boş**. Takılan her sigortanın **üstündeki sayı** okunup girilir; uymazsa takılmaz [Ö].
**Ölçü aleti:** Ω ve ses kademesi yalnız elektrik yokken. Her gerilim ölçümünden önce: kırmızı uç **V soketinde**, kademe DC 20 [K]. 10 A soketindeyse alet kısa devre yapar.

| # | Ne yapılır | Beklenen | Tutmazsa |
|---|---|---|---|
| 1 | Robot takozda; mantar ile anahtar kutularında, yan yana; iki kişi. Dört motor fişi ve kartlardaki on servo fişi çıkar, etiketlenir, **masada sayılır**. Bütün sigortalar çıkar. Bara somunları yeniden sıkılır, teller çekilerek denenir | 14 fiş [Ö]; ESP32’nin USB’si önden bakınca sağda [K] | Eksik fiş ya da ters kart: elektrik yok |
| 2 | Boştaki dört uç bağlanır: G18 → F4, G19 → arayüz, SV1 → A kartı, SV2 → B kartı (karar 4). İki kartın kondansatörüne ikinci göz bakar | + uçtan uca öter, − ile susar; kondansatörün çizgili yanı GND’de [K] | Sökülür, yeniden |
| 3 | Şase, akü ayrı, 2000k kademesi. **Önce iki çıplak şase vidası birbirine**; sonra robot fişinin iki pimi, ana sigorta yuvasının anahtar yanı, F1, F3, F4, F5 ve F6 çıkışı, A3, ÇEVRE 5 V, üç kartın V+’sı ↔ şase. **Bütün sigortalar çıkık:** her hat ayrı parça, hepsi tek tek | Vidalar öter; kalanında ekranda yalnız solda `1` [Ö] | Sayı çıkarsa **nedeni bulunana kadar elektrik yok** |
| 4a | Yalnız **ana 30 A** takılı, F1–F6 boş. Fişin −’si ↔ Y3; fişin +’sı ↔ kutu girişi, **anahtar OFF ve ON**; kutu girişi ↔ **tellerin uzak uçları** (30, ön şarj girişi, kafa klemensi, ÇEVRE girişi, mantarın 1’i, regülatörün IN+’sı): giriş diline takılmış sigortasız tel burada öter; kutu girişi ↔ bölücünün ortası, bölücünün ortası ↔ Y3 | Öter; **OFF susar**, ON öter; altısı da susar; ≈ 100 kΩ (95–105) [K]; 14–19 kΩ [H] | OFF’ta ötüyor: anahtar kesmiyor, iki tel aynı saplamada. Elektrik yok |
| 4b | Röle yolu. F1 çıkışı ↔ A3; ön şarj direncinin K2 bacağı ↔ A3 (200 Ω); 85 ↔ K1− ve K2 bobin − ↔ K2−; K1 soketten çekili, diyot kademesi: kırmızı 85, siyah 86 ve tersi; K2’nin diyoduna gözle bakılır. İki sürücüde B+ ↔ A3, B− ↔ Y3 (sinyal fişi yerinde kalır) | Susar; **5–7 Ω**; ikisi de öter; 400–800, tersi `1`; dördü de öter [K/Ö] | Elektrik yok; adı geçen tel ya da parça sökülür |
| 4c | F4 5 A, F5 2 A takılır, mantar **serbest**, kırmızı uç artıda. Fişin +’sı, A3, arayüz kartının +5V’u, F1, F4, F5 çıkışı ve üç kol hattı ↔ Y3 | Hepsi susar (kısa bip olabilir) [K; kol hatları Ö] | Sürekli bip: son uçtan geri sökülür |
| 5 | Kaynak **13,0 V, 1 A**; kablosunun kutbu önce boşta ölçülür. Mantar basılı, ON. ÇEVRE çıkışı; şase, A3, kafanın +12 V’u, regülatörün IN+’sı ↔ Y3. **86, K2 bobin + ve PC817 IN1 +** ↔ Y3, mantar basılı ve serbest | 4,90–5,10 V; dördü de 0 V; **mantar basılıyken üçü de 0**, serbest ≈ 13 V [K]; akım ≈ 0,1 A [H] | **Akım 0,3 A üstü [Ö]: OFF, 4’e dön.** ÇEVRE: kart tezgâha. Mantar: A01, A02, A04 |
| 6 | G19’un **2 A**’i takılır. ESP32 VIN, 3V3, akü bölücüsünün ortası | 4,4–4,9 V [H]; 3,2–3,4 V [Ö]; 1,93–2,03 V [K] | USB takılmaz. Bölücü: G07, 18 kΩ |
| — | **Yazılım hazır değilse gün burada biter.** ESP32 kartının USB diyodu ölçülmediyse [K: blok F 15-d] ya da diyotlu kablo yoksa da biter | | Röle elle kapatılmaz |
| 7 | Dizüstü (pilde, adaptörsüz) USB’ye. `ping`: mantar serbest, basılı. Serbestken iki bobinin uçları | `acil` false, true; `bara` hep false; bobinler en çok 0,12 V [K] | A06, PC817 yolu. Bobin: sürücüye bakılır, `arm` yok |
| 8 | **F1 boşken** `arm`: yalnız K2’nin sınaması. İkinci kişinin parmağı **K1’in plastik gövdesinde** | Tık K2’den gelir, K1 kıpırdamaz; ≈ 0,5 s sonra `bara_yok` | K1 çekerse A03 ile A05 yer değişmiş; K2 bırakmazsa OFF, ders biter |
| 9 | **F1 20 A, G22’nin 2 A’i** takılır; kaynak **3 A**. **`arm`dan önce** A3 ve `bara`. Sonra `arm`; A3 20 s izlenir | Önce 0 V ve false; ≈ 0,6 s’de `devrede`; A3 ≈ 13 V, 20 s düşmez; `bara` true; K1− ↔ Y3 en çok 0,3 V [K]; akım ≈ 0,4 A [H] | Önceden 2 V üstü: OFF, 4b’ye dön. **2 s sonra akım 1 A üstündeyse [Ö] hemen OFF.** `bara_yok`, `bara_gitti`, `pca9685_yok`, `i2c`: OFF, 4’e dön. En çok 2 **başarısız** deneme, arada 1 dk [Ö] |
| 10 | `devrede` iken mantara bas, 15 s bekle, bırak | `acil` true; A3 düşer (≈ 15 s’de 2 V altı, ≈ 1 V kalabilir [K]); bırakınca **geri gelmez** | 10 s sonra hâlâ ≈ 13 V: kontak yapışık; OFF, ders biter |
| 11 | Hat sigortaları **tek tek**, her birinde `arm`, ölç, **1 dk akımı izle**, kapat: A 7,5 A, B 7,5 A, C 5 A | Kartta 5,95–6,05 V [K]; akım artmaz [Ö]; sigortası daha takılmamış kart 0 V (A kartı 9. işte); şase ile Y3 0 V | Sigorta çıkar, fiş takılmaz, kart tezgâha. Akım artıyorsa kondansatör ters |
| 12 | **A, B, C sigortaları çıkar**, kaynak ayrılır. Ölçü aleti önce kaynakta 13 V okur, **uçların yeri değişmeden** akünün kendi fişine geçer: önce siyah −’ye, sonra kırmızı + işaretli yuvaya; uçlar makaronlu, biri ölçer, biri okur | 13 V; sonra +12,8–14,4 V [K] | Eksi: G01 ters. 14,4 V üstü: takma, sor. 12,8 V altı: akü robottan ayrıyken şarj (§ 6) |
| 13 | **Akü, yalnız F1, F4, F5, G19 ve G22 ile:** anahtar OFF, mantar basılı; fiş, sonra ON. 5, 6, 7, 9, 10’un ölçümleri yinelenir. **Akım göstergesi yok:** `arm`dan 2 s sonra A3 ölçülür | BMS kesmez; bölücü = akü × 0,1525 (±%2,5) [K]; **A3, akünün en çok 0,5 V altında** [Ö]; mantarla bara düşer ve geri gelmez | A3 düşükse hemen OFF. **BMS kestiyse gerilim ≈ 10 s sonra kendiliğinden döner:** OFF, fişi çek, sor |
| 14 | `birak`, OFF, akü fişi ayrılır, USB çıkar. Kartlar ölçülür. **Bütün sigortalar çıkar.** On servo fişi geri takılır (koyu tel GND’de); motor fişleri çıkık, etiketli kalır | 2 V altı, direnç çekilince yükselmez [Ö] | Yeniden boşaltılır |

**İki haber ayrı sınanır:** 7’de yalnız mantar (A06) değişir, 9’da mantar sabitken yalnız bara (G22). Komutsuz 5 s’de yazılım gücü bırakır [K]; `ping`, `arm` ve `birak` aynı programdan gider, çünkü seri portu tek program açar. Bu program daha yok.
**10. iş mantarın teli kestiğini kanıtlamaz:** orada röleyi yazılım da bırakır. Kanıt 5’teki 86 ve K2 bobin + ölçümüdür.
**Yine de görünmeden kalabilecek:** yüksüz sıkı görünen gevşek pabuç (yalnız çekerek denenir), sürücünün kopuk B− teli (eksi, ince sinyal telinden dolaşıp ötebilir; ders 18’de sinyal fişi çekiliyken ölçülür), K2’nin diyodu (yalnız gözle). Üçü de ders 18’in yük sınamasında yeniden sorulur.

## 2. İlk elektrik nereden, hangi sınırla

| İş | Kaynak | Sınır | Gerekçe |
|---|---|---|---|
| 5–8 | Tezgâh, 13,0 V | 1 A | Kayıt 0,5–1 A. Yanlış bağlantıda akım 30 A’e çıkamaz. Sınır koruma, 0,3 A ise uyarı eşiğidir |
| 9–11 | Tezgâh, 13,0 V | 3 A | Ön şarj 13 ÷ 5,6 Ω = 2,3 A + bekleme ≈ 0,3 A [H]; 1 A’de gerilim çökebilir |
| 13 | Akü | 30 A sigorta | Akım sınırı yok: yalnız hepsi geçtikten sonra |

3 A sınırının yakalamadığı: bara kısa ve K2 yapışıksa akım ≈ 2,6 A’de kalır [H], taş direnç kızarır, sigorta atmaz, mantar kesmez. 9’daki 1 A kuralı bunun içindir. Atlanmış ön şarj direncini de gizler (aküde ≈ 440 A darbe, tahmini [K]): 4b’deki 5–7 Ω ölçümü bunun içindir.

## 3. Dur kuralları

**Hemen kapat:** duman, koku, cızırtı; `arm`sız akım 0,3 A üstünde, akım 2 s sınırda ya da `arm`dan 2 s sonra 1 A üstünde; `arm`dan önce A3 2 V üstünde; aküde A3 akünün 0,5 V’tan çok altında; ÇEVRE 5,10 V, bir kart 6,05 V üstünde; eksi okuma; `arm`sız A3’ün yükselmesi; atan sigorta; kıpırdayan motor ya da servo.

- **Kaynakla:** 1) kaynağın çıkışı OFF, 2) anahtar OFF, 3) USB’yi çek.
- **Aküyle:** 1) **ana anahtar OFF**, 2) **akü fişini gövdesinden çek**, 3) USB’yi çek. OFF’a rağmen gerilim sürüyorsa fişi hemen çek. Duman akü fişi, ana sigorta ya da anahtardaysa önce fiş: anahtar o bölümü kesmez.
- Akünün kendisi ısınıyor, şişiyor ya da duman çıkarıyorsa dokunma, uzaklaş, 112.

**Mantar kapatma düğmesi değildir:** kutu, ÇEVRE 5 V ve ESP32 canlı kalır. İkinci kişinin eli 5–8’de anahtarda, 9’dan sonra bir eli mantarda, öbürü anahtarda [Ö]. Sigorta büyüğüyle değiştirilmez; nedeni bulunmadan yenisi takılmaz. Yanında CO₂ ya da kuru toz söndürücü [K], gözünde gözlük.

## 4. Çelişen, eksik, ölçülmeden bilinmeyen

| # | Karar gerektiren | Önerim |
|---|---|---|
| 1 | Kayıt barayı ilk kez aküyle açıyor (aşama 13) | Kaynakla, 3 A (§ 2) |
| 2 | Ders 9’un kartı “önce akü fişi, sonra ana sigorta” der; kayıt sigortayı akü ayrıkken taktırır (genel kural 20) | Kayıt geçerli, akü fişi en son. Ders 9’un cümlesi düzelsin |
| 3 | Röleyi yalnız ESP32 yazılımı çektirir; 0.5.0 `main` dalında, **kartta denenmedi**. Yükleme ve masa denemesi hiçbir derste yok | Yazılım sorumlusu önceden yapar (yazılım notu § 7, 1–2; `ping` programıyla). Ders iki güne bölünür, yazılım yoksa 6’da durur |
| 4 | **G18’in F4 ucunu, G19, SV1 ve SV2’nin kart uçlarını hiçbir ders bağlamıyor** (kayıt: aşama 5). ESP32 ve iki kol kartı elektriksiz kalır | Ders 17’nin 2. işi olsun |
| 5 | “Sekiz kol fişi” deniyor; kafa kartındaki pan ve tilt (S09, S10) de aynı 6 V’u alır | On fiş çıkar |
| 6 | Kısa devre denemesi (K13-11, K13-12) fişler çıkıkken yapılır; etek kapanınca kartlara el girmez | Aynı gün, elektrik bilen biriyle, ders dışında. Ekran yalnız “dur” der |
| 7 | Akü 12,8 V altında gelirse: ilk şarj bu dersten sonra, çıkmaz | Akü robottan ayrıyken, 7,5 A sigortalı kabloyla şarj; adımları 12. işin “tutmazsa” dalında |

**Motor hattı:** siparişler 14.12’de verildi, 26.12’de motorlar daha gelmemişti (Yönetim’in bilgisi, 01.01; `planlama/proje-plani.md`’deki “sipariş verilmedi” eski). Ders 2 ve 3’ün sonunda dört motor fişi **takılı**. Bu derste çıkık durur: sürücülerin kendi hat sigortası yok, akım telleri (IS) boşta.

**Kararsız çözülenler**
- Kol hattı sigortası: ders 4’ün kartı ve kayıt “servo günü”, `TASARIM.md` § 13.4 “ders 17”. Ders 17 geçerli; ders 4’ün cümlesi düzeltme listesine.
- Ders 9 “bara 0 V’a iner”, kayıt “≈ 1 V kalabilir”. Ölçüt: düşüyor ve geri gelmiyor. Kol hatları takılıyken uzun sürebilir.
- Ön şarj 300 ms (kayıt), 500 ms (yazılım): 500 ms. IS pinleri boşta: yazılım yanlış `is_sol`, `is_sag` arızası verebilir. Olursa dur, yazılım sorumlusuna sor.

**Bilinmeyen, ölçülecek:** ESP32 kartında USB diyodu var mı (7’nin ön koşulu) · bara kapasitesi (2 mF tahmin) · BMS’in ilk açılışı · VIN 4,5 V’ken 3V3 · sigorta kutusunun girişi ortak mı. **Alım listesinde görünmeyen:** kaynaktan robota dişi XT60’lı hazır kablo, kıskaçlı ölçü uçları.

## 5. Ders 17 ile 18’in sınırı

| Ders 17: elektrik doğru yere geliyor | Ders 18: robot hareket ediyor |
|---|---|
| Ana hat, F1, F4, F5, üç kol hattı, iki haber, acil stop; yük yok | F3 ve kafa, F6 ve ekran, Pi ile `arm`; ilk servo, motor ve enkoder yönü, sonar, yükte gerilim ve ısı |
| Biter: akü ayrı, servo fişleri takılı, **bir daha `arm` yok** | Başlar: ilk şarj, ders 15 ve montaj 11’den sonra; taşınan mantar ile anahtar yeniden sınanmış olur (5, 7, 10) |

## 6. Yönetim’in ek şartları (01.01.2027, teknik karar)

1. **9. ve 13. iş** (baraya ilk gerilim, ilk akü) yanında elektrik bilen biri olmadan yapılmaz; ders işin başında “dur” ekranıyla sorar [Ö, kayıtta yok].
2. Her ölçümde kullanıcı **kendi okuduğu değeri** söyler ya da seçer. Sınır dışındaysa ders ilerlemez, “tutmazsa” dalına gider. Sayfadaki örnek sayı “ölçüldü” gibi durmaz.
3. **Dur kartı** (kaynakla ve aküyle kapatma sırası) dersin her anında tek dokunuşla açılır.
4. Kısa devre denemesi ders dışında; yapılışı anlatılmaz.
5. Yazılım sorumlusuna verilecek sayfa: `blokH-yazilim-ihtiyaci.md`. Ders 4 ve 9’un cümleleri bu blokla birlikte düzelir.

## 7. İkinci bağımsız denetim (01.01.2027)

Soru: hangi tek hata hiçbir ölçümde görünmeden aküye kadar gelir? Önceki sırada **on iki** tane vardı; en ağırı ana anahtarın OFF’ta kesmemesi, mantarın bobin telini kesmemesi ve ön şarj direncinin atlanmış olması. Ölçümleri 1, 3, 4, 5, 9, 11, 12 ve 13. işlere girdi; iş sırası değişmedi. Dayandığı kayıt satırları tek tek açılıp okundu. Sırayı robotta kimse denemedi.

## 8. Tek arıza sınaması (01.01.2027)

`sinama/ariza17.mjs` bitmiş robota tek tek 165 arıza koyar ve dersi baştan sona yürür. İlk koşuda bu sıranın da kaçırdıkları çıktı: kutunun giriş diline takılmış sigortasız tel, sigortasız beslenen A kartı, canlandıktan sonra şaseye değen hat, kopuk 18 kΩ (13 V ESP32’ye gider). Dördü için § 1’e ölçüm eklendi. Şimdi 156’sı aküden önce yakalanıyor, dokuzu gerekçeli (`blokH-gercekler.md` § 6).

## 9. Bitmiş metnin bağımsız denetimi (01.01.2027)

Dersin bütün sözleri, yazan oturumdan ayrı bir alt ajana okutuldu: 15 bulgu, hepsi işlendi. Hiçbiri robotta denenmedi; kayıtta olmayanlar öneridir.

| Bulgu | Derste ne değişti |
|---|---|
| İşi baştan yapınca robotun hangi hâlde olması gerektiği söylenmiyordu; 8. iş elektriksiz, 14. iş aküyü yeniden bağlatarak başlıyordu | Her geri dönüşte **hazırlık ekranı**: kaynak, anahtar, mantar, USB ve takılı sigortalar. Dönülen adım hep ölü robotla başlar. 14. iş ikiye ayrıldı: kapat, sonra ölç |
| “4. işe dön” diyordu, oraya götürmüyordu | Söz varsa düğmesi de var |
| Ses kademesi baraya birkaç volt bırakır; ilk elektrikte “bara canlı” sanılırdı | 4. işin sonunda 1 kΩ ile 10 saniye boşaltma ve ölçüm. 5. işte 5 V üstü canlı, altı aletten kalan yük sayılır; ikisi de geçirmez |
| 15 saniyede 2 V’un biraz üstünde kalan sağlam bara “röle yapışık” deyip günü bitiriyordu | 2 V’un altına inene kadar beklenir. Yalnız 10 V üstünde kalırsa yapışık denir |
| Akü ölçümünün sınırı 100 kΩ’a sabitti | 4. işte okunan dirençten hesaplanır: 13 × 18 / (R + 18) ± 0,05 V |
| Canlı ölçümde uç kayması, takı, ölçü alan parmak, USB’de şarj aleti, ters aküde pabuç sırası | Ölçümün hemen önünde birer satır |
| A3 düşünce hep röle suçlanıyordu | Önce programın son yazdığına bakılır |
