// "Dirsek ve el" bölümünün üç boyutlu dünyası: yalnız masa. Sağ ön kol solda, sol ön kol sağda, arkaları yukarı, dirsek uçları masadan taşar; parçalar ortada. Yerler dirsek-el-olcu.js, sıra dirsek-el.js.
// Her modülün iki canlı değeri var: po[kol] = { a: dirsek açısı (derece), k: masadan kalkış (mm) }. Ön kol ('fk') kökdür, çatal ona dirsek ekseninde bağlıdır; öbür parçalar ana() ile bu ikisine bağlanır. Kablolar her karede duruştan çizilir.
// Parça adları (…_sag, …_sol): fk ön kol · sn dirsek somunları · ds, bs servolar · hr, hb dirsek ve bilek hornu · hv, hw vidaları · ru rulman · dc çatal · fl flanş · el el · bg kablo bağı · kc, lk kablonun tutulan yerleri · u0, u1 fişler (dirsek, bilek) · ta tahta · dv, bv, cv, pv, fv, ev vidalar, bn bilek somunları (…_no).
import * as THREE from 'three';
import { V } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, eksenler, Q, PI, der } from './ortak-dunya.js';
import { O, OBEK, yonu, YANLAR, yanS, DHORN, BHORN, RUL, ORTA, ARALIK, KABLO, TAHTA, KENAR, YUK, TEPSI, M4, M3B, lopYolu } from './dirsek-el-olcu.js';
import { SI, UST, oldu_, yonIsi } from './dirsek-el.js';
import { dikler } from '../sigma.js';
import { tepsi } from './guc-kati-dunya.js';
import { civata, somun, alyan } from '../modeller/baglanti.js';
import { bombe } from '../modeller/kat-parca.js';
import * as G_ from '../modeller/govde-parca.js';
import { ayna, yazi, rulman } from '../modeller/kol-parca.js';
import * as M from '../modeller/on-kol-parca.js';

const X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), I_ = () => Q(), don = (e, a) => Q().setFromAxisAngle(e, a), D90 = PI / 2, NOL = () => ({ p: V(0, 0, 0), q: I_() });
const UZAKLAR = { fk: 40, som: 16, dsv: 40, bsv: 40, m416: 18, kb: 14, bg: 16, horn: 20, bhorn: 20, ph1: 18, rul: 14, cat: 44, m312: 16, m38: 14, m512: 18, lk: 14, uc: 12, fl: 20, el: 40, m36: 14, alyan2: 14, alyan25: 16, alyan3: 18, alyan4: 20 }, YAKA = { fk: 90, som: 50, dsv: 60, bsv: 60, kb: 44, bg: 40, horn: 44, bhorn: 44, rul: 34, cat: 64, lk: 44, uc: 40, fl: 44, el: 60 };
/** Masadaki yerler: [x, z]; test, fis ve pil çalışılan kola göre */
const YER = { fk: { bu: [-14, 6], obur: [186, -40] }, sn: [-84, 74], ds: [-10, 76], bs: [-10, 76], vida: [46, 84], somun: [46, 58], bg: [0, 20], hr: [-60, 60], hb: [-60, 60], ru: [-84, 78], dc: { bu: [-48, -14], obur: [52, -14] }, cv: [20, 92], fv: [20, 66], pv: [-40, 92], fl: [-66, 40], el: { bu: [-14, -20], obur: [140, -44] }, ev: [74, 66], test: { sag: [-210, 110], sol: [185, 110] }, pil: { sag: [-125, 110], sol: [267, 110] }, ph1: [-78, 128], ph1b: [-215, 128], alyan2: [-90, 150], alyan25: [-26, 150], alyan3: [44, 150], alyan4: [122, 150] };
/** Sürme yolları; vidaların elle takılınca kalan açıklığı; modülün denerken kalkışı */
const YOLU = { ds: 84, bs: 78, cat: 88, el: 62 }, ELLE = 1.2, KALK = 62;
export const tezgah = (sahne) => tepsi(sahne, TEPSI, null);
/** Sağ kolda ayrı olan işin sol kolda hangi işin içinde kaldığı */
const SOLDA = { som: 'fk:sol', dsik: 'dv:sol', bsik: 'bv:sol', bag: 'kb:sol', borta: 'orta:sol', bhv: 'bh:sol', rul: 'horn:sol', psik: 'pim:sol', del: 'lop:sol', dene: 'lop:sol', fv: 'fl:sol' };
/** Bu iş bu kolda bitti mi */
export const bitti = (S, is, s) => oldu_(S, s === 'sag' ? (SI.sag.includes(is) ? is : is + ':sag') : SOLDA[is] || is + ':sol');
/** Masadaki parça hangi işler sıradayken görünür: [ilk iş, takılmıyorsa son iş] çiftleri */
const PENCERE = { sag: { fk: ['fk:sag'], sn: ['fk:sag'], ds: ['fk:sag'], dv: ['fk:sag'], bs: ['dsik'], bv: ['dsik'], bn: ['dsik'], bg: ['bsik'], hr: ['bag'], hb: ['borta'], test: ['kb:sag', 'bhv'], pil: ['kb:sag', 'bhv'], ph1: ['borta', 'bhv', 'cat:sag', 'hv:sag'], ru: ['bhv'], dc: ['bhv'], cv: ['bhv'], fv: ['bhv'], pv: ['hv:sag'], fl: ['dene'], el: ['fv'], ev: ['fv'] }, sol: { fk: ['fk:sol'], ds: ['fk:sol'], dv: ['fk:sol'], bs: ['dv:sol'], bv: ['bs:sol'], bn: ['bs:sol'], hr: ['kb:sol'], hb: ['bh:sol'], test: ['bv:sol', 'bh:sol'], pil: ['bv:sol', 'bh:sol'], ph1: ['cat:sol', 'hv:sol'], ru: ['bh:sol'], dc: ['bh:sol'], cv: ['bh:sol'], pv: ['hv:sol'], fl: ['pim:sol'], el: ['lop:sol'], ev: ['lop:sol'] } };
/** Sağ kolda çalışırken de duran sol parçalar (yanlış seçilebilsin): [ilk, son iş] */
const TUZAK = { fk: ['fk:sag', 'fk:sag'], dc: ['bhv', 'cat:sag'], el: ['fv', 'el:sag'], cv: ['dene', 'fv'] };
const VIDA = Object.keys(OBEK), ANA = { fk: 'fk', dc: 'dc' };

