// Kaynak: kablaj3d/src/sahne.js (22.12.2026 kopyası). Değişiklik: tepsi ve takozlar, iki duruşlu küçük görünüm, kart yok, CAD katmanları robot grubuna eklenir (dunya.js).
// Sahne: çizici, ışık, tezgâh, CAD bağlamı (katmanlar) ve "robotun neresindeyiz" küçük görünümü.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mal, kutu, doku } from './yardim.js';

export const TEZGAH_Y = -185, TEPSI = { x: 176, y: 64, z: 118, en: 372, boy: 196 };
const RENK = { alu: ['#c3c8cd', 0.85, 0.42], alu2: ['#ccd1d5', 0.75, 0.46], celik: ['#aeb4ba', 0.95, 0.34], celik2: ['#99a0a6', 0.9, 0.4], siyah: ['#2b2d30', 0.3, 0.5], petg: ['#e9e4d8', 0, 0.55], petg2: ['#d8d2c4', 0, 0.55], pirinc: ['#cfae62', 0.9, 0.35], gri: ['#8c9298', 0.1, 0.55],
  kabuk: ['#f0ede6', 0, 0.5], pcb: ['#1f6b45', 0.05, 0.5], ahsap: ['#d9b98a', 0, 0.68], motor: ['#b5b8b8', 0.9, 0.35], lastik: ['#26272a', 0, 0.85], aku: ['#2b4a7d', 0, 0.45], pcb_k: ['#1b5fa8', 0.05, 0.45], naylon: ['#efede4', 0, 0.5], pcb_m: ['#1f4f9c', 0.05, 0.48], pcb_y: ['#2f7d4f', 0.05, 0.5], koyu: ['#303338', 0, 0.55], kirmizi: ['#b7272d', 0, 0.5] };

const UNI = new WeakMap();                             // malzeme → solgunluk/görünürlük değişkenleri (değişti mi diye bakmak için)
/** Çizici gerçekten ekran kartı mı? Tarayıcıda grafik hızlandırma kapalıysa her pikseli işlemci boyar (ölçüm: 144 yerine 1 kare/sn). */
function yazilimMi() { try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; const e = g.getExtension('WEBGL_debug_renderer_info'), ad = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); return /swiftshader|basic render|llvmpipe|softpipe|software/i.test(ad); } catch { return false; } }
/** Malzemeye solgunluk ve görünürlük (titrek nokta ile, sıralama derdi yok) ekler. */
export function yama(m, u) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uSolgun = u.solgun; s.uniforms.uGor = u.gor;
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uSolgun; uniform float uGor;\nfloat titre(vec2 p){ return fract(52.9829189*fract(dot(floor(p),vec2(0.06711056,0.00583715)))); }\nvoid main() {\n if (uGor < 0.995 && titre(gl_FragCoord.xy) > uGor) discard;')
      .replace('#include <opaque_fragment>', 'outgoingLight = mix(outgoingLight, vec3(dot(outgoingLight, vec3(.3,.59,.11)))*.35 + vec3(.50,.51,.52), uSolgun*.72);\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'yama'; UNI.set(m, u); return m;
}
async function coz(b64, T) { const b = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); return new T(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); }

