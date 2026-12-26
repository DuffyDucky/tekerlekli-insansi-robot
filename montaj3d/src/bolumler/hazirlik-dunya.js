// "Hazırlık" bölümünün üç boyutlu dünyası: yalnız tezgâh, robot yok. Tepsinin üstü y = 0. Yerler: hazirlik-olcu.js.
import * as THREE from 'three';
import { V, mal, kutu, doku } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, Q, PI } from './ortak-dunya.js';
import { M3 } from '../duzeltme.js';
import { SOMUN, KUPON, DENEVIDA, BARA, BARA_H, GOBEK, ALTLIK, KUTULAR, POSETLER, PROFIL_BOY, TABLO, TEZGAH, YER, ISI, hesap } from './hazirlik-olcu.js';
import { yonIsi } from './hazirlik.js';
import { civata } from '../modeller/baglanti.js';
import * as kalem from '../modeller/kalem.js';
import * as gonye from '../modeller/gonye.js';
import * as profil from '../modeller/profil.js';
import * as havya from 'kablaj3d/src/modeller/havya.js';
import { gobek, destek, kupon, gomme, tutucu, duzMetal, altlik, ucluk, istasyon, poset, binKutu } from '../modeller/hazirlik-parca.js';

const X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), ASAGI = V(0, -1, 0), H = hesap(), GEVSEK = H.gevsek, KALAN = H.kalan, UC_ICERI = 4.2, TERS = Q().setFromAxisAngle(X_, PI);
/** Havyanın altlıktaki duruşu: uç sarmalın dibinde, sapı sağa ve arkaya yatık */
const HAVYA_YON = V(0.25, 0.75, -0.6).normalize(), HAVYA_UC = V(YER.uclik[0], 16, YER.uclik[1]);
export function tezgah(sahne) {
  const s = sahne.s, ahsap = mal('#d8b27a', { roughness: 0.75 }), ks = mal('#4d6a70'), [x0, x1] = TEZGAH.x, [z0, z1] = TEZGAH.z, w = x1 - x0, b = z1 - z0, xo = (x0 + x1) / 2, zo = (z0 + z1) / 2, t = sahne.tepsiG = new THREE.Group();
  const ort = new THREE.MeshStandardMaterial({ roughness: 0.88, map: doku(w, b, (c) => { c.fillStyle = '#5f7f86'; c.fillRect(0, 0, w, b); c.strokeStyle = 'rgba(255,255,255,.11)'; for (let i = 0; i <= w / 10; i++) { c.lineWidth = i % 5 ? 0.3 : 0.8; c.beginPath(); c.moveTo(i * 10, 0); c.lineTo(i * 10, b); c.stroke(); if (i * 10 <= b) { c.beginPath(); c.moveTo(0, i * 10); c.lineTo(w, i * 10); c.stroke(); } } }, 3) });
  t.add(kutu(w, 1.2, b, [ks, ks, ort, ks, ks, ks], xo, -0.6, zo), kutu(w + 16, 16, b + 16, ahsap, xo, -9.4, zo, 4)); for (const x of [x0 + 24, x1 - 24]) for (const z of [z0 + 18, z1 - 18]) t.add(kutu(26, -TABLO - 17, 26, ahsap, x, (TABLO - 17) / 2, z, 2)); s.add(t, ucluk(HAVYA_UC, HAVYA_YON));
}
const YAN = ['sag', 'sol'], TUT = { y: 'yildiz', a: 'anahtarli' };
/** Somun i = 0 kuponda; 1–4 tutucularda: [tutucu, işaret] */
const DELIK = [null, ['y', -1], ['y', 1], ['a', -1], ['a', 1]];
export class HazirlikDunya extends OrtakDunya {
  get UZAK() { return { kalem: 24, gomme: 14, havya: 26, duz: 18, m3d: 14, tut: 40, gonye: 34, pk: 46 }; } get YAKALA() { return { tut: 60, pk: 40, gonye: 46, kalem: 40, havya: 34 }; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = 0; this.acO = {}; const e = (id, m, o = {}) => this.ekle(id, m.grup || m, o); this.yaziSol = null;
    for (const y of YAN) { const g = gobek(V_.gobek, y === 'sol'); if (y === 'sol') this.yaziSol = g.yazi; e('gb_' + y, g); e('ds_' + y, destek(y === 'sol')); }
    e('kalem', kalem.yap()); e('kupon', kupon()); for (let i = 0; i < 5; i++) e('in_' + i, gomme()); { const c = matla(civata(M3, DENEVIDA)); c.pul.visible = false; e('vida', c); } e('duz', duzMetal()); e('altlik', altlik());
    for (const k of ['y', 'a']) e('tt_' + k, tutucu(TUT[k])); { const h = havya.yap(); this.hv = h; e('havya', h); } this.ist = istasyon(`${ISI} °C`); e('istasyon', this.ist.grup); e('profil', profil.yap({ boy: PROFIL_BOY })); e('gonye', gonye.yap());
    for (const k of KUTULAR) e('ku_' + k.kod, binKutu(k.ad)); for (const p of POSETLER) e('pk_' + p.kod, poset(p.d, p.boy, p.yazi));
  }
  ay(id) { const [t, a] = id.split('_'); return { t, a }; }
  takili(id, S) { const { t, a } = this.ay(id); switch (t) { case 'in': return a === '0' ? S.kp > 0 : S.bs > 0; case 'vida': return S.kp === 4; case 'tt': return S.tt; case 'ds': return S.destek; case 'pk': return S.ay[a]; } return false; }
  adi(id, S) { const { t, a } = this.ay(id), v = this.takili(id, S); switch (t) { case 'gb': case 'kupon': case 'altlik': case 'profil': return t === 'gb' ? 'gobek' : t; case 'ds': return 'destek'; case 'in': return v ? 'gommet' : 'gomme'; case 'vida': return v ? 'm3dt' : 'm3d'; case 'tt': return v ? 'tutt' : a === 'y' ? 'tut' : 'tutk'; case 'istasyon': return 'dugme'; case 'ku': return 'kutu'; case 'pk': return 'pk:' + a; } return id; }
  somut(n, S = this.S) { const [a, b] = n.split(':'); switch (a) { case 'gobek': return 'gb_sag'; case 'destek': return 'ds_sag'; case 'gomme': return S.kp ? 'in_1' : 'in_0'; case 'gommet': return 'in_0'; case 'm3d': case 'm3dt': return 'vida'; case 'tut': case 'tutt': return 'tt_y'; case 'tutk': return 'tt_a'; case 'dugme': return 'istasyon'; case 'kutu': return 'ku_isk'; case 'pk': return 'pk_' + b; } return n; }
  // ------------------------------------------------------------ yerler
  y3(k, y = 0) { return V(YER[k][0], y, YER[k][1]); }
  /** Deliğin ağzı ve yukarısı: 0 kuponda, 1–4 tutucularda (ters durur, somun yüzü üstte) */
  delik(i) { if (!i) return V(YER.kupon[0], KUPON.h, YER.kupon[1] - 4); const [t, s] = DELIK[i], p = this.ttYer(t).p; return V(p.x + s * BARA[TUT[t]].vida, ALTLIK.h + BARA_H, p.z); }
  /** yon 0: cepler ve somun delikleri üstte */
  ttYer(k, yon = 0) { const z = YER.altlik[1] + (k === 'y' ? -18 : 18); return yon ? { p: V(YER.altlik[0], ALTLIK.h, z), q: Q() } : { p: V(YER.altlik[0], ALTLIK.h + BARA_H, z), q: TERS.clone() }; }
  bosluk(i, S) { return this.acO['in_' + i] ?? (i ? (S.bs > 3 ? 0 : S.bs > 2 || (S.bs === 2 && i === 1) ? KALAN : GEVSEK) : S.kp > 2 ? 0 : S.kp > 1 ? KALAN : GEVSEK); }
  inYer(i, S, yon = 0) { const p = this.delik(i); p.y += this.bosluk(i, S); return yon ? durus(p.add(V(0, -SOMUN.boy, 0)), ASAGI, X_) : durus(p, Y_, X_); }
  hedefDurus(id, S) {
    const { t, a } = this.ay(id), y = yonIsi(S), duz = (k, h = 0) => ({ p: this.y3(k, h), q: Q() }); switch (t) {
      case 'gb': return duz(a); case 'ds': if (!S.destek) return duz(a); return { p: V(YER.destek[0] + (a === 'sol' ? 0 : 34), -GOBEK.flans + 0.6, YER.destek[1] + (a === 'sol' ? 0 : 38)), q: Q().setFromAxisAngle(Y_, a === 'sol' ? 0.4 : -0.5) };
      case 'kalem': return durus(this.y3('kalem', 6), Z_, X_); case 'kupon': case 'altlik': return duz(id); case 'duz': case 'istasyon': return duz(id); case 'profil': return { p: this.y3('profil', 20), q: Q().setFromAxisAngle(Y_, PI / 2) }; case 'gonye': return durus(V(YER.gonye[0], 6, YER.gonye[1]), Z_, X_);
      case 'in': { const i = +a; if (this.takili(id, S)) return this.inYer(i, S); if (!i) return S.yon && y === 'somun' ? durus(this.y3('somun', 0.1), ASAGI, X_) : durus(this.y3('somun', SOMUN.boy), Y_, X_); return durus(V(YER.somunlar[0] - 9 + i * 6.5 - 6.5, SOMUN.dis / 2, YER.somunlar[1]), Z_, X_); }
      case 'vida': if (S.kp === 4) { const p = this.delik(0); return durus(p.add(V(0, 0.4, 0)), Y_, X_); } return durus(V(YER.vida[0], M3.basR + 0.2, YER.vida[1]), V(0.95, 0, 0.3), Y_);
      case 'tt': return S.tt ? this.ttYer(a) : a === 'y' && y === 'tutucu' && !S.yon ? { p: this.y3('yildiz', BARA_H), q: TERS.clone() } : duz(TUT[a]); case 'havya': return { p: HAVYA_UC.clone(), q: Q().setFromUnitVectors(Y_, HAVYA_YON) };
      case 'ku': return { p: V(YER.kutu[a][0], 0, YER.kutu[a][1]), q: Q() }; case 'pk': return S.ay[a] ? this.pkYer(POSETLER.find((p) => p.kod === a).kutu) : { p: V(YER.poset[a][0], 0, YER.poset[a][1]), q: Q() };
    } return duz('altlik');
  }
  pkYer(k) { return { p: V(YER.kutu[k][0], 4, YER.kutu[k][1] + 1), q: Q().setFromAxisAngle(X_, 0.12) }; }
  // ------------------------------------------------------------ yaklaşma, hedef
  havyaDurus(i, ac) { const p = this.delik(i); p.y += ac - UC_ICERI; return { p, q: Q() }; }
  /** Düz metal somunun üstünde; tutucuda boydan boya */
  duzDurus(h, S) { const i = h === 'kz' ? 0 : 1, p = this.delik(i); p.y += this.bosluk(i, S); return { p, q: Q() }; }
  gonyeDurus() { return durus(V(YER.profil[0] + PROFIL_BOY / 2, 0, YER.profil[1]), Z_, Y_); }
  yaklas(n, h, uzak = 0) {
    const [a, k] = h.split(':'), S = this.S, u = (d, y = uzak) => { d.p.y += y; return d; }; switch (a) {
      case 'om': { const p = this.y3(k, GOBEK.flans + 0.4).add(V((k === 'sol' ? -1 : 1) * GOBEK.yazi.a, 0, 12)); return { p: p.add(V(0, uzak, 0)), q: Q().setFromUnitVectors(Y_, V(0.25, 0.8, 0.5).normalize()) }; }
      case 'kd': return u(this.inYer(0, S, S.yon)); case 'kx': { const d = this.inYer(0, S, S.yon); d.p.x += KUPON.delik[k][0]; return u(d); } case 'bd': return u(this.inYer(1, S)); case 'kh': return u(this.havyaDurus(0, GEVSEK)); case 'bh': return u(this.havyaDurus(k === '0' ? 1 : 2, GEVSEK)); case 'kz': case 'bz': return u(this.duzDurus(h, S)); case 'kv': return this.vidaDurus(h, 9 + uzak, 'vida'); case 'al': return u(this.ttYer('y', S.yon));
      case 'pr': { const d = this.gonyeDurus(); d.p.x += uzak; return d; } case 'ku': return u(this.pkYer(k));
    } return null;
  }
  hedefNokta(h, n) { const [a, k] = h.split(':'); switch (a) { case 'cek': return this.tut(n); case 'om': return this.y3(k, GOBEK.flans).add(V((k === 'sol' ? -1 : 1) * GOBEK.yazi.a, 0, 4)); case 'kd': case 'kh': case 'kz': case 'kv': return this.delik(0); case 'kx': return this.delik(0).add(V(KUPON.delik[k][0], 0, 0)); case 'bd': case 'bz': return this.delik(1); case 'bh': return this.delik(k === '0' ? 1 : 2); case 'al': return V(YER.altlik[0], ALTLIK.h, YER.altlik[1] - 18); case 'pr': return V(YER.profil[0] + PROFIL_BOY / 2, 20, YER.profil[1]); case 'ku': return V(YER.kutu[k][0], 14, YER.kutu[k][1]); } return V(0, 0, 0); }
  vidaYuz(h) { return h === 'kv' ? { p: this.delik(0), d: Y_.clone(), y: X_.clone() } : null; }
  uc() { return null; }
  vidaYol() { return { d0: 9, d1: 0.4, adim: 0.5 }; }
  cekYol(is) { return is.id === 'destek' ? { yon: Y_.clone(), son: 58 } : { yon: V(0.15, 1, 0).normalize(), dayan: true }; }
  /** Havya somunla birlikte iner; kalan üçü hep birlikte */
  batan(is) { return is.id === 'bas0' ? [0] : is.id === 'bas1' ? [1] : [2, 3, 4]; }
  kayYol(is) { const i = this.batan(is)[0]; return { a: this.havyaDurus(i, GEVSEK), b: this.havyaDurus(i, KALAN), yon: ASAGI.clone(), boy: GEVSEK - KALAN }; }
  kayKoy(l, k, gir) { super.kayKoy(l, k, gir); for (const i of this.batan(l.is)) { this.acO['in_' + i] = GEVSEK + (KALAN - GEVSEK) * k; this.koy('in_' + i, this.inYer(i, this.S)); } }
  tutYerel(id) {
    const { t } = this.ay(id); switch (t) { case 'gb': return V(0, 44, 0); case 'ds': return V((id === 'ds_sol' ? -1 : 1) * 30, 44, 12); case 'kalem': return V(0, 62, 0); case 'kupon': return V(28, 14, 8); case 'in': return V(0, 0, 0); case 'vida': return V(1.5, 0, 0); case 'duz': return V(24, 5, 0); case 'altlik': return V(0, 6, 0); case 'tt': return V(0, BARA_H / 2, 0); case 'havya': return V(0, 120, 0); case 'istasyon': return this.ist.dugme.position.clone().add(V(0, 0, 3)); case 'gonye': return V(60, -8, 0); case 'profil': return V(0, 20, 0); case 'ku': return V(0, 12, 26); case 'pk': return V(0, 13, 6); } return V(0, 0, 0);
  }
  yerinde() { return false; }
  /** Biten işin parçaları yerine: uçuşmasın */
  otur(is, S) { this.acO = {}; const l = { 'bas0': [0], 'bas1': [1], 'bas-kalan': [2, 3, 4], duz0: [0], duz1: [1, 2, 3, 4] }[is.id] || []; for (const i of l) { const d = this.inYer(i, S); this.koy('in_' + i, d); this.n['in_' + i].h = d; } if (is.id === 'dene0') { const d = this.hedefDurus('vida', S); this.koy('vida', d); this.n.vida.h = d; } }
  sonra(S) { if (!this.serbest.size && !this.elde) this.acO = {}; this.yaziSol.visible = S.yaz; this.hv.isi?.(S.isi === 1 ? 1 : S.isi === 2 ? 0.8 : 0); this.ist.goster(S.isi === 1); }
}
export { kat };
