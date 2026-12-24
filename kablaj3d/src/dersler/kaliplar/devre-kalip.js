// Kalıp derslerinin ölçüm devresi: ikinci dersin ağı + dersin telleri (SAHNE.teller) + yeni kartların iç dirençleri. Ekrandaki hiçbir değer elle yazılmaz.
//   yeni düğümler: 'espk:<pin>' (ESP32 kartının üstündeki lehim: taşıyıcının deliğiyle aynı nokta), '<fiş>:<renk>', '<parça>:<uç>', '<tel>:a' / '<tel>:b' (sigorta yuvasının iki kontağı; a kaynak yanı), 'uc:<tel>' (boştaki uç)
import { DEVRELER, OHM, YER_ADI } from '../../devre.js';
import { devre2, OHM2 } from '../sag-surucu-devre.js';
export const OHM3 = { ...OHM2, tel16: 0.02, xlGiris: 20000 /* IN+ ile IN−, kondansatör dolunca: VARSAYIM */, xlCikis: 5000 /* OUT+ ile OUT−: VARSAYIM */, xlOrtak: 0.02 /* IN− ile OUT− ortak: yaygın düzen, kart gelince ölçülecek */ };
/** S.ariza: { kopuk: [tel], kisa: [[a, b]], is, dolu: [tel] (yuvada sigorta unutulmuş), direncYok (TX2'nin 1 kΩ'u unutulmuş), ekTers (ek 3V3 ile ek GND köprüleri ters lehimli) } (yalnız sınama) */
export function devreKalip(D) {
  return (S) => {
    const ar = S.ariza || {}, kop = (x) => ar.kopuk?.includes(x), k = devre2(S).filter(([a, b]) => !(a === 'esp:TX2' && b === 'yuva:TX2'));
    k.push(['esp:TX2', 'yuva:TX2', ar.direncYok ? 0.02 : OHM.seri], ...[['3V3', '3V3.2'], ['3V3', '3V3.3'], ['GND.sag', 'GND.3'], ['GND.sag', 'GND.4']].filter(([, p]) => !kop(p)).map(([q, p]) => ['esp:' + (ar.ekTers ? { '3V3': 'GND.sag', 'GND.sag': '3V3' }[q] : q), 'esp:' + p, 0.02]));
    for (const p of ['D25', 'D26', 'D27', 'D14']) k.push(['esp:' + p, 'yuva:' + p, 0.02]); for (const p of ['3V3', 'D15', 'D2', 'D4', 'RX2', 'TX2', 'D5', 'D18']) k.push(['espk:' + p, 'yuva:' + p, 0.02]);
    for (const [t, o] of Object.entries(D.teller)) {
      const A = o.bas ? `${o.bas[0]}:${o.bas[1]}` : S.a?.[t], B = S.b?.[t] || (o.cift && S.b?.[o.cift]), R = o.r > 2 ? OHM2.kalin : o.r > 1.1 ? OHM3.tel16 : OHM.tel; if (!A || kop(t)) continue; const son = B || 'uc:' + t, iki = o.ucA === 'catal' ? [A, A.replace('R_', 'L_')] : [A];
      for (const a of iki) { if (kop(t + ':' + a.split(':')[1])) continue; if (S.yuva?.[t]) { const [ka, kb] = o.yuva.uc === 'a' ? [a, son] : [son, a]; k.push([ka, t + ':a', 0.02], [t + ':b', kb, R]); if (ar.dolu?.includes(t)) k.push([t + ':a', t + ':b', 0.02]); } else k.push([a, son, R]); }
    }
    for (const [f, o] of Object.entries(D.fisler || {})) if (!S.fisK?.[f]) { k.push([f + ':kirmizi', f + ':beyaz', OHM.sargi]); if (o.enkoder) k.push([f + ':mavi', f + ':siyah', OHM.enkoder], [f + ':sari', f + ':mavi', OHM.cikis], [f + ':yesil', f + ':mavi', OHM.cikis]); }
    for (const [p, o] of Object.entries(D.parcalar || {})) {
      const q = (u) => p + ':' + u; if (o.model === 'bts7960') { k.push([q('B+'), q('B-'), OHM2.kart], [q('GND'), q('B-'), 0.05], [q('VCC'), q('GND'), OHM2.mantik]); for (const u of ['RPWM', 'LPWM', 'R_EN', 'L_EN']) k.push([q(u), q('GND'), OHM2.giris]); for (const u of ['R_IS', 'L_IS']) k.push([q(u), q('GND'), ar.is ?? OHM2.is]); }
      if (/^xl4016/.test(o.model)) k.push([q('IN+'), q('IN-'), OHM3.xlGiris], [q('OUT+'), q('OUT-'), OHM3.xlCikis], [q('IN-'), q('OUT-'), OHM3.xlOrtak]);
    }
    for (const [a, b] of ar.kisa || []) k.push([a, b, 0.05]); return k;
  };
}
const UC_AD = {}, RN = { kirmizi: 'kırmızı', beyaz: 'beyaz', sari: 'sarı', yesil: 'yeşil', mavi: 'mavi', siyah: 'siyah' };
export const devreEkle = (kimlik, D) => {
  DEVRELER[kimlik] = devreKalip(D);
  for (const [f, o] of Object.entries(D.fisler || {})) YER_ADI[f] = (u) => `${o.kisa} sol fişte ${RN[u]} telin deliği`;
  for (const [p, o] of Object.entries(D.parcalar || {})) if (o.yerde) YER_ADI[p] = (u) => `${o.yerde} ${u.replace('-', '−')} ${/[+-]$/.test(u) ? 'vidası' : 'pini'}`;
  for (const [t, o] of Object.entries(D.teller)) { if (o.yuva) YER_ADI[t] = (u) => `${o.yuva.soz} sigorta yuvasının ${(o.yuva.yan || ['geliş yanı', 'gidiş yanı'])[u === 'a' ? 0 : 1]}`; }
  for (const [t, o] of Object.entries(D.teller)) UC_AD[t] = o.ad; YER_ADI.esp = (u) => `ESP32’de ${/^(3V3\.2|GND\.3)$/.test(u) ? 'ek ' : ''}${u.replace(/\..*/, '')} pini`; YER_ADI.espk = (u) => `ESP32’nin üstünde ${u} lehimi`; YER_ADI.uc = (u) => (UC_AD[u] ? `${(/^(ÇEV|ESP)/.test(UC_AD[u]) ? UC_AD[u] : UC_AD[u][0].toLocaleLowerCase('tr') + UC_AD[u].slice(1)).replace(/ teli( \(\w+\))?$/, ' telinin$1')} boştaki ucu` : 'boşta duran tel ucu');
};
