// "Kolu takma ve kapaklar" bölümünün üç boyutlu dünyası: omuz eklemleri bitmiş robot, yanına gelen çalışma tablası, masada kurulmuş iki modül, dört kapak. Yerler kol-takma-olcu.js, sıra kol-takma.js.
// Kollar 14. bölümün canlı dünyasıdır (this.W): kol yana açılınca eklemi, uzatmaları ve kabloları o çizer; po[kol].a2 buradan verilir. Modül 15. bölümün bittiği hâldir, üstündeki her parçayla tek gruptur ve tüpün ekseninde durur.
// Parça adları: kol_sag, kol_sol 14'ün kolları · md_… modül · uz_… uzatmaların uçları · ek_… bilek eki · bv_…_i bilezik vidası, bn_…_i arkadaki pul ve somunu · tk takoz · sw ana anahtar · kp_us, kp_ar, kp_h1, kp_h2 kapaklar · hb hub · hk hub fişleri · us_r_i, ar_r_i, h1_r_i, h2_r_i kapak vidaları.
import * as THREE from 'three';
import { V, mal, kutu } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, eksenler, Q, PI, der } from './ortak-dunya.js';
import { ROBOT, TABLO } from './alt-kat-olcu.js';
import { BILEZIK, KAPAK, KVIDA, M3, M3B, ON, YANLAR, yanS, ASKI, EKY, ACIK, SALTER_AC, TEPSI, TEPSIYER } from './kol-takma-olcu.js';
import { SI, UST, oldu_, yonIsi } from './kol-takma.js';
import { orta } from './govde-cad.js';
import { dikler } from '../sigma.js';
import { tepsi } from './guc-kati-dunya.js';
import { OmuzEklemiDunya } from './omuz-eklemi-dunya.js';
import { DirsekElDunya } from './dirsek-el-dunya.js';
import * as OE from './omuz-eklemi.js';
import * as DE from './dirsek-el.js';
import { civata, alyan } from '../modeller/baglanti.js';
import { bombe } from '../modeller/kat-parca.js';
import { telAg } from '../modeller/acil-stop-parca.js';
import * as M from '../modeller/kapak-parca.js';

const X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), I_ = () => Q(), don = (e, a) => Q().setFromAxisAngle(e, a), D90 = PI / 2, sag_ = (d, v) => v.clone().applyQuaternion(d.q).add(d.p);
const UZAKLAR = { mod: 50, m320: 20, hub: 24, 'kap': 40, m36: 14, alyan2: 14, alyan25: 16, alyan3: 18, alyan4: 20 }, YAKA = { mod: 80, hub: 60, kap: 80 };
/** Tabladaki yerler, tablanın çerçevesinde [x, z]. Kolda x sol kol için ters; kapaklarda +z robottan uzak */
const YER = { mod: { bu: [-122, 60], obur: [132, 60] }, bv: [-120, -30], alyan2: [-90, 262], alyan25: [-20, 262], alyan3: [58, 262], alyan4: [140, 262] };
const KYER = { us: [96, 14], ar: [-92, 26], h1: [-206, 158], h2: [-104, 164], hb: [214, 30], vida: { us: [20, 150], ar: [20, 176], h1: [20, 150], h2: [20, 202] }, alyan2: [-120, 262], alyan25: [-40, 262], alyan3: [48, 262], alyan4: [140, 262] };
const KAPLAR = Object.keys(KAPAK), ISI = { us: 'ust', ar: 'ark', h1: 'h1', h2: 'h2' }, VISI = { us: 'uv', ar: 'av', h1: 'h1v', h2: 'h2v' }, HEDEFI = { uo: 'us', ao: 'ar', y1: 'h1', y2: 'h2' }, VHEDEF = { uv: 'us', av: 'ar', h1v: 'h1', h2v: 'h2' }, ELLE = 1.2;
/** Kapak vidaları tabladaki görünme sırası: [ilk iş] */
const VPENCERE = { us: 'hub', ar: 'hub', h1: 'av', h2: 'av' };
/** Uzatma uçlarının çatal çerçevesindeki yeri, tüpün içinde beklerken (CAD) */
const UCDA = { p: [185, 1169, -13], x: [0, -1, 0.12] };
const bitmis = (B) => ({ yon: 0, sag: B.UST.sag, sol: B.UST.sol, son: true });
export const tezgah = (sahne) => { tepsi(sahne, TEPSI, null); const t = sahne.tepsiG, ah = mal('#d8b27a', { roughness: 0.75 }), b = new THREE.Group(), [z0, z1] = TEPSI.z; for (const a of t.children.slice(2)) a.visible = false; b.name = 'bacak'; b.position.y = -18; for (const x of [-1, 1]) for (const z of [z0 + 18, z1 - 18]) b.add(kutu(24, 1, 24, ah, x * (TEPSI.x - 24), -0.5, z)); t.add(b); };
const sahte = (sahne) => ({ s: new THREE.Group(), katman: sahne.katman, tepsiG: {}, yanTakoz: {}, lata: {} });

