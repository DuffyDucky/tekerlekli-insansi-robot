# Ders 2, düzeltme turu 2 (22.12.2026, Echo)

Kaynak: `sinama/ders2-denetim-2.md` (D) + Echo'nun piksel taraması (`gunluk.md` 23:11). Kurallar `duzeltme.md` ile aynı:
yalnız `kablaj3d/` değişir, commit yok, kayıtlar (`planlama/`, `kablaj/`, CAD) salt okunur, arka-sag.js'in içeriği değişmez, başka ajan yok.
Tur kısa kalsın: aşağıdakiler dışında iyileştirme yapma. Önce denetimi yaz ve ŞU ANKİ yapıda KALDIĞINI göster, sonra düzelt.

## A. Tutulacak uç, iğnesi ve değeceği yer gerçekten görünsün (D Ö5 + Echo)
- `basilir()` ve park yeri seçimi yalnız panel ve aletlere bakıyor; sahne parçalarının (gövde direği, üst kat, plaka) örtmesine bakmıyor. Yerinde bırakılmış uç da (ör. `bts:VCC`de duran siyah) kamera başka yere geçince örtülebiliyor.
- Kural: sıradaki uç için hem tutma noktası hem iğne ucu, `olc:prob:*` hedefinde de karşı ucun iğnesi, opak sahne parçasının arkasında ya da içinde olamaz. Olursa uç görünen boş yere alınır. Soluk çizilen parça engel sayılmaz.
- Bilinen yerler: olc-besleme 4, olc-yalitim 9 (1280×720), olc-sinyal 9 (1536×730), olc-yalitim 7 (1870×861), kadran-ses 2; iğnesi gömülü: olc-besleme 1, olc-komsu 8, olc-12v 9.
- Denetim: `ders2-arac/piksel.cjs` (nesne açık/gizli iki çizimin piksel farkı). Buna iğne ucunu ve karşı ucu ekle. Yanlış alarmlar ad ad istisna: katla 3 (kuyruk ucu), soyucu (kollar arası boşluk), tanis-esp. Üç boyda (1280×720, 1536×730, 1870×861), iki derste 0 kalmalı.
- Performans: ışın araması yalnız iş başında ve kamera durunca yapılsın, her karede değil.

## B. B çifti ile M çifti karışırsa yakalansın (D Ö1)
- `olc-besleme`: siyah uç B−'deyken yeni dokunuş: kırmızı ucu sürücünün GND pinine değdir, ÖTMELİ ("Kartta B− ile GND aynı yerdir. Ötmezse o vida B− değildir: elektrik verme, kartın ALT yüzündeki yazıyı yeniden oku.") Sonra Y2.
- Dikkat: bu ölçüm, ince GND teli Y barasına başka yoldan bağlıysa yanıltır. Bu dersteki durumda öyle mi, devre modelinde göster; "Neden?"deki "ileride yinelersen ince GND fişini çıkar" uyarısı bunu da kapsasın.
- mantik arıza taramasına üç karışma: kart kayıt sırasında (B+ B− M+ M−) ama teller ekrandaki yerlerde; iki çift yer değişmiş; yalnız B+ ile M+ yer değişmiş. İlk ikisi yakalanmalı. Üçüncü yakalanmıyorsa adım metni bunu saklamasın: bitiş listesine "B+ ile M+ karışmasını ölçüm yakalamaz, yazıyı ikinci kişi de okusun".
- `tak-arti`nin GÖRÜNEN satırı: "Yazı kartın ALT yüzünde, önce onu oku. Ekrandaki sıra seninkinden farklı olabilir." Ders 1'de not alındığını varsayan sözü kaldır.

## C. Yanlış güven veren sözler
- D Ö2: `SAYI` sözü yerine: "Sayı bir an görünüp 1'e dönerse sorun değil, kondansatör doluyordur. Sayı sabit kalıyorsa dur: kırmızı uç gerçekten söylenen vidada mı, bak. Oradaysa elektrik verme, sayıyı yaz ve sor." `olc-12v` ve `olc-komsu`nun görünen satırında da kısa hâli olsun (yalnız ses değil, ekran da). Bunun gerçek kartta denenmediği "Neden?"de yazsın.
- D Ö3: `olc-is` 6. iş: "1 ya da iki sayının toplamı (≈20 ya da ≈2) çıkarsa ayrıdırlar. 0.00 çıkarsa birleşiktir."

## D. Pinler (D Ö4 + küçük 8)
- `surucu-gnd/vcc/in1/in2/en`: ölçümdeki yan bakış (`K.olcPin`) ya da iki sırayı ayrı gösteren eşdeğeri; boş pin görünmeli, etiket kendi pinini göstermeli. `surucu-gnd` görünen satırına: "GND arka sırada, VCC tam önünde." (Önce modelde ve kayıtta doğrula; bakış yönüne göre söz de doğru olsun.)
- `ust-gnd/vcc/en`: etiket pinlerin önünü örtmesin.

## E. Küçükler: 1, 2, 4, 5, 6, 7 yapılacak
- 3 (ön raydaki vida): adım ekleme; bitiş listesine "robotta bak: ön raydaki bir vidayla da yinele".
- 5'teki 2,6 Ω: ders 1'deki sargı değerinden iki motorun paralel karşılığı olarak doğrula, uymuyorsa doğru sayıyı yaz.
- Görünen satırlar kısa kalsın: en çok iki cümle talimat, bir cümle bilgi.

## Sınamalar (son yapıda, hepsi)
mantik; bozma (yeni kuralların her birine en az bir bozma); piksel denetimi üç boy, iki ders; gor4 iki ders 1280×720 ve 1870×861; gerçek fare geçişi iki ders 1280×720, ders 2 ayrıca 1870×861; sanal geçiş; tel/CAD taraması; yanlış hareket; boşta çizim; sayfa hatası 0. Değişen adımların karelerine gözle bak.
Bağımsız dosya sınamalarını (mantik, bozma) tarayıcı koşularıyla aynı anda yürütebilirsin; tarayıcı tek (kilit), bellek < 2 GB ise bekle.
Kayıt sürümü: iş sayısı değiştiği için eski ders 2 kaydı hatasız ele alınmalı.
Rapor: `sinama/ders2-duzeltme-2.md` (kısa tablo: madde, sonuç, kanıt; denenmeyenler). `gunluk.md`ye başta ve sonda birer satır.
