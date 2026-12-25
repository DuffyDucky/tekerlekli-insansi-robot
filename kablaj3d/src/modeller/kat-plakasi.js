import { THREE, V, PI, bir, mal, M, doku, zar, gCek, gTorna, yuvDelik, yol, Topla } from './ortak.js';

export const bilgi = {
  kimlik: 'kat-plakasi', ad: 'Elektronik katı', gorev: 'ESP32, arayüz kartı, servo sürücüsü, yön sensörü ve iki dağıtım kartı bunun üstünde durur.', guven: 'yaygın düzen',
  kaynaklar: ['tasarim/freecad/taban/dxf/elektronik-kati-on-5mm-kontrplak.dxf', 'tasarim/freecad/taban/taban_parcalar.py:171, 237'], notlar: ['270 × 226 × 5 mm huş kontrplak, lazer kesim; delikler CAD çiziminden.', 'PC817 modülünün CAD’de yeri yok: arayüz kartının yanı bizim önerimiz.'],
};
/** CAD kutusunun merkezi */
export const MERKEZ = [0, 177, 137.125];
/** Delikler: [x, z, yarıçap] CAD ekseninde (DXF y = −z) */
export const DELIKLER = [[-115, 40, 2.75], [-123, 57.5, 1.7], [-123, 102.5, 1.7], [-58, 57.5, 1.7], [-10, 54, 1.45], [-10, 66, 1.45], [-58, 102.5, 1.7], [-104.5, 182.5, 1.7], [-115, 230, 2.75], [-104.5, 227.5, 1.7], [-39.5, 182.5, 1.7], [-39.5, 227.5, 1.7], [10, 54, 1.45], [10, 66, 1.45], [47.5, 52.5, 1.7], [47.5, 97.5, 1.7], [55.05, 115.47, 1.45], [55.05, 134.53, 1.45], [115, 40, 2.75], [112.5, 52.5, 1.7], [112.5, 97.5, 1.7], [110.95, 115.47, 1.45], [110.95, 134.53, 1.45], [39.5, 182.5, 1.7], [39.5, 227.5, 1.7], [104.5, 182.5, 1.7], [104.5, 227.5, 1.7], [115, 230, 2.75]];
/** Kart yerleri: CAD kutularının x, z merkezi; y = 187,5 (8 mm burç üstü) */
export const YERLER = { arayuz: [-90.5, 80], 'dagitim-a': [72, 205], 'dagitim-b': [-72, 205], pca: [83, 125], bno: [0, 60], esp: [80, 75] };
// Merkez CAD kutusunun merkezi (0, 177, 137,1). burc: kart deliklerinde M3 × 8 naylon burçlar
export function yap(_T, _y, { burc = true } = {}) {
  const grup = new THREE.Group(), t = new Topla(), [, my, mz] = MERKEZ, s = new THREE.Shape(), z = (v) => -(v - mz);      // şekil ekseni: x, −z
  // dış çizgi: önde 10 mm köşe, arkada 2 mm; arka solda 1,5 mm basamak (DXF)
  s.moveTo(-125, z(250)); s.lineTo(125, z(250)); s.absarc(125, z(240), 10, -PI / 2, 0); s.lineTo(135, z(26.25)); s.absarc(133, z(26.25), 2, 0, PI / 2); s.lineTo(-60.75, z(24.25)); s.lineTo(-60.75, z(25.75)); s.lineTo(-134.94, z(25.75)); s.lineTo(-135, z(26.25)); s.lineTo(-135, z(240)); s.absarc(-125, z(240), 10, PI, 1.5 * PI);
  const y = new THREE.Path(), k = (x, a, b, c) => y.absarc(x, z(a), 5, b, c, true); y.moveTo(-55, z(150)); y.lineTo(55, z(150)); k(55, 155, PI / 2, 0); y.lineTo(60, z(170)); k(55, 170, 0, -PI / 2); y.lineTo(-55, z(175)); k(-55, 170, -PI / 2, -PI); y.lineTo(-60, z(155)); k(-55, 155, PI, PI / 2); s.holes.push(y); for (const [x, q, r] of DELIKLER) s.holes.push(yuvDelik(x, z(q), r));
  const ahsap = bir('katAhsap', () => { const d = doku(270, 226, (c) => { const r = zar(21); c.fillStyle = '#dcbf92'; c.fillRect(0, 0, 270, 226); for (let i = 0; i < 520; i++) { const y0 = r() * 226, a = r() * 270, L = 40 + r() * 190; c.strokeStyle = r() > 0.45 ? `rgba(150,105,60,${0.05 + r() * 0.12})` : `rgba(255,238,205,${0.08 + r() * 0.14})`; c.lineWidth = 0.25 + r() * 0.9; c.beginPath(); c.moveTo(a - L / 2, y0); c.bezierCurveTo(a - L / 6, y0 + (r() - 0.5) * 4, a + L / 6, y0 + (r() - 0.5) * 4, a + L / 2, y0 + (r() - 0.5) * 2); c.stroke(); } }, 6); d.repeat.set(1 / 270, 1 / 226); d.offset.set(0.5, 0.5); return new THREE.MeshStandardMaterial({ map: d, roughness: 0.72 }); });
  const g = gCek(s, 5, 0, 1, 8), n = g.toNonIndexed ? (g.index ? g.toNonIndexed() : g) : g, [a, b] = g.groups, par = (q) => { const o = new THREE.BufferGeometry(); for (const ad of ['position', 'normal', 'uv']) { const v = n.attributes[ad], w = v.itemSize; o.setAttribute(ad, new THREE.BufferAttribute(v.array.slice(q.start * w, (q.start + q.count) * w), w)); } return o.rotateX(-PI / 2).translate(0, -2.5, 0); };
  t.e(par(a), ahsap).e(par(b), mal('#8a5a34', { roughness: 0.85 }));       // lazer kenarı koyu
  if (burc) for (const [x, q, r] of DELIKLER) if (r < 2) t.e(gTorna([[r - 0.1, 0], [r - 0.1, 8], [2.7, 8], [2.7, 0], [r - 0.1, 0]].reverse(), 'y', 12), mal('#ecebe4', { roughness: 0.5 }), x, 2.5, q - mz); t.bitir(grup, 'kat-plakasi');
  const uclar = {}; for (const [ad, [x, q]] of Object.entries(YERLER)) uclar['yer:' + ad] = { konum: V(x, 187.5 - my, q - mz), yon: V(0, -1, 0), tur: 'yer' }; uclar.kesik = { konum: V(0, 2.5, 162.5 - mz), yon: V(0, -1, 0), tur: 'bilgi', yazi: 'Kablo geçidi' };
  return { grup, uclar, oynar: {} };
}