export class Sahne {
  /** o.kur(sahne): bölümün kendi tezgâhı; verilmezse 3. bölümün tepsisi ve takozları */
  constructor(kap, o = {}) {
    const yz = this.yazilim = yazilimMi(), r = this.r = new THREE.WebGLRenderer({ antialias: !yz, powerPreference: 'high-performance' }); r.setPixelRatio(yz ? 0.5 : Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = !yz; r.shadowMap.autoUpdate = false; this.cizilen = 0; r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.0; r.autoClear = false; kap.appendChild(r.domElement); this.tuval = r.domElement;
    const s = this.s = new THREE.Scene(); s.background = new THREE.Color('#dfe3e4'); s.fog = new THREE.Fog('#dfe3e4', 1500, 3800);
    this.kam = new THREE.PerspectiveCamera(34, 1, 2, 6000); s.add(this.kam);
    const cevre = () => { const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; s.environmentIntensity = 0.62; pm.dispose(); }; cevre();
    r.domElement.addEventListener('webglcontextrestored', () => { cevre(); r.shadowMap.needsUpdate = true; this.sonImza = null; }); /* ekran kartı bağlamı düşüp geri gelince ışık haritası kaybolur, sahne karanlık kalıyordu */
    const g = this.gunes = new THREE.DirectionalLight('#fff4e4', 2.5); g.castShadow = true; g.shadow.mapSize.set(2048, 2048); g.shadow.bias = -0.0004; g.shadow.normalBias = 0.25; g.shadow.radius = 5; s.add(g, g.target);
    const d = new THREE.DirectionalLight('#dfeaff', 0.55); d.position.set(-400, 300, -200); s.add(d);
    this.el = new THREE.DirectionalLight('#ffffff', 0.5); this.kam.add(this.el); this.el.position.set(60, 60, 0); this.kam.add(this.el.target); this.el.target.position.set(0, 0, -100);
    this.katman = {}; this.parcalar = []; this.tezgahKur(o.tezgahY ?? TEZGAH_Y, o.kur); addEventListener('resize', () => this.boyut()); this.boyut();
  }
  boyut() { this.sonImza = null; const w = this.w = innerWidth, h = this.h = innerHeight; this.r.setSize(w, h); this.kam.aspect = w / h; this.kam.setViewOffset(w, h, 0, h * 0.055 + (this.kay || 0), w, h); this.kam.updateProjectionMatrix(); }
  /** Alttaki kart büyüyünce sahne yukarı kayar: iş kartın arkasında kalmasın */
  kaydir(px, dt, zoom = 1) { const f = 1 - Math.exp(-dt * 8), k = (this.kay || 0) + (px - (this.kay || 0)) * f, z = this.kam.zoom + (zoom - this.kam.zoom) * f; if (Math.abs(k - (this.kay || 0)) < 0.2 && Math.abs(z - this.kam.zoom) < 0.0005) return; this.kay = k; this.kam.zoom = z; this.kam.setViewOffset(this.w, this.h, 0, this.h * 0.055 + k, this.w, this.h); }
  tezgahKur(y, kur) {
    const ah = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.62, map: doku(256, 256, (c) => {
      c.fillStyle = '#c9b799'; c.fillRect(0, 0, 256, 256); let q = 7; const rn = () => (q = (q * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 420; i++) { c.strokeStyle = `rgba(${rn() > 0.5 ? '140,112,76' : '226,210,182'},${0.03 + rn() * 0.05})`; c.lineWidth = 0.4 + rn() * 1.6; const z = rn() * 256, a = rn() * 6; c.beginPath(); c.moveTo(0, z); c.bezierCurveTo(80, z + a, 170, z - a, 256, z); c.stroke(); }
      c.fillStyle = 'rgba(90,60,30,.35)'; for (const z of [0, 128]) c.fillRect(0, z, 256, 0.7); }, 6) }); ah.map.wrapS = ah.map.wrapT = THREE.RepeatWrapping; ah.map.repeat.set(11, 11);
    const t = kutu(3000, 40, 3000, ah, 0, y - 20, -200); t.castShadow = false; this.s.add(t); if (kur) return kur(this);
    const T = TEPSI, mat = new THREE.MeshStandardMaterial({ roughness: 0.85, map: doku(T.en, T.boy, (c) => { c.fillStyle = '#5f7f86'; c.fillRect(0, 0, T.en, T.boy); c.strokeStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i <= T.en / 10; i++) { c.lineWidth = i % 5 ? 0.3 : 0.8; c.beginPath(); c.moveTo(i * 10, 0); c.lineTo(i * 10, T.boy); c.stroke(); } for (let i = 0; i <= T.boy / 10; i++) { c.lineWidth = i % 5 ? 0.3 : 0.8; c.beginPath(); c.moveTo(0, i * 10); c.lineTo(T.en, i * 10); c.stroke(); } }, 5) });
    const g = this.tepsi = new THREE.Group(), ks = mal('#4d6a70'), ag2 = mal('#c9a878', { roughness: 0.7 }); g.add(kutu(T.en, 2, T.boy, [ks, ks, mat, ks, ks, ks], T.x, T.y - 1, T.z), kutu(T.en + 14, 12, T.boy + 14, ag2, T.x, T.y - 8, T.z, 3)); for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(kutu(16, T.y - 14 - y, 16, ag2, T.x + x * (T.en / 2 - 8), (T.y - 14 + y) / 2, T.z + z * (T.boy / 2 - 8), 2)); this.s.add(g);
    this.takoz = new THREE.Group(); const tk = mal('#d8b27a', { roughness: 0.75 }); for (const x of [-380, -20]) this.takoz.add(kutu(46, -135 - y, 60, tk, x, (-135 + y) / 2, -24, 3)); this.takoz.add(kutu(80, -100 - y, 60, tk, -185, (-100 + y) / 2, -1190, 3)); this.s.add(this.takoz);
  }
  /** katmanlar: yalnız bu katmanlar kurulur (verilmezse hepsi) */
  async cadKur(c, katmanlar) {
    const [P, Nn, I] = await Promise.all([coz(c.pos, Int16Array), coz(c.nor, Int8Array), coz(c.idx, Uint16Array)]);
    const top = {}; for (const q of c.parcalar) ((top[q.k] ||= {})[q.r] ||= []).push(q);
    for (const [k, renkler] of Object.entries(top)) { if (katmanlar && !katmanlar.includes(k)) continue;
      const g = new THREE.Group(), mini = k === 'mini', olcek = mini || k === 'uzak' ? c.olcekMini : c.olcek, u = { solgun: { value: 0 }, gor: { value: 1 } };
      for (const [r, l] of Object.entries(renkler)) {
        const nv = l.reduce((a, q) => a + q.nv, 0), ni = l.reduce((a, q) => a + q.ni, 0), p = new Float32Array(nv * 3), n = new Int8Array(nv * 4), ix = new Uint32Array(ni); let v = 0, i = 0;
        for (const q of l) { for (let a = 0; a < q.nv * 3; a++) p[v * 3 + a] = P[q.v0 * 3 + a] * olcek; n.set(Nn.subarray(q.v0 * 4, (q.v0 + q.nv) * 4), v * 4); for (let a = 0; a < q.ni; a++) ix[i + a] = I[q.i0 + a] + v; v += q.nv; i += q.ni; }
        const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(p, 3)); ge.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); ge.setIndex(new THREE.BufferAttribute(ix, 1));
        const [renk, me, ro] = RENK[r] || RENK.gri, m = mini ? new THREE.MeshStandardMaterial({ color: r === 'kabuk' ? '#f2f1ec' : renk, roughness: 0.7, metalness: 0, flatShading: true }) : yama(new THREE.MeshStandardMaterial({ color: renk, metalness: me, roughness: ro }), u);
        const a = new THREE.Mesh(ge, m); a.castShadow = a.receiveShadow = !mini; a.name = k; g.add(a);
      }
      if (mini) this.miniKur(g); else { this.katman[k] = { grup: g, u, hS: 0, hG: 1 }; }
    }
  }
  /** Küçük görünüm: üstte ayakta (hep aynı yerden), altta robotun şu anki duruşu (ana kameranın baktığı yönden) */
  miniKur(g) {
    const s = this.mini = new THREE.Scene(); s.background = new THREE.Color('#e9edee'); s.add(new THREE.HemisphereLight('#ffffff', '#9aa3a8', 2.1)); const d = new THREE.DirectionalLight('#fff', 1.8); d.position.set(300, 900, 700); s.add(d);
    const k = new THREE.Box3().setFromObject(g), b = k.getSize(new THREE.Vector3()), o = k.getCenter(new THREE.Vector3()); this.miniKam = new THREE.PerspectiveCamera(22, 1, 10, 12000); this.miniB = b.y; this.miniG = new THREE.Group(); g.position.copy(o).negate(); this.miniG.add(g); s.add(this.miniG); this.miniO = o;
    this.nokta = new THREE.Mesh(new THREE.SphereGeometry(58, 20, 14), new THREE.MeshBasicMaterial({ color: '#e4572e', depthTest: false, transparent: true, opacity: 0.92 })); this.nokta.renderOrder = 5; this.miniG.add(this.nokta);
  }
  miniCiz(kutu, dur) {                                  // kutu: [x, y, w, h], dur: { don: Quaternion, yon: Vector3 (kameranın durduğu yön), ust }
    const r = this.r, [x, y, w, h] = kutu, k = this.miniKam; k.aspect = w / h; this.miniG.quaternion.copy(dur.don); this.miniG.updateMatrixWorld(true); k.position.copy(dur.yon).setLength(this.miniB * (dur.uzak || 2.9)); k.lookAt(0, 0, 0); k.updateProjectionMatrix(); k.updateMatrixWorld(); this.nokta.position.copy(dur.nokta).sub(this.miniO);
    r.setScissorTest(true); r.setScissor(x, this.h - y - h, w, h); r.setViewport(x, this.h - y - h, w, h); r.clear(); r.render(this.mini, k); r.setScissorTest(false);
    const pr = (p) => { _i.copy(p).sub(this.miniO).applyMatrix4(this.miniG.matrixWorld).project(k); return [x + (_i.x + 1) / 2 * w, y + (1 - _i.y) / 2 * h]; }; return dur.yazilar.map(([a, p]) => [a, ...pr(p)]);
  }
  /** Işığın gölge kutusu ilgi noktasını izler: küçük alan, keskin gölge */
  isikla(hedef, uzaklik) { const g = this.gunes, b = Math.max(120, uzaklik * 0.85); g.target.position.copy(hedef); g.position.copy(hedef).add(_i.set(-240, 640, 380)); const c = g.shadow.camera; if (Math.abs(c.right - b) > 4) { c.left = c.bottom = -b; c.right = c.top = b; c.near = 60; c.far = 1500; c.updateProjectionMatrix(); } }
  guncelle(dt) { const f = 1 - Math.exp(-dt * 6); for (const k of Object.values(this.katman)) { const u = k.u; u.solgun.value += (k.hS - u.solgun.value) * f; u.gor.value += (k.hG - u.gor.value) * f; if (Math.abs(k.hG - u.gor.value) < 0.01) u.gor.value = k.hG; k.grup.visible = u.gor.value > 0.02; } }
  /** Sahnenin özeti: [nesneler, kamera ve küçük görünümler]. Özet değişmediyse kare yeniden çizilmez; yalnız kamera döndüyse gölge yeniden hesaplanmaz. */
  imza(mini, kose) {
    let h = 17; const n = (v) => { h = Math.imul(h ^ Math.round(v * 8192), 16777619) ^ (h >>> 15); }, dizi = (e) => { for (let i = 0; i < e.length; i++) n(e[i]); };
    this.s.updateMatrixWorld();
    this.s.traverseVisible((a) => {
      if (a === this.kam || a.parent === this.kam) return; n(a.id); dizi(a.matrixWorld.elements); if (a.isLight) { n(a.intensity); return; } if (a.instanceMatrix) n(a.instanceMatrix.version);
      const g = a.geometry; if (!g) return; n(g.id); for (const k in g.attributes) n(g.attributes[k].version || 0); if (g.index) n(g.index.version); n(g.drawRange.count === Infinity ? -1 : g.drawRange.count);
      for (const m of Array.isArray(a.material) ? a.material : [a.material]) { n(m.id); n(m.version); n(m.opacity); n(m.roughness || 0); n(m.emissiveIntensity || 0); if (m.color) { n(m.color.r); n(m.color.g); n(m.color.b); } if (m.emissive) { n(m.emissive.r); n(m.emissive.g); n(m.emissive.b); } if (m.map) n(m.map.version); if (m.emissiveMap) n(m.emissiveMap.version); const u = UNI.get(m); if (u) { n(u.solgun.value); n(u.gor.value); } }
    });
    const nesne = h; h = 23; dizi(this.kam.matrixWorld.elements); dizi(this.kam.projectionMatrix.elements); if (mini) for (const m of mini) { dizi(m.kutu); dizi([m.dur.don.x, m.dur.don.y, m.dur.don.z, m.dur.yon.x, m.dur.yon.y, m.dur.yon.z]); } if (kose) { dizi(kose.kutu); dizi([kose.konum.x, kose.konum.y, kose.konum.z, kose.bak.x, kose.bak.y, kose.bak.z]); } else n(-7); return [nesne, h];
  }
  /** Kareyi çizer; hiçbir şey değişmediyse ekrandaki kare kalır (yarım saniyede bir yine de tazelenir). Çizdiyse true. */
  ciz(mini, kose) {
    const [im, ik] = this.imza(mini, kose), simdi = performance.now(), e = this.sonImza; if (e && e[0] === im && e[1] === ik && simdi - e[2] < 500) return false;
    if (!e || e[0] !== im) this.r.shadowMap.needsUpdate = true; this.sonImza = [im, ik, simdi]; this.cizilen++;
    const r = this.r; r.setScissorTest(false); r.setViewport(0, 0, this.w, this.h); r.clear(); r.render(this.s, this.kam);
    if (mini && this.mini) { const tm = r.toneMapping; this.miniYazi = mini.map((m) => this.miniCiz(m.kutu, m.dur)); r.toneMapping = tm; }
    if (kose) {                                       // köşe görünümü: aynı sahne, siyah ucun durduğu yere bakan ikinci kamera; orada gizli olan kat yalnız bu çizimde açılır
      const [x, y, w, h] = kose.kutu, k = this.koseKam ||= new THREE.PerspectiveCamera(30, 1, 2, 1500), eski = kose.goster.map((p) => [p, p.u.gor.value, p.u.solgun.value, p.grup.visible]); for (const [p] of eski) { p.u.gor.value = 1; p.u.solgun.value = 0; p.grup.visible = true; } const sak = (kose.sakla || []).filter((g) => g.visible); for (const g of sak) g.visible = false;
      k.aspect = w / h; k.far = kose.uzak || 1500; k.position.copy(kose.konum); k.lookAt(kose.bak); k.updateProjectionMatrix(); r.setScissorTest(true); r.setScissor(x, this.h - y - h, w, h); r.setViewport(x, this.h - y - h, w, h); const sis = this.s.fog; if (kose.uzak) this.s.fog = null; r.clear(); r.render(this.s, k); this.s.fog = sis; r.setScissorTest(false); for (const g of sak) g.visible = true; for (const [p, a, b, c] of eski) { p.u.gor.value = a; p.u.solgun.value = b; p.grup.visible = c; } }
    return true;
  }
}
const _i = new THREE.Vector3();
