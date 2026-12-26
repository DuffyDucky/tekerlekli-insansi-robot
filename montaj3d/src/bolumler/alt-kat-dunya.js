// "Alt kat" bölümünün üç boyutlu dünyası: tekerlerinin üstünde duran robot (dördüncü bölümün sonu), tepsi, kartlar, akü ve kayışları, etek braketleri, kat burçları. Tepsinin üstü y = 0.
// Robot bu bölümde yerinden oynamaz: takılı her parça robotun CAD koordinatında yerleşir (alt-kat-olcu.js).
import * as THREE from 'three';
import { V, mal, ag, kutu, doku } from '../yardim.js';
import { OrtakDunya, matla, durus, kat, eksenler, Q, PI } from './ortak-dunya.js';
import { M3 } from '../duzeltme.js';
import { M6 } from '../duzeltme-iskelet.js';
import { KART, KODLAR, BTSLER, XLLER, KOSELER4, MODEL_ALT, KART_T, KVIDA, UZUNVIDA, UZAT, AKU, KAYIS, ETEK, RAY_UST, BRAKETLER, KBURC, KBURCLAR, PLAKA, TABLO, ROBOT, TSOMUN, yanS, delikler, hesap } from './alt-kat-olcu.js';
import { PROFIL } from '../duzeltme-iskelet.js';
import { YONLU, yonIsi } from './alt-kat.js';
import { OburDunya } from './obur-uc-dunya.js';
import { KOSE, KABLO_DELIK, telYolu } from './obur-uc-olcu.js';
import { civata, alyan } from '../modeller/baglanti.js';
import * as tsomun from '../modeller/t-somun.js';
import { kart, uzat, aku, seritGeo, esit, kayis, kayisSerit, etek, katBurcu, saplama, genisPul, takoz } from '../modeller/alt-kat-parca.js';

