import { THREE, V, PI, TEL, mal, M, gSil, gTorna, Topla } from './ortak.js';

export const bilgi = {
  kimlik: 'makaron-kapak', ad: 'Uç makaronu', gorev: 'Kullanılmayan telin ucunu örter, hiçbir yere değdirmez.', guven: 'satıcı', kaynaklar: ['https://www.motorobit.com/328-parca-renkli-makaron-seti'],
  notlar: ['Boru telin ucundan ≈ 5 mm taşar; ısınınca taşan kısım büzülüp kapanır. Taşma payı öneri.', 'Sıcakken pense ile sıkılırsa ağız yassı kapanır; burada öyle çizildi.'],
};
const s01 = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
// Telin kesik ucu z = 0'da, tel +Z'ye gider; makaron z −tas … boy−tas. daralt(k): 0 bol … 1 büzülmüş, ucu kapalı. tel: içinde gösterilecek kısa telin boyu (0 = yok)
export function yap(_T, _y, { renk = 'siyah', cap = 3, boy = 16, tas = 5, telR = 0.675, k = 0, tel = 0, telRenk = 'sari' } = {}) {
  const n = 24, m = 44, F = (n + 1) * (m + 1), p = new Float32Array(F * 2 * 3), ix = []; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + 1, c = a + n + 1, d = c + 1; ix.push(a, b, c, b, d, c, F + a, F + c, F + b, F + b, F + c, F + d); }
  for (let j = 0; j < n; j++) { ix.push(j, F + j, j + 1, j + 1, F + j, F + j + 1); const a = m * (n + 1) + j; ix.push(a, a + 1, F + a, a + 1, F + a + 1, F + a); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix); const mt = new THREE.MeshPhysicalMaterial({ color: TEL[renk] || renk, roughness: 0.72, clearcoatRoughness: 0.35, side: THREE.DoubleSide }), a = new THREE.Mesh(g, mt); a.name = 'makaron-kapak'; a.castShadow = a.receiveShadow = true;
  function daralt(q) {
    const e = s01(q), L = boy * (1 - 0.06 * e);
    for (let i = 0; i <= m; i++) { const z = -tas + (i / m) * L, dol = s01((z + 2.1) / 1.8), et = 0.26 + 0.14 * e, R = cap / 2, D = telR + et, yas = (1 - dol) * e, r = R + (D - R) * e + 0.02 * Math.sin(z * 2.3) * e, yy = -(R - 0.26 - telR) * (1 - e), rx = r * (1 + 0.42 * yas), ry = r * (1 - yas) + yas * (et * 0.98 + 0.03), ic = 1 - yas;
      for (let j = 0; j <= n; j++) { const t = -j / n * 2 * PI, s = Math.sin(t), c = Math.cos(t), o = (i * (n + 1) + j) * 3, f = F * 3 + o; p[o] = s * rx; p[o + 1] = c * ry + yy; p[o + 2] = z; p[f] = s * Math.max(0.02, rx - et); p[f + 1] = c * Math.max(0.02, (r - et) * ic + 0.02) + yy; p[f + 2] = z; } }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i <= m; i++) for (const o of [0, F]) { const x = o + i * (n + 1), y = x + n, v = V(N.getX(x) + N.getX(y), N.getY(x) + N.getY(y), N.getZ(x) + N.getZ(y)).normalize(); N.setXYZ(x, v.x, v.y, v.z); N.setXYZ(y, v.x, v.y, v.z); } g.computeBoundingSphere(); mt.roughness = 0.72 - 0.32 * e; mt.clearcoat = 0.35 * e;
  }
  daralt(k); const grup = new THREE.Group(); grup.add(a);
  if (tel) { const t = new Topla(), w = mal(TEL[telRenk] || telRenk, { roughness: 0.42 }); t.e(gTorna([[0.32, 0.03], [telR - 0.05, 0], [telR, 0.06], [telR, tel], [0, tel]], 'z', 20), w); t.e(gSil(0.3, 0.3, 0.1, 'z', 12), M.kalay(), 0, 0, 0.03); t.bitir(grup, 'tel'); }
  return { grup, daralt, oynar: { makaron: a }, uclar: { uc: { konum: V(0, 0, -tas), yon: V(0, 0, -1), tur: 'boru' }, agiz: { konum: V(0, 0, boy - tas), yon: V(0, 0, 1), tur: 'boru' } } };
}
