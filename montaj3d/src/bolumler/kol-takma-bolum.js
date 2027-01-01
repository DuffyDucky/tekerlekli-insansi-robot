// 16. bölümün tanımı ve sayfaya özel yanı: bakışlar ve yazılar. Kurallar kol-takma.js, dünya kol-takma-dunya.js, ortak sayfa ortak-sayfa.js.
import { V } from '../yardim.js';
import * as K from './kol-takma.js';
import { yonEtk } from './yon-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { KolTakmaDunya, tezgah } from './kol-takma-dunya.js';
import { yanS, TUP, KAPAK, ASKI, HUB } from './kol-takma-olcu.js';
import { GOVDE, orta } from './govde-cad.js';

const durum = { S: null }, SABIT = { bitis: { konum: [900, 1350, 900], bak: [0, 880, -270] } }, Etk = yonEtk(K, (y) => (y === 'ark' ? 'kap' : 'mod'));
/** İşin bakış yönü ve en az uzaklığı, sağ kol ve kapaklar için; sol kolda x ters */
const YON = {
  mod: [[0.35, 0.55, -1], 760], uz: [[0.1, 0.12, -1], 520], ek: [[0.85, 0.12, -0.9], 420], sok: [[0.95, 0.12, -0.8], 560], bc: [[1, 0.35, -0.75], 420], yan: [[0.6, 0.3, 1], 860], bsik: [[0.45, 0.55, -1], 520], yok: [[0.6, 0.3, 1], 860],
  hub: [[-0.35, 1, -0.8], 480], hk: [[-0.6, 0.6, -0.9], 460], dur: [[-0.7, 0.9, -0.9], 460], ust: [[-0.45, 0.5, -1], 620], uv: [[-0.35, 0.3, -1], 520], ark: [[-0.35, 0.35, -1], 660], av: [[-0.3, 0.3, -1], 560], asik: [[-0.3, 0.25, -1], 560], h1: [[-0.3, 1, -0.75], 620], h1v: [[-0.25, 1, -0.6], 440], h2: [[0.35, 1, -0.7], 600], h2v: [[0.35, 1, -0.6], 420], son: [[0.35, 1, -0.6], 440],
};
export const yon = (is) => { const [a, k] = is.id.split(':'), [y, u] = YON[a]; return k === 'sol' ? [[-y[0], y[1], y[2]], u] : [y, u]; };
const KAPISI = { ust: 'us', uv: 'us', ark: 'ar', av: 'ar', asik: 'ar', h1: 'h1', h1v: 'h1', h2: 'h2', h2v: 'h2', son: 'h2' };
function sayfa(X) {
  const { dunya, montaj } = X, c = (x, y, z) => dunya.cad(x, y, z), ak = () => dunya.ak(montaj.S), tur = (is) => is.id.split(':')[0], tablo = (x, z, y = 6) => { const t = dunya.T(montaj.S); return V(x, y, z).applyQuaternion(t.q).add(t.p); };
  /** Kapağın robottaki dört köşesi */
  const kose = (k) => { const b = GOVDE[KAPAK[k].kod].bb; return k[0] === 'h' ? [[0, 2], [3, 2], [0, 5], [3, 5]].map(([x, z]) => c(b[x], b[4], b[z])) : [[0, 1], [3, 1], [0, 4], [3, 4]].map(([x, y]) => c(b[x], b[y], b[2])); };
  /** Tabladaki kapağın köşeleri: karar verdiren kenar kartın altında kalmasın */
  const tabla = (k) => { const b = GOVDE[KAPAK[k].kod].bb, o = orta(KAPAK[k].kod), n = dunya.n['kp_' + k], h = n.h || n, y = k[0] === 'h'; return [0, 3].flatMap((i) => (y ? [2, 5] : [1, 4]).map((j) => V(b[i] - o[0], y ? 0 : b[j] - o[1], y ? b[j] - o[2] : 0).applyQuaternion(h.q).add(h.p))); };
  const cevre = (is) => {
    const a = tur(is), s = yanS(ak()), k = KAPISI[a]; if (a === 'mod') return [c(s * 185, 1215, 0), c(s * 185, 960, 60), dunya.tut('mod:sag'), dunya.tut('mod:sol'), tablo(-120 * s, -66), ...(s > 0 ? [tablo(132, -66)] : [])]; if (a === 'uz') return [c(s * 185, 1210, -30), c(s * 185, TUP.alt - ASKI - 10, 0)]; if (a === 'ek') return [c(s * 185, TUP.alt + 40, 0), c(s * 185, TUP.alt - ASKI - 20, 0)]; if (a === 'sok') return [c(s * 185, 1210, 0), c(s * 185, 990, 40)]; if (a === 'bc') return [c(s * 192, 1140, -37), dunya.tut('m320')];
    if (a === 'yan' || a === 'yok') return [c(s * 185, 1320, 0), c(s * 520, 1050, 0), c(s * 185, 860, 120)]; if (a === 'bsik') return [...(dunya.somut('alyan25') ? ['alyan2', 'alyan25', 'alyan3', 'alyan4'].map((n) => dunya.tut(n)) : [])]; if (a === 'hub' || a === 'hk') return [dunya.tut('kap:us'), dunya.tut('hub'), ...(a === 'hk' ? [c(-10, 1070, -80)] : [])]; if (a === 'dur') return [c(-150, 262, -230), c(-60, 262, -170)];
    if (/^(ust|ark|h1|h2)$/.test(a)) return [...kose(k), ...tabla(k)]; if (/^(uv|av|h1v|h2v)$/.test(a)) return [...kose(k), dunya.tut('m36')]; if (/^(asik|son)$/.test(a)) return [...kose(k), ...['alyan2', 'alyan25', 'alyan3', 'alyan4'].map((n) => dunya.tut(n))]; return [];
  };
  function yazilar({ ekle, is, S, l, serbest }) {
    const a = tur(is), k = ak(), x = yanS(k), bos = !l || l.faz === 'tasi', gor = (p, n) => n.clone().dot(X.sahne.kam.position.clone().sub(p)) > 0;
    if (a === 'mod') { if (serbest && k === 'sag') ekle('SOL', dunya.tut('mod:sol'), 'kucuk', 0, 26); if (serbest) ekle('takoz', dunya.tut('tk'), 'kucuk', 0, 30); if (bos) { const p = c(x * 185, 1193, -31); ekle(gor(p, V(0, 0, -1)) ? 'pencere' : 'pencere öbür yanda', p, 'kucuk', -x * 52, 0); const o = dunya.n['md_' + k], q = dunya.ml(k, [185, 1113, -42]).applyQuaternion(o.q).add(o.p); ekle('yarık', q, 'kucuk'); } }
    if (a === 'uz' && bos) ekle('pencere', c(x * 185, 1193, -31), 'kucuk', x * 44, 0); if (a === 'ek') { ekle('dirsek', dunya.mn(k, [181, 1146, -1]), 'kucuk', -44, 0); ekle('bilek', dunya.mn(k, [189, 1158, -1]), 'kucuk', 44, 0); } if (a === 'bsik' && bos) ekle('yarık', dunya.mn(k, [185, 1100, -44]), 'kucuk', 0, 24); /* vida çevrilirken "basılı tut" yazısını itmesin */
    if (a === 'hub' && serbest) ekle('üst arka kapak', dunya.tut('kap:us'), 'kucuk'); if (a === 'hub' && bos) ekle('dayama', dunya.hedefNokta('hy'), 'kucuk', 0, 34); if (a === 'dur') { ekle('ON', dunya.tut('sw'), 'kucuk', 0, -30); } if (a === 'ark' && bos) { const o = dunya.n.kp_ar; ekle('üç delikli kenar', V(0, -88, -6).applyQuaternion(o.q).add(o.p), 'kucuk'); }
    if ((a === 'ust' || a === 'ark') && serbest) for (const [n, ad] of [['us', 'hub’lı'], ['ar', 'uzun']]) if (dunya.gorunur('kp_' + n, S) && !dunya.takili('kp_' + n, S)) ekle(ad, dunya.tut('kap:' + n), 'kucuk', 0, 24); if (/^(h1|h2)$/.test(a) && serbest) for (const [n, ad] of [['h1', 'geniş'], ['h2', 'dar']]) if (!dunya.takili('kp_' + n, S)) ekle(ad, dunya.tut('kap:' + n), 'kucuk', 0, 24);
    if (/^(bsik|asik|son)$/.test(a) && serbest) for (const [id, ad] of [['alyan2', '2'], ['alyan25', '2,5'], ['alyan3', '3'], ['alyan4', '4']]) if (dunya.somut(is.nesne) !== id) ekle(ad, dunya.tut(id), 'kucuk', 0, -22);
  }
  const yonler = (is) => { const a = tur(is), s = yanS(ak()); if (K.SI.kap.includes(a) || a === 'son') { if (a === 'hub') return []; const y = /^h/.test(a) && a !== 'hk' || a === 'dur' || a === 'son' ? 290 : /^(ark|av|asik)$/.test(a) ? 1000 : 1190; return [['ARKA', c(0, y, y === 290 ? -262 : -150)]]; } if (a === 'yan' || a === 'yok') return [['ÖN', c(s * 250, 1010, 260)], [s > 0 ? 'SAĞ' : 'SOL', c(s * 420, 1300, 0)]]; return [['ÖN', c(s * 300, 1150, 190)], ['ARKA', /^(uz|ek|sok)$/.test(a) ? c(s * 70, 1130, -160) : c(s * 250, 1190, -150)]]; };
  return ortakSayfa(X, {
    K: SABIT, yon, cevre, yazilar, yonler, sabit: () => null, cevirVar: (is) => K.yonIsi(montaj.S) === is.id, git: { once(x) { if (K.yonIsi(montaj.S) === x.id) montaj.S.yon = 0; } }, ayir: true,
    mini: () => { const S = montaj.S; if (!dunya.arkada(S)) { const s = yanS(ak()), q = V(s * 185, 1080, 0); return { nokta: q, yon: s < 0 ? V(-1.15, 0.5, 1.9) : undefined, yazilar: [['ÖN', V(0, 330, 330)], [s < 0 ? 'SOL' : 'SAĞ', V(430 * s, -90, 60)], ['', q]] }; } const k = K.siradaki(S) === 'dur' ? null : KAPISI[K.siradaki(S) || 'son'] || 'us', q = k ? V(...orta(KAPAK[k].kod)) : V(-117, 262, -200); return { nokta: q, yon: V(-1.15, 0.7, -1.9), yazilar: [['ARKA', V(0, 330, -330)], ['', q]] }; },
    bittiOnce(r) { dunya.otur(r.is, montaj.S); }, bittiEk: (r) => { const a = tur(r.is); return a === 'dur' ? { sure: 2600 } : r.is.asama === 4 || /^(mod|sok|yan|yok|uz|ek|hub|hk)$/.test(a) ? { sure: 1900 } : {}; }, yaklasUzak: () => 240,
  });
}
void HUB;
const alyanBos = 'Şimdi bu alyanla sıkılacak bir vida yok.', SIRA = 'Önce sıradaki işi bitir.';
export const KOL_TAKMA = {
  kimlik: 'kol-takma', no: 16, ad: 'Kolu takma ve kapaklar', cumle: 'Masada kurduğun iki modülü üst kol tüplerine takarsın; devreye alma denemesinden sonra dört servis kapağını kapatırsın.', once: 'Bu bölümden önce bitecekler: omuz eklemi ve dirsek ile el (14 ve 15. bölümler). Ekler kablaj 16’nın, hub kabloları kablaj 15’in, devreye alma kablaj 18’in işi: burada durup onları yaparsın. Kablaj 16 ve 18 daha hazır değil. Bu bölümü şimdiden deneyebilirsin.', anahtar: 'lale-montaj3d-kol-takma', durum, govdeCad: true,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: KolTakmaDunya, Etk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, tiklanir: K.tiklanir, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.sag > 0, zemin: (n) => /^(tepsi|robot|takoz)$/.test(n), imlecYok: (n) => /^(tepsi|robot|takoz)$/.test(n), mini: ['Robotta burası'], katmanlar: ['mini', 'plaka', 'takoz', 'teker'], kamera: { enUzak: 3200, enAlcak: -200 }, sahne: { tezgahY: -60, kur: tezgah },
  BOS: { mod: 'Modülün sırası gelmedi. ' + SIRA, uz: 'Uzatmaların sırası gelmedi. ' + SIRA, ekm: 'Eklerin sırası gelmedi. ' + SIRA, m320: 'Bu vidanın sırası gelmedi. ' + SIRA, m36: 'Kapak vidası, kapak yerine oturunca takılır. ' + SIRA, alyan: alyanBos, hub: 'Hub’ın sırası gelmedi. ' + SIRA, hkb: 'Hub kablolarının sırası gelmedi. ' + SIRA, kap: 'Bu kapağın sırası gelmedi. ' + SIRA },
};
