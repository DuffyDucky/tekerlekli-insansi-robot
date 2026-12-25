import { THREE, V, M, Topla } from './ortak.js';
import { kondGovde } from './dagitim-karti.js';
import { gHortum } from './blokB-ortak.js';

export const bilgi = {
  kimlik: 'kondansator-2200', ad: 'Kondansatör 2200 µF 16 V', gorev: 'Servolar birden çekince 6 V’un düşmesini yumuşatır.', guven: 'satıcı',
  kaynaklar: ['https://www.motorobit.com/2200uf-16v-electrolytic-capacitor-10x20mm', 'planlama/adim3/kablolar.json kondansatorler'], notlar: ['Yönlüdür: gri şeritli yandaki KISA bacak eksidir (−). Ters takılırsa ısınır, patlayabilir.', 'Satıcının fotoğrafı temsilî; gövde 10 × 20 mm addan, bacak boyu tahmin.'],
};
// Gövde X ekseninde, bacaklar −X'ten çıkar; + bacak −Z'de, − bacak (şerit) +Z'de. bacak 'duz' | 'bukuk' (karta yatık: −Y'ye kıvrık, 5,08 aralık)
export function yap(_T, _y, { bacak = 'duz' } = {}) {
  const grup = new THREE.Group(), t = new Topla(), uclar = {}, S = M.kalay(); kondGovde(t, 0, 0, 0);
  for (const [s, ad, b] of [[-1, '+', 24], [1, '-', 18]]) { if (bacak === 'bukuk') { const dip = ad === '+' ? -15 : -11; t.e(gHortum([V(-9.9, 0, s * 2.5), V(-11, -0.2, s * 2.5), V(-11.8, -1.4, s * 2.54), V(-11.9, -5.4, s * 2.54), V(-11.9, dip, s * 2.54)], 0.32, 16, 8), S); uclar[ad] = { konum: V(-11.9, dip, s * 2.54), yon: V(0, -1, 0), tur: 'bacak' }; } else { t.e(gHortum([V(-9.9, 0, s * 2.5), V(-10 - b / 2, 0, s * 2.5), V(-10 - b, 0, s * 2.5)], 0.32, 2, 10), S); uclar[ad] = { konum: V(-10 - b, 0, s * 2.5), yon: V(-1, 0, 0), tur: 'bacak' }; } }
  uclar.serit = { konum: V(0, 0, 5.03), yon: V(0, 0, -1), tur: 'bilgi' }; t.bitir(grup, 'kondansator-2200'); return { grup, uclar, oynar: {} };
}
