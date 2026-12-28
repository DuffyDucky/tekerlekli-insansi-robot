// "Gövde" bölümünün (kayıttaki F2) ölçüleri ve bant kayıtları (mm, CAD ekseni: x sağ, y yukarı, z öne). three'siz: durum, sınama ve üretim de okur. Dayanak: referans/kabuk-govde.md ve CAD ağı (sinama/blok10-arac/olc.py); üretim hepsini ağdan yeniden ölçer (govde-veri.js).
// Bant kaydının alanları etek-olcu.js'nin başında yazılı. Burada ek olarak: ek numarasız pirinç somunlar (göğüs bandı ve arka kapak için, bu bölümde boş kalır) · etiket bandın üstüne yazılacak sayı (öneri) · kat kaçıncı kat · es aynı katın öbür yanı.
import { GOVDE } from './govde-cad.js';
import { M3, CEP, GOMME_DIP, ELLE, DENEME, orta, vidaHesap, vidaOlc } from './kabuk-olcu.js';
import { M3 as M3S } from '../duzeltme.js';
export { M3, CEP, GOMME_DIP, ELLE, DENEME, orta, M3S };
const VIDA = { vida: { nesne: 'm518', dis: 'M5', boy: 18, alyan: 'alyan3' }, kisa: { nesne: 'm36', dis: 'M3', boy: 6, alyan: 'alyan2' }, somun: { ic: 9, flans: 5, r: 2.5, kalin: 1, sac: 3 }, duvar: 3, kalin: 10 };
/** Dikişler [x, y, z]: önde, yanda, arkada birer delik. G pirinç somunun ağzı: dilin yüzünden 0,25 mm yüksek halkanın üstü; D üstüne binen kenarın dış yüzü. n: dışa yön (yazmıyorsa düz) */
const D1 = { G: [[47.85, 482.5, 83.5], [123.5, 482.5, 0], [47.85, 482.5, -83.5]], D: [[47.85, 482.5, 85], [125, 482.5, 0], [47.85, 482.5, -85]] }, kaldir = (l, y) => l.map(([a, , c]) => [a, y, c]), D2 = { G: kaldir(D1.G, 640), D: kaldir(D1.D, 640) };
const D3 = { G: [[48.14, 797.5, 83.61], [123.96, 797.5, 0], [48.14, 797.5, -83.58]], D: [[48.14, 797.47, 85.11], [125.45, 797.38, 0], [48.14, 797.48, -85.08]], n: [[0, -0.018, 1], [0.997, -0.077, 0], [0, -0.014, -1]] }, DUZ = [[0, 0, 1], [1, 0, 0], [0, 0, -1]];
const yana = (s, [x, y, z]) => [s * x || 0, y, z], dikis = (is, no, d, s, bant, es) => d[is === 'gomme' ? 'G' : 'D'].map((p, i) => ({ no: no + i, is, p: yana(s, p), n: yana(s, (d.n || DUZ)[i]), es: { bant, no: es + i } }));
/** Ortadaki dikey dikiş (x −6): sağın dili altta, solun kenarı üstte. d: [y, z] */
const ortada = (is, no, d, bant, es, e = 0) => d.map(([y, z], i) => ({ no: no + i, is, p: [-6, y, z], n: [0, e, Math.sign(z)], es: { bant, no: es + i } }));
const on = (l) => l, arka = (l) => l.map(([y, z]) => [y, -z]), AG = [[330, 81.44], [420, 82.71]], AD_ = [[329.98, 82.94], [419.98, 84.21]], duz = (y, z) => y.map((v) => [v, z]), OG = [[865, 84.81], [955, 86.41]], OD = [[864.97, 86.31], [954.97, 87.91]];
const brk = (s, x, y, ad) => ({ no: 1, is: 'braket', p: [s * x, y, 0], n: [s, 0, 0], es: { parca: `Govde braketi ${s > 0 ? 'sag' : 'sol'} ${ad}` } });
/** Yanda durulan yer ve tutma yeri. y: bandın alt kenarı */
const ortak = (s, k, ust) => { const bb = GOVDE['govde' + k.toUpperCase()].bb, y = bb[1], h = bb[4] - bb[1]; return { k, kod: 'govde' + k.toUpperCase(), cad: GOVDE['govde' + k.toUpperCase()].ad, ...VIDA, it: [s, 0, 0], yolu: [[150, 0]], bb, kenar: [['orta kenar', [-s, 0, 0.95]], ['dış yan', [0.95 * s, 0, 0]]], yan: { it: [s * 345, y + h / 2 - 20, -30], ust: [s * 70, y + h + ust, 0], on: [s * 60, y + h / 2, 330], [s > 0 ? 'sol' : 'sag']: [-s * 330, y + h / 2 + 10, 0] }, tut: [[s * 40, 50, 0], [s * (bb[3] - bb[0]) / 2 - s * 8, -h / 2 + 45, 30]], takoz: [] }; };
const R = { mor: ['#9a86d8', 'Mor', '#3d2c7d', '#5b45a3', '#2c2160'], pembe: ['#d583ab', 'Pembe', '#7a2450', '#a8407a', '#571537'], sari: ['#cba24a', 'Sarı', '#6b4a08', '#94690f', '#4a3205'], yesil: ['#93a84a', 'Yeşil', '#3f4c12', '#5d6f1f', '#2b350a'], turkuaz: ['#4fa6a8', 'Turkuaz', '#0f4f52', '#1d7174', '#083638'], kiremit: ['#c9785c', 'Kiremit', '#6e2c16', '#97462b', '#4c1c0d'], mavi: ['#6f93d2', 'Mavi', '#1f3d73', '#33599c', '#152b52'], bordo: ['#b0687c', 'Bordo', '#5c1a2d', '#85304a', '#40101e'] }, renk = (r) => ({ renk: R[r][0], renkAd: R[r][1], koyu: R[r].slice(2) });
export const AS = { ...ortak(1, 'as', 110), ad: 'Alt bant sağ', eklenen: 'Alt sağ', es: 'al', kat: 0, ...renk('mor'), aday: ['al'],
  delik: [brk(1, 121.86, 425, 'y400'), ...ortada('gomme', 2, on(AG), 'al', 2, -0.014), ...ortada('gomme', 4, arka(AG), 'al', 4, -0.014), ...dikis('gomme', 6, D1, 1, 'us', 2)] };
