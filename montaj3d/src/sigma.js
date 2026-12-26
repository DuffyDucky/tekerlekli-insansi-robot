// Alet sığıyor mu? Tahmin değil: alyanın iki kolu (kapsül) ve çevirme açısı, takılı parçaların ağıyla karşılaştırılır.
import { topla, kaydir, kutuAg, prizmaX, kureler, carpar, yakin } from './geo.js';
import { MOTOR, KAPLIN, M4, M3, ALYAN, MOTOR_CIVATA } from './duzeltme.js';

export const PAY = 0.1, ADIM = 5, PENCERE = 60;    // en az boşluk (mm), açı adımı, altıgeni bir köşe ilerletmek için gereken serbest açı

/** Engel ağları (CAD koordinatı). taban: şase + alt plaka ağı, teker: CAD teker ağı */
export function engeller(O, taban, teker, tekerCadIc) {
  const g = O.govdeY, z = O.milZ, x = O.x0;
  return {
    taban, braket: topla(kutuAg(x, O.dis, O.milY - 21, O.plakaAlt, z - 21, z + 21), kutuAg(O.dis - 33.5, O.dis, O.flansAlt, O.plakaAlt, z - 21, z + 21)),
    motor: topla(prizmaX(x - MOTOR.reduktorBoy, x, g, z, MOTOR.reduktorR, 96), prizmaX(x - MOTOR.reduktorBoy - MOTOR.govdeBoy, x - MOTOR.reduktorBoy, g, z, MOTOR.govdeR, 72), prizmaX(x - 62, x - 48, g, z, MOTOR.kartR, 48), prizmaX(x, x + MOTOR.gobekBoy, O.milY, z, MOTOR.gobekR, 36), prizmaX(x, x + MOTOR.mil, O.milY, z, MOTOR.milR, 24)),
    kaplin: prizmaX(O.kapBas, O.kapSon, O.milY, z, KAPLIN.af / Math.sqrt(3), 6, 0), teker: kaydir(teker, O.tekIc - tekerCadIc),
  };
}
const ek = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
export function dikler(d) { const a = Math.abs(d[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], c = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], b = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }; const u = b(c(d, a)); return [u, c(d, u)]; }
/** Yuvadaki kol L1, yandaki kol L2 iken serbest açı penceresi (derece). kalk: alet yuvadan ne kadar geride */
export function pencere(b, A, L1, L2, t, kure, kalk = 0, r = A.e / 2 + PAY) {
  const dir = ek(b.p, b.d, L1 - b.yuva - A.s / 2 + kalk), [u, v] = dikler(b.d);
  if (carpar(ek(b.p, b.d, Math.min(r + 0.05, L1 - b.yuva)), dir, r, t, kure)) return { en: 0, acik: [] };
  const n = 360 / ADIM, acik = []; for (let i = 0; i < n; i++) { const a = i * ADIM * Math.PI / 180, y = u.map((x, c) => x * Math.cos(a) + v[c] * Math.sin(a)); acik.push(!carpar(dir, ek(dir, y, L2 - A.s / 2), r, t, kure)); }
  let en = 0, k = 0; for (let i = 0; i < 2 * n; i++) { if (acik[i % n]) { k++; en = Math.max(en, k); } else k = 0; } return { en: Math.min(360, Math.max(0, Math.min(en, n) - (en >= n ? 0 : 1)) * ADIM), acik };
}
function denen(b, A, L1, L2, t, kure) { const w = pencere(b, A, L1, L2, t, kure); if (w.en < PENCERE) return { ...w, sigar: false }; return { ...w, sigar: pencere(b, A, L1, L2, t, kure, b.yuva).en > 0 }; }
/** b: { p: başın üst ortası, d: dışa eksen, yuva }. Sonuç: iki uç için sığar mı; kısa uç için başın üstünde kalan ve gereken yer (mm) */
export function alyanSigar(b, A, ag) {
  const t = yakin(ag, b.p, A.uzun + A.kisa + 6), kure = kureler(t), kisa = denen(b, A, A.kisa, A.uzun, t, kure), uzun = denen(b, A, A.uzun, A.kisa, t, kure), gerek = A.kisa - b.yuva;
  let yer = gerek; if (!kisa.sigar) {              // ekrana yazılan sayı: kolun ekseni kapalıysa engele kadar düz boşluk, değilse yandaki kolun geçebildiği en alçak yer (pay katılmaz)
    yer = eksenBos(b.p, b.d, A.s / 2, t, kure, gerek); if (yer >= gerek) { let lo = 0, hi = gerek; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (m > A.s && pencere(b, A, m + b.yuva, A.uzun, t, kure, 0, A.s / 2 - 0.01).en >= PENCERE) lo = m; else hi = m; } yer = lo || null; } }
  return { kisa: kisa.sigar, uzun: uzun.sigar, yay: yay(kisa.sigar ? kisa.acik : uzun.acik), kisaPencere: kisa.en, uzunPencere: uzun.en, yer: yer === null ? null : +yer.toFixed(1), gerek: +gerek.toFixed(1) };
}
/** En geniş serbest yay: [başlangıç°, genişlik°] (dikler() tabanında) */
function yay(acik) { const n = acik.length; if (!n || !acik.some(Boolean)) return null; if (acik.every(Boolean)) return [0, 360]; let en = 0, bas = 0; for (let i = 0; i < n; i++) if (acik[i] && !acik[(i + n - 1) % n]) { let k = 0; while (acik[(i + k) % n]) k++; if (k > en) { en = k; bas = i; } } return [bas * ADIM, (en - 1) * ADIM]; }
/** Eksen boyunca r yarıçaplı bir silindire ne kadar yer var (en çok h) */
export function eksenBos(p, d, r, t, kure, h) { let lo = 0, hi = h; const c = (m) => silindirCarpar(p, d, r, m, t, kure); if (!c(h)) return h; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (c(m)) hi = m; else lo = m; } return lo; }
function silindirCarpar(p, d, r, h, t, kure) {      // düz uçlu silindir: çevresinde 24 ince çubuk + eksen
  const [u, v] = dikler(d); if (carpar(ek(p, d, 0.02), ek(p, d, h), 0.01, t, kure)) return true;
  for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * Math.PI, q = p.map((x, c) => x + r * (u[c] * Math.cos(a) + v[c] * Math.sin(a))); if (carpar(ek(q, d, 0.02), ek(q, d, h), 0.01, t, kure)) return true; } return false;
}
/** Bütün cıvatalar × takılı parça kümeleri. Anahtar: m (motor), k (kaplin), t (teker) */
export function cizelge(O, E, alyanlar = ALYAN) {
  const c = {}, bas = {
    ...Object.fromEntries(O.m4.map((q, i) => ['m4:' + i, { p: [q.x, q.basUst, q.z], d: [0, -1, 0], yuva: M4.yuva, A: 3, kume: ['', 'm', 'mk', 'mkt'], civata: { p: [q.x, O.flansAlt, q.z], d: [0, -1, 0], r: M4.basR, h: O.boy4 + M4.basH } }])),
    ...Object.fromEntries(O.m3.map((q, i) => ['m3:' + i, { p: [O.m3ust, q.y, q.z], d: [1, 0, 0], yuva: M3.yuva, A: 2.5, kume: ['m', 'mk', 'mkt'], civata: { p: [O.dis, q.y, q.z], d: [1, 0, 0], r: M3.basR, h: MOTOR_CIVATA.boy + M3.basH } }])),
    tc: { p: [O.tc.ust, O.milY, O.milZ], d: [1, 0, 0], yuva: M4.yuva, A: 3, kume: ['mkt'] }, set: { p: [O.setX, O.milY - KAPLIN.af / 2, O.milZ], d: [0, -1, 0], yuva: 1.5, A: 2, kume: ['mk', 'mkt'] },
  };
  for (const [ad, b] of Object.entries(bas)) for (const k of b.kume) {
    if (!alyanlar[b.A]) continue; const ag = topla(E.taban, E.braket, k.includes('m') ? E.motor : [], k.includes('k') ? E.kaplin : [], k.includes('t') ? E.teker : []), s = alyanSigar(b, alyanlar[b.A], ag);
    if (b.civata) { const q = b.civata, t = yakin(ag, q.p, 40); s.civataYer = +eksenBos(q.p, q.d, q.r, t, kureler(t), q.h).toFixed(1); s.civataGerek = q.h; }
    c[ad + '|' + k] = s;
  }
  return c;
}
/** Teker takılıyken motor cıvatasına, tekerin deliğinden uzun uçla: teker çevrilirse hangi açılarda girer */
export function delikten(O, E, i, tekerAci = 60) {
  const q = O.m3[i], b = { p: [O.m3ust, q.y, q.z], d: [1, 0, 0], yuva: M3.yuva }, A = ALYAN[2.5], son = []; const diger = topla(E.taban, E.braket, E.motor, E.kaplin);
  for (let a = 0; a < tekerAci; a += 6) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), T = new Float64Array(E.teker); for (let j = 0; j < T.length; j += 3) { const y = T[j + 1] - O.milY, z = T[j + 2] - O.milZ; T[j + 1] = O.milY + y * c - z * s; T[j + 2] = O.milZ + y * s + z * c; } const t = yakin(topla(diger, T), b.p, 80); if (denen(b, A, A.uzun, A.kisa, t, kureler(t)).sigar) son.push(a); }
  return son;
}
