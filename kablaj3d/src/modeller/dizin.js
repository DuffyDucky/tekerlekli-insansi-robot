// Bütün gerçek görünümlü modeller; kimlikler sinama/sozlesme.json ile aynı. Yeni olanlar: esp32, tel-ucu, ek, makaron, isitabancasi.
import * as bts7960 from './bts7960.js'; import * as jgb37 from './jgb37.js'; import * as motorFisi from './motor-fisi.js'; import * as esp32 from './esp32.js'; import * as esp32Tasiyici from './esp32-tasiyici.js';
import * as xt60 from './xt60.js'; import * as jumperUcu from './jumper-ucu.js'; import * as telUcu from './tel-ucu.js'; import * as ek from './ek.js'; import * as makaron from './makaron.js';
import * as soyucu from './soyucu.js'; import * as tornavida from './tornavida.js'; import * as havya from './havya.js'; import * as isiTabancasi from './isitabancasi.js'; import * as multimetre from './multimetre.js'; import * as prob from './prob.js';
import * as salter from './salter.js'; import * as usbFisi from './usb-fisi.js'; import * as lehimteli from './lehimteli.js'; import * as kabloBagi from './kablo-bagi.js'; import * as kalem from './kalem.js';
// ikinci ders (sağ sürücü)
import * as bara from './bara.js'; import * as pabuc from './pabuc.js'; import * as pabucPensesi from './pabuc-pensesi.js'; import * as somunTakimi from './somun-takimi.js'; import * as anahtar8 from './anahtar8.js';
import * as arayuzKarti from './arayuz-karti.js'; import * as tel12 from './tel12.js'; import * as yEk from './y-ek.js'; import * as makaronKapak from './makaron-kapak.js'; import * as xl4016 from './xl4016.js';
// blok A (sol sürücü, dönüştürücüler): referans/blokA-parcalar.md § 8
import * as klemens508 from './klemens-508.js'; import * as xl4016Yakin from './xl4016-yakin.js'; import * as sigortaYuvasi from './sigorta-yuvasi.js'; import * as miniSigorta from './mini-sigorta.js'; import * as pabucInce from './pabuc-ince.js';
import * as tel16 from './tel16.js'; import * as ek16 from './ek16.js'; import * as dagitimKarti from './dagitim-karti.js'; import * as sigortaKutusu from './sigorta-kutusu.js';
export const MODELLER = Object.fromEntries([bts7960, jgb37, motorFisi, esp32, esp32Tasiyici, xt60, jumperUcu, telUcu, ek, makaron, soyucu, tornavida, havya, isiTabancasi, multimetre, prob, salter, usbFisi, lehimteli, kabloBagi, kalem,
  bara, pabuc, pabucPensesi, somunTakimi, anahtar8, arayuzKarti, tel12, yEk, makaronKapak, xl4016].map((m) => [m.bilgi.kimlik, m]));
for (const m of [klemens508, xl4016Yakin, sigortaYuvasi, miniSigorta, pabucInce, tel16, ek16, dagitimKarti, sigortaKutusu]) MODELLER[m.bilgi.kimlik] = m;   // blok A
// blok B (tezgâh ayarı, kart yapımı, elektronik katı): sinama/blokB-model.md. dagitim-karti ve arayuz-karti { yapim: true } ile parça parça kurulur.
import * as tezgahKaynagi from './tezgah-kaynagi.js'; import * as kiskac from './kiskac.js'; import * as pc817 from './pc817-modulu.js'; import * as diyot from './diyot.js'; import * as bc337 from './bc337.js'; import * as direncM from './direnc.js'; import * as boyaM from './boya.js'; import * as parcaKutusu from './parca-kutusu.js';
import * as plaket from './plaket.js'; import * as baslik from './baslik.js'; import * as kond2200 from './kondansator-2200.js'; import * as baraTel from './bara-tel.js'; import * as lehimNoktasi from './lehim-noktasi.js'; import * as kartMengenesi from './kart-mengenesi.js'; import * as yanKeski from './yan-keski.js';
import * as kafaGiris from './kafa-giris-karti.js'; import * as acilStop from './acil-stop-dugumu.js'; import * as onSarj from './on-sarj-karti.js'; import * as dagitimC from './dagitim-c-karti.js'; import * as pca9685 from './pca9685.js'; import * as bno055 from './bno055.js'; import * as katPlakasi from './kat-plakasi.js';
for (const m of [tezgahKaynagi, kiskac, pc817, diyot, bc337, direncM, boyaM, parcaKutusu, plaket, baslik, kond2200, baraTel, lehimNoktasi, kartMengenesi, yanKeski, kafaGiris, acilStop, onSarj, dagitimC, pca9685, bno055, katPlakasi]) MODELLER[m.bilgi.kimlik] = m;
// blok C (ana hat, şarj, röle, acil stop): referans/blokC-gercekler.md
import { MODUL as gucParca } from './guc-parca.js'; Object.assign(MODELLER, gucParca);
// blok D (panel çıkışları, sonarlar): referans/blokD-gercekler.md
import { MODUL as blokDParca } from './blokD-parca.js'; Object.assign(MODELLER, blokDParca);
// blok F (boyun ve gövde, göğüs ve USB): referans/blokF-gercekler.md
import { MODUL as blokFParca } from './blokF-parca.js'; Object.assign(MODELLER, blokFParca);
// blok G (kollar): referans/blokG-gercekler.md
import { MODUL as blokGParca } from './blokG-parca.js'; Object.assign(MODELLER, blokGParca);
// blok H (ilk enerji): referans/blokH-taslak.md
import { MODUL as blokHParca } from './blokH-parca.js'; Object.assign(MODELLER, blokHParca);
