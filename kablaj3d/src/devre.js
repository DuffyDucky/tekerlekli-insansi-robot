// Ölçüm devresi: alıştırmanın durumundan (S) küçük bir direnç ağı kurar, ölçü aletinin ne göstereceğini HESAPLAR. Saf mantık (three yok, DOM yok).
// Ekrandaki hiçbir ölçüm değeri elle yazılmaz: doğru cevap da yanlış cevap da buradan çıkar.
//   düğümler: 'fis:<renk>' (motor fişinin arkasındaki metal), 'bts:M+' …, 'esp:<pin>' (taşıyıcının dış pini), 'yuva:<pin>' (ESP32'nin girdiği delik)
export const OHM = {
  prob: 0.2,          // iki probun kendi direnci
  tel: 0.06,          // 60 cm tel + ek (hesap: 22 AWG ≈0,03, 26 AWG ≈0,08)
  seri: 1000,         // A hattındaki 1 kΩ (kayıt: N02)
  sargi: 5.2,         // 12 V ÷ 2,3 A (hesap; gerçek motorda ölçülecek)
  enkoder: 4700,      // enkoder kartının 3V3 ile GND arası: VARSAYIM, kΩ mertebesi
  cikis: 10000,       // enkoder çıkışlarının beslemeye çekme direnci: VARSAYIM
  esp: 1500,          // ESP32 takılıyken 3V3 ile GND arası: Espressif "genelde 1 kΩ üstü"
};
export const BIP_ESIK = 50;                       // DT830 kılavuzu: ≈50 Ω altında öter

