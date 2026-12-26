// "Elektronik katı ve sonarlar" bölümünün üç boyutlu dünyası: tezgâhta dik, sonra yatık duran kat; arkada altıncı bölümün bittiği robot. Tepsinin üstü y = 0. Yerler: elektronik-kati-olcu.js.
// Katın üstündeki her parça katla birlikte gider (ana): kat yerelinde y = 0 alt yüz. Tutucu yereli: robottaki yönü, arka yüz z = 0.
import { V } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, ara, eksenler, yumusak, Q, PI } from './ortak-dunya.js';
import { dikler } from '../sigma.js';
import { KAT, KART, KODLAR, BURC3, BURC25, M5LER, M6LER, SONAR, SKOD, BURC, KART_T, KVIDA, BVIDA, KVIDA25, BVIDA25, M5BOY, M6BOY, M5, M25, M3, BOMBE, TSOMUN, KATALT, INIS, TEPSI, LATA, DIK, YATIK_Z, BLOK, hesap } from './elektronik-kati-olcu.js';
import { ROBOT } from './alt-kat-olcu.js';
import { yonIsi, yuz } from './elektronik-kati.js';
import { GucKatiDunya, bitenRobot, tepsi } from './guc-kati-dunya.js';
import { civata, alyan } from '../modeller/baglanti.js';
import * as burc from '../modeller/burc.js';
import * as tsomun from '../modeller/t-somun.js';
import { bombe, kertikli, latalar } from '../modeller/kat-parca.js';
import { kat as katModeli, kart, pirinc, sonarTutucu, sensor, blok } from '../modeller/sonar-parca.js';

