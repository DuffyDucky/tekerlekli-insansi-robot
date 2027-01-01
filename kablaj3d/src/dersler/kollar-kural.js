// On altıncı dersin kuralları: hangi uç nereye girer, yanlışsa ne olurdu. Her söz iki şey söyler: ne yaptın, ne olurdu. Doğru yerler kayıttan (veri) gelir. Kaynak: referans/blokG-gercekler.md.
export { dogruMu } from './ana-hat-kural.js';
const IS = { 1: ['omzu öne kaldır', 'omzun öne-arka'], 2: ['omzu yana aç', 'omzun yana açma'], 3: ['dirseği bük', 'dirsek'], 4: ['bileği çevir', 'bilek'] }, HAREKET = { 1: 'kol öne kalkardı', 2: 'kol yana açılırdı', 3: 'dirsek bükülürdü', 4: 'bilek dönerdi' };
const TERS = 'Koyu tel sinyal pinine gelirdi. Artı ortada kaldığı için servo büyük olasılıkla yanmaz, ama motor çalışmazdı. Fişi yarım tur çevir: koyu tel eksi yazan pinde olsun.', TERS_MOTOR = 'Koyu tel servonun sarı teline gelirdi. Artı ortada kaldığı için servo büyük olasılıkla yanmaz, ama motor çalışmazdı. Fişi yarım tur çevir: koyu tel koyu tele gelsin.';
const EK = (motor) => ({ 'v>G': `Kırmızı damarı siyahla birleştirirdin. Artı ile eksi yer değiştirir: ${motor} ilk elektrikte yanabilirdi.`, 'v>S': 'Kırmızı damarı sarıyla birleştirirdin. 6 V sinyal teline giderdi: servo kartı bozulabilirdi.', 'g>S': 'Siyah damarı sarıyla birleştirirdin. Sinyal eksiye bağlanır, motor hiç dönmezdi.' });
const ekSoz = (on, p, motor) => Object.fromEntries(Object.entries(EK(motor)).map(([k, v]) => { const [d, u] = k.split('>'); return [`${on}${d}>${p}:${u}`, v]; }));
const S = { ...ekSoz('e', 'el', 'dirsek servosu'), ...ekSoz('o', 'ol', 'omuz servosu'), ...ekSoz('w', 'bl', 'bilek servosu'), 's1m>ms:S': TERS_MOTOR, 'd3>wd:S': TERS_MOTOR };
/** Kart çıkışları: sekiz fiş, iki kart, dörder çıkış, iki yön */
const kart = (kimlik, ucId) => {
  const m = /^s0([1-8])$/.exec(kimlik), h = /^d([ab]):([1-4])(s?)$/.exec(ucId); if (!m || !h) return null; const no = +m[1], n = ((no - 1) % 4) + 1, sag = no < 5, k = h[1] === 'a', c = +h[2];
  if (k !== sag) return `Fişi ${k ? 'A' : 'B'} kartına, yani ${k ? 'sağ' : 'sol'} kolun kartına takardın. Yanmaz, ama “${sag ? 'sağ' : 'sol'} kolda ${IS[n][0]}” deyince ${k ? 'sağ' : 'sol'} kol oynardı.`;
  if (c !== n) return `Fişi Ç${c}’${[, 'e', 'ye', 'e', 'e'][c]}, yani ${IS[c][1]} çıkışına takardın. Yanmaz, ama “${IS[c][0]}” deyince ${HAREKET[n]}.`; return h[3] ? TERS : null;
};
export function sebep(veri, kimlik, ucId) { const t = veri.teller.find((x) => x.kimlik === kimlik), u = veri.uclar.find((x) => x.id === ucId); if (!t || !u) throw new Error(`bilinmeyen çift: ${kimlik} / ${ucId}`); return t.hedefler.includes(ucId) ? null : kart(kimlik, ucId) || S[`${kimlik}>${ucId}`] || `${t.ad} için burası yanlış yer. Bağlasaydın hat kayıttakinden başka yere giderdi.`; }
