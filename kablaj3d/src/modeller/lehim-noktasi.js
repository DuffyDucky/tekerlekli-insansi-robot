import { THREE, V, PI, mal, M, gTorna, gYuzey, gSil, Topla } from './ortak.js';
import { gKati } from './blokA-ortak.js';

export const bilgi = {
  kimlik: 'lehim-noktasi', ad: 'Lehim noktası', gorev: 'Bacağı bakır adaya bağlar. İyisi parlak küçük bir konidir.', guven: 'yaygın düzen',
  kaynaklar: ['referans/blokB-gercekler.md § 2.6'], notlar: ['iyi: parlak, bacağa tırmanır. soguk: mat, top gibi durur, adaya yapışmaz. kopru: iki adayı birleştirir, kısa devredir.'],
};
/** Dönel ama yamuk top: soğuk lehim */
const top = () => { const g = gYuzey((a, u) => { const f = u * PI, r = Math.sin(f) * (1.12 + 0.07 * Math.sin(3 * a + 1) + 0.05 * Math.sin(5 * a)); return [u === 0 || u === 1 ? 0 : r, 0.98 - 0.86 * Math.cos(f)]; }, 18, 10); return g; };
/** İki adayı örten lehim yastığı: X 0 … 2,54 */
const yastik = () => gKati((u, v, w) => { const x = -1 + u * 4.54, e = Math.sqrt(Math.max(0, 1 - Math.max(0, Math.abs(x - 1.27) - 1.27) ** 2)), b = 0.62 + 0.38 * Math.min(1, Math.abs(x - 1.27) / 1.1), z = (v * 2 - 1) * e * b, h = (0.95 - 0.28 * Math.exp(-((x - 1.27) ** 2) * 2.4)) * Math.sqrt(Math.max(0, 1 - (v * 2 - 1) ** 2)) * e; return [x, w * h, z]; }, 16, 7);
// Ada yüzeyi y = 0, lehim +Y'ye yükselir (kartın altına konurken X'te 180° çevir). tur: 'iyi' | 'soguk' | 'kopru' (komşu ada +X'te, 2,54) | 'yok'
export function yap(_T, _y, { tur = 'iyi', ada = true, bacak = true, erime = 1 } = {}) {
  const grup = new THREE.Group(), t = new Topla(), oynar = {}, bk = mal('#d9a08c', { metalness: 0.35, roughness: 0.42 });
  if (ada) for (const x of [0, 2.54]) t.e(gTorna([[0.5, 0.005], [1, 0.005], [1, 0.05], [0.5, 0.05], [0.5, 0.005]], 'y', 28), bk, x).e(gSil(0.5, 0.5, 0.02, 'y', 20), M.ic(), x, 0.012); if (bacak) for (const x of [0, 2.54]) t.e(gSil(0.3, 0.32, 2.2, 'y', 12), M.kalay(), x, 0.9); t.bitir(grup, 'lehim-noktasi');
  const parlak = M.lehim(), mat = mal('#8f9396', { metalness: 0.55, roughness: 0.72 }), iyi = () => gTorna([[0, 0], [0.98, 0], [0.9, 0.12], [0.68, 0.42], [0.5, 0.82], [0.4, 1.25], [0.34, 1.5], [0, 1.52]], 'y', 16, { kes: 62 });
  for (const [ad, f] of [['iyi', () => [[iyi(), parlak, 0]]], ['soguk', () => [[top(), mat, 0]]], ['kopru', () => [[yastik(), parlak, 0], [iyi(), parlak, 0], [iyi(), parlak, 2.54]]]]) { const g = new THREE.Group(), q = new Topla(); for (const [ge, m, x] of f()) q.e(ge, m, x); q.bitir(g, 'lehim:' + ad); g.visible = false; grup.add(g); oynar[ad] = g; }
  const durum = (ad) => { for (const k of ['iyi', 'soguk', 'kopru']) oynar[k].visible = k === ad; }, erit = (k) => { const s = Math.max(0.001, k); for (const g of Object.values(oynar)) g.scale.set(0.45 + 0.55 * s, s, 0.45 + 0.55 * s); }; durum(tur); erit(erime);
  return { grup, oynar, /** görünen lehimi değiştirir */ durum, /** 0 yok … 1 tam: lehim büyür */ erit, uclar: { ada: { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'ada' }, komsu: { konum: V(2.54, 0, 0), yon: V(0, -1, 0), tur: 'ada' }, tepe: { konum: V(0.9, 0.3, 0), yon: V(-0.7, -0.7, 0).normalize(), tur: 'lehim' } } };
}
