// "Boyun" bölümünün ölçüleri ve yerleri (mm). three'siz: durum, sınama ve üretim de okur. Kaynaklar: referans/boyun.md.
// Boyun yereli (N): orijin traversin üst yüzünde, pan milinin ekseninde; eksenler CAD (x sağ, y yukarı, z öne). y(…) CAD yüksekliğini N'ye çevirir.
import { M6, TSOMUN, PROFIL, disPayi, onTakili } from '../duzeltme-iskelet.js';
import { M3, M4, ALYAN } from '../duzeltme.js';
import { GOVDE } from './govde-cad.js';
export { M6, M4, M3, TSOMUN, PROFIL };
export const TABAN = 1290, y = (cad) => cad - TABAN, OMUZ_IC = 70;
/** M3 DIN 985: 5,5 mm ağız, 4 mm yükseklik */
export const M3N = { ...M3, somunAF: 5.5, somunH: 4 };
export const PANVIDA = 8, RYVIDA = 10, BOYVIDA = 20, MILVIDA = 8, TILTVIDA = 16, SAPLAMA = 73, SAPDIS = 5.5, HORN_VIDA = 5;
/** Yatay düzlemdeki yerler [x, z] ve basan yüzün CAD yüksekliği */
export const PAN = { bas: 1324.6, mil: 1331.6, d: [[5, 34.95], [-5, -14.65], [-5, 34.95], [5, -14.65]] }, RY = { bas: 1342, d: [[24, 32], [-24, -24], [-24, 32], [24, -24]] }, BOY = { bas: 1299.6, sac: 9.6, d: [[40, 0], [-40, 0]] };
export const RALT = { yuz: 1354, gev: 9 }, RUST = { yuz: 1372, gev: 6 };
export const HORN = { y: [1334.6, 1337.9] }, MIL = { bas: 1342.9, k: 6.05, agiz: 1386, ic: 32 }, SAP = { alt: 1380.5, ust: 1453.4, r: 25 }, SOM = { pul: 1447.88, bas: 1448.38, ust: 1452.38 };
export const CATALTABAN = 1444.88, ADAPTOR = 1386;
/** Eğme servosu: mil ekseni (y, z), gövdenin altı, cıvatalar [y, z], başın altı ve somunun basan yüzü x */
export const TILT = { y: 1478.88, z: 25, x: 23.9, alt: GOVDE.tilt.bb[1], bas: 16.4, somun: 8.9, d: [[1483.88, 39.65], [1473.88, -9.95], [1473.88, 39.65], [1483.88, -9.95]] }, THORN = { x: [26.9, 30.2] };
/** Boyun traverse konunca kaçık durduğu yer: +x'e (alıştırma için) */
export const BASX = 8;
/** Bastırma halkası bu deliğe girer: dış bileziğin üstüne basar */
export const HALKA = { ic: 49.5, dis: 51.5, boy: 24 }, GOBEK = { ic: 41, dis: 44 };
export const TEPSI = { x: 334, z: [14, 402] }, RAF_Z = -190, RAF = { boy: 1085, mil: 1185, ust: 1280 };
export function hesap() {
  const b = disPayi(BOYVIDA, BOY.sac), bo = onTakili(BOYVIDA, BOY.sac), g = GOVDE, orta_ = (o) => +((o.enAz + o.enCok) / 2).toFixed(1), ortaZ = (g.mg.bb[2] + g.mg.bb[5]) / 2;
  return {
    boy: b, boyOn: bo, boyAcik: orta_(bo), panKacik: Math.round(2 * ortaZ), ryKacik: Math.abs(RY.d[0][1] + RY.d[1][1]), plkBos: Math.round(g.syuva.bb[5] + g.plaka.bb[2]), yanBos: OMUZ_IC - g.syuva.bb[3], milDerin: Math.round(MIL.agiz - MIL.bas - M3.basH), catDerin: Math.round(SOM.pul - MIL.bas - M3.basH), alyan: ALYAN[2.5].uzun,
    tiltBos: Math.round(TILT.alt - SOM.ust), tiltKacik: Math.round(2 * Math.abs(TILT.z - (g.tilt.bb[2] + g.tilt.bb[5]) / 2)), adaptor: +(CATALTABAN - ADAPTOR).toFixed(1), sapTas: Math.round(SAP.ust - SOM.ust), sapUst: +(SAP.ust - SOM.pul).toFixed(1), altDerin: RALT.yuz - g.ryuva.bb[1], bas: BASX, sapma: +(360 / 25).toFixed(1),
  };
}
