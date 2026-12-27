// "Etek" bölümünün üç boyutlu dünyası: dokuzuncu bölümün bittiği robot tekerleklerinin üstünde; yanında küçük tepsi ve sıradaki bant. Bantların modeli, saydam yerleri ve numaraları kabuk-dunya.js'den, kayıtları etek-olcu.js'den.
// Parça adları: kb_<bant> · vi_<bant> braket vidası · kv_<bant>_<delik> kenar vidası · tk_<bant>_<sıra> altındaki takoz · br yoklanan braket.
import * as THREE from 'three';
import { V, mal, kutu } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, eksenler, Q } from './ortak-dunya.js';
import { OS, BANTLAR, ADAYLAR, bant, BRAKET, TAKOZ, ELLE, DENEME, TEPSI, TEZGAH, TAKOZ_MASA, hesap } from './etek-olcu.js';
import { M3, CEP, GEVSEK } from './kabuk-olcu.js';
import { braketDeligi, dudakNo, vidaAl, takili as yerinde_ } from './kabuk-kalip.js';
import { ROBOT, TABLO } from './alt-kat-olcu.js';
import { durusu, simdiki } from './etek.js';
import { bantModel, bantRenk, bantKesiti, delikKesit, yerliSomun, somunYeri, bantSaydam, saydamYer, bantDurus, bantYeri, delikYeri } from './kabuk-dunya.js';
import { bitenRobot, tepsi } from './guc-kati-dunya.js';
import { BoyunDunya } from './boyun-dunya.js';
import { dikler } from '../sigma.js';
import { alyan } from '../modeller/baglanti.js';
import { bombe } from '../modeller/kat-parca.js';
const H = hesap(), X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), I_ = () => Q(), KUTU = OS.bb;
const UZAKLAR = { kabuk: 24, m314: 12, m36: 12, takoz: 26, alyan2: 16, alyan25: 16, alyan3: 16 }, YAKA = { kabuk: 60, takoz: 60, m314: 26, m36: 26 };
/** Tepsideki yerler: [x, z] */
const YER = { vi: [-22, 34], kv: [-76, 34], alyan2: [-55, 78], alyan25: [-14, 78], alyan3: [27, 78] };
/** İşi biten takoz bandın altından bu kadar dışarıda durur */
const YANDA = 130, IC_EGIK = 14 * Math.PI / 180;
/** Dokuzuncu bölümün sonu */
const BOYUNSON = { yon: 0, p: 10, r: 3, m: 7, c: 11, son: true };
export const tezgah = (sahne) => { tepsi(sahne, TEPSI, null); const h = TEZGAH.os.tepsi[1], m = mal('#d8b27a', { roughness: 0.75 }); for (const x of [-1, 1]) for (const z of [TEPSI.z[0] + 18, TEPSI.z[1] - 18]) sahne.tepsiG.add(kutu(26, h + 4, 26, m, x * (TEPSI.x - 24), TABLO - h / 2 + 2, z, 2)); };   // tepsi yüksekte, ayakları uzar
/** Robotun içindeki ortadaki sağ etek braketi: yoklanacağı için ayrı tutulur */
function braketAyir(robot) { robot.updateMatrixWorld(true); let en = null; const k = new THREE.Box3(), o = BRAKET.bb; robot.traverse((x) => { if (en || !x.isGroup || x === robot) return; k.setFromObject(x); if ([k.min.x - o[0], k.min.y - o[1], k.min.z - o[2], k.max.y - o[4], k.max.z - o[5]].every((v) => Math.abs(v) < 0.2)) en = x; }); if (!en) throw new Error('robotta orta sağ etek braketi yok'); const p = new THREE.Vector3(), q = Q(); en.matrixWorld.decompose(p, q, V(1, 1, 1)); en.removeFromParent(); en.position.set(0, 0, 0); en.quaternion.identity(); return { g: en, d: { p, q } }; }
/** Sağ yandaki teker takozlarının üst ortası: bandın altındaki takozla karışmasın diye adları yazılır */
function tekerTakozlari(robot) { const k = new THREE.Box3(), b = V(0, 0, 0), l = []; robot.traverse((x) => { if (!x.isGroup || x === robot) return; k.setFromObject(x).getSize(b); if (Math.abs(b.x - 44) < 1 && Math.abs(b.y - 34) < 1 && Math.abs(b.z - 44) < 1 && k.min.x > ROBOT.p[0]) l.push(V((k.min.x + k.max.x) / 2, k.max.y, (k.min.z + k.max.z) / 2)); }); return l.sort((a, b) => b.z - a.z); }
export class EtekDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = TABLO; this.acO = {}; this.egik = 0; this.bek = 0; this.cekT = -1; /* yolda giden bandın kısa adı */ this.kayda = null; this.denk = 0; this.denkB = null; this.F = eksenler(V(...ROBOT.p), ROBOT.x, ROBOT.y, ROBOT.z);
    const e = (id, m) => this.ekle(id, m.grup || m), robot = bitenRobot(sahne, V_.boyun, BoyunDunya, BOYUNSON), br = braketAyir(robot), tahta = () => { const t = new THREE.Group(); t.add(kutu(TAKOZ.x, TAKOZ.h, TAKOZ.z, mal('#9b6b3f', { roughness: 0.8 }), 0, TAKOZ.h / 2, 0, 1.5)); return t; }; this.robotAg = robot; this.brD = kat(this.F, br.d); e('robot', robot); e('br', br.g); e('tepsi', sahne.tepsiG?.isObject3D ? sahne.tepsiG : new THREE.Group());
    /** Bant başına: saydamlık, saydam yeri, köşedeki görüntünün delik kesiti ve somunu */ this.b = {};
    for (const b of [...BANTLAR, ...ADAYLAR]) {
      const id = 'kb_' + b.k, no = braketDeligi(b), q = this.b[b.k] = { a: 1 }; e(id, bantModel(b)); if (!BANTLAR.includes(b)) continue; q.saydam = saydamYer(b); { const s = bantYeri(b, this.F); q.saydam.position.copy(s.p); q.saydam.quaternion.copy(s.q); sahne.s.add(q.saydam); }
      if (no !== null) { q.kesit = delikKesit(b, no, this.n[id].g); q.somun = yerliSomun(b, this.F); sahne.s.add(q.somun); e('vi_' + b.k, matla({ grup: bombe(M3, b.vida.boy) })); } for (const n of dudakNo(b)) e(`kv_${b.k}_${n}`, matla({ grup: bombe(M3, b.kisa.boy) })); b.takoz.forEach((_, i) => e(`tk_${b.k}_${i}`, tahta()));
    }
    this.profil = bantKesiti(OS, braketDeligi(OS), this.n.kb_os.g); for (const [a, x, c] of [['alyan2', 2, '#5a9c57'], ['alyan25', 2.5, '#3a7d5a'], ['alyan3', 3, '#d08a2e']]) e(a, alyan(x, c));
  }
  get tekerTakozu() { if (!this.tkL && this.n.robot.g.position.distanceTo(this.F.p) < 1) { this.robotAg.updateMatrixWorld(true); this.tkL = tekerTakozlari(this.robotAg); } return this.tkL || []; }
  cad(x, y, z) { return V(x, y, z).applyQuaternion(this.F.q).add(this.F.p); }
  ay(id) { const [t, k, no] = id.split('_'); return { t, k, no: +no || 0 }; }
  /** Bandın durumu; yalnız aday olarak duran bantta (NL) null */
  x(k, S = this.S) { return S.b[k] || null; }
  /** Tepside kimin kenar vidaları duruyor: sıradaki ilk binen kenarlı bandın */
  kvBant(S) { const i = BANTLAR.indexOf(simdiki(S)); return BANTLAR.slice(i).find((b) => dudakNo(b).length) || BANTLAR[i]; }
  takili(id, S) { const { t, k, no } = this.ay(id), x = k && this.x(k, S), b = k && bant(k); return t === 'kb' ? !!x && yerinde_(b, x) : t === 'vi' ? vidaAl(b, x, braketDeligi(b)) > 0 : t === 'kv' ? vidaAl(b, x, no) > 0 : t === 'tk' ? (k === 'os' ? S.tak : x.sec) : t === 'br'; }
  gorunur(id, S) {
    const { t, k } = this.ay(id); if (!k) return true; const s = simdiki(S), x = this.x(k, S), sor = !S.b[s.k].sec; switch (t) {
      case 'kb': return !!x?.yer || k === s.k || (sor && !!s.aday?.includes(k)); case 'vi': return k === s.k || this.takili(id, S); case 'kv': return k === this.kvBant(S).k || this.takili(id, S); case 'tk': return k === 'os' || x.sec;
    } return true;
  }
  adi(id, S) { const { t, k } = this.ay(id), v = this.takili(id, S); return { br: 'braket', kb: v ? 'kabukt:' + k : this.x(k, S)?.sec ? 'kabuk:' + k : 'aday:' + k, vi: v ? 'm314t:' + k : 'm314', kv: v ? 'm36t:' + k : 'm36', tk: k !== 'os' ? 'takozt:' + k : v ? 'takozt' : 'takoz' }[t] || id; }
  somut(n) {
    if (this.n[n]) return n; const [a, k] = n.split(':'), S = this.S; if (/^(kabukt?|aday)$/.test(a)) return 'kb_' + k; if (a === 'm314t') return 'vi_' + k; if (a === 'm314') return 'vi_' + (S ? simdiki(S).k : 'os'); if (a === 'takozt' || a === 'takoz') return `tk_${k || 'os'}_0`; if (a === 'braket') return 'br';
    if (/^m36t?$/.test(a)) { const b = k ? bant(k) : S ? this.kvBant(S) : BANTLAR.find((q) => dudakNo(q).length), l = dudakNo(b); return `kv_${b.k}_${(S && l.find((no) => (vidaAl(b, S.b[b.k], no) > 0) === !!k)) || l[0]}`; } return n;
  }
  /** Vida götürüldüğü deliğe gider: istenen numaranın vidası ele geçer */
  hedefNesne(n, h) { const [t, k, no] = h.split(':'), id = `kv_${k}_${no}`; return n === 'm36' && t === 'dl' && this.n[id] ? id : null; }
  // ------------------------------------------------------------ yerler
  cer(id) { const o = this.n[id]; return { p: o.p, q: o.q }; }
  /** Masadaki bandın duruşu: sorulan yön; dört duruşta da kutusu aynı, alt kenarı tezgâhta */
  masada(yon, b = simdiki(this.S)) { const [x, , z] = TEZGAH[b.k].masa; return { p: V(x, TABLO + (KUTU[4] - KUTU[1]) / 2 + 0.2, z), q: bantDurus(b, yon) }; }
  /** Seçerken yanında duran karışan bant */
  adayda(k, S) { const s = simdiki(S), [x, , z, a] = TEZGAH[s.k].aday?.[s.aday.indexOf(k)] || [...(TEZGAH[k]?.masa || TEZGAH.os.masa), 0]; return { p: V(x, TABLO + (KUTU[4] - KUTU[1]) / 2 + 0.2, z), q: Q().setFromAxisAngle(Y_, a * Math.PI / 180) }; }
  /** Yolunda, yerine mm kala */
  yolda(b, mm) { const y = bantYeri(b, this.F); y.p.addScaledVector(V(...b.it).applyQuaternion(this.F.q), mm); return y; }
  takozYeri(cek = 0, b = OS, i = 0) { const t = b.takoz[i], c = V(...t.cek); return { p: this.cad(...t.p).addScaledVector(c, cek), q: durus(V(0, 0, 0), c, Y_).q }; }
  /** Vidanın başının altındaki açıklık: canlı (çevrilirken) ya da durumuna göre */
  acik_(id, S) { const { t, k, no } = this.ay(id), b = bant(k); return this.acO[id] ?? [ELLE, ELLE, 0, GEVSEK, 0][Math.max(0, vidaAl(b, S.b[k], t === 'vi' ? braketDeligi(b) : no))]; }
  hedefDurus(id, S) {
    const { t, k, no } = this.ay(id), b = k && bant(k), x = k && this.x(k, S), T = V(...TEZGAH[simdiki(S).k].tepsi); switch (t) {
      case 'robot': return this.F; case 'br': return { p: this.brD.p.clone(), q: this.brD.q.clone() }; case 'tepsi': return { p: T, q: I_() };
      case 'kb': return !x ? this.adayda(k, S) : yerinde_(b, x) ? bantYeri(b, this.F, k === 'os' ? this.egik : 0) : x.yer ? this.yolda(b, b.yolu[x.yer - 1][1]) : simdiki(S) === b ? this.masada(durusu(S, k), b) : this.adayda(k, S);
      case 'tk': return k === 'os' && !S.tak ? { p: V(TAKOZ_MASA[0], TABLO + 0.1, TAKOZ_MASA[2]), q: I_() } : this.takozYeri(x.tc ? YANDA : k === 'os' && this.egik > 0 ? TAKOZ.cek : 0, b, no);
      case 'vi': case 'kv': return durus(V(YER[t][0] + (t === 'kv' ? dudakNo(b).indexOf(no) : 0) * 13, M3.basR + 0.1, YER[t][1]).add(T), t === 'vi' ? V(0.5, 0, -0.86).normalize() : V(0, 0, -1), Y_) /* uzun vida bakışa yan yatar, küçük ekranda da seçilir */; case 'alyan2': case 'alyan25': case 'alyan3': return durus(V(YER[t][0], { alyan2: 1.6, alyan25: 1.9, alyan3: 2.2 }[t], YER[t][1]).add(T), X_, Z_);
    } return { p: V(0, 0, 0), q: I_() };
  }
  /** Vida bandın üstünde gider: bant dönünce o da döner */
  ana(id, S) { const { t, k, no } = this.ay(id); if ((t !== 'vi' && t !== 'kv') || !this.takili(id, S) || this.elde === id) return null; const b = bant(k), y = delikYeri(b, t === 'vi' ? braketDeligi(b) : no, { p: V(0, 0, 0), q: I_() }); return { id: 'kb_' + k, d: durus(y.p.addScaledVector(y.n, this.acik_(id, S) - (t === 'vi' ? CEP : 0)), y.n, Y_) }; }
  anaYenile() { for (const id in this.n) if (this.n[id].ana) { const a = this.ana(id, this.S); if (a) this.n[id].ana = a; } }
  // ------------------------------------------------------------ vida, alyan
  /** Deliğin vidası */
  vidaId(h) { const [, k, no] = h.split(':'); return +no === braketDeligi(bant(k)) ? 'vi_' + k : `kv_${k}_${no}`; }
  /** Bir hedefin yüzü: vidanın başının oturduğu yer, dışa yön. Kalan vidalar sıradaki boş delikten başlar */
  vidaYuz(h) {
    if (h === 'ps') { const s = somunYeri(OS); return { p: this.cad(...s.p), d: V(...s.n), y: Y_.clone() }; } const [t, k, n] = h.split(':'); if (t !== 'dl') return null; const b = bant(k), no = n === 'kalan' ? dudakNo(b).find((q) => !vidaAl(b, this.S.b[k], q)) ?? dudakNo(b).at(-1) : +n;
    const y = delikYeri(b, no, this.cer('kb_' + k)); return { p: no === braketDeligi(b) ? y.p.addScaledVector(y.n, -CEP) : y.p, d: y.n, y: Y_.clone() };
  }
  uc(h) {
    const c = this.V.sigma?.[h], y = c && this.vidaYuz(h); if (!y) return null; const [u, v] = c.yay && c.yay[1] < 360 ? dikler(y.d.toArray()).map((q) => V(...q)) : [Y_.clone(), y.d.clone().cross(Y_).normalize()], o = this.ucDunya({ p: V(0, 0, 0), q: I_() }, y.p.clone().addScaledVector(y.d, M3.basH + this.acik_(this.vidaId(h), this.S)), y.d.clone(), u, v, M3.yuva, c); o.uzun = !c.kisa; o.bas0 = o.bas.clone(); return (this.sonUc = o);
  }
  vidaYol(is) { return is.id === 'som' ? { d0: OS.vida.boy, d1: OS.vida.boy - DENEME, adim: M3.adim } : is.nesne.startsWith('alyan') ? { d0: 1, d1: 0, adim: 1 } : { d0: is.nesne === OS.kisa.nesne ? H.kisaAcik : H.vidaAcik, d1: ELLE, adim: M3.adim }; }
  /** Alyanla sıkarken vida ilerler, gevşetirken geri çıkar; alyan da onunla */
  vidaKare(is, k) { const id = this.vidaId(is.hedef), [a, e] = is.ters ? [0, GEVSEK] : [ELLE, 0]; this.acO[id] = a + (e - a) * k; if (this.sonUc) this.sonUc.bas.copy(this.sonUc.bas0).addScaledVector(this.sonUc.d, (e - a) * k); this.anaYenile(); }
  /** Tek harekette birkaç vida: elle takılacak kalanlar ya da sırayla sıkılacak kenar vidaları */
  toplu(is, S) { const k = is.id.split(':')[1], b = bant(k), l = dudakNo(b).map((no) => `dl:${k}:${no}`); return is.nesne.startsWith('alyan') ? l.map((h) => ({ ac: this.vidaId(h), ...this.uc(h) })) : l.filter((h) => !vidaAl(b, S.b[k], +h.split(':')[2])).map((h) => ({ id: this.vidaId(h), h, ac: ELLE, yuz: this.vidaYuz(h) })); }
  donen(is, S) { return is.tip === 'toplu' && !is.nesne.startsWith('alyan') ? this.toplu(is, S).slice(1).map((c) => c.id) : []; }
  topluKare(is, i, w, tp) { if (tp[0].id) { for (let j = 0; j < i; j++) this.koy(tp[j + 1].id, this.vidaDurus(tp[j].h, tp[j].ac, null, tp[j])); return; } tp.forEach((c, j) => { const k = j < i ? 1 : j === i ? w : 0; this.acO[c.ac] = ELLE * (1 - k); c.bas.copy(c.bas0).addScaledVector(c.d, -ELLE * k); }); this.anaYenile(); }
  // ------------------------------------------------------------ yaklaşma, hedef
  yaklas(n, h, uzak = 0) {
    const [t, k] = h.split(':'); if (n.startsWith('alyan')) { const c = this.uc(h); return c && this.alyanDurus(n, c.bas, c.d, 60, { uzun: c.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    if (t === 'yol') { const b = bant(k); return { p: this.yolda(b, b.yolu[0][0] + uzak).p, q: bantDurus(b, durusu(this.S, k)) }; } if (t === 'otur') return this.yolda(bant(k), 0); if (h === 'ta') return this.takozYeri(uzak); if (this.vidaYuz(h)) return this.vidaDurus(h, (h === 'ps' ? OS.vida.boy : n === OS.kisa.nesne ? OS.kisa.boy : H.vidaAcik) + uzak); return null;
  }
  hedefNokta(h, n) {
    if (n?.startsWith('alyan')) { const c = this.uc(h); if (c) return c.bas.clone(); } if (h === 'cek' || h === 'sec') return this.tut(n); const [t, k, y] = h.split(':'); if (t === 'yol') return this.cad(...bant(k).yan[y]); if (t === 'otur') { const b = bant(k), d = this.yolda(b, 0); return V(...b.tut[1]).applyQuaternion(d.q).add(d.p); } if (h === 'ta') return kat(this.takozYeri(), { p: this.tutYerel('tk_os_0'), q: I_() }).p; const f = this.vidaYuz(h); return f ? f.p.clone().addScaledVector(f.d, 1) : V(0, 0, 0);
  }
  kayYol(is, h) { const b = bant(h.split(':')[1]), [bas, son] = b.yolu[is.parca || 0]; return { a: this.yolda(b, bas), b: this.yolda(b, son), yon: V(...b.it).applyQuaternion(this.F.q).negate(), boy: bas - son }; }
  /** İterken bant yarı saydam: braketin ucu ve perçin somun görünsün, braket numarasının ona denk geldiği an okunsun */
  kayKoy(l, k, gir) { super.kayKoy(l, k, gir); this.kayda = this.ay(l.id).k; }
  cekYol(is) { return is.nesne.startsWith('takoz') ? { yon: V(...OS.takoz[0].cek), son: TAKOZ.cek } : { yon: X_.clone(), dayan: true }; }
  /** Dene ve gör: takoz bandın duvarının altından çıkınca bant vidanın çevresinde döner. Komşusu bağlıyken dönmez */
  cekKoy(l) { if (l.is?.id !== 'gor') return false; const bos = TAKOZ.x / 2 - (KUTU[3] - 3 - TAKOZ.p[0]), k = Math.max(0, Math.min(1, (l.mm - bos) / (TAKOZ.cek - bos))); this.egik = H.don * k * k; this.bek = 0; this.cekT = this.zaman; this.koy('kb_os', bantYeri(OS, this.F, this.egik)); return false; }
  /** Bant durduğu yerde, tezgâhtan kaldırılıp çevrilir: tekerden uzakta, önünde parça yok */
  inceleYeri() { return this.masada(0, OS).p.add(V(0, 78, 0)); }
  inceleBas(bak) { return { uzak: 1150, egim: 0.18, don: 0.75, yon: [V(bak === 'ic' ? -1 : 1, 0, 0), 0.9] }; }
  /** Yüz bulununca bandın aldığı duruş: dışı saydam yerle aynı, içi onun yarım tur dönmüşü. İçi bakışa eğik durur: kalın yer ve kabartmalar yandan, çıkıntı olarak seçilir */
  inceleSon(bak) { return bak === 'ic' ? Q().setFromAxisAngle(Y_, IC_EGIK).multiply(bantDurus(OS, 1)) : bantDurus(OS, 0); }
  tutYerel(id) { const { t, k } = this.ay(id); if (t === 'kb') return V(...(bant(k).tut || [[60, 62, 0]])[this.S && this.x(k)?.yer ? 1 : 0]); return { robot: V(0, 300, 0), tepsi: V(0, -8, 160), br: this.cad(BRAKET.bb[3] - 16, BRAKET.bb[4], 0).sub(this.brD.p).applyQuaternion(this.brD.q.clone().invert()), vi: V(-2, 0, 0), kv: V(-1, 0, 0), tk: V(TAKOZ.x / 2, 17, 0), alyan2: V(15, 34, 0), alyan25: V(17, 38, 0), alyan3: V(18, 44, 0) }[t]?.clone() || V(0, 0, 0); }
  /** Yarısı itilmiş bant durduğu yerden sürülür */
  yerinde(o) { return !!o.yerinde; }
  get oynuyor() { return super.oynuyor || this.egik > 0; }
  /** Sıra öbür banda geçince tepsi ve yeni bantlar robotun o yanında hazır durur: üstünden uçarak gitmez */
  kur(S, hemen = false) {
    const s = simdiki(S), d = this.denkB, gec = hemen || (!!this.sonB && this.sonB !== s.k); this.sonB = s.k; this.kayda = null; if (gec || !d || !yerinde_(d, S.b[d.k]) || vidaAl(d, S.b[d.k], braketDeligi(d)) > 0) this.denk = 0; if (hemen || vidaAl(OS, S.b.os, braketDeligi(OS)) !== 1) this.egik = this.bek = 0; super.kur(S, gec);
  }
  /** Dene ve gör bitti: bant biraz dönük kalsın, görülsün; sonra doğrulur ve takoz geri girer */
  otur(is) { if (is.id === 'gor') this.bek = 1.8; if (is.id.startsWith('it:')) { const b = bant(is.id.split(':')[1]); if ((is.parca || 0) === b.yolu.length - 1) { this.denk = 2.6; this.denkB = b; } } }
  sonra(S) { const s = simdiki(S); for (const b of [...BANTLAR, ...ADAYLAR]) { const q = this.b[b.k], x = this.x(b.k, S); bantRenk(this.n['kb_' + b.k].g, b, !x?.sec); if (q.saydam) q.saydam.visible = b === s && x.sec && !x.yer && S.brk && S.som; } if (!this.serbest.size && !this.elde) this.acO = {}; this.anaYenile(); }
  kareKendi(dt) {
    if (this.denk > 0) this.denk -= dt; for (const b of BANTLAR) { const q = this.b[b.k], a = this.kayda === b.k || (this.denk > 0 && this.denkB === b) ? 0.26 : 1; if (q.a !== a) { q.a += (a - q.a) * Math.min(1, dt * 7); if (Math.abs(a - q.a) < 0.01) q.a = a; bantSaydam(this.n['kb_' + b.k].g, q.a); } }
    if (!this.S || !(this.egik > 0) || this.zaman - this.cekT < 0.1) return; if (this.bek > 0) { this.bek -= dt; return; } this.egik = Math.max(0, this.egik - dt * 11); this.koy('kb_os', bantYeri(OS, this.F, this.egik)); this.n.kb_os.h = bantYeri(OS, this.F, 0); if (!this.egik) this.kur(this.S);
  }
}
