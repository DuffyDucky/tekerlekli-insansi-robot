// Alt plakanın üç boyutlu dünyası: plaka sehpada, iskelet önce ayakta sonra yatık; burç, takoz, vida, somun, cıvata ve aletler. Masa üstü y = 0.
// Yerler CAD'den: plakanın kendi çerçevesi (x sağ, y yukarı = üst yüzü, z ön; başlangıcı üst yüzün ortası). İskeletin çerçevesi F: aynı eksenler, başlangıcı rayların altı.
import * as THREE from 'three';
import { V, mal, ag, kutu, doku } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, eksenler, Q, PI, der } from './ortak-dunya.js';
import { PLAKA, KARTLAR, BURCLAR, TAKOZ, M6LAR, RAYLAR, raydaki, KACIK, UZUNLAR, ONCEDEN, ILK_SOMUN, ON_ACIK, ON_OMUZ, YONLER, M3BOY, M3TAKOZ, M6BOY, RAY_DIS, tur, PROFIL, M6 } from './alt-plaka-olcu.js';
import { M3 } from '../duzeltme.js';
import { YUKSEK } from './alt-plaka-olcu.js';
import { DELIK, burcDelik } from './alt-plaka.js';
import { bitenIskelet } from './iskelet-dunya.js';
import { civata, alyan, kap } from '../modeller/baglanti.js';
import * as burc from '../modeller/burc.js';
import * as tsomun from '../modeller/t-somun.js';
import * as metre from '../modeller/serit-metre.js';
import * as kalem from '../modeller/kalem.js';

