// Çevirme işlerinin gerçek ölçüsü ve dönüş yönü. Saf hesap (three yok): etkilesim.js oynatır, metin.js yönü yazar, sinama/mantik.mjs denetler.
import { M4, M3, ISO4026, KAPLIN } from './duzeltme.js';
const PI = Math.PI, sik = (x) => Math.max(0, Math.min(1, x)), yum = (t) => t * t * (3 - 2 * t);
/** Dışa bakan eksende (+X) dönme işareti: sağ dişte eksi, yani dışarıdan bakınca saat yönü, içeri ilerletir (sıkar) */
export const SIK_YON = -1;
export const yonSozu = (ters) => ((ters ? -SIK_YON : SIK_YON) < 0 ? 'saat yönünde' : 'saat yönünün tersine');
/** d0 → d1: baş (ya da somun) ile oturduğu yüz arasındaki açıklık (mm). adim: diş. tur: elin kaç tam dairesi. kisa: aynı vidanın sonrakileri, el daha az döner (ekranda 'hızlandırıldı'). tam: vidanın kaç turu (yalnız uzun sıkmada; el ilk `once` turu bire bir çevirir, sonra hızlanır) */
export function cevirme(is, S, O) {
  const [a] = is.id.split(':'), D = O.deney, N = O.somun, set = ISO4026[KAPLIN.setD].adim;
  return { 'm4-somun': { d0: N.bas, d1: N.elle, adim: M4.adim, tur: is.no ? 1 : 2 }, 'm4-sik': { d0: N.elle, d1: 0, adim: M4.adim, tur: N.tur, tam: N.tur, once: is.no ? 1 : 2 },
    'deney-6': { d0: D.m36.boy, d1: D.m36.bosluk, adim: M3.adim, tur: 2 }, 'deney-cikar': { d0: D.m36.bosluk, d1: D.m36.boy, adim: M3.adim, tur: 1.2 }, 'deney-5': { d0: D.m35.boy, d1: D.m35.bosluk, adim: M3.adim, tur: 1.5 }, 'deney-geri': { d0: D.m35.bosluk, d1: D.m35.boy, adim: M3.adim, tur: 1.2 },
    'm3-koy': { d0: 3, d1: 0.75, adim: M3.adim, tur: S.m3.every((x) => x === 'yok') ? 1.5 : 0.5, kisa: S.m3.some((x) => x !== 'yok') }, 'm3-sik': { d0: 0.75, d1: 0, adim: M3.adim, tur: S.m3.every((x) => x !== 'siki') ? 0.75 / M3.adim : 0.6, kisa: S.m3.some((x) => x === 'siki') }, 'set-sik': { d0: 1.3, d1: 0, adim: set, tur: 1.5 }, 'tc-koy': { d0: 9.2, d1: 1.05, adim: M4.adim, tur: 1.5 }, 'tc-sik': { d0: 1.05, d1: 0, adim: M4.adim, tur: 1.5 },
    'sok-tc': { d0: S.tc === 'elle' ? 1.05 : 0, d1: 9.2, adim: M4.adim, tur: 1.5 }, 'sok-set': { d0: 0, d1: 1.3, adim: set, tur: 1 }, 'sok-m3': { d0: S.m3[is.no] === 'siki' ? 0 : 0.75, d1: 3, adim: M3.adim, tur: 0.8 } }[a];
}
/** Vidanın dönmesi (radyan, +X ekseninde) */
export const donme = (P, k, ters) => Math.abs(P.d0 - P.d1) * k / P.adim * 2 * PI * (ters ? -SIK_YON : SIK_YON);
/** Uzun sıkmada elin bir turu vidanın kaç turu sayılır: önce 1, sonra 6'ya kadar, dayanmaya yakın yine 1 */
export function hizli(P, k) { if (!P.tam) return 1; const n = k * P.tam; return 1 + 5 * yum(sik((n - P.once) / 1.2)) * yum(sik((P.tam - 0.7 - n) / 1.2)); }
