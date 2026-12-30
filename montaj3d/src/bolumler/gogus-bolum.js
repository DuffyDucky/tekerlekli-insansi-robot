// 13. bölümün tanımı ve sayfaya özel yanı: bakışlar, numaralar, yazılar. Kurallar gogus.js, dünya gogus-dunya.js, bant kalıbı kabuk-*.js, ortak sayfa ortak-sayfa.js.
import { V } from '../yardim.js';
import * as K from './gogus.js';
import { braketDeligi, basvuruNo, dudakNo, vidali, vidaAl, takili, parcaYon } from './kabuk-kalip.js';
import { kabukEtk } from './kabuk-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { nesneOf } from '../makine.js';
import { GogusDunya, tezgah } from './gogus-dunya.js';
import { vidaAd } from './kabuk-olcu.js';
import { numaraCiz, kenarYaz, bantYeri, delikYeri, bantKose, somunYeri, alyanUcu } from './kabuk-dunya.js';
import { GS, MS, ML, BANTLAR, bant, BRAKET, FIS, YARIK, TAS, EKRAN, CERCEVE, ACIK, YERLESIM } from './gogus-olcu.js';

const durum = { S: null }, SABIT = { bitis: { konum: [1150, 1300, 1250], bak: [0, 900, -270] } }, Etk = kabukEtk(K), ONIS = /^(tas|tv|ts|ekr|fis|ev|es|cer|cv|cs)$/, tur_ = (id) => id.split(':')[0];
/** İşin bakış yönü ve en az uzaklığı, sağ yan için; solda x ters. Önde yapılan işler (ONIS) ters çevrilmez */
const YON = {
  brk: [[1, 0.45, 0.8], 460], som: [[1, 0.4, 0.8], 380], sec: [[1, 0.35, 0.4], 900], it: [[1, 0.4, 0.75], 900], vida: [[1, 0.3, 0.6], 480], kv: [[0.8, 0.1, 1], 560], 'kv:ms': [[0.8, 0.3, -1], 560], 'kv:ml': [[0.4, 0.3, 1], 560], ks: [[0.8, 0.1, 1], 560], 'ks:ms': [[0.8, 0.3, -1], 560], 'ks:ml': [[0.4, 0.3, 1], 560], sik: [[1, 0.35, 0.6], 440],
  tas: [[0.35, 0.3, 1], 620], tv: [[0.3, 0.35, 1], 480], ts: [[0.3, 0.35, 1], 480], ekr: [[0.45, 0.35, 1], 760], fis: [[-1, 0.3, 0.05], 460], ev: [[-0.12, 0.05, -1], 560], es: [[-0.12, 0.05, -1], 560], cer: [[0.35, 0.3, 1], 700], cv: [[0.25, 0.35, 1], 620], cs: [[0.25, 0.35, 1], 620], uc: [[0.8, 0.3, -0.75], 520], son: [[0.8, 0.45, 1], 760],
};
const isBandi = (is) => bant(is.id.split(':')[1]) || (tur_(is.id) === 'uc' ? (is.id === 'uc:s' ? MS : ML) : is.id === 'son' ? ML : ONIS.test(tur_(is.id)) ? null : GS);
export const yon = (is) => { const [y, u] = YON[is.id] || YON[tur_(is.id)]; return isBandi(is)?.it[0] < 0 ? [[-y[0], y[1], y[2]], u] : [y, u]; };
/** Sahnedeki yön yazıları (CAD: ön +z), bandın alt kenarının yüksekliğinde. s: üstünde çalışılan yan */
export const yonYazi = (c, s = 1, y = 1000) => [['ÖN', c(70 * s, y, 260)], ['ARKA', c(70 * s, y, -240)]];
function sayfa(X) {
  X.arayuz.koseKap.classList.add('uzun');
  const { dunya, montaj, etk } = X, c = (x, y, z) => dunya.cad(x, y, z), D = (id) => ({ p: dunya.n[id].p, q: dunya.n[id].q }), KB = (b) => D('kb_' + b.k), simdi = () => K.simdiki(montaj.S), yer = (b) => bantYeri(b, dunya.F), kose = bantKose, adaylar = (is) => (is.el === 'tikla' ? [bant(is.id.split(':')[1]), ...bant(is.id.split(':')[1]).aday.map(bant)] : []), yan = (b) => b.it[0], onde_ = (is) => ONIS.test(tur_(is.id));
  /** Ekranın dış kenarı: z öne */
  const cepKose = (z) => [-1, 1].flatMap((x) => [c(x * 146, 1022, z), c(x * 146, 1214, z - 50)]);
  const cevre = (is) => {
    const t = tur_(is.id), b = isBandi(is), s = b ? yan(b) : 1, brk = () => [c(BRAKET.bb[3], BRAKET.bb[1] - 20, 40), c(BRAKET.bb[3], BRAKET.bb[4] + 30, -40)], vida = (o) => Object.values(o).map((p) => c(...p));
    const o = { brk, som: brk, sec: () => adaylar(is).flatMap((q) => kose(q, KB(q))), it: () => (is.parca ? [...kose(b, yer(b)), ...kose(b, dunya.yolda(b, b.yolu[1][0], 1))] : [...kose(b, yer(b)), ...kose(b, dunya.masada(1, b))]), son: () => kose(b, yer(b)), tas: () => cepKose(110), tv: () => vida(TAS.vida), ts: () => vida(TAS.vida), ekr: () => (is.yerinde ? cepKose(230) : [...cepKose(230), c(YERLESIM.onTabla[0] + 200, YERLESIM.onTabla[1], YERLESIM.onTabla[2])]), fis: () => [...Object.keys(FIS).flatMap((k) => [dunya.fisYer(k).p, c(...FIS[k].dinlen)])], ev: () => vida(EKRAN.vida), es: () => vida(EKRAN.vida), cer: () => cepKose(125), cv: () => vida(CERCEVE.vida), cs: () => vida(CERCEVE.vida), uc: () => { const k = is.id.split(':')[1]; return [c(...YARIK[k]), c(YARIK[k][0] + 60 * s, YARIK[k][1], YARIK[k][2]), c(YARIK.dinlen[0] * s, YARIK.dinlen[1] - 30, YARIK.dinlen[2])]; } };
    const al = ['alyan2', 'alyan3', 'alyan5'].map((q) => dunya.tut(q)), elde = Math.max(...al.map((p) => p.y)) - Math.min(...al.map((p) => p.y)) > 40, tepside = /^(sik|ks)$/.test(t) && !elde ? al : []; /* yanlış alyan da görünür; alyan önceki işten elde kaldıysa bakış yakın kalır */
    if (t === 'sik') { const p = b.delik[0].p; return [c(p[0] + 20 * s, p[1] + 65, 60), c(p[0] + 20 * s, p[1] - 65, -60), ...tepside]; } if (t === 'kv' || t === 'ks') return b.delik.filter((d) => d.is === 'dudak').map((d) => c(...d.p.map((v, i) => v + 30 * d.n[i]))).concat(tepside); return o[t]?.() || [];
  };
  /** İki bandın ekrandaki alanları birbirine değiyor mu (kutuları) */
  const kutu2 = (b, d) => { const l = kose(b, d).map((p) => X.etk.ekran(p)), x = l.map((q) => q.x), y = l.map((q) => q.y); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; }, ustUste = (b, a, e, pay = 26) => { const p = kutu2(b, a), q = kutu2(b, e); return p[0] < q[2] + pay && p[2] > q[0] - pay && p[1] < q[3] + pay && p[3] > q[1] - pay; }, somun = (b) => c(...somunYeri(b).p);
  let bitenSoz = '';
  /** Ekrandaki her numaranın yeri: bildirim bunların üstüne düşmez */
  const numara = (ctx, b, d, o) => { const no = numaraCiz(ctx, b, d, o), g = o?.yer ? 'yer' : 'bant'; (ctx.arayuz.kacEk ||= []).push(...no.flatMap((n) => [[n.x, n.y, 13, 13, n.no, g], [n.q.x, n.q.y, 9, 9]])); return no; }, takilan = (b, S) => vidali(b).map((d) => d.no).filter((no) => vidaAl(b, S.b[b.k], no) > 0);
  function herZaman(ctx) {
    const { S, l, ekle, is, arayuz, E } = ctx; if (!is) { for (const b of BANTLAR) if (takili(b, S.b[b.k])) ekle(b.eklenen, c(120 * yan(b), (b.bb[1] + b.bb[4]) / 2, 40), 'kucuk'); ekle('Göğüs ekranı', c(0, 1115, 120), 'kucuk'); return; }
    if (is.el === 'tikla' || onde_(is) || tur_(is.id) === 'uc') return; const b = simdi(), dudak = braketDeligi(b) === null, som = dudak ? 'pirinç somun' : 'perçin somun', d = KB(b), x = S.b[b.k], elde = l?.nesne === 'kabuk:' + b.k, kay = l?.faz === 'kay' && elde;
    if (kay || dunya.denk > 0) { /* sürme: başvuru numarası somununa yaklaşır, denk gelince söylenir */ const q0 = kay ? b : dunya.denkB, no = basvuruNo(q0), pp = delikYeri(q0, no, KB(q0)).p, q = E(somun(q0)), sonu = !kay || (l.is.parca || 0) === q0.yolu.length - 1, tam = !kay || (sonu && l.k > 0.97); arayuz.halka(q.x, q.y, 17, tam ? ctx.YESIL : ctx.MAVI); numara(ctx, q0, KB(q0), { yalniz: [no] }); ekle(tam ? `${no} numara somuna denk geldi` : som, tam ? pp : somun(q0), tam ? 'iyi' : 'kucuk', 0, dudak ? -38 : 38); return; }
    if (!x.yer && !/^(brk|som)$/.test(is.id)) {
      if (!(elde && ustUste(b, d, yer(b)))) numara(ctx, b, yer(b), { yer: true, guc: elde ? 1 : 0.92 }); const no = numara(ctx, b, d); if (elde) kenarYaz(ctx, b, d, no); else ekle('bandın yeri', c(150 * yan(b), b.bb[4], 0), 'kucuk', 0, -14);
    } else if (x.yer && l?.faz !== 'cevir') numara(ctx, b, d, { kirp: true, takili: takilan(b, S), yalniz: tur_(is.id) === 'ks' ? dudakNo(b) : undefined });   /* kısa vidalar sıkılırken yakından bakılır: öbür numaralar ekranın dışına düşüyordu, işleri de yok */
  }
  function yazilar({ ekle, is, l, serbest, arayuz, S, E, t }) {
    if (serbest && bitenSoz) { if (arayuz.mesajK.textContent === bitenSoz) arayuz.mesajKapat(); bitenSoz = ''; }   // biten işin yeşil sözü okundu: yeni işin üstünü örtmesin
    const a = is.id, b = simdi(), tur = tur_(a), bos_ = !l || l.faz === 'tasi'; if ((a === 'brk' || a === 'som') && l?.faz !== 'cevir') ekle('perçin somun', somun(GS), 'kucuk', 0, 34);
    if (tur === 'it' && !is.parca && bos_) for (const [k, y] of Object.entries(b.yol)) ekle(y.ad, dunya.hedefNokta(`yol:${b.k}:${k}`, 'kabuk:' + b.k), 'kucuk', 0, /^(ust|it|sol|sag)$/.test(k) ? -32 : 32);
    if (is.yerinde && (serbest || l?.faz === 'kay')) { const n = nesneOf(is, S), p = dunya.tut(n), q = E(p), ek = a === 'ekr:2', kd = dunya.kayYol(is, is.hedef), y = etk.yonPx(p, kd.yon), boy = kd.boy; if (serbest) arayuz.ok(q.x, q.y, y.x, y.y, 50, '#ff6a2b', t); ekle(l ? `yerine ${Math.max(0, Math.round(boy * (1 - l.k)))} mm` : `yerine ${boy} mm`, ek ? c(0, 1240, 90 + ACIK) : c(b.bb[3], b.bb[4] + 30, b.bb[2]), 'olcu', 0, -20); }
    if (tur === 'fis' && bos_) for (const [k, ad] of [['h', 'HDMI'], ['u', 'TOUCH'], ['g', '12 V']]) if (!S.fis[k]) ekle(ad, dunya.fisYer(k).p, 'kucuk', 44, 0); if (tur === 'fis' && serbest) for (const k in FIS) if (!S.fis[k]) ekle(FIS[k].kod, dunya.tut('fis:' + k), 'kucuk', -34, 0);
    if (tur === 'uc' && bos_) ekle('kablo yarığı', c(...YARIK[a.split(':')[1]]), 'kucuk', 0, -34); if (tur === 'cer' && bos_) for (const [k, ad] of [['s', 'sağ kenar'], ['l', 'sol kenar']]) if (!S.cer[k]) ekle(ad, dunya.hedefNokta('cy:' + k, 'cerceve:' + k), 'kucuk', 0, 34);
    if ((tur === 'vida' || a === 'som') && serbest) { const k = dunya.kvBant(S); if (k) ekle(vidaAd(k.kisa), dunya.tut(`kv_${k.k}_${dudakNo(k)[1]}`), 'kucuk', 0, -24); } if (serbest && /^(tv|ev)$/.test(a)) for (const [id, ad] of a === 'tv' ? [['ev_2', 'M4×12']] : [['cv_3', 'M3×6']]) ekle(ad, dunya.tut(id), 'kucuk', 0, -24);
    if (/^(sik|ks|ts|es|cs)$/.test(tur) && serbest) for (const [id, ad] of [['alyan2', '2'], ['alyan3', '3'], ['alyan5', '5']]) { if (id === nesneOf(is, S)) continue; /* tam adı halkasında yazıyor */ const n = dunya.n[id], p = alyanUcu(+ad).applyQuaternion(n.q).add(n.p), q = E(p), m = E(dunya.tut(id)); ekle(ad, p, 'kucuk', Math.sign(q.x - m.x) * 14, 0); } /* kolun ucunda: hangisinin adı olduğu karışmasın */
  }
  /** Köşedeki yakın görüntü, sürerken: bandın yerine deliğinin kesiti çizilir, somun denk gelince tam ortasında kalır */
  const goster = (...l) => l.map((grup) => ({ u: { gor: {}, solgun: {} }, grup })), sakla = (b) => [dunya.n['kb_' + b.k].g.userData.ag, dunya.n['kb_' + b.k].g.userData.cizgi, dunya.b[b.k].saydam], arka = () => {
    const b = dunya.denk > 0 ? dunya.denkB : dunya.kayda && bant(dunya.kayda); if (!b) return null; const q = dunya.b[b.k], p = somun(b), n = V(...somunYeri(b).n), t = n.clone().cross(V(0, 1, 0)); if (t.z < 0) t.negate(); const l = etk.el || etk.bekleyen, [bas, yazi] = K.KOSE.it(b, l?.is?.parca === b.yolu.length - 1 || !l ? l?.k ?? 1 : l.k * 0.79, dunya.denk > 0); return { bas, yazi, konum: p.clone().addScaledVector(n, 33).addScaledVector(t, 11).add(V(0, 8, 0)), bak: p, goster: goster(q.kesit, q.somun), sakla: sakla(b) }; };
  /** Tutulacak parçanın adı bandın numaralarını örtmez: önce üstü, sonra altı ve yanları, hiçbiri boş değilse bir sıra ötesi */
  const adBos = (is, g, w) => { const q = etk.ekran(dunya.tut(nesneOf(is, montaj.S))), k = [...(X.arayuz.kacEk || [])], alt = [[0, g + 22], [-g - 14 - w, 0], [g + 14 + w, 0]], yer_ = /^(it:|son|sik|ks|ts|es|cs)/.test(is.id) ? [[0, -g - 20], ...alt] : [...alt, [0, -g - 20]], b = dunya.kvBant(montaj.S); if (/^(som$|vida:|kv:)/.test(is.id) && b) for (const no of dudakNo(b)) { /* tepsideki kısa vidalar ve yazıları da açıkta kalır */ const p = etk.ekran(dunya.tut(`kv_${b.k}_${no}`)); k.push([p.x, p.y, 8, 0]); if (no === dudakNo(b)[1] && !is.id.startsWith('kv')) k.push([p.x, p.y - 24, 28, 12]); } return [...yer_, [0, -g - 52], [0, g + 54], [w, -g - 52], [-w, -g - 52], [w, g + 54], [-w, g + 54]].filter(([x, y]) => k.every((n) => Math.abs(n[0] - q.x - x) > w + n[2] || Math.abs(n[1] - q.y - y) > 12 + n[3])); };
  /** Yarıda bırakılan sürmenin yazısı tutulan yerin hemen üstünde ya da altında; orada numara ya da somunun yazısı varsa yanında, o da olmazsa bandın üstünde */
  const surYeri = (l, E) => { const b = bant(l.nesne.split(':')[1]); if (!b) return null; const t = E(dunya.tutId(l)), sy = E(somun(b)), no = [E(delikYeri(b, basvuruNo(b), D(l.id)).p), { x: sy.x, y: sy.y + (braketDeligi(b) === null ? -38 : 38) }], y = [[0, -54], [0, 54], [-98, 0], [98, 0]].map(([a, d]) => ({ x: t.x + a, y: t.y + d })).find((y) => no.every((q) => Math.abs(q.x - y.x) > 100 || Math.abs(q.y - y.y) > 38)); if (y) return y; const q = kose(b, D(l.id)).map(E); return { x: q.reduce((a, p) => a + p.x / q.length, 0), y: Math.min(...q.map((p) => p.y)) - 18 }; };
  const sure = (id) => (/^(it|sik|ks|ts|es|cs|ekr|fis)/.test(id) ? { sure: 3000 } : /^(brk|som|sec|tas|cer|uc)/.test(id) ? { sure: 2200 } : id === 'son' ? { sure: 1300 } : {});
  const P = ortakSayfa(X, {
    K: SABIT, yon, cevre, yazilar, herZaman, yonler: (is) => (is.el === 'tikla' ? [] : yonYazi(c, onde_(is) ? (tur_(is.id) === 'fis' ? -2.4 : 2.4) : yan(simdi()), simdi().bb[1] - 10)), sabit: () => null, arka, surYeri, esit: (is) => (is.el === 'tikla' ? adaylar(is).map((b) => 'aday:' + b.k).sort() : null), esitYer: (is) => adaylar(is).map((b) => { const [x0, y0, x1, y1] = kutu2(b, KB(b)); return [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * 0.4, (y1 - y0) * 0.4]; }), cevirVar: (is) => K.yonIsi(montaj.S) === is.id, git: { once(x) { if (K.yonIsi(montaj.S) === x.id) montaj.S.yon = 0; } },
    mini: () => { const o = K.onde(montaj.S), b = simdi(), s = o ? 1 : yan(b), q = o ? c(0, 1115, o === 'ev' ? -80 : 110) : c(120 * s, (b.bb[1] + b.bb[4]) / 2, 0); return { nokta: q, yon: o === 'ev' ? V(1.15, 0.5, -1.9) : s < 0 ? V(-1.15, 0.5, 1.9) : undefined, yazilar: [o === 'ev' ? ['ARKA', V(0, 330, -330)] : ['ÖN', V(0, 330, 330)], [s < 0 ? 'SOL' : 'SAĞ', V(430 * s, -90, 60)], ['', q]] }; }, bittiOnce(r) { dunya.otur(r.is, montaj.S); bitenSoz = K.oldu(r.is, montaj.S); }, bittiEk: (r) => sure(r.is.id), yaklasUzak: () => 300, bakYazi: () => '', ayir: true, adYer: adBos,
  });
  /* onarılmış kayıt: ne korundu, bir kez söylenir */ const ac0 = P.ac; P.ac = (o) => { ac0?.(o); const s = montaj.onarildi; if (!s) return; montaj.onarildi = null; const soyle = () => (X.arayuz.secimde ? setTimeout(soyle, 300) : X.arayuz.mesaj(s, 'ret', 9000)); setTimeout(soyle, 700); }; return P;
}
export const GOGUS = {
  kimlik: 'gogus', no: 13, ad: 'Göğüs ve omuz', kartAd: K.kartAd, tamam: K.tamam, bitmisSoz: K.bitmisSoz, cumle: 'Göğsün ve omuzun dört bandını takarsın. Bantlar düz girmez, yukarıdan aşağı oturur. Göğüs ekranı da fişleriyle birlikte yerine girer.', once: 'Bu bölümden önce bitecekler: gövde (12. bölüm), kablaj 1 ile 14 arası ve kablaj 15’in birinci günü. Göğsün deneme parçası daha basılmadı. Bu bölümü şimdiden deneyebilirsin.', anahtar: 'lale-montaj3d-gogus', durum, govdeCad: true,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: GogusDunya, Etk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, tiklanir: K.tiklanir, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.brk, zemin: (n) => /^(tepsi|robot|tabla)$/.test(n), imlecYok: (n) => /^(tepsi|robot|tabla)$/.test(n), mini: ['Robotta burası'], katmanlar: ['mini', 'plaka', 'takoz', 'teker'], kamera: { enUzak: 3200, enAlcak: -50 }, sahne: { tezgahY: -60, kur: tezgah },
};
