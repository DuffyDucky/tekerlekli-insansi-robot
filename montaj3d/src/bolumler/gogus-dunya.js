// "Göğüs ve omuz" bölümünün üç boyutlu dünyası: gövde bantları bitmiş robot; üstünde çalışılan bandın yanında ayaklı tabla ve tepsi. Önde çalışırken (taşıyıcı, ekran, çerçeve) tabla robotun sağ önünde yan durur, tepsi solda; ekran arkadan vidalanırken tepsi arkada. Bant kalıbı kabuk-dunya.js'de, kayıtlar gogus-olcu.js'de.
// Parça adları: kb_<bant> · vi_<bant> braket vidası · kv_<bant>_<delik> dikiş vidası · br yoklanan braket · ta taşıyıcı · tv_1, tv_2 M6 · ek ekran · ev_1…4 M4 · fi_h, fi_u, fi_g fişler · cr_s, cr_l çerçeve yarıları · cv_1…8 M3 · uc_s, uc_l kol uçları · tabla.
import * as THREE from 'three';
import { V, mal } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, eksenler, Q } from './ortak-dunya.js';
import { BANTLAR, KATLAR, GS, bant, BRAKET, TAS, EKRAN, FIS, CERCEVE, YARIK, ACIK, ON, ELLE, DENEME, YERLESIM, CEP, M4, M6, orta, hesap } from './gogus-olcu.js';
import { vidaOlc } from './kabuk-olcu.js';
import { braketDeligi, basvuruNo, dudakNo, vidali, vidaAl, takili as yerinde_, parcaYon, vidaKaydi } from './kabuk-kalip.js';
import { orta as cadOrta } from './govde-cad.js';
import { ROBOT, TABLO } from './alt-kat-olcu.js';
import { durusu, simdiki, gelen, yonIsi, onde } from './gogus.js';
import { bantModel, bantRenk, delikKesit, yerliSomun, somunYeri, bantSaydam, saydamYer, bantDurus, bantYeri, bantYolda, delikYeri } from './kabuk-dunya.js';
import { bitenRobot } from './guc-kati-dunya.js';
import { GovdeDunya, tezgah, ayir } from './govde-dunya.js';
import { BANTLAR as GOVDEBANT } from './govde-olcu.js';
import { dikler } from '../sigma.js';
import { alyan, civata } from '../modeller/baglanti.js';
import { bombe } from '../modeller/kat-parca.js';
import { telYolu, telAg } from '../modeller/acil-stop-parca.js';
import { ayakliTabla } from '../modeller/hoparlor-parca.js';
import { tasiyici, ekran, cerceve, fis, kolUcu, FISKOK, UCKOK } from '../modeller/gogus-parca.js';
export { tezgah };
const H = hesap(), X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), I_ = () => Q(), N = V(...ON), EGIK = V(0, N.z, -N.y), KOD = { ta: TAS.kod, ek: EKRAN.kod, cr_s: CERCEVE.s.kod, cr_l: CERCEVE.l.kod };
const UZAKLAR = { kabuk: 24, m518: 14, m36: 12, m618: 14, m412: 12, tasiyici: 30, ekran: 40, fis: 16, cerceve: 34, uc: 22, alyan2: 16, alyan3: 16, alyan5: 16 }, YAKA = { kabuk: 60, tasiyici: 60, ekran: 70, cerceve: 56, fis: 22, uc: 44, m518: 26, m36: 24, m618: 26, m412: 24 };
/** Tepsideki yerler: [x, z] (sıralı vidalarda ilkinin yeri) */
const YER = { vi: [-28, 34], kv: [-104, 34], cv: [-104, 34], tv: [6, 34], ev: [44, 34], alyan2: [-100, 78], alyan3: [-52, 78], alyan5: [6, 78] };
/** Bant dışı vida öbekleri: ölçü, yön, başın yerleri; giris: elle takarken ucun başladığı açıklık */
const OBEK = { tv: { olc: M6, n: TAS.n, p: TAS.vida, boy: TAS.boy, giris: 8 }, ev: { olc: M4, n: EKRAN.n, p: EKRAN.vida, boy: EKRAN.boy, giris: EKRAN.girme }, cv: { olc: vidaOlc(GS.kisa), n: CERCEVE.n, p: CERCEVE.vida, boy: CERCEVE.boy, giris: CERCEVE.boy - CERCEVE.duvar } };
const siki = (t, S) => ({ tv: S.tas > 2, ev: S.ek > 3, cv: S.cv > 1 })[t];
/** Gövdenin bittiği hâl: sekiz bant ve hoparlör yerinde, karton çekilmiş */
const GOVDESON = { yon: 0, brk: true, som: true, kar: true, b: Object.fromEntries(GOVDEBANT.map((b) => [b.k, { sec: true, yer: b.yolu.length, v: vidali(b).map(() => 'siki'), tc: false }])), hop: 4, lh: true, son: true };
/** Biten gövde: hoparlörün iki damarı robotla birlikte alınır */
class GovdeBitti extends GovdeDunya {
  constructor(sahne, V_) { super(sahne, V_); const g = new THREE.Group(); for (const t of Object.values(this.teller)) g.add(t.ag); this.ekle('teller', g); }
  takili(id, S) { return id === 'teller' || (!id.startsWith('ka_') && super.takili(id, S)); }
}
const isaret = (b) => b.it[0], yan_ = (k) => (k === 's' ? 1 : -1);
export class GogusDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = TABLO; this.acO = {}; this.kayda = null; /* yolda giden bandın kısa adı */ this.denk = 0; this.denkB = null; this.F = eksenler(V(...ROBOT.p), ROBOT.x, ROBOT.y, ROBOT.z);
    const e = (id, m) => this.ekle(id, m.grup || m), robot = bitenRobot(sahne, V_.govde, GovdeBitti, GOVDESON), br = ayir(robot, BRAKET); this.brD = kat(this.F, br.d); e('robot', robot); e('br', br.g); e('tepsi', sahne.tepsiG?.isObject3D ? sahne.tepsiG : new THREE.Group()); e('tabla', ayakliTabla(YERLESIM.en, YERLESIM.boy[1] - YERLESIM.boy[0]));
    /** Bant başına: saydamlık, saydam yeri, köşedeki görüntünün delik kesiti ve somunu */ this.b = {};
    for (const b of BANTLAR) {
      const id = 'kb_' + b.k, no = braketDeligi(b), q = this.b[b.k] = { a: 1 }; e(id, bantModel(b)); q.saydam = saydamYer(b); { const s = bantYeri(b, this.F); q.saydam.position.copy(s.p); q.saydam.quaternion.copy(s.q); sahne.s.add(q.saydam); }
      q.kesit = delikKesit(b, basvuruNo(b), this.n[id].g); q.somun = yerliSomun(b, this.F); sahne.s.add(q.somun); if (no !== null) e('vi_' + b.k, matla({ grup: bombe(vidaOlc(b.vida), b.vida.boy) })); for (const n of dudakNo(b)) e(`kv_${b.k}_${n}`, matla({ grup: bombe(vidaOlc(b.kisa), b.kisa.boy) }));
    }
    e('ta', tasiyici()); e('ek', ekran()); for (const k of ['s', 'l']) { e('cr_' + k, cerceve(k)); e('uc_' + k, kolUcu(k)); } for (const k in FIS) e('fi_' + k, fis(k));
    for (const t in OBEK) for (const i in OBEK[t].p) e(`${t}_${i}`, matla(t === 'cv' ? { grup: bombe(OBEK.cv.olc, OBEK.cv.boy) } : civata(OBEK[t].olc, OBEK[t].boy)));
    /** Kablolar: fişlerinki ve kol başına üç tel */ this.teller = {}; for (const k in FIS) { const t = this.teller['fi_' + k] = telAg(k === 'g' ? 1.8 : 2.3); t.ag.material = mal(FIS[k].renk, { roughness: 0.6 }); sahne.s.add(t.ag); } for (const k of ['s', 'l']) for (const i of [0, 1, 2]) { const t = this.teller[`uc_${k}_${i}`] = telAg(1.1); t.ag.material = mal(YARIK.renk[i], { roughness: 0.6 }); sahne.s.add(t.ag); }
    for (const [a, x, c] of [['alyan2', 2, '#5a9c57'], ['alyan3', 3, '#d08a2e'], ['alyan5', 5, '#c2572b']]) e(a, alyan(x, c));
  }
  cad(x, y, z) { return V(x, y, z).applyQuaternion(this.F.q).add(this.F.p); }
  yonC(n) { return V(...n).applyQuaternion(this.F.q); }
  ay(id) { const [t, k, no] = id.split('_'); return { t, k, no: +no || 0 }; }
  x(k, S = this.S) { return S.b[k] || null; }
  /** Tepside kimin uzun vidası duruyor: braketinin vidası daha takılmamış ilk göğüs bandı */
  viBant(S) { return KATLAR[simdiki(S).kat].find((b) => braketDeligi(b) !== null && !vidaAl(b, S.b[b.k], braketDeligi(b))) || null; }
  /** Tepside kimin dikiş vidaları duruyor: bu katta dikişi daha boş olan ilk bant */
  kvBant(S) { return KATLAR[simdiki(S).kat].find((b) => dudakNo(b).some((no) => !vidaAl(b, S.b[b.k], no))) || null; }
  takili(id, S) { const { t, k, no } = this.ay(id), x = k && this.x(k, S), b = x && bant(k); switch (t) { case 'kb': return yerinde_(b, x); case 'vi': return vidaAl(b, x, braketDeligi(b)) > 0; case 'kv': return vidaAl(b, x, no) > 0; case 'ta': return S.tas > 0; case 'tv': return S.tas > 1; case 'ek': return S.ek > 1; case 'ev': return S.ek > 2; case 'fi': return S.fis[k]; case 'cr': return S.cer[k]; case 'cv': return S.cv > 0; case 'uc': return S.uc[k]; } return t === 'br'; }
  gorunur(id, S) {
    const { t, k } = this.ay(id), s = simdiki(S), o = onde(S), v = this.takili(id, S); switch (t) {
      case 'tabla': return BANTLAR.some((b) => !S.b[b.k].yer && this.gorunur('kb_' + b.k, S)) || (!!o && ['ta', 'ek', 'cr_s', 'cr_l'].some((q) => this.gorunur(q, S) && (q === 'ek' ? !S.ek : !this.takili(q, S))));
      case 'kb': { const x = this.x(k, S), g = gelen(S); return x.yer > 0 || (!o && ((k === g?.k && s === g) || (!S.b[s.k].sec && !!s.aday?.includes(k)))); } case 'vi': return v || this.viBant(S)?.k === k; case 'kv': return v || this.kvBant(S)?.k === k;
      case 'ta': return v || o === 'tas'; case 'tv': return v || o === 'tas'; case 'ek': return S.ek > 0 || o === 'tas' || o === 'ek'; case 'fi': return v || o === 'ek'; case 'ev': return v || o === 'tas' || o === 'ek' || o === 'ev'; case 'cr': return v || (!!o && S.ek > 0); case 'cv': return v || o === 'ev' || o === 'cer'; case 'uc': return v || S.cv > 1;
    } return true;
  }
  adi(id, S) { const { t, k } = this.ay(id), v = this.takili(id, S), i = v ? 't' : ''; if (t === 'kb' && !v) return (S.b[k].sec && (S.b[k].yer || gelen(S)?.k === k) ? 'kabuk:' : 'aday:') + k; return { br: 'braket', kb: 'kabukt:' + k, vi: v ? 'm518t:' + k : 'm518', kv: v ? 'm36t:' + k : 'm36', ta: 'tasiyici' + i, tv: 'm618' + i, ek: 'ekran' + i, ev: 'm412' + i, fi: 'fis:' + k, cr: `cerceve${i}:${k}`, cv: v ? 'cvt' : 'm36', uc: 'uc:' + k }[t] || id; }
  somut(n) {
    if (this.n[n]) return n; const [a, k] = n.split(':'), S = this.S; if (/^(kabukt?|aday)$/.test(a)) return 'kb_' + k; if (a === 'm518t') return 'vi_' + k; if (a === 'm518') return 'vi_' + ((S && this.viBant(S)) || GS).k; const m = { braket: 'br', tasiyici: 'ta', tasiyicit: 'ta', ekran: 'ek', ekrant: 'ek', fis: 'fi_' + k, cerceve: 'cr_' + k, cercevet: 'cr_' + k, uc: 'uc_' + k, m618: 'tv_1', m618t: 'tv_1', m412: 'ev_1', m412t: 'ev_1', cvt: 'cv_1' }[a]; if (m) return m;
    if (/^m36t?$/.test(a)) { if (!k && S && onde(S)) return 'cv_1'; const b = k ? bant(k) : (S && this.kvBant(S)) || GS, l = dudakNo(b); return `kv_${b.k}_${(S && l.find((no) => (vidaAl(b, S.b[b.k], no) > 0) === !!k)) || l[0]}`; } return n;
  }
  /** Öbek vidası götürüldüğü deliğe gider: istenen numaranın vidası ele geçer */
  hedefNesne(n, h) { const [t, k] = h.split(':'); return OBEK[t] && !n.startsWith('alyan') && this.somut(n).startsWith(t) ? `${t}_${k}` : null; }
  // ------------------------------------------------------------ yerler
  cer(id) { const o = this.n[id]; return { p: o.p, q: o.q }; }
  /** Çalışılan yer: bandın yanı, robotun önü ya da arkası */
  yeri(S) { const o = onde(S); return o ? (o === 'ev' ? 'arka' : 'on') : simdiki(S).k; }
  /** Tablanın üstünün ortası: bandın alt kenarıyla aynı yükseklikte, önde çalışırken robotun sağ önünde */
  tablaYeri(S) { if (onde(S)) return this.cad(...YERLESIM.onTabla); const b = simdiki(S); return this.cad(isaret(b) * YERLESIM.sehpa[0], b.bb[1], (YERLESIM.boy[0] + YERLESIM.boy[1]) / 2); }
  tepsiYeri(S) { const y = this.yeri(S), b = simdiki(S), [x, h, z] = YERLESIM.tepsi; return y === 'arka' ? this.cad(...YERLESIM.arkaTepsi) : y === 'on' ? this.cad(...YERLESIM.onTepsi) : this.cad(isaret(b) * x, b.bb[1] - h, z); }
  /** Tabladaki bandın duruşu: sorulan yön; dört duruşta da kutusu aynı, alt kenarı tablada */
  masada(yon, b = simdiki(this.S)) { const [x, z] = YERLESIM.sehpa; return { p: this.cad(isaret(b) * x, b.bb[1] + (b.bb[4] - b.bb[1]) / 2 + 0.2, z), q: this.F.q.clone().multiply(bantDurus(b, yon)) }; }
  /** Seçerken iki bant yan yana, ön yüzleri bakana dönük: ortadaki kenarları ayırt edilsin */
  adayda(k, S) { const s = simdiki(S), [x, z] = k === s.k ? YERLESIM.sehpa : YERLESIM.aday, b = bant(k); return { p: this.cad(isaret(s) * x, s.bb[1] + (b.bb[4] - b.bb[1]) / 2 + 0.2, z), q: this.F.q.clone().multiply(Q().setFromAxisAngle(Y_, isaret(s) * Math.PI / 2)) }; }
  yolda(b, mm, i) { return bantYolda(b, this.F, mm, i); }
  /** CAD'deki yerinden göğsün yatıklığı boyunca mm kadar dışarıda (taşıyıcı düz öne) */
  onden(id, mm = 0) { const o = cadOrta(KOD[id]); return { p: this.cad(...o).add((id === 'ta' ? Z_.clone() : N.clone()).applyQuaternion(this.F.q).multiplyScalar(mm)), q: this.F.q.clone() }; }
  /** Tablada yatan parça: yüzü yukarı, en alt noktası tablaya değer */
  yatik(id, x, S) { const q = Q().setFromUnitVectors(id === 'ta' ? Z_ : N, Y_), g = this.n[id].g, k = (this.alt ||= {}); if (!k[id]) { const p = g.position.clone(), r = g.quaternion.clone(), v = g.visible; g.visible = true; g.position.set(0, 0, 0); g.quaternion.copy(q); g.updateMatrixWorld(true); k[id] = new THREE.Box3().setFromObject(g, true); g.position.copy(p); g.quaternion.copy(r); g.visible = v; g.updateMatrixWorld(true); } const b = k[id], T = this.tablaYeri(S); return { p: V(this.F.p.x + x - (b.min.x + b.max.x) / 2, T.y + 0.2 - b.min.y, T.z - (b.min.z + b.max.z) / 2), q }; }
  /** Yuvanın ekranın yerelindeki yeri */
  portYerel(k) { const o = cadOrta(EKRAN.kod); return V(...EKRAN.port[k].map((v, i) => v - o[i])).add(V(-1.2, 0, 0)); }
  /** Fişin duruşu, ekranın şu anki yerinde; uzak: yuvanın ağzından uzaklık */
  fisYer(k, uzak = 0) { const m = this.cer('ek'); return kat({ p: m.p, q: m.q }, durus(this.portYerel(k).add(V(-uzak, 0, 0)), X_, EGIK)); }
  /** Kol uçları: cik kadar dışarıda ya da arka açıklıkta sarkarken */
  ucYer(k, S, uzak = null) { const s = yan_(k), y = YARIK[k]; if (S.uc[k] || uzak !== null) return durus(this.cad(y[0] + s * (YARIK.cik + (uzak || 0)), y[1], y[2]), this.yonC([s, 0, 0]), Y_); const [a, b, c] = YARIK.dinlen; return durus(this.cad(s * a, b, c), this.yonC([0.15 * s, -0.75, -0.65]), this.yonC([s, 0, 0])); }
  telCiz() {
    const S = this.S; for (const k in FIS) { const t = this.teller['fi_' + k], o = this.n['fi_' + k]; t.ag.visible = o.g.visible; if (!o.g.visible) continue; const [bx, by, bz] = FIS[k].bas, son = FISKOK.clone().applyQuaternion(o.q).add(o.p), ic = this.n.ek.p.distanceTo(this.onden('ek').p) < ACIK / 2, y = son.y - this.F.p.y; t.ciz(t.yol = telYolu(this.cad(bx, by, bz), ic ? this.cad(-116, y, son.z - this.F.p.z - 26) : this.cad(-122, (by + y) / 2, 92), son, Z_.clone().applyQuaternion(o.q), -1e9)); }
    for (const k of ['s', 'l']) for (const i of [0, 1, 2]) { const t = this.teller[`uc_${k}_${i}`], o = this.n['uc_' + k], s = yan_(k), Y = YARIK[k]; t.ag.visible = o.g.visible; if (!o.g.visible) continue; const son = UCKOK(i).applyQuaternion(o.q).add(o.p), disarida = S?.uc[k] || (o.p.x - this.F.p.x) * s > Y[0] * s, [a, b, c] = YARIK.bas; t.ciz(t.yol = telYolu(this.cad(s * a, b + i * 3, c), disarida ? this.cad(Y[0] - s * 4, Y[1] + (i - 1) * 2.6, Y[2]) : this.cad(s * 46, 1130 + i * 3, -70), son, X_.clone().applyQuaternion(o.q), -1e9)); }
  }
  /** Vidanın başının altındaki açıklık: canlı (çevrilirken) ya da durumuna göre */
  acik_(id, S) { const { t, k, no } = this.ay(id); if (OBEK[t]) return this.acO[id] ?? (siki(t, S) ? 0 : ELLE); const b = bant(k); return this.acO[id] ?? (vidaAl(b, S.b[k], t === 'vi' ? braketDeligi(b) : no) > 1 ? 0 : ELLE); }
  hedefDurus(id, S) {
    const { t, k, no } = this.ay(id), b = /^(kb|vi|kv)$/.test(t) && bant(k), x = b && this.x(k, S), T = this.tepsiYeri(S), sira = (i, ara, r) => durus(V(YER[t][0] + i * ara, r + 0.1, YER[t][1]).add(T), V(0, 0, -1), Y_); switch (t) {
      case 'robot': return this.F; case 'br': return { p: this.brD.p.clone(), q: this.brD.q.clone() }; case 'tepsi': return { p: T, q: I_() }; case 'tabla': return { p: this.tablaYeri(S), q: onde(S) ? Q().setFromAxisAngle(Y_, Math.PI / 2) : I_() };
      case 'kb': return yerinde_(b, x) ? bantYeri(b, this.F) : x.yer ? this.yolda(b, b.yolu[x.yer - 1][1], x.yer - 1) : !x.sec || !S.b[simdiki(S).k].sec ? this.adayda(k, S) : this.masada(durusu(S, k), b);
      case 'ta': return S.tas ? this.onden(id) : this.yatik(id, YERLESIM.onTabla[0] - 160, S); case 'ek': return S.ek ? this.onden(id, S.ek > 1 ? 0 : ACIK) : this.yatik(id, YERLESIM.onTabla[0] + 58, S); case 'cr': return S.cer[k] ? this.onden(id) : this.yatik(id, YERLESIM.cerceve[k === 's' ? 1 : 0], S);
      case 'fi': return S.fis[k] ? this.fisYer(k) : durus(this.cad(...FIS[k].dinlen), this.yonC([0.75, -0.55, 0.35]), Y_); case 'uc': return this.ucYer(k, S);
      case 'vi': return durus(V(YER.vi[0], vidaOlc(b.vida).basR + 0.1, YER.vi[1]).add(T), V(0.5, 0, -0.86).normalize(), Y_); case 'kv': return sira(dudakNo(b).indexOf(no), 9.5, vidaOlc(b.kisa).basR); case 'cv': return sira(+k - 1, 9.5, OBEK.cv.olc.basR); case 'tv': return sira(+k - 1, 15, M6.pulR); case 'ev': return sira(+k - 1, 12, M4.pulR);
      case 'alyan2': case 'alyan3': case 'alyan5': return durus(V(YER[t][0], { alyan2: 1.6, alyan3: 2.2, alyan5: 3.9 }[t], YER[t][1]).add(T), X_, Z_);
    } return { p: V(0, 0, 0), q: I_() };
  }
  /** Bandın vidaları bandın, fişler ekranın üstünde gider; öbek vidaları robota göre durur (açıklığı canlı değişir) */
  ana(id, S) {
    const { t, k, no } = this.ay(id); if (!this.takili(id, S) || this.elde === id) return null; if (t === 'fi') return { id: 'ek', d: durus(this.portYerel(k), X_, EGIK) };
    if (OBEK[t]) { const o = OBEK[t], n = V(...o.n); return { id: 'robot', d: durus(V(...o.p[k]).addScaledVector(n, this.acik_(id, S)), n, X_) }; } if (t !== 'vi' && t !== 'kv') return null;
    const b = bant(k), y = delikYeri(b, t === 'vi' ? braketDeligi(b) : no, { p: V(0, 0, 0), q: I_() }); return { id: 'kb_' + k, d: durus(y.p.addScaledVector(y.n, this.acik_(id, S) - (t === 'vi' ? CEP : 0)), y.n, Y_) };
  }
  anaYenile() { for (const id in this.n) if (this.n[id].ana) { const a = this.ana(id, this.S); if (a) this.n[id].ana = a; } }
  // ------------------------------------------------------------ vida, alyan
  /** Deliğin vidası */
  vidaId(h) { const [t, k, no] = h.split(':'); return OBEK[t] ? `${t}_${k}` : +no === braketDeligi(bant(k)) ? 'vi_' + k : `kv_${k}_${no}`; }
  /** Bir hedefin yüzü: vidanın başının oturduğu yer, dışa yön */
  vidaYuz(h) {
    if (h === 'ps') { const s = somunYeri(GS); return { p: this.cad(...s.p), d: V(...s.n), y: Y_.clone() }; } const [t, k, n] = h.split(':'); if (OBEK[t]) return { p: this.cad(...OBEK[t].p[k]), d: this.yonC(OBEK[t].n), y: X_.clone() }; if (t !== 'dl') return null; const b = bant(k), no = +n;
    const y = delikYeri(b, no, this.cer('kb_' + k)); return { p: no === braketDeligi(b) ? y.p.addScaledVector(y.n, -CEP) : y.p, d: y.n, y: Y_.clone() };
  }
  uc(h) {
    const c = this.V.sigma?.[h], y = c && this.vidaYuz(h); if (!y) return null; const [t, k, no] = h.split(':'), o_ = OBEK[t], m = o_ ? o_.olc : vidaOlc(vidaKaydi(bant(k), +no)), [u, v] = dikler(o_ ? o_.n : bant(k).delik.find((d) => d.no === +no).n).map((e) => this.yonC(e)); /* serbest açı CAD ekseninde ölçüldü: taban robotla döner */
    const o = this.ucDunya({ p: V(0, 0, 0), q: I_() }, y.p.clone().addScaledVector(y.d, m.basH + this.acik_(this.vidaId(h), this.S)), y.d.clone(), u, v, m.yuva, c); o.uzun = !c.kisa; o.bas0 = o.bas.clone(); return (this.sonUc = o);
  }
  vidaYol(is) { const o = OBEK[is.id], v = is.nesne === GS.kisa.nesne ? GS.kisa : GS.vida; return is.nesne.startsWith('alyan') ? { d0: 1, d1: 0, adim: 1 } : o ? { d0: o.giris, d1: ELLE, adim: o.olc.adim } : is.id === 'som' ? { d0: GS.vida.boy, d1: GS.vida.boy - DENEME, adim: vidaOlc(v).adim } : { d0: v === GS.kisa ? H.kisaAcik : H.vidaAcik, d1: ELLE, adim: vidaOlc(v).adim }; }
  /** Alyanla sıkarken vida ilerler, alyan da onunla */
  vidaKare(is, k) { const id = this.vidaId(is.hedef); this.acO[id] = ELLE * (1 - k); if (this.sonUc) this.sonUc.bas.copy(this.sonUc.bas0).addScaledVector(this.sonUc.d, -ELLE * k); this.anaYenile(); }
  /** Tek harekette birkaç vida: elle takılacaklar ya da sırayla sıkılacaklar. Öbekte götürülen numaradan başlar */
  toplu(is, S) { const [t, k, no] = is.hedef.split(':'), o = OBEK[t], b = !o && bant(k), n = o ? Object.keys(o.p) : dudakNo(b), i = o ? n.indexOf(k) : 0, l = [...n.slice(i), ...n.slice(0, i)].map((q) => (o ? `${t}:${q}` : `dl:${k}:${q}`)); return is.nesne.startsWith('alyan') ? l.map((h) => ({ ac: this.vidaId(h), ...this.uc(h) })) : l.filter((h) => !b || !vidaAl(b, S.b[k], +h.split(':')[2])).map((h) => ({ id: this.vidaId(h), h, ac: ELLE, yuz: this.vidaYuz(h) })); }
  donen(is, S) { return is.tip === 'toplu' && !is.nesne.startsWith('alyan') ? this.toplu(is, S).slice(1).map((c) => c.id) : []; }
  topluKare(is, i, w, tp) { if (tp[0].id) { for (let j = 0; j < i; j++) this.koy(tp[j + 1].id, this.vidaDurus(tp[j].h, tp[j].ac, null, tp[j])); return; } tp.forEach((c, j) => { const k = j < i ? 1 : j === i ? w : 0; this.acO[c.ac] = ELLE * (1 - k); c.bas.copy(c.bas0).addScaledVector(c.d, -ELLE * k); }); this.anaYenile(); }
  // ------------------------------------------------------------ yaklaşma, hedef
  yaklas(n, h, uzak = 0) {
    const [t, k] = h.split(':'); if (n.startsWith('alyan')) { const c = this.uc(h); return c && this.alyanDurus(n, c.bas, c.d, 60, { uzun: c.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); } switch (t) {
      case 'yol': { const b = bant(k); return { p: this.yolda(b, b.yolu[0][0] + uzak, 0).p, q: this.F.q.clone().multiply(bantDurus(b, durusu(this.S, k))) }; } case 'otur': return this.yolda(bant(k), bant(k).yolu[0][1], 0); case 'ty': return this.onden('ta', uzak); case 'eo': return this.onden('ek', ACIK + uzak); case 'ec': return this.onden('ek', ACIK); case 'pr': return this.fisYer(k, uzak);
      case 'cy': { const d = this.onden(this.somut(n), uzak), a = cadOrta(CERCEVE[k].kod), b = cadOrta(CERCEVE[n.split(':')[1]].kod); d.p.x += a[0] - b[0]; return d; } case 'ya': return this.ucYer(k, this.S, uzak);
    } if (!this.vidaYuz(h)) return null; const id = this.somut(n), tt = this.ay(id).t, boy = OBEK[tt] ? OBEK[tt].boy : n === GS.kisa.nesne ? GS.kisa.boy : h === 'ps' ? GS.vida.boy : H.vidaAcik; return this.vidaDurus(h, boy + uzak);
  }
  hedefNokta(h, n) {
    if (n?.startsWith('alyan')) { const c = this.uc(h); if (c) return c.bas.clone(); } if (h === 'cek' || h === 'sec') return this.tut(n); const [t, k, y] = h.split(':'); switch (t) {
      case 'yol': return this.cad(...bant(k).yan[y]); case 'otur': { const b = bant(k), d = this.yolda(b, 0); return V(...b.tut[1]).applyQuaternion(d.q).add(d.p); } case 'ty': return this.cad(0, 1110, 86); case 'eo': return this.onden('ek', ACIK + 16).p; case 'ec': return this.onden('ek', 16).p; case 'pr': return this.fisYer(k, 3).p; case 'cy': return this.cad(yan_(k) * 134, 1118, 104); case 'ya': return this.cad(YARIK[k][0] + yan_(k) * 6, YARIK[k][1], YARIK[k][2]);
    } const f = this.vidaYuz(h); return f ? f.p.clone().addScaledVector(f.d, 1) : V(0, 0, 0);
  }
  kayYol(is, h) { if (h === 'ec') return { a: this.onden('ek', ACIK), b: this.onden('ek', 0), yon: this.yonC(ON).negate(), boy: ACIK }; const b = bant(h.split(':')[1]), i = is.parca || 0, [bas, son] = b.yolu[i]; return { a: this.yolda(b, bas, i), b: this.yolda(b, son, i), yon: this.yonC(parcaYon(b, i)).negate(), boy: bas - son }; }
  /** Sürerken bant yarı saydam: braketin ucu ve somun görünsün */
  kayKoy(l, k, gir) { super.kayKoy(l, k, gir); this.kayda = this.ay(l.id).k || null; }
  cekYol(is) { return { yon: is.id === 'son' ? Y_.clone() : V(1, 0, 0), dayan: true }; }
  tutYerel(id) {
    const { t, k } = this.ay(id); if (t === 'kb' && k === 'ml' && this.S?.uc.s && this.S.uc.l) return V(...bant(k).sonTut); /* son deneme: yan duvardaki yerin önünde omuz göbeği var, yukarı çekilen üst yüzden tutulur */ if (t === 'kb') return V(...bant(k).tut[this.S && this.x(k)?.yer ? 1 : 0]); return { ta: V(38, 34, 14), ek: V(118, 66, -4), fi: V(-9, 0, 0), cr: V((k === 's' ? 1 : -1) * 60, 0, 2), uc: V(-6, 0, 0), tabla: V(0, -40, 0), robot: V(0, 300, 0), tepsi: V(0, -8, 160), br: this.cad(BRAKET.bb[3] - 1.5, BRAKET.bb[4] - 14, 0).sub(this.brD.p).applyQuaternion(this.brD.q.clone().invert()), vi: V(-2, 0, 0), kv: V(-1, 0, 0), cv: V(-1, 0, 0), tv: V(2, 0, 0), ev: V(1, 0, 0), alyan2: V(15, 34, 0), alyan3: V(18, 44, 0), alyan5: V(24, 56, 0) }[t]?.clone() || V(0, 0, 0);
  }
  /** Yarısı gelmiş bant ve cebin önündeki ekran durduğu yerden sürülür */
  yerinde(o) { return !!o.yerinde; }
  /** Çalışılan yer değişince tepsi ve tabla orada hazır durur: robotun üstünden uçarak gitmez */
  kur(S, hemen = false) { const y = this.yeri(S), d = this.denkB, gec = hemen || (!!this.sonYer && this.sonYer !== y); this.sonYer = y; this.kayda = null; if (gec && !hemen) this.askida = null; /* tepsi yer değiştirdi: eldeki alyan arkada asılı kalmasın, tepsiye dönsün */ if (gec || !d || !yerinde_(d, S.b[d.k]) || vidaAl(d, S.b[d.k], basvuruNo(d)) > 0) this.denk = 0; super.kur(S, gec); }
  otur(is) { if (is.id.startsWith('it:')) { const b = bant(is.id.split(':')[1]); if ((is.parca || 0) === b.yolu.length - 1) { this.denk = 2.6; this.denkB = b; } } }
  sonra(S) {
    for (const b of BANTLAR) { const q = this.b[b.k], x = this.x(b.k, S); bantRenk(this.n['kb_' + b.k].g, b, !x.yer && !(x.sec && gelen(S) === b)); q.saydam.visible = yonIsi(S) === 'it:' + b.k; }
    this.n.tabla.g.userData.boyla(this.tablaYeri(S).y - TABLO); this.n.tepsi.g.userData?.boyla?.(this.tepsiYeri(S).y); if (!this.serbest.size && !this.elde) this.acO = {}; this.anaYenile(); this.telCiz();
  }
  kareKendi(dt) { this.telCiz(); if (this.denk > 0) this.denk -= dt; for (const b of BANTLAR) { const q = this.b[b.k], a = this.kayda === b.k || (this.denk > 0 && this.denkB === b) ? 0.26 : 1; if (q.a !== a) { q.a += (a - q.a) * Math.min(1, dt * 7); if (Math.abs(a - q.a) < 0.01) q.a = a; bantSaydam(this.n['kb_' + b.k].g, q.a); } } }
}
