// Yedinci dersin elektrik kuralları: hangi tel hangi pine girer, yanlışsa ne olurdu. Her söz iki şey söyler: ne yaptın, ne olurdu. Doğru yerler kayıttan (veri) gelir.
export function dogruMu(veri, kimlik, ucId) { return veri.teller.find((t) => t.kimlik === kimlik).hedefler.includes(ucId); }
/** ESP32'nin sinyal pinlerinin sahibi (BG § 3.2) */
export const SAHIP = { D13: 'motor kilidinin', D14: 'sağ sürücünün', D27: 'sağ sürücünün', D26: 'sol sürücünün', D25: 'sol sürücünün', D33: 'sağ akım ölçümünün', D32: 'sol akım ölçümünün', D35: 'sol sonarın', D34: 'orta sonarın', VN: 'sağ sonarın', VP: 'akü ölçümünün', D15: 'sağ tekerlek sayacının', RX2: 'sağ tekerlek sayacının', D4: 'birinci rölenin', TX2: 'sol tekerlek sayacının', D5: 'bara durumunun', D18: 'sol tekerlek sayacının', D19: 'ikinci rölenin', D21: 'SDA hattının', D22: 'SCL hattının', D23: 'acil stopun' };
const TOPRAK = { 'GND.sol': 'arayüz kartının toprağına', 'GND.sag': 'sağ tekerlek sayacına', 'GND.3': 'sol tekerlek sayacına', 'GND.4': 'PC817 modülüne', 'GND.5': 'servo kartına' };
function esp(t, u, dogru) {
  const a = u.anahtar, gnd = a.startsWith('GND'), v33 = a.startsWith('3V3'), y = u.yazi, komsu = dogru.sira && u.yan === dogru.yan && Math.abs(u.sira - dogru.sira) === 1 ? 'Bir pin kaydın. ' : '';
  if (t.rol === '5 V') return v33 ? '5 V telini 3V3 pinine takardın. ESP32, servo kartı ve denge sensörü birden yanardı.' : gnd ? '5 V telini toprak pinine takardın. 5 V hattı kısa devre olurdu.' : a === 'EN' ? '5 V’u EN pinine verirdin. Bu pin 3,3 V ister, ESP32 yanardı.' : `5 V’u ${y} pinine verirdin. Sinyal pinleri en çok 3,6 V’a dayanır, ESP32 yanardı.`;
  if (t.rol === 'toprak') return gnd ? `Burası da toprak, çalışırdı. Ama bu pini ${TOPRAK[a]} ayırdık, ona yer kalmazdı.` : a === 'VIN' ? 'Toprak telini 5 V girişine takardın. Enerji gelince kısa devre olurdu.' : v33 ? 'Toprak telini 3V3 pinine takardın. 3,3 V hattı kısa devre olurdu.' : `Toprak telini ${y} pinine takardın. Kart topraksız kalırdı, ${y} de hep sıfır okurdu.`;
  if (a === 'VIN') return 'Sinyal telini 5 V girişine takardın. Telin öbür ucundaki kart 5 V alır, zarar görürdü.'; if (v33) return 'Sinyal telini 3V3 pinine takardın. Bu bir besleme pini, sinyal hiç değişmez, hep açık okunurdu.'; if (gnd) return 'Sinyal telini toprağa takardın. Sinyal kısa devre olur, hep sıfır okunurdu.';
  if (a === 'D12') return `${komsu}D12 boş kalır. Açılırken bu pinde gerilim olsaydı ESP32 hiç başlamazdı.`; if (a === 'D2') return `${komsu}D2 boş kalır. Dolu olsaydı ESP32’ye program yüklenmeyebilirdi.`; if (a === 'EN') return `${komsu}EN boş kalır. Buraya sinyal gelse ESP32 durup durup yeniden başlardı.`; if (/^[RT]X0$/.test(a)) return `${komsu}${y} boş kalır. Bilgisayarla bu pinden konuşur, tel takılsaydı program yüklenmezdi.`;
  return `${komsu}${y} ${SAHIP[a]} pini. İki iş karışırdı, program yanlış teli dinlerdi.`;
}
function pca(t, u) {
  const a = u.anahtar.replace('.sag', ''); if (u.grup === 'kanal') {
    if (u.satir === 'V+') return 'Orta sıra kırmızı: servoların 6 V’u. Sinyal telleri besleme hattına bağlanırdı, servolar hiç komut almazdı.'; if (u.satir === 'GND') return 'Ön sıra siyah: toprak. Sinyaller kısa devre olurdu, hiçbir servo oynamazdı.'; const k5 = t.kimlik === 'k5';
    if (u.kanal === 4) return `K4 kafanın servosu, onuncu derste dolacak. ${k5 ? 'Buradan başlasaydın sol kol bir kanal kayardı, omuz komutu kafaya giderdi' : 'Buradan başlasaydın sağ kola hiç komut gitmezdi'}.`;
    return `Dört teli K${u.kanal}’${[3, 4, 5, 13, 14, 15].includes(u.kanal) ? 'ten' : [0, 6, 9, 10].includes(u.kanal) ? 'dan' : 'den'} başlatırdın. Her servo başkasının komutunu alırdı. ${k5 ? 'Sol kol K5’ten' : 'Sağ kol K0’dan'} başlar.`;
  }
  if (t.rol === '3,3 V') return { 'V+': 'V+ servoların besleme hattı. 3,3 V oraya çıkardı, servo kartı ise beslenmezdi. İki ad benziyor: VCC’yi ara.', GND: '3,3 V telini toprağa takardın. 3,3 V hattı kısa devre olurdu.', OE: 'OE kapatma pini. 3,3 V gelse bütün servo çıkışları kapanırdı.', SDA: '3,3 V telini SDA pinine takardın. Veri hattı kilitlenir, kart da beslenmezdi.', SCL: '3,3 V telini SCL pinine takardın. Saat hattı kilitlenir, kart da beslenmezdi.' }[a];
  return `Bu tel ${a} pinine takılsaydı servo kartı ESP32 ile konuşamazdı.`;
}
function bno(t, u) {
  const a = u.anahtar, n = { '3,3 V': '3,3 V telini', toprak: 'Toprak telini' }[t.rol]; if (['ADD', 'INT', 'BOOT', 'REST'].includes(a)) return `${a} boş kalır. Teli buraya taksaydın sensör ${a === 'ADD' ? 'adresini değiştirirdi' : a === 'INT' ? 'yine bağlanmamış olurdu' : 'açılmazdı'}, senin pinin boşta kalırdı.`;
  if (n) { if (t.rol === '3,3 V' ? a === 'GND' : a === 'VIN') return `${n} ${a} pinine takardın. VIN ile GND ters gelirdi, sensör yanabilirdi.`; return `${n} ${a} pinine takardın. Veri hattı kilitlenir, sensör beslenmezdi.`; }
  const sda = t.damar === 'SDA'; if (a === 'VIN') return 'Sinyal telini VIN pinine takardın. Sensör beslenmez, ESP32 onu bulamazdı.'; if (a === 'GND') return `${t.damar} hattını toprağa bağlardın. Hat hep sıfır kalır, servo kartı da susardı.`; return `${sda ? 'SDA telini SCL' : 'SCL telini SDA'} pinine takardın. Veri ile saat karışır, sensör de servo kartı da susardı.`;
}
function opt(t, u) { const a = u.anahtar; if (/IN\d/.test(a)) return 'Burası giriş yanı, ileride 12 V gelecek. ESP32’nin pini 12 V görür, yanardı.'; if (a === 'V2') return 'V2 ikinci kanal, baranın durumunu söyler. ESP32 acil stop yerine onu okurdu.'; return 'G toprak ağzı. Sinyal kısa devre olurdu, ESP32 düğmeyi hep aynı görürdü.'; }
/** Arayüz kartında yalnız 5 V telinin ucu elle takılır */
function ara(u) { return u.anahtar === 'GND' ? 'Burası toprak. ESP32 beslenmezdi, USB takılınca da kısa devre olurdu.' : `Burası ${u.yazi}, bir sinyal pini. ESP32 beslenmezdi, bu sinyal de 5 V girişine karışırdı.`; }
/** Yanlış uç için söz; doğru uçta null */
export function sebep(veri, kimlik, ucId) {
  const t = veri.teller.find((x) => x.kimlik === kimlik), u = veri.uclar.find((x) => x.id === ucId); if (!t || !u) throw new Error(`bilinmeyen çift: ${kimlik} / ${ucId}`); if (t.hedefler.includes(ucId)) return null;
  if (t.bekler) return 'Bu tel şimdi takılmaz. Akım ölçüm direnci bilinmeden pine 5 V gelebilirdi.'; const dogru = veri.uclar.find((x) => x.parca === u.parca && t.hedefler.includes(x.id)) || {};
  return u.parca === 'esp' ? esp(t, u, dogru) : u.parca === 'pca' ? pca(t, u) : u.parca === 'bno' ? bno(t, u) : u.parca === 'opt' ? opt(t, u) : ara(u);
}