const EG = 12 * der, S0 = V(-300, 205, 0), U = V(0, Math.cos(EG), -Math.sin(EG)), N = V(0, Math.sin(EG), Math.cos(EG)), AYAK_Z = -380, FX = 300, FY = RAY_DIS + YUKSEK;
const ELLE = 1.2, T = PLAKA.t, X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1);
const UZAKLAR = { burc: 22, m36: 14, m38: 14, m614: 26, m616: 26, takoz: 40, plaka: 90, tsomun: 26, alyan25: 16, alyan5: 24, kalem: 22, metre: 20 };
const YAKA = { plaka: 60, takoz: 40, metre: 34, kalem: 40 };
/** Bölümün tezgâhı: iki iş örtüsü, plaka sehpası, yatan iskelete takozlar */
export function tezgah(sahne) {
  const s = sahne.s, ks = mal('#4d6a70'), ahsap = mal('#d8b27a', { roughness: 0.75 }), ortu = (en, boy, x, z) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.88, map: doku(en, boy, (c) => { c.fillStyle = '#5f7f86'; c.fillRect(0, 0, en, boy); c.strokeStyle = 'rgba(255,255,255,.11)'; for (const [n, f] of [[en, (a) => { c.moveTo(a, 0); c.lineTo(a, boy); }], [boy, (a) => { c.moveTo(0, a); c.lineTo(en, a); }]]) for (let i = 0; i <= n / 10; i++) { c.lineWidth = i % 5 ? 0.3 : 0.8; c.beginPath(); f(i * 10); c.stroke(); } }, 3) }); s.add(kutu(en, 1.2, boy, [ks, ks, m, ks, ks, ks], x, -0.1, z)); };
  ortu(460, 190, -300, 175); s.add(kutu(323, 90, 120, ahsap, -261.5, 45, -168, 3)); /* plakanın arkasındaki sandık: arkadan takılacaklar deliklere yakın dursun */ ortu(520, 200, 310, 190);
  // sehpa: önde dudak, arkada iki eğik destek (delikleri kapatmaz)
  const alt = S0.clone().addScaledVector(U, -PLAKA.en / 2 - 1.5); s.add(kutu(430, 14, 34, ahsap, S0.x, alt.y - 8, alt.z - 4, 3), kutu(430, 9, 5, ahsap, S0.x, alt.y + 1, alt.z + 11, 1.5)); for (const k of [-1, 1]) { const y = kutu(16, 340, 14, ahsap, 0, 0, 0, 2); y.position.copy(S0).addScaledVector(N, -11.5).addScaledVector(U, -20).add(V(k * 212, 0, 0)); y.rotation.x = -EG; const a = kutu(16, 250, 12, ahsap, S0.x + k * 212, 112, -98, 2); a.rotation.x = 0.42; s.add(y, a); }
  const tk = sahne.yatakTakoz = new THREE.Group(); for (const k of [-180, 180]) tk.add(kutu(46, YUKSEK, 30, ahsap, FX + k, YUKSEK / 2, -21, 3)); tk.add(kutu(90, FY - 20, 60, ahsap, FX, (FY - 20) / 2, -900, 3)); tk.visible = false; s.add(tk);
}
export class PlakaDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = 0; this.acO = {}; const e = (id, m, o = {}) => this.ekle(id, m.grup || m, { oynar: m.oynar, ...o }), cad = (k, y, z) => { const g = new THREE.Group(), a = sahne.katman[k].grup; a.removeFromParent(); a.position.set(0, -y, -z); g.add(a); return g; };
    { const g = new THREE.Group(), i = bitenIskelet(); i.position.y = -PLAKA.ust; g.add(i); e('iskelet', g); } const p = cad('plaka', PLAKA.ust, 0); p.traverse((a) => { if (a.isMesh) { a.material.color.set('#7c858d'); a.material.roughness = 0.62; a.material.metalness = 0.3; } }); /* koyuca: beyaz burç üstünde seçilsin */ this.on = kalem.onIsareti({ en: 58 }); this.on.grup.rotation.y = PI; this.on.grup.position.set(0, 0, 218); p.add(this.on.grup); e('plaka', p);
    { const g = cad('takoz', PLAKA.ust, TAKOZ.z); for (const x of TAKOZ.x) { const k = burc.gomme().grup; k.position.set(x, 0.05, 0); k.quaternion.setFromUnitVectors(X_, Y_); g.add(k); } e('takoz', g); }
    const viz = (o, boy, pul = false) => { const c = matla(civata(o, boy)); c.pul.visible = pul; return c.grup; }; for (const b of BURCLAR) { e('burc' + b.no, burc.yap()); e('m36x' + b.no, viz(M3, M3BOY)); } e('m36y', viz(M3, M3BOY)); for (const i of [0, 1]) e('m38x' + i, viz(M3, M3TAKOZ));
    for (const [id, y, r, b] of [['kap36', 'M3×6', '#b9c2c7', M3BOY], ['kap38', 'M3×8', '#d9c48e', M3TAKOZ]]) { const g = new THREE.Group(); g.add(kap(y, r)); g.children[0].rotation.y = PI; for (let i = 0; i < 9; i++) { const c = viz(M3, b), w = i * 2.4, u = 4 + (i * 5.3) % 11; c.position.set(Math.cos(w) * u, 4.4 + (i % 3) * 2.2, Math.sin(w) * u); c.rotation.set(0, i * 1.7, (i % 2 ? 0.25 : -0.2)); g.add(c); } e(id, g); }
    for (const m of M6LAR) { e('tsomun' + m.no, tsomun.yap()); e('m6x' + m.no, viz(M6, M6BOY)); } e('m616', viz(M6, 16)); e('alyan25', alyan(2.5, '#3a7d5a')); e('alyan5', alyan(5, '#c2572b')); e('metre', metre.yap({ acik: 0 })); e('kalem', kalem.yap());
  }
  // ------------------------------------------------------------ adlar
  takili(i, S) { return ONCEDEN.includes(i) ? S.civ[i] !== 'yok' : i === ILK_SOMUN ? S.ilkSomun : S.ray[M6LAR[i].ray]; }
  donmus(i, S) { return ONCEDEN.includes(i) ? S.civ[i] === 'elle' || S.civ[i] === 'siki' : this.takili(i, S); }
  adi(id, S) { if (id === 'kap36' || id === 'm36y') return 'm36'; if (id === 'kap38') return 'm38'; const m = /^(burc|m36x|m38x|tsomun|m6x)(\d+)$/.exec(id); if (!m) return id; const i = +m[2]; return m[1] === 'burc' ? (S.burc[i] ? 'burct:' + i : 'burc') : m[1] === 'm36x' ? (S.burc[i] === 2 ? 'burct:' + i : 'm36') : m[1] === 'm38x' ? (S.tv[i] ? 'm38t:' + i : 'm38') : m[1] === 'tsomun' ? (this.takili(i, S) ? 'somunt:' + i : 'tsomun') : S.civ[i] !== 'yok' ? 'civt:' + i : 'm614'; }
  somut(n, S = this.S) {
    const [a, i] = n.split(':'), ilk = (l, f) => Math.max(0, l.findIndex(f)); switch (a) {
      case 'burc': return 'burc' + ilk(S.burc, (x) => !x); case 'burct': return 'burc' + i; case 'm36': return S.burc[0] === 2 ? 'm36y' : 'm36x0'; case 'm38': return 'm38x' + ilk(S.tv, (x) => !x); case 'm38t': return 'm38x' + i;
      case 'tsomun': return 'tsomun' + (S.ilkSomun ? M6LAR.find((m) => UZUNLAR.includes(m.ray) && !this.takili(m.no, S))?.no ?? ILK_SOMUN : ILK_SOMUN); case 'somunt': return 'tsomun' + i; case 'm614': return 'm6x' + ilk(S.civ, (x) => x === 'yok'); case 'civt': return 'm6x' + i;
    } return n;
  }
  hedefNesne(n, h, S) { const [a, b] = h.split(':'); return n === 'tsomun' && a === 'sr' ? 'tsomun' + raydaki(b).find((i) => !this.takili(i, S)) : n === 'm38' && a === 'tv' ? 'm38x' + b : n === 'm614' && a === 'c' && b !== 'kalan' ? 'm6x' + b : null; }
  gorunur(id, S) { const m = /^m36x(\d+)$/.exec(id); return m ? +m[1] === 0 || S.burc[m[1]] === 2 : id === 'm36y' ? S.burc[0] === 2 : true; }
  // ------------------------------------------------------------ çerçeveler
  /** İskelet: k 0 ayakta (sağ yanı bize), 1 yatık (altı bize, sağ yanı yukarı, önü solda) */
  F(k) { const d = eksenler(V(FX, FY * k + Math.sin(k * PI) * 26, AYAK_Z * (1 - k)), [0, 0, 1], [0, 1, 0], [-1, 0, 0]); d.q.premultiply(Q().setFromAxisAngle(X_, -PI / 2 * k)); return d; }
  isaretli(y) { const [a, b, c] = YONLER[y]; return eksenler(V(0, b < 0 ? -T : 0, 0), [a, 0, 0], [0, b, 0], [0, 0, c]); }
  /** Plaka raylarda, y duruşunda */
  plakaF(y = 0) { return kat(this.F(1), this.isaretli(y)); }
  /** Plaka sehpada. a: ortasında dönme (0 önü sağda, 1 solda: yatan iskeletin önü de solda); üst yüzü bize */
  sehpa(a) { const d = eksenler(S0, U.toArray(), N.toArray(), [1, 0, 0]); d.q.premultiply(Q().setFromAxisAngle(N, PI * a)); return d; }
  sehpaYon(y) { const t = eksenler(S0, U.toArray(), N.clone().negate().toArray(), [-1, 0, 0]), d = kat(t, this.isaretli(y)); d.p.copy(S0); if (YONLER[y][1] > 0) d.p.addScaledVector(N, -T); return d; }
  get pl() { const o = this.n.plaka; return { p: o.p, q: o.q }; }
  yerel(f, x, y, z) { return V(x, y, z).applyQuaternion(f.q).add(f.p); }
  // ------------------------------------------------------------ duruşlar
  yat(x, z, h, a = 0, y = 0) { return durus(V(x, y + 0.5 + h, z), V(Math.cos(a), 0, Math.sin(a)), Y_); }
  somunKay(i) { return i === KACIK.no ? this.somunMm ?? (this.S.denk ? 0 : KACIK.mm) : 0; }
  boyunca(m) { return m.boyunca === 'x' ? X_.clone() : Z_.clone(); }
  /** Raydaki yüz: i. deliğin yeri. h: rayın altından dışa (mm) */
  rayYuz(i, h = 0, kay = 0) { const f = this.F(1), m = M6LAR[i], b = this.boyunca(m); return { p: this.yerel(f, m.x + b.x * kay, -h, m.z + b.z * kay), d: Y_.clone().negate().applyQuaternion(f.q), y: b.applyQuaternion(f.q) }; }
  /** Plakanın arkasındaki yüz (vida başının oturduğu) */
  arkaYuz(x, z) { const f = this.pl; return { p: this.yerel(f, x, -T, z), d: Y_.clone().negate().applyQuaternion(f.q), y: X_.clone().applyQuaternion(f.q) }; }
  vidaYuz(h) {
    const [a, b] = h.split(':'); if (a === 'don') return { p: S0.clone(), d: N.clone(), y: U.clone() }; if (a === 'bv') return this.arkaYuz(BURCLAR[b].x, BURCLAR[b].z); if (a === 'tv') return this.arkaYuz(TAKOZ.x[b], TAKOZ.z);
    if (a === 's') return this.rayYuz(+b, -PROFIL.dudak); if (a === 'dikey') return this.rayYuz(0, -PROFIL.dudak); if (a === 'h6') return this.arkaYuz(M6LAR[0].x, M6LAR[0].z); if (a === 'sr') return this.rayYuz(raydaki(b).find((i) => !this.takili(i, this.S)) ?? raydaki(b)[0], -PROFIL.dudak); if (a === 'yan') { const f = this.F(1); return { p: this.yerel(f, 20, 20, 20 - PROFIL.dudak), d: Z_.clone().applyQuaternion(f.q), y: X_.clone().applyQuaternion(f.q) }; }
    if (a === 'c') return this.rayYuz(b === 'kalan' ? M6LAR.find((m) => this.S.civ[m.no] === 'yok')?.no ?? 0 : +b, T); return null;
  }
  ana(id, S) {
    if (this.elde === id) return null; const m = /^(burc|m36x|m38x)(\d+)$/.exec(id), i = m ? +m[2] : 0, alt = (x, z, ac) => ({ id: 'plaka', d: durus(V(x, -T - ac, z), V(0, -1, 0), X_) });
    if (m?.[1] === 'burc') return S.burc[i] ? { id: 'plaka', d: durus(V(BURCLAR[i].x, 0, BURCLAR[i].z), Y_, X_) } : null; if (m?.[1] === 'm36x') return S.burc[i] === 2 ? alt(BURCLAR[i].x, BURCLAR[i].z, 0) : null; if (m) return S.tv[i] ? alt(TAKOZ.x[i], TAKOZ.z, this.acO[id] ?? (S.tvsik ? 0 : 0.8)) : null;
    const o = /^(tsomun|m6x)(\d+)$/.exec(id), n = o && +o[2]; if (o) { if (S.civ[n] !== 'hazir') return null; const { x, z } = M6LAR[n], ac = this.acO['m6x' + n] ?? ON_ACIK, w = (ac - ELLE) / (ON_ACIK - ELLE); return o[1] === 'm6x' ? alt(x, z, ac) : { id: 'plaka', d: durus(V(x, PROFIL.dudak + (ON_OMUZ - PROFIL.dudak) * w, z), V(0, -1, 0), X_) }; }
    return id === 'takoz' && S.takoz ? { id: 'plaka', d: { p: V(0, 0, TAKOZ.z), q: Q() } } : null;
  }
  hedefDurus(id, S) {
    const m = /^(burc|m36x|m38x|tsomun|m6x)(\d+)$/.exec(id), i = m ? +m[2] : 0; if (m) switch (m[1]) {
      case 'burc': return durus(V(-452 + (i % 10) * 17, 0.6, 142 + Math.floor(i / 10) * 20), Y_, X_); case 'm36x': return this.yat(-396, -208, M3.basR, 0.4, 90); case 'm38x': return this.yat(-240 + i * 24, -146, M3.basR, 0.5, 90);
      case 'tsomun': if (!S.hazir && ONCEDEN.includes(i)) { const k = ONCEDEN.indexOf(i); return durus(V(-114 - (k % 3) * 24, 96.5, -146 + Math.floor(k / 3) * 22), Y_, X_); } return this.takili(i, S) ? this.vidaDurus('s:' + i, 0, id, { yuz: this.rayYuz(i, -PROFIL.dudak, this.somunKay(i)) }) : durus(V(96 + (i % 7) * 27, 6.5, 132 + Math.floor(i / 7) * 24), Y_, X_);
      case 'm6x': if (!S.hazir && ONCEDEN.includes(i)) { const k = ONCEDEN.indexOf(i); return this.yat(-112 - (k % 3) * 24, -210 + Math.floor(k / 3) * 26, M6.basR, 0.45, 90); } return S.civ[i] !== 'yok' ? this.vidaDurus('c:' + i, this.acO[id] ?? (S.civ[i] === 'elle' ? ELLE : 0), id) : this.yat(306 + (i % 7) * 25, 132 + Math.floor(i / 7) * 24, M6.basR, 0.45);
    }
    switch (id) {
      case 'iskelet': return this.F(S.yatik ? 1 : 0); case 'plaka': return S.plaka ? this.plakaF(0) : S.yatik ? this.sehpaYon(S.yon) : this.sehpa(S.don ? 1 : 0);
      case 'takoz': return eksenler(V(-190, 25.6, 214), [1, 0, 0], [0, -1, 0], [0, 0, -1]); case 'kap36': return { p: V(-382, 90.2, -166), q: Q() }; case 'kap38': return { p: V(-290, 90.2, -166), q: Q() }; case 'm36y': return this.yat(-336, -146, M3.basR, 0.5, 90);
      case 'm616': return S.hazir ? this.yat(494, 134, M6.basR, 0.45) : this.yat(-196, -212, M6.basR, 0.45, 90); case 'alyan25': return S.tvsik ? durus(V(180, 2, 214), Z_, X_) : durus(V(-182, 91.8, -180), Z_, X_); case 'alyan5': return durus(V(330, 3.4, 246), Z_, X_);
      case 'metre': return S.civ.every((x) => x === 'siki') ? durus(V(150, 0.6, -210), X_, Y_) : durus(V(556, 0.6, 236), X_, Y_); case 'kalem': return eksenler(V(-370, 6.4, 244), [0, -1, 0], [1, 0, 0], [0, 0, 1]);
    }
  }
  // ------------------------------------------------------------ alyan uçları
  civUc(i) { const c = this.S.civ[i], ac = this.acO['m6x' + i] ?? (c === 'hazir' ? ON_ACIK : c === 'elle' ? ELLE : 0); return this.dik(this.F(1), M6LAR[i].x, -T - M6.basH - ac, M6LAR[i].z, M6.yuva, this.V.sigma['m6:' + i]); }
  tvUc(i) { return this.dik(this.pl, TAKOZ.x[i], -T - M3.basH - (this.acO['m38x' + i] ?? (this.S.tvsik ? 0 : 0.8)), TAKOZ.z, M3.yuva, this.V.sigma['tv:' + i]); }
  /** sigma çizelgesinin tabanıyla (ucYap), parçanın çerçevesinde */
  dik(f, x, y, z, yuva, c) { const o = this.ucYap([x, y, z], [0, -1, 0], yuva, c); for (const k of ['d', 'u', 'v']) o[k].applyQuaternion(f.q); o.bas.applyQuaternion(f.q).add(f.p); return o; }
  uc(h) { const [a, b] = h.split(':'); return a === 'ts' ? this.tvUc(0) : a === 'sk' || a === 'kl' ? this.civUc(b === 'kose' ? 10 : b === '1' ? 1 : 0) : a === 'c' || a === 'nut' ? this.delikUc(a === 'nut' ? KACIK.no : +b || 0, 0) : null; }
  /** 2,5 mm alyan delikten içeri: ucu somunun dişine değer. kay: delik ortasından ray boyunca */
  delikUc(i, kay) { const m = M6LAR[i], b = this.boyunca(m); return this.dik(this.F(1), m.x + b.x * kay, -T, m.z + b.z * kay, 9, null); }
  vidaYol(is) { return is.id.startsWith('kilit') ? { d0: ON_ACIK, d1: ELLE, adim: M6.adim } : is.arac === 'alyan' ? { d0: is.id === 'sik-ilk' ? ELLE : 0.8, d1: 0, adim: 1 } : is.nesne === 'm36' ? { d0: 3, d1: 0, adim: M3.adim } : is.nesne === 'm38' ? { d0: 5, d1: 0.8, adim: M3.adim } : is.tip === 'kilit' || is.tip === 'plaka' ? { d0: 0, d1: 0, adim: 1 } : { d0: 8, d1: ELLE, adim: M6.adim }; }
  toplu(is, S) { if (is.id === 'tvsik') return [0, 1].map((i) => ({ ac: 'm38x' + i, bas0: 0.8, ...this.tvUc(i) })); if (is.id === 'sik-kalan') return M6LAR.slice(1).map((m) => ({ ac: 'm6x' + m.no, bas0: ELLE, ...this.civUc(m.no) })); if (is.id === 'kilit-kalan') return ONCEDEN.slice(1).map((i) => ({ kl: i, ...this.civUc(i) })); void S; return this.kalan().map((no) => ({ h: 'c:' + no, no, yuz: this.rayYuz(no, T) })); }
  /** Uzun raylarda elle toplu takılan cıvatalar */
  kalan() { return M6LAR.map((m) => m.no).filter((i) => !ONCEDEN.includes(i) && i !== KACIK.no); }
  /** Ucunda somun bekleyen cıvata çevriliyor (k 0…1): somun döner, dudağa dayanır, baş plakaya iner */
  kilitCevir(i, k) { this.acO['m6x' + i] = ON_ACIK + (ELLE - ON_ACIK) * k; this.n['tsomun' + i].oynar.kilitle(Math.min(1, k * 1.6)); for (const q of ['m6x' + i, 'tsomun' + i]) this.n[q].ana = this.ana(q, this.S); }
  donen(is) { return is.id === 'civ-kalan' ? this.kalan().map((no) => 'm6x' + no) : []; }
  /** Elde hep aynı cıvata durur; takılanların yerine sıradakiler konur (görünüşü aynı) */
  topluKare(is, i, w, tp) { if (is.id === 'civ-kalan') { for (let j = 0; j < i; j++) this.koy('m6x' + tp[j + 1]?.no, this.vidaDurus(tp[j].h, ELLE, null, tp[j])); return; } if (is.id === 'kilit-kalan') { tp.forEach((c, j) => this.kilitCevir(c.kl, j < i ? 1 : j === i ? w : 0)); this.yerles(); return; } tp.forEach((c, j) => { this.acO[c.ac] = c.bas0 * (1 - (j < i ? 1 : j === i ? w : 0)); const o = this.n[c.ac], a = this.ana(c.ac, this.S); if (a) o.ana = a; }); this.yerles(); }
  vidaKare(is, k) { if (is.id === 'kilit-ilk') { this.kilitCevir(0, k); this.yerles(); } if (is.id === 'sik-ilk') { this.acO.m6x0 = ELLE * (1 - k); this.yerles(); } }
  // ------------------------------------------------------------ yaklaşma, hedef, sürme
  yakinDelik(t) { const b = BURCLAR[0]; return DELIK.liste.filter((d) => d.tur === t).sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z))[0]; }
  yuzde(x, z, uzak) { const f = this.pl; return durus(this.yerel(f, x, uzak, z), Y_.clone().applyQuaternion(f.q), X_.clone().applyQuaternion(f.q)); }
  metreYol(h) { const f = this.F(1), z = h === 'kn:0' ? 150 : -150; return { a: this.yerel(f, RAY_DIS, 0.6, z), b: this.yerel(f, PLAKA.en / 2, 0.6, z), n: Y_.clone().applyQuaternion(f.q), boy: PLAKA.en / 2 - RAY_DIS }; }
  yaklas(n, h, uzak = 0) {
    const [a, b] = h.split(':'), id = this.somut(n); if (h === 'nut') { const c = this.delikUc(KACIK.no, KACIK.mm - 1.75); return this.alyanDurus(n, c.bas, c.d, 90, { yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); } if (n.startsWith('alyan')) { const c = this.uc(h); if (!c) return null; const y = c.yay ? c.yay[0] + c.yay[1] * 0.9 : 90; return this.alyanDurus(n, c.bas, c.d, y, { yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    if (n === 'burc') { const d = a === 'b' ? BURCLAR[b] : this.yakinDelik(b); return this.yuzde(d.x, d.z, uzak); } if (n === 'kalem') { const f = this.pl, q = this.yerel(f, 16, 0.3 + uzak, b === 'on' ? 205 : -215), y = N.clone().add(V(0.45, 0.35, 0)).normalize(), x = y.clone().cross(Z_).normalize(); return eksenler(q, x.toArray(), y.toArray(), x.clone().cross(y).toArray()); }
    if (n === 'takoz') { const f = this.pl; return { p: this.yerel(f, 0, uzak, b === 'yer' ? TAKOZ.z : -110), q: f.q.clone() }; } if (n === 'plaka') { const d = this.plakaF(this.S.yon); d.p.addScaledVector(Z_, uzak); return d; }
    if (/^(tsomun|m3|m6)/.test(n)) { const y = this.vidaYuz(h, id); return y && this.vidaDurus(h, (n === 'm36' ? 3 : n === 'm38' ? 5 : n[0] === 'm' ? 8 : 0) + uzak, id); } if (n === 'metre') { const m = this.metreYol(h), d = durus(m.a, m.b.clone().sub(m.a), m.n); d.p.addScaledVector(m.n, uzak); return d; } return null;
  }
  delikYer(no) { const d = DELIK.liste[no]; return this.yerel(this.pl, d.x, 0, d.z); }
  hedefNokta(h, n) {
    const c = n?.startsWith('alyan') ? this.uc(h) : null; if (c) return c.bas; if (['cek', 'don', 'tak', 'yatir'].includes(h)) return this.tut(n); if (n === 'metre') return this.metreYol(h).a; if (n === 'kalem') return this.yerel(this.pl, 0, 0.5, h === 'uc:on' ? 215 : -215); if (h === 'c:kalan') return this.vidaYuz(h, 'm6x').p;
    if (/^(tsomun|m3|m6)/.test(n || '')) { const y = this.vidaYuz(h, this.somut(n)); if (y) return y.p.clone().addScaledVector(y.d, 3); } const d = this.yaklas(n, h, 0); return d ? this.tutYerel(this.somut(n), n).applyQuaternion(d.q).add(d.p) : V(0, 0, 0);
  }
  kayYol(is, h) { if (is.olc) { const m = this.metreYol(h), b = durus(m.a, m.b.clone().sub(m.a), m.n); return { a: b, b: { p: b.p, q: b.q }, yon: m.b.clone().sub(m.a).normalize(), boy: m.boy }; } const y = (kay) => { const c = this.delikUc(KACIK.no, kay); return this.alyanDurus('alyan25', c.bas, c.d, 90, { yuva: c.yuva, u: c.u, v: c.v }); }, a = y(KACIK.mm - 1.75), b = y(-1.75); return { a, b, yon: b.p.clone().sub(a.p).normalize(), boy: 34 }; }
  kayKoy(l, k, gir) { super.kayKoy(l, k, gir); if (l.id === 'metre') this.n.metre.oynar.uzat(Math.max(0.1, k * l.boy)); else { this.somunMm = KACIK.mm * (1 - k); this.koy('tsomun' + KACIK.no, this.hedefDurus('tsomun' + KACIK.no, this.S)); } }
  kayUc(l) { const o = this.n.metre; return l.id === 'metre' ? V((o.oynar.acik || 0) + 31, 16, 0).applyQuaternion(o.q).add(o.p) : this.tutId(l); }
  cekYol(is) { return is.id === 'yatir' ? { yon: V(0, -0.8, -0.6), son: 330 } : { yon: V(0, 0.2, 1).normalize(), dayan: true }; }
  /** İskeleti yatırma: çekilen yol açıya döner */
  cekKoy(l) { if (!l.is.yatir) return false; const k = l.k; this.koy('iskelet', this.F(k * k * (3 - 2 * k))); return true; }
  tutYerel(id) {
    if (id === 'plaka') return V(0, 0, this.S.yatik ? 40 : 0); if (id === 'iskelet') return V(20, 640, 0); if (id === 'takoz') return V(0, 25, 0); if (id === 'metre') return V((this.n.metre.oynar.acik || 0) + 31, 16, 0); if (id === 'alyan25') return V(16.5, 38, 0); if (id === 'alyan5') return V(25.5, 52, 0); if (id === 'kalem') return V(0, 70, 0);
    if (id.startsWith('burc')) return V(4, 0, 0); if (id.startsWith('kap')) return V(0, 6, 0); if (/^m3/.test(id)) return V(1.5, 0, 0); if (/^m6/.test(id)) return V(3, 0, 0); if (id.startsWith('tsomun')) return V(-1, 0, 0); return V(0, 0, 0);
  }
  tut(n) { return n.startsWith('delik:') ? this.delikYer(+n.slice(6)) : super.tut(n); }
  yerinde(is) { return is.id === 'dondur'; }
  /** Kartın dört deliği, plakanın üst yüzünde */
  kartKose(i) { const k = KARTLAR[i]; return [[0, 0], [0, 1], [1, 1], [1, 0]].map(([a, b]) => this.yerel(this.pl, k.x[a], 0, k.z[b])); }
  // ------------------------------------------------------------ durumdan görünüş
  sonra(S) {
    this.sahne.yatakTakoz.visible = S.tvsik;
    const el = (id) => this.elde === id || this.serbest.has(id); if (!this.serbest.size && !this.elde) { this.acO = {}; this.somunMm = undefined; }
    for (const m of M6LAR) if (!el('tsomun' + m.no) && !(S.civ[m.no] === 'hazir' && this.acO['m6x' + m.no] !== undefined)) this.n['tsomun' + m.no].oynar.kilitle(this.donmus(m.no, S) ? 1 : 0); if (!el('metre')) this.n.metre.oynar.uzat(0.1); if (S.on) this.on.oynar.ciz(1); else if (!this.yaziyor) this.on.oynar.ciz(0);
  }
}
export { burcDelik, RAYLAR, tur, ag };
