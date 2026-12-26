// Set vida (başsız vida) M6 / M8: DIN 913 düz uç, DIN 916 çukur uç. Orijin: uç noktası, +X alyan tarafı.
import { THREE, V, PI, mal, gTorna, sekil, yol } from './ortak.js';
import { SETVIDA, GIZLI_VIDA } from '../duzeltme-iskelet.js';
import { kalip, agla, disMal, altigen, xEkseni } from './ornek.js';

export const bilgi = {
  kimlik: 'setvida', ad: 'Set vida (başsız vida)', gorev: 'Başı yoktur. Sıkıldıkça kanalın tabanına dayanır, köşeyi kanalın dudağına bastırır.', guven: 'standart',
  kaynaklar: ['https://fasten.it/Norms/Norm/DIN_913', 'https://fasten.it/Norms/Norm/DIN_916'],
  notlar: ['Gizli köşenin deliği M8. Vidanın boyu hiçbir kaynakta yazmıyor; model 10 mm çizer (tahmin).', 'M6 ve M8’de alyan iki uç biçiminde de aynı: 3 ve 4 mm.'],
};
export const kalipVer = (d = GIZLI_VIDA.d, boy = GIZLI_VIDA.boy, uc = GIZLI_VIDA.uc) => kalip(`setvida${d}x${boy}${uc}`, (t) => {
  const o = SETVIDA[d], r = d / 2, k = r - o.uc[uc] / 2, celik = mal('#b9c0c6', { metalness: 0.95, roughness: 0.3 }), n = 28, yv = Math.min(o.yuva, boy - 3);
  t.e(gTorna([[r, k], [r, boy - 0.5]], 'y', n).rotateZ(-PI / 2), disMal(o.adim));
  t.e(gTorna(uc === 'cukur' ? [[0, 1], [o.uc.cukur / 2 - 0.35, 0.05], [o.uc.cukur / 2, 0], [r, k]] : [[0, 0], [o.uc.duz / 2, 0], [r, k]], 'y', n).rotateZ(-PI / 2), celik);
  const s = new THREE.Shape(); s.absarc(0, 0, r - 0.5, 0, 2 * PI); s.holes.push(yol(altigen(o.alyan).reverse()));                         // altıgen yuvalı üst yüz
  t.e(xEkseni(new THREE.ShapeGeometry(s, 14)), celik, boy, 0, 0); t.e(gTorna([[r, boy - 0.5], [r - 0.5, boy]], 'y', n).rotateZ(-PI / 2), celik);
  const y = altigen(o.alyan), g = new THREE.BufferGeometry(), p = []; y.forEach(([a, b], i) => { const [c, e] = y[(i + 1) % 6]; p.push(boy, b, -a, boy - yv, b, -a, boy - yv, e, -c, boy, b, -a, boy - yv, e, -c, boy, e, -c); }); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); t.e(g, mal('#5b6269', { metalness: 0.8, roughness: 0.5, side: THREE.DoubleSide }));
  t.e(xEkseni(new THREE.ShapeGeometry(sekil(y))), mal('#15171a', { roughness: 0.9 }), boy - yv, 0, 0);
});
export function yap({ d = GIZLI_VIDA.d, boy = GIZLI_VIDA.boy, uc = GIZLI_VIDA.uc } = {}) {
  const o = SETVIDA[d]; return { grup: agla(kalipVer(d, boy, uc), 'setvida'), oynar: {}, uclar: { uc: { konum: V(0, 0, 0), yon: V(-1, 0, 0), tur: 'uc' }, alyan: { konum: V(boy, 0, 0), yon: V(1, 0, 0), tur: 'alyan', s: o.alyan, yuva: Math.min(o.yuva, boy - 3) } }, olcu: { ...o, boy } };
}
