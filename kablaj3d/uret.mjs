// Lale 3B kablaj simülasyonu üretimi:  node uret.mjs
// Kayıtları okur, çapraz denetler, CAD ağını sıkıştırır, tek dosya index.html yazar. Uyuşmazlıkta DURUR (çıkış kodu 1).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ders3Kur, ders4Kur } from './uret-bloka.mjs';
import { ders7Kur } from './uret-blokb.mjs'; import { ders8Kur, ders9Kur } from './uret-blokc.mjs'; import { ders10Kur, ders11Kur } from './uret-blokd.mjs'; import { ders14Kur, ders15Kur } from './uret-blokf.mjs'; import { ders16Kur } from './uret-blokg.mjs'; import { ders17Kur } from './uret-blokh.mjs';
import { kartDenetle } from './uret-kart.mjs';

const KOK = path.dirname(fileURLToPath(import.meta.url));
const ROBOT = path.dirname(KOK);
const NPM = process.env.LALE_NPM || process.env.USERPROFILE.replaceAll('\\', '/') + '/Documents/Araclar/lale-kablaj3d-npm';
const CAD = process.env.LALE_CAD || process.env.USERPROFILE.replaceAll('\\', '/') + '/Documents/Lale-film/kaynak/model';
const ONBELLEK = path.join(NPM, 'onbellek');            // OneDrive'da ara dosya tutma
const json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
class Uyusmazlik extends Error {}
const sart = (k, m) => { if (!k) throw new Uyusmazlik(m); };

