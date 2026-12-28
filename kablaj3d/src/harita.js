// Robot haritası: ders seçiminin yanında saydam robot ve 73 kablo. Yalnız bir şey değişince çizer; ders açılınca ekran kartındaki yerini bırakır.
import * as THREE from 'three';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import KABLOLAR from 'veri:harita';
import { PLAN } from './dersler/dizin.js';
import { cadOku, cadCoz } from './sahne.js';
import { kabloDurum, DURUM_SOZU, sayac } from './harita-durum.js';

const HAZIR = '#1473e6', SOLUK = '#7f8c94', BEKLER = '#0b8a8f' /* yeri ayrıldı, daha takılmadı */, YANAN = '#14181b' /* kalın siyah: kayıttaki dokuz kablo renginin hiçbiriyle karışmaz */, FOV = 24;
export const DURUM = { tasarim: '', kismen: 'Kesik çizgili bölüm yaklaşık: orası tasarlanmadı.', sema: 'Yolu tasarlanmadı: çizgi yaklaşık yeri gösterir.' };
/** Kayıtta “tasarlanmış yol yok” diyen kablo haritada çizilmişse nereden geldiği söylenir */
export const yolSozu = (k) => [k.d !== 'sema' && k.cizim ? 'Yol çizimden, robotta ölçülmedi.' : '', DURUM[k.d]].filter(Boolean).join(' ');
/** Bakış düğmeleri: hedef nokta, sığacak yükseklik (mm), yan açı, yükseklik açısı */
export const BAKIS = { robot: ['Bütün robot', [0, 822, 0], 1860, 0.5, 0.16], taban: ['Taban', [0, 165, 0], 520, 0.5, 0.72], govde: ['Göğüs ve kollar', [0, 1130, 0], 620, 0.5, 0.12], kafa: ['Kafa', [0, 1455, 0], 380, 0.55, 0.3] };
const V = (a) => new THREE.Vector3(...a), el = (ad, sinif, yazi, ana) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi !== undefined) e.textContent = yazi; ana?.appendChild(e); return e; };

/** Köşeleri r mm yuvarlanmış kırık çizgi (tasarlanmış yol noktalarından sapmaz) */
export function yuvarla(p, r = 16) {
  const o = [p[0].clone()]; for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], c = p[i + 1], ka = Math.min(r, a.distanceTo(b) / 2), kc = Math.min(r, c.distanceTo(b) / 2), g = b.clone().lerp(a, ka / (a.distanceTo(b) || 1)), h = b.clone().lerp(c, kc / (c.distanceTo(b) || 1));
    for (let t = 0; t <= 1; t += 0.25) o.push(g.clone().multiplyScalar((1 - t) ** 2).addScaledVector(b, 2 * t * (1 - t)).addScaledVector(h, t * t)); } o.push(p[p.length - 1].clone()); return o;
}
/** Kablonun parçaları: [{ kesik, nokta }]. Şematik bölüm yumuşak eğri ve kesik çizgidir */
export function parcala(k) {
  const p = k.p.map(V), s = k.d === 'sema' ? [[0, p.length - 1]] : k.s || [], o = []; let i = 0; const duz = (a, b) => { if (b > a) o.push({ kesik: false, nokta: yuvarla(p.slice(a, b + 1)) }); };
  for (const [a, b] of s) { duz(i, a); const l = p.slice(a, b + 1); o.push({ kesik: true, nokta: l.length < 3 ? l : new THREE.CatmullRomCurve3(l, false, 'centripetal').getPoints(l.length * 7) }); i = b; } duz(i, p.length - 1); return o;
}

