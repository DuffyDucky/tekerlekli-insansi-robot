// Elektronik katının ve sonarların parçaları: kat, altı kart, pirinç burç, HC-SR04, sonar tutucusu. Ölçüler bolumler/elektronik-kati-olcu.js (CAD: taban_parcalar.py sonar_tutucu, taban_lib.py sonar_local).
import * as THREE from 'three';
import { mal, ag, kutu, torna, doku } from '../yardim.js';
import * as katPlakasi from 'kablaj3d/src/modeller/kat-plakasi.js';
import * as arayuz from 'kablaj3d/src/modeller/arayuz-karti.js';
import * as dagitim from 'kablaj3d/src/modeller/dagitim-karti.js';
import * as esp from 'kablaj3d/src/modeller/esp32-tasiyici.js';
import * as pca from 'kablaj3d/src/modeller/pca9685.js';
import * as bno from 'kablaj3d/src/modeller/bno055.js';
import { KAT, PIRINC, SONAR } from '../bolumler/elektronik-kati-olcu.js';
const PI = Math.PI, daire = (r, x = 0, y = 0) => new THREE.Path().absarc(x, y, r, 0, 2 * PI, true);
/** Elektronik katı: x, z robotun CAD'i, y = 0 alt yüz */
export function kat() { const g = new THREE.Group(), k = katPlakasi.yap(null, null, { burc: false }).grup; k.position.set(0, KAT.t / 2, KAT.merkez); g.add(k); return g; }
export function kart(k) { return { ar: () => arayuz.yap(), esp: () => esp.yap(), A: () => dagitim.yap(null, null, { kart: 'A' }), B: () => dagitim.yap(null, null, { kart: 'B' }), pca: () => pca.yap(null, null, { sagBaslik: true }), bno: () => bno.yap(null, null, { plaket: true }) }[k]().grup; }
/** Altıgen pirinç burç; +X yukarı, orijin alt yüz */
export function pirinc() { const g = new THREE.Group(), s = new THREE.Shape(), r = PIRINC.af / Math.sqrt(3); for (let i = 0; i < 6; i++) { const a = i * PI / 3; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); s.holes.push(daire(PIRINC.d / 2)); g.add(ag(new THREE.ExtrudeGeometry(s, { depth: PIRINC.boy - 0.3, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.15, bevelOffset: -0.15, bevelSegments: 1, curveSegments: 20 }).translate(0, 0, 0.15).rotateY(PI / 2), mal('#c9a24a', { metalness: 0.6, roughness: 0.45 }))); return g; }
/** Tutucu yereli: x sağ, y yukarı, z öne (robota takılıyken); orijin sensörün ortası, arka yüz z = 0. Alt rayın giriş yarısı kesik (bizim önerimiz: CAD'de duruyor ve pinlerin yolunu kapatıyor) */
export function sonarTutucu(k) {
  const g = new THREE.Group(), m = mal('#3f7f8c', { roughness: 0.62 }), acik = mal('#a9d3da', { roughness: 0.8 }), l = SONAR.kulak[k], n = [[-26, -14], [26, -14]]; if (l.includes(31)) n.push([26, -6], [36, -6], [36, 15], [26, 15]); n.push([26, 14], [-26, 14]); if (l.includes(-31)) n.push([-26, 15], [-36, 15], [-36, -6], [-26, -6]);
  const s = new THREE.Shape(); n.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); const p = new THREE.Path(); p.moveTo(-19, -7); p.lineTo(-19, 7); p.lineTo(19, 7); p.lineTo(19, -7); p.closePath(); s.holes.push(p); for (const x of l) s.holes.push(daire(SONAR.delikR, x, SONAR.delikY - SONAR.y)); g.add(ag(new THREE.ExtrudeGeometry(s, { depth: SONAR.kalin, bevelEnabled: false, curveSegments: 24 }), m));
  const [a, b] = SONAR.kanal, ray = (x0, x1, yon) => { const w = x1 - x0, x = (x0 + x1) / 2, q = (y0, y1, z0, z1) => g.add(kutu(w, y1 - y0, z1 - z0, m, x, yon * (y0 + y1) / 2, (z0 + z1) / 2)); q(10.3, 14, SONAR.kalin, SONAR.on); q(8.5, 10.3, SONAR.kalin, a); q(8.5, 10.3, b, SONAR.on); };
  const giris = girisYani(k), e = SONAR.kesik; ray(-22, 22, 1); if (giris > 0) ray(-22, -e, -1); else ray(e, 22, -1); g.add(kutu(22 - e, 5.4, 0.12, acik, giris * (22 + e) / 2, -11.2, SONAR.kalin + 0.03)); return g;
}
/** Sensör tutucuya hangi yandan sürülür: kulağın olmadığı yan (ortada sağ) */
export const girisYani = (k) => (k === 'sol' ? -1 : 1);
/** HC-SR04: orijin kartın ortası, arka yüz z = 0, gözler +Z, pinler −Y */
export function sensor() {
  const g = new THREE.Group(), { l, w, t, goz, gozR, gozH } = SONAR, mavi = mal('#1d5fa8', { roughness: 0.55 }), al = mal('#c4c9ce', { metalness: 0.55, roughness: 0.42 }), koyu = mal('#24272b', { roughness: 0.9 });
  const on = new THREE.MeshStandardMaterial({ roughness: 0.55, map: doku(l, w, (c) => { c.fillStyle = '#1d5fa8'; c.fillRect(0, 0, l, w); c.fillStyle = '#f2f6fa'; c.font = '700 2.6px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.fillText('HC-SR04', l / 2, 3.6); c.font = '700 1.5px "Segoe UI",sans-serif'; ['Vcc', 'Trig', 'Echo', 'Gnd'].forEach((s, i) => c.fillText(s, l / 2 + (i - 1.5) * 2.54, w - 3.2)); for (const x of [2, l - 2]) for (const y of [2, w - 2]) { c.fillStyle = '#d9b45a'; c.beginPath(); c.arc(x, y, 1.3, 0, 7); c.fill(); c.fillStyle = '#10243c'; c.beginPath(); c.arc(x, y, 0.8, 0, 7); c.fill(); } }, 24) });
  g.add(kutu(l, w, t, [mavi, mavi, mavi, mavi, on, mavi], 0, 0, t / 2));
  const izgara = new THREE.MeshStandardMaterial({ metalness: 0.4, roughness: 0.6, map: doku(16, 16, (c) => { c.fillStyle = '#5b6168'; c.fillRect(0, 0, 16, 16); c.strokeStyle = '#a9afb5'; c.lineWidth = 0.22; for (let i = 0; i < 16; i += 0.9) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 16); c.moveTo(0, i); c.lineTo(16, i); c.stroke(); } }, 16) });
  for (const x of [-goz, goz]) { const o = torna([[0, t], [gozR, t], [gozR, t + gozH - 0.4], [gozR - 0.4, t + gozH], [gozR - 1.3, t + gozH], [gozR - 1.3, t + gozH - 1.2], [0, t + gozH - 1.2]], al, 'z', 36); o.position.x = x; g.add(o, ag(new THREE.CircleGeometry(gozR - 1.35, 32), izgara, x, 0, t + gozH - 1.1)); }
  g.add(kutu(10.16, 2.5, 2.4, koyu, 0, -w / 2 - 1.25, 1.45)); for (let i = 0; i < 4; i++) g.add(kutu(0.64, 6.4, 0.64, mal('#cfa94c', { metalness: 0.6, roughness: 0.4 }), (i - 1.5) * 2.54, -w / 2 - 4.3, 1.45)); g.add(kutu(3.6, 6.6, 1.8, al, 0, 3.2, t + 0.9, 0.7)); return g;
}
export const blok = (w, h, d) => { const g = new THREE.Group(); g.add(kutu(w, h, d, mal('#c39a64', { roughness: 0.85 }), 0, h / 2, 0, 1.2)); return g; };
