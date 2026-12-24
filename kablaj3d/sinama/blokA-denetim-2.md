# Blok A · ikinci bakış (ders 3 ve 4, düzeltme turu 1)

24.12.2026, 10:28. Bağımsız denetçi. Bakılan yapı `d1.html`, md5 `df659d4f879ac6e7ca870ae6c1947056`; karşılaştırma `s5.html`, md5 `5cbd036a…`.

**Karar: önemli 1, 2 ve 3 düzelmeden canlıya konmaz.** Kritik bulgu yok.

“Doğruladım” = kendim çalıştırdım ya da ekranda gördüm. “Çıkarım” = koddan ya da genel bilgiden vardığım sonuç.

## Önemli bulgular

### 1. Ders 3, 1 kΩ ölçümü doğru yapılınca “Ekran 1” yazıyor (bu turda açılan yeni hata)

- **Yer:** `olc-tx2` (35. adım), iş 3. `src/dersler/sol-surucu.js:171`; neden `src/dersler/kaliplar/uretici.js:52`.
- **Görünen:** İş “1000 dolayında bir sayı görmelisin” diyor. Doğru yapınca sonuç “Ekran 1: 1 kΩ direnç yerinde, yeşil tel sağlam.” Hemen altında “1 görürsen yeşil tel kopuk ya da yanlış pindedir” yazıyor.
- **Doğrusu:** “Ekran 1000: …”. Öğrenci şu hâliyle kopuk telin değerini “sağlam” diye öğrenir.
- **Neden:** `kir(…)` beklenen değer verilmeden çağrılmış. `dok()` bunu “uç yalnız yerine konuyor” sayıp siyah ucu kaldırıyor (`prob/siyah: null`). Sonuç tek uçla hesaplanıyor.
- **Kanıt (doğruladım):** Baştan sona oyunda, adıma doğrudan girince ve “Bana göster”de aynı söz çıktı. Son durum: `{"siyah":null,"kirmizi":"olc:arkaL:yesil"}`. İki derste sonucu bozuk olan tek ölçüm adımı bu.
- **En küçük düzeltme:** 171. satırdaki çağrının sonuna beklenen değeri ekle: `kir('arkaL:yesil', '…', G.arka, { ohm: [900, 1100] })`. Sayfanın kopyasında denedim, “Ekran 1000” yazdı.
- **Sınama açığı:** `mantik` 18446 denetimle geçiyor ama bunu görmüyor. Her ölçüm adımının **son durumu** (`ana.js:59` ile aynı hesap) `beklenen` ile karşılaştırılmalı.

### 2. Aynı ölçümde aletin ekranı hiç görünmüyor

- **Yer:** `olc-tx2` iş 3; görüş `G.arka`, örten parça `src/sahne.js:51` (ahşap takoz).
- **Görünen:** Alet takozun arkasında kalıyor. Öğrenciden okuması istenen sayı ekranda yok.
- **Kanıt (doğruladım):** 1280×720, 1254×627, 1366×650 ve 1870×861'de aynı.
- **Doğrusu:** Sayı isteyen işte ekran okunmalı.
- **En küçük düzeltme:** Takozu bu görüşte gizle ya da soldur; olmazsa aleti sağa al.
- **Yan etkisi:** Aynı görüşteki öbür işlerde de alet gizli: `olc-ayri` 2–10, `olc-n01` 1, `olc-sase` 3–6. Onlarda ses ve yazı yettiği için önemi küçük. Eski yapıda da vardı; bu tur o görüşe hem daha çok ölçüm hem de sayı okutan bir iş koydu.

### 3. Ders 4, ESP32'nin 5 V teli sigorta yuvasından sonra 12 V'a karşı ölçülmüyor

