// Tezgâh dünyası: robotsuz dersler (enerjili ölçüm, ayar, küçük parça sınama). Dersin SAHNE verisini okur; ders için ayrı dünya kodu yazılmaz. Birimler mm, masa üstü MASA.
// SAHNE: { is: [x, z] (çalışma yeri), parcalar: { kimlik: { model, sec, ad, gorev, yerde, duzen: ['kart', …] (hangi düzenlerde görünür), yer: [x, y (masadan), z] | bekle / bitti (kart sırası), don: [rx, ry, rz], guduk: { uç: yön } (klemense sıkılmış kısa tel) } },
//          tasinir: { kimlik: { model, sec, ad, yer, don, duzen, uc } }, teller: [{ duzen, renk, r, a: 'parça:uç' | [x, y, z], b, ar: [[…], […]] (Bézier ara noktaları, dünya) }], ayar: { V, A, xl } (bir turda kaç birim) }
// Durum: duzen, is (elde çalışılan kart)   bitti[kart]   cevrik[kart]   boya[kart]   et[kart]   p[taşınır]: konduğu yer   ucTipi: 'kiskac' | 'igne'   + enerji.js alanları (cikis, kay, kis, ayar, u33, prob)
import * as THREE from 'three';
import { Dunya, Parca, MASA } from '../../dunya.js';
import { PARCALAR } from '../../parca-kayit.js';
import { V } from '../../yardim.js';
import { Tel } from '../../tel.js';
import { EK_AD } from '../../adlar.js';
import { olc } from '../../devre.js';
import { tezgahCoz } from './enerji.js';
import './dunya-kalip.js';                          // k-etiket
const V3 = (a) => V(...a), DON = (r = [0, 0, 0]) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), ASAGI = V(0, -1, 0);

/** Kıskaçlı ölçü ucu: kıskaç modeli, ölçü ucunun eksenlerinde (uç −Y, kablo +Y) */
PARCALAR['prob-kiskac'] = { bilgi: { kimlik: 'prob-kiskac', ad: 'Kıskaçlı ölçü ucu', gorev: 'Teli ısırır, elin boşta kalır.' }, yap(T, y, { renk = 'kirmizi' } = {}) {
  const m = PARCALAR.kiskac.yap(T, y, { renk, kablo: 14, tel: 1.6 }), g = new THREE.Group(), q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2); m.grup.quaternion.copy(q); g.add(m.grup);
  const c = (u) => ({ ...u, konum: u.konum.clone().applyQuaternion(q), yon: u.yon.clone().applyQuaternion(q) }); return { grup: g, uclar: { uc: { ...c(m.uclar.uc), tel: undefined }, tel: c(m.uclar.tel) }, oynar: m.oynar, ac: m.ac, tut: m.tut };
} };

