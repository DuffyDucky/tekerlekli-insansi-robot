// Omni teker (Nexus 14075: üretici çizimi 21.12.2026, planlama/d158) ve onu kapline bağlayan göbek parçası (CAD: tasarim/freecad/arayuz.py TABAN["omni"]).
// Yerel eksen: +X dışa (robottan uzağa), başlangıç tekerin ortası. Açılar +Y'den +Z'ye. Makaraların fıçı biçimi, yan sacların kesimi ve tekerin kendi cıvatalarının başı tahmin.
import * as THREE from 'three';
import { mal, ag } from '../yardim.js';
import { OMNI as O, GOBEK as G } from '../bolumler/obur-uc-olcu.js';
import { gomme } from './burc.js';
const PI = Math.PI, der = PI / 180, xe = (g) => g.rotateY(PI / 2), yer = (r, a) => [r * Math.cos(a * der), r * Math.sin(a * der)];   // (y, z)
const daire = (s, y, z, r) => s.holes.push(new THREE.Path().absarc(-z, y, r, 0, 2 * PI, true)), yuvarlak = (r) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, 2 * PI); return s; };
const cek = (s, x0, x1, pah = 0) => xe(new THREE.ExtrudeGeometry(s, { depth: x1 - x0 - 2 * pah, bevelEnabled: pah > 0, bevelThickness: pah, bevelSize: pah, bevelOffset: -pah, bevelSegments: 2, curveSegments: 32 }).translate(0, 0, x0 + pah));
const altigen = (af) => { const p = new THREE.Path(), r = af / Math.sqrt(3); for (let i = 0; i < 6; i++) { const a = -i * PI / 3; p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); return p; };
export function omni() {
  const g = new THREE.Group(), alu = mal('#c4c9cd', { metalness: 0.8, roughness: 0.38 }), koyu = mal('#26292c', { roughness: 0.75 }), celik = mal('#aeb4b9', { metalness: 0.9, roughness: 0.36 }), y = O.plaka / 2;
  for (const s of [-1, 1]) { const p = yuvarlak(O.govdeR); daire(p, 0, 0, O.orta / 2); for (let i = 0; i < 6; i++) daire(p, ...yer(O.daire / 2, O.kendi + i * 60), O.delik / 2); for (let i = 0; i < 6; i++) daire(p, ...yer(36, O.kendi + 30 + i * 60), 5.2); g.add(ag(cek(p, s > 0 ? y - 3 : -y, s > 0 ? y : -y + 3, 0.25), alu)); }
  const b = yuvarlak(29.5); daire(b, 0, 0, O.orta / 2); for (let i = 0; i < 6; i++) daire(b, ...yer(O.daire / 2, O.kendi + i * 60), O.delik / 2); g.add(ag(cek(b, -y + 3, y - 3), alu)); { const s = yuvarlak(43); daire(s, 0, 0, 29); g.add(ag(cek(s, -1.6, 1.6), alu)); }
  // makaralar: iki sıra, yarım adım kayık; ekseni teğet
  const n = O.makara, L = O.mBoy / 2, pr = []; for (let i = 0; i <= 10; i++) { const u = -L + i * O.mBoy / 10; pr.push(new THREE.Vector2(Math.sqrt((O.cap / 2) ** 2 - u * u) - O.mYer, u)); } const mg = new THREE.LatheGeometry([new THREE.Vector2(0.01, -L), ...pr, new THREE.Vector2(0.01, L)], 20), m = new THREE.InstancedMesh(mg, koyu, 2 * n), a = new THREE.InstancedMesh(new THREE.BoxGeometry(6.5, 13, 3), alu, 2 * n), M = new THREE.Matrix4(), R = new THREE.Matrix4(); let k = 0;
  for (const s of [0, 1]) for (let i = 0; i < n; i++) { const w = (i + s / 2) * 2 * PI / n, x = s ? O.sira : -O.sira; R.makeRotationX(w); m.setMatrixAt(k, M.copy(R).multiply(new THREE.Matrix4().makeTranslation(x, O.mYer, 0)).multiply(new THREE.Matrix4().makeRotationX(PI / 2))); a.setMatrixAt(k++, M.makeRotationX(w + PI / n).multiply(new THREE.Matrix4().makeTranslation(x * 0.95, 48, 0))); } for (const q of [m, a]) { q.castShadow = q.receiveShadow = true; q.computeBoundingSphere(); g.add(q); }
  // tekerin kendi üç cıvatası: iki yandan görünür
  for (let i = 0; i < 3; i++) { const [cy, cz] = yer(O.daire / 2, O.kendi + i * 120); for (const s of [-1, 1]) { g.add(ag(new THREE.CylinderGeometry(O.basR, O.basR, O.basH, 24).rotateZ(-PI / 2), celik, s * (y + O.basH / 2), cy, cz)); g.add(ag(new THREE.CylinderGeometry(2.1, 2.1, 0.2, 6).rotateZ(-PI / 2), koyu, s * (y + O.basH + 0.02), cy, cz)); } }
  return { grup: g };
}
/** Göbek parçası: motor yanında flanş, tekerin deliğine giren boru, içinde altıgen yuva. Başlangıç yine tekerin ortası */
export function gobek() {
  const g = new THREE.Group(), m = mal('#d98b3a', { roughness: 0.6 }), k = (s, l) => { for (const a of l) daire(s, ...yer(O.daire / 2, a), s.r); };
  const som = [0, 1, 2].map((i) => G.somun + i * 120), cep = [0, 1, 2].map((i) => O.kendi + i * 120);
  { const s = yuvarlak(G.flansR); s.holes.push(altigen(G.altigen)); s.r = 1.7; k(s, som); g.add(ag(cek(s, G.bas, G.yuz - G.cep, 0.3), m)); }
  { const s = yuvarlak(G.flansR); s.holes.push(altigen(G.altigen)); s.r = 2.3; k(s, som); s.r = G.cepR; k(s, cep); g.add(ag(cek(s, G.yuz - G.cep, G.yuz), m)); }
  { const s = yuvarlak(G.boruR); s.holes.push(altigen(G.altigen)); g.add(ag(cek(s, G.yuz, G.dip), m)); } { const s = yuvarlak(G.boruR); daire(s, 0, 0, G.civata / 2); g.add(ag(cek(s, G.dip, G.uc, 0.2), m)); }
  for (const a of som) { const q = gomme().grup, [y, z] = yer(O.daire / 2, a); q.rotation.y = PI; q.position.set(G.yuz + 0.05, y, z); g.add(q); }
  return { grup: g };
}
