// 14. bölümün tanımı ve sayfaya özel yanı: bakışlar ve yazılar. Kurallar omuz-eklemi.js, dünya omuz-eklemi-dunya.js, ortak sayfa ortak-sayfa.js.
import { V } from '../yardim.js';
import * as K from './omuz-eklemi.js';
import { yonEtk } from './yon-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { OmuzEklemiDunya, tezgah } from './omuz-eklemi-dunya.js';
import { EKSEN, yanS, KABLO, HAVA, psiYer } from './omuz-eklemi-olcu.js';

const durum = { S: null }, SABIT = { bitis: { konum: [760, 1420, 640], bak: [0, 1180, -270] } }, Etk = yonEtk(K, (y) => ({ tam: 'tam', gob: 'gob', s2: 'sv', cat: 'cat', tup: 'tup' })[y.split(':')[0]]);
/** İşin bakış yönü ve en az uzaklığı, sağ kol için; solda x ters */
const YON = {
  ip: [[0.15, 0.95, 0.9], 340], tam: [[0.1, 0.85, 1], 430], td: [[0.1, 1, 0.8], 380], gob: [[0.9, 0.35, 0.9], 620], gv: [[1, 0.4, 0.45], 420], gsik: [[1, 0.4, 0.45], 420], dip: [[0.1, 0.75, 1], 420], isr: [[0.6, 0.3, 1], 460], kas: [[0.6, 0.3, 1], 480], ek: [[0.2, 0.4, -0.95], 380],
  s2: [[0.65, 0.4, 1], 520], m4: [[0.3, 0.75, 1], 420], m4sik: [[0.3, 0.75, 1], 420], rul: [[-0.3, 0.8, 1], 380], orta: [[0.45, 0.6, 1], 560], horn: [[0.45, 0.6, 1], 420], cat: [[0.85, 0.4, 0.9], 620], cv: [[0.4, 0.7, 1], 420], hv: [[0.3, 0.75, 1], 400], pim: [[0.95, 0.14, -0.75], 520], psik: [[0.9, 0.2, -0.75], 520], kaldir: [[0.7, 0.3, 1], 820], indir: [[0.7, 0.3, 1], 820],
  tup: [[1, 0.25, -0.45], 640], tupv: [[1, 0.25, 0.12], 480], kab: [[0.4, 0.05, -1], 420], bag: [[0.4, 0.05, -1], 400], lop: [[0.5, 0.2, -1], 420], pen: [[0.5, 0.2, -1], 440],
  yan: [[0.6, 0.3, 1], 820], kg: [[0.5, 0.15, 1], 600], u: [[0.75, 0, 1], 440], db: [[0.35, 0, 1], 440], kk: [[0.75, 0.15, 1], 620], kit: [[0.4, 0.05, 1], 400], kv: [[0.9, 0.08, 0.9], 460], tara: [[0.7, 0.35, 1], 900], son: [[0.7, 0.35, 1], 900],
};
export const yon = (is) => { const [a, k] = is.id.split(':'), [y, u] = YON[a]; return k === 'sol' || a === 'son' ? [[-y[0], y[1], y[2]], u] : [y, u]; };
const TEPSIDE = /^(ip|tam|td|rul|dip)$/;
function sayfa(X) {
  const { dunya, montaj } = X, c = (x, y, z) => dunya.cad(x, y, z), on = (id, x, y, z) => { const o = dunya.n[id]; return V(x, y, z).applyQuaternion(o.q).add(o.p); }, ak = () => dunya.ak(montaj.S), tur = (is) => is.id.split(':')[0], tepsi = (x, z) => { const t = dunya.T(montaj.S); return V(t.x + x, t.y + 6, t.z + z); };
  /** Kolun iki eklemi görünsün */
  const omuz = (s, h = 50) => [c(s * 150, EKSEN + h, 0), c(s * 215, EKSEN - h, 0)];
  const cevre = (is) => {
    const a = tur(is), s = yanS(ak()); if (a === 'orta') return [dunya.tut('sv'), dunya.tut('horn')]; if (/^(gob|s2|cat|tup|kg|kk)$/.test(a)) return [...omuz(s), ...(a === 'gob' || a === 'kg' || a === 'kk' ? [tepsi(-90, 160), tepsi(150, 160)] : [])]; if (/^(yan|tara|son|kaldir|indir)$/.test(a)) return [...omuz(s, 70), c(s * 400, EKSEN, 0), c(s * 200, 1010, 0)]; if (a === 'rul') return [on('ca_sag', 0, 16, 30), on('ca_sag', 0, -40, 0)]; if (/^(gsik|m4sik|psik)$/.test(a)) return ['alyan2', 'alyan25', 'alyan3', 'alyan4'].map((n) => dunya.tut(n)); if (/^(bag|lop|pen|kab)$/.test(a)) return [c(s * 200, 1290, -40), c(s * 160, 1170, -40)]; if (/^(u|db|kit|kv)$/.test(a)) return [c(s * 155, 1205, 50), c(s * 155, 1300, 40)]; return [];
  };
  function yazilar({ ekle, is, S, l, serbest }) {
    const a = tur(is), k = ak(), x = yanS(k), bos = !l || l.faz === 'tasi', g = 'gb_' + k; if (is.asama === 4 || a === 'gob' || a === 'tam') { /* üstünde yazan ad, yönden bağımsız okunsun */ }
    if (/^(tam|gob)$/.test(a) && bos) ekle('pencere', on(g, x * 24, -28, 16), 'kucuk'); if (a === 'tam' && bos) ekle('boşluk', on('tb_' + k, 0, ...psiYer(86, 34)), 'kucuk'); if (a === 's2' && bos) ekle('mil', on('sv_' + k, 26, 10, 0), 'kucuk', 0, -20); if (a === 'kas' && bos) ekle('uzun delik', on('kg_' + k, 0, KABLO.yarik[1] - 1261, KABLO.yarik[2] - 42), 'kucuk', 0, -26); if (a === 'cat' && bos) ekle('rulmanlı yanak', on('ca_' + k, 0, 8, -31), 'kucuk'); if (a === 'tup' && bos) { const p = on('tu_' + k, 0, 28, -26), d = p.clone().sub(on('tu_' + k, 0, 28, 0)), gor = d.dot(X.sahne.kam.position.clone().sub(p)) > 0; ekle(gor ? 'pencere' : 'pencere öbür yanda', p, 'kucuk'); } if (a === 'pen' && bos) ekle('pencere', dunya.nk(k, 'ca', KABLO.pencere), 'kucuk', x * 44, 14);
    if (a === 'horn' || a === 'orta') ekle('Neutral ışığı', on('test', -25, 22, -8.6), 'kucuk', -54, 5); if (a === 'gob' && serbest && k === 'sag') for (const y of ['sag', 'sol']) if (!dunya.takili('gb_' + y, S)) ekle(y === 'sag' ? 'SAĞ' : 'SOL', dunya.n['gb_' + y].p, 'kucuk', 0, 30); if (/^(kas|kk)$/.test(a) && serbest && k === 'sag') for (const y of ['sag', 'sol']) ekle(y === 'sag' ? 'SAĞ' : 'SOL', dunya.tut((a === 'kas' ? 'kg:' : 'kk:') + y), 'kucuk', 0, 34);
    if (/^(td|gv|cv)$/.test(a) && serbest) { const o = a === 'gv' ? (k === 'sag' ? 'cv_sag_0' : null) : `gv_${k}_0`; const q = o && dunya.takili(o, S) ? 'gv_sol_0' : o === 'cv_sag_0' ? 'cv_sol_0' : o; if (q && dunya.gorunur(q, S) && !dunya.takili(q, S)) ekle(a === 'gv' ? 'M3×8' : 'M3×12', dunya.tut(q), 'kucuk', 0, -24); } if (a === 'kit') ekle(`${String(HAVA).replace('.', ',')} mm aralık`, c(x * 158, 1318, 40), 'olcu'); if (/^(gsik|m4sik|psik)$/.test(a) && serbest) for (const [id, ad] of [['alyan2', '2'], ['alyan25', '2,5'], ['alyan3', '3'], ['alyan4', '4']]) if (dunya.somut(is.nesne) !== id) ekle(ad, dunya.tut(id), 'kucuk', 0, -22);
  }
  const yonler = (is) => { const a = tur(is), s = yanS(ak()); if (TEPSIDE.test(a)) return []; return is.asama === 3 || /^(kg|kk|kv):sol$/.test(is.id) ? [['ÖN', c(s * 300, EKSEN + 105, 170)], ['ARKA', c(s * 235, EKSEN + 105, -150)]] : [['ÖN', c(s * 210, EKSEN + 10, 390)], ['ARKA', c(s * 270, EKSEN + 80, -170)], [s > 0 ? 'SAĞ' : 'SOL', c(s * 390, EKSEN + 60, 0)]]; };
  return ortakSayfa(X, {
    K: SABIT, yon, cevre, yazilar, yonler, sabit: () => null, cevirVar: (is) => K.yonIsi(montaj.S) === is.id, git: { once(x) { if (K.yonIsi(montaj.S) === x.id) montaj.S.yon = 0; } }, ayir: true,
    mini: () => { const s = yanS(ak()), q = V(s * 185, EKSEN, 0); return { nokta: q, yon: s < 0 ? V(-1.15, 0.5, 1.9) : undefined, yazilar: [['ÖN', V(0, 330, 330)], [s < 0 ? 'SOL' : 'SAĞ', V(430 * s, -90, 60)], ['', q]] }; },
    bittiOnce(r) { dunya.otur(r.is, montaj.S); }, bittiEk: (r) => { const a = tur(r.is); return a === 'orta' ? { sure: 2400 } : r.is.asama === 4 || /^(gob|s2|cat|tup|kg|kk|kas|lop|pen|u|kaldir|indir|tara)$/.test(a) ? { sure: 1900 } : r.is.el === 'cek' ? { sure: 1200 } : {}; }, yaklasUzak: () => 240,
  });
}
const alyanBos = 'Şimdi bu alyanla sıkılacak bir vida yok.', SIRA = 'Önce sıradaki işi bitir.';
export const OMUZ_EKLEMI = {
  kimlik: 'omuz-eklemi', no: 14, ad: 'Omuz eklemi', cumle: 'İki kolun omzunu robotun üstünde kurarsın: göbek, yana açma servosu, çatal, üst kol tüpü ve kabloyu saklayan kaset.', once: 'Bu bölümden önce bitecekler: göğüs ve omuz (13. bölüm) ve kablaj 15. Servo kablosunun eki kablaj 16’nın işi: burada durup onu yaparsın. Bu bölümü şimdiden deneyebilirsin.', anahtar: 'lale-montaj3d-omuz-eklemi', durum, govdeCad: true,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: OmuzEklemiDunya, Etk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, sonraki: { kimlik: 'dirsek-el', ad: 'Dirsek ve el' }, tiklanir: K.tiklanir, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.sag > 0, zemin: (n) => n === 'tepsi' || n === 'robot', imlecYok: (n) => n === 'tepsi' || n === 'robot', mini: ['Robotta burası'], katmanlar: ['mini', 'plaka', 'takoz', 'teker'], kamera: { enUzak: 3200, enAlcak: -200 }, sahne: { tezgahY: -60, kur: tezgah },
  BOS: { ip: 'İpler tambura geçer. ' + SIRA, tam: 'Tambur göbeğe oturur. ' + SIRA, m: 'Bu vidanın sırası gelmedi. ' + SIRA, gob: 'Göbeğin sırası gelmedi. ' + SIRA, dip: 'Bu ipler kasetin duvarına geçer. ' + SIRA, bant: 'İşaretlemenin sırası gelmedi. ' + SIRA, kg: 'Kasetin gövdesinin sırası gelmedi. ' + SIRA, kgt: 'Kasetin sırası gelmedi. ' + SIRA, kk: 'Kapağın sırası gelmedi. ' + SIRA, alyan: alyanBos, sv: 'Servonun sırası gelmedi. ' + SIRA, rul: 'Rulmanın sırası gelmedi. ' + SIRA, horn: 'Horn, servo ortalandıktan sonra takılır. ' + SIRA, cat: 'Çatalın sırası gelmedi. ' + SIRA, ph: 'Bu vida hornu tutar. Çatal bağlanmadan takılmaz.', tup: 'Tüpün sırası gelmedi. ' + SIRA, kab: 'Kabloların sırası gelmedi. ' + SIRA, lopk: 'Bu iki kablonun sırası gelmedi. ' + SIRA, uc: 'Bu uçların sırası gelmedi. ' + SIRA, ul: 'İkinci işaretin sırası gelmedi. ' + SIRA },
};
