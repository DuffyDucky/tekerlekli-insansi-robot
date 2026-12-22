// Bütün gerçek görünümlü modeller; kimlikler sinama/sozlesme.json ile aynı. Yeni olanlar: esp32, tel-ucu, ek, makaron, isitabancasi.
import * as bts7960 from './bts7960.js'; import * as jgb37 from './jgb37.js'; import * as motorFisi from './motor-fisi.js'; import * as esp32 from './esp32.js'; import * as esp32Tasiyici from './esp32-tasiyici.js';
import * as xt60 from './xt60.js'; import * as jumperUcu from './jumper-ucu.js'; import * as telUcu from './tel-ucu.js'; import * as ek from './ek.js'; import * as makaron from './makaron.js';
import * as soyucu from './soyucu.js'; import * as tornavida from './tornavida.js'; import * as havya from './havya.js'; import * as isiTabancasi from './isitabancasi.js'; import * as multimetre from './multimetre.js'; import * as prob from './prob.js';
import * as salter from './salter.js'; import * as usbFisi from './usb-fisi.js'; import * as lehimteli from './lehimteli.js'; import * as kabloBagi from './kablo-bagi.js'; import * as kalem from './kalem.js';
// ikinci ders (sağ sürücü)
import * as bara from './bara.js'; import * as pabuc from './pabuc.js'; import * as pabucPensesi from './pabuc-pensesi.js'; import * as somunTakimi from './somun-takimi.js'; import * as anahtar8 from './anahtar8.js';
import * as arayuzKarti from './arayuz-karti.js'; import * as tel12 from './tel12.js'; import * as yEk from './y-ek.js'; import * as makaronKapak from './makaron-kapak.js'; import * as xl4016 from './xl4016.js';
export const MODELLER = Object.fromEntries([bts7960, jgb37, motorFisi, esp32, esp32Tasiyici, xt60, jumperUcu, telUcu, ek, makaron, soyucu, tornavida, havya, isiTabancasi, multimetre, prob, salter, usbFisi, lehimteli, kabloBagi, kalem,
  bara, pabuc, pabucPensesi, somunTakimi, anahtar8, arayuzKarti, tel12, yEk, makaronKapak, xl4016].map((m) => [m.bilgi.kimlik, m]));
