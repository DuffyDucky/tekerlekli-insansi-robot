// Kaynak: kablaj3d/src/modeller/ortak.js (22.12.2026 kopyası). Değişiklik yok.
// Gerçek görünümlü modellerin ortak araçları. Yalnız three. Birim mm.
// Modeller yap(THREE, yardim, secenek) imzasını korur ama ikinci değişkeni kullanmaz; araçlar buradan gelir.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE };

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const PI = Math.PI;
export const TEL = { kirmizi: '#c8242b', siyah: '#1a1a1a', sari: '#f0c419', yesil: '#2e9e4f', mavi: '#2461b8', beyaz: '#f0f0ec' };

// ---------------------------------------------------------------- bellek + malzeme
const havuz = new Map();
/** Aynı anahtar aynı nesne (doku, malzeme, ağır geometri iki kez üretilmesin). */
export const bir = (k, f) => { if (!havuz.has(k)) { const o = f(); if (o.isMaterial) o.userData.ortak = true; havuz.set(k, o); } return havuz.get(k); };   // ortak: motor solgunlaştırmak için kopyasını alır
export const mal = (renk, o = {}) => bir('s' + renk + JSON.stringify(o), () => new THREE.MeshStandardMaterial({ color: renk, roughness: 0.55, metalness: 0, ...o }));
export const fiz = (renk, o = {}) => bir('f' + renk + JSON.stringify(o), () => new THREE.MeshPhysicalMaterial({ color: renk, roughness: 0.45, metalness: 0, ...o }));
export const M = {
  kalay: () => mal('#c6cacd', { metalness: 1, roughness: 0.27 }),
  lehim: () => mal('#cdd1d4', { metalness: 1, roughness: 0.2 }),
  celik: () => mal('#c4c8cc', { metalness: 1, roughness: 0.3 }),
  altin: () => mal('#d9b24a', { metalness: 1, roughness: 0.26 }),
  bakir: () => mal('#c9744a', { metalness: 1, roughness: 0.32 }),
  siyah: () => mal('#17181a', { roughness: 0.62 }),
  cip: () => mal('#1b1c1e', { roughness: 0.72 }),
  ic: () => mal('#070808', { roughness: 1 }),
  renkli: () => mal('#ffffff', { metalness: 1, roughness: 0.3, vertexColors: true }),
};

