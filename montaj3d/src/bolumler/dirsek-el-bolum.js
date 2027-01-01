// 15. bölümün tanımı ve sayfaya özel yanı: bakışlar ve yazılar. Kurallar dirsek-el.js, dünya dirsek-el-dunya.js, ortak sayfa ortak-sayfa.js.
import { V } from '../yardim.js';
import * as K from './dirsek-el.js';
import { yonEtk } from './yon-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { DirsekElDunya, tezgah } from './dirsek-el-dunya.js';
import { O, yanS, KABLO } from './dirsek-el-olcu.js';

const durum = { S: null }, SABIT = { bitis: { konum: [0, 560, 860], bak: [0, 10, 0] } }, Etk = yonEtk(K, (y) => ({ fk: 'fk', ds: 'ds', bs: 'bs', cat: 'dc', el: 'el' })[y.split(':')[0]]);
/** İşin bakış yönü ve en az uzaklığı, sağ ön kol için; solda x ters */
const YON = {
  fk: [[0.1, 0.9, 1], 560], som: [[0.25, 1, 0.55], 400], ds: [[0.15, 0.9, 0.9], 460], dv: [[0.35, 0.9, 0.9], 440], dsik: [[0.35, 0.9, 0.9], 460], bs: [[0.7, 0.75, 0.75], 480], bv: [[1, 0.6, 0.35], 420], bsik: [[1, 0.6, 0.35], 440], kb: [[0.1, 1, 0.45], 400], bag: [[-0.2, 1, 0.5], 380],
  orta: [[-0.1, 0.8, 1], 480], horn: [[-0.1, 0.6, 1], 420], borta: [[0.25, 0.8, 1], 480], bh: [[1, 0.5, 0.6], 420], bhv: [[1, 0.5, 0.6], 400], rul: [[0.75, 0.75, 0.7], 380], cat: [[-0.35, 0.65, 1], 560], cv: [[-0.1, 0.5, 1], 420], hv: [[-0.1, 0.5, 1], 400], pim: [[-0.4, 0.6, -1], 420], psik: [[-0.4, 0.6, -1], 460],
  lop: [[-0.75, 0.9, 0.45], 400], del: [[-1, 0.45, 0.6], 420], dene: [[-0.15, 0.45, 1], 620], fl: [[1, 0.5, 0.7], 440], fv: [[1, 0.5, 0.7], 420], el: [[0.45, 0.6, 1], 540], ev: [[0.35, 0.75, 1], 420], son: [[-0.15, 0.45, 1], 620],
};
export const yon = (is) => { const [a, k] = is.id.split(':'), [y, u] = YON[a]; return k === 'sol' || a === 'son' ? [[-y[0], y[1], y[2]], u] : [y, u]; };
function sayfa(X) {
  const { dunya, montaj } = X, on = (id, p) => { const o = dunya.n[id]; return dunya.yl(id.split('_')[1], p).applyQuaternion(o.q).add(o.p); }, ak = () => dunya.ak(montaj.S), tur = (is) => is.id.split(':')[0];
  const mil = (a, k) => { const o = dunya.n[`${a}_${k}`], h = o.h || o; return V(0, 5, 0).applyQuaternion(h.q).add(h.p); };
  const cevre = (is) => {
    const a = tur(is), k = ak(), fk = (x, y, z) => dunya.nk(k, 'fk', [x, y, z]); if (a === 'orta' || a === 'borta') return [dunya.tut('dsv'), dunya.tut('bsv'), dunya.n.test.p.clone()]; if (a === 'dene' || a === 'son') return [fk(195, 1125, 0), fk(195, 945, 0), fk(195, 1125, -75), fk(195, 1010, -110)]; /* modül kalkınca da görünsün */ if (/^(fk|ds|bs|cat|el)$/.test(a)) return [fk(195, 1100, 0), fk(195, 945, 0), ...(/^.s$/.test(a) ? [mil(a, k)] : []), ...(a === 'ds' ? [dunya.kayYol(is).a.p.clone().add(V(0, 25, 0))] : []) /* inmeye başladığı yer kadrajda */, ...(k === 'sag' && /^(fk|el)$/.test(a) ? [dunya.tut(a + ':sol')] : [])]; if (/^(dsik|bsik|psik)$/.test(a)) return ['alyan2', 'alyan25', 'alyan3', 'alyan4'].map((n) => dunya.tut(n)); if (/^(som|kb|bag|lop)$/.test(a)) return [fk(195, 1090, -20), fk(195, 1020, -20)]; if (/^(fl|fv|bh|bhv|ev)$/.test(a)) return [fk(195, 1000, 0)]; if (a === 'rul') return [dunya.hedefNokta('ra', 'rul'), dunya.hedefNokta('ro', 'rul')]; return [];
  };
  function yazilar({ ekle, is, S, l, serbest }) {
    const a = tur(is), k = ak(), bos = !l || l.faz === 'tasi', cift = (t, y) => { if (serbest && k === 'sag') for (const s of ['sag', 'sol']) ekle(s === 'sag' ? 'SAĞ' : 'SOL', on(`${t}_${s}`, y), 'kucuk'); };
    if (a === 'fk') cift('fk', [195, 1060, 0]); if (a === 'cat') { cift('dc', [190, 1118, O[2]]); if (bos) ekle('rulmanlı yanak', on('dc_' + k, [160, 1072, O[2]]), 'kucuk'); } if (a === 'el' && serbest && k === 'sag') ekle('SOL', on('el_sol', [182, 880, 2]), 'kucuk'); if (a === 'som' && bos) ekle('pirinç somun', dunya.nk(k, 'fk', [172, O[1], O[2]]), 'kucuk');
    if (/^(ds|bs)$/.test(a) && bos) { const o = dunya.n[(a === 'ds' ? 'ds_' : 'bs_') + k]; ekle('mil', V(0, 5, 0).applyQuaternion(o.q).add(o.p), 'kucuk'); } if (a === 'ds' && bos) ekle('pirinç somun', dunya.nk(k, 'fk', [172, O[1], O[2]]), 'kucuk'); if (a === 'bs' && bos) ekle('iç duvar', dunya.nk(k, 'fk', [164, 985, -8]), 'kucuk');
    if (a === 'el' && bos) { ekle('avuç', on('el_' + k, [170, 885, 2]), 'kucuk'); ekle('iç duvar', dunya.nk(k, 'fk', [163, 1000, -8]), 'kucuk'); } if (a === 'kb' && bos) ekle('çentik', dunya.nk(k, 'fk', KABLO.centik), 'kucuk'); if (a === 'bag' && bos) ekle('tırnak', dunya.nk(k, 'fk', [174, 1082, -19]), 'kucuk'); if (a === 'lop' && bos) ekle('oluk', dunya.hedefNokta('ol'), 'kucuk'); if (/^(horn|orta|borta)$/.test(a)) ekle('Neutral ışığı', V(-25, 22, -8.6).add(dunya.n.test.p), 'kucuk', -54, 5);
    if (/^(cv|fv)$/.test(a) && serbest) { const q = a === 'cv' ? `fv_${k}_0` : k === 'sag' ? 'cv_sol_0' : null; if (q && dunya.gorunur(q, S) && !dunya.takili(q, S)) ekle(a === 'cv' ? 'M3×8' : 'M3×12', dunya.tut(q), 'kucuk', 0, -24); } if (/^(dsik|bsik|psik)$/.test(a) && serbest) for (const [id, ad] of [['alyan2', '2'], ['alyan25', '2,5'], ['alyan3', '3'], ['alyan4', '4']]) if (dunya.somut(is.nesne) !== id) ekle(ad, dunya.tut(id), 'kucuk', 0, -22);
  }
  const yonler = (is) => { const a = tur(is), k = ak(), x = yanS(k); if (/^(rul|som|orta|borta)$/.test(a)) return []; return [['BİLEK', V(-x * (a === 'el' || a === 'bs' ? 40 : 130), a === 'el' || a === 'bs' ? 70 : 60, -80)], ['DİRSEK', V(-x * 392, 70, -40)]]; };
  return ortakSayfa(X, {
    K: SABIT, yon, cevre, yazilar, yonler, sabit: () => null, cevirVar: (is) => K.yonIsi(montaj.S) === is.id, git: { once(x) { if (K.yonIsi(montaj.S) === x.id) montaj.S.yon = 0; } }, ayir: true, yakinEgim: (is) => (/^(dv|dsik)/.test(is.id) ? 0.3 : 1),
    mini: () => { const s = yanS(ak()), q = V(s * O[0], O[1] - 60, O[2]); return { nokta: q, yon: s < 0 ? V(-1.15, 0.5, 1.9) : undefined, yazilar: [['ÖN', V(0, 330, 330)], [s < 0 ? 'SOL' : 'SAĞ', V(430 * s, -90, 60)], ['', q]] }; },
    bittiOnce(r) { dunya.otur(r.is, montaj.S); }, bittiEk: (r) => { const a = tur(r.is); return a === 'orta' || a === 'borta' ? { sure: 2400 } : r.is.asama === 4 || /^(fk|som|ds|bs|cat|el|lop|del|kb|bag|dene)$/.test(a) ? { sure: 1900 } : {}; }, yaklasUzak: () => 240,
  });
}
const alyanBos = 'Şimdi bu alyanla sıkılacak bir vida yok.', SIRA = 'Önce sıradaki işi bitir.';
export const DIRSEK_EL = {
  kimlik: 'dirsek-el', no: 15, ad: 'Dirsek ve el', cumle: 'İki ön kolu masada kurarsın: iki servo, hornlar, dirsek çatalı, kablo payı, bilek flanşı ve el.', once: 'Bu bölümden önce bitecekler: omuz eklemi (14. bölüm). İş masada geçer, robota dokunmazsın. Bu bölümü şimdiden deneyebilirsin.', anahtar: 'lale-montaj3d-dirsek-el', durum, govdeCad: true,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: DirsekElDunya, Etk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, sonraki: { kimlik: 'kol-takma', ad: 'Kolu takma ve kapaklar' }, tiklanir: K.tiklanir, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.sag > 0, zemin: (n) => n === 'tepsi' || n === 'tahta', imlecYok: (n) => n === 'tepsi' || n === 'tahta', mini: ['Robotta burası'], katmanlar: ['mini'], kamera: { enUzak: 1800, enAlcak: -50 }, sahne: { tezgahY: -60, kur: tezgah },
  BOS: { fk: 'Ön kolun sırası gelmedi. ' + SIRA, som: 'Somunlar dirsek ceplerine girer. ' + SIRA, dsv: 'Dirsek servosunun sırası gelmedi. ' + SIRA, bsv: 'Bilek servosunun sırası gelmedi. ' + SIRA, m: 'Bu vidanın sırası gelmedi. ' + SIRA, alyan: alyanBos, kb: 'Kablonun sırası gelmedi. ' + SIRA, bg: 'Bağın sırası gelmedi. ' + SIRA, horn: 'Horn, servo ortalandıktan sonra takılır. ' + SIRA, bhorn: 'Bu horn, bilek servosu ortalandıktan sonra takılır. ' + SIRA, ph: 'Bu vida hornu tutar. Horn takılmadan işi yok.', rul: 'Rulmanın sırası gelmedi. ' + SIRA, cat: 'Çatalın sırası gelmedi. ' + SIRA, lk: 'Kabloların sırası gelmedi. ' + SIRA, uc: 'Bu fişlerin sırası gelmedi. ' + SIRA, fl: 'Flanşın sırası gelmedi. ' + SIRA, el: 'Elin sırası gelmedi. ' + SIRA },
};
