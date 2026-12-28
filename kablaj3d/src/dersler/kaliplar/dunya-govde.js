// Gövde dünyası (ders 14, 15): hazır fişler, servo fişi, sökülen tel ucu, yan keski, elle çevrilen boyun, tünelden geçen kablo. DunyaPanel'in üstüne kurulur; dersin SAHNE verisini okur.
// SAHNE'ye ekler: teller3[…].uc: 'usb' | 'usbdisi' | 'microb' | 'hdmi' | 'jak' | 'kilif' | 'servo' | 'erkek'   damarlar: […] (kesik uçta görünen renkler)   bekleD: { düzen: { a: [x, z, yön, y], b } } (yön: ±1 ya da [x, y, z])
//   yolN: [[x, y, z], …] (parça ekseninde ara noktalar), yolP: 'tn', yolS: (S) => bool   tersUc: ['dc:PANs'] (servo fişi bu uçta ters döner)   boyun: 'tn'   duzenler: { düzen: [parça] }
// Durum: kes.kir: 1 (USB kablosunun artı damarı kesik)   hub: 1 (hub'ın anahtarı açık)   el[tel]: 1 (ek yapıldı)   + ders 10'unki
import * as THREE from 'three';
import { Parca, MASA } from '../../dunya.js';
import { V } from '../../yardim.js';
import { EK_AD } from '../../adlar.js';
import { DunyaPanel } from './dunya-panel.js';
import { govdeCoz } from './govde-olcer.js';

