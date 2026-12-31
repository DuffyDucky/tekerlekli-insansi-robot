// "Gövde" bölümünün üç boyutlu dünyası: eteği bitmiş robot tekerleklerinin üstünde; üstünde çalışılan bandın yanında, onunla aynı yükseklikte ayaklı tabla (sıradaki bant) ve tepsi. Bantların modeli, saydam yerleri ve numaraları kabuk-dunya.js'den, kayıtları govde-olcu.js'den.
// Parça adları: kb_<bant> · vi_<bant> braket vidası · kv_<bant>_<delik> dikiş vidası · br yoklanan braket · ka_0, ka_1 sağdaki ve soldaki karton · hp hoparlör ve kabı · kl kelepçesi · hv_1, hv_2 kelepçe vidaları · tu_1, tu_2 AU3'ün iki damarı · tabla bandın durduğu ayaklı tabla.
import * as THREE from 'three';
import { V, mal, kutu } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, eksenler, Q } from './ortak-dunya.js';
import { BANTLAR, KATLAR, AS, OS, bant, BRAKET, KARTON, HOP, TEL, ELLE, DENEME, TEPSI, YERLESIM, M3S, orta, hesap } from './govde-olcu.js';
import { CEP, vidaOlc } from './kabuk-olcu.js';
import { braketDeligi, basvuruNo, dudakNo, vidali, vidaAl, takili as yerinde_, parcaYon, vidaKaydi } from './kabuk-kalip.js';
import { ROBOT, TABLO } from './alt-kat-olcu.js';
import { durusu, simdiki, gelen, yonIsi } from './govde.js';
import { bantModel, bantRenk, delikKesit, yerliSomun, somunYeri, bantSaydam, saydamYer, bantDurus, bantYeri, bantYolda, delikYeri } from './kabuk-dunya.js';
import { bitenRobot, tepsi } from './guc-kati-dunya.js';
import { EtekDunya } from './etek-dunya.js';
import { BANTLAR as ETEKBANT, ORTASI } from './etek-olcu.js';
import { dikler } from '../sigma.js';
import { alyan, civata } from '../modeller/baglanti.js';
import { bombe } from '../modeller/kat-parca.js';
import { telYolu, telAg } from '../modeller/acil-stop-parca.js';
import { hoparlor, kelepce, damarUcu, sayiEtiketi, ayakliTabla } from '../modeller/hoparlor-parca.js';
const H = hesap(), X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), I_ = () => Q(), ORTA = orta(OS), yerel = (p) => V(...p.map((v, i) => v - ORTA[i])), HD = V(...HOP.d).normalize(), HY = yerel(HOP.c), KY = yerel(HOP.kelepce);
const UZAKLAR = { kabuk: 24, m518: 14, m36: 12, m320: 14, karton: 20, hoparlor: 30, kelepce: 26, tel: 14, alyan2: 16, alyan25: 16, alyan3: 16 }, YAKA = { kabuk: 60, karton: 60, hoparlor: 50, kelepce: 44, m518: 26, m36: 26, m320: 26, tel: 24 };
/** Tepsideki yerler: [x, z] */
const YER = { vi: [-28, 34], kv: [-104, 34], hv: [-24, 34], ka: [62, 44], hp: [66, 36], kl: [66, 122], alyan2: [-100, 78], alyan25: [-58, 78], alyan3: [-16, 78] };
/** Eteğin bittiği hâl: bütün bantlar ve vidalar yerinde, takozlar çekilmiş, teller anahtarla mantarda */
const ETEKSON = { yon: 0, brk: true, som: true, dis: true, ic: true, tak: true, b: Object.fromEntries(ETEKBANT.map((b) => [b.k, { sec: true, yer: b.yolu.length, v: vidali(b).map((d) => (d.is === 'braket' && Object.values(ORTASI).includes(b) ? 'tam' : 'siki')), tc: true }])), ac: 4, an: 4, gor: true, son: true };
/** Biten etek: çekilen takozlar robotta kalmaz, teller robotla birlikte alınır */
class EtekBitti extends EtekDunya {
  constructor(sahne, V_) { super(sahne, V_); const g = new THREE.Group(); for (const t of Object.values(this.teller)) g.add(t.ag); this.ekle('teller', g); }
  takili(id, S) { return id === 'teller' || (!id.startsWith('tk_') && super.takili(id, S)); }
}
export const etekRobotu = (sahne, veri) => bitenRobot(sahne, veri, EtekBitti, ETEKSON);
/** Tepsi: kısa ayaklarının altında yere kadar inen tek direk */
export const tezgah = (sahne) => { tepsi(sahne, TEPSI, null); const a = mal('#d8b27a', { roughness: 0.75 }), z = (TEPSI.z[0] + TEPSI.z[1]) / 2, d = kutu(46, 1, 46, a, 0, 0, z, 0), t = kutu(170, 10, 130, a, 0, 0, z, 2), u = kutu(TEPSI.x * 2, 8, TEPSI.z[1], a, 0, TABLO - 4, z, 2); sahne.tepsiG.add(d, t, u); sahne.tepsiG.userData.boyla = (y) => { const L = Math.max(1, y - 8); d.scale.y = L; d.position.y = TABLO - 8 - L / 2; t.position.y = TABLO - 3 - L; }; };
/** Robotun içindeki parça, CAD kutusuyla bulunur ve ayrı tutulur (yoklanan braket) */
export function ayir(robot, { ad, bb: o }) { robot.updateMatrixWorld(true); let en = null; const k = new THREE.Box3(); robot.traverse((x) => { if (en || !x.isGroup || x === robot) return; k.setFromObject(x); if ([k.min.x - o[0], k.min.y - o[1], k.min.z - o[2], k.max.y - o[4], k.max.z - o[5]].every((v) => Math.abs(v) < 0.2)) en = x; }); if (!en) throw new Error('robotta braket yok: ' + ad); const p = new THREE.Vector3(), q = Q(); en.matrixWorld.decompose(p, q, V(1, 1, 1)); en.removeFromParent(); en.position.set(0, 0, 0); en.quaternion.identity(); return { g: en, d: { p, q } }; }
const isaret = (b) => b.it[0];
export class GovdeDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = TABLO; this.acO = {}; /* yolda giden bandın kısa adı */ this.kayda = null; this.denk = 0; this.denkB = null; this.F = eksenler(V(...ROBOT.p), ROBOT.x, ROBOT.y, ROBOT.z);
    const e = (id, m) => this.ekle(id, m.grup || m), robot = etekRobotu(sahne, V_.etek), br = ayir(robot, BRAKET); this.brD = kat(this.F, br.d); e('robot', robot); e('br', br.g); e('tepsi', sahne.tepsiG?.isObject3D ? sahne.tepsiG : new THREE.Group()); e('tabla', ayakliTabla(YERLESIM.en, YERLESIM.boy[1] - YERLESIM.boy[0]));
    /** Bant başına: saydamlık, saydam yeri, köşedeki görüntünün delik kesiti ve somunu */ this.b = {};
    for (const b of BANTLAR) {
      const id = 'kb_' + b.k, no = braketDeligi(b), bn = basvuruNo(b) ?? b.delik[0].no, q = this.b[b.k] = { a: 1 }; e(id, bantModel(b)); q.saydam = saydamYer(b); { const s = bantYeri(b, this.F); q.saydam.position.copy(s.p); q.saydam.quaternion.copy(s.q); sahne.s.add(q.saydam); }
      q.kesit = delikKesit(b, bn, this.n[id].g); q.somun = yerliSomun(b, this.F); sahne.s.add(q.somun); if (no !== null) e('vi_' + b.k, matla({ grup: bombe(vidaOlc(b.vida), b.vida.boy) })); for (const n of dudakNo(b)) e(`kv_${b.k}_${n}`, matla({ grup: bombe(vidaOlc(b.kisa), b.kisa.boy) }));
      if (b.etiket) { const t = sayiEtiketi(b.etiket); t.position.copy(this.etiketYerel(b)); this.n[id].g.add(t); }
    }
    for (const i of [0, 1]) { const [x0, z0, x1, z1] = KARTON.kutu; e('ka_' + i, new THREE.Group().add(kutu(x1 - x0, KARTON.h, z1 - z0, mal('#b48a56', { roughness: 0.9 }), 0, KARTON.h / 2, 0, 0))); }
    e('hp', hoparlor(ORTA)); e('kl', kelepce(ORTA)); for (const i of [1, 2]) { const c = matla(civata(M3S, HOP.boy)); c.pul.visible = false; e('hv_' + i, c.grup); }
    this.teller = {}; for (const k of [1, 2]) { const d = TEL.damar[k]; e('tu_' + k, damarUcu(d.renk, d.isaret)); const t = this.teller[k] = telAg(1.2); t.ag.material = mal(d.renk, { roughness: 0.55 }); sahne.s.add(t.ag); }
    for (const [a, x, c] of [['alyan2', 2, '#5a9c57'], ['alyan25', 2.5, '#3a7d5a'], ['alyan3', 3, '#d08a2e']]) e(a, alyan(x, c));
  }
  cad(x, y, z) { return V(x, y, z).applyQuaternion(this.F.q).add(this.F.p); }
  ay(id) { const [t, k, no] = id.split('_'); return { t, k, no: +no || 0 }; }
  x(k, S = this.S) { return S.b[k] || null; }
  /** Etiketin bandın yerelindeki yeri: ön yüzde, dış köşeye yakın */
  etiketYerel(b) { const o = orta(b); return V(isaret(b) * 84 - o[0], 28, b.bb[5] - o[2] + 0.25); }
  /** Tepside kimin uzun vidası duruyor: bu katta braketinin vidası daha takılmamış ilk bant */
  viBant(S) { return KATLAR[simdiki(S).kat].find((b) => braketDeligi(b) !== null && !vidaAl(b, S.b[b.k], braketDeligi(b))) || null; }
  /** Tepside kimin dikiş vidaları duruyor: bu katta dikişi daha boş olan ilk bant */
  kvBant(S) { return KATLAR[simdiki(S).kat].find((b) => dudakNo(b).some((no) => !vidaAl(b, S.b[b.k], no))) || null; }
  takili(id, S) { const { t, k, no } = this.ay(id); if (t === 'ka') return S.kar; if (t === 'hp') return S.hop > 0; if (t === 'kl') return S.hop > 1; if (t === 'hv') return S.hop > 2; if (t === 'tu') return S.lh; const x = k && this.x(k, S), b = k && bant(k); return t === 'kb' ? !!x && yerinde_(b, x) : t === 'vi' ? vidaAl(b, x, braketDeligi(b)) > 0 : t === 'kv' ? vidaAl(b, x, no) > 0 : t === 'br'; }
  gorunur(id, S) {
    const { t, k } = this.ay(id), s = simdiki(S), b3 = s.kat === 3; if (t === 'ka') return s.kat === 0; if (t === 'hp' || t === 'kl' || t === 'hv' || t === 'tu') return b3; if (t === 'tabla') return BANTLAR.some((b) => !S.b[b.k].yer && this.gorunur('kb_' + b.k, S)); if (!k) return true;
    const x = this.x(k, S), g = gelen(S), sor = !S.b[s.k].sec; switch (t) { case 'kb': return x.yer > 0 || (k === g?.k && s === g) || (sor && !!s.aday?.includes(k)); case 'vi': return this.viBant(S)?.k === k || this.takili(id, S); case 'kv': return this.kvBant(S)?.k === k || this.takili(id, S); } return true;
  }
  adi(id, S) { const { t, k } = this.ay(id), v = this.takili(id, S); if (t === 'kb' && !v) return (S.b[k].sec && (S.b[k].yer || gelen(S)?.k === k) ? 'kabuk:' : 'aday:') + k; return { br: 'braket', kb: 'kabukt:' + k, vi: v ? 'm518t:' + k : 'm518', kv: v ? 'm36t:' + k : 'm36', ka: v ? 'kartont' : 'karton', hp: v ? 'hoparlort' : 'hoparlor', kl: v ? 'kelepcet' : 'kelepce', hv: v ? 'm320t' : 'm320', tu: 'tel:' + k }[t] || id; }
  somut(n) {
    if (this.n[n]) return n; const [a, k] = n.split(':'), S = this.S; if (/^(kabukt?|aday)$/.test(a)) return 'kb_' + k; if (a === 'm518t') return 'vi_' + k; if (a === 'm518') return 'vi_' + ((S && this.viBant(S)) || AS).k; if (a === 'tel') return 'tu_' + k; if (a === 'braket') return 'br'; const m = { karton: 'ka_0', hoparlor: 'hp', kelepce: 'kl', m320: 'hv_1' }[a.replace(/t$/, '')]; if (m) return m;
    if (/^m36t?$/.test(a)) { const b = k ? bant(k) : (S && this.kvBant(S)) || BANTLAR.find((q) => dudakNo(q).length), l = dudakNo(b); return `kv_${b.k}_${(S && l.find((no) => (vidaAl(b, S.b[b.k], no) > 0) === !!k)) || l[0]}`; } return n;
  }
  /** Vida götürüldüğü deliğe gider: istenen numaranın vidası ele geçer */
  hedefNesne(n, h) { const [t, k, no] = h.split(':'), id = `kv_${k}_${no}`; return n === 'm36' && t === 'dl' && this.n[id] && !bant(k).toplu ? id : n === 'm320' && t === 'hk' ? 'hv_' + k : null; }
  // ------------------------------------------------------------ yerler
  cer(id) { const o = this.n[id]; return { p: o.p, q: o.q }; }
  /** Tablanın üstü, bandın alt kenarıyla aynı yükseklikte */
  tablaYeri(b) { const x = YERLESIM.sehpa[0]; return this.cad(isaret(b) * x, b.bb[1], (YERLESIM.boy[0] + YERLESIM.boy[1]) / 2); }
  /** Tepsinin yeri: üstünde çalışılan bandın yanında, alt kenarından aşağıda. Hoparlör takılırken tablanın önünde */
  tepsiYeri(S) { const b = simdiki(S), [x, h, z] = YERLESIM.tepsi; return this.cad(isaret(b) * x, b.bb[1] - h, b === OS && !S.b.os.yer ? -150 : z); }
  /** Tabladaki bandın duruşu: sorulan yön; dört duruşta da kutusu aynı, alt kenarı tablada */
  masada(yon, b = simdiki(this.S)) { const [x, z] = YERLESIM.sehpa; return { p: this.cad(isaret(b) * x, b.bb[1] + (b.bb[4] - b.bb[1]) / 2 + 0.2, z), q: this.F.q.clone().multiply(bantDurus(b, yon)) }; }
  /** Seçerken iki bant yan yana, ön yüzleri bakana dönük: ortadaki kenarları ayırt edilsin */
  adayda(k, S) { const s = simdiki(S), [x, z] = k === s.k ? YERLESIM.sehpa : YERLESIM.aday, b = bant(k); return { p: this.cad(isaret(s) * x, s.bb[1] + (b.bb[4] - b.bb[1]) / 2 + 0.2, z), q: this.F.q.clone().multiply(Q().setFromAxisAngle(Y_, isaret(s) * Math.PI / 2)) }; }
  yolda(b, mm, i) { return bantYolda(b, this.F, mm, i); }
  kartonYeri(i = 0) { const [x0, z0, x1, z1] = KARTON.kutu; return { p: this.cad((i ? -1 : 1) * (x0 + x1) / 2, KARTON.y, (z0 + z1) / 2), q: this.F.q.clone() }; }
  /** Bandın yerelindeki bir duruş, bandın şu anki yerinde; ac: duvardan içeri doğru uzaklık */
  bantta(ac = 0, d = this.cer('kb_os')) { return kat(d, { p: HD.clone().multiplyScalar(ac), q: I_() }); }
  /** Hoparlör ve kelepçe tepside, içeri bakan yüzü üstte: en alt noktası tepsiye değer */
  yatik(id, T) { const q = Q().setFromUnitVectors(HD, Y_), c = (id === 'hp' ? HY : KY).clone().applyQuaternion(q), g = this.n[id].g, k = (this.alt ||= {}); if (k[id] === undefined) { const p = g.position.clone(), r = g.quaternion.clone(); g.position.set(0, 0, 0); g.quaternion.copy(q); g.updateMatrixWorld(true); k[id] = new THREE.Box3().setFromObject(g, true).min.y; g.position.copy(p); g.quaternion.copy(r); g.updateMatrixWorld(true); } return { p: V(YER[id][0] - c.x, 0.2 - k[id], YER[id][1] - c.z).add(T), q }; }
  /** Kelepçe vidasının başının oturduğu yer (bandın yerelinde) */
  hvYerel(no) { return yerel(HOP.vida[no]); }
  /** Lehim ucunun dünyadaki yeri ve telin girdiği yön */
  ucYeri(no) { const m = this.cer('kb_os'); return { p: yerel(HOP.uc[no]).applyQuaternion(m.q).add(m.p), n: HD.clone().applyQuaternion(m.q) }; }
  telYer(k, S, uzak = 0, no = k) { if (S.lh || uzak) { const y = this.ucYeri(no); return durus(y.p.addScaledVector(y.n, uzak), y.n.clone().negate(), X_); } return durus(this.cad(...TEL.damar[k].dinlen), V(0.3, -1, 0).normalize(), Z_); }
  telCiz() { for (const k of [1, 2]) { const t = this.teller[k], o = this.n['tu_' + k]; t.ag.visible = o.g.visible; if (!t.ag.visible) continue; const e = V((k - 1.5) * 3, 0, 0); t.yol = telYolu(this.cad(...TEL.bas).add(e), this.cad(...TEL.cik).add(e), o.p.clone(), X_.clone().applyQuaternion(o.q), -1e9); t.ciz(t.yol); } }
  /** Vidanın başının altındaki açıklık: canlı (çevrilirken) ya da durumuna göre */
  acik_(id, S) { const { t, k, no } = this.ay(id); if (t === 'hv') return this.acO[id] ?? (S.hop > 3 ? 0 : ELLE); const b = bant(k); return this.acO[id] ?? (vidaAl(b, S.b[k], t === 'vi' ? braketDeligi(b) : no) > 1 ? 0 : ELLE); }
  hedefDurus(id, S) {
    const { t, k, no } = this.ay(id), b = /^(kb|vi|kv)$/.test(t) && bant(k), x = b && this.x(k, S), T = this.tepsiYeri(S), tepside = (y, z = X_) => durus(V(YER[t][0], y, YER[t][1]).add(T), z, Z_); switch (t) {
      case 'robot': return this.F; case 'br': return { p: this.brD.p.clone(), q: this.brD.q.clone() }; case 'tepsi': return { p: T, q: I_() }; case 'tabla': return { p: this.tablaYeri(simdiki(S)), q: I_() };
      case 'kb': return yerinde_(b, x) ? bantYeri(b, this.F) : x.yer ? this.yolda(b, b.yolu[x.yer - 1][1], x.yer - 1) : !x.sec || !S.b[simdiki(S).k].sec ? this.adayda(k, S) : this.masada(durusu(S, k), b);
      case 'ka': return S.kar ? this.kartonYeri(+k) : { p: V(YER.ka[0], 0.1 + (1 - k) * (KARTON.h + 0.1), YER.ka[1]).add(T), q: I_() }; case 'hp': case 'kl': return this.yatik(t, T); case 'tu': return this.telYer(+k, S);
      case 'vi': return durus(V(YER.vi[0], vidaOlc(b.vida).basR + 0.1, YER.vi[1]).add(T), V(0.5, 0, -0.86).normalize(), Y_); case 'hv': return durus(V(YER.hv[0] + (+k - 1) * 14, M3S.basR + 0.1, YER.hv[1]).add(T), V(0, 0, -1), Y_);
      case 'kv': { const l = dudakNo(b), i = l.indexOf(no); return durus(V(YER.kv[0] + i * 9.5, vidaOlc(b.kisa).basR + 0.1, YER.kv[1]).add(T), V(0, 0, -1), Y_); } case 'alyan2': case 'alyan25': case 'alyan3': return tepside({ alyan2: 1.6, alyan25: 1.9, alyan3: 2.2 }[t]);
    } return { p: V(0, 0, 0), q: I_() };
  }
  /** Vida, hoparlör ve lehimli tel bandın üstünde gider */
  ana(id, S) {
    const { t, k, no } = this.ay(id); if (!this.takili(id, S) || this.elde === id) return null; if (t === 'hp' || t === 'kl') return { id: 'kb_os', d: { p: V(0, 0, 0), q: I_() } }; if (t === 'hv') return { id: 'kb_os', d: durus(this.hvYerel(k).addScaledVector(HD, this.acik_(id, S)), HD, X_) }; if (t === 'tu') return { id: 'kb_os', d: durus(yerel(HOP.uc[k]), HD.clone().negate(), X_) };
    if (t !== 'vi' && t !== 'kv') return null; const b = bant(k), y = delikYeri(b, t === 'vi' ? braketDeligi(b) : no, { p: V(0, 0, 0), q: I_() }); return { id: 'kb_' + k, d: durus(y.p.addScaledVector(y.n, this.acik_(id, S) - (t === 'vi' ? CEP : 0)), y.n, Y_) }; }
  anaYenile() { for (const id in this.n) if (this.n[id].ana) { const a = this.ana(id, this.S); if (a) this.n[id].ana = a; } }
  // ------------------------------------------------------------ vida, alyan
  /** Deliğin vidası */
  vidaId(h) { const [t, k, no] = h.split(':'); return t === 'hk' ? 'hv_' + k : +no === braketDeligi(bant(k)) ? 'vi_' + k : `kv_${k}_${no}`; }
  /** Bir hedefin yüzü: vidanın başının oturduğu yer, dışa yön. Kalan vidalar sıradaki boş delikten başlar */
  vidaYuz(h) {
    if (h === 'ps') { const s = somunYeri(AS); return { p: this.cad(...s.p), d: V(...s.n), y: Y_.clone() }; } const [t, k, n] = h.split(':'), m = this.cer('kb_os'); if (t === 'hk') return { p: this.hvYerel(k).applyQuaternion(m.q).add(m.p), d: HD.clone().applyQuaternion(m.q), y: X_.clone().applyQuaternion(m.q) }; if (t !== 'dl') return null; const b = bant(k), no = n === 'kalan' ? dudakNo(b).find((q) => !vidaAl(b, this.S.b[k], q)) ?? dudakNo(b).at(-1) : +n;
    const y = delikYeri(b, no, this.cer('kb_' + k)); return { p: no === braketDeligi(b) ? y.p.addScaledVector(y.n, -CEP) : y.p, d: y.n, y: Y_.clone() };
  }
  uc(h) {
    const c = this.V.sigma?.[h], y = c && this.vidaYuz(h); if (!y) return null; const [t, k, no] = h.split(':'), hk = t === 'hk', m = hk ? M3S : vidaOlc(vidaKaydi(bant(k), +no)), q = hk ? this.cer('kb_os').q : this.F.q, [u, v] = dikler(hk ? HOP.d : bant(k).delik.find((d) => d.no === +no).n).map((e) => V(...e).applyQuaternion(q)); /* serbest açı CAD ekseninde ölçüldü: taban bantla döner */
    const o = this.ucDunya({ p: V(0, 0, 0), q: I_() }, y.p.clone().addScaledVector(y.d, m.basH + this.acik_(this.vidaId(h), this.S)), y.d.clone(), u, v, m.yuva, c); o.uzun = !c.kisa; o.bas0 = o.bas.clone(); return (this.sonUc = o);
  }
  vidaYol(is) { const adim = is.nesne === 'm320' ? M3S.adim : vidaOlc(is.nesne === AS.kisa.nesne ? AS.kisa : AS.vida).adim; return is.id === 'som' ? { d0: AS.vida.boy, d1: AS.vida.boy - DENEME, adim } : is.nesne.startsWith('alyan') ? { d0: 1, d1: 0, adim: 1 } : { d0: is.nesne === 'm320' ? HOP.tutunma : is.nesne === AS.kisa.nesne ? H.kisaAcik : H.vidaAcik, d1: ELLE, adim }; }
  /** Alyanla sıkarken vida ilerler, alyan da onunla */
  vidaKare(is, k) { const id = this.vidaId(is.hedef); this.acO[id] = ELLE * (1 - k); if (this.sonUc) this.sonUc.bas.copy(this.sonUc.bas0).addScaledVector(this.sonUc.d, -ELLE * k); this.anaYenile(); }
  /** Tek harekette birkaç vida: elle takılacaklar ya da sırayla sıkılacaklar */
  toplu(is, S) { const k = is.id.split(':')[1], b = k && bant(k), l = b ? dudakNo(b).map((no) => `dl:${k}:${no}`) : is.hedef === 'hk:2' ? ['hk:2', 'hk:1'] : ['hk:1', 'hk:2']; return is.nesne.startsWith('alyan') ? l.map((h) => ({ ac: this.vidaId(h), ...this.uc(h) })) : l.filter((h) => !b || !vidaAl(b, S.b[k], +h.split(':')[2])).map((h) => ({ id: this.vidaId(h), h, ac: ELLE, yuz: this.vidaYuz(h) })); }
  donen(is, S) { return is.tip === 'toplu' && !is.nesne.startsWith('alyan') ? this.toplu(is, S).slice(1).map((c) => c.id) : []; }
  topluKare(is, i, w, tp) { if (tp[0].id) { for (let j = 0; j < i; j++) this.koy(tp[j + 1].id, this.vidaDurus(tp[j].h, tp[j].ac, null, tp[j])); return; } tp.forEach((c, j) => { const k = j < i ? 1 : j === i ? w : 0; this.acO[c.ac] = ELLE * (1 - k); c.bas.copy(c.bas0).addScaledVector(c.d, -ELLE * k); }); this.anaYenile(); }
  // ------------------------------------------------------------ yaklaşma, hedef
  yaklas(n, h, uzak = 0) {
    const [t, k] = h.split(':'); if (n.startsWith('alyan')) { const c = this.uc(h); return c && this.alyanDurus(n, c.bas, c.d, 60, { uzun: c.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    if (t === 'yol') { const b = bant(k); return { p: this.yolda(b, b.yolu[0][0] + uzak, 0).p, q: this.F.q.clone().multiply(bantDurus(b, durusu(this.S, k))) }; } if (t === 'otur') return this.yolda(bant(k), 0); if (h === 'ka') { const y = this.kartonYeri(); y.p.y += uzak; return y; } if (h === 'hi' || h === 'kl') return this.bantta(uzak); if (h === 'hd') return this.bantta(-90 - uzak); if (t === 'lu') return this.telYer(+n.split(':')[1], this.S, uzak + 0.01, +k);
    if (this.vidaYuz(h)) return this.vidaDurus(h, (h === 'ps' ? AS.vida.boy : n === 'm320' ? HOP.boy : n === AS.kisa.nesne ? AS.kisa.boy : H.vidaAcik) + uzak); return null;
  }
  hedefNokta(h, n) {
    if (n?.startsWith('alyan')) { const c = this.uc(h); if (c) return c.bas.clone(); } if (h === 'cek' || h === 'sec') return this.tut(n); if (h === 'ka') return this.kartonYeri().p; const m = this.cer('kb_os'), yer = (p) => p.applyQuaternion(m.q).add(m.p); if (h === 'hi' || h === 'hd') return yer(HY.clone().addScaledVector(HD, h === 'hi' ? 20 : -90)); if (h === 'kl') return yer(KY.clone().addScaledVector(HD, 6));
    const [t, k, y] = h.split(':'); if (t === 'lu') return this.ucYeri(+k).p; if (t === 'yol') return this.cad(...bant(k).yan[y]); if (t === 'otur') { const b = bant(k), d = this.yolda(b, 0); return V(...b.tut[1]).applyQuaternion(d.q).add(d.p); } const f = this.vidaYuz(h); return f ? f.p.clone().addScaledVector(f.d, 1) : V(0, 0, 0);
  }
  kayYol(is, h) { const b = bant(h.split(':')[1]), i = is.parca || 0, [bas, son] = b.yolu[i]; return { a: this.yolda(b, bas, i), b: this.yolda(b, son, i), yon: V(...parcaYon(b, i)).applyQuaternion(this.F.q).negate(), boy: bas - son }; }
  /** İterken bant yarı saydam: braketin ucu ve somun görünsün */
  kayKoy(l, k, gir) { super.kayKoy(l, k, gir); this.kayda = this.ay(l.id).k; }
  cekYol(is) { return { yon: V(is.id === 'son' ? -1 : 1, 0, 0), dayan: true }; }
  tutYerel(id) {
    const { t, k } = this.ay(id); if (t === 'kb') { const x = this.S && this.x(k), p = V(...bant(k).tut[x?.yer ? 1 : 0]); if (k === 'ol' && x?.yer && x.v.every((v) => v === 'siki')) p.y += 85; /* son denemede halka 4 numaranın üstüne düşmesin */ return p; } if (t === 'hp') return HY.clone(); if (t === 'kl') return KY.clone(); return { hv: V(1, 0, 0), ka: V(0, 1, 0), tu: V(-10, 0, 0), tabla: V(0, -40, 0), robot: V(0, 300, 0), tepsi: V(0, -8, 160), br: this.cad(BRAKET.bb[3] - 1.5, BRAKET.bb[4] - 14, 0).sub(this.brD.p).applyQuaternion(this.brD.q.clone().invert()), vi: V(-2, 0, 0), kv: V(-1, 0, 0), alyan2: V(15, 34, 0), alyan25: V(17, 38, 0), alyan3: V(18, 44, 0) }[t]?.clone() || V(0, 0, 0);
  }
  /** Yarısı itilmiş bant durduğu yerden sürülür */
  yerinde(o) { return !!o.yerinde; }
  /** Sıra öbür banda geçince tepsi ve tabla robotun o yanında hazır durur: üstünden uçarak gitmez */
  kur(S, hemen = false) { const s = simdiki(S), d = this.denkB, gec = hemen || (!!this.sonB && this.sonB !== s.k); this.sonB = s.k; this.kayda = null; if (gec && !hemen) this.askida = null; /* tepsi öbür yana geçti: eldeki alyan arkada asılı kalmasın, tepsiye dönsün */ if (gec || !d || !yerinde_(d, S.b[d.k]) || (basvuruNo(d) !== null && vidaAl(d, S.b[d.k], basvuruNo(d)) > 0)) this.denk = 0; super.kur(S, gec); }
  otur(is) { if (is.id.startsWith('it:')) { const b = bant(is.id.split(':')[1]); if ((is.parca || 0) === b.yolu.length - 1) { this.denk = 2.6; this.denkB = b; } } }
  sonra(S) {
    const s = simdiki(S); for (const b of BANTLAR) { const q = this.b[b.k], x = this.x(b.k, S); bantRenk(this.n['kb_' + b.k].g, b, !x.yer && !(x.sec && gelen(S) === b)); q.saydam.visible = yonIsi(S) === 'it:' + b.k; }
    this.n.tabla.g.userData.boyla(this.tablaYeri(s).y - TABLO); this.n.tepsi.g.userData?.boyla?.(this.tepsiYeri(S).y); if (!this.serbest.size && !this.elde) this.acO = {}; this.anaYenile(); this.telCiz();
  }
  kareKendi(dt) { this.telCiz(); if (this.denk > 0) this.denk -= dt; for (const b of BANTLAR) { const q = this.b[b.k], a = this.kayda === b.k || (this.denk > 0 && this.denkB === b) ? 0.26 : 1; if (q.a !== a) { q.a += (a - q.a) * Math.min(1, dt * 7); if (Math.abs(a - q.a) < 0.01) q.a = a; bantSaydam(this.n['kb_' + b.k].g, q.a); } } }
}
