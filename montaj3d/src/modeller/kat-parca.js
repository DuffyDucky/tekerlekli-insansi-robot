// Güç katının parçaları: panel, altıgen ve silindir başlı M5, M5 somun, bombe başlı vida, röle + soketi, üç küçük kart, sigorta kutusu, cetvel, kertikli takoz.
// Vidalı parçalarda +X dışa (alete) bakar, orijin başın altı. Ölçüler bolumler/guc-kati-olcu.js; "tahmin" yazanlar görünüm içindir.
import * as THREE from 'three';
import { mal, ag, kutu, torna, doku } from '../yardim.js';
import * as onSarj from 'kablaj3d/src/modeller/on-sarj-karti.js';
import * as acil from 'kablaj3d/src/modeller/acil-stop-dugumu.js';
import * as dagC from 'kablaj3d/src/modeller/dagitim-c-karti.js';
import * as sigKutu from 'kablaj3d/src/modeller/sigorta-kutusu.js';
import { M5 } from '../duzeltme-iskelet.js';
import { yaziMal } from './hazirlik-parca.js';
import { kart as gucKarti } from './alt-kat-parca.js';
import { PANEL, BURCLAR, TUTVIDA, M4LER, M5LER, ROLE, CETVEL, DIK, KART, SAP_BOY } from '../bolumler/guc-kati-olcu.js';
const PI = Math.PI, xe = (g) => g.rotateY(PI / 2), celik = () => mal('#b4bac0', { metalness: 0.55, roughness: 0.5 }), koyu = () => mal('#23262a', { roughness: 0.9 });
const alti = (af, T = THREE.Shape) => { const s = new T(), r = af / Math.sqrt(3); for (let i = 0; i < 6; i++) { const a = i * PI / 3; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; }, daire = (r, x = 0, y = 0) => new THREE.Path().absarc(x, y, r, 0, 2 * PI, true);
const cek = (s, x0, x1, pah = 0.15) => xe(new THREE.ExtrudeGeometry(s, { depth: x1 - x0 - 2 * pah, bevelEnabled: true, bevelThickness: pah, bevelSize: pah, bevelOffset: -pah, bevelSegments: 1, curveSegments: 24 }).translate(0, 0, x0 + pah));
const disli = (r, boy, adim) => ag(new THREE.CylinderGeometry(r, r, boy, 28).rotateZ(-PI / 2).translate(-boy / 2, 0, 0), new THREE.MeshStandardMaterial({ metalness: 0.5, roughness: 0.55, map: doku(4, boy, (c) => { c.fillStyle = '#a4aab0'; c.fillRect(0, 0, 4, boy); c.fillStyle = '#50555b'; for (let i = 0; i < boy / adim; i++) c.fillRect(0, i * adim, 4, adim * 0.42); }, 16) }));
/** Güç paneli: x, z robotun CAD'i, y = 0 alt yüz. Direk cebi önde, iki kablo yarığı */
export function panel() {
  const [z0, z1] = PANEL.z, X = PANEL.x, c = PANEL.cep, s = new THREE.Shape(), y = PANEL.yarik; for (const [i, [x, z]] of [[-X, z0], [X, z0], [X, z1], [c.x, z1], [c.x, c.z], [-c.x, c.z], [-c.x, z1], [-X, z1]].entries()) s[i ? 'lineTo' : 'moveTo'](x, -z); s.closePath();
  for (const q of [1, -1]) { const p = new THREE.Path(), a = q * y.x[0], b = q * y.x[1]; p.moveTo(a, -y.z[0]); p.lineTo(b, -y.z[0]); p.lineTo(b, -y.z[1]); p.lineTo(a, -y.z[1]); p.closePath(); s.holes.push(p); }
  for (const [l, r] of [[BURCLAR, 1.7], [TUTVIDA, 1.7], [M4LER, 2.2], [M5LER, 2.75]]) for (const q of l) s.holes.push(daire(r, q.x, -q.z));
  const g = new THREE.ExtrudeGeometry(s, { depth: PANEL.t, bevelEnabled: false, curveSegments: 18 }).rotateX(-PI / 2), uv = g.attributes.uv, po = g.attributes.position, no = g.attributes.normal; for (let i = 0; i < uv.count; i++) { if (Math.abs(no.getY(i)) > 0.5) uv.setXY(i, (po.getX(i) + X) / (2 * X), (po.getZ(i) - z0) / (z1 - z0)); else uv.setXY(i, 0.5, po.getY(i) / PANEL.t); }
  const w = 2 * X, d = z1 - z0, damar = new THREE.MeshStandardMaterial({ roughness: 0.72, map: doku(w, d, (k) => { k.fillStyle = '#d8b988'; k.fillRect(0, 0, w, d); for (let i = 0; i < 90; i++) { const q = (i * 37.7) % w; k.strokeStyle = `rgba(128,86,42,${0.05 + (i % 5) * 0.022})`; k.lineWidth = 0.4 + (i % 4) * 0.35; k.beginPath(); k.moveTo(q, 0); k.bezierCurveTo(q + 6, d / 3, q - 5, 2 * d / 3, q + 3, d); k.stroke(); } }, 3) }), kenar = new THREE.MeshStandardMaterial({ roughness: 0.8, map: doku(4, PANEL.t, (k) => { for (let i = 0; i < 5; i++) { k.fillStyle = i % 2 ? '#8d6a3d' : '#d9bd8f'; k.fillRect(0, i, 4, 1); } }, 12) });
  const a = new THREE.Mesh(g, [damar, kenar]); a.castShadow = a.receiveShadow = true; const r = new THREE.Group(); r.add(a); return r;
}
/** Bara saplaması: M5 altıgen başlı, boydan boya dişli */
export function altigenVida() { const g = new THREE.Group(); g.add(ag(cek(alti(M5.hexAF), 0, M5.hexH, 0.2), celik()), disli(M5.d / 2, SAP_BOY, M5.adim)); return g; }
export function somun5() { const s = alti(M5.hexAF), g = new THREE.Group(); s.holes.push(daire(M5.d / 2 + 0.08)); g.add(ag(cek(s, 0, M5.somunH, 0.2), celik())); return g; }
/** Bombe başlı (ISO 7380) */
export function bombe(o, boy) { const g = new THREE.Group(), R = o.basR, h = o.basH, r = o.alyan / Math.sqrt(3), n = [[0, 0], [R, 0], [R, 0.25]]; for (let i = 1; i <= 7; i++) { const a = i / 7, x = R - (R - r - 0.35) * a; n.push([x, 0.25 + (h - 0.25) * Math.sin(a * PI / 2)]); } n.push([r, h], [r, h - o.yuva], [0, h - o.yuva]); g.add(torna(n, celik(), 'x', 32), ag(xe(new THREE.ShapeGeometry(alti(o.alyan))).translate(h - o.yuva + 0.04, 0, 0), koyu()), disli(o.d / 2, boy, o.adim)); return g; }
/** ISO mini röle + soketi: zarf tahmin. Orijin zarfın ortası, taban y = 0. Tek kulağı arkada (−Z) */
export function role() {
  const g = new THREE.Group(), s = mal('#2b2e33', { roughness: 0.7 }), kz = ROLE.delik[1] - ROLE.z, d = ROLE.d / 2, k = new THREE.Shape(); k.moveTo(-9, -(kz + 6.5)); k.lineTo(9, -(kz + 6.5)); k.lineTo(9, d); k.lineTo(-9, d); k.closePath(); k.holes.push(daire(2.2, 0, -kz)); g.add(ag(new THREE.ExtrudeGeometry(k, { depth: ROLE.kulak, bevelEnabled: false, curveSegments: 24 }).rotateX(-PI / 2), s));
  const z0 = kz + 6.2, z1 = d, m = (z0 + z1) / 2, w = z1 - z0; g.add(kutu(ROLE.w, 17, w, s, 0, 8.5, m, 1), kutu(27, ROLE.h - 17, w - 2, mal('#17191c', { roughness: 0.5 }), 0, 17 + (ROLE.h - 17) / 2, m, 1.2));
  for (const [y, yz, e] of [[37, '12 V', 7], [28, '40 A', 7]]) { const p = ag(new THREE.PlaneGeometry(24, 9), yaziMal(24, 9, yz, { e, renk: '#eceff1' }), 0, y, m + w / 2 - 1 + 0.08); p.castShadow = false; g.add(p); } const u = ag(new THREE.PlaneGeometry(24, 12).rotateX(-PI / 2), yaziMal(24, 12, 'RÖLE', { e: 7, renk: '#eceff1' }), 0, ROLE.h + 0.08, m); u.castShadow = false; g.add(u); return g;
}
/** Dört kart. Ön şarj kartının arka sağ deliği panelde 5 mm önde: modeldeki delik kapatılır */
export function katKarti(k) {
  if (k === 'xl') return gucKarti('xl', KART.xl.etiket).grup; if (k === 'as') return acil.yap().grup; if (k === 'dc') return dagC.yap().grup;
  const g = onSarj.yap().grup, T = 1.6; g.add(ag(new THREE.CylinderGeometry(2.6, 2.6, T + 0.1, 24), mal('#b98a52', { roughness: 0.8 }), 32.5, KART.os.alt + T / 2, -22.5)); return g;
}
export const sigortaKutusu = () => sigKutu.yap(null, null, { sigortali: [] }).grup;
export function cetvel() {
  const { boy, en, t } = CETVEL, m = mal('#c9ced3', { metalness: 0.6, roughness: 0.4 }), u = new THREE.MeshStandardMaterial({ metalness: 0.45, roughness: 0.45, map: doku(boy, en, (c) => { c.fillStyle = '#cfd4d8'; c.fillRect(0, 0, boy, en); c.fillStyle = '#22262a'; for (let i = 0; i <= boy; i++) c.fillRect(i - 0.09, 0, 0.18, i % 10 ? (i % 5 ? 3 : 4.6) : 7); c.font = '700 6px "Segoe UI",sans-serif'; c.textAlign = 'center'; for (let i = 1; i < boy / 10; i++) c.fillText(String(i), i * 10, 13.5); }, 5) }), g = new THREE.Group(); g.add(kutu(boy, t, en, [m, m, u, m, m, m], 0, t / 2, 0)); return g;
}
/** Paneli dik tutan kertikli takoz çifti: orijin ikisinin ortası, taban y = 0, kertik z = 0 … PANEL.t */
export function kertikli() { const g = new THREE.Group(), m = mal('#c39a64', { roughness: 0.85 }), s = new THREE.Shape(), T = PANEL.t + 0.4; for (const [i, [z, y]] of [[-10, 0], [15, 0], [15, 18], [T - 0.2, 18], [T - 0.2, DIK.y], [-0.2, DIK.y], [-0.2, 18], [-10, 18]].entries()) s[i ? 'lineTo' : 'moveTo'](z, y); s.closePath(); for (const x of [-100, 100]) g.add(ag(new THREE.ExtrudeGeometry(s, { depth: 26, bevelEnabled: false }).rotateY(-PI / 2).translate(x + 13, 0, 0), m)); return g; }
export function latalar(l, h, d) { const g = new THREE.Group(); for (const [z, w] of l) g.add(kutu(w, h, d, mal('#c9a26b', { roughness: 0.8 }), 0, h / 2, z, 1.5)); return g; }
