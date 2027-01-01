// Blok G dersinin kayıt verisi: ders 16 (kollar: S01–S08). uret.mjs çağırır; kayıtla uyuşmazsa üretim durur. Gerekçe: referans/blokG-gercekler.md, TASARIM.md § 17.
import { uclu, tl } from './uret-blokc.mjs';
const R22 = 0.7, YASSI = 1.6, KON = 'konnektor';
/** Kol eklemleri: kart çıkışının sırası. no: çıkış, servo: kayıttaki ad */
export const EKLEM = [[1, 'S1 (omuz öne-arka)'], [2, 'S2 (omuz yana)'], [3, 'dirsek'], [4, 'bilek']];
/** Kayıttaki sekiz kablo: [kablo, kart, çıkış, yan, servo, PCA kanalı] */
export const BEKLE16 = ['A', 'B'].flatMap((kart, q) => EKLEM.map(([n, servo]) => [`S0${q * 4 + n}`, kart, n, q ? 'sol' : 'sağ', servo, q * 5 + n - 1]));
/** Kesim boyu (mm): kayıttaki boy + ek payı. Pay: montaj3d/PLAN.md 125, montaj3d/referans/kol.md § 1 madde 6 */
export const BOY16 = { kayit: 1856, pay: 80, uzun: 1936, yana: 1700, one: 1700 /* kayıtta ölçü yok, tahmin */, hazir: 1000 };
export function ders16Kur({ kablo, sart, kayit }) {
  for (const [k, kart, n, yan, servo, pca] of BEKLE16) {
    const c = kablo(k); sart(c.damarlar.length === 3 && c.kesit?.awg === 22 && c.koruma === 'XL4016-' + kart, `${k}: damar, kesit ya da koruma kaydı değişmiş`);
    ['V+', 'GND', 'sinyal'].forEach((u, i) => { const d = c.damarlar[i]; sart(d.a === `Dağıtım kartı ${kart} · çıkış ${n} ${u}` && d.b === `${yan} ${servo} servosu · ${u}` && d.uc_turu.a === KON && d.uc_turu.b === KON, `${k} damar ${i}: kayıt değişmiş (${d.a} → ${d.b})`); });
    sart(c.damarlar[2].pca_kanal === pca, `${k}: PCA kanalı kayıtta ${c.damarlar[2].pca_kanal}, derste ${pca}`); sart(/JR/.test(c.sonlandirma) && /lehim ek/.test(c.sonlandirma), `${k}: kol ucunun bitişi değişmiş`);
    sart(n === 1 ? c.boy === null && c.boy_tahmin?.mm === BOY16.one : c.boy?.gereken_mm === (n === 2 ? BOY16.yana : BOY16.kayit), `${k}: boy kaydı değişmiş`); if (n > 2) sart(/dirsek JR, bilek lehim/.test(c.boy.not), `${k}: ek türü kaydı değişmiş`); if (n === 2) sart(/lehim \+ makaron/.test(c.boy.not), `${k}: ek türü kaydı değişmiş`);
  }
  sart(BOY16.kayit + BOY16.pay === BOY16.uzun && BOY16.uzun < 2 * BOY16.hazir, 'kesim boyu hesabı'); void kayit;
  const { uc, y } = uclu(), D = [['G', 'siyah'], ['V', 'kırmızı'], ['S', 'sarı']], olc = (l) => l.map(([k, a]) => ['p' + k, a]);
  for (const p of ['da', 'db']) for (const [n] of EKLEM) { y(p, 'fis', [[`${n}`, `Ç${n}`]], { es: `${p}:${n}s` }); y(p, 'fis', [[`${n}s`, `Ç${n}, ters`]], { es: `${p}:${n}` }); } y('da', 'olc', [['k+', 'V+'], ['k-', 'GND'], ...EKLEM.map(([n]) => ['S' + n, `Ç${n} sarı`])]);
  y('uz', 'olc', [['k1d', 'dişi fişin dibi'], ['k1e', 'erkek fişin dibi'], ['k2d', 'dişi fişin dibi'], ['k2e', 'erkek fişin dibi']]);
  for (const p of ['el', 'er', 'ol', 'or', 'bl', 'br']) y(p, 'lehim', D); for (const p of ['el', 'er', 'df']) y(p, 'olc', olc(D));
  y('ku', 'olc', [2, 3, 4].flatMap((n) => D.map(([u, ad]) => [n + u, ad]))); for (const p of ['ms', 'wd']) { y(p, 'fis', [['G', 'servo fişi']], { es: p + ':S' }); y(p, 'fis', [['S', 'servo fişi, ters']], { es: p + ':G' }); }
  const RENK = { G: 'siyah', V: 'kirmizi', S: 'sari' }, EK = (on, kb, ad, a, b) => D.map(([u, r]) => tl(on + u.toLowerCase(), kb, `${ad} ${r} damarı`, RENK[u], R22, `${a}:${u}`, `${b}:${u}`, { hazir: 1 }));
  const KART = BEKLE16.map(([k, kart, n, yan]) => { const h = `d${kart.toLowerCase()}:${n}`; return tl(k.toLowerCase(), k, `${yan === 'sağ' ? 'Sağ' : 'Sol'} ${['', 'omzun öne-arka', 'omzun yana açma', 'dirseğin', 'bileğin'][n]} kablosu`, 'siyah', YASSI, h, '', { b: [], hedefler: [h], disarida: ['b'], hazir: 1 }); }), fis = (k, kb, ad, h) => tl(k, kb, ad, 'siyah', YASSI, '', h, { a: [], hedefler: [h], disarida: ['a'], hazir: 1 });
  return { uclar: uc, boy: BOY16, teller: [...EK('e', 'S03', 'Kol yanındaki parçanın', 'er', 'el'), ...KART, fis('s1m', 'S01', 'Öne-arka kablosunun üst fişi', 'ms:G'), ...EK('o', 'S02', 'Yana açma servosunun', 'or', 'ol'), ...EK('w', 'S04', 'Bilek servosunun', 'br', 'bl'), fis('d3', 'S03', 'Dirsek uzatmasının fişi', 'wd:G')] };
}
