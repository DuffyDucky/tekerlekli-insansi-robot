// 6. bölümün tanımı ve sayfaya özel yanı: bakışlar, yön ve yer yazıları. Kurallar guc-kati.js, dünya guc-kati-dunya.js, ortak sayfa ortak-sayfa.js.
import { V } from '../yardim.js';
import * as K from './guc-kati.js';
import { yonEtk } from './yon-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { GucKatiDunya, tezgah } from './guc-kati-dunya.js';
import { KART, BURCLAR, PANEL, TUT, KUTU, ROLE, M4LER, M5LER, KATALT, ALTLIK_Z } from './guc-kati-olcu.js';

const durum = { S: null }, SABIT = { bitis: { konum: [520, 720, 620], bak: [0, 90, -290] } };
const GucEtk = yonEtk(K, () => 'kt', 46);
/** İşin bakış yönü ve en az uzaklığı. Panel dikken karşıdan, yatıkken yukarıdan */
export const yon = (is) => {
  const [a, k] = is.id.split(':'); switch (a) {
    case 'sap': return [[0.1, 0.95, 0.8], 330]; case 'tcevir': return [[0.05, 0.75, 1], 330]; case 'som': return [[0.05, 0.75, 1], 320]; case 'burc': return k === '0' ? [[0.12, 0.42, 1], 420] : [[0.1, 0.3, 1], 520]; case 'bv': return [[0.05, 0.3, 1], 380]; case 'tut': case 'kutu': case 'role': return [[0, 0.45, 1], 560]; case 'tv': case 'tsik': return [[0.1, 0.22, 1], 380]; case 'm4': case 'm4n': case 'm4sik': return [[0.12, 0.35, 1], 400]; case 'rv': return [[0.1, 0.4, 1], 400]; case 'yatir': return [[0.35, 0.6, 1], 720];
    case 'kart': return [[0, 1, 0.7], 460]; case 'vida': return [[k === 'xl' || k === 'dc' ? 0.12 : -0.12, 0.95, 0.7], 340]; case 'bak': return [[0.35, 0.85, 0.75], 760]; case 'panel': return [[1, 0.5, 0.3], 900]; case 'm5': return k === '0' ? [[0.8, 1, 0.5], 460] : [[0.75, 1, 0.5], 470]; case 'm5sik': return [[0.6, 1, 0.45], 560]; case 'cek': return [[0.5, 1, 0.6], 640];
  } return [[0.4, 0.8, 0.9], 900];
};
function sayfa(X) {
  const { dunya, montaj } = X, p = (x, y, z) => dunya.pan(x, y, z), c = (x, y, z) => dunya.cad(x, y, z), T = PANEL.t, kose = () => [[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([s, i]) => p(s * PANEL.x, T, PANEL.z[i]));
  const cevre = (is) => {
    const [a, k] = is.id.split(':'); if (a === 'sap' || a === 'tcevir' || a === 'som') return [V(-TUT.y.x, 20, ALTLIK_Z - 30), V(TUT.y.x, 20, ALTLIK_Z + 30)]; if (['burc', 'bv'].includes(a)) return k === '0' ? [p(KART.xl.c[0] - 34, T, 23), p(KART.xl.c[0] + 34, T, -30)] : []; if (a === 'tut' || a === 'tv' || a === 'tsik') return [p(-TUT.y.x, T, TUT.y.z), p(TUT.y.x, T, TUT.a.z)];
    if (a === 'kutu' || a === 'm4' || a === 'm4n' || a === 'm4sik') return [p(-KUTU.w / 2, T, KUTU.z), p(KUTU.w / 2, T, KUTU.z)]; if (a === 'role' || a === 'rv') return [p(ROLE.x - 20, T, ROLE.z - 24), p(ROLE.x + 20, T, ROLE.z + 24)]; if (a === 'yatir') return kose(); if (a === 'kart' || a === 'vida') { const q = KART[k].c; return [p(q[0] - 36, T, q[1]), p(q[0] + 36, T, q[1]), p(q[0], T, q[1] + 28)]; }
    if (a === 'bak') return [c(-125, KATALT, -240), c(125, KATALT, -240), c(-125, KATALT, -30), c(125, KATALT, -30)]; if (a === 'panel') return [c(-135, KATALT, -250), c(135, KATALT, -250)]; if (a === 'm5' || a === 'm5sik' || a === 'cek') return a === 'm5' ? [] : M5LER.map((m) => c(m.x, KATALT + 8, m.z)); return [];
  };
  function yazilar({ ekle, is, S, l }) {
    const [a, k] = is.id.split(':'), y = K.yuz(S); if (!['sap', 'tcevir', 'som'].includes(a) && (y === 'on' || y === 'arka')) { ekle(y === 'on' ? 'panelin üst yüzü' : 'panelin alt yüzü', p(0, y === 'on' ? T : 0, -164), 'kucuk'); ekle('panelin önü', p(0, y === 'on' ? T : 0, PANEL.z[1]), 'kucuk', 0, 16); }
    if (a === 'burc' && k === '0') for (const [t, x, z] of [['kart deliği', BURCLAR[0].x, BURCLAR[0].z], ['4 mm', M4LER[2].x, M4LER[2].z], ['5 mm', M5LER[2].x, M5LER[2].z]]) if (l || !dunya.elde) ekle(t, p(x, T, z), 'kucuk', t === 'kart deliği' ? 0 : 34, t === 'kart deliği' ? -30 : 0); if (a === 'kart' && k === 'xl' && !dunya.elde) { const o = dunya.n.kt_xl; for (const [t, s] of [['IN', -1], ['OUT', 1]]) ekle(t, V(s * 44, 8, 0).applyQuaternion(o.q).add(o.p), 'kucuk'); }
    if (a === 'm4sik') { const o = dunya.n.anahtar; ekle('7 mm anahtar alt yüzde', V(2, 96, 0).applyQuaternion(o.q).add(o.p), 'kucuk', 0, -14); }
  }
  const yonler = (is) => { const S = montaj.S, a = is.id.split(':')[0]; if (['bak', 'panel', 'm5', 'm5sik', 'cek'].includes(a)) return [['ÖN', a === 'panel' ? c(0, 128, 215) : c(0, 96, 285)], ['SAĞ', c(178, 130, 40)], ['SOL', c(-178, 130, 40)], ['ARKA', c(0, 120, a === 'panel' ? -345 : -290)]]; if (S.yat) return [['ÖN', p(0, T, PANEL.z[1] + 22)], ['SAĞ', p(PANEL.x + 14, T, -100)], ['SOL', p(-PANEL.x - 14, T, -100)], ['ARKA', p(0, T, PANEL.z[0] - 16)]]; return []; };
  const yeri = (is) => { const [a, k] = is.id.split(':'), y = KATALT + 10; return KART[k] && (a === 'kart' || a === 'vida') ? [KART[k].c[0], y, KART[k].c[1]] : a === 'kutu' || /^m4/.test(a) ? [0, y, KUTU.z] : a === 'role' || a === 'rv' ? [ROLE.x, y, ROLE.z] : a === 'tut' || a === 'tv' || is.asama === 0 ? [0, y, k === 'a' ? TUT.a.z : TUT.y.z] : a === 'm5' ? [115, y, -40] : [0, y, -110]; };
  return ortakSayfa(X, {
    K: SABIT, yon, adYer: (is, gen) => (is.id.startsWith('kart:') ? [[0, -gen - 22]] : is.id === 'burc:0' ? [[gen + 50, 0]] : []), cevre, yazilar, yonler, sabit: () => null, cevirVar: (is) => K.yonIsi(montaj.S) === is.id, git: { once(x) { if (K.yonIsi(montaj.S) === x.id) montaj.S.yon = 0; } },
    mini: () => { const is = montaj.oneri()?.is, q = V(...(is ? yeri(is) : [0, KATALT, -110])); return { nokta: q, yazilar: [['ÖN', V(0, 330, 330)], ['SAĞ', V(430, -90, 60)], ['', q]] }; }, bittiOnce(r) { dunya.otur(r.is, montaj.S); }, bittiEk: (r) => (r.is.el === 'cek' ? { sure: 900 } : /^(burc:0|tut|m4$|m4n|tv|tsik)/.test(r.is.id) ? { sure: 1100 } : {}), yaklasYok: () => false, yaklasUzak: () => 260,
  });
}
export const GUC_KATI = {
  kimlik: 'guc-kati', no: 6, ad: 'Güç katı', cumle: 'İki bara tutucusunu, sigorta kutusunu, röleyi ve dört kartı tezgâhta panele takar, paneli robota indirirsin. Kablo ve akü bağlamazsın.', anahtar: 'lale-montaj3d-guc-kati', durum,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: GucKatiDunya, Etk: GucEtk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, tiklanir: K.tiklanir, sonraki: { kimlik: 'elektronik-kati', ad: 'Elektronik katı ve sonarlar' }, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.sap > 0 || S.bu > 0, zemin: (n) => ['altlik', 'lata', 'dik'].includes(n), imlecYok: (n) => ['altlik', 'lata', 'dik'].includes(n), mini: ['Biten robotta burası'], katmanlar: ['mini', 'plaka', 'takoz', 'teker'], kamera: { enUzak: 3200, enAlcak: -20 }, sahne: { tezgahY: -60, kur: tezgah },
  BOS: { som5: 'Şimdi somun bekleyen saplama yok.', burc: 'Burç panel dikken, üst yüzünden takılır. Önce sıradaki işi bitir.', m38: 'Bu vida burçları alttan bağlar. Şimdi vidasız burç yok.', m36: 'Bu vida kart bağlar. Şimdi vidasız duran kart yok.', m310: 'Bu vida bara tutucusunu bağlar. Önce tutucu panele konsun.', tut: 'Önce tutucunun saplamalarını ve somunlarını bitir.', alyan2: 'Şimdi bu alyanla sıkılacak bir vida yok.', alyan3: 'Şimdi bu alyanla sıkılacak bir vida yok.', alyan4: 'Şimdi bu alyanla sıkılacak bir vida yok.', m416: 'Bu cıvata kutuyu ve röleyi bağlar. Önce onlar panele konsun.', nay: 'Naylon somun cıvatanın ucuna gelir. Önce cıvata.', kt: 'Kartlar yatık panele takılır. Önce sıradaki işi bitir.', m512: 'Bu cıvata paneli robota bağlar. Önce panel robota insin.' },
};
