// "Gövde braketleri ve omuzlar" bölümünün üç boyutlu dünyası. Tepsi iki yerde durur: tezgâhta (perçin, omuz kutuları) ve robotun yanında yükselmiş (braketler, omuzlar): braket 122 mm, direk 1100 mm; ikisi aynı görüntüde kalsın.
// Omuz kutusunun her parçası K ekseninde (omuz-olcu.js): yuvayla birlikte gider (ana). Yerler: omuz-olcu.js.
import * as THREE from 'three';
import { V } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, eksenler, Q, PI, der } from './ortak-dunya.js';
import { dikler } from '../sigma.js';
import { M6, M4, M3, TSOMUN, PROFIL, EKSEN, TRAVERS_ALT, KATLAR, TIPLER, BRAKETLER, BR, boyu, M6BOY, OMUZ_M6, M5TEST, M4BOY, M3BOY, PERCIN, SV, KAP, HORN, KOVAN, YANLAR, yanS, BRBAS, HAFIF, TEPSI, RAF_Z, RAF, hesap } from './omuz-olcu.js';
import { ROBOT, TABLO } from './alt-kat-olcu.js';
import { yonIsi, evre } from './omuz.js';
import { bitenRobot, tepsi } from './guc-kati-dunya.js';
import { ElektronikKatiDunya } from './elektronik-kati-dunya.js';
import { civata, somun, alyan } from '../modeller/baglanti.js';
import * as tsomun from '../modeller/t-somun.js';
import * as metre from '../modeller/serit-metre.js';
import { HALKA } from './boyun-olcu.js';
import { bombe } from '../modeller/kat-parca.js';
import * as M from '../modeller/govde-parca.js';
import { mal, kutu } from '../yardim.js';

