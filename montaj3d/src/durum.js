// Durum makinesi: ne takılı, ne sıkılı. Üç boyut bilmez. Talimat adım numarasından değil durumdan türer; yanlış sıra, sökme ve geri alma aynı makineden çıkar.
// İş: { id, asama, nesne(S), hedef, el, bitti(S), engel(S, V) → null | { tur, soz, coz, sayi }, yap(S) }.   el: hareketin türü (etkilesim.js)
import { olculer, CAPRAZ } from './olcu.js';
import { Makine, nesneOf, arac, sayi, sira } from './makine.js';
import { M4, M3, ALYAN, KAPLIN, MOTOR, BRAKET, MOTOR_CIVATA, ISO4026 } from './duzeltme.js';

export const SURUM = 3;
export const ASAMALAR = ['Tanış', 'Cıvatalar', 'Braket', 'Cıvata boyu', 'Motor', 'Kaplin', 'Teker', 'Kontrol'];
export { nesneOf, arac, sayi };
export const M3_SIRA = [2, 0, 3, 1];                    // öneri sırası: çapraz
export const ilk = () => ({ yatik: false, tanis: { braket: false, motor: false, mil: false, kaplin: false }, alyan: { m4: false, m3: false }, ayri: { m4: false, m3: false }, braket: 'tezgah', yon: 1, pul4: false, m4: ['yok', 'yok'], anahtar: null,
  deney: 0, pul3: false, motor: 'tezgah', m3: ['yok', 'yok', 'yok', 'yok'], kaplin: 'tezgah', kapAci: 120, set: false, dene: false, teker: 'tezgah', tc: 'yok', tut: false, kontrol: { teker: false, braket: false, tel: false, etiket: false }, gordu: { m4: false, m3: false }, gor: { m4: false, m3: false } });

const M3_KOY = M3_SIRA.map((i) => 'm3-koy:' + i), motorBos = (S) => S.m3.every((x) => x === 'yok');
const hepsi = (l, v) => l.every((x) => x === v);
export const kume = (S) => (S.motor === 'brakette' ? 'm' : '') + (S.kaplin === 'milde' && S.motor === 'brakette' ? 'k' : '') + (S.teker === 'takili' ? 't' : '');
const hazir = (S) => S.yatik && Object.values(S.tanis).every(Boolean) && S.ayri.m4 && S.ayri.m3;
const montajBitti = (S) => hepsi(S.m4, 'siki') && hepsi(S.m3, 'siki') && S.tc === 'siki';
const hazirDegil = (S) => (!S.yatik ? sira('Önce robotu yatır.', 'yatir') : hazir(S) ? null : sira(Object.values(S.tanis).every(Boolean) ? 'Önce cıvataları ayır, yoksa hangisi nereye karışır.' : 'Önce parçaları eline alıp tanı.', ...ONCE));
const ONCE = ['tanis-braket', 'tanis-motor', 'tanis-mil', 'tanis-kaplin', 'alyan-m4', 'alyan-m3', 'ayir-m4', 'ayir-m3'];

/** "Dene ve gör" işinin sayısı: motor (ya da teker) yerinde olsaydı alyana kalan yer. Tuzakla aynı çizelgeden */
export const olsaydi = (is, V) => { const c = V.sigma[is.cizelge]; return { carpan: is.carpan, ne: 'alyan', sayi: { yer: c.yer, gerek: c.gerek } }; };
/** Braketin cıvatasına yer var mı (sayı çizelgeden) */
function m4Yer(S, V, i, ne) {
  const c = V.sigma[`m4:${i}|${kume(S)}`]; if (!c) return null;
  if (ne === 'civata') { if (c.civataYer >= c.civataGerek) return null; return { tur: 'sigmaz', anahtar: 'm4', ne, carpan: 'motor', soz: `Cıvata motora çarpıyor: motorla braket arasında ${sayi(c.civataYer)} mm var, cıvata ${sayi(c.civataGerek)} mm ister. Motor sonra takılmalıydı, sök.`, coz: ['sok-motor'], sayi: { yer: c.civataYer, gerek: c.civataGerek } }; }
  if (c.kisa || c.uzun) return null;
  return { tur: 'sigmaz', anahtar: 'm4', ne, carpan: 'motor', soz: `Alyan motora çarpıyor: cıvatanın önünde ${sayi(c.yer)} mm var, kısa ucu ${sayi(c.gerek)} mm ister. Motor sonra takılmalıydı, sök.`, coz: ['sok-motor'], sayi: { yer: c.yer, gerek: c.gerek } };
}
function m3Yer(S, V, i) {
  if (S.teker !== 'takili') return null; const c = V.sigma[`m3:${i}|${kume(S)}`], alt = [2, 3].map((j) => V.sigma[`m3:${j}|${kume(S)}`]); if (!c || c.kisa || alt.some((x) => x.kisa || x.uzun)) return null;
  return { tur: 'sigmaz', anahtar: 'm3', ne: 'alyan', carpan: 'teker', soz: `Alyan tekere çarpıyor: cıvatanın üstünde ${sayi(c.yer)} mm var, kısa ucu ${sayi(c.gerek)} mm ister. Teker sonra takılmalıydı, sök.`, coz: ['sok-teker'], sayi: { yer: c.yer, gerek: c.gerek } };
}

