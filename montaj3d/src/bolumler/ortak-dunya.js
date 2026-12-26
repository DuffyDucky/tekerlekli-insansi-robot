// Yeni bölümlerin ortak dünyası: durum → parçaların yeri, bir parçanın üstünde giden parçalar (ana), itilen parçanın canlı kaçıklığı, vida ve alyan duruşları.
// Bölüm alt sınıfı verir: hedefDurus(id, S), adi(id, S), somut(nesne, S), tutYerel(id) ya da tut, hedefNokta(h, n), yaklas(n, h, uzak), uc(h) → uç, vidaYuz(h, id) → { p, d, y }, toplu(is, S); isteğe bağlı: ana(id, S) → { id, d }, gorunur(id, S), sonra(S), kayYol, cekYol, itYon, itBas…
import * as THREE from 'three';
import { V } from '../yardim.js';
import { DunyaTemel, durus, kat, ara, yumusak } from '../dunya-temel.js';
import { dikler } from '../sigma.js';
export { durus, kat, ara, yumusak };
export const Q = () => new THREE.Quaternion(), Mt = () => new THREE.Matrix4(), PI = Math.PI, der = PI / 180;
/** Üç ekseni verilen duruş (sütunlar) */
export const eksenler = (p, x, y, z) => ({ p: p.clone ? p.clone() : V(...p), q: Q().setFromRotationMatrix(Mt().makeBasis(V(...x), V(...y), V(...z))) });
const MAT = new Map();
/** Parıltılı çelik başlar yatay durunca ışığı tırtılın her dişinden ayrı yansıtıp beyaz çizgi oluyordu: bu bölümlerde yüzey mat */
export function matla(c) { c.grup.traverse((a) => { const m = a.material; if (!a.isMesh || !(m.metalness > 0.9)) return; if (!MAT.has(m.uuid)) { const y = m.clone(); y.metalness = 0.55; y.roughness = 0.62; MAT.set(m.uuid, y); } a.material = MAT.get(m.uuid); }); return c; }
export class OrtakDunya extends DunyaTemel {
  constructor(sahne, V_) { super(sahne, V_); this.itMm = {}; this.canli = {}; }
  get UZAK() { return {}; } get YAKALA() { return {}; }
  cerceve() { return { p: V(0, 0, 0), q: Q() }; }
  ana() { return null; } gorunur() { return true; } sonra() {} yerinde(o) { return typeof o.nesne === 'function' && /t:\d/.test(o.nesne(this.S)); } donen() { return []; } hedefNesne() { return null; } inceleBas() { return { uzak: 250, egim: 0.2, don: 0.6, yon: [V(0, 0, 1), 0.9] }; }
  topluKare() {} vidaKare() {} kilit(id, k) { this.n[id].oynar?.kilitle?.(k); }
  // ---- itilen parça: iş bitmemişse başlangıç kaçıklığı (ya da bırakıldığı yer), bitince 0
  itAl(is) { return this.itMm[is.id] ?? is.bas; }
  itKoy(is, mm) { this.canli[is.id] = mm; this.yerles(); }
  itSakla(is, mm) { this.itMm[is.id] = mm; delete this.canli[is.id]; }
  itBirak(is) { delete this.canli[is.id]; delete this.itMm[is.id]; }
  /** İşin şu anki kaçıklığı: canlı, saklı, baştaki ya da 0 */
  kacik(id, bitti, bas) { return this.canli[id] ?? (bitti ? 0 : this.itMm[id] ?? bas); }
  // ---- vida: yüzdeki yer + açıklık
  vidaDurus(h, acik, id, c) { const y = c?.yuz || this.vidaYuz(h, id); return durus(y.p.clone().addScaledVector(y.d, acik), y.d, y.y || (Math.abs(y.d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0))); }
  /** Alyanın gireceği yuva. p: başın üstü (dizi), d: dışa, yay: sigma çizelgesinden */
  ucYap(p, d, yuva, c) { const [u, v] = dikler(d); return this.ucDunya({ p: V(0, 0, 0), q: Q() }, V(...p), V(...d), V(...u), V(...v), yuva, c); }
  topluMerkez(l) { return l.reduce((a, c) => a.addScaledVector(c.bas || c.yuz.p, 1 / l.length), V(0, 0, 0)); }
  // ---- sürme: a ağızda, b yerinde
  kayKoy(l, k, gir) { const d = ara(l.y.a, l.y.b, k); this.koy(l.id, gir < 1 ? ara(l.d0, d, gir) : d); }
  itYon() { return V(1, 0, 0); }
  // ------------------------------------------------------------ durum kur
  kur(S, hemen = false) {
    this.S = S; for (const id in this.n) { const o = this.n[id]; o.g.visible = this.gorunur(id, S); if (this.elde === id || this.serbest.has(id)) { o.ana = null; continue; } const a = this.askida?.id === id ? null : this.ana(id, S); if (a) { if (!o.ana || o.ana.id !== a.id) { o.anaT = hemen ? 1 : 0; o.p0 = o.p.clone(); o.q0 = o.q.clone(); } o.ana = a; o.tw = o.h = null; continue; } o.ana = null; this.gonder(o, this.acik?.id === id ? this.acikDurus(id, this.acik.q) : this.askida?.id === id ? this.askida.d : this.hedefDurus(id, S), hemen); }
    this.sonra(S, hemen); this.anaKare(hemen ? 1 : 0);
  }
  /** Canlı kaçıklık değişti: yerinde duran parçalar yumuşatılmadan yeni yerine */
  yerles() { const S = this.S; for (const id in this.n) { const o = this.n[id]; if (this.elde === id || this.serbest.has(id) || o.ana || o.tw) continue; const h = this.hedefDurus(id, S); if (h && h.p.distanceTo(o.p) < 60) { this.koy(id, h); o.h = h; } } this.sonra(S, false); }
  anaKare(dt) { for (const id in this.n) { const o = this.n[id]; if (!o.ana || this.elde === id || this.serbest.has(id)) continue; const m = this.n[o.ana.id], d = kat({ p: m.p, q: m.q }, o.ana.d); if (o.anaT < 1) { o.anaT = Math.min(1, o.anaT + dt / 0.4); if (o.anaT < 1) { const e = ara({ p: o.p0, q: o.q0 }, d, yumusak(o.anaT)); o.p.copy(e.p); o.q.copy(e.q); o.p.y += Math.sin(o.anaT * PI) * 20; continue; } } o.p.copy(d.p); o.q.copy(d.q); } }
  get oynuyor() { return Object.values(this.n).some((o) => o.tw || (o.ana && o.anaT < 1)); }
  acikYer(id) { const h = this.hedefDurus(id, this.S); return [h.p.x, h.p.z]; }
  guncelle(dt) { this.zaman += dt; if (this.S) { for (const o of Object.values(this.n)) if (o.tw) this.adimTw(o, dt); this.anaKare(dt); } this.kareYer(0); this.kareSars(dt); this.kareKendi?.(dt); this.kareTuzak(); }
  /** kareYer'deki yumuşatma, çocuklar ana parçanın yeni yerini aynı karede görsün diye önden */
  adimTw(o, dt) { const w = o.tw; w.t = Math.min(1, w.t + dt / w.s); const k = yumusak(w.t); o.p.lerpVectors(w.p, o.h.p, k); o.p.y += Math.sin(k * PI) * w.kabar; o.q.slerpQuaternions(w.q, o.h.q, k); if (w.t >= 1) { o.tw = null; o.p.copy(o.h.p); o.q.copy(o.h.q); } }
  tut(nesne) { const o = this.n[this.somut(nesne)]; if (!o) return V(0, 0, 0); return this.tutYerel(o.id, nesne).applyQuaternion(o.q).add(o.p); }
  /** Eldeki parçanın kendisi: aynı adı taşıyan sıradaki parçayla karışmaz (tut: ad → sıradaki) */
  tutId(l) { const o = this.n[l.id]; return o ? this.tutYerel(l.id, l.nesne).applyQuaternion(o.q).add(o.p) : this.tut(l.nesne); }
  tuzak(nesne, d, carpan) { super.tuzak(nesne, d, carpan); }
}
