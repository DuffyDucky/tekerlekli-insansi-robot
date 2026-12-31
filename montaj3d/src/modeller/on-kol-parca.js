// Ön kol modülünün parçaları: CAD ağları (sağ kol; sol kol x'te aynası, kol-parca.js ayna) ve elle çizilen küçükler (somun kümesi, kablo bağı, kablo tutamağı, tahta).
// Dört baskı parçasının orijini dirsek ekseninin noktası (dirsek-el-olcu.js O), eksenler CAD. MG996R ve hornlar boynun ve omzun ağlarından döndürülerek kullanılır.
import * as THREE from 'three';
import { V, mal, ag, kutu } from '../yardim.js';
import { cadKoy, baski, kabloAg } from './govde-parca.js';
import { somun, pul, civata } from './baglanti.js';
import { mg } from './boyun-parca.js';
import { O, OBEK, KABLO, M4 } from '../bolumler/dirsek-el-olcu.js';
const PI = Math.PI, G = () => new THREE.Group(), beyaz = () => mal('#f4f5f6', { roughness: 0.6 });
export const RENK = { fk: '#d2b48c', dc: '#54808c', fl: '#c98a3c', el: '#e2cba8' };
const parca = (kod, renk) => { const g = G(); cadKoy(g, kod, baski(renk), O); return g; };
export const onKol = () => parca('onFK', RENK.fk), catal = () => parca('onDC', RENK.dc), flans = () => parca('onFL', RENK.fl), el = () => parca('onEL', RENK.el);
/** MG996R: orijin milin dibi, mil +Y, gövdenin uzun yanı +Z. Eksenler boyun servosununki */
export const servo = () => mg('mg', 'mgMil', [0, 1331.6, 0], 'y');
/** Başının altında iki pulu olan cıvata (çatalın vidası) */
export function ikiPul(o, boy) { const c = civata(o, boy), p = pul(o); p.position.x = -o.pulH; c.grup.add(p); return c; }
/** Dirsek ucundaki dört kontra somun. hal(0): elde ya da masada küme (tabanı y = 0), hal(1): ceplerinde, ön kolun çerçevesinde. x: sağ kol 1, sol −1 */
export function somunlar(x) {
  const g = G(), k = G(), c = G(); [[-6, -5], [6, -5], [-5.5, 6], [6.5, 5.5]].forEach(([a, b], i) => { const n = somun(M4); n.rotation.set(0, i * 0.7, PI / 2); n.position.set(a, 0, b); k.add(n); });
  for (const p of OBEK.dv.p) { const n = somun(M4), z = V(0, 1, 0), ex = V(-x, 0, 0), y = z.clone().cross(ex); n.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ex, y, z)); n.position.set(x * (OBEK.dv.somun.x - O[0]), p[1] - O[1], p[2] - O[2]); c.add(n); }
  g.add(k, c); const hal = (h) => { k.visible = !h; c.visible = !!h; }; hal(0); return { grup: g, oynar: { hal } };
}
/** Kablo bağı. hal(0): masada düz, tabanı y = 0; hal(1): tırnağı ve iki kabloyu sarar, ön kolun çerçevesinde */
export function bag(x) {
  const g = G(), a = G(), b = G(), m = beyaz(); a.add(kutu(66, 1.1, 2.6, m, 6, 0.6, 0, 0.3), kutu(5, 3.4, 4.6, m, -28, 1.7, 0, 0.5));
  const l = [[170.6, -14.6], [170.6, -21.4], [176, -22.6], [182.6, -21.6], [183.4, -17.6], [182.4, -13.8], [176, -13.4]].map(([q, z]) => V(x * (q - O[0]), KABLO.tirnak[1] - O[1], z - O[2])), y = new THREE.CatmullRomCurve3(l, true, 'centripetal'); b.add(ag(new THREE.TubeGeometry(y, 60, 0.85, 8, true), m), kutu(3.4, 4, 4, m, x * (184.6 - O[0]), KABLO.tirnak[1] - O[1], -19 - O[2], 0.4));
  g.add(a, b); const hal = (h) => { a.visible = !h; b.visible = !!h; }; hal(0); return { grup: g, oynar: { hal } };
}
/** Kablonun tutulan parçası: eksen X, n: üst üste kaç şerit */
export function tutamak(n = 1) { const g = G(); for (let i = 0; i < n; i++) { const k = kabloAg([V(-9, 0, 0), V(-3, 0, 0), V(3, 0, 0), V(9, 0, 0)]); k.position.y = (i - (n - 1) / 2) * 1.7; g.add(k); } return g; }
/** Ön kolun altındaki tahta: tabanı y = 0 */
export const tahta = (h) => { const g = G(); g.add(kutu(75, h - 0.1, 56, mal('#d8b27a', { roughness: 0.75 }), 0, (h - 0.1) / 2, 0, 1.5)); return g; };
