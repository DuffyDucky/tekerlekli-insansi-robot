// "Öbür üç tahrik" bölümünün üç boyutlu dünyası: yan yatan robot (iki duruş + ayakta), tepsi, üç köşenin parçaları, iki omni, lastik, aletler. Tepsinin üstü y = 0.
// Köşeye takılan her parça köşe yerelinde yerleşir (obur-uc-olcu.js); robot dönünce hepsi onunla gider.
import * as THREE from 'three';
import { V, mal, ag, kutu, doku } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, eksenler, Q, PI, der, ara, yumusak } from './ortak-dunya.js';
import { dikler } from '../sigma.js';
import { M4, M3, KAPLIN, MOTOR } from '../duzeltme.js';
import { M6 } from '../duzeltme-iskelet.js';
import { BURCLAR, M6LAR, TAKOZ as AKU, M3BOY, M3TAKOZ, M6BOY, PLAKA } from './alt-plaka-olcu.js';
import { KOSE, SIRALI, TEK, OMNI, GOBEK, M3UZUN, TABLO, TAKOZ, FY, RAY_DIS, DURUS, hesap, yerele, cade, telYolu } from './obur-uc-olcu.js';
import { aktif, koseTam, YONLU, yonIsi } from './obur-uc.js';
import { bitenIskelet } from './iskelet-dunya.js';
import { civata, somun, alyan, anahtar, braket, kaplin, etiket } from '../modeller/baglanti.js';
import { cogalt } from '../modeller/cogalt.js';
import { omni, gobek } from '../modeller/omni.js';
import * as burc from '../modeller/burc.js';
import * as jgb37 from '../modeller/jgb37.js';

