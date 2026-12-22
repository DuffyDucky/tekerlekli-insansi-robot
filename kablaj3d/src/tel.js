// Tel: döşenmiş bölüm (CAD yolu, S mm'ye kadar) + serbest bölüm (Verlet zinciri) tek tüp olarak çizilir.
// Uçlar kinematik (el, vida, pin tutar); aradaki zincir sarkar, bükülür. Tüpün köşeleri her karede yerinde güncellenir.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const N = 132, R = 8, M = 24, YERCEKIMI = 5200;

/** Eğriyi eşit aralıklı örneklere çevirir: { p: Vector3[], L } */
export function yolKur(noktalar, aralik = 2) {
  const c = new THREE.CatmullRomCurve3(noktalar, false, 'centripetal'); c.arcLengthDivisions = 600; const L = c.getLength(), n = Math.max(8, Math.round(L / aralik));
  return { p: c.getSpacedPoints(n), L, n };
}
export function yolda(y, s, h = V()) { const t = Math.max(0, Math.min(1, s / y.L)) * y.n, i = Math.min(y.n - 1, Math.floor(t)); return h.lerpVectors(y.p[i], y.p[i + 1], t - i); }
export function yolYon(y, s, h = V()) { const t = Math.max(0, Math.min(1, s / y.L)) * y.n, i = Math.min(y.n - 1, Math.floor(t)); return h.subVectors(y.p[i + 1], y.p[i]).normalize(); }
export function yolEnYakin(y, q) { let e = 1e9, k = 0; y.p.forEach((p, i) => { const d = p.distanceToSquared(q); if (d < e) { e = d; k = i; } }); return k / y.n * y.L; }

let bakirGeo;
function bakirKur() {                    // çok telli bakır: yedi damarlı kesit, burularak uzar; boyu 1 (ölçeklenir), +Z yönünde
  const n = 14, r = 28, p = [], ix = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j < r; j++) { const a = j / r * Math.PI * 2, t = i / n, q = (0.8 + 0.2 * Math.abs(Math.cos(a * 3.5))) * (t > 0.93 ? 0.86 : 1), b = a + t * 1.5; p.push(Math.cos(b) * q, Math.sin(b) * q, t); }
  for (let i = 0; i < n; i++) for (let j = 0; j < r; j++) { const a = i * r + j, b = i * r + (j + 1) % r; ix.push(a, b, a + r, b, b + r, a + r); }
  const o = p.length / 3; p.push(0, 0, 1); for (let j = 0; j < r; j++) ix.push(n * r + j, n * r + (j + 1) % r, o);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

