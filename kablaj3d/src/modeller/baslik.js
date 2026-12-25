import { THREE, V, PI, mal, M, gKutu, gCek, gPin, gBaslik, sekil, dikDelik, Topla, dizi } from './ortak.js';

export const bilgi = {
  kimlik: 'baslik', ad: 'Pin başlığı', gorev: 'Tellerin fişi buna takılır. Erkek: pinli. Dişi: delikli.', guven: 'satıcı',
  kaynaklar: ['https://www.motorobit.com/1x40-erkek-header-40-pin-254mm-180-derece-beyaz', 'https://robocombo.com/40-pin-disi-header-180-derece'], notlar: ['40’lık şeritten gereken sayıda kesilir. Alınan erkek başlık BEYAZ, dişi başlık siyah.', 'Pin boyu yaygın ölçü (11,4 mm; tahmin).'],
};
const A = 2.54;
// Pinler X boyunca ortalı; plastiğin altı (karta oturan yüz) y = 0. Erkek: uzun uç yukarı, kısa uç −3'e iner. Dişi: 8,5 yüksek, ağzı +Y
export function yap(_T, _y, { n = 3, tur = 'erkek', renk = null } = {}) {
  const grup = new THREE.Group(), uclar = {}, x = (i) => (i - (n - 1) / 2) * A, l = [...Array(n).keys()], e = tur === 'erkek', m = mal(renk === 'siyah' || (!renk && !e) ? '#17181a' : '#ecebe6', { roughness: 0.5 });
  if (e) grup.add(dizi(gBaslik(), m, l.map((i) => [x(i), 0, 0]), 'baslik'), dizi(gPin(11.4), M.altin(), l.map((i) => [x(i), -3, 0]), 'pin'));
  else { const t = new Topla(), b = sekil([[-A / 2, -1.25], [A / 2, -1.25], [A / 2, 1.25], [-A / 2, 1.25]]); b.holes.push(dikDelik(0, 0, 1.1, 1.1)); for (const i of l) t.e(gCek(b, 8.5).rotateX(-PI / 2), m, x(i)).e(gKutu(1.2, 0.1, 1.2), M.ic(), x(i), 1.2, 0).e(gKutu(0.8, 0.1, 0.25), M.altin(), x(i), 6.9, 0).e(gKutu(0.5, 3.4, 0.25), M.kalay(), x(i), -1.6, 0); t.bitir(grup, 'baslik'); }
  l.forEach((i) => { uclar['pin:' + (i + 1)] = { konum: V(x(i), e ? 2.5 : 7.9, 0), yon: V(0, -1, 0), tur: e ? 'pin' : 'yuva' }; uclar['bacak:' + (i + 1)] = { konum: V(x(i), e ? -3 : -3.3, 0), yon: V(0, -1, 0), tur: 'bacak' }; }); return { grup, uclar, oynar: {} };
}
