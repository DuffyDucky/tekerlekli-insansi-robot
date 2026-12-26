// Kaynak: kablaj3d/src/kamera.js (22.12.2026 kopyası). Değişiklik: plakanın çevresinden dolaşma kuralı yok, tezgâh yüksekliği farklı.
// Kamera: adım başında işe yumuşakça gider; sağ tuş çevirir, tekerlek yaklaştırır, orta tuş (ya da Shift + sağ) kaydırır, C işe döndürür.
import * as THREE from 'three';
const S = THREE.Spherical, V = () => new THREE.Vector3();
export class Kamera {
  constructor(kam, o = {}) { this.kam = kam; this.enUzak = o.enUzak || 2600; this.enAlcak = o.enAlcak ?? -160; this.bak = V(); this.k = new S(300, 1, 0); this.hBak = V(); this.hk = new S(300, 1, 0); this.ev = null; this.ucus = null; }
  git(ev, hemen, duz) {
    this.ev = ev; const b = V().fromArray(ev.bak), k = new S().setFromVector3(V().fromArray(ev.konum).sub(b));
    while (k.theta - this.k.theta > Math.PI) k.theta -= 2 * Math.PI; while (k.theta - this.k.theta < -Math.PI) k.theta += 2 * Math.PI;
    this.hBak.copy(b); this.hk.copy(k); if (hemen) { this.bak.copy(b); this.k.copy(k); this.ucus = null; return; }
    const uzak = this.bak.distanceTo(b) + Math.abs(k.theta - this.k.theta) * 120; this.ucus = { t: 0, s: Math.min(1.7, 0.7 + uzak / 700), b0: this.bak.clone(), k0: this.k.clone(), b1: b.clone(), k1: k.clone(), kabar: duz ? 0 : Math.min(160, this.bak.distanceTo(b) * 0.25) };
  }
  /** yon yönünden bakıp P noktalarını boş alana (kutu: sol, üst, sağ, alt; px) sığdıran duruş. ust: görüntünün yukarı kaydırma payı (px) */
  sigdir(yon, P, kutu, h, ust, enAz) {
    const n = V().fromArray(yon).normalize(), r = V().crossVectors(V().set(0, 1, 0), n).normalize(), u = V().crossVectors(n, r), f = h / 2 / Math.tan(this.kam.fov * Math.PI / 360), w = this.kam.aspect * h, b = V(), v = V(); for (const p of P) b.addScaledVector(p, 1 / P.length); let d = enAz;
    for (let i = 0; i < 80; i++) { let k; for (let j = 0; j < 4; j++) { k = [1e9, 1e9, -1e9, -1e9]; for (const p of P) { v.copy(p).sub(b); const z = d - v.dot(n), x = w / 2 + v.dot(r) / z * f, y = h / 2 - ust - v.dot(u) / z * f; k = [Math.min(k[0], x), Math.min(k[1], y), Math.max(k[2], x), Math.max(k[3], y)]; } b.addScaledVector(r, ((k[0] + k[2]) - (kutu[0] + kutu[2])) / 2 * d / f).addScaledVector(u, -((k[1] + k[3]) - (kutu[1] + kutu[3])) / 2 * d / f); } if (k[2] - k[0] <= kutu[2] - kutu[0] && k[3] - k[1] <= kutu[3] - kutu[1]) break; d *= 1.03; }
    return { konum: b.clone().addScaledVector(n, d).toArray(), bak: b.toArray() };
  }
  eve() { if (this.ev) this.git(this.ev); }
  get evde() { return this.ucus || (this.hBak.distanceTo(V().fromArray(this.ev?.bak || [0, 0, 0])) < 4 && Math.cos(this.hk.theta - new S().setFromVector3(V().fromArray(this.ev.konum).sub(V().fromArray(this.ev.bak))).theta) > 0.998); }
  cevir(dx, dy) { this.ucus = null; this.hk.theta -= dx * 0.0055; this.hk.phi = Math.max(0.08, Math.min(2.6, this.hk.phi - dy * 0.0055)); }
  yaklas(d) { this.ucus = null; this.hk.radius = Math.max(60, Math.min(this.enUzak, this.hk.radius * Math.exp(d * 0.0011))); }
  kaydir(dx, dy) { this.ucus = null; const o = this.hk.radius * 0.0011; this.hBak.add(V().setFromMatrixColumn(this.kam.matrixWorld, 0).multiplyScalar(-dx * o)).add(V().setFromMatrixColumn(this.kam.matrixWorld, 1).multiplyScalar(dy * o)); }
  guncelle(dt) {
    const u = this.ucus; if (u) { u.t = Math.min(1, u.t + dt / u.s); const e = u.t * u.t * u.t * (u.t * (u.t * 6 - 15) + 10); this.bak.lerpVectors(u.b0, u.b1, e); for (const a of ['radius', 'phi', 'theta']) this.k[a] = u.k0[a] + (u.k1[a] - u.k0[a]) * e; this.k.radius += Math.sin(e * Math.PI) * u.kabar; if (u.t >= 1) { this.ucus = null; this.hBak.copy(u.b1); this.hk.copy(u.k1); } }
    else { const f = 1 - Math.exp(-dt * 13); this.bak.lerp(this.hBak, f); for (const a of ['radius', 'phi', 'theta']) this.k[a] += (this.hk[a] - this.k[a]) * f; }
    this.kam.position.setFromSpherical(this.k).add(this.bak); if (this.kam.position.y < this.enAlcak) this.kam.position.y = this.enAlcak; this.kam.lookAt(this.bak); this.kam.updateMatrixWorld();
  }
}
