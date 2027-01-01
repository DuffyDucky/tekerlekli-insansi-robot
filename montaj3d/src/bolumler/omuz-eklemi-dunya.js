// "Omuz eklemi" bölümünün üç boyutlu dünyası: göğsü bitmiş robot, omuz hizasında tepsi (çalışılan kolun önüne kayar), iki kol. Yerler omuz-eklemi-olcu.js, sıra omuz-eklemi.js.
// Kolun iki eklemi canlıdır: po[kol] = { a1 öne, a2 yana } (derece). Göbek a1 ile, çatal a2 ile döner; üstlerindeki her parça ana() ile onlara bağlıdır. Kablolar her karede duruştan çizilir.
// Parça adları (…_sag, …_sol): gb göbek · tb tambur · ip tambur ipi · sv servo · ek makaron · hr horn · hv horn vidası · ca çatal · ru rulman · ba yapışkan altlıklı bağ · tu tüp · kg, kk kaset gövdesi ve kapağı · dp duvar ipi · bn beyaz bant · dm, ik, ul, uc, u2 kablonun tutulan yerleri · td, gv, mv, mn, cv, pv, tv, kv vidalar (…_no).
import * as THREE from 'three';
import { V, mal, kutu } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, eksenler, Q, PI, der } from './ortak-dunya.js';
import { OBEK, yonu, EKSEN, X2, YANLAR, yanS, HORN2, DURUS, HAVA, KABLO, TEPSI, TEPSIYER, M3, M4, M5, lop, psiYer } from './omuz-eklemi-olcu.js';
import { ROBOT, TABLO } from './alt-kat-olcu.js';
import { SI, UST, oldu_, no, yonIsi } from './omuz-eklemi.js';
import { dikler } from '../sigma.js';
import { bitenRobot, tepsi } from './guc-kati-dunya.js';
import { GogusDunya } from './gogus-dunya.js';
import { BANTLAR, FIS, YARIK } from './gogus-olcu.js';
import { vidali } from './kabuk-kalip.js';
import { civata, somun, alyan } from '../modeller/baglanti.js';
import { telAg } from '../modeller/acil-stop-parca.js';
import * as G_ from '../modeller/govde-parca.js';
import * as M from '../modeller/kol-parca.js';
import * as KALEM from '../modeller/kalem.js';

const X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), I_ = () => Q(), don = (e, a) => Q().setFromAxisAngle(e, a), D90 = PI / 2, { O } = M;
const UZAKLAR = { kalem: 20, ip: 14, tam: 24, m38: 14, m312: 16, m416: 18, m512: 18, gob: 40, kg: 34, sv: 40, rul: 14, horn: 20, cat: 44, dip: 12, bant: 20, ph1: 18, tup: 40, kab: 12, lopk: 12, uc: 12, kgt: 30, ul: 10, kk: 34, alyan2: 14, alyan25: 16, alyan3: 18, alyan4: 20 }, YAKA = { kalem: 40, ip: 44, dip: 44, bant: 40, tam: 56, gob: 64, kg: 60, sv: 60, rul: 34, horn: 44, cat: 64, tup: 64, kab: 40, lopk: 40, uc: 40, kgt: 60, ul: 40, kk: 60 };
/** Tepsideki yerler: [x, z] */
const FISYAT = 2.2; /* cihazdan çıkmış fiş tepside yatar */
const YER = { tb: [-140, 62], ip: [-140, 150], dp: [140, 172], bn: [66, 176], gb: { sag: [-20, 60], sol: [120, 60] }, kg: { sag: [-120, 72], sol: [60, 72] }, sv: [10, 70], ca: [-130, 62], ru: [-60, 130], hr: [20, 124], test: [160, 50], pil: [164, 122], kalem: [-182, 118], tu: [-20, 76], kk: { sag: [-120, 72], sol: [60, 72] }, td: [-60, 158], gv: [0, 158], mv: [60, 166], cv: [-60, 158], pv: [-60, 154], tv: [-60, 158], kv: [-60, 158], ph1: [20, 188], alyan2: [-190, 208], alyan25: [-126, 208], alyan3: [-56, 208], alyan4: [22, 208] };
/** Kasetin gövdesi kablolarda asılıyken yerinden kaçıklığı; sürme yolları; vidaların elle takılınca kalan açıklığı */
const ASKI = [0, -55, 45], YOLU = { gob: 58, s2: 62, cat: 92, kg: 90, kk: 90 }, ELLE = 1.2;
export const tezgah = (sahne) => { tepsi(sahne, TEPSI, null); const t = sahne.tepsiG, ah = mal('#d8b27a', { roughness: 0.75 }), L = TEPSIYER.y - TABLO - 18, [z0, z1] = TEPSI.z; for (const x of [-1, 1]) for (const z of [z0 + 18, z1 - 18]) t.add(kutu(24, L, 24, ah, x * (TEPSI.x - 24), -18 - L / 2, z, 2)); };
/** Göğsün bittiği hâl. Kol uçlarını ve tellerini bu bölüm kendi çizer */
const GOGUSSON = { yon: 0, brk: true, som: true, b: Object.fromEntries(BANTLAR.map((b) => [b.k, { sec: true, yer: b.yolu.length, v: vidali(b).map(() => 'siki'), tc: false }])), tas: 3, ek: 4, fis: { h: true, u: true, g: true }, cer: { s: true, l: true }, cv: 2, uc: { s: true, l: true }, son: true };
class GogusBitti extends GogusDunya {
  constructor(sahne, V_) { super(sahne, V_); const g = new THREE.Group(); for (const k in FIS) g.add(this.teller['fi_' + k].ag); this.ekle('teller', g); }
  takili(id, S) { return id === 'teller' || (!id.startsWith('uc_') && super.takili(id, S)); }
}
/** Sağ kolda ayrı olan işin sol kolda hangi işin içinde kaldığı */
const SOLDA = { iz: 'orta:sol', ip: 'tam:sol', td: 'tam:sol', gsik: 'gv:sol', ek: 'kas:sol', m4sik: 'm4:sol', rul: 'm4:sol', psik: 'pim:sol', dip: 'kas:sol', isr: 'kas:sol', kaldir: 'pim:sol', indir: 'pim:sol', tupv: 'tup:sol', bag: 'kab:sol', lop: 'kab:sol', pen: 'kab:sol', yan: 'kab:sol', u: 'kg:sol', db: 'kg:sol', kit: 'kk:sol', tara: 'kv:sol' };
/** Bu iş bu kolda bitti mi */
export const bitti = (S, is, s) => oldu_(S, s === 'sag' ? (SI.sag.includes(is) ? is : is + ':sag') : SOLDA[is] || is + ':sol');
/** Tepsideki parça hangi işler sıradayken görünür: [ilk iş, takılmıyorsa son iş] */
const PENCERE = { sag: { gb: ['ip'], tb: ['ip'], ip: ['ip'], td: ['ip'], gv: ['ip'], kg: ['gsik'], dp: ['gsik'], bn: ['gsik', 'isr'], sv: ['orta:sag'], kalem: ['orta:sag', 'iz'], mv: ['ek'], mn: ['ek'], ca: ['m4:sag'], ru: ['m4sik'], hr: ['rul'], cv: ['horn:sag'], ph1: ['horn:sag', 'hv:sag'], pv: ['hv:sag'], tu: ['indir'], tv: ['indir'], kk: ['u'], kv: ['kk:sag'], test: ['orta:sag', 'iz'], pil: ['orta:sag', 'iz'] }, sol: { gb: ['tam:sol'], tb: ['tam:sol'], ip: ['tam:sol'], gv: ['tam:sol'], kg: ['gv:sol'], sv: ['orta:sol'], mv: ['kas:sol'], mn: ['kas:sol'], ca: ['m4:sol'], hr: ['m4:sol'], cv: ['horn:sol'], ph1: ['horn:sol', 'hv:sol'], pv: ['hv:sol'], tu: ['hv:sol'], kk: ['kab:sol'], kv: ['kg:sol'], test: ['orta:sol', 'orta:sol'], pil: ['orta:sol', 'orta:sol'] } };
/** Sağ kolda çalışırken de duran sol parçalar (yanlış seçilebilsin): [ilk, son iş] */
const TUZAK = { gb: ['ip', 'gob:sag'], cv: ['gob:sag', 'gv:sag'], kg: ['gsik', 'kas:sag'], kk: ['u', 'kk:sag'], gv: ['gsik', 'cv:sag'] };
const VIDA = Object.keys(OBEK), OBN = { gb: 'gb', ca: 'ca', robot: 'robot' }, ORJ = { gb: O.gb, ca: O.ca, robot: [0, 0, 0] };