// ---------------------------------------------------------------- doku
export const YAZI = 'Bahnschrift, "DIN Alternate", "Segoe UI", Arial, sans-serif';
export function doku(w, h, ciz, px = 20, o = {}) {
  const c = document.createElement('canvas'); c.width = Math.min(2048, Math.round(w * px)); c.height = Math.min(2048, Math.round(h * px));
  const x = c.getContext('2d'); x.scale(c.width / w, c.height / h); ciz(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = o.veri ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 16; t.canvas = c; t.olcek = [c.width / w, c.height / h]; return t;
}
/** Net yazı: e = harf boyu (em, mm). o: { hiza, don (rad), kalin, renk, font, dikey } */
export function yaz(c, s, x, y, e, o = {}) {
  c.save(); c.translate(x, y); if (o.don) c.rotate(o.don); c.scale(e / 100 * (o.dar || 1), e / 100);
  c.font = `${o.kalin ?? 500} 100px ${o.font || YAZI}`; c.textAlign = o.hiza || 'center'; c.textBaseline = o.taban || 'middle'; if (o.renk) c.fillStyle = o.renk; c.fillText(s, 0, 0); c.restore();
}
export const daire = (c, x, y, r, renk) => { c.fillStyle = renk; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
export const cizgi = (c, n, kal, renk, kapali) => { c.strokeStyle = renk; c.lineWidth = kal; c.beginPath(); n.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); if (kapali) c.closePath(); c.stroke(); };
/** Tekrarlanabilir rastgele sayı. */
export const zar = (t = 7) => () => { t = (t + 0x6d2b79f5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };

// ---------------------------------------------------------------- geometri
export const gKutu = (w, h, d, r = 0, s = 2) => (r ? new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.02, h / 2.02, d / 2.02)) : new THREE.BoxGeometry(w, h, d));
const cevir = (g, e) => { if (e === 'x') g.rotateZ(-PI / 2); if (e === 'z') g.rotateX(PI / 2); return g; };
/** rUst: + yönündeki uç yarıçapı. */
export const gSil = (rUst, rAlt, h, eksen = 'y', n = 32, acik = false) => cevir(new THREE.CylinderGeometry(rUst, rAlt, h, n, 1, acik), eksen);
/** Torna: P = [[r, h], ...] aşağıdan dıştan yukarı; keskin köşeler keskin kalır (kes derece). duz: köşeli kesit (n = 4 pin gibi). */
export function gTorna(P, eksen = 'y', n = 40, o = {}) {
  const kes = Math.cos((o.kes ?? 32) * PI / 180), N = [], p = [], q = [], u = [], ix = [];
  for (let i = 0; i < P.length - 1; i++) { const a = P[i + 1][0] - P[i][0], b = P[i + 1][1] - P[i][1], l = Math.hypot(a, b) || 1; N.push([b / l, -a / l]); }
  const ort = (a, b) => { if (!a || !b || a[0] * b[0] + a[1] * b[1] < kes) return null; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; };
  const f0 = o.don || 0;
  for (let i = 0; i < P.length - 1; i++) {
    const n0 = ort(N[i], N[i - 1]) || N[i], n1 = ort(N[i], N[i + 1]) || N[i], t = p.length / 3;
    for (let j = 0; j <= n; j++) {
      const a = f0 + j / n * 2 * PI, s = Math.sin(a), c = Math.cos(a);
      for (const [k, m] of [[P[i], n0], [P[i + 1], n1]]) { p.push(k[0] * s, k[1], k[0] * c); q.push(m[0] * s, m[1], m[0] * c); u.push(j / n, k[1]); }
    }
    for (let j = 0; j < n; j++) { const a = t + j * 2; if (P[i][0] > 1e-6) ix.push(a, a + 2, a + 1); if (P[i + 1][0] > 1e-6) ix.push(a + 1, a + 2, a + 3); }
  }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix);
  if (o.duz) { g = g.toNonIndexed(); g.computeVertexNormals(); }
  return cevir(g, eksen);
}
/** Şekli +Z'ye 0..d uzat; b: kenar yuvarlatma (dış ölçü değişmez). */
export const gCek = (sekil, d, b = 0, bs = 2, egri = 10) => {
  const g = new THREE.ExtrudeGeometry(sekil, b ? { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: bs, curveSegments: egri } : { depth: d, bevelEnabled: false, curveSegments: egri });
  if (b) g.translate(0, 0, b); return g;
};
export const sekil = (n) => new THREE.Shape(n.map(([a, b]) => new THREE.Vector2(a, b)));
export const yol = (n) => new THREE.Path(n.map(([a, b]) => new THREE.Vector2(a, b)));
export function yuvarlakDik(w, h, r, C = THREE.Shape) { const s = new C(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, PI / 2, PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, PI, 1.5 * PI); return s; }
export const dikDelik = (x, y, w, h) => yol([[x - w / 2, y - h / 2], [x - w / 2, y + h / 2], [x + w / 2, y + h / 2], [x + w / 2, y - h / 2]]);
export const yuvDelik = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, 2 * PI, true); return p; };
/** Yan görünüş (z, y) noktalarını X boyunca w kalınlığında uzat (x'te ortalı). */
export const gProfil = (n, w, b = 0) => gCek(n.getPoints ? n : sekil(n), w, b).rotateY(-PI / 2).translate(w / 2, 0, 0);
/** Bükülmüş sac / bacak: (z, y) orta çizgisi, t kalınlık, w genişlik (X). */
export function gSerit(n, t, w) {
  const a = [], b = [];
  n.forEach((p, i) => { const o = n[Math.max(0, i - 1)], s = n[Math.min(n.length - 1, i + 1)]; let dx = s[0] - o[0], dy = s[1] - o[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; a.push([p[0] - dy * t / 2, p[1] + dx * t / 2]); b.unshift([p[0] + dy * t / 2, p[1] - dx * t / 2]); });
  const h = a.concat(b); if (THREE.ShapeUtils.area(h.map(([x, y]) => new THREE.Vector2(x, y))) < 0) h.reverse(); return gProfil(h, w);
}
export const gBoru = (n, r, seg = 24, rad = 10) => new THREE.TubeGeometry(n.getPoint ? n : new THREE.CatmullRomCurve3(n.map((p) => (p.isVector3 ? p : V(...p)))), seg, r, rad, false);
/** Kare pin: y 0..h, iki ucu sivriltilmiş. */
export const gPin = (h, e = 0.64, uc = 0.5) => { const r = e / Math.SQRT2; return gTorna([[0, 0], [r * 0.5, 0], [r, uc], [r, h - uc], [r * 0.5, h], [0, h]], 'y', 4, { duz: true, don: PI / 4 }); };
/** Lehim tepeciği: y 0..h */
export const gLehim = (r, h, n = 14) => gTorna([[r, 0], [r * 0.97, h * 0.14], [r * 0.84, h * 0.42], [r * 0.6, h * 0.7], [r * 0.42, h * 0.86], [r * 0.4, h], [0, h * 1.03]], 'y', n, { kes: 55 });
/** Açıya göre değişen dönel yüzey: f(aci, t) → [r, y]; t 0..1. Sap gibi boğumlu biçimler. */
export function gYuzey(f, n = 48, m = 40) {
  const p = [], ix = []; for (let i = 0; i <= m; i++) for (let j = 0; j < n; j++) { const a = j / n * 2 * PI, [r, y] = f(a, i / m); p.push(r * Math.sin(a), y, r * Math.cos(a)); }
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; ix.push(a, b, a + n, b, b + n, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
/** Yatay yazı levhası (+Y'ye bakar; doku üstü −Z). */
export const gPlaka = (w, d) => new THREE.PlaneGeometry(w, d).rotateX(-PI / 2);
/** Köşe rengi (M.renkli() ile): aynı malzemede koyu yarık / parlak metal. */
export const boya = (g, renk) => { const c = new THREE.Color(renk), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
export { mergeVertices };

/** Kart: { ust, alt, yan } geometrileri, y 0..t, x ve z'de ortalı. Doku x → +X, y → +Z; alt doku alttan bakınca düz okunur (x → −X). */
export function gKart(w, d, t, o = {}) {
  let s; const a = w / 2, b = d / 2, p = o.pah;
  if (o.kontur) s = sekil(o.kontur.map(([x, z]) => [x, -z]).reverse());
  else if (p) s = sekil([[-a + p, -b], [a - p, -b], [a, -b + p], [a, b - p], [a - p, b], [-a + p, b], [-a, b - p], [-a, -b + p]]); else s = yuvarlakDik(w, d, o.r || 0.01);
  for (const [x, z, r] of o.delik || []) s.holes.push(yuvDelik(x, -z, r));
  const uv = (g, ters) => { const q = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < q.count; i++) { const k = (q.getX(i) + a) / w; u.setXY(i, ters ? 1 - k : k, (q.getY(i) + b) / d); } return g; };
  const ust = uv(new THREE.ShapeGeometry(s, 20)).rotateX(-PI / 2).translate(0, t, 0);
  const alt = uv(new THREE.ShapeGeometry(s, 20), true); const ix = alt.index.array; for (let i = 0; i < ix.length; i += 3) { const k = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = k; } alt.attributes.normal.array.forEach((v, i, l) => { l[i] = -v; }); alt.rotateX(-PI / 2);
  const e = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 20 }), n = e.index ? e.toNonIndexed() : e, y = e.groups[1], yan = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'uv']) { const z = n.attributes[k], m = z.itemSize; yan.setAttribute(k, new THREE.BufferAttribute(z.array.slice(y.start * m, (y.start + y.count) * m), m)); }
  return { ust, alt, yan: yan.rotateX(-PI / 2) };
}