const H = hesap(), X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), ASAGI = V(0, -1, 0), ELLE = 0.9, UST = KAT.t, DONUK = (a) => Q().setFromAxisAngle(Y_, a), SIRT = eksenler([0, 0, 0], [1, 0, 0], [0, 0, -1], [0, 1, 0]).q;
const UZAKLAR = { burc: 14, pir: 14, m38: 16, m36: 14, m258: 14, m255: 14, alyan3: 18, alyan4: 20, alyan5: 24, kt: 36, kat: 60, m512: 18, sn: 24, m614: 20, tu: 34 }, YAKA = { kt: 44, kat: 110, sn: 50, tu: 56 };
/** Tepsideki yerler: [x, z]. Burçlar ve alt vidaları iki tahtanın arasında: kat yatmadan önce biterler */
const YER = { ar: [-292, 50], esp: [-206, 50], A: [-292, 108], B: [-206, 108], pca: [-292, 156], bno: [-176, 182], m614: [165, 28], sb: [165, 58], m512: [262, 32], alyan4: [165, 92], alyan5: [250, 92], alyan3: [208, 124], burc: [14, 128], pir: [-84, 128], m38: [14, 156], m258: [-84, 156], m36: [162, 164], m255: [250, 164], artik: [290, 124], sn: [-300, 232], sn2: [-196, 66] };
export const tezgah = (sahne) => tepsi(sahne, TEPSI, null);
/** Altıncı bölümün sonu */
const GUCSON = { yon: 0, sap: 4, bu: 3, ty: 2, ta: 2, ts: true, sk: 4, ro: 2, yat: true, k: { xl: 2, os: 2, as: 2, dc: 2 }, bak: true, pn: true, m5: 3, son: true };
export const gucKatiRobotu = (sahne, veri) => bitenRobot(sahne, veri, GucKatiDunya, GUCSON, ['panel']);
export class ElektronikKatiDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = 0; this.acO = {}; this.F = eksenler(V(...ROBOT.p), ROBOT.x, ROBOT.y, ROBOT.z); const e = (id, m, o = {}) => this.ekle(id, m.grup || m, o), viz = (o, boy, p) => { const c = matla(civata(o, boy)); c.pul.visible = !!p; return c.grup; };
    e('robot', gucKatiRobotu(sahne, V_.gucKati)); e('kat', katModeli()); e('dik', kertikli()); e('lata', latalar(LATA.l, LATA.h, LATA.d));
    for (let i = 0; i < 16; i++) { e('bu_' + i, burc.yap()); e('bv_' + i, viz(M3, BVIDA)); } for (let i = 0; i < 8; i++) { e('pi_' + i, pirinc()); e('pv_' + i, viz(M25, BVIDA25)); } for (const i of [0, 1]) { e('bx_' + i, viz(M3, BVIDA)); e('kx_' + i, viz(M25, KVIDA25)); }
    for (const k of KODLAR) { e('kt_' + k, kart(k)); KART[k].v.forEach((_, i) => e(`kv_${k}_${i}`, viz(KART[k].m === 3 ? M3 : M25, KART[k].m === 3 ? KVIDA : KVIDA25))); } for (let i = 0; i < 4; i++) e('mf_' + i, viz(M5, M5BOY, true)); for (const [a, c] of [[3, '#d08a2e'], [4, '#8a5fb0'], [5, '#3f8fb8']]) e('alyan' + a, alyan(a, c));
    for (const k of SKOD) { e('bl_' + k, blok(BLOK.w, BLOK.h, BLOK.d)); e('tu_' + k, sonarTutucu(k)); e('sn_' + k, sensor()); } for (let i = 0; i < 4; i++) { e('mb_' + i, bombe(BOMBE[6], M6BOY)); const s = tsomun.yap(); matla(s); e('sb_' + i, s.grup, { oynar: s.oynar }); }
  }
  cad(x, y, z) { return V(x, y, z).add(this.F.p); }
  ay(id) { const [t, a, b] = id.split('_'); return { t, a, i: +(b ?? a) }; }
  takili(id, S) { const { t, a, i } = this.ay(id); switch (t) { case 'bu': return S.bu > (i ? 2 : 0); case 'bv': return S.bu > (i ? 2 : 1); case 'pi': return S.pi > (i ? 2 : 0); case 'pv': return S.pi > (i ? 2 : 1); case 'kt': return S.k[a] > 0; case 'kv': return S.k[a] > 1; case 'mf': return S.m5 > (i ? 1 : 0); case 'sn': return S.sn; case 'mb': case 'sb': return S.hz; case 'tu': return S.t[a] > 0; } return false; }
  /** Kat şimdi elle tutulup götürülecekse üstündeki her parça da katı tutar */
  katTut(S) { return S.kt ? S.m5 > 2 && !S.dn : S.yat ? KODLAR.every((k) => S.k[k] === 2) : S.pi === 3; }
  sonTut(S) { return SKOD.every((k) => S.t[k] === 2) && !S.son; }
  adi(id, S) {
    const { t, a, i } = this.ay(id), v = this.takili(id, S), P = S.kt ? 'katt' : 'kat'; if (v && /^(bu|bv|pi|pv|kt|kv|mf)$/.test(t) && this.katTut(S)) return P; switch (t) {
      case 'kat': return P; case 'bu': return v ? 'burct' : 'burc'; case 'pi': return v ? 'pirt' : 'pir'; case 'bv': return v ? 'm38t' : 'm38'; case 'bx': return 'm38'; case 'pv': return v ? 'm258t' : 'm258'; case 'kx': return 'm255'; case 'kt': return (v ? 'ktt:' : 'kt:') + a; case 'kv': { const n = KART[a].m === 3 ? 'm36' : 'm255'; return v ? n + 't' : n; } case 'mf': return v ? 'm512t' : 'm512'; case 'bl': return 'blok';
      case 'tu': return v ? 'tut' : 'tu:' + a; case 'sn': return !v ? 'sn' : S.t[a] ? (this.sonTut(S) ? 'tut' : 'snt') : S.hz ? 'tu:' + a : 'snt'; case 'mb': case 'sb': { if (!v) return t === 'mb' ? 'm614' : 'tsomun'; const k = M6LER[i].k; return S.t[k] ? (this.sonTut(S) ? 'tut' : 'm614t') : 'tu:' + k; }
    } return id;
  }
  /** Vidasını bekleyen kart, yoksa sıradaki; m: 3 | 2.5 */
  vidaKarti(S, m) { return KODLAR.find((k) => KART[k].m === m && S.k[k] === 1) || KODLAR.find((k) => KART[k].m === m && !S.k[k]) || (m === 3 ? 'ar' : 'pca'); }
  somut(n, S = this.S) {
    const [a, b] = n.split(':'); switch (a) { case 'katt': return 'kat'; case 'tu': return 'tu_' + b; case 'tut': return 'tu_orta'; case 'sn': case 'snt': return 'sn_orta'; case 'burc': return S.bu ? 'bu_1' : 'bu_0'; case 'burct': return 'bu_0'; case 'pir': return S.pi ? 'pi_1' : 'pi_0'; case 'pirt': return 'pi_0'; case 'm38': return S.bu > 2 ? 'bx_0' : S.bu > 1 ? 'bv_1' : 'bv_0'; case 'm38t': return 'bv_0'; case 'm258': return S.pi > 1 ? 'pv_1' : 'pv_0'; case 'm258t': return 'pv_0';
      case 'kt': case 'ktt': return 'kt_' + b; case 'm36': return `kv_${this.vidaKarti(S, 3)}_0`; case 'm36t': return 'kv_ar_0'; case 'm255': return S.k.bno === 2 ? 'kx_0' : `kv_${this.vidaKarti(S, 2.5)}_0`; case 'm255t': return 'kv_pca_0'; case 'm512': return S.m5 ? 'mf_1' : 'mf_0'; case 'm512t': return 'mf_0'; case 'm614': case 'm614t': return 'mb_0'; case 'tsomun': return 'sb_0'; case 'blok': return 'bl_orta'; } return n;
  }
  // ------------------------------------------------------------ kat: dört duruş
  katYer(y, yon = 0) {
    switch (y) { case 'on': return eksenler([0, DIK.y + KAT.z[1], DIK.z - 2], [1, 0, 0], [0, 0, 1], [0, -1, 0]); case 'arka': return eksenler([0, DIK.y + KAT.z[1], DIK.z - 2 + KAT.t], [-1, 0, 0], [0, 0, -1], [0, -1, 0]); }
    const q = DONUK(yon * PI), o = y === 'yatik' ? V(0, LATA.h, YATIK_Z + KAT.merkez) : this.cad(0, KATALT, KAT.merkez); return { p: o.sub(V(0, 0, KAT.merkez).applyQuaternion(q)), q };
  }
  /** Kat dönerken bile hedefler varacağı yerden hesaplanır; elde taşınırken kendisinden */
  KF() { const o = this.n.kat; return this.elde === 'kat' || this.serbest.has('kat') ? { p: o.p, q: o.q } : this.hedefDurus('kat', this.S); }
  k(x, y, z) { const f = this.KF(); return V(x, y, z).applyQuaternion(f.q).add(f.p); }
  // ------------------------------------------------------------ kat yerelinde takılı yerler
  usYer(b) { return durus(V(b.x, UST, b.z), Y_, X_); }
  alYer(b, ac = 0) { return durus(V(b.x, -ac, b.z), ASAGI, X_); }
  ktYer(k, yon = 0) { const q = KART[k]; return { p: V(q.c[0], UST + BURC.boy - q.alt, q.c[1]), q: DONUK(yon * PI) }; }
  kvYer(k, i, ac = 0) { const [x, z] = KART[k].d[KART[k].v[i]]; return durus(V(x, UST + BURC.boy + KART_T + ac, z), Y_, X_); }
  mfYer(i, ac = 0) { return durus(V(M5LER[i].x, UST + M5.pulH + ac, M5LER[i].z), Y_, X_); }
  // ------------------------------------------------------------ tutucu: tepside sırtüstü, robotta rayın önünde
  tuTepsi(k) { return { p: V({ sag: -108, orta: 0, sol: 108 }[k], BLOK.h, this.S?.kt ? 66 : 356), q: SIRT.clone() }; }
  tuRay(k, on = 0) { return { p: this.cad(SONAR.x[k], SONAR.y, SONAR.z + on), q: Q() }; }
  TF(k) { const o = this.n['tu_' + k]; return this.elde === o.id || this.serbest.has(o.id) ? { p: o.p, q: o.q } : this.hedefDurus(o.id, this.S); }
  snYer(kay = 0, yon = 0) { return { p: V(kay, 0, SONAR.kanal[0] + 0.1), q: Q().setFromAxisAngle(Z_, yon * PI) }; }
  mbYer(i, ac = 0) { return durus(V(M6LER[i].o, SONAR.delikY - SONAR.y, SONAR.kalin + ac), Z_, X_); }
  /** T-somunun omzu, cıvatanın baş yüzünden: gevşekken üç diş, sıkılınca dudağın altında */
  sbYer(i, S) { const g = -(M6BOY - 3 + TSOMUN.boyunH), s = -(SONAR.kalin + H.dudak); return S.t[M6LER[i].k] ? g + (s - g) * (1 - this.bosluk('mb_' + i, S) / H.m6acik) : g; }
  bosluk(id, S) { if (this.acO[id] !== undefined) return this.acO[id]; const { t, i } = this.ay(id); return t === 'mf' ? (S.m5 > 2 ? 0 : ELLE) : t === 'mb' ? (S.t[M6LER[i].k] === 1 ? H.m6acik : 0) : 0; }
  ana(id, S) {
    if (this.elde === id || !this.takili(id, S)) return null; const { t, a, i } = this.ay(id), P = (d) => ({ id: 'kat', d }), ac = this.bosluk(id, S); switch (t) {
      case 'bu': return P(this.usYer(BURC3[i])); case 'bv': return P(this.alYer(BURC3[i])); case 'pi': return P(this.usYer(BURC25[i])); case 'pv': return P(this.alYer(BURC25[i])); case 'kt': return P(this.ktYer(a)); case 'kv': return P(this.kvYer(a, i)); case 'mf': return P(this.mfYer(i, ac));
      case 'sn': return { id: 'tu_' + a, d: this.snYer() }; case 'mb': return { id: 'tu_' + M6LER[i].k, d: this.mbYer(i, ac) }; case 'sb': return { id: 'mb_' + i, d: { p: V(this.sbYer(i, S), 0, 0), q: Q() } };
    } return null;
  }
  // ------------------------------------------------------------ tepsi
  boyuna(k, i, ara_, r, b = 0) { return durus(V(YER[k][0] + i * ara_, r, YER[k][1] + b), V(0, 0, -1), Y_); }
  /** Yönü sorulan parça tepside de o yönde durur */
  yonu(is) { return yonIsi(this.S) === is ? this.S.yon : 1; }
  hedefDurus(id, S) {
    const { t, a, i } = this.ay(id), Y = YER; switch (t) {
      case 'robot': return this.F; case 'kat': return this.katYer(yuz(S), !S.kt && yonIsi(S) === 'kat' ? S.yon : 0); case 'dik': return { p: V(0, 0, DIK.z - 2), q: Q() }; case 'lata': return { p: V(0, 0, 0), q: Q() }; case 'bl': { const d = this.tuTepsi(a); return { p: V(d.p.x, 0, d.p.z), q: Q() }; } case 'tu': return S.t[a] ? this.tuRay(a) : this.tuTepsi(a);
      case 'bu': return durus(V(Y.burc[0] + (i % 8) * 9.5, 0.1, Y.burc[1] + (i > 7 ? 12 : 0)), Y_, X_); case 'pi': return durus(V(Y.pir[0] + (i % 8) * 8.5, 0.1, Y.pir[1]), Y_, X_); case 'bv': return this.boyuna('m38', i % 8, 8.5, M3.basR + 0.1, i > 7 ? 14 : 0); case 'pv': return this.boyuna('m258', i, 8.5, M25.basR + 0.1); case 'bx': return this.boyuna('artik', i, 10, M3.basR + 0.1); case 'kx': return this.boyuna('m255', 6 + i, 8.5, M25.basR + 0.1);
      case 'kv': { const j = KODLAR.filter((k) => KART[k].m === KART[a].m).flatMap((k) => KART[k].v.map((_, q) => `${k}_${q}`)).indexOf(`${a}_${i}`); return KART[a].m === 3 ? this.boyuna('m36', j % 8, 8.5, M3.basR + 0.1, j > 7 ? 14 : 0) : this.boyuna('m255', j, 8.5, M25.basR + 0.1); } case 'mf': return this.boyuna('m512', i, 14.5, M5.pulR + 0.1);
      case 'mb': return this.boyuna('m614', i, 18, BOMBE[6].basR + 0.1); case 'sb': return durus(V(Y.sb[0] + i * 18, TSOMUN.h - TSOMUN.boyunH + 0.1, Y.sb[1]), Y_, Z_); case 'kt': return { p: V(Y[a][0], -KART[a].alt + 1.6, Y[a][1]), q: DONUK(this.yonu('kart:' + a) * PI) }; case 'sn': { const j = SKOD.indexOf(a), [x, z] = S.kt ? Y.sn2 : Y.sn; return { p: V(x + (S.kt ? -52 : 52) * j, 0.3, z), q: SIRT.clone().multiply(Q().setFromAxisAngle(Z_, this.yonu('sens') * PI)) }; }
      case 'alyan3': case 'alyan4': case 'alyan5': return durus(V(Y[id][0], 2.8, Y[id][1]), Z_, X_);
    } return this.F;
  }
  gonder(o, h, hemen, sure) { super.gonder(o, h, hemen, o.id === 'kat' && !hemen ? 0.6 : sure); }
  // ------------------------------------------------------------ vida ve alyan
  yuzu(f, d) { const e = kat(f, d); return { p: e.p, d: X_.clone().applyQuaternion(e.q), y: Y_.clone().applyQuaternion(e.q) }; }
  yz(d) { return this.yuzu(this.KF(), d); }
  mbz(i, ac) { return this.yuzu(this.TF(M6LER[i].k), this.mbYer(i, ac)); }
  vidaYuz(h) { const [a, k] = h.split(':'); switch (a) { case 'bv': return this.yz(this.alYer(BURC3[k === '0' ? 0 : 1])); case 'pv': return this.yz(this.alYer(BURC25[k === '0' ? 0 : 1])); case 'kv': return this.yz(this.kvYer(k, 0)); case 'mf': return this.yz(this.mfYer(k === '0' ? 0 : 1)); case 'kh': return this.mbz(0); } return null; }
  ucP(f, p, d, yuva, c) { const [u, v] = dikler(d), o = this.ucDunya(f, V(...p), V(...d), V(...u), V(...v), yuva, c); o.uzun = !!c && !c.kisa; return o; }
  uc(h, i) {
    const S = this.S, [a, k] = h.split(':'), G = this.V.sigma || {}; if (a === 'm5s') { const j = i ?? 0, q = M5LER[j]; return this.ucP(this.KF(), [q.x, UST + M5.pulH + M5.basH + this.bosluk('mf_' + j, S), q.z], [0, 1, 0], M5.yuva, G['m5:' + j]); }
    if (a === 'ts') { const j = i ?? M6LER.findIndex((m) => m.k === k), b = BOMBE[6]; return this.ucP(this.TF(k), [M6LER[j].o, SONAR.delikY - SONAR.y, SONAR.kalin + b.basH + this.bosluk('mb_' + j, S)], [0, 0, 1], b.yuva, G['m6:' + j]); } return null;
  }
  vidaYol(is) { const a = is.id.split(':')[0]; return is.nesne.startsWith('alyan') ? { d0: 1, d1: 0, adim: 1 } : a === 'm5' ? { d0: 7, d1: ELLE, adim: 0.8 } : a === 'hazir' ? { d0: 12, d1: 0, adim: 1 } : { d0: 5, d1: 0, adim: 0.5 }; }
  /** Dik kattaki uzun listede halka en alttaki deliğe gelir: tepsiye yakın, kamera uzaklaşmaz */
  topluMerkez(l) { return l[0].bas || l.length < 5 ? super.topluMerkez(l) : l.reduce((a, c) => (c.yuz.p.y < a.yuz.p.y ? c : a)).yuz.p.clone(); }
  toplu(is) {
    const [a, k] = is.id.split(':'), l = (t, ix, f, ac = 0) => ix.map((i) => ({ id: `${t}_${i}`, h: is.hedef, ac, yuz: f(i) })), dizi = (a_, b) => Array.from({ length: b - a_ + 1 }, (_, i) => a_ + i); switch (is.id) {
      case 'burc:kalan': return l('bv', dizi(1, 15), (i) => this.yz(this.alYer(BURC3[i]))); case 'pir:kalan': return l('pv', dizi(1, 7), (i) => this.yz(this.alYer(BURC25[i]))); case 'm5:kalan': return l('mf', [1, 2, 3], (i) => this.yz(this.mfYer(i)), ELLE); case 'hazir': return l('mb', dizi(0, 3), (i) => this.mbz(i));
      case 'm5sik': return dizi(0, 3).map((i) => ({ ac: 'mf_' + i, bas0: ELLE, ...this.uc('m5s', i) })); case 'sonsik:orta': return [0, 1].map((i) => ({ ac: 'mb_' + i, bas0: H.m6acik, ...this.uc('ts:orta', i) }));
    } if (a === 'vida') return l('kv_' + k, KART[k].v.map((_, i) => i), (i) => this.yz(this.kvYer(k, i))); return [];
  }
  donen(is) { if (is.tip !== 'toplu' || is.nesne.startsWith('alyan')) return []; const l = this.toplu(is).map((c) => c.id), es = { 'burc:kalan': ['bv', 'bu'], 'pir:kalan': ['pv', 'pi'], hazir: ['mb', 'sb'] }[is.id]; return [...l.slice(1), ...(es ? l.map((i) => i.replace(...es)) : [])]; }
  topluKare(is, i, w, tp) {
    if (tp[0].id) {
      for (let j = 0; j < i; j++) this.koy(tp[j + 1].id, this.vidaDurus(tp[j].h, tp[j].ac, null, tp[j])); const f = this.KF(), b = { 'burc:kalan': ['bu_', BURC3], 'pir:kalan': ['pi_', BURC25] }[is.id]; if (b) for (let j = 0; j <= i; j++) this.koy(b[0] + (j + 1), kat(f, this.usYer(b[1][j + 1])));
      if (is.id === 'hazir') for (let j = 0; j <= i; j++) this.koy('sb_' + j, kat(kat(this.TF(M6LER[j].k), this.mbYer(j)), { p: V(-(M6BOY - 3 + TSOMUN.boyunH), 0, 0), q: Q() })); return;
    } tp.forEach((c, j) => { this.acO[c.ac] = c.bas0 * (1 - (j < i ? 1 : j === i ? w : 0)); }); this.anaYenile(); this.somunlar(this.S);
  }
  vidaKare(is, k) { if (/^sonsik:s/.test(is.id)) { this.acO['mb_' + M6LER.findIndex((m) => m.k === is.id.split(':')[1])] = H.m6acik * (1 - k); this.anaYenile(); this.somunlar(this.S); } }
  anaYenile() { for (const id in this.n) if (/^(mf|mb|sb)_/.test(id) && this.n[id].ana) { const a = this.ana(id, this.S); if (a) this.n[id].ana = a; } }
  /** Kanaldaki T-somunlar: sıkmanın ilk çeyreğinde döner */
  somunlar(S) { for (let i = 0; i < 4; i++) this.n['sb_' + i].oynar.kilitle(S.t[M6LER[i].k] ? Math.min(1, 3 * (1 - this.bosluk('mb_' + i, S) / H.m6acik)) : 0); }
  // ------------------------------------------------------------ yaklaşma, hedef
  bdYer(k) { return k === '3' ? BURC3[0] : k === '25' ? BURC25[0] : M5LER[3]; }
  yaklas(n, h, uzak = 0) {
    const [a, k] = h.split(':'), id = this.somut(n); if (n.startsWith('alyan')) { const c = this.uc(h); if (!c) return null; const y = c.yay ? c.yay[0] + c.yay[1] * 0.9 : 90; return this.alyanDurus(n, c.bas, c.d, y, { uzun: c.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    if (this.vidaYuz(h)) return this.vidaDurus(h, { bv: 5, pv: 5, kv: 5, mf: 7, kh: 12 }[a] + uzak, id); const P = (d) => { d.p.y += uzak; return kat(this.KF(), d); }; switch (a) {
      case 'bd': case 'pd': return P(this.usYer(this.bdYer(k))); case 'ky': return P(this.ktYer(k, yonIsi(this.S)?.startsWith('kart') ? this.S.yon : 0)); case 'kb': { const d = this.katYer('robot', this.S.yon); d.p.y += INIS + uzak; return d; } case 'ty': return this.tuRay(k, 16 + uzak); case 'sy': { const d = kat(this.TF('orta'), this.snYer(KAYSN, this.S.yon)); d.p.y += uzak; return d; }
    } return null;
  }
  hedefNokta(h, n) {
    const [a, k] = h.split(':'); if (n?.startsWith('alyan')) { const c = this.uc(h); if (c) return c.bas.clone(); } if (a === 'cek') return this.tut(n); const y = this.vidaYuz(h); if (y) return y.p.clone().addScaledVector(y.d, 3); switch (a) {
      case 'bd': case 'pd': { const b = this.bdYer(k); return this.k(b.x, UST, b.z); } case 'ky': return this.k(KART[k].c[0], UST + BURC.boy, KART[k].c[1]); case 'kb': { const f = this.katYer('robot', this.S.yon); return V(0, 0, TUTZ).applyQuaternion(f.q).add(f.p); } case 'ty': return this.cad(SONAR.x[k], SONAR.y, SONAR.z + 4); case 'sy': return kat(this.TF('orta'), { p: V(22, 0, 5), q: Q() }).p;
    } return V(0, 0, 0);
  }
  kayYol(is) { if (is.id === 'kat') { const b = this.katYer('robot', this.S.yon), a = { p: b.p.clone().add(V(0, INIS, 0)), q: b.q.clone() }; return { a, b, yon: ASAGI.clone(), boy: INIS }; } const f = this.TF('orta'), a = kat(f, this.snYer(KAYSN, this.S.yon)), b = kat(f, this.snYer(0, this.S.yon)); return { a, b, yon: V(-1, 0, 0).applyQuaternion(f.q), boy: KAYSN }; }
  cekYol(is) { return is.id === 'yatir' ? { yon: V(0, -0.25, 1).normalize(), son: 170 } : is.id === 'son' ? { yon: V(0, 0.2, 1).normalize(), dayan: true } : { yon: V(0.3, 0.8, 0.5).normalize(), dayan: true }; }
  cekKoy(l) { if (l.is.id !== 'yatir') return false; const u = yumusak(Math.min(1, l.k)), d = ara(this.katYer('on'), this.katYer('yatik'), u); d.p.y += Math.sin(u * PI) * 26; this.koy('kat', d); return true; }
  tutYerel(id) {
    const { t, a } = this.ay(id), S = this.S; switch (t) { case 'robot': return V(0, 300, 0); case 'kat': return S?.kt ? V(0, UST, 238) : S?.yat ? V(0, UST, TUTZ) : V(56, UST, KAT.z[1] - 9); case 'bu': case 'pi': return V(4, 0, 0); case 'bv': case 'bx': case 'kv': case 'pv': case 'kx': case 'mf': case 'mb': return V(1.5, 0, 0); case 'sb': return V(0, 0, 0); case 'kt': return a === 'esp' ? V(0, 14, 0) : a === 'bno' ? V(0, 2, -13) /* X oku halkanın altında kalmasın */ : V(0, 6, 0);
      case 'tu': return S?.sn && !S.t?.[a] ? V(0, 0, SONAR.kanal[0] + 8) : V(0, 11, 5); case 'sn': return V(0, 0, 6); case 'alyan3': return V(18, 44, 0); case 'alyan4': return V(23, 49, 0); case 'alyan5': return V(25, 55, 0); case 'lata': return V(70, LATA.h, LATA.l[1][0]); case 'dik': return V(100, 18, 8); case 'bl': return V(0, 4, BLOK.d / 2); } return V(0, 0, 0);
  }
  yerinde() { return false; }
  /** Elle takılanlar ve kendi tamamlananlar yerlerine: uçuşmasın, kat dönerken onunla dönsün */
  otur(is, S) {
    this.acO = {}; const [a, k] = is.id.split(':'), d = (t, x, y) => Array.from({ length: y - x + 1 }, (_, i) => `${t}_${x + i}`), l = { 'burc:0': ['bu_0'], 'bv:0': ['bv_0'], 'burc:kalan': [...d('bv', 1, 15), ...d('bu', 1, 15)], 'pir:0': ['pi_0'], 'pv:0': ['pv_0'], 'pir:kalan': [...d('pv', 1, 7), ...d('pi', 1, 7)], 'm5:0': ['mf_0'], 'm5:kalan': d('mf', 1, 3), sens: ['sn_orta'], hazir: [...d('mb', 0, 3), ...d('sb', 0, 3)] }[is.id] || (a === 'vida' ? KART[k].v.map((_, i) => `kv_${k}_${i}`) : a === 'kart' ? ['kt_' + k] : []);
    for (const id of l) { const o = this.n[id]; o.ana = this.ana(id, S); if (!o.ana) continue; o.anaT = 1; const m = this.n[o.ana.id]; this.koy(id, kat({ p: m.p, q: m.q }, o.ana.d)); }
  }
  sonra(S) { if (!this.serbest.size && !this.elde) this.acO = {}; this.anaYenile(); this.somunlar(S || this.S); }
}
/** Katın elle tutulan yeri (yatıkken ve robota giderken): yön sensörüyle kablo geçidi arasındaki boşluk. KAYSN: sensörün sürme yolu */
const TUTZ = 110, KAYSN = 48;
