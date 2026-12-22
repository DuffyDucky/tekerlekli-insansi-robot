// İkinci dersin ölçüm devresi: durumdan (S) direnç ağı. Birinci dersin ağına eklenir; ekrandaki hiçbir değer elle yazılmaz.
//   yeni düğümler: 'on:<renk>' (ön motor fişinin arkası), 'bts:<pin>', 'bara:A1'…, 'ara:5V'…, 'sase' (metal iskelet), 'sase2'
import { DEVRELER, devreKur, OHM } from '../devre.js';
export const OHM2 = {
  kalin: 0.02,        // 65 cm 12 AWG ≈ 0,004 Ω + iki sıkma (hesap)
  kopru: 0.01,        // 5 cm 12 AWG köprü + iki pabuç
  kart: 20000,        // sürücü kartında B+ ile B− arası (kondansatör dolduktan sonra): VARSAYIM
  mantik: 5000,       // VCC ile GND arası, küçük çip: VARSAYIM
  giris: 100000,      // RPWM / LPWM / EN girişleri ile GND arası: VARSAYIM
  is: 10000,          // R_IS ve L_IS ile GND arası: bu kartların çoğunda bildirilen değer (üstünde 103 yazar), bazılarında 1000; Lale'nin kartı ÖLÇÜLMEDİ (T6)
  en: 10000,          // arayüz kartı: EN düğümü 10 kΩ → GND (kayıt)
  sase: 0.05,
};
/** S.ariza (yalnız sınama): { kopuk: ['on-kirmizi', 'g13-arti', 'in1' …], kisa: [[düğüm, düğüm]] } */
export function devre2(S) {
  const ar = S.ariza || {}, k = devreKur({ ...S, onfis: 'cikik' }), kop = (x) => ar.kopuk?.includes(x), A = S.a || {}, B = S.b || {};
  for (const r of ['kirmizi', 'beyaz']) if (A['on-' + r] && S.onek?.[r] === 'bitti' && !kop('on-' + r)) k.push(['on:' + r, A['on-' + r], OHM.tel]);
  if (S.onfis === 'takili') k.push(['on:kirmizi', 'on:beyaz', OHM.sargi]);
  for (const x of ['g13-arti', 'g13-eksi']) if (A[x] && B[x] && !kop(x)) k.push([A[x], B[x], OHM2.kalin]);
  for (let i = 1; i < 4; i++) k.push([`bara:A${i}`, `bara:A${i + 1}`, OHM2.kopru]); for (let i = 1; i < 5; i++) k.push([`bara:Y${i}`, `bara:Y${i + 1}`, OHM2.kopru]);
  for (const x of ['in1', 'in2', 'vcc', 'gnd']) if (A[x] && B[x] && !kop(x)) k.push([A[x], B[x], OHM.tel]);
  if (A.en) for (const p of /EN$/.test(A.en) ? ['bts:R_EN', 'bts:L_EN'] : [A.en, A.en.replace('R_', 'L_')]) if (!kop('en') && !kop('en:' + p.split(':')[1])) k.push([p, B.en || 'hava:en', OHM.tel]);
  k.push(['bts:B+', 'bts:B-', OHM2.kart], ['bts:GND', 'bts:B-', 0.05], ['bts:VCC', 'bts:GND', OHM2.mantik], ['ara:EN', 'ara:GND', OHM2.en], ['ara:EN', 'ara:EN.sol', 0.02], ['ara:5V', 'ara:5V.sol', 0.02], ['ara:GND', 'ara:GND.sol', 0.02], ['sase', 'sase2', OHM2.sase]);
  for (const p of ['RPWM', 'LPWM', 'R_EN', 'L_EN']) k.push(['bts:' + p, 'bts:GND', OHM2.giris]); for (const p of ['R_IS', 'L_IS']) k.push(['bts:' + p, 'bts:GND', ar.is ?? OHM2.is]);
  for (const [a, b] of ar.kisa || []) k.push([a, b, 0.05]);
  return k;
}
DEVRELER['sag-surucu'] = devre2;
