// "Güç katı" bölümünün üç boyutlu dünyası: tezgâhta dik, sonra yatık duran panel; arkada beşinci bölümün bittiği robot. Tepsinin üstü y = 0. Yerler: guc-kati-olcu.js.
// Panelin üstündeki her parça panelle birlikte gider (ana): panel yerelinde y = 0 alt yüz.
import * as THREE from 'three';
import { V, mal, kutu, doku } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, ara, eksenler, yumusak, Q, PI } from './ortak-dunya.js';
import { dikler } from '../sigma.js';
import { M3, M4 } from '../duzeltme.js';
import { KART, KODLAR, BURCLAR, TUTVIDA, TUT, SAPLAR, KUTU, ROLE, M4LER, M5LER, PANEL, BURC, KART_T, KVIDA, BVIDA, TVIDA, M4BOY, M5BOY, SAP_BOY, M5, BOMBE, KATALT, ITIS, BARA_H, BARA_CEP, TEPSI, LATA, DIK, YATIK_Z, ALTLIK_Z, CETVEL, SEHPA } from './guc-kati-olcu.js';
import { ALTLIK } from './hazirlik-olcu.js';
import { TABLO, ROBOT } from './alt-kat-olcu.js';
import { yonIsi, yuz } from './guc-kati.js';
import { AltKatDunya } from './alt-kat-dunya.js';
import { civata, somun, alyan, anahtar } from '../modeller/baglanti.js';
import * as burc from '../modeller/burc.js';
import { tutucu, altlik } from '../modeller/hazirlik-parca.js';
import { panel, altigenVida, somun5, bombe, role, katKarti, sigortaKutusu, cetvel, kertikli, latalar } from '../modeller/kat-parca.js';

