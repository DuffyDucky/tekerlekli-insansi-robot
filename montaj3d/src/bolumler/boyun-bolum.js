// 9. bölümün tanımı ve sayfaya özel yanı: bakışlar, yazılar. Kurallar boyun.js, dünya boyun-dunya.js, ortak sayfa ortak-sayfa.js.
import { V } from '../yardim.js';
import * as K from './boyun.js';
import { yonEtk } from './yon-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { tezgah } from './omuz-dunya.js';
import { hornYakin } from './omuz-bolum.js';
import { BoyunDunya } from './boyun-dunya.js';
import { TABAN, BASX, OMUZ_IC, RUST, SAP, SOM, TILT, hesap } from './boyun-olcu.js';

const H = hesap(), durum = { S: null }, SABIT = { bitis: { konum: [380, 1480, 420], bak: [0, 1290, -270] } }, BoEtk = yonEtk(K, (y) => ({ boy: 'boyun' })[y] || y);
/** İşin bakış yönü ve en az uzaklığı. Vidalar yukarı bakar: hepsine üstten önden */
export const yon = (is) => ({
  pan: [[0.15, 0.85, 1], 430], pm3: [[0.12, 1.1, 0.8], 390], aru: [[-0.1, 0.9, 1], 380], abas: [[-0.1, 0.75, 1], 380], uru: [[-0.1, 0.9, 1], 380], ubas: [[-0.1, 0.75, 1], 380], ry: [[0.1, 0.85, 1], 420], ry3: [[0.15, 1, 0.9], 400], plk: [[0.25, 0.75, 1], 430], bhaz: [[0.25, 0.8, 1], 420],
  boy: [[0.35, 0.5, 1], 560], bort: [[0.12, 0.45, 1], 430], bsik: [[0.3, 0.75, 0.9], 480], pfis: [[0.15, 0.7, 1], 470], port: [[0.15, 0.8, 1], 480], phorn: [[0.15, 0.95, 0.9], 470], phv: [[0.02, 1, 0.16], 430], mil: [[0.2, 0.62, 1], 520], mm3: [[0, 1, 0.07], 420], mdene: [[0.3, 0.5, 1], 420],
  sap: [[-0.1, 0.75, 1], 440], adp: [[-0.2, 0.55, 1], 560], cat: [[-0.15, 0.55, 1], 560], som: [[0.05, 1.15, 0.7], 430], somsik: [[-0.1, 0.9, 0.9], 480], tilt: [[0.6, 0.6, 0.9], 520], tm4: [[0.75, 0.55, 0.8], 480], tm4sik: [[0.8, 0.5, 0.75], 480], tfis: [[0.3, 0.6, 1], 500], tort: [[0.35, 0.65, 1], 500], thorn: [[0.85, 0.5, 0.75], 460], son: [[0.3, 0.45, 1], 430],
})[is.id] || [[0.3, 0.8, 1], 700];
function sayfa(X) {
  const { dunya, montaj } = X, c = (x, y, z) => dunya.cad(x, y, z), on = (id, x, y, z) => { const o = dunya.n[id]; return V(x, y, z).applyQuaternion(o.q).add(o.p); }, N_ = (x, y, z) => on('sy', x, y - TABAN, z);
  const cevre = (is) => {
    const p = { pan: [N_(0, 1300, 44)], ry: [N_(0, 1372, 0), on('ry', 0, -18, 44), V(0, 4, 176)], plk: [N_(48, 1336, 0)], bort: [c(-OMUZ_IC, 1300, 0), c(OMUZ_IC, 1300, 0), c(0, 1372, 0)], bhaz: [N_(0, 1372, 0)], boy: [c(0, 1372, 0), c(-90, 1290, 0), on('sy', 0, 0, 60)], bsik: [c(0, 1372, 0)], port: [on('test', -30, 20, 0), on('test', 30, 20, 0), N_(0, 1372, 0)], pfis: [N_(0, 1372, 0)], phorn: [N_(-30, 1372, 0), N_(30, 1372, 0)], mil: [N_(0, 1386, 0), on('mi', 0, 0, 40), on('mi', 0, 0, -40)], mm3: [N_(0, 1386, 30), N_(0, 1386, -30)], mdene: [N_(0, 1300, 0)], sap: [N_(0, SAP.ust, 0)], adp: [N_(0, SAP.ust, 0), on('ad', 0, 0, 34)], cat: [N_(0, SAP.ust + 40, 0), on('ca', 0, 0, 42), on('ca', 30, 0, 0), on('ca', -30, 0, 0)], somsik: [N_(0, SOM.ust + 60, 0)], tilt: [N_(-30, 1494, 0), on('ti', 0, -14, 20), on('ti', 0, -14, -20)], tort: [on('test', -30, 20, 0), on('test', 30, 20, 0), N_(0, 1494, 0)], tfis: [N_(0, 1494, 0)], thorn: [N_(-10, 1494, 0)], son: [N_(0, 1380, 0)] }; return p[is.id] || [];
  };
  function yazilar({ ekle, is, S, l }) {
    const a = is.id, bos = !dunya.elde; if (a === 'pan') { ekle('yuvanın ortası', N_(0, 1336, 0), 'kucuk', -66, 0); if (bos) ekle('mil', on('pn', 0, 6, 0), 'kucuk', 0, -18); } if ((a === 'abas' || a === 'ubas') && !l) ekle('dar halka', on('basd', 58, 0, 0), 'kucuk', 0, -14); if (a === 'aru') ekle('rulman yuvası, ters', on('ry', 0, -18, 30), 'kucuk', 0, 16);
    if (a === 'ry') { ekle('uzak kulaklar', on('ry', 0, -14, 38), 'kucuk', 0, bos ? 14 : -30); ekle('uzak delikler', N_(0, 1336, 40), 'kucuk', 0, 16); } if (a === 'plk') { ekle('plakanın uzun yanı', on('pl', 0, 3, 45), 'kucuk', 0, 14); ekle('yuvanın önü', N_(0, 1310, 44), 'kucuk', 0, 0); } if (a === 'boy') ekle('kablo çıkışı', on('sy', 0, 12, -30), 'kucuk', 0, bos ? -14 : 0);
    if (a === 'bort') { const k = dunya.kacik('bort', S.r > 1, BASX), y = (s) => ekle(`${(H.yanBos - s * k).toLocaleString('tr', { maximumFractionDigits: 0 })} mm`, c(s * (OMUZ_IC - (H.yanBos - s * k) / 2), 1322, 20), 'kucuk', 0, -14); y(1); y(-1); }
    if (a === 'mil') ekle('pencere', on('mi', 0, 10, -20), 'kucuk', 0, 0); if (a === 'cat') ekle('servo plakası', on('ca', 14, 40, 10), 'kucuk', 0, -16); if (a === 'tilt') { ekle('pim deliği', N_(-23, TILT.y, TILT.z), 'kucuk', -44, 0); if (bos) ekle('mil', on('ti', 6, 0, 0), 'kucuk', 26, 0); } if (a === 'port' || a === 'tort' || S.m === 2 || S.c === 10) ekle('Neutral ışığı', on('test', -25, 22, -8.6), 'kucuk', -54, 5); if (a === 'pfis' || a === 'tfis') ekle('−', on('test', -30, 14, -3), 'kucuk', 0, -20); if (a === 'mdene' && bos) ekle('vidalar içeride', N_(0, 1386, 0), 'kucuk', 0, -40);
  }
  /** Ön mü arka mı diye sorulan işler: iki yan da hedefin yanında yazar */
  const onArka = (id) => { const y = { boy: 1330, mil: 1392, tilt: 1486 }[id]; return [['ÖN', c(0, y, 105)], ['ARKA', c(0, y, -105)]]; };
  const yonler = (is) => { const t = dunya.T(montaj.S).y; return is.asama ? [['SAĞ', c(200, 1300, 0)], ['SOL', c(-200, 1300, 0)], ...(/^(boy|mil|tilt)$/.test(is.id) ? onArka(is.id) : [['ÖN', V(0, t + 4, 196)]])] : [['ÖN', V(0, 4, 172)], ['SAĞ', V(278, 4, 100)]]; };
  const yeri = (is) => [is.id === 'tilt' || is.id === 'thorn' ? 20 : 0, [1320, 1290, RUST.yuz, TILT.y][is.asama], 0];
  /** Köşedeki yakın görünüm: milin içindeki vidaya tam tepeden bakar */
  const arka = () => { const l = X.etk?.el || X.etk?.bekleyen, hn = hornYakin(dunya, montaj, X.etk, { phorn: ['ph', [0, 1, 0]], thorn: ['th', [1, 0, 0]] }, ['çarpı', 'artı']); if (hn) return hn; if ((l?.is || montaj.oneri()?.is)?.id === 'mil') { const o = dunya.n.mi, p = V(0, 24, 0).applyQuaternion(o.q).add(o.p); return { bas: 'Boyun mili', yazi: 'arkadan', konum: p.clone().add(V(0, 45, -150)), bak: p, goster: [], sakla: [] }; } if (l?.is?.id !== 'mm3' || !l.tp) return null; const i = Math.min(3, l.sira || 0), p = l.tp[i].yuz.p; return { bas: 'Milin içi', yazi: `vida ${i + 1} / 4`, konum: p.clone().add(V(0, 105, 5)), bak: p.clone(), goster: [], sakla: [] }; };
  return ortakSayfa(X, {
    arka,
    K: SABIT, yon, cevre, yazilar, yonler, sabit: () => null, cevirVar: (is) => K.yonIsi(montaj.S) === is.id, git: { once(x) { if (K.yonIsi(montaj.S) === x.id) montaj.S.yon = 0; } },
    mini: () => { const is = montaj.oneri()?.is, q = V(...(is ? yeri(is) : [0, TILT.y, 0])); return { nokta: q, yazilar: [['ÖN', V(0, 330, 330)], ['SAĞ', V(430, -90, 60)], ['', q]] }; }, bittiOnce(r) { dunya.otur(r.is, montaj.S); }, bittiEk: (r) => (/ort$/.test(r.is.id) && r.is.el === 'tikla' ? { sure: 2400 } : /^(abas|ubas|bhaz|bsik|mdene|somsik|tm4sik)$/.test(r.is.id) ? { sure: 1200 } : {}), yaklasUzak: () => 240,
  });
}
const alyanBos = 'Şimdi bu alyanla sıkılacak bir vida yok.', horn = 'Horn, servo ortalandıktan sonra takılır. Önce sıradaki işi bitir.';
export const BOYUN = {
  kimlik: 'boyun', no: 9, ad: 'Boyun', cumle: 'Boynu tezgâhta kurar, traversin ortasına bağlar, üstüne mili, çatalı ve kafayı eğecek servoyu doğru sırayla takarsın.', anahtar: 'lale-montaj3d-boyun', durum, govdeCad: true,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: BoyunDunya, Etk: BoEtk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, sonraki: { kimlik: 'etek', ad: 'Etek' }, tiklanir: K.tiklanir, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.p > 0, zemin: (n) => n === 'tepsi', imlecYok: (n) => n === 'tepsi', mini: ['Biten robotta burası'], katmanlar: ['mini', 'plaka', 'takoz', 'teker'], kamera: { enUzak: 3200, enAlcak: -20 }, sahne: { tezgahY: -60, kur: tezgah },
  BOS: { m38p: 'Bu vida dönme servosunun. Önce servo yuvaya girsin.', rul: 'Rulmanın sırası gelmedi. Önce sıradaki işi bitir.', halka: 'Bu halka rulmanı bastırmak için. Şimdi ağızda bekleyen rulman yok.', gobek: 'Bu halka rulman bastırmak için. Şimdi ağızda bekleyen rulman yok.', ry: 'Rulman yuvasının sırası gelmedi. Önce sıradaki işi bitir.', m310: 'Bu vida rulman yuvasının. Önce yuva yerine otursun.', plk: 'Plaka en sona. Önce iki yuvayı birbirine bağla.', m620: 'Bu cıvata boynu traverse bağlar. Önce plaka alta gelsin.', alyan: alyanBos, fis: 'Fişin sırası gelmedi. Önce sıradaki işi bitir.', phorn: horn, thorn: horn, ph1: 'Bu vida hornu tutar. Şimdi milde vidasız horn yok.', mil: 'Milin sırası gelmedi. Önce sıradaki işi bitir.', m38: 'Bu vida mili horna bağlar. Önce mil yerine insin.', sap: 'Saplamalar milin üstüne vidalanır. Önce mili bağla ve dene.', adp: 'Adaptör saplamalardan geçer. Önce saplamaları vidala.', cat: 'Çatal milin üstüne gelir. Önce mil yerine insin.', somp: 'Bu somunlar çatalı sıkar. Önce çatal yerine otursun.', lokma: 'Lokmayla sıkılacak somun yok. Önce dördünü elle tak.', tilt: 'Eğme servosu çatala takılır. Önce çatal yerine otursun.', m416: 'Bu cıvata eğme servosunun. Önce servo çatala girsin.', boyun: 'Boyun hazır. Önce sıradaki işi bitir.' },
};