/** Dersin kendi devresi varsa: S.ders → devre kurucu (dersin devre dosyası yazar) */
export const DEVRELER = {};
/** Enerjili dersin ölçeri: S.ders → (S, p, q, kademe) => { volt | mv, bip, ekran, enerji } (kaliplar/enerji.js yazar). Yoksa aşağıdaki direnç ağı geçerli */
export const ENERJI = {};
const devre = (S) => (DEVRELER[S.ders] || devreKur)(S);
/** Dirençler: [düğüm, düğüm, ohm]. S.ariza (yalnız sınama): { kopuk: ['kirmizi'], kisa: [['fis:kirmizi', 'fis:sari']], direncYok: true } */
export function devreKur(S) {
  const k = [], ar = S.ariza || {}, fisli = S.fis === 'takili';
  for (const [t, uc] of Object.entries(S.uc || {})) if (uc && S.ek?.[t] === 'bitti' && !ar.kopuk?.includes(t)) k.push(['fis:' + t, uc, OHM.tel]);
  for (const p of ['3V3', 'GND.sag', 'GND.sol', 'D15', 'RX2', 'D4', 'D2', 'TX2', 'D5', 'D18', 'VIN']) k.push(['esp:' + p, 'yuva:' + p, p === 'RX2' && !ar.direncYok ? OHM.seri : 0.02]);
  if (S.esp32 !== 'cikik') k.push(['yuva:3V3', 'yuva:GND.sag', OHM.esp], ['yuva:GND.sag', 'yuva:GND.sol', 0.02]);
  if (fisli) k.push(['fis:kirmizi', 'fis:beyaz', OHM.sargi], ['fis:mavi', 'fis:siyah', OHM.enkoder], ['fis:sari', 'fis:mavi', OHM.cikis], ['fis:yesil', 'fis:mavi', OHM.cikis]);
  if (S.onfis === 'takili') k.push(['bts:M+', 'bts:M-', OHM.sargi + 2 * OHM.tel]);      // ön sağ motor aynı iki vidaya bağlı
  for (const [a, b] of ar.kisa || []) k.push([a, b, 0.05]);
  return k;
}
/** İki düğüm arasındaki eşdeğer direnç (düğüm gerilimleri yöntemi). Yol yoksa Infinity. */
export function esdeger(kollar, a, b) {
  if (a === b) return 0; const kom = new Set([a]); for (let s = -1; s !== kom.size;) { s = kom.size; for (const [x, y] of kollar) if (kom.has(x) || kom.has(y)) { kom.add(x); kom.add(y); } }
  if (!kom.has(b)) return Infinity; const d = [...kom].filter((x) => x !== b), n = d.length, i = new Map(d.map((x, j) => [x, j])), A = d.map(() => new Float64Array(n + 1));
  for (const [x, y, r] of kollar) { if (!kom.has(x) || x === y) continue; const g = 1 / r, p = i.get(x), q = i.get(y); if (p !== undefined) A[p][p] += g; if (q !== undefined) A[q][q] += g; if (p !== undefined && q !== undefined) { A[p][q] -= g; A[q][p] -= g; } }
  A[i.get(a)][n] = 1;
  for (let c = 0; c < n; c++) { let m = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; [A[c], A[m]] = [A[m], A[c]]; for (let r = 0; r < n; r++) if (r !== c && A[r][c]) { const f = A[r][c] / A[c][c]; for (let q = c; q <= n; q++) A[r][q] -= f * A[c][q]; } }
  const j = i.get(a); return A[j][n] / A[j][j];
}
/** 'olc:fis:kirmizi' → 'fis:kirmizi' */
export const dugum = (h) => h.replace(/^olc:/, '');
/** Aletin göstereceği: { ohm, bip, ekran }. ekran '1' = ölçü dışı (açık devre), '' = kapalı. tek: öbür uç daha bir yere değmiyor. */
export function olc(S, p, q, kademe = S.kadran) {
  if (ENERJI[S.ders]) return ENERJI[S.ders](S, p, q, kademe);
  const bos = { ohm: Infinity, bip: false, ekran: kademe === 'ses' || /^ohm/.test(kademe) ? '1' : kademe === 'kapali' ? '' : '0' }; const degdi = /^olc:prob:/.test(p || '') || /^olc:prob:/.test(q || ''); if (!degdi && (!p || !q)) return { ...bos, tek: true }; if (bos.ekran !== '1') return bos;
  const ohm = (degdi ? 0 : esdeger(devre(S), dugum(p), dugum(q))) + OHM.prob;
  const tavan = { ses: 2000, ohm200: 200, ohm2000: 2000, ohm20k: 20000 }[kademe] ?? 2000, ekran = ohm >= tavan ? '1' : kademe === 'ohm200' ? ohm.toFixed(1) : kademe === 'ohm20k' ? (ohm / 1000).toFixed(2) : String(Math.round(ohm));
  return { ohm, bip: kademe === 'ses' && ohm < BIP_ESIK, ekran };
}
const RENK = { kirmizi: 'kırmızı', beyaz: 'beyaz', sari: 'sarı', yesil: 'yeşil', mavi: 'mavi', siyah: 'siyah' }, Buyuk = (s) => s[0].toLocaleUpperCase('tr') + s.slice(1);
const virgul = (s) => String(s).replace('.', ',');
/** Kalıp derslerinin yer adları: düğüm öneki → (uç) => söz (devre-kalip.js yazar) */
export const YER_ADI = {};
/** Bir ölçüm yerinin adı: 'olc:btsL:B+' → 'sol sürücüde B+ vidası' */
export function yerAdi(h) { const [, p, u = ''] = h.split(':'); return YER_ADI[p] ? YER_ADI[p](u) : p === 'fis' ? `${RENK[u]} telin deliği` : p === 'on' ? `ön fişte ${RENK[u]} telin deliği` : p === 'bara' ? `${u} saplaması` : p === 'ara' ? `arayüz kartında ${u.replace(/\..*/, '')} pini` : p === 'esp' ? `ESP32’de ${u.replace(/\..*/, '')} pini` : /^sase/.test(p) ? 'şase vidası' : p === 'bts' ? (/^[MB][+-]$/.test(u) ? `${u.replace('-', '−')} vidası` : `sürücüde ${u} pini`) : `${u.replace(/\..*/, '')} deliği`; }
/** 'B+ vidası' → 'B+ vidasına' */
const yerE = (s) => s + ([...s].reverse().find((c) => /[aeıioöuü]/.test(c)).match(/[aıou]/) ? 'na' : 'ne');
/** Ölçü ucu boşa bırakılınca: hangi uç, nereye değmedi (işin kendi sözü) */
export const iskaSoz = (r, h) => (/^olc:prob:/.test(h) ? `${Buyuk(RENK[r])} uç ${RENK[h.split(':')[2]]} uca değmedi. İki iğnenin ucunu birbirine getir.` : `${Buyuk(RENK[r])} uç ${yerE(/^olc:sase2/.test(h) ? 'öbür şase vidası' : yerAdi(h))} değmedi. İğnenin ucunu mavi halkanın ortasına getir.`);
/** Yanlış yere değince: aletin gerçekten yapacağı + ne yapmalı. h: değilen, o: olc() sonucu, iste: doğru yerin sözü */
export function yanlisSoz(h, o, kademe, iste) {
  const [, p, u = ''] = h.split(':'), yer = yerAdi(h), ad = Buyuk(yer);
  if (o.tek) return `Burası ${yer}. ${iste}`;
  const sargi = (/^(btsL|arkaL|onL)$/.test(p) ? /^(M[+-]|kirmizi|beyaz)$/.test(u) : p === 'fis' ? u === 'beyaz' || u === 'kirmizi' : p === 'bts') && o.ohm > 2 && o.ohm < 40;
  if (kademe === 'ses') return o.bip ? (sargi ? `${ad} de öter, çünkü arada motorun sargısı var. ${iste}` : `Öttü, çünkü ${yer} bu noktayla birleşik. ${iste}`) : `Burası ${yer}, ötmez. ${iste}`;
  return o.ekran === '1' ? `Ekran 1’de kaldı: ${yer} buraya bağlı değil. ${iste}` : `Burada ${kademe === 'ohm20k' ? `${o.ekran} (${virgul(o.ekran)} kΩ)` : `${virgul(o.ekran)} Ω`} okunur${sargi ? ', çünkü arada motorun sargısı var' : ''}. ${iste}`;
}
export const omSoz = (o) => virgul(o.ekran);
/** Enerjili ölçümün sözü: '0,34 V', '584 (0,58 V)', 'ekran 1: geçmiyor' */
export const birimli = (o) => (o.soz ? o.soz : o.volt !== undefined ? `${virgul(o.ekran)} V` : o.ekran === '1' ? 'ekran 1: geçmiyor' : `${o.ekran} (${virgul((o.mv / 1000).toFixed(2))} V)`);
