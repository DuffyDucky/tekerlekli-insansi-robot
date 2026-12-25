// Yapım aşamalı kart: her parça kendi grubunda, her lehim noktası ayrı açılır. dagitim-karti ve arayuz-karti `yapim: true` ile bunu kullanır.
// Geometri ve devre AYNI veriden çıkar: bacakların deliği + alt yüzdeki yollar. vitrin-blokB.mjs düğümleri buradan bulur, blokB-gercekler § 2.2 JSON'u ile karşılaştırır.
import { THREE, V, PI, TEL, mal, M, doku, bir, gKart, Topla, dizi } from './ortak.js';
import { DELIK } from './blokA-ortak.js';
import { gHortum, gLehimAz } from './blokB-ortak.js';

const { X, Z } = DELIK, an = ([i, j]) => i + ',' + j;
/** Elektrik düğümleri: { bacak: { 'R2.1': [i, j] }, yol: [{ d, n: [[i, j] …] }] } → [[bacak adları] …] (dokunan her şey birleşir) */
export function dugumBul({ bacak, yol }) {
  const ust = new Map(), kok = (a) => { while (ust.get(a) !== a) a = ust.get(a); return a; }, ek = (a) => { if (!ust.has(a)) ust.set(a, a); return a; }, bag = (a, b) => ust.set(kok(ek(a)), kok(ek(b)));
  for (const p of Object.values(bacak)) ek(an(p)); for (const y of yol) for (let k = 1; k < y.n.length; k++) bag(an(y.n[k - 1]), an(y.n[k]));
  const g = {}; for (const [ad, p] of Object.entries(bacak)) (g[kok(an(p))] ||= []).push(ad); return Object.values(g).map((l) => l.sort());
}
/** Çıplak yolun köşeleri: [[i, j] …] birim adımlı liste → yalnız dönüşler */
const kose = (n) => n.filter((p, i) => !i || i === n.length - 1 || (p[0] - n[i - 1][0]) !== (n[i + 1][0] - p[0]) || (p[1] - n[i - 1][1]) !== (n[i + 1][1] - p[1]));

