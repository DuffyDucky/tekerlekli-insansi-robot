// Kat dünyası: kartlar plakanın üstünde durur, dişi uçlu teller iki ucundan takılır. DunyaTezgah'ın üstüne kurulur; dersin SAHNE verisini okur.
// SAHNE'ye ekler: teller3: { kimlik: { renk, uc: { a: 'disi' | 'ciplak', b } , bekle: { a: [x, z, yonX], b: [...] } (boştaki uç, plakanın üstünde), yol: [[x, y masadan, z] × 3] (iki ucu takılıyken) } }
//   demet: { ilk: [tel, …] } (dört tel birlikte tutulur, ilkinin kimliğiyle)   uclar: { parça: { uç: modelin uç adı } }   sira: { 'esp:3V3.2': 'sira' } (ucu başka modelde duran pin)
// Durum: gor[tel]: görünür   a / b[tel]: ucun takılı olduğu yer   v['opt:V1']: 1 gevşek vida   p[taşınır]   bant[tel]: 1 (boş ucu bantlı)   esp: 1
import * as THREE from 'three';
import { Parca, MASA } from '../../dunya.js';
import { PARCALAR } from '../../parca-kayit.js';
import { V, silindir } from '../../yardim.js';
import { Tel } from '../../tel.js';
import { yama } from '../../sahne.js';
import { EK_AD, TEL_RENK } from '../../adlar.js';
import { DunyaTezgah } from './dunya-tezgah.js';

const ASAGI = V(0, -1, 0), YUKARI = V(0, 1, 0), KAT = 5, SOLGUN = 0.82, yumusa = (dt, t) => 1 - Math.exp(-dt / t);
/** Vidalı ağza giren çıplak uç: bakır −Z, tel +Z. Boyları dişi uçla aynı eksende */
PARCALAR['ciplak-uc'] = { bilgi: { kimlik: 'ciplak-uc', ad: 'Soyulmuş uç', gorev: 'Vidalı ağza girer.' }, yap(_T, _y, { renk = 'sari' } = {}) {
  const g = new THREE.Group(), kilif = new THREE.MeshStandardMaterial({ color: TEL_RENK[renk], roughness: 0.42 }), bakir = new THREE.MeshStandardMaterial({ color: '#d58a55', metalness: 0.95, roughness: 0.34 }), a = silindir(0.65, 0.65, 7, kilif, 0, 0, 0, 'z'), b = silindir(0.4, 0.4, 6.4, bakir, 0, 0, 0, 'z'); a.position.z = 3.4; b.position.z = -3; g.add(a, b);
  return { grup: g, oynar: {}, uclar: { agiz: { konum: V(0, 0, -6), yon: V(0, 0, -1), tur: 'vidali' }, tel: { konum: V(0, 0, 6.6), yon: V(0, 0, 1), tur: 'tel' } } };
} };

