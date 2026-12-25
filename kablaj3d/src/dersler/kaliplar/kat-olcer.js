// Elektronik katının enerjisiz ölçümü: takılı teller + kartların iç devresi → ölçü aletinin ekranı. Saf mantık (three yok, DOM yok). Hiçbir ekran değeri elle yazılmaz.
// Ölçüm yeri: 'olc:<parça>:<uç>'   esp: taşıyıcının pini   yv: ESP32'nin girdiği delik   bt: bir telin boşta duran ucu ('bt:vin')   ara / pca / bno / opt / dgA / dgB: kartların uçları
// Durum: a / b[tel]: telin iki ucu (kimlik ya da null)   esp: 1 (ESP32 takılı)
// S.ariza (yalnız sınama): { kopuk: ['tel:i1sda'], kisa: [['esp:D21', 'esp:D22']], jumperYok: [1 | 2], kart: kart-olcer.js arızası (ky / kd adlarıyla) }
import { ENERJI, YER_ADI, OHM, BIP_ESIK, esdeger } from '../../devre.js';
import { coz, EN } from './enerji.js';
import { kartKur } from './kart-olcer.js';

export const KAT = { cekme: 10000 /* servo kartının ve sensörün SDA / SCL çekme dirençleri: VARSAYIM */, oe: 10000 /* OE kartta toprağa çekili (BG § 3.5) */, esp: OHM.esp };
/** Kart uçları → kart-olcer.js pinleri */
const ARA = { 36: 'X01.1', 39: 'X01.2', 34: 'X01.3', 35: 'X01.4', 32: 'X01.5', 33: 'X01.6', 4: 'X01.7', 19: 'X01.8', 13: 'X01.11', VIN: 'X01.14', GND: 'X01.15', '+5V': 'G19.1', GNDV: 'G19.2' }, DG = { IN1: 'P01.1', IN2: 'P01.2', IN3: 'P01.3', IN4: 'P01.4', 'V+': 'SV1.1', GND: 'SV1.2' };
/** Bütün devre: dirençler [a, b, Ω] ve diyotlar [a, b, vf]. teller: dersin tel kimlikleri */
export function katKur(S) {
  const r = [], d = [], ar = S.ariza || {}, m = 0.02, kart = (k, ad, U) => { const c = kartKur(k, { ariza: ar.kart }), f = (x) => x.replace(k + '/', ad + '/'); for (const x of c.r) r.push([f(x[0]), f(x[1]), x[2]]); for (const x of c.d) d.push([f(x[0]), f(x[1]), x[2]]); for (const [u, p] of Object.entries(U)) r.push([`${ad}:${u}`, `${ad}/${p}`, m]); };
  kart('ky', 'ara', ARA); kart('kd', 'dgA', DG); kart('kd', 'dgB', DG);
  // ESP32 taşıyıcısı: 3V3 ve toprak için ek pinler köprülü; GND.sol öbürlerine yalnız ESP32'nin içinden bağlanır
  r.push(['esp:3V3', 'esp:3V3.2', m], ['esp:3V3', 'esp:3V3.3', m], ['esp:GND.sag', 'esp:GND.3', m], ['esp:GND.sag', 'esp:GND.4', m], ['esp:GND.sag', 'esp:GND.5', m]); if (S.esp) r.push(['esp:3V3', 'esp:GND.sag', KAT.esp], ['esp:GND.sag', 'esp:GND.sol', m]);
  // servo kartı: sol başlık ile sağ uç aynı hat; V+ yalnız kanalların orta sırası ve üst klemens
  for (const u of ['GND', 'OE', 'SCL', 'SDA', 'VCC', 'V+']) r.push(['pca:' + u, `pca:${u}.sag`, m]); r.push(['pca:OE', 'pca:GND', KAT.oe], ['pca:SDA', 'pca:VCC', KAT.cekme], ['pca:SCL', 'pca:VCC', KAT.cekme], ['bno:SDA', 'bno:VIN', KAT.cekme], ['bno:SCL', 'bno:VIN', KAT.cekme]);
  // PC817: enerji yokken çıkış transistörü kapalı; iki sarı jumper çıkış G'lerini giriş G'lerine bağlar
  r.push(['opt:G.IN1', 'opt:G.IN2', m]); for (const n of [1, 2]) if (!ar.jumperYok?.includes(n)) r.push([`opt:G.V${n}`, `opt:G.IN${n}`, m]);
  for (const t of new Set([...Object.keys(S.a || {}), ...Object.keys(S.b || {})])) { if (ar.kopuk?.includes('tel:' + t)) continue; const a = S.a[t] || `bt:${t}.a`, b = S.b?.[t] || `bt:${t}`; r.push([a, b, OHM.tel]); }
  for (const [a, b] of ar.kisa || []) r.push([a, b, 0.05]); return { r, d };
}
const dugum = (h) => h.replace(/^olc:/, '').replace(/^yv:/, 'esp:'), TAVAN = { ses: 2000, ohm200: 200, ohm2000: 2000, ohm20k: 20000 };
export function katOlc(S, p, q, kademe = S.kadran) {
  const bos = { enerji: true, ohm: Infinity, bip: false, ekran: '' }; if (kademe === 'kapali' || kademe === 'OFF') return bos; if (!TAVAN[kademe]) return { ...bos, ekran: '0', tek: !p || !q };
  const degdi = /^olc:prob:/.test(p || '') || /^olc:prob:/.test(q || ''); if (!degdi && (!p || !q)) return { ...bos, ekran: '1', tek: true, soz: 'ekran 1' };
  const a = degdi ? 'x' : dugum(p), b = degdi ? 'x' : dugum(q), ayni = a === b, K = ayni ? { r: [], d: [] } : katKur(S);
  if (kademe === 'ohm2000') { const T = EN.diyotTest, kom = new Set([a, b]); for (let s = 0; s !== kom.size;) { s = kom.size; for (const [x, y] of [...K.r, ...K.d]) if (kom.has(x) || kom.has(y)) { kom.add(x); kom.add(y); } } const ic = (x) => kom.has(x[0]), c = ayni ? null : coz([['E', a + '~', b, T.v, 1e-3], ['R', a + '~', a, T.r], ...K.r.filter(ic).map((x) => ['R', ...x]), ...K.d.filter(ic).map((x) => ['D', ...x, EN.rd])]), mv = ayni ? 0 : Math.round((c.v(a) - c.v(b)) * 1000); return { ...bos, mv, ekran: mv >= 1999 ? '1' : String(Math.max(0, mv)) }; }
  // ses: alet yarı iletkeni açmayacak kadar küçük gerilimle ölçer (varsayım, kart-olcer.js ile aynı)
  const R = (ayni ? 0 : esdeger(K.r, a, b)) + OHM.prob, acik = R >= TAVAN[kademe], bip = kademe === 'ses' && R < BIP_ESIK; return { ...bos, ohm: R, bip, ekran: acik ? '1' : kademe === 'ohm200' ? R.toFixed(1) : kademe === 'ohm20k' ? (R / 1000).toFixed(2) : bip && R < 2 ? '0' /* 0,5 Ω yuvarlanıp “yol yok”un 1’iyle karışmasın */ : String(Math.round(R)), soz: kademe === 'ses' ? (bip ? 'öttü' : 'ses yok') : acik ? 'ekran 1: yol yok' : `${String(Math.round(R))} Ω` };
}
const uc = (u) => u.replace(/^G\..*/, 'G').replace(/\.sag$/, '');
const AD = { pca: (u) => (/^K\d/.test(u) ? `servo kartında ${u}` : `servo kartında ${uc(u)} pini`), bno: (u) => `denge sensöründe ${u} pini`, opt: (u) => `PC817’de ${uc(u)} ağzı`, dgA: (u) => `A kartında ${u} ${u === 'V+' || u === 'GND' ? 'vidası' : 'pini'}`, dgB: (u) => `B kartında ${u} ${u === 'V+' || u === 'GND' ? 'vidası' : 'pini'}`, bt: (u) => `${{ vin: 'kırmızı' }[u] || ''} telin boş ucu`.trim(), yv: (u) => `${u.replace(/\..*/, '')} yuvası` };
export const katEkle = (kimlik) => { ENERJI[kimlik] = katOlc; for (const [k, f] of Object.entries(AD)) { if (YER_ADI[k]) throw new Error(`${kimlik}: parça kimliği “${k}” başka derste kullanılıyor, yer adları karışır`); YER_ADI[k] = f; } };
