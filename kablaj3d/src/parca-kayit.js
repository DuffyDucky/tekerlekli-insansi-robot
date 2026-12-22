// Bütün parça modellerinin TEK kayıt yeri. Modeli değiştirmek: modeller/<kimlik>.js dosyasını düzelt ya da burada başka dosyaya bağla; motor kodu değişmez.
// Sözleşme: yardim.js başındaki açıklama. secenek: bu simülasyonun istediği kurulum.
import { MODELLER } from './modeller/dizin.js';
const SECENEK = {
  'esp32-tasiyici': { direncli: true },            // 1 kΩ yalnız taşıyıcıda (kayıt: pine yakın)
  'jumper-ucu': { direnc: false },
  isitabancasi: { olcek: 1, ara: 0 },               // gerçek boy
};
export const PARCALAR = Object.fromEntries(Object.entries(MODELLER).map(([k, m]) => [k, { bilgi: m.bilgi, yap: (T, y, s) => m.yap(T, y, { ...SECENEK[k], ...s }) }]));