const H = hesap(), X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), I_ = () => Q(), don = (e, a) => Q().setFromAxisAngle(e, a), ARTI = PI / 4, KACIK = 35 * der, L_ = (i) => boyu(BRAKETLER[i].tip), M5B = { d: 5, adim: 0.8, basR: 4.75, basH: 2.75, alyan: 3, yuva: 1.56 };
const UZAKLAR = { perc: 16, pense: 24, m518: 16, m614: 18, bru: 60, brk: 60, bro: 60, metre: 18, sv: 60, m416: 18, rul: 26, halka: 26, gobek: 26, cekic: 40, kap: 40, m312: 16, fis: 18, horn: 22, ph1: 18, m616: 20, om: 50, alyan25: 16, alyan3: 18, alyan4: 20, alyan5: 24 }, YAKA = { bru: 60, brk: 60, bro: 60, metre: 40, sv: 60, rul: 50, halka: 50, gobek: 50, cekic: 50, kap: 60, horn: 44, om: 70, pense: 44 };
/** Tepsideki yerler: [x, z] */
const YER = { m518: [214, 214], perc: [-150, 206], pense: [176, 100], mb: [-172, 166], sb: [-172, 192], metre: [150, 228], alyan25: [-300, 236], alyan3: [-222, 236], alyan4: [-140, 236], alyan5: [-50, 236], on: [0, 165], arka: [-250, 88], kapOn: [-108, 165], kapArka: [-168, 88], svOn: [108, 178], svArka: [60, 70], test: [226, 165], pil: [300, 165], fis: [150, 122], m4: [-62, 246], m3: [52, 246], hr: [112, 250], ph1: [176, 250], rd: [[-196, 246], [-262, 246]], basg: [-196, 168], basd: [-264, 168], cekic: [-296, 334], mt: [-60, 186], al2: 303 };
export const tezgah = (sahne) => {
  tepsi(sahne, TEPSI, null); const t = sahne.tepsiG, ah = mal('#d8b27a', { roughness: 0.75 }), [z0, z1] = TEPSI.z; for (const x of [-1, 1]) for (const z of [z0 + 18, z1 - 18]) t.add(kutu(24, 1300, 24, ah, x * (TEPSI.x - 24), -668, z, 2));   // tepsi kalkınca ayakları da uzar
};
/** Yedinci bölümün sonu */
const ELKSON = { yon: 0, bu: 3, pi: 3, yat: true, k: { ar: 2, esp: 2, A: 2, B: 2, pca: 2, bno: 2 }, kt: true, m5: 3, dn: true, sn: true, hz: true, t: { sag: 2, sol: 2, orta: 2 }, son: true };
export const elektronikRobotu = (sahne, veri) => bitenRobot(sahne, veri, ElektronikKatiDunya, ELKSON, ['kat']);
export class OmuzDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = 0; this.acO = {}; this.milA = { sag: KACIK, sol: KACIK }; this.F = eksenler(V(...ROBOT.p), ROBOT.x, ROBOT.y, ROBOT.z);
    const e = (id, m, o = {}) => this.ekle(id, m.grup || m, { oynar: m.oynar, ...o }), viz = (o, boy) => { const c = matla(civata(o, boy)); c.pul.visible = false; return c.grup; }, ts = (id) => { const s = tsomun.yap(); matla(s); e(id, s); };
    e('robot', elektronikRobotu(sahne, V_.elektronikKati)); e('tepsi', sahne.tepsiG?.isObject3D ? sahne.tepsiG : new THREE.Group());
    BRAKETLER.forEach((b, i) => { e('br_' + i, M.braket(TIPLER[b.tip], KATLAR.find((k) => k.tip === b.tip).y)); e('pc_' + i, M.percin()); }); for (let j = 0; j < 16; j++) { e('mb_' + j, viz(M6, M6BOY)); ts('sb_' + j); }
    e('pense', M.pense()); e('m518', bombe(M5B, M5TEST)); e('metre', metre.yap({ acik: 0 })); for (const [a, s, c] of [['alyan25', 2.5, '#3a7d5a'], ['alyan3', 3, '#d08a2e'], ['alyan4', 4, '#8a5fb0'], ['alyan5', 5, '#3f8fb8']]) e(a, alyan(s, c).grup);
    for (const s of YANLAR) {
      const y = M.yuva(); e('yu_' + s, y); const k = [1, -1].map((z) => { const a = M.yazi(s === 'sag' ? 'SAĞ' : 'SOL'); a.position.set(139, 0, z * 38.15); a.rotation.set(0, z > 0 ? 0 : PI, z > 0 ? PI / 2 : -PI / 2); y.add(a); return a; }); this.n['yu_' + s].oynar = { yazi: (v) => k.forEach((a) => { a.visible = v; }) };
      e('sv_' + s, M.servo()); e('kp_' + s, M.kapak()); e('rd_' + s, M.rulman()); e('hr_' + s, M.horn()); e('hs_' + s, M.hornVida()); for (let i = 0; i < 4; i++) { e(`m4_${s}_${i}`, viz(M4, M4BOY)); const n = somun(M4); matla({ grup: n }); e(`n4_${s}_${i}`, n); e(`m3_${s}_${i}`, viz(M3, M3BOY)); e(`mt_${s}_${i}`, viz(M6, OMUZ_M6)); ts(`st_${s}_${i}`); }
    }
    e('basg', M.halka(HALKA.ic, HALKA.dis, '#3f8f6b')); e('basd', M.halka(41, 44, '#a65a48')); e('cekic', M.cekic()); e('test', M.test()); e('pil', M.pil()); e('fis', M.fis()); e('kab', M.kabloCiz()); e('ph1', M.tornavida());
  }
  cad(x, y, z) { return V(x, y, z).add(this.F.p); }
  ay(id) { const [t, a, b] = id.split('_'); return { t, a, i: +(b ?? a) }; }
  /** Tepsi yüksekliği: braketlerde ve omuzlarda robotun yanına kalkar */
  T(S) { const y = evre(S), t = y === 1 && S.bh ? (S.br < 5 || S.br === 8 ? RAF.ust : S.br === 5 ? RAF.alt : S.br === 6 ? RAF.orta : RAF.sik) : y === 3 && S.th ? RAF.omuz : 0; return V(0, t, t ? RAF_Z : 0); }
  /** Üstünde çalışılan kutu */
  ak(S = this.S) { return S.sag < 11 ? 'sag' : 'sol'; }
  brT(i, S) { return i === 0 ? S.br > 0 : i % 2 ? S.br > 8 : i === 2 ? S.br > 5 : S.br > 6; }
  brSiki(i, S) { return i === 0 ? S.br > 4 : i === 1 ? S.br > 8 : i % 2 ? S.br > 9 : S.br > 7; }
  takili(id, S) {
    const { t, a, i } = this.ay(id), n = t !== 'pc' && t !== 'br' && t !== 'mb' && t !== 'sb' ? S[a] : 0, g = a === 'sag'; switch (t) {
      case 'br': return this.brT(i, S); case 'pc': return S.pe > (i ? 3 : 0); case 'mb': case 'sb': return S.bh; case 'yu': return S.om > (g ? 0 : 2); case 'sv': return n > 0; case 'm4': case 'n4': return n > 1; case 'rd': return S.sag > (g ? 3 : 4); case 'kp': return n > (g ? 5 : 2); case 'm3': return n > (g ? 6 : 3); case 'hr': return n > (g ? 9 : 5); case 'hs': return n > (g ? 10 : 6); case 'mt': case 'st': return S.th;
      case 'fis': return this.fisT(S); } return false;
  }
  fisT(S) { return S.sag < 11 ? S.sag > 7 : S.sol > 3 && S.sol < 7; }
  /** Servonun ucu şimdi fişe giden uzun kablo mu */
  kabloVar(S) { return evre(S) === 2 && (S.sag < 11 ? S.sag > 6 : S.sol > 3); }
  gorunur(id, S) {
    const { t } = this.ay(id), y = evre(S); if (/^(robot|tepsi|br|pc)$/.test(t)) return true; if (t === 'mb' || t === 'sb') return y > 0; if (t === 'pense' || t === 'm518') return y === 0; if (t === 'metre') return y === 1; if (t.startsWith('alyan')) return y > 0; if (t === 'hs') return y > 1 && this.takili(id, S); if (t === 'mt' || t === 'st') return y === 3; if (t === 'fis' || t === 'kab') return this.kabloVar(S); if (/^(basg|basd|cekic|test|pil|ph1)$/.test(t)) return y === 2; return y > 1;
  }
  adi(id, S) {
    const { t, a, i } = this.ay(id), v = this.takili(id, S), y = evre(S), kutuAd = () => (y === 3 ? (this.takili('yu_' + a, S) ? 'omt' : 'om:' + a) : null); if (y === 3 && /^(yu|sv|m4|n4|rd|kp|m3|hr|hs)$/.test(t)) return kutuAd(); switch (t) {
      case 'br': return v ? (i === 0 && S.br < 5 ? 'brt' : 'brtk') : S.pe < 5 ? 'brs' : 'br' + BRAKETLER[i].tip; case 'pc': return S.pe > 4 ? this.adi('br_' + i, S) : v ? 'perct' : 'perc'; case 'mb': case 'sb': return !v ? (t === 'mb' ? 'm614' : 'tsomun') : this.brT(i >> 1, S) ? 'm614t' : this.adi('br_' + (i >> 1), S);
      case 'yu': return a === this.ak(S) ? 'yuva' : a === 'sol' ? 'yuvabek' : 'kutu'; case 'sv': return v ? 'svt' : 'sv'; case 'm4': return v ? 'm416t' : 'm416'; case 'n4': return v ? 'm416t' : 'm4s'; case 'rd': return !v ? 'rul' : S.sag === 4 ? 'rult' : this.takili('kp_' + a, S) ? 'rult' : 'kap'; case 'kp': return v ? 'kapt' : 'kap'; case 'm3': return v ? 'm312t' : 'm312'; case 'hr': return v ? 'hornt' : 'horn'; case 'hs': return 'hvt'; case 'mt': return v ? kutuAd() : 'm616'; case 'st': return v ? kutuAd() : 'tsomun';
      case 'basg': return 'halka'; case 'basd': return 'gobek'; case 'test': return 'tus'; case 'fis': return v ? 'fist' : 'fis'; case 'kab': return 'fist'; } return id;
  }
  somut(n, S = this.S) {
    const [a, b] = n.split(':'), k = this.ak(S); switch (a) {
      case 'perc': return S.pe ? 'pc_1' : 'pc_0'; case 'perct': return 'pc_0'; case 'm614': case 'm614t': return 'mb_0'; case 'bru': return S.br ? 'br_1' : 'br_0'; case 'brk': return S.br > 5 ? 'br_3' : 'br_2'; case 'bro': return S.br > 6 ? 'br_5' : 'br_4'; case 'brt': case 'brtk': case 'brs': return 'br_0'; case 'yuva': return 'yu_' + k; case 'yuvabek': return 'yu_sol'; case 'kutu': case 'omt': return 'yu_sag'; case 'om': return 'yu_' + b;
      case 'sv': case 'svt': return 'sv_' + k; case 'm416': case 'm416t': return `m4_${k}_0`; case 'm4s': return `n4_${k}_0`; case 'rul': case 'rult': return 'rd_sag'; case 'kap': case 'kapt': return 'kp_' + k; case 'm312': case 'm312t': return `m3_${k}_0`; case 'horn': case 'hornt': return 'hr_' + k; case 'hvt': return 'hs_' + k; case 'm616': case 'm616t': return 'mt_sag_0'; case 'tsomun': return evre(S) === 3 ? 'st_sag_0' : 'sb_0'; case 'halka': return 'basg'; case 'gobek': return 'basd'; case 'tus': return 'test'; case 'fist': return 'fis'; } return n;
  }
  // ------------------------------------------------------------ braket ve üstündekiler
  brRobot(i, kay = 0, on = 0) { const b = BRAKETLER[i]; return { p: this.cad(b.s * (20 + on), b.y - kay, 0), q: b.s > 0 ? I_() : don(Y_, PI) }; }
  brTepsi(i, S) {
    if (S.pe < 5) return eksenler([-188 + 44 * i, 0.1, 84], [0, 1, 0], [0, 0, 1], [1, 0, 0]);   // iç bacağının üstünde: dış bacak yukarıda
    const b = BRAKETLER[i], o = b.tip === 'o', sut = (b.s > 0 ? 2 : 0) + (o ? (i > 5 ? 1 : 0) : b.tip === 'k' ? 1 : 0); return { p: V([-212, -72, 68, 208][sut], 0.1, o ? 108 : 56), q: I_() };
  }
  /** Bir parçanın şu anki çerçevesi: elde ya da dönerken kendisi, yoksa varacağı yer */
  cer(id) { const o = this.n[id]; if (this.elde === id || this.serbest.has(id)) return { p: o.p, q: o.q }; const a = this.ana(id, this.S); return a ? kat(this.cer(a.id), a.d) : this.hedefDurus(id, this.S); }
  pcYer(i, ters) { return ters ? { p: V(L_(i) + PERCIN.flT, BR.percin, 0), q: don(Z_, PI) } : { p: V(L_(i), BR.percin, 0), q: I_() }; }
  mbYer(j, ac = 0) { return durus(V(BR.t + ac, BR.m6[j & 1], 0), X_, Y_); }
  /** T-somunun omzu, cıvatanın baş yüzünden: gevşekken üç diş, sıkılınca dudağın altında */
  soX(boy, sac, k) { const g = -(boy - 3 + TSOMUN.boyunH); return g + (-(sac + PROFIL.dudak) - g) * k; }
  bosluk(id, S) {
    if (this.acO[id] !== undefined) return this.acO[id]; const { t, a, i } = this.ay(id); if (t === 'mb') { const b = i >> 1; return !this.brT(b, S) || (b === 0 && S.br === 1) ? H.brAcik : this.brSiki(b, S) ? 0 : HAFIF; } if (t === 'mt') return S.om > (a === 'sag' ? 1 : 3) ? 0 : H.kovAcik; return 0;
  }
  // ------------------------------------------------------------ omuz kutusu (K)
  /** Tepside: K'nin x'i yukarı, kovanın ağzı aşağıda */
  kT(x, z, kx = 70) { return eksenler([x, 0.1 - kx, z], [0, 1, 0], [0, 0, -1], [-1, 0, 0]); }
  kutuYer(s, S) {
    const y = evre(S), g = yanS(s), on = this.ak(S) === s; if (S.om > (g > 0 ? 0 : 2)) return { p: this.cad(0, EKSEN, 0), q: g > 0 ? I_() : don(Y_, PI) }; if (y < 3) return this.kT(...(on ? YER.on : YER.arka)); if (!S.th) return this.kT(g * 86, 128);
    const t = yonIsi(S) === 'om:' + s && S.yon ? PI : 0; return { p: V(g * 80, t ? 36 : 42.6, 96), q: (g > 0 ? I_() : don(Y_, PI)).multiply(don(X_, t)) };
  }
  svYer(yon = 0) { return { p: V(M.SERVO_O[0], M.SERVO_O[1] - EKSEN, 0), q: don(X_, yon * PI) }; }
  kpYer(yon = 0) { return { p: V(153, 0, 0), q: don(Z_, yon * PI) }; }
  hrYer(yon = 0) { return { p: V(HORN.x[0], 0, 0), q: don(X_, yon ? 0 : ARTI) }; }
  vK(x, [y, z], ac = 0) { return durus(V(x + ac, y, z), X_, Y_); }
  mtYer(i, ac = 0) { const [, y, z] = KOVAN.d[i], r = KOVAN.r + ac; return durus(V(KOVAN.x, y * r, z * r), V(0, y, z), X_); }
  rdAc(S) { return this.acO.rd ?? (S.sag === 4 ? RUL_GEV : 0); }
  ana(id, S) {
    if (this.elde === id || !this.takili(id, S)) return null; const { t, a, i } = this.ay(id), k = (d) => ({ id: 'yu_' + a, d }), ac = this.bosluk(id, S); switch (t) {
      case 'pc': return { id: 'br_' + i, d: this.pcYer(i) }; case 'mb': return { id: 'br_' + (i >> 1), d: this.mbYer(i, ac) }; case 'sb': return { id: 'mb_' + i, d: { p: V(this.soX(M6BOY, BR.t, this.kapali('mb_' + i, S, H.brAcik)), 0, 0), q: I_() } };
      case 'sv': return k(this.svYer()); case 'm4': return k(this.vK(SV.bas, SV.d[i])); case 'n4': return k(durus(V(SV.somun, ...SV.d[i]), X_.clone().negate(), Y_)); case 'rd': return { id: 'kp_' + a, d: { p: V(7 + (a === 'sag' ? this.rdAc(S) : 0), 0, 0), q: I_() } }; case 'kp': return k(this.kpYer()); case 'm3': return k(this.vK(KAP.bas, KAP.d[i])); case 'hr': return k(this.hrYer()); case 'hs': return k({ p: V(HORN.x[1], 0, 0), q: I_() });
      case 'mt': return k(this.mtYer(i, ac)); case 'st': return { id: `mt_${a}_${i}`, d: { p: V(this.soX(OMUZ_M6, KOVAN.r - 20, this.kapali(`mt_${a}_${i}`, S, H.kovAcik)), 0, 0), q: I_() } };
    } return null;
  }
  /** 0: gevşek (somun dönmemiş), 1: sıkı */
  kapali(id, S, acik) { return Math.max(0, 1 - this.bosluk(id, S) / acik); }
  // ------------------------------------------------------------ tepsi
  boyuna(k, i, ara_, r, b = 0) { return durus(V(YER[k][0] + i * ara_, r, YER[k][1] + b), V(0, 0, -1), Y_); }
  yonu(is) { return yonIsi(this.S) === is ? this.S.yon : 0; }
  hedefDurus(id, S) {
    const { t, a, i } = this.ay(id); if (t === 'robot') return this.F; if (t === 'tepsi') return { p: this.T(S), q: I_() }; if (t === 'kab') return { p: V(0, 0, 0), q: I_() }; if (t === 'br' && this.brT(i, S)) return this.brRobot(i, i ? 0 : this.kacik('bit', S.br > 3, BRBAS)); if (t === 'yu' && this.takili(id, S)) return this.kutuYer(a, S); if (t === 'fis' && this.fisT(S)) return this.fisYer(); if (t === 'pense' && S.pe === 2) return this.vidaDurus('pm', 0);
    const d = this.tepside(id, t, a, i, S); d.p.add(this.T(S)); return d;
  }
  tepside(id, t, a, i, S) {
    const Y = YER, on = a === this.ak(S), s2 = a === 'sol' ? 1 : 0, yt = (yer) => (on ? S.yon && yonIsi(S) === yer + ':' + a : 0) ? 1 : 0; switch (t) {
      case 'br': return this.brTepsi(i, S); case 'yu': return this.kutuYer(a, S); case 'pc': { const ters = i || yonIsi(S) === null || S.yon; return ters ? { p: V(Y.perc[0] + i * 13.5, PERCIN.flT + 0.1, Y.perc[1]), q: don(Z_, -PI / 2) } : { p: V(Y.perc[0] + i * 13.5, PERCIN.boy - PERCIN.flT + 0.1, Y.perc[1]), q: don(Z_, PI / 2) }; }
      case 'pense': return eksenler([Y.pense[0], 11.6, Y.pense[1]], [1, 0, 0], [0, 1, 0], [0, 0, 1]); case 'm518': return durus(V(Y.m518[0], M5B.basR + 0.1, Y.m518[1]), V(0, 0, -1), Y_); case 'mb': return this.boyuna('mb', i, 15, M6.basR + 0.1); case 'sb': return durus(V(Y.sb[0] + i * 15, TSOMUN.h - TSOMUN.boyunH + 0.1, Y.sb[1]), Y_, Z_); case 'metre': return durus(V(Y.metre[0], 8.7, Y.metre[1]), X_, Y_);
      case 'alyan25': case 'alyan3': case 'alyan4': case 'alyan5': return durus(V(Y[t][0], { alyan25: 1.9, alyan3: 2.2, alyan4: 2.9, alyan5: 3.5 }[t], evre(S) === 2 ? Y.al2 : Y[t][1]), Z_, X_);
      case 'sv': { const d = this.kT(...(on ? Y.svOn : Y.svArka), 104.3); return kat({ p: d.p, q: d.q }, this.svYer(yt('sv'))); } case 'kp': { const y = yt('kap'), d = this.kT(...(on ? Y.kapOn : Y.kapArka), 146); return kat(d, this.kpYer(y)); } case 'rd': { const [x, z] = Y.rd[s2]; return { p: V(x, 7.1, z), q: don(Z_, PI / 2) }; }
      case 'm4': return this.boyuna('m4', i, 12, M4.basR + 0.1, s2 * 30); case 'n4': return durus(V(Y.m4[0] + i * 12 + 52, 0.1, Y.m4[1] + 2 + s2 * 30), Y_, X_); case 'm3': return this.boyuna('m3', i, 10, M3.basR + 0.1, s2 * 28); case 'hr': { const d = this.kT(Y.hr[0] + s2 * 36, Y.hr[1], HORN.x[0]); return kat(d, this.hrYer(yt('horn'))); } case 'hs': return { p: V(0, -40, 0), q: I_() };
      case 'mt': return this.boyuna('mt', i + s2 * 4, 18, M6.basR + 0.1); case 'st': return durus(V(Y.mt[0] + (i + s2 * 4) * 18, TSOMUN.h - TSOMUN.boyunH + 0.1, Y.mt[1] + 28), Y_, Z_);
      case 'basg': case 'basd': return { p: V(Y[t][0], 0.1, Y[t][1]), q: don(Z_, PI / 2) }; case 'cekic': return eksenler([Y.cekic[0], 12.2, Y.cekic[1]], [0, 0, 1], [0, -1, 0], [1, 0, 0]); case 'test': return { p: V(Y.test[0], 0.1, Y.test[1]), q: I_() }; case 'pil': return { p: V(Y.pil[0], 0.1, Y.pil[1]), q: I_() }; case 'fis': return { p: V(Y.fis[0], 2.2, Y.fis[1]), q: don(Y_, 0.35) }; case 'ph1': return durus(V(Y.ph1[0], 12.1, Y.ph1[1]), X_, Y_);
    } return { p: V(0, 0, 0), q: I_() };
  }
  /** Tepsi kalkarken üstündekiler de onunla, aynı sürede ve sıçramadan gider */
  kur(S, hemen = false) { const t = this.T(S); this.kalkar = !hemen && !!this.eskiT && this.eskiT.distanceTo(t) > 1; this.eskiT = t; this.zeminY = t.y; super.kur(S, hemen); this.kalkar = false; }
  gonder(o, h, hemen, sure) { super.gonder(o, h, hemen, this.kalkar ? 0.8 : sure); if (this.kalkar && o.tw) o.tw.kabar = 0; }
  // ------------------------------------------------------------ vida, pense, alyan
  yuzu(f, d, y) { const e = kat(f, d); return { p: e.p, d: X_.clone().applyQuaternion(e.q), y: (y || Y_.clone().applyQuaternion(e.q)) }; }
  pcz(i) { return this.yuzu(this.cer('br_' + i), { p: V(L_(i) + PERCIN.flT, BR.percin, 0), q: I_() }, V(0, 0, 1)); }
  kz(s, d) { return this.yuzu(this.cer('yu_' + s), d); }
  vidaYuz(h) {
    const [a] = h.split(':'), k = this.ak(); switch (a) { case 'pm': case 'pv': return this.pcz(0); case 'pk': return this.pcz(1); case 'bh': return this.yuzu(this.cer('br_0'), this.mbYer(0)); case 'mh': return this.kz(k, this.vK(SV.bas, SV.d[0])); case 'mk': return this.kz(k, this.vK(KAP.bas, KAP.d[0])); case 'hv': return this.kz(k, { p: V(HORN.x[1], 0, 0), q: I_() }); case 'th': return this.kz('sag', this.mtYer(0)); } return null;
  }
  /** Perçinde pense önce iner, sonra yerinde durup sıkar */
  vidaDurus(h, acik, id, c) { return super.vidaDurus(h, h === 'pk' ? Math.max(0, (acik / PK - 0.45) / 0.55) * PK : acik, id, c); }
  ucP(f, p, d, yuva, c) { const [u, v] = dikler(d), o = this.ucDunya(f, V(...p), V(...d), V(...u), V(...v), yuva, c); o.uzun = !!c && !c.kisa; return o; }
  bsList(h) { return { 'bs:h': [0, 1], 'bs:u': [0, 1], 'bs:sag': [4, 5, 8, 9, 12, 13], 'bs:sol': [6, 7, 10, 11, 14, 15] }[h] || []; }
  uc(h, i) {
    const S = this.S, [a, k] = h.split(':'), G = this.V.sigma || {}; if (a === 'bs') { const j = this.bsList(h)[i ?? 0], b = BRAKETLER[j >> 1]; return this.ucP(this.F, [b.s * (20 + BR.t + M6.basH + this.bosluk('mb_' + j, S)), b.y + BR.m6[j & 1] - (j < 2 ? this.kacik('bit', S.br > 3, BRBAS) : 0), 0], [b.s, 0, 0], M6.yuva, G[`br:${j >> 1}:${j & 1}`]); }
    if (a === 'ms') { const [y, z] = SV.d[i ?? 0]; return this.ucP(this.cer('yu_' + this.ak()), [SV.bas + M4.basH, y, z], [1, 0, 0], M4.yuva, G['m4:' + (i ?? 0)]); } if (a === 'ts') { const s = yanS(k), n = TS_SIRA[k][i ?? 0], [, y, z0] = KOVAN.d[n], z = z0 * s, r = KOVAN.r + M6.basH + this.bosluk(`mt_${k}_${n}`, S); return this.ucP(this.F, [s * KOVAN.x, EKSEN + y * r, z * r], [0, y, z], M6.yuva, G[`om:${k}:${n}`]); } return null;
  }
  vidaYol(is) { return is.nesne.startsWith('alyan') ? { d0: 1, d1: 0, adim: 1 } : { mand: { d0: 12, d1: 0, adim: 0.8 }, 'per:kalan': { d0: PK, d1: 0, adim: 1 }, perdene: { d0: 16, d1: 0, adim: 0.8 }, bhaz: { d0: 14, d1: H.brAcik, adim: 1 }, thaz: { d0: 14, d1: H.kovAcik, adim: 1 }, 'hv:sag': { d0: 5, d1: 0, adim: 0.5 }, 'hv:sol': { d0: 5, d1: 0, adim: 0.5 } }[is.id] || { d0: 11, d1: 0, adim: 0.7 }; }
  toplu(is) {
    const k = is.id.split(':')[1], alt = (l, bas0, son = 0) => l.map((j, i) => ({ ac: 'mb_' + j, bas0, son, ...this.uc(is.hedef, i) })); switch (is.id) {
      case 'per:kalan': return [1, 2, 3, 4, 5, 6, 7].map((i) => ({ h: 'pk', yuz: this.pcz(i) })); case 'bhaz': return Array.from({ length: 16 }, (_, j) => ({ id: 'mb_' + j, h: 'bh', ac: H.brAcik, yuz: this.yuzu(this.cer('br_' + (j >> 1)), this.mbYer(j)) })); case 'thaz': return YANLAR.flatMap((s) => [0, 1, 2, 3].map((i) => ({ id: `mt_${s}_${i}`, h: 'th', ac: H.kovAcik, yuz: this.kz(s, this.mtYer(i)) })));
      case 'bhaf': return alt([0, 1], H.brAcik, HAFIF); case 'bsik:u': return alt([0, 1], HAFIF); case 'bsik:sag': case 'bsik:sol': return alt(this.bsList(is.hedef), HAFIF); case 'm4sik:sag': return [0, 1, 2, 3].map((i) => this.uc('ms', i)); case 'omsik:sag': case 'omsik:sol': return TS_SIRA[k].map((n, i) => ({ ac: `mt_${k}_${n}`, bas0: H.kovAcik, son: 0, ...this.uc(is.hedef, i) }));
    } const [t, x, d] = is.id.startsWith('m4') ? ['m4', SV.bas, SV.d] : ['m3', KAP.bas, KAP.d]; return d.map((q, i) => ({ id: `${t}_${k}_${i}`, h: is.hedef, ac: 0, yuz: this.kz(k, this.vK(x, q)) }));
  }
  donen(is) { if (is.tip !== 'toplu' || is.nesne.startsWith('alyan')) return []; if (is.id === 'per:kalan') return [1, 2, 3, 4, 5, 6, 7].map((i) => 'pc_' + i); const l = this.toplu(is).map((c) => c.id), es = { bhaz: ['mb', 'sb'], thaz: ['mt', 'st'], 'm4:sag': ['m4', 'n4'], 'm4:sol': ['m4', 'n4'] }[is.id]; return [...l.slice(1), ...(es ? l.map((i) => i.replace(...es)) : [])]; }
  topluKare(is, i, w, tp) {
    if (is.id === 'per:kalan') { // somun pensenin ucunda iner, yerinde sıkılır
      const sik = Math.max(0, Math.min(1, (w - 0.6) / 0.28)); for (let j = 0; j <= i; j++) { const o = this.n['pc_' + (j + 1)], yer = kat(this.cer('br_' + (j + 1)), this.pcYer(j + 1)); if (j === i) yer.p.addScaledVector(Y_, Math.max(0, ((1 - w) - 0.45) / 0.55) * PK); this.koy(o.id, yer); o.oynar.sik(j < i ? 1 : sik); } this.n.pense.oynar.kollar(w < 0.92 ? sik : (1 - w) / 0.08); return;
    }
    if (tp[0].id) {
      for (let j = 0; j < i; j++) this.koy(tp[j + 1].id, this.vidaDurus(tp[j].h, tp[j].ac, null, tp[j])); const [t] = tp[0].id.split('_'); for (let j = 0; j <= i; j++) { const c = tp[j], q = this.vidaDurus(c.h, c.ac, null, c); if (t === 'mb') this.koy('sb_' + j, kat(q, { p: V(this.soX(M6BOY, BR.t, 0), 0, 0), q: I_() })); if (t === 'mt') this.koy(c.id.replace('mt', 'st'), kat(q, { p: V(this.soX(OMUZ_M6, KOVAN.r - 20, 0), 0, 0), q: I_() })); if (t === 'm4') { const [, s, n] = c.id.split('_'); this.koy(`n4_${s}_${n}`, kat(this.cer('yu_' + s), durus(V(SV.somun, ...SV.d[+n]), X_.clone().negate(), Y_))); } } return;
    } if (!tp[0].ac) return; tp.forEach((c, j) => { this.acO[c.ac] = c.bas0 + (c.son - c.bas0) * (j < i ? 1 : j === i ? w : 0); }); this.anaYenile(); this.somunlar(this.S);
  }
  anaYenile() { for (const id in this.n) if (/^(mb|sb|mt|st|rd)_/.test(id) && this.n[id].ana) { const a = this.ana(id, this.S); if (a) this.n[id].ana = a; } }
  /** Kanaldaki T-somunlar: sıkmanın başında çeyrek tur döner */
  somunlar(S) {
    for (let j = 0; j < 16; j++) this.n['sb_' + j].oynar.kilitle(this.brT(j >> 1, S) ? Math.min(1, 3 * this.kapali('mb_' + j, S, H.brAcik)) : 0); for (const s of YANLAR) for (let i = 0; i < 4; i++) this.n[`st_${s}_${i}`].oynar.kilitle(this.takili('yu_' + s, S) ? Math.min(1, 3 * this.kapali(`mt_${s}_${i}`, S, H.kovAcik)) : 0);
  }
  // ------------------------------------------------------------ yaklaşma, hedef
  fisYer(on = 0) { const o = this.n.test; return { p: V(M.TEST.pin[0] - 0.6 - on, M.TEST.pin[1], 0).add(o.h ? o.h.p : V(YER.test[0], 0.1, YER.test[1])), q: I_() }; }
  metreYol() { const a = this.cad(31, TRAVERS_ALT, 27.6), boy = H.olc[3] + BRBAS; return { a, b: a.clone().add(V(0, -boy, 0)), boy }; }
  halkaYer(ac) { const f = this.cer('kp_sag'); return kat(f, { p: V(7 + ac, 0, 0), q: I_() }); }
  yaklas(n, h, uzak = 0) {
    const [a, k] = h.split(':'), s = this.ak(), y = this.S.yon, K = (d) => { const e = kat(this.cer('yu_' + s), d); e.p.y += uzak; return e; }, yo = (x) => (yonIsi(this.S) === x ? y : 0); if (n.startsWith('alyan')) { const c = this.uc(h); if (!c) return null; const q = c.yay ? c.yay[0] + c.yay[1] * 0.9 : 90; return this.alyanDurus(n, c.bas, c.d, q, { uzun: c.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    if (this.vidaYuz(h)) return this.vidaDurus(h, { pm: 12, pk: PK, pv: 16, bh: 14, mh: 11, mk: 11, hv: 5, th: 14 }[a] + uzak, this.somut(n)); switch (a) {
      case 'pd': { const d = kat(this.cer('br_0'), this.pcYer(0, yo('per:0'))); d.p.y += uzak; return d; } case 'by': { const sol = k.length > 1, i = BRAKETLER.findIndex((b) => b.kat === +k[0] && b.s === (sol ? -1 : 1)); return this.brRobot(i, i ? 0 : BRBAS, uzak); } case 'bo': { const m = this.metreYol(), d = durus(m.a, V(0, -1, 0), Z_); d.p.z += uzak; return d; }
      case 'sy': return K({ ...this.svYer(yo('sv:' + s)), p: this.svYer().p.add(V(SVYOL, 0, 0)) }); case 'ra': { const d = this.halkaYer(RUL_GEV); d.p.y += uzak; return d; } case 'rb': { const d = this.halkaYer(RUL_GEV); if (n === 'cekic') d.q = eksenler([0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, -1]).q.multiply(don(X_, PI)); d.p.y += uzak; return d; } case 'ky': return K(this.kpYer(yo('kap:' + s))); case 'tc': return this.fisYer(10 + uzak); case 'hy': return K(this.hrYer(yo('horn:' + s))); case 'ty': return this.omYer(k, OMYOL + uzak);
    } return null;
  }
  omYer(s, on) { const g = yanS(s), q = g > 0 ? I_() : don(Y_, PI); return { p: this.cad(g * on, EKSEN, 0), q: q.multiply(don(X_, yonIsi(this.S) === 'om:' + s ? this.S.yon * PI : 0)) }; }
  hedefNokta(h, n) {
    const [a, k] = h.split(':'), kn = (x, y = 0, z = 0) => kat(this.cer('yu_' + this.ak()), { p: V(x, y, z), q: I_() }).p; if (n?.startsWith('alyan')) { const c = this.uc(h); if (c) return c.bas.clone(); } if (a === 'cek' || a === 'it') return this.tut(n); const y = this.vidaYuz(h); if (y) return y.p.clone().addScaledVector(y.d, 2); switch (a) {
      case 'pd': return this.pcz(0).p; case 'by': return this.cad(k.length > 1 ? -22 : 22, KATLAR[+k[0]].y + 25, 0); case 'bo': return this.metreYol().a; case 'sy': return kn(133, -10); case 'ra': case 'rb': return this.halkaYer(0).p; case 'ky': return kn(147); case 'tc': return this.fisYer(4).p; case 'tus': return this.tut('tus'); case 'hy': return kn(149); case 'ty': return this.cad(yanS(k) * 100, EKSEN, 0);
    } return V(0, 0, 0);
  }
  kayYol(is) {
    const [a, k] = is.id.split(':'); if (is.olc) { const m = this.metreYol(), b = durus(m.a, V(0, -1, 0), Z_); return { a: b, b: { p: b.p, q: b.q }, yon: V(0, -1, 0), boy: m.boy }; } if (a === 'bas') { const x = this.halkaYer(RUL_GEV), b = this.halkaYer(0); return { a: x, b, yon: V(0, -1, 0), boy: RUL_GEV }; }
    if (a === 'sv') { const b = kat(this.cer('yu_' + k), this.svYer()); return { a: { p: b.p.clone().add(V(0, SVYOL, 0)), q: b.q.clone() }, b, yon: V(0, -1, 0), boy: SVYOL }; } const g = yanS(k), b = this.omYer(k, 0), x = this.omYer(k, OMYOL); return { a: x, b, yon: V(-g, 0, 0), boy: OMYOL };
  }
  kayKoy(l, k, gir) { super.kayKoy(l, k, gir); if (l.id === 'metre') this.n.metre.oynar.uzat(Math.max(0.1, k * l.boy)); if (l.id === 'basg') { this.acO.rd = RUL_GEV * (1 - k); this.anaYenile(); } }
  kayUc(l) { const o = this.n.metre; return l.id === 'metre' ? V((o.oynar.acik || 0) + 31, 16, 0).applyQuaternion(o.q).add(o.p) : this.tutId(l); }
  itYon() { return V(0, -1, 0); }
  cekYol(is) { return is.id === 'sik' ? { yon: V(-1, 0, 0), son: 52 } : { yon: V(0, 1, 0), dayan: true }; }
  /** Pensenin kolları kapanır, somun şişer; pense yerinden oynamaz */
  cekKoy(l) { if (l.is.id !== 'sik') return false; const k = Math.min(1, l.k); this.kol = k; this.n.pense.oynar.kollar(k); this.n.pc_0.oynar.sik(k); return true; }
  tutYerel(id) {
    const { t, a, i } = this.ay(id), S = this.S; switch (t) { case 'robot': return V(0, 300, 0); case 'tepsi': return V(0, -8, 380); case 'kab': return V(0, -600, 0); case 'br': return S?.pe < 5 ? V(L_(i) / 2, 6, 0) : V(L_(i) - 1, 21, 3); case 'pc': return V(0.8, 0, 0); case 'mb': case 'mt': case 'm4': case 'm3': case 'm518': return V(1.5, 0, 0); case 'sb': case 'st': case 'n4': return V(1, 0, 0); case 'pense': return S?.pe === 2 ? M.penseTut(this.kol || 0) : V(70, 0, 0); case 'metre': return V((this.n.metre.oynar.acik || 0) + 31, 16, 0); case 'alyan25': return V(16.5, 38, 0); case 'alyan3': return V(18, 44, 0); case 'alyan4': return V(23, 49, 0); case 'alyan5': return V(25, 55, 0);
      case 'yu': return V(100, -11, (a === 'sag' ? 25 : -25) * (S && S.yon && yonIsi(S) === 'om:' + a ? -1 : 1)); case 'sv': return V(18, -12, 0); case 'kp': return V(3, -27, 0); case 'rd': return V(0, 0, 23.5); case 'hr': return V(3.2, 0, 0); case 'hs': return V(2, 0, 0); case 'basg': case 'basd': return V(38, 0, 0); case 'cekic': return V(36, 0, 90); case 'test': return V(...M.TEST.tus); case 'pil': return V(0, 18, 0); case 'fis': return V(-8, 2, 0); case 'ph1': return V(114, 0, 0); } return V(0, 0, 0);
  }
  yerinde() { return false; }
  /** Elle takılanlar ve kendi tamamlananlar yerlerine: uçuşmasın */
  otur(is, S) {
    this.acO = {}; this.kol = 0; for (const id in this.n) { if (!/^(pc|mb|sb|sv|m4|n4|kp|rd|m3|hr|hs|mt|st)_/.test(id) || !this.takili(id, S)) continue; const o = this.n[id], yeni = !o.ana; o.ana = this.ana(id, S); if (!o.ana || !yeni) continue; if (id === 'rd_sol') continue; o.anaT = 1; }
    for (let t = 0; t < 2; t++) for (const id in this.n) { const o = this.n[id]; if (o.ana && o.anaT === 1) { const m = this.n[o.ana.id]; this.koy(id, kat({ p: m.p, q: m.q }, o.ana.d)); } }
  }
  sonra(S, hemen) {
    if (!this.serbest.size && !this.elde) { this.acO = {}; this.kol = 0; } this.anaYenile(); this.somunlar(S); const el = (id) => this.elde === id || this.serbest.has(id); if (!el('metre')) this.n.metre.oynar.uzat(0.1); this.n.pense.oynar.kollar(this.kol || 0); if (!el('pense')) this.n.pense.oynar.uc(0);
    for (let i = 0; i < 8; i++) if (!el('pc_' + i)) this.n['pc_' + i].oynar.sik(S.pe > (i ? 3 : 2) ? 1 : i || S.pe !== 2 ? 0 : this.kol || 0); const kv = this.kabloVar(S), ak = this.ak(S); for (const s of YANLAR) { this.n['sv_' + s].oynar.uc(!(kv && s === ak)); this.n['yu_' + s].oynar.yazi(S[s] > (s === 'sag' ? 10 : 6)); if (hemen) this.milA[s] = this.milHedef(s, S); this.n['sv_' + s].oynar.mil(this.milA[s]); }
    this.n.test.oynar.led(!this.fisT(S) ? -1 : (S.sag < 11 ? S.sag > 8 : S.sol > 4) ? 1 : 0); this.n.ph1.oynar.vida.visible = S.sol < 7; this.kabloKoy();
  }
  milHedef(s, S) { return S[s] > (s === 'sag' ? 8 : 4) ? 0 : KACIK; }
  kabloKoy() {
    if (!this.S || !this.kabloVar(this.S)) return; const o = this.n['sv_' + this.ak()], f = this.n.fis, y = (v) => v.applyQuaternion(o.q).add(o.p), z = (v) => v.applyQuaternion(f.q).add(f.p), A = y(V(-14, 19, 0)), A2 = y(V(-14, 32, 0)), B = z(V(-19, 0, 0)), B2 = z(V(-34, 0, 0)); this.n.kab.oynar.ciz([A, A2, V(A2.x + (B2.x - A2.x) * 0.35, 4, Math.min(A2.z, B2.z) - 6), V(A2.x + (B2.x - A2.x) * 0.75, 3, Math.min(A2.z, B2.z) - 4), B2, B]);
  }
  kareKendi(dt) { const S = this.S; if (!S || evre(S) < 2) return; for (const s of YANLAR) { const h = this.milHedef(s, S), f = h - this.milA[s]; if (Math.abs(f) > 1e-3) { this.milA[s] += Math.sign(f) * Math.min(Math.abs(f), dt * 1.4); this.n['sv_' + s].oynar.mil(this.milA[s]); } } this.kabloKoy(); }
}
/** Pensenin kalan somunlarda indiği yol; ağızda duran rulmanın çıkıntısı; servonun ve omuz kutusunun sürme yolu */
const TS_SIRA = { sag: [0, 1, 2, 3], sol: [2, 1, 0, 3] } /* önce öndeki cıvata: sol kutuda K'nin arkası öne bakar */, PK = 30, RUL_GEV = 6, SVYOL = 44, OMYOL = 46;