export class DunyaTezgah extends Dunya {
  constructor(sahne, veri, motor, kamera) {
    super(sahne, veri, motor, kamera); const D = (this.D = motor.ders.sahne), gizli = (p) => { p.hG = 0; p.u.gor.value = 0; p.grup.visible = false; return p; };
    for (const p of this.parcalar) gizli(p); this.robotParca = this.parcalar.filter((p) => !Object.values(this.alet).includes(p) && !Object.values(this.prob).includes(p)); this.espBagli = false;
    for (const [k, b] of Object.entries(D.robotYeri || {})) { const y = sahne.yer[b]; if (y) this.YER[k] = V((y[0] + y[3]) / 2, (y[1] + y[4]) / 2, (y[2] + y[5]) / 2); }
    this.P = {}; this.tas = {}; this.k = {}; this.gud = {}; this.artikV = {}; this.ayarG = null; this.yuzeyler = [];
    for (const [k, o] of Object.entries(D.parcalar)) { const p = (this.P[k] = gizli(new Parca(this, o.model, o.sec || {}, { ad: o.ad, gorev: o.gorev }))); EK_AD['kart:' + k] = o.tutAd || o.ad; if (o.guduk) this.gudukKur(k, p, o.guduk); if (o.yuzey) this.yuzeyler.push(p); }
    for (const [k, o] of Object.entries(D.tasinir || {})) { this.tas[k] = gizli(new Parca(this, o.model, o.sec || {}, { ad: o.ad, gorev: o.gorev })); EK_AD['p:' + k] = o.tutAd || o.ad; }
    // kaynağın iki kıskacı ve ölçü aletinin kıskaçlı uçları
    for (const [r, ad] of [['kirmizi', 'arti'], ['siyah', 'eksi']]) { this.k[ad] = gizli(new Parca(this, 'kiskac', { renk: r, kablo: 14, tel: 1.6 }, { ad: r === 'kirmizi' ? 'Kaynağın kırmızı kıskacı (+)' : 'Kaynağın siyah kıskacı (−)', gorev: r === 'kirmizi' ? 'Kaynağın artısını taşır.' : 'Kaynağın eksisini taşır.' })); EK_AD['k:' + ad] = r === 'kirmizi' ? 'kaynağın kırmızı kıskacı' : 'kaynağın siyah kıskacı'; this.k[ad].tel = this.sabitTel(r === 'kirmizi' ? '#c4242b' : '#1b1c1e', 1.5, [r === 'kirmizi' ? 'Kaynağın kırmızı kablosu' : 'Kaynağın siyah kablosu', 'Kaynaktan kıskaca gider.']); }
    this.probI = this.prob; this.probK = {}; for (const r of ['kirmizi', 'siyah']) this.probK[r] = gizli(new Parca(this, 'prob-kiskac', { renk: r }, { ad: r === 'kirmizi' ? 'Kırmızı ölçü ucu' : 'Siyah ölçü ucu', gorev: r === 'kirmizi' ? 'Aletin VΩ yuvasından gelir.' : 'Aletin COM yuvasından gelir.' }));
    this.alet.boya = gizli(new Parca(this, 'boya', { parca: 'firca' }, { ad: 'Mühür boyası fırçası', gorev: 'Ayarı bitmiş vidayı mühürler.' })); EK_AD['alet:boya'] = 'boya fırçası'; EK_AD['dugme:V'] = 'VOLTAJ düğmesi'; EK_AD['dugme:A'] = 'AKIM düğmesi'; EK_AD['dugme:cikis'] = 'çıkış düğmesi';
    this.teller2 = (D.teller || []).map((o) => ({ o, t: this.sabitTel(o.renk, o.r || 0.85, [o.ad, o.gorev]) }));
  }
  sabitTel(renk, r, ad) { const t = this.telEkle(new Tel({ kimlik: 'tezgah', renk, r })); t.sabit = t.engelsiz = true; t.grup.visible = false; t.grup.userData.ad = ad; return t; }
  /** Klemensten çıkan kısa tel: ucu birkaç mm soyuk. yon: [dışa, yukarı, yana] mm */
  gudukKur(k, p, l) {
    const g = new THREE.Group(); this.gud[k] = {}; for (const [ad, [dis, yuk, yan, renk]] of Object.entries(l)) {
      const u = p.uclar[ad], d = u.yon.clone().negate(), b = u.konum.clone(), s = b.clone().addScaledVector(d, dis).add(V(0, yuk, yan)), e = new THREE.CatmullRomCurve3([b, b.clone().addScaledVector(d, dis * 0.3).add(V(0, yuk * 0.05, 0)), b.clone().addScaledVector(d, dis * 0.68).add(V(0, yuk * 0.72, yan * 0.72)), s]), ciz = (t0, t1, r, m) => { const n = []; for (let i = 0; i <= 14; i++) n.push(e.getPointAt(t0 + (t1 - t0) * i / 14)); const a = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n), 24, r, 12), m); a.castShadow = a.receiveShadow = true; a.userData.parca = p; a.userData.ad = ['Kısa tel parçası', 'Klemense sıkılı durur, kıskaç onu ısırır.']; g.add(a); };
      ciz(0, 0.76, 1.15, new THREE.MeshStandardMaterial({ color: renk, roughness: 0.42 })); ciz(0.75, 1, 0.62, new THREE.MeshStandardMaterial({ color: '#d58a55', metalness: 0.95, roughness: 0.34 })); this.gud[k][ad] = { p: e.getPointAt(0.93), d: e.getTangentAt(0.93) };
    } p.grup.add(g); p.guduk = g;
  }
  // ------------------------------------------------------------------------------------------------ durum → sahne
  /** 'xlA:IN+' → kısa telin soyuk ucu (dünya) ve içe bakan yön */
  uc3(h) { const [k, u] = h.split(':'), p = this.P[k], g = this.gud[k]?.[u]; if (g) return { konum: g.p.clone().applyQuaternion(p.hq).add(p.hp), yon: g.d.clone().negate().applyQuaternion(p.hq) }; const q = p.uclar['olc:' + u] || p.uclar[u]; return { konum: q.konum.clone().applyQuaternion(p.hq).add(p.hp), yon: q.yon.clone().applyQuaternion(p.hq) }; }
  /** Elle çevrilmekte olan değer dahil, şu anki durum */
  get canliS() { const S = this.S, g = this.ayarG; return { ...S, artik: this.artikV, ...(g?.kay && { kay: { ...S.kay, ...g.kay } }), ...(g?.ayar && { ayar: { ...S.ayar, ...g.ayar } }) }; }
  kur(S, hemen = false) {
    if (this.motor.bitti && !this.adimTut && this.D.son) S = { ...S, ...this.D.son };      // bitiş kartının arkasında dersin ürünü durur (SAHNE.son)
    const a = this.adimTut || this.motor.gorunum, once = this.S, D = this.D; this.S = S; this.ayarG = null; if (a) this.sonKamera = a.kamera; else this.sonKamera ||= this.motor.ders.genel;
    for (const v of Object.values(this.sahne.katman)) v.hS = v.hG = v.h0 = 0; this.sahne.takoz.visible = false; for (const p of this.robotParca) p.hG = 0; for (const t of this.teller) if (!t.sabit) t.grup.visible = false; for (const k of Object.values(this.kelepce)) k.grup.visible = false; for (const h of this.halka) h.ag.visible = false; this.isik.visible = this.makaron.visible = this.ekMetal.visible = false; for (const e of Object.values(this.ekB)) e.visible = false; this.mk.durum = null; this.kose = this.uzakUc = null; this.esneH = 0;
    if (once?.cikis && !S.cikis && !hemen) { for (const [k, o] of Object.entries(D.parcalar)) if (/^xl/.test(o.model) && S.kis?.arti?.startsWith(k + ':')) this.artikV[k] = S.ayar[k]; } else if (S.cikis || hemen) this.artikV = {};
    const gor = (o) => !o.duzen || o.duzen.includes(S.duzen);
    // büyük parçalar ve kartlar
    for (const [k, o] of Object.entries(D.parcalar)) {
      const p = this.P[k]; p.hG = gor(o) && !(o.yalniz && S.is !== k) ? 1 : 0; p.hS = 0; const y = S.is === k && o.isYeri ? o.isYeri : S.bitti?.[k] && o.bitti ? o.bitti : o.bekle || o.yer; if (this.tasinan !== p) { p.tau = 0.2; const c = S.cevrik?.[k]; p.git(this.evirYer(y, c ? 1 : 0), c ? this.cevrikQ(1, o) : DON(o.don), hemen || p.u.gor.value < 0.05); }
      if (/^xl/.test(o.model)) { p.oynar.boya.visible = !!S.boya?.[k]; p.oynar.etiket.visible = !!S.et?.[k]; p.oynar.ucEtiket.visible = !!S.okundu; if (p.guduk) p.guduk.visible = !!S.guduk && S.is === k; p.m.ayarCevir((S.ayar[k] || 0) / D.ayar.xl); }
    }
    if (this.P.kaynak) { this.P.kaynak.m.dugmeCevir('V', S.kay.V / D.ayar.V); this.P.kaynak.m.dugmeCevir('A', S.kay.A / D.ayar.A); }
    // kaynağın kıskaçları: ya bir kısa telde ya masada
    for (const [ad, p] of Object.entries(this.k)) { p.hG = this.P.kaynak?.hG && S.kisVar !== 0 ? 1 : 0; p.tel.grup.visible = p.hG === 1; if (this.tasinan !== p) this.kisKoy(ad, S.kis?.[ad], hemen || p.u.gor.value < 0.05); }
    for (const [k, o] of Object.entries(D.parcalar)) if (o.tak && this.P[k].hG) { const p = this.P[k], [h, u] = o.tak[1].split(':'), q = this.P[h], y = q.uclar[u], d = p.durus(o.tak[0], y.konum.clone().applyQuaternion(q.hq).add(q.hp), y.yon.clone().applyQuaternion(q.hq), V(0, 1, 0), V(0, 1, 0)); p.git(d.p, d.q, hemen || p.u.gor.value < 0.05); }
    // taşınırlar
    for (const [k, o] of Object.entries(D.tasinir || {})) { const p = this.tas[k], yer = S.p?.[k]; p.hG = gor(o) && !(o.bekler && !o.bekler.includes(a?.id) && !yer) && !(yer && o.yerdeGizle) ? 1 : 0; if (this.tasinan === p) continue; const d = yer ? this.tasYer(k, yer) : { p: V(o.yer[0], MASA + o.yer[1], o.yer[2]), q: DON(o.don) }; p.tau = 0.14; p.git(d.p, d.q, hemen || p.u.gor.value < 0.05); }
    for (const { o, t } of this.teller2) t.grup.visible = gor(o) && !(o.kosul && !o.kosul(S));
    // aletler ve ölçü uçları
    const nes = this.motor.acik[0]?.nesne; for (const [ad, p] of Object.entries(this.alet)) { const var_ = a?.alet === ad || a?.alet2 === ad || a?.alet3 === ad; p.hG = var_ ? 1 : 0; if (ad === 'tornavida') p.hOlcek = 0.42; if (!var_ || this.tasinan === p || this.oturan) continue; this.aletPark(ad, hemen || p.u.gor.value < 0.05); } void nes;
    const T = S.ucTipi === 'igne' ? this.probI : this.probK, B = T === this.probI ? this.probK : this.probI, prob_ = a?.alet === 'multimetre' && S.probVar !== 0; for (const p of Object.values(B)) { p.hG = 0; p.u.gor.value = 0; } this.prob = T;
    for (const [r, p] of this.probSira()) { p.hG = prob_ ? 1 : 0; this.probTel[r].grup.visible = p.hG === 1; if (p.hG && this.tasinan !== p) this.probKoy(r, S.prob?.[r], hemen || p.u.gor.value < 0.05); }
    if (a?.alet === 'multimetre' && this.tasinan !== 'kadran') this.kadranHedef = this.alet.multimetre.m.kademe[S.kadran] || 0; this.ekranYaz(); this.engel = [[-900, -200, -700, 900, MASA, 1200, 1]];
    if (hemen) { this.guncelle(1 / 60); for (const p of this.parcalar) { p.u.gor.value = p.hG; p.u.solgun.value = p.hS; p.grup.visible = p.hG > 0; } for (const k of Object.values(this.sahne.katman)) { k.u.gor.value = 0; k.u.solgun.value = 0; } this.probKablo(1); }
  }
  /** Kart sayfa gibi çevrilir (sol kenarı sağa): altı kameraya döner, okunacak kadar yaklaşır (SAHNE.evir: [sağ, yukarı, öne]) */
  cevrikQ(k, o) { return new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), 0.5 * k).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -Math.PI * k)).multiply(DON(o.don)); }
  evirYer(y, k) { const [x, u, z] = this.D.evir || [0, 62, 0], q = Math.min(1, k * 1.6); return V(y[0] + x * k, MASA + y[1] + u * q, y[2] + z * k); }
  kisKoy(ad, h, hemen) { const p = this.k[ad], o = (this.adimTut || this.motor.gorunum)?.kisYer?.[ad] || this.D.kiskacYer[ad]; const d = h ? (() => { const u = this.uc3(h); return p.durus('uc', u.konum, u.yon, V(0, 1, 0), V(1, 0, 0)); })() : p.durus('uc', V(o[0], MASA + 9.7, o[1]), V(...(o[2] || [0, 0, 1])).normalize(), V(0, 1, 0), V(1, 0, 0)); p.git(d.p, d.q, hemen); }
  /** Taşınırın konduğu yer: 'kart:xlA' | 'goz:2' | 'esp:3V3' */
  tasYer(k, h) { const y = this.yerBul(h), p = this.tas[k], o = this.D.tasinir[k]; if (o.uc) return p.durus(o.uc, y.konum, y.yon || ASAGI, V(0, 0, 1), V(1, 0, 0)); return { p: y.konum.clone().add(V(0, o.kalk || 0, 0)), q: DON(o.don) }; }
  yerBul(h) { const [k, u] = h.split(':'); if (k === 'kart') { const p = this.P[u]; return { konum: p.hp.clone().add(V(0, 12.6, -13)) }; } if (k === 'goz') { const p = this.P.kutu; return { konum: p.uclar['goz:' + u].konum.clone().applyQuaternion(p.hq).add(p.hp).add(V(0, 1.4, 0)) }; } if (k === 'ayar') { const p = this.P[u], q = p.uclar.ayar; return { konum: q.konum.clone().applyQuaternion(p.hq).add(p.hp), yon: ASAGI.clone() }; } return this.uc3(h); }
  // ------------------------------------------------------------------------------------------------ ekran ve göstergeler: hepsi devre modelinden
  ekranYaz() { if (!this.S) return; this.kaynakYaz(); if (this.ekranTut || !this.alet.multimetre.hG) return; const u = (r) => (this.havada[r] || this.ucHavada === 'prob:' + r ? null : this.S.prob?.[r]); this.alet.multimetre.m.yaz(olc(this.canliS, u('kirmizi'), u('siyah')).ekran, false); }
  kaynakYaz() { const K = this.P.kaynak; if (!K?.hG) return; const S = this.canliS, c = tezgahCoz(this.D, S), g = c.kaynak; K.m.cikis(S.cikis); K.m.isik(g.isik); K.m.yaz(g.V.toFixed(2), g.A.toFixed(3)); if (this.P.pc) for (const n of [1, 2]) this.P.pc.m.led(n, !!c.led['pc' + n]); }
  guncelle(dt) {
    super.guncelle(dt); let var_ = false; for (const k of Object.keys(this.artikV)) { const v = this.artikV[k] * Math.exp(-dt / 0.55); if (v < 0.004) delete this.artikV[k]; else this.artikV[k] = v; var_ = true; } if (var_) { this.artikT = (this.artikT || 0) + dt; if (this.artikT > 0.14 || !Object.keys(this.artikV).length) { this.artikT = 0; this.ekranYaz(); } }
    for (const [ad, p] of Object.entries(this.k)) if (p.tel.grup.visible) { const s = this.P.kaynak.uc(ad === 'arti' ? '+' : '-'), u = p.uc('tel'), L = s.konum.distanceTo(u.konum); const k1 = s.konum.clone().addScaledVector(s.yon, L * 0.3), k2 = u.konum.clone().addScaledVector(u.yon, L * 0.35); k1.y = Math.max(MASA + 2, k1.y - 6); k2.y = Math.max(MASA + 2, k2.y - 4); p.tel.duz(s.konum, k1, k2, u.konum); }
    for (const { o, t } of this.teller2) if (t.grup.visible) { const n = (x) => (Array.isArray(x) ? V(x[0], MASA + x[1], x[2]) : (() => { const [k, u] = x.split(':'); if (this.tas[k]) return this.tas[k].uc(u).konum; return this.gud[k]?.[u] ? this.uc3(x).konum : this.P[k].uc(u).konum; })()), A = n(o.a), B = n(o.b), [c, d] = o.ar ? o.ar.map(n) : [A.clone().lerp(B, 0.33), A.clone().lerp(B, 0.66)]; t.duz(A, c, d, B); }
  }
  // ------------------------------------------------------------------------------------------------ ölçü uçları
  probHedef(h) { const [, p, u] = h.split(':'); return p === 'prob' ? this.prob[u].uc('uc').konum : this.uc3(`${p}:${u}`).konum; }
  probYonu(r) { const h = this.S?.prob?.[r], kis = this.prob === this.probK; if (kis && this.tasinan === this.prob[r] && this.elYon) return this.elYon; if (kis && h && !this.havada[r] && this.tasinan !== this.prob[r]) return this.uc3(h.slice(4)).yon; const e = this.ekranda(0, 0), s = r === 'kirmizi' ? -1 : 1; if (kis) return V().addScaledVector(e.t, 1).addScaledVector(e.f, 0.35).addScaledVector(e.r, 0.25 * s).normalize(); const b = this.motor.acik?.[0], y = h && !this.havada[r] ? h : b?.nesne === 'prob:' + r ? b.hedef : null, eg = this.motor.adim?.egimUc?.[y]; /* yan yana bacaklar: her uç kendi yanından gelir */ return V().addScaledVector(e.f, 0.62).addScaledVector(e.t, 0.6).addScaledVector(e.r, eg ?? -0.42 * s * (this.motor.adim?.caprazUc ? -1 : 1)).normalize(); }
  /** Kıskaçlı uç boştayken masada yatar (SAHNE.probYer, adımda probYer ile değişir); iğne uç elde bekler (dunya.js) */
  probKoy(r, h, hemen, kam) {
    if (this.prob !== this.probK) return super.probKoy(r, h, hemen, kam); const p = this.prob[r]; delete this.parkXY[r];
    if (!h || kam) { const y = (this.adimTut || this.motor.gorunum)?.probYer?.[r] || this.D.probYer?.[r]; if (!y) return super.probKoy(r, h, hemen, kam); p.hOlcek = 1; this.havada[r] = false; const d = p.durus('uc', V(y[0], MASA + 9.7, y[1]), V(...(y[2] || [0, 0, -1])).normalize(), V(0, 1, 0), V(0, 0, 1)); return p.git(d.p, d.q, hemen); }
    const u = this.uc3(h.slice(4)); p.hOlcek = 1; this.havada[r] = false; const d = p.durus('uc', u.konum, u.yon, V(0, 1, 0), V(0, 0, 1)); p.git(d.p, d.q, hemen); }
  /** Takılı kıskacın kablosu masada, kartın önünden dolaşır: kartın yazısını ve sıradaki teli örtmez */
  probKablo(dt) {
    super.probKablo(dt); if (this.prob !== this.probK) return; const e = this.ekranda(0, 0); for (const [r, ad] of [['kirmizi', 'v'], ['siyah', 'com']]) { const t = this.probTel[r], h = this.S?.prob?.[r]; if (!t.grup.visible || !h || this.tasinan === this.prob[r]) continue; const b = this.alet.multimetre.uc(ad), u = this.prob[r].uc('tel'), L = u.konum.distanceTo(b.konum), on = V(-e.r.z, 0, e.r.x), k1 = t.k1.clone().addScaledVector(e.t, -L * 0.22), k2 = u.konum.clone().addScaledVector(u.yon, L * 0.22).addScaledVector(on, L * 0.62); k2.y = MASA + 3; t.duz(b.konum, k1, k2, u.konum); }
  }
  koseGorunum() { return null; }
  // ------------------------------------------------------------------------------------------------ tutulan şeyler
  aletYonu(ad) { const e = this.ekranda(0, 0); return ad === 'boya' ? { yon: V(0, -1, 0).addScaledVector(e.r, -0.22).normalize(), yan: e.r } : super.aletYonu(ad); }
  aletPark(ad, hemen, kam) { if (ad !== 'boya' && ad !== 'tornavida') return super.aletPark(ad, hemen, kam); const p = this.alet[ad], y = this.aletYonu(ad), q = this.motor.adim?.aletYer?.[ad] || (ad === 'boya' ? [0.38, 0.0] : [0.34, -0.02]), e = this.ekranda(q[0], q[1], 0.9), d = p.durus('uc', e.p, y.yon, y.yan); p.git(d.p, d.q, hemen); }
  adaylar(b, a, S) { return [...new Set([...b.map((x) => x.nesne), ...(a.karar || []), ...(a.aday || []), ...(S.duzen !== 'kucuk' && S.duzen !== 'bc' && this.P.kaynak?.hG ? [...(b[0].nesne !== 'dugme:cikis' ? ['dugme:cikis'] : []), ...(S.cikis ? ['k:arti', 'k:eksi'].filter((x) => this.k[x.slice(2)].hG) : [])] : [])])]; }
  /** Yanlış şey tutulunca hemen, sebebiyle reddedilsin (etkilesim.js bas) */
  get yanlisTut() { return true; }
  faz(b) { return b.tur === 'ayarla' ? (b.nesne.startsWith('dugme:') ? 'ayar' : null) : { bas: 'bas', evir: 'evir' }[b.tur] || null; }
  agac(id) { const [k, t] = id.split(':'); return k === 'k' ? this.k[t].grup : k === 'dugme' ? this.P.kaynak.oynar[id] : k === 'kart' ? this.P[t].grup : k === 'p' ? this.tas[t].grup : null; }
  tutma(id) { const [k, t] = id.split(':'); if (k === 'k') return this.k[t].grup.localToWorld(V(0, 0, 13)); if (k === 'dugme') return this.P.kaynak.uc(id).konum; if (k === 'kart') return this.P[t].grup.localToWorld(V(-30, -10.5, 18)); if (k === 'p') { const o = this.D.tasinir[t]; return this.tas[t].grup.localToWorld(V3(o.tut || [0, 0, 0])); } if (k === 'alet' && t === 'boya') return this.alet.boya.grup.localToWorld(V(0, 40, 0)); return super.tutma(id); }
  ucu(id) { const [k, t] = id.split(':'); return k === 'k' ? this.k[t].uc('uc').konum : k === 'p' ? (this.D.tasinir[t].uc ? this.tas[t].uc(this.D.tasinir[t].uc).konum : this.tas[t].grup.position.clone()) : null; }
  tasi(id, konum, yon) {
    const [k, t] = id.split(':'); if (k === 'k') { const p = this.k[t], d = p.durus('uc', konum, yon || this.elYonK || V(0, 0, -1), V(0, 1, 0), V(1, 0, 0)); if (yon) this.elYonK = yon; this.tasinan = p; p.tau = 0.045; p.git(d.p, d.q); return; }
    if (k === 'p') { const p = this.tas[t], o = this.D.tasinir[t]; this.tasinan = p; p.tau = 0.045; if (o.uc) { const d = p.durus(o.uc, konum, yon || ASAGI, V(0, 0, 1), V(1, 0, 0)); p.git(d.p, d.q); } else p.git(konum, DON(o.don)); return; }
    if (k === 'prob' && this.prob === this.probK) { const p = this.prob[t]; if (yon && yon.y > -0.9) this.elYon = yon.clone(); this.tasinan = p; p.hOlcek = 1; const d = p.durus('uc', konum, this.probYonu(t), V(0, 1, 0), V(0, 0, 1)); p.tau = 0.045; p.git(d.p, d.q); return; }
    super.tasi(id, konum, yon);
  }
  birak() { super.birak(); this.elYon = this.elYonK = null; for (const p of [...Object.values(this.k || {}), ...Object.values(this.tas || {}), ...Object.values(this.probK || {})]) p.tau = 0.14; }
  // ------------------------------------------------------------------------------------------------ ayar: trimpot ve kaynağın düğmeleri
  ayarYeri(l) { const u = this.P.kaynak.uc(l.id); return { id: this.motor.acik[0].hedef, ...u }; }
  ayarNe(l) { return l.id === 'dugme:V' ? 'V' : l.id === 'dugme:A' ? 'A' : 'xl'; }
  ayarOran(l) { return this.D.ayar[this.ayarNe(l)]; }
  ayarHedef(b) { return b.orta; }
  ayarDeger(l) { const n = this.ayarNe(l), S = this.S; return n === 'xl' ? S.ayar[S.is] : S.kay[n]; }
  ayarDondur(l, d) {
    const n = this.ayarNe(l), [en, cok, adim] = this.D.ayarSinir[n]; l.ham = Math.max(en, Math.min(cok, (l.ham ?? l.deger) + d / (2 * Math.PI) * this.D.ayar[n])); const v = +(Math.round(l.ham / adim) * adim).toFixed(3), S = this.S;
    if (n === 'xl') { this.ayarG = { ayar: { [S.is]: v } }; this.P[S.is].m.ayarCevir(l.ham / this.D.ayar.xl); this.tornaDurus(l); } else { this.ayarG = { kay: { [n]: v } }; this.P.kaynak.m.dugmeCevir(n, l.ham / this.D.ayar[n]); } this.ekranYaz(); return v;
  }
  tornaDurus(l) { const p = this.alet.tornavida, u = this.yerBul('ayar:' + this.S.is), y = this.aletYonu('tornavida'), d = p.durus('uc', u.konum, ASAGI, y.yan.clone().applyAxisAngle(V(0, 1, 0), -(l.ham ?? l.deger) / this.D.ayar.xl * 2 * Math.PI)); this.tasinan = p; p.tau = 0.03; p.git(d.p, d.q); }
  evirYaz(id, k) { const t = id.split(':')[1], p = this.P[t], o = this.D.parcalar[t], y = o.isYeri; this.tasinan = p; p.tau = 0.05; p.git(this.evirYer(y, k), this.cevrikQ(k, o)); }
  // ------------------------------------------------------------------------------------------------ hedefler
  hedefler(a) {
    const b = this.motor.acik[0], S = this.S, l = [], uclar = (k) => Object.keys(this.gud[k] || {}).map((u) => `${k}:${u}`);
    if (b.tur === 'kiskac') for (const h of uclar(S.is)) l.push({ id: h, ...this.uc3(h), yaklas: 16, yazi: h.split(':')[1] });
    else if (b.tur === 'olc') { if (S.ucTipi !== 'igne') for (const h of uclar(S.is)) l.push({ id: 'olc:' + h, ...this.uc3(h), yaklas: 16 }); else for (const h of a.olcYer) { const u = this.uc3(h); l.push({ id: 'olc:' + h, konum: u.konum, yon: null, yaklas: 5, dar: a.dar }); } }
    else if ((b.tur === 'ayarla' && b.nesne === 'alet:tornavida') || b.tur === 'boya') l.push({ id: 'ayar:' + S.is, konum: this.yerBul('ayar:' + S.is).konum, yon: null, yaklas: 9, comert: true });
    else if (b.tur === 'koy') for (const h of a.yerler) { const y = this.yerBul(h); l.push({ id: h, konum: y.konum, yon: y.yon || ASAGI, yaklas: h.startsWith('esp') ? 14 : 8, genis: !h.startsWith('esp') }); }
    return l;
  }
  // ------------------------------------------------------------------------------------------------ etiketler
  etiketle({ a, l, bek, ekle, E, et }) {
    const S = this.S, yaz = (h, s, sinif) => { const u = this.uc3(h), q = E(u.konum), r = E(u.konum.clone().addScaledVector(u.yon, -22)); void r; ekle(s, u.konum, sinif, q.x < E(this.P[S.is].hp).x ? -8 : 8, /\+$|1$/.test(h) ? 30 : -30); };
    if (a.uclar) for (const h of a.uclar) yaz(h, a.ucYazi?.[h] || h.split(':')[1].replace(/^G\..*/, 'G').replace('-', '−'), bek.some((b) => b.replace(/^olc:/, '') === h) ? 'hedef' : '');
    if (a.adlar && !l) for (const [k, s, dx, dy] of a.adlar) { const p = this.tas[k] || this.P[k]; if (p?.hG) ekle(s, p.grup.position, 'kucuk', dx || 0, dy || 40); } void et;
  }
}