export class KolTakmaDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = 0; this.acO = {}; this.F = eksenler(V(...ROBOT.p), ROBOT.x, ROBOT.y, ROBOT.z); this.po = { sag: ACIK.dinlen, sol: ACIK.dinlen }; this.cekT = -9; this.swA = 0; this.uzK = null; const e = (id, m, o = {}) => this.ekle(id, m.grup || m, { oynar: m.oynar, ...o });
    const W = this.W = this.kollar(sahne, V_['omuz-eklemi']), mod = this.moduller(sahne, V_['dirsek-el']), rb = new THREE.Group(), sw = W.n.robot.g.getObjectByName('sw'); W.sahne.s.updateMatrixWorld(true);
    { const p = V(0, 0, 0), q = Q(), k = V(0, 0, 0); sw.matrixWorld.decompose(p, q, k); this.sw0 = { p, q }; sw.removeFromParent(); }
    const kol = {}; for (const s of YANLAR) { const g = kol[s] = new THREE.Group(); for (const o of Object.values(W.n)) if (o.id.split('_')[1] === s && !o.id.startsWith('uc_')) g.add(o.g); for (const i of [0, 1, 2]) g.add(W.tel[s + i].ag); g.add(W.sk[s].grup); } rb.add(W.n.robot.g); e('robot', rb); e('tepsi', sahne.tepsiG?.isObject3D ? sahne.tepsiG : new THREE.Group());
    for (const s of YANLAR) e('kol_' + s, kol[s]); for (const s of YANLAR) e('md_' + s, mod[s]); // ana parça çocuklarından önce eklenir
    e('sw', sw); for (const k of KAPLAR) e('kp_' + k, M.kapak(KAPAK[k].kod)); e('hb', M.hub()); e('hk', M.hubFisleri());
    for (const s of YANLAR) { e('uz_' + s, W.n['uc_' + s].g); e('ek_' + s, M.bilekEki(['#4a3026', '#c0392b', '#e08a2e'])); for (let i = 0; i < 2; i++) { const c = matla(civata(M3, BILEZIK.boy)), n = M.pulluSomun(M3); c.pul.visible = true; matla({ grup: n }); e(`bv_${s}_${i}`, c.grup); e(`bn_${s}_${i}`, n); } }
    for (const k of KAPLAR) KAPAK[k].p.forEach((_, i) => e(`${k}_r_${i}`, matla({ grup: bombe(M3B, KVIDA) }).grup)); e('tk', M.takoz(TEPSIYER.sag[1])); for (const [a, s, c] of [['alyan2', 2, '#5a9c57'], ['alyan25', 2.5, '#3a7d5a'], ['alyan3', 3, '#d08a2e'], ['alyan4', 4, '#8a5fb0']]) e(a, alyan(s, c).grup);
    this.usb = [0, 1, 2].map(() => { const t = telAg(1.9); t.ag.material = mal('#2b2f34', { roughness: 0.6 }); sahne.s.add(t.ag); return t; });
  }
  /** 14. bölümün bittiği hâl, canlı */
  kollar(sahne, veri) { const W = new OmuzEklemiDunya(sahte(sahne), veri); W.kur(bitmis(OE), true); W.guncelle(0); for (const o of Object.values(W.n)) o.g.visible = o.id === 'robot' || o.id.startsWith('uc_') || (W.takili(o.id, W.S) && W.gorunur(o.id, W.S)) || /^(ba|ek|hv)_/.test(o.id); W.fk.grup.visible = false; return W; }
  /** 15. bölümün bittiği hâl: her kolun bütün parçaları tek grupta, dirsek çatalının çerçevesinde (dirsek yarıya kadar bükük) */
  moduller(sahne, veri) {
    const D = new DirsekElDunya(sahte(sahne), veri), S = bitmis(DE), r = {}; D.kur(S, true); D.guncelle(0); this.fis1 = {};
    for (const s of YANLAR) { const f = D.cer('dc_' + s), q = f.q.clone().invert(), g = r[s] = new THREE.Group(), ic = new THREE.Group(); ic.quaternion.copy(q); ic.position.copy(f.p).negate().applyQuaternion(q); g.add(ic); for (const o of Object.values(D.n)) if (o.id.split('_')[1] === s && D.takili(o.id, S) && D.gorunur(o.id, S)) ic.add(o.g); for (const i of [0, 1]) ic.add(D.sk[s + i].grup); this.fis1[s] = D.n['u1_' + s].g; } return r;
  }
  // ------------------------------------------------------------ çerçeveler
  cad(x, y, z) { return V(x, y, z).add(this.F.p); }
  ay(id) { const [t, s, i] = id.split('_'); return { t, s, i: +(i ?? 0) }; }
  ak(S = this.S) { return S.sag < UST.sag ? 'sag' : 'sol'; }
  /** Kollar bitti, kapaklara gelindi mi */
  arkada(S = this.S) { return S.sol >= UST.sol; }
  /** Tablanın yeri: kolda yanda, kapaklarda arkada ve yüksekliği kapağa göre */
  T(S) { const k = !this.arkada(S) ? this.ak(S) : oldu_(S, 'asik') ? 'etek' : oldu_(S, 'uv') ? 'alt' : 'ust'; return { p: this.cad(...TEPSIYER[k]), q: this.arkada(S) ? don(Y_, PI) : I_() }; }
  yoz(S, id) { return (S.sag < UST.sag ? SI.sag[S.sag] : S.sol < UST.sol ? SI.sol[S.sol] : SI.kap[S.kap]) === id; }
  sira(S, id) { return this.yoz(S, id); }
  /** Kolun yana açıklığı (derece) */
  poz(s, S) { return s === 'sag' && oldu_(S, 'yan') && !oldu_(S, 'yok') ? ACIK.yana : ACIK.dinlen; }
  /** Uzatmaların ucu tüpün altından çıktı mı; ek yapıldı mı (ek sırasında yapılmış görünür) */
  cikti(s, S) { return oldu_(S, s === 'sag' ? 'uz' : 'mod:sol'); }
  /** Modülün çerçevesi: tüpün ekseninde, off mm aşağıda. yon: çeyrek tur */
  mdYer(s, off = 0, yon = 0) { return kat(this.W.caR(s), { p: V(yanS(s) * (ON[0] - 185), ON[1] - 1270 - off, ON[2]), q: don(Y_, yon * D90) }); }
  /** CAD noktası (sağ kol) → modülün kendi çerçevesinde */
  ml(s, [x, y, z]) { return V(yanS(s) * (x - ON[0]), y - ON[1], z - ON[2]); }
  mn(s, p) { return sag_(this.cer('md_' + s), this.ml(s, p)); }
  cer(id) { const o = this.n[id]; if (this.elde === id || this.serbest.has(id)) return { p: o.p.clone(), q: o.q.clone() }; const a = this.ana(id, this.S); return a ? kat(this.cer(a.id), a.d) : this.hedefDurus(id, this.S); }
  bvD(s, i, ac = 0) { const x = yanS(s), n = V(x, 0, 0); return durus(this.ml(s, BILEZIK.p[i]).addScaledVector(n, ac), n, Y_); }
  bnD(s, i) { return durus(this.ml(s, [BILEZIK.pulX, BILEZIK.p[i][1], BILEZIK.p[i][2]]), V(-yanS(s), 0, 0), Y_); }
  /** Kapak vidası, kapağın çerçevesinde */
  kvD(k, i, ac = 0) { const K = KAPAK[k], o = orta(K.kod), d = V(...K.d); return durus(V(...K.p[i].map((v, c) => v - o[c])).addScaledVector(d, ac), d, Math.abs(d.y) > 0.9 ? X_ : Y_); }
  /** Kapağın robottaki yeri. yon 1: baş aşağı */
  kpYer(k, yon = 0, uzak = 0) { const d = V(...KAPAK[k].d); return { p: this.cad(...orta(KAPAK[k].kod)).addScaledVector(d, uzak), q: don(d, yon * PI) }; }
  hbD() { const o = orta('kapUS'); return { p: V(...M.HUBO.map((v, i) => v - o[i])), q: I_() }; }
  ekD(s) { return durus(this.ml(s, [188, EKY - 1, ON[2]]), Y_, V(yanS(s), 0, 0)); }
  // ------------------------------------------------------------ durum
  takili(id, S) {
    const { t, s } = this.ay(id), b = (x) => oldu_(S, x); if (KAPAK[t]) return b(VISI[t]); switch (t) { case 'md': return b('mod:' + s); case 'uz': return this.cikti(s, S); case 'ek': return b('ek:' + s); case 'bv': case 'bn': return b('bc:' + s); case 'kp': return b(ISI[s]); case 'hb': return b('hub'); case 'hk': return b('hk'); case 'kol': case 'robot': case 'sw': return true; } return false;
  }
  gorunur(id, S) {
    const { t, s } = this.ay(id), k = this.ak(S), ar = this.arkada(S), i = S[k]; if (this.takili(id, S)) return true; if (KAPAK[t]) return ar && S.kap >= SI.kap.indexOf(VPENCERE[t]); switch (t) { case 'md': return !ar; case 'uz': return true; case 'ek': return this.cikti(s, S); case 'bv': case 'bn': return !ar && s === k && i >= SI[k].indexOf('ek:' + k); case 'kp': case 'hb': return ar; case 'hk': return oldu_(S, 'hub'); case 'tk': return !ar && !oldu_(S, 'bc:' + k); } return true;
  }
  adi(id, S) {
    const { t, s } = this.ay(id), v = this.takili(id, S), b = (x) => oldu_(S, x), oyna = this.yoz(S, 'yan') || this.yoz(S, 'yok'); if (KAPAK[t]) return v ? 'm36t' : 'm36'; if (oyna && s === 'sag' && /^(md|bv|bn|kol)$/.test(t)) return 'kol'; switch (t) {
      case 'kol': return 'kol'; case 'md': return !v ? 'mod:' + s : b('sok:' + s) ? 'modtt' : 'modt'; case 'uz': return b('ek:' + s) ? 'uzt' : v ? 'ekm' : 'uz'; case 'ek': return v ? 'ekt' : 'ekm'; case 'bv': return v ? 'm320t' : 'm320'; case 'bn': return v ? 'bsom' : 'm320'; case 'kp': return v ? 'kapt' : 'kap:' + s; case 'hb': return !v ? 'hub' : this.yoz(S, 'ust') ? 'kap:us' : 'hubt'; case 'hk': return !v ? 'hkb' : this.yoz(S, 'ust') ? 'kap:us' : 'hkt'; case 'tk': return 'takoz';
    } return id;
  }
  somut(n, S = this.S) {
    if (this.n[n]) return n; const [a, b] = n.split(':'), k = this.ak(S); switch (a) {
      case 'mod': return 'md_' + b; case 'modt': case 'modtt': return 'md_' + k; case 'uz': return 'uz_' + k; case 'uzt': return 'uz_' + k; case 'ekm': case 'ekt': return 'ek_' + k; case 'm320': case 'm320t': return `bv_${k}_0`; case 'bsom': return `bn_${k}_0`; case 'kol': return 'kol_' + k; case 'hub': case 'hubt': return 'hb'; case 'hkb': case 'hkt': return 'hk'; case 'kap': return 'kp_' + b; case 'kapt': return 'kp_' + (KAPLAR.find((x) => oldu_(S, ISI[x])) || 'us'); case 'm36': return `${KAPLAR.find((x) => !oldu_(S, VISI[x])) || 'h2'}_r_0`; case 'm36t': return 'us_r_0'; case 'takoz': return 'tk';
    } return n;
  }
  /** Kapak vidası gittiği kapağın takımından seçilir */
  hedefNesne(n, h) { const k = VHEDEF[h]; return n === 'm36' && k && !this.takili(k + '_r_0', this.S) && this.gorunur(k + '_r_0', this.S) ? k + '_r_0' : null; }
  // ------------------------------------------------------------ yerler
  acik_(id, S) { if (this.acO[id] !== undefined) return this.acO[id]; const { t, s } = this.ay(id); return (t === 'bv' && s === 'sag' && !oldu_(S, 'bsik')) || (t === 'ar' && !oldu_(S, 'asik')) || (t === 'h2' && !S.son) ? (t === 'bv' ? ELLE : 0.6) : 0; }
  ana(id, S) {
    if (this.elde === id || !this.takili(id, S)) return null; const { t, s, i } = this.ay(id), ac = this.acik_(id, S); if (KAPAK[t]) return { id: 'kp_' + t, d: this.kvD(t, i, ac) }; switch (t) { case 'uz': return { id: 'md_' + s, d: this.uzD(s) }; case 'bv': return { id: 'md_' + s, d: this.bvD(s, i, ac) }; case 'bn': { const d = this.bnD(s, i); d.p.x -= yanS(s) * this.acik_(`bv_${s}_${i}`, S); return { id: 'md_' + s, d }; } case 'ek': return { id: 'md_' + s, d: this.ekD(s) }; case 'hb': return { id: 'kp_us', d: this.hbD() }; case 'hk': return { id: 'kp_us', d: this.hbD() }; } return null;
  }
  /** Uzatmaların ucu modülün fişlerine takılı: iki uç yan yana, ağızları aşağı */
  uzD(s) { return durus(this.ml(s, [185, EKY + 0.2, ON[2]]), V(0, -1, 0), V(yanS(s), 0, 0)); }
  anaYenile() { for (const id in this.n) if (this.n[id].ana) { const a = this.ana(id, this.S); if (a) this.n[id].ana = a; } }
  /** Parçayı tablaya en alt noktasından oturtur, kutusunun ortası [x, z]'de; yalnız görünen yüzleri sayar */
  oturt(id, q, [x, z]) {
    const o = this.n[id]; if (!o.nok2) { const l = o.nok2 = [], v = V(0, 0, 0), t = (o.g.updateMatrixWorld(true), o.g.matrixWorld.clone().invert()); const gez = (a) => { const p = a.isMesh && a.geometry.attributes.position; if (!p) return; const m = t.clone().multiply(a.matrixWorld); for (let i = 0; i < p.count; i++) l.push(v.fromBufferAttribute(p, i).applyMatrix4(m).clone()); }; for (const c of o.g.children) c.traverseVisible(gez); }
    const en = V(1e9, 1e9, 1e9), cok = V(-1e9, -1e9, -1e9), v = V(0, 0, 0); for (const p of o.nok2) { v.copy(p).applyQuaternion(q); en.min(v); cok.max(v); } return { p: V(x - (en.x + cok.x) / 2, 0.1 - en.y, z - (en.z + cok.z) / 2), q };
  }
  hedefDurus(id, S) {
    const { t, s, i } = this.ay(id), v = this.takili(id, S), T = () => this.T(S); switch (t) { case 'robot': case 'kol': return { p: V(0, 0, 0), q: I_() }; case 'tepsi': return T(); case 'sw': return this.sw0; case 'tk': return { p: this.cad(yanS(this.ak(S)) * 185, TEPSIYER.sag[1], 0), q: I_() }; case 'uz': if (!v) return this.uzda(s, 0); break; case 'ek': return kat(this.cer('md_' + s), this.ekD(s)); case 'hk': return kat(this.cer('kp_us'), this.hbD()); case 'md': if (v) return this.mdYer(s, oldu_(S, 'sok:' + s) ? 0 : ASKI); break; case 'kp': if (v) return this.kpYer(s); }
    return kat(T(), this.tablada(id, t, s, i, S));
  }
  /** Uzatmaların ucu tüpün içinde (k 0) → alt ağzından çıkmış, modülün fişlerinde (k 1) */
  uzda(s, k) { const f = this.W.caR(s), a = kat(f, durus(V(yanS(s) * (UCDA.p[0] - 185), UCDA.p[1] - 1270, UCDA.p[2]), V(...UCDA.x), Z_)); if (!k) return a; const b = kat(this.mdYer(s, ASKI), this.uzD(s)); return { p: a.p.lerp(b.p, k), q: a.q.slerp(b.q, Math.min(1, k * 1.6)) }; }
  tablada(id, t, s, i, S) {
    const ar = this.arkada(S), x = yanS(this.ak(S)), Y = ar ? KYER : YER, m = ([a, b]) => [ar ? a : a * x, b], yo = (is) => (yonIsi(S) === is ? S.yon : 0); if (t.startsWith('alyan')) { const [a, b] = m(Y[t]); return durus(V(a, { alyan2: 1.5, alyan25: 1.9, alyan3: 2.2, alyan4: 2.9 }[t], b), Z_, X_); } if (KAPAK[t]) { const [a, b] = KYER.vida[t]; return durus(V(a + i * 12, M3B.basR + 0.1, b), Z_, Y_); } switch (t) {
      case 'md': return this.oturt(id, don(Y_, yo('mod:' + s) * D90).multiply(don(Z_, yanS(s) * D90)), m(s === this.ak(S) ? YER.mod.bu : YER.mod.obur)); case 'bv': { const [a, b] = m(YER.bv); return durus(V(a + i * 14, M3.pulR + 0.1, b), V(0, 0, -1), Y_); } case 'bn': { const [a, b] = m(YER.bv); return durus(V(a + 44 + i * 14, 0.1, b - 8), Y_, X_); }
      case 'kp': return this.oturt(id, s === 'us' ? eksenler([0, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 1, 0]).q : s === 'ar' ? eksenler([0, 0, 0], [-1, 0, 0], [0, 0, -1], [0, -1, 0]).q.multiply(don(Z_, yo('ark') * PI)) : don(Y_, PI), KYER[s]); case 'hb': return this.oturt(id, eksenler([0, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 1, 0]).q, KYER.hb);
    } return { p: V(0, -40, 0), q: I_() };
  }
  yonu(is) { return this.S && yonIsi(this.S) === is ? this.S.yon : 0; }
  // ------------------------------------------------------------ kablolar
  /** Kollardaki kablolar: 14'ün dünyası, uzatmaların ucu buradaki yerinde */
  kablolar() {
    if (!this.S) return; for (const s of YANLAR) { const u = this.W.n['uc_' + s], o = this.n['uz_' + s]; u.p.copy(o.p); u.q.copy(o.q); u.tw = null; } this.W.kablolar(); const v = this.n.hk.g.visible; for (const [i, t] of this.usb.entries()) { t.ag.visible = v; if (v) t.ciz(new THREE.CatmullRomCurve3(this.usbYolu(i), false, 'centripetal')); }
  }
  /** Hub kabloları: fişten üst açıklığın içine, orta direğin arkasına. Yol temsilî */
  usbYolu(i) {
    const o = this.n.hk, F = M.HUBFIS[i], uc = V(...F.p).addScaledVector(V(...F.d), 22), d = V(...F.d).applyQuaternion(o.q), a = sag_(o, uc), l = [a, a.clone().addScaledVector(d, 14)], g = this.cad(-26 + i * 9, 1062 + i * 5, -66), ic = this.cad(-30 + i * 8, 1052 - i * 10, -34); if (a.z < g.z - 25) { const m = l[1].clone().lerp(g, 0.5); m.y = Math.max(l[1].y, g.y) * 0.5 + Math.min(l[1].y, g.y) * 0.5 - 14 + i * 4; m.z -= 10; l.push(m, g); } else l.push(this.cad(8 - i * 9, 1090 - i * 9, -58)); l.push(ic, this.cad(-24 + i * 6, 985, -26)); return l;
  }
  // ------------------------------------------------------------ vida, alyan
  yuzu(f, d) { const e = kat(f, d); return { p: e.p, d: X_.clone().applyQuaternion(e.q), y: Y_.clone().applyQuaternion(e.q) }; }
  vyuz(t, i) { const k = this.ak(); return t === 'bv' ? this.yuzu(this.cer('md_' + k), this.bvD(k, i)) : this.yuzu(this.cer('kp_' + t), this.kvD(t, i)); }
  vidaYuz(h) { const t = h === 'bc' ? 'bv' : VHEDEF[h]; return t ? this.vyuz(t, 0) : null; }
  uc(h, i) {
    const t = { bs: 'bv', as: 'ar', ss: 'h2' }[h]; if (!t) return null; const k = this.ak(), j = i ?? 0, bi = t === 'bv', y = this.vyuz(t, j), o = bi ? M3 : M3B, c = this.V.sigma?.[`${bi ? 'bc' : t}:${j}`], f = this.cer(bi ? 'md_' + k : 'kp_' + t), d = bi ? [yanS(k), 0, 0] : KAPAK[t].d, [u, v] = dikler(d), r = this.ucDunya(f, V(0, 0, 0), V(...d), V(...u), V(...v), o.yuva, c); r.bas = y.p.clone().addScaledVector(y.d, o.basH + this.acik_(bi ? `bv_${k}_${j}` : `${t}_r_${j}`, this.S)); r.uzun = !!c && !c.kisa; return r;
  }
  vidaYol(is) { return is.nesne.startsWith('alyan') ? { d0: 1, d1: 0, adim: 1 } : { 'bc:sag': { d0: 17, d1: ELLE, adim: 0.8 }, 'bc:sol': { d0: 17, d1: 0, adim: 0.8 }, av: { d0: 6, d1: 0.6, adim: 0.5 }, h2v: { d0: 6, d1: 0.6, adim: 0.5 } }[is.id] || { d0: 6, d1: 0, adim: 0.5 }; }
  toplu(is) { const k = this.ak(), a = { bsik: ['bv', BILEZIK.p.length, ELLE], asik: ['ar', KAPAK.ar.p.length, 0.6], son: ['h2', KAPAK.h2.p.length, 0.6] }[is.id], ad = (t, i) => (t === 'bv' ? `bv_${k}_${i}` : `${t}_r_${i}`); if (a) return Array.from({ length: a[1] }, (_, i) => ({ ac: ad(a[0], i), bas0: a[2], son: 0, ...this.uc(is.hedef, i) })); const t = is.hedef === 'bc' ? 'bv' : VHEDEF[is.hedef], n = t === 'bv' ? BILEZIK.p.length : KAPAK[t].p.length; return Array.from({ length: n }, (_, i) => ({ id: ad(t, i), h: is.hedef, ac: this.vidaYol(is).d1, yuz: this.vyuz(t, i) })); }
  donen(is) { if (is.tip !== 'toplu' || is.nesne.startsWith('alyan')) return []; const l = this.toplu(is).map((c) => c.id); return [...l.slice(1), ...(is.hedef === 'bc' ? l.map((i) => i.replace('bv', 'bn')) : [])]; }
  topluKare(is, i, w, tp) {
    if (tp[0].id) { for (let j = 0; j < i; j++) this.koy(tp[j + 1].id, this.vidaDurus(tp[j].h, tp[j].ac, null, tp[j])); if (is.hedef === 'bc') { const k = this.ak(); for (let j = 0; j <= i; j++) { const d = this.bnD(k, j); d.p.x -= yanS(k) * tp[j].ac; this.koy(`bn_${k}_${j}`, kat(this.cer('md_' + k), d)); } } return; }
    if (!tp[0].ac) return; tp.forEach((c, j) => { this.acO[c.ac] = c.bas0 + (c.son - c.bas0) * (j < i ? 1 : j === i ? w : 0); }); this.anaYenile();
  }
  // ------------------------------------------------------------ yaklaşma, hedef, yol
  yaklas(n, h, uzak = 0) {
    const s = this.ak(), yk = (d, v) => { d.p.addScaledVector(v, uzak); return d; }; if (n.startsWith('alyan')) { const c = this.uc(h); if (!c) return null; const q = c.yay ? c.yay[0] + c.yay[1] * 0.9 : 90; return this.alyanDurus(n, c.bas, c.d, q, { uzun: c.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    const y = this.vidaYuz(h); if (y) return this.vidaDurus(h, (h === 'bc' ? 17 : 7) + uzak, this.somut(n)); switch (h) {
      case 'al': return yk(this.mdYer(s, ASKI, this.yonu('mod:' + s)), V(yanS(s), 0, 0)); case 'tp': return this.mdYer(s, ASKI + uzak); case 'hy': return yk(kat(this.cer('kp_us'), this.hbD()), Y_); case 'uo': case 'ao': case 'y1': case 'y2': { const k = HEDEFI[h], b = n.split(':')[1]; return this.kpYer(k, b === 'ar' ? this.yonu('ark') : 0, uzak + (b === k ? 0 : 6)); }
    } return null;
  }
  hedefNokta(h, n) {
    const s = this.ak(); if (n?.startsWith('alyan')) { const c = this.uc(h); if (c) return c.bas.clone(); } if (h === 'cek' || h === 'sw') return this.tut(n || 'sw'); const y = this.vidaYuz(h); if (y) return y.p.clone().addScaledVector(y.d, 2); switch (h) {
      case 'al': return sag_(this.mdYer(s, ASKI), this.ml(s, [185, 1104, -1])); case 'tp': return sag_(this.W.caR(s), V(0, 1106 - 1270, 0)); case 'hy': return sag_(kat(this.cer('kp_us'), this.hbD()), V(0, 0, 0)); case 'uo': case 'ao': case 'y1': case 'y2': return this.cad(...orta(KAPAK[HEDEFI[h]].kod)).addScaledVector(V(...KAPAK[HEDEFI[h]].d), 4);
    } return V(0, 0, 0);
  }
  kayYol(is) { const s = is.id.endsWith(':sol') ? 'sol' : 'sag', a = this.mdYer(s, ASKI), b = this.mdYer(s, 0); return { a, b, yon: b.p.clone().sub(a.p).normalize(), boy: ASKI }; }
  kayUc(l) { return this.tutId(l); }
  cekYol(is) { const x = yanS(this.ak()); switch (is.id) { case 'uz': return { yon: V(0, -1, 0), son: 110 }; case 'yan': return { yon: V(x, 0.6, 0).normalize(), son: 130 }; case 'yok': return { yon: V(-x * 0.5, -1, 0).normalize(), son: 120 }; } return { yon: is.id === 'hk' ? V(0, 0, -1) : V(0, -1, 0), dayan: true }; }
  /** Uzatmalar tüpten iner; kol elle açılır ve iner */
  cekKoy(l) {
    const k = Math.min(1, l.k), yu = k * k * (3 - 2 * k); switch (l.is.id) { case 'uz': { this.koy('uz_sag', this.uzda('sag', k)); return true; } case 'yan': this.po.sag = ACIK.dinlen + (ACIK.yana - ACIK.dinlen) * yu; break; case 'yok': { const t = Math.min(1, k / 0.75), z = t * t * (3 - 2 * t); this.po.sag = ACIK.yana + (ACIK.dinlen - ACIK.yana) * z; break; } default: return false; } this.cekT = this.zaman; this.kolYeni(); return true;
  }
  /** Kolun duruşu değişti: eklem, modül ve üstündekiler aynı karede yeni yerine */
  kolYeni() {
    for (const s of YANLAR) this.W.po[s] = { a1: 0, a2: this.po[s] }; this.W.kolYeni(); this.W.kareKoy(); for (const s of YANLAR) { for (const id of ['md_' + s, 'uz_' + s]) { const o = this.n[id]; if (this.elde === id || this.serbest.has(id) || o.tw || o.ana || (id.startsWith('md') && !this.takili(id, this.S))) continue; const h = this.hedefDurus(id, this.S); o.p.copy(h.p); o.q.copy(h.q); o.h = h; } } this.anaYenile(); for (let t = 0; t < 3; t++) this.anaKare(0);
  }
  // ------------------------------------------------------------ kare
  kur(S, hemen = false) { if (hemen) { for (const s of YANLAR) this.po[s] = this.poz(s, S); this.S = S; this.swA = this.sira(S, 'dur') ? 1 : 0; for (const s of YANLAR) this.W.po[s] = { a1: 0, a2: this.po[s] }; this.W.kolYeni(); this.W.kareKoy(); } const t = this.T(S).p; this.kalkar = !hemen && !!this.eskiT && this.eskiT.distanceTo(t) > 1; this.eskiT = t; super.kur(S, hemen); this.kalkar = false; }
  gonder(o, h, hemen, sure) { super.gonder(o, h, hemen, this.kalkar ? 0.9 : sure); if (this.kalkar && o.tw) o.tw.kabar = 0; }
  sonra(S, hemen) {
    if (!this.serbest.size && !this.elde) this.acO = {}; this.anaYenile(); this.zeminY = this.T(S).p.y; for (const s of YANLAR) { const e = this.cikti(s, S); this.fis1[s].visible = !e; const l = this.n['uz_' + s].g.children; l[2].visible = l[3].visible = !e; /* bilek lehimli: fişi yok */ } if (hemen) { for (let t = 0; t < 3; t++) this.anaKare(1); this.bacak(); this.kablolar(); }
  }
  bacak() { const o = this.n.tepsi, b = o.g.getObjectByName('bacak'); if (b) b.scale.y = Math.max(1, o.p.y - TABLO - 18); }
  kareKendi(dt) {
    const S = this.S; if (!S) return; let d = false; if (this.zaman - this.cekT > 0.08) for (const s of YANLAR) { const f = this.poz(s, S) - this.po[s]; if (Math.abs(f) > 0.01) { this.po[s] += Math.sign(f) * Math.min(Math.abs(f), dt * 75); d = true; } } if (d) this.kolYeni();
    for (const o of Object.values(this.n)) if (o.ana || /^(md|uz|ek)_/.test(o.id)) { o.g.position.copy(o.p); o.g.quaternion.copy(o.q); } { const h = this.sira(S, 'dur') ? 1 : 0, f = h - this.swA; this.swA += Math.sign(f) * Math.min(Math.abs(f), dt * 3); this.n.sw.g.userData.kol.rotation.y = this.swA * SALTER_AC * der; } this.bacak(); this.kablolar();
  }
  get oynuyor() { return super.oynuyor || (!!this.S && (YANLAR.some((s) => Math.abs(this.poz(s, this.S) - this.po[s]) > 0.05) || Math.abs((this.sira(this.S, 'dur') ? 1 : 0) - this.swA) > 0.01)); }
  otur(is, S) { this.acO = {}; for (const id in this.n) { if (!this.takili(id, S)) continue; const o = this.n[id], yeni = !o.ana; o.ana = this.ana(id, S); if (o.ana && yeni && /_(sag|sol|r)_\d$/.test(id)) o.anaT = 1; } this.kolYeni(); }
  tutYerel(id) {
    const { t, s } = this.ay(id), k = id.startsWith('md'); if (KAPAK[t] || t === 'bv' || t === 'bn') return V(1.5, 0, 0); switch (t) { case 'robot': return this.cad(0, 1100, 0); case 'tepsi': return V(0, -8, 270); case 'kol': return this.W.nk(s, 'ca', [212, 1160, 4]); case 'md': return k && this.takili(id, this.S) ? this.ml(s, [221, 1108, ON[2]]) : this.ml(s, [221, 1090, 10]); case 'uz': return V(-7, 0, 0); case 'ek': return V(0, 0, 0); case 'sw': return V(0, 20, 0); case 'kp': return { us: V(0, 30, -6), ar: V(0, 0, -4), h1: V(0, 2, 0), h2: V(0, 2, 0) }[s]; case 'hb': return V(0, -8, 9); case 'hk': return V(-26, 3, 0); case 'tk': return V(yanS(this.ak()) * 29, 40, 70); case 'alyan2': return V(15, 34, 0); case 'alyan25': return V(16.5, 38, 0); case 'alyan3': return V(18, 44, 0); case 'alyan4': return V(23, 49, 0); } return V(0, 0, 0);
  }
  yerinde() { return false; }
}
