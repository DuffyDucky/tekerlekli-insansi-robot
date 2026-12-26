// İskelet (kayıttaki A1, A2, A3): yerler ve hesaplar. Saf hesap (three yok). Koordinat CAD (mm): x sağ, y yukarı, z ön. Masa üstü çerçevenin altı (TABAN).
import { PROFIL, GIZLI, GENIS, M6, TSOMUN, SETVIDA, GIZLI_VIDA, disPayi, onTakili, kosegen } from '../duzeltme-iskelet.js';

export const TABAN = 94.5, UST = TABAN + PROFIL.dis, RAY_X = 115, IC_X = 95, ARA_Z = { arka: -230, orta: 0, on: 230 }, UZUN = 500, ARA = 190, TRAVERS = 200, DIREK_UST = 1250;
export const ARALAR = ['arka', 'orta', 'on'], YANLAR = ['sag', 'sol'], yanS = (y) => (y === 'sag' ? 1 : -1), yuzS = (y) => (y === 'on' ? 1 : -1);
/** Sekiz gizli köşe, öneri sırasıyla: hangi ara ray, hangi uzun ray, ara rayın hangi yüzü. sira: uzun rayın kanalında arkadan öne kaçıncı (uzun ayak rayın UCUNDAN girer, öbürünün üstünden geçemez) */
const SIRA = ['arka:on', 'orta:arka', 'orta:on', 'on:arka'];
export const KOSELER = ['sag', 'sol'].flatMap((yan) => [['orta', 'arka'], ['orta', 'on'], ['arka', 'on'], ['on', 'arka']].map(([ray, yuz]) => ({ ray, yan, yuz, sira: SIRA.indexOf(ray + ':' + yuz), ad: `${ray}:${yan}:${yuz}` }))).map((k, i) => ({ i, ...k }));
/** Köşe k'nin gireceği uç: 1 ön, −1 arka; iki yanı da doluysa 0 (yol yok). var_: takılı mı */
export function girisUcu(k, var_) { const l = KOSELER.filter((q) => q.yan === k.yan && q.i !== k.i && var_(q.i)); return !l.some((q) => q.sira > k.sira) ? 1 : !l.some((q) => q.sira < k.sira) ? -1 : 0; }
export const koseAl = (ray, yan, yuz) => KOSELER.find((k) => k.ray === ray && k.yan === yan && k.yuz === yuz);
/** Köşenin dış köşesi iki kanalın da içinde, yüzden bu kadar derinde (modeller/gizli-kose.js DIP ile aynı hesap) */
export const KOSE_DERIN = PROFIL.dudak - GIZLI.flansPay + GIZLI.kalin;
/** Köşe i yerindeyken: birleşim köşesi (ara rayın yüzü × uzun rayın iç yüzü) ve iki set vidasının yüzdeki yeri, baktığı yön */
export function koseYer(k) { const s = yanS(k.yan), f = yuzS(k.yuz), y = TABAN + PROFIL.dis / 2, z = ARA_Z[k.ray] + f * PROFIL.dis / 2; return { p: [s * IC_X, y, z], s, f, ara: { p: [s * (IC_X - GIZLI.delikKisa + KOSE_DERIN), y, z], d: [0, 0, f] }, uzun: { p: [s * IC_X, y, z + f * (GIZLI.delikUzun - KOSE_DERIN)], d: [-s, 0, 0] } }; }
/** 16 set vida: çift numara ara rayın, tek numara uzun rayın içinde */
export const SETLER = KOSELER.flatMap((k) => { const y = koseYer(k); return [{ no: k.i * 2, kose: k.i, ray: k.ray, ...y.ara }, { no: k.i * 2 + 1, kose: k.i, ray: k.ray, ...y.uzun }]; });
/** Sıkma sırası: ilk vida (SETLER'deki no 2) orta rayın ÖN yüzünde. Öndeyken bakınca başı görünür, saat yönünde döner; arkadaki vida ekranda ters dönüyordu */
export const SET_SIRA = [2, 3, 0, 1, ...SETLER.map((s) => s.no).slice(4)];
/** Geniş köşeler. A: yatay profile basan ayak, B: direğe basan ayak. bol: 'direk' (altta, orta rayın üstünde) | 'travers' (tepede, traversin altında) */
export const GC = GENIS.civata;
export const genisYer = (bol, yan) => { const s = yanS(yan), alt = bol === 'direk'; return { p: [s * 20, alt ? UST : DIREK_UST, 0], s, dik: alt ? 1 : -1 }; };
export const CIVATALAR = ['direk', 'travers'].flatMap((bol) => YANLAR.flatMap((yan) => { const g = genisYer(bol, yan); return [{ ad: `${bol}:${yan}:A`, bol, yan, ayak: 'A', p: [g.p[0] + g.s * GC, g.p[1], 0], d: [0, g.dik, 0], boyunca: [1, 0, 0] }, { ad: `${bol}:${yan}:B`, bol, yan, ayak: 'B', p: [g.p[0], g.p[1] + g.dik * GC, 0], d: [g.s, 0, 0], boyunca: [0, 1, 0] }]; }));
export const M6BOY = 16;
/** Köşede hazır bekleyen cıvata: başındaki açıklık ve ucundaki somunun omzu (yüzden içeri) */
export const HAZIR = 1.2, ON = onTakili(M6BOY, M6.pulH + GENIS.T), HAZIR_OMUZ = ON.omuz(HAZIR);
export const hesap = () => ({
  en: 2 * (RAY_X + 20), boy: UZUN, kosegen: kosegen(2 * (RAY_X + 20), UZUN), araBosluk: (ARA_Z.on - ARA_Z.orta) - PROFIL.dis, traversYan: (TRAVERS - PROFIL.dis) / 2, direkYan: IC_X - PROFIL.dis / 2, yanlisEn: TRAVERS + 2 * PROFIL.dis,
  civata: disPayi(M6BOY, M6.pulH + GENIS.T), civata20: disPayi(20, M6.pulH + GENIS.T), uzunAyakTasma: GIZLI.uzun - KOSE_DERIN, kisaAyakTasma: GIZLI.kisa - KOSE_DERIN,
});
/** Çerçeve çarpıkken (sol ray öne kay mm): iki köşegen. 0: sağ arka → sol ön, 1: sağ ön → sol arka */
export const kosegenler = (kay) => [Math.hypot(2 * (RAY_X + 20), UZUN + kay), Math.hypot(2 * (RAY_X + 20), UZUN - kay)];
export const BASTA = { orta: 7, kare: 6, dip: 6, direk: 20, travers: 9 };   // işin başındaki kaçıklık (mm); alıştırma için seçildi. dip: direğin dibi, sağa; direk: tepedeki kaçıklık
export { PROFIL, GIZLI, GENIS, M6, TSOMUN, SETVIDA, GIZLI_VIDA };
