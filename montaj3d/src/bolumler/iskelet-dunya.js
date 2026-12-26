// İskeletin üç boyutlu dünyası: durum → 7 profil, 8 gizli köşe, 4 geniş köşe, somun, cıvata ve aletlerin yeri. Koordinat CAD (mm); masa üstü y = TABAN, robotun önü bize (+z).
import * as THREE from 'three';
import { V, mal, ag, kutu, doku } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, eksenler, Q, PI, der } from './ortak-dunya.js';
import { TABAN, UST, RAY_X, ARALAR, ARA_Z, ARA, TRAVERS, UZUN, DIREK_UST, KOSELER, SETLER, SET_SIRA, CIVATALAR, koseYer, girisUcu, genisYer, kosegenler, BASTA, HAZIR, HAZIR_OMUZ, IC_X, PROFIL, GENIS, M6, M6BOY, SETVIDA, GIZLI_VIDA, YANLAR } from './iskelet-olcu.js';
import { civata, alyan, kap } from '../modeller/baglanti.js';
import { ornekle } from '../modeller/ornek.js';
import * as profil from '../modeller/profil.js';
import * as gizli from '../modeller/gizli-kose.js';
import * as tsomun from '../modeller/t-somun.js';
import * as genis from '../modeller/genis-kose.js';
import * as setvida from '../modeller/setvida.js';
import * as metre from '../modeller/serit-metre.js';
import * as terazi from '../modeller/su-terazisi.js';

