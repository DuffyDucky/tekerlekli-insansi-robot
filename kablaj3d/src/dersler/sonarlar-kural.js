// On birinci dersin elektrik kuralları: sonarın dört ucu nereye girer, yanlışsa ne olurdu. Her söz iki şey söyler: ne yaptın, ne olurdu. Doğru yerler kayıttan (veri) gelir.
export { dogruMu } from './ana-hat-kural.js';
export const BANT11 = { bolucu: [14000, 15400] };
const YAN = { S: 'sağ', O: 'orta', L: 'sol' }, BAS = { S: 'S-SAĞ', O: 'S-ORTA', L: 'S-SOL' }, KANAL = { S: 'K10', O: 'K11', L: 'K12' }, KIM = { 1: 'S', 2: 'O', 3: 'L' }, UC = { v: 'VCC', t: 'Trig', e: 'Echo', g: 'GND' };
const EK = { 0: 'a', 1: 'e', 2: 'ye', 3: 'e', 4: 'e', 5: 'e', 6: 'ya', 7: 'ye', 8: 'e', 9: 'a', 10: 'a', 11: 'e', 12: 'ye', 13: 'e', 14: 'e', 15: 'e' };
/** Sonar tarafı: [tel ucu][pin] */
const PIN = {
  v: { GND: '5 V telini Gnd pinine takardın. Besleme ters olurdu, sonar ilk elektrikte bozulurdu.', Trig: '5 V telini Trig pinine takardın. Sonar beslenmez, sorusu da hep açık kalırdı.', Echo: '5 V telini Echo pinine takardın. Echo bir çıkıştır: 5 V ile çarpışır, sonar bozulabilirdi.' },
  g: { VCC: 'Toprak telini Vcc pinine takardın. Besleme ters olurdu, sonar ilk elektrikte bozulurdu.', Trig: 'Toprak telini Trig pinine takardın. Sonarın eksisi açıkta kalır, hiç çalışmazdı.', Echo: 'Toprak telini Echo pinine takardın. Çıkış toprağa kısa devre olur, sonar ısınırdı.' },
  e: { VCC: 'Echo telini Vcc pinine takardın. Cevap pini boşta kalır, program önünde engel yok sanırdı.', Trig: 'Echo telini Trig pinine takardın. Cevap hiç gelmez, program önünde engel yok sanırdı.', GND: 'Echo telini Gnd pinine takardın. Cevap hep sıfır okunur, robot engeli görmezdi.' },
  t: { VCC: 'Trig telini Vcc pinine takardın. 5 V servo kartının ince çıkışına girer, onu bozabilirdi.', Echo: 'Trig telini Echo pinine takardın. İki çıkış karşı karşıya gelir, ikisi de zorlanırdı.', GND: 'Trig telini Gnd pinine takardın. Servo kartının çıkışı toprağa kısa devre olurdu, sonara soru gitmezdi.' },
};
const kanal = (n, d) => { const b = `K${n}’${EK[n]} takardın.`, k = n <= 3 ? 'sağ kolun' : n >= 5 && n <= 8 ? 'sol kolun' : n === 4 || n === 9 ? 'kafanın' : n <= 12 ? `${{ 10: 'sağ', 11: 'orta', 12: 'sol' }[n]} sonarın` : null; return k ? `${b} Orası ${k} kanalı: ${n >= 10 ? `program ${{ K10: 'sağa', K11: 'ortaya', K12: 'sola' }[d]} sorunca bu sonar susardı` : 'sonar motorun komutunu alır, kendi sorusu boşa giderdi'}. Doğrusu ${d}.` : `${b} Orası boş bir kanal, program oraya soru göndermez: sonar hep susardı. Doğrusu ${d}.`; };
/** Kart tarafı */
function kart(t, y, u) {
  const p = u.anahtar, o = p[0] === 'P', g = p.at(-1), x = p.startsWith('5V') ? '5V' : p[0];
  if (u.parca === 'pca') return t === 't' ? kanal(+p.slice(1), KANAL[y]) : { v: '5 V telini servo kartının sinyal pinine takardın. 5 V o ince çıkışı bozabilirdi. Bu tel arayüz kartına gider.', e: 'Echo telini servo kartına takardın. İki çıkış karşı karşıya gelir, ikisi de zorlanırdı. Echo arayüz kartına gider.', g: 'Toprak telini sinyal pinine takardın. Sonarın eksisi açıkta kalır, çalışmazdı. Bu tel arayüz kartına gider.' }[t];
  if (t === 't') return `Trig telini arayüz kartına takardın. Orada soru gönderecek bir çıkış yok, sonar hiç ölçmezdi. Yeri servo kartında ${KANAL[y]}.`;
  if (o) return { v: `5 V telini ${p.slice(1)} pinine takardın. Sonar beslenmez, cevap da hiç gelmezdi.`, e: `Echo telini ${p.slice(1)} pinine takardın. Orası bölücünün çıkışı, doğruca ESP32’ye gider: pin 5 V görür, bozulurdu.`, g: `Toprak telini ${p.slice(1)} pinine takardın. Sonarın eksisi açıkta kalır, ESP32 de cevabı göremezdi.` }[t];
  if (t === 'v') return x === 'G' ? '5 V telini GND pinine takardın. Sonarın iki besleme ucu da eksiye gider, sonar çalışmazdı.' : x === 'E' ? '5 V telini Echo girişine takardın. Sonar beslenmez, cevap da hiç gelmezdi: program önünde engel yok sanırdı.' : `${YAN[g]} sonarın 5V pinine takardın. Elektrik aynı yerden gelir ama o sonara yer kalmaz. Üç pin birlikte ${BAS[y]} başlığında.`.replace(/^./, (c) => c.toLocaleUpperCase('tr'));
  if (t === 'g') return x === '5V' ? 'Toprak telini 5V pinine takardın. Sonarın beslemesi ters olur, ilk elektrikte bozulurdu.' : x === 'E' ? 'Toprak telini Echo girişine takardın. Sonarın eksisi 14,7 kΩ üstünden dönerdi, sonar çalışmazdı.' : `${YAN[g]} sonarın GND pinine takardın. Çalışırdı ama o sonara yer kalmaz. Üç pin birlikte ${BAS[y]} başlığında.`.replace(/^./, (c) => c.toLocaleUpperCase('tr'));
  return x === '5V' ? 'Echo telini 5V pinine takardın. Echo bir çıkıştır: 5 V ile çarpışır, sonar bozulabilirdi.' : x === 'G' ? 'Echo telini GND pinine takardın. Çıkış toprağa kısa devre olur, sonar ısınırdı.' : `${BAS[g]} pinine takardın, orası ${YAN[g]} sonarın girişi. Robot engeli yanlış yönde görür, yanlış yana kaçardı.`;
}
/** Yanlış uç için söz; doğru uçta null */
export function sebep(veri, kimlik, ucId) {
  const t = veri.teller.find((x) => x.kimlik === kimlik), u = veri.uclar.find((x) => x.id === ucId); if (!t || !u) throw new Error(`bilinmeyen çift: ${kimlik} / ${ucId}`); if (t.hedefler.includes(ucId)) return null; const y = KIM[kimlik[1]], c = kimlik[2];
  if (u.parca.startsWith('sn')) { const z = u.parca[2]; if (z !== y) return `${YAN[y]} sonarın telini ${YAN[z]} sonara takardın. Program sağı sorar, solu ya da ortayı ölçerdi: robot yanlış yana kaçardı.`.replace(/^./, (h) => h.toLocaleUpperCase('tr')); return PIN[c][u.anahtar]; } return kart(c, y, u);
}
void UC;
