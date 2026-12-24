import { THREE, V, TEL, mal, M, gTorna, Topla } from './ortak.js';
import { TEL_ORTA, gDemet, gKilif } from './blokA-ortak.js';

export const bilgi = {
  kimlik: 'tel16', ad: 'Güç teli ucu (16 / 18 AWG)', gorev: 'Dönüştürücülere giden ve onlardan çıkan gücü taşır.', guven: 'yaygın düzen',
  kaynaklar: ['https://robocombo.com/16awg-kirmizi-silikon-kablo-1m', 'https://www.motorobit.com/18-awg-silicone-cable-red-1-meter', 'https://protosupplies.com/product/silicone-wire-16awg-ultra-flexible/'],
  notlar: ['Dış çap 16 AWG 3,0 ve 18 AWG 2,3 mm: aynı sınıfın başka satıcısından; bizim satıcı yazmıyor.', 'Damar demeti 1,5 ve 1,15 mm hesap. Damar kalaylı bakır, gümüş renkli.'],
};
// Çıplak uç −Z'ye bakar, ucu z = 0; tel +Z'ye gider (tel12 ile aynı). soy(k): 0 kılıf yerinde … 1 kılıf parçası çıkmış
export function yap(_T, _y, { awg = 16, renk = 'kirmizi', soyma = 6, boy = 24, k = 1 } = {}) {
  const [d, D] = TEL_ORTA[awg] || TEL_ORTA[16], grup = new THREE.Group(), t = new Topla(), m = mal(TEL[renk] || renk, { roughness: 0.5 }), R = D / 2, i = d / 2 + 0.05; t.e(gDemet(0, soyma + 0.8, d / 2), M.kalay()); t.e(gKilif(soyma, soyma + boy, D, d), m); t.bitir(grup, 'tel16');
  const p = new THREE.Group(), q = new Topla(); q.e(gTorna([[i, -0.12], [R - 0.06, -0.12], [R, -0.05], [R, soyma - 0.1], [R - 0.06, soyma - 0.03], [i, soyma - 0.03], [i, -0.12]], 'z', 24), m); q.bitir(p, 'kilif-parca'); grup.add(p); const soy = (s) => { p.position.z = -s * (soyma + 1.5); p.visible = s < 0.999; }; soy(k);
  return { grup, soy, oynar: { kilif: p }, uclar: { uc: { konum: V(0, 0, 0), yon: V(0, 0, -1), tur: 'telucu' }, tel: { konum: V(0, 0, soyma + boy), yon: V(0, 0, 1), tur: 'tel', cap: D, renk: TEL[renk] || renk } } };
}
