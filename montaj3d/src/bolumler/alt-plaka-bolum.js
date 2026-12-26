// 2. bölümün tanımı ve sayfaya özel yanı: plakayı döndürme ve çevirme, deliğe tıklama, kart çerçeveleri, bakışlar. Kurallar alt-plaka.js, dünya alt-plaka-dunya.js, ortak sayfa ortak-sayfa.js.
import * as THREE from 'three';
import { V } from '../yardim.js';
import * as K from './alt-plaka.js';
import { OrtakEtk } from './ortak-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { PlakaDunya, tezgah } from './alt-plaka-dunya.js';
import { KARTLAR, BURCLAR, M6LAR, PLAKA, RAY_DIS, KACIK, YONLER } from './alt-plaka-olcu.js';
import { nesneOf } from '../makine.js';
import { cal } from '../ses.js';

const durum = { S: null }, SABIT = { bitis: { konum: [-250, 760, 1750], bak: [270, 170, -260] } }, plaka = new THREE.Plane(), q3 = V(0, 0, 0);
const delikIsi = (is) => /^burc:[1-9]/.test(is?.id || '');
class PlakaEtk extends OrtakEtk {
  cevrilir(l) { return l.nesne === 'plaka' && this.S.yatik && !this.S.plaka; }
  cevrilmeli() { return this.oneri()?.is.id === 'plaka-tak' && this.S.yon !== 0; }
  cevir(yon = 1) {
    const l = this.el; if (l && l.faz === 'cevir') return this.adimla(yon, l); if (!this.S.yatik || this.S.plaka || this.oneri()?.is.id !== 'plaka-tak' || (l && l.nesne !== 'plaka')) return;
    this.montaj.cevir(yon); cal('kucukKlik'); if (l) { l.red = null; l.q0 = this.dunya.sehpaYon(this.S.yon).q; } else this.dunya.kur(this.S); this.arayuz.mesajKapat(); if (!l) { const [, y, z] = YONLER[this.S.yon]; this.arayuz.mesaj(`Çevrildi: burçlar ${y < 0 ? 'bize bakıyor' : 'arkada'}, “ÖN” ${z > 0 ? 'solda' : 'sağda'}. Doğruysa raylara götür, değilse yine çevir.`, 'notr', 4200); }   // hangisinin doğru olduğunu söylemez
  }
  tersSoz(l) { return l.is.tip === 'plaka' ? 'Öbür yöne çeviriyorsun. Ok yönünde çevir.' : super.tersSoz(l); }
  cevirPoz(l, dt) { if (l.is.tip !== 'plaka') return super.cevirPoz(l, dt); l.gir = 1; this.dunya.koy('plaka', this.dunya.sehpa(l.k)); }
  /** İmlecin altındaki delik: delikten ışın geçtiği için plakanın yüzüyle kesişimden bulunur */
  delikAlti() { const D = this.dunya, f = D.pl, r = this.isin(); plaka.setFromNormalAndCoplanarPoint(V(0, 1, 0).applyQuaternion(f.q), f.p); if (!r.ray.intersectPlane(plaka, q3)) return null; const p = q3.clone().sub(f.p).applyQuaternion(f.q.clone().invert()); let en = 1e9, b = null; for (const d of K.DELIK.liste) { const u = d.h > d.w ? Math.max(0, Math.hypot(p.x - d.x, Math.max(0, Math.abs(p.z - d.z) - d.h / 2)) - 3) : Math.max(0, Math.hypot(p.x - d.x, p.z - d.z) - d.w / 2); if (u < en) { en = u; b = d; } } return en < 6 ? 'delik:' + b.no : null; }
  dunyaNesnesi() { const h = super.dunyaNesnesi(); return (!h || h === 'plaka') && !this.S.plaka && !this.S.yatik ? this.delikAlti() || h : h; }
  bulAday() { const n = super.bulAday(); if (!delikIsi(this.oneri()?.is)) return n?.startsWith('delik:') ? 'plaka' : n; const h = this.dunyaNesnesi(); return h && h !== 'plaka' ? h : n?.startsWith('delik:') ? n : n; }
}
const on = [0.06, 0.3, 1], ark = [-0.12, 0.34, -1], yat = [-0.1, 0.22, 1];
/** İşin bakış yönü ve en az uzaklığı. Sıkılan vidanın başı hep bize bakar (sinama/dunya-bolum.mjs denetler) */
export const yon = (is) => {
  const id = is.id, a = id.split(':')[0]; if (id === 'dondur') return [on, 900]; if (id === 'on-yaz') return [on, 760]; if (id === 'burc:0') return [on, 440]; if (id === 'bvida' || a === 'tv') return [ark, 260]; if (id === 'tvsik') return [ark, 420]; if (a === 'burc') return [on, 760]; if (id === 'takoz') return [on, 560]; if (id === 'hazir') return [ark, 420];
  if (id === 'yatir') return [[-0.5, 0.42, 1], 2100]; if (id === 'somun-ilk') return [yat, 420]; if (a === 'ray') return [yat, 760]; if (id === 'plaka-tak') return [[0.02, 0.3, 1], 1050]; if (id === 'denk') return [[-0.12, 0.06, 1], 330]; if (a === 'civ' || id === 'kilit-ilk') return [yat, 480]; if (id === 'civ-kalan' || id === 'kilit-kalan') return [yat, 760]; if (id === 'sik-ilk') return [yat, 640]; if (id === 'sik-kalan') return [yat, 760]; if (a === 'kenar') return [[-0.25, 0.85, -0.8], 430]; return [yat, 900];
};
function sayfa(X) {
  const { dunya, montaj, arayuz } = X;
  const pk = (x, z) => dunya.yerel(dunya.pl, x, 0, z), f1 = (x, y, z) => dunya.yerel(dunya.F(1), x, y, z), cer = () => [f1(-170, 0, 245), f1(170, 0, 245), f1(170, 0, -245), f1(-170, 0, -245)];
  const cevre = (is) => {
    const id = is.id, a = id.split(':')[0]; if (id === 'dondur') return [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([x, z]) => pk(x * 170, z * 248)); if (id === 'on-yaz') return [pk(150, 245), pk(-150, 245), pk(150, -245)]; if (id === 'burc:0') return [pk(46, 144), pk(46, 186), pk(110, 200)];
    if (id === 'bvida') return [dunya.tut('m38').clone()]; if (delikIsi(is)) return [pk(-110, 235), pk(110, 235), pk(-110, 40), pk(110, 40)]; if (id === 'takoz') return [pk(-90, -29), pk(90, -29), pk(0, -150)]; if (id === 'tvsik') return [pk(-60, -29), pk(60, -29)]; if (id === 'yatir') return [V(300, 1180, -380), V(40, 0, -380), V(560, 0, -100), V(300, 195, -1150)];
    if (id === 'hazir') return [dunya.tut('m614').clone(), dunya.tut('m616').clone(), pk(50, 40)]; if (id === 'somun-ilk') return [f1(115, 0, -150), f1(115, 0, -30), f1(60, 0, 0)]; if (a === 'ray') return [...cer(), V(100, 0, 170)]; if (id === 'plaka-tak') return [...cer(), V(-540, 40, 0), V(-540, 370, 0)]; if (/^(civ|sik|kilit)-kalan$/.test(id)) return cer(); if (id === 'sik-ilk') return [f1(-60, 0, 230), f1(60, 0, 0)]; if (id === 'kilit-ilk') return [f1(60, 0, 0), f1(-60, 0, 0)]; if (a === 'civ') return [f1(115, 0, 150), f1(115, 0, 30), f1(60, 0, 90)]; if (id === 'salla') return cer(); if (a === 'kenar') return [190, -190].map((z) => f1(200, 0, z)); return [];
  };
  function kartlar({ E, ekle, is, YESIL }) { const S = montaj.S, sm = +is.id.split(':')[1], simdi = is.asama === 1 ? BURCLAR[sm || 0].kart : -1; KARTLAR.forEach((k, i) => { const l = dunya.kartKose(i).map(E), bitti = [0, 1, 2, 3].every((j) => S.burc[i * 4 + j] === 2); for (let j = 0; j < 4; j++) arayuz.cizgi(l[j], l[(j + 1) % 4], bitti ? YESIL : i === simdi ? '#fff' : 'rgba(255,255,255,.35)'); if (i === simdi) { const o = dunya.kartKose(i); ekle(k.ad, o[0].clone().add(o[2]).multiplyScalar(0.5), 'kucuk'); } }); }
  function yazilar(c) {
    const { E, ekle, is, l, serbest, t, TURUNCU, sayi } = c, S = montaj.S, id = is.id, a = id.split(':')[0];
    if (id === 'dondur') { const s = dunya.sehpa(1); for (const m of M6LAR) { const p = E(dunya.yerel(s, m.x, 0, m.z)); arayuz.halka(p.x, p.y, 10, '#fff'); } }
    if (id === 'on-yaz' && serbest) { ekle('dört ince yuva', pk(0, -110), 'kucuk'); }
    if (is.asama === 1 && id !== 'bvida') kartlar(c); if (delikIsi(is) && serbest) { const n = nesneOf(is, S), kt = BURCLAR[+id.split(':')[1]].kart; for (let j = 0; j < 4; j++) { const b = kt * 4 + j, d = K.burcDelik(b); if (S.burc[b] < 2 && 'delik:' + d !== n) { const p = E(dunya.delikYer(d)); arayuz.halka(p.x, p.y, 13, TURUNCU, undefined, 0.7); } } } void t;
    if (id === 'plaka-tak') { ekle('“ÖN” bandı', f1(0, 20, 262), 'kucuk'); ekle(S.yon % 3 ? 'burçlar bize bakıyor' : 'burçlar arkada', l?.nesne === 'plaka' ? dunya.yerel(dunya.pl, 0, 0, -120) : S0ust(), 'kucuk'); if (YONLER[S.yon][1] > 0) ekle('ÖN ucu', pk(0, 262), 'kucuk'); /* yazı bize bakıyorsa zaten okunuyor */ }
    if (id === 'denk') { const k = dunya.somunMm ?? KACIK.mm; ekle(k < 0.2 ? 'ortada' : `${sayi(Math.round(k * 10) / 10)} mm kaçık`, f1(115, 0, 90).add(V(0, 26, 0)), k < 0.2 ? 'iyi' : 'olcu'); }
    if (id === 'sik-ilk' && serbest) for (const [y, p] of [['orta', f1(50, 0, 0)], ['köşe', f1(115, 0, 235)]]) ekle(y, p.add(V(0, 34, 0)), 'kucuk');
    if (a === 'kenar' && serbest) { const s = id === 'kenar:0' ? 1 : -1; ekle('ray', f1(RAY_DIS, 20, s * 200), 'kucuk'); ekle('plakanın kenarı', f1(PLAKA.en / 2, 0, s * 72), 'kucuk'); }
  }
  /** Yatan iskeletin dört yanı: sahnede sabit yazar. Plakayı oturturken önü bant yazısı söyler */
  function yonler(is, S) {
    const id = is.id, a = id.split(':')[0]; if (!S.yatik || dunya.oynuyor || id === 'denk' || id === 'hazir') return []; if (a === 'kenar') return [['ÖN UÇ', f1(200, 0, 226)], ['ARKA UÇ', f1(200, 0, -226)]];
    return [...(id === 'plaka-tak' ? [] : [['ÖN', f1(0, 20, 290)]]), ['ARKA', f1(0, 20, -296)], ['SAĞ', f1(212, 20, -120)], ['SOL', f1(-196, 20, -120)]];
  }
  const S0ust = () => V(-300, 392, -36);
  return ortakSayfa(X, {
    K: SABIT, yon, cevre, yazilar, yonler, sabit: () => null, cevirVar: (is) => is.id === 'plaka-tak', hepGoster: (n, S) => n === 'alyan5' && S.civ[0] !== 'siki',
    herZaman({ l }) { const y = l?.faz === 'dokun' && l.nesne === 'kalem'; dunya.yaziyor = y || (dunya.yaziyor && !montaj.S.on && !!l); if (y) dunya.on.oynar.ciz(Math.min(1, l.dt / 0.85)); },
    /** Kaçık somun 3 mm: uzaktan seçilmez, büyüteç gerekir */
    arka() { const o = montaj.oneri()?.is; if (o?.id !== 'denk') return null; const p = f1(115, -3, 90); return { bas: 'Deliğin içi', yazi: 'somun ortada mı?', konum: p.clone().add(V(-6, 10, 62)), bak: p, goster: [], sakla: [] }; },
    git: { once(x) { if (x.id === 'plaka-tak') montaj.S.yon = 0; } }, mini: () => ({ nokta: V(0, 93, 0), yon: V(1.15, 0.28, 1.9), yazilar: [['ÖN', V(0, 330, 330)], ['SAĞ', V(430, -90, 60)], ['', V(0, 93, 0)]] }),
    bittiOnce(r) { if (r.is.id === 'civ-kalan') for (const m of M6LAR) dunya.koy('m6x' + m.no, dunya.hedefDurus('m6x' + m.no, montaj.S)); },
    bittiEk: (r) => (delikIsi(r.is) ? { sure: 170 } : r.is.id === 'dondur' ? { sure: 1700 } : r.is.id === 'denk' ? { sure: 1100 } : r.is.id === 'yatir' ? { sure: 900 } : {}), yaklasYok: (l) => l.is.tip === 'plaka',
  });
}
export const ALT_PLAKA = {
  kimlik: 'alt-plaka', no: 2, ad: 'Alt plaka', cumle: 'Plakanın önünü bulur, burçları ve akü takozunu takar, plakayı on dört cıvatayla iskelete bağlarsın.', anahtar: 'lale-montaj3d-alt-plaka', durum,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: PlakaDunya, Etk: PlakaEtk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, sonraki: { kimlik: 'arka-sag', ad: 'Arka sağ tahrik' }, tiklanir: K.tiklanir, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.don, zemin: () => false, imlecYok: () => false, mini: ['Biten robotta burası'], katmanlar: ['mini', 'plaka', 'takoz'], kamera: { enUzak: 4200, enAlcak: 25 }, sahne: { tezgahY: 0, kur: tezgah },
  BOS: { burc: 'Önce plakanın önü belli olsun.', takoz: 'Önce burçlar bitsin. Takoz onlardan sonra.', m36: 'Şimdi bu vidanın gireceği bir burç yok.', m38: 'Bu vida akü takozu için. Takoz daha yerinde değil.', alyan: 'Şimdi bu alyanla sıkılacak bir vida takılı değil.', tsomun: 'Bu somunlar uzun raylara girecek. Önce iskelet yatsın.', m: 'Bu cıvata plakayı raya bağlar. Sırası daha gelmedi.', metre: 'Ölçecek kenar daha yok. Önce plaka yerine gelsin.', kalem: 'Önce plakayı döndür, iki ucunu da gör.' },
};
