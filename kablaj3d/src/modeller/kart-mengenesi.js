import { THREE, V, PI, mal, fiz, M, gKutu, gSil, gTorna, gCek, sekil, Topla } from './ortak.js';

export const bilgi = {
  kimlik: 'kart-mengenesi', ad: 'Kart mengenesi', gorev: 'Kartı köşelerinden tutar ve çevirir; iki elin havya ile lehim teline kalır.', guven: 'yaygın düzen',
  kaynaklar: ['referans/blokB-gercekler.md § 2.6, § 6 (alım listesinde yok)'], notlar: ['Alım listesinde yok; öneri. Üçüncü el ya da masaya bant da olur.', 'Ölçüler yaygın görünümden tahmin.'],
};
const YH = 58;
// Tabanı y = 0; kart ortası (0, 58, 0). en: tutulan kartın X boyu, derin: Z boyu. cevir(k): 0 üst yüz yukarı … 1 alt yüz yukarı (X ekseninde döner)
export function yap(_T, _y, { en = 70, derin = 50, yuz = 'ust' } = {}) {
  const grup = new THREE.Group(), t = new Topla(), koyu = mal('#2a2e33', { roughness: 0.55 }), kir = fiz('#c23a2e', { roughness: 0.4, clearcoat: 0.3 }), S = M.celik(), x0 = en / 2, bx = x0 + 17;
  t.e(gKutu(2 * bx + 26, 9, 74, 2.5, 2), koyu, 0, 5.5, 0); for (const x of [-bx, bx]) for (const z of [-29, 29]) t.e(gSil(6, 6.6, 1.6, 'y', 18), M.siyah(), x, 0.8, z); for (const z of [-14, 14]) t.e(gSil(3, 3, 2 * bx + 20, 'x', 16), S, 0, 12.6, z);
  for (const s of [-1, 1]) { t.e(gCek(sekil([[-19, 9], [19, 9], [19, 18], [8, 26], [8, YH + 4], [5, YH + 8], [-5, YH + 8], [-8, YH + 4], [-8, 26], [-19, 18]]), 8, 0.8, 1).rotateY(PI / 2).translate(-4, 0, 0), koyu, s * bx, 0, 0).e(gTorna([[0, 0], [6.2, 0], [6.2, 1.4], [0, 1.4]], 'x', 24), S, s * (bx + 4), YH, 0, 0, s < 0 ? PI : 0); }
  t.bitir(grup, 'kart-mengenesi');
  const d = new THREE.Group(), q = new Topla(); d.position.y = YH; const zu = derin / 2;
  for (const s of [-1, 1]) {
    q.e(gSil(3.4, 3.4, 24, 'x', 18), S, s * (bx + 1), 0, 0).e(gKutu(5, 11, derin + 6, 1, 1), kir, s * (x0 + 10.5), 0, 0);
    for (const z of [-1, 1]) { const f = sekil([[10, -4.6], [10, 4.6], [-0.4, 2.7], [-0.4, 0.86], [3.4, 0.86], [3.4, -0.86], [-0.4, -0.86], [-0.4, -2.7]].map(([a, b]) => [a - 3, b]).reverse()), g = gCek(f, 5.4, 0.2, 1).translate(0, 0, -2.7); if (s < 0) g.rotateY(PI); q.e(g, kir, s * x0, 0, z * (zu + 0.2)); }
  }
  // çevirme topuzu (+X)
  const kn = new THREE.Shape(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 2 * PI, r = 11 + 0.7 * Math.cos(a * 8); i ? kn.lineTo(Math.cos(a) * r, Math.sin(a) * r) : kn.moveTo(r, 0); } q.e(gCek(kn, 11, 1, 2).rotateY(PI / 2), koyu, bx + 12, 0, 0); q.bitir(d, 'tutucu'); grup.add(d);
  const cevir = (k) => { d.rotation.x = k * PI; }; cevir(yuz === 'alt' ? 1 : 0);
  return { grup, oynar: { tutucu: d }, cevir, /** kart modelini tutucuya koyar; altY: modelin kart altı (kart modelleri altY verir) */ kartKoy: (g, altY = -0.8) => { g.position.set(0, -(altY + 0.8), 0); g.rotation.set(0, 0, 0); d.add(g); return g; }, uclar: { kart: { konum: V(0, YH, 0), yon: V(0, -1, 0), tur: 'yer' }, topuz: { konum: V(bx + 23, YH, 0), yon: V(-1, 0, 0), tur: 'dugme' } } };
}