export const ISLER = [
  // ---- Tanış
  { id: 'yatir', asama: 0, nesne: 'sase', el: 'yatir', bitti: (S) => S.yatik, yap: (S) => { S.yatik = true; } },
  ...['braket', 'motor', 'mil', 'kaplin'].map((k, i, l) => ({ id: 'tanis-' + k, asama: 0, nesne: k === 'mil' ? 'motor' : k, el: 'incele', bak: k, bitti: (S) => S.tanis[k], engel: (S) => (!S.yatik ? sira('Önce robotu yatır.', 'yatir') : k === 'mil' && !S.tanis.motor ? sira('Önce milin yerine bak.', 'tanis-motor') : null), yap: (S) => { S.tanis[k] = true; } })),
  // ---- Cıvatalar
  ...[['m4', 'alyan3'], ['m3', 'alyan25']].map(([m, a]) => ({ id: 'alyan-' + m, asama: 1, nesne: a, hedef: 'yigin:' + m, el: 'dokun', bitti: (S) => S.alyan[m], engel: tanisSart, yap: (S) => { S.alyan[m] = true; } })),
  ...['m4', 'm3'].map((m) => ({ id: 'ayir-' + m, asama: 1, nesne: 'yigin:' + m, hedef: 'kap:' + m, el: 'tasi', bitti: (S) => S.ayri[m], engel: (S) => tanisSart(S) || (S.alyan[m] ? null : sira('Önce alyanla dene, hangisi olduğunu bil.', 'alyan-' + m)), yap: (S) => { S.ayri[m] = true; } })),
  // ---- Braket
  { id: 'braket-tak', asama: 2, nesne: 'braket', hedef: 'plaka', el: 'tasi', bitti: (S) => S.braket === 'yerinde', engel: (S) => hazirDegil(S) || (S.yon !== 0 ? { tur: 'yon', soz: YON_SOZ[S.yon], coz: [] } : null), yap: (S) => { S.braket = 'yerinde'; } },
  { id: 'pul4', asama: 2, nesne: 'pul4', hedef: 'm4uc', el: 'tasi', bitti: (S) => S.pul4 || S.m4.some((x) => x !== 'yok'), engel: hazirDegil, yap: (S) => { S.pul4 = true; } },
  ...[0, 1].flatMap((i) => [
    { id: 'm4-koy:' + i, asama: 2, no: i, nesne: 'm4', hedef: 'bd:' + i, el: 'tasi', bitti: (S) => S.m4[i] !== 'yok', engel: (S, V) => hazirDegil(S) || (S.braket !== 'yerinde' ? sira('Önce braketi plakaya oturt.', 'braket-tak') : m4Yer(S, V, i, 'civata') || (!S.pul4 && hepsi(S.m4, 'yok') ? sira('Önce cıvataya pulu geçir.', 'pul4') : null)), yap: (S) => { S.m4[i] = 'civata'; S.pul4 = true; } },
    { id: 'm4-somun:' + i, asama: 2, no: i, nesne: 'somun', hedef: 'sy:' + i, el: 'cevir', arac: 'el', bitti: (S) => ['elle', 'siki'].includes(S.m4[i]), engel: (S) => (S.m4[i] === 'yok' ? sira('Önce cıvatayı delikten geçir, somun onun ucuna gelir.', 'm4-koy:' + i) : null), yap: (S) => { S.m4[i] = 'elle'; } },
  ]),
  // dene ve gör: hiçbir şey takılmaz, yalnız "motor şimdi yerinde olsaydı" sorusu alyanla cevaplanır. Motor gerçekten yerindeyse gerek yok, tuzağın kendisi gösterir
  { id: 'gor-m4', asama: 2, no: 0, nesne: 'alyan3', hedef: 'bd:0', el: 'gor', carpan: 'motor', cizelge: 'm4:0|m', bitti: (S) => S.gor.m4 || S.motor === 'brakette' || hepsi(S.m4, 'siki'), engel: (S) => m4Elle(S, 0), yap: (S) => { S.gor.m4 = true; } },
  ...[0, 1].flatMap((i) => [
    { id: 'm4-anahtar:' + i, asama: 2, no: i, nesne: 'anahtar', hedef: 'sy:' + i, el: 'tasi', bitti: (S) => S.anahtar === i || S.m4[i] === 'siki', engel: (S) => (!['elle', 'siki'].includes(S.m4[i]) ? sira('Tutacak somun yok, önce somunu elle tak.', 'm4-somun:' + i) : null), yap: (S) => { S.anahtar = i; } },
    { id: 'm4-sik:' + i, asama: 2, no: i, nesne: 'alyan3', hedef: 'bd:' + i, el: 'cevir', arac: 'alyan', bitti: (S) => S.m4[i] === 'siki', engel: (S, V) => (['yok', 'civata'].includes(S.m4[i]) ? m4Elle(S, i) : m4Yer(S, V, i, 'alyan') || m4Elle(S, i) || (!S.gor.m4 && S.motor !== 'brakette' ? sira('Sıkmadan önce dene: motor takılı olsaydı alyan sığar mıydı?', 'gor-m4') : S.anahtar !== i ? { tur: 'doner', soz: 'Arkadaki somun da birlikte dönüyor, cıvata sıkışmıyor. 7 mm anahtarı somuna tak.', coz: ['m4-anahtar:' + i] } : null)), yap: (S) => { S.m4[i] = 'siki'; S.anahtar = null; } },
  ]),
  // ---- Cıvata boyu (motor tezgâhtayken; motor yerindeyse atlanır, sökülürse geri gelir)
  { id: 'deney-6', asama: 3, nesne: 'm36', hedef: 'md', el: 'cevir', arac: 'el', bitti: (S) => S.deney >= 1 || S.motor === 'brakette', engel: hazirDegil, yap: (S) => { S.deney = 1; } },
  { id: 'deney-kiyas', asama: 3, nesne: 'motor', hedef: 'kenar', el: 'tasi', bitti: (S) => S.deney >= 2 || S.motor === 'brakette', engel: (S) => hazirDegil(S) || (S.deney < 1 ? sira('Önce M3×6’yı motora çevir.', 'deney-6') : null), yap: (S) => { S.deney = 2; } },
  { id: 'deney-cikar', asama: 3, nesne: 'm36t', hedef: 'geri', el: 'cevir', arac: 'el', ters: true, bitti: (S) => S.deney >= 3 || S.motor === 'brakette', engel: (S) => (S.deney < 1 ? sira('Delikte cıvata yok.', 'deney-6') : null), yap: (S) => { S.deney = 3; } },
  { id: 'pul3', asama: 3, nesne: 'pul3', hedef: 'm3uc', el: 'tasi', bitti: (S) => S.pul3 || S.motor === 'brakette', engel: hazirDegil, yap: (S) => { S.pul3 = true; } },
  { id: 'deney-5', asama: 3, nesne: 'm3', hedef: 'md', el: 'cevir', arac: 'el', bitti: (S) => S.deney >= 4 || S.motor === 'brakette', engel: (S) => hazirDegil(S) || (S.deney === 1 || S.deney === 2 ? sira('Delikte M3×6 duruyor, önce onu geri çevir.', 'deney-cikar') : S.deney < 1 ? sira('Önce uzun olanı, M3×6’yı dene.', 'deney-6') : !S.pul3 ? sira('Önce bu cıvataya pulu geçir.', 'pul3') : null), yap: (S) => { S.deney = 4; } },
  { id: 'deney-geri', asama: 3, nesne: 'm35t', hedef: 'geri', el: 'cevir', arac: 'el', ters: true, bitti: (S) => S.deney >= 5 || S.motor === 'brakette', engel: (S) => (S.deney < 4 ? sira('Delikte M3×5 yok.', 'deney-5') : null), yap: (S) => { S.deney = 5; } },
  // ---- Motor
  { id: 'motor-tak', asama: 4, nesne: 'motor', hedef: 'yuva', el: 'oturt', bitti: (S) => S.motor === 'brakette', engel: (S) => hazirDegil(S) || (S.deney === 1 || S.deney === 2 ? sira('Motorun deliğinde M3×6 duruyor, braket ona takılır. Önce geri çevir.', 'deney-cikar') : S.deney === 4 ? sira('Motorun deliğinde denediğin M3×5 duruyor, braket ona takılır. Önce geri çevir.', 'deney-geri') : null), yap: (S) => { S.motor = 'brakette'; } },
  ...M3_SIRA.map((i) => ({ id: 'm3-koy:' + i, asama: 4, no: i, nesne: 'm3', hedef: 'mh:' + i, el: 'cevir', arac: 'el', bitti: (S) => S.m3[i] !== 'yok', engel: (S) => hazirDegil(S) || (S.motor !== 'brakette' ? sira('Braketin arkasında motor yok, cıvata boşa girer.', 'motor-tak') : null), yap: (S) => { S.m3[i] = 'elle'; S.pul3 = true; } })),
  // tekerin denemesi teker işinden önce değil, burada: kullanıcı 2,5'i tam bu cıvatalara götürüyor ve sıkmanın neden şimdi olduğu tam burada sorulur
  { id: 'gor-m3', asama: 4, no: 2, nesne: 'alyan25', hedef: 'mh:2', el: 'gor', carpan: 'teker', cizelge: 'm3:2|mkt', bitti: (S) => S.gor.m3 || S.teker === 'takili' || S.braket !== 'yerinde' || hepsi(S.m3, 'siki'), engel: (S) => m3Elle(S, 2), yap: (S) => { S.gor.m3 = true; } },
  ...M3_SIRA.map((i) => ({ id: 'm3-sik:' + i, asama: 4, no: i, nesne: 'alyan25', hedef: 'mh:' + i, el: 'cevir', arac: 'alyan', bitti: (S) => S.m3[i] === 'siki', engel: (S, V) => {
    const y = S.m3[i] !== 'yok' && m3Yer(S, V, i), q = y || m3Elle(S, i); if (q) return q; if (!isAl('gor-m3').bitti(S)) return sira('Sıkmadan önce dene: teker takılı olsaydı alyan sığar mıydı?', 'gor-m3');
    const T = [0, 1, 2, 3].filter((j) => S.m3[j] === 'siki'); if (T.length === 1 && CAPRAZ[T[0]] !== i) return sira('Yan yana sıkma, çapraz git: sıktığının tam karşısındaki cıvata.', 'm3-sik:' + CAPRAZ[T[0]]); return null; }, yap: (S) => { S.m3[i] = 'siki'; } })),
  // ---- Kaplin
  { id: 'kaplin-tak', asama: 5, nesne: 'kaplin', hedef: 'mil', el: 'tasi', bitti: (S) => S.kaplin === 'milde', engel: (S, V) => hazirDegil(S) || (S.motor !== 'brakette' ? sira(`Kaplin köşeden ${sayi(olculer(V).kaplinKose)} mm, braketin deliği ${V.boy.braketDelik} mm: şimdi takarsan motor brakete girmez. Önce motoru oturt.`, 'motor-tak') : null), yap: (S) => { S.kaplin = 'milde'; S.kapAci = 120; S.set = false; S.dene = false; } },
  { id: 'kaplin-cevir', asama: 5, nesne: 'kaplin', hedef: 'aci', el: 'hizala', bitti: (S) => S.kaplin === 'milde' && (S.kapAci === 0 || (S.set && S.dene !== 'kaydi')), engel: (S) => (S.kaplin !== 'milde' ? sira('Kaplin daha mile takılmadı.', 'kaplin-tak') : S.set ? sira('Set vidası sıkılı, kaplin dönmez. Önce vidayı gevşet.', 'sok-set') : null), yap: (S, ek) => { S.kapAci = ek?.aci ?? 0; } },
  { id: 'set-sik', asama: 5, nesne: 'alyan2', hedef: 'set', el: 'cevir', arac: 'alyan', bitti: (S) => S.set, engel: (S) => (S.kaplin !== 'milde' ? sira('Kaplin daha mile takılmadı.', 'kaplin-tak') : null), yap: (S) => { S.set = true; S.dene = false; } },
  { id: 'kaplin-dene', asama: 5, nesne: 'kaplin', hedef: 'dene', el: 'burk', bitti: (S) => S.dene === true, engel: (S) => (S.kaplin !== 'milde' ? sira('Kaplin daha mile takılmadı.', 'kaplin-tak') : !S.set ? sira('Set vidası sıkılmadı, kaplin elbette döner.', 'set-sik') : motorBos(S) ? sira('Motoru tutan cıvata yok, burkunca motor da döner. Önce en az bir M3×5 tak.', ...M3_KOY) : null), yap: (S) => { S.dene = S.kapAci === 0 ? true : 'kaydi'; } },
  // ---- Teker
  { id: 'teker-tak', asama: 6, nesne: 'teker', hedef: 'uc', el: 'altigen', bitti: (S) => S.teker === 'takili', engel: (S) => hazirDegil(S) || (S.kaplin !== 'milde' ? sira('Tekerin deliği altıgen, mil ince ve yuvarlak. Araya kaplin gerekir.', 'kaplin-tak') : S.braket !== 'yerinde' ? sira('Braket daha tezgâhta, teker burada tezgâha değer. Önce braketi robota oturt.', 'braket-tak') : !S.set ? sira('Önce kaplinin set vidasını sık. Teker takılınca o vidaya alyan dönmez.', 'set-sik') : S.dene !== true ? sira('Önce kaplini elinle burk, tutuyor mu gör.', 'kaplin-dene') : motorBos(S) ? sira('Motoru tutan cıvata yok, tekerin ağırlığıyla düşer. Önce en az bir M3×5 tak.', ...M3_KOY) : null), yap: (S) => { S.teker = 'takili'; } },
  { id: 'tc-koy', asama: 6, nesne: 'm4', hedef: 'td', el: 'cevir', arac: 'el', bitti: (S) => S.tc !== 'yok', engel: (S) => hazirDegil(S) || (S.teker !== 'takili' ? sira('Teker daha yerinde değil.', 'teker-tak') : null), yap: (S) => { S.tc = 'elle'; } },
  { id: 'teker-tut', asama: 6, nesne: 'teker', hedef: 'tut', el: 'tikla', bitti: (S) => S.tut || S.tc === 'siki', engel: (S) => (S.tc === 'yok' ? sira('Önce ortasına cıvatayı tak.', 'tc-koy') : null), yap: (S) => { S.tut = true; } },
  { id: 'tc-sik', asama: 6, nesne: 'alyan3', hedef: 'td', el: 'cevir', arac: 'alyan', uzun: true, bitti: (S) => S.tc === 'siki', engel: (S) => (S.tc === 'yok' ? sira('Burada cıvata yok.', 'tc-koy') : !S.tut ? { tur: 'doner', soz: 'Teker de birlikte dönüyor, cıvata sıkışmıyor. Öbür elinle lastiği tut.', coz: ['teker-tut'] } : null), yap: (S) => { S.tc = 'siki'; S.tut = false; } },
  // ---- Kontrol
  ...[['teker', 'teker', 'dondur', 'don'], ['braket', 'braket', 'oynat', 'cek'], ['tel', 'tel', 'ust', 'tasi'], ['etiket', 'etiket', 'telucu', 'tasi']].map(([k, nesne, hedef, el], i) => ({ id: 'kontrol-' + k, asama: 7, nesne, hedef, el, bitti: (S) => S.kontrol[k], engel: (S) => hazirDegil(S) || (!montajBitti(S) ? sira('Önce bütün cıvatalar sıkılsın.', ...HEDEFLER.filter((x) => !x.startsWith('kontrol'))) : k === 'etiket' && !S.kontrol.tel ? sira('Önce telleri plakanın üstüne al.', 'kontrol-tel') : null), yap: (S) => { S.kontrol[k] = true; } })),
];
/** İki M4 (dört M3) elle tutuyor mu; i: alyanın gittiği cıvata */
function m4Elle(S, i) { const j = 1 - i; return S.m4[i] === 'yok' ? sira('Bu delikte cıvata yok.', 'm4-koy:' + i) : S.m4[i] === 'civata' ? sira('Somun takılı değil, cıvata boşa döner.', 'm4-somun:' + i) : S.m4[j] === 'yok' || S.m4[j] === 'civata' ? sira('Önce ikisini de elle tuttur. Biri sıkılırsa öbür delik kaçabilir.', 'm4-somun:' + j, 'm4-koy:' + j) : null; }
function m3Elle(S, i) { if (S.m3[i] === 'yok') return sira('Bu delikte cıvata yok.', 'm3-koy:' + i); const yok = M3_SIRA.filter((j) => S.m3[j] === 'yok'); return yok.length ? sira('Önce dördünü de elle tuttur. Biri sıkılırsa öbür delikler kaçar.', ...yok.map((j) => 'm3-koy:' + j)) : null; }
function tanisSart(S) { return !S.yatik ? sira('Önce robotu yatır.', 'yatir') : Object.values(S.tanis).every(Boolean) ? null : sira('Önce parçaları eline alıp tanı.', 'tanis-braket', 'tanis-motor', 'tanis-mil', 'tanis-kaplin'); }
export const YON_SOZ = { 1: 'Yan duruyor: iki deliği plakadaki deliklere denk gelmiyor. R ile çevir.', 2: 'Delikler denk ama dik yüz robotun içinde kaldı. Dik yüz dış kenara, yukarı bakmalı.', 3: 'Yan duruyor: iki deliği plakadaki deliklere denk gelmiyor. R ile çevir.' };
const HEDEFLER = ISLER.map((x) => x.id);

