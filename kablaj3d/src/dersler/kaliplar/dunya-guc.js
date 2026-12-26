// Güç dünyası (ders 8, 9): kalın tellerin ucu pabuç, dişi uç ya da lehimlik çıplak uçtur; somun, ana anahtarın kolu, acil stop mantarı ve lehim buradadır. DunyaKat'ın üstüne kurulur; dersin SAHNE verisini okur.
// SAHNE.teller3[…].uc: { a: 'lehim' | 'pabuc' | 'disi' | 'ince', b }   r: telin yarıçapı   pab: { a: { delik, R, renk, cap, eks } }   kuy: { a: [x, y, z] } (pabucun kuyruğu hangi yöne çıkar)
// SAHNE.kat: { 'b:g07': 1 } (aynı saplamada kaçıncı sıra)   ters: ['xr'] (modelin uç yönü dışa bakan parçalar)   somun: { 'yb:S3': { olcek, kat, sap } }   olcYeri: { 'xr:+': { parca, k: [x, y, z], yon } } (ölçü iğnesinin değdiği metal, parça ekseninde)
// SAHNE.parcalar[…].kosul: (S) => görünsün mü
// Durum: kol: 0 OFF, 1 ON   mantar: 1 basılı   som[saplama]: 'el' | 'sik'   leh['xr:+']: 1   mak['a:g02']: 'geri' | 'buzuk'
import * as THREE from 'three';
import { Parca, MASA } from '../../dunya.js';
import { V } from '../../yardim.js';
import { EK_AD } from '../../adlar.js';
import { olc } from '../../devre.js';
import { sur } from '../../ses.js';
import { DunyaKat } from './dunya-kat.js';

