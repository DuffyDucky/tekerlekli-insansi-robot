// 7. bölümün tanımı ve sayfaya özel yanı: bakışlar, yön ve yer yazıları. Kurallar elektronik-kati.js, dünya elektronik-kati-dunya.js, ortak sayfa ortak-sayfa.js.
import { V } from '../yardim.js';
import * as K from './elektronik-kati.js';
import { yonEtk } from './yon-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { ElektronikKatiDunya, tezgah } from './elektronik-kati-dunya.js';
import { KART, KAT, BURC3, BURC25, M5LER, M6LER, SONAR, KATALT } from './elektronik-kati-olcu.js';

const durum = { S: null }, SABIT = { bitis: { konum: [430, 560, 760], bak: [0, 60, -110] } };
const ElEtk = yonEtk(K, (y) => ({ kat: 'kat', sens: 'sn' })[y] || 'kt', 46);
/** İşin bakış yönü ve en az uzaklığı. Kat dikken karşıdan, yatıkken yukarıdan, sonarlarda önden */
export const yon = (is) => {
  const [a, k] = is.id.split(':'); switch (a) {
    case 'burc': return k === '0' ? [[0.12, 0.42, 1], 380] : [[0.1, 0.42, 1], 300]; case 'pir': return k === '0' ? [[0.12, 0.42, 1], 380] : [[0.1, 0.42, 1], 300]; case 'bv': case 'pv': return [[0.05, 0.42, 1], 280]; case 'yatir': return [[0.35, 0.6, 1], 720]; case 'kart': return [[0, 1, 0.7], k === 'bno' ? 320 : 440]; case 'vida': return [[KART[k].c[0] > 0 ? 0.12 : -0.12, 0.95, 0.7], 320];
    case 'kat': return [[0.25, 0.8, 1], 1200]; case 'm5': return k === '0' ? [[0.45, 1, 0.75], 440] : [[0.35, 1, 0.75], 520]; case 'm5sik': return [[0.35, 1, 0.75], 520]; case 'katdene': return [[0.3, 0.8, 1], 560]; case 'sens': return [[0.1, 0.8, 1], 330]; case 'hazir': return [[0.1, 0.75, 1], 340]; case 'son': return [[0.12, 0.42, 1], k ? 380 : 360]; case 'sonsik': return [[0.2, 0.4, 1], 330];
  } return [[0.4, 0.8, 0.9], 900];
};
function sayfa(X) {
  const { dunya, montaj } = X, p = (x, y, z) => dunya.k(x, y, z), c = (x, y, z) => dunya.cad(x, y, z), T = KAT.t, [z0, z1] = KAT.z, kose = () => [[-1, z0], [1, z0], [-1, z1], [1, z1]].map(([s, z]) => p(s * KAT.x, T, z)), on = (o, x, y, z) => V(x, y, z).applyQuaternion(o.q).add(o.p);
  const cevre = (is) => {
    const [a, k] = is.id.split(':'); if (a === 'bv') return []; if (a === 'burc') return k === '0' ? [p(-74, T, 228), p(118, T, 128)] : []; if (a === 'pir' || a === 'pv') return k === '0' ? [p(118, T, 142)] : []; if (a === 'yatir') return kose(); if (a === 'kart' || a === 'vida') { const q = KART[k].c; return [p(q[0] - 38, T, q[1]), p(q[0] + 38, T, q[1]), p(q[0], T, q[1] + 28)]; }
    if (a === 'kat') return [...kose(), c(-135, KATALT, 24), c(135, KATALT, 24), c(-135, KATALT, 250), c(135, KATALT, 250)]; if (a === 'm5' || a === 'm5sik' || a === 'katdene') return a === 'm5' && k === '0' ? [] : M5LER.map((m) => c(m.x, KATALT + 8, m.z)); if (a === 'sens') return [on(dunya.TF('orta'), -40, 0, 0), on(dunya.TF('orta'), 72, 0, 0)]; if (a === 'hazir') return M6LER.map((m) => on(dunya.TF(m.k), m.o, 0, 0)); if (a === 'son' || a === 'sonsik') { const x = SONAR.x[k || 'orta']; return [c(x - 34, 110, 262), c(x + 34, 110, 262)]; } return [];
  };
  function yazilar({ ekle, is, S, l }) {
    const [a, k] = is.id.split(':'), y = K.yuz(S), bos = !dunya.elde; if (y === 'on' || y === 'arka') { ekle(y === 'on' ? 'katın üst yüzü' : 'katın alt yüzü', p(0, y === 'on' ? T : 0, 162), 'kucuk'); ekle('katın önü', p(0, y === 'on' ? T : 0, z1), 'kucuk', 0, 16); }
    if ((a === 'burc' || a === 'pir') && k === '0') { ekle('büyük kart', p(BURC3[0].x - 32, T, BURC3[0].z - 9), 'kucuk'); const b = BURC25[0]; ekle('küçük kart', p(b.x - 28, T, b.z - 9), 'kucuk'); if (l || bos) ekle('robota', p(M5LER[3].x, T, M5LER[3].z), 'kucuk', -34, 0); }
    if (a === 'kart' && bos) { const o = dunya.n['kt_' + k], e = { ar: ['klemensler', -48, 0], esp: ['USB', 50, 0], A: ['servo çıkışları', 0, 36], B: ['servo çıkışları', 0, 36], pca: ['kanallar', 0, 24], bno: ['X oku', 0, 22] }[k]; ekle(e[0], on(o, e[1], 6, e[2]), 'kucuk'); }
    if (a === 'kat') ekle('çentikli kenar', on(dunya.n.kat, -98, T, z0), 'kucuk', 0, 4); if (a === 'sens') { ekle('tutucunun altı', on(dunya.TF('orta'), 0, -15, 0), 'kucuk', 0, 16); if (bos) ekle('pinler', on(dunya.n.sn_orta, 0, -18, 0), 'kucuk', 0, dunya.S.yon ? -8 : 10); }
    if (a === 'son' && k) for (const q of ['sag', 'sol', 'orta']) if (S.t[q] && q !== k) ekle({ sag: 'sağ', sol: 'sol', orta: 'orta' }[q] + ' sonar', c(SONAR.x[q], 132, 256), 'kucuk');
  }
  /** Yazısı okunması gereken kart köşede yakından: A, B harfi ve X oku uzaktan seçilmiyordu */
  const KOSEDE = ['A', 'B', 'bno'];
  const arka = () => { const is = !montaj.bitti && montaj.oneri()?.is, [a, k] = (is ? is.id : '').split(':'); if (!is || a !== 'kart' || !KOSEDE.includes(k)) return null; const b = k === 'bno' ? on(dunya.n.kt_bno, 0, 6, -2.8) : on(dunya.n['kt_' + k], -4, 8, 2); return { bas: 'Yakından', yazi: K.adi('kt:' + k)[0], konum: b.clone().add(k === 'bno' ? V(0, 55, 19) : V(0, 72, 25)), bak: b, goster: [], sakla: [] }; };
  const yonler = (is) => { const S = montaj.S; if (S.kt || is.id === 'kat') return is.asama === 3 ? [['SAĞ', c(178, 118, 250)], ['SOL', c(-178, 118, 250)]] : [['ÖN', c(0, 150, 275)], ['SAĞ', c(178, 150, 130)], ['SOL', c(-178, 150, 130)], ['ARKA', c(0, 215, -30)]]; if (S.yat) return [['ÖN', p(0, T, z1 + 20)], ['SAĞ', p(KAT.x + 14, T, 140)], ['SOL', p(-KAT.x - 14, T, 140)], ['ARKA', p(0, T, z0 - 12)]]; return []; };
  const yeri = (is) => { const [a, k] = is.id.split(':'), y = KATALT + 10; if (KART[k] && (a === 'kart' || a === 'vida')) return [KART[k].c[0], y, KART[k].c[1]]; if (a === 'son' || a === 'sonsik') return [SONAR.x[k || 'orta'], 112, 262]; if (is.asama === 3) return [0, 112, 262]; return a === 'm5' ? [115, y, 40] : [0, y, 137]; };
  return ortakSayfa(X, {
    K: SABIT, yon, arka, solPay: (is) => (KOSEDE.some((k) => is.id === 'kart:' + k) ? 130 : 0), adYer: (is, gen) => (/^(kart|kat$|sens)/.test(is.id) ? [[0, -gen - 22]] : []), cevre, yazilar, yonler, sabit: () => null, cevirVar: (is) => K.yonIsi(montaj.S) === is.id, git: { once(x) { if (K.yonIsi(montaj.S) === x.id) montaj.S.yon = 0; } },
    mini: () => { const is = montaj.oneri()?.is, q = V(...(is ? yeri(is) : [0, KATALT, 137])); return { nokta: q, yazilar: [['ÖN', V(0, 330, 330)], ['SAĞ', V(430, -90, 60)], ['', q]] }; }, bittiOnce(r) { dunya.otur(r.is, montaj.S); }, bittiEk: (r) => (r.is.el === 'cek' ? { sure: 900 } : /^(burc|pir|vida:bno|m5sik)/.test(r.is.id) ? { sure: 1100 } : {}), yaklasYok: () => false, yaklasUzak: () => 240,
  });
}
export const ELEKTRONIK_KATI = {
  kimlik: 'elektronik-kati', no: 7, ad: 'Elektronik katı ve sonarlar', cumle: 'Altı kartı tezgâhta kata takar, katı robota indirir, üç sonarı ön raya bağlarsın. Kabloları kablo alıştırmasında takacaksın.', anahtar: 'lale-montaj3d-elektronik-kati', durum,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: ElektronikKatiDunya, Etk: ElEtk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, tiklanir: K.tiklanir, sonraki: { kimlik: 'omuz', ad: 'Gövde braketleri ve omuzlar' }, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.bu > 0, zemin: (n) => ['blok', 'lata', 'dik'].includes(n), imlecYok: (n) => ['blok', 'lata', 'dik'].includes(n), mini: ['Biten robotta burası'], katmanlar: ['mini', 'plaka', 'takoz', 'teker'], kamera: { enUzak: 3200, enAlcak: -20 }, sahne: { tezgahY: -60, kur: tezgah },
  BOS: { burc: 'Burç kat dikken, üst yüzünden takılır. Önce sıradaki işi bitir.', pir: 'Pirinç burca sıra gelmedi: önce on altı naylon burç.', m38: 'Bu vida naylon burçları alttan bağlar. Şimdi vidasız burç yok.', m36: 'Bu vida büyük kartları bağlar. Şimdi vidasız duran kart yok.', m258: 'Bu vida pirinç burçları alttan bağlar. Şimdi vidasız burç yok.', m255: 'Bu vida küçük kartları bağlar. Şimdi vidasız duran küçük kart yok.', kt: 'Kartlar yatık kata takılır. Önce sıradaki işi bitir.', alyan3: 'Şimdi bu alyanla sıkılacak bir vida yok.', alyan4: 'Şimdi bu alyanla sıkılacak bir vida yok.', alyan5: 'Şimdi bu alyanla sıkılacak bir vida yok.', m512: 'Bu cıvata katı robota bağlar. Önce kat robota insin.', sn: 'Sensör sonarların işi. Önce kat bitsin.', m614: 'Bu cıvatalar sonar tutucularının. Önce kat bitsin.', tu: 'Sonar tutucusunun sırası gelmedi. Önce kat bitsin.' },
};
