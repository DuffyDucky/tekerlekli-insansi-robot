// node sinama/uc-kapsam.mjs: kayıttaki 73 kablonun her damarının İKİ ucu hangi derste takılıyor? Kapsanmayan uç ya adıyla istisnadır ya da HATA.
// Ders sonundaki gerçek durum (S.a / S.b / S.uc) okunur; “anlatılıyor” yetmez. Kayıt burada AYRICA okunur. LALE_SRC: başka kaynak klasörü
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { veriKur, kaynaklariOku } from '../uret.mjs';
const BU = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.LALE_SRC || path.join(BU, '../src'), al = (f) => import(pathToFileURL(path.join(SRC, f)));
const { DERSLER } = await al('dersler/dizin.js'), { AdimMotoru } = await al('motor.js'), { kablolar } = JSON.parse(fs.readFileSync(path.join(BU, '../../planlama/adim3/kablolar.json'), 'utf8')), ham = veriKur(kaynaklariOku());
let hata = 0; const say = (k, m) => { if (!k) { hata++; console.log('HATA  ' + m); } };

// 1. kayıttaki düğüm adı → derslerdeki uç kimliği (elle yazılmış ikinci kaynak)
const MOTOR = /^JGB37/, yan = (s) => ({ sağ: 'S', orta: 'O', sol: 'L' }[s]), PIN = { 36: 'VP', 39: 'VN', 17: 'TX2', 16: 'RX2' }, EKLEM = { 'S1 (omuz öne-arka)': 's1', 'S2 (omuz yana)': 's2', dirsek: 'dr', bilek: 'bl' };
const DUGUM = [
  [/^BTS7960 (sağ|sol) · (.+)$/, (y, u) => ({ 'EN1+EN2': ['R_EN'], 'IS1+IS2': ['R_IS'], IN1: ['RPWM'], IN2: ['LPWM'] }[u] || [u.replace('−', '-')]).map((x) => `${y === 'sağ' ? 'bts' : 'btsL'}:${x}`)],
  [/^ESP32 · GPIO(\d+)$/, (n) => ['esp:' + (PIN[n] || 'D' + n)]], [/^ESP32 · GND$/, () => [/^esp:GND/]], [/^ESP32 · 3V3$/, () => [/^esp:3V3/]], [/^ESP32 · VIN$/, () => ['esp:VIN']], [/^ESP32 · micro USB$/, () => ['esp:USB']],
  [/^Anahtarlı bara · \+$/, () => [/^bara:A\d/, /^ab:S/]], [/^Yıldız barası · GND$/, () => [/^bara:Y\d/, /^yb:S/]],
  [/^XL4016 (A|B|C|çevre) · (.+)$/, (k, u) => [`${{ A: 'xlA', B: 'xlB', C: 'xc', çevre: 'xlC' }[k]}:${u.replace('−', '-')}`]], [/^Dağıtım kartı (A|B) · sinyal girişi (\d)$/, (k, n) => [`dg${k}:IN${n}`]], [/^Dağıtım kartı (A|B) · çıkış (\d) /, (k, n) => [`d${k.toLowerCase()}:${n}`]],
  [/^Dağıtım kartı (A|B) · (V\+|GND)$/, (k, u) => [`dg${k}:${u}`, `k${k}:${u}`]], [/^Dağıtım kartı C \(kafa\) · (pan|tilt) /, (k) => ['dc:' + k.toUpperCase()]], [/^Dağıtım kartı C \(kafa\) · (V\+|GND)$/, (u) => ['dc:' + u]],
  [/^Sigorta kutusu · giriş$/, () => ['sk:G.F1']], [/^Sigorta kutusu · (F\d) çıkışı$/, (f) => ['sk:' + f]], [/^Akü · ([+−])/, (u) => ['aku:' + u.replace('−', '-')]], [/^XT60 \((akü|robot) tarafı\) · ([+−])$/, (t, u) => [`${t === 'akü' ? 'xa' : 'xr'}:${u.replace('−', '-')}`]], [/^XT60E-F şarj girişi · ([+−])$/, (u) => ['pn:' + u.replace('−', '-')]],
  [/^Ana sigorta yuvası · (giriş|çıkış)$/, (u) => ['sy:' + (u === 'giriş' ? 'a' : 'b')]], [/^Ana anahtar · (giriş|çıkış)$/, (u) => ['sw:' + (u === 'giriş' ? 'GIRIS' : 'CIKIS')]], [/^Röle K1 · (\d+)$/, (n) => ['r1:' + n]], [/^Ön şarj kartı · (giriş|çıkış|K2 bobini [+−])$/, (u) => ['ks:' + { giriş: 'GIR', çıkış: 'CIK', 'K2 bobini +': 'B+', 'K2 bobini −': 'B-' }[u]]],
  [/^Acil stop mantarı · NC (giriş|çıkış)$/, (u) => ['mn:' + (u === 'giriş' ? 1 : 2)]], [/^Acil stop düğümü/, () => [/^dm:/]], [/^Arayüz kartı · BC337-40 #(\d) C$/, (n) => [`ak:K${n}-`]], [/^Arayüz kartı · BC337-40 #(\d) taban/, (n) => ['ara:' + (n === '1' ? 4 : 19)]], [/^Arayüz kartı · akü bölücü orta/, () => ['ak:AKU']], [/^Arayüz kartı · akü bölücü çıkışı/, () => ['ara:36']],
  [/^Arayüz kartı · sonar (sağ|orta|sol) bölücü (giriş|çıkış)i?ı?/, (y, t) => [t === 'giriş' ? 'ars:E' + yan(y) : 'ara:' + { sağ: 39, orta: 34, sol: 35 }[y]]], [/^Arayüz kartı · (sağ|sol) IS bölücü (giriş|çıkış)/, (y, t) => [t === 'giriş' ? 'ara:IS.' + y : 'ara:' + (y === 'sol' ? 32 : 33)]], [/^Arayüz kartı · BTS EN/, () => ['ara:EN', 'ara:EN.sol', 'ara:13']],
  [/^Arayüz kartı · çevre 5 V$/, () => ['ara:5V', 'ara:5V.sol', 'ara:VIN', /^ars:5V/, 'ara:G5+', 'ak:5V']], [/^Arayüz kartı · GND$/, () => ['ara:GND', 'ara:GND.sol', 'ak:GND', /^ars:G/, 'ara:G5-', 'ak:5G']],
  [/^PC817 modülü · OUT(\d)$/, (n) => ['opt:V' + n]], [/^PC817 modülü · çıkış (VCC|GND)$/, (u) => (u === 'GND' ? ['opt:G.V2', 'opt:G.V1'] : ['opt:VCC'])], [/^PC817 modülü · IN(\d) ([+−])$/, (n, u) => [u === '+' ? 'oc:IN' + n : 'oc:G.IN' + n]], [/^PCA9685 · K(\d+)$/, (n) => [`pca:K${n} PWM`, 'pca:K' + n]], [/^PCA9685 · (SDA|SCL|VCC|GND) \((giriş|çıkış)\)$/, (u, t) => [`pca:${u}${t === 'çıkış' ? '.sag' : ''}`]], [/^BNO055 · (.+)$/, (u) => ['bno:' + u]],
  [/^HC-SR04 (sağ|orta|sol) · (.+)$/, (y, u) => [`sn${yan(y)}:${u}`]], [/^Göğüs regülatörü · (.+)$/, (u) => ['rg:' + u.replace('−', '-')]], [/^Göğüs ekranı · 12 V jak ([+−])$/, (u) => ['jk:' + u.replace('−', '-')]], [/^Göğüs ekranı · HDMI$/, () => ['ek:HDMI']], [/^Göğüs ekranı · Touch/, () => ['ek:TOUCH']], [/^USB hub · giriş/, () => ['hb:GIR']], [/^USB hub · port (\d)$/, (n) => ['hb:P' + n]],
  [/^Raspberry Pi 5 · USB 3$/, () => ['pi:S1']], [/^Kafa giriş klemensi · (.+)$/, (u) => [u === 'GND' ? 'kg:-' : 'kg:+']], [/^PAM8403 · L([+−])$/, (u) => ['pm:L' + u.replace('−', '-')]], [/^kafa (pan|tilt) servosu · /, (k) => [k === 'pan' ? 'sp:G' : 'st:G']], [/^(sağ|sol) (S1 \(omuz öne-arka\)|S2 \(omuz yana\)|dirsek|bilek) servosu · (V\+|GND|sinyal)$/, (y, e, u) => (y === 'sol' ? [`sol-${EKLEM[e]}`] : { s1: ['ms:G'], dr: ['wd:G'], s2: ['ol:' + { 'V+': 'V', GND: 'G', sinyal: 'S' }[u]], bl: ['bl:' + { 'V+': 'V', GND: 'G', sinyal: 'S' }[u]] }[EKLEM[e]])],
];
const kimlikler = (d) => { for (const [re, f] of DUGUM) { const m = re.exec(d); if (m) return f(...m.slice(1)); } return null; };

// 2. derslerin sonunda gerçekten takılı uçlar: kablo → [[ders, uç]]
const TAKILI = new Map(), SON = {};
for (const d of DERSLER) { const v = d.veri(ham), m = new AdimMotoru(d, v); m.no = d.ADIMLAR.length; const S = SON[d.no] = m.durum(), ekle = (k, u) => { if (u) (TAKILI.get(k) || TAKILI.set(k, []).get(k)).push([d.no, u]); }; for (const t of v.teller || []) for (const u of [S.a?.[t.kimlik], S.b?.[t.kimlik], d.no === 1 && S.uc?.[t.kimlik]]) ekle(t.kablo, u); if (d.no === 2) for (const r of ['on-kirmizi', 'on-beyaz']) ekle('M03', S.a[r]); /* ön motorun çifti ders 2'nin teller listesinde ayrı durmaz */ }
// motor ucu fabrika fişidir: ders sonunda fiş motorda takılı olmalı
const FIS = { 'arka sağ': [2, (S) => S.fis === 'takili'], 'ön sağ': [2, (S) => S.onfis === 'takili'], 'arka sol': [3, (S) => S.fisK.arkaL === 0], 'ön sol': [3, (S) => S.fisK.onL === 0] };
// sürücünün motor ağzı: iki kablo tek çift olarak girer (cift-*), ikincisi aynı ağızda
const CIFT = { M02: 'M01', M04: 'M03' };
// dersin sözle verdiği iş: aynı hareket öbür kolda yinelenir, ders adıyla söyler
const SOZ = { 'sol-s1': [16, /sol kolda aynı ekleri/], 'sol-s2': [16, /Sol kolun yana açma ekini de bugün/], 'sol-dr': [16, /sol kolda aynı ekleri/], 'sol-bl': [16, /sol kolda aynı ekleri/] };
// 3. adıyla istisna: [kablo, uç kalıbı, neden]
export const ISTISNA = [
  ...['K01', 'K02', 'K03', 'K04', 'K05', 'U01', 'AU1', 'AU2', 'C01', 'H01'].map((k) => [k, /./, `kafa: ders ${k[0] === 'K' ? 12 : 13} daha yazılmadı`]),
  ['H02', /^Raspberry/, 'kafa: kablonun ürünü seçilmedi, yeri ders 14’te gösterildi'], ['G06', /^Ana anahtar/, 'ilk şarj günü (ders 17’den sonra, ayrı iş)'],
  ['B01', /IS/, 'akım teli: direnç ölçülüp onaylanınca'], ['B02', /IS/, 'akım teli: direnç ölçülüp onaylanınca'], ['X01', /^ESP32 · GPIO3[23]$/, 'akım teli: direnç ölçülüp onaylanınca'],
  ['AU3', /^Hoparlör/, 'hoparlör: montajın on ikinci dersi'], ['X01', /^PC817 modülü · çıkış VCC|^ESP32 · 3V3/, 'gelen PC817 modülünde çıkış VCC ucu yok (referans/blokB-gercekler.md § 3.4)'],
];
const acik = [], kulla = new Set(); let uc = 0, kapali = 0, soz = 0, fis = 0;
for (const k of kablolar) for (const d of k.damarlar) for (const y of ['a', 'b']) {
  uc++; const ad = d[y], motor = MOTOR.exec(ad) && FIS[ad.split(' · ')[0].replace('JGB37 ', '')], ne = `${k.kimlik} ${d.ad} → ${ad}`; if (motor) { fis++; say(motor[1](SON[motor[0]]), `${ne}: fiş ders ${motor[0]}’in sonunda takılı değil`); continue; }
  const is = ISTISNA.find(([id, re]) => id === k.kimlik && re.test(ad) && !(id === 'X01' && /3V3/.test(ad) && !/VCC/.test(d.a))), id = is ? [] : kimlikler(ad); if (!is && !id) { say(false, `${ne}: bu düğümün derslerdeki kimliği yazılmamış`); continue; }
  const l = [...(TAKILI.get(k.kimlik) || []), ...(TAKILI.get(CIFT[k.kimlik]) || [])], var_ = id.some((x) => l.some(([, u]) => (x instanceof RegExp ? x.test(u) : u === x)));
  if (is) { kulla.add(is); continue; } if (var_) { kapali++; continue; } const s = SOZ[id[0]]; if (s) { const ders = DERSLER.find((x) => x.no === s[0]); say(s[1].test(JSON.stringify([ders.ADIMLAR, ders.ELEKTRIK])), `${ne}: ders ${s[0]} bu işi sözle vermiyor`); soz++; continue; } acik.push(ne);
}
for (const i of ISTISNA) say(kulla.has(i), `istisna kullanılmıyor: ${i[0]} (${i[2]})`);
for (const a of acik) say(false, 'AÇIK UÇ  ' + a);
console.log(`• ${kablolar.length} kablo, ${uc} uç: ${kapali} derste takılı, ${fis} motor fişi, ${soz} sözle (sol kol), ${uc - kapali - fis - soz - acik.length} adıyla istisna, ${acik.length} açık`);
for (const i of ISTISNA) console.log(`    istisna ${i[0]}: ${i[2]}`);
console.log(hata ? `KALDI: ${hata} hata` : 'GEÇTİ: 0 hata'); process.exit(hata ? 1 : 0);
