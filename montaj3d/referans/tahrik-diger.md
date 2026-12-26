# Montaj 4: öbür üç tahrik (ön sağ, arka sol, ön sol)
25.12.2026. Kayıttaki adımlar: B2a (braket), B2b (motor), B2 (kaplin, teker). Arka sağ 3. bölümde takıldı.
Güven: **K** kayıt (`rehber/veri/rehber-veri.json`) · **C** CAD (`tasarim/freecad/arayuz.py`, `taban_lib.py`, film ağı) · **S** satıcı / üretici çizimi · **H** hesap · **T** tahmin (parça gelince bak)

## Ne takılıyor
| Parça | Bu bölümde | Kaynak |
|---|---|---|
| L braket 1,5 mm | 3 | K |
| M4×16 + pul + naylon somun | 6 (+ 3 teker cıvatası, somunsuz) | K. Kayıttaki "çekiç somun" sözü bayat, liste naylon somun der |
| Motor JGB37-520 | 3 | K |
| M3×5 + pul | 12 | H (kayıt M3×6 der, dibe vurur: `src/duzeltme.js`) |
| Altıgen kaplin 12 mm | 3 | K |
| Omni teker Ø127 (Nexus 14075) | 2, ikisi önde | `maliyet.json`; kayıt hâlâ 4 lastik der (21.12 kararı sonra) |
| Lastik Ø125 × 58 | 1, arka sol | `maliyet.json` (toplam 2) |
| Omni göbek parçası (PETG baskı) | 2 | C (`arayuz.py` TABAN["omni"]) |
| M3 ısıl gömme somun | 6 (parçada hazır) | C |
| M3×35 + pul | 6 | C. **Satın alma listesinde YOK** (liste M3 ×6/×8/×10/×12/×20) |

## Yerler (CAD, mm)
Mil z: ön +185, arka −185; mil y 62,5. Braket dik yüzü x 171–172,5 (dış), flanşı içeride. M4 delikleri x ±153, z mil ±16. Teker ortası: lastik x 216 (CAD), omni x 207,25 (CAD); simülasyonda satıcı ölçülü mil yüzünden ikisi de 3,5 mm dışarıda.

## Yön: sol taraf sağın aynası DEĞİL
- Braket iki yanda aynı parça. Dik yüzü hep **dışta**, flanşı içeride (K, C).
- Motor aynalanamaz: mil gövde ortasından 7 mm kaçık ve braketin deliği yalnız mil **altta** iken göbeği alır. Bu yüzden motor sol yana 180° dönerek geçer: kablo yuvası sağda **öne**, solda **arkaya** bakar (H; `src/olcu.js` yonler).
- CAD'de ön sağ ve arka sol motor bunun tersi çizili (kutu z −/+). O duruş gerçekte takılamaz. CAD değişmedi, raporlandı.

## Omni (S: üretici çizimi 21.12; C)
Ø127, en 39,5; iki sıra × 11 makara (Ø19 × 18,5), sıralar yarım adım kayık; iki yan plakanın dış yüzleri arası 27,5; orta delik Ø30; Ø47,5 çemberde 6 delik Ø5, **3'ünde tekerin kendi cıvatası var, 3'ü boş**. 480 g.

**Göbek parçası:** motor tarafında Ø56 × 14,5 flanş, tekerin Ø30 deliğine giren Ø29,6 boru. İçinde 12,1 mm altıgen yuva: kaplini 25,5 mm sarar, sonunda 6 mm göğüs, ortası 4,5 delik. Teker yüzünde 3 pirinç gömme somun ve aralarında 3 cep (tekerin kendi cıvata başları için).

Montaj sırası: göbeği tekere geçir (cepler tekerin kendi cıvatalarına), dıştan 3 × M3×35 + pul elle, sonra alyanla. 35 = 0,5 pul + 27,5 teker + 7 somun içi (H).

## Bırakınca yerinde durur mu
| Parça | Robot yan yatarken | Çözüm |
|---|---|---|
| Braket | Durmaz (plaka dikey) | Bir el tutar, M4'ler girene kadar |
| M4 + somun | Elle takılınca durur | |
| Motor | Durmaz, **aşağı düşer** | Bir el alttan tutar, en az bir M3 tutana kadar |
| Kaplin | Mile oturur, durur | Set vidası düz yüze |
| Teker | Altıgenin üstünde durur (ağırlığı aşağı) | |
| Göbek, tekerin üstünde | Durur (yatık tezgâhta) | Teker ters çevrilirken elle tutulur |

## El ve alet sığar mı (H, `src/sigma.js`; her köşe ayrı hesaplanır, üretim denetler)
- M4 alyanı: motor takılmadan sığar, takılınca sığmaz (3 mm yer). Kural: **braket cıvataları motordan önce**.
- M3 alyanı: teker takılmadan sığar, takılınca sığmaz.
- Set vidası: teker takılmadan sığar.
- Teker cıvatası: lastikte alyanın **uzun** ucu (göbek derinde), omnide **kısa** uç da sığar.

## Robotu öbür yana yatırmak
Sağda iki teker takılı: lastik x 248,5'e, uzun ray x 135'e gelir. Rayın altına en az 113,5 mm gerekir; simülasyon 130 mm takoz kullanır. Direğin altına da uzun takoz. İki kişi.

## Lastik ve omni neden böyle
Arka iki lastik iter ve tutar. Ön iki omni yana kayabilir: robot dönerken ön teker sürtünmez. Omni arkaya takılırsa robot yokuşta yana kayar ve çekiş azalır (H; `planlama/d158/` omni kararı).

## Parça gelince bak
Göbek basılmadan önce kumpasla: omni orta deliği, delik çemberi, hangi üç delikte cıvata var, baş yüksekliği, plaka dış yüzleri arası (`arayuz.py` `olculecek`). Kaplinin set vidası çapı ve yeri. Braketin delik düzeni. Motor kablosunun boyu.