const YUKARI = V(0, 1, 0), ASAGI = V(0, -1, 0), KAT = 5, PI = Math.PI, OLCEK = { havya: 0.4, lehimteli: 0.55 }, TUT_Y = { havya: [92, 76], lehimteli: [46, 24] }, AC = { pabuc: 1.1 };
const MODEL = { lehim: 'kalin-uc', pabuc: 'halka-pabuc', disi: 'disi-uc', ince: 'ince-uc' };
export class DunyaGuc extends DunyaKat {
  constructor(sahne, veri, motor, kamera) {
    super(sahne, veri, motor, kamera); const D = this.D, gizli = (p) => { p.hG = 0; p.u.gor.value = 0; p.grup.visible = false; return p; };
    for (const x of D.ters || []) for (const [k, l] of [x.split(':')]) for (const u of l ? [l] : Object.keys(D.uclar[k])) { const q = this.P[k].uclar[u]; if (!q.dondu) { this.P[k].uclar[u] = { ...q, konum: q.konum.clone(), yon: q.yon.clone().negate(), dondu: true }; } }
    for (const [k, T] of Object.entries(this.T7)) for (const y of ['a', 'b']) { const p = T.uc[y]; p.tip = T.o.uc?.[y] || 'lehim'; p.kuy = V(...(T.o.kuy?.[y] || [0, 0, 1])).normalize(); if (p.tip === 'pabuc') p.uclar.agiz = p.uclar.halka; if (T.o.bantUc && y === 'a') T.bant = gizli(new Parca(this, 'bant-sargi', {}, { ad: 'Bantlı halka', gorev: 'Boşta duran metal bir yere değmesin.' })); }
    this.som = {}; for (const [h, o] of Object.entries(D.somun || {})) { const p = (this.som[h] = gizli(new Parca(this, 'somun-takimi', {}, { ad: o.ad || 'Somun ve pullar', gorev: 'Pabucu saplamaya sıkar. Yaylı pul gevşemeyi zorlaştırır.' }))); p.o = o; p.hOlcek = p.olcek = o.olcek || 1; }
    { const p = (this.alet.anahtar = gizli(new Parca(this, 'anahtar8', {}, { ad: 'Somun anahtarı', gorev: 'Somunu sıkar. Boyu somuna uymalı.' }))); p.uclar.uc = p.uclar.agiz; EK_AD['alet:anahtar'] = 'somun anahtarı'; }
    EK_AD.kol = 'ana anahtarın kırmızı kolu'; EK_AD.mantar = 'acil stop mantarı';
    // akan lehim: uç ile kabın birleştiği yerde
    const lm = new THREE.MeshStandardMaterial({ color: '#dfe3e6', metalness: 1, roughness: 0.18 }); this.lehB = {}; for (const h of D.lehim || []) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), lm); m.castShadow = true; m.visible = false; m.userData.ad = ['Lehim', 'Teli ve kabı birleştirir.']; this.lehB[h] = m; const [k] = h.split(':'); this.P[k].grup.add(m); m.position.copy(this.P[k].uclar[h.split(':')[1]].konum).addScaledVector(this.P[k].uclar[h.split(':')[1]].yon, -0.4); }
    { const h = this.alet.havya.m, f = h.isi; h.isi = (k) => { f(k); }; }
  }
  // ------------------------------------------------------------------------------------------------ tel uçları
  ucModel(o, y) { const t = o.uc?.[y] || 'lehim', r = o.r || 2.2; return [MODEL[t], t === 'pabuc' ? o.pab[y] : t === 'disi' ? { renk: o.disi || 'sari' } : { renk: o.renk, r }]; }
  ucDurus(p, konum, yon, kuy) { if (p.tip !== 'pabuc') return super.ucDurus(p, konum, yon); let k = (kuy ? V(...kuy) : p.kuy).clone(); if (Math.abs(k.dot(yon)) > 0.95) k = V(0, 0, 1); return p.durus('halka', konum, yon, k, V(0, 0, 1)); }
  uc3(h) { const u = super.uc3(h); if (this.D.dilde?.[h] && this.S?.p?.[this.D.dilde[h].p]) { const q = this.tas[this.D.dilde[h].p].uclar.dil, p = this.tas[this.D.dilde[h].p]; return { konum: q.konum.clone().applyQuaternion(p.hq).add(p.hp), yon: q.yon.clone().applyQuaternion(p.hq) }; } return u; }
  /** Ucun oturduğu yer: saplamada sırası kadar yukarıda, lehim kabında biraz içeride */
  otur3(id, h) { const u = this.uc3(h), t = this.uclar7[h].tur, k = this.D.kat?.[id] || 0; if (t === 'saplama') u.konum.addScaledVector(u.yon, -0.15 - k * AC.pabuc); else if (t === 'lehim') u.konum.addScaledVector(u.yon, this.D.derin?.[h.split(':')[0]] ?? 4); else if (t === 'vidali') u.konum.addScaledVector(u.yon, 5); return u; }
  takili(k, y) { const h = this.S[y]?.[k], o = this.D.teller3[k]; if (h) return this.otur3(`${y}:${k}`, h); const [x, z, d, yy] = o.bekle[y], pb = this.T7[k].uc[y].tip === 'pabuc'; return { konum: V(x, MASA + (yy ?? KAT) + (pb ? 0.15 : (o.r || 2.2) + 0.9), z), yon: pb ? ASAGI.clone() : V(d, 0, 0), kuy: pb ? [-d, 0, 0] : null }; }
  dolu(h) { return this.uclar7[h]?.tur === 'saplama' ? null : super.dolu(h); }
  olcYer(h) {
    const o = this.D.olcYeri?.[h]; if (o) { const p = this.P[o.parca]; return { konum: V(...o.k).applyQuaternion(p.hq).add(p.hp), yon: V(...(o.yon || [0, -1, 0])).applyQuaternion(p.hq) }; }
    const u = this.uc3(h), t = this.uclar7[h]?.tur; if (t === 'vidali') return super.olcYer(h); if (t === 'saplama') return { konum: u.konum.addScaledVector(u.yon, -(this.D.saplamaBoy?.[h.split(':')[0]] ?? 9)), yon: u.yon }; if (t === 'yassi') return { konum: u.konum.addScaledVector(u.yon, -3).add(V(0, 3.6, 0)), yon: ASAGI.clone() }; return u;
  }
  // ------------------------------------------------------------------------------------------------ durum → sahne
  /** Adım bitip sonuç kartı açıkken motor sonraki adımdadır: onun ucu diye, ölçümde duran uç yerinden kaldırılmaz */
  bakilan() { return this.adimBitti ? [] : super.bakilan(); }
  kur(S, hemen = false) {
    this.adimBitti = !!this.adimTut;
    const once = this.S; super.kur(S, hemen); S = this.S; const D = this.D;
    for (const [k, o] of Object.entries(D.parcalar)) if (o.kosul && !o.kosul(S)) { const p = this.P[k]; p.hG = 0; if (hemen) { p.u.gor.value = 0; p.grup.visible = false; } }
    for (const [h, p] of Object.entries(this.som)) { const s = S.som?.[h]; p.hG = s ? 1 : 0; const y = this.somYer(h); p.git(y.p, y.q, hemen || p.u.gor.value < 0.05); if (s) p.m.sik(s === "sik" ? 1 : 0.45, 1); if (hemen) { p.u.gor.value = p.hG; p.grup.visible = !!p.hG; } }
    for (const [h, m] of Object.entries(this.lehB)) { m.visible = !!S.leh?.[h]; if (m.visible) this.lehYaz(h, 1); }
    for (const [k, T] of Object.entries(this.T7)) for (const y of ['a', 'b']) { const m = T.uc[y].oynar.makaron, s = S.mak?.[`${y}:${k}`]; if (!m) continue; m.visible = !!s; m.position.z = s === 'geri' ? 15 : 0; m.scale.set(s === 'geri' ? 1.18 : 1, s === 'geri' ? 1.18 : 1, 1); }
    for (const T of Object.values(this.T7)) if (T.o.bantUc) T.bant.git(T.uc.a.hp.clone(), T.uc.a.hq.clone(), hemen || T.bant.u.gor.value < 0.05);
    if (this.P.sw && !this.donuyor) this.P.sw.m.kolAc(S.kol || 0); if (this.P.mn && !this.donuyor) { const h = S.mantar ? 1 : 0; if (once && !hemen && !!once.mantar !== !!S.mantar) this.canlandir(0.12, (t) => this.P.mn.m.bas(h ? t : 1 - t)); else this.P.mn.m.bas(h); this.P.mn.oynar.mantar.rotation.y = 0; }
    // kol ya da mantar ölçüm sürerken oynadıysa: ekranla birlikte ses de değişir
    if (once && !hemen && S.prob?.kirmizi && S.prob?.siyah && ((once.kol || 0) !== (S.kol || 0) || (once.mantar || 0) !== (S.mantar || 0)) && once.prob?.siyah === S.prob.siyah) { const o = olc(S, S.prob.kirmizi, S.prob.siyah); clearTimeout(this.bipT); sur('bip', o.bip); this.bipT = setTimeout(() => sur('bip', false), 900); }
  }
  somYer(h) { const o = this.som[h].o, u = this.uc3(h), n = u.yon.clone().negate(), q = new THREE.Quaternion().setFromUnitVectors(YUKARI, n); return { p: u.konum.addScaledVector(n, 0.15 + (o.kat || 1) * AC.pabuc), q, n }; }
  lehYaz(h, k) { const m = this.lehB[h]; m.visible = k > 0.02; const s = this.D.lehBoy || [2.5, 2.4, 3.2]; m.scale.set(s[0] * (0.35 + 0.65 * k), s[1] * (0.35 + 0.65 * k), s[2] * (0.35 + 0.65 * k)); }
  // ------------------------------------------------------------------------------------------------ somun
  cevirYaz(l, k) { if (!l.h.id.startsWith('somun:')) return super.cevirYaz(l, k); this.som[l.h.id.slice(6)].m.sik(0.45 + 0.55 * k, 1.6); }
  anahtarDur(h, aci) { const p = this.alet.anahtar, s = this.som[h], y = this.somYer(h), t = V(...(s.o.sap || [0.35, 0, 1])).normalize(), a = ((aci % 1.05) + 1.05) % 1.05; t.applyAxisAngle(y.n, 0.45 - a * 0.85); p.hOlcek = (s.o.olcek || 1) * 0.98; return p.durus('uc', y.p.addScaledVector(y.n, 3.2 * (s.o.olcek || 1)), y.n.clone().negate(), t, V(0, 0, 1)); }
  cevirDurus(l, aci) { if (!l.h.id.startsWith('somun:')) return super.cevirDurus(l, aci); const d = this.anahtarDur(l.h.id.slice(6), aci), p = this.alet.anahtar; p.tau = 0.04; p.git(d.p, d.q); return true; }
  // ------------------------------------------------------------------------------------------------ aletler
  aletYonu(ad) { const e = this.ekranda(0, 0), y = (r, t, f) => ({ yon: V().addScaledVector(e.r, r).addScaledVector(e.t, t).addScaledVector(e.f, f).normalize(), yan: e.r }); if (ad === 'havya') return y(-0.72, -0.4, 0.42); if (ad === 'lehimteli') return y(0.7, -0.55, 0.34); if (ad === 'anahtar') { const b = this.motor.acik[0], h = b?.hedef?.startsWith('somun:') && b.hedef.slice(6); return { yon: h ? this.uc3(h).yon : ASAGI.clone(), yan: V(0, 0, 1) }; } return super.aletYonu(ad); }
  aletPark(ad, hemen, kam) {
    if (ad === 'anahtar') { const b = this.motor.acik[0], h = b?.hedef?.startsWith('somun:') ? b.hedef.slice(6) : Object.keys(this.som)[0], d = this.anahtarDur(h, 0), p = this.alet.anahtar, a = this.motor.adim?.aletYer?.anahtar || [0.42, 0.5]; p.tau = 0.14; p.git(this.ekranda(a[0], a[1], 0.86, kam).p, d.q, hemen); return; }
    if (!OLCEK[ad]) return super.aletPark(ad, hemen, kam); const p = this.alet[ad], y = this.aletYonu(ad), h = ad === 'havya' && this.S.havya, a = this.motor.adim?.aletYer?.[ad] || { havya: [0.12, 0.06], lehimteli: [-0.36, 0.06] }[ad]; p.hOlcek = OLCEK[ad]; const d = p.durus('uc', h ? this.birYer(h, ad) : this.ekranda(a[0], a[1], 0.9, kam).p, y.yon, y.yan); p.tau = 0.14; p.git(d.p, d.q, hemen);
  }
  birYer(h, ad) { const u = this.uc3(h.replace(/^bir:/, '')), e = this.ekranda(0, 0); return u.konum.add(V(0, 2, 0)).addScaledVector(e.r, ad === 'havya' ? 0.9 : -0.9); }
  lehimle(k) { const b = this.motor?.acik?.[0]; if (b?.tur !== 'lehim' || !this.lehB) return; const h = b.hedef.replace(/^bir:/, ''); this.canliL = this.canliH === h ? Math.max(this.canliL, k) : k; this.canliH = h; if (this.canliL > 0.02) this.lehYaz(h, this.canliL); }
  // ------------------------------------------------------------------------------------------------ kol ve mantar
  donen(id) { if (id === 'kol') { const u = this.P.sw.uc('kol'), m = this.P.sw.oynar.kol; return { orta: u.konum, tut: m.localToWorld(V(11, 0, 17)), hedef: PI / 2, yon: this.S.kol ? -1 : 1 }; } if (id === 'mantar') { const m = this.P.mn.oynar.mantar; return { orta: m.localToWorld(V(0, 22, 0)), tut: m.localToWorld(V(16, 20, 8)), hedef: PI * 0.45, yon: 1 }; } return super.donen(id); }
  donenYaz(id, aci) { if (id === 'kol') { this.donuyor = true; const k = Math.max(0, Math.min(1, aci / (PI / 2))); this.P.sw.m.kolAc(this.S.kol ? 1 - k : k); return; } if (id === 'mantar') { this.donuyor = true; this.P.mn.oynar.mantar.rotation.y = -aci; return; } super.donenYaz(id, aci); }
  cekilen(id) { const [k, t] = id.split(':'); if (k === 'p' && this.motor.acik?.[0]?.tur === 'cek') { const p = this.tas[t]; return { p, ev: this.tasYer(t, this.S.p[t]).p, yon: YUKARI.clone() }; } return k === 'alet' || k === 'p' ? null : super.cekilen(id); }
  agac(id) { return id === 'kol' ? this.P.sw.oynar.kol : id === 'mantar' ? this.P.mn.oynar.mantar : id.startsWith('alet:') ? this.alet[id.slice(5)].grup : super.agac(id); }
  tutma(id) {
    if (id === 'kol' || id === 'mantar') return id === 'mantar' && this.motor.acik[0]?.tur === 'bas' ? this.P.mn.uc('bas').konum : this.donen(id).tut; const [k, t] = id.split(':'); if (id === 'alet:anahtar') return this.alet.anahtar.grup.localToWorld(V(0, 0, 26));
    if (k === 'alet' && TUT_Y[t]) { const [y1, y0] = TUT_Y[t], v = V(); for (let y = y1; ; y -= 4) { const p = this.alet[t].grup.localToWorld(V(0, y, 0)); v.copy(p).project(this.sahne.kam); if (y <= y0 || (Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.84 && !this.panelde?.((v.x + 1) / 2 * this.sahne.w, (1 - v.y) / 2 * this.sahne.h, 34))) return p; } }
    const u = this.uclu(id); if (u) { const p = this.T7[u.l[0]].uc[u.y]; return p.grup.localToWorld(V(0, p.tip === 'pabuc' ? 3 : 0, { pabuc: 15, disi: 11, lehim: 5, ince: 4 }[p.tip])); } return super.tutma(id);
  }
  ucu(id) { if (id === 'kol' || id === 'mantar') return this.tutma(id); return super.ucu(id); }
  tasi(id, konum, yon) {
    const [k, t] = id.split(':'); if (id === 'alet:anahtar') { const p = this.alet.anahtar, b = this.motor.acik[0], d = this.anahtarDur(b.hedef.slice(6), 0), u = p.uclar.uc; this.tasinan = p; p.tau = 0.045; p.git(konum.clone().sub(u.konum.clone().multiplyScalar(p.hOlcek).applyQuaternion(d.q)), d.q); return; }
    if (k === 'alet' && OLCEK[t]) { const p = this.alet[t], y = this.aletYonu(t), d = p.durus('uc', konum, y.yon, y.yan); this.tasinan = p; p.tau = 0.045; p.git(d.p, d.q); return; } super.tasi(id, konum, yon);
  }
  birak() { super.birak(); this.donuyor = false; }
  tasYer(k, h) { const y = this.yerBul(h), p = this.tas[k], o = this.D.tasinir[k], d = this.D.yerler[h]; if (d?.don || d?.yon) { if (o.uc) return p.durus(o.uc, y.konum, V(...d.yon), V(...(d.yanD || [0, 0, 1])), V(...(d.yanY || [1, 0, 0]))); return { p: y.konum.clone(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(...(d.don || o.don || [0, 0, 0]))) }; } return super.tasYer(k, h); }
  yerBul(h) { const y = this.D.yerler[h]; if (y?.telUc) { const p = this.T7[y.telUc[1]].uc[y.telUc[0]]; return { konum: p.hp.clone().add(V(...(y.kay || [0, 0, 0]))), yon: ASAGI.clone() }; } if (y?.nokta) return { konum: V(y.nokta[0], MASA + y.nokta[1], y.nokta[2]), yon: y.yon ? V(...y.yon) : ASAGI.clone() }; if (y?.sap) { const u = this.uc3(y.sap); return { konum: u.konum.addScaledVector(u.yon, -0.2), yon: u.yon }; } return super.yerBul(h); }
  yaziliMi(id) { return super.yaziliMi(id); }
  // ------------------------------------------------------------------------------------------------ hedefler
  hedefler(a) {
    const b = this.motor.acik[0], l = []; if (b.tur === 'sik') { for (const h of Object.keys(this.som)) if (this.S.som?.[h] && h.split(':')[0] === b.hedef.split(':')[1]) { const y = this.somYer(h); l.push({ id: 'somun:' + h, konum: y.p.addScaledVector(y.n, 3.2 * (this.som[h].o.olcek || 1)), yon: null, yaklas: 14 }); } return l; }
    if (b.tur === 'isitbakir' || b.tur === 'lehim') { for (const h of [b.hedef, ...(a.oteki || [])]) l.push({ id: h, konum: this.birYer(h, b.nesne.split(':')[1]), yon: null, yaklas: 4, dar: true }); return l; }
    if (b.tur !== 'bagla') return super.hedefler(a); const el = this.uclu(b.nesne), hp = new Set([b.hedef.split(':')[0], ...(b.hedefParca || a.hedefParca || [])]);
    for (const u of this.veri.uclar) { if (!hp.has(u.parca) || !this.P[u.parca].hG) continue; const d = this.dolu(u.id); if (d && !el.l.includes(d.slice(2))) continue; const q = this.otur3(b.nesne, u.id), geri = (m) => q.konum.clone().addScaledVector(q.yon, -m), s = u.tur === 'saplama'; l.push({ id: u.id, konum: q.konum, yon: q.yon, ...(s ? {} : { kol: geri(9), im: geri(4) }), yaklas: s ? 22 : 13, yazi: u.yazi, dar: !s }); } return l;
  }
}
