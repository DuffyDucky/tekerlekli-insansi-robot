// "Boyun" bölümünün üç boyutlu dünyası. Tepsi tezgâhta (boynun kurulması), sonra traversin yanında yükselmiş durur: boyun 82 mm, direk 1100 mm; ikisi aynı görüntüde kalsın.
// Boyun yereli (N): boyun-olcu.js. Her parça taşındığı parçaya bağlıdır (ana): servo yuvası → rulman yuvası, mil → çatal → eğme servosu.
import * as THREE from 'three';
import { V } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, eksenler, Q, PI, der } from './ortak-dunya.js';
import { dikler } from '../sigma.js';
import { M6, M4, M3, TSOMUN, PROFIL, TABAN, y as Y, PANVIDA, RYVIDA, BOYVIDA, MILVIDA, TILTVIDA, PAN, RY, BOY, RALT, RUST, HORN, MIL, SAP, SOM, CATALTABAN, ADAPTOR, TILT, THORN, BASX, HALKA, GOBEK, TEPSI, RAF_Z, RAF, hesap } from './boyun-olcu.js';
import { ROBOT } from './alt-kat-olcu.js';
import { evre, yonu } from './boyun.js';
import { bitenRobot } from './guc-kati-dunya.js';
import { OmuzDunya } from './omuz-dunya.js';
import { civata, somun, alyan } from '../modeller/baglanti.js';
import * as tsomun from '../modeller/t-somun.js';
import * as M from '../modeller/govde-parca.js';
import * as P from '../modeller/boyun-parca.js';
void TEPSI;
const H = hesap(), X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), I_ = () => Q(), don = (e, a) => Q().setFromAxisAngle(e, a), KACIK = 35 * der, LATA = 13, RYO = 1354, TYOL = 48, LK = 40, SOMGEV = 1.4;
const UZAKLAR = { pan: 50, m38p: 14, rul: 26, halka: 26, gobek: 26, ry: 44, m310: 16, plk: 50, m620: 20, boyun: 60, fis: 18, phorn: 40, ph1: 30, mil: 60, m38: 30, sap: 40, adp: 60, cat: 50, somp: 12, lokma: 30, tilt: 50, m416: 18, thorn: 24, alyan25: 16, alyan3: 18, alyan4: 20, alyan5: 24 }, YAKA = { pan: 60, rul: 50, halka: 50, gobek: 50, ry: 60, plk: 60, boyun: 70, phorn: 44, mil: 60, adp: 60, cat: 60, tilt: 60, thorn: 44, lokma: 44 };
/** Tepsideki yerler: [x, z] */
const YER = { sy: [0, 100], ry: [-125, 100], pn: [100, 100], pl: [205, 100], rd: [[-215, 80], [-215, 150]], basg: [-150, 200], basd: [-80, 200], pm: [70, 200], rm: [134, 200], bm: [198, 200], bt: [198, 238], alyan25: [-300, 170], alyan3: [-150, 170], alyan4: [-225, 170], alyan5: [-300, 220], mi: [-130, 90], ad: [-285, 90], ca: [-207, 90], ti: [20, 130], ph: [100, 45], th: [100, 85], test: [235, 110], pil: [305, 110], fis: [160, 75], ph1: [110, 170], mm: [-70, 38], sp: [-75, 95], so: [-15, 30], tm: [25, 40], lokma: [-40, 205] },
  /** Boyun takılırken tepside yalnız alyanlar var: boynun sağında, robota yakın */
  YER1 = { alyan25: [130, 40], alyan3: [130, 80], alyan4: [130, 125], alyan5: [130, 175] };