// ---------------------------------------------------------------- birleştirme
const m4 = new THREE.Matrix4(), eu = new THREE.Euler(), qu = new THREE.Quaternion();
const matris = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => m4.compose(V(x, y, z), qu.setFromEuler(eu.set(rx, ry, rz)), Array.isArray(s) ? V(...s) : V(s, s, s));
/** Durağan parçaları malzemeye göre tek ağda toplar: malzeme başına bir çizim çağrısı. */
export class Topla {
  constructor() { this.k = new Map(); }
  e(g, m, x, y, z, rx, ry, rz, s) {
    g = g.clone(); for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a) && !(a === 'color' && m.vertexColors)) g.deleteAttribute(a);
    const n = g.attributes.position.count; if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); if (m.vertexColors && !g.attributes.color) boya(g, '#ffffff');
    if (!g.index) g.setIndex([...Array(n).keys()]); g.clearGroups(); g.applyMatrix4(matris(x, y, z, rx, ry, rz, s));
    if (!this.k.has(m)) this.k.set(m, []); this.k.get(m).push(g); return this;
  }
  bitir(hedef, ad = '') { for (const [m, l] of this.k) { const a = new THREE.Mesh(l.length > 1 ? mergeGeometries(l) : l[0], m); a.castShadow = !m.transparent; a.receiveShadow = true; a.name = ad; hedef.add(a); } this.k.clear(); return hedef; }
}
/** Aynı küçük parçanın çoğu: InstancedMesh. yer: [[x, y, z, rx, ry, rz, s], ...] */
export function dizi(g, m, yer, ad = '') { const a = new THREE.InstancedMesh(g, m, yer.length); yer.forEach((p, i) => a.setMatrixAt(i, matris(...p))); a.instanceMatrix.needsUpdate = true; a.castShadow = a.receiveShadow = true; a.name = ad; a.computeBoundingSphere(); return a; }
export const ag = (g, m, x = 0, y = 0, z = 0) => { const a = new THREE.Mesh(g, m); a.position.set(x, y, z); a.castShadow = a.receiveShadow = true; return a; };

