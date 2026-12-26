// 5. bölümün tanımı ve sayfaya özel yanı: kartı, aküyü, braketi çevirme, yön yazıları, bakışlar. Kurallar alt-kat.js, dünya alt-kat-dunya.js, ortak sayfa ortak-sayfa.js.
import { V } from '../yardim.js';
import * as K from './alt-kat.js';
import { OrtakEtk } from './ortak-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { AltKatDunya, tezgah } from './alt-kat-dunya.js';
import { KART, AKU, KAYIS, PLAKA, KBURCLAR, KBURC, BRAKETLER, ETEK, RAY_UST, yanS } from './alt-kat-olcu.js';
import { nesneOf } from '../makine.js';
import { cal } from '../ses.js';

const durum = { S: null }, SABIT = { bitis: { konum: [560, 640, 700], bak: [0, 70, -290] } };
/** İşin parçasının adı ve aynı duruşu paylaşan öbür parçalar (üç güç kartı) */
const parcasi = (y) => (/^kart:(sag|sol)$/.test(y) ? 'bts' : y.startsWith('kart:') ? 'xl' : y === 'aku' ? 'aku' : 'braket');
class AltKatEtk extends OrtakEtk {
  /** Halkanın yakınına bırakılan parçanın sırası değilse "az kaldı" yerine nedeni söylenir */
  yakinSoz(l) { const r = this.montaj.kontrol(l.nesne, l.h); return r.sonuc === 'ret' && nesneOf(this.oneri().is, this.S) !== l.nesne ? r.soz : null; }
  yonIs() { const o = this.oneri()?.is.id, y = K.yonIsi(this.S); return o === y ? y : null; }
  uyar(n) { const y = this.yonIs(); return !!y && n.split(':')[0] === parcasi(y); }
  cevrilir(l) { return this.uyar(l.nesne); }
  cevrilmeli() { return !!this.yonIs() && this.S.yon !== 0; }
  cevir(yon = 1) {
    const l = this.el, y = this.yonIs(); if (l && l.faz === 'cevir') return this.adimla(yon, l); if (!y || (l && !this.uyar(l.nesne))) return;
    this.montaj.cevir(yon); cal('kucukKlik'); if (l) { l.red = null; const h = l.h || this.oneri().is.hedef, d = this.dunya.yaklas(l.nesne, h, 0); l.q0 = l.h && d ? d.q : this.dunya.hedefDurus(l.id, this.S).q; } else this.dunya.kur(this.S); this.arayuz.mesajKapat(); if (!l) this.arayuz.mesaj('Çevrildi. Yerine götür: olmazsa neden olmadığını görürsün.', 'notr', 3600);
  }
}
/** İşin bakış yönü ve en az uzaklığı. Vidaların hepsi yukarı bakar: bakış hep yukarıdan */
export const yon = (is) => {
  const [a, k] = is.id.split(':'); switch (a) {
    case 'takoz': return [[1, 0.75, 0.75], 620]; case 'uzat': return [[-0.1, 1, 0.5], 420]; case 'kart': return [[0, 1, 0.75], 460]; case 'vida0': case 'vida': case 'sik': return [[k === 'C' || k === 'sag' ? 0.1 : -0.1, 0.85, 0.75], 320];
    case 'kayis-ek': return [[0, 1, 0.8], 430]; case 'kayis-gec': return [[0, 1, 0.38], 520]; case 'aku': return [[0.9, 0.9, 0.25], 760]; case 'bagla': return [[-0.35, 1, 0.65], 560]; case 'aku-cek': return [[-0.45, 1, 0.7], 600];
    case 'br-hazir': return [[0.1, 1, 0.8], 330]; case 'br': return [[k === '1' ? -0.2 : 0.4, 1, 0.8], 640]; case 'br-sik': return [[0.6, 1, 0.7], 420]; case 'br-siktop': return [[0, 1, 0.6], 620];
    case 'sap': case 'somun': return [[0, 0.75, 1], 300]; case 'burc': return k === '0' ? [[0.5, 1, 0.8], 560] : [[0.12, 0.6, 1], 700]; case 'burc-bak': return [[0.5, 0.8, 0.8], 460];
  } return [[0.4, 0.8, 0.9], 900];
};
function sayfa(X) {
  const { dunya, montaj } = X, c = (x, y, z) => dunya.cad(x, y, z), KUTUP = [1, -1].map((s) => V(s * AKU.kutup[0], AKU.kutup[1] - AKU.y[0], 92)), dunyaUc = (id, x) => { const o = dunya.n[id], d = o.h || o; return V(x, 0, 0).applyQuaternion(d.q).add(d.p); };
  const cevre = (is) => {
    const [a, k] = is.id.split(':'); if (a === 'kart') { const q = KART[k]; const o = !dunya.elde && dunya.n['kt_' + k], p = o && (o.h || o).p; return [c(q.x - 34, q.alt, q.z), c(q.x + 34, q.alt, q.z), c(q.x, q.alt, q.z + 34), ...(p ? [V(p.x - 40, 0, p.z + 44), V(p.x + 40, 0, p.z + 44)] : [])]; } if (KART[k]) { const q = KART[k]; return [c(q.x - 34, q.alt, q.z), c(q.x + 34, q.alt, q.z)]; }
    if (a === 'takoz') return [c(dunya.lastikX + 30, 0, -120), c(dunya.lastikX, 126, -185)]; if (a === 'kayis-gec') return [c(-KAYIS.x, PLAKA.ust, -140), c(KAYIS.x, PLAKA.ust, -140), c(-KAYIS.x, PLAKA.ust, -70)]; if (a === 'aku' && dunya.elde !== 'aku') { const o = dunya.n.aku; return [...KUTUP.map((q) => q.clone().applyQuaternion(o.h?.q || o.q).add(o.h?.p || o.p)), c(-AKU.x, 95, AKU.z[1]), c(AKU.x, 95, AKU.z[1]), c(0, 172, AKU.z[0])]; } if (a === 'aku' || a === 'bagla' || a === 'aku-cek') return [c(-AKU.x, 95, AKU.z[1]), c(AKU.x, 95, AKU.z[1]), c(0, 172, AKU.z[0])]; if (a === 'br' && k === 'kalan') return BRAKETLER.map((b) => c(yanS(b.yan) * ETEK.x[1], RAY_UST, b.z)); if (a === 'br') return [...[-10, 137].map((x) => dunyaUc('eb_' + (k === '1' ? 1 : 0), x)), c((k === '1' ? -1 : 1) * ETEK.x[1], RAY_UST, 0)]; if (is.id === 'burc:kalan') return KBURCLAR.map((b) => c(yanS(b.yan) * KBURC.x, RAY_UST + 40, b.z)); return [];
  };
  function yazilar({ ekle, is, S, E, arayuz, MAVI, serbest }) {
    const [a, k] = is.id.split(':'); if (a === 'kart' && KART[k].tur === 'bts' && !dunya.elde) { const o = dunya.n[dunya.somut('bts')]; ekle('yeşil klemens', V(0, 12, 21).applyQuaternion(o.q).add(o.p), 'kucuk', 0, montaj.S.yon === 2 ? -24 : 30); } if (a === 'kart' && KART[k].tur === 'xl' && !dunya.elde) { const o = dunya.n['kt_' + k]; for (const [y, s] of [['IN', -1], ['OUT', 1]]) ekle(y, V(s * 44, 8, 0).applyQuaternion(o.q).add(o.p), 'kucuk'); } if (is.id === 'kayis-gec') { const g = c(KAYIS.x, PLAKA.ust, KAYIS.z[1]), p = c(-KAYIS.x, PLAKA.ust, KAYIS.z[1]), q = E(p); if (serbest) arayuz.halka(q.x, q.y, 12, MAVI, undefined, 0.8); ekle('buradan sok', g, 'kucuk', 12, 36); ekle('buradan çıkar', p, 'kucuk', -12, 36); } if (a === 'aku' && !dunya.elde) { const o = dunya.n.aku; ekle('kutuplar', V(0, 55, 95).applyQuaternion(o.q).add(o.p), 'kucuk'); } void S;
  }
  /** Robotun yanları: sahnede sabit yazar */
  const yonler = (is) => { const y = is.id.split(':')[0]; return ['kayis-ek', 'br-hazir', 'sap', 'somun'].includes(y) ? [] : [['ÖN', c(0, 96, 285)], ['SAĞ', c(178, 96, 40)], ['SOL', c(-178, 96, 40)], ['ARKA', c(0, 96, -290)]]; };
  const yeri = (is) => { const [a, k] = is.id.split(':'); return KART[k] ? [KART[k].x, 110, KART[k].z] : a === 'uzat' ? [0, 110, 165] : a === 'takoz' ? [190, 30, -120] : /^(kayis|aku|bagla)/.test(a) ? [0, 140, -120] : a.startsWith('br') ? [yanS(k === '1' ? 'sol' : 'sag') * 200, 130, 0] : [115, 150, 230]; };
  return ortakSayfa(X, {
    K: SABIT, yon, adYer: (is, gen) => (is.id.startsWith('kart:') ? [[0, -gen - 22]] : []) /* adı komşu kartın üstüne yazılmasın */, cevre, yazilar, yonler, sabit: () => null, cevirVar: (is) => K.yonIsi(montaj.S) === is.id && (montaj.S.yon !== 0 || /^(kart:sag|br:0|aku)$/.test(is.id)),
    git: { once(x) { if (K.yonIsi(montaj.S) === x.id) montaj.S.yon = 0; } }, mini: (_, S) => { const is = montaj.oneri()?.is, p = V(...(is ? yeri(is) : [0, 110, 0])); void S; return { nokta: p, yazilar: [['ÖN', V(0, 330, 330)], ['SAĞ', V(430, -90, 60)], ['', p]] }; },
    bittiOnce(r) { dunya.otur(r.is, montaj.S); }, bittiEk: (r) => (r.is.el === 'cek' ? { sure: 900 } : r.is.id === 'takoz' ? { sure: 900 } : {}), yaklasYok: () => false, yaklasUzak: () => 260,
  });
}
export const ALT_KAT = {
  kimlik: 'alt-kat', no: 5, ad: 'Alt kat', cumle: 'Robot ayakta. Beş kartı, aküyü ve kayışlarını, altı etek braketini, üst katı taşıyacak sekiz burcu yerine takarsın. Kablo bağlamazsın.', anahtar: 'lale-montaj3d-alt-kat', durum,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: AltKatDunya, Etk: AltKatEtk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, tiklanir: K.tiklanir, sonraki: { kimlik: 'guc-kati', ad: 'Güç katı' }, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.takoz, zemin: () => false, imlecYok: () => false, mini: ['Biten robotta burası'], katmanlar: ['mini', 'plaka', 'takoz', 'teker'], kamera: { enUzak: 3200, enAlcak: -20 }, sahne: { tezgahY: -60, kur: tezgah },
  BOS: { uzat: 'Önce robot sabitlensin: takoz koy.', bts: 'Önce robot sabitlensin: takoz koy.', xl: 'Önce robot sabitlensin: takoz koy.', m36: 'Bu vida kart bağlar. Şimdi vidasız duran kart yok.', m38: 'Bu uzun vida akü takozundan arttı. Burada yeri yok.', alyan: 'Şimdi bu alyanla sıkılacak bir vida yok.', braket: 'Şimdi braket bekleyen bir yer yok. Önce sıradaki işi bitir.', somun5: 'Pul ve somun, burçtaki set vidanın ucuna gelir. Önce set vida.' },
};