/** Alt sol: dört vidanın ilkini kullanıcı takar, kalan üçü aynı hareketle */
export const AL = { ...ortak(-1, 'al', 110), ad: 'Alt bant sol', eklenen: 'Alt sol', es: 'as', kat: 0, ...renk('pembe'),
  delik: [brk(-1, 121.86, 425, 'y400'), ...ortada('dudak', 2, on(AD_), 'as', 2, -0.014), ...ortada('dudak', 4, arka(AD_), 'as', 4, -0.014), ...dikis('gomme', 6, D1, -1, 'ul', 2)] };
/** Uzatmalar: iki kat aynı iş. y: braket deliği ve ortadaki dikiş */
const uzatma = (s, ad, alt, ust, braket, y, sag, altK, ustK, etiket) => ({ toplu: true, etiket, delik: [brk(s, 125, braket, ad), ...dikis('dudak', 2, alt, s, altK, 6 + (altK[0] === 'a' ? 0 : 3)), ...(s > 0 ? [...ortada('gomme', 5, duz(y, 83.5), sag, 5), ...ortada('gomme', 7, duz(y, -83.5), sag, 7)] : [...ortada('dudak', 5, duz(y, 85), sag, 5), ...ortada('dudak', 7, duz(y, -85), sag, 7)]), ...dikis('gomme', 9, ust, s, ustK, 2)] });
const Y1 = [506.25, 616.25], Y2 = [663.75, 773.75];
export const US = { ...ortak(1, 'us', 110), ad: 'Uzatma 1 sağ', eklenen: 'Uzatma 1 sağ', es: 'ul', kat: 1, ...renk('sari'), aday: ['vs'], ...uzatma(1, 'y530', D1, D2, 555.25, Y1, 'ul', 'as', 'vs', '1') };
export const UL = { ...ortak(-1, 'ul', 110), ad: 'Uzatma 1 sol', eklenen: 'Uzatma 1 sol', es: 'us', kat: 1, ...renk('yesil'), ...uzatma(-1, 'y530', D1, D2, 555.25, Y1, 'us', 'al', 'vl', '1') };
export const VS = { ...ortak(1, 'vs', 110), ad: 'Uzatma 2 sağ', eklenen: 'Uzatma 2 sağ', es: 'vl', kat: 2, ...renk('turkuaz'), ...uzatma(1, 'y688', D2, D3, 712.75, Y2, 'vl', 'us', 'os', '2') };
export const VL = { ...ortak(-1, 'vl', 110), ad: 'Uzatma 2 sol', eklenen: 'Uzatma 2 sol', es: 'vs', kat: 2, ...renk('kiremit'), ...uzatma(-1, 'y688', D2, D3, 712.75, Y2, 'vs', 'ul', 'ol', '2') };
/** Üstteki dikiş (göğüs bandı) ve arka kapağın delikleri: bu bölümde boş kalır, numarası yok */
const UST = (s) => [{ p: [s * 78.03, 1011, 122.23], n: [0, -0.574, 0.819] }, { p: [s * 148.63, 1011, 17.87], n: [s * 0.973, -0.231, 0] }, { p: [s * 98, 1011, -86.5], n: [0, 0, -1] }], KAPAK = (l) => l.map(([x, y, z]) => ({ p: [x, y, -z], n: [0, -0.014, -1] }));
/** Orta sağ yerinden ACIK mm dışarıda bekler: hoparlörün telleri orada lehimlenir (öneri) */
export const ACIK = 120;
export const OS = { ...ortak(1, 'os', 60), ad: 'Orta bant sağ', eklenen: 'Orta sağ', es: 'ol', kat: 3, ...renk('mavi'), toplu: true, aday: ['ol'], yolu: [[200, ACIK], [ACIK, 0]],
  delik: [...dikis('dudak', 2, D3, 1, 'vs', 9), ...ortada('gomme', 5, OG, 'ol', 5, -0.018)], ek: [...UST(1), ...KAPAK([[0, 821, 83.91], [45, 821, 83.91], [74, 885, 84.81], [74, 965, 85.94]])] };
