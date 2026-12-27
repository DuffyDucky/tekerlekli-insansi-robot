// "Etek" bölümünün üç boyutlu dünyası: dokuzuncu bölümün bittiği robot tekerleklerinin üstünde; sağ önünde küçük tepsi, sağ arkasında bant. Bandın modeli, saydam yeri ve numaraları kabuk-dunya.js'den.
import * as THREE from 'three';
import { V, mal, kutu } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, eksenler, Q } from './ortak-dunya.js';
import { OS, M3, BRAKET, TAKOZ, ELLE, DENEME, TEPSI, TEPSI_YER, MASA, TAKOZ_MASA, hesap } from './etek-olcu.js';
import { ROBOT, TABLO } from './alt-kat-olcu.js';
import { durusu } from './etek.js';
import { bantModel, delikKesit, kesitSomun, bantSaydam, saydamYer, bantDurus, bantYeri, delikYeri } from './kabuk-dunya.js';
import { bitenRobot, tepsi } from './guc-kati-dunya.js';
import { BoyunDunya } from './boyun-dunya.js';
import { alyan } from '../modeller/baglanti.js';
import { bombe } from '../modeller/kat-parca.js';
const H = hesap(), X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), I_ = () => Q(), KB = 'kb_os', KUTU = OS.bb;
const UZAKLAR = { kabuk: 24, m314: 12, m36: 12, takoz: 26, alyan2: 16, alyan25: 16, alyan3: 16 }, YAKA = { kabuk: 60, takoz: 60, m314: 26, m36: 26 };
/** Tepsideki yerler: [x, z] */
const YER = { vi: [-22, 34], kv: [-76, 34], alyan2: [-55, 78], alyan25: [-14, 78], alyan3: [27, 78] };
/** Yan halkaları (CAD): saydam yerin dışında, bant çevrilince de yerlerinde. Doğru yan ayrıca bütün saydam yerdir (etek-bolum.js uzaklik) */
export const YAN = { it: [350, 0, -70], ust: [110, 330, 0], on: [200, 160, 200], sol: [-420, 150, 0] };
/** İtişin başında bandın yerinden uzaklığı */
const YOL = [OS.boy, 0, 0];
/** Dokuzuncu bölümün sonu */
const BOYUNSON = { yon: 0, p: 10, r: 3, m: 7, c: 11, son: true };
export const tezgah = (sahne) => { tepsi(sahne, TEPSI, null); const h = TEPSI_YER[1], m = mal('#d8b27a', { roughness: 0.75 }); for (const x of [-1, 1]) for (const z of [TEPSI.z[0] + 18, TEPSI.z[1] - 18]) sahne.tepsiG.add(kutu(26, h + 4, 26, m, x * (TEPSI.x - 24), TABLO - h / 2 + 2, z, 2)); };   // tepsi yüksekte, ayakları uzar
/** Robotun içindeki ortadaki sağ etek braketi: yoklanacağı için ayrı tutulur */
function braketAyir(robot) { robot.updateMatrixWorld(true); let en = null; const k = new THREE.Box3(), o = BRAKET.bb; robot.traverse((x) => { if (en || !x.isGroup || x === robot) return; k.setFromObject(x); if ([k.min.x - o[0], k.min.y - o[1], k.min.z - o[2], k.max.y - o[4], k.max.z - o[5]].every((v) => Math.abs(v) < 0.2)) en = x; }); if (!en) throw new Error('robotta orta sağ etek braketi yok'); const p = new THREE.Vector3(), q = Q(); en.matrixWorld.decompose(p, q, V(1, 1, 1)); en.removeFromParent(); en.position.set(0, 0, 0); en.quaternion.identity(); return { g: en, d: { p, q } }; }
/** Sağ yandaki teker takozlarının üst ortası: bandın altındaki takozla karışmasın diye adları yazılır */
function tekerTakozlari(robot) { const k = new THREE.Box3(), b = V(0, 0, 0), l = []; robot.traverse((x) => { if (!x.isGroup || x === robot) return; k.setFromObject(x).getSize(b); if (Math.abs(b.x - 44) < 1 && Math.abs(b.y - 34) < 1 && Math.abs(b.z - 44) < 1 && k.min.x > ROBOT.p[0]) l.push(V((k.min.x + k.max.x) / 2, k.max.y, (k.min.z + k.max.z) / 2)); }); return l.sort((a, b) => b.z - a.z); }
export class EtekDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = TABLO; this.acO = {}; this.egik = 0; this.bek = 0; this.cekT = -1; this.kayda = false; this.denk = 0; this.bantA = 1; this.F = eksenler(V(...ROBOT.p), ROBOT.x, ROBOT.y, ROBOT.z);
    const e = (id, m) => this.ekle(id, m.grup || m), robot = bitenRobot(sahne, V_.boyun, BoyunDunya, BOYUNSON), br = braketAyir(robot); this.robotAg = robot; this.brD = kat(this.F, br.d); e('robot', robot); e('br', br.g); e('tepsi', sahne.tepsiG?.isObject3D ? sahne.tepsiG : new THREE.Group());
    e(KB, bantModel(OS)); this.kesit = delikKesit(OS, OS.delik.find((d) => d.is === 'braket').no, this.n[KB].g); this.kesitS = kesitSomun(BRAKET.flans, 1.5, 2 * M3.adim); this.kesitS.position.copy(this.cad(BRAKET.somun, OS.delik[0].p[1], OS.delik[0].p[2])); this.kesitS.quaternion.copy(this.F.q); sahne.s.add(this.kesitS); this.saydam = saydamYer(OS); sahne.s.add(this.saydam); const s = bantYeri(OS, this.F); this.saydam.position.copy(s.p); this.saydam.quaternion.copy(s.q);
    e('vi', matla({ grup: bombe(M3, OS.vida.boy) })); for (let i = 0; i < 3; i++) e('kv_' + i, matla({ grup: bombe(M3, OS.kisa.boy) })); { const t = new THREE.Group(); t.add(kutu(TAKOZ.x, TAKOZ.h, TAKOZ.z, mal('#9b6b3f', { roughness: 0.8 }), 0, TAKOZ.h / 2, 0, 1.5)); e('tk', t); }
    for (const [a, x, c] of [['alyan2', 2, '#5a9c57'], ['alyan25', 2.5, '#3a7d5a'], ['alyan3', 3, '#d08a2e']]) e(a, alyan(x, c));
  }
  get tekerTakozu() { if (!this.tkL && this.n.robot.g.position.distanceTo(this.F.p) < 1) { this.robotAg.updateMatrixWorld(true); this.tkL = tekerTakozlari(this.robotAg); } return this.tkL || []; }
  cad(x, y, z) { return V(x, y, z).applyQuaternion(this.F.q).add(this.F.p); }
  ay(id) { const [t, i] = id.split('_'); return { t, i: +i || 0 }; }
  takili(id, S) { return id === KB ? S.b.os > 0 : id === 'vi' ? S.b.os > 1 : id === 'tk' ? S.tak : id === 'br'; }
  adi(id, S) { const { t } = this.ay(id), v = this.takili(id, S); return { br: 'braket', kb: v ? 'kabukt:os' : 'kabuk:os', vi: v ? 'm314t' : 'm314', kv: 'm36', tk: v ? 'takozt' : 'takoz' }[t] || id; }
  somut(n) { return { braket: 'br', 'kabuk:os': KB, 'kabukt:os': KB, m314: 'vi', m314t: 'vi', m36: 'kv_0', takoz: 'tk', takozt: 'tk' }[n] || n; }
  // ------------------------------------------------------------ yerler
  cer(id) { const o = this.n[id]; return { p: o.p, q: o.q }; }
  /** Masadaki bandın duruşu: sorulan yön; dört duruşta da kutusu aynı, alt kenarı tezgâhta */
  masada(yon) { return { p: V(MASA[0], TABLO + (KUTU[4] - KUTU[1]) / 2 + 0.2, MASA[2]), q: bantDurus(OS, yon) }; }
  takozYeri(cek = 0) { return { p: this.cad(TAKOZ.p[0] + cek, 0, TAKOZ.p[2]), q: I_() }; }
  acik_(S) { return this.acO.vi ?? (S.b.os > 2 ? 0 : ELLE); }
  hedefDurus(id, S) {
    const { t, i } = this.ay(id), T = V(...TEPSI_YER); switch (t) {
      case 'robot': return this.F; case 'br': return { p: this.brD.p.clone(), q: this.brD.q.clone() }; case 'tepsi': return { p: T, q: I_() }; case 'kb': return S.b.os ? bantYeri(OS, this.F, this.egik) : this.masada(durusu(S)); case 'tk': return S.tak ? this.takozYeri(this.egik > 0 ? TAKOZ.cek : 0) : { p: V(TAKOZ_MASA[0], TABLO + 0.1, TAKOZ_MASA[2]), q: I_() };
      case 'vi': case 'kv': return durus(V(YER[t][0] + i * 13, M3.basR + 0.1, YER[t][1]).add(T), t === 'vi' ? V(0.5, 0, -0.86).normalize() : V(0, 0, -1), Y_) /* uzun vida bakışa yan yatar, küçük ekranda da seçilir */; case 'alyan2': case 'alyan25': case 'alyan3': return durus(V(YER[t][0], { alyan2: 1.6, alyan25: 1.9, alyan3: 2.2 }[t], YER[t][1]).add(T), X_, Z_);
    } return { p: V(0, 0, 0), q: I_() };
  }
  /** Vida bandın üstünde gider: bant dönünce o da döner */
  ana(id, S) { if (id !== 'vi' || !this.takili(id, S) || this.elde === id) return null; const y = delikYeri(OS, 1, { p: V(0, 0, 0), q: I_() }); return { id: KB, d: durus(y.p.addScaledVector(y.n, OS.vida.bas - OS.delik[0].p[0] + this.acik_(S)), y.n, Y_) }; }
  // ------------------------------------------------------------ vida, alyan
  /** Bir hedefin yüzü: vidanın başının oturduğu yer, dışa yön */
  vidaYuz(h) { if (h === 'ps') return { p: this.cad(BRAKET.somun, 121, 0), d: X_.clone(), y: Y_.clone() }; const [t, , no] = h.split(':'); if (t !== 'dl') return null; const y = delikYeri(OS, +no, this.cer(KB)); return { p: +no === 1 ? y.p.addScaledVector(y.n, OS.vida.bas - OS.delik[0].p[0]) : y.p, d: y.n, y: Y_.clone() }; }
  uc(h) { const c = this.V.sigma?.[h], y = c && this.vidaYuz(h); if (!y) return null; const o = this.ucDunya({ p: V(0, 0, 0), q: I_() }, y.p.clone().addScaledVector(y.d, M3.basH + this.acik_(this.S)), y.d.clone(), Y_.clone(), Z_.clone(), M3.yuva, c); o.uzun = !c.kisa; o.bas0 = o.bas.clone(); return (this.sonUc = o); }
  vidaYol(is) { return is.id === 'som' ? { d0: OS.vida.boy, d1: OS.vida.boy - DENEME, adim: M3.adim } : is.tip === 'vida' ? { d0: H.vidaAcik, d1: ELLE, adim: M3.adim } : { d0: 1, d1: 0, adim: 1 }; }
  /** Alyanla sıkarken vida ilerler, alyan da onunla */
  vidaKare(is, k) { this.acO.vi = ELLE * (1 - k); if (this.sonUc) this.sonUc.bas.copy(this.sonUc.bas0).addScaledVector(this.sonUc.d, -ELLE * k); this.n.vi.ana = this.ana('vi', this.S); }
  // ------------------------------------------------------------ yaklaşma, hedef
  yolYeri(yon, uzak = 0) { const d = V(...YOL), u = d.clone().normalize(); return { p: bantYeri(OS, this.F).p.add(d).addScaledVector(u, uzak), q: bantDurus(OS, yon) }; }
  yaklas(n, h, uzak = 0) {
    const [t] = h.split(':'); if (n.startsWith('alyan')) { const c = this.uc(h); return c && this.alyanDurus(n, c.bas, c.d, 60, { uzun: c.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    if (t === 'yol') return this.yolYeri(durusu(this.S), uzak); if (h === 'ta') return this.takozYeri(uzak); if (this.vidaYuz(h)) return this.vidaDurus(h, (h === 'ps' ? OS.vida.boy : n === OS.kisa.nesne ? OS.kisa.boy : H.vidaAcik) + uzak); return null;
  }
  hedefNokta(h, n) {
    if (n?.startsWith('alyan')) { const c = this.uc(h); if (c) return c.bas.clone(); } if (h === 'cek') return this.tut(n); const [t, , y] = h.split(':'); if (t === 'yol') return this.cad(...YAN[y]); if (h === 'ta') return kat(this.takozYeri(), { p: this.tutYerel('tk'), q: I_() }).p; const f = this.vidaYuz(h); return f ? f.p.clone().addScaledVector(f.d, 1) : V(0, 0, 0);
  }
  kayYol() { const b = bantYeri(OS, this.F), a = this.yolYeri(0); return { a, b, yon: V(...OS.it).negate(), boy: OS.boy }; }
  /** İterken bant yarı saydam: braketin ucu ve perçin somun görünsün, 1 numaranın ona denk geldiği an okunsun */
  kayKoy(l, k, gir) { super.kayKoy(l, k, gir); this.kayda = true; }
  cekYol(is) { return is.id === 'gor' ? { yon: X_.clone(), son: TAKOZ.cek } : { yon: X_.clone(), dayan: true }; }
  /** Takoz bandın duvarının altından çıkınca bant vidanın çevresinde döner */
  cekKoy(l) { if (l.id !== 'tk') return false; const bos = TAKOZ.x / 2 - (KUTU[3] - 3 - TAKOZ.p[0]), k = Math.max(0, Math.min(1, (l.mm - bos) / (TAKOZ.cek - bos))); this.egik = H.don * k * k; this.bek = 0; this.cekT = this.zaman; this.koy(KB, bantYeri(OS, this.F, this.egik)); return false; }
  inceleBas(bak) { return { uzak: 1150, egim: 0.18, don: 0.75, yon: [V(bak === 'ic' ? -1 : 1, 0, 0), 0.9] }; }
  /** Yüz bulununca bandın aldığı duruş: dışı saydam yerle aynı, içi onun yarım tur dönmüşü. Eğik durur, kabartmalar yandan seçilir */
  inceleSon(bak) { return bantDurus(OS, bak === 'ic' ? 1 : 0); }
  tutYerel(id) { const { t } = this.ay(id); return { robot: V(0, 300, 0), tepsi: V(0, -8, 160), br: this.cad(BRAKET.bb[3] - 16, BRAKET.bb[4], 0).sub(this.brD.p).applyQuaternion(this.brD.q.clone().invert()), kb: this.S?.b.os ? V(108, -92, 0) : V(69, 62, 0), vi: V(-2, 0, 0), kv: V(-1, 0, 0), tk: V(TAKOZ.x / 2, 17, 0), alyan2: V(15, 34, 0), alyan25: V(17, 38, 0), alyan3: V(18, 44, 0) }[t]?.clone() || V(0, 0, 0); }
  yerinde() { return false; }
  get oynuyor() { return super.oynuyor || this.egik > 0; }
  kur(S, hemen = false) { this.kayda = false; if (hemen || S.b.os !== 1) this.denk = 0; if (hemen || S.b.os !== 2) { this.egik = this.bek = 0; } super.kur(S, hemen); }
  /** Dene ve gör bitti: bant biraz dönük kalsın, görülsün; sonra doğrulur ve takoz geri girer */
  otur(is) { if (is.id === 'gor') this.bek = 1.8; if (is.id === 'it:os') this.denk = 2.6; }
  sonra(S) { this.saydam.visible = !S.b.os && S.brk && S.som; if (!this.serbest.size && !this.elde) this.acO = {}; if (this.n.vi.ana) this.n.vi.ana = this.ana('vi', S) || this.n.vi.ana; }
  kareKendi(dt) { if (this.denk > 0) this.denk -= dt; const a = this.kayda || this.denk > 0 ? 0.26 : 1; if (this.bantA !== a) { this.bantA += (a - this.bantA) * Math.min(1, dt * 7); if (Math.abs(a - this.bantA) < 0.01) this.bantA = a; bantSaydam(this.n[KB].g, this.bantA); }
    if (!this.S || !(this.egik > 0) || this.zaman - this.cekT < 0.1) return; if (this.bek > 0) { this.bek -= dt; return; } this.egik = Math.max(0, this.egik - dt * 11); this.koy(KB, bantYeri(OS, this.F, this.egik)); this.n[KB].h = bantYeri(OS, this.F, 0); if (!this.egik) this.kur(this.S); }
}
