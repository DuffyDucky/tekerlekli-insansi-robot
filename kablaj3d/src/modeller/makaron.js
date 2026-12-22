import { THREE, V, PI, TEL, mal } from './ortak.js';

export const bilgi = {
  kimlik: 'makaron', ad: 'Makaron', gorev: 'Isınınca büzülür, çıplak lehimi örter.', guven: 'satıcı', kaynaklar: ['https://www.motorobit.com/328-parca-renkli-makaron-seti'],
  notlar: ['Ø3 boru 2:1 büzülür; boyca ≈ %7 kısalma tahmin.', 'Sette siyah, kırmızı, sarı, mavi, yeşil var; turuncu ve mor yok.'],
};
/** Lehimli ekin dış biçimi: z → yarıçap (makaron buna oturur). telR: iki yandaki yalıtım yarıçapı, ek: çıplak bölge yarı boyu */
export const ekProfil = (z, telR = 0.85, ek = 5) => { const a = Math.abs(z); return a > ek + 0.8 ? telR : a > ek ? telR - (telR - 0.75) * (1 - (a - ek) / 0.8) : 0.75 + 0.42 * Math.sqrt(Math.max(0, 1 - (a / ek) ** 2)); };
// Eksen Z, ortası 0. secenek: renk, cap (bol dış çap), boy, k (0 bol … 1 büzülmüş). daralt(k) canlı değiştirir.
export function yap(_T, _y, { renk = '#1c1c1e', cap = 3.4, boy = 20, k = 0, telR = 0.85, ek = 5, sarkma = true } = {}) {
  const n = 28, m = 56, et0 = 0.28, et1 = 0.42, p = new Float32Array((n + 1) * (m + 1) * 2 * 3), ix = [], F = (n + 1) * (m + 1);
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + 1, c = a + n + 1, d = c + 1; ix.push(a, b, c, b, d, c, F + a, F + c, F + b, F + b, F + c, F + d); }
  for (let j = 0; j < n; j++) { ix.push(j, F + j, j + 1, j + 1, F + j, F + j + 1); const a = m * (n + 1) + j; ix.push(a, a + 1, F + a, a + 1, F + a + 1, F + a); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix);
  const mt = new THREE.MeshPhysicalMaterial({ color: TEL[renk] || renk, roughness: 0.72, clearcoat: 0, clearcoatRoughness: 0.35, side: THREE.DoubleSide });
  const a = new THREE.Mesh(g, mt); a.castShadow = a.receiveShadow = true; a.name = 'makaron';
  function daralt(q, dus = 1) {              // dus: boru telin üstüne ne kadar düşer (ekin üstündeyken 0: lehim ortada kalır)
    const e = q * q * (3 - 2 * q), L = boy * (1 - 0.07 * e);
    for (let i = 0; i <= m; i++) { const z = (i / m - 0.5) * L, uc = Math.min(1, Math.min(i, m - i) / 3), R = cap / 2, D = ekProfil(z, telR, ek) + et1, kiv = 0.018 * Math.sin(z * 2.1) * (1 - Math.abs(2 * i / m - 1)) * e, r = R + (D - R) * e + kiv - (1 - uc) * 0.04, et = et0 + (et1 - et0) * e, yy = sarkma ? -(R - et0 - telR) * (1 - e) * dus : 0;
      for (let j = 0; j <= n; j++) { const t = -j / n * 2 * PI, s = Math.sin(t), c = Math.cos(t), o = (i * (n + 1) + j) * 3, f = F * 3 + o; p[o] = s * r; p[o + 1] = c * r + yy; p[o + 2] = z; p[f] = s * (r - et); p[f + 1] = c * (r - et) + yy; p[f + 2] = z; } }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); const q2 = g.attributes.normal; for (let i = 0; i <= m; i++) for (const o of [0, F]) { const x = o + i * (n + 1), y = x + n; const nx = q2.getX(x) + q2.getX(y), ny = q2.getY(x) + q2.getY(y), nz = q2.getZ(x) + q2.getZ(y), l = Math.hypot(nx, ny, nz) || 1; q2.setXYZ(x, nx / l, ny / l, nz / l); q2.setXYZ(y, nx / l, ny / l, nz / l); }
    g.computeBoundingSphere(); mt.roughness = 0.72 - 0.32 * e; mt.clearcoat = 0.35 * e;
  }
  daralt(k); const grup = new THREE.Group(); grup.add(a);
  return { grup, oynar: {}, uclar: { on: { konum: V(0, 0, -boy / 2), yon: V(0, 0, -1), tur: 'boru' }, arka: { konum: V(0, 0, boy / 2), yon: V(0, 0, 1), tur: 'boru' } }, daralt };
}
