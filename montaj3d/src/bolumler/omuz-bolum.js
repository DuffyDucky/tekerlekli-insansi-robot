// 8. bölümün tanımı ve sayfaya özel yanı: bakışlar, yazılar, pensenin dönmeden vidalanması. Kurallar omuz.js, dünya omuz-dunya.js, ortak sayfa ortak-sayfa.js.
import { V } from '../yardim.js';
import * as K from './omuz.js';
import { ara, yumusak } from '../dunya-temel.js';
import { donme } from '../cevirme.js';
import { yonEtk } from './yon-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { OmuzDunya, tezgah } from './omuz-dunya.js';
import { KATLAR, BRAKETLER, EKSEN, TRAVERS_ALT, KOVAN, boyu } from './omuz-olcu.js';

const durum = { S: null }, SABIT = { bitis: { konum: [430, 1420, 700], bak: [0, 960, -270] } };
class OmEtk extends yonEtk(K, (y) => ({ per: 'perc', sv: 'sv', horn: 'horn', kap: 'kap', om: 'om' })[y.split(':')[0]]) {
  /** Perçin pensesi elde dik durur: yalnız dişli ucu döner */
  cevirPoz(l, dt) {
    super.cevirPoz(l, dt); if (l.id !== 'pense') return; const D = this.dunya, o = D.n.pense, d = D.vidaDurus(l.hedef, 0, l.id, l.tp?.[0]); o.q.copy(l.gir < 1 ? ara(l.d0, d, yumusak(l.gir)).q : d.q); const n = l.tp?.length || 1, f = (l.k * n) % 1; o.oynar.uc(-donme({ d0: 12, d1: 0, adim: 0.8, tur: 2 }, l.k >= 1 ? 1 : l.tp ? Math.min(1, f / 0.55) : l.k, false));
  }
}
/** Horn takılırken köşedeki yakın görünüm: dört deliğin duruşu, elde de yerinde de. eks: hornun yüzü */
export const hornYakin = (dunya, montaj, etk, ad, soz) => {
  const l = etk?.el || etk?.bekleyen, is = l?.is || montaj.oneri()?.is, id = is && ad[is.id]; if (!id || (l && (l.is ? l.is.id !== is.id : l.id !== is.nesne))) return null; const [n, eks] = [].concat(id), o = dunya.n[n], d = V(...(eks || [1, 0, 0])).applyQuaternion(o.q); return { bas: 'Horn', yazi: `delikler ${soz[montaj.S.yon] || soz[0]}`, konum: o.p.clone().addScaledVector(d, 62).add(V(0, d.y < 0.5 ? 3 : 0, d.y < 0.5 ? 0 : 7)), bak: o.p.clone(), goster: [], sakla: [] };
};
/** İşin bakış yönü ve en az uzaklığı. Tezgâhta üstten önden, robotta vidanın baktığı yandan */
export const yon = (is) => {
  const [a, k] = is.id.split(':'), s = k === 'sol' ? -1 : 1; switch (a) {
    case 'per': return k === '0' ? [[0.12, 0.75, 1], 320] : [[0.1, 0.7, 1], 620]; case 'mand': return [[0.1, 0.5, 1], 460]; case 'sik': return [[0.08, 0.3, 1], 430]; case 'perdene': return [[0.12, 0.75, 1], 320]; case 'bhaz': return [[0.35, 1, 0.75], 760];
    case 'br': return [[k === 's' ? -0.75 : 0.75, 0.42, 1], 620]; case 'bhaf': return [[0.75, 0.42, 1], 470]; case 'bsik': return k === 'u' ? [[0.75, 0.42, 1], 470] : [[0.85 * s, 0.3, 1], 800]; case 'bolc': return [[0.3, 0.3, 1], 460]; case 'bit': return [[0.35, 0.16, 1], 400];
    case 'sv': return [[0.18, 0.85, 1], 430]; case 'kap': return [[-0.05, 0.8, 1], 430]; case 'horn': case 'hv': return [[0.15, 1.1, 0.8], 360]; case 'm4': case 'm4sik': case 'km3': return [[0.1, 1, 0.8], 400]; case 'rul': case 'bas': return [[-0.1, 0.8, 1], 380]; case 'fis': return [[0.1, 0.9, 1], 360]; case 'orta': return [[0.1, 0.95, 1], 400];
    case 'thaz': return [[-0.2, 0.9, 1], 480]; case 'om': return [[0.35 * s, 0.32, 1], 640]; case 'omsik': return [[0.45 * s, 0.42, 1], 470]; case 'son': return [[0.4, 0.3, 1], 520];
  } return [[0.4, 0.8, 0.9], 900];
};
function sayfa(X) {
  const { dunya, montaj } = X, c = (x, y, z) => dunya.cad(x, y, z), on = (id, x, y, z) => { const o = dunya.n[id]; return V(x, y, z).applyQuaternion(o.q).add(o.p); }, ak = () => dunya.ak(montaj.S);
  const cevre = (is) => {
    const [a, k] = is.id.split(':'), y = 'yu_' + ak(); if (a === 'mand' || a === 'sik' || a === 'per') { const p = dunya.pcz(0).p; if (a === 'sik') return [p.clone().add(V(0, -42, 0)), p.clone().add(V(-46, 60, 0)), p.clone().add(V(46, 60, 0))]; return a === 'per' && k === '0' ? [] : [p.clone().add(V(0, 150, 0)), p.clone().add(V(-70, 120, 0)), p.clone().add(V(70, 120, 0))]; } if (a === 'bolc') return [c(20, TRAVERS_ALT, 20), c(110, 1130, 20)]; if (a === 'bit') return [c(-20, 1180, 0), c(130, 1090, 0)];
    if (a === 'orta') return [on(y, 150, 25, 0), on(y, 150, -35, 0)]; if (a === 'fis') return [on(y, 150, 0, 0)]; if (a === 'om' || a === 'omsik' || a === 'son') { const s = k === 'sol' ? -1 : 1, t = dunya.T(montaj.S); return [c(s * 160, EKSEN + 42, 0), c(s * 40, EKSEN - 42, 0), ...(a === 'om' ? [V(s * 235, t.y + 12, t.z + 150), V(s * 40, t.y + 12, t.z + 150)] : [])]; } return [];
  };
  function yazilar({ ekle, is, S, l }) {
    const [a, k] = is.id.split(':'), y = K.evre(S), bos = !dunya.elde, s = ak(); if (a === 'per' && k === '0') { ekle('kabuğa bakan bacak', dunya.pcz(0).p, 'kucuk', 0, -40); } if (a === 'sik' && !l) ekle('kolları birbirine bastır', dunya.tut('pense'), 'kucuk', 0, 56);
    if (y === 1 && S.bh && bos && a === 'br') for (const t of [is.nesne.slice(2)]) { const i = +dunya.somut('br' + t).slice(3); if (!dunya.brT(i, S)) ekle(`${Math.round(boyu(BRAKETLER[i].tip))} mm`, on('br_' + i, boyu(BRAKETLER[i].tip) / 2, 50, 0), 'kucuk', 0, -8); }
    if (a === 'sv') { ekle('yuvanın ortası', on('yu_' + s, 147, 0, 0), 'kucuk', -62, 0); if (bos) ekle('mil', on('sv_' + s, 26, 10, 0), 'kucuk', 30, 0); } if (a === 'kap' && bos) ekle('rulman', on('rd_' + s, 0, 0, 0), 'kucuk', 0, 0); if (a === 'bas' && !l) ekle('dar halka', on('basd', 50, 0, 0), 'kucuk', 0, -30);
    if (a === 'orta' || (S.sag === 9 && s === 'sag') || (S.sol === 5 && s === 'sol')) ekle('Neutral ışığı', on('test', -25, 22, -8.6), 'kucuk', -54, 5); if (a === 'fis' && bos) ekle('−', on('test', -30, 14, -3), 'kucuk', 0, -20); if (a === 'om') { if (bos) ekle('servo', on('sv_' + k, 0, -14, 0), 'kucuk', 0, 0); }
  }
  const yonler = (is) => { const S = montaj.S, y = is.asama, t = dunya.T(S).y; if (!t) return []; return y === 1 ? [['SAĞ', V(300, t + 4, 190)], ['SOL', V(-300, t + 4, 190)]] : [['SAĞ', c(230, EKSEN + 70, 0)], ['SOL', c(-230, EKSEN + 70, 0)], ['ÖN', V(0, t + 4, 196)]]; };
  const yeri = (is) => { const [a, k] = is.id.split(':'); if (is.asama === 1) { const s = k === 'sol' || k === 's' ? -1 : 1, b = a === 'br' && k !== 's' ? BRAKETLER.find((q) => q.tip === k) : BRAKETLER[0]; return [s * 70, a === 'bsik' && k !== 'u' ? 690 : b.y + 25, 0]; } if (is.asama === 0) return [80, KATLAR[3].y + 25, 0]; return [(/sol/.test(is.id) || (is.asama === 2 && montaj.S.sag > 10) ? -1 : 1) * KOVAN.x, EKSEN, 0]; };
  /** Somun sacın altında şişer: köşede alttan görünür */
  const arka = () => { const S = montaj.S, l = X.etk?.el, hn = hornYakin(dunya, montaj, X.etk, { 'horn:sag': 'hr_sag', 'horn:sol': 'hr_sol' }, ['artı', 'çarpı']); if (hn) return hn; if (S.pe !== 2 || l && l.is?.id !== 'sik') return null; const p = dunya.pcz(0).p.clone().add(V(0, -6, 0)); return { bas: 'Sacın altı', yazi: l ? 'somun şişiyor' : 'somunun alt ucu', konum: p.clone().add(V(24, -13, 62)), bak: p, goster: [], sakla: [] }; };
  return ortakSayfa(X, {
    arka,
    K: SABIT, yon, cevre, yazilar, yonler, sabit: () => null, cevirVar: (is) => K.yonIsi(montaj.S) === is.id, git: { once(x) { if (K.yonIsi(montaj.S) === x.id) montaj.S.yon = 0; } },
    mini: () => { const is = montaj.oneri()?.is, q = V(...(is ? yeri(is) : [0, EKSEN, 0])); return { nokta: q, yazilar: [['ÖN', V(0, 330, 330)], ['SAĞ', V(430, -90, 60)], ['', q]] }; }, bittiOnce(r) { dunya.otur(r.is, montaj.S); }, bittiEk: (r) => (/^orta/.test(r.is.id) ? { sure: 2400 } : r.is.el === 'cek' || /^(per:|bhaz|thaz|bsik|br|rul|bas|hv)/.test(r.is.id) ? { sure: 1200 } : {}), yaklasYok: (l) => l.id === 'pense', yaklasUzak: () => 240,
  });
}
const alyanBos = 'Şimdi bu alyanla sıkılacak bir vida yok.';
export const OMUZ = {
  kimlik: 'omuz', no: 8, ad: 'Gövde braketleri ve omuzlar', cumle: 'Kabuğu taşıyacak sekiz braketi hazırlayıp direğe bağlar, iki omuz kutusunu tezgâhta kurar, traversin uçlarına takarsın.', anahtar: 'lale-montaj3d-omuz', durum, govdeCad: true,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: OmuzDunya, Etk: OmEtk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, sonraki: { kimlik: 'boyun', ad: 'Boyun' }, tiklanir: K.tiklanir, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.pe > 0, zemin: (n) => n === 'tepsi', imlecYok: (n) => n === 'tepsi', mini: ['Biten robotta burası'], katmanlar: ['mini', 'plaka', 'takoz', 'teker'], kamera: { enUzak: 3200, enAlcak: -20 }, sahne: { tezgahY: -60, kur: tezgah },
  BOS: { perc: 'Bu perçin somunun sırası gelmedi. Önce ilkini bitir.', pense: 'Pensenin çekeceği somun yok. Önce somunu deliğe koy.', m518: 'Bu vida perçin somunu denemek için. Önce sekiz somunu da sık.', m614: 'Bu cıvata braketlerin. Önce perçin somunları bitir.', bru: 'Uzun braketin sırası gelmedi. Önce sıradaki işi bitir.', brk: 'Kısa braketin sırası gelmedi. Önce sıradaki işi bitir.', bro: 'Orta braketin sırası gelmedi. Önce sıradaki işi bitir.', metre: 'Şimdi ölçülecek bir yer yok. Önce ilk braketi hafifçe sık.', alyan: alyanBos, sv: 'Bu servo öbür kutunun. Önce bu kutuyu bitir.', m416: 'Bu cıvata servonun kulakları için. Önce servo yuvaya girsin.', rul: 'Bu rulman öbür kapağın. Önce sıradaki işi bitir.', halka: 'Bu halka rulmanı bastırmak için. Şimdi ağızda bekleyen rulman yok.', gobek: 'Bu halka rulman bastırmak için. Şimdi ağızda bekleyen rulman yok.', cekic: 'Çekicin bu bölümde işi yok.', kap: 'Kapağın sırası gelmedi. Önce servo yuvaya bağlansın.', m312: 'Bu vida rulman kapağının. Önce kapak yuvaya otursun.', fis: 'Fişin sırası gelmedi. Önce kapağı bitir.', horn: 'Horn, servo ortalandıktan sonra takılır. Önce sıradaki işi bitir.', ph: 'Bu vida hornu tutar. Şimdi milde vidasız horn yok.', m616: 'Bu cıvata omuz kovanının. Önce iki kutuyu da bitir.', om: 'Kutunun sırası gelmedi. Önce sıradaki işi bitir.' },
};