const YUKARI = V(0, 1, 0), PI = Math.PI, BOS = /^u([ab]):(.+)$/;
/** Fiş ucu: model, masadaki yarı kalınlığı, tutma yeri (parça ekseninde) */
const FIS = { usb: ['usb-a-ucu', {}, 4.2, [0, 0, 14]], usbdisi: ['usb-disi-ucu', {}, 4.7, [0, 0, 15]], microb: ['micro-b-ucu', {}, 3.7, [0, 0, 10]], hdmi: ['hdmi-ucu', {}, 5.2, [0, 0, 14]], jak: ['jak-ucu', {}, 5, [0, 0, 11]], kilif: ['kilif-ucu', {}, 2.4, [0, 0, 9]], servo: ['servo-ucu', { cins: 'disi' }, 1.6, [-2.54, 0, 8]], erkek: ['servo-ucu', { cins: 'erkek' }, 2.2, [-2.54, 0, 8]] };
const KESKI = 0.36, PAN = PI / 2, TILT = 13 * PI / 180;
export class DunyaGovde extends DunyaPanel {
  constructor(sahne, veri, motor, kamera) {
    super(sahne, veri, motor, kamera); { const p = (this.alet.yankeski = new Parca(this, 'yan-keski', {}, { ad: 'Yan keski', gorev: 'Teli keser. İki ağzı arasına yalnız kesilecek teli al.' })); p.hG = 0; p.u.gor.value = 0; p.grup.visible = false; EK_AD['alet:yankeski'] = 'yan keski'; }
    EK_AD.boyun = 'kafa tablası'; EK_AD['dugme:hub'] = 'hub’ın anahtarı';
  }
  // ------------------------------------------------------------------------------------------------ tel uçları
  ucModel(o, y) { const f = FIS[o.uc?.[y]]; return f ? [f[0], { ...f[1], ...(o.uc[y] === 'kilif' && { r: o.r, renk: o.renk, damarlar: o.damarlar }) }] : super.ucModel(o, y); }
  uc3(h) { const u = super.uc3(h); if (this.D.tersUc?.includes(h)) u.yon.ters = true; return u; }
  /** Fişin ağzı yöne bakar; genişliği yatay durur. Dik portta (hub, kart pinleri) genişlik ayrıca seçilir */
  ucDurus(p, konum, yon, kuy) {
    if (!FIS[p.tip]) return super.ucDurus(p, konum, yon, kuy); const servo = p.tip === 'servo' || p.tip === 'erkek', x = Math.abs(yon.y) > 0.7 ? (servo ? V(1, 0, 0) : V(0, 0, 1)) : V().crossVectors(YUKARI, yon.clone().negate()).normalize(); if (servo && yon.ters) x.negate(); return p.durus('agiz', konum, yon, x, V(1, 0, 0));
  }
  takili(k, y) {
    const o = this.D.teller3[k]; if (this.S[y]?.[k]) { const q = super.takili(k, y); if (/^tn:/.test(this.S[y][k]) && o.yolK) q.konum.add(V(o.yolK[0], 0, o.yolK[1])); return q; } const f = FIS[this.T7[k].uc[y].tip], b = o.bekleD?.[this.S.duzen]?.[y]; if (!f && !b) return super.takili(k, y);
    const [x, z, d, yy = 0] = b || o.bekle[y], pb = this.T7[k].uc[y].tip === 'pabuc', yon = Array.isArray(d) ? V(...d).normalize() : V(d, 0, 0); return { konum: V(x, MASA + yy + (f ? f[2] : pb ? 0.15 : (o.r || 2.2) + 0.9), z), yon: pb ? V(0, -1, 0) : yon, kuy: pb ? yon.clone().negate().toArray() : null };
  }
  olcYer(h) { const t = BOS.exec(h); if (t && FIS[this.T7[t[2]].uc[t[1]].tip]) { const p = this.T7[t[2]].uc[t[1]]; return { konum: V(0, f2(p.tip), -1.5).applyQuaternion(p.hq).add(p.hp), yon: V(0, -1, 0) }; } const u = this.D.parcalar[h.split(':')[0]] && this.P[h.split(':')[0]].uclar[h.split(':')[1]]; if (u?.tur === 'olc') return this.uc3(h); return super.olcYer(h); }
  dolu(h) { return this.uclar7[h]?.tur === 'yol' ? null : super.dolu(h); }
  sokuk(id) { const u = this.uclu(id); return u && this.motor.acik?.[0]?.tur === 'cek' && this.motor.acik[0].nesne === id ? u : null; }
  /** Takılı ucu çekip çıkarma: uç, girdiği yönün tersine gelir */
  cekilen(id) { const u = this.sokuk(id); if (!u) return super.cekilen(id); const q = this.takili(u.k, u.y); return { p: this.T7[u.k].uc[u.y], ev: q.konum, yon: q.yon.clone().negate() }; }
  // ------------------------------------------------------------------------------------------------ durum → sahne
  kur(S, hemen = false) {
    super.kur(S, hemen); S = this.S; const D = this.D; this.P.kb?.m.kes(S.kes?.kir); this.P.hb?.m.ac(S.hub); for (const [h, p] of Object.entries(this.som)) if (!D.duzenler[S.duzen]?.includes(h.split(':')[0])) { p.hG = 0; if (hemen) { p.u.gor.value = 0; p.grup.visible = false; } } /* barası görünmeyen düzende somunu da görünmez */
    const b = this.P[D.boyun]; if (b && !this.donuyor) { b.m.pan(0); b.m.tilt(0); this.panA = 0; b.m.ok.visible = this.motor.acik?.[0]?.nesne === 'boyun' && !this.adimTut; }
  }
  kaynakYaz() { const K = this.P.kaynak; if (!K?.hG) return; const S = this.canliS, g = govdeCoz(this.D, S).kaynak; K.m.cikis(S.cikis); K.m.isik(g.isik); K.m.yaz(g.V.toFixed(2), g.A.toFixed(3)); }
  /** Tünelden geçen kablo: iki ucu arasında parçanın içindeki yolu izler. Boyun dönerken üst kısmı onunla döner */
  telCiz(dt) {
    const yol = Object.entries(this.T7 || {}).filter(([k, T]) => T.o.yolN && T.tup.grup.visible && T.o.yolS(this.S, k)); for (const [, T] of yol) T.tup.grup.visible = false; super.telCiz(dt);
    for (const [, T] of yol) {
      T.tup.grup.visible = true; T.u.solgun.value += (T.hS - T.u.solgun.value) * (1 - Math.exp(-dt / 0.16)); for (const y of ['a', 'b']) T.uc[y].grup.updateMatrixWorld(true); const A = T.uc.a.uc('tel'), B = T.uc.b.uc('tel'), P = this.P[T.o.yolP].grup, iz = [A.konum, B.konum].map((v) => v.toArray().map((x) => x.toFixed(2))).join() + (this.panA || 0).toFixed(3); if (iz === T.iz) continue; T.iz = iz; P.updateMatrixWorld(true);
      const [kx, kz] = T.o.yolK || [0, 0], n0 = T.o.yolN.map(([x, y, z]) => { const s = Math.max(0, Math.min(1, (y - 50) / 14)) * (this.panA || 0), c = Math.cos(s), q = Math.sin(s); x += kx; z += kz; return P.localToWorld(V(x * c + z * q, y, -x * q + z * c)); });
      const e = new THREE.CatmullRomCurve3([A.konum, A.konum.clone().addScaledVector(A.yon, 7), ...n0, B.konum.clone().addScaledVector(B.yon, 7), B.konum], false, 'centripetal'), n = T.tup.x.length; e.arcLengthDivisions = 160; for (let i = 0; i < n; i++) { e.getPointAt(i / (n - 1), T.tup.x[i]); T.tup.o[i].copy(T.tup.x[i]); } T.tup.kirli = true; T.tup.uyku = 0; T.tup.ciz();
    }
  }
  // ------------------------------------------------------------------------------------------------ boyun, hub anahtarı, somun gevşetme
  donen(id) { if (id !== 'boyun') return super.donen(id); const b = this.P[this.D.boyun]; return { orta: b.grup.localToWorld(V(0, 100, 0)), tut: b.oynar.pan.localToWorld(V(38, 104, 14)), hedef: PI * 2, yon: 0 }; }
  /** Bir turda: 90 derece bir yana, 90 derece öbür yana, geri; bu arada öne ve arkaya 13 derece */
  donenYaz(id, aci) { if (id !== 'boyun') return super.donenYaz(id, aci); this.donuyor = true; const b = this.P[this.D.boyun].m; this.panA = PAN * Math.sin(aci); b.pan(this.panA); b.tilt(TILT * Math.sin(2 * aci)); }
  cevirYaz(l, k) { if (l.tur === 'gevset' && l.h.id.startsWith('somun:')) return this.som[l.h.id.slice(6)].m.sik(1 - 0.55 * k, 1.6); super.cevirYaz(l, k); }
  agac(id) { return id === 'boyun' ? this.P[this.D.boyun].oynar.pan : id === 'dugme:hub' ? this.P.hb.oynar[id] : super.agac(id); }
  // ------------------------------------------------------------------------------------------------ yan keski ve tutulan şeyler
  aletYonu(ad) { if (ad !== 'yankeski') return super.aletYonu(ad); const e = this.ekranda(0, 0); return { yon: V().addScaledVector(e.r, -0.8).addScaledVector(e.t, -0.2).addScaledVector(e.f, 0.45).normalize(), yan: e.r }; }
  aletPark(ad, hemen, kam) { if (ad !== 'yankeski') return super.aletPark(ad, hemen, kam); const p = this.alet[ad], y = this.aletYonu(ad), a = this.motor.adim?.aletYer?.[ad] || [0.2, 0]; p.hOlcek = KESKI; const d = p.durus('uc', this.ekranda(a[0], a[1], 0.9, kam).p, y.yon, y.yan); p.tau = 0.14; p.git(d.p, d.q, hemen); }
  birYer(h, ad) { return ad === 'yankeski' ? this.uc3(h.replace(/^bir:/, '')).konum.add(V(0, 0.4, 0)) : super.birYer(h, ad); }
  tutma(id) {
    if (id === 'boyun') return this.donen(id).tut; if (id === 'dugme:hub') return this.P.hb.uc('anahtar').konum; const u = this.uclu(id), f = u && FIS[this.T7[u.k].uc[u.y].tip]; if (f) return this.T7[u.k].uc[u.y].grup.localToWorld(V(...f[3]));
    if (id === 'alet:yankeski') { const v = V(); for (let y = 98; ; y -= 4) { const p = this.alet.yankeski.m.oynar.cene2.localToWorld(V(13.4, y - 23, 0)); v.copy(p).project(this.sahne.kam); if (y <= 70 || (Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.84 && !this.panelde?.((v.x + 1) / 2 * this.sahne.w, (1 - v.y) / 2 * this.sahne.h, 34))) return p; } }
    return super.tutma(id);
  }
  ucu(id) { return id === 'boyun' || id === 'dugme:hub' ? this.tutma(id) : super.ucu(id); }
  tasi(id, konum, yon) {
    const u = this.sokuk(id); if (u) { const p = this.T7[u.k].uc[u.y], q = this.takili(u.k, u.y), d = this.ucDurus(p, konum, q.yon, q.kuy); this.eldeUc = [p]; this.tasinan = p; p.tau = 0.045; p.git(d.p, d.q); return; }
    if (id === 'alet:yankeski') { const p = this.alet.yankeski, y = this.aletYonu('yankeski'), d = p.durus('uc', konum, y.yon, y.yan); this.tasinan = p; p.tau = 0.045; p.git(d.p, d.q); return; } super.tasi(id, konum, yon);
  }
  // ------------------------------------------------------------------------------------------------ hedefler
  hedefler(a) {
    const b = this.motor.acik[0]; if (b.tur === 'kes') return [b.hedef, ...(a.oteki || [])].map((h) => ({ id: h, konum: this.birYer(h, 'yankeski'), yon: null, yaklas: 4, dar: true }));
    if (b.tur === 'gevset') return Object.keys(this.som).filter((h) => this.S.som?.[h] && h.split(':')[0] === b.hedef.split(':')[1]).map((h) => { const y = this.somYer(h); return { id: 'somun:' + h, konum: y.p.addScaledVector(y.n, 3.2 * (this.som[h].o.olcek || 1)), yon: null, yaklas: 14 }; });
    let l = super.hedefler(a); if (b.tur === 'bagla') l = l.filter((x) => { const u = this.veri.uclar.find((v) => v.id === x.id); return u && u.tur !== 'olc' && !u.gizli && !(u.es && this.dolu(u.es)); }); /* yalnız ölçülen yer, tünelin çıkışı ve dolu fişin öbür yönü takma yeri değil */ if (b.tur === 'bagla' && this.uclu(b.nesne) && FIS[this.T7[b.nesne.slice(2)].uc[b.nesne[0]].tip]) for (const x of l) x.yaklas = 18; return l;
  }
}
const f2 = (tip) => FIS[tip][2] * 0.4;
