// "Etek" bölümünün üç boyutlu dünyası: dokuzuncu bölümün bittiği robot tekerleklerinin üstünde; yanında küçük tepsi ve sıradaki bant. Bantların modeli, saydam yerleri ve numaraları kabuk-dunya.js'den, kayıtları etek-olcu.js'den.
// Parça adları: kb_<bant> · vi_<bant> braket vidası · kv_<bant>_<delik> kenar vidası · tk_<bant>_<sıra> altındaki takoz · br yoklanan braket · mb, ms, mk acil stopun başı, somunu, kontağı · mkutu geçici kutusu · tu_1, tu_2 A01 ile A02'nin ucu · sw ana anahtar · skutu geçici kutusu · tu_3, tu_4, tu_5 G03, G04, G07'nin ucu.
import * as THREE from 'three';
import { V, mal, kutu } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, eksenler, Q } from './ortak-dunya.js';
import { OS, BANTLAR, ADAYLAR, AS, AL, ACIL, TEL, SALTER, GTEL, SALTER_KUTU, SALTER_MASA, GECICI, ACIL_MASA, bant, BRAKET, TAKOZ, ELLE, DENEME, TEPSI, TEZGAH, TAKOZ_MASA, orta, hesap } from './etek-olcu.js';
import { CEP, vidaOlc, gevsek } from './kabuk-olcu.js';
import { braketDeligi, basvuruNo, dudakNo, vidaAl, takili as yerinde_, parcaYon, vidaKaydi } from './kabuk-kalip.js';
import { ROBOT, TABLO } from './alt-kat-olcu.js';
import { durusu, simdiki, sirada } from './etek.js';
import { bantModel, bantRenk, bantKesiti, delikKesit, yerliSomun, somunYeri, bantSaydam, saydamYer, bantDurus, bantYeri, bantYolda, delikYeri } from './kabuk-dunya.js';
import { bitenRobot, tepsi } from './guc-kati-dunya.js';
import { BoyunDunya } from './boyun-dunya.js';
import { dikler } from '../sigma.js';
import { alyan } from '../modeller/baglanti.js';
import { bombe } from '../modeller/kat-parca.js';
import { mantar, halkaSomun, kontak, geciciKutu, telUcu, telYolu, telAg, KUTU_UST } from '../modeller/acil-stop-parca.js';
import { anahtar, anahtarKutusu, halkaUcu, halkaYolu } from '../modeller/ana-anahtar-parca.js';
const H = hesap(), X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), I_ = () => Q(), KUTU = OS.bb;
const ORTA_AS = orta(AS), DELIK = V(...ACIL.delik.map((v, i) => v - ORTA_AS[i])), TEPE = TEL[1].dinlen[1] + 12;
const ORTA_AL = orta(AL), DELIK_AL = V(...SALTER.delik.map((v, i) => v - ORTA_AL[i])), SRA = (b) => BANTLAR.indexOf(b);
/** Saplamadaki halkanın yeri, anahtarın yerelinde. no: 1 GİRİŞ, 2 ÇIKIŞ; kat: istifteki sırası */
const sapYer = (no, kat = 0) => V(SALTER.sap.x, -SALTER.oy - kat * SALTER.kat, -SALTER.sap.z).multiply(no === 1 ? V(1, 1, 1) : V(-1, 1, -1));
const UZAKLAR = { mantar: 40, anahtar: 46, msomun: 26, tel: 14, kabuk: 24, m314: 12, m36: 12, takoz: 26, alyan2: 16, alyan25: 16, alyan3: 16 }, YAKA = { kabuk: 60, takoz: 60, m314: 26, m36: 26, mantar: 44, anahtar: 50, msomun: 34, tel: 22 };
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
    const e = (id, m) => this.ekle(id, m.grup || m), robot = bitenRobot(sahne, V_.boyun, BoyunDunya, BOYUNSON), br = braketAyir(robot), tahta = (b, i) => { /* uzun takoz bandın geldiği yöne taşar */ const t = new THREE.Group(), z = b.takoz[i], ek = z.ek || 0, yan = Math.abs(z.cek[0]) > 0.5, boy = [TAKOZ.x + (yan ? ek : 0), TAKOZ.z + (yan ? 0 : ek)], d = V(...b.it).applyQuaternion(durus(V(0, 0, 0), V(...z.cek), Y_).q.invert()).multiplyScalar(ek / 2); t.add(kutu(boy[0], TAKOZ.h, boy[1], mal('#9b6b3f', { roughness: 0.8 }), d.x, TAKOZ.h / 2, d.z, 1.5)); return t; }; this.robotAg = robot; this.brD = kat(this.F, br.d); e('robot', robot); e('br', br.g); e('tepsi', sahne.tepsiG?.isObject3D ? sahne.tepsiG : new THREE.Group());
    /** Bant başına: saydamlık, saydam yeri, köşedeki görüntünün delik kesiti ve somunu */ this.b = {};
    for (const b of [...BANTLAR, ...ADAYLAR]) {
      const id = 'kb_' + b.k, no = braketDeligi(b), bn = basvuruNo(b), q = this.b[b.k] = { a: 1 }; e(id, bantModel(b)); if (!BANTLAR.includes(b)) continue; q.saydam = saydamYer(b); { const s = bantYeri(b, this.F); q.saydam.position.copy(s.p); q.saydam.quaternion.copy(s.q); sahne.s.add(q.saydam); }
      q.kesit = delikKesit(b, bn, this.n[id].g); q.somun = yerliSomun(b, this.F); sahne.s.add(q.somun); if (no !== null) { e('vi_' + b.k, matla({ grup: bombe(vidaOlc(b.vida), b.vida.boy) })); } for (const n of dudakNo(b)) e(`kv_${b.k}_${n}`, matla({ grup: bombe(vidaOlc(b.kisa), b.kisa.boy) })); b.takoz.forEach((_, i) => e(`tk_${b.k}_${i}`, tahta(b, i)));
    }
    e('mb', mantar({ cap: ACIL.cap, bas: ACIL.bas })); e('ms', halkaSomun({ cap: ACIL.cap })); e('mk', kontak({ k: ACIL.kontak, o: ACIL.delik, uc: ACIL.uc, un: ACIL.un })); { const g = geciciKutu(), y = GECICI.p[1]; g.add(kutu(80, y, 70, mal('#d8b27a', { roughness: 0.75 }), 0, -y / 2, 0, 3)); e('mkutu', g); }   // kutu, altındaki yükseltmeyle
    e('sw', anahtar(SALTER)); { const g = anahtarKutusu(SALTER_KUTU), y = SALTER_KUTU.p[1]; g.add(kutu(80, y, 70, mal('#d8b27a', { roughness: 0.75 }), 0, -y / 2, 0, 3)); e('skutu', g); }
    this.teller = {}; for (const k of [3, 4, 5]) { e('tu_' + k, halkaUcu(GTEL[k].kod, GTEL[k].r)); const t = this.teller[k] = telAg(GTEL[k].r); sahne.s.add(t.ag); } for (const k of [1, 2]) { e('tu_' + k, telUcu(TEL[k].kod)); const t = this.teller[k] = telAg(); sahne.s.add(t.ag); }
    this.profil = bantKesiti(OS, braketDeligi(OS), this.n.kb_os.g); for (const [a, x, c] of [['alyan2', 2, '#5a9c57'], ['alyan25', 2.5, '#3a7d5a'], ['alyan3', 3, '#d08a2e']]) e(a, alyan(x, c));
  }
  get tekerTakozu() { if (!this.tkL && this.n.robot.g.position.distanceTo(this.F.p) < 1) { this.robotAg.updateMatrixWorld(true); this.tkL = tekerTakozlari(this.robotAg); } return this.tkL || []; }
  cad(x, y, z) { return V(x, y, z).applyQuaternion(this.F.q).add(this.F.p); }
  ay(id) { const [t, k, no] = id.split('_'); return { t, k, no: +no || 0 }; }
  /** Bandın durumu; yalnız aday olarak duran bantta (NL) null */
  x(k, S = this.S) { return S.b[k] || null; }
  /** Tepside kimin uzun vidası duruyor: sıradaki ilk braketli bandın (dolgunun braketi yok) */
  viBant(S) { const i = BANTLAR.indexOf(simdiki(S)); return BANTLAR.slice(i).find((b) => braketDeligi(b) !== null) || BANTLAR[i]; }
  /** Tepside kimin kenar vidaları duruyor: sıradaki ilk binen kenarlı bandın */
  kvBant(S) { const i = BANTLAR.indexOf(simdiki(S)); return BANTLAR.slice(i).find((b) => dudakNo(b).length) || BANTLAR[i]; }
  takili(id, S) { const { t, k, no } = this.ay(id); if (t === 'mb') return S.ac > 1; if (t === 'ms' || t === 'mk') return S.ac > 2; if (t === 'sw') return S.an > 1; if (t === 'tu') return +k > 2 ? S.an > (+k === 3 ? 2 : 3) : S.ac === 4; const x = k && this.x(k, S), b = k && bant(k); return t === 'kb' ? !!x && yerinde_(b, x) : t === 'vi' ? vidaAl(b, x, braketDeligi(b)) > 0 : t === 'kv' ? vidaAl(b, x, no) > 0 : t === 'tk' ? (k === 'os' ? S.tak : x.sec) : t === 'br'; }
  gorunur(id, S) {
    const { t, k } = this.ay(id), s = simdiki(S), son = s === AL; if (t === 'mkutu') return s === AS && !S.ac; if (t === 'skutu') return son && !S.an; if (t === 'sw' || (t === 'tu' && +k > 2)) return son; if (/^(mb|ms|mk|tu)$/.test(t)) return SRA(s) >= SRA(AS); if (!k) return true; const x = this.x(k, S), sor = !S.b[s.k].sec; switch (t) {
      case 'kb': return !!x?.yer || k === s.k || (sor && !!s.aday?.includes(k)); case 'vi': return k === this.viBant(S).k || this.takili(id, S); case 'kv': return k === this.kvBant(S).k || this.takili(id, S); case 'tk': return k === 'os' || sirada(bant(k), S);
    } return true;
  }
  adi(id, S) { const { t, k } = this.ay(id), v = this.takili(id, S); if (t === 'kb' && !v) return (sirada(bant(k), S) ? 'kabuk:' : 'aday:') + k; return { br: 'braket', kb: 'kabukt:' + k, vi: v ? 'm314t:' + k : 'm314', kv: v ? 'm36t:' + k : 'm36', tk: k !== 'os' ? 'takozt:' + k : v ? 'takozt' : 'takoz', mb: v ? 'mantart' : 'mantar', ms: v ? 'msomunt' : 'msomun', mk: v ? 'mkontakt' : 'mkontak', sw: v ? 'anahtart' : 'anahtar', tu: 'tel:' + k }[t] || id; }
  somut(n) {
    if (this.n[n]) return n; const [a, k] = n.split(':'), S = this.S; if (/^(kabukt?|aday)$/.test(a)) return 'kb_' + k; if (a === 'm314t') return 'vi_' + k; if (a === 'm314') return 'vi_' + (S ? this.viBant(S).k : 'os'); if (a === 'tel') return 'tu_' + k; const m = { anahtar: 'sw', mantar: 'mb', msomun: 'ms', mkontak: 'mk' }[a.replace(/t$/, '')]; if (m) return m; if (a === 'takozt' || a === 'takoz') return `tk_${k || 'os'}_0`; if (a === 'braket') return 'br';
    if (/^m36t?$/.test(a)) { const b = k ? bant(k) : S ? this.kvBant(S) : BANTLAR.find((q) => dudakNo(q).length), l = dudakNo(b); return `kv_${b.k}_${(S && l.find((no) => (vidaAl(b, S.b[b.k], no) > 0) === !!k)) || l[0]}`; } return n;
  }
  /** Vida götürüldüğü deliğe gider: istenen numaranın vidası ele geçer */
  hedefNesne(n, h) { const [t, k, no] = h.split(':'), id = `kv_${k}_${no}`; return n === 'm36' && t === 'dl' && this.n[id] && !bant(k).toplu ? id : null; }
  // ------------------------------------------------------------ yerler
  cer(id) { const o = this.n[id]; return { p: o.p, q: o.q }; }
  /** Masadaki bandın duruşu: sorulan yön; dört duruşta da kutusu aynı, alt kenarı tezgâhta */
  masada(yon, b = simdiki(this.S)) { const [x, , z] = TEZGAH[b.k].masa, ek = yon < 2 ? 0 : b === AS && this.S.ac > 1 ? ACIL.bas.h : b === AL && this.S.an > 1 ? SALTER.kol.h : 0; /* baş aşağıda mantarın ya da anahtarın kolunun üstünde durur */ return { p: V(x, TABLO + (KUTU[4] - KUTU[1]) / 2 + 0.2 + ek, z), q: bantDurus(b, yon) }; }
  /** Seçerken yanında duran karışan bant */
  adayda(k, S) { const s = simdiki(S), [x, , z, a] = TEZGAH[s.k].aday?.[s.aday.indexOf(k)] || [...(TEZGAH[k]?.masa || TEZGAH.os.masa), 0]; return { p: V(x, TABLO + (KUTU[4] - KUTU[1]) / 2 + 0.2, z), q: Q().setFromAxisAngle(Y_, a * Math.PI / 180) }; }
  // ---- acil stop: deliğin ağzı bandın üstünde; kutudayken kutunun kapağında, sökülünce masada
  /** Mantarın (ve kontağın) duruşu, bant d duruşundayken */
  mantarYeri(d = this.cer('kb_as')) { return kat(d, { p: DELIK.clone(), q: I_() }); }
  kutuYeri() { return kat(this.F, { p: V(...GECICI.p), q: Q().setFromAxisAngle(Y_, GECICI.don * Math.PI / 180) }); }
  acilYer(t, S) {
    if (!S.ac) { const k = this.kutuYeri(), m = kat(k, { p: V(0, KUTU_UST, 0), q: Q().setFromAxisAngle(Y_, Math.PI / 2) }); /* kontağın vidaları kutunun açık önüne bakar */ return t === 'ms' ? kat(m, { p: V(0, -3, 0), q: durus(V(0, 0, 0), V(0, -1, 0), X_).q }) : m; }
    const y = (k, h, q = I_()) => ({ p: V(ACIL_MASA[k][0], TABLO + h, ACIL_MASA[k][1]), q }); return t === 'mb' ? y('bas', 22) : t === 'ms' ? y('somun', 0.4, durus(V(0, 0, 0), Y_, X_).q) : y('kontak', ACIL.delik[1] - ACIL.kontak[1]);
  }
  // ---- ana anahtar: kutudayken kutunun kapağında, saplamaları robota dik; sökülünce masada saplamalarının üstünde
  salterYeri(d = this.cer('kb_al')) { return kat(d, { p: DELIK_AL.clone(), q: I_() }); }
  skutuYeri() { return kat(this.F, { p: V(...SALTER_KUTU.p), q: Q().setFromAxisAngle(Y_, SALTER_KUTU.don * Math.PI / 180) }); }
  salterDur(S) { return S.an ? { p: V(SALTER_MASA[0], TABLO + SALTER.plaka + SALTER.govde.h + SALTER.sap.h + 0.2, SALTER_MASA[1]), q: I_() } : kat(this.skutuYeri(), { p: V(0, SALTER_KUTU.h, 0), q: Q().setFromAxisAngle(Y_, -Math.atan2(SALTER.sap.z, SALTER.sap.x)) }); } /* kutuda saplamalar yan yana, açık önünden ikisi de görünür */
  /** Saplamadaki halkanın dünyadaki yeri */
  sapYeri(no, kat_ = 0) { const m = this.cer('sw'); return sapYer(no, kat_).applyQuaternion(m.q).add(m.p); }
  /** Saplamaların ekrandaki adı ve yeri: [ad, nokta], GİRİŞ önce */
  sapYazi() { return [1, 2].map((no) => [SALTER.ad[no], this.sapYeri(no)]); }
  /** Bağlı tel: anahtarda; değilse uçları sigorta kutusunun üstünde; bant açıkta beklerken arkadaki aralıktan dışarıda, elin altında. uzak: saplamanın altında, ona doğru gelirken */
  gTelYer(k, S, uzak = 0, no = GTEL[k].sp) { const t = GTEL[k]; if (!S.an || this.takili('tu_' + k, S) || uzak) { const p = this.sapYeri(no, t.kat); p.y -= uzak; return durus(p, S.an ? V(...t.yon).applyQuaternion(this.F.q) : V(-1, 0, 0).applyQuaternion(this.F.q), Y_); } return this.telAralik(S) ? durus(this.cad(...t.aralik), V(0, 0, -1).applyQuaternion(this.F.q), Y_) : durus(this.cad(...t.dinlen), V(-1, 0, 0), Y_); }
  telAralik(S) { return S.b.al.yer === 1; }
  /** Telin çizilen yolu; ortası bağlıyken kayıttan (bant açıktaysa onunla yarı yarıya kayar), değilse iki ucun arasından */
  gTelYolu(k) { const t = GTEL[k], o = this.n['tu_' + k], yon = X_.clone().applyQuaternion(o.q), bas = this.cad(...t.bas), cik = this.cad(...t.cik), son = o.p.clone(), bag = this.S.an && this.takili('tu_' + k, this.S) && this.elde !== 'tu_' + k, ara = bag ? this.cad(...t.ara).addScaledVector(this.cer('sw').p.clone().sub(this.cad(...SALTER.delik)), 0.5) : this.S.an ? cik.clone().lerp(son.clone().addScaledVector(yon, -44), 0.5) : this.cad(-92, cik.y - this.F.p.y + 6, -232 - 8 * (k - 3)) /* kutudayken arka dolgunun solundaki açıklıktan çıkar */; if (!bag && this.S.an) ara.y = Math.max(ara.y, this.F.p.y + t.dinlen[1] + 6); return halkaYolu(bas, cik, ara, son, yon); }
  /** Kontağın no numaralı vidası: ağzı ve dışa yönü (dünya) */
  ucYeri(no) { const m = this.cer('mk'); return { p: V(...ACIL.uc[no]).sub(V(...ACIL.delik)).applyQuaternion(m.q).add(m.p), n: V(...ACIL.un).applyQuaternion(m.q) }; }
  /** Tel ucunun duruşu: vidada (uzak: önünde) ya da sigorta kutusunun üstünde yatık */
  telYer(k, S, uzak = 0, no) { if (k > 2) return this.gTelYer(k, S, uzak, no); no ??= k; const y = S.ac === 0 || S.ac === 4 || uzak !== 0 ? this.ucYeri(no) : null; if (y) return durus(y.p.addScaledVector(y.n, 2 + uzak), y.n.negate(), Y_); return durus(this.cad(...TEL[k].dinlen), V(0, 0, -1), Y_); }
  telCiz() { for (const k of [3, 4, 5]) { const t = this.teller[k]; t.ag.visible = this.n['tu_' + k].g.visible; if (t.ag.visible) { t.yol = this.gTelYolu(k); t.ciz(t.yol); } } for (const k of [1, 2]) { const t = this.teller[k], o = this.n['tu_' + k]; t.ag.visible = o.g.visible; if (!t.ag.visible) continue; t.yol = telYolu(this.cad(...TEL[k].bas), this.cad(...TEL[k].cik), o.p.clone(), X_.clone().applyQuaternion(o.q), this.F.p.y + TEPE); t.ciz(t.yol); } }
  /** Yolunun i. parçasında, yerine mm kala (i yoksa son parça) */
  yolda(b, mm, i) { return bantYolda(b, this.F, mm, i); }
  takozYeri(cek = 0, b = OS, i = 0) { const t = b.takoz[i], c = V(...t.cek); return { p: this.cad(...t.p).addScaledVector(c, cek), q: durus(V(0, 0, 0), c, Y_).q }; }
  /** Vidanın başının altındaki açıklık: canlı (çevrilirken) ya da durumuna göre */
  acik_(id, S) { const { t, k, no } = this.ay(id), b = bant(k); return this.acO[id] ?? [ELLE, ELLE, 0, gevsek(b.vida), 0][Math.max(0, vidaAl(b, S.b[k], t === 'vi' ? braketDeligi(b) : no))]; }
  hedefDurus(id, S) {
    const { t, k, no } = this.ay(id), b = k && t !== 'tu' && bant(k), x = b && this.x(k, S), T = V(...TEZGAH[simdiki(S).k].tepsi); switch (t) {
      case 'mb': case 'ms': case 'mk': return this.acilYer(t, S); case 'mkutu': return this.kutuYeri(); case 'sw': return this.salterDur(S); case 'skutu': return this.skutuYeri(); case 'tu': return this.telYer(+k, S);
      case 'robot': return this.F; case 'br': return { p: this.brD.p.clone(), q: this.brD.q.clone() }; case 'tepsi': return { p: T, q: I_() };
      case 'kb': return !x ? this.adayda(k, S) : yerinde_(b, x) ? bantYeri(b, this.F, k === 'os' ? this.egik : 0) : x.yer ? this.yolda(b, b.yolu[x.yer - 1][1], x.yer - 1) : simdiki(S) === b ? this.masada(durusu(S, k), b) : this.adayda(k, S);
      case 'tk': return k === 'os' && !S.tak ? { p: V(TAKOZ_MASA[0], TABLO + 0.1, TAKOZ_MASA[2]), q: I_() } : this.takozYeri(x.tc ? YANDA + (b.takoz[no].ek || 0) : k === 'os' && this.egik > 0 ? TAKOZ.cek : 0, b, no);
      case 'vi': case 'kv': { const l = dudakNo(b), ara = Math.max(10.5, Math.min(13, 42 / (l.length - 1))), i = t === 'kv' ? l.indexOf(no) * ara : 0, yat = TEZGAH[simdiki(S).k].yat, y = yat && V(yat[0], 0, yat[1]).normalize(), p = V(YER[t][0] + (y ? 0 : i), vidaOlc(t === 'vi' ? b.vida : b.kisa).basR + 0.1, YER[t][1]).add(T); if (y && t === 'kv') p.addScaledVector(y, i - Math.max(21, ara * (l.length - 1) / 2)).add(V(21, 0, 0)); /* sıra da bakışa yan: vidalar birbirinin arkasında kalmaz */ return durus(p, y || (t === 'vi' ? V(0.5, 0, -0.86).normalize() : V(0, 0, -1)), Y_); } case 'alyan2': case 'alyan25': case 'alyan3': return durus(V(YER[t][0], { alyan2: 1.6, alyan25: 1.9, alyan3: 2.2 }[t], YER[t][1]).add(T), X_, Z_);
    } return { p: V(0, 0, 0), q: I_() };
  }
  /** Vida bandın üstünde gider: bant dönünce o da döner */
  ana(id, S) {
    const { t, k, no } = this.ay(id); if (/^m[bsk]$/.test(t)) return !this.takili(id, S) || this.elde === id ? null : { id: 'kb_as', d: { p: DELIK.clone().add(V(0, t === 'ms' ? -ACIL.plaka : 0, 0)), q: t === 'ms' ? durus(V(0, 0, 0), V(0, -1, 0), X_).q : I_() } }; if (t === 'sw') return S.an < 2 || this.elde === id ? null : { id: 'kb_al', d: { p: DELIK_AL.clone(), q: I_() } }; if (t === 'tu' && +k > 2) return !this.takili(id, S) || this.elde === id ? null : { id: 'kb_al', d: durus(sapYer(GTEL[k].sp, GTEL[k].kat).add(DELIK_AL), V(...GTEL[k].yon), Y_) }; if (t === 'tu') return S.ac !== 4 || this.elde === id ? null : { id: 'kb_as', d: this.telBantta(+k) };
    if ((t !== 'vi' && t !== 'kv') || !this.takili(id, S) || this.elde === id) return null; const b = bant(k), y = delikYeri(b, t === 'vi' ? braketDeligi(b) : no, { p: V(0, 0, 0), q: I_() }); return { id: 'kb_' + k, d: durus(y.p.addScaledVector(y.n, this.acik_(id, S) - (t === 'vi' ? CEP : 0)), y.n, Y_) }; }
  /** Bağlı tel ucu, bandın kendi yerelinde */
  telBantta(k) { const p = V(...ACIL.uc[k]).sub(V(...ORTA_AS)), n = V(...ACIL.un); return durus(p.addScaledVector(n, 2), n.clone().negate(), Y_); }
  anaYenile() { for (const id in this.n) if (this.n[id].ana) { const a = this.ana(id, this.S); if (a) this.n[id].ana = a; } }
  // ------------------------------------------------------------ vida, alyan
  /** Deliğin vidası */
  vidaId(h) { const [, k, no] = h.split(':'); return +no === braketDeligi(bant(k)) ? 'vi_' + k : `kv_${k}_${no}`; }
  /** Bir hedefin yüzü: vidanın başının oturduğu yer, dışa yön. Kalan vidalar sıradaki boş delikten başlar */
  vidaYuz(h) {
    if (h === 'ps') { const s = somunYeri(OS); return { p: this.cad(...s.p), d: V(...s.n), y: Y_.clone() }; } if (h === 'pa' || h === 'pd') { const m = this.mantarYeri(), d = V(0, h === 'pa' ? -1 : 1, 0).applyQuaternion(m.q); return { p: m.p.addScaledVector(d, h === 'pa' ? ACIL.plaka : 0), d, y: X_.clone().applyQuaternion(m.q) }; } const [t, k, n] = h.split(':'); if (t !== 'dl') return null; const b = bant(k), no = n === 'kalan' ? dudakNo(b).find((q) => !vidaAl(b, this.S.b[k], q)) ?? dudakNo(b).at(-1) : +n;
    const y = delikYeri(b, no, this.cer('kb_' + k)); return { p: no === braketDeligi(b) ? y.p.addScaledVector(y.n, -CEP) : y.p, d: y.n, y: Y_.clone() };
  }
  uc(h) {
    const c = this.V.sigma?.[h], y = c && this.vidaYuz(h); if (!y) return null; const [, k, no] = h.split(':'), m = vidaOlc(vidaKaydi(bant(k), +no)), [u, v] = c.yay && c.yay[1] < 360 ? dikler(y.d.toArray()).map((q) => V(...q)) : [Y_.clone(), y.d.clone().cross(Y_).normalize()], o = this.ucDunya({ p: V(0, 0, 0), q: I_() }, y.p.clone().addScaledVector(y.d, m.basH + this.acik_(this.vidaId(h), this.S)), y.d.clone(), u, v, m.yuva, c); o.uzun = !c.kisa; o.bas0 = o.bas.clone(); return (this.sonUc = o);
  }
  vidaYol(is) { const adim = vidaOlc(is.nesne === OS.kisa.nesne ? OS.kisa : OS.vida).adim; return is.id === 'ms:as' ? { d0: 18, d1: 0, adim: 6 } : is.id === 'som' ? { d0: OS.vida.boy, d1: OS.vida.boy - DENEME, adim } : is.nesne.startsWith('alyan') ? { d0: 1, d1: 0, adim: 1 } : { d0: is.nesne === OS.kisa.nesne ? H.kisaAcik : H.vidaAcik, d1: ELLE, adim }; }
  /** Alyanla sıkarken vida ilerler, gevşetirken geri çıkar; alyan da onunla */
  vidaKare(is, k) { const id = this.vidaId(is.hedef), g = gevsek(bant(is.hedef.split(':')[1]).vida), [a, e] = is.ters ? [0, g] : is.id.startsWith('tam:') ? [g, 0] : [ELLE, 0]; this.acO[id] = a + (e - a) * k; if (this.sonUc) this.sonUc.bas.copy(this.sonUc.bas0).addScaledVector(this.sonUc.d, (e - a) * k); this.anaYenile(); }
  /** Tek harekette birkaç vida: elle takılacak kalanlar ya da sırayla sıkılacak kenar vidaları */
  toplu(is, S) { const k = is.id.split(':')[1], b = bant(k), l = dudakNo(b).map((no) => `dl:${k}:${no}`); return is.nesne.startsWith('alyan') ? l.map((h) => ({ ac: this.vidaId(h), ...this.uc(h) })) : l.filter((h) => !vidaAl(b, S.b[k], +h.split(':')[2])).map((h) => ({ id: this.vidaId(h), h, ac: ELLE, yuz: this.vidaYuz(h) })); }
  donen(is, S) { return is.tip === 'toplu' && !is.nesne.startsWith('alyan') ? this.toplu(is, S).slice(1).map((c) => c.id) : []; }
  topluKare(is, i, w, tp) { if (tp[0].id) { for (let j = 0; j < i; j++) this.koy(tp[j + 1].id, this.vidaDurus(tp[j].h, tp[j].ac, null, tp[j])); return; } tp.forEach((c, j) => { const k = j < i ? 1 : j === i ? w : 0; this.acO[c.ac] = ELLE * (1 - k); c.bas.copy(c.bas0).addScaledVector(c.d, -ELLE * k); }); this.anaYenile(); }
  // ------------------------------------------------------------ yaklaşma, hedef
  yaklas(n, h, uzak = 0) {
    const [t, k] = h.split(':'); if (n.startsWith('alyan')) { const c = this.uc(h); return c && this.alyanDurus(n, c.bas, c.d, 60, { uzun: c.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    if (t === 'yol') { const b = bant(k); return { p: this.yolda(b, b.yolu[0][0] + uzak, 0).p, q: bantDurus(b, durusu(this.S, k)) }; } if (t === 'otur') return this.yolda(bant(k), 0); if (n === 'mantar') { const m = this.mantarYeri(), y = Y_.clone().applyQuaternion(m.q); return { p: m.p.addScaledVector(y, h === 'pd' ? uzak : -ACIL.bas.h - ACIL.plaka - 40 - uzak), q: m.q }; } if (n === 'anahtar') { const m = this.salterYeri(); return { p: m.p.addScaledVector(Y_.clone().applyQuaternion(m.q), h === 'sa' ? -uzak : SALTER.plaka + SALTER.govde.h + SALTER.sap.h + 12 + uzak), q: m.q }; } if (t === 'sp') return this.telYer(+n.split(':')[1], this.S, uzak + 0.01, +k); if (n === 'msomun') return this.vidaDurus(h, (h === 'pd' ? ACIL.bas.h + 8 : 18) + uzak); if (t === 'tb') return this.telYer(+n.split(':')[1], this.S, uzak + 0.01, +k); if (h === 'ta') return this.takozYeri(uzak); if (this.vidaYuz(h)) return this.vidaDurus(h, (h === 'ps' ? OS.vida.boy : n === OS.kisa.nesne ? OS.kisa.boy : H.vidaAcik) + uzak); return null;
  }
  hedefNokta(h, n) {
    if (n?.startsWith('alyan')) { const c = this.uc(h); if (c) return c.bas.clone(); } if (h === 'cek' || h === 'sec') return this.tut(n); if (h === 'pd' || h === 'pa') { const f = this.vidaYuz(h); return f.p.addScaledVector(f.d, h === 'pd' ? 14 : n === 'mantar' ? 60 : 8); } if (h === 'sa' || h === 'su') { const m = this.salterYeri(); return m.p.addScaledVector(Y_.clone().applyQuaternion(m.q), h === 'su' ? 14 : -SALTER.plaka - SALTER.govde.h - 20); } const [t, k, y] = h.split(':'); if (t === 'sp') return this.sapYeri(+k); if (t === 'tb') return this.ucYeri(+k).p; if (t === 'yol') return this.cad(...bant(k).yan[y]); if (t === 'otur') { const b = bant(k), d = this.yolda(b, 0); return V(...b.tut[1]).applyQuaternion(d.q).add(d.p); } if (h === 'ta') return kat(this.takozYeri(), { p: this.tutYerel('tk_os_0'), q: I_() }).p; const f = this.vidaYuz(h); return f ? f.p.clone().addScaledVector(f.d, 1) : V(0, 0, 0);
  }
  kayYol(is, h) { const b = bant(h.split(':')[1]), i = is.parca || 0, [bas, son] = b.yolu[i]; return { a: this.yolda(b, bas, i), b: this.yolda(b, son, i), yon: V(...parcaYon(b, i)).applyQuaternion(this.F.q).negate(), boy: bas - son }; }
  /** İterken bant yarı saydam: braketin ucu ve perçin somun görünsün, braket numarasının ona denk geldiği an okunsun */
  kayKoy(l, k, gir) { super.kayKoy(l, k, gir); this.kayda = this.ay(l.id).k; }
  cekYol(is) { if (is.id === 'sok:al') /* halka saplamadan aşağı çıkar */ return { yon: V(0, -1, 0), son: 24 }; if (is.nesne.startsWith('tel')) return { yon: this.ucYeri(+is.nesne.split(':')[1]).n, son: 45 }; const z = is.nesne.startsWith('takoz') && bant(is.nesne.split(':')[1] || 'os').takoz[0]; return z ? { yon: V(...z.cek), son: TAKOZ.cek + (z.ek || 0) } : { yon: X_.clone(), dayan: true }; }
  /** Dene ve gör: takoz bandın duvarının altından çıkınca bant vidanın çevresinde döner. Komşusu bağlıyken dönmez */
  cekKoy(l) { if (l.is?.id !== 'gor') return false; const bos = TAKOZ.x / 2 - (KUTU[3] - 3 - TAKOZ.p[0]), k = Math.max(0, Math.min(1, (l.mm - bos) / (TAKOZ.cek - bos))); this.egik = H.don * k * k; this.bek = 0; this.cekT = this.zaman; this.koy('kb_os', bantYeri(OS, this.F, this.egik)); return false; }
  /** Bant durduğu yerde, tezgâhtan kaldırılıp çevrilir: tekerden uzakta, önünde parça yok */
  inceleYeri() { return this.masada(0, OS).p.add(V(0, 78, 0)); }
  inceleBas(bak) { return { uzak: 1150, egim: 0.18, don: 0.75, yon: [V(bak === 'ic' ? -1 : 1, 0, 0), 0.9] }; }
  /** Yüz bulununca bandın aldığı duruş: dışı saydam yerle aynı, içi onun yarım tur dönmüşü. İçi bakışa eğik durur: kalın yer ve kabartmalar yandan, çıkıntı olarak seçilir */
  inceleSon(bak) { return bak === 'ic' ? Q().setFromAxisAngle(Y_, IC_EGIK).multiply(bantDurus(OS, 1)) : bantDurus(OS, 0); }
  tutYerel(id) { const { t, k, no } = this.ay(id); if (t === 'tu' && +k > 2) return V(+k === 4 && this.S && !this.S.an ? -30 : -18, 0, 0); /* kutudayken G03 kablosu G04'ün saplama ucunun önünden geçer, geriden tutulur */ if (t === 'kb') return V(...(bant(k).tut || [[60, 62, 0]])[this.S && this.x(k)?.yer ? 1 : 0]); return { mb: V(0, 16, 0), ms: V(2, 0, 0), mk: V(0, -36, 0), mkutu: V(0, 40, 33), sw: V(0, this.S && !this.S.an ? 15 : -28, 0) /* kutudayken yalnız kolu açıkta */, skutu: V(0, 50, 0), tu: V(-6, 0, 0), robot: V(0, 300, 0), tepsi: V(0, -8, 160), br: this.cad(BRAKET.bb[3] - 16, BRAKET.bb[4], 0).sub(this.brD.p).applyQuaternion(this.brD.q.clone().invert()), vi: V(-2, 0, 0), kv: V(-1, 0, 0), tk: V(TAKOZ.x / 2 + (t === 'tk' && bant(k).takoz[no].ek || 0), 17, 0) /* uzun takozda dış uç */, alyan2: V(15, 34, 0), alyan25: V(17, 38, 0), alyan3: V(18, 44, 0) }[t]?.clone() || V(0, 0, 0); }
  /** Yarısı itilmiş bant durduğu yerden sürülür */
  yerinde(o) { return !!o.yerinde; }
  get oynuyor() { return super.oynuyor || this.egik > 0; }
  /** Sıra öbür banda geçince tepsi ve yeni bantlar robotun o yanında hazır durur: üstünden uçarak gitmez */
  kur(S, hemen = false) {
    const s = simdiki(S), d = this.denkB, gec = hemen || (!!this.sonB && this.sonB !== s.k); this.sonB = s.k; this.kayda = null; if (gec || !d || !yerinde_(d, S.b[d.k]) || vidaAl(d, S.b[d.k], basvuruNo(d)) > 0) this.denk = 0; if (hemen || vidaAl(OS, S.b.os, braketDeligi(OS)) !== 1) this.egik = this.bek = 0; super.kur(S, gec);
  }
  /** Dene ve gör bitti: bant biraz dönük kalsın, görülsün; sonra doğrulur ve takoz geri girer */
  otur(is) { if (is.id === 'gor') this.bek = 1.8; if (is.id.startsWith('it:')) { const b = bant(is.id.split(':')[1]); if ((is.parca || 0) === b.yolu.length - 1) { this.denk = 2.6; this.denkB = b; } } }
  sonra(S) { const s = simdiki(S); for (const b of [...BANTLAR, ...ADAYLAR]) { const q = this.b[b.k], x = this.x(b.k, S); bantRenk(this.n['kb_' + b.k].g, b, !sirada(b, S)); if (q.saydam) q.saydam.visible = b === s && x.sec && !x.yer && S.brk && S.som && (b !== AS || S.ac > 2) && (b !== AL || S.an > 1); } for (const [no, m] of Object.entries(this.n.sw.g.userData.somun)) m.visible = !S.an || S.an > (+no === 1 ? 2 : 3); if (!this.serbest.size && !this.elde) this.acO = {}; this.anaYenile(); this.telCiz(); }
  kareKendi(dt) {
    this.telCiz();
    if (this.denk > 0) this.denk -= dt; for (const b of BANTLAR) { const q = this.b[b.k], a = this.kayda === b.k || (this.denk > 0 && this.denkB === b) ? 0.26 : 1; if (q.a !== a) { q.a += (a - q.a) * Math.min(1, dt * 7); if (Math.abs(a - q.a) < 0.01) q.a = a; bantSaydam(this.n['kb_' + b.k].g, q.a); } }
    if (!this.S || !(this.egik > 0) || this.zaman - this.cekT < 0.1) return; if (this.bek > 0) { this.bek -= dt; return; } this.egik = Math.max(0, this.egik - dt * 11); this.koy('kb_os', bantYeri(OS, this.F, this.egik)); this.n.kb_os.h = bantYeri(OS, this.F, 0); if (!this.egik) this.kur(this.S);
  }
}
