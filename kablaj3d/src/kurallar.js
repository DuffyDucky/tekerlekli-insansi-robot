// Elektrik kuralları: hangi tel hangi uca girer, yanlışsa ne olur. Saf mantık (three yok, DOM yok); doğru hedef listesi kayıttan (veri) gelir.
export const gorevler = {      // ESP32 pinlerinin bu robottaki işi (kısa; yanlış pin cevabında kullanılır)
  VP: 'akü ölçümünün', VN: 'mesafe sensörünün', D34: 'mesafe sensörünün', D35: 'mesafe sensörünün', D32: 'sol sürücünün akım ölçümünün', D33: 'sağ sürücünün akım ölçümünün',
  D25: 'sol sürücü komutunun', D26: 'sol sürücü komutunun', D27: 'sağ sürücü komutunun', D14: 'sağ sürücü komutunun', D13: 'sürücü açma komutunun',
  D23: 'acil durdurma bilgisinin', D22: 'servo kartı hattının', D21: 'servo kartı hattının', D19: 'ikinci rölenin', D18: 'sol arka enkoderin', D5: 'güç durumu bilgisinin', TX2: 'sol arka enkoderin', D4: 'birinci rölenin',
};
const buyuk = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);

export function telAdi(t) { return `${buyuk(t.renkAdi)} tel`; }

export function dogruMu(veri, telKimlik, ucId) { return veri.teller.find((t) => t.kimlik === telKimlik).hedefler.includes(ucId); }

/** Yanlış uç için en çok iki üç kısa cümle: ne ve neden. Doğru uçta null. */
export function sebep(veri, telKimlik, ucId) {
  const t = veri.teller.find((x) => x.kimlik === telKimlik), u = veri.uclar.find((x) => x.id === ucId);
  if (!t || !u) throw new Error(`bilinmeyen çift: ${telKimlik} / ${ucId}`);
  if (t.hedefler.includes(ucId)) return null;
  const ad = telAdi(t), motor = t.rol.startsWith('motor'), arti = t.rol === 'motor +';
  const yer = veri.uclar.find((x) => x.id === t.hedefler.at(-1));
  const dogruPin = yer.yazi + (yer.nokta && yer.nokta !== yer.yazi && yer.nokta !== yer.anahtar ? ` (${yer.nokta})` : '');
  if (u.parca === 'bts') {
    if (u.tur === 'vidali') {
      const M = u.anahtar[0] === 'M';
      if (motor) {
        if (M) return `${ad} motorun ${arti ? 'artısı' : 'eksisi'}. ${u.yazi} ağzına girerse motor ters yöne döner.`;
        return u.anahtar === 'B+' ? 'B+ akünün giriş vidası. Motor teli buraya girerse sürücü devre dışı kalır, motor durdurulamaz.' : 'B− akünün eksi vidası. Motor teli buraya girerse sürücü motoru yönetemez, kısa devre olabilir.';
      }
      if (t.rol === 'enkoder GND' && u.anahtar === 'M-') return 'Siyah tel motorun eksisi değil, enkoderin toprağı. Buraya takılırsa enkoder yanabilir.';
      if (u.anahtar === 'B-') return t.rol === 'enkoder GND' ? 'B− motor akımının döndüğü kalın yol. Enkoderin toprağı ESP32’nin GND pinine gider, yoksa sayım şaşar.' : `${ad} enkoderin teli. B− akünün eksisi; burada enkoder çalışmaz, kısa devre olabilir.`;
      return `${ad} enkoderin ince teli. ${u.yazi} vidasında 12 V olur, enkoder 3,3 V ile çalışır ve yanar.`;
    }
    if (/_IS$/.test(u.anahtar) && !motor) return `${u.yazi} sürücünün akım ölçüm çıkışı. ${ad} enkoderden gelir, yeri ESP32’de ${dogruPin}.`;
    if (motor) return `${u.yazi} ince bir sinyal pini. Motorun akımı bu pini ve kartı yakar.`;
    if (u.anahtar === 'VCC') return t.rol === 'enkoder GND' ? 'Bu pinde 5 V var. Toprak teli buraya girerse kısa devre olur.' : `Bu pinde 5 V var. ${ad} ESP32 tarafında 3,3 V ile çalışır, 5 V ona zarar verir.`;
    if (u.anahtar === 'GND') return t.rol === 'enkoder GND' ? 'Bu GND sürücünün kendi sinyal toprağı. Enkoderin toprağı ESP32’nin GND pinine gider.' : `Bu pin toprak. ${ad} buraya girerse kısa devre olur.`;
    return `${u.yazi} sürücünün komut pini. ${ad} enkoderden gelir, yeri ESP32’de ${dogruPin}.`;
  }
  if (motor) return u.anahtar === 'VIN' ? 'VIN, ESP32’nin 5 V girişi. Motor teli 12 V taşır, kart yanar.' : `ESP32 motor akımını taşıyamaz, pin yanar. ${ad} sürücünün ${yer.yazi} vidasına gider.`;
  const rol = t.rol.split(' ')[1];                                       // A, B, VCC, GND
  if (u.anahtar === 'VIN') return rol === 'GND' ? 'VIN 5 V girişidir. Toprak teli buraya girerse kısa devre olur.' : rol === 'VCC' ? 'VIN’de 5 V var. Enkoder 3,3 V ister, yoksa sinyali ESP32’yi bozar.' : 'VIN’de 5 V var. Sinyal teli buraya girerse enkoder yanabilir.';
  if (u.anahtar === '3V3') return rol === 'GND' ? '3V3 besleme çıkışı. Toprak teli buraya girerse ESP32 kısa devre olur.' : '3V3 besleme çıkışı. Sinyal teli buraya girerse enkoder bozulur, dönüş sayılamaz.';
  if (/^GND/.test(u.anahtar)) return rol === 'VCC' ? 'GND toprak pini. Besleme teli buraya girerse 3,3 V kısa devre olur.' : `GND toprak pini. ${ad} sinyal taşır, burada sinyal kaybolur.`;
  if (rol === 'VCC') return `${ad} enkoderi besler. ${u.yazi} besleme veremez, yeri 3V3.`;
  if (rol === 'GND') return `${ad} enkoderin toprağı. ${u.yazi} toprak değil, yeri GND.`;
  if (u.anahtar === 'RX2' || u.anahtar === 'D15') return `Bu pin öbür enkoder sinyalinin. ${ad} yer değiştirirse robot ileri giderken geri sayar.`;
  if (u.bos) return { EN: 'EN, kartın yeniden başlatma pini. Sinyal teli buraya girerse ESP32 durmadan yeniden başlar.', TX0: 'TX0 programın yüklendiği hat, boş kalmalı.', RX0: 'RX0 programın yüklendiği hat, boş kalmalı.',
    D12: 'D12 açılışta okunur, boş kalmalı. Buraya tel girerse ESP32 açılmayabilir.', D2: 'D2 kart üstündeki lambaya bağlı, boş kalmalı.' }[u.anahtar] + ` ${ad} için doğru yer ${dogruPin}.`;
  return `${u.yazi} ${gorevler[u.anahtar]} pini. ${ad} için doğru yer ${dogruPin}.`;
}

