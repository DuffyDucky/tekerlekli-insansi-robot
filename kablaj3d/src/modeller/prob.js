import { THREE, V, PI, mal, M, bir, doku, yaz, gTorna, gYuzey, gKutu, Topla } from './ortak.js';

export const bilgi = { kimlik: 'prob', ad: 'Ölçü ucu', gorev: 'Metal ucu ölçülecek noktaya değer.', guven: 'satıcı', kaynaklar: ['https://argerobo.com/dt-830d-dijital-multimetre-avometre-olcu-aleti'], notlar: ['Boy ve çap fotoğraftan orantı.'] };
// Uç −Y'ye bakar, uç noktası (0,0,0). secenek.renk: kırmızı VΩmA, siyah COM
export function yap(_T, _y, { renk = '#d3202a' } = {}) {
  const grup = new THREE.Group(), t = new Topla(), m = mal(renk, { roughness: 0.42 });
  t.e(gTorna([[0, 0], [0.22, 0.25], [0.95, 4], [1, 5], [1, 17]], 'y', 24, { kes: 40 }), M.kalay());
  t.e(gTorna([[1, 15.5], [2.1, 15.5], [2.4, 15.9], [2.75, 29], [3.2, 30], [5.8, 30.4], [6.1, 30.9], [6.1, 32], [5.8, 32.5], [4, 33.2]], 'y', 32, { kes: 36 }), m);
  t.e(gYuzey((a, u) => { const y = 33 + u * 26, k = Math.min(1, Math.min(u, 1 - u) * 14), on = Math.max(0, Math.cos(2 * a)); return [3.9 + 0.4 * Math.sin(u * PI) - (on < 0.45 ? 0.26 * k * (Math.sin(u * 2 * PI * 13) > 0 ? 1 : 0) : 0), y]; }, 40, 104), m);
  t.e(gTorna([[3.9, 58.8], [4.25, 59.6], [4.3, 62], [4.0, 100], [3.5, 112], [2.9, 114]], 'y', 32, { kes: 40 }), m); t.e(gYuzey((a, u) => [2.6 - u * 0.6 + 0.3 * Math.sign(Math.sin(u * 2 * PI * 4)), 113.5 + u * 11], 20, 44), m); t.e(gTorna([[1.65, 123], [1.65, 128], [0, 128]], 'y', 18), m);
  t.e(new THREE.PlaneGeometry(4.4, 15).translate(0, 46, 4.36), bir('probYazi', () => new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, map: doku(4.4, 15, (c) => { yaz(c, '1000V', 2.2, 8.6, 3, { renk: 'rgba(0,0,0,.45)', don: -PI / 2, font: 'Arial', kalin: 700 }); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 0.3; c.strokeRect(1, 1, 2.4, 2.4); c.strokeRect(1.6, 1.6, 1.2, 1.2); }, 30) })));
  t.bitir(grup, 'prob'); return { grup, uclar: { uc: { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'alet' }, tel: { konum: V(0, 127.5, 0), yon: V(0, 1, 0), tur: 'tel', cap: 3.3, renk } }, oynar: {} };
}
