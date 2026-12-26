// "Öbür üç tahrik" bölümünün kaydı: adet, boy, yer rehber-veri.json + CAD'den; sığma her köşe için ayrı hesaplanır (önbellekli). Uyuşmazsa üretim durur (uret.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { topla, prizmaX } from '../geo.js';
import { engeller, cizelge } from '../sigma.js';
import { okuyucu } from './iskelet-veri.js';
import { M3, ALYAN } from '../duzeltme.js';
import { KOSE, SIRALI, TEK, OMNI, GOBEK, M3UZUN, KABLO_DELIK, PLAKA, RAY_DIS, TAKOZ, hesap, arkaSaga, cade } from './obur-uc-olcu.js';
/** x eksenli halka (iç yarıçap r1, dış r2) */
function halkaX(x0, x1, y, z, r1, r2, n = 48) { const o = [], p = (r, i) => { const a = i / n * 2 * Math.PI; return [y + r * Math.sin(a), z + r * Math.cos(a)]; }, d = (a, b, c, e) => o.push(...a, ...b, ...c, ...a, ...c, ...e); for (let i = 0; i < n; i++) { const [a, b, c, e] = [p(r1, i), p(r1, i + 1), p(r2, i), p(r2, i + 1)]; d([x0, ...a], [x1, ...a], [x1, ...b], [x0, ...b]); d([x0, ...c], [x1, ...c], [x1, ...e], [x0, ...e]); for (const x of [x0, x1]) d([x, ...a], [x, ...c], [x, ...e], [x, ...b]); } return new Float64Array(o); }
/** Takılı omni + göbek parçası + cıvata başları (arka sağ CAD koordinatında) */
export function omniAg(H) {
  const { O } = H, c = H.omniMerkez, y = O.milY, z = O.milZ, r = OMNI.daire / 2, bas = (a, R, h) => { const w = a * Math.PI / 180; return prizmaX(c + OMNI.plaka / 2, c + OMNI.plaka / 2 + h, y + r * Math.cos(w), z + r * Math.sin(w), R, 16); };
  return topla(halkaX(c - OMNI.plaka / 2, c + OMNI.plaka / 2, y, z, OMNI.orta / 2, OMNI.govdeR), halkaX(c - OMNI.en / 2, c + OMNI.en / 2, y, z, OMNI.mYer - OMNI.mR, OMNI.cap / 2), prizmaX(c + GOBEK.bas, c + GOBEK.yuz, y, z, GOBEK.flansR, 48), prizmaX(c + GOBEK.bas, c + GOBEK.uc, y, z, GOBEK.boruR, 32), ...[0, 1, 2].flatMap((i) => [bas(GOBEK.somun + i * 120, M3.basR, M3.pulH + M3.basH), bas(OMNI.kendi + i * 120, OMNI.basR, OMNI.basH)]));
}
export function oburUcVeri(a, { veri, plaka, onceki, ucgenler, onbellek }) {
  const { sart, parts } = a, { cad, ya } = okuyucu(a), H = hesap(veri), { O } = H, V = { kayit: a.rehber.surum || '', boy: veri.boy, yer: veri.yer };
  // kayıt: dört köşe de aynı takım (arka sağın payı uret.mjs veriKur'da denetlendi; toplam dört katı)
  for (const k of SIRALI) {
    const c = KOSE[k].cad, y = (bb) => { const p = arkaSaga(k, bb.slice(0, 3)), q = arkaSaga(k, bb.slice(3)); return [0, 1, 2].map((i) => Math.min(p[i], q[i])).concat([0, 1, 2].map((i) => Math.max(p[i], q[i]))); }, ayni = (ad, b, m) => { const l = y(cad(ad)); l.forEach((x, i) => ya(x, b[i], `${c} ${m}`)); };
    ayni(`Motor braketi L 37 mm (${c})`, veri.yer.braket, 'braketi'); ayni(`Kaplin 12 mm altigen (${c})`, veri.yer.kaplin, 'kaplini'); const m4 = [-1, 1].map((s) => y(cad(`Civata M4x16 (braket ${c} ${s < 0 ? '-1' : '+1'})`))).sort((p, q) => q[2] - p[2]), b4 = [...veri.yer.m4].sort((p, q) => q[2] - p[2]); m4.forEach((l, i) => l.forEach((x, j) => ya(x, b4[i][j], `${c} M4 cıvatası`)));
    for (const q of O.m4) { const [x, , z] = cade(k, O, [q.x - O.x0, 0, q.z - O.milZ]); sart(plaka.delik.some((d) => d.w === 4.5 && Math.hypot(d.x - x, d.z - z) < 0.06), `${c}: plakada braket deliği yok (${x}, ${z})`); }
  }
  for (const s of [1, -1]) for (const [x, z] of Object.values(KABLO_DELIK)) sart(plaka.delik.some((d) => d.w === 16 && Math.hypot(d.x - s * x, d.z - z) < 0.06), `plakada kablo deliği yok (${s * x}, ${z})`);
  // ölçü tutarlılığı
  sart(Math.abs(M3UZUN.dis - 7) < 0.01 && M3UZUN.dis > GOBEK.gomme && -GOBEK.yuz + M3UZUN.dis < -GOBEK.bas, 'M3×35 pirinç somunu geçmiyor ya da flanştan çıkıyor'); sart(GOBEK.cep > OMNI.basH && GOBEK.cepR > OMNI.basR, 'tekerin cıvata başı cebe sığmıyor'); sart(H.gobekPay > 5, `göbek parçası motorun cıvata başlarına ${H.gobekPay} mm`); sart(TAKOZ > H.tasma + 10, 'robot öbür yana yatınca teker yere değer'); sart(OMNI.orta / 2 > GOBEK.boruR && GOBEK.boruR > GOBEK.altigen / Math.sqrt(3) + 5, 'göbek borusu');
  // sığma: her köşe, kendi komşularıyla
  const KOK = path.dirname(path.dirname(path.dirname(fileURLToPath(import.meta.url)))), kod = ['src/sigma.js', 'src/geo.js', 'src/olcu.js', 'src/duzeltme.js', 'src/bolumler/obur-uc-olcu.js', 'src/bolumler/obur-uc-veri.js'].map((f) => zlib.crc32(fs.readFileSync(path.join(KOK, f)))).join(), imza = kod + parts.length + JSON.stringify(V) + onceki.map((q) => q.ni).join(), ob = path.join(onbellek, 'obur-uc.json'); let sigma = null; try { const o = JSON.parse(fs.readFileSync(ob, 'utf8')); if (o.imza === imza) sigma = o.sigma; } catch { /* ilk üretim */ }
  if (!sigma) {
    const A = a.agOku(), lastik = ucgenler(A, [parts.find((q) => q.ad === 'Teker 125 x 58 (arka sag)')]); sigma = {};
    for (const k of SIRALI) { const { s, z } = KOSE[k], yakin = onceki.filter((q) => (s > 0 ? q.bb[3] > 40 : q.bb[0] < -40) && q.bb[2] < z + 190 && q.bb[5] > z - 190 && q.bb[1] < 260), t = ucgenler(A, yakin); for (let i = 0; i < t.length; i += 3) { const p = arkaSaga(k, [t[i], t[i + 1], t[i + 2]]); t[i] = p[0]; t[i + 1] = p[1]; t[i + 2] = p[2]; } const E = engeller(O, t, lastik, veri.yer.teker[0]); if (TEK[k] !== 'lastik') E.teker = omniAg(H); sigma[k] = cizelge(O, E, { 2: ALYAN[2], 2.5: ALYAN[2.5], 3: ALYAN[3] }); }
    fs.mkdirSync(onbellek, { recursive: true }); fs.writeFileSync(ob, JSON.stringify({ imza, sigma }));
  }
  for (const k of SIRALI) { const c = sigma[k], ad = KOSE[k].ad, hep = (on, kume, n, w) => { for (let i = 0; i < n; i++) sart(c[`${on}:${i}|${kume}`].kisa === w, `${ad}: ${on} cıvatası ${i}, takılı ${kume || 'yok'}: alyan ${w ? 'sığmıyor' : 'sığıyor'}, yazı tersini söylüyor`); }; hep('m4', '', 2, true); hep('m4', 'm', 2, false); hep('m3', 'm', 4, true); sart(c['set|mk'].kisa && !c['set|mkt'].kisa, `${ad}: set vidası sırası`); hep('m3', 'mkt', 4, false); sart(TEK[k] === 'lastik' ? !c['tc|mkt'].kisa && c['tc|mkt'].uzun : c['tc|mkt'].kisa, `${ad}: teker cıvatasının alyan ucu yazıyla tutmuyor`); }
  sart(RAY_DIS < PLAKA.en / 2, 'ray plakanın dışında'); return { ...V, sigma };
}
