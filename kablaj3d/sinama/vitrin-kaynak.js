// Model vitrini: her parça tek başına döner; sürükle çevir, tekerlek yakınlaş. window.__vitrin sınama için.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MODELLER } from '../src/modeller/dizin.js';

const G = [
  ['bts7960'], ['jgb37'], ['motor-fisi', { telBoy: 60 }], ['motor + fiş', null, () => { const a = MODELLER.jgb37.yap(), b = MODELLER['motor-fisi'].yap(null, null, { telBoy: 60 }); b.grup.position.copy(a.uclar.soket.konum).sub(b.uclar.agiz.konum); a.grup.add(b.grup); return a; }, 'jgb37'],
  ['esp32'], ['esp32-tasiyici'],
  ['xt60 çifti', null, () => { const g = new THREE.Group(), a = MODELLER.xt60.yap(null, null, { cins: 'erkek', tel: 14 }), b = MODELLER.xt60.yap(null, null, { cins: 'disi', tel: 14 }); a.grup.position.z = 16; b.grup.rotation.y = Math.PI; b.grup.position.z = -12; g.add(a.grup, b.grup); return { grup: g }; }, 'xt60'],
  ['xt60 kapaksız', null, () => { const g = new THREE.Group(), a = MODELLER.xt60.yap(null, null, { cins: 'erkek', tel: 0, kapak: false }), b = MODELLER.xt60.yap(null, null, { cins: 'disi', tel: 0, kapak: false }); a.grup.position.x = -12; b.grup.position.x = 12; g.add(a.grup, b.grup); return { grup: g }; }, 'xt60'],
  ['jumper-ucu', { renk: 'sari', tel: 14 }], ['jumper + 1 kΩ', null, () => MODELLER['jumper-ucu'].yap(null, null, { renk: 'sari', direnc: true, tel: 10 }), 'jumper-ucu'],
  ['tel-ucu', { renk: 'kirmizi' }], ['ek aşamaları', null, () => { const g = new THREE.Group(); [{ durum: 'sarili' }, {}, { makaron: 'bol' }, { makaron: 'dar' }].forEach((o, i) => { const e = MODELLER.ek.yap(null, null, { renk1: 'yesil', renk2: 'mavi', makaronRenk: 'yesil', ...o }); e.grup.position.x = (i - 1.5) * 7; g.add(e.grup); }); return { grup: g }; }, 'ek'],
  ['soyucu'], ['tornavida'], ['havya'], ['isitabancasi', { olcek: 1, ara: 0 }], ['multimetre'], ['prob'],
];
const tu = document.getElementById('tuval'), R = new THREE.WebGLRenderer({ canvas: tu, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(Math.min(2, devicePixelRatio)); R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
const S = new THREE.Scene(); S.background = new THREE.Color('#dfe3e6'); const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; S.environmentIntensity = 0.68;
const K = new THREE.PerspectiveCamera(32, 1, 0.5, 4000), O = new OrbitControls(K, tu); O.enableDamping = false;
const L = new THREE.DirectionalLight('#fff6e8', 1.5), L2 = new THREE.DirectionalLight('#dfe9ff', 0.5); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); L.shadow.radius = 3; S.add(L, L.target, L2);
let su = null, son = '', don = !matchMedia('(prefers-reduced-motion: reduce)').matches, kirli = true; const say = {}; O.addEventListener('change', () => { kirli = true; }); O.addEventListener('start', () => { don = false; });
const boyut = () => { R.setSize(innerWidth, innerHeight, false); K.aspect = innerWidth / innerHeight; K.updateProjectionMatrix(); kirli = true; }; addEventListener('resize', boyut); boyut();
function kur(i) { const [ad, o, f] = G[i]; return f ? f() : MODELLER[ad].yap(null, null, o || {}); }
function isik(c, r) { L.position.set(c.x + r * 1.3, c.y + r * 2.4, c.z + r * 1.6); L.target.position.copy(c); L2.position.set(c.x - r * 2, c.y + r, c.z - r * 2); const s = L.shadow.camera; s.left = s.bottom = -r * 1.15; s.right = s.top = r * 1.15; s.near = r * 0.3; s.far = r * 6; s.updateProjectionMatrix(); L.shadow.normalBias = r * 0.0012; L.shadow.bias = -0.0003; }
function goster(ad, sec) {
  if (su) S.remove(su.grup); const i = G.findIndex((g) => g[0] === ad); if (ad === 'hepsi') { const g = new THREE.Group(); let x = 0, z = 0, h = 0; G.forEach((_, j) => { const m = kur(j).grup, b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); if (x + s.x > 560) { x = 0; z += h + 20; h = 0; } m.position.sub(c).add(new THREE.Vector3(x + s.x / 2, s.y / 2, z + s.z / 2)); x += s.x + 20; h = Math.max(h, s.z); g.add(m); }); su = { grup: g }; } else su = sec ? MODELLER[G[i][3] || ad].yap(null, null, sec) : kur(i);
  son = ad; S.add(su.grup); const k = new THREE.Box3().setFromObject(su.grup), s = k.getBoundingSphere(new THREE.Sphere()); su.c = s.center; su.r = s.radius; isik(s.center, s.radius); bak(0.7, 0.55, 1);
  const b = MODELLER[(G[i] && (G[i][3] || G[i][0]))]?.bilgi; document.getElementById('bilgi').innerHTML = b ? `<b>${b.ad}</b><p>${b.gorev}</p><small>Güven: ${b.guven}</small><ul>${b.notlar.map((n) => `<li>${n}</li>`).join('')}</ul>` : ''; document.querySelectorAll('nav button').forEach((d) => d.classList.toggle('sec', d.textContent === ad)); return olc();
}
/** az, el radyan; yk yakınlık çarpanı; hedef [x, y, z] model ekseninde */
function bak(az, el, yk = 1, h) { const c = h ? new THREE.Vector3(...h) : su.c.clone(), d = su.r / Math.sin(K.fov * Math.PI / 360) / Math.min(1, K.aspect) / yk; K.position.set(c.x + d * Math.cos(el) * Math.sin(az), c.y + d * Math.sin(el), c.z + d * Math.cos(el) * Math.cos(az)); K.near = d / 60; K.far = d * 12 + su.r * 4; K.updateProjectionMatrix(); O.target.copy(c); O.update(); kirli = true; }
function olc() { R.shadowMap.enabled = false; R.shadowMap.needsUpdate = true; ciz(); const o = { ucgen: R.info.render.triangles, cizim: R.info.render.calls }; R.shadowMap.enabled = true; S.traverse((m) => { if (m.material) for (const q of [m.material].flat()) q.needsUpdate = true; }); kirli = true; say[son] = o; document.getElementById('sayi').textContent = `${o.ucgen.toLocaleString('tr')} üçgen · ${o.cizim} çizim`; return o; }
const ciz = () => R.render(S, K); (function don_(){ requestAnimationFrame(don_); if (don && su && !document.hidden) { const a = K.position.clone().sub(O.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.006); K.position.copy(O.target).add(a); K.lookAt(O.target); kirli = true; } if (kirli) { kirli = false; ciz(); } })();
/** 2x2 kolaj: [{ ad, sec, az, el, yk, h }] tek karede (sınama için) */
function kolaj(l) { don = false; const w = innerWidth / 2, h = Math.ceil(l.length / 2), H = innerHeight / h; K.aspect = w / H; R.setScissorTest(true); l.forEach((q, i) => { const x = (i % 2) * w, y = innerHeight - (Math.floor(i / 2) + 1) * H; R.setViewport(x, y, w, H); R.setScissor(x, y, w, H); if (i === 0 || q.ad) goster(q.ad || son, q.sec); if (q.once) q.once(su); K.aspect = w / H; bak(q.az ?? 0.7, q.el ?? 0.5, q.yk ?? 1, q.h); ciz(); }); R.setScissorTest(false); R.setViewport(0, 0, innerWidth, innerHeight); kirli = false; K.aspect = innerWidth / innerHeight; }
const nav = document.querySelector('nav'); for (const [ad] of [...G, ['hepsi']]) { const d = document.createElement('button'); d.textContent = ad; d.onclick = () => { don = true; goster(ad); }; nav.append(d); }
goster('bts7960'); window.__vitrin = { THREE, goster, bak, kolaj, olc, say, ciz, liste: G.map((g) => g[0]), dur: () => { don = false; }, get su() { return su; }, S, K, MODELLER };
