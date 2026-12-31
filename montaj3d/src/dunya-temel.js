// Dünyanın her bölümde aynı kalan yanı: adlı parçalar, yumuşak yer değiştirme, elde tutma, alyan duruşu, tuzak gösterimi. (23.12.2026'da dunya.js'den ayrıldı)
// Bölüm alt sınıf yazar (dunya.js, bolumler/*-dunya.js) ve şunları verir: hedefDurus(id, S), somut(nesne, S), tut(nesne), hedefNokta(h, nesne), yaklas(nesne, hedef, uzak, ek), uc(hedef), kur(S, hemen), guncelle(dt).
import * as THREE from 'three';
import { V } from './yardim.js';
import { ALYAN } from './duzeltme.js';
import { TEPSI } from './sahne.js';
const PI = Math.PI, der = PI / 180, Q = () => new THREE.Quaternion(), Mt = () => new THREE.Matrix4();
export const yumusak = (t) => t * t * (3 - 2 * t);
/** x ekseni (dışa) ve y ekseni verilen duruş */
export function durus(p, x, y) { x = x.clone().normalize(); const z = x.clone().cross(y).normalize(), y2 = z.clone().cross(x); return { p: p.clone(), q: Q().setFromRotationMatrix(Mt().makeBasis(x, y2, z)) }; }
export const coz = (m) => { const p = V(0, 0, 0), q = Q(); m.decompose(p, q, V(0, 0, 0)); return { p, q }; }, kat = (a, b) => ({ p: b.p.clone().applyQuaternion(a.q).add(a.p), q: a.q.clone().multiply(b.q) }), ara = (a, b, k) => ({ p: a.p.clone().lerp(b.p, k), q: a.q.clone().slerp(b.q, k) });

