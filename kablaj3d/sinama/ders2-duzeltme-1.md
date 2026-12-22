# Ders 2 düzeltme turu 1: sonuç

22.12.2026, DERS ajanı. İş emri: `ders2-arac/duzeltme.md`. Kaynak: `acemi-ders2.md` (A), `teknik-ders2.md` (T).
Son yapı: `index.html` md5 `182e8ae1f98a6d60e060ae5ac3ae998c`. Önceki: `63412981fcb7f31f8e42a0eb46d31523`. Commit yok.
İkinci ders artık 57 adım, 125 iş (önce 56 / 100). Adım düzeni değiştiği için ders 2'nin kayıt sürümü 2 oldu; birinci dersinki aynı.

## Kritik (A)
**Tutulacak ölçü ucu ekranda yok: yapıldı, iki derste.** Önce denetim düzeltildi, eski yapıda KALDIĞI gösterildi (`ders2-arac/gor-once.txt`), sonra kusur giderildi.
- Nasıl: her işin başında sıradaki ucun tutma noktası pencerenin dışında, bir panelin ya da ölçü aletinin arkasındaysa uç görünür ve boş bir yere alınır; hedefi ve öbür ucu örtmez. Kamera uçarken uç kadrajda kalır. "İşe dön", pencere boyu değişince ve kayıttan dönünce de aynısı olur.
- Denetim: nokta pencerenin içinde ve üstündeki öge tuval değilse, ya da önünde opak bir alet varsa iş KALDI sayılır (`yardim-tarayici.js`, gerçek fare geçişi de bunu kullanır).

| Yapı | Ders 2, 1280×720 | Ders 2, 1870×861 | Ders 1, 1280×720 | Ders 1, 1870×861 |
| --- | --- | --- | --- | --- |
| Eski | 7 KALDI | 5 KALDI | 7 KALDI | 0 (20.–48. adımlar) |
| Son | 0 | 0 | 0 | 0 |

## Önemli, acemi raporu
| # | Bulgu | Sonuç |
| --- | --- | --- |
| 1 | Uç havadayken ekran 0 | Yapıldı: uç ele alınınca ya da havadayken ekran 1, yalnız iki uç da değince ölçer |
| 2 | R_IS sayısı bırakınca 1'e dönüyor | Yapıldı: sayı uç yeniden ele alınana kadar ekranda; kartta da yazıyor |
| 3 | `kapak-siyah` sorusu resimle çelişiyor | Yapıldı: soru fişi soruyor, kamera fişe yaklaşıyor |
| 4 | "Sağ başlık" ekranda solda | Yapıldı: "“SAĞ SÜR.” yazan başlıkta (ekranda soldaki)" |
| 5 | Hedef dolu ucun arkasında | Yapıldı: takılı teller solar; pin ölçümlerinde kamera yandan bakar |
| 6 | "Bara" açıklanmıyor | Yapıldı: `arti-bara` kartında tanım ve A = 12 V, Y = toprak; sözlükte de var |
| 7 | Kalın tel gövdeye batıyor | Yapıldı: tel taşınırken ön rayın, kartın ve öbür baranın üstünden geçer |
| 8 | Yaylı pul anahtarın altında | Yapıldı: pul işleri sürerken anahtar ortada yok, halka parçanın üstünde |
| 9 | Çekme adımlarında söz değişmiyor | Yapıldı: "Biri sağlam, 1/2. Şimdi öbür … çek." ve her telden sonra başarı sözü |
| 10 | Ölç aşaması uzun, sayısı belirsiz | Yapıldı: kartta "iş 3 / 11", aşama başında toplam dokunuş sayısı, kamerayı az uçuran sıra. "Biz ölçtük" ile kısaltma yapılmadı: iş emri sayaç ve sıra istiyordu, her tel ölçülsün |

