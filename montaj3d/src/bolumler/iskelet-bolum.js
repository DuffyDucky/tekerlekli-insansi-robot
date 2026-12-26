// 1. bölümün tanımı ve sayfaya özel yanı: bakışlar, canlı ölçü yazıları, kabarcık büyüteci, bütün direği gösteren köşe görünümü. Kurallar iskelet.js, dünya iskelet-dunya.js, ortak sayfa ortak-sayfa.js.
import { V } from '../yardim.js';
import * as K from './iskelet.js';
import { OrtakEtk } from './ortak-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { IskeletDunya, tezgah } from './iskelet-dunya.js';
import { TABAN, UST, DIREK_UST, ARA_Z, RAY_X, BASTA, ARALAR, TRAVERS, IC_X, kosegenler } from './iskelet-olcu.js';

const durum = { S: null }, H = K.HESAP, YM = TABAN + 20, sayi = K.sayi;
const SABIT = { bitis: { konum: [700, 1050, 3050], bak: [-300, 600, 0] } };
/** Kabarcık büyüteci: tüp, iki çizgi, kabarcık. k: −1…1 (0 ortada) */
function kabarcik(a, x, y, k) {
  const c = a.c, B = 62, E = 15; c.save(); c.translate(x, y); c.beginPath(); c.roundRect(-B - 9, -E - 9, 2 * B + 18, 2 * E + 18, 12); c.fillStyle = 'rgba(38,42,46,.94)'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); c.beginPath(); c.roundRect(-B, -E, 2 * B, 2 * E, E); c.fillStyle = '#c9e64a'; c.fill();
  const iyi = Math.abs(k) < 0.12; c.beginPath(); c.ellipse(Math.max(-1, Math.min(1, k)) * (B - 22), 0, 17, E - 3.5, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.88)'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(60,80,10,.7)'; c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 21, -E); c.lineTo(s * 21, E); c.lineWidth = 2.6; c.strokeStyle = iyi ? '#0b7a3d' : '#1c2024'; c.stroke(); } c.restore();
}
const ust = [0, 1, 0.42];
/** İşin bakış yönü ve en az uzaklığı. Sıkılan vidanın başı hep bize bakar (sinama/dunya-bolum.mjs denetler) */
export const yon = (is, S) => {
  const id = is.id, a = id.split(':')[0], sol = id.startsWith('sok-kose') && +id.split(':')[1] > 3;
  if (id === 'kesit') return [[0.25, 0.75, 1], 520]; if (id === 'somun-dene') return [[0.15, 0.75, 1], 330]; if (a === 'olc') return [[0, 1, 0.62], 620]; if (id === 'ayir') return [[0.1, 0.9, 0.7], 900]; if (id === 'svida-ilk') return [[0.1, 0.75, 0.75], 330]; if (id === 'svida-kalan') return [[0, 1, 0.5], 420];
  if (a === 'kose') return S.kose.some(Boolean) ? [[0, 1, 0.5], 760] : [[-0.45, 0.8, 1], 560]; if (a === 'sok-kose') return [[sol ? 0.3 : -0.3, 0.9, 0.7], 520]; if (/ray:/.test(id)) return [[0, 1, 0.55], 760]; if (id === 'orta-it') return [[0, 1, 0.3], 720]; if (id === 'duz') return [[0.12, 0.6, 1], 620]; if (id === 'hafif' || id === 'sik-kalan') return [[0, 0.9, 0.6], 820]; if (id === 'sik-ilk') return [[-0.2, 0.75, 0.9], 400]; if (a === 'capraz' || id === 'son-capraz' || id === 'kare-it') return [ust, 960];
  if (id === 'direk-koy') return [[0.45, 0.62, 1], 1100]; if (id === 'dhazir') return [[0.25, 0.75, 1], 360]; if (a === 'dkose') return [[0.12, 0.8, 1], 440]; if (id === 'dolc' || id === 'dorta-it') return [[0.05, 0.75, 1], 480]; if (id === 'cek') return [[0.1, 0.7, 1], 420]; if (a === 'tera') return [[0.55, 0.42, 1], 720]; if (id === 'dik-it') return [[0.2, 0.25, 1], 820]; if (/^d(sik|hafif)-ilk$/.test(id)) return [[0.35, 0.75, 1], 360]; if (/^d(sik|hafif)-kalan$/.test(id)) return [[0.05, 0.85, 1], 400];
  if (id === 'thazir') return [[0.35, 0.7, 1], 420]; if (a === 'tkhafif') return [id === 'tkhafif:0' ? [0.7, 0.2, 1] : [-1.5, 0.2, 1], 420]; if (id === 'tcek') return [[0.2, 0.35, 1], 640]; if (a === 'tkose' || id === 'travers-koy') return [[0.25, 0.42, 1], 640]; if (id === 'travers-it') return [[0, 0.35, 1], 560]; if (id === 'terazi') return [[0.2, 0.45, 1], 600]; if (id === 'tsik') return [[-0.3, -0.16, 1], 460]; if (id === 'salla') return [[0.45, 0.5, 1], 1000]; if (id === 'bant') return [[0.2, 0.7, 1], 620]; return [ust, 700];
};
function sayfa(X) {
  const { dunya, montaj, kamera, arayuz, H: H_ } = X;
  const cevre = (is) => {
    const id = is.id, a = id.split(':')[0]; if (id === 'kesit') return [V(-150, YM, 245), V(40, YM, 245)]; if (a === 'olc') return [V(-86, YM, 372)]; if (id === 'somun-dene') return [V(-150, YM, 250), V(40, YM, 250)]; if (a === 'kose' && !montaj.S.kose.some(Boolean)) return [V(RAY_X, YM, 270), V(RAY_X, YM, 120)]; if (id === 'direk-koy') return [V(-135, UST, 230), V(135, UST, 230), V(0, UST, -230), V(0, UST + 300, 0)]; if (id === 'sik-ilk') return [V(30, UST, 0), V(120, UST, 120)]; if (id === 'svida-ilk') return [dunya.n.gizli0.p.clone(), dunya.n.gizli1.p.clone()]; if (a === 'kose' || /^ray:|^(orta|kare)-it/.test(id)) return [V(140, YM, 250), V(-140, YM, -250), V(140, YM, -250), V(-140, YM, 250)];
    if (a === 'capraz' || id === 'son-capraz') return [V(150, YM, 260), V(-150, YM, -260), V(150, YM, -260), V(-150, YM, 260)]; if (id === 'duz') return [V(-120, UST + 40, 0), V(120, UST + 40, 0), V(-135, YM, 60), V(135, YM, 60)]; if (id === 'dhazir') return [dunya.hedefNokta('gh', 'm6'), dunya.tut('m6').clone(), dunya.tut('m6y').clone()]; if (id === 'dolc' || id === 'dorta-it') return [V(-110, UST, 20), V(150, UST, 30), V(0, UST + 110, 0)]; if (/^(dkose|dhafif|cek)/.test(a)) return [V(-75, UST, 10), V(75, UST, 10), V(0, UST + 90, 0), V(0, UST - 25, 30)]; if (a === 'tera' || id === 'dik-it') return [V(0, UST + 420, 0), V(-120, UST, 0), V(130, UST, 0)];
    if (a === 'tkhafif') return [V(id === 'tkhafif:0' ? 100 : -100, DIREK_UST, 0), V(0, DIREK_UST - 80, 0)]; if (/^(tkose|travers|terazi|tcek)/.test(a)) return [V(-120, DIREK_UST + 45, 0), V(120, DIREK_UST + 45, 0), V(0, DIREK_UST - 80, 0)]; if (id === 'tsik') return [V(-90, DIREK_UST, 0), V(90, DIREK_UST, 0), V(0, DIREK_UST - 70, 0)]; if (id === 'salla') return [V(-110, UST, 60), V(110, UST, 60), V(0, 640, 0)]; return [];
  };
  /** Ara rayın önündeki ve arkasındaki boşluk, iki köşegen, kabarcık, traversin taşması: hepsi itilirken canlı */
  function yazilar({ ekle, E, is, l, serbest, YESIL }) {
    const S = montaj.S, id = is.id, iyi = (t) => (t ? 'iyi' : 'olcu');
    if (is.asama === 0 && S.denendi && !S.ayri) for (const r of [...ARALAR, 'travers']) if (S.olc[r]) { const o = dunya.n[r]; ekle(`${r === 'travers' ? TRAVERS : 190} mm`, V(o.p.x + 70, o.p.y + 22, o.p.z), r === 'travers' ? 'iyi' : 'yok'); }
    if (id === 'orta-it' && (serbest || l)) { const k = dunya.kOrta, z = ARA_Z.orta + k, g = [[ARA_Z.on - 20, z + 20], [z - 20, ARA_Z.arka + 20]]; for (const [a, b] of g) { arayuz.olcu(E(V(-60, UST, a)), E(V(-60, UST, b)), '#fff'); ekle(`${sayi(Math.round(a - b))} mm`, V(-60, UST, (a + b) / 2), iyi(Math.abs(k) <= is.pay), 44); } }
    if (id === 'dorta-it' && (serbest || l)) { const k = dunya.kDip, y = UST + 1; for (const s of [-1, 1]) { arayuz.olcu(E(V(s * IC_X, y, 24)), E(V(s * 20 + k, y, 24)), '#fff'); ekle(`${sayi(Math.round(H.direkYan - s * k))} mm`, V(s * 62 + k / 2, y, 34), iyi(Math.abs(k) <= is.pay), 0, 26); } }
    if (id === 'kare-it' && (serbest || l)) { const k = dunya.kKare, [a, b] = kosegenler(k), t = Math.abs(k) <= is.pay; arayuz.cizgi(E(V(135, UST, -250)), E(V(-135, UST, 250 + k)), t ? YESIL : '#fff'); arayuz.cizgi(E(V(135, UST, 250)), E(V(-135, UST, -250 + k)), t ? YESIL : '#4db4ff'); ekle(`${sayi(Math.round(a * 10) / 10)} mm`, V(75, UST, -140), iyi(t)); ekle(`${sayi(Math.round(b * 10) / 10)} mm`, V(75, UST, 140), iyi(t)); }
    if (/^(tera:0|dik-it)$/.test(id) && S.gk[0] && (S.tera[0] || l?.faz === 'dokun')) { const q = E(dunya.n.terazi.p); kabarcik(arayuz, Math.min(q.x + 190, innerWidth - 330), q.y - 60, -dunya.kDirek / BASTA.direk); }
    if ((id === 'tera:1' || id === 'terazi') && l?.faz === 'dokun') { const q = E(dunya.n.terazi.p); kabarcik(arayuz, q.x + 170, q.y - 70, 0); }
    if (id === 'dik-it' && (serbest || l)) { const k = Math.abs(dunya.kDirek); ekle(k <= is.pay ? 'dik' : `tepe ${sayi(Math.round(k))} mm kaçık`, dunya.tut('direk'), iyi(k <= is.pay), 0, 66); }
    if (id === 'travers-it' && (serbest || l)) { const k = dunya.kTrv, y = DIREK_UST + 40; for (const s of [-1, 1]) { arayuz.olcu(E(V(s * 20, y, 20)), E(V(s * TRAVERS / 2 + k, y, 20)), '#fff'); ekle(`${sayi(Math.round(H.traversYan + s * k))} mm`, V(s * 60 + k / 2, y, 20), iyi(Math.abs(k) <= is.pay), 0, -20); } }
    if (/^(tkose|travers|terazi)/.test(id) && serbest) ekle('direğin tepesi', V(0, DIREK_UST - 60, 20), 'kucuk');
    if (id === 'direk-koy' && (serbest || l)) for (const [r, s] of [['on', 'ön'], ['orta', 'orta'], ['arka', 'arka']]) ekle(s, V(-60, UST, ARA_Z[r]), 'yok');
  }
  /** Sahnede sabit yön yazıları: çerçevenin dört dışı, direğin iki yanı. İlk köşede yalnız bakılan uç */
  function yonler(is, S) {
    const id = is.id, a = id.split(':')[0]; if (is.asama === 1 && a.startsWith('svida')) return []; if (is.asama === 1 && !S.kose.some(Boolean)) return [['ÖN UÇ', V(RAY_X + 78, YM, 262)]];
    if (is.asama >= 1 && is.asama <= 3 && !/^sik-ilk|^duz/.test(id)) { const sol = S.usol ? -RAY_X : -330; return [['ÖN', V(30, YM, 284)], ['ARKA', V(30, YM, -288)], ['SAĞ', V(RAY_X + 62, YM, 120)], ['SOL', V(sol - 62, YM, 120)]]; }
    if (id === 'direk-koy') return [['ÖN', V(75, YM, 286)], ['ARKA', V(75, YM, -288)]]; if (/^(dkose|dolc|dorta)/.test(a)) return [['SAĞ', V(150, UST, 62)], ['SOL', V(-150, UST, 62)]]; if (/^(tkose|tkhafif)$/.test(a)) return [['SAĞ', V(105, DIREK_UST + 24, 0)], ['SOL', V(-105, DIREK_UST + 24, 0)]]; return [];
  }
  const NOKTA = (S, a) => (a === 5 ? V(0, DIREK_UST, 0) : a === 4 ? V(0, 180, 0) : V(60, YM, 0));
  return ortakSayfa(X, {
    K: SABIT, yon, cevre, yazilar, yonler, sabit: () => null, mini: (D, S) => { const n = NOKTA(S, montaj.asama()), y = kamera.kam.position.clone().sub(kamera.bak); void y; return { nokta: n, yazilar: [['ÖN', V(0, 330, 330)], ['SAĞ', V(430, -90, 60)], ['', n]] }; },
    buldu(l, et, E) { const s = E(l.orta), R = 118; et.push({ yazi: 'kanal: ağzı dar', x: s.x + R + 40, y: s.y - 54, sinif: 'iyi' }, { yazi: 'içi geniş', x: s.x - R - 20, y: s.y + 40, sinif: 'iyi' }); },
    /** Bütün direk köşede: eğikliği ve düştüğü yeri yakın bakış göstermez */
    arka() { const o = montaj.oneri()?.is; if (!o || H_.tuzak || o.id !== 'dik-it') return null; return { bas: 'Bütün iskelet', yazi: 'tepeye bak', konum: V(500, 900, 2300), bak: V(0, 640, 0), uzak: 5200, goster: [], sakla: [] }; },
    tuzak(r, h, nesne) { const e = r.engel; X.not_('Uçtaki gizli köşeleri önce taktın, ortadakine yol kalmadı.'); X.H.tuzak = { ...e, nesne }; const c = dunya.n[e.carpan].p; void h; return { konum: [c.x * 0.35, c.y + 330, c.z + e.uc * 330], bak: [c.x, c.y, c.z] }; },
    tuzakCiz({ E, et }) { const q = E(dunya.n[X.H.tuzak.carpan].p), p = E(dunya.hayalet.children[0].position); et.push({ yazi: 'yolu kapatan köşe', x: q.x, y: q.y + 58, sinif: 'kotu' }, { yazi: 'geçemiyor', x: p.x, y: p.y - 58, sinif: 'kucuk' }); },
    bittiEk: (r) => (r.is.id === 'tera:0' ? { sure: 1900 } : {}), yaklasYok: (l) => l.is.tip === 'kilit' && l.is.id !== 'somun-dene' && l.oto,
  });
}
export const ISKELET = {
  kimlik: 'iskelet', no: 1, ad: 'İskelet', cumle: 'Profilleri gizli köşelerle birleştirir, çerçeveyi kareye alır, direği ve omuz traversini dikersin.', anahtar: 'lale-montaj3d-iskelet', durum,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: IskeletDunya, Etk: OrtakEtk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, geriCek: K.geriCek, sirasiz: K.sirasiz, asamali: true, sonraki: { kimlik: 'alt-plaka', ad: 'Alt plaka' }, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n, durum.S), cumleAdi: (n) => K.cumleAdi(n, durum.S), yarim: (S) => S.kesit, zemin: (n) => n === 'usag', imlecYok: (n) => n === 'usag', mini: ['Biten robotta burası'], katmanlar: ['mini'], kamera: { enUzak: 4200, enAlcak: TABAN + 25 }, sahne: { tezgahY: TABAN, kur: tezgah },
  BOS: { gizli: 'Sol ray takılı, köşe artık giremez.', tsomun: 'Somun tek başına kanala girmez, dik kanalda kayar. Cıvatanın ucunda, köşeyle birlikte girecek.', metre: 'Şimdi ölçecek bir şey yok.', alyan4: 'Set vidaları köşelerle birlikte raya girince sıkılır.', alyan5: 'M6 cıvatalar daha takılmadı.', gkose: 'Geniş köşenin yaslanacağı direk daha yok.', m6: 'Bu cıvata geniş köşenin. Sırası gelince köşeye takılacak.', m6y: 'Bu cıvata geniş köşenin. Sırası gelince köşeye takılacak.', terazi: 'Şimdi teraziyle bakılacak bir yer yok.', bant: 'Bandı en son yapıştıracağız.', travers: 'Travers direğin tepesine gider. Önce direk bitsin.', direk: 'Ara raylar daha takılmadı.' },
};