const X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), ASAGI = V(0, -1, 0), YARIM = Q().setFromAxisAngle(Y_, PI), ELLE = { m3: 0.75, tc: 1.05, gv: 1.2 }, CAPRAZ_SIRA = [2, 0, 3, 1];
const UZAKLAR = { omni: 46, lastik: 46, braket: 40, motor: 60, kaplin: 34, m4: 16, m3: 14, m335: 24, alyan3: 18, alyan25: 16, alyan2: 14, etk: 20 }, YAKA = { omni: 64, lastik: 64, braket: 50, motor: 50, kaplin: 40 };
/** Tepsideki yerler: [x, z] */
const YER = { omni0: [-146, 226], omni1: [-304, 226], gobek0: [0, 226], gobek1: [146, 226], lastik: [292, 226], m335: [-230, 172], braket: [-104, 116], motor: [48, 92], kaplin: [196, 62], m4: [-352, 62], somun: [-352, 132], m3: [-272, 62], alyan3: [-206, 60], alyan25: [-206, 88], alyan2: [-206, 116], anahtar: [-122, 62], etk: [262, 62] };
export const TEPSI_ = { x: 382, z: [32, 300] };
const ETIKET = { os: 'ÖN SAĞ', al: 'ARKA SOL', ol: 'ÖN SOL', as: 'ARKA SAĞ' };
/** Bölümün tezgâhı: tepsi sehpası, robotun altındaki takozlar */
export function tezgah(sahne) {
  const s = sahne.s, ahsap = mal('#d8b27a', { roughness: 0.75 }), ks = mal('#4d6a70'), w = TEPSI_.x * 2, [z0, z1] = TEPSI_.z, b = z1 - z0, zo = (z0 + z1) / 2, t = sahne.tepsiG = new THREE.Group();
  const ort = new THREE.MeshStandardMaterial({ roughness: 0.88, map: doku(w, b, (c) => { c.fillStyle = '#5f7f86'; c.fillRect(0, 0, w, b); c.strokeStyle = 'rgba(255,255,255,.11)'; for (let i = 0; i <= w / 10; i++) { c.lineWidth = i % 5 ? 0.3 : 0.8; c.beginPath(); c.moveTo(i * 10, 0); c.lineTo(i * 10, b); c.stroke(); if (i * 10 <= b) { c.beginPath(); c.moveTo(0, i * 10); c.lineTo(w, i * 10); c.stroke(); } } }, 3) });
  t.add(kutu(w, 1.2, b, [ks, ks, ort, ks, ks, ks], 0, -0.6, zo), kutu(w + 16, 16, b + 16, ahsap, 0, -9.4, zo, 4)); for (const x of [-1, 1]) for (const z of [z0 + 18, z1 - 18]) t.add(kutu(26, -TABLO - 17, 26, ahsap, x * (w / 2 - 24), (TABLO - 17) / 2, z, 2)); s.add(t);
  const tk = sahne.yanTakoz = new THREE.Group(); for (const x of [-150, 150]) tk.add(kutu(60, TAKOZ, 40, ahsap, x, TABLO + TAKOZ / 2, -118, 3)); const dy = FY - 20; tk.add(kutu(90, dy - TABLO, 60, ahsap, 0, (dy + TABLO) / 2, -900, 3)); s.add(tk);
}
/** Motor kablosu: altı ince tel. Köşe yerelinde; k 0 motorun yanında sarkar, 1 robotun içinde */
class Tel {
  constructor(k, b) { this.g = new THREE.Group(); this.a = telYolu(k, b, false); this.b = telYolu(k, b, true); this.k = -1; this.m = ['#c8242b', '#1a1a1c', '#f0c419', '#2e9e4f', '#2461b8', '#f0f0ec'].map((r) => { const a = ag(new THREE.BufferGeometry(), mal(r, { roughness: 0.42 })); this.g.add(a); return a; }); this.g.add(ag(new THREE.BoxGeometry(4.6, 13.8, 7), mal('#f3f2ec', { roughness: 0.5 }), b[0], b[1], b[2] + 0.5)); this.uc = V(0, 0, 0); this.yon = V(0, 0, 1); this.ciz(0); }
  egri(n) { return new THREE.CatmullRomCurve3(n.map((p) => V(...p)), false, 'centripetal'); }
  ciz(k) {
    if (k === this.k) return; this.k = k; const n = 14, A = (this.eA ??= this.egri(this.a).getSpacedPoints(n)), B = (this.eB ??= this.egri(this.b).getSpacedPoints(n)), P = A.map((p, i) => p.clone().lerp(B[i], Math.min(1, Math.max(0, k * 1.6 - 0.6 * (1 - i / n)))));
    this.m.forEach((a, i) => { const y = (i - 2.5) * 2, l = P.map((p, j) => { const w = Math.max(0, 1 - j / 4), r = Math.min(1, j / 4) * 1.5; return p.clone().add(V(Math.cos(i * 1.05) * r, y * w + Math.sin(i * 1.05) * r, Math.cos(i * 2.1) * r * 0.5)); }); a.geometry.dispose(); a.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l, false, 'centripetal'), 34, 0.7, 6); }); this.uc.copy(P[n]); this.yon.copy(P[n]).sub(P[n - 1]).normalize();
  }
}
export class OburDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = 0; this.acO = {}; this.H = hesap(V_); const O = this.O = this.H.O, e = (id, m, o = {}) => this.ekle(id, m.grup || m, o), L = this.L = (x, y, z) => V(x - O.x0, y - O.milY, z - O.milZ);
    const yer = (l) => l.map((q) => ({ y: q.y - O.milY, z: q.z - O.milZ })), brk = () => braket(yer(O.m3), O.m4.map((q) => ({ x: q.x - O.x0, z: q.z - O.milZ })), O.plakaAlt - O.milY, V_.boy.braketDelik / 2), mot = () => { const m = jgb37.yap(), g = new THREE.Group(); m.grup.position.set(-18.5, 7, 1.75); g.add(m.grup); m.oynar.mil.rotation.x = PI; this.soket = m.uclar.soket.konum.clone().add(V(-18.5, 7, 5.75)); return g; };
    this.KY = Object.fromEntries(Object.keys(KOSE).map((k) => [k, { p: V(...cade(k, O, [0, 0, 0])), q: KOSE[k].s > 0 ? Q() : YARIM.clone() }]));
    // robot: birinci ve ikinci bölümün bittiği hâl + arka sağ tahrik (üçüncü bölüm)
    const r = new THREE.Group(); r.add(bitenIskelet()); const ka = (k) => { const a = sahne.katman[k].grup; a.removeFromParent(); r.add(a); return a; }; ka('plaka').traverse((a) => { if (a.isMesh) { a.material.color.set('#8b949b'); a.material.roughness = 0.6; a.material.metalness = 0.3; } }); ka('takoz');
    const alt = (x, z) => durus(V(x, PLAKA.alt, z), ASAGI, X_), viz = (o, b, pul = false) => { const c = matla(civata(o, b)); c.pul.visible = pul; return c.grup; }; r.add(cogalt(burc.yap(), BURCLAR.map((b) => durus(V(b.x, PLAKA.ust, b.z), Y_, X_))), cogalt(viz(M3, M3BOY), BURCLAR.map((b) => alt(b.x, b.z))), cogalt(viz(M3, M3TAKOZ), AKU.x.map((x) => alt(x, AKU.z))), cogalt(viz(M6, M6BOY), M6LAR.map((m) => alt(m.x, m.z))));
    { const g = new THREE.Group(), koy = (m, d) => { const a = m.grup || m; a.position.copy(d.p); a.quaternion.copy(d.q); g.add(a); }; koy(brk(), { p: V(0, 0, 0), q: Q() }); koy(mot(), { p: V(0, 0, 0), q: Q() }); koy(kaplin(KAPLIN.setX).grup, this.yk('kp')); for (const i of [0, 1]) { koy(matla(civata(M4, O.boy4)), this.yk('m4', i)); koy(somun(M4), this.yk('sm', i)); } for (let i = 0; i < 4; i++) koy(matla(civata(M3, O.deney.m35.boy)), this.yk('m3', i)); koy(matla(civata(M4, O.boy4)), this.yk('tc')); const tl = new Tel('as', this.soket.toArray()); tl.ciz(1); g.add(tl.g); const et = etiket(ETIKET.as); koy(et, this.etiketYer(tl)); this.asYer = g; g.position.copy(this.KY.as.p); r.add(g); }
    const tk = sahne.katman.teker.grup, b = V_.yer.teker; tk.removeFromParent(); tk.position.set(-(b[0] + b[3]) / 2, -O.milY, -O.milZ); const lastik = () => { const g = new THREE.Group(); g.add(tk.clone(true)); this.tirnak(g); return g; }; { const g = lastik(); g.position.set(this.H.lastikMerkez - O.x0, 0, 0); this.asYer.add(g); }
    e('robot', r); this.tel = {};
    for (const k of SIRALI) { e('bk_' + k, brk()); e('mt_' + k, mot()); this.tel[k] = new Tel(k, this.soket.toArray()); e('tl_' + k, this.tel[k].g); e('et_' + k, etiket(ETIKET[k])); const p = kaplin(KAPLIN.setX); e('kp_' + k, p.grup, { set: p.vida }); for (const i of [0, 1]) { e(`m4_${k}_${i}`, matla(civata(M4, O.boy4))); e(`sm_${k}_${i}`, somun(M4)); } for (let i = 0; i < 4; i++) e(`m3_${k}_${i}`, matla(civata(M3, O.deney.m35.boy))); }
    for (const i of [0, 1]) e('omni' + i, omni()); e('lastik', lastik()); for (const k of SIRALI) e('tc_' + k, matla(civata(M4, O.boy4))); for (const i of [0, 1]) { e('gobek' + i, gobek()); for (let j = 0; j < 3; j++) e(`v335_${i}_${j}`, matla(civata(M3, M3UZUN.boy))); }
    e('alyan3', alyan(3, '#c2572b')); e('alyan25', alyan(2.5, '#2f6f9e')); e('alyan2', alyan(2, '#4d8a4a')); e('anahtar', anahtar());
  }
  /** Lastiğin tırnakları (3. bölümdeki gibi, yalnız görünüm) */
  tirnak(g) { const n = 26, a = new THREE.InstancedMesh(new THREE.BoxGeometry(17, 3.4, 7.5), mal('#1f2022', { roughness: 0.9 }), n * 2), M = new THREE.Matrix4(), K = () => new THREE.Matrix4(); for (let i = 0; i < n * 2; i++) { const s = i % 2 ? 1 : -1; a.setMatrixAt(i, M.makeRotationX(i * PI / n).multiply(K().makeTranslation(s * 11, 60.8, 0)).multiply(K().makeRotationY(s * 0.35))); } a.castShadow = a.receiveShadow = true; g.add(a); }
  // ------------------------------------------------------------ köşe yereli
  /** Takılı parçanın köşe yerelindeki duruşu. ac: başın ya da somunun açıklığı (mm) */
  yk(t, i = 0, ac = 0) {
    const O = this.O, L = this.L; switch (t) {
      case 'm4': { const q = O.m4[i]; return durus(L(q.x, q.basYuz - ac, q.z), ASAGI, X_); } case 'sm': { const q = O.m4[i]; return durus(L(q.x, O.plakaUst + ac, q.z), Y_, X_); } case 'm3': { const q = O.m3[i]; return durus(L(O.m3bas + ac, q.y, q.z), X_, Y_); }
      case 'tc': return durus(V(O.tc.yuz - O.x0 + ac, 0, 0), X_, Y_); case 'kp': return { p: V(KAPLIN.bas + ac, 0, 0), q: Q() }; case 'omni': return { p: V(this.H.omniMerkez - O.x0 + ac, 0, 0), q: Q() }; case 'lastik': return { p: V(this.H.lastikMerkez - O.x0 + ac, 0, 0), q: Q() };
      case 'braket': { const c = V(O.m4[0].x - O.x0, O.plakaAlt - O.milY, 0), q = Q().setFromAxisAngle(Y_, i * PI / 2); return { p: c.clone().sub(c.clone().applyQuaternion(q)).add(V(0, -ac, 0)), q }; } case 'motor': return { p: V(-ac, 0, 0), q: Q().setFromAxisAngle(X_, i * PI / 2) };
    } return { p: V(0, 0, 0), q: Q() };
  }
  etiketYer(t) { const u = Math.abs(t.yon.y) > 0.8 ? V(-1, 0, 0) : Y_; return durus(t.uc.clone().addScaledVector(t.yon, -3), t.k > 0.5 ? V(-0.35, 0.9, 0.2) : V(-0.9, 0.1, 0.4), u); }
  // ------------------------------------------------------------ çerçeveler
  /** Robot: 'sag' | 'sol' yanı yukarı, 'ayak' tekerlerinin üstünde */
  F(S = this.S) { const d = DURUS[S.ayakta ? 'ayak' : S.yuz ? 'sol' : 'sag'], f = eksenler(V(...d.p), d.x, d.y, d.z); return S.yana ? this.yanaK(f, 1) : f; }
  /** Öbür yana yatırma: robot boyunca yarım tur, kalkıp iner */
  cevirK(k) { const f = this.F({ yuz: false }); f.q.premultiply(Q().setFromAxisAngle(Z_, PI * k)); f.p.y += Math.sin(k * PI) * 380; return f; }
  kaldirK(k) { const a = this.F({ yuz: true }), b = this.F({ yuz: true, ayakta: true }), d = ara(a, b, k); d.p.y += Math.sin(k * PI) * 170; d.p.z -= Math.sin(k * PI) * 60; return d; }
  /** Ön uç yana: arka iki lastiğin arasındaki nokta çevresinde küçük dönüş */
  yanaK(f, k) { const c = V(0, 0, KOSE.al.z).applyQuaternion(f.q).add(f.p), q = Q().setFromAxisAngle(Y_, -0.2 * k); return { p: f.p.clone().sub(c).applyQuaternion(q).add(c), q: q.multiply(f.q) }; }
  KF(k, S = this.S) { return kat(this.F(S), this.KY[k]); }
  yerel(f, x, y, z) { return V(x, y, z).applyQuaternion(f.q).add(f.p); }
  cad(x, y, z, S = this.S) { return this.yerel(this.F(S), x, y, z); }
  // ------------------------------------------------------------ adlar
  ay(id) { const [t, k, i] = id.split('_'); return { t, k, i: +(i || 0) }; }
  /** Bu parça durumda takılı mı */
  takili(id, S) {
    const { t, k, i } = this.ay(id), n = S.k[k]?.n; switch (t) { case 'bk': return n > 0; case 'mt': return n > 3; case 'tl': return true; case 'et': return S.k[k].etiket; case 'kp': return n > 6; case 'm4': case 'sm': return n > 1; case 'm3': return n > 4; case 'tc': return n > 9; case 'v335': return +k ? S.iki : S.gob === 'bir' ? i === 0 : S.gob === 'elle' || S.gob === 'siki'; case 'gobek0': return S.gob !== 'yok'; case 'gobek1': return S.iki; }
    const q = SIRALI.find((a) => TEK[a] === id); return q ? S.k[q].n > 8 : false;
  }
  kose(id) { return SIRALI.find((a) => TEK[a] === id); }
  adi(id, S) {
    const { t, k } = this.ay(id), v = this.takili(id, S); switch (t) { case 'bk': return v ? 'brakett:' + k : 'braket'; case 'mt': return v ? 'motort:' + k : 'motor'; case 'tl': return S.k[k].n < 4 ? 'motor' : S.k[k].tel ? 'telt:' + k : 'tel'; case 'et': return v && S.k[k].n > 10 && !S.k[k].tel ? 'tel' : (v ? 'etkt:' : 'etk:') + k; case 'kp': return v ? 'kaplint:' + k : 'kaplin'; case 'm4': case 'tc': return v ? 'm4t:' + k : 'm4'; case 'sm': return v ? 'somunt:' + k : 'somun'; case 'm3': return v ? 'm3t:' + k : 'm3'; case 'v335': return v ? 'm335t' : 'm335'; case 'gobek0': case 'gobek1': return 'gobek'; }
    const q = this.kose(id); return q && v ? 'tekert:' + q : id.startsWith('omni') ? 'omni' : id;
  }
  somut(n, S = this.S) {
    const [a, b] = n.split(':'), k = b || aktif(S) || (S.yuz ? 'ol' : 'os'), s = S.k[k] || S.k.os; switch (a) { case 'braket': case 'brakett': return 'bk_' + k; case 'motor': case 'motort': return 'mt_' + k; case 'kaplin': case 'kaplint': return 'kp_' + k; case 'tel': return (s.etiket && !s.tel ? 'et_' : 'tl_') + k;   /* kablo, ucundaki etiketten tutulur */ case 'telt': return 'tl_' + k; case 'etk': case 'etkt': return 'et_' + k; case 'm4': return s.n < 2 ? `m4_${k}_0` : 'tc_' + k; case 'm4t': return `m4_${k}_0`; case 'm3': return `m3_${k}_${CAPRAZ_SIRA[0]}`; case 'm3t': return `m3_${k}_0`; case 'somun': case 'somunt': return `sm_${k}_0`; case 'm335': return S.gob === 'bir' ? 'v335_0_1' : 'v335_0_0'; case 'm335t': return 'v335_0_0'; case 'gobek': return S.gob === 'yok' ? 'gobek0' : 'gobek1'; case 'tekert': return TEK[k]; case 'omni': return S.gob !== 'siki' ? 'omni0' : !S.iki ? 'omni1' : S.k.os.n > 8 ? 'omni1' : 'omni0'; } return n;
  }
  gorunur(id, S) { return !S.ayakta || id === 'robot' || this.takili(id, S) || (id.startsWith('gobek') || id.startsWith('v335')); }
  // ------------------------------------------------------------ duruşlar
  yat(x, z, h, a = 0) { return durus(V(x, h, z), V(Math.cos(a), 0, Math.sin(a)), Y_); }
  /** Tepsideki omni: motor yanı altta. Göbek parçasının üstünde flanş kadar yukarıda */
  gobUst(i) { const [x, z] = YER['gobek' + i]; return durus(V(x, -GOBEK.bas, z), Y_, X_); }
  omniYon(d, y) { const e = { p: d.p.clone(), q: d.q.clone() }; e.q.multiply(Q().setFromAxisAngle(X_, y * PI / 3)); return e; }
  /** Yönü sorulan parça tepside de o yönde durur */
  yonu(is) { return yonIsi(this.S) === is ? this.S.yon : 0; }
  acikY(id) { const { t, k, i } = this.ay(id), S = this.S; if (this.acO[id] !== undefined) return this.acO[id]; const n = S.k[k]?.n; return t === 'sm' ? (n === 2 ? this.O.somun.elle : 0) : t === 'm3' ? (n === 5 ? ELLE.m3 : 0) : t === 'tc' ? (n === 10 ? ELLE.tc : 0) : t === 'v335' ? (k === '0' && ['bir', 'elle'].includes(S.gob) ? ELLE.gv : 0) : (void i, 0); }
  v335Yer(j, ac) { const w = (GOBEK.somun + j * 120) * der, r = OMNI.daire / 2; return durus(V(OMNI.plaka / 2 + M3.pulH + ac, r * Math.cos(w), r * Math.sin(w)), X_, Y_); }
  ana(id, S) {
    if (this.elde === id) return null; const { t, k, i } = this.ay(id), rob = (d) => ({ id: 'robot', d: kat(this.KY[k], d) }); if (t === 'tl') return { id: 'mt_' + k, d: { p: V(0, 0, 0), q: Q() } }; if (!this.takili(id, S)) return null;
    switch (t) { case 'et': return { id: 'tl_' + k, d: this.etiketYer(this.tel[k]) }; case 'bk': case 'mt': return rob({ p: V(0, 0, 0), q: Q() }); case 'kp': return rob(this.yk('kp')); case 'm4': case 'sm': case 'm3': case 'tc': return rob(this.yk(t, i, this.acikY(id))); case 'v335': return { id: 'omni' + k, d: this.v335Yer(i, this.acikY(id)) }; case 'gobek0': return { id: 'omni0', d: { p: V(0, 0, 0), q: Q() } }; case 'gobek1': return { id: 'omni1', d: { p: V(0, 0, 0), q: Q() } }; }
    const q = this.kose(id); return q ? { id: 'robot', d: kat(this.KY[q], this.yk(id === 'lastik' ? 'lastik' : 'omni')) } : null;
  }
  hedefDurus(id, S) {
    const { t, k, i } = this.ay(id), s = SIRALI.indexOf(k), Y = YER; switch (t) {
      case 'robot': return this.F(S); case 'bk': { const d = eksenler(V(Y.braket[0] + s * 50, this.O.plakaAlt - this.O.milY + 0.6, Y.braket[1]), [0, 0, 1], [0, -1, 0], [1, 0, 0]); d.q.multiply(Q().setFromAxisAngle(Y_, this.yonu('braket:' + k) * PI / 2)); return d; }
      case 'mt': { const d = durus(V(Y.motor[0] + s * 50, 26.5, Y.motor[1]), V(0.12, 0, 0.99), ASAGI); d.q.multiply(Q().setFromAxisAngle(X_, this.yonu('motor:' + k) * PI / 2)); return d; } case 'kp': return durus(V(Y.kaplin[0], 6.2, Y.kaplin[1] + s * 26), V(0.96, 0, 0.28), Y_); case 'et': return durus(V(Y.etk[0], 2.4, Y.etk[1] + s * 26), X_, V(0, 0.25, -0.97));
      case 'm4': return this.yat(Y.m4[0] + (s * 2 + i) % 3 * 26, Y.m4[1] + Math.floor((s * 2 + i) / 3) * 16, M4.basR + 1, 0.15); case 'tc': return this.yat(Y.m4[0] + s * 26, Y.m4[1] + 34, M4.basR + 1, 0.15); case 'sm': return durus(V(Y.somun[0] + (s * 2 + i) % 3 * 18, 0.1, Y.somun[1] + Math.floor((s * 2 + i) / 3) * 16), Y_, X_); case 'm3': return this.yat(Y.m3[0] + i * 14, Y.m3[1] + s * 18, M3.basR + 0.8, 1.2);
      case 'v335': return this.yat(Y.m335[0] + k * 11, Y.m335[1] + i * 43, M3.basR + 0.8, -PI / 2); case 'gobek0': return this.gobUst(0); case 'gobek1': return this.gobUst(1); case 'lastik': return durus(V(Y.lastik[0], 29.4, Y.lastik[1]), Y_, X_); case 'omni0': case 'omni1': { const j = +id[4]; if (j ? S.iki : S.gob !== 'yok') return this.gobUst(j); const d = durus(V(Y[id][0], OMNI.en / 2 + 0.4, Y[id][1]), Y_, X_); return j ? (S.gob === 'siki' ? this.omniYon(d, this.yonu('omni-iki')) : d) : this.omniYon(d, this.yonu('omni-bir')); }
      case 'alyan3': case 'alyan25': case 'alyan2': return durus(V(Y[id][0], 2, Y[id][1]), Z_, X_); case 'anahtar': return durus(V(Y.anahtar[0], 0.3, Y.anahtar[1]), Y_, X_);
    }
  }
  // ------------------------------------------------------------ vida ve alyan
  /** Köşe yerelindeki duruş → dünyada yüz */
  yuzu(f, d) { const e = kat(f, d); return { p: e.p, d: X_.clone().applyQuaternion(e.q), y: Y_.clone().applyQuaternion(e.q) }; }
  omniF(i) { const o = this.n['omni' + i]; return { p: o.p, q: o.q }; }
  vidaYuz(h) { const [a, k] = h.split(':'), f = () => this.KF(k); switch (a) { case 'bd': return this.yuzu(f(), this.yk('m4', 0)); case 'mh': return this.yuzu(f(), this.yk('m3', CAPRAZ_SIRA[0])); case 'td': return this.yuzu(f(), this.yk('tc')); case 'gv': return this.yuzu(this.omniF(0), this.v335Yer(k === 'kalan' ? 1 : 0, 0)); } return null; }
  /** Yerel başın üstü + dışa yön → alyan yuvası */
  yuva(f, p, d, yv, c, uzun) { const [u, v] = dikler(d), o = this.ucDunya(f, p.clone(), V(...d), V(...u), V(...v), yv, c); o.uzun = !!uzun; return o; }
  uc(h, i) {
    const [a, k] = h.split(':'), O = this.O, L = this.L, s = this.V.sigma[k]; switch (a) {
      case 'bs': { const j = i ?? 0, q = O.m4[j]; return this.yuva(this.KF(k), L(q.x, q.basUst, q.z), [0, -1, 0], M4.yuva, s[`m4:${j}|`]); } case 'ms': { const j = i ?? CAPRAZ_SIRA[0], q = O.m3[j]; return this.yuva(this.KF(k), L(O.m3ust + (this.acO[`m3_${k}_${j}`] ?? (this.S.k[k].n === 5 ? ELLE.m3 : 0)), q.y, q.z), [1, 0, 0], M3.yuva, s[`m3:${j}|m`]); }
      case 'set': return this.yuva(this.KF(k), V(KAPLIN.bas + KAPLIN.setX, -O.setUst, 0), [0, -1, 0], 1.4, s['set|mk']); case 'ts': return this.yuva(this.KF(k), V(O.tc.ust - O.x0 + (this.acO['tc_' + k] ?? (this.S.k[k].n === 10 ? ELLE.tc : 0)), 0, 0), [1, 0, 0], M4.yuva, s['tc|mkt'], TEK[k] === 'lastik');
      case 'gs': { const j = i ?? 0, d = this.v335Yer(j, this.acikY('v335_0_' + j)); return this.yuva(this.omniF(0), d.p.clone().add(V(M3.basH, 0, 0)), [1, 0, 0], M3.yuva, { yay: [200, 200] }); }
    } return null;
  }
  vidaYol(is) { const a = is.id.split(':')[0]; return is.nesne.startsWith('alyan') ? { d0: 1, d1: 0, adim: 1 } : a === 'm4' ? { d0: 13, d1: 0, adim: M4.adim } : a === 'm3' ? { d0: 4, d1: ELLE.m3, adim: M3.adim } : a === 'tc' ? { d0: 9, d1: ELLE.tc, adim: M4.adim } : { d0: 8, d1: ELLE.gv, adim: M3.adim }; }
  toplu(is) {
    const [a, k] = is.id.split(':'); if (is.id === 'uzunsik') return [0, 1, 2].map((i) => ({ ac: 'v335_0_' + i, bas0: ELLE.gv, ...this.uc('gs', i) })); if (is.id === 'uzun:1') return [1, 2].map((i) => ({ id: 'v335_0_' + i, h: is.hedef, ac: ELLE.gv, yuz: this.yuzu(this.omniF(0), this.v335Yer(i, 0)) })); const f = this.KF(k);
    if (a === 'm4') return [0, 1].map((i) => ({ id: `m4_${k}_${i}`, h: is.hedef, ac: 0, sm: i, yuz: this.yuzu(f, this.yk('m4', i)) })); if (a === 'm3') return CAPRAZ_SIRA.map((i) => ({ id: `m3_${k}_${i}`, h: is.hedef, ac: ELLE.m3, yuz: this.yuzu(f, this.yk('m3', i)) }));
    if (a === 'm4sik') return [0, 1].map((i) => ({ ac: `sm_${k}_${i}`, bas0: this.O.somun.elle, anahtar: i, ...this.uc('bs:' + k, i) })); return CAPRAZ_SIRA.map((i) => ({ ac: `m3_${k}_${i}`, bas0: ELLE.m3, ...this.uc('ms:' + k, i) }));
  }
  /** Bu işte yerini iş boyunca bizim verdiğimiz parçalar */
  donen(is) { const [a, k] = is.id.split(':'), l = is.tip === 'toplu' && !is.nesne.startsWith('alyan') ? this.toplu(is).slice(1).map((c) => c.id) : []; if (a === 'm4') l.push(`sm_${k}_0`, `sm_${k}_1`); if (a === 'm4sik') l.push('anahtar'); return l; }
  topluKare(is, i, w, tp) {
    const [a, k] = is.id.split(':'); if (tp[0].id) { for (let j = 0; j < i; j++) this.koy(tp[j + 1].id, this.vidaDurus(tp[j].h, tp[j].ac, null, tp[j])); if (a === 'm4') for (const j of [0, 1]) if (j <= i) this.koy(`sm_${k}_${j}`, kat(this.KF(k), this.yk('sm', j, this.O.somun.elle + (j < i ? 0 : 8 * (1 - w))))); return; }
    tp.forEach((c, j) => { this.acO[c.ac] = c.bas0 * (1 - (j < i ? 1 : j === i ? w : 0)); const an = this.ana(c.ac, this.S); if (an) this.n[c.ac].ana = an; }); if (a === 'm4sik') this.koy('anahtar', this.anahtarYer(k, i, this.acO[tp[i].ac])); this.yerles();
  }
  /** 7 mm anahtar: ağzı plakanın arkasındaki somunda, sapı yukarı */
  anahtarYer(k, i, ac) { const d = kat(this.KF(k), this.yk('sm', i, ac)), x = X_.clone().applyQuaternion(d.q); return durus(d.p.clone().addScaledVector(x, 0.4), x, V(i ? 0.45 : -0.45, 0.89, 0)); }
  vidaKare(is, k) { const [a, q] = is.id.split(':'); if (a === 'tcsik') { const id = 'tc_' + q; this.acO[id] = ELLE.tc * (1 - k); this.n[id].ana = this.ana(id, this.S); } if (a === 'set') this.setK = [q, k]; this.sonra(this.S); }
  // ------------------------------------------------------------ yaklaşma, hedef
  yaklas(n, h, uzak = 0) {
    const [a, k] = h.split(':'), id = this.somut(n); if (n.startsWith('alyan')) { const c = this.uc(h); if (!c) return null; const y = c.yay ? c.yay[0] + c.yay[1] * 0.9 : 90; return this.alyanDurus(n, c.bas, c.d, y, { uzun: c.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    if (a === 'gb') { const d = this.omniYon(this.gobUst(id === 'omni1' ? 1 : 0), this.S.yon); d.p.y += uzak; return d; } if (a === 'tu') { const m = this.n['mt_' + k], d = kat({ p: m.p, q: m.q }, this.etiketYer(this.tel[k])); d.p.y += uzak; return d; } if (/^m[34]/.test(n)) { const y = this.vidaYuz(h); return y && this.vidaDurus(h, { bd: 13, mh: 4, td: 9, gv: 8 }[a] + uzak, id); }
    const f = this.KF(k); switch (a) { case 'br': return kat(f, this.yk('braket', this.S.yon, uzak)); case 'mt': return kat(f, this.yk('motor', this.S.yon, uzak)); case 'mil': return kat(f, this.yk('kp', 0, uzak)); case 'uc': return kat(f, this.yk(n === 'lastik' ? 'lastik' : 'omni', 0, uzak)); } return null;
  }
  hedefNokta(h, n) {
    const [a, k] = h.split(':'); if (n?.startsWith('alyan')) { const c = this.uc(h); if (c) return c.bas.clone(); } if (a === 'cek' || a === 'bak') return this.tut(n); const y = this.vidaYuz(h); if (y) return y.p.clone().addScaledVector(y.d, 3); if (a === 'gb') { const [x, z] = YER['gobek' + (this.S.gob === 'yok' ? 0 : 1)]; return V(x, -GOBEK.bas + GOBEK.uc, z); }
    if (a === 'tu') { const m = this.n['mt_' + k]; return this.tel[k].uc.clone().applyQuaternion(m.q).add(m.p); } const f = this.KF(k), O = this.O; return a === 'br' ? this.yerel(f, O.m4[0].x - O.x0, O.plakaAlt - O.milY, 0) : a === 'mt' ? this.yerel(f, -2, 0, 0) : a === 'mil' ? this.yerel(f, MOTOR.mil - 2, 0, 0) : a === 'uc' ? this.yerel(f, KAPLIN.bas + KAPLIN.boy, 0, 0) : V(0, 0, 0);
  }
  cekYol(is, id) { const [a, k] = is.id.split(':'); if (is.id === 'cevir') return { yon: V(-1, 0, 0), son: 300 }; if (is.id === 'kaldir') return { yon: Y_.clone(), son: 300 }; if (is.id === 'yana') return { yon: V(-0.1, 0, 1).normalize(), son: 90 }; if (a === 'tel') { const m = this.n['mt_' + k], t = this.tel[k], u = t.eB[t.eB.length - 1].clone().sub(t.eA[t.eA.length - 1]).applyQuaternion(m.q); return { yon: u.normalize(), son: 90 }; } void id; return { yon: V(0, 1, 0), dayan: true }; }
  cekKoy(l) {
    const a = l.is.id.split(':')[0], k = l.k; if (a === 'cevir') { this.koy('robot', this.cevirK(yumusak(k))); this.sahne.yanTakoz.visible = k < 0.04 || k > 0.96; return true; } if (a === 'kaldir') { this.koy('robot', this.kaldirK(yumusak(k))); this.sahne.yanTakoz.visible = k < 0.04; this.sahne.tepsiG.visible = false; for (const id in this.n) if (!this.gorunur(id, { ...this.S, ayakta: true })) this.n[id].g.visible = false; return true; } if (a === 'yana') { this.koy('robot', this.yanaK(this.F({ yuz: true, ayakta: true }), yumusak(k))); return true; } if (a === 'tel') { this.telKoy(l.is.id.split(':')[1], k); return true; } return false;
  }
  telKoy(k, t) { this.tel[k].ciz(t); const o = this.n['et_' + k]; if (o.ana) o.ana = { id: 'tl_' + k, d: this.etiketYer(this.tel[k]) }; const m = this.n['mt_' + k], l = this.n['tl_' + k]; l.p.copy(m.p); l.q.copy(m.q); }
  inceleBas() { return { uzak: 330, egim: 0.1, don: -PI / 2 + 0.25, yon: [V(0, 0, 1), 0.93] }; }
  tutYerel(id) {
    const { t, k } = this.ay(id), S = this.S; switch (t) { case 'robot': return S.ayakta ? V(-RAY_DIS, 104, 250) : S.yuz ? V(-RAY_DIS, 104, S.cek ? 60 : 0) : V(RAY_DIS, 104, 0); case 'bk': return V(-14, 24, 0); case 'mt': return V(-36, 7, 0); case 'tl': return this.tel[k].uc.clone(); case 'et': return V(20, 0, 0); case 'kp': return V(15, 0, 0); case 'm4': case 'tc': return V(-5, 0, 0); case 'sm': return V(2.5, 0, 0); case 'm3': return V(-1, 0, 0); case 'v335': return V(-12, 0, 0); case 'alyan3': return V(18, 44, 0); case 'alyan25': return V(16, 39, 0); case 'alyan2': return V(15, 35, 0); case 'anahtar': return V(2, 60, 0); case 'omni0': case 'omni1': case 'lastik': return this.takili(id, S) ? V(20, -45, 0) : V(16, 0, 44); } return V(0, 0, 0);
  }
  yerinde(is) { void is; return false; }
  /** Elle toplu takılanlar yerlerine: adı aynı parçalar yer değiştirirken uçuşmasın */
  otur(is, S) { const [a, k] = is.id.split(':'), l = is.tip !== 'toplu' || is.nesne.startsWith('alyan') ? [] : is.id === 'uzun:1' ? ['v335_0_1', 'v335_0_2'] : a === 'm4' ? ['m4', 'sm'].flatMap((t) => [0, 1].map((i) => `${t}_${k}_${i}`)) : [0, 1, 2, 3].map((i) => `m3_${k}_${i}`); this.acO = {}; for (const id of l) { const o = this.n[id]; o.ana = this.ana(id, S); if (!o.ana) continue; o.anaT = 1; const m = this.n[o.ana.id]; this.koy(id, kat({ p: m.p, q: m.q }, o.ana.d)); } }
  // ------------------------------------------------------------ durumdan görünüş
  sonra(S) {
    if (!this.serbest.size && !this.elde) { this.acO = {}; this.setK = null; } const rob = this.elde === 'robot'; this.sahne.tepsiG.visible = !S.ayakta; if (!rob) this.sahne.yanTakoz.visible = !S.ayakta;
    for (const k of SIRALI) { this.telKoy(k, S.k[k].tel ? 1 : 0); this.n['kp_' + k].set.position.y = S.k[k].n > 7 ? 0 : this.setK?.[0] === k ? -1.3 * (1 - this.setK[1]) : -1.3; }
  }
}
export { koseTam, YONLU, yerele };