const X_ = V(1, 0, 0), Y_ = V(0, 1, 0), Z_ = V(0, 0, 1), ASAGI = V(0, -1, 0), ELLE = 0.9, H = hesap(), TERS = Q().setFromAxisAngle(Z_, PI), DONUK = (a) => Q().setFromAxisAngle(Y_, a);
const UZAKLAR = { takoz: 30, uzat: 14, bts: 40, xl: 40, m36: 14, m38: 14, alyan25: 16, alyan5: 24, kayis: 26, aku: 70, m614: 20, braket: 34, sap: 14, somun5: 14, burc: 22 }, YAKA = { bts: 46, xl: 46, aku: 80, kayis: 56, braket: 60, takoz: 70, burc: 44 };
/** Tepsideki yerler: [x, z] */
const YER = { sag: [-292, 84], sol: [-230, 84], A: [-162, 82], C: [-88, 82], B: [-14, 82], m36: [-96, 26], m38: [54, 26], uzat: [-168, 28], alyan25: [84, 24], alyan5: [-120, 118], aku: [222, 128], braket: [-286, 172], somun6: [62, 184], m614: [18, 184], burc: [16, 126], sap: [16, 246], somun5: [112, 246], takoz: [276, 268], kayis: [-218, 296] };
export const TEPSI_ = { x: 334, z: [14, 314] };
export function tezgah(sahne) {
  const s = sahne.s, ahsap = mal('#d8b27a', { roughness: 0.75 }), ks = mal('#4d6a70'), w = TEPSI_.x * 2, [z0, z1] = TEPSI_.z, b = z1 - z0, zo = (z0 + z1) / 2, t = sahne.tepsiG = new THREE.Group();
  const ort = new THREE.MeshStandardMaterial({ roughness: 0.88, map: doku(w, b, (c) => { c.fillStyle = '#5f7f86'; c.fillRect(0, 0, w, b); c.strokeStyle = 'rgba(255,255,255,.11)'; for (let i = 0; i <= w / 10; i++) { c.lineWidth = i % 5 ? 0.3 : 0.8; c.beginPath(); c.moveTo(i * 10, 0); c.lineTo(i * 10, b); c.stroke(); if (i * 10 <= b) { c.beginPath(); c.moveTo(0, i * 10); c.lineTo(w, i * 10); c.stroke(); } } }, 3) });
  t.add(kutu(w, 1.2, b, [ks, ks, ort, ks, ks, ks], 0, -0.6, zo), kutu(w + 16, 16, b + 16, ahsap, 0, -9.4, zo, 4)); for (const x of [-1, 1]) for (const z of [z0 + 18, z1 - 18]) t.add(kutu(26, -TABLO - 17, 26, ahsap, x * (w / 2 - 24), (TABLO - 17) / 2, z, 2)); s.add(t);
  // braketlerin altındaki iki lata: ucu aşağı dönük braket düz dursun
  sahne.lata = new THREE.Group(); for (const i of [0, 1]) sahne.lata.add(kutu(34, 28, 118, ahsap, YER.braket[0] + i * 156 + 63.5, 14, YER.braket[1] + 36, 2)); s.add(sahne.lata);
}
/** Kayışın yolu, robotun CAD'inde (x, y). k 0 gevşek, 1 bağlı. s: sağ / sol yarı */
const YOL = { n: 44, gevsek: (s) => [[0, KAYIS.alt], [60, KAYIS.alt], [88, KAYIS.alt], [KAYIS.x, 95], [KAYIS.x, 138], [99, 172], [118, 199], ...(s > 0 ? [[148, 214], [178, 208], [200, 186]] : [[134, 209]])].map(([x, y]) => [s * x, y]), gergin: (s) => { const b = -KAYIS.kisa, k = KAYIS.t; return [[0, KAYIS.alt], [60, KAYIS.alt], [88, KAYIS.alt], [KAYIS.x, 95], [KAYIS.x, 135], [KAYIS.x, 167], [89, 172.6], ...(s > 0 ? [[40, 173], [-b + 12, 173], [-b - 2, 173 + k], [-84, 172.8 + k]] : [[60, 173], [b, 173]])].map(([x, y]) => [s * x, y]); } };
const EK = [[KAYIS.x + KAYIS.t, 96], [KAYIS.x + KAYIS.t, 137]];   // ek yerinin ikinci katı, sağ yanda
export class AltKatDunya extends OrtakDunya {
  get UZAK() { return UZAKLAR; } get YAKALA() { return YAKA; }
  constructor(sahne, V_) {
    super(sahne, V_); this.zeminY = 0; this.acO = {}; this.F = eksenler(V(...ROBOT.p), ROBOT.x, ROBOT.y, ROBOT.z); const e = (id, m, o = {}) => this.ekle(id, m.grup || m, o);
    e('robot', this.robotYap(sahne, V_)); for (const k of KODLAR) { e('kt_' + k, kart(KART[k].tur, KART[k].etiket)); for (let i = 0; i < 4; i++) { const c = matla(civata(M3, KVIDA)); c.pul.visible = false; e(`kv_${k}_${i}`, c); } }
    for (const i of [0, 1]) { const c = matla(civata(M3, UZUNVIDA)); c.pul.visible = false; e('kx_' + i, c); } for (let i = 0; i < 8; i++) e('uz_' + i, uzat()); this.uzYer = BTSLER.flatMap((k) => delikler(k)); this.uzYer.sort((a, b) => b.z - a.z || a.x - b.x);
    e('aku', aku()); for (const i of [0, 1]) { e('ka_' + i, kayis()); e('kb_' + i, kayis()); const g = new THREE.Group(), a = [kayisSerit(), kayisSerit()], ek = kayisSerit(); ek.geometry.dispose(); ek.geometry = seritGeo(EK); g.add(...a, ek); e('kr_' + i, g, { seritler: a }); } this.kayisK = -1;
    for (let i = 0; i < 6; i++) { e('eb_' + i, etek()); e('mb_' + i, matla(civata(M6, ETEK.m6boy))); const s = tsomun.yap(); matla(s); e('sb_' + i, s.grup, { oynar: s.oynar }); }
    for (let i = 0; i < 8; i++) { e('bu_' + i, katBurcu()); e('sv_' + i, saplama()); e('gp_' + i, genisPul()); const s = tsomun.yap(); matla(s); e('sm_' + i, s.grup, { oynar: s.oynar }); }
    for (let i = 0; i < 4; i++) e('tk_' + i, takoz()); e('alyan25', alyan(2.5, '#2f6f9e')); e('alyan5', alyan(5, '#c2572b'));
  }
  /** Dördüncü bölümün bittiği hâl, tek grup: o bölümün dünyası sahte sahnede kurulur, takılı parçaları robotla birlikte alınır */
  robotYap(sahne, V_) {
    const s = { s: new THREE.Group(), katman: sahne.katman, tepsiG: {}, yanTakoz: {} }, W = new OburDunya(s, V_.tahrik), tam = (n) => ({ n, etiket: true, tel: true }), S = { tanis: true, gob: 'siki', iki: true, yon: 0, k: { os: tam(11), al: tam(11), ol: tam(11) }, yuz: true, cek: true, ayakta: true, yana: false }; W.kur(S, true);
    // ön motorların kablosu kartların üstüne sarkmasın: ucu ön rayın üstüne yatar (köşe yereli, obur-uc-olcu.js telYolu)
    for (const k of ['os', 'ol']) { const t = W.tel[k], u = KOSE[k].s, h = [KABLO_DELIK.on[0] - 171, u * (KABLO_DELIK.on[1] - KOSE[k].z)], y0 = RAY_UST - 62.5; t.b = [...telYolu(k, W.soket.toArray(), true).slice(0, 5), [h[0], y0 - 9, h[1] + 2 * u], [h[0] - 1, y0 + 2.5, h[1] + 7 * u], [h[0] - 3, y0 + 3, h[1] + 16 * u]]; t.eB = null; t.k = -1; t.ciz(1); const m = W.n['mt_' + k], d = kat({ p: m.p, q: m.q }, durus(V(h[0] - 3, y0 + 3.4, h[1] + 14 * u), V(-0.2, 0, u), V(u, 0, 0))), e = W.n['et_' + k]; e.ana = null; e.h = null; e.p.copy(d.p); e.q.copy(d.q); }
    W.guncelle(0); const r = W.n.robot, ters = r.q.clone().invert(), g = r.g; g.position.set(0, 0, 0); g.quaternion.identity();
    for (const o of Object.values(W.n)) { if (o === r || !(W.takili(o.id, S) || /^gobek/.test(o.id))) continue; o.g.position.copy(o.p.clone().sub(r.p).applyQuaternion(ters)); o.g.quaternion.copy(ters.clone().multiply(o.q)); g.add(o.g); } g.removeFromParent(); this.lastikX = W.H.lastikMerkez; return g;
  }
  // ------------------------------------------------------------ robotun CAD'i → dünya
  cad(x, y, z) { return V(x, y, z).add(this.F.p); }
  rob(d) { return { id: 'robot', d }; }
  ay(id) { const [t, a, b] = id.split('_'); return { t, a, i: +(b ?? a) }; }
  takili(id, S) {
    const { t, a, i } = this.ay(id); switch (t) { case 'robot': return true; case 'kt': return S.k[a] > 0; case 'kv': return S.k[a] > (a === 'sag' ? (i ? 2 : 1) : 1); case 'uz': return S.uzat > (i ? 1 : 0); case 'aku': return S.aku; case 'kr': return S.gec; case 'ka': case 'kb': return S.gec; case 'eb': return S.br > [1, 3, 4, 4, 4, 4][i]; case 'mb': case 'sb': return S.br > 0; case 'sv': return S.bu > 0; case 'gp': case 'sm': return S.bu > 1; case 'bu': return S.bu > (i ? 3 : 2); case 'tk': return S.takoz; } return false;
  }
  adi(id, S) {
    const { t, a, i } = this.ay(id), v = this.takili(id, S); switch (t) { case 'kt': return KART[a].tur === 'bts' ? (v ? 'btst:' + a : 'bts') : (v ? 'xlt:' : 'xl:') + a; case 'kv': return v ? 'm36t' : 'm36'; case 'kx': return 'm38'; case 'uz': return v ? 'uzatt' : 'uzat'; case 'aku': return v ? 'akut' : 'aku'; case 'kr': return 'kayisuc'; case 'ka': case 'kb': return 'kayis'; case 'eb': return v ? 'brakett' : 'braket'; case 'mb': return v ? 'm614t' : 'm614'; case 'sb': return v ? 'm614t' : 'tsomun'; case 'bu': return v ? 'burct' : 'burc'; case 'sv': return v ? this.adi('bu_' + i, S) : 'sap'; case 'gp': case 'sm': return v ? this.adi('bu_' + i, S) : 'somun5'; case 'tk': return v ? 'takozt' : 'takoz'; } return id;
  }
  /** m36: hangi kartın sırası */
  vidaKarti(S) { return KODLAR.find((k) => S.k[k] > 0 && S.k[k] < 3) || KODLAR.find((k) => !S.k[k]) || 'sag'; }
  vidaNo(k, S) { return k === 'sag' && S.k.sag === 2 ? 1 : 0; }
  brNo(S) { return S.br < 2 ? 0 : S.br < 4 ? 1 : S.br < 5 ? 2 : 0; }
  somut(n, S = this.S) {
    const [a, b] = n.split(':'); switch (a) { case 'bts': return 'kt_' + (S.k.sag ? 'sol' : 'sag'); case 'btst': case 'xl': case 'xlt': return 'kt_' + b; case 'm36': { const k = this.vidaKarti(S); return `kv_${k}_${this.vidaNo(k, S)}`; } case 'm36t': return 'kv_sag_0'; case 'm38': return 'kx_0'; case 'uzat': return S.uzat ? 'uz_1' : 'uz_0'; case 'uzatt': return 'uz_0'; case 'akut': return 'aku'; case 'kayis': return S.ek ? 'kb_0' : 'ka_0'; case 'kayisuc': return 'kr_1'; case 'm614': case 'm614t': return 'mb_0'; case 'tsomun': return 'sb_0'; case 'braket': return 'eb_' + this.brNo(S); case 'brakett': return 'eb_0'; case 'sap': return 'sv_0'; case 'somun5': return 'sm_0'; case 'burc': return S.bu > 2 ? 'bu_1' : 'bu_0'; case 'burct': return 'bu_0'; case 'takoz': case 'takozt': return 'tk_0'; } return n;
  }
  /** Aynı adı taşıyan parçalardan hedefe ait olanı */
  hedefNesne(n, h, S) { const [a, k] = h.split(':'); return n === 'bts' && BTSLER.includes(k) ? 'kt_' + k : n === 'm36' && a === 'kv' ? `kv_${k}_${this.vidaNo(k, S)}` : null; }
  gorunur(id, S) { const { t } = this.ay(id); if (t === 'ka' || t === 'kb') return !S.gec; if (t === 'kr') return S.gec; return true; }
  // ------------------------------------------------------------ takılı yerler (robotun CAD'inde)
  kartYer(k, yon = 0, tur = KART[k].tur) { const q = KART[k]; return { p: V(q.x, q.alt - MODEL_ALT[tur], q.z), q: DONUK(yon * (tur === 'bts' ? PI / 2 : PI)) }; }
  kvYer(k, i, ac = 0) { const d = delikler(k)[i]; return durus(V(d.x, d.y + ac, d.z), Y_, X_); }
  uzYeri(i, ac = 0) { const d = this.uzYer[i]; return durus(V(d.x, PLAKA.ust + H.burc + ac, d.z), Y_, X_); }
  akuYer(yon = 0) { return { p: V(0, AKU.y[0], (AKU.z[0] + AKU.z[1]) / 2), q: DONUK(yon * PI) }; }
  /** Braket: solda yarım tur dönmüş. yon 1: dönük uç içeride (deliğin çevresinde yarım tur) */
  brYer(i, yon = 0) { const b = BRAKETLER[i], s = yanS(b.yan); return { p: V(s * ETEK.m6, RAY_UST, b.z), q: DONUK((s > 0 ? 0 : PI) + yon * PI) }; }
  buYer(i, ac = 0) { const b = KBURCLAR[i]; return durus(V(yanS(b.yan) * KBURC.x, RAY_UST + KBURC.pulH + ac, b.z), Y_, X_); }
  tkYer(i) { const s = i % 2 ? -1 : 1, on = i < 2 ? 1 : -1; return { p: V(s * this.lastikX, 0, KOSE.as.z + on * 60), q: DONUK(on > 0 ? 0 : PI) }; }
  bosluk(id, S) { if (this.acO[id] !== undefined) return this.acO[id]; const { t, a, i } = this.ay(id); return t === 'kv' ? (S.k[a] < 4 ? ELLE : 0) : t === 'mb' ? (S.br > 5 || (S.br > 2 && i === 0) || !this.takili('eb_' + i, S) ? 0 : H.m6acik) : 0; }
  ana(id, S) {
    if (this.elde === id) return null; const { t, a, i } = this.ay(id), v = this.takili(id, S); switch (t) {
      case 'kt': return v ? this.rob(this.kartYer(a)) : null; case 'kv': return v ? this.rob(this.kvYer(a, i, this.bosluk(id, S))) : null; case 'uz': return v ? this.rob(this.uzYeri(i)) : null; case 'aku': return v ? this.rob(this.akuYer()) : null; case 'kr': return this.rob({ p: V(0, 0, KAYIS.z[i]), q: Q() }); case 'tk': return v ? this.rob(this.tkYer(i)) : null;
      case 'ka': return S.ek ? { id: 'kb_' + i, d: { p: V(-(KAYIS.boy / 2 - KAYIS.bin), 5.6, 0), q: Q() } } : null; case 'eb': return v ? this.rob(this.brYer(i)) : null; case 'mb': return v ? { id: 'eb_' + i, d: durus(V(0, ETEK.t + M6.pulH + this.bosluk(id, S), 0), Y_, X_) } : null; case 'sb': return v ? { id: 'mb_' + i, d: { p: V(this.sbYer(i, S), 0, 0), q: Q() } } : null;
      case 'bu': return v ? this.rob(this.buYer(i)) : null; case 'sv': return v ? { id: 'bu_' + i, d: { p: V(0, 0, 0), q: TERS.clone() } } : null; case 'gp': return v ? { id: 'bu_' + i, d: { p: V(-0.02, 0, 0), q: TERS.clone() } } : null; case 'sm': return v ? { id: 'bu_' + i, d: { p: V(-this.smYer(i, S), 0, 0), q: Q() } } : null;
    } return null;
  }
  /** T-somunun omzu, cıvatanın baş yüzünden: gevşekken üç diş, sıkılınca dudağın altında */
  sbYer(i, S) { const g = -(ETEK.m6boy - 3 + TSOMUN.boyunH), s = -(ETEK.t + M6.pulH + PROFIL.dudak), id = 'mb_' + i, ac = this.bosluk(id, S); if (!this.takili('eb_' + i, S)) return g; const k = 1 - ac / H.m6acik; return g + (s - g) * k; }
  smYer(i, S) { const g = KBURC.disari, s = KBURC.pulH + PROFIL.dudak, ac = this.acO['bu_' + i]; return !this.takili('bu_' + i, S) && ac === undefined ? g : s + (ac || 0) * (g - 0.6 - s) / H.m5acik; }
  // ------------------------------------------------------------ tepsi
  yat(x, z, h, a = 0) { return durus(V(x, h, z), V(Math.cos(a), 0, Math.sin(a)), Y_); }
  /** Yönü sorulan parça tepside de o yönde durur */
  yonu(id) { const y = yonIsi(this.S), t = this.ay(id); if (!y) return 0; const [a, b] = y.split(':'); return a === 'kart' ? (t.t === 'kt' && KART[t.a].tur === KART[b].tur ? this.S.yon : t.t === 'kt' ? YONLU['kart:' + t.a][0] : 0) : a === 'aku' ? (id === 'aku' ? this.S.yon : 0) : id === 'eb_' + b ? this.S.yon : 0; }
  hedefDurus(id, S) {
    const { t, a, i } = this.ay(id), Y = YER; switch (t) {
      case 'robot': return this.F; case 'kt': { const q = KART[a], y = this.yonu(id); return { p: V(Y[a][0], q.tur === 'bts' ? 21.6 : 11.9, Y[a][1]), q: DONUK(y * (q.tur === 'bts' ? PI / 2 : PI)) }; } case 'kv': { const j = KODLAR.indexOf(a) * 4 + +i; return this.yat(Y.m36[0] + (j % 10) * 14, Y.m36[1] + (j < 10 ? 16 : 0), M3.basR + 0.2, 0.3); } case 'kx': return this.yat(Y.m38[0] + i * 16, Y.m38[1], M3.basR + 0.2, 0.3);
      case 'uz': return durus(V(Y.uzat[0] + (i % 4) * 15, UZAT.erkek, Y.uzat[1] + Math.floor(i / 4) * 18), Y_, X_); case 'aku': return { p: V(Y.aku[0], 0, Y.aku[1]), q: DONUK(this.yonu(id) * PI) }; case 'ka': return { p: V(Y.kayis[0] + i * 6, 0, Y.kayis[1] - i * 24), q: Q() }; case 'kb': return { p: V(Y.kayis[0] + 206 + i * 6 - (S.ek ? 60 : 0), 0, (S.ek ? 92 : Y.kayis[1]) - i * 24) /* eklenince kartların boşalan yerine gelir: yuvalarla aynı karede görünsün */, q: Q() };
      case 'eb': { const y = this.yonu(id), x = Y.braket[0] + Math.floor(i / 3) * 156, z = Y.braket[1] + (i % 3) * 36; return { p: V(x + (y ? 127 : 0), 28.1, z), q: DONUK(y * PI) }; } case 'mb': return this.yat(Y.m614[0] + (i % 2) * 20, Y.m614[1] + Math.floor(i / 2) * 24, M6.basR + 1, 1.3); case 'sb': return durus(V(Y.somun6[0] + (i % 2) * 20, 5.8, Y.somun6[1] + Math.floor(i / 2) * 24), Y_, Z_);
      case 'bu': return durus(V(Y.burc[0] + (i % 4) * 26, KBURC.boy, Y.burc[1] + (i < 4 ? 26 : 0)), ASAGI, X_); case 'sv': return this.yat(Y.sap[0] + i * 11, Y.sap[1], 2.6, 1.45); case 'gp': return durus(V(Y.somun5[0] + (i % 4) * 28, 0.1, Y.somun5[1] + Math.floor(i / 4) * 28), Y_, X_); case 'sm': return durus(V(Y.somun5[0] + (i % 4) * 28, KBURC.pulH + 5.8, Y.somun5[1] + Math.floor(i / 4) * 28), Y_, X_); case 'tk': return { p: V(Y.takoz[0] + (i % 2 ? 52 : 0) - (i > 1 ? 0 : 0), 0, Y.takoz[1] + (i > 1 ? 48 : 0) - 10), q: Q() };
      case 'alyan25': case 'alyan5': return durus(V(Y[id][0], id === 'alyan5' ? 3 : 2, Y[id][1]), Z_, X_);
    } return this.F;
  }
  // ------------------------------------------------------------ vida ve alyan
  yuzu(d) { const e = kat(this.F, d); return { p: e.p, d: X_.clone().applyQuaternion(e.q), y: Y_.clone().applyQuaternion(e.q) }; }
  parcaYuzu(id, d) { const o = this.n[id], e = kat({ p: o.p, q: o.q }, d); return { p: e.p, d: X_.clone().applyQuaternion(e.q), y: Y_.clone().applyQuaternion(e.q) }; }
  vidaYuz(h) {
    const [a, k] = h.split(':'), S = this.S; switch (a) { case 'uy': return this.yuzu(this.uzYeri(k === '0' ? 0 : 1)); case 'kv': return this.yuzu(this.kvYer(k, this.vidaNo(k, S))); case 'bh': return this.parcaYuzu('eb_0', durus(V(0, ETEK.t + M6.pulH, 0), Y_, X_)); case 'bc': return this.parcaYuzu('bu_0', { p: V(0, 0, 0), q: TERS.clone() }); case 'bp': return this.parcaYuzu('bu_0', { p: V(-KBURC.disari, 0, 0), q: TERS.clone() }); case 'bu': return this.yuzu(this.buYer(k === '0' ? 0 : 1)); } return null;
  }
  /** Somun, set vidaya boynu burçtan yana bakarak girer */
  vidaDurus(h, ac, id, c) { const d = super.vidaDurus(h, ac, id, c); if (h === 'bp') d.q.multiply(TERS); return d; }
  yuva(p, yv, c) { return this.ucDunya(this.F, V(...p), Y_.clone(), Z_.clone(), X_.clone(), yv, c); }
  uc(h, i) {
    const [a, k] = h.split(':'), S = this.S; if (a === 'ks') { const j = i ?? 0, d = delikler(k)[j]; return this.alyanUc([d.x, d.y + M3.basH + this.bosluk(`kv_${k}_${j}`, S), d.z], M3.yuva, this.V.sigma[`${k}:${j}`]); } if (a === 'bs') { const j = i ?? (k === '0' ? 0 : 1), b = BRAKETLER[j]; return this.alyanUc([yanS(b.yan) * ETEK.m6, ETEK.y[1] + M6.pulH + M6.basH + this.bosluk('mb_' + j, S), b.z], M6.yuva, this.V.sigma['m6:' + j]); } return null;
  }
  alyanUc(p, yv, c) { const o = this.ucYap([...this.cad(...p).toArray()], [0, 1, 0], yv, c); o.uzun = !c.kisa; return o; }
  vidaYol(is) { const a = is.id.split(':')[0]; return is.nesne.startsWith('alyan') ? { d0: 1, d1: 0, adim: 1 } : a === 'uzat' ? { d0: UZAT.erkek, d1: 0, adim: 0.5 } : a === 'vida0' || is.id === 'vida:sag' ? { d0: 5, d1: ELLE, adim: 0.5 } : a === 'vida' ? { d0: 5, d1: 0, adim: 0.5 } : a === 'br-hazir' ? { d0: 12, d1: 0, adim: 1 } : a === 'sap' ? { d0: 6, d1: 0, adim: 0.8 } : a === 'somun' ? { d0: 6, d1: 0, adim: 0.8 } : { d0: H.m5acik, d1: 0, adim: 0.8 }; }
  toplu(is) {
    const [a, k] = is.id.split(':'), kv = (j, h, ac) => ({ id: `kv_${k}_${j}`, h, ac, yuz: this.yuzu(this.kvYer(k, j)) }); if (is.id === 'uzat:kalan') return [1, 2, 3, 4, 5, 6, 7].map((i) => ({ id: 'uz_' + i, h: is.hedef, ac: 0, yuz: this.yuzu(this.uzYeri(i)) })); if (a === 'vida') return (k === 'sag' ? [1, 2, 3] : [0, 1, 2, 3]).map((j) => kv(j, is.hedef, k === 'sag' ? ELLE : 0));
    if (is.id === 'sik:sag') return [0, 1, 2, 3].map((j) => ({ ac: `kv_sag_${j}`, bas0: ELLE, ...this.uc('ks:sag', j) })); if (is.id === 'br-siktop') return [1, 2, 3, 4, 5].map((j) => ({ ac: 'mb_' + j, bas0: H.m6acik, ...this.uc('bs:kalan', j) })); return [1, 2, 3, 4, 5, 6, 7].map((i) => ({ id: 'bu_' + i, h: is.hedef, ac: 0, yuz: this.yuzu(this.buYer(i)) }));
  }
  donen(is) { return is.tip === 'toplu' && !is.nesne.startsWith('alyan') ? this.toplu(is).slice(1).map((c) => c.id) : []; }
  topluKare(is, i, w, tp) {
    if (tp[0].id) { for (let j = 0; j < i; j++) this.koy(tp[j + 1].id, this.vidaDurus(tp[j].h, tp[j].ac, null, tp[j])); if (is.id === 'burc:kalan') { this.acO = { bu_1: H.m5acik * (1 - w) }; for (let j = 0; j < i; j++) this.acO['bu_' + (j + 2)] = 0; this.somunlar(this.S, true); } return; }
    tp.forEach((c, j) => { this.acO[c.ac] = c.bas0 * (1 - (j < i ? 1 : j === i ? w : 0)); }); this.anaYenile(); this.sonra(this.S);
  }
  /** Açıklık değişti: vida ve somun, üstünde durduğu parçaya göre yeniden */
  anaYenile() { for (const id in this.n) if (/^(kv|mb|sb|sm)_/.test(id) && this.n[id].ana) { const a = this.ana(id, this.S); if (a) this.n[id].ana = a; } }
  vidaKare(is, k) { if (is.id === 'br-sik') { this.acO.mb_0 = H.m6acik * (1 - k); this.anaYenile(); this.sonra(this.S); } }
  /** Kanaldaki T-somunlar: ilk çeyrekte döner */
  somunlar(S, canli) {
    for (let i = 0; i < 6; i++) { const k = this.takili('eb_' + i, S) ? 1 - this.bosluk('mb_' + i, S) / H.m6acik : 0; this.n['sb_' + i].oynar.kilitle(Math.min(1, k * 3)); }
    for (let i = 0; i < 8; i++) { const ac = this.acO['bu_' + i], k = ac !== undefined ? 1 - ac / H.m5acik : this.takili('bu_' + i, S) ? 1 : 0; this.n['sm_' + i].oynar.kilitle(Math.min(1, k * 3)); if (canli && this.n['sm_' + i].ana) this.n['sm_' + i].ana.d.p.x = -this.smYer(i, S); }
  }
  // ------------------------------------------------------------ yaklaşma, hedef
  yaklas(n, h, uzak = 0) {
    const [a, k] = h.split(':'), id = this.somut(n); if (n.startsWith('alyan')) { const c = this.uc(h); if (!c) return null; const y = c.yay ? c.yay[0] + c.yay[1] * 0.9 : 90; return this.alyanDurus(n, c.bas, c.d, y, { uzun: c.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    const y = this.vidaYuz(h); if (y) { const d = { uy: UZAT.erkek, kv: 5, bh: 12, bc: 6, bp: 6, bu: H.m5acik }[a]; return this.vidaDurus(h, d + uzak, id); } const W = (d) => { const e = kat(this.F, d); e.p.y += uzak; return e; }, yon = this.S.yon; switch (a) {
      case 'ky': return W(this.kartYer(k, yon, KART[this.ay(id).a].tur)); case 'tkr': return W(this.tkYer(0)); case 'ay': return W(this.akuYer(yon)); case 'br': return W(this.brYer(k === '0' ? 0 : k === '1' ? 1 : 2, k === 'kalan' ? 0 : yon)); case 'ke': { const b = this.n.kb_0; return { p: b.p.clone().add(V(-(KAYIS.boy / 2 - KAYIS.bin), 5.6 + uzak, 0)), q: b.q.clone() }; } case 'kyv': { const d = eksenler(this.cad(KAYIS.x, PLAKA.ust + 104 + uzak, KAYIS.z[1]), [0, 1, 0], [-1, 0, 0], [0, 0, 1]); return d; }
    } return null;
  }
  hedefNokta(h, n) {
    const [a, k] = h.split(':'); if (n?.startsWith('alyan')) { const c = this.uc(h); if (c) return c.bas.clone(); } if (a === 'cek') return this.tut(n); const y = this.vidaYuz(h); if (y) return y.p.clone().addScaledVector(y.d, a === 'bc' || a === 'bp' ? 2 : 3); switch (a) { case 'ky': return this.cad(KART[k].x, KART[k].alt, KART[k].z); case 'tkr': return this.cad(this.lastikX, 26, KOSE.as.z + 62); case 'ay': return this.cad(0, AKU.y[1] - 20, -60); case 'br': { const b = BRAKETLER[k === '0' ? 0 : k === '1' ? 1 : 2]; return this.cad(yanS(b.yan) * ETEK.m6, RAY_UST, b.z); } case 'ke': return this.n.kb_0.p.clone().add(V(-88, 6, 0)); case 'kyv': return this.cad(KAYIS.x, PLAKA.ust, KAYIS.z[1]); } return V(0, 0, 0);
  }
  cekYol(is) { return is.id === 'bagla' ? { yon: V(-1, 0.12, 0).normalize(), son: 150 } : is.id === 'aku-cek' ? { yon: V(-0.6, 0.8, 0).normalize(), dayan: true } : { yon: V(1, 0.2, 0).normalize(), dayan: true }; }
  cekKoy(l) { if (l.is.id !== 'bagla') return false; this.kayisCiz(l.k); return true; }
  kayisCiz(k) {
    if (k === this.kayisK) return; this.kayisK = k; const Y = (this.yollar ??= [1, -1].map((s) => [esit(YOL.gevsek(s), YOL.n), esit(YOL.gergin(s), YOL.n)])), u = k * k * (3 - 2 * k); [1, -1].forEach((s, j) => { const [g, b] = Y[j], p = g.map(([x, y], i) => { const w = Math.sin(u * PI) * 46 * Math.max(0, i / YOL.n - 0.35); return [x + (b[i][0] - x) * u, y + (b[i][1] - y) * u + w]; }); if (s > 0) this.kayisUc = p[p.length - 1]; const geo = seritGeo(p); for (const q of [0, 1]) { const a = this.n['kr_' + q].seritler[j]; if (!q) a.geometry.dispose(); a.geometry = geo; } });
  }
  tutYerel(id, nesne) {
    const { t } = this.ay(id), S = this.S; switch (t) { case 'robot': return V(0, 300, 0); case 'kt': return V(0, 12, 0); case 'kv': case 'kx': return V(0.5, 0, 0); case 'uz': return V(12, 0, 0); case 'aku': return S.aku ? V(-60, 77, 70) : V(0, 77, -30); case 'kr': return V(...(this.kayisUc || [200, 186]), 0); case 'ka': return V(40, 5, 0); case 'kb': return V(-20, 5, 0); case 'eb': return V(this.takili(id, S) ? 60 : 63, 2, 0); case 'mb': return V(0, 0, 0); case 'sb': return V(0, 0, 0); case 'bu': return V(20, 0, 0); case 'sv': return V(3, 0, 0); case 'gp': return V(0, 0, 0); case 'sm': return V(3, 0, 0); case 'tk': return V(0, 26, 12); case 'alyan25': return V(16, 39, 0); case 'alyan5': return V(25, 56, 0); } void nesne; return V(0, 0, 0);
  }
  yerinde(is) { void is; return false; }
  /** Elle toplu takılanlar ve kendi tamamlananlar yerlerine: uçuşmasın */
  otur(is, S) {
    this.acO = {}; const l = is.id === 'uzat:kalan' ? [1, 2, 3, 4, 5, 6, 7].map((i) => 'uz_' + i) : is.id.startsWith('vida:') ? [0, 1, 2, 3].map((i) => `kv_${is.id.split(':')[1]}_${i}`) : is.id === 'burc:kalan' ? [1, 2, 3, 4, 5, 6, 7].map((i) => 'bu_' + i) : is.id === 'burc:0' ? ['bu_0'] : [];
    for (const id of l) { const o = this.n[id]; o.ana = this.ana(id, S); if (!o.ana) continue; o.anaT = 1; const m = this.n[o.ana.id]; this.koy(id, kat({ p: m.p, q: m.q }, o.ana.d)); }
  }
  // ------------------------------------------------------------ durumdan görünüş
  sonra(S) { if (!this.serbest.size && !this.elde) this.acO = {}; this.anaYenile(); this.somunlar(S); const cek = this.elde === null && this.canliCek; if (!cek) this.kayisCiz(S.bag ? 1 : 0); this.sahne.lata.visible = S.br < 5; }
}
export { XLLER, KOSELER4, kutu, ag };