export class OmuzEklemiDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = TEPSIYER.y; this.acO = {}; this.F = eksenler(V(...ROBOT.p), ROBOT.x, ROBOT.y, ROBOT.z); this.po = { sag: { a1: 45, a2: 64 }, sol: { a1: 45, a2: 64 } }; this.cekT = -9; this.milA = 0; this.sik = {};
    const e = (id, m, o = {}) => this.ekle(id, m.grup || m, { oynar: m.oynar, ...o }), viz = (o, boy, pul) => { const c = matla(civata(o, boy)); c.pul.visible = !!pul; return c.grup; };
    e('robot', bitenRobot(sahne, V_.gogus, GogusBitti, GOGUSSON)); e('tepsi', sahne.tepsiG?.isObject3D ? sahne.tepsiG : new THREE.Group());
    for (const s of YANLAR) { // ana parça çocuklarından önce eklenir
      const sol = s === 'sol', a = (m) => { const g = M.ayna(m.grup || m, sol); return m.oynar ? { grup: g, oynar: m.oynar } : g; }, S_ = sol ? 'SOL' : 'SAĞ', x = yanS(s);
      const yaz = (g, p, r, b = 1) => { const y = M.yazi(S_); y.position.set(...p); y.rotation.set(...r); y.scale.setScalar(b); g.add(y); return y; };
      const gb = a(M.gobek()); this.yz ??= {}; e('gb_' + s, gb); e('tb_' + s, a(M.tambur())); e('ip_' + s, a(M.ipler())); e('sv_' + s, G_.servo()); e('ek_' + s, M.makaron()); e('hr_' + s, G_.horn()); e('hv_' + s, G_.hornVida()); e('ca_' + s, a(M.catal())); e('ru_' + s, M.rulman()); e('ba_' + s, a(M.bagAltlik())); e('tu_' + s, a(M.tup())); const kg = a(M.kasetGovde()), kk = a(M.kasetKapak()); e('kg_' + s, kg); e('kk_' + s, kk); e('dp_' + s, a(M.duvarIpi()));
      this.yz[s] = [yaz(gb, [x * 14, 43.06, -10], [-D90, 0, 0], 0.9), yaz(kg, [x * (152 - O.kg[0] + 2.02), 20, 22], [0, x * D90, 0], 1), yaz(kk, [x * (4.52), 26, 22], [0, x * D90, 0], 1)];
      for (const t of VIDA) OBEK[t].p.forEach((_, i) => { e(`${t}_${s}_${i}`, viz(OBEK[t].olc, OBEK[t].boy, t === 'pv')); if (t === 'mv') { const n = somun(M4); matla({ grup: n }); e(`mn_${s}_${i}`, n); } });
      e('dm_' + s, M.isaret(3)); e('ik_' + s, M.isaret(2)); e('ul_' + s, M.isaret(3)); e('uc_' + s, M.uclar(YARIK.renk.slice(0, 2))); e('u2_' + s, M.uclar(YARIK.renk.slice(2)));
    }
    /* kalemin çizgisi: yarısı servonun gövdesinde, yarısı milde (mille döner, milK) */ this.iz = {}; for (const s of YANLAR) { const m = mal('#15181b', { roughness: 0.9 }), g = this.iz[s] = new THREE.Group(), mi = g.userData.mil = new THREE.Group(); mi.position.set(0, 10, 0); mi.add(kutu(0.3, 6, 0.9, m, 25.6, -3.3, 0)); g.add(mi, kutu(0.3, 5.4, 0.9, m, 20.4, 0.5, 0)); g.visible = false; this.n['sv_' + s].g.add(g); }
    e('bn', M.bant()); e('kalem', KALEM.yap().grup); e('test', G_.test()); e('pil', G_.pil()); e('fis', G_.fis()); e('ph1', G_.tornavida()); for (const [a, s, c] of [['alyan2', 2, '#5a9c57'], ['alyan25', 2.5, '#3a7d5a'], ['alyan3', 3, '#d08a2e'], ['alyan4', 4, '#8a5fb0']]) e(a, alyan(s, c).grup);
    this.tel = {}; for (const s of YANLAR) for (const i of [0, 1, 2]) { const t = this.tel[s + i] = telAg(M.TELR); t.ag.material = mal(YARIK.renk[i], { roughness: 0.6 }); sahne.s.add(t.ag); }
    this.sk = Object.fromEntries(YANLAR.map((s) => { const k = G_.kabloCiz(); sahne.s.add(k.grup); return [s, k]; })); this.fk = G_.kabloCiz(); sahne.s.add(this.fk.grup);
  }
  // ------------------------------------------------------------ çerçeveler
  cad(x, y, z) { return V(x, y, z).add(this.F.p); }
  ay(id) { const [t, s, i] = id.split('_'); return { t, s, i: +(i ?? 0) }; }
  ak(S = this.S) { return S.sag < UST.sag ? 'sag' : 'sol'; }
  T(S) { return V(yanS(this.ak(S)) * TEPSIYER.x, TEPSIYER.y, TEPSIYER.z); }
  /** Kolun bu durumdaki duruşu */
  poz(s, S) { return s === 'sag' ? (bitti(S, 'tara', s) ? DURUS.dinlen : bitti(S, 'yan', s) ? DURUS.yana : bitti(S, 'indir', s) ? DURUS.asagi : bitti(S, 'kaldir', s) ? DURUS.yukari : DURUS.orta) : bitti(S, 'kv', s) ? DURUS.dinlen : bitti(S, 'kab', s) ? DURUS.yana : bitti(S, 'pim', s) ? DURUS.asagi : DURUS.orta; }
  gbD(s, a1 = this.po[s].a1) { return { p: V(yanS(s) * O.gb[0], EKSEN, 0), q: don(X_, -a1 * der) }; }
  caD(s, a2 = this.po[s].a2) { return { p: V(yanS(s) * (O.ca[0] - O.gb[0]), 0, 0), q: don(Z_, yanS(s) * a2 * der) }; }
  /** Bir parçanın şu anki çerçevesi: elde ya da dönerken kendisi, yoksa varacağı yer */
  cer(id) { const o = this.n[id]; if (this.elde === id || this.serbest.has(id)) return { p: o.p.clone(), q: o.q.clone() }; const a = this.ana(id, this.S); return a ? kat(this.cer(a.id), a.d) : id === 'robot' ? this.F : this.hedefDurus(id, this.S); }
  /** Kolun göbek ve çatal çerçevesi, parça tepside olsa da robottaki yerinde */
  gbR(s) { return kat(this.F, this.gbD(s)); } caR(s) { return kat(this.gbR(s), this.caD(s)); }
  /** Vidanın yeri, üstünde durduğu parçanın çerçevesinde. ac: başın altındaki açıklık */
  vd(t, s, i, ac = 0) { const k = OBEK[t], x = yanS(s), o = ORJ[k.cer], p = k.p[i], d = yonu(t, i), n = V(x * d[0], d[1], d[2]); return durus(V(x * (p[0] - o[0]), p[1] - o[1], p[2] - o[2]).addScaledVector(n, ac), n, Math.abs(n.y) > 0.9 ? X_ : Y_); }
  vAna(t, s) { const c = OBEK[t].cer; return c === 'robot' ? 'robot' : `${OBN[c]}_${s}`; }
  /** Çizginin milden gövdeye geçtiği yer, dünyada */
  izYer(s) { const c = this.cer('sv_' + s); return V(25.8, 5, 0).applyQuaternion(c.q).add(c.p); }
  svD(s, yon = 0) { return { p: V(yanS(s) * (X2 - O.gb[0]), 10, 0), q: eksenler([0, 0, 0], [0, 0, 1], [0, -1, 0], [1, 0, 0]).q.multiply(don(X_, yon * PI)) }; }
  hrD(s, a2 = this.po[s].a2) { return { p: V(yanS(s) * (X2 - O.gb[0]), 0, HORN2.z[0]), q: don(Z_, yanS(s) * a2 * der).multiply(don(Y_, -D90)) }; }
  kgD(s, o = [0, 0, 0]) { return { p: V(yanS(s) * (O.kg[0] + o[0]), O.kg[1] + o[1], O.kg[2] + o[2]), q: I_() }; }
  tbD(s, yon = 0) { return yon ? { p: V(yanS(s) * -4.5, 0, 0), q: don(Y_, PI) } : { p: V(0, 0, 0), q: I_() }; }
  tuD(yon = 0) { return { p: V(0, O.tu[1] - EKSEN, 0), q: don(Y_, yon * PI) }; }
  /** ψ, r: göbekle dönen ('gb') ya da robotta duran; [x, y, z] CAD */
  psR(s, p, r, x = KABLO.x) { const [y, z] = psiYer(p, r); return this.cad(yanS(s) * x, EKSEN + y, z); }
  psG(s, p, r, x = KABLO.x) { const [y, z] = psiYer(p, r); return V(yanS(s) * (x - O.gb[0]), y, z).applyQuaternion(this.gbR(s).q).add(this.gbR(s).p); }
  /** CAD noktası (sağ kol) → bu kolun şimdiki duruşunda dünyadaki yeri. c: 'gb' | 'ca' | 'robot' */
  nk(s, c, [x, y, z]) { if (c === 'robot') return this.cad(yanS(s) * x, y, z); const f = c === 'gb' ? this.gbR(s) : this.caR(s), o = O[c]; return V(yanS(s) * (x - o[0]), y - o[1], z - o[2]).applyQuaternion(f.q).add(f.p); }
  // ------------------------------------------------------------ durum
  /** Parça robotta (ya da asıl yerinde) mi */
  takili(id, S) {
    const { t, s } = this.ay(id), b = (x) => bitti(S, x, s); switch (t) {
      case 'gb': return b('gob'); case 'tb': return b('tam'); case 'ip': return b('ip'); case 'td': return b('td'); case 'gv': return b('gv'); case 'kg': return b('kas'); case 'ek': return s === 'sag' ? S.sag >= no('iz') : b('kas'); case 'sv': return b('s2'); case 'mv': case 'mn': return b('m4'); case 'ru': return b('rul'); case 'hr': return b('horn'); case 'ca': return b('cat'); case 'cv': return b('cv'); case 'hv': return b('hv'); case 'pv': return b('pim'); case 'tu': return b('tup'); case 'tv': return b('tupv'); case 'ba': return true; case 'dm': return b('kab'); case 'ik': return b('lop'); case 'uc': return b('pen'); case 'ul': return b('u'); case 'kk': return b('kk'); case 'kv': return b('kv'); case 'dp': return b('dip');
    } return false;
  }
  gorunur(id, S) {
    const { t, s } = this.ay(id), k = this.ak(S), i = S[k], w = (a, son) => { if (!a) return false; const L = SI[k], n = L.indexOf(a), m = son ? L.indexOf(son) : 99; return i >= n && i <= m; }; if (t === 'robot' || t === 'tepsi' || t.startsWith('alyan')) return true;
    if (t === 'fis') return k === 'sol' ? w('orta:sol', 'kas:sol') /* solda fiş kaset geçince kesilir */ : this.gorunur('test', S); if (t === 'test' || t === 'pil' || t === 'ph1' || t === 'bn' || t === 'kalem') return w(...(PENCERE[k][t] || [])); if (/^(dm|ik|ul|uc|u2|ek|ba|hv)$/.test(t)) { const b = (x) => bitti(S, x, s); switch (t) { case 'uc': return true; case 'u2': return !this.gorunur('ek_' + s, S); case 'ek': return s === 'sag' ? S.sag >= no('iz') : b('kas'); case 'hv': return b('hv'); case 'ba': return this.gorunur('ca_' + s, S); case 'dm': return b('isr'); case 'ik': return b('lop') || (s === 'sag' && k === s && w('bag')); case 'ul': return b('u') || (s === 'sag' && k === s && w('yan')); } }
    if (this.takili(id, S)) return true; if (s === k) return w(...(PENCERE[k][t] || [])); return s === 'sol' && k === 'sag' && !!TUZAK[t] && w(...TUZAK[t]);
  }
  /** Sıradaki iş mi */
  sira(S, id) { return (S.sag < UST.sag ? SI.sag[S.sag] : SI.sol[S.sol]) === id; }
  adi(id, S) {
    const { t, s } = this.ay(id), v = this.takili(id, S), k = this.ak(S), b = (x) => bitti(S, x, s), i = (x) => (v ? x + 't' : x), kolda = () => (S.sol === UST.sol ? s === 'sol' : s === k) && /^(gob|cat|tup)$/.test({ gb: 'gob', ca: 'cat', tu: 'tup' }[t] || '') && v; if (t !== 'robot' && t !== 'tepsi' && /^(ca|tu|ru|tv|cv|hv|pv|ba)$/.test(t) && b('cat') && (['kaldir', 'indir', 'yan', 'tara'].some((x) => k === 'sag' && s === 'sag' && this.sira(S, x)) || (S.sol === UST.sol && !S.son && s === 'sol'))) return 'kol'; void kolda; switch (t) {
      case 'gb': return v ? 'gobt' : 'gob:' + s; case 'tb': return v ? (b('gob') ? 'tamt' : 'gob:' + s) : 'tam'; case 'ip': return !v ? 'ip' : !b('kab') ? (b('gob') ? 'ipu' : this.takili('tb_' + s, S) ? 'gob:' + s : 'ipt') : b('bag') ? 'bagt' : 'ipu'; case 'td': case 'cv': case 'tv': case 'kv': return v ? 'm38t' : 'm38'; case 'gv': return v ? 'm312t' : 'm312'; case 'mv': return v ? 'm416t' : 'm416'; case 'mn': return 'm4s'; case 'pv': return v ? 'm512t' : 'm512'; case 'kg': return !v ? 'kg:' + s : b('kg') ? 'kgk' : 'kgt'; case 'ek': return 'ekm'; case 'sv': return i('sv'); case 'ru': return !v ? 'rul' : b('cat') ? 'rult' : 'cat'; case 'hr': return i('horn'); case 'hv': return 'hvt'; case 'ca': return i('cat'); case 'ba': return b('cat') ? 'bagalt' : 'cat'; case 'tu': return i('tup'); case 'kk': return !v ? 'kk:' + s : b('kit') ? 'kkk' : 'kkt'; case 'dp': return !v ? 'dip' : b('db') ? 'bagt' : b('kg') ? 'ipd' : b('kas') ? 'kgt' : 'kg:' + s; case 'bn': return 'bant'; case 'kalem': return 'kalem'; case 'dm': return v ? 'kabt' : 'kab'; case 'ik': return v ? 'kabt' : 'lopk'; case 'ul': return v ? 'kabt' : 'ul'; case 'uc': return v ? 'kabt' : 'uc'; case 'u2': return 'kabt'; case 'test': return 'tus'; case 'fis': return 'fist';
    } return id;
  }
  somut(n, S = this.S) {
    if (this.n[n]) return n; const [a, b] = n.split(':'), k = this.ak(S), y = (t) => `${t}_${k}`, ilk = (...l) => l.find((t) => !this.takili(`${t}_${k}_0`, S)) || l.at(-1); switch (a) {
      case 'tam': case 'tamt': case 'tamb': return y('tb'); case 'ip': case 'ipt': case 'ipu': return y('ip'); case 'm38': return `${ilk('td', 'cv', 'tv', 'kv')}_${k}_0`; case 'm38t': return `td_${k}_0`; case 'm312': return this.takili(`gv_${k}_0`, S) && k === 'sag' ? 'gv_sol_0' : `gv_${k}_0`; case 'm312t': return `gv_${k}_0`; case 'm416': case 'm416t': return `mv_${k}_0`; case 'm4s': return `mn_${k}_0`; case 'm512': case 'm512t': return `pv_${k}_0`; case 'gob': return 'gb_' + b; case 'gobt': return y('gb'); case 'kg': return 'kg_' + b; case 'kgt': case 'kgk': return y('kg'); case 'kk': return 'kk_' + b; case 'kkt': case 'kkk': return y('kk'); case 'ekm': return y('ek'); case 'sv': case 'svt': return y('sv'); case 'rul': case 'rult': return y('ru'); case 'horn': case 'hornt': return y('hr'); case 'hvt': return y('hv'); case 'cat': case 'catt': return y('ca'); case 'bagalt': return y('ba'); case 'tup': case 'tupt': return y('tu'); case 'kol': return 'ca_' + k; case 'dip': case 'ipd': return y('dp'); case 'bant': return 'bn'; case 'bagt': return y('ip'); case 'kab': case 'kabt': return y('dm'); case 'lopk': return y('ik'); case 'uc': return y('uc'); case 'ul': return y('ul'); case 'tus': return 'test'; case 'fist': return 'fis';
    } return n;
  }
  /** Öbek vidası gittiği deliğin öbeğinden seçilir */
  hedefNesne(n, h) { const k = this.ak(); return n === 'm38' && ['td', 'cv', 'tv', 'kv'].includes(h) && !this.takili(`${h}_${k}_0`, this.S) && this.gorunur(`${h}_${k}_0`, this.S) ? `${h}_${k}_0` : null; }
  // ------------------------------------------------------------ yerler
  acik_(id, S) { if (this.acO[id] !== undefined) return this.acO[id]; const { t, s } = this.ay(id), g = { gv: 'gsik', mv: 'm4sik', pv: 'psik' }[t]; return g && s === 'sag' && !bitti(S, g, s) ? ELLE : 0; }
  ana(id, S) {
    if ((this.elde === id && S !== BITEN) || !this.takili(id, S)) return null; const { t, s, i } = this.ay(id), b = (x) => bitti(S, x, s), gb = (d) => ({ id: 'gb_' + s, d }), ca = (d) => ({ id: 'ca_' + s, d }), ro = (d) => ({ id: 'robot', d }), x = yanS(s); switch (t) {
      case 'gb': return ro(this.gbD(s)); case 'tb': return gb(this.tbD(s)); case 'ip': return { id: 'tb_' + s, d: { p: V(0, 0, 0), q: I_() } }; case 'sv': return gb(this.svD(s)); case 'hr': return gb(this.hrD(s)); case 'hv': return gb({ p: V(x * (X2 - O.gb[0]), 0, HORN2.z[1]), q: don(Y_, -D90) }); case 'ca': return gb(this.caD(s)); case 'ru': return ca({ p: V(0, 0, O.ru[2]), q: I_() }); case 'ba': return ca({ p: V(x * (KABLO.k[0] - X2), KABLO.k[1] - EKSEN, KABLO.k[2]), q: I_() }); case 'tu': return ca(this.tuD()); case 'mn': { const p = OBEK.mv.p[i]; return gb(durus(V(x * (p[0] - O.gb[0]), p[1] - EKSEN, OBEK.mv.somun), V(0, 0, -1), X_)); }
      case 'kg': return ro(this.kgD(s, b('kg') ? undefined : ASKI)); case 'dp': return { id: 'kg_' + s, d: { p: V(0, 0, 0), q: I_() } }; case 'kk': return ro(this.kgD(s, [this.kacik('kit', b('kit'), HAVA), 0, 0])); case 'dm': return gb(durus(V(x * (KABLO.x - O.gb[0]), ...psiYer(KABLO.tambur, KABLO.ric)), V(0, ...psiYer(KABLO.tambur + 90, 1)), V(0, ...psiYer(KABLO.tambur, 1)))); case 'ik': return ca(durus(V(x * (KABLO.k[0] - X2), KABLO.k[1] - EKSEN, KABLO.k[2]), V(0, -1, 0), Z_)); case 'uc': return ca(durus(V(x * (KABLO.icer[0] - X2), KABLO.pencere[1] - 7 - EKSEN, -25), V(0, -1, 0.12), Z_)); case 'ul': return ro(durus(V(x * KABLO.x, EKSEN + psiYer(KABLO.duvar, KABLO.rdis)[0], psiYer(KABLO.duvar, KABLO.rdis)[1]), V(0, ...psiYer(KABLO.duvar + 90, 1)), V(0, ...psiYer(KABLO.duvar, 1)))); case 'ek': return null;
    } return VIDA.includes(t) ? { id: this.vAna(t, s), d: this.vd(t, s, i, this.acik_(id, S)) } : null;
  }
  /** Çocukların yeri kolun duruşuna, itmeye ve sıkmaya göre yenilenir */
  anaYenile() { for (const id in this.n) if (this.n[id].ana) { const a = this.ana(id, this.S); if (a) this.n[id].ana = a; } }
  /** Büyük parçayı tepsiye en alt noktasından oturtur, kutusunun ortası [x, z]'de */
  oturt(id, q, [x, z]) {
    const o = this.n[id]; if (!o.nok2) { const l = o.nok2 = [], v = V(0, 0, 0); o.g.updateMatrixWorld(true); const t = o.g.matrixWorld.clone().invert(); o.g.traverse((a) => { const p = a.isMesh && a.geometry.attributes.position; if (!p) return; const m = t.clone().multiply(a.matrixWorld), k = Math.max(1, Math.floor(p.count / 1200)); for (let i = 0; i < p.count; i += k) l.push(v.fromBufferAttribute(p, i).applyMatrix4(m).clone()); }); }
    const en = V(1e9, 1e9, 1e9), cok = V(-1e9, -1e9, -1e9), v = V(0, 0, 0); for (const p of o.nok2) { v.copy(p).applyQuaternion(q); en.min(v); cok.max(v); } return { p: V(x - (en.x + cok.x) / 2, 0.1 - en.y, z - (en.z + cok.z) / 2), q };
  }
  hedefDurus(id, S) {
    const { t, s, i } = this.ay(id); if (t === 'robot') return this.F; if (t === 'tepsi') return { p: this.T(S), q: I_() }; if (/^(dm|ik|ul|uc|u2|ek)$/.test(t)) return this.kabloda(t, s, S); if (t === 'ip' && this.takili(id, S)) return { p: V(0, 0, 0), q: I_() }; const d = this.tepside(id, t, s, i, S); d.p.add(this.T(S)); return d;
  }
  yonu(is) { return yonIsi(this.S) === is ? this.S.yon : 0; }
  boyuna(k, i, ara_, r, b = 0) { return durus(V(YER[k][0] + i * ara_, r, YER[k][1] + b), V(0, 0, -1), Y_); }
  tepside(id, t, s, i, S) {
    const x = yanS(s), yo = (is) => (yonIsi(S) === is + ':' + s ? S.yon : 0), ust = don(Z_, -x * D90); if (t.startsWith('alyan')) return durus(V(YER[t][0], { alyan2: 1.5, alyan25: 1.9, alyan3: 2.2, alyan4: 2.9 }[t], YER[t][1]), Z_, X_); switch (t) {
      case 'gb': return this.oturt(id, ust, s === this.ak(S) ? YER.gb.sag : YER.gb.sol); case 'tb': return this.oturt(id, ust.clone().multiply(this.tbD(s, yo('tam')).q), YER.tb); case 'ip': return { p: V(YER.ip[0], 0.1, YER.ip[1]), q: I_() }; case 'dp': return { p: V(YER.dp[0], 0.1, YER.dp[1]), q: I_() }; case 'bn': return { p: V(YER.bn[0], 0.1, YER.bn[1]), q: I_() }; case 'kalem': return durus(V(YER.kalem[0], 6, YER.kalem[1]), V(0, 0, -1), X_); case 'kg': case 'kk': return this.oturt(id, don(X_, 0).multiply(don(Y_, D90 * 0)).multiply(eksenler([0, 0, 0], [0, x, 0], [x, 0, 0], [0, 0, -1]).q), s === this.ak(S) ? YER.kg.sag : YER.kg.sol);
      case 'sv': return this.oturt(id, eksenler([0, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0]).q.multiply(don(X_, yo('s2') * PI)), YER.sv); case 'ca': { const c = this.sira(S, 'rul') || !(this.sira(S, 'cat:' + s)); return this.oturt(id, c ? don(Y_, 233 * der) : this.catQ(s, yo('cat')), YER.ca); } case 'ru': return this.oturt(id, don(X_, D90), YER.ru); case 'hr': return this.oturt(id, don(Z_, D90), YER.hr); case 'tu': return this.oturt(id, don(Y_, 0.5).multiply(this.tuD(yo('tup')).q), YER.tu);
      case 'td': case 'cv': case 'tv': case 'kv': case 'gv': return s === this.ak(S) ? this.boyuna(t, i, 13, M3.basR + 0.1) : this.boyuna(t, i, 13, M3.basR + 0.1, 0); case 'mv': return this.boyuna('mv', i, 13, M4.basR + 0.1); case 'mn': return durus(V(YER.mv[0] + i * 13, 0.1, YER.mv[1] - 26), Y_, X_); case 'pv': return this.boyuna('pv', 0, 0, 5.1);
      case 'test': return { p: V(YER.test[0], 0.1, YER.test[1]), q: I_() }; case 'pil': return { p: V(YER.pil[0], 0.1, YER.pil[1]), q: I_() }; case 'fis': return { p: V(YER.test[0] + G_.TEST.pin[0] - 0.6, this.gorunur('test', S) ? 0.1 + G_.TEST.pin[1] : FISYAT, YER.test[1]), q: I_() }; case 'ph1': return durus(V(YER.ph1[0], 12.1, YER.ph1[1]), X_, Y_);
    } return { p: V(0, -40, 0), q: I_() };
  }
  /** Çatalın robottaki dönüşü. yon: 0 doğru, 1 arkası öne, 2 yukarı bakan */
  catQ(s, yon, a2 = DURUS.orta[1]) { const f = kat(this.gbR(s), this.caD(s, a2 + (yon === 2 ? 90 : 0))).q; return yon === 1 ? f.multiply(don(Y_, PI)) : f; }
  // ------------------------------------------------------------ kablolar
  /** Kablonun tutulan yerleri, bağlanmadan önce: yarıktan sarkar */
  kabloda(t, s, S) {
    const x = yanS(s), b = (q) => bitti(S, q, s), as = V(0, -1, 0), y = (p, d = as, e = Z_) => durus(p, d, e); switch (t) {
      case 'ek': return y(this.nk(s, 'gb', KABLO.ek), V(0, 1, 0).applyQuaternion(this.gbR(s).q), V(0, 0, 1).applyQuaternion(this.gbR(s).q)); case 'u2': return y(this.cad(x * 156, 1172, 64)); case 'dm': return y(b('tup') ? this.cad(x * 152, 1158, -58) : this.cad(x * 156, 1186, 66)); case 'ul': { const m = this.lopNo(s, 0.45); return y(m, V(0, 0.2, 1)); }
      case 'ik': return y(this.nk(s, 'gb', [176, 1226, -46])); case 'uc': return b('lop') ? y(this.nk(s, 'ca', KABLO.k).add(V(x * 12, -82, -16)) /* pencereden uzakta sarkar: tutunca kendi kendine girmesin */) : b('kab') ? y(this.nk(s, 'gb', [178, 1182, -52])) : b('tup') ? y(this.cad(x * 150, 1118, -62)) : y(this.cad(x * 156, 1160, 66));
    } return y(V(0, 0, 0));
  }
  /** U kurulmadan önceki serbest lop: kasetin deliğinden tambur bağına, önde sarkar */
  serbestLop(s) { const a = this.delik(s), b = this.n['dm_' + s].p, x = yanS(s), u = a.distanceTo(b), m = a.clone().lerp(b, 0.5); return [a, m.clone().add(V(x * 9, -Math.max(16, (205 - u) * 0.36), 16)), b]; }
  lopNo(s, k) { const [a, m, b] = this.serbestLop(s); return a.multiplyScalar((1 - k) ** 2).addScaledVector(m, 2 * k * (1 - k)).addScaledVector(b, k * k); }
  /** Kasetin gövdesindeki delik (gövde neredeyse orada) ya da kabuktaki yarık */
  delik(s) { const [, y, z] = KABLO.yarik, o = this.n['kg_' + s]; return bitti(this.S, 'kas', s) || this.elde === o.id ? V(yanS(s) * (155 - O.kg[0]), y - O.kg[1], z - O.kg[2]).applyQuaternion(o.q).add(o.p) : this.cad(yanS(s) * 155, y, z); }
  kabloCiz(s) {
    const S = this.S, x = yanS(s), b = (q) => bitti(S, q, s), n = (t) => this.n[`${t}_${s}`]; if (b('kab') && !b('u') && this.elde !== 'ul_' + s && !this.serbest.has('ul_' + s)) { const u = n('ul'); u.tw = null; u.p.copy(this.lopNo(s, 0.45)); u.g.position.copy(u.p); } const P = (o, v) => v.applyQuaternion(o.q).add(o.p), [, yy, yz] = KABLO.yarik, dm = n('dm'), yar = this.cad(x * 151, yy, yz), ic = this.cad(x * 128, yy + 4, yz - 10), kas = b('kas') || this.elde === n('kg').id, kg = b('kg'), bag = b('kab') || this.elde === dm.id, u = b('u'), hole = this.delik(s), ekli = n('ek').g.visible, eld = this.elde;
    for (const i of [0, 1, 2]) {
      const k = i - 1, l = [ic.clone().add(V(0, k * 1.2, 0)), yar.clone().add(V(0, k * 1.5, 0))], r = (p, dy = 0, dz = 0) => l.push(p.clone().add(V(0, dy, dz))); if (kas) { if (!kg) l.push(yar.clone().lerp(hole, 0.5).add(V(x * 2.5, k * 1.4, 0))); r(hole, k * 1.4); }
      if (bag) { // bağa kadar
        if (u) { const a1 = this.po[s].a1; r(this.cad(x * KABLO.x, KABLO.cikis[0][1], KABLO.cikis[0][2]), k * 1.3); for (const [p, q] of lop(a1).reverse()) l.push(this.psR(s, p, q + k * 1.4)); } else if (eld === n('ul').id || (kg && !u)) { const ul = n('ul').p; if (eld === n('ul').id) r(ul, k * 1.4); else for (const q of [0.25, 0.5, 0.75]) r(this.lopNo(s, q), k * 1.4); } else for (const q of [0.3, 0.6, 0.85]) r(this.lopNo(s, q), k * 1.4);
        if (!u) r(dm.p, k * 1.4);
      } else { const p = n(i === 2 ? 'u2' : 'uc'); if (!(i === 2 && ekli)) l.push(P(p, V(-34, i === 2 ? 0 : (i - 0.5) * 5, 0)).add(V(0, 20, 0))); else r(dm.g.visible ? dm.p : this.cad(x * 158, 1150, 40)); }
      if (i === 2) { if (ekli) { if (bag) for (const q of KABLO.gecis.slice().reverse()) l.push(this.nk(s, 'gb', q)); else l.push(this.nk(s, 'gb', [158, 1226, -36])); l.push(this.nk(s, 'gb', KABLO.g2), P(n('ek'), V(-13, 0, 0))); } else l.push(P(n('u2'), M.UCDIP(0, 1).add(V(-8, 0, 0))), P(n('u2'), M.UCDIP(0, 1))); }
      else {
        const e = (i - 0.5) * 1.6, ik = n('ik'), lp = b('lop') || eld === ik.id, uc = n('uc'); if (bag) { for (const q of KABLO.gecis.slice().reverse()) l.push(this.nk(s, 'gb', q).add(V(0, 0, e))); l.push(this.nk(s, 'gb', KABLO.g2).add(V(x * e, 0, 0))); }
        if (lp) { const L = KABLO.s2.slice().reverse(), m = L.length; if (b('lop')) L.forEach((q, j) => { const w = (j + 1) / m; l.push(this.nk(s, 'gb', q).multiplyScalar(1 - w).addScaledVector(this.nk(s, 'ca', q), w).add(V(0, 0, e))); }); r(ik.p, 0, e); }
        const w = b('pen') && this.nk(s, 'ca', KABLO.pencere).add(V(x * e * 1.6, 0, 0)), us = P(uc, M.UCDIP(i, 2).add(V(-9, 0, 0))); /* uç pencerenin ağzında beklerken tel dışarıdan gelir, duvarın üst kenarını geçmez */ if (w && us.clone().sub(w).dot(this.nk(s, 'ca', [KABLO.pencere[0], KABLO.pencere[1] + 10, KABLO.pencere[2]]).sub(this.nk(s, 'ca', KABLO.pencere)).normalize()) > 0) l.push(this.nk(s, 'ca', [KABLO.pencere[0], KABLO.pencere[1] + 14, KABLO.pencere[2] - 4]).add(V(x * e * 1.6, 0, 0))); else { if (w) l.push(w); l.push(us); } l.push(P(uc, M.UCDIP(i, 2)));
      }
      const c = l.filter((p, j) => !j || p.distanceTo(l[j - 1]) > 1.2), t = this.tel[s + i]; t.ciz(new THREE.CatmullRomCurve3(c, false, 'centripetal')); this.tel[s + i].yol = c;
    }
    const sv = n('sv'), var_ = ekli && sv.g.visible; this.sk[s].grup.visible = var_; sv.oynar.uc(!var_ && !(this.n.fis.g.visible && s === this.ak())); if (var_) { const a = P(sv, V(-14, 19, 0)), a2 = P(sv, V(-14, 29, 0)), e = P(n('ek'), V(13, 0, 0)), e2 = P(n('ek'), V(20, 0, 0)); this.sk[s].oynar.ciz(b('s2') ? [a, a2, this.nk(s, 'gb', [181, 1251, -24]), this.nk(s, 'gb', [181, 1300, -30]), e2, e] : [a, a2, this.nk(s, 'gb', [181, 1268, 66]), this.nk(s, 'gb', [181, 1258, 0]), this.nk(s, 'gb', [181, 1251, -24]), this.nk(s, 'gb', [181, 1300, -30]), e2, e] /* öndeki pencereden girer, duvardan geçmez */); }
  }
  kablolar() {
    if (!this.S) return; for (const s of YANLAR) this.kabloCiz(s); const f = this.n.fis, v = f.g.visible; this.fk.grup.visible = v; if (v) { /* servonun kendi kablosu, tepside cihaza */ const p = V(-19, 0, 0).add(f.p), sv = this.n['sv_' + this.ak()], y = (...a) => V(...a).applyQuaternion(sv.q).add(sv.p), a = y(-14, 19, 0), b = y(-14, 31, 0); this.fk.oynar.ciz([a, b, b.clone().lerp(p, 0.45).add(V(0, 2, 16)), p.clone().add(V(-16, -1, 2)), p]); }
  }
  // ------------------------------------------------------------ vida, alyan
  yuzu(f, d) { const e = kat(f, d); return { p: e.p, d: X_.clone().applyQuaternion(e.q), y: Y_.clone().applyQuaternion(e.q) }; }
  vyuz(t, s, i) { return this.yuzu(this.cer(this.vAna(t, s)), this.vd(t, s, i)); }
  vidaYuz(h) { const k = this.ak(); if (h === 'hv') return this.yuzu(this.gbR(k), { p: V(yanS(k) * (X2 - O.gb[0]), 0, HORN2.z[1]), q: don(Y_, -D90) }); return OBEK[h] ? this.vyuz(h, k, 0) : null; }
  uc(h, i) { const t = { gs: 'gv', ms: 'mv', ps: 'pv' }[h]; if (!t) return null; const k = this.ak(), j = i ?? 0, y = this.vyuz(t, k, j), o = OBEK[t].olc, c = this.V.sigma?.[`${t}:${j}`], f = this.cer(this.vAna(t, k)), d = yonu(t, j), [u, v] = dikler(d); const r = this.ucDunya(f, V(0, 0, 0), V(...d), V(...u), V(...v), o.yuva, c); r.bas = y.p.clone().addScaledVector(y.d, o.basH + this.acik_(`${t}_${k}_${j}`, this.S)); r.uzun = !!c && !c.kisa; return r; }
  vidaYol(is) { return is.nesne.startsWith('alyan') ? { d0: 1, d1: 0, adim: 1 } : { 'hv': { d0: 5, d1: 0, adim: 0.5 }, pim: { d0: 12, d1: is.id === 'pim:sag' ? ELLE : 0, adim: 0.8 }, gv: { d0: 12, d1: is.id === 'gv:sag' ? ELLE : 0, adim: 0.7 }, m4: { d0: 13, d1: is.id === 'm4:sag' ? ELLE : 0, adim: 0.8 } }[is.id.split(':')[0]] || { d0: 9, d1: 0, adim: 0.7 }; }
  toplu(is) { const t = { gsik: 'gv', m4sik: 'mv' }[is.id], k = this.ak(); if (t) return OBEK[t].p.map((_, i) => ({ ac: `${t}_${k}_${i}`, bas0: ELLE, son: 0, ...this.uc(is.hedef, i) })); return OBEK[is.hedef].p.map((_, i) => ({ id: `${is.hedef}_${k}_${i}`, h: is.hedef, ac: is.hedef === 'gv' || is.hedef === 'mv' ? this.vidaYol(is).d1 : 0, yuz: this.vyuz(is.hedef, k, i) })); }
  donen(is) { if (is.tip !== 'toplu' || is.nesne.startsWith('alyan')) return []; const l = this.toplu(is).map((c) => c.id); return [...l.slice(1), ...(is.hedef === 'mv' ? l.map((i) => i.replace('mv', 'mn')) : [])]; }
  topluKare(is, i, w, tp) {
    if (tp[0].id) { for (let j = 0; j < i; j++) this.koy(tp[j + 1].id, this.vidaDurus(tp[j].h, tp[j].ac, null, tp[j])); if (is.hedef === 'mv') { const k = this.ak(); for (let j = 0; j <= i; j++) { const p = OBEK.mv.p[j]; this.koy(`mn_${k}_${j}`, kat(this.cer('gb_' + k), durus(V(yanS(k) * (p[0] - O.gb[0]), p[1] - EKSEN, OBEK.mv.somun), V(0, 0, -1), X_))); } } return; }
    if (!tp[0].ac) return; tp.forEach((c, j) => { this.acO[c.ac] = c.bas0 + (c.son - c.bas0) * (j < i ? 1 : j === i ? w : 0); }); this.anaYenile();
  }
  vidaKare(is, k) { if (is.id === 'psik') { this.acO.pv_sag_0 = ELLE * (1 - k); this.anaYenile(); } }
  // ------------------------------------------------------------ yaklaşma, hedef, yol
  yaklas(n, h, uzak = 0) {
    const [a, k] = h.split(':'), s = this.ak(), x = yanS(s), yo = (is) => this.yonu(is + ':' + s), R = (d) => kat(this.F, d); if (n.startsWith('alyan')) { const c = this.uc(h); if (!c) return null; const q = c.yay ? c.yay[0] + c.yay[1] * 0.9 : 90; return this.alyanDurus(n, c.bas, c.d, q, { uzun: c.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    const y = this.vidaYuz(h); if (y) return this.vidaDurus(h, (h === 'hv' ? 5 : 11) + uzak, this.somut(n)); const yk = (d, v) => { d.p.addScaledVector(v, uzak); return d; }; switch (a) {
      case 'dd': return yk(this.cer('kg_' + s), V(0, 0, 1)); case 'iz': { const q = this.cer('sv_' + s).q, d = V(1, 0, 0).applyQuaternion(q); return yk({ p: this.izYer(s), q: Q().setFromUnitVectors(Y_, d.clone().addScaledVector(Z_, 0.45).addScaledVector(X_, 0.3).normalize()) }, d); } case 'bi': return yk({ p: this.n['dm_' + s].p.clone().add(V(x * 14, 0, 10)), q: don(X_, D90) }, Z_); case 'io': return yk(this.cer('tb_' + s), Y_); case 'gy': return yk(kat(this.cer('gb_' + s), this.tbD(s, yo('tam'))), Y_); case 'hy': return this.gobYer(k, yo('gob'), YOLU.gob + uzak); case 'kd': return yk(R(this.kgD(s, ASKI)), Z_); case 'ra': return yk(kat(this.cer('ca_' + s), { p: V(0, 0, O.ru[2]), q: I_() }), Z_.clone().negate().applyQuaternion(this.cer('ca_' + s).q)); case 'ro': return yk(kat(this.cer('ca_' + s), { p: V(0, 0, 30.5 - 1), q: I_() }), Z_.clone().applyQuaternion(this.cer('ca_' + s).q));
      case 'sy': return this.svYer(s, yo('s2'), YOLU.s2 + uzak); case 'my': return yk(kat(this.gbR(s), this.hrD(s, DURUS.orta[1])), Z_.clone().applyQuaternion(this.gbR(s).q)); case 'cy': return this.catYer(s, yo('cat'), YOLU.cat + uzak); case 'ty': return yk(kat(this.caR(s), this.tuD(yo('tup'))), V(0, -1, 0).applyQuaternion(this.caR(s).q)); case 'tb': return yk(kat(this.gbR(s), this.ana('dm_' + s, BITEN).d), V(0, -1, 0)); case 'kn': return yk(kat(this.caR(s), this.ana('ik_' + s, BITEN).d), V(0, 0, -1)); case 'pw': return yk(kat(this.caR(s), this.ana('uc_' + s, BITEN).d), V(0, 0, -1)); case 'du': return yk(R(this.ana('ul_' + s, BITEN).d), V(0, -0.5, 1)); case 'ky': return R(this.kgD(s, [0, 0, YOLU.kg + uzak])); case 'kz': return R(this.kgD(s, [HAVA, 0, YOLU.kk + uzak]));
    } void x; return null;
  }
  gobYer(k, yon, on) { return kat(this.F, { p: V(yanS(k) * (O.gb[0] + on), EKSEN, 0), q: don(X_, -(DURUS.orta[0] + 90 * yon) * der) }); }
  svYer(s, yon, on) { const f = this.gbR(s), d = kat(f, this.svD(s, yon)); d.p.addScaledVector(Z_.clone().applyQuaternion(f.q), on); return d; }
  catYer(s, yon, on) { const d = { p: this.caR(s).p, q: this.catQ(s, yon) }; d.p.addScaledVector(V(0, -1, 0).applyQuaternion(d.q), on); return d; }
  hedefNokta(h, n) {
    const [a, k] = h.split(':'), s = this.ak(), x = yanS(s), on = (id, v) => { const c = this.cer(id); return v.applyQuaternion(c.q).add(c.p); }; if (n?.startsWith('alyan')) { const c = this.uc(h); if (c) return c.bas.clone(); } if (a === 'cek' || a === 'it' || a === 'tus') return this.tut(n || 'tus'); const y = this.vidaYuz(h); if (y) return y.p.clone().addScaledVector(y.d, 2); switch (a) {
      case 'dd': return on('kg_' + s, V(0, ...((q) => [EKSEN + q[0] - O.kg[1], q[1] - O.kg[2]])(psiYer(228, 76)))); case 'iz': return this.izYer(s); case 'bi': return this.n['dm_' + s].p.clone(); case 'io': return on('tb_' + s, V(-x * 6, ...psiYer(152, 41))); case 'gy': return on('gb_' + s, V(-x * 8, 0, 0)); case 'hy': return this.cad(yanS(k) * 152, EKSEN, 0); case 'kd': return this.n['uc_' + s].p.clone().add(V(0, 14, 0)); case 'ra': return on('ca_' + s, V(0, 0, -34)); case 'ro': return on('ca_' + s, V(0, 0, 31)); case 'sy': return this.nk(s, 'gb', [X2, EKSEN + 8, 24]); case 'my': return this.nk(s, 'gb', [X2, EKSEN, 26]); case 'cy': return this.nk(s, 'gb', [X2 + 10, EKSEN, 0]); case 'ty': return this.nk(s, 'ca', [X2, 1214, 0]);
      case 'tb': return this.psG(s, KABLO.tambur, KABLO.ric); case 'kn': return this.nk(s, 'ca', KABLO.k); case 'pw': return this.nk(s, 'ca', KABLO.pencere); case 'du': return this.psR(s, KABLO.duvar, KABLO.rdis); case 'ky': return this.cad(x * 156, EKSEN - 40, 44); case 'kz': return this.cad(x * 160, EKSEN, 58);
    } return V(0, 0, 0);
  }
  kayYol(is) {
    const [a] = is.id.split(':'), s = is.id.endsWith(':sol') ? 'sol' : 'sag', y = (f, L) => { const p = f(L), b = f(0); return { a: p, b, yon: b.p.clone().sub(p.p).normalize(), boy: L }; }; switch (a) { case 'gob': return y((o) => this.gobYer(s, 0, o), YOLU.gob); case 's2': return y((o) => this.svYer(s, 0, o), YOLU.s2); case 'cat': return y((o) => this.catYer(s, 0, o), YOLU.cat); case 'kg': return y((o) => kat(this.F, this.kgD(s, [0, 0, o])), YOLU.kg); } return y((o) => kat(this.F, this.kgD(s, [HAVA, 0, o])), YOLU.kk);
  }
  itYon() { return V(yanS(this.ak()), 0, 0); }
  cekYol(is) { const x = yanS(this.ak()); switch (is.id) { case 'ek': return { yon: V(0, 1, 0), dayan: true }; case 'bag': return { yon: V(0, -1, -0.3).normalize(), son: 46 }; case 'db': return { yon: V(0, -1, 0.5).normalize(), son: 46 }; case 'yan': return { yon: V(x, 0.7, 0).normalize(), son: 130 }; } if (is.id === 'kaldir') return { yon: V(x * 0.35, 1, 0).normalize(), son: 110 }; if (is.id === 'son') return { yon: V(x, 0.35, 0).normalize(), son: 130 }; return { yon: V(0, -1, 0), son: is.id === 'indir' ? 100 : 130 }; }
  /** Kol elle döner, düğüm sıkılır: parça çekildiği yöne kaymaz, hareketini kendi çizer */
  cekKoy(l) {
    const k = Math.min(1, l.k), s = this.ak(), P = this.po[s], ar = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t)), yu = k * k * (3 - 2 * k); this.cekT = this.zaman; switch (l.is.id) {
      case 'kaldir': P.a1 = ar(45, 0, yu * 2); P.a2 = ar(64, 120, yu * 2 - 1); break; case 'indir': P.a1 = 0; P.a2 = ar(120, 5, yu); break; case 'yan': P.a1 = 0; P.a2 = ar(5, 90, yu); break; case 'tara': case 'son': { const L = l.is.id === 'tara' ? [[0, 90], [50, 60], [-35, 45], [0, 5]] : [[0, 5], [0, 60], [50, 60], [-35, 45], [0, 5]], t = k * (L.length - 1), i = Math.min(L.length - 2, Math.floor(t)), f = t - i, g = f * f * (3 - 2 * f); P.a1 = ar(L[i][0], L[i + 1][0], g); P.a2 = ar(L[i][1], L[i + 1][1], g); break; }
      case 'bag': case 'db': this.sik[l.is.id] = k; this.dugumler(); return true;
    } this.kolYeni(); return true;
  }
  kayUc(l) { return this.tutId(l); }
  /** Duruş değişti: kolun üstündeki her şey aynı karede yeni yerine */
  kolYeni() { this.anaYenile(); for (let t = 0; t < 3; t++) this.anaKare(0); }
  dugumler(S = this.S) { for (const s of YANLAR) { this.n['ip_' + s].oynar.hal(!bitti(S, 'ip', s) ? 0 : bitti(S, 'bag', s) || (s === this.ak(S) && this.sik.bag > 0.55) ? 2 : 1); this.n['dp_' + s].oynar.hal(!bitti(S, 'dip', s) ? 0 : bitti(S, 'db', s) || (s === this.ak(S) && this.sik.db > 0.55) ? 2 : 1); } }
  // ------------------------------------------------------------ kare
  kur(S, hemen = false) { const t = this.T(S); if (hemen) for (const s of YANLAR) { const [a1, a2] = this.poz(s, S); this.po[s] = { a1, a2 }; } this.kalkar = !hemen && !!this.eskiT && this.eskiT.distanceTo(t) > 1; this.eskiT = t; super.kur(S, hemen); this.kalkar = false; }
  gonder(o, h, hemen, sure) { super.gonder(o, h, hemen, this.kalkar ? 0.9 : sure); if (this.kalkar && o.tw) o.tw.kabar = 0; }
  sonra(S, hemen) {
    if (!this.serbest.size && !this.elde) this.acO = {}; if (this.zaman - this.cekT > 0.05) this.sik = {}; this.anaYenile(); this.dugumler(S); for (const s of YANLAR) { this.n['ba_' + s].oynar.sik(bitti(S, 'lop', s)); this.iz[s].visible = bitti(S, 'iz', s); if (hemen) this.milK(s, S, 9); } const k = this.ak(S), or = bitti(S, 'orta', k); this.n.test.oynar.led(or ? 1 : 0); this.n.ph1.oynar.vida.visible = !bitti(S, 'hv', k); if (hemen) { for (let t = 0; t < 3; t++) this.anaKare(1); this.kablolar(); }
  }
  /** Servonun mili: ortalanmadan önce 35 derece kaçık; horn takılınca kolla döner */
  milK(s, S, dt) { this.mil ??= { sag: 35 * der, sol: 35 * der }; const h = bitti(S, 'orta', s) ? 0 : 35 * der, f = h - this.mil[s]; this.mil[s] += Math.sign(f) * Math.min(Math.abs(f), dt * 1.4); const a = this.mil[s] - (bitti(S, 'horn', s) ? yanS(s) * (this.po[s].a2 - DURUS.orta[1]) * der : 0); this.n['sv_' + s].oynar.mil(a); this.iz[s].userData.mil.rotation.x = a; }
  kareKendi(dt) {
    const S = this.S; if (!S) return; let d = false; if (this.zaman - this.cekT > 0.08) { for (const s of YANLAR) { const h = this.poz(s, S), P = this.po[s]; ['a1', 'a2'].forEach((a, i) => { const f = h[i] - P[a]; if (Math.abs(f) > 0.01) { P[a] += Math.sign(f) * Math.min(Math.abs(f), dt * 75); d = true; } }); } if (Object.keys(this.sik).length) { this.sik = {}; this.dugumler(); } } if (d) { this.kolYeni(); this.kareKoy(); } for (const s of YANLAR) this.milK(s, S, dt); this.kablolar();
  }
  kareKoy() { for (const o of Object.values(this.n)) { o.g.position.copy(o.p); o.g.quaternion.copy(o.q); } }
  get oynuyor() { return super.oynuyor || (!!this.S && YANLAR.some((s) => { const h = this.poz(s, this.S), P = this.po[s]; return Math.abs(h[0] - P.a1) + Math.abs(h[1] - P.a2) > 0.05; })); }
  otur(is, S) { /* elle takılanlar ve kendi tamamlananlar yerlerine: uçuşmasın */
    this.acO = {}; for (const id in this.n) { if (!this.takili(id, S)) continue; const o = this.n[id], yeni = !o.ana; o.ana = this.ana(id, S); if (o.ana && yeni && /^(td|gv|mv|mn|cv|hv|pv|tv|kv|ru|dm|ik|ul|uc|dp|ip)_/.test(id)) o.anaT = 1; } this.kolYeni();
  }
  tutYerel(id) {
    const { t, s } = this.ay(id), x = yanS(s); switch (t) { case 'robot': return V(0, 1100, 0); case 'tepsi': return V(0, -8, 270); case 'gb': return V(x * 8, 40, 0); case 'tb': return V(0, ...psiYer(262, 41)); case 'ip': return this.takili(id, this.S) ? V(x * 1, ...psiYer(150, 57)) : V(0, 0, 0); case 'sv': return V(18, -14, 0); case 'ek': return V(0, 0, 0); case 'hr': return V(3.2, 0, 0); case 'hv': return V(2, 0, 0); case 'ca': return V(0, -46, 0); case 'ru': return V(0, 6, 0); case 'ba': return V(0, 0, 3); case 'tu': return V(0, -30, 28); case 'kg': return V(0, 40, 20); case 'kk': return V(x * 4, 0, 14); case 'bn': return V(0, 9, 0); case 'kalem': return V(0, 66, 0); case 'dp': return !this.takili(id, this.S) ? V(0, 0, 0) : V(x * 3, ...((q) => [EKSEN + q[0] - O.kg[1], q[1] - O.kg[2]])(psiYer(228, 92))); case 'uc': return V(-6, 0, 0); case 'u2': return V(-6, 0, 0); case 'test': return V(...G_.TEST.tus); case 'pil': return V(0, 18, 0); case 'fis': return V(-8, 2, 0); case 'ph1': return V(114, 0, 0); case 'alyan2': return V(15, 34, 0); case 'alyan25': return V(16.5, 38, 0); case 'alyan3': return V(18, 44, 0); case 'alyan4': return V(23, 49, 0); } return VIDA.includes(t) || t === 'mn' ? V(1.5, 0, 0) : V(0, 0, 0);
  }
  yerinde() { return false; }
}
const BITEN = { yon: 0, sag: UST.sag, sol: UST.sol, son: true };