export class DirsekElDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = 0; this.acO = {}; this.po = { sag: { a: ORTA, k: 0 }, sol: { a: ORTA, k: 0 } }; this.cekT = -9; this.mil = {}; for (const s of YANLAR) this.mil[s] = { d: 35 * der, b: 35 * der };
    const e = (id, m, o = {}) => this.ekle(id, m.grup || m, { oynar: m.oynar, ...o }); e('tepsi', sahne.tepsiG?.isObject3D ? sahne.tepsiG : new THREE.Group());
    for (const s of YANLAR) { // ana parça çocuklarından önce eklenir
      const sol = s === 'sol', x = yanS(s), a = (g) => ayna(g, sol), ad = sol ? 'SOL' : 'SAĞ', yaz = (g, p, d, ust, b = 1) => { const y = yazi(ad), n = V(...d), u = V(...ust); y.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u.clone().cross(n), u, n)); y.position.set(...p); y.scale.setScalar(b); g.add(y); };
      const fk = a(M.onKol()), dc = a(M.catal()), el = a(M.el()); e('ta_' + s, M.tahta(TAHTA)); e('fk_' + s, fk); e('sn_' + s, M.somunlar(x)); e('ds_' + s, M.servo()); e('bs_' + s, M.servo()); e('hr_' + s, G_.horn()); e('hv_' + s, G_.hornVida()); e('hb_' + s, G_.horn()); e('hw_' + s, G_.hornVida()); e('dc_' + s, dc); e('ru_' + s, rulman()); e('fl_' + s, a(M.flans())); e('el_' + s, el); e('bg_' + s, M.bag(x));
      yaz(fk, this.yl(s, [226.73, 992, -4]).toArray(), [x, 0, 0], [0, 0, -1], 1.5); yaz(dc, this.yl(s, [227.93, 1092, O[2]]).toArray(), [x, 0, 0], [0, 0, -1], 0.9); yaz(el, this.yl(s, [192.03, 902, 2.7]).toArray(), [x, 0, 0], [0, 0, -1], 1.3);
      for (const t of VIDA) OBEK[t].p.forEach((_, i) => { const o = OBEK[t], c = matla(o.bombe ? { grup: bombe(o.olc, o.boy) } : t === 'cv' ? M.ikiPul(o.olc, o.boy) : civata(o.olc, o.boy)); if (c.pul) c.pul.visible = !!o.pul; e(`${t}_${s}_${i}`, c.grup); if (t === 'bv') { const n = somun(M4); matla({ grup: n }); e(`bn_${s}_${i}`, n); } });
      e('kc_' + s, M.tutamak(1)); e('lk_' + s, M.tutamak(2)); e('u0_' + s, G_.fis()); e('u1_' + s, G_.fis());
    }
    e('test', G_.test()); e('pil', G_.pil()); e('ph1', G_.tornavida()); for (const [a, s, c] of [['alyan2', 2, '#5a9c57'], ['alyan25', 2.5, '#3a7d5a'], ['alyan3', 3, '#d08a2e'], ['alyan4', 4, '#8a5fb0']]) e(a, alyan(s, c).grup);
    this.sk = {}; for (const s of YANLAR) for (const i of [0, 1]) { const k = this.sk[s + i] = G_.kabloCiz(); sahne.s.add(k.grup); } this.yol = {};
  }
  // ------------------------------------------------------------ çerçeveler
  ay(id) { const [t, s, i] = id.split('_'); return { t, s, i: +(i ?? 0) }; }
  ak(S = this.S) { return S.sag < UST.sag ? 'sag' : 'sol'; }
  /** CAD noktası (sağ kol) → parçanın kendi çerçevesinde (orijin O), bu kolda */
  yl(s, [x, y, z]) { return V(yanS(s) * (x - O[0]), y - O[1], z - O[2]); }
  /** Ön kolun masadaki duruşu. yon: 1 açık yüzü aşağı */
  F(s, yon = 0, k = this.po[s].k) { const x = yanS(s), f = eksenler([-x * KENAR, YUK + k, 0], [0, 0, x], [-x, 0, 0], [0, -1, 0]); if (yon) { f.q.multiply(don(Y_, PI)); f.p.y = YUK + k + (O[2] * 2 + 20.75 - 12.75); } return f; }
  dcD(s, a = this.po[s].a) { return { p: V(0, 0, 0), q: don(X_, a * der) }; }
  /** CAD noktası → bu modülün şimdiki duruşunda dünyadaki yeri. c: 'fk' | 'dc' */
  nk(s, c, p) { const f = c === 'dc' ? kat(this.F(s), this.dcD(s)) : this.F(s); return this.yl(s, p).applyQuaternion(f.q).add(f.p); }
  /** Bir parçanın şu anki çerçevesi: elde ya da dönerken kendisi, yoksa varacağı yer */
  cer(id) { const o = this.n[id]; if (this.elde === id || this.serbest.has(id)) return { p: o.p.clone(), q: o.q.clone() }; const a = this.ana(id, this.S); return a ? kat(this.cer(a.id), a.d) : this.hedefDurus(id, this.S); }
  vd(t, s, i, ac = 0) { const k = OBEK[t], d = yonu(t, i), n = V(yanS(s) * d[0], d[1], d[2]); return durus(this.yl(s, k.p[i]).addScaledVector(n, ac), n, Math.abs(n.y) > 0.9 ? X_ : Y_); }
  dsD(s, yon = 0) { const x = yanS(s), d = { p: V(x * (DHORN[0] - 3 - O[0]), 0, 0), q: eksenler([0, 0, 0], [0, 0, -x], [x, 0, 0], [0, -1, 0]).q }; if (yon) { d.q.premultiply(don(X_, PI)); d.p.y = 2 * (1056.85 - O[1]); } return d; }
  bsD(s, yon = 0) { const x = yanS(s), d = { p: V(0, BHORN[0] + 3 - O[1], 0), q: eksenler([0, 0, 0], [0, 0, x], [0, -1, 0], [x, 0, 0]).q }; if (yon) { d.q.premultiply(don(Y_, PI)); d.p.x = x * 2 * (195.15 - O[0]); } return d; }
  hrD(s, a = this.po[s].a) { const x = yanS(s); return { p: V(x * (DHORN[0] - O[0]), 0, 0), q: don(X_, a * der).multiply(don(Y_, x > 0 ? 0 : PI)) }; }
  hbD() { return { p: V(0, BHORN[0] - O[1], 0), q: don(Z_, -D90) }; }
  /** Çatalın ön koldaki duruşu. yon: 1 yanakları ters, 2 düz, 3 geriye bükük */
  catD(s, yon = 0, on = 0) { const x = yanS(s), q = don(X_, [ORTA, ORTA, 0, -ORTA][yon] * der), d = { p: V(0, on, 0).applyQuaternion(q), q }; if (yon === 1) { d.q.multiply(don(Y_, PI)); d.p.x = x * 2 * (190.95 - O[0]); } return d; }
  // ------------------------------------------------------------ durum
  takili(id, S) {
    const { t, s } = this.ay(id), b = (x) => bitti(S, x, s); switch (t) {
      case 'fk': return b('fk'); case 'sn': return b('som'); case 'ds': return b('ds'); case 'dv': return b('dv'); case 'bs': return b('bs'); case 'bv': case 'bn': return b('bv'); case 'kc': return b('kb'); case 'bg': return b('bag'); case 'hr': return b('horn'); case 'hb': return b('bh'); case 'hw': return b('bhv'); case 'ru': return b('rul'); case 'dc': return b('cat'); case 'cv': return b('cv'); case 'hv': return b('hv'); case 'pv': return b('pim'); case 'lk': return b('lop'); case 'u0': case 'u1': return b('del'); case 'fl': return b('fl'); case 'fv': return b('fv'); case 'el': return b('el'); case 'ev': return b('ev');
    } return false;
  }
  gorunur(id, S) {
    const { t, s } = this.ay(id), k = this.ak(S), i = S[k], w = (l) => { if (!l) return false; const L = SI[k]; for (let j = 0; j < l.length; j += 2) { const n = L.indexOf(l[j]), m = l[j + 1] ? L.indexOf(l[j + 1]) : 99; if (i >= n && i <= m) return true; } return false; }; if (t === 'tepsi' || t === 'ta' || t.startsWith('alyan')) return true;
    if (t === 'test' || t === 'pil' || t === 'ph1') return w(PENCERE[k][t]); switch (t) { case 'hv': return bitti(S, 'hv', s); case 'hw': return bitti(S, 'bhv', s); case 'u0': return bitti(S, 'ds', s); case 'u1': case 'kc': return bitti(S, 'bs', s); case 'lk': return bitti(S, 'lop', s) || (s === k && (bitti(S, 'psik', s))); }
    if (this.takili(id, S) && !(t === 'ru' && s === 'sol' && !bitti(S, 'cat', s))) return true; if (s === k) return w(PENCERE[k][t]); return s === 'sol' && k === 'sag' && w(TUZAK[t]);
  }
  /** Sıradaki iş mi */
  sira(S, id) { return (S.sag < UST.sag ? SI.sag[S.sag] : SI.sol[S.sol]) === id; }
  /** Dirsek elle gezdiriliyor mu (bu kolda) */
  gezer(S, s) { return s === 'sag' ? this.sira(S, 'dene') : S.sol === UST.sol && !S.son; }
  adi(id, S) {
    const { t, s } = this.ay(id), v = this.takili(id, S), b = (x) => bitti(S, x, s), i = (x) => (v ? x + 't' : x); if (/^(dc|ru|cv|hv|pv|lk|u0|u1)$/.test(t) && b('cat') && this.gezer(S, s)) return 'kol'; switch (t) {
      case 'fk': return v ? 'fkt' : 'fk:' + s; case 'sn': return i('som'); case 'ds': return i('dsv'); case 'bs': return i('bsv'); case 'dv': case 'bv': return i('m416'); case 'bn': return 'bsom'; case 'kc': return v ? 'kabt' : 'kb'; case 'bg': return i('bg'); case 'hr': return i('horn'); case 'hb': return v ? 'hornt' : 'bhorn'; case 'hv': case 'hw': return 'hvt'; case 'ru': return !v ? 'rul' : b('cat') ? 'rult' : 'cat:' + s; case 'dc': return v ? 'catt' : 'cat:' + s; case 'cv': return i('m312'); case 'pv': return i('m512'); case 'lk': return v ? 'kabt' : 'lk'; case 'u0': case 'u1': return v ? 'kabt' : 'uc'; case 'fl': return i('fl'); case 'fv': return i('m38'); case 'el': return v ? 'elt' : 'el:' + s; case 'ev': return i('m36'); case 'ta': return 'tahta'; case 'test': return 'tus';
    } return id;
  }
  somut(n, S = this.S) {
    if (this.n[n]) return n; const [a, b] = n.split(':'), k = this.ak(S), y = (t) => `${t}_${k}`, ilk = (...l) => l.find((t) => !this.takili(`${t}_${k}_0`, S)) || l.at(-1); switch (a) {
      case 'fk': return 'fk_' + b; case 'fkt': return y('fk'); case 'som': case 'somt': return y('sn'); case 'dsv': case 'dsvt': return y('ds'); case 'bsv': case 'bsvt': return y('bs'); case 'm416': return `${ilk('dv', 'bv')}_${k}_0`; case 'm416t': return `dv_${k}_0`; case 'bsom': return `bn_${k}_0`; case 'kb': case 'kabt': return y('kc'); case 'bg': case 'bgt': return y('bg'); case 'horn': case 'hornt': return y('hr'); case 'bhorn': return y('hb'); case 'hvt': return y(this.takili('hw_' + k, S) ? 'hw' : 'hv'); case 'rul': case 'rult': return y('ru'); case 'cat': return 'dc_' + b; case 'catt': case 'kol': return y('dc'); case 'm312': return this.takili(`cv_${k}_0`, S) && k === 'sag' ? 'cv_sol_0' : `cv_${k}_0`; case 'm312t': return `cv_${k}_0`; case 'm38': case 'm38t': return `fv_${k}_0`; case 'm512': case 'm512t': return `pv_${k}_0`; case 'lk': return y('lk'); case 'uc': return y('u0'); case 'fl': case 'flt': return y('fl'); case 'el': return 'el_' + b; case 'elt': return y('el'); case 'm36': case 'm36t': return `ev_${k}_0`; case 'tahta': return y('ta'); case 'tus': return 'test';
    } return n;
  }
  hedefNesne(n, h) { const k = this.ak(); return n === 'm416' && ['dv', 'bv'].includes(h) && !this.takili(`${h}_${k}_0`, this.S) && this.gorunur(`${h}_${k}_0`, this.S) ? `${h}_${k}_0` : null; }
  // ------------------------------------------------------------ yerler
  acik_(id, S) { if (this.acO[id] !== undefined) return this.acO[id]; const { t, s } = this.ay(id), g = { dv: 'dsik', bv: 'bsik', pv: 'psik' }[t]; return g && s === 'sag' && !bitti(S, g, s) ? ELLE : 0; }
  /** Bilek somununun ön koldaki yeri: servoya bakan yüzü kulağa dayalı */
  bnD(s, i) { const p = OBEK.bv.p[i]; return durus(this.yl(s, [p[0], OBEK.bv.somun.y, p[2]]), Y_, X_); }
  ana(id, S) {
    if (this.elde === id || !this.takili(id, S)) return null; const { t, s, i } = this.ay(id), x = yanS(s), fk = (d) => ({ id: 'fk_' + s, d }), dc = (d) => ({ id: 'dc_' + s, d }), as = V(0, 0, 1); switch (t) {
      case 'fk': return null; case 'sn': case 'bg': case 'fl': case 'el': return fk(NOL()); case 'ds': return fk(this.dsD(s)); case 'bs': return fk(this.bsD(s)); case 'bn': return fk(this.bnD(s, i)); case 'hr': return fk(this.hrD(s)); case 'hv': { const d = this.hrD(s); d.p.x = x * (DHORN[1] - O[0]); return fk(d); } case 'hb': return fk(this.hbD()); case 'hw': { const d = this.hbD(); d.p.y = BHORN[1] - O[1]; return fk(d); } case 'dc': return fk(this.dcD(s)); case 'ru': return dc({ p: V(x * (RUL[0] - O[0]), 0, 0), q: don(Y_, x * D90) });
      case 'kc': return fk(durus(this.yl(s, KABLO.centik), Y_, as)); case 'lk': return dc(durus(this.yl(s, [185, 1097, -37.4]), V(0, 0.35, 1).normalize(), V(0, 1, -0.35).normalize())); case 'u0': case 'u1': return dc(durus(this.yl(s, [185 + (t === 'u0' ? -4 : 4), 1158, O[2]]), Y_, X_));
    } return VIDA.includes(t) ? { id: `${ANA[OBEK[t].cer]}_${s}`, d: this.vd(t, s, i, this.acik_(id, S)) } : null;
  }
  anaYenile() { for (const id in this.n) if (this.n[id].ana) { const a = this.ana(id, this.S); if (a) this.n[id].ana = a; } }
  /** Parçayı masaya en alt noktasından oturtur, kutusunun ortası [x, z]'de */
  oturt(id, q, [x, z]) {
    const o = this.n[id]; if (!o.nok2) { const l = o.nok2 = [], v = V(0, 0, 0); o.g.updateMatrixWorld(true); const t = o.g.matrixWorld.clone().invert(); o.g.traverse((a) => { const p = a.isMesh && a.geometry.attributes.position; if (!p) return; const m = t.clone().multiply(a.matrixWorld), k = Math.max(1, Math.floor(p.count / 1200)); for (let i = 0; i < p.count; i += k) l.push(v.fromBufferAttribute(p, i).applyMatrix4(m).clone()); }); }
    const en = V(1e9, 1e9, 1e9), cok = V(-1e9, -1e9, -1e9), v = V(0, 0, 0); for (const p of o.nok2) { v.copy(p).applyQuaternion(q); en.min(v); cok.max(v); } return { p: V(x - (en.x + cok.x) / 2, 0.1 - en.y, z - (en.z + cok.z) / 2), q };
  }
  yonu(is) { return this.S && yonIsi(this.S) === is ? this.S.yon : 0; }
  hedefDurus(id, S) {
    const { t, s } = this.ay(id), x = yanS(s); if (t === 'tepsi') return NOL(); if (t === 'ta') return { p: V(-x * (KENAR - 57.5), 0.05, 10), q: I_() }; if (t === 'fk' && this.takili(id, S)) return this.F(s); if (/^(kc|lk|u0|u1)$/.test(t)) return this.kabloda(t, s, S); return this.masada(id, S);
  }
  masada(id, S) {
    const { t, s, i } = this.ay(id), k = this.ak(S), bu = s === k ? 'bu' : 'obur', yo = (is) => (yonIsi(S) === is + ':' + s ? S.yon : 0), f = this.F(s, 0, 0).q, sira_ = (o, b = 0) => durus(V(YER[o][0] + i * 12, b, YER[o][1]), V(0, 0, 1), Y_); if (t.startsWith('alyan')) return durus(V(YER[t][0], { alyan2: 1.5, alyan25: 1.9, alyan3: 2.2, alyan4: 2.9 }[t], YER[t][1]), Z_, X_); switch (t) {
      case 'fk': return this.oturt(id, this.F(s, yo('fk')).q, YER.fk[bu]); case 'sn': return { p: V(YER.sn[0], 0.1, YER.sn[1]), q: I_() }; case 'bg': return { p: V(YER.bg[0], 0.1, YER.bg[1]), q: I_() }; case 'ds': return this.oturt(id, f.multiply(this.dsD(s, yo('ds')).q), YER.ds); case 'bs': return this.oturt(id, f.multiply(this.bsD(s, yo('bs')).q), YER.bs); case 'dv': case 'bv': return sira_('vida', M4.basR + 0.1); case 'bn': return durus(V(YER.somun[0] + i * 12, 0.1, YER.somun[1]), Y_, X_); case 'hr': case 'hb': return this.oturt(id, don(Z_, D90), YER[t]); case 'ru': return this.takili(id, S) ? NOL() : this.oturt(id, don(X_, D90), YER.ru);
      case 'dc': return this.oturt(id, S.sag < SI.sag.indexOf('cat:sag') ? eksenler([0, 0, 0], V(0.94, 0, 0.342 * yanS(s)).toArray(), [0, -1, 0], V(0.342 * yanS(s), 0, -0.94).toArray()).q : f.multiply(this.catD(s, yo('cat')).q), YER.dc[bu]); case 'cv': case 'fv': return sira_(t, 3.6); case 'pv': return sira_('pv', 5.1); case 'ev': return sira_('ev', M3B.basR + 0.1); case 'fl': return this.oturt(id, don(X_, PI), YER.fl); case 'el': return this.oturt(id, f.multiply(don(Y_, yo('el') * PI)), YER.el[bu]);
      case 'test': return { p: V(YER.test[k][0], 0.1, YER.test[k][1]), q: I_() }; case 'pil': return { p: V(YER.pil[k][0], 0.1, YER.pil[k][1]), q: I_() }; case 'ph1': { const y = S.sag > SI.sag.indexOf('bhv') ? YER.ph1b : YER.ph1; /* çatalın vidalarını örtmesin */ return durus(V(y[0], 12.1, y[1]), X_, Y_); }
    } return { p: V(0, -45, 0), q: I_() };
  }
  // ------------------------------------------------------------ kablolar
  /** Fiş test cihazında mı: 0 dirsek, 1 bilek */
  takiliFis(S, s, i) { if (s !== this.ak(S)) return false; const l = s === 'sag' ? [['orta:sag', 'horn:sag'], ['borta', 'bh:sag', 'bhv']] : [['orta:sol'], ['horn:sol', 'bh:sol']]; return l[i].some((x) => this.sira(S, x)); }
  /** Kablonun tutulan yerleri, bağlanmadan önce */
  kabloda(t, s, S) {
    const x = yanS(s), b = (q) => bitti(S, q, s); if (t === 'kc') return durus(this.nk(s, 'fk', [176, 1004, -33]), V(-x, 0, 0), Y_); if (t === 'lk') return durus(this.nk(s, 'fk', [184, 1092, -38]), V(-x, -0.5, 0).normalize(), V(0, 1, 0)); const i = +t[1];
    if (this.takiliFis(S, s, i)) { const [a, c] = YER.test[s]; return { p: V(a + G_.TEST.pin[0] - 0.6, 0.1 + G_.TEST.pin[1], c), q: I_() }; } if (b('lop')) return durus(V(-x * (KENAR + 74), -14 + this.po[s].k, i ? 9 : -9), V(-x * 0.3, -1, 0).normalize(), Z_); return durus(V(-x * (KENAR - 40 - i * 40), 2.2, -84), V(0, 0, -1), Y_);
  }
  /** Kablo i (0 dirsek, 1 bilek): servodan fişe */
  kabloYolu(s, i) {
    const S = this.S, x = yanS(s), b = (q) => bitti(S, q, s), fk = (p) => this.nk(s, 'fk', p), dc = (p) => this.nk(s, 'dc', p), l = [], e = i ? 1 : -1, u = this.n[`u${i}_${s}`], uc = (d) => V(d, 0, 0).applyQuaternion(u.q).add(u.p), Y = V(0, e * 0.85, 0), eld = this.elde, bag = b('bag'), tasan = [];
    if (i) { const kc = this.n['kc_' + s]; if (b('kb') && eld !== kc.id) { KABLO.bilek.slice(0, bag ? 6 : 5).forEach((p) => l.push(fk(p))); if (!bag) l.push(fk([180, 1062, -15])); } else { l.push(fk(KABLO.bilek[0]), fk(KABLO.bilek[1]), fk([168, 988, -14]), V(9, 0, 0).applyQuaternion(kc.q).add(kc.p), kc.p.clone(), V(-9, 0, 0).applyQuaternion(kc.q).add(kc.p)); } } else l.push(fk(KABLO.dirsek[0]), fk(KABLO.dirsek[1]));
    if (bag) l.push(fk([KABLO.tirnak[0], KABLO.tirnak[1], KABLO.tirnak[2] + e]));
    const lk = this.n['lk_' + s], lop = b('lop') && eld !== lk.id; if (lop) { lopYolu(this.po[s].a).slice(2).forEach((p) => l.push(fk(p).add(Y))); if (b('del') && !this.serbest.has(u.id)) l.push(dc([185, 1097, -28]).add(Y), dc(KABLO.olukOrta).add(Y), dc([185 + e * 1.5, 1104, KABLO.delik[2]]), dc([185 + e * 2, 1124, KABLO.delik[2]])); else tasan.push(dc([185, 1112, -46])); }
    else if (bag && (eld === lk.id || (lk.g.visible && this.ak(S) === s))) l.push(lk.p.clone().add(Y)); else if (!(i && !b('kb'))) l.push(fk([182, bag ? 1090 : 1086, -31]));
    l.push(...tasan); if (this.takiliFis(S, s, i)) { const [a, c] = YER.test[s]; if (s === 'sag') l.push(V(-KENAR - 34, 44, 62), V(a - 88, 12, c - 6)); else l.push(V(KENAR + 26, 46, 60), V(a + 56, 9, 63), V(a - 40, 7, 68), V(a - 70, 9, c - 12)); } else if (!lop && eld !== u.id) l.push(V(-x * (KENAR - 40 - i * 40), 34, -52)); l.push(uc(-32), uc(-20)); return l.filter((p, j) => !j || p.distanceTo(l[j - 1]) > 1.5);
  }
  kablolar() { if (!this.S) return; for (const s of YANLAR) for (const i of [0, 1]) { const v = this.n[(i ? 'bs_' : 'ds_') + s], tk = this.takili(v.id, this.S) && this.elde !== v.id && !this.serbest.has(v.id); this.sk[s + i].grup.visible = tk; v.oynar.uc(!tk); if (tk) { const l = this.yol[s + i] = this.kabloYolu(s, i); this.sk[s + i].oynar.ciz(l); } else this.yol[s + i] = null; } }
  // ------------------------------------------------------------ vida, alyan
  yuzu(f, d) { const e = kat(f, d); return { p: e.p, d: X_.clone().applyQuaternion(e.q), y: Y_.clone().applyQuaternion(e.q) }; }
  vyuz(t, s, i) { return this.yuzu(this.cer(`${ANA[OBEK[t].cer]}_${s}`), this.vd(t, s, i)); }
  vidaYuz(h) { const k = this.ak(), x = yanS(k); if (h === 'hv') { const d = this.hrD(k); d.p.x = x * (DHORN[1] - O[0]); return this.yuzu(this.cer('fk_' + k), d); } if (h === 'bw') { const d = this.hbD(); d.p.y = BHORN[1] - O[1]; return this.yuzu(this.cer('fk_' + k), d); } return OBEK[h] ? this.vyuz(h, k, 0) : null; }
  uc(h, i) { const t = { da: 'dv', ba: 'bv', ps: 'pv' }[h]; if (!t) return null; const k = this.ak(), j = i ?? 0, y = this.vyuz(t, k, j), o = OBEK[t].olc, c = this.V.sigma?.[`${t}:${j}`], f = this.cer(`${ANA[OBEK[t].cer]}_${k}`), d = yonu(t, j), [u, v] = dikler(d), r = this.ucDunya(f, V(0, 0, 0), V(...d), V(...u), V(...v), o.yuva, c); r.bas = y.p.clone().addScaledVector(y.d, o.basH + this.acik_(`${t}_${k}_${j}`, this.S)); r.uzun = !!c && !c.kisa; return r; }
  vidaYol(is) { if (is.nesne.startsWith('alyan')) return { d0: 1, d1: 0, adim: 1 }; const elle = /^(dv|bv|pim):sag$/.test(is.id) ? ELLE : 0; return { hv: { d0: 5, d1: 0, adim: 0.5 }, bhv: { d0: 5, d1: 0, adim: 0.5 }, dv: { d0: 13, d1: elle, adim: 0.8 }, bv: { d0: 13, d1: elle, adim: 0.8 }, pim: { d0: 12, d1: elle, adim: 0.8 }, cv: { d0: 11, d1: 0, adim: 0.7 }, ev: { d0: 6, d1: 0, adim: 0.5 } }[is.id.split(':')[0]] || { d0: 9, d1: 0, adim: 0.7 }; }
  toplu(is) { const t = { dsik: 'dv', bsik: 'bv' }[is.id], k = this.ak(); if (t) return OBEK[t].p.map((_, i) => ({ ac: `${t}_${k}_${i}`, bas0: ELLE, son: 0, ...this.uc(is.hedef, i) })); return OBEK[is.hedef].p.map((_, i) => ({ id: `${is.hedef}_${k}_${i}`, h: is.hedef, ac: this.vidaYol(is).d1, yuz: this.vyuz(is.hedef, k, i) })); }
  donen(is) { if (is.tip !== 'toplu' || is.nesne.startsWith('alyan')) return []; const l = this.toplu(is).map((c) => c.id); return [...l.slice(1), ...(is.hedef === 'bv' ? l.map((i) => i.replace('bv', 'bn')) : [])]; }
  topluKare(is, i, w, tp) {
    if (tp[0].id) { for (let j = 0; j < i; j++) this.koy(tp[j + 1].id, this.vidaDurus(tp[j].h, tp[j].ac, null, tp[j])); if (is.hedef === 'bv') { const k = this.ak(); for (let j = 0; j <= i; j++) this.koy(`bn_${k}_${j}`, kat(this.cer('fk_' + k), this.bnD(k, j))); } return; }
    if (!tp[0].ac) return; tp.forEach((c, j) => { this.acO[c.ac] = c.bas0 + (c.son - c.bas0) * (j < i ? 1 : j === i ? w : 0); }); this.anaYenile();
  }
  vidaKare(is, k) { if (is.id === 'psik') { this.acO.pv_sag_0 = ELLE * (1 - k); this.anaYenile(); } }
  // ------------------------------------------------------------ yaklaşma, hedef, yol
  /** Bu modülün çerçevesindeki duruş ve yön, dünyada */
  yer_(s, d) { return kat(this.F(s), d); } dir(s, v) { return V(yanS(s) * v[0], v[1], v[2]).applyQuaternion(this.F(s).q); }
  yaklas(n, h, uzak = 0) {
    const s = this.ak(), x = yanS(s), yo = (is) => this.yonu(is + ':' + s), yk = (d, v) => { d.p.addScaledVector(v, uzak); return d; }, dc = (d) => kat(this.cer('dc_' + s), d), dd = (v) => V(...v).applyQuaternion(this.cer('dc_' + s).q); if (n.startsWith('alyan')) { const c = this.uc(h); if (!c) return null; const q = c.yay ? c.yay[0] + c.yay[1] * 0.9 : 90; return this.alyanDurus(n, c.bas, c.d, q, { uzun: c.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    const y = this.vidaYuz(h); if (y) return this.vidaDurus(h, (h === 'hv' || h === 'bw' ? 5 : 11) + uzak, this.somut(n)); switch (h) {
      case 'tk': return yk(this.F(s, yo('fk')), Y_); case 'cp': return yk({ p: this.nk(s, 'fk', [196, 1072, -24]), q: I_() }, Y_); case 'dy': return this.dsYer(s, yo('ds'), YOLU.ds + uzak); case 'by': return this.bsYer(s, yo('bs'), YOLU.bs + uzak); case 'ct': return yk(durus(this.nk(s, 'fk', KABLO.centik), V(-x, 0, 0), Y_), Y_); case 'tr': return yk(durus(this.nk(s, 'fk', KABLO.tirnak), Z_, Y_), Y_); case 'my': return yk(this.yer_(s, this.hrD(s, ORTA)), this.dir(s, [1, 0, 0])); case 'bm': return yk(this.yer_(s, this.hbD()), this.dir(s, [0, -1, 0]));
      case 'ra': return yk(dc({ p: V(x * (RUL[0] - O[0]), 0, 0), q: don(Y_, x * D90) }), dd([x, 0, 0])); case 'ro': return yk(dc({ p: V(x * (219.9 - 5 - O[0]), 0, 0), q: don(Y_, x * D90) }), dd([-x, 0, 0])); case 'cy': return this.catYer(s, yo('cat'), YOLU.cat + uzak); case 'ol': return yk(kat(this.F(s), kat(this.dcD(s), this.ana_('lk', s))), dd([0, 0.3, -1])); case 'dl': return yk(dc(durus(this.yl(s, [185, 1093, -30]), V(0, 0.6, 0.8), X_)), dd([0, -0.6, -0.8])); case 'fy': return yk(this.yer_(s, NOL()), this.dir(s, [0, -1, 0])); case 'ey': return this.elYer(s, yo('el'), YOLU.el + uzak);
    } return null;
  }
  ana_(t, s) { return durus(this.yl(s, [185, 1097, -37.4]), V(0, 0.35, 1).normalize(), V(0, 1, -0.35).normalize()); }
  dsYer(s, yon, on) { const d = this.yer_(s, this.dsD(s, yon)); d.p.addScaledVector(this.dir(s, [0, 0, -1]), on); return d; }
  bsYer(s, yon, on) { const d = this.yer_(s, this.bsD(s, yon)); d.p.addScaledVector(this.dir(s, [0, -1, 0]), on); return d; }
  catYer(s, yon, on) { return this.yer_(s, this.catD(s, yon, on)); }
  elYer(s, yon, on) { return this.yer_(s, { p: V(0, -on, 0), q: don(Y_, yon * PI) }); }
  hedefNokta(h, n) {
    const s = this.ak(), fk = (p) => this.nk(s, 'fk', p), dc = (p) => this.yl(s, p).applyQuaternion(this.cer('dc_' + s).q).add(this.cer('dc_' + s).p); if (n?.startsWith('alyan')) { const c = this.uc(h); if (c) return c.bas.clone(); } if (h === 'cek' || h === 'tus') return this.tut(n || 'tus'); const y = this.vidaYuz(h); if (y) return y.p.clone().addScaledVector(y.d, 2); switch (h) {
      case 'tk': return V(-yanS(s) * (KENAR - 57), TAHTA, 10); case 'cp': return fk([196, 1081.6, -6.3]); case 'dy': return fk([196, 1057, -8]); case 'by': return fk([190, 962, -8]); case 'ct': return fk(KABLO.centik); case 'tr': return fk([174, KABLO.tirnak[1], -20]); case 'my': return fk([221, O[1], O[2]]); case 'bm': return fk([O[0], 947, O[2]]); case 'ra': return dc([166, O[1], O[2]]); case 'ro': return dc([221, O[1], O[2]]); case 'cy': return this.catYer(s, 0, 40).p; case 'ol': return dc([185, 1098, -34]); case 'dl': return dc([185, 1097, -14]); case 'fy': return fk([O[0], 940, O[2]]); case 'ey': return fk([O[0], 938, O[2]]);
    } return V(0, 0, 0);
  }
  kayYol(is) { const [a] = is.id.split(':'), s = is.id.endsWith(':sol') ? 'sol' : 'sag', y = (f, L) => { const p = f(L), b = f(0); return { a: p, b, yon: b.p.clone().sub(p.p).normalize(), boy: L }; }; return { ds: () => y((o) => this.dsYer(s, 0, o), YOLU.ds), bs: () => y((o) => this.bsYer(s, 0, o), YOLU.bs), cat: () => y((o) => this.catYer(s, 0, o), YOLU.cat), el: () => y((o) => this.elYer(s, 0, o), YOLU.el) }[a](); }
  cekYol() { return { yon: V(-yanS(this.ak()) * 0.5, 1, 0).normalize(), son: 130 }; }
  /** Modül kalkar, dirsek düzden tam bükülmeye gezer, modül yerine iner */
  cekKoy(l) {
    const k = Math.min(1, l.k), s = this.ak(), P = this.po[s], yu = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, L = [[0.12, ORTA], [0.34, ARALIK[0]], [0.7, ARALIK[1]], [0.9, ORTA]]; this.cekT = this.zaman; P.k = KALK * (k < 0.5 ? yu(k / 0.16) : yu((1 - k) / 0.12)); P.a = ORTA; for (let i = 0; i < L.length - 1; i++) if (k >= L[i][0]) P.a = L[i][1] + (L[i + 1][1] - L[i][1]) * yu((k - L[i][0]) / (L[i + 1][0] - L[i][0])); this.kolYeni(); return true;
  }
  kayUc(l) { return this.tutId(l); }
  kolYeni() { for (const s of YANLAR) { const o = this.n['fk_' + s]; if (this.takili(o.id, this.S) && this.elde !== o.id && !this.serbest.has(o.id) && !o.tw) { const h = this.F(s); o.p.copy(h.p); o.q.copy(h.q); o.h = h; } } this.anaYenile(); for (let t = 0; t < 3; t++) this.anaKare(0); }
  // ------------------------------------------------------------ kare
  kur(S, hemen = false) { if (hemen) for (const s of YANLAR) this.po[s] = { a: ORTA, k: 0 }; super.kur(S, hemen); }
  sonra(S, hemen) {
    if (!this.serbest.size && !this.elde) this.acO = {}; this.anaYenile(); for (const s of YANLAR) { this.n['sn_' + s].oynar.hal(this.takili('sn_' + s, S)); this.n['bg_' + s].oynar.hal(this.takili('bg_' + s, S)); if (hemen) this.milK(s, S, 9); } const k = this.ak(S), i = ['orta:sag', 'orta:sol'].some((x) => this.sira(S, x)) || this.sira(S, 'borta'); this.n.test.oynar.led(i ? 0 : 1); this.n.ph1.oynar.vida.visible = true; if (hemen) { for (let t = 0; t < 3; t++) this.anaKare(1); this.kablolar(); } void k;
  }
  /** Servoların milleri: ortalanmadan önce 35 derece kaçık; dirseğinki horn takılınca dirsekle döner */
  milK(s, S, dt) { const m = this.mil[s], git = (a, h) => { const f = h - m[a]; m[a] += Math.sign(f) * Math.min(Math.abs(f), dt * 1.4); }; git('d', bitti(S, 'orta', s) ? 0 : 35 * der); git('b', bitti(S, 'borta', s) ? 0 : 35 * der); this.n['ds_' + s].oynar.mil(m.d + (bitti(S, 'horn', s) ? yanS(s) * (this.po[s].a - ORTA) * der : 0)); this.n['bs_' + s].oynar.mil(m.b); }
  kareKendi(dt) {
    const S = this.S; if (!S) return; if (this.zaman - this.cekT > 0.08) { let d = false; for (const s of YANLAR) { const P = this.po[s]; for (const [a, h, v] of [['a', ORTA, 75], ['k', 0, 220]]) { const f = h - P[a]; if (Math.abs(f) > 0.01) { P[a] += Math.sign(f) * Math.min(Math.abs(f), dt * v); d = true; } } } if (d) this.kolYeni(); }
    { const s = this.ak(), u = this.n['u0_' + s], v = this.n['u1_' + s]; if (this.elde === u.id || this.serbest.has(u.id)) { v.tw = null; v.p.copy(u.p).add(V(0, 0, 10)); v.q.copy(u.q); } } for (const o of Object.values(this.n)) { if (o.ana || o.id.startsWith('u1')) { o.g.position.copy(o.p); o.g.quaternion.copy(o.q); } } for (const s of YANLAR) this.milK(s, S, dt); this.kablolar();
  }
  get oynuyor() { return super.oynuyor || YANLAR.some((s) => Math.abs(this.po[s].a - ORTA) + Math.abs(this.po[s].k) > 0.05); }
  otur(is, S) { this.acO = {}; for (const id in this.n) { if (!this.takili(id, S)) continue; const o = this.n[id], yeni = !o.ana; o.ana = this.ana(id, S); if (o.ana && yeni && !/^(ds|bs|dc|el|fl)_/.test(id)) o.anaT = 1; } this.kolYeni(); }
  tutYerel(id) {
    const { t, s } = this.ay(id), y = (p) => this.yl(s, p), v = this.takili(id, this.S); switch (t) { case 'tepsi': return V(0, 0, 0); case 'ta': return V(0, 20, 0); case 'fk': return y([226, 1010, -6]); case 'sn': return v ? y([196, 1081.6, -6.3]) : V(0, 4, 0); case 'ds': case 'bs': return V(4, -18, 12); case 'dc': return this.gezer(this.S, s) || v ? y([221, 1108, O[2]]) : y([185, 1122, O[2]]); case 'fl': return y([O[0], 940.2, 9]); case 'el': return y([192, 905, 2.7]); case 'bg': return v ? y([184, KABLO.tirnak[1], -19]) : V(-28, 3, 0); case 'hr': case 'hb': return V(3.2, 0, 9); case 'hv': case 'hw': return V(2, 0, 0); case 'ru': return V(0, 6, 4); case 'u0': case 'u1': return V(-8, 2, 0); case 'test': return V(...G_.TEST.tus); case 'pil': return V(0, 18, 0); case 'ph1': return V(114, 0, 0); case 'alyan2': return V(15, 34, 0); case 'alyan25': return V(16.5, 38, 0); case 'alyan3': return V(18, 44, 0); case 'alyan4': return V(23, 49, 0); } return VIDA.includes(t) || t === 'bn' ? V(1.5, 0, 0) : V(0, 0, 0);
  }
  yerinde() { return false; }
}