## Önemli, teknik rapor
| # | Sonuç |
| --- | --- |
| Ö1 | Yapıldı: örnek 10 kΩ, 20k kademesi, ekranda 10.00. Söz iş emrindeki gibi; 1.00 = 1 kΩ, 1 kalırsa önce temas, sonra "direnç yok" diye bildir. Teyit sorusu sayıyı yazdırıyor, bitiş listesinde görünüyor. "ÖLÇÜLMEDİ" notu duruyor |
| Ö2 | Yapıldı: M+ ↔ M−, M+ ve M− ↔ B−, şase ↔ A2, M+, M−. Arıza taramasına yedi kısa eklendi, hepsi yakalanıyor. **B− ↔ şase ölçtürülmüyor**, aşağıda açık soru |
| Ö3 | Yapıldı: `olc-komsu` ve `olc-12v`de kırmızı B+'da durur, siyah gezer; "sayı görünüp ses çıkmıyorsa sorun değil" sözü eklendi |
| Ö4 | Yapıldı: 20 AWG gösterim, kayıtta 12 AWG, ikisi aynı vidaya girmez, damar kesme, önce tek telde birleştir |
| Ö5 | Yapıldı: çatal pabuç önerisi kalktı, "dur ve sor" geldi |
| Ö6 | Yapıldı: yazı ALT yüzde, ders 1'deki nota bak; GND ↔ B− öter, GND ↔ B+ ötmez |
| Ö7 | Yapıldı: EN sözü ve sözlük |
| Ö8 | Yapıldı: sarı pabuç 12-10 AWG; `pabuc.js` notu ve `ders2-yapim.md` de düzeldi |

## Küçükler, teknik rapor
1–9 ve 11–14, 16 yapıldı. 10: sıra değişmedi, yeni `dene-son` adımı kat son kez kapanmadan B+ ve B−'yi yeniden çektiriyor. 15: yalnız bitiş listesinde (EN ↔ 5V, EN ↔ GND).

## Küçükler, acemi raporu
| Bulgu | Sonuç |
| --- | --- |
| "Alttaki iki güç vidası" | Yapıldı: "Sağdaki iki vida" |
| IS teli neyi bekliyor | Yapıldı: "Direnç onaylanana kadar boşta kalacak" |
| Proje içi sözler | Kısmen: kart talimatlarından çıktı, "Neden?"de kaldı. `esle-on` ve `olc-is`te "kayıtta 12 AWG" ve "proje sorumlusu" bilerek duruyor (Ö4 ve Ö1 sözleri) |
| `pabuc-tak` "Neden?" güven sarsıyor | Yapıldı (Ö8 ile) |
| `katla` düğüm, dev kablo bağı | Yapıldı: demet tezgâhın üstünden kıvrılarak döner, bağ küçüldü |
| Etiket kartın altına giriyor | Yapıldı: kartın önünden geçer |
| İpucu kutusu örtüyor | Yapıldı: hedefi, mesajı ve kartı örtmeyen yer seçilir |
| Ölçü aleti direğin arkasında | Yapıldı: arayüz kartına bakarken alet direğin önünde |
| Kart yazıları baş aşağı | Yapıldı: "Doğru pin, ekranda turuncu etiketli olan" |
| Dönüş oku küçük | Yapıldı: üç büyük ok |
| Son ışık zor seçiliyor | Yapıldı: büyüdü, telin ve plakanın önünde çizilir |
| Kırmızı tel A1 yazısını örtüyor | **Yapılmadı:** yazı bara modelinin parçası, model dosyaları bu işin dışında; derste A1'e iş yok |
| 1280×720'de uç düğmelerin altında | Yapıldı (kritikle birlikte) |
| Bitiş kartı aşama çubuğunu örtüyor | Yapıldı: çubuk bitişte gizli |
| Ders 1 bitmeden ders 2 | Yapıldı: "Önce 1. ders: bu ders onun bıraktığı yerden başlar." Kilit yok |

