// Sahne: çizici, ışık, tezgâh, CAD bağlamı (katmanlar) ve "robotun neresindeyiz" küçük görünümü.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { M, mal, kutu, doku } from './yardim.js';
import { kartYap, KART_AD } from './modeller/kartlar.js';

export const TEZGAH_Y = -105;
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
/** Sayfadaki CAD verisi bir kez okunur, bir kez açılır: robot haritası ile ders sahnesi aynı diziyi kullanır */
let _cad; export const cadOku = () => (_cad ||= JSON.parse(document.getElementById('cad').textContent));
export const cadCoz = (c) => (c.acik ||= Promise.all([coz(c.pos, Int16Array), coz(c.nor, Int8Array), coz(c.idx, Uint16Array)]));

export class Sahne {
  constructor(kap) {
    const yz = this.yazilim = yazilimMi(), r = this.r = new THREE.WebGLRenderer({ antialias: !yz, powerPreference: 'high-performance' }); r.setPixelRatio(yz ? 0.5 : Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = !yz; r.shadowMap.autoUpdate = false; this.cizilen = 0; r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.0; r.autoClear = false; kap.appendChild(r.domElement); this.tuval = r.domElement;
    const s = this.s = new THREE.Scene(); s.background = new THREE.Color('#dfe3e4'); s.fog = new THREE.Fog('#dfe3e4', 1100, 2600);
    this.kam = new THREE.PerspectiveCamera(34, 1, 2, 4000); s.add(this.kam);
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; s.environmentIntensity = 0.62; pm.dispose();
    const g = this.gunes = new THREE.DirectionalLight('#fff4e4', 2.5); g.castShadow = true; g.shadow.mapSize.set(2048, 2048); g.shadow.bias = -0.0004; g.shadow.normalBias = 0.25; g.shadow.radius = 5; s.add(g, g.target);
    const d = new THREE.DirectionalLight('#dfeaff', 0.55); d.position.set(-400, 300, -200); s.add(d);
    this.el = new THREE.DirectionalLight('#ffffff', 0.5); this.kam.add(this.el); this.el.position.set(60, 60, 0); this.kam.add(this.el.target); this.el.target.position.set(0, 0, -100);
    this.katman = {}; this.parcalar = []; this.tezgahKur(); addEventListener('resize', () => this.boyut()); this.boyut();
  }
  boyut() { this.sonImza = null; const w = this.w = innerWidth, h = this.h = innerHeight; this.r.setSize(w, h); this.kam.aspect = w / h; this.kam.setViewOffset(w, h, 0, h * 0.055 + (this.kay || 0), w, h); this.kam.updateProjectionMatrix(); }
  /** Alttaki kart büyüyünce sahne yukarı kayar: iş kartın arkasında kalmasın */
  kaydir(px, dt, zoom = 1) { const f = 1 - Math.exp(-dt * 8), k = (this.kay || 0) + (px - (this.kay || 0)) * f, z = this.kam.zoom + (zoom - this.kam.zoom) * f; if (Math.abs(k - (this.kay || 0)) < 0.2 && Math.abs(z - this.kam.zoom) < 0.0005) return; this.kay = k; this.kam.zoom = z; this.kam.setViewOffset(this.w, this.h, 0, this.h * 0.055 + k, this.w, this.h); }
  tezgahKur() {
    const y = TEZGAH_Y, ah = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.62, map: doku(256, 256, (c) => {
      c.fillStyle = '#c9b799'; c.fillRect(0, 0, 256, 256); let q = 7; const rn = () => (q = (q * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 420; i++) { c.strokeStyle = `rgba(${rn() > 0.5 ? '140,112,76' : '226,210,182'},${0.03 + rn() * 0.05})`; c.lineWidth = 0.4 + rn() * 1.6; const z = rn() * 256, a = rn() * 6; c.beginPath(); c.moveTo(0, z); c.bezierCurveTo(80, z + a, 170, z - a, 256, z); c.stroke(); }
      c.fillStyle = 'rgba(90,60,30,.35)'; for (const z of [0, 128]) c.fillRect(0, z, 256, 0.7); }, 6) }); ah.map.wrapS = ah.map.wrapT = THREE.RepeatWrapping; ah.map.repeat.set(7, 7);
    const t = kutu(1900, 40, 1900, ah, 0, y - 20, 200); t.castShadow = false; this.s.add(t);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.85, map: doku(560, 320, (c) => { c.fillStyle = '#5f7f86'; c.fillRect(0, 0, 560, 320); c.strokeStyle = 'rgba(255,255,255,.13)'; for (let i = 0; i <= 56; i++) { c.lineWidth = i % 5 ? 0.35 : 0.9; c.beginPath(); c.moveTo(i * 10, 0); c.lineTo(i * 10, 320); c.stroke(); } for (let i = 0; i <= 32; i++) { c.lineWidth = i % 5 ? 0.35 : 0.9; c.beginPath(); c.moveTo(0, i * 10); c.lineTo(560, i * 10); c.stroke(); } }, 4) });
    const m = kutu(560, 2, 320, [mal('#4d6a70'), mal('#4d6a70'), mat, mat, mal('#4d6a70'), mal('#4d6a70')], 0, y + 1, 520); m.castShadow = false; this.s.add(m);
    this.takoz = new THREE.Group(); for (const z of [-234, 234]) for (const x of [0]) { const k = kutu(150, 91.5 - y, 30, mal('#d8b27a', { roughness: 0.75 }), x, (91.5 + y) / 2, z, 3); this.takoz.add(k); } this.s.add(this.takoz);
  }
  /** haric: bu derste kendi modeliyle gösterilen CAD parçaları (ad deseni) */
  async cadKur(c, haric) {
    if (haric) c.parcalar = c.parcalar.filter((q) => q.k === 'mini' || !haric.test(q.ad));
    const [P, Nn, I] = await cadCoz(c);
    const top = {}; for (const q of c.parcalar) if (q.k !== 'katOn' || !KART_AD.test(q.ad)) ((top[q.k] ||= {})[q.r] ||= []).push(q);
    for (const [k, renkler] of Object.entries(top)) {
      const g = new THREE.Group(), mini = k === 'mini', olcek = mini ? c.olcekMini : c.olcek, u = { solgun: { value: 0 }, gor: { value: 1 } };
      for (const [r, l] of Object.entries(renkler)) {
        const nv = l.reduce((a, q) => a + q.nv, 0), ni = l.reduce((a, q) => a + q.ni, 0), p = new Float32Array(nv * 3), n = new Int8Array(nv * 4), ix = new Uint32Array(ni); let v = 0, i = 0;
        for (const q of l) { for (let a = 0; a < q.nv * 3; a++) p[v * 3 + a] = P[q.v0 * 3 + a] * olcek; n.set(Nn.subarray(q.v0 * 4, (q.v0 + q.nv) * 4), v * 4); for (let a = 0; a < q.ni; a++) ix[i + a] = I[q.i0 + a] + v; v += q.nv; i += q.ni; }
        const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(p, 3)); ge.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); ge.setIndex(new THREE.BufferAttribute(ix, 1));
        const [renk, me, ro] = RENK[r] || RENK.gri, m = mini ? new THREE.MeshStandardMaterial({ color: r === 'kabuk' ? '#f2f1ec' : renk, roughness: 0.7, metalness: 0, flatShading: true }) : yama(new THREE.MeshStandardMaterial({ color: renk, metalness: me, roughness: ro }), u);
        const a = new THREE.Mesh(ge, m); a.castShadow = a.receiveShadow = !mini; g.add(a);
      }
      if (mini) this.miniKur(g); else { this.katman[k] = { grup: g, u, hS: 0, hG: 1 }; this.s.add(g); }
    }
    for (const q of c.parcalar) if (q.k === 'katOn' && KART_AD.test(q.ad)) { const g = kartYap(q.ad), b = q.bb, u = this.katman.katOn.u, es = new Map(); g.position.set((b[0] + b[3]) / 2, b[1], (b[2] + b[5]) / 2); g.traverse((a) => { if (!a.isMesh) return; if (!es.has(a.material)) es.set(a.material, yama(a.material.clone(), u)); a.material = es.get(a.material); }); this.katman.katOn.grup.add(g); }   // CAD'deki düz bloğun yerine ayrıntılı kart
    this.yer = c.yer; this.P = P; this.I = I; this.olcek = c.olcek; this.parcalar = c.parcalar.filter((q) => q.k !== 'mini'); c.pos = c.nor = c.idx = null;
  }
  miniKur(g) {
    const s = this.mini = new THREE.Scene(); s.background = new THREE.Color('#e9edee'); s.add(g, new THREE.HemisphereLight('#ffffff', '#9aa3a8', 2.1)); const d = new THREE.DirectionalLight('#fff', 1.8); d.position.set(300, 900, 700); s.add(d);
    const k = new THREE.Box3().setFromObject(g), b = k.getSize(new THREE.Vector3()), o = k.getCenter(new THREE.Vector3()); this.miniKam = new THREE.PerspectiveCamera(24, 1, 10, 9000); this.miniO = o; this.miniB = b.y;
    this.nokta = new THREE.Mesh(new THREE.SphereGeometry(44, 20, 14), new THREE.MeshBasicMaterial({ color: '#e4572e', depthTest: false, transparent: true, opacity: 0.92 })); this.nokta.renderOrder = 5;
    s.add(this.nokta);
  }
  /** Işığın gölge kutusu ilgi noktasını izler: küçük alan, keskin gölge */
  isikla(hedef, uzaklik) { const g = this.gunes, b = Math.max(120, uzaklik * 0.85); g.target.position.copy(hedef); g.position.copy(hedef).add(_i.set(260, 620, 330)); const c = g.shadow.camera; if (Math.abs(c.right - b) > 4) { c.left = c.bottom = -b; c.right = c.top = b; c.near = 60; c.far = 1500; c.updateProjectionMatrix(); } }
  /** Bağlam parçalarında ışın: kutu, sonra üçgen */
  parcaBul(ray) {
    let en = 1e9, bul = null; const o = ray.origin, d = ray.direction;
    for (const q of this.parcalar) { const k = this.katman[q.k]; if (k.hG < 0.5) continue; const b = q.bb; let t0 = 0, t1 = en; const dy = k.grup.position.y;
      for (let c = 0; c < 3; c++) { const oc = o.getComponent(c) - (c === 1 ? dy : 0), iv = 1 / d.getComponent(c); let a = (b[c] - oc) * iv, e = (b[c + 3] - oc) * iv; if (a > e) [a, e] = [e, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, e); if (t0 > t1) break; } if (t0 > t1) continue;
      const P = this.P, I = this.I, s = this.olcek; for (let i = q.i0; i < q.i0 + q.ni; i += 3) { [_a, _b, _c].forEach((v, j) => { const a = (q.v0 + I[i + j]) * 3; v.set(P[a] * s, P[a + 1] * s + dy, P[a + 2] * s); }); if (ray.intersectTriangle(_a, _b, _c, false, _h)) { const t = _h.distanceTo(o); if (t < en) { en = t; bul = q; } } } }
    return bul && { parca: bul, uzaklik: en };
  }
  guncelle(dt) { const f = 1 - Math.exp(-dt * 6); for (const k of Object.values(this.katman)) { const u = k.u; u.solgun.value += (k.hS - u.solgun.value) * f; u.gor.value += (k.hG - u.gor.value) * f; if (Math.abs(k.hG - u.gor.value) < 0.01) u.gor.value = k.hG; k.grup.visible = u.gor.value > 0.02; } }
  /** Sahnenin özeti: [nesneler, kamera ve küçük görünümler]. Özet değişmediyse kare yeniden çizilmez; yalnız kamera döndüyse gölge yeniden hesaplanmaz. */
  imza(mini, bak, kose) {
    let h = 17; const n = (v) => { h = Math.imul(h ^ Math.round(v * 8192), 16777619) ^ (h >>> 15); }, dizi = (e) => { for (let i = 0; i < e.length; i++) n(e[i]); };
    this.s.updateMatrixWorld();
    this.s.traverseVisible((a) => {
      if (a === this.kam || a.parent === this.kam) return; n(a.id); dizi(a.matrixWorld.elements); if (a.isLight) { n(a.intensity); return; } if (a.instanceMatrix) n(a.instanceMatrix.version);
      const g = a.geometry; if (!g) return; n(g.id); for (const k in g.attributes) n(g.attributes[k].version || 0); if (g.index) n(g.index.version); n(g.drawRange.count === Infinity ? -1 : g.drawRange.count);
      for (const m of Array.isArray(a.material) ? a.material : [a.material]) { n(m.id); n(m.version); n(m.opacity); n(m.roughness || 0); n(m.emissiveIntensity || 0); if (m.color) { n(m.color.r); n(m.color.g); n(m.color.b); } if (m.emissive) { n(m.emissive.r); n(m.emissive.g); n(m.emissive.b); } if (m.map) n(m.map.version); if (m.emissiveMap) n(m.emissiveMap.version); const u = UNI.get(m); if (u) { n(u.solgun.value); n(u.gor.value); } }
    });
    const nesne = h; h = 23; dizi(this.kam.matrixWorld.elements); dizi(this.kam.projectionMatrix.elements); if (mini) dizi(mini); dizi([bak.x, bak.y, bak.z]); if (kose) { dizi(kose.kutu); dizi([kose.konum.x, kose.konum.y, kose.konum.z, kose.bak.x, kose.bak.y, kose.bak.z]); } else n(-7); return [nesne, h];
  }
  /** Kareyi çizer; hiçbir şey değişmediyse ekrandaki kare kalır (yarım saniyede bir yine de tazelenir). Çizdiyse true. */
  ciz(mini, t, bak, kose) {
    const [im, ik] = this.imza(mini, bak, kose), simdi = performance.now(), e = this.sonImza; if (e && e[0] === im && e[1] === ik && simdi - e[2] < 500) return false;
    if (!e || e[0] !== im) this.r.shadowMap.needsUpdate = true; this.sonImza = [im, ik, simdi]; this.cizilen++;
    const r = this.r; r.setScissorTest(false); r.setViewport(0, 0, this.w, this.h); r.clear(); r.render(this.s, this.kam);
    if (mini && this.mini) { const [x, y, w, h] = mini, k = this.miniKam; k.aspect = w / h; const b = this.miniB; k.position.copy(this.miniO).add(_i.set(b * 0.95, b * 0.45, b * 2.35)); k.lookAt(this.miniO); k.updateProjectionMatrix();
      this.nokta.position.copy(bak); k.updateMatrixWorld(); _i.copy(bak).project(k); this.miniNokta = [(_i.x + 1) / 2 * w, (1 - _i.y) / 2 * h];   // atan halka sayfada (CSS): her karede 3B çizim istemez
      r.setScissorTest(true); r.setScissor(x, this.h - y - h, w, h); r.setViewport(x, this.h - y - h, w, h); r.clearDepth(); const tm = r.toneMapping; r.render(this.mini, k); r.toneMapping = tm; r.setScissorTest(false); }
    if (kose) {                                       // köşe görünümü: aynı sahne, siyah ucun durduğu yere bakan ikinci kamera; orada gizli olan kat yalnız bu çizimde açılır
      const [x, y, w, h] = kose.kutu, k = this.koseKam ||= new THREE.PerspectiveCamera(30, 1, 2, 1500), eski = kose.goster.map((p) => [p, p.u.gor.value, p.u.solgun.value, p.grup.visible]); for (const [p] of eski) { p.u.gor.value = 1; p.u.solgun.value = 0; p.grup.visible = true; } const sak = (kose.sakla || []).filter((g) => g.visible); for (const g of sak) g.visible = false;
      k.aspect = w / h; k.position.copy(kose.konum); k.lookAt(kose.bak); k.updateProjectionMatrix(); r.setScissorTest(true); r.setScissor(x, this.h - y - h, w, h); r.setViewport(x, this.h - y - h, w, h); r.clear(); r.render(this.s, k); r.setScissorTest(false); for (const g of sak) g.visible = true; for (const [p, a, b, c] of eski) { p.u.gor.value = a; p.u.solgun.value = b; p.grup.visible = c; } }
    return true;
  }
}
const _i = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _h = new THREE.Vector3();
