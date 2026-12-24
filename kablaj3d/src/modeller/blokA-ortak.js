// Blok A modellerinin (ders 3 ve 4) ortak geometri araçları. Hepsi KAPALI yüzey verir (vitrin-blokA.mjs denetler).
import { THREE, V, PI, TEL, mal, M, bir, doku, yaz, gKutu, gTorna, gCek, boya, daire } from './ortak.js';

/** İndeksli düz ızgaradan geometri; f(i, j) → [x, y, z] */
function orgu(p, ix) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }
/** Yuvarlatılmış dikdörtgen kesitli "torna": P = [[a, b, r, y], ...] a: X yarı eni, b: Z yarı boyu. Aşağıdan dıştan yukarı; içi boş gövde için profil içeri dönüp ortada biter. a = b = 0: kapanış. */
export function gKalip(P, n = 4) {
  const p = [], ix = [], N = 4 * (n + 1), nokta = ([a, b, r, y], i, k) => { const t = (i + k / n) * PI / 2, u = Math.max(0, a - r), v = Math.max(0, b - r); return [(i < 2 ? u : -u) + Math.min(r, a) * Math.sin(t), y, (i === 0 || i === 3 ? v : -v) + Math.min(r, b) * Math.cos(t)]; };
  for (let s = 0; s < P.length - 1; s++) { const o = p.length / 3; for (const q of [P[s], P[s + 1]]) for (let i = 0; i < 4; i++) for (let k = 0; k <= n; k++) p.push(...nokta(q, i, k)); for (let j = 0; j < N; j++) { const a = o + j, b = o + (j + 1) % N; if (P[s][0] || P[s][1]) ix.push(a, b, a + N); if (P[s + 1][0] || P[s + 1][1]) ix.push(a + N, b, b + N); } }
  return orgu(p, ix);
}
/** Kapalı boru (iki ucu tapalı). yaz(noktalar) ile yeniden biçimlenir. */
export function gHortum(noktalar, r, seg = 24, n = 10) {
  const g = new THREE.BufferGeometry(), S = (seg + 1) * n, p = new Float32Array((S + 2) * 3), ix = []; g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  for (let i = 0; i < seg; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); } for (let j = 0; j < n; j++) { const k = (j + 1) % n; ix.push(S, j, k, S + 1, seg * n + k, seg * n + j); } g.setIndex(ix);
  g.userData.yaz = (l) => { const c = l.getPoint ? l : new THREE.CatmullRomCurve3(l), f = c.computeFrenetFrames(seg, false); for (let i = 0; i <= seg; i++) { const o = c.getPointAt(i / seg); for (let j = 0; j < n; j++) { const t = j / n * 2 * PI, a = Math.cos(t) * r, b = Math.sin(t) * r, N = f.normals[i], B = f.binormals[i], q = (i * n + j) * 3; p[q] = o.x + a * N.x + b * B.x; p[q + 1] = o.y + a * N.y + b * B.y; p[q + 2] = o.z + a * N.z + b * B.z; } if (i === 0 || i === seg) o.toArray(p, (S + (i ? 1 : 0)) * 3); } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); };
  g.userData.yaz(noktalar); return g;
}
/** Burulmuş ince tel demeti, Z ekseninde a → b, iki ucu kapalı. */
export function gDemet(a, b, r, tel = 19, adim = 9) {
  const n = tel * 4, m = 10, L = b - a, p = [], ix = []; for (let i = 0; i <= m; i++) for (let j = 0; j < n; j++) { const g = j / n * 2 * PI, u = i / m, q = r * (0.9 + 0.12 * Math.abs(Math.cos((g - u * L / (r * adim) * 2) * tel / 2))) * (i === 0 ? 0.93 : 1); p.push(Math.sin(g) * q, Math.cos(g) * q, a + (i === 0 ? 0 : u * L)); }
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const x = i * n + j, y = i * n + (j + 1) % n; ix.push(x, x + n, y, y, x + n, y + n); } const s = p.length / 3; for (const [z, o, t] of [[a, 0, 0], [b, m * n, 1]]) { const c = p.length / 3; p.push(0, 0, z); for (let j = 0; j < n; j++) { const k = (j + 1) % n; t ? ix.push(c, o + k, o + j) : ix.push(c, o + j, o + k); } } return orgu(p, ix);
}
/** Kutu biçimli parametrik katı: f(u, v, w) → [x, y, z], u v w ∈ 0..1. Kalın sac geçişleri için. */
export function gKati(f, m = 6, n = 8) {
  const p = [], ix = [], yuz = (a, b, F, ters) => { const o = p.length / 3; for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) p.push(...F(i / a, j / b)); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const q = o + i * (b + 1) + j, r = q + b + 1; ters ? ix.push(q, q + 1, r, r, q + 1, r + 1) : ix.push(q, r, q + 1, q + 1, r, r + 1); } };
  yuz(m, n, (u, v) => f(u, v, 0), false); yuz(m, n, (u, v) => f(u, v, 1), true); yuz(m, 1, (u, w) => f(u, 0, w), true); yuz(m, 1, (u, w) => f(u, 1, w), false); yuz(n, 1, (v, w) => f(0, v, w), false); yuz(n, 1, (v, w) => f(1, v, w), true); return orgu(p, ix);
}
/** Yıldız başlı vida başı, altı kapalı; taban y = 0 */
export function yildizBas(t, r, h, x, y, z, rx = 0, don = 0.4) {
  const q = new THREE.Matrix4().makeRotationX(rx), m = M.renkli(); const ek = (g) => t.e(g.applyMatrix4(q), m, x, y, z);
  ek(boya(gTorna([[0, 0], [r, 0], [r, h * 0.35], [r * 0.93, h * 0.62], [r * 0.75, h * 0.85], [r * 0.45, h * 0.97], [0, h]], 'y', 24, { kes: 50 }), '#ffffff')); for (const a of [0, PI / 2]) ek(boya(gKutu(r * 1.12, 0.3, r * 0.25).rotateY(don + a).translate(0, h * 0.985 - 0.14, 0), '#1c1f22'));
}
export const gLehimK = (r, h, n = 12) => gTorna([[0, 0], [r, 0], [r * 0.97, h * 0.14], [r * 0.84, h * 0.42], [r * 0.6, h * 0.7], [r * 0.42, h * 0.86], [r * 0.4, h], [0, h * 1.03]], 'y', n, { kes: 55 });
/** Yapıştırma etiket: ince yaprak (yalnız ön yüz). Yazı düzlemi XY, ön yüz +Z. Açık kenarı bilerek vardır: userData.yaprak */
export function etiket(yazi, w, h, e, o = {}) {
  const m = bir('blokA-etiket' + JSON.stringify([yazi, w, h, e, o]), () => new THREE.MeshStandardMaterial({ roughness: 0.62, map: doku(w, h, (c) => { c.fillStyle = o.zemin || '#fbfaf4'; c.fillRect(0, 0, w, h); if (o.serit) { c.fillStyle = o.serit; c.fillRect(0, 0, w, h * 0.16); c.fillRect(0, h * 0.84, w, h * 0.16); } yaz(c, yazi, w / 2, h * 0.54, e, { renk: o.renk || '#16181a', kalin: 700, dar: o.dar || 1 }); }, o.px || 26) }));
  const a = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); a.name = 'etiket'; a.receiveShadow = true; a.userData.yaprak = true; return a;
}
/** Alt grubun yerel uç tanımını üst gruba taşır */
export function ucTasi(k, u) { k.updateMatrix(); const o = { ...u }; for (const a of ['konum', 'ic', 'tepe']) if (u[a]) o[a] = u[a].clone().applyMatrix4(k.matrix); for (const a of ['yon', 'tel']) if (u[a]) o[a] = u[a].clone().transformDirection(k.matrix); return o; }
/** 16 / 18 AWG: [demet çapı, dış çap] */
export const TEL_ORTA = { 16: [1.5, 3], 18: [1.15, 2.3] };
/** Kılıf: Z a → b; a ucu kesik ve içi boş görünür, b ucu kapalı */
export const gKilif = (a, b, dis, ic) => { const R = dis / 2, i = ic / 2 + 0.05; return gTorna([[0, a + 0.5], [i, a + 0.5], [i, a], [R - 0.06, a], [R, a + 0.07], [R, b], [0, b]], 'z', 24); };
/** Elde yapılan kartın pertinaks yüzü (70 x 50, 27 x 19 delik); ust: üst yüz mü */
export const DELIK = { A: 2.54, X: (i) => (i - 13) * 2.54, Z: (j) => (j - 9) * 2.54 };
export function pertinaks(c, r, ters = false) {
  const { X, Z } = DELIK; c.fillStyle = '#b05c26'; c.fillRect(0, 0, 70, 50); for (let i = 0; i < 1100; i++) { c.strokeStyle = r() > 0.5 ? 'rgba(255,200,150,.07)' : 'rgba(90,35,10,.07)'; c.lineWidth = 0.08 + r() * 0.15; const x = r() * 70, y = r() * 50, l = 1 + r() * 5, d = r() > 0.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (d ? l : 0), y + (d ? 0 : l)); c.stroke(); }
  for (let i = 0; i < 27; i++) for (let j = 0; j < 19; j++) { if ((i < 2 || i > 24) && (j < 2 || j > 16)) continue; const x = 35 + (ters ? -X(i) : X(i)); daire(c, x, Z(j) + 25, ters ? 1 : 0.62, ters ? '#d9a08c' : '#c97d45'); daire(c, x, Z(j) + 25, 0.5, '#2a1206'); }
}