/** Üretim denetimi: adımlardaki her tel → uç işi kayıtla aynı mı, altı telin hepsi bağlanıyor mu. */
export function adimDenetle(ADIMLAR, veri) {
  const hata = [], bagli = {}, esli = new Set();
  for (const a of ADIMLAR) for (const b of a.bekle) {
    if (b.tur === 'esle') { const [x, y] = [b.nesne, b.hedef].map((s) => s.split(':')[1]); if (x !== y) hata.push(`${a.id}: uzatma rengi değişiyor (${x} → ${y})`); esli.add(x); }
    if (b.tur !== 'bagla') continue;
    const [tur, k] = b.nesne.split(':'), t = veri.teller.find((x) => x.kimlik === k);
    if (!t) { hata.push(`${a.id}: tel yok: ${k}`); continue; }
    if (!t.hedefler.includes(b.hedef)) hata.push(`${a.id}: ${k} → ${b.hedef}, kayıtta ${t.hedefDugum}`);
    if (tur !== 'uz') hata.push(`${a.id}: motor kablosu 150 mm, ${k} tel uzatılmadan bağlanamaz`);
    if (!esli.has(k)) hata.push(`${a.id}: ${k} teli uzatılmadan bağlanıyor`);
    bagli[k] = b.hedef;
  }
  for (const t of veri.teller) if (!bagli[t.kimlik]) hata.push(`${t.renkAdi} tel hiçbir adımda bağlanmıyor`);
  for (const a of ADIMLAR) for (const t of [a.talimat, ...a.bekle.map((b) => b.talimat)].filter(Boolean)) { const c = t.split(/[.!?](?:\s|$)/).filter((x) => x.trim()); if (c.length > 2) hata.push(`${a.id}: talimat iki cümleden uzun`); }
  return hata;
}
