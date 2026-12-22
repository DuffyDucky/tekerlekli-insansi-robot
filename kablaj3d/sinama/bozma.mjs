// node sinama/bozma.mjs: kaynağı geçici kopyada bilerek bozar, mantik.mjs'in gerçekten KALDIĞINI gösterir (asıl dosyalara dokunmaz)
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const SIN = path.dirname(fileURLToPath(import.meta.url)), SRC = path.join(SIN, '../src');
const kopya = (a, b) => { fs.mkdirSync(b, { recursive: true }); for (const d of fs.readdirSync(a, { withFileTypes: true })) d.isDirectory() ? kopya(path.join(a, d.name), path.join(b, d.name)) : fs.copyFileSync(path.join(a, d.name), path.join(b, d.name)); };   // fs.cpSync Türkçe yolda Node 24 ile çöküyor
const BOZ = [
  ['bozulmamış kopya', null],
  ['sarı ölçümde prob yine dış pinde (eski Ö1)', 'adimlar.js', "basta: { 'prob/siyah': 'olc:yuva:RX2' }", "basta: { 'prob/siyah': 'olc:esp:RX2' }"],
  ['1 kΩ modelden silindi', 'devre.js', 'seri: 1000', 'seri: 1'],
  ['ön sağ motorun fişi çıkarılmıyor (eski Ö2)', 'adimlar.js', "sonuc: { onfis: 'cikik' }", "sonuc: { onfis: 'takili' }"],
  ['şarj fişi adımı atlandı (eski K1)', 'adimlar.js', "sonuc: { sarj: 'cikik' }", "sonuc: { sarj: 'takili' }"],
  ['beyaz M+ vidasına', 'adimlar.js', "nesne: 'uz:beyaz', hedef: 'bts:M-', sonuc: { 'uc/beyaz': 'bts:M-' }", "nesne: 'uz:beyaz', hedef: 'bts:M+', sonuc: { 'uc/beyaz': 'bts:M+' }"],
  ['durum paylaşılan nesneyi kirletiyor (eski sorun 7)', 'motor.js', "typeof d === 'object' ? structuredClone(d) : d", 'd'],
  // teknik denetim 2'de kaçan on bir bozma
  ['mavi pin metni VIN diyor', 'adimlar.js', "['mavi', 'esp:3V3', '3V3',", "['mavi', 'esp:3V3', 'VIN',"],
  ['12 V ölçümünden mavi çıkarıldı', 'adimlar.js', "...['siyah', 'sari', 'yesil', 'mavi'].map((t, i)", "...['siyah', 'sari', 'yesil'].map((t, i)"],
  ['M− vidası sıkılmadan kalıyor', 'adimlar.js', "hedef: 'vida:M-', sonuc: { 'vida/M-': 0 }", "hedef: 'vida:M-', sonuc: { 'vida/M-': 1 }"],
  ['ön sağ motorun fişi geri takılmıyor', 'adimlar.js', "hedef: 'onmotor:soket', sonuc: { onfis: 'takili' }", "hedef: 'onmotor:soket', sonuc: { onfis: 'cikik' }"],
  ['listeden ön sağ motorun fişi satırı silindi', 'adimlar.js', "'Ön sağ motorun fişi geri takıldı.', ", ''],
  ['klemens modelinde M+ ile B+ yer değiştirdi', 'modeller/bts7960.js', "['B+', 28.5], ['M+', 33.5]", "['M+', 28.5], ['B+', 33.5]"],
  ['ESP32 modelinde 3V3 ile GND yer değiştirdi', 'modeller/esp32.js', "SOL_B = ['3V3', 'GND',", "SOL_B = ['GND', '3V3',"],
  ['siyah telin M− uyarısı ters', 'kurallar.js', "'Siyah tel motorun eksisi değil, enkoderin toprağı. Buraya takılırsa enkoder yanabilir.'", "'Siyah tel motorun eksisidir, burası da olur.'"],
  ['ESP32 geri takılmadan bitiyor', 'adimlar.js', "hedef: 'yuva:esp', sonuc: { esp32: 'takili' }", "hedef: 'yuva:esp', sonuc: { esp32: 'cikik' }"],
  ['güç kesme sonrası bekleme kalktı', 'adimlar.js', "sonra: { sure: 4, yazi: '1 dakika bekle: kartlarda kalan elektrik boşalıyor', sayac: 60 }, ", ''],
  ['USB yönü sol kenar', 'adimlar.js', 'robota önden bakınca sağ kenar.', 'robota önden bakınca sol kenar.'],
  ['sıkma adımında sola çevir', 'adimlar.js', 'M− vidasını sağa çevirip sık.', 'M− vidasını sola çevirip sık.'],
  // yeni akışın kendi bozmaları
  ['12 V ölçümünde önce kırmızı ötmeli denemesi yok', 'adimlar.js', "beklenen: { bip: true }, sonuc: { 'prob/kirmizi': 'olc:fis:kirmizi' }, oldu: 'Kırmızı", "sonuc: { 'prob/kirmizi': 'olc:fis:kirmizi' }, oldu: 'Kırmızı"],
  ['uçtan uca ölçümde GND yerine 3V3 deliği', 'adimlar.js', "['@siyah', 'siyah', 'GND'], ['D15'", "['3V3', 'siyah', 'GND'], ['D15'"],
  ['yeniden elektrik verme sırası karıştı', 'adimlar.js', "'Ana anahtar OFF iken akü fişini tak.', 'En son ana anahtarı aç. İlk açılışta kollardan uzak dur.'", "'En son ana anahtarı aç. İlk açılışta kollardan uzak dur.', 'Ana anahtar OFF iken akü fişini tak.'"],
  ['onarımdan sonra yeniden ölçme sözü silindi', 'adimlar.js', "' Onardıysan bütün ölçümleri baştan yap.'", "''"],
  // teknik denetim 3'te kaçan on altı bozma
  ['kısa devre “sürekli ötmeli”', 'adimlar.js', 'GND işaretinin hizasındaki deliğe değdir. Sürekli ötmemeli.', 'GND işaretinin hizasındaki deliğe değdir. Sürekli ötmeli.'],
  ['12 V ölçümünde “hepsinde ötmeli”', 'adimlar.js', 'sırayla değdir. Hiçbirinde ötmemeli.', 'sırayla değdir. Hepsinde ötmeli.'],
  ['“sürekli öterse elektrik verebilirsin”', 'adimlar.js', 'Sürekli öterse elektrik verme; mavi', 'Sürekli öterse elektrik verebilirsin; mavi'],
  ['sarıda “0’a yakınsa her şey yolunda”', 'adimlar.js', '0’a yakınsa direnç atlanmış', '0’a yakınsa her şey yolunda'],
  ['ana anahtar ON yazısına', 'adimlar.js', 'Kırmızı ana anahtarı tut ve OFF yazısına çevir.', 'Kırmızı ana anahtarı tut ve ON yazısına çevir.'],
  ['dumanda “ana anahtarı kapatma”', 'adimlar.js', 'ana anahtarı hemen kapat.', 'ana anahtarı hemen kapatma.'],
  ['“tekerlekler yerde”', 'adimlar.js', 'Robot takozda, tekerlekler boşta.', 'Robot takozda, tekerlekler yerde.'],
  ['“üst katı şimdi vidala”', 'adimlar.js', 'Üst katı daha VİDALAMA', 'Üst katı şimdi VİDALA'],
  ['ön yerine ARKA sağ motorun fişi', 'adimlar.js', 'Ölçmeden önce ÖN sağ motorun fişini çıkar.', 'Ölçmeden önce ARKA sağ motorun fişini çıkar.'],
  ['COM ile VΩ yer değiştirdi', 'adimlar.js', 'Siyah kablo COM yuvasına, kırmızı kablo VΩ yuvasına takılır.', 'Siyah kablo VΩ yuvasına, kırmızı kablo COM yuvasına takılır.'],
  ['200 yerine 2000 kademesi', 'adimlar.js', 'Düğmeyi Ω bölümündeki 200’e çevir.', 'Düğmeyi Ω bölümündeki 2000’e çevir.'],
  ['bip hiç çalmıyor (sonuçta)', 'ana.js', "sur('bip', o.bip);", "sur('bip', false);"],
  ['“2. delik D15, 3. delik GND”', 'adimlar.js', '2. delik GND, 3. delik D15', '2. delik D15, 3. delik GND'],
  ['fiş modelinde kırmızı ile beyaz ters', 'modeller/motor-fisi.js', "['kirmizi', 'siyah', 'sari', 'yesil', 'mavi', 'beyaz']", "['beyaz', 'siyah', 'sari', 'yesil', 'mavi', 'kirmizi']"],
  ['D15 işareti D2 hizasında', 'isaret.js', 'x: u.x, z:', "x: u.x + (m.pin === 'D15' ? -2.54 : 0), z:"],
  ['GND işareti 3V3 hizasında', 'isaret.js', 'cx: u.x, cz:', "cx: u.x + (m.pin === 'GND.sag' ? 2.54 : 0), cz:"],
  // tur 3'ün kendi bozmaları
  ['12 V ölçümünde ikinci kırmızı denemesi yok', 'adimlar.js', /,\n      \{ tur: 'olc', nesne: 'prob:kirmizi', hedef: 'olc:fis:kirmizi', gorus: GOR_FIS, beklenen: \{ bip: true \}, sonuc: \{ 'prob\/kirmizi': 'olc:fis:kirmizi' \}, talimat: 'Son olarak[^}]*\}/, ''],
  ['M+–B+ ölçümü kalktı', 'adimlar.js', /  \{ \.\.\.g8, id: 'olc-komsu'[\s\S]*?ONAR \},\n/, ''],
  ['M+–B+ ölçümü B+ yerine M− vidasında', 'adimlar.js', "hedef: 'olc:bts:B+', sonuc: { 'prob/kirmizi': 'olc:bts:B+' }", "hedef: 'olc:bts:M-', sonuc: { 'prob/kirmizi': 'olc:bts:M-' }"],
  ['M+–B+ ölçümünde “sürekli ötmeli”', 'adimlar.js', 'B+ vidasına değdir, sürekli ötmemeli.', 'B+ vidasına değdir, sürekli ötmeli.'],
  ['uçtan uca ölçümde “ötmemeli”', 'adimlar.js', 'mavi telin deliğine değdir, ötmeli.', 'mavi telin deliğine değdir, ötmemeli.'],
  ['bip değince çalmıyor', 'etkilesim.js', "sur('bip', o.bip);", "sur('bip', false);"],
  ['kırmızı ölçü kablosu COM yuvasından çıkıyor', 'dunya.js', "[['kirmizi', 'v'], ['siyah', 'com']]", "[['kirmizi', 'com'], ['siyah', 'v']]"],
  ['havya “istediğin yerinden tut”', 'adimlar.js', 'Havyayı yalnız sapından tut, metal kısmı yakar.', 'Havyayı istediğin yerinden tut.'],
  ['“klemensin dışında bakır” uyarısı silindi', 'adimlar.js', "talimat: 'Şimdi M+ vidasını sağa çevirip sık.', bilgi: 'Klemensin dışında bakır görünmemeli.',", "talimat: 'Şimdi M+ vidasını sağa çevirip sık.',"],
  ['“beyaz tel sağlam” sözü geri geldi', 'adimlar.js', 'Beyaz tel de kopuk değil.', 'Beyaz tel de sağlam.'],
];
// Her bozma ayrı süreçte; aynı anda en çok üç süreç (bilgisayar ağır yükte kapanabiliyor)
async function dene([ad, f, a, b]) {
  const k = fs.mkdtempSync(path.join(os.tmpdir(), 'lale-bozma-')); try {
    kopya(SRC, k); fs.writeFileSync(path.join(k, 'package.json'), '{"type":"module"}');
    if (f) { const s = fs.readFileSync(path.join(k, f), 'utf8'), n = a instanceof RegExp ? (s.match(new RegExp(a.source, 'g')) || []).length : s.split(a).length - 1; if (n !== 1) return ['BOZMA UYGULANAMADI  ' + ad + ' (eşleşme ' + n + ')', true]; fs.writeFileSync(path.join(k, f), s.replace(a, () => b)); }
    const r = await new Promise((son) => { const c = spawn(process.execPath, [path.join(SIN, 'mantik.mjs')], { env: { ...process.env, LALE_SRC: k }, stdio: ['ignore', 'pipe', 'pipe'] }); let o = '', h = ''; c.stdout.on('data', (x) => (o += x)); c.stderr.on('data', (x) => (h += x)); c.on('close', (kod) => son({ kod, o, h })); });
    const kaldi = r.kod !== 0, ilk = (r.o.match(/HATA  .*/) || [r.h.split('\n').find((x) => /Error/.test(x)) || ''])[0], cokme = kaldi && !/HATA  /.test(r.o);
    return [`${kaldi === !!f && !cokme ? 'tamam' : 'SORUN'}  ${ad}: ${kaldi ? (cokme ? 'sınama çöktü · ' : 'sınama kaldı · ') + ilk.slice(0, 130) : 'sınama geçti'}`, kaldi !== !!f || cokme];
  } finally { fs.rmSync(k, { recursive: true, force: true }); }
}
const t0 = Date.now(), cikti = Array(BOZ.length); let sira = 0; await Promise.all([0, 1, 2].map(async () => { while (sira < BOZ.length) { const i = sira++; cikti[i] = await dene(BOZ[i]); } }));
for (const [s] of cikti) console.log(s); const kotu = cikti.filter(([, k]) => k).length; console.log(`${BOZ.length - 1} bozma + 1 temiz kopya, ${kotu} sorun, ${Math.round((Date.now() - t0) / 1000)} sn`); process.exit(kotu ? 1 : 0);
