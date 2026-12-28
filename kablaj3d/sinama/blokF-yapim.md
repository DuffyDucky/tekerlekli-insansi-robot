# Blok F tarayıcı raporu (ders 14 ve 15), 28.12

Aday: `sinama/blokF-aday/index.html`, md5 `15147c6e88a6ff838bc7839ec93efa5f`. Canlı `index.html` `a67d3a6bea890f499d4118c42e4f3541`, değişmedi.

## Koşulanlar (tek başsız Edge, hepsi bu md5 ile)
| Aşama | Ders | Boy | Sonuç |
|---|---|---|---|
| fare, goster, klavye, yarim | 14, 15 | 1280x720, 1254x627, 1870x861 | 0 kaldı |
| yarim-soz | 14, 15 | 1280x720 | 0 kaldı |
| cerceve, etiket, kirpik, ortu, gor4, alet-ekran | 14, 15 | 1280x720, 1254x627, 1366x650, 1870x861 | 0 kaldı |
| kare | 14, 15 | 1280x720, 1254x627 | olmayan 0 |
| harita | robot haritası | 1280x720 | 0 kaldı |
| goster, fare, yarim | 1–11 | 1280x720 | 0 kaldı |

Toplam 116 koşu, sorunlu ya da eksik 0, konsol hatası 0. Yeniden özet: `bash sinama/blokF-arac/ozet.sh`. Koşu günlükleri `sinama/blokF-arac/n-*.txt`, kare kolajları `sinama/blokF-arac/kolaj/`.
Tarayıcısız: mantık 44817 / 0, harita 2010 / 0. Tam bozma: 443 bozmanın 443'ü yakalandı, kaçan yok (`bash sinama/blokF-arac/bozma.sh ozet`).

## Bulunup düzeltilenler
1. Levhanın üstünde bekleyen servo fişleri, güç telleri ve sigortalar levhanın içinde kalıyordu: tutulacak uç görünmüyordu.
2. Y4 ve Y5 somunu, barası çizilmeyen sahnelerde havada duruyordu.
3. USB ölçümü (ders 14) ile ESP32 diyot araması (ders 15): ölçülecek fiş ölçü aletinin altındaydı. Her uca ayrı kadraj verildi.
4. Tünel, motor, ekran, hub ve pay adımlarında hedef ya da yazı üst çubuğun altındaydı. Ders 15'te bir etiket 1254x627'de tutulamıyordu.
5. Ders 15'te üç etiketin yazısı kenardan kesikti; ders 14'te H02 etiketinin yazısı 4 pikseldi.
6. TILT GND ve R− adları telin üstüne düşüyordu; hub anahtarının önünden kablo geçiyordu.

Bunları gözden kaçırmamak için yeni denetim: `sinama/blokF-arac/cerceve.cjs` (her işte tutma yeri, hedef ve yazılar panellerin ya da ölçü aletinin altında mı). İlk koşuda iki boyda 167 bulgu, son adayda dört boyda 0.

## Denenmeyenler
- Gerçek kart, kablo ve ölçü aletiyle hiçbir adım denenmedi.
- `canliya-alma` denemesi (canlı sayfadaki kayıtla geçiş) koşulmadı: aday canlıya alınırken yapılır.
- Ders 1–11 gerilemesi yalnız 1280x720'de.
- Elle basılan fare yerine tarayıcıya gönderilen fare olayları kullanıldı; dokunmatik ekran denenmedi.