/** Sökme işleri: yalnız gerektiğinde önerilir */
export const SOKME = [
  { id: 'sok-tc', nesne: 'alyan3', hedef: 'td', el: 'cevir', arac: 'alyan', uzun: true, ters: true, uygun: (S) => S.tc !== 'yok', bitti: (S) => S.tc === 'yok', yap: (S) => { S.tc = 'yok'; S.tut = false; S.kontrol.teker = false; } },
  { id: 'sok-teker', nesne: 'teker', hedef: 'cek', el: 'cek', uygun: (S) => S.teker === 'takili', bitti: (S) => S.teker !== 'takili', engel: (S) => (S.tc !== 'yok' ? sira('Ortadaki cıvata duruyor, teker çıkmaz.', 'sok-tc') : null), yap: (S) => { S.teker = 'tezgah'; } },
  { id: 'sok-set', nesne: 'alyan2', hedef: 'set', el: 'cevir', arac: 'alyan', ters: true, uygun: (S) => S.set, bitti: (S) => !S.set, engel: (S) => (S.teker === 'takili' ? sira('Teker takılıyken set vidasına alyan dönmez.', 'sok-teker') : null), yap: (S) => { S.set = false; } },
  { id: 'sok-kaplin', nesne: 'kaplin', hedef: 'cek', el: 'cek', uygun: (S) => S.kaplin === 'milde', bitti: (S) => S.kaplin !== 'milde', engel: (S) => (S.teker === 'takili' ? sira('Önce teker çıkmalı.', 'sok-teker') : S.set ? sira('Set vidası mili tutuyor, kaplin çıkmaz.', 'sok-set') : null), yap: (S) => { S.kaplin = 'tezgah'; S.kapAci = 120; S.dene = false; } },
  ...M3_SIRA.map((i) => ({ id: 'sok-m3:' + i, no: i, nesne: (S) => (S.m3[i] === 'siki' ? 'alyan25' : 'm3t:' + i), hedef: 'mh:' + i, el: 'cevir', ters: true, uygun: (S) => S.m3[i] !== 'yok', bitti: (S) => S.m3[i] === 'yok', engel: (S, V) => (m3Yer(S, V, i) && S.m3[i] === 'siki' ? sira('Teker takılıyken alyan sığmaz.', 'sok-teker') : S.teker === 'takili' && S.m3.filter((x) => x !== 'yok').length === 1 ? sira('Motoru ve tekeri tutan son cıvata bu. Önce teker çıkmalı.', 'sok-teker') : null), yap: (S) => { S.m3[i] = 'yok'; } })),
  { id: 'sok-motor', nesne: 'motor', hedef: 'cek', el: 'cek', uygun: (S) => S.motor === 'brakette', bitti: (S) => S.motor !== 'brakette', engel: (S) => (S.kaplin === 'milde' ? sira('Kaplin braketin deliğinden geçmez, önce o çıkmalı.', 'sok-kaplin') : S.m3.some((x) => x !== 'yok') ? sira('Motoru braketin cıvataları tutuyor.', ...M3_SIRA.filter((i) => S.m3[i] !== 'yok').map((i) => 'sok-m3:' + i)) : null), yap: (S) => { S.motor = 'tezgah'; S.gordu = { m4: false, m3: false }; } },
];
const HEPSI = new Map([...ISLER, ...SOKME].map((x) => [x.id, x]));
export const isAl = (id) => HEPSI.get(id);

