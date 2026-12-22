import { THREE, V, PI, TEL, M, mal, zar, gYuzey, gTorna, Topla } from './ortak.js';
import { yap as makaronYap } from './makaron.js';
import { demet, kilif, AWG } from './tel-ucu.js';

export const bilgi = {
  kimlik: 'ek', ad: 'Lehimli ek', gorev: 'İki teli kalıcı birleştirir; makaron üstünü örter.', guven: 'yaygın düzen', kaynaklar: ['referans/yapilis.md § 3', 'https://www.motorobit.com/328-parca-renkli-makaron-seti'],
  notlar: ['Yan yana, üst üste bindirme yöntemi; lehimin biçimi genel uygulama bilgisi.'],
};
// Eksen Z, ortası 0. −Z yanı: motor teli (tel1), +Z yanı: uzatma (tel2).
// secenek: renk1, renk2, awg1, awg2, durum 'sarili' | 'lehimli', makaron null | 'bol' | 'dar', makaronRenk, makaronKay (bol makaronun eksen kayması), boy
export function yap(_T, _y, { renk1 = 'kirmizi', renk2 = 'kirmizi', awg1 = 24, awg2 = 22, durum = 'lehimli', makaron = null, makaronRenk = 'kirmizi', makaronKay = 0, boy = 18 } = {}) {
  const grup = new THREE.Group(), t = new Topla(), [d1, D1] = AWG[awg1], [d2, D2] = AWG[awg2], E = 5, k = 0.32;
  demet(t, -E - 0.6, E - 0.8, d1, 'kalay', { y: -k, tur: 1.6 }); demet(t, -E + 0.8, E + 0.6, d2, 'kalay', { y: k, tur: -1.6 });
  kilif(t, E, E + boy, D2, d2, renk2, { y: k * 0.6 }); const s = new Topla(); kilif(s, E, E + boy, D1, d1, renk1, { y: k * 0.6 }); for (const [m, l] of s.k) for (const g of l) t.e(g, m, 0, 0, 0, PI);
  if (durum === 'lehimli') {                                                                                // parlak, damarları belli lehim örtüsü
    const z = zar(9), f0 = z() * 6, g = gYuzey((a, u) => { const w = (u - 0.5) * 2, bz = w * (E - 0.35), zarf = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(w), 3.2)), 0.5), el = 1 + 0.26 * Math.abs(Math.cos(a)), dam = 0.013 * Math.sin(a * 9 + bz * 2.4) * zarf; return [(0.2 + 0.56 * zarf) * el + dam + 0.035 * Math.sin(bz * 1.3 + f0 + a) * zarf, bz]; }, 54, 44); t.e(g.rotateX(PI / 2), M.lehim());
  }
  t.bitir(grup, 'ek'); let daralt = () => {}, mk = null;
  if (makaron) { mk = makaronYap(null, null, { renk: makaronRenk, k: makaron === 'dar' ? 1 : 0, telR: Math.max(D1, D2) / 2, ek: E }); mk.grup.position.set(0, 0.1, makaron === 'dar' ? 0 : makaronKay); grup.add(mk.grup); daralt = mk.daralt; }
  return { grup, oynar: mk ? { makaron: mk.grup } : {}, daralt, uclar: { tel1: { konum: V(0, -k * 0.6, -E - boy), yon: V(0, 0, -1), tur: 'tel', cap: D1, renk: TEL[renk1] || renk1 }, tel2: { konum: V(0, k * 0.6, E + boy), yon: V(0, 0, 1), tur: 'tel', cap: D2, renk: TEL[renk2] || renk2 }, orta: { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'ek' } } };
}
