// Üçüncü dersin elektrik kuralları: hangi tel hangi uca girer, yanlışsa ne olur. Doğru yerler kayıttan (veri) gelir; sağ tarafın pinleri burada yanlış cevaptır.
import { gorevler } from '../kurallar.js';
export function dogruMu(veri, kimlik, ucId) { return veri.teller.find((t) => t.kimlik === kimlik).hedefler.includes(ucId); }
/** Sağ tarafın aynı işi yapan pini: ezberden takılınca söylenecek söz */
const SAG = { in1L: ['D27', 'D25'], in2L: ['D14', 'D26'], 'n01-sari': ['RX2', 'D18'], 'n01-yesil': ['D15', 'TX2'] }, IS = { in1L: 'ileri komut', in2L: 'geri komut', 'n01-sari': 'A sayımı', 'n01-yesil': 'B sayımı' };
const YER = { in1L: 'D25', in2L: 'D26', 'n01-sari': 'D18', 'n01-yesil': 'TX2', 'n01-mavi': 'ek 3V3', 'n01-siyah': 'ek GND' };
function guc(t, u) {
  const arti = t.rol === '12 V', cift = t.kimlik.startsWith('cL-'), p = u.parca;
  if (p === 'bts') return `Bu SAĞ sürücü, işi bitti. ${cift ? 'Sol motorlar' : 'Bu tel'} sol sürücüye bağlanır.`;
  if (cift) {
    const a = t.rol === 'motor +'; if (p === 'btsL') { if (u.tur !== 'vidali') return `${u.yazi} ince bir sinyal pini. Motorun akımı bu pini ve kartı yakar.`; if (u.anahtar[0] === 'M') return `Bu teller motorların ${a ? 'artısı' : 'eksisi'}. ${u.yazi} ağzına girerse sol tekerlekler ters yöne döner.`; return u.anahtar === 'B+' ? 'B+ 12 V girişi. Motor telleri buraya girerse motorlar durdurulamaz.' : 'B− toprak girişi. Motor telleri buraya girerse kısa devre olabilir.'; }
    return p === 'bara' ? (u.anahtar[0] === 'A' ? 'Burası 12 V barası. Motor doğrudan buraya bağlanırsa durdurulamaz.' : 'Burası toprak barası. Motor sürücüden geçmeden bağlanırsa kısa devre olabilir.') : `Burası ${p === 'esp' ? 'ESP32' : 'arayüz kartı'}. Motorun akımı bu kartı yakar.`;
  }
  if (p === 'btsL') { if (u.tur === 'vidali') return u.anahtar[0] === 'M' ? `${u.yazi} motorun çıkışı. ${arti ? '12 V buraya girerse motor denetimsiz döner' : 'Toprak buraya girerse ilk komutta kısa devre olur'}, sürücü yanar.` : `${u.yazi} ${arti ? 'eksi' : 'artı'} girişi. B+ ile B− ters girerse sürücü ilk anda yanar.`; return `${u.yazi} ince bir sinyal pini. ${arti ? '12 V bu kartı ve ESP32’yi yakar.' : 'Motorların dönüş akımı bu pinden geçemez, kart yanar.'}`; }
  if (p === 'bara') {
    if ((u.anahtar[0] === 'A') !== arti) return arti ? 'Y saplamaları toprak barası. 12 V teli buraya girerse akü kısa devre olur.' : 'A saplamaları 12 V barası. Toprak teli buraya girerse akü kısa devre olur.';
    if (u.anahtar[1] === '2') return `${u.yazi} sağ sürücünün yeri, ikinci derste doldu. Sol sürücü ${arti ? 'A1' : 'Y1'}’e bağlanır; arkadan bakınca o en sağdadır.`;
    return `${u.yazi} de aynı baraya bağlı, ama orası ${{ A3: 'baraya gelen besleme telinin', A4: 'ince algı telinin', Y3: 'aküden gelen telin', Y4: 'kafanın', Y5: 'göğüs ekranının' }[u.anahtar]} yeri. Sol sürücü ${arti ? 'A1' : 'Y1'}’e bağlanır.`;
  }
  return `Burası ${p === 'esp' ? 'ESP32' : 'arayüz kartı'}. ${arti ? '12 V bu kartı yakar.' : 'Kalın toprak teli buraya gitmez, motor akımı kartı yakar.'}`;
}
function esp(t, u) {
  const k = t.kimlik, a = u.anahtar, s = SAG[k]; if (s && a === s[0]) return `${u.yazi} SAĞ tarafın pini. Sol tarafta ${IS[k]} ${s[1]} pinine gider.`;
  if (k === 'gndL') return /^GND/.test(a) ? 'Burası da toprak, ama bu telin yeri arayüz kartındaki GND pini.' : 'Toprak teli buraya girerse ESP32’nin bu pini kısa devre olur.';
  if (k === 'vccL') return a === 'VIN' ? 'VIN de 5 V ama USB takılınca iki besleme karşılaşır. Sürücünün 5 V’u arayüz kartından gelir.' : /^GND/.test(a) ? 'GND toprak pini. 5 V teli buraya girerse kısa devre olur.' : 'ESP32’nin pinleri 3,3 V ile çalışır. 5 V bu pini yakar.';
  if (k === 'enL') return a === 'D13' ? 'D13 bu hattı sürer, ama arada arayüz kartı var. EN teli karttaki EN pinine takılır.' : 'EN teli ESP32’ye değil, arayüz kartındaki EN pinine gider. Yoksa sürücü açılmaz.';
  if (k === 'n01-mavi') return /^3V3$/.test(a) ? 'Bu 3V3 pini birinci derste doldu. Yanındaki ek 3V3 pinine tak.' : a === 'VIN' ? 'VIN 5 V verir. Enkoder 5 V ile çalışırsa sinyali ESP32’nin pinlerini yakar.' : /^GND/.test(a) ? 'GND toprak pini. Besleme teli buraya girerse enkoder ters beslenir, yanar.' : `${u.yazi} besleme vermez. Mavi tel 3,3 V ister, yeri ek 3V3 pini.`;
  if (k === 'n01-siyah') return /^GND/.test(a) ? 'Bu GND pini birinci derste doldu. Yanındaki ek GND pinine tak.' : a === 'VIN' || /^3V3/.test(a) ? `${u.yazi} besleme pini. Toprak teli buraya girerse kısa devre olur.` : `${u.yazi} toprak değil. Siyah tel enkoderin toprağı, yeri ek GND pini.`;
  if (k.startsWith('n01-')) { const b = k === 'n01-sari' ? 'n01-yesil' : 'n01-sari'; if (a === YER[b]) return 'A ile B yer değişirse robot sol tekerleğin ters döndüğünü sanır.'; if (a === 'VIN' || /^3V3/.test(a) || /^GND/.test(a)) return `${u.yazi} ${/^GND/.test(a) ? 'toprak' : 'besleme'} pini. Sayım teli buraya girerse enkoderin çıkışı bozulur.`; }
  else { if (a === YER[k === 'in1L' ? 'in2L' : 'in1L']) return 'RPWM ile LPWM yer değişirse sol tekerlekler ters döner, robot düz gidemez.'; if (a === 'VIN' || /^3V3/.test(a)) return `${u.yazi} besleme pini. Komut teli buraya girerse motorlar kendiliğinden döner.`; if (/^GND/.test(a)) return 'GND toprak pini. Komut teli buraya girerse motorlar hiç dönmez.'; }
  const s2 = { D27: 'sağ sürücünün', D14: 'sağ sürücünün', D15: 'arka sağ motorun', RX2: 'arka sağ motorun' }[a]; return s2 ? `${u.yazi} ${s2} pini, dolu. Bu telin yeri ${YER[k]}.` : `${u.yazi} ${u.bos ? 'boş kalacak bir pin' : (gorevler[a] || 'başka bir işin') + ' pini'}. Bu telin yeri ${YER[k]}.`;
}
function ince(t, u) {
  const k = t.kimlik, a = u.anahtar, p = u.parca;
  if (k === 'isL') return (p === 'btsL' && /_IS$/.test(a)) || a === 'IS.sol' ? 'Yeri burası, ama şimdi takılmaz. Önce ölçtüğün direnç ekibine bildirilecek.' : 'Bu tel yalnız akım ölçümü içindir. Şimdi hiçbir yere takılmaz, boşta duracak.';
  if (p === 'bts') return 'Bu SAĞ sürücü, işi bitti. Bu tel sol sürücüye gider.'; if (p === 'esp') return esp(t, u);
  if (p === 'bara') return a[0] === 'A' ? 'Burası 12 V barası. İnce tel buraya girerse bağlı olduğu kart yanar.' : 'Burası motor akımının toprağı. İnce tel buraya girmez, kartlardaki pinine takılır.';
  if (k.startsWith('n01-')) return p === 'btsL' ? 'Burası sürücü. Enkoder telleri ESP32’ye gider.' : 'Burası arayüz kartı. Enkoder telleri doğrudan ESP32’ye gider.';
  if (p === 'btsL') {
    if (u.tur === 'vidali') return a === 'B-' && k === 'gndL' ? 'B− motor akımının kalın yolu. Sinyalin toprağı ince GND pinine takılır.' : `${u.yazi} vidasından motor akımı geçer. İnce tel buraya girerse bağlı olduğu kart yanar.`;
    if (/_IS$/.test(a)) return k === 'enL' ? 'EN ile IS yer değişirse sürücü hiç açılmaz ve akım ölçüm çıkışı zorlanır.' : `${u.yazi} sürücünün akım ölçüm çıkışı. Bu tel oraya girerse çıkış bozulur.`;
    if (k === 'vccL') return a === 'GND' ? 'VCC ile GND ters girerse sürücünün küçük çipi yanar.' : `${u.yazi} komut tarafının pini. 5 V doğrudan gelirse sürücü kendiliğinden çalışır.`; if (k === 'gndL') return a === 'VCC' ? 'VCC ile GND ters girerse sürücünün küçük çipi yanar.' : `${u.yazi} komut tarafının pini. Toprağa bağlanırsa komut sürücüye ulaşmaz.`;
    if (k === 'enL') return a === 'VCC' ? 'VCC 5 V girişi. Sürücü hep açık kalır, ESP32 onu kapatamaz.' : a === 'GND' ? 'GND toprak pini. Sürücü hiç açılmaz.' : `${u.yazi} komut pini. EN ile karışırsa motorlar sürücü açılır açılmaz döner.`;
    if (/PWM$/.test(a)) return 'RPWM ile LPWM yer değişirse sol tekerlekler ters döner, robot düz gidemez.'; return a === 'VCC' ? 'VCC pininde 5 V olur. ESP32’den gelen tel buraya girerse ESP32’nin pini yanar.' : a === 'GND' ? 'GND toprak pini. ESP32’nin komut pini kısa devre olur.' : `${u.yazi} sürücüyü açan pin. Komut teli ${k === 'in1L' ? 'RPWM' : 'LPWM'} pinine takılır.`;
  }
  if (!/\.sol$/.test(a)) return 'Burası SAĞ sürücünün başlığı, ikinci derste doldu. Bu tel “SOL SÜR.” yazan başlığa takılır.'; if (SAG[k]) return `Komut telleri arayüz kartına uğramaz. ${t.ad} ESP32’de ${YER[k]} pinine gider.`;
  if (a === 'IS.sol') return `IS-SOL akım ölçümünün girişi, boş kalacak. ${k === 'vccL' ? '5 V buraya girerse ESP32 zarar görebilir.' : 'Bu tel buraya girerse akım ölçülemez.'}`;
  if (k === 'vccL') return a === 'GND.sol' ? 'Burası toprak. 5 V teli buraya girerse 5 V hattı kısa devre olur.' : 'EN sürücüyü açan hat. 5 V buraya girerse sürücü hep açık kalır, ESP32’nin pini de yanabilir.'; if (k === 'gndL') return a === '5V.sol' ? 'Burada 5 V var. Toprak teli buraya girerse 5 V hattı kısa devre olur.' : 'EN sürücüyü açan hat. Toprağa bağlanırsa sürücü hiç açılmaz.';
  return a === '5V.sol' ? 'Burada 5 V var. Sürücü hep açık kalır, ESP32 onu kapatamaz.' : 'Burası toprak. EN teli buraya girerse sürücü hiç açılmaz.';
}
/** Yanlış uç için en çok üç kısa cümle: ne ve neden. Doğru uçta null. */
export function sebep(veri, kimlik, ucId) { const t = veri.teller.find((x) => x.kimlik === kimlik), u = veri.uclar.find((x) => x.id === ucId); if (!t || !u) throw new Error(`bilinmeyen çift: ${kimlik} / ${ucId}`); return t.hedefler.includes(ucId) ? null : (t.kablo === 'G12' || t.kimlik.startsWith('cL-') ? guc : ince)(t, u); }