/** Motor (ya da teker) yanlış sırada takılıp sığmama görüldüyse asıl iş yerine sökme önerilir */
const sokmeOner = (is, S) => (is.asama === 2 && S.gordu.m4 && S.motor === 'brakette' ? 'sok-motor' : is.asama === 4 && S.gordu.m3 && S.teker === 'takili' ? 'sok-teker' : null);
export const BOLUM = { SURUM, ASAMALAR, ilk, ISLER, SOKME, sokmeOner, takili: (n) => /^m3t/.test(n), yanlis: (...a) => yanlis(...a), gecerli: (S) => gecerli(S) };
export class Montaj extends Makine { constructor(V, S = ilk()) { super(BOLUM, V, S); } }
/** Kayıttan gelen durum gerçekten olabilir mi */
export function gecerli(S) {
  const m = ilk(); if (!S || typeof S !== 'object' || Object.keys(m).some((k) => typeof S[k] !== typeof m[k] && !(k === 'anahtar' || k === 'dene'))) return false;
  if (S.m4?.length !== 2 || S.m3?.length !== 4 || !(S.deney >= 0 && S.deney <= 5) || (S.teker === 'takili' && (S.kaplin !== 'milde' || motorBos(S))) || (S.kaplin === 'milde' && S.motor !== 'brakette') || (S.tc !== 'yok' && S.teker !== 'takili') || (S.motor !== 'brakette' && S.m3.some((x) => x !== 'yok')) || (typeof S.gor.m4 !== 'boolean' || typeof S.gor.m3 !== 'boolean') || (S.braket !== 'yerinde' && (S.m4.some((x) => x !== 'yok') || S.teker === 'takili'))) return false; return true;
}