// ------------------------------------------------------------------------------------------------ 1. kayıt → bağlantı verisi
export function veriKur({ kayit, yuz, yolMetni }) {
  const kablo = (id) => { const k = kayit.kablolar.find((x) => x.kimlik === id); sart(k, `kablolar.json içinde ${id} yok`); return k; };
  const M04 = kablo('M04'), N02 = kablo('N02'), M03 = kablo('M03');
  const parca = (ad) => { const p = yuz.parcalar.find((x) => x.parca === ad); sart(p, `yuzler.json içinde "${ad}" yok`); return p; };

  // tel renkleri: yuzler.json "kırmızı (1)" biçimi; motor uçları M04.renk.iletken ile çapraz denetlenir
  const ASCII = { 'kırmızı': 'kirmizi', beyaz: 'beyaz', 'sarı': 'sari', 'yeşil': 'yesil', mavi: 'mavi', siyah: 'siyah' };
  const teller = [...M04.damarlar.map((d) => ({ d, kablo: 'M04', motor: d.b, hedef: d.a })),
    ...N02.damarlar.map((d) => ({ d, kablo: 'N02', motor: d.a, hedef: d.b }))].map(({ d, kablo, motor, hedef }) => {
    const u = parca('JGB37 arka sağ').uclar.find((x) => x.dugum === motor);
    sart(u, `yuzler.json: "${motor}" düğümü yok`);
    const m = /^(\S+) \((\d)\)/.exec(u.kart_yazisi); sart(m && ASCII[m[1]], `tel rengi okunamadı: ${u.kart_yazisi}`);
    return { kimlik: ASCII[m[1]], renkAdi: m[1], no: +m[2], kablo, damar: d.ad, rol: motor.split(' · ')[1], motorDugum: motor, hedefDugum: hedef,
      seriDirenc: /1 kΩ seri/.test(d.not || '') };
  }).sort((a, b) => a.no - b.no);
  sart(teller.length === 6 && new Set(teller.map((t) => t.kimlik)).size === 6, 'altı ayrı renkli tel bekleniyordu');
  const tel = (rol) => teller.find((t) => t.rol === rol);
  const il = M04.renk.iletken;
  const kr = /\+ (\S+) \((\d)\), − (\S+) \((\d)\)/.exec(il); sart(kr, 'M04.renk.iletken okunamadı');
  const kucuk = (s) => s.toLocaleLowerCase('tr');
  sart(kucuk(kr[1]) === tel('motor +').renkAdi && +kr[2] === tel('motor +').no, 'motor + rengi kayıtla uyuşmuyor');
  sart(kucuk(kr[3]) === tel('motor −').renkAdi && +kr[4] === tel('motor −').no, 'motor − rengi kayıtla uyuşmuyor');
  sart(tel('motor −').kimlik === 'beyaz', 'kayıttaki UYARI: motor − beyaz olmalı');
  sart(/siyah tel \(6\) enkoder GND/.test(il) && tel('enkoder GND').kimlik === 'siyah' && tel('enkoder GND').no === 6, 'siyah tel enkoder GND olmalı');
  for (const d of ['M+', 'M−']) sart(M03.damarlar.find((x) => x.ad === d)?.a === M04.damarlar.find((x) => x.ad === d)?.a, 'M03 ve M04 aynı klemense girmiyor');

  // bütün uçlar: BTS7960 sağ + ESP32
  const uclar = [];
  const ekle = (on, ad) => { for (const u of [...parca(ad).uclar, ...(parca(ad).bos_uclar || []).map((b) => ({ ...b, bos: true }))]) {
    if (/USB|düğme/.test(u.kart_yazisi + (u.grup || ''))) { if (!/başlık/.test(u.grup || '')) continue; }
    const a = u.kart_yazisi + (on === 'esp' && u.kart_yazisi === 'GND' ? '.' + u.kenar : '');
    uclar.push({ id: `${on}:${a}`, parca: on, anahtar: a, yazi: u.kart_yazisi.replace('-', '−'), dugum: u.dugum || null, nokta: u.nokta || null, kenar: u.kenar, sira: u.sira,
      tur: /vidal/.test(u.tur || '') ? 'vidali' : 'pin', bos: !!u.bos });
  } };
  ekle('bts', 'BTS7960 sağ'); ekle('esp', 'ESP32');
  sart(uclar.filter((u) => u.parca === 'bts').length === 12 && uclar.filter((u) => u.parca === 'esp').length === 30, `uç sayısı beklenmedik: ${uclar.length}`);
  for (const t of teller) { t.hedefler = uclar.filter((u) => u.dugum === t.hedefDugum).map((u) => u.id); sart(t.hedefler.length, `${t.hedefDugum} için uç yok`); }
  // GPIO16 kartta RX2 yazar; kayıttaki gpio numarası da tutmalı
  for (const d of N02.damarlar) if (d.gpio) sart(d.b === `ESP32 · GPIO${d.gpio}`, `N02 ${d.ad}: gpio alanı düğümle uyuşmuyor`);

  // CAD yolları: elle kopya yok, kaynak metinden okunur
  const sayi = '-?\\d+(?:\\.\\d+)?';
  const y4 = new RegExp(`\\((87, 120, 140)\\), \\((87, 112, 40)\\), \\((80, 88, 36)\\), \\((80, 85\\.5, -150)\\)`).exec(yolMetni.taban);
  sart(y4, 'taban_parcalar.py yol 4 (arka sağ bölüm) değişmiş');
  const n = (s) => s.split(',').map(Number);
  const yolM04 = [y4[4], y4[3], y4[2], y4[1]].map(n).concat([[80, 120, 196]]);
  sart(/\(80, 120, 196\), \(87, 120, 140\)/.test(yolMetni.taban), 'yol 4 BTS önü noktası değişmiş');
  sart(/"N02": \[\(110\.0, 80\.0, -183\.0\), \(xa \+ 5\.0, Y_ALT, -150\.0\).*\n?.*\(25\.0, Y_ARA, Z_KK\), \(25\.0, Y_UST, Z_KK\), \(38\.0, Y_UST, 110\.0\), \(38\.0, Y_UST, 90\.0\)/.test(yolMetni.sema), 'kablo_yolu_taban.py N02 yolu değişmiş');
  const kk = /kat_kesik_on=\((-?\d+\.\d), (-?\d+\.\d), (-?\d+\.\d), (-?\d+\.\d)\)/.exec(yolMetni.arayuz); sart(kk, 'arayuz.py kat_kesik_on yok');
  const zk = (+kk[3] + +kk[4]) / 2;
  const yolN02 = [[85, 112, 40], [85, 155, 40], [25, 155, zk], [25, 184, zk], [38, 184, 110], [38, 184, 90]];
  const dl = /motor_kablo_delik=\(\(\d+\.\d, \d+\.\d\), \((\d+\.\d), (\d+\.\d)\)\)/.exec(yolMetni.arayuz); sart(dl && +dl[1] === 80 && +dl[2] === 36, 'motor kablo deliği yeri değişmiş');

  const d2 = ders2Kur({ kablo, parca, uclar, sart, kayit }), d3 = ders3Kur({ kablo, parca, sart, kayit, uclar2: d2.uclar }), d4 = ders4Kur({ kablo, parca, sart, kayit, uclar2: d2.uclar }), d7 = ders7Kur({ kablo, parca, sart, espUclar: uclar.filter((u) => u.parca === 'esp') }), d8 = ders8Kur({ kablo, sart }), d9 = ders9Kur({ kablo, sart }), d10 = ders10Kur({ kablo, sart, kayit }), d11 = ders11Kur({ kablo, sart }), d14 = ders14Kur({ kablo, sart, kayit }), d15 = ders15Kur({ kablo, sart, kayit }), d16 = ders16Kur({ kablo, sart, kayit }), d17 = ders17Kur({ kablo, sart, kayit });

  return { kayit: { surum: kayit.surum, tarih: kayit.tarih }, teller, uclar, d2, d3, d4, d7, d8, d9, d10, d11, d14, d15, d16, d17, yolM04, yolN02, delik: [80, 93, 36], kesik: kk.slice(1).map(Number),
    makaron: { M04: M04.renk.makaron, N02: N02.renk.makaron, M04c: M04.renk.cizim, N02c: N02.renk.cizim },
    teyit: [...new Set([...M04.teyit, ...N02.teyit])] };
}
/** İkinci ders (sağ sürücü): M03, G13, B02. Uçlar yuzler.json'dan, damarlar kablolar.json'dan; ikisi tutmazsa üretim durur. */
function ders2Kur({ kablo, parca, uclar, sart, kayit }) {
  const M03 = kablo('M03'), G13 = kablo('G13'), B02 = kablo('B02'), M04 = kablo('M04'), G16 = kablo('G16'), damar = (k, ad) => { const d = k.damarlar.find((x) => x.ad === ad); sart(d, `${k.kimlik}: "${ad}" damarı yok`); return d; };
  // M03: aynı iki klemens, kırmızı +, BEYAZ −, siyah enkoderin toprağı
  sart(/\+ kırmızı \(1\), − BEYAZ \(2\)/.test(M03.renk.iletken) && /siyah tel \(6\) enkoder GND/.test(M03.renk.iletken), 'M03: renk kaydı değişmiş');
  sart(/aynı M\+ \/ M− klemensine\s*paralel/.test(M03.sonlandirma), 'M03: iki motor aynı klemense kaydı değişmiş');
  for (const [d, n] of [['M+', 'motor +'], ['M−', 'motor −']]) { sart(damar(M03, d).a === damar(M04, d).a, 'M03 ' + d + ' arka motorla aynı klemenste değil'); sart(damar(M03, d).b === 'JGB37 ön sağ · ' + n && parca('JGB37 ön sağ').uclar.some((u) => u.dugum === damar(M03, d).b), 'M03 ' + d + ' ön motor ucu yuzler.json ile uyuşmuyor'); }
  // G13: 12 AWG, sarı M5 pabuç, + A2'ye, − Y2'ye
  sart(G13.kesit.awg === 12 && /sarı M5 halka pabuç/.test(G13.sonlandirma) && /\+ kırmızı, − \/ GND siyah/.test(G13.renk.iletken) && G13.teyit.some((t) => /çatal pabuç/.test(t)), 'G13: kesit, pabuç ya da renk kaydı değişmiş');
  const bp = kayit.klemens_turleri['bara-pabuc'], kp = bp.kopruler, sap = (bara, d) => { const l = Object.entries(kp[bara].yerlesim).filter(([, v]) => v.includes(d)).map(([k]) => k); sart(l.length === 1, d + ' için tek saplama bekleniyordu'); return l[0]; };
  sart(bp.saplama_basina_en_cok_pabuc === 4 && kp['Anahtarlı bara · +'].adet === 3 && kp['Yıldız barası · GND'].adet === 4, 'bara köprü kaydı değişmiş');
  const bara = [['Anahtarlı bara', 'A'], ['Yıldız barası', 'Y']].flatMap(([ad, h]) => parca(ad).uclar.map((u) => { sart(u.kart_yazisi === h + u.sira, ad + ' etiketi değişmiş'); return { id: 'bara:' + u.kart_yazisi, parca: 'bara', anahtar: u.kart_yazisi, yazi: u.kart_yazisi, dugum: u.dugum, nokta: u.nokta, sira: u.sira, tur: 'saplama', bos: false }; }));
  sart(bara.length === 9, 'bara saplama sayısı değişmiş');
  for (const [d, k] of [['+', 'A'], ['−', 'Y']]) { const s = sap(k === 'A' ? 'Anahtarlı bara · +' : 'Yıldız barası · GND', 'G13/' + d); sart(s === '2' && sap(k === 'A' ? 'Anahtarlı bara · +' : 'Yıldız barası · GND', 'G16/' + d) === '2' && new RegExp('G13 \\' + d).test(parca(k === 'A' ? 'Anahtarlı bara' : 'Yıldız barası').uclar[1].not), 'G13 / G16 ' + d + ' saplaması 2 değil'); }
  sart(G16.kesit.awg === 16, 'G16 kesiti değişmiş');
  // B02: arayüz kartının iki BTS başlığı
  const ara = parca('Arayüz kartı').uclar.filter((u) => /^BTS (sol|sağ) başlığı/.test(u.grup || '')).map((u) => { const y = /sol/.test(u.grup) ? '.sol' : '', a = /IS/.test(u.kart_yazisi) ? 'IS' : u.kart_yazisi; return { id: 'ara:' + a + y, parca: 'ara', anahtar: a + y, yazi: u.kart_yazisi, dugum: u.dugum, nokta: u.nokta, sira: u.sira, tur: 'pin', bos: false, grup: y ? 'sol' : 'sağ', olcSart: /T6 ölçülmeden bağlanmaz/.test(u.not || '') }; });
  sart(ara.length === 8 && ara.filter((u) => u.olcSart).length === 2, 'arayüz kartının BTS başlıkları değişmiş');
  sart(B02.teyit.some((t) => /T6 \(IS direnci önce ölçülür\)/.test(t)) && B02.kesit.awg === 22 && /\+ kırmızı, GND siyah, sinyal sarı \/ mavi/.test(B02.renk.iletken), 'B02: T6, kesit ya da renk kaydı değişmiş');
  const uc = [...uclar, ...ara, ...bara], bul = (dugum, on, yan) => uc.filter((u) => u.dugum === dugum && u.id.startsWith(on) && (on !== 'ara:' || u.grup === yan)).map((u) => u.id);
  const T = [];
  for (const [kimlik, renk, renkAdi, ad, d] of [['cift-kirmizi', 'kirmizi', 'kırmızı', 'Burulmuş iki kırmızı tel', 'M+'], ['cift-beyaz', 'beyaz', 'beyaz', 'Burulmuş iki beyaz tel', 'M−']]) T.push({ kimlik, renk, renkAdi, ad, kablo: 'M03', damar: d, rol: d === 'M+' ? 'motor +' : 'motor −', a: bul(damar(M03, d).a, 'bts:'), b: [] });
  T.push({ kimlik: 'g13-arti', renk: 'kirmizi', renkAdi: 'kırmızı', ad: 'Kalın kırmızı tel', kablo: 'G13', damar: '+', rol: '12 V', a: bul(damar(G13, '+').b, 'bts:'), b: ['bara:A' + sap('Anahtarlı bara · +', 'G13/+')] }, { kimlik: 'g13-eksi', renk: 'siyah', renkAdi: 'siyah', ad: 'Kalın siyah tel', kablo: 'G13', damar: '−', rol: 'güç toprağı', a: bul(damar(G13, '−').a, 'bts:'), b: ['bara:Y' + sap('Yıldız barası · GND', 'G13/−')] });
  for (const [kimlik, renk, renkAdi, ad, d, rol] of [['in1', 'sari', 'sarı', 'Tek uçlu sarı tel', 'IN1 (ileri PWM)', 'ileri komut'], ['in2', 'mavi', 'mavi', 'Tek uçlu mavi tel', 'IN2 (geri PWM)', 'geri komut'], ['en', 'sari', 'sarı', 'Çatallı sarı tel', 'EN1 + EN2', 'açma'], ['is', 'mavi', 'mavi', 'Çatallı mavi tel', 'IS1 + IS2', 'akım ölçümü'], ['vcc', 'kirmizi', 'kırmızı', 'İnce kırmızı tel', 'VCC 5 V', '5 V'], ['gnd', 'siyah', 'siyah', 'İnce siyah tel', 'GND', 'sinyal toprağı']]) {
    const x = damar(B02, d), e = /^ESP32/.test(x.b); if (x.gpio) sart(x.b === 'ESP32 · GPIO' + x.gpio, 'B02 ' + d + ': gpio alanı düğümle uyuşmuyor'); T.push({ kimlik, renk, renkAdi, ad, kablo: 'B02', damar: d, rol, a: bul(x.a, 'bts:'), b: bul(x.b, e ? 'esp:' : 'ara:', 'sağ') });
  }
  const say = { 'cift-kirmizi': [1, 0], 'cift-beyaz': [1, 0], 'g13-arti': [1, 1], 'g13-eksi': [1, 1], in1: [1, 1], in2: [1, 1], en: [2, 1], is: [2, 1], vcc: [1, 1], gnd: [1, 1] };
  for (const t of T) { sart(t.a.length === say[t.kimlik][0] && t.b.length === say[t.kimlik][1], `${t.kablo} ${t.damar}: uç sayısı beklenmedik (${t.a} / ${t.b})`); t.hedefler = t.kimlik === 'is' ? [] : [...t.a, ...t.b]; t.bekler = t.kimlik === 'is'; }
  sart(T.reduce((n, t) => n + (t.kablo === 'B02'), 0) === B02.damarlar.length, 'B02 damar sayısı değişmiş');
  return { teller: T, uclar: uc, teyit: [...new Set([...M03.teyit, ...G13.teyit, ...B02.teyit])], boy: { M03: M03.boy_tahmin.mm, G13: G13.boy_tahmin.mm, B02: B02.boy_tahmin.mm } };
}
export function kaynaklariOku() {
  const F = path.join(ROBOT, 'tasarim/freecad');
  return { kayit: json(path.join(ROBOT, 'planlama/adim3/kablolar.json')), yuz: json(path.join(ROBOT, 'kablaj/kaynak/yuzler.json')),
    yolMetni: { taban: fs.readFileSync(path.join(F, 'taban/taban_parcalar.py'), 'utf8'), sema: fs.readFileSync(path.join(F, 'lale158/kablo_yolu_taban.py'), 'utf8'),
      arayuz: fs.readFileSync(path.join(F, 'arayuz.py'), 'utf8') } };
}

// ------------------------------------------------------------------------------------------------ 2. CAD bağlamı
// Kendi modellerimizin aldığı CAD parçaları bağlamdan çıkar, konumları (sınır kutusu) veriye girer.
const YERINE = { motor: 'Motor JGB37-520 (arka sag)', bts: 'BTS7960 motor surucu sag', esp: 'ESP32 tasiyici kart (pertinaks)', esp32: 'ESP32 DevKit 30 pin', onMotor: 'Motor JGB37-520 (on sag)', salter: 'Ana anahtar ASW-A01 govdesi (tahmini zarf)' };
// İkinci dersin kendi modelleriyle gösterdiği parçalar: bağlamda kalır (birinci ders onları CAD'den çizer), yalnız konumları veriye eklenir.
const YER2 = { araKart: 'Arayuz karti (E2/E3)', xlA: 'XL4016 servo 6 V A (sag kol)', xlC: 'XL4016 cevre 5 V', sapA2: 'Bara civatasi M5x25 DIN 933 (anahtarli 2)', sapY2: 'Bara civatasi M5x25 DIN 933 (yildiz 2)', sase1: 'Civata M6x14 (plaka, uzun ray sag, z +235)', sase2: 'Civata M6x14 (plaka, uzun ray sag, z +90)',
  btsL: 'BTS7960 motor surucu sol', motAS: 'Motor JGB37-520 (arka sol)', motOS: 'Motor JGB37-520 (on sol)', xlB: 'XL4016 servo 6 V B (sol kol)' /* ders 3 ve 4 */, sonar: 'Sonar HC-SR04 (orta)' /* ders 11 */ };
function katman(q) {
  const [x0, y0, z0, x1, y1, z1] = q.bb;
  if (/[Ee]te[kg]|servis kapagi|Govde|govde|kabu[gk]/.test(q.ad + q.grup)) return q.ad === 'Govde diregi' ? 'sase' : null;
  if (y0 > 262 || /Acil stop/.test(q.ad)) return null;
  if (/Direk/.test(q.grup)) return y0 < 175 ? 'sase' : null;
  if (/Sonar/.test(q.ad)) return 'sase';
  if (/^(Teker 125.*arka sag|Kaplin.*arka sag|(Pul|Civata) M4.*\(teker arka sag\))/.test(q.ad)) return 'tekerSag';      // elle çevrilebilsin diye ayrı katman
  if (/arka sag/.test(q.ad) || (q.grup === 'Tahrik' && x0 > 100 && z1 < 0)) return 'tahrikSag';
  if (q.grup === 'Tahrik' && x0 > 100 && z0 > 0) return 'tahrikOn';       // ön sağ: fişi çıkarılan motorun tutucusu ve tekeri
  if (q.grup === 'Tahrik') return 'tahrik';
  if (/^Aku/.test(q.ad) || /takoz/.test(q.ad)) return 'aku';
  if (y0 >= 170 || /Elektronik kati|Guc paneli/.test(q.ad)) return (z0 + z1) / 2 > 24 ? 'katOn' : 'katArka';
  if (y0 > 170) return null;
  if (/BTS7960|XL4016/.test(q.ad)) return 'altKat';
  return 'sase';
}
function cadKur() {
  const dosya = ['v.bin', 'n.bin', 'i.bin', 'parts.json'].map((f) => path.join(CAD, f));
  const imza = dosya.map((f) => fs.statSync(f)).map((s) => s.size + ':' + s.mtimeMs).join('|') + '|' + zlib.crc32(cadKur.toString() + katman.toString() + kumele.toString() + JSON.stringify(YER2));
  fs.mkdirSync(ONBELLEK, { recursive: true });
  const ob = path.join(ONBELLEK, 'cad.json');
  if (fs.existsSync(ob)) { const o = json(ob); if (o.imza === imza) return o; }
  const oku = (f, T) => { const b = fs.readFileSync(f); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
  const V = oku(dosya[0], Float32Array), I = oku(dosya[2], Uint32Array), P = json(dosya[3]);
  const Nr = oku(dosya[1], Int16Array);
  const parcalar = [], pos = [], nor = [], idx = [];
  let nv = 0, ni = 0;
  const OLCEK = 0.02;
  const ekle = (q, k, kume) => {
    let vb = [], nb = [], ib = [];
    for (let i = 0; i < q.nv; i++) { const a = (q.v0 + i) * 3; vb.push(V[a], V[a + 1], V[a + 2]); nb.push(Nr[a], Nr[a + 1], Nr[a + 2]); }
    for (let i = 0; i < q.ni; i++) ib.push(I[q.i0 + i]);
    if (kume) ({ vb, nb, ib } = kumele(vb, nb, ib, kume));
    if (!ib.length) return;
    if (q.ad === 'Govde diregi') for (let i = 1; i < vb.length; i += 3) vb[i] = Math.min(vb[i], 330);
    const bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let i = 0; i < vb.length; i++) { const c = i % 3; bb[c] = Math.min(bb[c], vb[i]); bb[c + 3] = Math.max(bb[c + 3], vb[i]); }
    const n = vb.length / 3; sart(n < 65536, q.ad + ' çok büyük');
    parcalar.push({ ad: q.ad, k, r: q.renk, v0: nv, nv: n, i0: ni, ni: ib.length, bb: bb.map((x) => +x.toFixed(1)) });
    for (const x of vb) pos.push(Math.max(-32767, Math.min(32767, Math.round(x / (k === 'mini' ? 0.05 : OLCEK)))));
    for (let i = 0; i < nb.length; i += 3) { const l = Math.hypot(nb[i], nb[i + 1], nb[i + 2]) || 1; nor.push(...[0, 1, 2].map((c) => Math.round(nb[i + c] / l * 127)), 0); }
    for (const x of ib) idx.push(x);
    nv += n; ni += ib.length;
  };
  const yer = {};
  for (const [a, ad] of Object.entries(YERINE)) { const q = P.find((x) => x.ad === ad); sart(q, `CAD'de "${ad}" yok`); yer[a] = q.bb.map((x) => +x.toFixed(2)); }
  for (const [a, ad] of Object.entries(YER2)) { const q = P.find((x) => x.ad === ad); sart(q, `CAD'de "${ad}" yok`); yer[a] = q.bb.map((x) => +x.toFixed(2)); }
  const bant = Object.values(YERINE);
  for (const q of P) {
    if (bant.includes(q.ad)) continue;
    const k = katman(q); if (!k) continue;
    const kucuk = /^(Pul|Yayli pul|Fiberli|Isil gomme|Percin)/.test(q.ad);
    if (kucuk && k !== 'tahrikSag') continue;                       // gözle fark edilmeyen bağlantı elemanı
    const agir = /Omni teker/.test(q.ad) ? 3 : /Omni/.test(q.ad) ? 1.5 : /^(Civata|Vida|Cekic|Somun|Set vida)/.test(q.ad) ? 0.9 : /Kose|kose/.test(q.ad) ? 0.7 : 0;
    ekle(q, k, agir);
  }
  // küçük "robotun neresindeyiz" modeli: bütün robotun büyük parçaları, kaba
  for (const q of P) { const s = [0, 1, 2].map((c) => q.bb[c + 3] - q.bb[c]); if (Math.max(...s) > 60 && !/kablo|Kablo/.test(q.ad)) ekle(q, 'mini', 11); }
  const al = (T, d) => zlib.deflateRawSync(Buffer.from(new T(d).buffer), { level: 9 }).toString('base64');
  const o = { imza, olcek: OLCEK, olcekMini: 0.05, yer, parcalar, pos: al(Int16Array, pos), nor: al(Int8Array, nor), idx: al(Uint16Array, idx), nv, ni };
  fs.writeFileSync(ob, JSON.stringify(o));
  return o;
}
// ızgara kümeleme ile sadeleştirme (h mm)
function kumele(vb, nb, ib, h) {
  const m = new Map(), es = [], v = [], n = [], say = [];
  for (let i = 0; i < vb.length / 3; i++) {
    const nx = nb[i * 3], ny = nb[i * 3 + 1], nz = nb[i * 3 + 2], a = [Math.abs(nx), Math.abs(ny), Math.abs(nz)], e = a.indexOf(Math.max(...a));
    const s = Math.round(vb[i * 3] / h) + ',' + Math.round(vb[i * 3 + 1] / h) + ',' + Math.round(vb[i * 3 + 2] / h) + ',' + e + ([nx, ny, nz][e] > 0);
    let j = m.get(s); if (j === undefined) { j = say.length; m.set(s, j); v.push(0, 0, 0); n.push(0, 0, 0); say.push(0); }
    for (let c = 0; c < 3; c++) { v[j * 3 + c] += vb[i * 3 + c]; n[j * 3 + c] += nb[i * 3 + c]; } say[j]++; es.push(j);
  }
  for (let j = 0; j < say.length; j++) for (let c = 0; c < 3; c++) v[j * 3 + c] /= say[j];
  // aynı hücrenin farklı yönlü köşeleri aynı yere gelsin (çatlak olmasın)
  const hc = new Map(); for (const [s, j] of m) { const k = s.split(',').slice(0, 3).join(); (hc.get(k) || hc.set(k, []).get(k)).push(j); }
  for (const l of hc.values()) for (let c = 0; c < 3; c++) { let t = 0, w = 0; for (const j of l) { t += v[j * 3 + c] * say[j]; w += say[j]; } for (const j of l) v[j * 3 + c] = t / w; }
  const poz = new Map(); let g = 0; for (const l of hc.values()) { for (const j of l) poz.set(j, g); g++; }
  const o = []; const gor = new Set();
  for (let i = 0; i < ib.length; i += 3) { const a = es[ib[i]], b = es[ib[i + 1]], c = es[ib[i + 2]], A = poz.get(a), B = poz.get(b), C = poz.get(c);
    if (A === B || B === C || A === C) continue; const k = [A, B, C].sort((x, y) => x - y).join(); if (gor.has(k)) continue; gor.add(k); o.push(a, b, c); }
  return { vb: v, nb: n, ib: o };
}

// ------------------------------------------------------------------------------------------------ robot haritası
/** 73 kablo: adı, rengi kayıttan; yolu harita-uret.py'nin çıktısından (kaynak değiştiyse DURUR); dersi dizin.js PLAN'dan */
/** Ders verilerindeki `bekleyen` kablolar: ders biter, kablo yalnız yerini alır. Kimlik ve sebep dersin verisinden gelir */
export const bekleyenler = (DERSLER, veri) => DERSLER.flatMap((d) => (d.veri(veri).bekleyen || []).map((b) => ({ ...b, ders: d.no, adimlar: b.adimlar.filter((id) => d.ADIMLAR.some((a) => a.id === id)), kac: b.adimlar.length })));
export function haritaVeri({ kayit, yollar, PLAN, DERSLER, imza, adlar, bekleyen }) {
  for (const [f, i] of Object.entries(yollar.imza)) sart(imza(f) === i, `harita yolları eski (${f} değişmiş): py -3 harita-uret.py`);
  const dersi = new Map(); for (const p of PLAN) for (const k of p.kablolar) { sart(!dersi.has(k), k + ' iki derste'); dersi.set(k, p.no); }
  sart(kayit.kablolar.length === 73 && dersi.size === 73, `73 kablo bekleniyordu: kayıt ${kayit.kablolar.length}, ders planı ${dersi.size}`);
  for (const d of DERSLER) sart(PLAN[d.no - 1]?.ad === d.ad, `ders ${d.no} adı planla tutmuyor: ${d.ad}`);
  sart(Array.isArray(bekleyen), 'bekleyen kablo listesi verilmedi'); const bekler = new Map(); for (const b of bekleyen) { sart(dersi.get(b.kablo) === b.ders, `bekleyen ${b.kablo}, ${b.ders}. dersin planında yok`); sart(b.sebep && b.kac && b.adimlar.length === b.kac, `bekleyen ${b.kablo}: sebebi ya da ders adımı yok`); bekler.set(b.kablo, b.sebep); }
  const out = kayit.kablolar.map((k) => { const y = yollar.yollar[k.kimlik]; sart(y && dersi.has(k.kimlik), k.kimlik + ': yolu ya da dersi yok'); sart(adlar[k.kimlik], k.kimlik + ': haritadaki sade adı yok (src/harita-adlar.json)'); return { k: k.kimlik, is: adlar[k.kimlik], ad: k.ad, ...(/tasarlanmış yol yok/.test(k.boy_not || '') && { cizim: 1 }) /* kayıt: yolu CAD’de tasarlanmamış */, n: k.damarlar.length, r: k.renk.cizim, ders: dersi.get(k.kimlik), ...(bekler.has(k.kimlik) && { bekler: bekler.get(k.kimlik) }), ...y }; });
  sart(out.reduce((a, k) => a + k.n, 0) === 175, '175 damar bekleniyordu'); return out;
}

// ------------------------------------------------------------------------------------------------ 3. paket
async function uret() {
  const veri = veriKur(kaynaklariOku());
  // adım verisi kayıtla uyuşuyor mu (yanlış hedefli adım üretime giremez)
  const { DERSLER, PLAN } = await import('./src/dersler/dizin.js');
  for (const d of DERSLER) { const hata = d.denetle(d.ADIMLAR, d.veri(veri)); sart(!hata.length, d.ad + ': adım verisi kayıtla uyuşmuyor:\n  ' + hata.join('\n  ')); }
  const cad = cadKur();
  const harita = haritaVeri({ kayit: json(path.join(ROBOT, 'planlama/adim3/kablolar.json')), yollar: json(path.join(KOK, 'src/harita-yollar.json')), adlar: json(path.join(KOK, 'src/harita-adlar.json')), PLAN, DERSLER, bekleyen: bekleyenler(DERSLER, veri), imza: (f) => zlib.crc32(fs.readFileSync(path.join(ROBOT, f))) });
  const esbuild = createRequire(path.join(NPM, 'package.json'))('esbuild');
  console.log(`kart devresi: ${await kartDenetle({ KOK, NPM, esbuild, sart })} uç gerçekler dosyasında, ölçüm modelinde ve 3B kartta aynı`);
  const paket = await esbuild.build({ entryPoints: [path.join(KOK, 'src/ana.js')], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8',
    nodePaths: [path.join(NPM, 'node_modules')], legalComments: 'none',
    plugins: [{ name: 'veri', setup(b) { b.onResolve({ filter: /^veri:/ }, (a) => ({ path: a.path, namespace: 'veri' }));
      b.onLoad({ filter: /.*/, namespace: 'veri' }, (a) => ({ contents: JSON.stringify(a.path === 'veri:harita' ? harita : veri), loader: 'json' })); } }] });
  const js = paket.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
  const css = (await esbuild.transform(fs.readFileSync(path.join(KOK, 'src/stil.css'), 'utf8'), { loader: 'css', minify: true, charset: 'utf8' })).code;
  const { imza, ...c } = cad;
  const html = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lale: kablo takma alıştırması</title>
<link rel="icon" href="data:,"><style>${css}</style></head><body>
<script type="application/json" id="cad">${JSON.stringify(c)}</script>
<script>${js}</script></body></html>`;
  const cikti = process.env.LALE_CIKTI || path.join(KOK, 'index.html'); fs.mkdirSync(path.dirname(cikti), { recursive: true }); fs.writeFileSync(cikti, html);      // LALE_CIKTI: denemeyi başka yere yaz, canlıya dokunma
  const mb = (n) => (n / 1048576).toFixed(2) + ' MB';
  console.log(`${process.env.LALE_CIKTI ? cikti : 'index.html'} ${mb(Buffer.byteLength(html))}  (kod ${mb(js.length)}, CAD ${mb(JSON.stringify(c).length)}: ${cad.parcalar.length} parça, ${cad.nv} köşe, ${cad.ni / 3} üçgen)`);
  console.log('bağlantılar: ' + veri.teller.map((t) => `${t.renkAdi} → ${t.hedefler.join(' / ')}`).join(', '));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  uret().catch((e) => { console.error(e instanceof Uyusmazlik ? 'ÜRETİM DURDU: ' + e.message : e); process.exit(1); });
}
