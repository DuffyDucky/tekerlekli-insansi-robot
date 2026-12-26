// 0. bölümün tanımı ve sayfaya özel yanı: bakışlar, yön yazıları, sıcak uyarısı. Kurallar hazirlik.js, dünya hazirlik-dunya.js, ortak sayfa ortak-sayfa.js.
import { V } from '../yardim.js';
import * as K from './hazirlik.js';
import { yonEtk } from './yon-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { HazirlikDunya, tezgah } from './hazirlik-dunya.js';
import { YER, KUPON, BARA, KUTULAR, PROFIL_BOY, TABLO, POSETLER } from './hazirlik-olcu.js';

const durum = { S: null }, SABIT = { bitis: { konum: [150, 520, 760], bak: [70, 0, 140] } };
const HazirlikEtk = yonEtk(K, (y) => (y === 'somun' ? 'gomme' : 'tut'));
/** İşin bakış yönü ve en az uzaklığı */
export const yon = (is) => { switch (is.id.split(':')[0]) { case 'destek': return [[-0.1, 0.75, 1], 330]; case 'yaz': return [[0, 1, 0.7], 340]; case 'isit': return [[-0.1, 0.5, 1], 330]; case 'somun': return [[0.05, 0.62, 1], 190]; case 'bas0': case 'duz0': case 'dene0': case 'cek0': return [[0.05, 0.55, 1], 230]; case 'tutucu': return [[0, 0.9, 1], 330]; case 'somun1': return [[0, 0.8, 1], 260]; case 'bas1': case 'bas-kalan': case 'duz1': return [[-0.05, 0.7, 1], 270]; case 'kapat': return [[-0.1, 0.5, 1], 330]; case 'gonye': return [[0.1, 0.4, 1], 330]; case 'ayir': return [[0, 1, 0.75], 420]; } return [[0, 0.8, 1], 500]; };
function sayfa(X) {
  const { dunya, montaj } = X, y3 = (k, h = 0) => V(YER[k][0], h, YER[k][1]);
  const cevre = (is) => {
    const a = is.id.split(':')[0], S = montaj.S; if (a === 'destek') return [y3('sag', 0), y3('sag', 100), y3('sol', 40)]; if (a === 'yaz') return [V(YER.sol[0] - 38, 0, 95), V(YER.sag[0] + 38, 0, 95)]; if (a === 'isit' || a === 'kapat') return [V(YER.uclik[0], 10, YER.uclik[1]), V(YER.istasyon[0] + 44, 46, YER.istasyon[1]), V(YER.istasyon[0], 0, YER.istasyon[1] + 100)]; if (/0$/.test(a) || a === 'somun') return [V(YER.kupon[0] - KUPON.en / 2, 0, YER.kupon[1] + 13), V(YER.kupon[0] + KUPON.en / 2, KUPON.h, YER.kupon[1] - 13)];
    if (a === 'tutucu' || /1$|kalan/.test(a)) return [V(YER.altlik[0] - BARA.yildiz.x, 16, YER.altlik[1]), V(YER.altlik[0] + BARA.yildiz.x, 16, YER.altlik[1])]; if (a === 'gonye') return [V(YER.profil[0], 20, YER.profil[1]), V(YER.profil[0] + PROFIL_BOY / 2, 90, YER.profil[1])]; if (a === 'ayir') return [...KUTULAR.map((k) => V(YER.kutu[k.kod][0], 20, YER.kutu[k.kod][1])), ...POSETLER.filter((p) => !S.ay[p.kod]).map((p) => V(YER.poset[p.kod][0], 14, YER.poset[p.kod][1] + 24))]; return [];
  };
  function yazilar({ ekle, is, S, l }) {
    const a = is.id.split(':')[0]; if (a === 'destek' || a === 'yaz') { ekle('sağ parça', y3('sag', 0).add(V(0, 0, 25)), 'kucuk', 0, 4); ekle('sol parça', y3('sol', 0).add(V(0, 0, 25)), 'kucuk', 0, 4); }
    if (a === 'somun' && !dunya.elde) { const o = dunya.n.in_0; ekle('ince uç', V(-5.2, 0, 0).applyQuaternion(o.q).add(o.p), 'kucuk', 52, 0); } if (a === 'tutucu' && !dunya.elde) ekle(S.yon ? 'yuvarlak delikler üstte' : 'altıgen yuvalar üstte', V(YER.yildiz[0], 10, YER.yildiz[1]), 'kucuk', 0, -34);
    if (a === 'ayir') for (const k of KUTULAR.slice(0, 2)) ekle(k.ad, V(YER.kutu[k.kod][0], 24, YER.kutu[k.kod][1] - 24), 'kucuk', 0, 0); // arkadaki iki kutunun yüzü öndekilerin arkasında
  }
  /** Kapalı havya da yakar: yazı bitiş ekranında bile kalır */
  const herZaman = ({ ekle, E, S, l }) => { if (!S.isi || (l && S.isi === 1)) return; const p = V(YER.uclik[0] - 6, 14, YER.uclik[1] + 14), q = E(p); if (!X.arayuz.panelde(q.x, q.y + 26, 40)) ekle(S.isi === 1 ? 'SICAK, yakar' : 'hâlâ sıcak, değme', p, 'kotu', 0, 26); };
  const mini = (_, S) => { const o = montaj.oneri()?.is, a = o?.id.split(':')[0], p = ['destek', 'yaz'].includes(a) ? V(175, 1275, 0) : o && o.asama < 3 ? V(0, 185, -85) : V(0, 300, 0); void S; return { nokta: p, yazilar: [['ÖN', V(0, 330, 330)], ['SAĞ', V(430, -90, 60)], ['', p]] }; };
  return ortakSayfa(X, { K: SABIT, yon, cevre, yazilar, herZaman, yonler: () => [], sabit: () => null, cevirVar: (is) => K.yonIsi(montaj.S) === is.id, git: { once(x) { if (K.yonIsi(montaj.S) === x.id) montaj.S.yon = 0; } }, mini, bittiOnce(r) { dunya.otur(r.is, montaj.S); }, bittiEk: (r) => (r.is.el === 'cek' ? { sure: 900 } : r.is.el === 'tikla' ? { sure: 900 } : {}), yaklasYok: () => true, yaklasUzak: () => 220 });
}
export const HAZIRLIK = {
  kimlik: 'hazirlik', no: 0, ad: 'Hazırlık', cumle: 'Montajdan önce: desteği söker, aynalı parçayı işaretler, ısıl gömme somunu önce kuponda sonra gerçek parçada basar, vidaları kutulara ayırırsın.', anahtar: 'lale-montaj3d-hazirlik', durum,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: HazirlikDunya, Etk: HazirlikEtk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, tiklanir: K.tiklanir, sonraki: { kimlik: 'iskelet', ad: 'İskelet' }, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.destek || S.isi > 0 || S.gon || Object.values(S.ay).some(Boolean), zemin: (n) => n === 'altlik', imlecYok: (n) => n === 'altlik', mini: ['Biten robotta burası'], katmanlar: ['mini'], kamera: { enUzak: 1800, enAlcak: -20 }, sahne: { tezgahY: TABLO, kur: tezgah },
  BOS: { tutk: 'Önce uzun tutucuyu koy. Kısası onun yanına kendi gelir.', gomme: 'Somun bekleyen boş delik yok. Önce sıradaki işi bitir.', havya: 'Şimdi bastırılacak somun yok. Önce somun deliğe konsun.', duz: 'Şimdi düz metalle bastırılacak somun yok.', kalem: 'Sol göbek işaretli.', m3d: 'Kupondaki somun denendi, bu vidanın işi bitti.' },
};