// ------------------------------------------------------------------ yanlış alet, yanlış cıvata, yanlış yer: sebep
/** İş tanımında karşılığı olmayan (nesne, hedef) için tek cümle sebep */
export function yanlis(nesne, hedef, S, V) {
  const [n, a] = nesne.split(':'), [h, i] = hedef.split(':'), dolu = { bd: S.m4[i], mh: S.m3[i], td: S.tc }[h];
  if (n.startsWith('alyan')) {
    const u = { alyan2: '2', alyan25: '2,5', alyan3: '3' }[n];
    if (h === 'yigin') { const m = a || i; return m === 'm4' ? (n === 'alyan3' ? 'Bunu denedin: 3’lük uç M4’e tam oturuyor.' : `${u}’lik uç M4 başlığının içinde boş dönüyor. Bir büyüğünü dene.`.replace('2’lik', '2’lik')) : n === 'alyan25' ? 'Bunu denedin: 2,5’lik uç M3’e tam oturuyor.' : n === 'alyan3' ? '3’lük uç M3 başlığına girmiyor, kalın geliyor. 2,5’i dene.' : '2’lik uç M3 başlığında boş dönüyor. 2,5’i dene.'; }
    if (h === 'set') return n === 'alyan2' ? 'Set vidası zaten sıkılı.' : `${u}’lik uç set vidasına girmiyor. En inceyi, 2’yi al.`;
    if (h === 'sy') return 'Burada somun var, alyan girmez. Somunu 7 mm anahtar tutar.';
    if (dolu === 'yok') return 'Bu delikte cıvata yok, çevrilecek bir şey yok.';
    const ist = h === 'mh' ? 2.5 : 3; if ({ alyan2: 2, alyan25: 2.5, alyan3: 3 }[n] > ist) return 'Bu uç kalın, M3 cıvatanın başına girmez. 2,5’i al.'; if ({ alyan2: 2, alyan25: 2.5, alyan3: 3 }[n] < ist) return h === 'mh' ? 'Bu uç ince: M3’ün başında boş döner, köşelerini yuvarlar. 2,5’i al.' : 'Bu uç ince: M4’ün başında boş döner, köşelerini yuvarlar. 3’ü al.';
    return 'Bu cıvata zaten sıkılı.';
  }
  if (n === 'yigin') return a === 'm4' ? 'Bu kap ince M3’ler için. Kalın M4’leri öbür kaba koy.' : 'Bu kap kalın M4’ler için. İnce M3’leri öbür kaba koy.';
  if (n === 'anahtar') return h === 'bd' ? 'Bu yüzde cıvatanın yuvarlak başı var, anahtar tutmaz. Anahtar arkadaki somuna.' : h === 'mh' || h === 'td' ? 'Burada somun yok. 7 mm anahtar yalnız braketin somunlarını tutar.' : 'Bu somun zaten sıkılı.';
  if (n === 'm4') { if (h === 'mh' || h === 'md') return 'M4 kalın, motorun M3 deliğine girmez.'; if (h === 'sy') return 'Cıvata bu yüzden değil, sana bakan yüzden girer. Buraya somun gelir.'; return 'Burada zaten cıvata var.'; }
  if (n === 'm3') { if (h === 'bd') return 'M3 ince, braketin M4 deliğinde bol kalır ve tutmaz. Buraya M4×16.'; if (h === 'td') return 'M3 ince, kaplinin M4 dişini tutmaz. Buraya M4×16.'; if (h === 'md' && S.deney === 5) return 'Bu boyu denedin, uyuyor. Şimdi braketin dışından takılacak.'; return 'Burada zaten cıvata var.'; }
  if (n === 'm36') { if (h === 'mh') return `M3×6 dibe vurur, başı braketi sıkmadan durur. Buraya M3×${MOTOR_CIVATA.boy} ve pul.`; return h === 'bd' || h === 'td' ? 'M3 ince, M4 deliğinde bol kalır. Buraya M4×16.' : 'M3×6’yı zaten denedin.'; }
  if (n === 'somun') return h === 'bd' || h === 'mh' || h === 'td' ? 'Somun bu yüze değil, plakanın arka yüzüne, cıvatanın ucuna takılır.' : 'Burada zaten somun var.';
  if (n === 'kaplin' && (h === 'aci' || h === 'dene') && S.kaplin === 'milde') return S.set ? 'Set vidası sıkılı, kaplin milin üstünde dönmez. Çevirmek için önce vidayı gevşet.' : 'Set vidası zaten düz yüze bakıyor.';
  if (n === 'motor') return h === 'yuva' ? 'Motor zaten brakette.' : 'Motorun yeri braketin iç yüzü.';
  if (n === 'pul4' || n === 'pul3') return 'Pul cıvatanın başının altına geçer. Cıvatanın ucundan geçir.';
  if (n === 'teker') return S.kaplin === 'milde' ? 'Teker kaplinin altıgen ucuna oturur, oraya götür.' : S.motor !== 'brakette' ? 'Teker motorun miline kaplinle bağlanır, motor daha yerinde değil.' : 'Mil ince ve yuvarlak, tekerin deliği altıgen: arada kaplin olmazsa teker boşa döner.';
  return { braket: 'Braketin yeri alt plaka: iki deliği oradaki deliklere gelir.', kaplin: 'Kaplin yalnız motorun milinin ucuna geçer.', etiket: 'Etiket motor tellerinin ucuna takılır.', tel: 'Teller plakanın kenarından robotun içine alınır.' }[n] || 'Bu cıvata takılı, yalnız geri çevrilerek çıkar.';
}

