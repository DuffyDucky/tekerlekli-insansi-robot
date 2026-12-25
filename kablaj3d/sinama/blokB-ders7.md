# Ders 7 · Elektronik katı: yapım raporu

24 Aralık 2026. Aday: `sinama/blokB-aday/d7.html` (yedi ders birlikte), md5 `81199aabe5ffd6267b9a9ad0402a29be`. Canlı `index.html` değişmedi (`ee1b8fd3…`). Commit yok.
Yeniden üretmek: `LALE_CIKTI=<windows yolu> node uret.mjs`. Doğrudan açmak: `#elektronik-kati`.

## Ne var
30 adım, 45 iş, 41 el hareketi (hedef ≤ 42). Kayıttaki 31 damardan 28'i takılır, 2'si bantlı ve etiketli bekler, 1'i yapılmaz.

| Aşama | Adım | Öğrencinin elinde kalan |
| --- | --- | --- |
| Tanış | 1 | USB etiketini taşıyıcının sağ ucuna yapıştır (iki uç, karar) |
| Besleme | 5 | 5 V telini karta tak, boş ucunu diyot kademesinde ölç (175 mV), sonra VIN'e tak; toprak |
| Sinyaller | 5 | sensör demeti VP'den, D13, D4, D19 sayarak; IS çiftine “IS · BEKLE” etiketi |
| PC817 | 5 | soyulmuş uç V1 ağzına, vida, D23; V2 → D5; G → ek GND |
| I2C | 4 | VCC (yanında V+), D21, D22 (iki pin atla), sensörde dört çapraz tel |
| Servo sinyali | 2 | K0–K3 sarı sıraya; K5–K8, K4 atlanır |
| Ölç | 5 | 3V3 nereye gidiyor, SDA uçtan uca, V1, V+ ayrı mı (ESP32 sökülü) |
| ESP32 | 3 | 5 V hangi delikte, iki duruştan doğrusunu tak, takılıyken 3V3 ile GND |

**Pin sayma:** taşıyıcıda ad yazmaz; öğrenci USB ucundan sayar, üstüne geldiği pinin sırası ve adı yanında çıkar. Her pin tek tek hedeftir, yanlış pinin kendi sözü vardır (507 yanlış denendi).
**Ölçüm modeli** (`kaliplar/kat-olcer.js`): ders 6'nın iki kart devresi + 28 tel + taşıyıcı köprüleri + servo kartı + PC817 jumper'ları. Ekran değeri ve “biz ölçtük” satırları buradan hesaplanır.
**Dünya** (`kaliplar/dunya-kat.js`): `DunyaTezgah`ın üstünde. İki ucundan takılan tel, dört telli demet, sırası ve adı çıkan pinler.
**Kayıt** (`uret-blokb.mjs`): telleri ve 130 ucu `kablolar.json` ile `yuzler.json`dan kurar, uyuşmazsa üretim durur.