const Y0 = TABAN, YM = Y0 + 20, DB = DIREK_UST - UST, UY = 1140;     // masa üstü, yatan profilin ortası, direk boyu, merdiven tablası
/** Parçaların masadaki yerleri [x, z] */
const KISA_Z = { arka: -230, orta: 0, travers: 118, on: 230 }, SOL_X = -330, KX = -60;
const PRO = { x: (p) => eksenler(p, [0, 0, -1], [0, 1, 0], [1, 0, 0]), z: (p) => ({ p, q: Q() }) };
const UZAKLAR = { tsomun: 26, m6: 26, m6y: 26, svida: 18, alyan4: 22, alyan5: 24, gkose: 34, travers: 40, direk: 60, terazi: 26, bant: 24, metre: 20 };
const YAKA = { direk: 46, travers: 40, usol: 46, orta: 40, arka: 40, on: 40, gkose: 36, terazi: 40, metre: 34 };
/** Bölümün tezgâhı: iş örtüsü ve omuz işi için merdiven tablası */
export function tezgah(sahne) {
  const s = sahne.s, g = new THREE.Group(), en = 366, boy = 500, mat = new THREE.MeshStandardMaterial({ roughness: 0.88, map: doku(en, boy, (c) => { c.fillStyle = '#5f7f86'; c.fillRect(0, 0, en, boy); c.strokeStyle = 'rgba(255,255,255,.11)'; for (let i = 0; i <= en / 10; i++) { c.lineWidth = i % 5 ? 0.3 : 0.8; c.beginPath(); c.moveTo(i * 10, 0); c.lineTo(i * 10, boy); c.stroke(); } for (let i = 0; i <= boy / 10; i++) { c.lineWidth = i % 5 ? 0.3 : 0.8; c.beginPath(); c.moveTo(0, i * 10); c.lineTo(en, i * 10); c.stroke(); } }, 4) }), ks = mal('#4d6a70');
  g.add(kutu(en, 1.2, boy, [ks, ks, mat, ks, ks, ks], 402, Y0 - 0.1, 50)); s.add(g);
  const m = sahne.merdiven = new THREE.Group(), al = mal('#b9c0c5', { metalness: 0.7, roughness: 0.45 }), t = mal('#59666d', { roughness: 0.75 }); m.add(kutu(270, 10, 286, t, 285, UY - 5, 13, 3)); for (const x of [160, 410]) for (const z of [-115, 135]) { const b = kutu(18, UY - 12 - Y0, 26, al, x, (UY - 12 + Y0) / 2, z + (z > 0 ? 14 : -14), 2); m.add(b); } for (const y of [420, 720, 960]) m.add(kutu(250, 8, 40, al, 285, y, 150, 2)); m.visible = false; s.add(m);
}
export class IskeletDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = Y0; this.acO = {}; this.sikO = {}; const e = (id, m, o = {}) => this.ekle(id, m.grup || m, { oynar: m.oynar, ...o });
    e('usag', profil.yap({ boy: UZUN })); e('usol', profil.yap({ boy: UZUN })); for (const r of ARALAR) e(r, profil.yap({ boy: ARA })); e('travers', profil.yap({ boy: TRAVERS })); e('direk', profil.yap({ boy: DB }));
    for (const k of KOSELER) e('gizli' + k.i, gizli.yap()); e('svida', setvida.yap()); const M = [], r = (i, n) => ((i * 7919 + n * 104729) % 997) / 997; for (let i = 0; i < 15; i++) { const w = r(i, 1) * 6.28, u = 13 * Math.sqrt(r(i, 2)); M.push(new THREE.Matrix4().compose(V(Math.cos(w) * u, 5 + Math.floor(i / 6) * 5, Math.sin(w) * u), Q().setFromEuler(new THREE.Euler(0, r(i, 3) * 6.28, (r(i, 4) - 0.5) * 0.7)), V(1, 1, 1))); }
    const kb = new THREE.Group(); kb.add(kap('M8', '#b9c2c7')); this.yigin = ornekle(setvida.kalipVer(), M); kb.add(this.yigin); e('kap', kb);
    for (let i = 0; i < 8; i++) { e('tsomun' + i, tsomun.yap()); const c = matla(civata(M6, M6BOY)); e('m6x' + i, c.grup, { pul: c.pul }); } { const c = matla(civata(M6, M6BOY)); c.pul.visible = false; e('m6y', c.grup); } for (let i = 0; i < 4; i++) e('gkose' + i, genis.yap());
    e('alyan4', alyan(4, '#8a5a9e')); e('alyan5', alyan(5, '#c2572b')); e('metre', metre.yap({ acik: 0 })); e('terazi', terazi.yap()); e('bant', bantYap());
  }
  // ------------------------------------------------------------ adlar
  adi(id, S) {
    const m = /^(gizli|tsomun|m6x|gkose)(\d)$/.exec(id); if (id === 'kap') return 'svida'; if (!m) return id; const i = +m[2], j = i - 4, y = (k) => (S.tk[k] ? 'tkoset:' + k : 'gkose'), cs = m[1] === 'm6x' ? 'm6' : 'tsomun';
    if (m[1] === 'gizli') return S.kose[i] ? 'gizlit:' + i : 'gizli'; if (m[1] === 'gkose') return i < 2 ? (S.gk[i] ? 'gkoset:' + i : 'gkose') : y(i - 2);
    if (i > 3) return S.thazir ? y(j >> 1) : cs; return !S.dhazir ? cs : !S.gk[i >> 1] ? 'gkose' : m[1] === 'm6x' ? 'civt:' + i : 'somunt:' + i;
  }
  somut(n, S = this.S) {
    const [a, i] = n.split(':'), ilk = (l, f) => Math.max(0, l.findIndex(f)); switch (a) {
      case 'gizli': return 'gizli' + ilk(S.kose, (x) => !x); case 'gizlit': return 'gizli' + i; case 'tsomun': return 'tsomun' + (S.dhazir ? 4 : 0); case 'somunt': return 'tsomun' + i;
      case 'm6': return 'm6x' + (S.dhazir ? 4 : 0); case 'civt': return 'm6x' + i; case 'gkose': return 'gkose' + (S.gk.every(Boolean) && S.civ.every((x) => x === 'siki') ? 2 + (S.tk[0] ? 1 : 0) : S.gk[0] ? 1 : 0); case 'gkoset': return 'gkose' + i; case 'tkoset': return 'gkose' + (2 + +i);
    } return n;
  }
  hedefNesne(n, h) { const [a, b] = h.split(':'); return n === 'gizli' && a === 'a' ? 'gizli' + KOSELER.find((k) => 'a:' + k.ad === h).i : n === 'gkose' && a === 'gk' && YANLAR.includes(b) ? 'gkose' + YANLAR.indexOf(b) : n === 'gkose' && a === 'tk' ? 'gkose' + (2 + YANLAR.indexOf(b)) : null; }
  gorunur(id, S) { return id === 'svida' || id === 'kap' ? S.svida < 2 : true; }
  // ------------------------------------------------------------ canlı kaçıklıklar
  get kOrta() { return this.kacik('orta-it', this.S.ortaOk, BASTA.orta); } get kKare() { return this.S.usol && this.elde !== 'usol' ? this.kacik('kare-it', this.S.kare, BASTA.kare) : 0; } get kDip() { return this.S.direk ? this.kacik('dorta-it', this.S.dorta, BASTA.dip) : BASTA.dip; } get kDirek() { return this.S.direk ? this.kacik('dik-it', this.S.dik, BASTA.direk) : 0; } get kTrv() { return this.kacik('travers-it', this.S.tOrta, BASTA.travers); }
  itYon(is) { return is.id === 'orta-it' || is.id === 'kare-it' ? V(0, 0, 1) : V(1, 0, 0); }
  // ------------------------------------------------------------ duruşlar
  yat(x, z, h, a = 0) { return durus(V(x, Y0 + 0.5 + h, z), V(Math.cos(a), 0, Math.sin(a)), V(0, 1, 0)); }
  araDurus(r, S) { const k = S.usol ? this.kKare : 0, d = PRO.x(V(0, YM, ARA_Z[r] + (r === 'orta' ? this.kOrta : 0) + k / 2)); d.q.premultiply(Q().setFromAxisAngle(V(0, 1, 0), Math.atan(k / (2 * RAY_X)))); return d; }
  /** Gizli köşe k: kısa ayak ara raya (−s x), uzun ayak uzun ray boyunca (f z). kay: ray boyunca fark */
  koseDurus(k, kay = 0) { const y = koseYer(k); return eksenler(V(y.p[0], y.p[1], y.p[2] + (k.ray === 'orta' ? this.kOrta : 0) + kay), [-y.s, 0, 0], [0, -y.s * y.f, 0], [0, 0, y.f]); }
  koseMasa(i) { const sg = i < 4, c = sg ? 3 - i : i - 4; return eksenler(V(-140 + c * 50, Y0 + 0.4 + gizli.DIP, sg ? -88 : -146), [0, 1, 0], [0, 0, 1], [1, 0, 0]); }
  direkDurus(S, r = 'orta', mm = this.kDirek) { const a = Math.atan(mm / DB), q = Q().setFromAxisAngle(V(0, 0, 1), -a), b = V(this.kDip, UST, ARA_Z[r]); return { p: V(0, DB / 2, 0).applyQuaternion(q).add(b), q: q.multiply(eksenler(V(0, 0, 0), [-1, 0, 0], [0, 0, 1], [0, 1, 0]).q) }; }
  genisDurus(bol, yan) { const g = genisYer(bol, yan); return eksenler(V(g.p[0] + (bol === 'direk' ? this.kDip : 0), g.p[1], g.p[2]), [g.s, 0, 0], [0, g.dik, 0], [0, 0, g.s * g.dik]); }
  /** Cıvata i'nin (0–3 dip, 4–7 tepe) başındaki açıklık: hafif ya da tam sıkılıyken 0, köşede hazır beklerken HAZIR */
  acik6(i, S = this.S) { return this.acO['m6x' + i] ?? ((i < 4 ? S.civ[i] !== 'gevsek' : S.tsik || (i % 2 && S.tkh[(i - 4) >> 1])) ? 0 : HAZIR); }
  /** Köşenin kendi çerçevesinde cıvata / ucundaki somun. Somun hazırken biraz derinde (dönebilsin), cıvata çekilince omzu dudağın altına dayanır */
  hazirRel(i, som) { const b = i % 2, d = b ? V(1, 0, 0) : V(0, 1, 0), p = b ? V(0, GENIS.civata, 0) : V(GENIS.civata, 0, 0), y = b ? V(0, 1, 0) : V(1, 0, 0), ac = this.acik6(i); return durus(p.addScaledVector(d, som ? -PROFIL.dudak - (HAZIR_OMUZ - PROFIL.dudak) * ac / HAZIR : GENIS.T + M6.pulH + ac), d, y); }
  /** Cıvataları takılı köşe tezgâhta yan yatar: ayağının altından somunlar çıkar */
  koseTezgah(i, x, y, z, hazir) { return hazir ? eksenler(V(x, y + 0.6 + GENIS.wKavis / 2, z), [1, 0, 0], [0, 0, -1], [0, 1, 0]) : eksenler(V(x, y + 0.6 + GENIS.kamaH, z), [1, 0, 0], [0, 1, 0], [0, 0, 1]); }
  ana(id, S) {
    const m = /^(gizli|tsomun|m6x)(\d)$/.exec(id), i = m ? +m[2] : 0; if (!m) return null; if (m[1] === 'gizli') { if (i < 4 || !S.kose[i]) return null; const d = this.koseDurus(KOSELER[i]); d.p.sub(V(-RAY_X, YM, 0)); return { id: 'usol', d }; }
    return (i > 3 ? S.thazir : S.dhazir) ? { id: 'gkose' + (i >> 1), d: this.hazirRel(i, m[1] === 'tsomun') } : null;
  }
  hedefDurus(id, S) {
    const m = /^(gizli|tsomun|m6x|gkose)(\d)$/.exec(id), i = m ? +m[2] : 0, ust = this.ust(S); if (m) {
      if (m[1] === 'gizli') return S.kose[i] ? this.koseDurus(KOSELER[i]) : this.koseMasa(i);
      if (m[1] === 'gkose') { if (i < 2 ? S.gk[i] : S.tk[i - 2]) return this.genisDurus(i < 2 ? 'direk' : 'travers', YANLAR[i % 2]); return i > 1 && ust ? this.koseTezgah(i, 172 + (i - 2) * 66, UY, 28, S.thazir) : this.koseTezgah(i, 250 + (i >> 1) * 62, Y0, -24 + (i % 2) * 58, i < 2 && S.dhazir); }
      const x = i < 4 ? 250 + i * 27 : 372 + (i - 4) * 27; if (i > 3 && ust) return m[1] === 'm6x' ? durus(V(172 + (i - 4) * 26, UY + 5.4, 92), V(0, 0, 1), V(0, 1, 0)) : durus(V(172 + (i - 4) * 26, UY + 6.4, 122), V(0, 1, 0), V(0, 0, 1)); if (m[1] === 'm6x') return this.yat(x, 122, M6.pulR, PI / 2); if (i === 0 && !S.denendi) return durus(V(72, Y0 + 6.2, 176), V(0, 1, 0), V(1, 0, 0)); return durus(V(x, Y0 + 6.5, 92), V(0, 1, 0), V(0, 0, 1));
    }
    switch (id) {
      case 'usag': return PRO.z(V(RAY_X, YM, 0)); case 'usol': return PRO.z(S.usol ? V(-RAY_X, YM, this.kKare) : V(SOL_X, YM, 0));
      case 'on': case 'orta': case 'arka': return S.ray[id] ? this.araDurus(id, S) : PRO.x(V(KX, YM, KISA_Z[id]));
      case 'travers': return S.travers ? PRO.x(V(this.kTrv, DIREK_UST + 20, 0)) : !S.ayri ? PRO.x(V(KX, YM, KISA_Z.travers)) : ust ? PRO.x(V(278, UY + 20.4, -46)) : this.raf();
      case 'direk': return S.direk ? this.direkDurus(S) : PRO.x(V(-120, YM, -440)); case 'svida': return this.yat(52, -64, 4, 0.5); case 'kap': return { p: V(62, Y0, -118), q: Q() };
      case 'm6y': return this.yat(351.5, 122, 5, PI / 2); case 'alyan4': return durus(V(252, Y0 + 3, 192), V(0, 0, 1), V(1, 0, 0)); case 'alyan5': return ust ? durus(V(300, UY + 3.4, 138), V(0, 0, 1), V(1, 0, 0)) : durus(V(252, Y0 + 3.4, 152), V(0, 0, 1), V(1, 0, 0));
      case 'metre': return durus(V(-86, Y0 + 0.6, 318), V(1, 0, 0), V(0, 1, 0)); case 'terazi': return S.tera[0] && !S.dik ? this.teraziDurus('dt:yan') : ust ? durus(V(278, UY + 0.6, -104), V(1, 0, 0), V(0, 1, 0)) : durus(V(402, Y0 + 0.7, -130), V(1, 0, 0), V(0, 1, 0));
      case 'bant': return S.son.bant ? this.bantDurus('on') : durus(V(470, Y0 + 0.9, -10), V(0, 1, 0), V(0, 0, -1));
    }
  }
  ust(S) { return S.civ.every((x) => x === 'siki') && !S.tsik; }
  raf() { return PRO.x(V(402, YM + 0.6, 272)); }
  bantDurus(y) { const f = y === 'on' ? 1 : -1; return durus(V(0, YM, ARA_Z[y] + f * 20.15), V(0, 0, f), V(0, 1, 0)); }
  teraziDurus(h, uzak = 0) { if (h === 'duz') return durus(V(0, UST + 0.2 + uzak, 0), V(1, 0, 0), V(0, 1, 0)); if (h === 'tust') return durus(V(0, DIREK_UST + 40.2 + uzak, 0), V(1, 0, 0), V(0, 1, 0)); const yan = h === 'dt:yan', d = yan ? V(1, 0, 0) : V(0, 0, 1), y = 330, a = yan ? Math.atan(this.kDirek / DB) : 0, x = V(Math.sin(a), Math.cos(a), 0), n = yan ? V(Math.cos(a), -Math.sin(a), 0) : d; return durus(V(0, UST, 0).addScaledVector(x, y - UST).addScaledVector(n, 20.2 + uzak), x, n); }
  // ------------------------------------------------------------ vida ve alyan yerleri
  vidaYuz(h, id) {
    const [a] = h.split(':'); void id; if (a === 'kanal-dene') { const o = this.n.on; return { p: V(-20, 20 - PROFIL.dudak, 0).applyAxisAngle(V(0, 1, 0), 0).add(V(o.p.x, o.p.y, o.p.z)), d: V(0, 1, 0), y: V(1, 0, 0) }; }
    if (a === 'kyuva') return this.koseVida(0, 'vidaUzun', 0); return null;
  }
  /** Köşe i'deki set vidası: ucu, ekseni (dünya). sik: 0 gevşek … 1 sıkılı */
  koseVida(i, ad, sik) { const o = this.n['gizli' + i], g = o.oynar[ad]; if (sik !== undefined) o.oynar.sik(ad, sik); const q = o.q.clone().multiply(g.quaternion); return { p: g.position.clone().applyQuaternion(o.q).add(o.p), d: V(1, 0, 0).applyQuaternion(q), y: V(0, 1, 0).applyQuaternion(q) }; }
  setUc(s) { const v = this.koseVida(s.kose, s.no % 2 ? 'vidaUzun' : 'vidaKisa'); return this.ucYap(v.p.clone().addScaledVector(v.d, GIZLI_VIDA.boy).toArray(), s.d, SETVIDA[GIZLI_VIDA.d].yuva, this.V.sigma['set:' + s.no]); }
  civUc(i) { const c = CIVATALAR[i], b = GENIS.T + M6.pulH + M6.basH + this.acik6(i); return this.ucYap(c.p.map((v, k) => v + c.d[k] * b + (k === 0 && i < 4 ? this.kDip : 0)), c.d, M6.yuva, this.V.sigma[c.ad]); }
  uc(h) { const [a, i] = h.split(':'); return a === 'sv' ? this.setUc(SETLER[SET_SIRA[i]]) : a === 'dc' ? this.civUc(+i) : a === 'tb' ? this.civUc(5 + 2 * i) : a === 'tc' ? this.civUc(4) : null; }
  vidaYol(is) { return is.nesne === 'svida' ? { d0: 9, d1: 0, adim: SETVIDA[GIZLI_VIDA.d].adim } : is.arac === 'alyan' ? { d0: HAZIR, d1: 0, adim: M6.adim } : { d0: 0, d1: 0, adim: 1 }; }
  toplu(is) { if (is.id === 'svida-kalan') return KOSELER.flatMap((k) => ['vidaUzun', 'vidaKisa'].map((ad) => ({ i: k.i, ad, h: 'k', yuz: this.koseVida(k.i, ad, 0) }))).slice(1); if (is.id === 'hafif' || is.id === 'sik-kalan') return SET_SIRA.slice(is.id === 'hafif' ? 0 : 1).map((no) => SETLER[no]).map((s) => ({ s, ...this.setUc(s) })); return (/^d(sik|hafif)-kalan$/.test(is.id) ? [2, 1, 3] : [4, 6, 5, 7]).map((c) => ({ c, ...this.civUc(c) })); }
  topluKare(is, i, w, tp) {
    if (is.id === 'svida-kalan') { tp.forEach((c, j) => { this.n['gizli' + c.i].oynar[c.ad].visible = j < i; }); this.yiginSay(Math.max(0, 14 - i)); return; }
    if (tp[0].s) { const a = is.id === 'hafif' ? 0 : 0.5; tp.forEach((c, j) => { this.sikO[c.s.no] = a + 0.5 * (j < i ? 1 : j === i ? w : 0); }); this.koseSik(this.S); return; }
    tp.forEach((c, j) => { if (this.gevsekMi(c.c)) this.somunCevir(c.c, j < i ? 1 : j === i ? w : 0); }); this.yerles();
  }
  /** Gevşek cıvata çevriliyor (k 0…1): önce somun çeyrek tur döner, sonra baş köşeye iner */
  gevsekMi(i) { const S = this.S; return i < 4 ? S.civ[i] === 'gevsek' : !(S.tsik || (i % 2 && S.tkh[(i - 4) >> 1])); }
  somunCevir(i, k) { this.acO['m6x' + i] = HAZIR * (1 - k); this.n['tsomun' + i].oynar.kilitle(Math.min(1, k * 1.6)); for (const q of ['m6x' + i, 'tsomun' + i]) this.n[q].ana = this.ana(q, this.S); }
  vidaKare(is, k) { const c = is.id === 'dhafif-ilk' ? 0 : is.id.startsWith('tkhafif') ? 5 + 2 * is.id.split(':')[1] : -1; if (c >= 0) { this.somunCevir(c, k); this.yerles(); } else if (is.id === 'sik-ilk') { this.sikO[SET_SIRA[0]] = 0.5 + 0.5 * k; this.koseSik(this.S); } }
  yiginSay(n) { for (const a of this.yigin.children) a.count = n; }
  koseSik(S) { for (const s of SETLER) this.n['gizli' + s.kose].oynar.sik(s.no % 2 ? 'vidaUzun' : 'vidaKisa', this.sikO[s.no] ?? (S.sik === 2 ? 1 : S.sik === 1 && s.no === SET_SIRA[0] ? 1 : S.hafif ? 0.5 : 0)); }
  // ------------------------------------------------------------ yaklaşma, hedef, sürme
  ilkKose() { return !this.S.kose.some(Boolean); }
  kose_(h) { return KOSELER.find((k) => 'a:' + k.ad === h); }
  /** Ağızdaki duruş: rayın ucunun hemen dışında */
  koseAgiz(k, uc) { const s = this.koseDurus(k), y = koseYer(k), z = uc * (UZUN / 2) + (uc * y.f > 0 ? uc * 16 : uc * 32); s.p.z = z; if (k.yan === 'sol' && !this.S.usol) s.p.x += SOL_X + RAY_X; return s; }
  koseSon(k) { const s = this.koseDurus(k); if (k.yan === 'sol' && !this.S.usol) s.p.x += SOL_X + RAY_X; return s; }
  yaklas(n, h, uzak = 0) {
    const [a, b] = h.split(':'), d = (q, v) => { q.p.addScaledVector(v, uzak); return q; }, id = this.somut(n);
    if (n.startsWith('alyan')) { const c = this.uc(h); if (!c) return null; const y = c.yay ? c.yay[0] + c.yay[1] * 0.9 : 90; return this.alyanDurus(n, c.bas, c.d, y, { yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    if (n === 'gizli') { if (h === 'dis') { const q = this.koseAgiz(KOSELER[0], 1); q.p.x += 60; q.q = eksenler(q.p, [1, 0, 0], [0, 1, 0], [0, 0, 1]).q; return q; } const k = this.kose_(h), uc = girisUcu(k, (i) => this.S.kose[i]); if (!uc) { const c = this.S, l = KOSELER.filter((q) => q.yan === k.yan && c.kose[q.i] && q.sira > k.sira).sort((x, y) => y.sira - x.sira)[0], q = this.koseSon(l); const e = this.koseSon(k); e.p.z = q.p.z + 34; return e; } if (this.ilkKose()) return d(this.koseAgiz(k, uc), V(0, 0, uc)); const s = this.koseSon(k), y = koseYer(k); s.p.add(V(-y.s * (30 + uzak), 14, 0)); return s; }
    if (n === 'svida' && h === 'kkutu') { const y = this.toplu({ id: 'svida-kalan' })[0].yuz; return durus(y.p.clone().addScaledVector(y.d, 9 + uzak), y.d, y.y); }
    if (h === 'gh') { const r = this.hazirRel(0, false); r.p.y += M6BOY - 3 + uzak; return kat(this.hedefDurus('gkose0', { ...this.S, dhazir: false }), r); }
    if (/^(tsomun|svida)/.test(n)) { const y = this.vidaYuz(h, id); return y && this.vidaDurus(h, (n === 'svida' ? 9 : 0) + uzak, id); }
    if (n === 'metre') { const m = this.metreYol(h); return d(durus(m.a, m.b.clone().sub(m.a), V(0, 1, 0)), V(0, 1, 0)); }
    if (a === 'raf') return d(this.raf(), V(0, 1, 0)); if (a === 'y') { const q = this.araDurus(b, this.S); q.p.x = -34; return q; } if (h === 'uc2') return PRO.z(V(-RAY_X - 36, YM, 0));
    if (n === 'direk') return d(this.direkDurus(this.S, b, BASTA.direk), V(0, 1, 0)); if (n === 'travers') return d(PRO.x(V(BASTA.travers, DIREK_UST + 20, 0)), V(0, 1, 0));
    if (n === 'gkose') { if (YANLAR.includes(b)) { const g = this.genisDurus(a === 'gk' ? 'direk' : 'travers', b), s = b === 'sag' ? 1 : -1; return d(g, a === 'gk' ? V(s * 0.6, 0.8, 0) : V(s, 0, 0)); } const f = b === 'on' ? 1 : -1; return d(eksenler(V(0, UST, f * 20), [0, 0, f], [0, 1, 0], [-f, 0, 0]), V(0, 0.8, f * 0.6)); }
    if (n === 'terazi') return this.teraziDurus(h, uzak); if (n === 'bant') { const q = this.bantDurus(b); return d(q, V(0, 0, b === 'on' ? 1 : -1)); } return null;
  }
  metreYol(h) { const [a, b] = h.split(':'), y = Y0 + 40.3; if (a === 'olc') { const L = b === 'travers' ? TRAVERS : ARA, z = KISA_Z[b]; return { a: V(KX - L / 2, y, z), b: V(KX + L / 2, y, z), boy: L }; } if (a === 'dm') { const u = V(20 + this.kDip, UST + 0.3, 28.4); return { a: u, b: V(IC_X, u.y, u.z), boy: IC_X - u.x }; } const k = this.kKare, i = +b; return i ? { a: V(135, y, 250), b: V(-135, y, -250 + k), boy: kosegenler(k)[1] } : { a: V(135, y, -250), b: V(-135, y, 250 + k), boy: kosegenler(k)[0] }; }
  hedefNokta(h, n) {
    const c = n?.startsWith('alyan') ? this.uc(h) : null; if (c) return c.bas; const [a] = h.split(':'); if (a === 'cek' || a === 'it' || a === 'hazirla') return this.tut(n);
    if (n === 'gizli' && a === 'a' && !this.ilkKose()) { const k = this.kose_(h), s = this.koseSon(k), y = koseYer(k); return s.p.add(V(-y.s * 4, 8, y.f * 8)); } if (n === 'metre') return this.metreYol(h).a; if (a === 'kkutu') return this.topluMerkez(this.toplu({ id: 'svida-kalan' }).slice(0, 7)); if (h === 'gh') return this.yaklas(n, h, -(M6BOY - 3)).p; if (/^(tsomun|svida)/.test(n || '')) { const y = this.vidaYuz(h, this.somut(n)); if (y) return y.p.clone().addScaledVector(y.d, 6); }
    if (n === 'direk' && a === 'ust') return V(0, UST, ARA_Z[h.slice(4)]);
    const d = this.yaklas(n, h, 0); return d ? this.tutYerel(this.somut(n), n).applyQuaternion(d.q).add(d.p) : V(0, 0, 0);
  }
  kayYol(is, h, id) {
    const n = is.nesne; if (is.olc) { const m = this.metreYol(h), b = durus(m.a, m.b.clone().sub(m.a), V(0, 1, 0)); return { a: b, b: { p: b.p, q: b.q }, yon: m.b.clone().sub(m.a).normalize(), boy: m.boy }; }
    if (n === 'gizli') { const k = this.kose_(h), b = this.koseSon(k); return { a: this.koseAgiz(k, girisUcu(k, (i) => this.S.kose[i] && 'gizli' + i !== id)), b }; } if (h === 'uc2') return { a: this.yaklas(n, h), b: PRO.z(V(-RAY_X, YM, 0)) }; return { a: this.yaklas(n, h), b: this.araDurus(h.slice(2), this.S) };
  }
  kayKoy(l, k, gir) { super.kayKoy(l, k, gir); if (l.id === 'metre') this.n.metre.oynar.uzat(Math.max(0.1, k * l.boy)); }
  /** Köşe rayda (kalanı oto) giderken kol görünmesin diye değil: metrenin gövdesi elin altında */
  cekYol(is, id) { if (is.id === 'cek') return { yon: V(0, 1, 0), dayan: true }; if (is.id === 'salla') return { yon: V(1, 0, 0), dayan: true }; if (is.id === 'tcek') return { yon: V(0, 1, 0), dayan: true }; if (is.id.startsWith('sok-kose')) { const k = KOSELER[+is.id.split(':')[1]], uc = girisUcu(k, (i) => this.S.kose[i]) || 1; return { yon: V(0, 0, uc), son: 70 }; } if (/^sok-ray/.test(is.id)) return { yon: V(-1, 0, 0), son: 40 }; void id; return { yon: V(0, 1, 0), son: 24 }; }
  tutYerel(id) {
    if (id === 'direk') return V(0, 20, -DB / 2 + (this.S.direk ? 345 : 300)); if (id === 'usol') return V(0, 20, 70); if (id === 'usag') return V(0, 20, 0); if (['on', 'orta', 'arka', 'travers'].includes(id)) return V(0, 20, 0); const o = this.n[id];
    if (id === 'metre') return V((o.oynar.acik || 0) + 31, 16, 0); if (id === 'terazi') return V(this.S.travers || !this.S.gk.some(Boolean) ? -40 : -52, 26, 0); if (id === 'alyan4') return V(23, 46, 0); if (id === 'alyan5') return V(25.5, 52, 0); if (id.startsWith('gizli')) return V(-6, 0, 6); if (id.startsWith('gkose')) return V(9, 9, 0); if (id.startsWith('m6')) return V(3, 0, 0); if (id === 'svida') return V(5, 0, 0); if (id.startsWith('tsomun')) return V(-1, 0, 0); return V(0, 0, 0);
  }
  kayUc(l) { if (l.id !== 'metre') return this.tutId(l); const o = this.n.metre; return V((o.oynar.acik || 0) + 31, 16, 0).applyQuaternion(o.q).add(o.p); }
  donen() { return []; }
  inceleBas() { return { uzak: 330, egim: 0.25, don: 2.05, yon: [V(0, 0, 1), 0.93] }; }
  // ------------------------------------------------------------ durumdan görünüş
  sonra(S) {
    const el = (id) => this.elde === id || this.serbest.has(id); if (!this.serbest.size && !this.elde) { this.acO = {}; this.sikO = {}; }
    if (!(this.elde === 'svida')) { for (const k of KOSELER) { this.n['gizli' + k.i].oynar.vidaUzun.visible = S.svida === 2 || (k.i === 0 && S.svida > 0); this.n['gizli' + k.i].oynar.vidaKisa.visible = S.svida === 2; } this.yiginSay(15); } this.koseSik(S);
    for (let i = 0; i < 8; i++) if (!el('tsomun' + i) && this.acO['m6x' + i] === undefined) this.n['tsomun' + i].oynar.kilitle(this.gevsekMi(i) ? 0 : 1); if (!el('metre')) this.n.metre.oynar.uzat(0.1); this.n.terazi.oynar.egim(Math.atan(this.kDirek / DB) / der, 'dikey'); this.n.terazi.oynar.egim(0); this.sahne.merdiven.visible = this.ust(S);
  }
}
/** Birinci bölümün bittiği hâl, tek grup (2. bölümün başı). CAD koordinatı; hareket etmez, tek tek tutulmaz */
export function bitenIskelet() {
  const g = new THREE.Group(), H = Object.create(IskeletDunya.prototype), t = (n) => Array(n).fill(true), S = { kose: t(8), ray: { orta: true, arka: true, on: true }, usol: true, ortaOk: true, kare: true, sik: 2, hafif: true, direk: true, dik: true, dhazir: true, dorta: true, civ: Array(4).fill('siki'), gk: t(2), tk: t(2), tkh: t(2), thazir: true, travers: true, tOrta: true, tsik: true, tera: t(2), ayri: true, denendi: true, svida: 2, son: { bant: true } };
  Object.assign(H, { S, n: {}, canli: {}, itMm: {}, acO: {}, sikO: {} }); const e = (id, m, d = H.hedefDurus(id, S)) => { const a = m.grup || m; a.position.copy(d.p); a.quaternion.copy(d.q); g.add(a); return m; };
  e('usag', profil.yap({ boy: UZUN })); e('usol', profil.yap({ boy: UZUN })); for (const r of ARALAR) e(r, profil.yap({ boy: ARA })); e('travers', profil.yap({ boy: TRAVERS })); e('direk', profil.yap({ boy: DB })); for (const k of KOSELER) e('gizli' + k.i, gizli.yap()); for (let i = 0; i < 4; i++) e('gkose' + i, genis.yap());
  for (let i = 0; i < 8; i++) e('m6x' + i, matla(civata(M6, M6BOY)), kat(H.genisDurus(i < 4 ? 'direk' : 'travers', YANLAR[(i >> 1) % 2]), H.hazirRel(i, false))); e('bant', bantYap()); return g;
}
/** "ÖN" yazılı bant. +X dışa bakar, yazının üstü +Y */
export function bantYap() { const g = new THREE.Group(), y = new THREE.MeshStandardMaterial({ roughness: 0.75, map: doku(54, 24, (c) => { c.fillStyle = '#f4efe0'; c.fillRect(0, 0, 54, 24); c.fillStyle = '#d6452e'; c.fillRect(0, 0, 54, 2.6); c.fillRect(0, 21.4, 54, 2.6); c.fillStyle = '#1c2024'; c.font = '800 15px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ÖN', 27, 12.8); }, 12) }), k = mal('#e8e2d0', { roughness: 0.8 }); g.add(ag(new THREE.BoxGeometry(0.3, 24, 54), [y, k, k, k, k, k])); return g; }