// ---------------------------------------------------------------- ortak küçük parçalar
/** Düz yarıklı vida: baş üstü y = 0, tek ağ. */
export function vidaDuz(r, h) {
  const k = r * 0.17, der = Math.min(0.7, h * 0.4), t = new Topla(), m = M.renkli();
  t.e(gTorna([[0, -h], [r * 0.94, -h], [r, -h + 0.15], [r, -der], [0, -der]], 'y', 28), m);
  for (const s of [0, PI]) { const a = Math.acos(k / r), p = new THREE.Shape(); p.moveTo(k, -r * Math.sin(a)); p.absarc(0, 0, r, -a, a, false); p.closePath(); t.e(gCek(p, der, 0.1, 1, 14).rotateX(-PI / 2), m, 0, -der, 0, 0, s); }
  t.e(boya(gKutu(k * 2.05, 0.03, r * 1.96), '#22262a'), m, 0, -der + 0.02, 0);
  const g = new THREE.Group(); return t.bitir(g, 'vida');
}
/** Yıldız başlı vida başı: tabanı y = 0 (Topla içine). */
export function basYildiz(t, r, h, x, y, z, don = 0.4) {
  const m = M.renkli(); t.e(gTorna([[r, 0], [r, h * 0.35], [r * 0.93, h * 0.62], [r * 0.75, h * 0.85], [r * 0.45, h * 0.97], [0, h]], 'y', 32, { kes: 50 }), m, x, y, z);
  for (const a of [0, PI / 2]) t.e(boya(gKutu(r * 1.12, 0.3, r * 0.25), '#1c1f22'), m, x, y + h * 0.985 - 0.14, z, 0, don + a);
}
/** Yongayla aynı yönde martı kanadı bacak: gövdeden (z = 0, y = ust) ayağa (z = uz, y = 0). */
export const gBacak = (uz, ust, w, t = 0.2, ayak = 0.55) => gSerit([[-0.2, ust], [uz * 0.28, ust], [uz * 0.38, ust - 0.08], [uz * (1 - ayak) + 0.02, t * 0.9], [uz * (1 - ayak) + uz * 0.1, t / 2], [uz, t / 2]], t, w);
/** 0805 / 0603 gövdesi (uzun eksen Z). */
export function smd(t, x, y, z, ry, w, l, h, govde) { t.e(gKutu(w, h, l * 0.62), govde, x, y + h / 2, z, 0, ry); const c = Math.cos(ry), s = Math.sin(ry); for (const k of [-1, 1]) { const d = k * l * 0.4; t.e(gKutu(w * 1.03, h * 1.03, l * 0.2, 0.05, 1), M.kalay(), x + d * s, y + h / 2, z + d * c, 0, ry); t.e(gKutu(w * 1.15, 0.12, l * 0.4, 0.05, 1), M.lehim(), x + d * 1.25 * s, y + 0.05, z + d * 1.25 * c, 0, ry); } }
/** 2,54'lük erkek başlık bloğu (köşeleri kırık), y 0..2,5 */
export const gBaslik = () => bir('gBaslik', () => { const a = 1.25, p = 0.42; return gCek(sekil([[-a + p, -a], [a - p, -a], [a, -a + p], [a, a - p], [a - p, a], [-a + p, a], [-a, a - p], [-a, -a + p]]), 2.5, 0.08, 1).rotateX(-PI / 2); });
/** 1/4 W direnç, eksen Y, gövde merkezi 0. bant: renkler */
export function direnc(t, x, y, z, rx = 0, rz = 0, bant = ['#6b3a1c', '#141414', '#b3201f', '#c79a3a'], govde = '#d9be8f') {
  const P = [[0, -3.15], [0.75, -3.15], [1.05, -2.95], [1.15, -2.5], [1.13, -2.0], [0.98, -1.55], [0.95, 0], [0.98, 1.55], [1.13, 2.0], [1.15, 2.5], [1.05, 2.95], [0.75, 3.15], [0, 3.15]];
  t.e(gTorna(P, 'y', 24, { kes: 60 }), mal(govde, { roughness: 0.42 }), x, y, z, rx, 0, rz);
  const yer = [-2.25, -0.85, 0.35, 2.25], R = [1.165, 0.985, 0.985, 1.165];
  bant.forEach((b, i) => t.e(gSil(R[i], R[i], 0.62, 'y', 24, true), mal(b, i === 3 ? { metalness: 0.9, roughness: 0.35 } : { roughness: 0.42 }), ...V(0, yer[i], 0).applyEuler(new THREE.Euler(rx, 0, rz)).add(V(x, y, z)).toArray(), rx, 0, rz));
}
/** Galvaniz sac / döküm lekesi: tekrarlanan renk + pürüz dokusu. */
export const benek = (ad, taban, sac, px = 512) => bir('benek' + ad, () => { const z = zar(11); return doku(px, px, (c) => {
  c.fillStyle = taban; c.fillRect(0, 0, px, px);
  for (let i = 0; i < 2600; i++) { const x = z() * px, y = z() * px, r = (1.5 + z() * 6) * sac; c.fillStyle = z() > 0.5 ? `rgba(255,255,255,${0.015 + z() * 0.035})` : `rgba(70,78,84,${0.015 + z() * 0.035})`; for (const dx of [0, -px, px]) for (const dy of [0, -px, px]) { if (x + dx < -20 || x + dx > px + 20 || y + dy < -20 || y + dy > px + 20) continue; c.beginPath(); c.ellipse(x + dx, y + dy, r, r * (0.4 + z() * 0.6), z() * 3, 0, 7); c.fill(); } }
}, 1); });
export const tekrar = (t, a, b) => { const k = t.clone(); k.wrapS = k.wrapT = THREE.RepeatWrapping; k.repeat.set(a, b); k.needsUpdate = true; return k; };
