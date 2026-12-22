# Ders 2 düzeltme turu 2: sonuç

23.12.2026. İşi DERS ajanı yaptı; raporu yazmadan kullanım sınırına takıldı, bu raporu Echo sınama çıktılarını okuyarak ve son yapıyı kendi deneyerek yazdı.
İş emri `ders2-arac/duzeltme-2.md`, kaynak `ders2-denetim-2.md`. Ajanın yapısı md5 `928dedef…`; Echo'nun iki düzeltmesinden sonra **son yapı `7ee66ee1…`**. Ders 2: 57 adım, 126 iş, kayıt sürümü 3.

| Madde | Sonuç |
| --- | --- |
| Ö5 + Echo: gizli ölçü ucu | Kapandı. Piksel denetimi (tutma noktası + iğne + karşı iğne) önceki yapıda ders 2'de 9 / 11 / 11, ders 1'de 0 / 1 / 0 yer buldu; yeni yapıda üç boyda 0. Beş istisna gözle bakılmış yanlış alarm (`katla` 3, `soy-besleme`, `soy-ek`, `soy-kirmizi`, `tanis-esp`) |
| Ö1: B / M çifti karışması | `olc-besleme`ye GND pini ↔ B− dokunuşu eklendi. Denenen 4 karışmanın 3'ü yakalanıyor. **Yalnız B+ ile M+ karışması yakalanmıyor**; bitiş listesinde ve "Neden?"de yazıyor: yazıyı ikinci kişi de okusun |
| Ö2: "sayı sorun değil" | Söz değişti: sayı kalıcıysa dur, elektrik verme. Görünen satırda da var. Gerçek kartta denenmediği yazıyor |
| Ö3: `olc-is` son dokunuş | "1 ya da toplam (≈20 ya da ≈2): ayrı; 0.00: birleşik" |
| Ö4: pinler | `surucu-*` yeni yan bakış, boş pin görünüyor; GND/VCC sırası yazıldı. `surucu-en` etiketi kartın altında kalıyordu, Echo pinin yanına aldı |
| Küçük 1, 2, 4, 5, 6, 7, 8 | Yapıldı. 5'teki 2,6 Ω hesap olarak yazıyor, ölçülmedi |
| Küçük 3 (ön ray) | Adım eklenmedi, bitiş listesinde |

## Echo'nun doğrularken bulduğu
**`surucu-vcc` 1280×720'de gerçek fareyle geçmiyordu (10'da 0).** Yeni yan bakışta VCC ile arkasındaki L_IS ekranda üst üste biniyor, doğru hareket "L_IS" diye reddediliyordu. Ajanın `f.cjs` koşusunda da vardı, ama betik olmayan işi sanal hareketle geçip "SONA VARDI" diyordu. Düzeltme `etkilesim.js`: üst üste binen pinlerde halkası imlece yakın olan seçilir. Şimdi beş `surucu-*` adımı 3/3; bilerek L_IS, R_IS, L_EN'e takınca hâlâ reddediyor. `f.cjs` artık "GERÇEK FAREYLE OLMAYAN" sayısını yazar.
Tel soyma (`soy-ek`) sınama 3 kat hızlıyken bazen takılıyor; eski yapıda da öyle, 1 ve 2 kat hızda 4/4. Sınamanın sınırı.

## Sınamalar
| Sınama | Yapı | Sonuç |
| --- | --- | --- |
| mantik | son (Echo) | 7246 denetim, 0 hata; 51 arızanın 51'i |
| bozma | son (Echo) | 119 + 1 temiz, 0 sorun |
| piksel (tutma + iğne), üç boy, iki ders | 928d (ajan); ders 2 1280×720 ve 1870×861 son yapıda (Echo) | 0 görünmeyen |
| tutma noktası, iki boy, iki ders | 928d (ajan); ders 2 1870×861 son yapıda (Echo) | 126 + 84 iş, 0 KALDI |
| gerçek fare, olmayan iş 0 | son (Echo) | ders 2: 1280×720 ve 1536×730, ders 1: 1280×720, baştan sona |
| sanal geçiş, tel/CAD (105 adım), yanlış hareket, eski kayıtlar | 928d (ajan) | temiz |
| boşta çizim | 928d (ajan + Echo) | 2 sn'de ≤ 6; istisna `gecir-*` ve `son2` (24–145) |
| değişen kareler | 928d + son (Echo, 1536×730) | gözle bakıldı |

## Denenmeyenler
Gerçek kart, ölçü aleti, ses, insan eli. Bu tur bağımsız denetçiden geçmedi; sonucu Echo denetledi. Denetim 1'deki açık kararlar (B− ↔ şase, O-16 12 AWG, D7 500 Ω, `maliyet.json`, `bts-guc`) duruyor.