export class DunyaKat extends DunyaTezgah {
  constructor(sahne, veri, motor, kamera) {
    super(sahne, veri, motor, kamera); const D = this.D; this.YER.kat7 = V(0, 182, 137); this.uclar7 = Object.fromEntries(veri.uclar.map((u) => [u.id, u]));
    for (const [k, l] of Object.entries(D.uclar)) for (const [u, m] of Object.entries(l)) { if (!this.P[k].uclar[m]) throw new Error(`${k}: model ucu yok: ${m}`); this.P[k].uclar[u] = this.P[k].uclar[m]; }
    this.T7 = {}; const gizli = (p) => { p.hG = 0; p.u.gor.value = 0; p.grup.visible = false; return p; };
    for (const [k, o] of Object.entries(D.teller3)) {
      const t = veri.teller.find((x) => x.kimlik === k), u = { solgun: { value: 0 }, gor: { value: 1 } }, uc = {}; for (const y of ['a', 'b']) { uc[y] = gizli(new Parca(this, ...(this.ucModel?.(o, y) || [o.uc?.[y] === 'ciplak' ? 'ciplak-uc' : 'jumper-ucu', { renk: o.renk }]), { ad: t.ad, gorev: o.gorev || 'Bir ucu bir karta, öbür ucu ESP32’ye gider.' })); EK_AD[`${y}:${k}`] = o.tutAd || t.ad[0].toLocaleLowerCase('tr') + t.ad.slice(1); }
      const tup = this.telEkle(new Tel({ kimlik: 'kat', renk: TEL_RENK[o.renk], r: o.r || 0.65, malzeme: yama(new THREE.MeshStandardMaterial({ color: TEL_RENK[o.renk], roughness: 0.42 }), u) })); tup.sabit = tup.engelsiz = true; tup.grup.visible = false; tup.grup.userData.ad = [t.ad, o.gorev || 'Sinyal ya da besleme taşır.']; this.T7[k] = { o, t, u, uc, tup, w: 0, hw: 0, bant: gizli(new Parca(this, 'bantli-uc', { r: o.bantR || 1.75 }, { ad: 'Bantlı uç', gorev: 'Boşta duran metal bir yere değmesin.' })) };
    }
    for (const [k, l] of Object.entries(D.demet)) for (const y of ['a', 'b']) EK_AD[`${y}:${k}`] = D.demetAd[k];
  }
  // ------------------------------------------------------------------------------------------------ uçların yeri
  /** Bir pinin ya da ağzın dünyadaki yeri. 'bt:vin': telin boş ucu   'yv:D21': ESP32'nin girdiği delik */
  uc3(h) {
    const [k, u] = h.split(':'); if (k === 'bt') { const p = this.T7[u].uc.b, q = p.uclar.agiz; return { konum: q.konum.clone().applyQuaternion(p.hq).add(p.hp), yon: q.yon.clone().applyQuaternion(p.hq).negate() }; }
    const p = this.P[k === 'yv' ? 'esp' : this.D.sira[h] || k], q = p.uclar[k === 'yv' ? 'yuva:' + u : u]; if (!q) throw new Error('uç yok: ' + h); return { konum: q.konum.clone().applyQuaternion(p.hq).add(p.hp), yon: q.yon.clone().applyQuaternion(p.hq) };
  }
  dolu(h) { const S = this.S; for (const y of ['a', 'b']) for (const [t, x] of Object.entries(S[y] || {})) if (x === h) return `${y}:${t}`; return null; }
  /** Ölçü iğnesinin değeceği yer: pinde dişi uç varsa ucun penceresindeki metal */
  olcYer(h) { const u = this.uc3(h), d = this.dolu(h); if (h.startsWith('bt:')) { const [, t] = h.split(':'), p = this.T7[t].uc.b; return { konum: V(0, 1.2, -1.7).applyQuaternion(p.hq).add(p.hp), yon: u.yon }; } if (d && this.uclar7[h]?.tur !== 'vidali') { const [y, t] = d.split(':'), p = this.T7[t].uc[y]; return { konum: V(0, 1.2, -1.7).applyQuaternion(p.hq).add(p.hp), yon: u.yon }; } if (this.uclar7[h]?.tur === 'vidali') { const p = this.P[h.split(':')[0]], v = p.uclar['vida:' + h.split(':')[1]]; if (v) return { konum: v.konum.clone().applyQuaternion(p.hq).add(p.hp), yon: ASAGI.clone() }; } return u; }
  probHedef(h) { const [, p, u] = h.split(':'); return p === 'prob' ? this.prob[u].uc('uc').konum : this.olcYer(`${p}:${u}`).konum; }
  /** Dişi ucun duruşu: ağzı yon'a bakar, penceresi öne (yatıksa yukarı) */
  ucDurus(p, konum, yon) { return p.durus('agiz', konum, yon, Math.abs(yon.y) > 0.7 ? V(-1, 0, 0) : V().crossVectors(YUKARI, yon.clone().negate()).normalize(), V(1, 0, 0)); }
  takili(k, y) { const h = this.S[y]?.[k]; if (!h) { const [x, z, d] = this.D.teller3[k].bekle[y]; return { konum: V(x, MASA + KAT + 1.35, z), yon: V(d, 0, 0) }; } const u = this.uc3(h); if (this.uclar7[h].tur === 'vidali') u.konum.addScaledVector(u.yon, 5); return u; }
  // ------------------------------------------------------------------------------------------------ durum → sahne
  kur(S, hemen = false) {
    super.kur(S, hemen); S = this.S; const a = this.adimTut || this.motor.gorunum, el = new Set((a?.canliTel || []).concat(...(a?.bekle || []).map((b) => (/^[ab]:/.test(b.nesne) ? this.D.demet[b.nesne.slice(2)] || [b.nesne.slice(2)] : []))));
    for (const [k, T] of Object.entries(this.T7)) {
      const g = S.gor?.[k] ? 1 : 0, sol = a && a.canliTel !== 'hepsi' && !el.has(k) ? SOLGUN : 0; T.tup.grup.visible = !!g; T.hS = sol; T.hw = S.a?.[k] && S.b?.[k] ? 1 : 0; if (hemen) { T.w = T.hw; T.u.solgun.value = sol; }
      for (const y of ['a', 'b']) { const p = T.uc[y], yeni = p.u.gor.value < 0.05; p.hG = g; p.hS = sol; if (!g || this.tasinan === p || this.eldeUc?.includes(p)) continue; const q = this.takili(k, y), d = this.ucDurus(p, q.konum, q.yon, q.kuy); p.tau = 0.13; p.git(d.p, d.q, hemen || yeni); }
      const b = T.bant; b.hG = g && S.bant?.[k] ? 1 : 0; b.hS = sol; b.git(T.uc.b.hp.clone(), T.uc.b.hq.clone(), hemen || b.u.gor.value < 0.05);
    }
    for (const [k, h] of Object.entries(S.p || {})) if (this.D.yerler[h]?.tel && this.tasinan !== this.tas[k]) { const d = this.tasYer(k, h); this.tas[k].git(d.p, d.q, hemen); }   // telin üstündeki etiket, teller yerine geçtikten sonra konur
    if (this.P.opt) for (const u of ['V1', 'V2', 'G.V1', 'G.V2']) this.vidaKoy('opt', u, S.v?.['opt:' + u] ?? 0);
    if (hemen) { this.telCiz(0.05); for (const T of Object.values(this.T7)) for (const p of [T.uc.a, T.uc.b, T.bant]) { p.u.gor.value = p.hG; p.u.solgun.value = p.hS; p.grup.visible = p.hG > 0; } }
    if (this.alet.multimetre.hG) { for (const [r, p] of this.probSira()) if (p.hG && S.prob?.[r] && this.tasinan !== p) this.probKoy(r, S.prob[r], hemen); this.ekranYaz(); }   // iğneler telin ucuna, uçlar yerine oturduktan sonra konur
  }
  vidaKoy(k, u, d) { const v = this.P[k].oynar['vida:' + u]; if (!v) return; v.userData.y0 ??= v.position.y; v.position.y = v.userData.y0 + d * 1.5; v.rotation.y = d * Math.PI * 2.5 + 0.5; }
  guncelle(dt) { super.guncelle(dt); if (this.T7 && this.S) this.telCiz(dt); }
  /** Telin eğrisi: iki ucun o anki duruşundan; ikisi de takılınca plakanın üstündeki yoluna yerleşir */
  telCiz(dt) {
    for (const T of Object.values(this.T7)) {
      if (!T.tup.grup.visible) continue; T.u.solgun.value += (T.hS - T.u.solgun.value) * yumusa(dt, 0.16); T.w += (T.hw - T.w) * yumusa(dt, 0.22); if (Math.abs(T.hw - T.w) < 0.002) T.w = T.hw; for (const y of ['a', 'b']) T.uc[y].grup.updateMatrixWorld(true);
      const A = T.uc.a.uc('tel'), B = T.uc.b.uc('tel'), iz = [A.konum, B.konum, A.yon, B.yon].map((v) => `${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`).join() + T.w.toFixed(3); if (iz === T.iz) continue; T.iz = iz;
      const a1 = A.konum.clone().addScaledVector(A.yon, T.o.duz || 6), b1 = B.konum.clone().addScaledVector(B.yon, T.o.duz || 6), L = a1.distanceTo(b1), k = Math.min(46, L * 0.34), z = new THREE.CubicBezierCurve3(a1, a1.clone().addScaledVector(A.yon, k), b1.clone().addScaledVector(B.yon, k), b1), alt = MASA + KAT + 0.15 + (T.o.r || 0.65), orta = [0.25, 0.5, 0.75].map((t, i) => { const p = z.getPoint(t); p.y = Math.max(alt, p.y); if (T.w > 0 && T.o.yol) { const [x, y, q] = T.o.yol[i]; p.lerp(V(x, MASA + y, q), T.w); } return p; });
      const e = new THREE.CatmullRomCurve3([A.konum, a1, ...orta, b1, B.konum], false, 'centripetal'), n = T.tup.x.length; e.arcLengthDivisions = 60; for (let i = 0; i < n; i++) { e.getPointAt(i / (n - 1), T.tup.x[i]); T.tup.o[i].copy(T.tup.x[i]); } T.tup.kirli = true; T.tup.uyku = 0; T.tup.ciz();
    }
  }
  // ------------------------------------------------------------------------------------------------ tutulan şeyler
  uclu(id) { const [y, k] = id.split(':'); return (y === 'a' || y === 'b') && this.T7[k] ? { y, k, l: this.D.demet[k] || [k] } : null; }
  agac(id) { const u = this.uclu(id); return u ? this.T7[u.l[u.l.length >> 1]].uc[u.y].grup : super.agac(id); }
  tutma(id) { const u = this.uclu(id); if (!u) return super.tutma(id); const p = this.T7[u.l[0]].uc[u.y].grup.localToWorld(V(0, 0, 1)); return u.l.length > 1 ? p.lerp(this.T7[u.l.at(-1)].uc[u.y].grup.localToWorld(V(0, 0, 1)), 0.5) : p; }
  ucu(id) { const u = this.uclu(id); return u ? this.T7[u.k].uc[u.y].uc('agiz').konum : super.ucu(id); }
  tasi(id, konum, yon) {
    const u = this.uclu(id); if (!u) return super.tasi(id, konum, yon); const y = yon || ASAGI; this.eldeUc = u.l.map((k) => this.T7[k].uc[u.y]);
    u.l.forEach((k, i) => { const p = this.T7[k].uc[u.y], d = this.ucDurus(p, konum.clone().add(V(i * 2.54, 0, 0)), y); p.tau = 0.045; p.git(d.p, d.q); }); this.tasinan = this.eldeUc[0];
  }
  birak() { super.birak(); this.eldeUc = null; for (const T of Object.values(this.T7 || {})) for (const p of [T.uc.a, T.uc.b]) p.tau = 0.13; }
  yaziliMi(id) { return !!this.D.tasinir[id.slice(2)]?.yazili; }
  yerBul(h) { const y = this.D.yerler[h]; if (!y) return super.yerBul(h); if (y.uc) { const p = this.P[y.uc[0]], q = p.uclar[y.uc[1]]; return { konum: q.konum.clone().applyQuaternion(p.hq).add(p.hp), yon: ASAGI.clone() }; } if (y.tel) { const p = y.tel.map((k) => this.T7[k].uc.b), m = p[0].hp.clone().add(p[1].hp).multiplyScalar(0.5); return { konum: m.add(V(...y.kay)), yon: ASAGI.clone() }; } const p = this.P[y.parca]; return { konum: V(...y.kay).applyQuaternion(p.hq).add(p.hp), yon: ASAGI.clone() }; }
  // vida
  cevirYaz(l, k) { const [, p, u] = l.h.id.split(':'); this.vidaKoy(p, u, 1 - k); }
  cevirDurus(l, aci) { const [t, p, u] = l.h.id.split(':'); if (t !== 'vida') return super.cevirDurus(l, aci); const T = this.alet.tornavida, c = this.P[p].uc('vida:' + u), m = this.P[p].oynar['vida:' + u], y = this.aletYonu('tornavida'), d = T.durus('uc', c.konum.add(V(0, m.position.y - m.userData.y0, 0)), c.yon, y.yan.clone().applyAxisAngle(YUKARI, -aci)); T.tau = 0.03; T.git(d.p, d.q); return true; }
  // ------------------------------------------------------------------------------------------------ hedefler
  hedefler(a) {
    const b = this.motor.acik[0], l = []; if (b.tur === 'olc') { for (const h of a.olcYer) l.push({ id: 'olc:' + h, konum: this.olcYer(h).konum, yon: null, yaklas: 5, dar: a.dar }); return l; }
    if (b.tur === 'sik') { for (const u of ['V1', 'G.V1', 'V2', 'G.V2']) l.push({ id: 'vida:opt:' + u, ...this.P.opt.uc('vida:' + u), yaklas: 9, uc: u }); return l; }
    if (b.tur !== 'bagla') return super.hedefler(a);
    const s = b.hedefSuz || a.hedefSuz, el = this.uclu(b.nesne); for (const u of this.veri.uclar) {
      if (u.parca !== b.hedef.split(':')[0] || (s && !s.includes(u.grup || u.yan))) continue; const d = this.dolu(u.id); if (d && !el.l.includes(d.slice(2))) continue; const q = this.uc3(u.id), v = u.tur === 'vidali', geri = (m) => q.konum.clone().addScaledVector(q.yon, -m);
      l.push(v ? { id: u.id, konum: q.konum.clone().addScaledVector(q.yon, 5), yon: q.yon, kol: geri(1), im: geri(-1), yaklas: 13, yazi: u.yazi, dar: true } : { id: u.id, ...q, kol: geri(9.4), im: geri(6), yaklas: 15, yazi: (u.sira && u.parca === 'esp' ? u.sira + ' · ' : '') + u.yazi, dar: true });
    } return l;
  }
  // ------------------------------------------------------------------------------------------------ etiketler
  etiketle({ a, l, ekle, et, E }) {      // yazilar: [yer, yazı, dx, dy, sınıf, çizgi]. çizgi: dar pin sırasında yazıyı pinine ince çizgi bağlar
    for (const [h, s, dx = 0, dy = 0, sinif = 'kucuk', cizgi] of (a.bekle.length > 1 && a.yazilar2?.[this.motor.biten.length]) || a.yazilar || []) { const [t, k] = h.split(':'), p = t === 'P' ? this.P[k].grup.position : t === 'olc' ? this.olcYer(h.slice(4)).konum : this.D.yerler[h] ? this.yerBul(h).konum : this.uc3(h).konum, q = cizgi && E(p); if (q) { if (q.z < 1) et.push({ yazi: s, x: q.x + dx, y: q.y + dy, sinif, uc: { x: q.x, y: q.y } }); } else ekle(s, p, sinif, dx, dy); }
    if (l?.tur === 'bagla' && l.h?.yazi && l.h.d < 60) ekle(l.h.yazi, l.h.im || l.h.konum, l.h.dogru ? 'hedef' : '', 0, 36);      // üstüne gelinen pinin sırası ve adı
  }
}