- **Yer:** `olc-cikis`, `olc-kisa`, `olc-sase`; `src/dersler/donusturucu.js:146–157`.
- **Görünen:** G19 yuvası boş olduğu için hat ikiye bölünüyor. IN+ ↔ OUT+ ölçümü yalnız yuvaya kadar olan kısa parçayı görüyor. Açıklıktan geçip öne giden uzun parça yalnız kendi siyah teline karşı ölçülüyor.
- **Kaçan arızalar (modelde doğruladım):** yuvadan sonraki 5 V teli ile ÇEVRE IN+, A1, A IN+ (12 V doğrudan ESP32'ye gider, sigortayı atlar); A ve B OUT+ (6 V); şase.
- **Sonradan yakalanmıyor (çıkarım):** İlk elektrik günündeki 4,90–5,10 V ölçümü sigorta takılmadan, kart çıkışında yapılıyor; telin öbür parçasını görmez.
- **En küçük düzeltme:** `olc-cikis`'te kırmızı uç zaten bu telin ucundayken siyahı ÇEVRE IN+'a değdiren, susması gereken bir iş ekle. A1, 6 V çıkışları ve şase “biz ölçtük” satırı olabilir. Arızaları `ariza.mjs`'e de yaz.

### 4. “Biz ölçtük” kutusunda öğrencide kalması gereken ölçümler var

- **Ders 3, `olc-n01`** (`sol-surucu.js:150–153`): Mavi ile siyahın ters takılmasını (enkoder ters beslenir ve yanar) yalnız kutu yakalıyor. Öğrenci daha zararsız olan sarı teli ölçüyor. **Düzeltme:** temsilci sarı yerine mavi olsun (mavi ↔ ek 3V3), sarı kutuya geçsin. İş sayısı değişmez.
- **Ders 4** (`donusturucu.js:140, 144, 149`): SV1 ve SV2'de + / − ters, B kartında IN / OUT ya da + / − ters, G15 yuvasında unutulmuş sigorta ve iki yuvanın çapraz bağlanması yalnız kutuda yakalanıyor. Dersin kendi sözü SV ters girerse “kondansatörler patlayabilir” diyor. **Düzeltme:** en az SV1'in kırmızısı ile A OUT+ öğrencide kalsın.
- **Hafifleten:** Kutu “Gerçekte her birini sen ölçeceksin” diyor ve bütün satırlar bitiş listesinde var (doğruladım). Tek başına yayını durdurmaz.

## Küçük bulgular

1. **Ders 4, ölçülmeyen çapraz kısalar** (`donusturucu.js:155`): ÇEVRE IN+ ↔ B OUT+ (yan yana iki kart; 12 V servolara gider), B OUT+ ↔ ÇEVRE OUT+, A IN+ ↔ B IN+, A IN+ ↔ ÇEVRE IN+, A1 ↔ A ve B OUT+, A IN+ ↔ B OUT+, B IN+ ↔ A OUT+. “Gözle bak” satırı yalnız A kartını anıyor. → En az ÇEVRE IN+ ↔ B OUT+ “biz ölçtük” satırı olsun, cümle üç kartı da ansın.
2. **`ariza.mjs:71`**, A1 ↔ ÇEVRE IN+ için “F4'e bağlanacağı gün ölçülmeli” diyor. Bitiş kartında bu iş yok. → G18 maddesine “önce A1 ile ötmediğini ölç” ekle.
3. **`ariza.mjs:58`**, 3V3 ↔ 5V için “yan yana pinleri yok” diyor. ESP32'nin VIN pini 5 V; ek 3V3 ↔ VIN kısası da kaçıyor. → Gerekçeyi düzelt.
4. **Ders 3, `olc-n01` iş 5** (`sol-surucu.js:152`): Not “1500 dolayında” diyor, ekran 1137 gösteriyor. → “1000–1500 arası”.
5. **Bitiş listesi, iki ders:** “Şase vidası ile şase vidası: ötmeli”. → “öbür şase vidası”.
6. **Küçük resmin yazısını “Geri al” örtüyor:** 1254×627 ve 1366×650'de ölçüm adımlarında da oluyor (`olc-tx2`, `olc-12v`, `olc-cikis`, `olc-kisa`). Düzeltme raporu yalnız `bara-g12`'yi yazıyor. Kaybolan yazı, duran ucun nerede olduğu.
7. **Ders 4, `tak-b` ve `tak-c`:** Kutup yazılarını vidaya bağlayan çizgi tel takma adımlarında yok. Turuncu “OUT−” yazısı kartın basılı “+” işaretinin yanında duruyor. Halka doğru yerde.
8. **Ders 4, `tanis-c`:** İş “üstündeki gerilimi oku” diyor; ÇEVRE kartının adı gri bir telin arkasında. “5 V” okunuyor.
9. **Ders 3, `gecir-g12` ve `tak-g12`:** Yeşil başarı sözü ilk saniyelerde tutma halkasını, ipucu kutusu da talimatın bir kısmını örtüyor. Geçici.

## Düzeldi mi

| Madde | Sonuç | Dayanak |
| --- | --- | --- |
| T-Ö1 kırmızı / beyaz ↔ enkoder telleri | düzeldi | model + oyun |
| T-Ö2 ek pinler, 1 kΩ | **kısmen** | ek pinler tamam; 1 kΩ ölçümü bozuk (önemli 1, 2) |
| T-Ö3 IN+ ↔ OUT+, G19 yuvası | **kısmen** | üç kart tamam; yuvadan sonrası açık (önemli 3) |
| T-Ö4 şase, naylon burç | düzeldi | G19'un yuva sonrası hariç (önemli 3) |
| T-Ö5 sigorta günü ve değeri | düzeldi | kayıtla aynı: 2 A gri aşama 10, 7,5 A kahverengi aşama 13 |
| T-Ö6 bara ucu, boylar | düzeldi | kayıtla aynı: 65 / 60 / 55 cm |
| E1 son işin notu | düzeldi | ders 2, 3 ve 4'te ekranda gördüm |
| E2 + A8 etiketler | düzeldi | adlar görünüyor; sırasız etikette “Doğru yer, ama sırası sonra” |
| A1 boşa bırakma sözü | düzeldi | iki derste denedim |
| A2 havadaki uç | **kısmen** | bütün ara işler 1 gösteriyor; aynı kural `olc-tx2` sonucunu bozuyor |
| A3, A5, A6, A10, A11, A13 | düzeldi | ekranda gördüm |
| A4 kutup yazıları | düzeldi | küçük 7 kaldı |
| A7 alet ekranı, ders 4 | düzeldi | 1280×720'de bütün ölçüm işlerinde açık |
| A9 önce iş adı, sonra kod | düzeldi | iki derste ve haritada |
| A12, T-k4 bitiş kartı | düzeldi | tek kırmızı satır kaydırmadan görünüyor, 6 iş, “Sıradaki ders” yalnız ders 3'te |
| A14 `tanis-c` | düzeldi | halka 8 saniyeden ya da bir yanlıştan sonra çıkıyor |
| T-k1, k2, k3, k5, k6, k7, k8, k9 | düzeldi | söz ve sayaç ekranda |

## Geri bozulma

- **Ders 1:** fark yok. **Ders 2:** yalnız E1'in iki notu değişmiş. `regres.mjs`'i kendim koşturdum; ayrıca eski ve yeni sayfadan 13 kareyi karşılaştırdım. 10 kare aynı, 2'sinde yalnız not farklı, 1'inde 12 piksellik önemsiz fark var.
- İki ders de açılıyor, sayfa hatası yok.

## Ne yaptım

- **Sınamalar:** `mantik` 18446 denetim, 0 hata. `ariza` geçti; sayılar beyanla aynı (ders 3: 53 / 37, ders 4: 66 / 56). “Zararsız” denen iki tür (köprülü saplama, ortak eksi) gerçekten zararsız.
- **Kendi arızalarım:** 49 yeni arıza, 25'i yakalandı, 24'ü kaçtı. Ders 4'ün zararlıları yukarıda. Kalanı üç tür: komşu pin kısaları (gözle bakma satırı var), A1 ile enkoder teli ya da ESP32'nin 3V3'ü (zararlı, ama teller bir klemensi paylaşmıyor; enkoder teli için düzeltme raporu da ölçülmediğini yazıyor) ve zararsız toprak yer değişmeleri.
- **Ölçümler:** 43 + 34 okumanın ve bütün “biz ölçtük” satırlarının beklenen değeri modelle uyuşuyor; tek bozuk olan `olc-tx2`'nin sonuç sözü.
- **Oyun:** Ders 3 ve 4 gerçek fare olaylarıyla 1280×720'de baştan sona bitti. Takılan iş yok, sayfa hatası 0.
- **Yanlış denemeler:** 43 bilerek yanlış. Hiçbiri ilerletmedi, hepsinde duruma uygun söz çıktı. Geri al, baştan yap ve yenileme doğru çalıştı.
- **Dar pencere:** 1254×627 ve 1366×650'de dokuzar riskli iş; hepsi yapılabildi.
- **Harita:** Kablo adı, “Yol çizimden, robotta ölçülmedi”, vurgu ve gösterge doğru. Hazır ders açılıyor, sıradaki açılmıyor.

## Bakamadıklarım

- Gerçek kart, gerçek ölçü aleti, insan eli ve sesin kendisi.
- Klavye, dokunmatik ekran, “Farklı” cevapları; 1870×861'de tam tur.
- Dolu pinlere (D27, D14) yanlış takma: sahnede hedef değiller.
- A-k maddelerinin hepsi tek tek; yalnız oyunda karşıma çıkanlar.
- Bozma takımı (görevde istenmedi).

## Tek cümle karar

`olc-tx2`'nin “Ekran 1” sonucu ile görünmeyen alet ekranı (önemli 1, 2) ve G19'un yuvadan sonraki parçasının ölçülmemesi (önemli 3) düzelmeden canlıya konmaz; önemli 4 aynı turda ucuza düzelir, küçükler bekleyebilir.
