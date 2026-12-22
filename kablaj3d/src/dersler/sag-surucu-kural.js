// İkinci dersin elektrik kuralları: hangi tel hangi uca girer, yanlışsa ne olur. Saf mantık (three yok, DOM yok); doğru yerler kayıttan (veri) gelir.
import { gorevler } from '../kurallar.js';

export function dogruMu(veri, kimlik, ucId) { return veri.teller.find((t) => t.kimlik === kimlik).hedefler.includes(ucId); }

const TERS_B = 'B+ ile B− ters girerse sürücü ilk anda yanar.';
/** Kalın 12 V telleri */
function kalin(t, u) {
  const arti = t.rol === '12 V';
  if (u.parca === 'bts') {
    if (u.tur === 'vidali') return u.anahtar[0] === 'M' ? `${u.yazi} motorun çıkışı. ${arti ? '12 V buraya girerse motor denetimsiz döner' : 'Toprak buraya girerse ilk komutta kısa devre olur'}, sürücü yanar.` : `${u.yazi} ${arti ? 'eksi' : 'artı'} girişi. ${TERS_B}`;
    return arti ? `${u.yazi} ince bir sinyal pini. 12 V bu kartı ve ESP32’yi yakar.` : `${u.yazi} ince bir sinyal pini. Motorların dönüş akımı bu pinden geçemez, kart yanar.`;
  }
  if (u.parca === 'bara') {
    if ((u.anahtar[0] === 'A') !== arti) return arti ? 'Y saplamaları toprak barası. 12 V teli buraya girerse akü kısa devre olur.' : 'A saplamaları 12 V barası. Toprak teli buraya girerse akü kısa devre olur.';
    return `${u.yazi} de aynı baraya bağlı, ama orası ${{ A1: 'sol sürücünün', A3: 'baraya gelen besleme telinin', A4: 'ince algı telinin', Y1: 'sol sürücünün', Y3: 'aküden gelen telin', Y4: 'kafanın', Y5: 'göğüs ekranının' }[u.anahtar]} yeri. Sağ sürücü ${arti ? 'A2' : 'Y2'}’ye bağlanır.`;
  }
  return arti ? `Burası ${u.parca === 'esp' ? 'ESP32' : 'arayüz kartı'}. 12 V bu kartı yakar.` : `Burası ${u.parca === 'esp' ? 'ESP32' : 'arayüz kartı'}. Kalın toprak teli buraya gitmez, motor akımı kartı yakar.`;
}
/** Burulmuş iki motor teli */
function cift(t, u) {
  const arti = t.rol === 'motor +';
  if (u.parca === 'bts') {
    if (u.tur !== 'vidali') return `${u.yazi} ince bir sinyal pini. Motorun akımı bu pini ve kartı yakar.`;
    if (u.anahtar[0] === 'M') return `Bu teller motorların ${arti ? 'artısı' : 'eksisi'}. ${u.yazi} ağzına girerse sağ tekerlekler ters yöne döner.`;
    return u.anahtar === 'B+' ? 'B+ 12 V girişi. Motor telleri buraya girerse sürücü devre dışı kalır, motorlar durdurulamaz.' : 'B− toprak girişi. Motor telleri buraya girerse sürücü motorları yönetemez, kısa devre olabilir.';
  }
  if (u.parca === 'bara') return u.anahtar[0] === 'A' ? 'Burası 12 V barası. Motor doğrudan buraya bağlanırsa durdurulamaz.' : 'Burası toprak barası. Motor sürücüden geçmeden bağlanırsa kısa devre olabilir.';
  return `Burası ${u.parca === 'esp' ? 'ESP32' : 'arayüz kartı'}. Motorun akımı bu kartı yakar.`;
}
const AD = { in1: 'RPWM', in2: 'LPWM' }, YER = { in1: 'D27', in2: 'D14' };
/** İnce sinyal telleri */
function ince(t, u) {
  const k = t.kimlik, a = u.anahtar;
  if (k === 'is') return (u.parca === 'bts' && /_IS$/.test(a)) || a === 'IS' ? 'Yeri burası, ama şimdi takılmaz. Önce ölçtüğün direnç proje sorumlusuna bildirilecek.' : 'Bu tel yalnız akım ölçümü içindir. Şimdi hiçbir yere takılmaz, boşta duracak.';
  if (u.parca === 'bara') return a[0] === 'A' ? 'Burası 12 V barası. İnce tel buraya girerse bağlı olduğu kart yanar.' : k === 'gnd' ? 'Burası motor akımının toprağı. Sinyalin toprağı arayüz kartındaki GND pinine gider.' : 'Burası toprak barası. Bu tel buraya girerse kısa devre olur.';
  if (u.parca === 'bts') {
    if (u.tur === 'vidali') return a === 'B-' ? (k === 'gnd' ? 'B− motor akımının kalın yolu. Sinyalin toprağı ince GND pinine takılır.' : 'B− kalın toprak vidası. Bu ince tel buraya girerse kısa devre olur.') : `${u.yazi} vidasında 12 V olur. İnce tel buraya girerse bağlı olduğu kart yanar.`;
    if (/_IS$/.test(a)) return { en: 'EN ile IS yer değişirse sürücü hiç açılmaz ve akım ölçüm çıkışı zorlanır.', vcc: `${u.yazi} sürücünün akım ölçüm çıkışı. 5 V buraya girerse sürücü bozulur.`, gnd: `${u.yazi} sürücünün akım ölçüm çıkışı. Toprağa bağlanırsa akım hiç ölçülemez.` }[k] || `${u.yazi} bir çıkış. ESP32’nin komut çıkışıyla çarpışır, ikisi de bozulabilir.`;
    if (k === 'vcc') return a === 'GND' ? 'VCC ile GND ters girerse sürücünün küçük çipi yanar.' : /EN$/.test(a) ? `${u.yazi} sürücüyü açan pin. 5 V doğrudan gelirse sürücü hep açık kalır, kapatılamaz.` : `${u.yazi} komut pini. 5 V doğrudan gelirse motorlar kendiliğinden döner.`;
    if (k === 'gnd') return a === 'VCC' ? 'VCC ile GND ters girerse sürücünün küçük çipi yanar.' : /EN$/.test(a) ? `${u.yazi} sürücüyü açan pin. Toprağa bağlanırsa sürücü hiç açılmaz.` : `${u.yazi} komut pini. Toprağa bağlanırsa komut sürücüye ulaşmaz.`;
    if (k === 'en') return a === 'VCC' ? 'VCC 5 V girişi. Sürücü hep açık kalır, ESP32 onu kapatamaz.' : a === 'GND' ? 'GND toprak pini. Sürücü hiç açılmaz.' : `${u.yazi} komut pini. EN ile karışırsa motorlar sürücü açılır açılmaz döner.`;
    if (/PWM$/.test(a)) return 'RPWM ile LPWM yer değişirse sağ tekerlekler ters döner, robot düz gidemez.';
    return a === 'VCC' ? 'VCC pininde 5 V olur. ESP32’den gelen tel buraya girerse ESP32’nin pini yanar.' : a === 'GND' ? 'GND toprak pini. ESP32’nin komut pini kısa devre olur.' : `${u.yazi} sürücüyü açan pin. Komut teli ${AD[k]} pinine takılır, yoksa motor kesik kesik çalışır.`;
  }
  if (u.parca === 'ara') {
    if (/\.sol$/.test(a)) return 'Burası SOL sürücünün başlığı. Bu tel sağ sürücünün, yanındaki öbür dörtlü başlığa takılır.';
    if (AD[k]) return `Komut telleri arayüz kartına uğramaz. ${t.ad} ESP32’de ${YER[k]} pinine gider.`;
    if (a === 'IS') return `${u.yazi} akım ölçümünün girişi. ${k === 'vcc' ? '5 V buraya girerse ölçüm bozulur, ESP32 zarar görebilir.' : k === 'gnd' ? 'Toprağa bağlanırsa akım hiç ölçülemez.' : 'EN teli buraya girerse sürücü açılmaz.'}`;
    if (k === 'vcc') return a === 'GND' ? 'Burası toprak. 5 V teli buraya girerse 5 V hattı kısa devre olur.' : 'EN sürücüyü açan hat. 5 V buraya girerse sürücü hep açık kalır, ESP32’nin pini de yanabilir.';
    if (k === 'gnd') return a === '5V' ? 'Burada 5 V var. Toprak teli buraya girerse 5 V hattı kısa devre olur.' : 'EN sürücüyü açan hat. Toprağa bağlanırsa sürücü hiç açılmaz.';
    return a === '5V' ? 'Burada 5 V var. Sürücü hep açık kalır, ESP32 onu kapatamaz.' : 'Burası toprak. EN teli buraya girerse sürücü hiç açılmaz.';
  }
  // ESP32
  if (k === 'vcc') return a === 'VIN' ? 'VIN de 5 V ama USB takılınca iki besleme karşılaşır. Sürücünün 5 V’u arayüz kartından gelir.' : /^GND/.test(a) ? 'GND toprak pini. 5 V teli buraya girerse kısa devre olur.' : 'ESP32’nin pinleri 3,3 V ile çalışır. 5 V bu pini yakar.';
  if (k === 'gnd') return /^GND/.test(a) ? 'Burası da toprak, ama bu telin yeri arayüz kartındaki GND pini.' : a === 'VIN' || a === '3V3' ? `${u.yazi} besleme pini. Toprak teli buraya girerse kısa devre olur.` : 'Toprak teli buraya girerse ESP32’nin bu pini kısa devre olur.';
  if (k === 'en') return a === 'D13' ? 'D13 bu hattı sürer, ama arada arayüz kartı var. EN teli karttaki EN pinine takılır, 10 kΩ’luk direnç orada.' : `EN teli ESP32’ye değil, arayüz kartındaki EN pinine gider. ${u.yazi === 'EN' ? 'Buradaki EN, ESP32’nin kendi yeniden başlatma pini.' : 'Yoksa sürücü açılmaz.'}`;
  if (a === 'D27' || a === 'D14') return 'RPWM ile LPWM yer değişirse sağ tekerlekler ters döner, robot düz gidemez.';
  if (a === 'VIN' || a === '3V3') return `${u.yazi} besleme pini. Komut teli buraya girerse motorlar kendiliğinden döner.`;
  if (/^GND/.test(a)) return 'GND toprak pini. Komut teli buraya girerse motorlar hiç dönmez.';
  if (a === 'D15' || a === 'RX2') return `${u.yazi} arka motorun sayım pini, birinci derste taktın. Bu telin yeri ${YER[k]}.`;
  return `${u.yazi} ${u.bos ? 'boş kalacak bir pin' : gorevler[a] + ' pini'}. Bu telin yeri ${YER[k]}.`;
}
/** Yanlış uç için en çok üç kısa cümle: ne ve neden. Doğru uçta null. */
export function sebep(veri, kimlik, ucId) {
  const t = veri.teller.find((x) => x.kimlik === kimlik), u = veri.uclar.find((x) => x.id === ucId);
  if (!t || !u) throw new Error(`bilinmeyen çift: ${kimlik} / ${ucId}`);
  if (t.hedefler.includes(ucId)) return null;
  return (t.kablo === 'G13' ? kalin : t.kablo === 'M03' ? cift : ince)(t, u);
}

