// Kamera: adım başında işe yumuşakça gider; sağ tuş çevirir, tekerlek yaklaştırır, orta tuş (ya da Shift + sağ) kaydırır, C işe döndürür.
import * as THREE from 'three';
const S = THREE.Spherical, V = () => new THREE.Vector3();
export class Kamera {
  constructor(kam) { this.kam = kam; this.bak = V(); this.k = new S(300, 1, 0); this.hBak = V(); this.hk = new S(300, 1, 0); this.ev = null; this.ucus = null; }
  git(ev, hemen) {
    this.ev = ev; const b = V().fromArray(ev.bak), k = new S().setFromVector3(V().fromArray(ev.konum).sub(b));
    while (k.theta - this.k.theta > Math.PI) k.theta -= 2 * Math.PI; while (k.theta - this.k.theta < -Math.PI) k.theta += 2 * Math.PI;
    this.hBak.copy(b); this.hk.copy(k); if (hemen) { this.bak.copy(b); this.k.copy(k); this.ucus = null; return; }
    const y0 = this.kam.position.y, asar = (y0 > 175 && ev.konum[1] < 95) || (y0 < 95 && ev.konum[1] > 175); /* plakanın içinden değil, robotun çevresinden dolaşır */ const uzak = this.bak.distanceTo(b) + Math.abs(k.theta - this.k.theta) * 120; this.ucus = { t: 0, s: Math.min(asar ? 2.2 : 1.9, 0.75 + uzak / 700 + (asar ? 0.4 : 0)), b0: this.bak.clone(), k0: this.k.clone(), b1: b.clone(), k1: k.clone(), kabar: asar ? 330 : Math.min(260, this.bak.distanceTo(b) * 0.3) };
  }
  eve() { if (this.ev) this.git(this.ev); }
  get evde() { return this.ucus || (this.hBak.distanceTo(V().fromArray(this.ev?.bak || [0, 0, 0])) < 4 && Math.cos(this.hk.theta - new S().setFromVector3(V().fromArray(this.ev.konum).sub(V().fromArray(this.ev.bak))).theta) > 0.998); }
  cevir(dx, dy) { this.ucus = null; this.hk.theta -= dx * 0.0055; this.hk.phi = Math.max(0.08, Math.min(2.6, this.hk.phi - dy * 0.0055)); }
  yaklas(d) { this.ucus = null; this.hk.radius = Math.max(60, Math.min(1500, this.hk.radius * Math.exp(d * 0.0011))); }
  kaydir(dx, dy) { this.ucus = null; const o = this.hk.radius * 0.0011; this.hBak.add(V().setFromMatrixColumn(this.kam.matrixWorld, 0).multiplyScalar(-dx * o)).add(V().setFromMatrixColumn(this.kam.matrixWorld, 1).multiplyScalar(dy * o)); }
  guncelle(dt) {
    const u = this.ucus; if (u) { u.t = Math.min(1, u.t + dt / u.s); const e = u.t * u.t * u.t * (u.t * (u.t * 6 - 15) + 10); this.bak.lerpVectors(u.b0, u.b1, e); for (const a of ['radius', 'phi', 'theta']) this.k[a] = u.k0[a] + (u.k1[a] - u.k0[a]) * e; this.k.radius += Math.sin(e * Math.PI) * u.kabar; if (u.t >= 1) { this.ucus = null; this.hBak.copy(u.b1); this.hk.copy(u.k1); } }
    else { const f = 1 - Math.exp(-dt * 13); this.bak.lerp(this.hBak, f); for (const a of ['radius', 'phi', 'theta']) this.k[a] += (this.hk[a] - this.k[a]) * f; }
    this.kam.position.setFromSpherical(this.k).add(this.bak); if (this.kam.position.y < -96) this.kam.position.y = -96; this.kam.lookAt(this.bak); this.kam.updateMatrixWorld();
  }
}
