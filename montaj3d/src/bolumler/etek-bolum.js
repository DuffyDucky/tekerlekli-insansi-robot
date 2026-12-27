// 11. bölümün tanımı ve sayfaya özel yanı: bakışlar, numaralar, yazılar. Kurallar etek.js, dünya etek-dunya.js, bant kalıbı kabuk-*.js, ortak sayfa ortak-sayfa.js.
import { V } from '../yardim.js';
import * as K from './etek.js';
import { braketDeligi } from './kabuk-kalip.js';
import { yonEtk } from './yon-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { EtekDunya, tezgah } from './etek-dunya.js';
import { numaraCiz, kenarYaz, bantYeri, delikYeri, bantKose, alanaUzak } from './kabuk-dunya.js';
import { OS, TAKOZ, BRAKET } from './etek-olcu.js';

const durum = { S: null }, SABIT = { bitis: { konum: [980, 420, 180], bak: [160, 60, -290] } };
const Etk = class extends yonEtk(K, () => 'kabuk') {
  /** Vida ve alyan tepsinin üstünde, bant ve takoz tezgâhta gezer */
  enAlt(n) { return /^(kabuk|takoz)/.test(n || '') ? -56 : n ? 4 : -40; }
  get BOS() { return K.bos(this.S); }
  cevirSoz(n) { return K.durusSoz(this.S.yon, n); }
  /** Doğru yan nokta değil alan: bant saydam yerin neresine bırakılırsa bırakılsın "sağ yandan" sayılır */
  uzaklik(h, l, m) { const u = super.uzaklik(h, l, m); if (h !== 'yol:os:it') return u; const a = alanaUzak(bantKose(OS, bantYeri(OS, this.dunya.F)).map((p) => this.ekran(p)), m); return a ? Math.min(u, a + 40) : 0; }
  /** Bant tutulduğu yerden imlecin altında kalır, hiçbir halkaya çekilmez */
  tasiKoy(l, w, dt) {
    if (!l.nesne.startsWith('kabuk:')) return false; const D = this.dunya, c = D.n[l.id], q = D.hedefDurus(l.id, this.S).q, p = w.clone().sub(D.tutYerel(l.id).applyQuaternion(q)), f = 1 - Math.exp(-dt * 26); p.y = Math.max(p.y, D.zeminY + (OS.bb[4] - OS.bb[1]) / 2); D.koy(l.id, { p: c.p.clone().lerp(p, f), q: c.q.clone().slerp(q, f) }); return true;
  }
  /** Yüz bulundu: bant saydam yerle aynı duruşa gelir (iç yüzde yarım tur dönmüşü) */
  faz_incele(l, dt) { const q = l.buldu && l.q.clone(); super.faz_incele(l, dt); if (q) l.q.copy(q).slerp(this.dunya.inceleSon(l.is.bak), Math.min(1, dt * 5)); }
};
/** İşin bakış yönü ve en az uzaklığı: hep robotun sağından, biraz önden */
export const yon = (is) => ({ brk: [[1, 0.6, 0.75], 520], som: [[1, 0.55, 0.8], 430], dis: [[1, 0.45, 0.5], 1150], ic: [[1, 0.45, 0.5], 1150], tak: [[1, 0.42, 0.7], 700], 'it:os': [[1, 0.42, 0.42], 900], 'vida:os': [[1, 0.4, 0.6], 480], gor: [[1, 0.28, 0.3], 760], 'sik:os': [[1, 0.42, 0.65], 440], son: [[1, 0.35, 0.5], 620] })[is.id] || [[1, 0.45, 0.6], 700];
/** Sahnedeki yön yazıları (CAD: ön +z) */
export const yonYazi = (c) => [['ÖN', c(200, 262, 190)], ['ARKA', c(120, 292, -150)]];
function sayfa(X) {
  const { dunya, montaj } = X, c = (x, y, z) => dunya.cad(x, y, z), D = (id) => ({ p: dunya.n[id].p, q: dunya.n[id].q }), B = OS.bb, kose = (d) => bantKose(OS, d), yer = () => bantYeri(OS, dunya.F);
  const cevre = (is) => ({ brk: [c(252, 90, 60), c(252, 150, -60)], som: [c(252, 150, 0)], tak: [...kose(yer())], 'it:os': [...kose(yer()), ...kose(dunya.masada(1))], gor: [...kose(yer()), c(TAKOZ.p[0] + 110, 0, 0)], 'sik:os': [c(260, 170, 60), c(260, 40, -60), dunya.tut('alyan3')], son: kose(yer()) })[is.id] || [];
  /** İki bandın ekrandaki alanları birbirine değiyor mu (kutuları) */
  const kutu2 = (d) => { const l = bantKose(OS, d).map((p) => X.etk.ekran(p)), x = l.map((q) => q.x), y = l.map((q) => q.y); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; }, ustUste = (a, b, pay = 26) => { const p = kutu2(a), q = kutu2(b); return p[0] < q[2] + pay && p[2] > q[0] - pay && p[1] < q[3] + pay && p[3] > q[1] - pay; }, somun = () => c(BRAKET.somun, OS.delik[0].p[1], OS.delik[0].p[2]);
  /** Numaralar her karede: eldeki ya da masadaki bant ile saydam yeri (eldeki yaklaşınca saydam yerinkiler gizlenir). Bant takılınca yalnız onda; vidası takılan yeşil */
  let bitenSoz = '';
  function herZaman(ctx) {
    const { S, l, ekle, is, arayuz, E } = ctx; if (!is) { if (S.b.os) { numaraCiz(ctx, OS, D('kb_os'), { takili: [braketDeligi(OS)] }); for (const [y, p] of yonYazi(c)) ekle(y, p, 'yonet'); } return; } const d = D('kb_os'), elde = l?.nesne === 'kabuk:os', kay = l?.faz === 'kay';
    if (kay || dunya.denk > 0) { /* itiş: 1 numara braketin somununa yaklaşır, denk gelince söylenir */ const n = braketDeligi(OS), p = delikYeri(OS, n, d).p, q = E(somun()), tam = !kay || l.k > 0.97; arayuz.halka(q.x, q.y, 17, tam ? ctx.YESIL : ctx.MAVI); numaraCiz(ctx, OS, d, { yalniz: [n] }); ekle(tam ? `${n} numara somuna denk geldi` : 'perçin somun', tam ? p : somun(), tam ? 'iyi' : 'kucuk', 0, 38); return; }
    if (!S.b.os && !/^(brk|som)$/.test(is.id)) {
      const inc = l?.faz === 'incele'; if (!inc && !(elde && ustUste(d, yer()))) numaraCiz(ctx, OS, yer(), { guc: elde ? 1 : 0.92 }); if (is.id !== 'tak' || elde) { const no = numaraCiz(ctx, OS, d); if (inc || elde) kenarYaz(ctx, OS, d, no); }
      if (inc && l.buldu) arayuz.mesajKac(OS.delik.map((h) => { const q = E(delikYeri(OS, h.no, d).p); return [q.x, q.y, 36, 16]; }));   // söz numaraların üstüne binmesin
      if (inc && l.is.bak === 'ic' && (l.k > 0 || l.buldu)) { const n = braketDeligi(OS), p = delikYeri(OS, n, d).p, q = E(p), k = delikYeri(OS, OS.delik.filter((h) => h.is === 'dikis').at(1).no, d).p; arayuz.halka(q.x, q.y, 26, ctx.YESIL); ekle('kalın yer', p, 'iyi', 0, 44); ekle('kabartma', k, 'iyi', (E(k).x < q.x ? -1 : 1) * 84, 0); }
      if (!inc && is.id !== 'it:os') ekle('bandın yeri', c(150, B[4], 0), 'kucuk', 0, -14);
    } else if (S.b.os && l?.faz !== 'cevir') numaraCiz(ctx, OS, d, { takili: S.b.os > 1 ? [braketDeligi(OS)] : [] });
  }
  function yazilar({ ekle, is, l, serbest, arayuz }) {
    if (serbest && bitenSoz) { if (arayuz.mesajK.textContent === bitenSoz) arayuz.mesajKapat(); bitenSoz = ''; }   // biten işin yeşil sözü okundu: yeni işin üstünü örtmesin
    const a = is.id; if ((a === 'brk' || a === 'som') && l?.faz !== 'cevir') { ekle('perçin somun', somun(), 'kucuk', 0, 34); if (!l) ekle('sonra takılacak bant', D('kb_os').p, 'kucuk'); } if (a === 'it:os' && (!l || l.faz === 'tasi')) for (const [k, y] of Object.entries(OS.yol)) ekle(y.ad, dunya.hedefNokta(`yol:os:${k}`, 'kabuk:os'), 'kucuk', 0, /^(ust|sol)$/.test(k) ? -32 : 32);
    if (/^(brk|gor)$/.test(a) && serbest) for (const p of a === 'brk' ? dunya.tekerTakozu.slice(0, 1) : dunya.tekerTakozu) ekle('teker takozu', p, 'kucuk', 0, 24);
    if ((a === 'vida:os' || a === 'som') && serbest) ekle('M3×6', dunya.tut('kv_1'), 'kucuk', 0, -24); if (a === 'sik:os' && serbest) { ekle('2,5', dunya.tut('alyan25'), 'kucuk', 0, -18); ekle('3', dunya.tut('alyan3'), 'kucuk', 0, -18); } if (a === 'gor' && dunya.egik > 0.4) ekle(`yaklaşık ${Math.round(dunya.egik)}° döndü`, c(200, B[4], 0), 'olcu', 0, -20);
  }
  /** İterken köşede somunun yakından görünüşü: bandın yerine deliğinin kesiti çizilir, somun denk gelince tam ortasında kalır */
  const arka = () => { if (!(dunya.kayda || dunya.denk > 0)) return null; const p = somun(); return { bas: 'Delik ve somun', yazi: dunya.denk > 0 ? 'denk geldi' : 'yakından', konum: p.clone().add(V(33, 8, 11)), bak: p, goster: [dunya.kesit, dunya.kesitS].map((grup) => ({ u: { gor: {}, solgun: {} }, grup })), sakla: [...Object.values(dunya.n.kb_os.g.userData), dunya.saydam] }; };
  return ortakSayfa(X, {
    K: SABIT, yon, cevre, yazilar, herZaman, yonler: () => yonYazi(c), sabit: () => null, arka, cevirVar: (is) => K.yonIsi(montaj.S) === is.id, git: { once(x) { if (K.yonIsi(montaj.S) === x.id) montaj.S.yon = 0; } },
    mini: () => { const q = c(230, 150, 0); return { nokta: q, yazilar: [['ÖN', V(0, 330, 330)], ['SAĞ', V(430, -90, 60)], ['', q]] }; }, bittiOnce(r) { dunya.otur(r.is, montaj.S); bitenSoz = K.oldu(r.is, montaj.S); }, bittiEk: (r) => (r.is.id === 'gor' ? { sure: 3600 } : r.is.id === 'it:os' || r.is.id === 'sik:os' ? { sure: 3000 } : /^(brk|som)$/.test(r.is.id) ? { sure: 2200 } : r.is.id === 'son' ? { sure: 1300 } : {}), yaklasUzak: () => 300, bakYazi: (l) => (l.is.bak === 'ic' ? 'iç yüzü' : 'dış yüzü'), adYer: (is, g) => (/^(dis|ic|it:os|son)$/.test(is.id) ? [[0, -g - 20]] : []),
  });
}
export const ETEK = {
  kimlik: 'etek', no: 11, ad: 'Etek (ilk bant)', cumle: 'Robotun altını saran kabuğun ilk bandını, etek orta sağı, numaralı deliklerinden tanır, yerine iter ve braketine vidalarsın.', once: 'Kabuktan önce bitecekler: kafa (10. bölüm, daha hazır değil), kablaj 12, 13, 14 ve ilk enerji (kablaj 17). Bu bölümü şimdiden deneyebilirsin.', anahtar: 'lale-montaj3d-etek', durum, govdeCad: true,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: EtekDunya, Etk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, tiklanir: K.tiklanir, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.brk, zemin: (n) => n === 'tepsi' || n === 'robot', imlecYok: (n) => n === 'tepsi' || n === 'robot', mini: ['Robotta burası'], katmanlar: ['mini', 'plaka', 'takoz', 'teker'], kamera: { enUzak: 3200, enAlcak: -50 }, sahne: { tezgahY: -60, kur: tezgah },
};
