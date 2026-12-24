import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { THREE, V, PI, TEL, mal, fiz, M, gCek, gSil, gTorna, yuvDelik, Topla } from './ortak.js';
import { gKati, gDemet, gKilif, TEL_ORTA } from './blokA-ortak.js';

export const bilgi = {
  kimlik: 'pabuc-ince', ad: 'Halka pabuç (mavi / kırmızı, M5)', gorev: 'Telin ucuna basılır, saplamaya geçer.', guven: 'satıcı',
  kaynaklar: ['https://www.motorobit.com/rv-2-5-150-250-mm-blue-round-type-insulated-cable-end-10-pieces', 'https://www.motorobit.com/rv-125-5-050-150-mm-red-round-type-insulated-cable-end-10-pieces', 'https://viox.com/product/rv-rvd-pvc-insulated-ring-terminals/'],
  notlar: ['Mavi RV 2-5: 16 AWG, pensenin mavi yuvası. Kırmızı RV 1.25-5: 18 AWG, kırmızı yuva.', 'Ölçüler aynı kodun VIOX tablosundan; satılan markanın (ISISO) sayfasında ölçü yok.', 'Sarı pabuç ayrı modeldir (pabuc).'],
};
/** T sac, R halka yarıçapı, r delik, kilif [ön, arka] (deliğin merkezinden), cap kılıf çapı, ic kovanın iç çapı, awg */
export const PI_OLCU = { mavi: { T: 0.8, R: 4.25, r: 2.65, kilif: [7.45, 17.45], cap: 4.9, ic: 2.3, awg: 16, renk: '#2a62b5' }, kirmizi: { T: 0.7, R: 4, r: 2.65, kilif: [7, 17], cap: 4.3, ic: 1.7, awg: 18, renk: '#c9302f' } };
const pen = (z, a, b, y = 1) => { const s = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); }; return s((z - a) / y + 0.5) * s((b - z) / y + 0.5); };
// secenek: renk 'mavi' | 'kirmizi'; k: 0 basılmamış … 1 basılmış; tel: null | 'kirmizi' | 'siyah'. Halka y 0..T, orijin deliğin merkezi; kovan ve tel +Z (pabuc.js ile aynı).
export function yap(_T, _y, { renk = 'mavi', k = 0, tel = null, telBoy = 14 } = {}) {
  const B = PI_OLCU[renk] || PI_OLCU.mavi, grup = new THREE.Group(), t = new Topla(), S = M.kalay(), [zi, zo] = B.kilif, R = B.cap / 2, eks = R, mr = B.ic / 2 + B.T, on = R - 0.12;
  const b = mr * 0.95, h = new THREE.Shape(), a = 0.55; h.moveTo(-b, -zi - 0.3); h.lineTo(-b, -zi + 1.4); h.quadraticCurveTo(-b, -B.R * 1.04, -Math.sin(a) * B.R, -Math.cos(a) * B.R); h.absarc(0, 0, B.R, -PI / 2 - a, -PI / 2 + a, true); h.quadraticCurveTo(b, -B.R * 1.04, b, -zi + 1.4); h.lineTo(b, -zi - 0.3); h.closePath(); h.holes.push(yuvDelik(0, 0, B.r));
  t.e(toCreasedNormals(gCek(h, B.T, 0.1, 1, 14).rotateX(-PI / 2), 0.6), S);
  // yassı dilden boruya yükselen boyun: kalın sac
  t.e(gKati((u, v, w) => { const e = u * u * (3 - 2 * u), z = zi - 1.7 + u * 1.9, q = v * 2 - 1, f = q * 2.2, r = mr - 0.02 - w * (B.T * 0.75); return [q * b * (1 - e) + Math.sin(f) * r * e, (B.T * (0.02 + 0.93 * w)) * (1 - e) + (eks - Math.cos(f) * r) * e, z]; }, 6, 14), S);
  t.e(gTorna([[mr - 0.12, zi - 0.5], [mr, zi - 0.36], [mr, zi + 0.7], [B.ic / 2, zi + 0.7], [B.ic / 2, zi - 0.38], [B.ic / 2 + 0.12, zi - 0.5], [mr - 0.12, zi - 0.5]], 'z', 24), S, 0, eks, 0);
  const [d, D] = TEL_ORTA[B.awg]; if (tel) { t.e(gDemet(zi - 0.9, zi + 7, d / 2), S, 0, eks, 0); t.e(gKilif(zi + 6.6, zo + telBoy, D, d), mal(TEL[tel] || tel, { roughness: 0.5 }), 0, eks, 0); } else t.e(gSil(B.ic / 2 + 0.05, B.ic / 2 + 0.05, 0.1, 'z', 16), M.ic(), 0, eks, zi + 5.4);
  t.bitir(grup, 'pabuc-ince');
  const P = [[mr + 0.02, zi], [on - 0.12, zi], [on, zi + 0.14]]; for (let z = zi + 0.6; z <= zi + 5.6; z += 0.36) P.push([on, z]); P.push([on + 0.02, zi + 5.9], [R, zi + 6.4]); for (let z = zi + 6.8; z < zo - 0.4; z += 0.45) P.push([R, z]); P.push([R, zo - 0.3], [R - 0.1, zo - 0.05], [R - 0.2, zo], [R - 0.42, zo], [R - 0.52, zo - 0.15], [Math.max(D / 2 + 0.06, R - 0.75), zo - 1.2], [D / 2 + 0.05, zi + 6.3], [mr + 0.02, zi + 5.6], [mr + 0.02, zi + 0.7]);
  const n = 32, m = P.length, ix = []; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const i2 = (i + 1) % m, x = i * n + j, y = i * n + (j + 1) % n, X = i2 * n + j, Y = i2 * n + (j + 1) % n; ix.push(x, X, y, y, X, Y); }
  const g = new THREE.BufferGeometry(), p = new Float32Array(m * n * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix); const kl = new THREE.Mesh(g, fiz(B.renk, { roughness: 0.36, clearcoat: 0.3, clearcoatRoughness: 0.35 })); kl.castShadow = kl.receiveShadow = true; kl.name = 'pabuc-ince'; grup.add(kl); const r = { sikilik: k };
  /** Kovan bölgesi sert, yalıtım bölgesi hafif yassılır; ortada pensenin çukuru kalır */
  const sik = (q) => { r.sikilik = q; P.forEach(([rr, z], i) => { const w = q * pen(z, zi + 0.95, zi + 5), y2 = q * pen(z, zi + 5.8, zi + 9), sx = 1 + 0.17 * w + 0.06 * y2, sy = 1 - 0.36 * w - 0.1 * y2; for (let j = 0; j < n; j++) { const f = j / n * 2 * PI, x = Math.sin(f) * rr, y = Math.cos(f) * rr, c = Math.exp(-((x / (R * 0.6)) ** 2)) * pen(z, zi + 1.9, zi + 4.1, 1.1) * q * 0.36 * Math.sign(y) * Math.min(1, Math.abs(y) / 1.5), o = (i * n + j) * 3; p[o] = x * sx; p[o + 1] = y * sy - c + eks; p[o + 2] = z; } }); g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); }; sik(k);
  return { grup, oynar: { kilif: kl }, sik, olcu: B, durum: r, uclar: { halka: { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'halka', kalinlik: B.T }, tel: { konum: V(0, eks, zo), yon: V(0, 0, 1), tur: 'kovan', ic: V(0, eks, zi - 0.9), cap: D }, kovan: { konum: V(0, eks, zi + 3), yon: V(0, 0, 1), tur: 'kovan' } } };
}
