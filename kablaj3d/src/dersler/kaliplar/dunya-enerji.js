// Ders 17'nin dünyası: okuma panelindeki satırın iki ucu sahnede gösterilir, kamera kendiliğinden oraya gider. DunyaPanel'in üstüne kurulur; sayıları sistem-olcer.js verir.
// Robotun başındayken sahnedeki HİÇBİR gösterge sayı göstermez (ölçü aleti, kaynak): okunan değer yalnız kullanıcının kendi aletindedir. Alıştırmada sayı modelden gelir, panelde ÖRNEK yazar.
// Satır (src/guvenlik.js): p, q: ölçülen iki yer   kademe   ek: o satırın durum yaması ({ k1cikik: 1 }, { bosal: 15 })   kam: kendi kamerası (yoksa iki uçtan hesaplanır)
// Taşınan fişler: kf (kaynak kablosu), ad (akü fişi), us (USB). 'kf:+' dişi fişin yuvasındaki metal.
import * as THREE from 'three';
import { V } from '../../yardim.js';
import { yama } from '../../sahne.js';
import { DunyaPanel } from './dunya-panel.js';
import { sistemCoz } from './sistem-olcer.js';

const SOLGUN = 0.82, YUVA = { G19: 'y19', G22: 'y22', A: 'hA', B: 'hB', C: 'hC', ana: 'sy' };
export class DunyaEnerji extends DunyaPanel {
  constructor(sahne, veri, motor, kamera) {
    super(sahne, veri, motor, kamera); this.P.sk.oynar.kapak.visible = false; for (const [k, o] of Object.entries(this.D.parcalar)) if (o.model === 'sigorta-yuvasi') this.P[k].oynar.kapak.visible = this.P[k].oynar.kayis.visible = false;
    for (const x of this.teller2) if (!/^(kaynak|aku|dz):/.test(x.o.a)) { x.u = { solgun: { value: 0 }, gor: { value: 1 } }; yama(x.t.mal, x.u); x.h = 0; }
    // ana sigorta yuvasının kuyruğu kabloya lehimlidir (ders 8): ek yeri makaronla kapalı
    for (const u of ['a', 'b']) { const q = this.P.sy.uclar[u], m = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 20, 24), new THREE.MeshStandardMaterial({ color: '#17181a', roughness: 0.75 })); m.castShadow = true; m.userData.ad = ['Makaron', 'Lehimli ek yerini kapatır.']; m.quaternion.setFromUnitVectors(V(0, 1, 0), q.yon.clone().normalize()); m.position.copy(q.konum); this.P.sy.grup.add(m); }
  }
  // ------------------------------------------------------------------------------------------------ teller: yalnız bakılan yere değenler canlı renkte
  /** Bu anda bakılan uçlar: ölçülen iki nokta ya da elin gittiği yer */
  aletOran() { return 0.5; }      // ölçü aleti kameraya yakın durur, önüne kutu girmez
  bakilanUc() { const r = this.okuR, b = this.motor.acik?.[0]; if (r) return r.p ? [r.p, r.q] : null; if (!b || this.adimTut) return null; const [k, u] = (b.hedef || '').split(':'); if (k === 'yv') return [/^F/.test(u) ? 'sk:' + u : YUVA[u] + ':']; if (k === 'ag') return [u + ':']; if (b.nesne === 'kol') return ['sw:']; if (b.nesne === 'mantar') return ['mn:']; return []; }
  telRengi(hemen) { const l = this.bakilanUc(), deger = (x) => l && l.some((h) => (h.endsWith(':') ? x.startsWith(h) : x === h)); for (const x of this.teller2) if (x.u) { x.h = !l || deger(x.o.a) || deger(x.o.b) ? 0 : SOLGUN; if (hemen) x.u.solgun.value = x.h; } if (!l || !this.okuR) return; for (const [k, T] of Object.entries(this.T7)) { T.hS = deger(this.S.a?.[k] || '') || deger(this.S.b?.[k] || '') ? 0 : SOLGUN; if (hemen) T.u.solgun.value = T.hS; } }
  guncelle(dt) { super.guncelle(dt); const f = 1 - Math.exp(-dt / 0.16); for (const x of this.teller2) if (x.u) x.u.solgun.value += (x.h - x.u.solgun.value) * f; }
  get sayisiz() { return this.guv?.mod !== 'alistirma'; }
  // ------------------------------------------------------------------------------------------------ uçların yeri
  uc3(h) { const [k, u] = h.split(':'), t = this.tas[k]; if (!t) return super.uc3(h); const q = t.uclar; return { konum: V(u === '+' ? 3.6 : -3.6, 0, -15.6).applyQuaternion(t.hq).add(t.hp), yon: q.agiz.yon.clone().negate().applyQuaternion(t.hq) }; }
  olcYer(h) { const [k] = h.split(':'), e = this.D.olcYeri?.[h]; if (this.tas[k] && !e) return this.uc3(h); return super.olcYer(h); }
  // ------------------------------------------------------------------------------------------------ okuma satırı
  /** İki uca bakan kamera: panel solda durduğu için uçlar sağa kayık, ölçü aleti sağ kenarda */
  okuKamera(r) {
    if (r.kam) return r.kam; if (!r.p) return this.motor.gorunum.kamera; const a = this.olcYer(r.p).konum, b = this.olcYer(r.q).konum, L = a.distanceTo(b), h = a.clone().lerp(b, 0.5), yak = this.D.yak; return yak(h.toArray(), this.D.okuYon || [0, 0.95, 0.62], Math.max(250, Math.min(1400, 190 + L * 2.45)), { px: 14, py: 6 });
  }
  okuYaz(r) { const once = this.okuR; this.okuR = r; if (!r) { if (once) this.okuK = null; return; } this.S ||= this.motor.durum(); this.okuK = null; const k = this.okuKamera(r); this.okuK = k; this.kur(this.motor.durum()); this.kamera.git(k); }
  kur(S, hemen = false) {
    const r = this.okuR, once = this.adimTut; if (r && this.okuK) { S = { ...S, ...r.ek, kadran: r.kademe || S.kadran, prob: r.p ? { kirmizi: 'olc:' + r.p, siyah: 'olc:' + r.q } : {}, probVar: r.p ? 1 : 0 }; this.adimTut = { ...this.motor.gorunum, kamera: this.okuK, alet: r.p ? 'multimetre' : null }; }
    else S = { ...S, probVar: 0 }; super.kur(S, hemen); this.adimTut = once; const g = this.S.akuG ? 1 : 0; for (const p of [this.P.aku, this.tas.ad]) { p.hG = g; if (hemen) { p.u.gor.value = g; p.grup.visible = !!g; } } for (const { o, t } of this.teller2) if (o.aku) t.grup.visible = !!g; this.telRengi(hemen);
  }
  aletPark(ad, hemen, kam) {
    if (ad !== 'multimetre') return super.aletPark(ad, hemen, kam); const e0 = this.ekranda, yer = this.sahne.w < 1300 ? [0.53, -0.2] : this.sahne.w > 1700 ? [0.66, -0.2] : [0.57, -0.2]; this.ekranda = (x, y, o, k) => e0.call(this, x === -0.68 ? yer[0] : x, x === -0.68 ? yer[1] : y, o, k); try { super.aletPark(ad, hemen, kam); } finally { delete this.ekranda; }
  }
  // ------------------------------------------------------------------------------------------------ göstergeler
  ekranYaz() { if (!this.S) return; if (!this.sayisiz) return super.ekranYaz(); this.kaynakYaz(); if (this.alet.multimetre.hG) this.alet.multimetre.m.yaz('', false); }
  kaynakYaz() {
    const K = this.P.kaynak; if (!K?.hG) return; const S = this.S; K.m.cikis(S.cikis); if (this.sayisiz) { K.m.isik(null); return K.m.yaz('– –', '– –'); }
    if (!S.cikis) { K.m.isik(null); return K.m.yaz(S.kay.V.toFixed(2), S.kay.A.toFixed(3)); } const c = sistemCoz(S); K.m.isik(c.cc ? 'CC' : 'CV'); K.m.yaz((c.cc ? Math.max(0, c.v('kf:+') - c.v('kf:-')) : S.kay.V).toFixed(2), c.I.toFixed(3));
  }
  // ------------------------------------------------------------------------------------------------ hedefler
  adaylar(b, a) { return b[0].tur === 'oku' ? [] : [...new Set([...b.map((x) => x.nesne), ...(a.karar || [])])]; }
  hedefler(a) { const b = this.motor.acik[0]; if (b.tur === 'oku') return []; const g = this.motor.gorunum, y = b.tur === 'koy' && [...new Set([b.hedef, ...(g?.yerler || a.yerler || [])])]; return super.hedefler(y ? { ...a, yerler: y } : a).map((h) => (b.tur === 'koy' ? { ...h, yaklas: 11, genis: false, yazi: undefined } : h)); }
  tutma(id) { if (id === 'oku') return V(...this.motor.gorunum.kamera.bak); const o = id.startsWith('p:') && this.D.tasinir[id.slice(2)]; return o?.uc && o.tut ? this.tas[id.slice(2)].grup.localToWorld(V(...o.tut)) : super.tutma(id); }
  etiketle(o) {
    const r = this.okuR; if (!r) return super.etiketle(o); if (!r.p || this.kamera.ucus) return; const kisa = this.D.kisa || {}, yaz = (h) => kisa[h] || h.split(':')[1].replace('-', '−'), P = this.olcYer(r.p).konum, Q = this.olcYer(r.q).konum, a = o.E(P), b = o.E(Q), yan = a.x <= b.x || Math.abs(a.x - b.x) < 24 ? -1 : 1;      // üst üste düşen iki uçta kırmızı uç hep solda durur
    o.ekle(yaz(r.p), P, 'hedef', Math.abs(a.x - b.x) < 90 ? yan * 46 : 0, 32); o.ekle(yaz(r.q), Q, 'kucuk', Math.abs(a.x - b.x) < 90 ? -yan * 46 : 0, 32);
  }
}