export class KartYapim {
  /** o: { alt (kart altı y), T, ayri: 'hepsi' | [kimlik], takili, ad, altDetay: false → alt yüzün teli ve lehimi çizilmez (yalnız üstten görünen kart, ≈ üçte bir hafif) } */
  constructor(o) { Object.assign(this, { T: 1.6, ayri: [], takili: true, altDetay: true, ...o }); this.U = this.alt + this.T; this.grup = new THREE.Group(); this.t = new Topla(); this.uclar = {}; this.oynar = {}; this.devre = { bacak: {}, yol: [] }; this.parcalar = {}; this.leh = []; this.sabitDizi = new Map(); }
  ayriMi(id) { return this.ayri === 'hepsi' || this.ayri.includes(id); }
  /** Kart gövdesi: etiketli ve etiketsiz üst yüz iki ayrı ağ */
  kart({ ust, ustBos, alt, delik }) {
    const k = gKart(70, 50, this.T, { r: 0.4, delik }), y = (g, m, ad) => { const a = new THREE.Mesh(g.clone().translate(0, this.alt, 0), m); a.castShadow = a.receiveShadow = true; a.name = ad; return a; };
    this.t.e(k.alt, alt, 0, this.alt, 0).e(k.yan, mal('#e3b98a', { roughness: 0.85 }), 0, this.alt, 0); const e = y(k.ust, ust, 'etiketliYuz'), b = y(k.ust, ustBos, 'bosYuz'); this.grup.add(e, b); this.oynar.etiket = e; this.oynar.etiketsiz = b; this.etiketli = (v) => { e.visible = !!v; b.visible = !v; }; this.etiketli(true);
  }
  /** id: parça, o: { ad, deger, bacak: { ad: [i, j] }, damar: { ad: [i, j] }, merkez: [x, z], ciz(t, h) , lehim: [[i, j] …] } ; çizim kart ekseninde yapılır */
  parca(id, o) {
    const ayri = this.ayriMi(id), b = Object.entries(o.bacak || {}), n = b.length || 1, mx = o.merkez ? o.merkez[0] : b.reduce((s, [, p]) => s + X(p[0]), 0) / n, mz = o.merkez ? o.merkez[1] : b.reduce((s, [, p]) => s + Z(p[1]), 0) / n;
    for (const [a, p] of b) { this.devre.bacak[a.includes('.') ? a : `${id}.${a}`] = p; } const L = o.lehim || b.map(([, p]) => p);
    L.forEach((p, i) => { const a = b[i]?.[0] ?? String(i + 1); this.uclar[`ada:${a.includes('.') ? a : id + '.' + a}`] = { konum: V(X(p[0]), this.alt, Z(p[1])), yon: V(0, 1, 0), tur: 'ada', parca: id, delik: p }; });
    this.uclar['yer:' + id] = { konum: V(mx, this.U, mz), yon: V(0, -1, 0), tur: 'yer', yazi: o.ad }; this.parcalar[id] = { ad: o.ad, deger: o.deger, bacak: L.length };
    const g = new THREE.Group(); g.name = 'parca:' + id;
    if (ayri) { const t = new Topla(), ic = new THREE.Group(), d = new Map(); ic.position.set(-mx, -this.U, -mz); o.ciz(t, ic, d); t.bitir(ic, id); for (const [[ge, m], l] of [...d.values()].map((v) => [[v.g, v.m], v.l])) ic.add(dizi(ge, m, l, id)); g.add(ic); g.position.set(mx, this.U, mz); g.userData.ev = g.position.clone(); g.visible = this.takili; this.grup.add(g); this.oynar['parca:' + id] = g; }
    else { o.ciz(this.t, this.grup, this.sabitDizi); }
    const y = this.altDetay ? L.map((p) => [X(p[0]), this.alt, Z(p[1]), PI, 0, 0]) : []; if (ayri && y.length) { const a = dizi(gLehimAz(o.lehimR || 0.95, 1), M.lehim(), y, 'lehim:' + id); a.count = this.takili ? y.length : 0; a.userData.say = y.length; this.grup.add(a); this.oynar['lehim:' + id] = a; } else this.leh.push(...y);
    return this;
  }
  /** Alt yüz yolu. n: birim adımlı delik listesi (çıplak tel) ya da iki uç (yalitim: renk). r: tel yarıçapı */
  yol(d, n, { yalitim = null, r = 0.32, grup = d, sira = 0 } = {}) { this.devre.yol.push({ d, n, yalitim }); (this.yollar ||= []).push({ d, n, yalitim, r, grup, sira }); return this; }
  bitir() {
    const gr = new Map(), dolu = new Set(Object.values(this.devre.bacak).map(an));
    for (const y of this.altDetay ? this.yollar || [] : []) {
      const id = 'yol:' + y.grup, ayri = this.ayriMi(id); let q = gr.get(id); if (!q) { q = { t: ayri ? new Topla() : this.t, l: [], ayri }; gr.set(id, q); }
      const yy = this.alt - 0.32; let p;
      if (y.yalitim) { const [a, b] = [y.n[0], y.n[y.n.length - 1]].map(([i, j]) => [X(i), Z(j)]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], h = 1.5 + 1.15 * (y.sira % 4), P = (s, dy) => V(a[0] + u[0] * s, this.alt - dy, a[1] + u[1] * s), e = Math.min(1.5, L * 0.25), n = Math.max(5, Math.round(L / 6));
        for (const [s0, s1] of [[0, e * 1.5], [L, L - e * 1.5]]) q.t.e(gHortum([P(s0, 0.25), P(s0 + (s1 - s0) * 0.35, 0.5), P(s1, h * 0.75)], 0.3, 3, 5), M.kalay());
        q.t.e(gHortum([P(e, h * 0.55), P(e * 1.8, h), P(L / 2, h + 0.15), P(L - e * 1.8, h), P(L - e, h * 0.55)], 0.62, n, 7), mal(TEL[y.yalitim] || y.yalitim, { roughness: 0.5 })); }
      else { p = kose(y.n); for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; q.t.e(gHortum([V(X(a[0]), yy, Z(a[1])), V((X(a[0]) + X(b[0])) / 2, yy, (Z(a[1]) + Z(b[1])) / 2), V(X(b[0]), yy, Z(b[1]))], y.r, 1, 5), M.kalay()); } for (const k of [p[0], p[p.length - 1]]) if (!dolu.has(an(k))) { dolu.add(an(k)); q.l.push([X(k[0]), this.alt, Z(k[1]), PI, 0, 0]); } }
    }
    for (const [id, q] of gr) { if (!q.ayri) { this.leh.push(...q.l.map((p) => [...p.slice(0, 6), 0.8])); continue; } const g = new THREE.Group(); g.name = id; q.t.bitir(g, id); if (q.l.length) g.add(dizi(gLehimAz(0.76, 0.8), M.lehim(), q.l, id)); g.visible = this.takili; this.grup.add(g); this.oynar[id] = g; }
    this.t.bitir(this.grup, this.ad); for (const v of this.sabitDizi.values()) this.grup.add(dizi(v.g, v.m, v.l, 'pin')); if (this.leh.length) this.grup.add(dizi(gLehimAz(0.95, 1), M.lehim(), this.leh, 'lehim'));
    const o = this.oynar, bul = (id) => o['parca:' + id] || o['yol:' + id];
    return { grup: this.grup, uclar: this.uclar, oynar: o, devre: this.devre, parcalar: this.parcalar, altY: this.alt, ustY: this.U, etiketli: this.etiketli,
      /** parça yerinde mi (lehimi de birlikte kapanır) */ tak: (id, v = true) => { const g = bul(id); if (!g) return false; g.visible = !!v; if (g.userData.ev) { g.position.copy(g.userData.ev); g.rotation.set(0, 0, 0); } if (!v && o['lehim:' + id]) o['lehim:' + id].count = 0; return true; },
      /** ilk n bacağın lehimi; true: hepsi */ lehimle: (id, n = true) => { const a = o['lehim:' + id]; if (!a) return false; a.count = n === true ? a.userData.say : Math.min(a.userData.say, +n || 0); return true; },
      /** yönlü parçayı yerinde 180° çevirir (ters takma tuzağı) */ ters: (id, v = true) => { const g = o['parca:' + id]; if (!g) return false; g.rotation.y = v ? PI : 0; return true; },
      /** hepsini birden bitmiş ya da boş göster */ hepsi: (v = true) => { for (const [k, g] of Object.entries(o)) { if (/^(parca|yol):/.test(k)) { g.visible = !!v; if (g.userData.ev) { g.position.copy(g.userData.ev); g.rotation.set(0, 0, 0); } } if (k.startsWith('lehim:')) g.count = v ? g.userData.say : 0; } } };
  }
}
/** Instanced ortak parça ekle: d (Map), anahtar, geometri, malzeme, yer */
export const cok = (d, k, g, m, p) => { if (!d.has(k)) d.set(k, { g, m, l: [] }); d.get(k).l.push(p); };
export const kartMal = (ad, ciz, px = 29, o = {}) => bir(ad, () => new THREE.MeshStandardMaterial({ roughness: 0.62, map: doku(70, 50, ciz, px), ...o }));