/** Sekizinci bölümün sonu */
const OMUZSON = { yon: 0, pe: 5, bh: true, br: 10, sag: 11, sol: 7, th: true, om: 4, son: true };
export const omuzRobotu = (sahne, veri) => bitenRobot(sahne, veri, OmuzDunya, OMUZSON);
/** Orijini CAD'de verilen yükseklik (parçanın ana parçaya göre yeri bundan çıkar) */
const O = { sy: TABAN, ry: RYO, mi: HORN.y[1], ca: CATALTABAN }, SAPLAR = [[SAP.r, 0], [0, SAP.r], [-SAP.r, 0], [0, -SAP.r]], MK = [1, -1].flatMap((x) => [1, -1].map((z) => [x * MIL.k, z * MIL.k]));
export class BoyunDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = 0; this.acO = {}; this.milA = { pn: KACIK, ti: KACIK }; this.F = eksenler(V(...ROBOT.p), ROBOT.x, ROBOT.y, ROBOT.z);
    const e = (id, m) => this.ekle(id, m.grup || m, { oynar: m.oynar }), viz = (o, boy, pul) => { const c = matla(civata(o, boy)); c.pul.visible = !!pul; return c.grup; };
    e('robot', omuzRobotu(sahne, V_.omuz)); e('tepsi', sahne.tepsiG?.isObject3D ? sahne.tepsiG : new THREE.Group()); e('lata', P.latalar(LATA));
    e('sy', P.parca('syuva', [0, TABAN, 0])); e('ry', P.parca('ryuva', [0, RYO, 0])); e('pl', P.parca('plaka', [0, TABAN, 0])); e('pn', P.mg('mg', 'mgMil', [0, PAN.mil, 0], 'y')); for (let i = 0; i < 2; i++) { e('rd_' + i, M.rulman()); e('bm_' + i, viz(M6, BOYVIDA, true)); const s = tsomun.yap(); matla(s); e('bt_' + i, s); }
    e('basg', M.halka(HALKA.ic, HALKA.dis, '#3f8f6b', HALKA.boy)); e('basd', M.halka(GOBEK.ic, GOBEK.dis, '#a65a48', HALKA.boy)); e('ph', M.horn('phorn', [0, HORN.y[0], 0])); e('th', M.horn('thorn', [THORN.x[0], TILT.y, TILT.z])); e('hs', M.hornVida()); e('mi', P.parca('mil', [0, HORN.y[1], 0])); e('ad', P.parca('adaptor', [0, ADAPTOR, 0])); e('ca', P.parca('catal', [0, CATALTABAN, 0])); e('ti', P.mg('tilt', 'tiltMil', [TILT.x, TILT.y, TILT.z], 'x'));
    for (let i = 0; i < 4; i++) { e('pm_' + i, viz(M3, PANVIDA, true)); e('rm_' + i, viz(M3, RYVIDA)); e('mm_' + i, viz(M3, MILVIDA)); e('sp_' + i, P.saplama()); e('so_' + i, P.somunPul()); e('tm_' + i, viz(M4, TILTVIDA)); const n = somun(M4); matla({ grup: n }); e('tn_' + i, n); }
    for (const [a, s, c] of [['alyan25', 2.5, '#3a7d5a'], ['alyan3', 3, '#d08a2e'], ['alyan4', 4, '#8a5fb0'], ['alyan5', 5, '#3f8fb8']]) e(a, alyan(s, c).grup); e('lokma', P.lokma()); e('test', M.test()); e('pil', M.pil()); e('fis', M.fis()); e('kab', M.kabloCiz()); e('ph1', M.tornavida());
  }
  cad(x, yy, z) { return V(x, yy, z).add(this.F.p); }
  ay(id) { const [t, i] = id.split('_'); return { t, i: +i || 0 }; }
  T(S) { const e = evre(S), t = [0, RAF.boy, RAF.mil, RAF.ust][e]; return V(0, t, t ? RAF_Z : 0); }
  takili(id, S) {
    const { t, i } = this.ay(id); switch (t) {
      case 'sy': return S.r > 0; case 'pn': return S.p > 0; case 'pm': return S.p > 1; case 'rd': return S.p > (i ? 4 : 2); case 'ry': return S.p > 6; case 'rm': return S.p > 7; case 'pl': return S.p > 8; case 'bm': case 'bt': return S.p > 9; case 'ph': return S.m > 2; case 'hs': return S.m > 3; case 'mi': return S.m > 4; case 'mm': return S.m > 5; case 'sp': return S.c > 0; case 'ad': return S.c > 1; case 'ca': return S.c > 2; case 'so': return S.c > 3; case 'ti': return S.c > 5; case 'tm': case 'tn': return S.c > 6; case 'th': return S.c > 10; case 'fis': return this.fisT(S);
    } return false;
  }
  fisT(S) { return evre(S) === 2 ? S.m > 0 : S.c > 8; }
  /** Hangi servo cihazla konuşuyor: 'pn', 'ti' ya da null */
  bagli(S) { return evre(S) === 2 ? 'pn' : S.c > 7 && !S.son ? 'ti' : null; }
  gorunur(id, S) {
    const { t } = this.ay(id), e = evre(S); if (/^(robot|tepsi|sy|pn|pm|rd|ry|rm|pl|bm|bt)$/.test(t)) return true; if (t === 'lata') return e < 2 && !S.r; if (t === 'basg' || t === 'basd') return !e; if (t.startsWith('alyan')) return e > 0; if (t === 'hs') return this.takili(id, S); if (t === 'fis' || t === 'kab') return !!this.bagli(S); return e > 1;
  }
  adi(id, S) {
    const { t } = this.ay(id), v = this.takili(id, S), e = evre(S); if (e === 1 && /^(sy|pn|pm|rd|ry|rm|pl)$/.test(t)) return S.r ? 'boyunt' : 'boyun'; switch (t) {
      case 'sy': return e ? 'boyunt' : 'syuva'; case 'pn': return v ? 'pant' : 'pan'; case 'pm': return v ? 'm38pt' : 'm38p'; case 'rd': return !v ? 'rul' : S.p < 7 && S.p !== 3 && S.p !== 5 ? 'ry' : 'rult'; case 'ry': return v ? 'ryt' : 'ry'; case 'rm': return v ? 'm310t' : 'm310'; case 'pl': return v ? 'plkt' : 'plk'; case 'bm': return v ? 'm620t' : 'm620'; case 'bt': return v ? 'm620t' : 'tsomun'; case 'basg': return 'halka'; case 'basd': return 'gobek'; case 'ph': return v ? 'phornt' : 'phorn'; case 'th': return v ? 'thornt' : 'thorn'; case 'hs': return 'hvt';
      case 'mi': return v ? 'milt' : 'mil'; case 'mm': return v ? 'm38t' : 'm38'; case 'sp': return v ? 'sapt' : 'sap'; case 'ad': return v ? 'adpt' : 'adp'; case 'ca': return v ? 'catt' : 'cat'; case 'so': return v ? 'sompt' : 'somp'; case 'ti': return v ? 'tiltt' : 'tilt'; case 'tm': return v ? 'm416t' : 'm416'; case 'tn': return v ? 'm416t' : 'm4s'; case 'test': return 'tus'; case 'fis': return v ? 'fist' : 'fis'; case 'kab': return 'fist'; case 'lata': return 'syuva';
    } return id;
  }
  somut(n, S = this.S) {
    const T = { pan: 'pn', pant: 'pn', m38p: 'pm_0', m38pt: 'pm_0', rul: S.p < 3 ? 'rd_0' : 'rd_1', rult: 'rd_0', halka: 'basg', gobek: 'basd', ryt: 'ry', m310: 'rm_0', m310t: 'rm_0', plk: 'pl', plkt: 'pl', m620: 'bm_0', m620t: 'bm_0', tsomun: 'bt_0', boyun: 'sy', boyunt: 'sy', syuva: 'sy', phorn: 'ph', phornt: 'ph', thorn: 'th', thornt: 'th', hvt: 'hs', mil: 'mi', milt: 'mi', m38: 'mm_0', m38t: 'mm_0', sap: 'sp_0', sapt: 'sp_0', adp: 'ad', adpt: 'ad', cat: 'ca', catt: 'ca', somp: 'so_0', sompt: 'so_0', tilt: 'ti', tiltt: 'ti', m416: 'tm_0', m416t: 'tm_0', m4s: 'tn_0', tus: 'test', fist: 'fis' }; return T[n] || n;
  }
  // ------------------------------------------------------------ yerler
  cer(id) { const o = this.n[id]; if (this.elde === id || this.serbest.has(id)) return { p: o.p, q: o.q }; const a = this.ana(id, this.S); return a ? kat(this.cer(a.id), a.d) : this.hedefDurus(id, this.S); }
  yaw(id, S, adim = PI) { return don(Y_, yonu(id, S) * adim); }
  /** Boyun robotta: ortalama bitene kadar yana kaçık */
  syRobot(S, yon = 0) { return { p: this.cad(this.kacik('bort', S.r > 1, BASX), TABAN, 0), q: don(Y_, yon * PI) }; }
  bosluk(id, S) { if (this.acO[id] !== undefined) return this.acO[id]; const { t } = this.ay(id); return t === 'bm' ? (S.r > 2 ? 0 : H.boyAcik) : t === 'so' ? (S.c > 4 ? 0 : SOMGEV) : 0; }
  kapali(i, S) { return Math.max(0, 1 - this.bosluk('bm_' + i, S) / H.boyAcik); }
  soX(k) { const g = -(BOYVIDA - 3 + TSOMUN.boyunH); return g + (-(BOY.sac + PROFIL.dudak) - g) * k; }
  ust(ana, x, cadY, z, ac = 0) { return durus(V(x, cadY + ac - O[ana], z), Y_, X_); }
  rdYer(i, ac = 0) { return i ? durus(V(0, RUST.yuz - RYO + ac, 0), Y_, X_) : durus(V(0, RALT.yuz - RYO - ac, 0), V(0, -1, 0), X_); }
  rdAc(i, S) { return this.acO.rd ?? (S.p === 3 && !i ? RALT.gev : S.p === 5 && i ? RUST.gev : 0); }
  panYer(yon = 0) { return { p: V(0, Y(PAN.mil), 0), q: don(Y_, yon * PI) }; }
  tiYer(yon = 0) { return { p: V(TILT.x, TILT.y - CATALTABAN, TILT.z), q: don(X_, yon * PI) }; }
  thYer(yon = 0) { return { p: V(THORN.x[0], TILT.y - CATALTABAN, TILT.z), q: don(X_, yon * PI / 4) }; }
  ana(id, S) {
    if (this.elde === id || !this.takili(id, S)) return null; const { t, i } = this.ay(id), ac = this.bosluk(id, S), dik = (a, cadY, q = I_()) => ({ id: a, d: { p: V(0, cadY - O[a], 0), q } }); switch (t) {
      case 'pn': return { id: 'sy', d: this.panYer() }; case 'pm': return { id: 'sy', d: this.ust('sy', PAN.d[i][0], PAN.bas, PAN.d[i][1]) }; case 'rd': return { id: 'ry', d: this.rdYer(i, this.rdAc(i, S)) }; case 'ry': return dik('sy', RYO); case 'rm': return { id: 'sy', d: this.ust('sy', RY.d[i][0], RY.bas, RY.d[i][1]) }; case 'pl': return dik('sy', TABAN); case 'bm': return { id: 'sy', d: this.ust('sy', BOY.d[i][0], BOY.bas, 0, ac) }; case 'bt': return { id: 'bm_' + i, d: { p: V(this.soX(this.kapali(i, S)), 0, 0), q: don(X_, PI / 2) } };
      case 'ph': return dik('sy', HORN.y[0]); case 'hs': return { id: 'sy', d: this.ust('sy', 0, HORN.y[1], 0) }; case 'mi': return dik('sy', HORN.y[1]); case 'mm': return { id: 'mi', d: this.ust('mi', MK[i][0], MIL.bas, MK[i][1]) }; case 'sp': return { id: 'mi', d: this.ust('mi', SAPLAR[i][0], SAP.alt, SAPLAR[i][1]) }; case 'ad': return dik('mi', ADAPTOR); case 'ca': return dik('mi', CATALTABAN); case 'so': return { id: 'mi', d: this.ust('mi', SAPLAR[i][0], SOM.pul, SAPLAR[i][1], ac) };
      case 'ti': return { id: 'ca', d: this.tiYer() }; case 'tm': return { id: 'ca', d: this.tmYer(i) }; case 'tn': return { id: 'ca', d: durus(V(TILT.somun, TILT.d[i][0] - CATALTABAN, TILT.d[i][1]), X_.clone().negate(), Y_) }; case 'th': return { id: 'ca', d: this.thYer() };
    } return null;
  }
  tmYer(i, ac = 0) { return durus(V(TILT.bas + ac, TILT.d[i][0] - CATALTABAN, TILT.d[i][1]), X_, Y_); }
  hedefDurus(id, S) {
    const { t, i } = this.ay(id); if (t === 'robot') return this.F; if (t === 'tepsi') return { p: this.T(S), q: I_() }; if (t === 'kab') return { p: V(0, 0, 0), q: I_() }; if (t === 'sy' && S.r) return this.syRobot(S); if (t === 'fis' && this.fisT(S)) return this.fisYer(); const d = this.tepside(t, i, S); d.p.add(this.T(S)); return d;
  }
  boyuna(k, i, ara, r) { return durus(V(YER[k][0] + i * ara, r, YER[k][1]), V(0, 0, -1), Y_); }
  tepside(t, i, S) {
    const [x, z] = evre(S) === 1 && YER1[t] ? YER1[t] : Array.isArray(YER[t]?.[0]) ? YER[t][i] : YER[t] || [0, 0], o = (h, q = I_()) => ({ p: V(x, h, z), q }); switch (t) {
      case 'sy': return o(S.p > 7 ? LATA + 0.1 : LATA - 2.9, evre(S) ? this.yaw('boy', S) : I_()); case 'lata': return { p: V(...[YER.sy[0], 0.05, YER.sy[1]]), q: I_() }; case 'ry': return o(18.1, S.p < 4 ? don(X_, PI) : this.yaw('ry', S)); case 'pn': return o(36.7, this.yaw('pan', S)); case 'pl': return o(0.1, this.yaw('plk', S)); case 'rd': return o(7.1, don(Z_, PI / 2));
      case 'pm': return this.boyuna('pm', i, 14, 3.6); case 'rm': return this.boyuna('rm', i, 12, M3.basR + 0.1); case 'bm': return this.boyuna('bm', i, 20, 6.1); case 'bt': return durus(V(x + i * 20, TSOMUN.h - TSOMUN.boyunH + 0.1, z), Y_, Z_); case 'basg': case 'basd': return o(0.1, don(Z_, PI / 2)); case 'alyan25': case 'alyan3': case 'alyan4': case 'alyan5': return durus(V(x, { alyan25: 1.9, alyan3: 2.2, alyan4: 2.9, alyan5: 3.5 }[t], z), Z_, X_);
      case 'ph': return o(0.1, don(Y_, yonu('phorn', S) * PI / 4)); case 'th': return o(0.1, don(Z_, PI / 2).multiply(don(X_, yonu('thorn', S) * PI / 4))); case 'mi': return o(0.1, this.yaw('mil', S, PI / 2)); case 'ad': return o(0.1); case 'ca': return o(0.1, this.yaw('cat', S, PI / 2)); case 'ti': return o(10, don(X_, yonu('tilt', S) * PI)); case 'mm': return this.boyuna('mm', i, 11, M3.basR + 0.1); case 'sp': return durus(V(x + i * 10, 1.65, z), Z_, X_); case 'so': return durus(V(x + (i & 1) * 14, 0.1, z + (i >> 1) * 14), Y_, X_);
      case 'tm': return this.boyuna('tm', i, 13, M4.basR + 0.1); case 'tn': return durus(V(YER.tm[0] + i * 13, 0.1, YER.tm[1] + 32), Y_, X_); case 'lokma': return durus(V(x, 11.1, z), X_, Y_); case 'ph1': return durus(V(x, 12.1, z), X_, Y_); case 'test': case 'pil': return o(0.1); case 'fis': return o(2.2, don(Y_, 0.35)); case 'hs': return o(-40);
    } return { p: V(0, 0, 0), q: I_() };
  }
  /** Tepsi kalkarken üstündekiler de onunla, aynı sürede ve sıçramadan gider */
  kur(S, hemen = false) { const t = this.T(S); this.kalkar = !hemen && !!this.eskiT && this.eskiT.distanceTo(t) > 1; this.eskiT = t; this.zeminY = t.y; super.kur(S, hemen); this.kalkar = false; }
  gonder(o, h, hemen, sure) { super.gonder(o, h, hemen, this.kalkar ? 0.8 : sure); if (this.kalkar && o.tw) o.tw.kabar = 0; }
  // ------------------------------------------------------------ vida, lokma, alyan
  yz(ana, d) { const e = kat(this.cer(ana), d); return { p: e.p, d: X_.clone().applyQuaternion(e.q), y: Y_.clone().applyQuaternion(e.q) }; }
  /** Bir toplu işin i. yeri */
  yuz(h, i) {
    switch (h) { case 'pk': return this.yz('sy', this.ust('sy', PAN.d[i][0], PAN.bas, PAN.d[i][1])); case 'rk': return this.yz('sy', this.ust('sy', RY.d[i][0], RY.bas, RY.d[i][1])); case 'bh': return this.yz('sy', this.ust('sy', BOY.d[i][0], BOY.bas, 0)); case 'hv': return this.yz('sy', this.ust('sy', 0, HORN.y[1], 0)); case 'mk': return this.yz('mi', this.ust('mi', MK[i][0], MIL.bas, MK[i][1])); case 'sa': return this.yz('mi', this.ust('mi', SAPLAR[i][0], SAP.alt, SAPLAR[i][1])); case 'sk': return this.yz('mi', this.ust('mi', SAPLAR[i][0], SOM.pul, SAPLAR[i][1])); case 'ls': return this.yz('mi', this.ust('mi', SAPLAR[LS[i]][0], SOM.ust, SAPLAR[LS[i]][1])); case 'tk': return this.yz('ca', this.tmYer(i)); } return null;
  }
  vidaYuz(h) { return this.yuz(h, 0); }
  /** Lokma önce iner, sonra somunda döner */
  vidaDurus(h, acik, id, c) { return super.vidaDurus(h, h === 'ls' ? Math.max(0, (acik / LK - 0.5) / 0.5) * LK : acik, id, c); }
  uc(h, i = 0) {
    const G = this.V.sigma || {}, f = (p, d, yuva, c) => { const [u, v] = dikler(d), o = this.ucDunya(this.F, V(...p), V(...d), V(...u), V(...v), yuva, c); o.uzun = !!c && !c.kisa; return o; };
    if (h === 'bs') return f([BOY.d[i][0], BOY.bas + M6.basH + this.bosluk('bm_' + i, this.S), 0], [0, 1, 0], M6.yuva, G['bs:' + i]); if (h === 'ts') return f([TILT.bas + M4.basH, ...TILT.d[i]], [1, 0, 0], M4.yuva, G['ts:' + i]); return null;
  }
  vidaYol(is) { return is.nesne.startsWith('alyan') ? { d0: 1, d1: 0, adim: 1 } : { pm3: { d0: 10, d1: 0, adim: 0.5 }, ry3: { d0: 12, d1: 0, adim: 0.5 }, bhaz: { d0: 16, d1: H.boyAcik, adim: 1 }, phv: { d0: 5, d1: 0, adim: 0.5 }, mm3: { d0: 10, d1: 0, adim: 0.5 }, sap: { d0: 9, d1: 0, adim: 0.5 }, som: { d0: 8, d1: SOMGEV, adim: 0.5 }, somsik: { d0: LK, d1: 0, adim: 1 }, tm4: { d0: 14, d1: 0, adim: 0.7 } }[is.id] || { d0: 11, d1: 0, adim: 0.7 }; }
  toplu(is) {
    if (is.id === 'bsik') return [0, 1].map((i) => ({ ac: 'bm_' + i, bas0: H.boyAcik, son: 0, ...this.uc('bs', i) })); if (is.id === 'tm4sik') return [0, 1, 2, 3].map((i) => this.uc('ts', i)); if (is.id === 'somsik') return LS.map((_, i) => ({ h: 'ls', yuz: this.yuz('ls', i) })); const [t, n] = { pm3: ['pm', 4], ry3: ['rm', 4], bhaz: ['bm', 2], mm3: ['mm', 4], sap: ['sp', 4], som: ['so', 4], tm4: ['tm', 4] }[is.id] || []; if (!t) return []; const ac = { bhaz: H.boyAcik, som: SOMGEV }[is.id] || 0; return Array.from({ length: n }, (_, i) => ({ id: `${t}_${i}`, h: is.hedef, ac, yuz: this.yuz(is.hedef, i) }));
  }
  donen(is) { if (is.tip !== 'toplu' || is.nesne.startsWith('alyan') || is.nesne === 'lokma') return is.nesne === 'lokma' ? [0, 1, 2, 3].map((i) => 'so_' + i) : []; const l = this.toplu(is).map((c) => c.id); return [...l.slice(1), ...(is.id === 'bhaz' ? ['bt_0', 'bt_1'] : is.id === 'tm4' ? [0, 1, 2, 3].map((i) => 'tn_' + i) : [])]; }
  topluKare(is, i, w, tp) {
    if (is.id === 'somsik') { const k = Math.max(0, Math.min(1, (w - 0.5) / 0.5)); LS.forEach((s, j) => { const y = this.yuz('sk', s); this.koy('so_' + s, durus(y.p.clone().addScaledVector(y.d, SOMGEV * (1 - (j < i ? 1 : j === i ? k : 0))), y.d, y.y)); }); return; }
    if (tp[0].id) { for (let j = 0; j < i; j++) this.koy(tp[j + 1].id, this.vidaDurus(tp[j].h, tp[j].ac, null, tp[j])); for (let j = 0; j <= i; j++) { const c = tp[j], n = c.id.slice(-1); if (is.id === 'bhaz') this.koy('bt_' + n, kat(this.vidaDurus(c.h, c.ac, null, c), { p: V(this.soX(0), 0, 0), q: don(X_, PI / 2) })); if (is.id === 'tm4') this.koy('tn_' + n, kat(this.cer('ca'), durus(V(TILT.somun, TILT.d[+n][0] - CATALTABAN, TILT.d[+n][1]), X_.clone().negate(), Y_))); } return; }
    if (!tp[0].ac) return; tp.forEach((c, j) => { this.acO[c.ac] = c.bas0 + (c.son - c.bas0) * (j < i ? 1 : j === i ? w : 0); }); this.anaYenile(); this.somunlar(this.S);
  }
  anaYenile() { for (const id in this.n) if (/^(bm|bt|so|rd)_/.test(id) && this.n[id].ana) { const a = this.ana(id, this.S); if (a) this.n[id].ana = a; } }
  /** Kanaldaki T-somunlar: sıkmanın başında çeyrek tur döner */
  somunlar(S) { for (const i of [0, 1]) this.n['bt_' + i].oynar.kilitle(S.r ? Math.min(1, 3 * this.kapali(i, S)) : 0); }
  // ------------------------------------------------------------ yaklaşma, hedef
  fisYer(on = 0) { const o = this.n.test; return { p: V(M.TEST.pin[0] - 0.6 - on, M.TEST.pin[1], 0).add(o.h ? o.h.p : V(YER.test[0], 0.1, YER.test[1])), q: I_() }; }
  /** Bastırılan rulman: alttaki ya da üstteki */
  bi() { return this.S.p < 5 ? 0 : 1; } gev() { return this.bi() ? RUST.gev : RALT.gev; }
  halkaYer(ac) { return kat(this.cer('ry'), this.rdYer(this.bi(), ac)); }
  yaklas(n, h, uzak = 0) {
    const S = this.S, K = (a, d) => { const e = kat(this.cer(a), d); e.p.y += uzak; return e; }, yw = (id, a = PI) => don(Y_, yonu(id, S) * a); if (n.startsWith('alyan')) { const c = this.uc(h); if (!c) return null; const q = c.yay ? c.yay[0] + c.yay[1] * 0.9 : 90; return this.alyanDurus(n, c.bas, c.d, q, { uzun: c.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    if (this.vidaYuz(h)) return this.vidaDurus(h, { pk: 10, rk: 12, bh: 16, hv: 5, mk: 10, sa: 9, sk: 8, ls: LK, tk: 14 }[h] + uzak, this.somut(n)); switch (h) {
      case 'py': return K('sy', this.panYer(yonu('pan', S))); case 'ra': return K('ry', this.rdYer(this.bi() || S.p === 4 ? 1 : 0, S.p === 4 ? RUST.gev : RALT.gev)); case 'rb': { const d = this.halkaYer(this.gev()); d.p.y += uzak; return d; } case 'ry': return K('sy', { p: V(0, RYO - TABAN, 0), q: yw('ry') }); case 'pl': { const d = kat(this.cer('sy'), { p: V(0, 0, 0), q: yw('plk') }); d.p.z += uzak; return d; } case 'ty': { const d = this.syRobot(S, yonu('boy', S)); d.p.y += uzak; return d; }
      case 'tc': return this.fisYer(10 + uzak); case 'hp': return K('sy', { p: V(0, Y(HORN.y[0]), 0), q: yw('phorn', PI / 4) }); case 'mi': return K('sy', { p: V(0, Y(HORN.y[1]), 0), q: yw('mil', PI / 2) }); case 'ad': return K('mi', { p: V(0, ADAPTOR - O.mi, 0), q: I_() }); case 'ca': { const d = kat(this.cer('sy'), { p: V(0, Y(CATALTABAN), 0), q: yw('cat', PI / 2) }); d.p.y += uzak; return d; } case 'ti': { const d = kat(this.cer('ca'), this.tiYer(yonu('tilt', S))); d.p.x += TYOL + uzak; return d; } case 'ht': { const d = kat(this.cer('ca'), this.thYer(yonu('thorn', S))); d.p.x += uzak; return d; }
    } return null;
  }
  hedefNokta(h, n) {
    const N_ = (x, c, z) => kat(this.cer('sy'), { p: V(x, Y(c), z), q: I_() }).p; if (n?.startsWith('alyan')) { const c = this.uc(h); if (c) return c.bas.clone(); } if (h === 'cek' || h === 'it') return this.tut(n); const y = this.vidaYuz(h); if (y) return y.p.clone().addScaledVector(y.d, h === 'sa' ? 6 : 2); switch (h) {
      case 'py': return N_(0, PAN.mil, 10); case 'ra': return kat(this.cer('ry'), { p: V(0, S0(this.S.p), 0), q: I_() }).p; case 'rb': return this.halkaYer(0).p; case 'ry': return N_(0, 1338, 0); case 'pl': return N_(0, TABAN, 40); case 'ty': return this.cad(0, TABAN, 0); case 'tc': return this.fisYer(4).p; case 'tus': return this.tut('tus'); case 'hp': return N_(0, HORN.y[1], 0); case 'mi': return N_(0, RUST.yuz, 0); case 'ad': return N_(0, ADAPTOR, 0); case 'ca': return N_(0, CATALTABAN + 2, 0); case 'ti': return N_(14, TILT.y, 12); case 'ht': return N_(30, TILT.y, TILT.z);
    } return V(0, 0, 0);
  }
  kayYol(is) {
    if (is.id === 'tilt') { const b = kat(this.cer('ca'), this.tiYer()), a = { p: b.p.clone().add(V(TYOL, 0, 0)), q: b.q.clone() }; return { a, b, yon: V(-1, 0, 0), boy: TYOL }; } const g = this.gev(), a = this.halkaYer(g), b = this.halkaYer(0); return { a, b, yon: V(0, -1, 0), boy: g };
  }
  kayKoy(l, k, gir) { super.kayKoy(l, k, gir); if (l.id === 'basg') { this.acO.rd = this.gev() * (1 - k); this.rdKoy(); } }
  /** Yalnız bastırılan rulman ilerler */
  rdKoy() { const id = 'rd_' + this.bi(), o = this.n[id]; if (o.ana) o.ana = { id: 'ry', d: this.rdYer(this.bi(), this.acO.rd) }; }
  cekYol() { return { yon: V(0, 1, 0), dayan: true }; }
  tutYerel(id) {
    const { t } = this.ay(id), S = this.S; switch (t) { case 'robot': return V(0, 300, 0); case 'tepsi': return V(0, -8, 380); case 'kab': return V(0, -600, 0); case 'lata': return V(0, -400, 0); case 'sy': return V(0, 24, S && evre(S) === 1 && yonu('boy', S) ? -30 : 44); case 'pn': return V(0, 0, 20); case 'ry': return S?.p < 4 ? V(0, -18, -28.5) : V(20, 18, 20); case 'pl': return V(0, 3, 0); case 'rd': return V(0, 0, 24.6); case 'pm': case 'rm': case 'mm': case 'bm': case 'tm': return V(1.5, 0, 0); case 'bt': case 'tn': return V(1, 0, 0); case 'basg': case 'basd': return V(46, 0, 0);
      case 'ph': return V(7.9, 3.3, 3.3); case 'th': return V(3.3, 7.9, 3.3); case 'hs': return V(2, 0, 0); case 'mi': return V(17, 47, 17); case 'ad': return V(17, 58, 17); case 'ca': return V(-22, 40, 25); case 'so': return V(2, 0, 0); case 'sp': return V(40, 0, 0); case 'ti': return V(-18, S && yonu('tilt', S) ? -9.8 : 9.8, -4); case 'alyan25': return V(16.5, 38, 0); case 'alyan3': return V(18, 44, 0); case 'alyan4': return V(23, 49, 0); case 'alyan5': return V(25, 55, 0); case 'lokma': return V(96, 0, 0); case 'test': return V(...M.TEST.tus); case 'pil': return V(0, 18, 0); case 'fis': return V(-8, 2, 0); case 'ph1': return V(114, 0, 0); } return V(0, 0, 0);
  }
  yerinde() { return false; }
  /** Elle takılanlar ve kendi tamamlananlar yerlerine: uçuşmasın */
  otur(is, S) {
    this.acO = {}; for (const id in this.n) { if (/^(sy|test|pil|fis|kab)$/.test(id) || !this.takili(id, S)) continue; const o = this.n[id], yeni = !o.ana; o.ana = this.ana(id, S); if (o.ana && yeni) o.anaT = 1; }
    for (let t = 0; t < 4; t++) for (const id in this.n) { const o = this.n[id]; if (o.ana && o.anaT === 1) { const m = this.n[o.ana.id]; this.koy(id, kat({ p: m.p, q: m.q }, o.ana.d)); } }
  }
  sonra(S, hemen) {
    if (!this.serbest.size && !this.elde) this.acO = {}; this.anaYenile(); this.somunlar(S); const b = this.bagli(S); for (const s of ['pn', 'ti']) { this.n[s].oynar.uc(!(b === s || (s === 'pn' && S.p > 0))); if (hemen) this.milA[s] = this.milHedef(s, S); this.n[s].oynar.mil(this.milA[s]); }
    this.n.test.oynar.led(!this.fisT(S) || !b ? -1 : (b === 'pn' ? S.m > 1 : S.c > 9) ? 1 : 0); this.n.ph1.oynar.vida.visible = S.m < 4; this.kabloKoy();
  }
  milHedef(s, S) { return (s === 'pn' ? S.m > 1 : S.c > 9) ? 0 : KACIK; }
  kabloKoy() {
    const b = this.S && this.bagli(this.S); if (!b) return; const f = this.n.fis, z = (v) => v.applyQuaternion(f.q).add(f.p), B = z(V(-19, 0, 0)), B2 = z(V(-34, 0, 0)), t = this.T(this.S).y + 4, N_ = (x, c, zz) => kat(this.cer('sy'), { p: V(x, Y(c), zz), q: I_() }).p;
    const yol = b === 'pn' ? [N_(0, 1300, -31), N_(6, 1303, -48), N_(60, 1318, -52), N_(128, 1322, -20), V(150, t + 60, -150), V(140, t, -110)] : [N_(0, 1488, 38), N_(2, 1502, 42), N_(40, 1498, 66), V(110, t + 90, -140), V(128, t, -110)]; this.n.kab.oynar.ciz([...yol, B2, B]);
  }
  kareKendi(dt) { const S = this.S; if (!S || evre(S) < 2) return; for (const s of ['pn', 'ti']) { const h = this.milHedef(s, S), f = h - this.milA[s]; if (Math.abs(f) > 1e-3) { this.milA[s] += Math.sign(f) * Math.min(Math.abs(f), dt * 1.4); this.n[s].oynar.mil(this.milA[s]); } } this.kabloKoy(); }
}
/** Lokmayla çapraz sıra; rulmanın gireceği yüz */
const LS = [0, 2, 1, 3], S0 = (p) => (p > 3 ? RUST.yuz - RYO : RALT.yuz - RYO - 6);
