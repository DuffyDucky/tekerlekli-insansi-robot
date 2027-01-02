# Ders 17 “İlk enerji” için yazılımdan gerekenler (01.01.2027)

> **Yenisi şurada: [`yazilim-ihtiyaci.md`](yazilim-ihtiyaci.md)** (02.01.2027). Buradaki bütün şartlar orada da var, motor ve servo için yenileri eklendi. Bu sayfa, ders 17’nin ekranı adını söylediği için duruyor.

**Kime:** yazılım sorumlusuna. Bu sayfa tek başına okunabilir.
**Neden:** Ders 17’de robotun güç hattına ilk kez elektrik verilecek. Güç rölelerini (K1, K2) yalnız ESP32’nin yazılımı çektirebiliyor. Aşağıdaki iki iş bitmeden ders 6. işte durur; röle elle kapatılmaz.
**Durum:** ESP32 yazılımı 0.5.0 `main` dalında, `kod/esp32` klasöründe. Derlendi, **kartta hiç denenmedi**. Bilgisayardan çalışan küçük program **yok**.

| Ne gerekiyor | Kim için | Bitti sayılan |
|---|---|---|
| A. ESP32’ye 0.5.0’ın yüklenmesi ve masa denemesi | Kart robota elektrik almadan önce | § 1’deki on satırın hepsi tuttu, sonuç yazıldı |
| B. Windows’ta çalışan tek dosyalık deneme programı | Dersteki 7–13. işler | § 2’deki on bir şart sağlandı, masada denendi |

## 1. Kartın masa denemesi

Kart robottan ayrı, yalnız USB’den beslenir. Röle, motor sürücüsü, akü ve güç hattı **bağlı değildir**. Kaynak: `kod/esp32/OKU_BENI.md` § 7, 1. ve 2. madde; `planlama/adim3/pin-haritasi.md` § 7, T1.

| # | Yapılan | Beklenen |
|---|---|---|
| 1 | `esptool.py chip_id` | PSRAM yazmaz; revizyon v0.0 değil (T1) |
| 2 | 0.5.0 yüklenir, `{"k":"ping"}` | `surum` 0.5.0 · `pca9685` false · `guc` birakik · `acil` **true** (23 boşta) · `bara` false · `aku` null |
| 3 | `{"k":"arm"}` | `hata` acil_stop |
| 4 | Ölçü aletiyle 4, 19 ve 13 ↔ GND | Üçü de 0 V |
| 5 | PCA9685 takılır (VCC 3,3 V, V+ boş); 23 ↔ GND köprüsü; `arm` | `onsarj`, ≈ 0,5 s sonra `ariza`, neden `bara_yok`. 19 yaklaşık 0,5 s yüksek kalıp düşer; 4 hiç yükselmez |
| 6 | 5 ↔ GND köprüsü de takılır; `arm` | ≈ 0,6 s sonra `devrede`; 4 ve 13 yüksek kalır, 19 düşer |
| 7 | 5’in köprüsü çekilir | `ariza`, neden `bara_gitti`; 4 ve 13 düşer |
| 8 | Yeniden `devrede`; 23’ün köprüsü çekilir, sonra geri takılır | `ariza`, neden `acil_stop`; köprü geri gelince güç **kendiliğinden gelmez** |
| 9 | Yeniden `devrede`; 5 s hiçbir şey yazılmaz | `ariza`, neden `sessizlik` |
| 10 | `birak`; sonra `reset` | İkisinde de 4, 19, 13 düşük; `hazir` gelir, `guc` birakik |

4, 19 ve 13’e masada yalnız ölçü aleti ya da seri dirençli LED değer. 5 ve 8. satır ders için en önemlileridir: dersin 8. işi 5’in, 10. işi 8’in robottaki aynısıdır.