export class Tel {
  constructor({ kimlik, renk, r = 0.7, r2, gevsek = 1.12, malzeme }) {
    Object.assign(this, { kimlik, renk, r, r2: r2 ?? r, gevsek, S: 0, Sh: 0, yol: null, ekS: 0, soyuk: 0, soyukBas: 0, uyku: 0, gizli: false });
    this.bas = { p: V(), d: V(0, 0, 1) }; this.uc = { p: V(0, 0, 50), d: V(0, 0, 1) };
    this.x = Array.from({ length: M }, () => V()); this.o = Array.from({ length: M }, () => V()); this.el = null;
    this.grup = new THREE.Group(); this.grup.userData.tel = this;
    const g = this.geo = new THREE.BufferGeometry(); this.pos = new Float32Array(N * R * 3); this.nor = new Float32Array(N * R * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage));
    const ix = []; for (let i = 0; i < N - 1; i++) for (let j = 0; j < R; j++) { const a = i * R + j, b = i * R + (j + 1) % R; ix.push(a, b, a + R, b, b + R, a + R); }
    for (let j = 1; j < R - 1; j++) { ix.push(0, j + 1, j); ix.push((N - 1) * R, (N - 1) * R + j, (N - 1) * R + j + 1); } g.setIndex(ix);
    this.mal = malzeme || new THREE.MeshStandardMaterial({ color: renk, roughness: 0.42 });
    this.tup = new THREE.Mesh(g, this.mal); this.tup.castShadow = this.tup.receiveShadow = true; this.tup.frustumCulled = false; this.grup.add(this.tup);
    bakirGeo ||= bakirKur(); const bm = new THREE.MeshStandardMaterial({ color: '#d58a55', metalness: 0.95, roughness: 0.34 });
    this.bakir = new THREE.Mesh(bakirGeo, bm); this.bakirBas = new THREE.Mesh(bakirGeo, bm); for (const b of [this.bakir, this.bakirBas]) { b.castShadow = true; b.visible = false; this.grup.add(b); }
    this.c = Array.from({ length: N }, () => V()); this.uzunluk = 0;
  }
  yolVer(y) { this.yol = y; }
  /** Serbest bölümün başı: döşenmiş bölümün sonu ya da bas */
  kok(p, d) { if (this.yol && this.S > 0.5) { yolda(this.yol, this.S, p); yolYon(this.yol, this.S, d); } else { p.copy(this.bas.p); d.copy(this.bas.d); } }
  /** Zinciri iki uç arasında yumuşak bir yay olarak kurar (sıçrama yok). */
  kur() {
    const p = V(), d = V(); this.S = this.Sh; this.kok(p, d); const u = p.distanceTo(this.uc.p), k = Math.min(60, u * 0.4);
    const e = new THREE.CubicBezierCurve3(p, p.clone().addScaledVector(d, k), this.uc.p.clone().addScaledVector(this.uc.d, -k), this.uc.p);
    for (let i = 0; i < M; i++) { this.x[i].copy(e.getPoint(i / (M - 1))); this.o[i].copy(this.x[i]); } this.uyku = 0; for (let i = 0; i < 90; i++) this.adim(1 / 120, this.engeller || []); this.ciz();
  }
  /** Benzetimsiz yay (ölçü kabloları): uçları ve iki tutamağı verilen yumuşak eğri; kıvranmaz */
  duz(a, b, c, d) { const k = [a, b, c, d].map((q) => `${q.x.toFixed(2)},${q.y.toFixed(2)},${q.z.toFixed(2)}`).join(); if (k === this.duzIz) return; this.duzIz = k; for (let i = 0; i < M; i++) { const t = i / (M - 1), u = 1 - t, k0 = u * u * u, k1 = 3 * u * u * t, k2 = 3 * u * t * t, k3 = t * t * t; this.x[i].set(a.x * k0 + b.x * k1 + c.x * k2 + d.x * k3, a.y * k0 + b.y * k1 + c.y * k2 + d.y * k3, a.z * k0 + b.z * k1 + c.z * k2 + d.z * k3); this.o[i].copy(this.x[i]); } this.kirli = true; this.uyku = 0; }
  adim(dt, engeller) {
    this.engeller = engeller; const x = this.x, o = this.o, p = _p, d = _d;
    if (this.S !== this.Sh) { const f = this.Sh - this.S; this.S += Math.sign(f) * Math.min(Math.abs(f), Math.max(0.4, Math.abs(f) * 0.06)); this.uyku = 0; }
    this.kok(p, d); const u = p.distanceTo(this.uc.p), l = (this.boyT ? Math.max(u * 1.04 + 3, Math.min(this.boyT - this.S, u + (this.sarkma ?? 60))) : u * this.gevsek + 4) / (M - 1), g = -YERCEKIMI * dt * dt;
    const iz = (e) => e ? Math.round((e.i * 977 + e.p.x + e.p.y * 3.1 + e.p.z * 7.7 + (e.ger || 0) * 5) * 500) : 0, elIz = iz(this.el) + ':' + iz(this.el2);   // tutulan nokta kıpırdamıyorsa tel uyuyabilir
    this.boylam = l; const oynar = p.distanceToSquared(x[0]) > 1e-4 || this.uc.p.distanceToSquared(x[M - 1]) > 1e-4 || elIz !== this.elIz || this.S !== this.Sh; this.elIz = elIz; if (oynar) { this.uyku = 0; this.durgun = 0; } else this.durgun = (this.durgun || 0) + 1;
    if (this.uyku > 50) return; let hiz = 0; const son = this.durgun > 24 ? Math.max(0, 0.955 - (this.durgun - 24) * 0.006) : 0.955; if (this.durgun > 130) { this.uyku = 51; this.kirli = true; return; }   // uçlar durunca salınım yaklaşık 1 sn'de söner
    for (let i = 1; i < M - 1; i++) { const a = x[i], b = o[i], vx = (a.x - b.x) * son, vy = (a.y - b.y) * son, vz = (a.z - b.z) * son; hiz = Math.max(hiz, vx * vx + vy * vy + vz * vz); b.copy(a); a.x += vx; a.y += vy; a.z += vz; if (this.asagi) a.addScaledVector(this.asagi, -g); else a.y += g; }
    for (let t = 0; t < 14; t++) {
      x[0].copy(p); x[1].copy(p).addScaledVector(d, l); x[M - 1].copy(this.uc.p); x[M - 2].copy(this.uc.p).addScaledVector(this.uc.d, -l);
      if (this.el) x[this.el.i].copy(this.el.p); if (this.el2) x[this.el2.i].copy(this.el2.p);
      for (let i = 1; i < M - 2; i++) { const a = x[i], b = x[i + 1]; _t.subVectors(b, a); const w = _t.length() || 1e-6, f = (w - l) / w * 0.5, sa = i === 1 ? 0 : 1, sb = i + 1 === M - 2 ? 0 : 1; if (sa) a.addScaledVector(_t, f * (sb ? 1 : 2)); if (sb) b.addScaledVector(_t, -f * (sa ? 1 : 2)); }
      if (t % 3 === 0) for (let i = 2; i < M - 2; i++) { x[i].x += ((x[i - 1].x + x[i + 1].x) / 2 - x[i].x) * 0.34; x[i].y += ((x[i - 1].y + x[i + 1].y) / 2 - x[i].y) * 0.34; x[i].z += ((x[i - 1].z + x[i + 1].z) / 2 - x[i].z) * 0.34; }
    }
    if (this.el?.ger) { const s = this.el.i, bas = this.el.bas, a = bas ? x[0] : x[M - 1], n = bas ? s : M - 1 - s; for (let j = 1; j < n; j++) { const q = x[bas ? j : M - 1 - j]; q.lerp(_t.lerpVectors(a, this.el.p, j / n), this.el.ger); o[bas ? j : M - 1 - j].copy(q); } }   // çekilen tel gergin durur
    const e = this.r2 + 0.1;
    for (const k of engeller) for (let i = 2; i < M - 2; i++) { const a = x[i]; if (a.x > k[0] - e && a.x < k[3] + e && a.y > k[1] - e && a.y < k[4] + e && a.z > k[2] - e && a.z < k[5] + e) {
      const m = [a.x - k[0] + e, k[3] + e - a.x, a.y - k[1] + e, k[4] + e - a.y, a.z - k[2] + e, k[5] + e - a.z]; let q = 3; if (!k[6]) for (let j = 0; j < 6; j++) if (m[j] < m[q]) q = j;
      const c = q >> 1, y = q % 2 ? k[3 + c] + e : k[c] - e; a.setComponent(c, y); o[i].lerp(a, 0.6); } }
    this.uyku = hiz < 4e-5 ? this.uyku + 1 : 0; this.kirli = true;
  }
  ciz() {
    const iz = Math.round((this.soyuk * 1e4 + this.soyukBas * 100 + this.ekS + this.uc.d.x * 7 + this.uc.d.y * 3 + this.uc.d.z) * 1e4); if (this.kirli === false && iz === this.iz) return; this.kirli = false; this.iz = iz; // uyuyan telde de soyma, ek ve uç yönü değişince yeniden çizilir
    const c = this.c, ns = this.yol && this.S > 1 ? Math.max(2, Math.min(N - 40, Math.round(this.S / 3))) : 0, nz = N - ns, x = this.x;
    for (let i = 0; i < ns; i++) yolda(this.yol, this.S * i / ns, c[i]);
    for (let i = 0; i < nz; i++) { const t = i / (nz - 1) * (M - 1), k = Math.min(M - 2, Math.floor(t)), f = t - k, f2 = f * f, f3 = f2 * f, a = x[Math.max(0, k - 1)], b = x[k], e = x[k + 1], g = x[Math.min(M - 1, k + 2)], w = c[ns + i];
      for (const q of ['x', 'y', 'z']) w[q] = 0.5 * (2 * b[q] + (e[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * e[q] - g[q]) * f2 + (3 * b[q] - a[q] - 3 * e[q] + g[q]) * f3); }
    let s = 0; _n.set(0.3, 1, 0.2);
    for (let i = 0; i < N; i++) {
      if (i) s += c[i].distanceTo(c[i - 1]); _t.subVectors(c[Math.min(N - 1, i + 1)], c[Math.max(0, i - 1)]); if (_t.lengthSq() < 1e-9) _t.set(0, 0, 1); _t.normalize();
      _n.addScaledVector(_t, -_n.dot(_t)); if (_n.lengthSq() < 1e-6) _n.set(_t.y, _t.z, _t.x).addScaledVector(_t, -_t.x * _t.y - _t.y * _t.z - _t.z * _t.x); _n.normalize(); _b.crossVectors(_t, _n);
      const r = this.ekS ? (s < this.ekS ? this.r : this.r2) : this.r;
      for (let j = 0; j < R; j++) { const k = (i * R + j) * 3, X = COS[j], Y = SIN[j], nx = _n.x * X + _b.x * Y, ny = _n.y * X + _b.y * Y, nz2 = _n.z * X + _b.z * Y; this.nor[k] = nx; this.nor[k + 1] = ny; this.nor[k + 2] = nz2; this.pos[k] = c[i].x + nx * r; this.pos[k + 1] = c[i].y + ny * r; this.pos[k + 2] = c[i].z + nz2 * r; }
    }
    this.uzunluk = s; this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
    this.bakirYaz(this.bakir, this.soyuk, this.uc.p, this.uc.d, this.r2); this.bakirYaz(this.bakirBas, this.soyukBas, this.bas.p, _t.copy(this.bas.d).negate(), this.r);
  }
  bakirYaz(b, boy, p, d, r) { b.visible = boy > 0.05; if (!b.visible) return; b.position.copy(p).addScaledVector(d, -0.3); b.quaternion.setFromUnitVectors(Z, d); b.scale.set(r * 0.62, r * 0.62, boy + 0.3); }
  /** Başlangıçtan s mm uzaktaki nokta (çizilen hat üzerinde) */
  noktada(s, h = V()) { let t = 0; for (let i = 1; i < N; i++) { const d = this.c[i].distanceTo(this.c[i - 1]); if (t + d >= s) return h.lerpVectors(this.c[i - 1], this.c[i], (s - t) / d); t += d; } return h.copy(this.c[N - 1]); }
}
const _p = V(), _d = V(), _t = V(), _n = V(), _b = V(), Z = V(0, 0, 1), COS = [], SIN = []; for (let j = 0; j < R; j++) { COS.push(Math.cos(j / R * Math.PI * 2)); SIN.push(Math.sin(j / R * Math.PI * 2)); }