## Kararlar
- Tek GND doğru sayılır; öbür GND'ye götürünce “çalışırdı ama bu pini … ayırdık” denir. Alt kat derslerinin 12 ESP32 pini burada boş kalır, sınama denetler.
- Eşi yapılan işleri “biz” yaptık: öbür uçlar, V2 ve G vidaları, IS uçlarının bandı.
- Ölçülmeyen hat kalmasın diye arayüz sinyalleri ve toprağı “biz ölçtük” satırlarına eklendi (TASARIM'da yoktu, arıza taraması gösterdi).
- V1 modülün ağzına çıplak uçla girer; öbür bütün uçlar dişi.
- Boş uç ölçülürken iğne dişi ucun yan penceresinden değer.

## Yaparken bulunup düzeltilen
| Kusur | Nasıl bulundu |
| --- | --- |
| USB etiketi servo kartının altındaydı; ölçü aleti +5V vidasını örtüyordu; sensör ve V+ üst çubuğa yakındı | kareye bakınca |
| “Bara” açıklaması ders 6'dan geliyor, burada yanlıştı | sözlüğe bakınca |
| Arayüz kartında yanlış pinin sözü genel kalmıştı; D5'e götürünce söz yoktu | `mantik-ders7` |
| Akü, sonar, röle, motor kilidi ve toprak telleri hiç ölçülmüyordu | `ariza.mjs` |
| 0,55 Ω ekranda “1” yazıyordu, “yol yok” ile aynı | `ariza.mjs` |
| Ters duran ESP32 “doğru” yapılsa sınama görmüyordu | `bozma.mjs` (bir kez kaçtı, sonra kapandı) |
| Üç ölçüm adımında yazılar pencerenin dışındaydı | `kirpik.cjs` |
| 5 V telini takarken 3V3 tuzağı üst çubuğun altında kalıyordu | uç eldeyken kareye bakınca |

## Sınamalar
Son aday `81199aab…`. Ondan önceki aday `608f6156…`; ikisinin arasında yalnız ders 7'nin iki besleme adımının (`vin-b`, `gnd-b`) kamerası ve yazısı değişti.

| Denetim | Sonuç | Nerede koştu |
| --- | --- | --- |
| `mantik` | 25186 denetim, 0 hata (ders 7: 3740) | son kaynak |
| `ariza` | ders 7'de 68 arıza: 25'ini öğrenci, 35'ini “biz ölçtük” yakalıyor, 8'i gerekçeli kaçıyor | son kaynak |
| `harita`, `kalip` | 817 / 0, 399 / 0 | son kaynak |
| `bozma` 281– (ders 7) | 48 bozmanın hepsi yakalandı | son kaynak |
| `bozma` 0–281 (ders 1–6, ortak) | hepsi yakalandı | bir önceki kaynak |
| `regres6` | ders 1–5: 0 fark; ders 6: yalnız istenen `kond`, `r2`, `r3` | bir önceki kaynak |
| Vitrinler | blok A 1038 / 0, blok B 2457 / 0, ders 2 133 / 0, sözleşme tamam | bir önceki kaynak (modellere dokunulmadı) |
| Gerçek fare, 1280×720 | 41 hareket, olmayan 0 | son aday |
| Klavye, 1280×720 | 45 iş, olmayan 0 | son aday |
| Acemi (yanlış yere bırakma), 1280×720 | 39 fırlatma, sorun 0 | son aday |
| `piksel` (tutulan şey görünüyor mu), 1280×720 | 45 tutma, 19 iğne, görünmeyen 0 | son aday |
| `kirpik`, `etiket`, `gor4`, `ortu`, `alet-ekran` | dört boyda 0 (1280×720, 1254×627, 1366×650, 1870×861) | son aday |
| `soz-halka`, 1280×720 | 507 söz, halkaya binen 0 | 0–6. adımlar son aday, kalanı `608f6156…` |
| Eski derslerin faresi (ders 1, 4, 5, 6) | 76, 92, 31, 43 hareket, takılan 0 | `608f6156…` |
| Konsol ve sayfa hatası | 0 | son aday |

Gözle bakılan: bütün işler 1280×720'de, altı sonuç paneli ve bitiş ekranı 1254×627'de, son değişen iki besleme adımı dört boyda.

## Bu ölçümlerin göremediği (derste ya da listede söyleniyor)
Demetlerin ortasındaki teller (39, 34, K1, K2, K6, K7): iki baş ölçülüyor, ortalar bitişteki listede. Sonar bölücüsünün ters direnci: ders 6'da ölçülüyor. V1'e 5 V'tan 10 kΩ çekme direnci: ses bölümü ötmez; ders “ayrı direnç takma” diyor.

## BG § 3.9 satırları (`ariza.mjs`, “BG 1–8”)
5 V → 3V3, V+ teli (A ve B), VCC yerine V+, VIN ile GND ters, V1 ile 5 V, D12: yakalanıyor. Bölücü ters: gerekçeyle kaçıyor (ders 6). ESP32'nin ters takılması arıza listesinde yok: ders duruşu seçtiriyor, takmadan önce 5 V'un deliği ölçülüyor.

## Zayıf yanlar, gözle bakılacaklar
- Gerçek kartla ve bir öğrencinin eliyle denenmedi.
- Karar adımlarında 8 saniye sonra ipucu halkası doğru seçeneğe döner; bekleyen öğrenci cevabı görür.
- Fare, klavye, acemi, `piksel` ve `soz-halka` yalnız 1280×720'de koştu.
- Eski derslerin faresinde ders 2 ve 3 bu görevde koşulmadı; onlar için `mantik` ve `regres6` var.

## Kayıtla çelişen (kayıt değişmedi)
- X01.12 (PC817 çıkış beslemesi → 3V3): gelen modülde bu uç yok, yapılmıyor. Bitiş kartında yazıyor.
- PC817 uçları kayıtta “konnektör”, modülde vidalı.
- BNO055'in pin sırası kayıtta “bilinmiyor”; derste tek belgeden, “gelen kartta oku” notuyla.
- Beşinci ek GND pini, PC817'nin ve sensörün yeri, USB etiketi, jumper'ların takılı kalması: bizim önerimiz, derste “öneri” deniyor.

## Araçlar
`sinama/blokB-arac/`: `regres6.mjs` (ders 1–6), `son-d7.sh` (son takımın sırası).