export const OL = { ...ortak(-1, 'ol', 60), ad: 'Orta bant sol', eklenen: 'Orta sol', es: 'os', kat: 3, ...renk('bordo'), toplu: true,
  delik: [...dikis('dudak', 2, D3, -1, 'vl', 9), ...ortada('dudak', 5, OD, 'os', 5, -0.018)], ek: [...UST(-1), ...KAPAK([[-45, 821, 83.91], [-74, 886, 84.83], [-74, 965, 85.94]])] };
/** Takma sırası (kayıttaki sıra: aşağıdan yukarı, her katta önce sağ) */
export const BANTLAR = [AS, AL, US, UL, VS, VL, OS, OL], HEPSI = BANTLAR.map((b) => b.k), bant = (k) => BANTLAR.find((b) => b.k === k), KATLAR = [[AS, AL], [US, UL], [VS, VL], [OS, OL]];
/** Cümlede "…nın" hâli: hangi komşunun somunu */
export const EKLI = { as: 'alt sağın', al: 'alt solun', us: 'uzatma 1 sağın', ul: 'uzatma 1 solun', vs: 'uzatma 2 sağın', vl: 'uzatma 2 solun', os: 'orta sağın', ol: 'orta solun' };
/** Yoklanan braket: sağda en alttaki. Ucundaki perçin somunun flanşı bandın iç yüzüne bakar */
export const BRAKET = { ad: 'Govde braketi sag y400', bb: GOVDE.braketK.bb, somun: 121.86 - VIDA.somun.ic };
/** Eteğin üst yüzü ile alt bandın alt kenarı arasındaki boşluk: karton (öneri) bunu doldurur. kutu: sağdaki şerit [x0, z0, x1, z1] */
export const KARTON = { h: 1, y: 262, kutu: [96, -30, 128, 30] };
/** Hoparlör, orta sağın iç yüzünde. c: hoparlörün ortası, d: içeri bakan yön (kap duvardan bu yöne doğru kurulur). vida: iki kelepçe vidasının başının oturduğu yer, tutunma: ucunun pirinç somuna girdiği boy. uc: hoparlörün iki lehim ucu (yeri temsilî, kayıtta yok) */
const HD = [0, 0.574, -0.819]; export const HOP = { d: HD, c: [45, 988.52, 92.17], kelepce: [45, 992.45, 86.55], vida: { 1: [76, 995.24, 82.58], 2: [14, 995.24, 82.58] }, boy: 20, tutunma: 5, alyan: 'alyan25', nesne: 'm320', uc: { 1: [52, 1004.2, 90.7], 2: [38, 1004.2, 90.7] } };
/** Hoparlörün kablosu AU3 (kablolar.json): iki damarlı kordon. boy kesilecek, yol robottaki; bas çizimin başladığı yer (traversin altında, temsilî), dinlen: lehimden önce uçların durduğu yer */
export const TEL = { kod: 'AU3', boy: 1030, yol: 824, kesit: '0,50', bas: [34, 1196, 30], cik: [40, 1165, 42], damar: { 1: { ad: 'artı', isaret: '+', renk: '#c8242b', dinlen: [150, 1040, 60] }, 2: { ad: 'eksi', isaret: '−', renk: '#24282c', dinlen: [128, 1034, 74] } } };
/** CAD ağından ölçülen yollar (sinama/blok10-arac/yol-olc.mjs); üretim yeniden ölçer, tutmazsa durur (govde-veri.js). ust, on: o yandan gelirken yerine kala takıldığı mm; ic, ters: içi dışa ve baş aşağı duruşta yandan gelirken takıldığı mm. bir mm fazlasında boş. kayma: üst bandın alttakinin vida deliği halkalarına değerek geldiği son yol (pay 0) */
export const OLCUM = { as: { on: 104, ic: 121, kac: 98.5 }, al: { on: 168, ic: 109, ters: 11 }, us: { ust: 172, on: 168, ic: 135, ters: 108 }, ul: { ust: 172, on: 168, ic: 123, ters: 84 }, vs: { on: 168, ic: 135, ters: 108 }, vl: { on: 168, ic: 123, ters: 84 }, os: { on: 168, ic: 112, ters: 116 }, ol: { on: 168, ic: 100, ters: 92 }, kayma: 51, dil: 0.25, kose: 1 };
/** Yerleşim (CAD ekseni). sehpa: bandın durduğu ayaklı tabla [x, z], üstü o bandın alt kenarıyla aynı yükseklikte; aday: seçerken yanındaki; tepsi [x, bandın alt kenarından aşağı, z]. Sol yanda x ters */
export const TEPSI = { x: 120, z: [0, 150] }, YERLESIM = { sehpa: [388, -312], aday: [388, -520], tepsi: [440, 60, 110], en: 222, boy: [-640, -200] };
export const hesap = (b = AS) => { const h = vidaHesap(b); return { ...h, dip: GOMME_DIP, delik: b.delik.length, gomme: b.delik.filter((d) => d.is === 'gomme').length + (b.ek?.length || 0), don: vidaOlc(b.vida).basR * 2, hopTut: HOP.boy }; };
