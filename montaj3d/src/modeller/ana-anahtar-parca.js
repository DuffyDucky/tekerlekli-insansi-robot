// Ana anahtar (ASW-A01): gövdesi, iki saplaması, kolu, geçici kutusu ve halkalı tel uçları. Gövde çapı ile boyu satıcıdan (etek-olcu.js SALTER); kolun biçimi, saplamaların aralığı ve somunlar temsilî.
// Anahtar: orijin deliğin ağzı (bandın dış yüzü), +Y dışa; saplamalar aşağı bakar, verev dizili: +x −z yanında GİRİŞ (1), karşısında ÇIKIŞ (2). Halkalı uç: orijin halkanın ortası, +X telden saplamaya, +Y saplamanın ekseni.
import * as THREE from 'three';
import { V, mal, ag, kutu, silindir, torna, doku } from '../yardim.js';
const PI = Math.PI, siyah = () => mal('#2c3035', { roughness: 0.6 }), koyu = () => mal('#1b1e21', { roughness: 0.7 }), celik = () => mal('#b9bec3', { metalness: 0.55, roughness: 0.4 }), pirinc = () => mal('#c9a24a', { metalness: 0.6, roughness: 0.35 });
const halka = (r1, r0, h, m) => { const s = new THREE.Shape().absarc(0, 0, r1, 0, 2 * PI, false); s.holes.push(new THREE.Path().absarc(0, 0, r0, 0, 2 * PI, true)); return ag(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 28 }).rotateX(-PI / 2).translate(0, -h / 2, 0), m); };
/** userData.somun: { 1, 2 } saplamaların somunu, tel bağlı değilken gizlenir */
export function anahtar({ plaka, govde, sap, kol, oy, kat }) {
  const g = new THREE.Group(), y0 = -plaka, y1 = y0 - govde.h, k = mal('#c4242b', { roughness: 0.4 }); g.add(silindir(govde.r, govde.r, govde.h - 8, siyah(), 0, (y0 + y1) / 2, 0, 'y', 56), silindir(govde.r - 2, govde.r - 2, govde.h, koyu(), 0, (y0 + y1) / 2, 0, 'y', 56));
  const kl = g.userData.kol = new THREE.Group(); /* dönen kol: 16. bölüm çevirir */ g.add(silindir(kol.r, kol.r, plaka + 6, koyu(), 0, 3 - plaka / 2, 0, 'y', 40), kl); kl.add(torna([[0, 5], [kol.r, 5], [kol.r, 9], [kol.r - 1, 10.5], [0, 10.5]], k, 'y', 40), kutu(9, kol.h - 9, kol.r * 2 - 1.5, k, 0, 9 + (kol.h - 9) / 2, 0, 3), kutu(1.8, 0.3, 9, mal('#fbfbf7'), 0, kol.h + 0.1, 6));
  g.userData.somun = {}; for (const [no, s] of [[1, -1], [2, 1]]) { const x = -s * sap.x, z = s * sap.z; g.add(silindir(sap.r, sap.r, sap.h, pirinc(), x, y1 - sap.h / 2, z, 'y', 28)); for (let y = y1 - 3; y > y1 - sap.h + 1; y -= 2) g.add(silindir(sap.r + 0.15, sap.r + 0.15, 0.7, celik(), x, y, z, 'y', 28)); const n = silindir(8.6, 8.6, 6, celik(), x, -oy - (no === 2 ? kat : 0) - 4.2, z, 'y', 6); g.userData.somun[no] = n; g.add(n); }
  return g;
}
/** Geçici kutu (kablaj ders 8): önü açık çizili ki içi görünsün; gerçekte vidalı yalıtkan kapağı var. Orijin tabanın ortası */
export function anahtarKutusu({ h, en }) { const g = new THREE.Group(), s = mal('#8f979e', { roughness: 0.55 }), t = 3, d = en - 8; g.add(kutu(en, t, d, s, 0, t / 2, 0, 1), kutu(en, t, d, s, 0, h - t / 2, 0, 1), kutu(t, h, d, s, -en / 2 + t / 2, h / 2, 0, 1), kutu(t, h, d, s, en / 2 - t / 2, h / 2, 0, 1), kutu(en, h, t, s, 0, h / 2, -d / 2 + t / 2, 1)); return g; }
/** Halkalı kablo pabucu, kılıfı ve etiketi. r: telin yarıçapı; kalın tel sarı, ince tel mavi kılıflı (kablaj ders 8) */
export function halkaUcu(ad, r) {
  const g = new THREE.Group(), ince = r < 1.5, k = ince ? '#2f6fb3' : '#d9b21c', m = mal('#c8242b', { roughness: 0.5 }), y = (d) => new THREE.MeshStandardMaterial({ roughness: 0.6, map: doku(15, 8, (c) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, 15, 8); c.fillStyle = '#1b1e21'; c.font = '700 6px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d, 7.5, 4.3); }, 24) });
  g.add(halka(9, 5.3, ince ? 0.9 : 1.4, celik()), kutu(6, ince ? 0.9 : 1.4, 6, celik(), -10.5, 0, 0), silindir(r + 1, r + 1, 11, mal(k, { roughness: 0.5 }), -18, 0, 0, 'x', 20), silindir(r, r, 14, m, -29, 0, 0, 'x', 16));
  for (const s of [1, -1]) { const p = ag(new THREE.PlaneGeometry(15, 8), y(ad), -31, 6.4, s * 0.3); if (s < 0) p.rotation.y = PI; g.add(p); } return g;
}
/** Telin orta çizgisi: bas, cik öbür ucu, ara yolun ortası, son halkanın ortası, yon halkanın saplamaya bakan yönü. Yol temsilî */
export const halkaYolu = (bas, cik, ara, son, yon) => new THREE.CatmullRomCurve3([bas, cik, ara, son.clone().addScaledVector(yon, -44), son.clone().addScaledVector(yon, -30)], false, 'centripetal');
