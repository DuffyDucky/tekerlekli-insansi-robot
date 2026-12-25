import { THREE, V, PI, mal, M, gPin, gBaslik, Topla, dizi } from './ortak.js';
import { klemensKur } from './klemens-508.js';
import { kondGovde } from './dagitim-karti.js';
import { kucukPertinaks, bantYazi, gHortum, gLehimAz } from './blokB-ortak.js';

export const bilgi = { kimlik: 'dagitim-c-karti', ad: 'Dağıtım kartı C (kafa)', gorev: 'Kafanın iki servosuna 6 V ve sinyal dağıtır. A kartının yarısıdır.', guven: 'tahmin', kaynaklar: ['kablaj/kaynak/yuzler.json (Dağıtım kartı C, öneri)', 'referans/blokB-gercekler.md § 2.2'], notlar: ['Hazır durur, bu derste yapılmaz. 36 × 30 mm ve yerleşim tahmin.', 'Çıkış sırası A ve B ile aynı: S, +, −.'] };
const T = 1.6, y0 = -5.8, U = y0 + T, A = 2.54;
export function yap() {
  const grup = new THREE.Group(), t = new Topla(), uclar = {}, oynar = {}, S = M.kalay(), bas = [], W = 38, D = 30, x = (i) => (i - 6.5) * A, z = (j) => (j - 5) * A;
  kucukPertinaks(t, 'dagC', W, D, 14, 11, { y: y0, T, ustYaz: (c) => { bantYazi(c, 'C · KAFA · 6 V', 23, 18.6, 22, 2.6, 2.1); [['PAN', 6], ['TILT', 10]].forEach(([s, i]) => bantYazi(c, s + '  S + −', x(i) + W / 2 + 1.6, 23.7, 10, 2.5, 1.7)); bantYazi(c, 'IN', x(4.4) + W / 2, z(0) + D / 2, 4, 2.6, 2.2); } });
  klemensKur(grup, uclar, oynar, { adlar: ['V+', 'GND'], yer: { x: -14.6, y: U, z: 2, ry: -PI / 2 } }); kondGovde(t, 7.6, U + 5.03, -5.2); for (const s of [-1, 1]) t.e(gHortum([V(-2.3, U + 5.03, -5.2 + s * 2.5), V(-3.6, U + 4.6, -5.2 + s * 2.5), V(-4.2, U + 3, -5.2 + s * 2.54), V(-4.3, y0 - 1.2, -5.2 + s * 2.54)], 0.32, 10, 7), S);
  [['pan', 6], ['tilt', 10]].forEach(([n, i], q) => { ['sinyal', 'V+', 'GND'].forEach((s, w) => { bas.push([x(i + w), U, z(10)]); uclar[`${n} ${s}`] = { konum: V(x(i + w), U + 2.5, z(10)), yon: V(0, -1, 0), tur: 'pin', yazi: `${n.toUpperCase()} ${['S', '+', '−'][w]}` }; }); bas.push([x(5.5 + q * 2 + 0.5), U, z(0)]); uclar[`${n} sinyal girişi`] = { konum: V(x(6 + q * 2), U + 2.5, z(0)), yon: V(0, -1, 0), tur: 'pin', yazi: n.toUpperCase() + ' IN' }; });
  t.e(gHortum([V(-10.6, U + 0.75, 0), V(-8, U + 0.75, 1), V(0, U + 0.75, 1.4), V(x(11.6), U + 0.75, 1.4)], 0.7, 16, 8), S).e(gHortum([V(-10.6, U + 0.75, 4.5), V(-8, U + 0.75, 5.4), V(0, U + 0.75, 5.8), V(x(12.6), U + 0.75, 5.8)], 0.7, 16, 8), S); for (const [a, b] of [[-14.6, -0.54], [-14.6, 4.54], [-4.3, -7.74], [-4.3, -2.66]]) t.e(gLehimAz(1, 1), M.lehim(), a, y0, b, PI);
  t.bitir(grup, 'dagitim-c-karti'); grup.add(dizi(gBaslik(), mal('#ecebe6', { roughness: 0.5 }), bas, 'baslik'), dizi(gPin(11.4), M.altin(), bas.map(([a, , b]) => [a, U - 3, b]), 'pin'), dizi(gLehimAz(0.9, 1), M.lehim(), bas.map(([a, , b]) => [a, y0, b, PI, 0, 0]), 'lehim')); return { grup, uclar, oynar, altY: y0 };
}