export class DunyaTemel {
  constructor(sahne, V_) {
    this.sahne = sahne; this.V = V_; this.n = {}; this.zaman = 0; this.elde = null; this.serbest = new Set(); this.kipir = {}; this.zeminY = TEPSI.y;
    // tuzak: kırmızı hayalet alet
    this.hayalet = new THREE.Group(); sahne.s.add(this.hayalet); this.hayalet.visible = false; this.kirmizi = new THREE.MeshStandardMaterial({ color: '#ff3b2f', emissive: '#c01808', emissiveIntensity: 0.6, transparent: true, opacity: 0.55, depthWrite: false });
  }
  ekle(id, g, o = {}) { g.name ||= id; this.sahne.s.add(g); return (this.n[id] = { id, g, p: V(0, 0, 0), q: Q(), h: null, tw: null, ...o }); }
  alyanOlcu(id) { return ALYAN[{ alyan3: 3, alyan25: 2.5, alyan2: 2, alyan4: 4, alyan5: 5 }[id]]; }
  get oynuyor() { return Object.values(this.n).some((o) => o.tw); }
  /** Alyan: uç yuvada, kol açısı ψ (derece, dikler() tabanında). bas: başın üstü, d: dışa */
  alyanDurus(id, bas, d, psi, { uzun = false, yuva = 2, kalk = 0, u, v } = {}) {
    const A = this.alyanOlcu(id), a = u.clone().multiplyScalar(Math.cos(psi * der)).addScaledVector(v, Math.sin(psi * der)), uc = bas.clone().addScaledVector(d, kalk - yuva); if (!uzun) return durus(uc, d, a);
    const y = durus(V(0, 0, 0), a.clone().negate(), d.clone().negate()); y.p.copy(uc).sub(V(A.kisa - A.s / 2, A.uzun - A.s / 2, 0).applyQuaternion(y.q)); return y;
  }
  /** Yarım bırakılan parça: tepside, bırakıldığı açıda. Köşeleri tezgâha gömülmesin diye en alt noktasından oturtulur */
  acikDurus(id, q) {
    const o = this.n[id], y = this.acikYer(id); if (!o.nok) { o.g.updateMatrixWorld(true); const t = o.g.matrixWorld.clone().invert(), l = o.nok = [], v = V(0, 0, 0); o.g.traverse((a) => { const p = a.isMesh && a.geometry.attributes.position; if (!p) return; const m = t.clone().multiply(a.matrixWorld), k = Math.max(1, Math.floor(p.count / 1500)); for (let i = 0; i < p.count; i += k) l.push(v.fromBufferAttribute(p, i).applyMatrix4(m).clone()); }); }
    const en = V(1e9, 1e9, 1e9), cok = V(-1e9, -1e9, -1e9), v = V(0, 0, 0); for (const p of o.nok) { v.copy(p).applyQuaternion(q); en.min(v); cok.max(v); } return { p: V(y[0] - (en.x + cok.x) / 2, this.zeminY + 0.6 - en.y, y[1] - (en.z + cok.z) / 2), q: q.clone() };
  }
  gonder(o, h, hemen, sure) {
    if (!h) return; if (hemen) { o.p.copy(h.p); o.q.copy(h.q); o.h = h; o.tw = null; return; } if (o.h && !o.tw && o.h.p.distanceTo(h.p) < 0.02 && o.p.distanceTo(h.p) < 0.02 && o.q.angleTo(h.q) < 0.002) { o.h = h; return; } if (o.tw && o.h.p.distanceTo(h.p) < 0.02 && o.h.q.angleTo(h.q) < 0.002) return;
    const u = o.p.distanceTo(h.p); o.h = h; o.tw = { t: 0, s: sure || (u < 12 ? 0.22 : Math.min(0.75, 0.32 + u / 700)), p: o.p.clone(), q: o.q.clone(), kabar: u > 60 ? Math.min(70, u * 0.25) : 0 };
  }
  /** Doğrudan yerleştir (elde ya da çevrilirken) */
  koy(id, d) { const o = this.n[id]; o.tw = null; o.p.copy(d.p); o.q.copy(d.q); }
  takas(a, b) { if (a === b) return; const A = this.n[a], B = this.n[b], p = A.p.clone(), q = A.q.clone(); A.p.copy(B.p); A.q.copy(B.q); B.p.copy(p); B.q.copy(q); A.tw = B.tw = null; A.h = B.h = null; }
  /** Tuzak gösterimi: alet olması gereken yerde kırmızı saydam, çarptığı parça kızarır */
  tuzak(nesne, d, carpan, hayal) { this.tuzakKapat(); this.carpan = carpan; const k = this.n[this.somut(nesne)].g.clone(true); k.traverse((a) => { if (a.isMesh) { a.material = this.kirmizi; a.castShadow = false; a.renderOrder = 3; } }); k.position.copy(d.p); k.quaternion.copy(d.q); this.hayalet.clear(); this.hayalet.add(k); this.hayalet.visible = true; this.boyali = []; this.eskiMal = []; if (hayal) { this.hayalMal.emissive.set('#ff2a1a'); this.boyali.push(this.hayalMal); this.hayalet.traverse((a) => { a.renderOrder = 1; }); return; } const es = new Map(); this.n[carpan].g.traverse((a) => { if (!a.isMesh || Array.isArray(a.material)) return; if (!es.has(a.material)) { const m = a.material.clone(); m.onBeforeCompile = () => {}; m.customProgramCacheKey = () => 'tuzak'; if (m.emissive) { m.emissive = new THREE.Color('#ff2a1a'); m.emissiveMap = null; m.emissiveIntensity = 0.5; this.boyali.push(m); } es.set(a.material, m); } this.eskiMal.push([a, a.material]); a.material = es.get(a.material); }); }
  tuzakKapat() { if (!this.hayalet.visible) return; this.hayalet.visible = false; this.hayalet.clear(); for (const [a, m] of this.eskiMal) a.material = m; for (const m of this.boyali) if (m === this.hayalMal) { m.emissive.set('#000000'); m.emissiveIntensity = 1; } else m.dispose(); this.boyali = this.eskiMal = null; }
  sars(id, yon, g = 6, t = 0.25) { this.kipir = { id, yon: yon.clone(), g, t }; }
  ucDunya(f, l, d, u, v, yuva, c) { const y = c?.yay || [0, 360], en = Math.max(60, Math.floor(y[1] / 60) * 60), orta = y[0] + y[1] / 2; return { bas: l.applyQuaternion(f.q).add(f.p), d: d.applyQuaternion(f.q), u: u.applyQuaternion(f.q), v: v.applyQuaternion(f.q), yuva, yay: en >= 360 ? null : [orta - en / 2, en] }; }
  /** Parçaları bu karedeki yerine koyar (yumuşak geçiş dahil) */
  kareYer(dt) { for (const o of Object.values(this.n)) { if (o.tw) { const w = o.tw; w.t = Math.min(1, w.t + dt / w.s); const k = yumusak(w.t); o.p.lerpVectors(w.p, o.h.p, k); o.p.y += Math.sin(k * PI) * w.kabar; o.q.slerpQuaternions(w.q, o.h.q, k); if (w.t >= 1) { o.tw = null; o.p.copy(o.h.p); o.q.copy(o.h.q); } } o.g.position.copy(o.p); o.g.quaternion.copy(o.q); } }
  kareSars(dt) { const s = this.kipir; if (s.id) { s.t -= dt; const o = this.n[s.id]; if (s.t <= 0) this.kipir = {}; else if (o) o.g.position.addScaledVector(s.yon, Math.sin(s.t * 60) * s.g * s.t); } }
  kareTuzak() { if (this.hayalet.visible) { const k = 0.5 + 0.5 * Math.sin(this.zaman * 7); this.kirmizi.opacity = 0.6 + 0.3 * k; for (const m of this.boyali || []) m.emissiveIntensity = (0.06 + 0.24 * k) * (this.carpan === 'teker' ? 0.4 : 1); } }
}