**Robot üstünde kalan deneme:** röle sürücülerinin açılışta, USB takılırken ve yüklemede hiç çekmemesi (pin haritası T2, a–e) masada görülmez. Ders 7. işte bobin gerilimini ölçtürür (en çok 0,12 V). Yükleme anındaki hâl derste **denenmez**; bu yüzden ders boyunca karta yeniden yazılım yüklenmez.

## 2. Bilgisayardaki deneme programı

Tek dosya, Windows’ta çift tıkla ya da tek komutla açılır. `ping`, `arm` ve `birak` **aynı programdan** gider: Windows’ta seri portu aynı anda tek program açabilir, ayrıca açık bir seri monitör varken program çalışmaz.

| # | Şart | Neden |
|---|---|---|
| 1 | Portu listeden seçtirir, 115200; açılışta `hazir` ya da `ping` cevabını bekler | Port açılınca kart yeniden başlayabilir |
| 2 | Port açılamazsa ya da cevap gelmezse **açıkça hata yazar**. Sahte bağlantıya düşmez | `kod/robot/seri.py`’deki `seri_sec` sahte seriye düşüyor; burada “çalışıyor” sanılır |
| 3 | `surum` 0.5.0 değilse `arm` düğmesi kapalı kalır | Eski yazılım röle pinlerini yanlış sürer |
| 4 | Ekranda beş alan sürekli ve Türkçe: güç durumu, mantar, bara, akü gerilimi, arıza nedeni. Yanında son cevabın kaç saniye önce geldiği | Kullanıcı derste bu beş alanı okuyacak |
| 5 | Saniyede bir `ping` atar; `odo` satırlarını göstermez | 5 s sessizlikte ESP32 gücü bırakır; `odo` saniyede on satır yazar |
| 6 | `arm` yalnız düğmeyle, her basışta **bir kez** gider. Kendiliğinden yeniden denemez | Ön şarj direnci her denemede ısınır; derste en çok iki deneme, arada 1 dakika |
| 7 | `arm`dan sonra `guc` olaylarını zamanıyla sırayla yazar (`onsarj`, `devrede` ya da `ariza` + neden) | 8 ve 9. işin sonucu budur |
| 8 | `birak` düğmesi büyük, her an basılabilir; klavyeden de tek tuş | |
| 9 | Pencere kapanınca ve program hata verince önce `birak` gider | `SeriBaglanti.kapat()` yalnız `dur` gönderiyor; güç 5 s açık kalıyor |
| 10 | 3 s cevap gelmezse kırmızı “bağlantı yok” yazar. **Güç kapandı demez** | Kapandığını yalnız ölçü aleti söyler |
| 11 | `sur`, `servo`, `jest` göndermez | Bu derste hiçbir şey dönmez |

`seri.py`’deki `SeriBaglanti` ve `port_ac` kullanılabilir; 2, 9 ve 10. şartlar onda yok.

## 3. Cevabını beklediğimiz sorular

1. **Akım telleri (IS) boşta.** Sürücülerin akım uçları bu derste ESP32’ye bağlı değil; kartın 32 ve 33 girişleri boş kalıyor. 0.5.0 bu hâlde yanlış `is_sol` ya da `is_sag` arızası verir mi? Masada, 32 ve 33 boşken 6. satır en az 1 dakika `devrede` tutularak görülebilir.
2. **Akü ölçeği.** `aku` alanı kalibre edilmedi. Derste akü ölçü aletiyle de ölçülecek; iki sayı arasında ne kadar fark kabul edilmeli? Cevap gelene kadar ders `aku` alanına göre karar **vermez**.
3. **USB yokken.** Ders bitince ESP32 yalnız robotun 5 V’undan beslenecek. Programsız açılışta gücün `birakik` kaldığı masada görüldü mü?

## 4. Derse verilecek sonuç

Üç satır yeter: yüklenen sürüm ve tarih · § 1’de tutmayan satır var mı · programın adı ve nasıl açıldığı. Bu üçü gelince ders 7. işten devam eder.