## Sınamalar, hepsi son yapıda
| Sınama | Sonuç |
| --- | --- |
| mantik | 7209 denetim, 0 hata (ders 1: 1979, ders 2: 5230). 51 arızanın 51'i, 35 çiftin 35'i |
| bozma | 98 bozma + 1 temiz kopya, 0 sorun. 24'ü bu turun yeni kuralları için; ikisi önce kaçtı (R_IS ↔ L_IS arası, B−'nin yeniden çekilmesi), mantik'e kural eklendi |
| Görünürlük, her iş tek tek | ders 2: 125 iş, ders 1: 84 iş; 1280×720 ve 1870×861'de 0 KALDI. Aynı betik eski yapıda ölçüm adımlarında 6 KALDI veriyor |
| Görünürlük, akış içinde | iki ders, iki boy: 0 KALDI; hedef noktaları da hep görünür |
| Sanal geçiş | ders 2 57/57, ders 1 48/48, sayfa hatası 0 (1280×720) |
| Gerçek fare geçişi | iki ders, iki boy: hepsi sona vardı, kaçan tutuş 0. Ders 2 normal hızda, ders 1 iki kat hızlı. Ders 1'deki ters fiş "Fişi çevir" düğmesiyle çevrildi |
| Tel / CAD taraması | ders 2'nin 57 adımı ve ders 1'in 48 adımı: 105 adımın hepsi temiz |
| "İşe dön" ve yenileme | ekran dışına bilerek atılan uç `olc-motor`, `olc-sinyal` ve ders 1 `olc-kisa`da geri geliyor (bu deneme son yapıdan bir önceki yapıda koştu) |
| Yanlış hareket | 17 yanlışın 17'si nedeniyle reddedildi (iki deneme daha vardı, hedef o anda seçilebilir değildi) |
| Boşta çizim | 2 sn'de ≤ 6; beş istisna öncekiyle aynı: `gecir-on`, `gecir-on2`, `gecir-besleme`, `gecir-sinyal`, `son2` (24-145, yanıp sönen halka) |
| Eski kayıt | ders 1 kaydı aynen açılıyor. Ders 2'nin eski (sürüm 1) kaydı tanınmıyor, ders hatasız baştan başlıyor |

Gerçek fare geçişinin ilk koşusu bir kusur daha buldu: başka yerden dönen uç ekrana bir saniyede süzülüyor, o sırada tutulamıyordu (`olc-besleme` 3, `olc-motor` 4, `olc-sinyal` 7 ve 9). Artık görünmeyen yerden gelen uç hemen yerinde duruyor. Tablodaki sayılar bu düzeltmeden sonrasının.

## Gözle bakılan (1870×861, iş ortası ve sonu)
Ders 2'nin değişen adımları: `aku-uzak`, `kapak-siyah` sorusu, `katla`, `esle-on`, `gevset-mp`, `cikar-kirmizi`, `bur-kirmizi`, `tak-cift-kirmizi`, `dene-mp`, `soy-besleme` sorusu, `tak-arti`, `gecir-besleme`, `pabuc-tak`, `pabuc-bas`, `arti-bara`, `arti-somun`, `eksi-bara`, `dene-bara`, `olc-is` ve değer kutusu, `etiketle`, bütün `surucu-*`, `ust-in1`, `ust-gnd`, `ust-en`, bütün `olc-*`, `dene-son`, `fisler-geri`, `son2`, bitiş kartı, ders seçimi.
Uzun ölçüm adımlarında her dokunuşa değil, baş, orta ve son dokunuşlara bakıldı. Yalnız sözü değişen `ust-in2`, `ust-vcc`, `tak-cift-beyaz`, `dene-mm` ve `dene-besleme`nin karesine bakılmadı.

## Açık sorular (kayıtlar değiştirilmedi)
- **B− ↔ şase:** robotun gövdesi toprağa bağlanacak mı? Karar yok, ders ölçtürmüyor.
- **O-16:** uzatma 12 AWG kararı, aynı vidaya iki tel girdiğini düşünmüyor.
- **`pin-haritasi.md` D7:** "birleşik 500 Ω" varsayıyor. Kart 10 kΩ çıkarsa hesap değişir, ESP32 pinine ≈ 5 V gidebilir (T raporunun hesabı).
- **`maliyet.json`** sarı pabuç notu "alt sınırın altında" diyor; **`klemens_turleri.bts-guc`** hâlâ çatal pabuç öneriyor.

## Denenmeyenler ve zayıf yanlar
- Gerçek insan eli, ses, dokunmatik, gerçek parça ve ölçü aleti. Gerçek fare geçişi sayfaya gönderilen PointerEvent'lerdir.
- Görünürlük denetimi yalnız iki pencere boyunda koştu.
- Diyot okuması modelde yok: ekranda sayı görünebileceği yalnız sözle anlatılıyor.
- `olc-is`in son dokunuşunda iki uç yan yana pinlerde, ekranda üst üste görünüyor.
- `dene-son` ders sonuna iki çekme ekliyor; ders uzadı (100 → 125 iş).