const cumle = (s) => s.split(/[.!?](?:\s|$)/).filter((x) => x.trim()).length;
/** Üretim denetimi: her bağlama işi kayıtla aynı mı, her telin iki ucu da bağlanıyor mu, IS teli gerçekten boşta mı, köprüler ve pabuç sırası doğru mu. */
export function adimDenetle(ADIMLAR, veri) {
  const hata = [], bagli = {}; let isOlculdu = false, etiketli = false, yalitim = new Set();
  for (const a of ADIMLAR) for (const b of a.bekle) {
    if (b.tur === 'olc' && /_IS$/.test(b.hedef)) isOlculdu = true;
    if (b.tur === 'etiket') { if (!isOlculdu) hata.push(`${a.id}: IS teli ölçülmeden etiketleniyor`); etiketli = true; }
    if (b.tur === 'kapak') { const [x, y] = [b.nesne, b.hedef].map((s) => s.split(':')[1]); if (x !== y) hata.push(`${a.id}: ${x} makaronu ${y} teline`); yalitim.add(y); }
    if (b.tur === 'esle' && b.nesne.split(':')[1] !== b.hedef.split(':')[1]) hata.push(`${a.id}: uzatma rengi değişiyor`);
    if (b.tur === 'esle' && !['kirmizi', 'beyaz'].includes(b.hedef.split(':')[1])) hata.push(`${a.id}: enkoder teli uzatılıyor`);
    if (b.tur !== 'bagla') continue;
    const k = b.nesne.split(':')[1], t = veri.teller.find((x) => x.kimlik === k); if (!t) { hata.push(`${a.id}: tel yok: ${k}`); continue; }
    if (!t.hedefler.includes(b.hedef)) hata.push(`${a.id}: ${k} → ${b.hedef}, kayıtta ${t.hedefler.join(' / ') || 'boşta'}`);
    (bagli[k] ||= []).push(b.hedef);
  }
  for (const t of veri.teller) { const l = bagli[t.kimlik] || []; if (t.bekler) { if (l.length) hata.push(`${t.kimlik}: ölçüm bildirilmeden takılıyor`); if (!etiketli) hata.push(`${t.kimlik}: etiketlenmiyor`); continue; } for (const [y, u] of [['bir', t.a], ['öbür', t.b]]) if (u.length && !l.some((x) => u.includes(x))) hata.push(`${t.ad}: ${y} ucu hiçbir adımda bağlanmıyor`); }
  if (yalitim.size !== 4 || ['kirmizi', 'beyaz'].some((r) => yalitim.has(r))) hata.push('dört enkoder ucunun hepsi yalıtılmıyor: ' + [...yalitim]);
  for (const a of ADIMLAR) for (const t of [a.talimat, ...a.bekle.map((b) => b.talimat)].filter(Boolean)) if (cumle(t) > 2) hata.push(`${a.id}: talimat iki cümleden uzun`);
  return hata;
}
