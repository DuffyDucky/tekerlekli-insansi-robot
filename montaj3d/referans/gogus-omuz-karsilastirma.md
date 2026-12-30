# Montaj 13 · Göğüs ve omuz: kayıt ile CAD karşılaştırması

28.12.2026. `kabuk-gogus-omuz.md`'deki ölçüler CAD ağından yeniden okundu. Araçlar (`sinama/blok11-arac/`): `olc.py` (kutu, delik, vida), `yol-olc.mjs` (yollar), `ek-olc.mjs` (yanlış yan ve duruş, esneme, alyan, yarık), `halka-olc.py` (halka payı), `yerinde-olc.py` (yerinde iç içe geçme). Bölümün kullandığı her sayı üretimde `src/bolumler/gogus-veri.js` ile bir daha ölçülür; tutmazsa üretim durur.
**Yalnız model ölçüldü.** Hiçbir bant basılmadı, gerçek parçayla hiçbir şey denenmedi. İşaretler: **[C]** CAD · **[Ö]** öneri · **[T]** tahmini ya da temsilî.

## 1. Tutanlar

| Ne | Kayıt | CAD |
|---|---|---|
| Dört bandın, taşıyıcının, ekranın, çerçevenin kutusu | aynı | aynı |
| Vidalar | M5×18 iki, M3×6 göğüste 16 (sekizi çerçevede), omuzda 8, M6×18 iki, M4×12 dört | aynı, her biri kendi deliğinde |
| Isıl gömme | göğüs 9 + 6, çerçeve 8, omuz 4 + 2 | aynı |
| Düz itiş | girmez | girmez: dikiş hizasında yandan gelirken sağ 161, sol 137 mm kala dile çarpıyor |
| Göğsün yolu | sağ 16, sol 24 mm yukarıdan yandan, sonra aşağı | tutuyor: sağ 15, sol 20 mm'den başlayarak yan yol boş |
| İnişte önde sıkışma | 10 mm kala 6,8 mm | 6,76 mm; yanda 2,1; arkada 0 |
| Ekran | bantlardan sonra, arkadan vidalanır | tutuyor: cepte 5 mm pay var, bant en az 15 mm yukarıdan geliyor |
| Ekranın yönü | önden, yaklaşık 14° yukarıdan | tutuyor: 10–20° yukarıdan boş; düz önden 20–32 mm kala alt kenarı banda çarpıyor. Bölüm ekranı göğsün yatıklığı boyunca (15°) sürer |
| Yerinde iç içe geçme | yok | yok (16 parça çifti; bilerek 2 mm kaydırınca bulunuyor) |

## 2. Farklar

| # | Kayıtta | CAD'de | Bölümde ne yapıldı |
|---|---|---|---|
| 1 | Dikişlerde pay var, halkadan söz yok | **16 dikiş vidasının hepsinde** alttaki halka ile üstteki kenar arası **0,000 mm**; halkanın dışında 0,20–0,25 mm. Montaj 12'deki sıfır pay burada da var | Karar maddesine yazıldı (§ 4) |
| 2 | Rehber omuzu 16 mm yukarıdan getiriyor; kayıt 12 mm öneriyor | Kayıttaki ölçüm tutuyor: 16 mm'de rulman kapağının cıvatası da yolda; 12–15 mm'de yalnız kapak, o da son ≈ 5 mm'de | **14 mm** [Ö]. Yan duvar ≈ 5 mm dışa açılmalı; kapak son 6 mm'de yoldan çıkıyor |
| 3 | Ekran vidaları için gövdesi en az 170 mm, bilyalı uçlu 3 mm alyan | 170 mm sap **alttaki iki vidaya girmiyor**, bandın alt kenarına değiyor; 150 mm dördüne de giriyor. Ölçülen, vidayla aynı doğrultuda duran sap; bilyalı ucu eğik sokmak denenmedi | "Sapı 150 mm'yi geçmesin" yazıldı |
| 4 | Çerçeve önden oturur | Son 9–10 mm'de kulak banda giriyor: kenarı esnetmeden girmez | "Denenmedi, zorlama" sözü; karar maddesi |
| 5 | Fişler kasanın sol yanındaki girintiye takılır (`arayuz.py`, `GOGUS_EKRAN` "port": fotoğraftan **tahmin**) | Kasa **dolu kutu**: girinti modelde yok, üç yuvanın noktası kutunun içinde kalıyor | CAD'e dokunulmadı. Sayfa kasanın sol ucunu o tahmine göre açık çiziyor (dış ölçü aynı); üç yuva ve takılı fişler görünüyor, fişler kasaya girmiyor |

## 3. Kayıtta olmayan ya da varsayım olan

| Ne | Durum | Bölümde |
|---|---|---|
| Esneyerek takma (K55) | Karar geçici; göğsün deneme parçası hazır ama basılmadı, omuz ve çerçeve için yok | Her inişte "denenmedi, beyazlarsa dur"; çizimde bant esnemez, dilin içinden geçer gibi görünür |
| Göğüste önce arka ve yan, en son ön | Kayıtta yok | [Ö], bölümde "öneri" yazıyor |
| Ekranın üç yuvasının yeri, M4 yuvasının derinliği, ağırlığı | Ekran gelmedi | Temsilî; "ekran gelince ölç" |
| Fişler takılırken ekranın durduğu yer | Kayıtta yok | Cebin 100 mm önü [Ö]; HDMI'nin payı 193 mm |
| Kablo yarığından servo fişinin geçişi | 12 × 6 mm yarık, denenmedi | Geçmezse büyük delikten geçirip yarığa kaydır [Ö] |
| Sıkma değerleri | Kayıtta yok | "Başı dayanınca dur"; sayı yazılmadı |

## 4. Proje sorumlusunun kararı

1. **Deneme parçaları:** göğsünki ne zaman basılsın; omuzun yan duvarı ve çerçeve için de çizilsin mi.
2. **Halkalara pay:** montaj 12'deki kararla birlikte verilmeli, 16 delik daha var.
3. **Omuzun yüksekliği:** bölüm 14 mm diyor, rehber 16. Rehber düzeltilsin mi.
4. **Ekranın ilk açılışı:** çerçeve kapanmadan önce kısa bir enerji adımı konsun mu.
5. **Kablaj 15 bölünsün mü: kapandı, ders üç güne bölündü.** Alt uçlar etekten önce, ekran ucu bu bölümde, hub kapak kapanmadan bağlanıyor.
