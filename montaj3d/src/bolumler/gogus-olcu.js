// "Göğüs ve omuz" bölümünün (kayıttaki F3 + F4) ölçüleri ve bant kayıtları (mm, CAD ekseni: x sağ, y yukarı, z öne). three'siz. Dayanak: referans/kabuk-gogus-omuz.md ve CAD ağı (sinama/blok11-arac); üretim hepsini ağdan yeniden ölçer (gogus-veri.js).
// Bant kaydının alanları etek-olcu.js'nin başında, ek alanlar govde-olcu.js'de yazılı. Fark: yol iki parçalı, önce YUKARI kadar yukarıda yandan gelir, sonra aşağı iner.
import { GOVDE } from './govde-cad.js';
import { CEP, GOMME_DIP, ELLE, DENEME, orta, vidaHesap, vidaOlc } from './kabuk-olcu.js';
import { M4 } from '../duzeltme.js';
import { M6 } from '../duzeltme-iskelet.js';
export { CEP, GOMME_DIP, ELLE, DENEME, orta, M4, M6 };
const VIDA = { vida: { nesne: 'm518', dis: 'M5', boy: 18, alyan: 'alyan3' }, kisa: { nesne: 'm36', dis: 'M3', boy: 6, alyan: 'alyan2' }, somun: { ic: 9, flans: 5, r: 2.5, kalin: 1, sac: 3 }, duvar: 3, kalin: 10 };
/** Bant yerine inerken önce bu kadar yukarıda yandan gelir. Göğüs: rehberin yolu, ölçümde boş (sağda 15, solda 20 mm'den başlar). Omuz: ölçümde 12–15 mm; rehberin 16'sı kapağın cıvatalarına da değiyor */
export const YUKARI = { gs: 16, gl: 24, ms: 14, ml: 14 };
/** Dikişler [x, y, z] ve dışa yön, sağ yan. D: üstteki bandın dış yüzü, G: altta kalan dildeki pirinç somunun ağzı (Ø8 halkanın üstü, kenarın iç yüzüne sıfır payla değer) */
const EGIK = [0, 0.2588, 0.9659], ARKA = [0, 0.04, -0.9992];
const Y1005 = { D: [[78.03, 1010.3, 123.24], [150.05, 1010.66, 17.87], [98, 1011, -88]], n: [[0, -0.574, 0.819], [0.973, -0.231, 0], [0, 0, -1]] };
const Y1198 = { G: [[80.25, 1234, 73.83], [93, 1204, -79.13], [120, 1204, -79.13]], D: [[80.25, 1234, 75.33], [93, 1204.06, -80.63], [120, 1204.06, -80.63]], n: [[0, 0, 1], ARKA, ARKA] };
const XG = { G: [[-6, 1022.71, 126.7], [-6, 1223, 73.83]], D: [[-6, 1023.08, 128.09], [-6, 1223, 75.33]], n: [EGIK, [0, 0, 1]] }, XO = { G: [[-6, 1255, 73.83], [-6, 1255, -77.63]], D: [[-6, 1255, 75.33], [-6, 1255.04, -79.12]], n: [[0, 0, 1], [0, 0.025, -0.9997]] };
const yana = (s, [x, y, z]) => [s * x || 0, y, z], dikis = (is, no, d, s, bant, es) => d[is === 'gomme' ? 'G' : 'D'].map((p, i) => ({ no: no + i, is, p: s ? yana(s, p) : p, n: s ? yana(s, d.n[i]) : d.n[i], es: { bant, no: es === null ? null : es + i } }));
const brk = (s) => ({ no: 1, is: 'braket', p: [s * 152, 1120, 0], n: [s, 0, 0], es: { parca: `Govde braketi ${s > 0 ? 'sag' : 'sol'} y1095` } });
const R = { mor: ['#9a86d8', 'Mor', '#3d2c7d', '#5b45a3', '#2c2160'], yesil: ['#93a84a', 'Yeşil', '#3f4c12', '#5d6f1f', '#2b350a'], turkuaz: ['#4fa6a8', 'Turkuaz', '#0f4f52', '#1d7174', '#083638'], kiremit: ['#c9785c', 'Kiremit', '#6e2c16', '#97462b', '#4c1c0d'] }, renk = (r) => ({ renk: R[r][0], renkAd: R[r][1], koyu: R[r].slice(2) });
/** Yanda durulan yerler (yan) ve tutma yeri. duz: dikişle aynı hizadan gelmek, yanlış yol */
const ortak = (s, k) => { const kod = 'gogus' + k.toUpperCase(), bb = GOVDE[kod].bb, y = bb[1], h = bb[4] - y; return { k, kod, cad: GOVDE[kod].ad, ...VIDA, toplu: true, it: [s, 0, 0], yolu: [[180, 0], [YUKARI[k], 0, [0, 1, 0]]], bb, kenar: [['orta kenar', [-s, 0, 0.95]], ['dış yan', [0.95 * s, 0, 0]]], yan: { it: [s * 345, y + h / 2 + 30, -30], duz: [s * 335, y - 75, 60], ust: [s * 90, y + h + 130, 0], on: [s * 60, y + h / 2, 350], [s > 0 ? 'sol' : 'sag']: [-s * 330, y + h / 2 + 10, 0] }, tut: [[s * 50, h / 2 - 12, 40], [s * ((bb[3] - bb[0]) / 2 - 8), h / 2 - 20, -30]], takoz: [] }; };
const KAPAK = (l) => l.map(([x, y, z]) => ({ p: [x, y, z], n: ARKA })), KASET = (s) => [[1220.2, 18.13], [1232.49, 38.84]].map(([y, z]) => ({ p: [s * 152, y, z], n: [s, 0, 0], dip: 6.2 }));
/** Göğüs. ek: üst arka kapağın pirinç somunları, bu bölümde boş kalır */
export const GS = { ...ortak(1, 'gs'), ad: 'Göğüs bandı sağ', eklenen: 'Göğüs sağ', es: 'gl', kat: 0, ...renk('mor'), aday: ['gl'], delik: [brk(1), ...dikis('dudak', 2, Y1005, 1, 'os', null), ...dikis('gomme', 5, XG, 0, 'gl', 5), ...dikis('gomme', 7, Y1198, 1, 'ms', 2)], ek: KAPAK([[0, 1036, -85.82], [45, 1036, -85.82], [69, 1090, -83.67], [69, 1155, -81.09]]) };
export const GL = { ...ortak(-1, 'gl'), ad: 'Göğüs bandı sol', eklenen: 'Göğüs sol', es: 'gs', kat: 0, ...renk('yesil'), delik: [brk(-1), ...dikis('dudak', 2, Y1005, -1, 'ol', null), ...dikis('dudak', 5, XG, 0, 'gs', 5), ...dikis('gomme', 7, Y1198, -1, 'ml', 2)], ek: KAPAK([[-45, 1036, -85.82], [-69, 1090, -83.67], [-69, 1155, -81.09]]) };
/** Omuz: braketi yok. ek: kablo kasetinin pirinç somunları, kolla birlikte dolar */
export const MS = { ...ortak(1, 'ms'), ad: 'Omuz bandı sağ', eklenen: 'Omuz sağ', es: 'ml', kat: 1, ...renk('turkuaz'), aday: ['ml'], delik: [...dikis('dudak', 2, Y1198, 1, 'gs', 7), ...dikis('gomme', 5, XO, 0, 'ml', 5)], ek: KASET(1) };
export const ML = { ...ortak(-1, 'ml'), ad: 'Omuz bandı sol', eklenen: 'Omuz sol', es: 'ms', kat: 1, ...renk('kiremit'), delik: [...dikis('dudak', 2, Y1198, -1, 'gl', 7), ...dikis('dudak', 5, XO, 0, 'ms', 5)], ek: KASET(-1), sonTut: [-47, 51, 33] /* üst yüz, bandın kendi ekseninde; vida ile 6 numaradan uzak */ };
/** Takma sırası (kayıttaki sıra) */
export const BANTLAR = [GS, GL, MS, ML], HEPSI = BANTLAR.map((b) => b.k), bant = (k) => BANTLAR.find((b) => b.k === k), KATLAR = [[GS, GL], [MS, ML]];
export const EKLI = { gs: 'göğüs sağın', gl: 'göğüs solun', ms: 'omuz sağın', ml: 'omuz solun', os: 'orta sağın', ol: 'orta solun' };
/** Yoklanan braket: göğüs bandının sağdaki braketi */
export const BRAKET = { ad: 'Govde braketi sag y1095', bb: GOVDE.braketU.bb, somun: 152 - VIDA.somun.ic };
/** Göğsün ve ekranın yatıklığı: dışa (öne) bakan yön */
export const ON = EGIK;
/** Taşıyıcının iki M6 vidası: başın altı (pulun üstü), dışa z. Kanal somunu direğin ön kanalında */
export const TAS = { kod: 'gogusTA', vida: { 1: [0, 1079.72, 27.6], 2: [0, 1139.72, 27.6] }, n: [0, 0, 1], boy: 18, nesne: 'm618', alyan: 'alyan5' };
/** Ekran: cebin önünde ACIK mm'de fişleri takılır, sonra yatıklığı boyunca sürülür. vida: dört M4'ün başının altı (pulun üstü), arkaya bakar. port: ekranın sol yan girintisindeki üç yuva, yeri temsilî */
export const ACIK = 100, EKRAN = { kod: 'gogusEK', yol: 220, vida: Object.fromEntries([[37.5, 1145.84, 55.97], [37.5, 1073.39, 75.38], [-37.5, 1145.84, 55.97], [-37.5, 1073.39, 75.38]].map((p, i) => [i + 1, p.map((v, c) => v - 0.4 * EGIK[c])])), n: EGIK.map((v) => -v), boy: 12, girme: 5.2, nesne: 'm412', alyan: 'alyan3', port: { h: [-110, 1119, 82], u: [-110, 1100, 87], g: [-110, 1088, 90] }, pay: 5 };
/** Fişler: kod ve boy kablolar.json'dan; dinlen: takılmadan önce cebin solunda durduğu yer, bas: çizimin başladığı yer (ikisi de temsilî) */
export const FIS = { h: { kod: 'H02', ad: 'HDMI', boy: 950, yol: 757, renk: '#2f3438', dinlen: [-205, 1165, 150], bas: [-40, 1160, 10] }, u: { kod: 'U05', ad: 'USB', boy: 640, yol: 395, renk: '#4c6f94', dinlen: [-222, 1120, 160], bas: [-30, 1121, -10] }, g: { kod: 'G21', ad: '12 V', boy: 1720, yol: 1376, renk: '#c8242b', dinlen: [-205, 1075, 170], bas: [-35, 1100, -20] } };
/** Çerçeve: iki yarı, sekiz M3×6 bandın dışından flanşın pirinç somununa. yuz: bandın dış yüzü */
export const CERCEVE = { s: { kod: 'gogusCS', ad: 'sağ' }, l: { kod: 'gogusCL', ad: 'sol' }, vida: Object.fromEntries([[-120, 0], [-50, 0], [50, 0], [120, 0], [120, 1], [50, 1], [-50, 1], [-120, 1]].map(([x, a], i) => [i + 1, a ? [x, 1022.71, 128.19] : [x, 1216.14, 76.37]])), n: EGIK, boy: 6, duvar: 2.9, nesne: 'm36', alyan: 'alyan2', yol: 110 };
/** Omuz bandının yanındaki kablo yarığı (kayıtta 12 × 6 mm) ve çıkacak üç uç; bas, dinlen: arka açıklıkta beklediği yer (temsilî) */
/** Dirsek ve bilek uzatmasının kesim boyu, mm: kayıttaki boy + montaj 16'daki ek payı (PLAN.md, kol uzatmalarının kesim boyu) [hesap, denenmedi]; sınama ikisini kaynağıyla karşılaştırır */
export const UZATMA = { kayit: 1856, pay: 80, boy: 1936 };
export const YARIK = { s: [152, 1227, 29], l: [-152, 1227, 29], en: 6, boy: 12, dinlen: [62, 1118, -135], bas: [20, 1190, -40], cik: 26, renk: ['#d98a1f', '#2e8b57', '#7a5bb0'] };
/** CAD ağından ölçülenler (sinama/blok11-arac/ek-olc.mjs); üretim yeniden ölçer. duz: dikiş hizasında yandan gelirken takıldığı mm, on: önden, ic, ters: içi dışa ve baş aşağı. dil: inişte dilin yolda olduğu son mm, esne: önde gereken açılma (inişe dikişe 10 mm kala). kapak: omuzda yan duvarın rulman kapağını aşmak için açılması gereken, kapakBos: kapağın yoldan çıktığı yükseklik */
export const OLCUM = { gs: { duz: 161, on: 107, ic: 170, ters: 12 }, gl: { duz: 137, on: 107, ic: 158, ters: 12 }, ms: { duz: 161, on: 158, ic: 171, ters: 163 }, ml: { duz: 137, on: 158, ic: 159, ters: 151 }, dil: 13, esne: 7, kapak: 5, kapakBos: 6, sap: 150, sapUzun: 170 };
/** Yerleşim (CAD ekseni). bantta: tabla bandın yanında; önde çalışırken (taşıyıcı, ekran, çerçeve) tabla robotun sağ önünde yan yatık durur, tepsi solda; ekran arkadan vidalanırken tepsi arkada */
export const TEPSI = { x: 120, z: [0, 150] }, YERLESIM = { sehpa: [388, -312], aday: [388, -520], tepsi: [440, 60, 110], en: 222, boy: [-640, -200], onTabla: [430, 960, 260], onTepsi: [-440, 945, 110], arkaTepsi: [440, 1000, -330], cerceve: [345, 515] };
export const hesap = (b = GS) => { const h = vidaHesap(b); return { ...h, dip: GOMME_DIP, delik: b.delik.length, gomme: b.delik.filter((d) => d.is === 'gomme').length + (b.ek?.length || 0), don: vidaOlc(b.vida).basR * 2 }; };
