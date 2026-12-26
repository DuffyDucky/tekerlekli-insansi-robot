// Naylon burç M3x8 (dişi-dişi, altıgen) ve pirinç ısıl gömme somun. +X üste (karta) bakar, orijin plakaya basan yüz.
import { THREE, V, PI, fiz, mal, gCek, gTorna, sekil, yuvDelik } from './ortak.js';
import { BURC as B, GOMME as I } from '../duzeltme-iskelet.js';
import { kalip, agla, disMal, delikIci, altigen, xEkseni } from './ornek.js';

export const bilgi = {
  kimlik: 'burc', ad: 'Naylon burç (M3, 8 mm)', gorev: 'Kartı plakadan ayırır; içi boydan boya dişli.', guven: 'satıcı',
  kaynaklar: ['https://www.robotistan.com/8mm-m3-disidisi-plastik-aralayici'], notlar: ['Altıgenin anahtar ağzı (5,5) CAD’den; satıcı yazmıyor.', 'Naylon ezilir: elle sıkılır.'],
};
const disi = (r) => disMal(0.5, { ic: true, ad: 'ic' + r, metal: 0, puruz: 0.7, renk: ['#a9a89f', '#d9d8cf', '#efeee6', '#d9d8cf', '#b3b2a9'] });
export const kalipVer = () => kalip('burc', (t) => { const s = sekil(altigen(B.af)); s.holes.push(yuvDelik(0, 0, B.d / 2 + 0.06)); t.e(xEkseni(gCek(s, B.boy, 0.2, 1, 8)), fiz('#f3f2ea', { roughness: 0.42, clearcoat: 0.25, sheen: 0.3 })); t.e(delikIci(B.d / 2, B.boy - 0.1, 20).rotateZ(-PI / 2).translate(B.boy / 2, 0, 0), disi(B.d)); });
export function yap() { return { grup: agla(kalipVer(), 'burc'), oynar: {}, uclar: { alt: { konum: V(0, 0, 0), yon: V(-1, 0, 0), tur: 'dis', d: 3 }, ust: { konum: V(B.boy, 0, 0), yon: V(1, 0, 0), tur: 'dis', d: 3 } } }; }
/** Isıl gömme somun: ağzı orijinde ve −X'e bakar, gövdesi +X'te (parçanın içinde) */
export const gommeKalip = () => kalip('gomme', (t) => { const r = I.dis / 2, L = I.boy, p = mal('#c9a24a', { metalness: 0.95, roughness: 0.34 }), d = mal('#a98433', { metalness: 0.9, roughness: 0.55 }); t.e(gTorna([[1.55, 0], [r - 0.15, 0], [r - 0.15, 0.8]], 'y', 24).rotateZ(-PI / 2), p); t.e(gTorna([[r, 0.8], [r, 2.6], [r - 0.35, 2.6], [r - 0.35, 3.3], [r, 3.3], [r, 4.9], [r - 0.4, L], [1.55, L]], 'y', 24).rotateZ(-PI / 2), d); t.e(delikIci(1.55, L, 20).rotateZ(-PI / 2).translate(L / 2, 0, 0), disMal(0.5, { ic: true, ad: 'pirinc', renk: ['#5f4716', '#a98433', '#d8b65e', '#a98433', '#6a501b'] })); });
export function gomme() { return { grup: agla(gommeKalip(), 'gomme'), oynar: {}, uclar: { agiz: { konum: V(0, 0, 0), yon: V(-1, 0, 0), tur: 'dis', d: 3 } } }; }