// ------------------------------------------------------------------ üretim denetimi
/** İş metinlerindeki ölçüler kayıtla ve hesapla aynı mı; sığma çizelgesi tuzakları gerçekten doğruluyor mu */
export function isDenetle(V) {
  const h = [], O = olculer(V), D = O.deney, s = V.sigma; const k = (a, m) => { if (!a) h.push(m); };
  k(V.adet.m4 === 2 && V.adet.m3 === 4 && V.adet.somun === 2 && V.adet.tc === 1, 'cıvata adedi'); k(V.boy.m4 === 16, 'M4 boyu metinlerde ×16');
  k(D.m36.bosluk > D.m36.sac, 'M3×6 boşluğu sacdan büyük olmalı (deney bunu anlatıyor)'); k(D.m35.bosluk < D.m35.sac && D.m35.pay > 0, 'M3×5 + pul sacı sıkmalı ve dibe vurmamalı');
  for (const i of [0, 1]) { k(s[`m4:${i}|`].kisa && !s[`m4:${i}|m`].kisa && !s[`m4:${i}|m`].uzun, `braket cıvatası ${i}: motor tuzağı hesapla uyuşmuyor`); k(s[`m4:${i}|m`].civataYer < s[`m4:${i}|m`].civataGerek, 'M4 motor varken de giriyor'); }
  for (const i of [0, 1, 2, 3]) k(s[`m3:${i}|m`].kisa && s[`m3:${i}|mk`].kisa && !s[`m3:${i}|mkt`].kisa, `motor cıvatası ${i}: teker tuzağı hesapla uyuşmuyor`); k([2, 3].every((i) => !s[`m3:${i}|mkt`].uzun), 'alttaki iki motor cıvatasına uzun uç da girmemeli');
  k(!s['tc|mkt'].kisa && s['tc|mkt'].uzun, 'teker cıvatası uzun uçla dönmeli'); k(s['set|mk'].kisa && !s['set|mkt'].kisa, 'set vidası: teker takılmadan dönmeli');
  k(O.kaplinKose > V.boy.braketDelik, 'kaplin braket deliğinden geçmemeli'); k(ALYAN[3].s === M4.alyan && ALYAN[2.5].s === M3.alyan && ALYAN[2].s === KAPLIN.setAlyan, 'alyan ölçüleri'); k(O.kapBas - O.x0 - MOTOR.gobekBoy === 1, 'göbek ile kaplin arası 1 mm'); k(ISO4026[KAPLIN.setD].alyan === KAPLIN.setAlyan, 'set vidasının çapı ile alyanı uyuşmuyor (ISO 4026)');
  { const d0 = MOTOR.mil - MOTOR.milDuz - KAPLIN.bas, r = KAPLIN.setD / 2; k(KAPLIN.setX - r >= d0 && KAPLIN.setX + r <= KAPLIN.milDerin, 'set vidası milin düz yüzüne basmıyor'); k(O.setUst <= KAPLIN.af / 2, 'sıkılı set vidası kaplinden dışarı taşıyor'); k(O.somun.elle > 0 && O.somun.elle < O.somun.bas, 'somunun elle durduğu yer'); }
  k(BRAKET.t === 1.5, 'braket sacı metinlerde 1,5'); return h;
}