const X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), ASAGI = V(0, -1, 0), ELLE = 0.9, UST = PANEL.t, TERS = Q().setFromAxisAngle(X_, PI), DONUK = (a) => Q().setFromAxisAngle(Y_, a);
const UZAKLAR = { sap: 22, silindir: 22, som5: 14, burc: 14, m38: 16, m36: 14, m310: 16, tut: 34, alyan2: 16, alyan3: 18, alyan4: 20, kutu: 44, role: 44, m416: 22, nay: 14, kt: 36, cetvel: 26, panel: 60, m512: 18 }, YAKA = { tut: 60, kutu: 70, role: 56, kt: 44, panel: 110, cetvel: 70, sap: 40, silindir: 40 };
/** Tepsideki yerler: [x, z] */
const YER = { kutu: [-235, 52], role: [-315, 56], os: [-198, 125], xl: [-288, 125], as: [-190, 185], dc: [-240, 185], m38: [160, 28], m416: [238, 36], nay: [118, 118], burc: [160, 62], m310: [246, 68], m36: [-30, 312], m512: [246, 104], sap: [162, 134], silindir: [274, 134], som5: [162, 160], alyan2: [162, 176], alyan3: [180, 202], alyan4: [-136, 306], anahtar: [166, 276], artik: [233, 98], cetvel: [0, 354], altlik2: [-242, 262] };
export const tezgah = (sahne) => tepsi(sahne, TEPSI, SEHPA);
/** Tahta ayaklı tepsi; sehpa verilirse robotun sağına alçak ikinci masa (7. bölüm de kullanır) */
export function tepsi(sahne, TEPSI, SEHPA) {
  const s = sahne.s, ahsap = mal('#d8b27a', { roughness: 0.75 }), ks = mal('#4d6a70'), w = TEPSI.x * 2, [z0, z1] = TEPSI.z, b = z1 - z0, zo = (z0 + z1) / 2, t = sahne.tepsiG = new THREE.Group();
  const ort = new THREE.MeshStandardMaterial({ roughness: 0.88, map: doku(w, b, (c) => { c.fillStyle = '#5f7f86'; c.fillRect(0, 0, w, b); c.strokeStyle = 'rgba(255,255,255,.11)'; for (let i = 0; i <= w / 10; i++) { c.lineWidth = i % 5 ? 0.3 : 0.8; c.beginPath(); c.moveTo(i * 10, 0); c.lineTo(i * 10, b); c.stroke(); if (i * 10 <= b) { c.beginPath(); c.moveTo(0, i * 10); c.lineTo(w, i * 10); c.stroke(); } } }, 3) });
  t.add(kutu(w, 1.2, b, [ks, ks, ort, ks, ks, ks], 0, -0.6, zo), kutu(w + 16, 16, b + 16, ahsap, 0, -9.4, zo, 4)); for (const x of [-1, 1]) for (const z of [z0 + 18, z1 - 18]) t.add(kutu(26, -TABLO - 17, 26, ahsap, x * (w / 2 - 24), (TABLO - 17) / 2, z, 2)); s.add(t);
  if (SEHPA) { const [a, c] = SEHPA.x, [d, e] = SEHPA.z, g = sahne.sehpa = new THREE.Group(); g.add(kutu(c - a, 1.2, e - d, ks, (a + c) / 2, -0.6, (d + e) / 2), kutu(c - a + 10, 14, e - d + 10, ahsap, (a + c) / 2, -8.4, (d + e) / 2, 3)); for (const x of [a + 14, c - 14]) for (const z of [d + 14, e - 14]) g.add(kutu(18, -TABLO - 15, 18, ahsap, x, (TABLO - 15) / 2, z, 1.5)); s.add(g); }
}
/** Beşinci bölümün sonu */
const ALTSON = { yon: 0, takoz: true, uzat: 2, k: { sag: 4, sol: 4, A: 4, B: 4, C: 4 }, ek: true, gec: true, aku: true, bag: true, cek: true, br: 6, bu: 4, son: true };
/** Beşinci bölümün bittiği hâl tek grup (robotun CAD'inde): o bölümün dünyası sahte sahnede kurulur, takılı parçaları robotla birlikte alınır */
export const altKatRobotu = (sahne, veri) => bitenRobot(sahne, veri, AltKatDunya, ALTSON);
/** Bir bölümün bittiği robot. ek: takili() demeyen ama robotta kalan parçalar */
export function bitenRobot(sahne, veri, Dunya, SON, ek = []) {
  const s = { s: new THREE.Group(), katman: sahne.katman, tepsiG: {}, yanTakoz: {}, lata: {} }, W = new Dunya(s, veri); W.kur(structuredClone(SON), true); W.guncelle(0); const r = W.n.robot, g = r.g, t = r.q.clone().invert(); g.position.set(0, 0, 0); g.quaternion.identity();
  for (const o of Object.values(W.n)) { if (o === r || !(ek.includes(o.id) || (W.takili(o.id, SON) && W.gorunur(o.id, SON)))) continue; o.g.position.copy(o.p.clone().sub(r.p).applyQuaternion(t)); o.g.quaternion.copy(t.clone().multiply(o.q)); g.add(o.g); } g.removeFromParent(); return g;
}
export class GucKatiDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = 0; this.acO = {}; this.F = eksenler(V(...ROBOT.p), ROBOT.x, ROBOT.y, ROBOT.z); const e = (id, m, o = {}) => this.ekle(id, m.grup || m, o), viz = (o, boy, p) => { const c = matla(civata(o, boy)); c.pul.visible = !!p; return c.grup; };
    e('robot', altKatRobotu(sahne, V_.altKat)); e('panel', panel()); e('dik', kertikli()); e('lata', latalar(LATA.l, LATA.h, LATA.d)); e('altlik', altlik()); for (const t of ['y', 'a']) e('tt_' + t, tutucu(t === 'y' ? 'yildiz' : 'anahtarli'));
    for (let i = 0; i < 9; i++) { e('sp_' + i, altigenVida()); e('so_' + i, somun5()); } for (const i of [0, 1]) e('sl_' + i, viz(M5, SAP_BOY)); for (let i = 0; i < 16; i++) { e('bu_' + i, burc.yap()); e('bv_' + i, viz(M3, BVIDA)); } for (const i of [0, 1]) e('bx_' + i, viz(M3, BVIDA)); for (let i = 0; i < 4; i++) e('tv_' + i, bombe(BOMBE[3], TVIDA));
    e('kutu', sigortaKutusu()); e('role', role()); for (let i = 0; i < 3; i++) { e('mb_' + i, viz(M4, M4BOY, true)); const s = somun(M4); matla({ grup: s }); e('mn_' + i, s); } for (const k of KODLAR) { e('kt_' + k, katKarti(k)); for (let i = 0; i < 4; i++) e(`kv_${k}_${i}`, viz(M3, KVIDA)); }
    e('cetvel', cetvel()); for (let i = 0; i < 4; i++) e('mf_' + i, viz(M5, M5BOY, true)); for (const [a, c] of [[2, '#5a9c57'], [3, '#d08a2e'], [4, '#8a5fb0']]) e('alyan' + a, alyan(a, c)); e('anahtar', anahtar());
  }
  cad(x, y, z) { return V(x, y, z).add(this.F.p); }
  ay(id) { const [t, a, b] = id.split('_'); return { t, a, i: +(b ?? a) }; }
  takili(id, S) {
    const { t, a, i } = this.ay(id); switch (t) { case 'tt': return S['t' + a] > 0; case 'sp': return S.sap > 0; case 'so': return S.sap > (i ? 3 : 2); case 'bu': return S.bu > (i ? 2 : 0); case 'bv': return S.bu > (i ? 2 : 1); case 'tv': return S['t' + TUTVIDA[i].t] > 1; case 'kutu': return S.sk > 0; case 'role': return S.ro > 0; case 'mb': return i < 2 ? S.sk > 1 : S.ro > 1; case 'mn': return i < 2 ? S.sk > 2 : S.ro > 1; case 'kt': return S.k[a] > 0; case 'kv': return S.k[a] > 1; case 'mf': return S.m5 > (i ? 1 : 0); } return false;
  }
  /** Panel şimdi elle tutulup götürülecekse üstündeki her parça da paneli tutar */
  panelTut(S) { return S.pn ? S.m5 > 2 && !S.son : S.yat ? KODLAR.every((k) => S.k[k] === 2) && S.bak : S.ro === 2; }
  adi(id, S) {
    const { t, a, i } = this.ay(id), v = this.takili(id, S), P = S.pn ? 'panelt' : 'panel'; if (v && this.panelTut(S) && t !== 'sp' && t !== 'so') return P; switch (t) {
      case 'panel': return P; case 'tt': return v ? 'tutt' : 'tut:' + a; case 'sp': case 'so': { if (!v) return t === 'sp' ? 'sap' : 'som5'; const k = SAPLAR[i].t; if (S['t' + k]) return this.panelTut(S) ? P : t === 'sp' ? 'sapt' : 'som5t'; return S.sap === 1 || S.sap > 3 ? 'tut:' + k : t === 'sp' ? 'sapt' : 'som5t'; } case 'sl': return 'silindir'; case 'bx': return 'm38'; case 'bu': return v ? 'burct' : 'burc'; case 'bv': return v ? 'm38t' : 'm38'; case 'tv': return v ? 'm310t' : 'm310';
      case 'kutu': return v ? 'kutut' : 'kutu'; case 'role': return v ? 'rolet' : 'role'; case 'mb': return v ? 'm416t' : 'm416'; case 'mn': return v ? 'nayt' : 'nay'; case 'kt': return (v ? 'ktt:' : 'kt:') + a; case 'kv': return v ? 'm36t' : 'm36'; case 'mf': return v ? 'm512t' : 'm512';
    } return id;
  }
  vidaKarti(S) { return KODLAR.find((k) => S.k[k] === 1) || KODLAR.find((k) => !S.k[k]) || 'xl'; }
  somut(n, S = this.S) {
    const [a, b] = n.split(':'); switch (a) { case 'panelt': return 'panel'; case 'tut': return 'tt_' + b; case 'tutt': return 'tt_y'; case 'sap': case 'sapt': return 'sp_0'; case 'silindir': return 'sl_0'; case 'som5': return S.sap > 2 ? 'so_1' : 'so_0'; case 'som5t': return 'so_0'; case 'burc': return S.bu ? 'bu_1' : 'bu_0'; case 'burct': return 'bu_0'; case 'm38': return S.bu > 2 ? 'bx_0' : S.bu > 1 ? 'bv_1' : 'bv_0'; case 'm38t': return 'bv_0'; case 'm310': return S.ty > 1 ? 'tv_2' : 'tv_0'; case 'm310t': return 'tv_0';
      case 'kutut': return 'kutu'; case 'rolet': return 'role'; case 'm416': return S.sk > 1 ? 'mb_2' : 'mb_0'; case 'm416t': return 'mb_0'; case 'nay': return S.sk > 2 ? 'mn_2' : 'mn_0'; case 'nayt': return 'mn_0'; case 'kt': case 'ktt': return 'kt_' + b; case 'm36': return `kv_${this.vidaKarti(S)}_0`; case 'm36t': return 'kv_xl_0'; case 'm512': return S.m5 ? 'mf_1' : 'mf_0'; case 'm512t': return 'mf_0'; } return n;
  }
  // ------------------------------------------------------------ panel: dört duruş
  panelYer(y) { switch (y) { case 'on': return eksenler([0, DIK.y + PANEL.z[1], DIK.z - 2], [1, 0, 0], [0, 0, 1], [0, -1, 0]); case 'arka': return eksenler([0, DIK.y + PANEL.z[1], DIK.z - 2 + PANEL.t], [-1, 0, 0], [0, 0, -1], [0, -1, 0]); case 'yatik': return { p: V(0, LATA.h, YATIK_Z), q: Q() }; } return { p: this.cad(0, KATALT, 0), q: Q() }; }
  /** Panel dönerken bile hedefler varacağı yerden hesaplanır; elde taşınırken kendisinden */
  PF() { const o = this.n.panel; return this.elde === 'panel' || this.serbest.has('panel') ? { p: o.p, q: o.q } : this.hedefDurus('panel', this.S); }
  pan(x, y, z) { const f = this.PF(); return V(x, y, z).applyQuaternion(f.q).add(f.p); }
  // ------------------------------------------------------------ panel yerelinde takılı yerler
  spYer(i, ac = 0) { return durus(V(SAPLAR[i].x, BARA_CEP - ac, 0), ASAGI, Z_); }
  soYer(i, ac = 0) { return durus(V(SAPLAR[i].x, BARA_H + ac, 0), Y_, X_); }
  buYer(b) { return durus(V(b.x, UST, b.z), Y_, X_); }
  bvYer(b, ac = 0) { return durus(V(b.x, -ac, b.z), ASAGI, X_); }
  tvYer(i, ac = 0) { return durus(V(TUTVIDA[i].x, -ac, TUTVIDA[i].z), ASAGI, X_); }
  mbYer(i, ac = 0) { return durus(V(M4LER[i].x, UST + M4LER[i].k + M4.pulH + ac, M4LER[i].z), Y_, X_); }
  mnYer(i, ac = 0) { return durus(V(M4LER[i].x, -ac, M4LER[i].z), ASAGI, X_); }
  ktYer(k, yon = 0) { const q = KART[k]; return { p: V(q.c[0], UST + BURC.boy - q.alt, q.c[1]), q: DONUK(yon * PI) }; }
  kvYer(k, i, ac = 0) { const [x, z] = KART[k].d[i]; return durus(V(x, UST + BURC.boy + KART_T + ac, z), Y_, X_); }
  mfYer(i, ac = 0) { return durus(V(M5LER[i].x, UST + M5.pulH + ac, M5LER[i].z), Y_, X_); }
  bosluk(id, S) { if (this.acO[id] !== undefined) return this.acO[id]; const { t, i } = this.ay(id); return t === 'tv' ? (S.ts ? 0 : ELLE) : t === 'mf' ? (S.m5 > 2 ? 0 : ELLE) : t === 'mn' ? (i < 2 && S.sk < 4 ? ELLE : 0) : 0; }
  ana(id, S) {
    if (this.elde === id) return null; const { t, a, i } = this.ay(id), P = (d) => ({ id: 'panel', d }); if (id === 'anahtar') return S.sk === 3 ? P(durus(V(M4LER[0].x, -0.4, M4LER[0].z), ASAGI, V(0, 0, -1))) : null; if (!this.takili(id, S)) return null; const ac = this.bosluk(id, S); switch (t) {
      case 'tt': return P({ p: V(0, UST, TUT[a].z), q: Q() }); case 'sp': return { id: 'tt_' + SAPLAR[i].t, d: this.spYer(i) }; case 'so': return { id: 'tt_' + SAPLAR[i].t, d: this.soYer(i) }; case 'bu': return P(this.buYer(BURCLAR[i])); case 'bv': return P(this.bvYer(BURCLAR[i], ac)); case 'tv': return P(this.tvYer(i, ac));
      case 'kutu': return P({ p: V(KUTU.x, UST + KUTU.taban, KUTU.z), q: Q() }); case 'role': return P({ p: V(ROLE.x, UST, ROLE.z), q: Q() }); case 'mb': return P(this.mbYer(i, ac)); case 'mn': return P(this.mnYer(i, ac)); case 'kt': return P(this.ktYer(a)); case 'kv': return P(this.kvYer(a, i, ac)); case 'mf': return P(this.mfYer(i, ac));
    } return null;
  }
  // ------------------------------------------------------------ tepsi
  /** Tahta altlıktaki tutucular. ters: cepler üstte */
  ttYer(k, ters) { const z = ALTLIK_Z + (k === 'y' ? -18 : 18); return ters ? { p: V(0, ALTLIK.h + BARA_H, z), q: TERS.clone() } : { p: V(0, ALTLIK.h, z), q: Q() }; }
  boyuna(k, i, ara_, r, b = 0) { return durus(V(YER[k][0] + i * ara_, r, YER[k][1] + b), V(0, 0, -1), Y_); }
  yonu(k) { const y = yonIsi(this.S); return y === 'kart:' + k ? this.S.yon : k === 'xl' || k === 'os' ? 1 : 0; }
  hedefDurus(id, S) {
    const { t, a, i } = this.ay(id), Y = YER; switch (t) {
      case 'robot': return this.F; case 'panel': return this.panelYer(yuz(S)); case 'dik': return { p: V(0, 0, DIK.z - 2), q: Q() }; case 'lata': return { p: V(0, 0, 0), q: Q() }; case 'altlik': return { p: S.yat ? V(Y.altlik2[0], 0, Y.altlik2[1]) : V(0, 0, ALTLIK_Z), q: Q() }; case 'tt': return this.ttYer(a, S.sap < 2);
      case 'sp': return this.boyuna('sap', i, 11.5, M5.hexAF / 2 + 0.1, -8); case 'sl': return this.boyuna('silindir', i, 13, M5.basR + 0.1, -8); case 'so': return durus(V(Y.som5[0] + i * 12, 0.1, Y.som5[1]), Y_, X_); case 'bu': return durus(V(Y.burc[0] + (i % 8) * 9.5, 0.1, Y.burc[1] + (i > 7 ? 13 : 0)), Y_, X_); case 'bv': return this.boyuna('m38', i % 8, 8.5, M3.basR + 0.1, i > 7 ? 15 : 0); case 'bx': return this.boyuna('artik', 0, 0, M3.basR + 0.1, i * 16); case 'tv': return this.boyuna('m310', i, 11, BOMBE[3].basR + 0.1);
      case 'kv': { const j = KODLAR.indexOf(a) * 4 + i; return this.boyuna('m36', j % 8, 9, M3.basR + 0.1, j > 7 ? 13 : 0); } case 'mb': return this.boyuna('m416', i, 14, M4.pulR + 0.1); case 'mn': return durus(V(Y.nay[0] + i * 13, 0.1, Y.nay[1]), Y_, X_); case 'mf': if (this.sehpada(S)) return durus(V(SEHPA.m512[0] + i * 14.5, M5.pulR + 0.1, SEHPA.m512[1]), V(0, 0, -1), Y_); return this.boyuna('m512', i, 14.5, M5.pulR + 0.1);
      case 'kutu': return { p: V(Y.kutu[0], KUTU.taban, Y.kutu[1]), q: Q() }; case 'role': return { p: V(Y.role[0], 0, Y.role[1]), q: Q() }; case 'kt': return { p: V(Y[a][0], a === 'xl' ? 14.4 : 9, Y[a][1]), q: DONUK(this.yonu(a) * PI) }; case 'cetvel': if (this.sehpada(S)) return { p: V(SEHPA.cetvel[0], 0, SEHPA.cetvel[1]), q: DONUK(PI / 2) }; return { p: V(Y.cetvel[0], 0, Y.cetvel[1]), q: Q() };
      case 'alyan2': case 'alyan3': case 'alyan4': if (id === 'alyan4' && this.sehpada(S)) return durus(V(SEHPA.alyan4[0], 2.6, SEHPA.alyan4[1]), Z_, X_); return durus(V(Y[id][0], 2.6, Y[id][1]), Z_, X_); case 'anahtar': return durus(V(Y.anahtar[0], 0.1, Y.anahtar[1]), Y_, X_);
    } return this.F;
  }
  sehpada(S) { return S.yat && KODLAR.every((k) => S.k[k] === 2); }
  gonder(o, h, hemen, sure) { super.gonder(o, h, hemen, o.id === 'panel' && !hemen ? 0.6 : sure); }
  // ------------------------------------------------------------ vida ve alyan
  yuzu(f, d) { const e = kat(f, d); return { p: e.p, d: X_.clone().applyQuaternion(e.q), y: Y_.clone().applyQuaternion(e.q) }; }
  yz(d) { return this.yuzu(this.PF(), d); }
  tutF(k) { const S = this.S; return S['t' + k] ? kat(this.PF(), { p: V(0, UST, TUT[k].z), q: Q() }) : this.ttYer(k, S.sap < 2); }
  vidaYuz(h) {
    const [a, k] = h.split(':'); switch (a) { case 'sm': return this.yuzu(this.tutF('y'), this.soYer(k === '0' ? 0 : 1)); case 'bv': return this.yz(this.bvYer(BURCLAR[k === '0' ? 0 : 1])); case 'tv': return this.yz(this.tvYer(k === 'y' ? 0 : 2)); case 'm4': return this.yz(this.mbYer(k === 'kutu' ? 0 : 2)); case 'mn': return this.yz(this.mnYer(0)); case 'kv': return this.yz(this.kvYer(k, 0)); case 'mf': return this.yz(this.mfYer(k === '0' ? 0 : 1)); } return null;
  }
  ucP(p, d, yuva, c) { const [u, v] = dikler(d), o = this.ucDunya(this.PF(), V(...p), V(...d), V(...u), V(...v), yuva, c); o.uzun = !!c && !c.kisa; return o; }
  uc(h, i = 0) {
    const S = this.S, a = h.split(':')[0], G = this.V.sigma || {}; if (a === 'ts') { const q = TUTVIDA[i]; return this.ucP([q.x, -BOMBE[3].basH - this.bosluk('tv_' + i, S), q.z], [0, -1, 0], BOMBE[3].yuva); } if (a === 'ms') { const q = M4LER[i]; return this.ucP([q.x, UST + q.k + M4.pulH + M4.basH, q.z], [0, 1, 0], M4.yuva, G['m4:' + i]); } if (a === 'm5s') { const q = M5LER[i]; return this.ucP([q.x, UST + M5.pulH + M5.basH + this.bosluk('mf_' + i, S), q.z], [0, 1, 0], M5.yuva, G['m5:' + i]); } return null;
  }
  vidaYol(is) { const a = is.id.split(':')[0]; return is.nesne.startsWith('alyan') ? { d0: 1, d1: 0, adim: 1 } : a === 'som' ? { d0: 18, d1: 0, adim: 0.8 } : a === 'tv' ? { d0: 6, d1: ELLE, adim: 0.5 } : a === 'm4' ? { d0: 14, d1: 0, adim: 0.7 } : a === 'm4n' ? { d0: 8, d1: ELLE, adim: 0.7 } : a === 'rv' ? { d0: 14, d1: 0, adim: 0.7 } : a === 'm5' ? { d0: 7, d1: ELLE, adim: 0.8 } : { d0: 5, d1: 0, adim: 0.5 }; }
  toplu(is) {
    const [a, k] = is.id.split(':'), l = (t, ix, f, ac = 0) => ix.map((i) => ({ id: `${t}_${i}`, h: is.hedef, ac, yuz: f(i) })), dizi = (a_, b) => Array.from({ length: b - a_ + 1 }, (_, i) => a_ + i); switch (is.id) {
      case 'som:kalan': return l('so', dizi(1, 8), (i) => this.yuzu(this.tutF(SAPLAR[i].t), this.soYer(i))); case 'burc:kalan': return l('bv', dizi(1, 15), (i) => this.yz(this.bvYer(BURCLAR[i]))); case 'tv:y': case 'tv:a': return l('tv', k === 'y' ? [0, 1] : [2, 3], (i) => this.yz(this.tvYer(i)), ELLE); case 'm4': return l('mb', [0, 1], (i) => this.yz(this.mbYer(i))); case 'm4n': return l('mn', [0, 1], (i) => this.yz(this.mnYer(i)), ELLE); case 'm5:kalan': return l('mf', [1, 2, 3], (i) => this.yz(this.mfYer(i)), ELLE);
      case 'tsik': return dizi(0, 3).map((i) => ({ ac: 'tv_' + [0, 1, 2, 3][i], bas0: ELLE, ...this.uc('ts', i) })); case 'm4sik': return [0, 1].map((i) => ({ ac: 'mn_' + i, bas0: ELLE, ...this.uc('ms', i) })); case 'm5sik': return dizi(0, 3).map((i) => ({ ac: 'mf_' + i, bas0: ELLE, ...this.uc('m5s', i) }));
    } if (a === 'vida') return l('kv_' + k, [0, 1, 2, 3], (i) => this.yz(this.kvYer(k, i))); return [];
  }
  donen(is) { if (is.tip !== 'toplu' || is.nesne.startsWith('alyan')) return []; const l = this.toplu(is).map((c) => c.id); return [...l.slice(1), ...(is.id === 'burc:kalan' ? l.map((i) => i.replace('bv', 'bu')) : [])]; }
  topluKare(is, i, w, tp) {
    if (tp[0].id) { for (let j = 0; j < i; j++) this.koy(tp[j + 1].id, this.vidaDurus(tp[j].h, tp[j].ac, null, tp[j])); if (is.id === 'burc:kalan') { const f = this.PF(); for (let j = 0; j <= i; j++) this.koy('bu_' + (j + 1), kat(f, this.buYer(BURCLAR[j + 1]))); } return; }
    tp.forEach((c, j) => { this.acO[c.ac] = c.bas0 * (1 - (j < i ? 1 : j === i ? w : 0)); }); this.anaYenile();
  }
  anaYenile() { for (const id in this.n) if (/^(tv|mn|mf)_/.test(id) && this.n[id].ana) { const a = this.ana(id, this.S); if (a) this.n[id].ana = a; } }
  // ------------------------------------------------------------ yaklaşma, hedef
  bdYer(k) { return k === 'm4' ? M4LER[2] : k === 'm5' ? M5LER[2] : BURCLAR[0]; }
  btYer() { const a = Math.atan2(190, 230); return { p: this.cad(0, KATALT, -135), q: DONUK(a) }; }
  yaklas(n, h, uzak = 0) {
    const [a, k] = h.split(':'), id = this.somut(n); if (n.startsWith('alyan')) { const c = this.uc(h); if (!c) return null; const y = c.yay ? c.yay[0] + c.yay[1] * 0.9 : 90; return this.alyanDurus(n, c.bas, c.d, y, { uzun: c.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    if (this.vidaYuz(h)) { const d = { sm: 18, bv: 5, tv: 6, m4: 14, mn: 8, kv: 5, mf: 7 }[a]; return this.vidaDurus(h, d + uzak, id); } const P = (d) => { d.p.y += uzak; return kat(this.PF(), d); }; switch (a) {
      case 'cep': { const i = 0, f = this.tutF('y'); return kat(f, this.spYer(i, uzak)); } case 'bd': return P(this.buYer(this.bdYer(k))); case 'tp': return P({ p: V(0, UST, TUT[k].z), q: Q() }); case 'sk': return P({ p: V(KUTU.x, UST + KUTU.taban, KUTU.z), q: Q() }); case 'ry': return P({ p: V(ROLE.x, UST, ROLE.z), q: Q() }); case 'ky': return P(this.ktYer(k, YONSUZ(id) ? 0 : this.S.yon));
      case 'bt': { const d = this.btYer(); d.p.y += uzak; return d; } case 'pb': { const d = this.itisYer(0); d.p.y += uzak; return d; }
    } return null;
  }
  hedefNokta(h, n) {
    const [a, k] = h.split(':'); if (n?.startsWith('alyan')) { const c = this.uc(h); if (c) return c.bas.clone(); } if (a === 'cek') return this.tut(n); const y = this.vidaYuz(h); if (y) return y.p.clone().addScaledVector(y.d, a === 'sm' ? 16 : 3); switch (a) {
      case 'cep': return kat(this.tutF('y'), this.spYer(0)).p; case 'bd': { const b = this.bdYer(k); return this.pan(b.x, UST, b.z); } case 'tp': return this.pan(0, UST, TUT[k].z); case 'sk': return this.pan(KUTU.x, UST, KUTU.z); case 'ry': return this.pan(ROLE.x, UST, ROLE.z); case 'ky': return this.pan(KART[k].c[0], UST + BURC.boy, KART[k].c[1]); case 'bt': return this.btYer().p; case 'pb': return this.cad(...PTUT(KATALT));
    } return V(0, 0, 0);
  }
  /** Panel arkadan sürülür: önce öne, direk yarığa girince iner. k 0 … 1 */
  itisYer(k) { const o = 0.78, i = Math.min(1, k / o), a = Math.max(0, (k - o) / (1 - o)); return { p: this.cad(0, KATALT + ITIS.kalk * (1 - yumusak(a)), -ITIS.geri * (1 - i)), q: Q() }; }
  kayYol() { return { a: this.itisYer(0), b: this.itisYer(1), yon: Z_.clone(), boy: ITIS.geri + ITIS.kalk }; }
  kayKoy(l, k, gir) { const d = this.itisYer(k); this.koy('panel', gir < 1 ? ara(l.d0, d, gir) : d); }
  cekYol(is) { return is.id === 'tcevir' ? { yon: Y_.clone(), son: 70 } : is.id === 'yatir' ? { yon: V(0, -0.25, 1).normalize(), son: 170 } : { yon: V(0.6, 0.8, 0).normalize(), dayan: true }; }
  cekKoy(l) {
    const u = yumusak(Math.min(1, l.k)); if (l.is.id === 'tcevir') { for (const t of ['y', 'a']) { const o = this.ttYer(t, true), a = this.ttYer(t, false), y = u * PI, p = a.p.clone().add(V(0, BARA_H / 2 + Math.sin(y) * 30, 0)), q = Q().setFromAxisAngle(X_, PI - y); void o; this.koy('tt_' + t, { p: p.sub(V(0, BARA_H / 2, 0).applyQuaternion(q)), q }); } return true; }
    if (l.is.id === 'yatir') { const d = ara(this.panelYer('on'), this.panelYer('yatik'), u); d.p.y += Math.sin(u * PI) * 26; this.koy('panel', d); return true; } return false;
  }
  tutYerel(id) {
    const { t, a, i } = this.ay(id), S = this.S; switch (t) { case 'robot': return V(0, 300, 0); case 'panel': return S?.pn ? V(118, UST, -205) : S?.yat ? V(...PTUT(UST)) : V(56, UST, 14); case 'tt': return S && !S['t' + a] ? V(0, S.sap > 1 ? BARA_H : 0, 0) : V(0, BARA_H, 0); case 'sp': case 'sl': return V(1, 0, 0); case 'so': return V(2, 0, 0); case 'bu': return V(4, 0, 0); case 'bv': case 'bx': case 'kv': case 'mb': case 'mf': return V(1.5, 0, 0); case 'tv': return V(0.8, 0, 0); case 'mn': return V(2.5, 0, 0);
      case 'kutu': return V(0, 20, 0); case 'role': return V(0, ROLE.h, 8); case 'kt': return a === 'xl' ? V(0, 12, 0) : a === 'os' ? V(0, 6, 0) : V(0, 6, 0); case 'cetvel': return V(0, CETVEL.t, 0); case 'alyan2': return V(14, 34, 0); case 'alyan3': return V(18, 44, 0); case 'alyan4': return V(23, 49, 0); case 'anahtar': return V(2, 50, 0); case 'altlik': return V(70, ALTLIK.h, 0); case 'lata': return V(70, LATA.h, LATA.l[1][0]); case 'dik': return V(100, 18, 8); } void i; return V(0, 0, 0);
  }
  yerinde() { return false; }
  /** Kutunun iki cıvatası ekranda uzak: halka ortada değil, ilk cıvatanın üstünde dursun */
  topluMerkez(l) { if (l[0].bas || l.length > 3) return super.topluMerkez(l); return (l.length === 3 ? l.reduce((a, c) => (c.yuz.p.x > a.yuz.p.x ? c : a)) : l[0]).yuz.p.clone(); }
  /** Elle takılanlar ve kendi tamamlananlar yerlerine: uçuşmasın, panel dönerken onunla dönsün */
  otur(is, S) {
    this.acO = {}; const [a, k] = is.id.split(':'), d = (t, x, y) => Array.from({ length: y - x + 1 }, (_, i) => `${t}_${x + i}`), l = { 'som:0': ['so_0'], 'som:kalan': d('so', 1, 8), 'burc:0': ['bu_0'], 'bv:0': ['bv_0'], 'burc:kalan': [...d('bv', 1, 15), ...d('bu', 1, 15)], 'tut:y': ['tt_y'], 'tut:a': ['tt_a'], 'tv:y': d('tv', 0, 1), 'tv:a': d('tv', 2, 3), kutu: ['kutu'], m4: d('mb', 0, 1), m4n: d('mn', 0, 1), role: ['role'], rv: ['mb_2', 'mn_2'], 'm5:0': ['mf_0'], 'm5:kalan': d('mf', 1, 3) }[is.id] || (a === 'vida' ? d('kv_' + k, 0, 3) : a === 'kart' ? ['kt_' + k] : []);
    for (const id of l) { const o = this.n[id]; o.ana = this.ana(id, S); if (!o.ana) continue; o.anaT = 1; const m = this.n[o.ana.id]; this.koy(id, kat({ p: m.p, q: m.q }, o.ana.d)); }
  }
  sonra() { if (!this.serbest.size && !this.elde) this.acO = {}; this.anaYenile(); }
}
/** Panelin elle tutulan yeri (yatıkken ve robota giderken): kutu ile tutucular arasındaki boşluk */
const PTUT = (y) => [40, y, -166], YONSUZ = (id) => !['kt_xl', 'kt_os'].includes(id);