export class Harita {
  /** is: { bitti: Set(ders no), yak(no|null), sec(no) } */
  constructor(ana, is) {
    this.is = is; this.yanan = null; this.cizilen = 0; ana.classList.add('haritali'); const k = this.kok = el('section', 'harita', undefined, ana); k.setAttribute('aria-label', 'Robot haritası'); this.kap = el('div', 'sahne', undefined, k);
    this.bilgi = el('div', 'bilgi2', undefined, k); this.bilgiYaz(null); this.zaman = setTimeout(() => this.kur().catch((e) => { if (!this.kapali) this.yok(e); }), 40);
  }
  /** Ekran kartı ya da veri yoksa liste tek başına yeter */
  yok(e) { console.warn('harita açılamadı', e); this.kapat(); this.kok.parentNode?.classList.remove('haritali'); this.kok.remove(); }
  durum(k) { return kabloDurum(k, this.is.bitti, PLAN); }
  bilgiYaz(o) {
    const b = this.bilgi; b.textContent = '';
    if (!o) { el('b', '', sayac(KABLOLAR, this.is.bitti, PLAN), b); el('p', '', 'Bir kablonun üstüne gel: hangi derste olduğu yanar. Tıklayınca dersi açılır. Sürükleyince robot döner.', b); return; }
    const p = PLAN[o.no - 1];
    if (o.kablo) { el('b', '', `${o.kablo.is} (${o.kablo.k})`, b); el('p', '', `${p.no}. ders: ${p.ad} (${DURUM_SOZU[this.durum(o.kablo)]}). ${this.durum(o.kablo) === 'bekler' ? o.kablo.bekler + ' ' : ''}${o.kablo.n === 1 ? 'Tek tel' : o.kablo.n + ' tel'}. ${yolSozu(o.kablo)}`, b); el('p', 'kayit', `Kayıttaki adı: ${o.kablo.ad}`, b); }
    else { el('b', '', `${p.no}. ders: ${p.ad}`, b); const n = p.kablolar.length; el('p', '', (n ? `${n} kablo: ${p.kablolar.slice(0, 3).map((k) => `${KABLOLAR.find((q) => q.k === k).is} (${k})`).join(', ')}${n > 3 ? ` ve ${n - 3} kablo daha` : ''}.` : 'Bu derste robota kablo takılmaz, tezgâhta çalışılır.') + (p.hazir ? '' : ' Sırada, daha açılmıyor.'), b); }
  }
  async kur() {
    const c = cadOku(), [P, , I] = await cadCoz(c); if (this.kapali) return;
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setClearColor('#eef1f1'); const t = this.tuval = r.domElement; t.setAttribute('role', 'img'); t.setAttribute('aria-label', 'Saydam robot ve üstünde 73 kablo. Aynı bilgi soldaki ders listesinde de var.'); this.kap.appendChild(t);
    const s = this.s = new THREE.Scene(); this.kam = new THREE.PerspectiveCamera(FOV, 1, 20, 12000);
    // robot: kabuk saydam (kenarları biçimi okutur), içteki iskelet ve kartlar açık gri ve dolu; kablolar hepsinin üstüne çizilir
    s.add(new THREE.HemisphereLight('#ffffff', '#b9c4ca', 2.6)); const isik = new THREE.DirectionalLight('#ffffff', 1.1); isik.position.set(500, 900, 700); s.add(isik);
    for (const kabuk of [false, true]) {
      const l = c.parcalar.filter((q) => q.k === 'mini' && (q.r === 'kabuk') === kabuk), nv = l.reduce((a, q) => a + q.nv, 0), ni = l.reduce((a, q) => a + q.ni, 0), p = new Float32Array(nv * 3), ix = new Uint32Array(ni); let v = 0, i = 0;
      for (const q of l) { for (let a = 0; a < q.nv * 3; a++) p[v * 3 + a] = P[q.v0 * 3 + a] * c.olcekMini; for (let a = 0; a < q.ni; a++) ix[i + a] = I[q.i0 + a] + v; v += q.nv; i += q.ni; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1));
      const m = new THREE.Mesh(g, kabuk ? new THREE.MeshBasicMaterial({ color: '#7d8b93', transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide }) : new THREE.MeshLambertMaterial({ color: '#c9d1d5', flatShading: true, side: THREE.DoubleSide })); m.renderOrder = kabuk ? 2 : 0; s.add(m);
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(g, 40), new THREE.LineBasicMaterial({ color: '#5b6a73', transparent: true, opacity: kabuk ? 0.16 : 0.22, depthWrite: false })); e.renderOrder = kabuk ? 3 : 1; s.add(e);
    }
    const mal = (color, linewidth, opacity, kesik) => new LineMaterial({ color, linewidth, transparent: true, opacity, dashed: kesik, dashSize: 13, gapSize: 9, depthTest: false, depthWrite: false }); this.mal = {};
    this.malAl = (ad, renk, kesik) => { const [w, o] = { yanan: [6.5, 1], bitti: [3.4, 1], bekler: [3.4, 1], hazir: [4, 1], sirada: [1.8, 0.75], sonuk: [1.5, 0.35] }[ad]; return (this.mal[ad + renk + kesik] ||= mal(renk, w, o, kesik)); };
    // üst üste giden kablolar ayırt edilsin: her birine birkaç milimetrelik kendi payı
    this.cizgi = KABLOLAR.map((k, i) => { const pay = new THREE.Vector3(((i * 2) % 5 - 2) * 3.2, 0, ((i * 3) % 7 - 3) * 2.4), par = parcala(k).map(({ kesik, nokta }) => { for (const n of nokta) n.add(pay); const g = new LineGeometry(); g.setPositions(nokta.flatMap((n) => n.toArray())); const l = new Line2(g, this.malAl('sirada', SOLUK, kesik)); if (kesik) l.computeLineDistances(); l.frustumCulled = false; s.add(l); return { l, kesik, nokta }; }); return { k, par }; });
    const b = el('div', 'bakis', undefined, this.kap); this.dugme = {}; for (const [ad, [yazi]] of Object.entries(BAKIS)) { const d = el('button', 'dug', yazi, b); d.type = 'button'; d.onclick = () => this.git(ad); this.dugme[ad] = d; }
    const a = el('div', 'anahtar'); this.kok.insertBefore(a, this.bilgi); for (const [renk, w, yazi, kesik] of [['#c4242b', 3.4, 'yapıldı (kendi rengi)'], [HAZIR, 4, 'dersi hazır'], [SOLUK, 2, 'sırada'], ...(KABLOLAR.some((k) => this.durum(k) === 'bekler') ? [[BEKLER, 3.4, 'yeri ayrıldı, bekliyor']] : []), [YANAN, 6.5, 'gösterdiğin ders'], [SOLUK, 2, 'şematik: yeri yaklaşık', 1]]) { const li = el('div', '', undefined, a); li.innerHTML = `<svg viewBox="0 0 30 8" aria-hidden="true"><path d="M1 4H29" stroke="${renk}" stroke-width="${w}" ${kesik ? 'stroke-dasharray="6 4"' : ''}/></svg>`; el('span', '', yazi, li); }
    this.fare(); this.boyutO = new ResizeObserver(() => this.boyut()); this.boyutO.observe(this.kap); this.git('robot', true); this.boya(); window.__harita = this;
  }
  boya() {
    for (const { k, par } of this.cizgi || []) { const y = this.yanan === k.ders, d = this.durum(k), ad = y ? 'yanan' : d !== 'sirada' ? d : this.yanan ? 'sonuk' : 'sirada', renk = y ? YANAN : d === 'bitti' ? k.r : d === 'bekler' ? BEKLER : d === 'hazir' ? HAZIR : SOLUK; for (const q of par) { q.l.material = this.malAl(ad, renk, q.kesik); q.l.renderOrder = y ? 9 : d === 'sirada' ? 5 : 7; } }
    this.iste();
  }
  /** Listeden gelen vurgu (ders no) */
  vurgula(no, kablo = null) { if (this.yanan === no && this.kablo === kablo) return; this.yanan = no; this.kablo = kablo; this.bilgiYaz(no ? { no, kablo } : null); this.boya(); }
  boyut() { const w = this.kap.clientWidth, h = this.kap.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.r.setSize(w, h, false); this.kam.aspect = w / h; this.kam.updateProjectionMatrix(); this.iste(); }
  git(ad, hemen) { const [, bak, boy, az, el2] = BAKIS[ad], u = { bak: V(bak), boy, az, el: el2 }; for (const [k, d] of Object.entries(this.dugme)) d.setAttribute('aria-pressed', k === ad); if (hemen || matchMedia('(prefers-reduced-motion: reduce)').matches) { this.g = u; this.iste(); return; } const a = { ...this.g, bak: this.g.bak.clone() }, t0 = performance.now(); u.az += Math.round((a.az - u.az) / (2 * Math.PI)) * 2 * Math.PI;
    this.ucus = () => { const t = Math.min(1, (performance.now() - t0) / 450), k = t * t * (3 - 2 * t); this.g = { bak: a.bak.clone().lerp(u.bak, k), boy: a.boy * (u.boy / a.boy) ** k, az: a.az + (u.az - a.az) * k, el: a.el + (u.el - a.el) * k }; if (t >= 1) this.ucus = null; }; this.iste(); }
  /** Bir sonraki karede bir kez çiz; uçuş sürüyorsa bitene dek */
  iste() { if (this.kare || this.kapali || !this.r) return; this.kare = requestAnimationFrame(() => { this.kare = 0; if (this.kapali || !this.g) return; this.ucus?.(); this.yerlestir(); this.r.render(this.s, this.kam); this.cizilen++; if (this.ucus) this.iste(); }); }
  yerlestir() { const g = this.g, dar = Math.min(1, this.kam.aspect * 1.55), u = g.boy / 2 / Math.tan(FOV * Math.PI / 360) / dar, c = Math.cos(g.el); this.kam.position.set(Math.sin(g.az) * c, Math.sin(g.el), Math.cos(g.az) * c).multiplyScalar(u).add(g.bak); this.kam.lookAt(g.bak); this.kam.updateMatrixWorld(); this.izd = null; }
  /** İmlece en yakın kablo (ekranda 11 piksel içinde). Aynı yerden geçenlerde açılabilen ders öne geçer */
  bul(x, y) {
    if (!this.g) return null; if (!this.izd) { const v = new THREE.Vector3(); this.yerlestir(); this.izd = this.cizgi.map(({ k, par }) => ({ k, par: par.map(({ nokta }) => nokta.map((n) => { v.copy(n).project(this.kam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; })) })); }
    let en = null, ed = 11; for (const { k, par } of this.izd) { const e = this.durum(k) === 'sirada' ? 2.5 : 0; for (const l of par) for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1], bx = l[i][0] - ax, by = l[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by || 1))), d = Math.hypot(ax + bx * t - x, ay + by * t - y) + e; if (d < ed) { ed = d; en = k; } } } return en;
  }
  fare() {
    const t = this.tuval; let bas = null; const yer = (e) => { const r = t.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const bak = (e) => { const k = this.bul(...yer(e)); t.classList.toggle('kablo', !!k && PLAN[k.ders - 1].hazir); this.is.yak(k?.ders ?? null); this.vurgula(k?.ders ?? null, k); return k; };
    t.addEventListener('pointerdown', (e) => { if (e.button) return; bas = { x: e.clientX, y: e.clientY, az: this.g.az, el: this.g.el }; this.ucus = null; t.setPointerCapture?.(e.pointerId); });
    t.addEventListener('pointermove', (e) => { if (!bas) { bak(e); return; } const dx = e.clientX - bas.x, dy = e.clientY - bas.y; if (!bas.surer && Math.hypot(dx, dy) < 5) return; bas.surer = true; t.classList.add('donuyor'); this.g.az = bas.az - dx * 0.008; this.g.el = Math.max(-0.2, Math.min(1.45, bas.el + dy * 0.006)); this.iste(); });
    const birak = (e) => { const b = bas; bas = null; t.classList.remove('donuyor'); if (b && !b.surer && e.type === 'pointerup') { const k = bak(e); if (k && PLAN[k.ders - 1].hazir) this.is.sec(k.ders); } }; t.addEventListener('pointerup', birak); t.addEventListener('pointercancel', birak);
    t.addEventListener('pointerleave', () => { if (!bas) { this.is.yak(null); this.vurgula(null); } });
    t.addEventListener('wheel', (e) => { if (!matchMedia('(min-width:1100px)').matches) return; /* dar pencerede tekerlek sayfayı kaydırır */ e.preventDefault(); this.ucus = null; this.g.boy = Math.max(160, Math.min(2200, this.g.boy * Math.exp(e.deltaY * 0.0011))); this.iste(); }, { passive: false });
  }
  /** Ders açılırken: bekleyen kare, bellek ve çizim bağlamı bırakılır */
  kapat() { this.kapali = true; clearTimeout(this.zaman); cancelAnimationFrame(this.kare); this.boyutO?.disconnect(); this.s?.traverse((o) => { o.geometry?.dispose(); if (o.material && !o.isLine2) o.material.dispose(); }); for (const m of Object.values(this.mal || {})) m.dispose(); this.r?.dispose(); this.r?.forceContextLoss(); if (window.__harita === this) delete window.__harita; }
}
