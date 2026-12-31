// 12. bölümün tanımı ve sayfaya özel yanı: bakışlar, numaralar, yazılar. Kurallar govde.js, dünya govde-dunya.js, bant kalıbı kabuk-*.js, ortak sayfa ortak-sayfa.js.
import { V } from '../yardim.js';
import * as K from './govde.js';
import { braketDeligi, basvuruNo, dudakNo, vidali, vidaAl, takili, parcaYon } from './kabuk-kalip.js';
import { kabukEtk } from './kabuk-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { nesneOf } from '../makine.js';
import { GovdeDunya, tezgah } from './govde-dunya.js';
import { vidaAd } from './kabuk-olcu.js';
import { numaraCiz, kenarYaz, bantYeri, delikYeri, bantKose, somunYeri, alyanUcu } from './kabuk-dunya.js';
import { AS, OS, BANTLAR, bant, BRAKET, KARTON, TEL, HOP } from './govde-olcu.js';

const durum = { S: null }, SABIT = { bitis: { konum: [1250, 900, 1150], bak: [0, 560, -270] } }, Etk = kabukEtk(K), HOPIS = /^(hop|kel|hv|hs)$/;
/** İşin bakış yönü ve en az uzaklığı, sağ yan için; solda x ters */
const YON = {
  brk: [[1, 0.45, 0.8], 460], som: [[1, 0.4, 0.8], 380], sec: [[1, 0.35, 0.4], 900], kar: [[1, 0.6, 0.6], 520], it: [[1, 0.4, 0.55], 900], 'it:os:2': [[0.75, 0.35, 1], 800], vida: [[1, 0.3, 0.6], 480], kv: [[0.8, 0.25, 1], 560], 'kv:al:kalan': [[0.55, 0.25, 1], 560], ks: [[0.8, 0.3, 1], 560], 'ks:al': [[0.45, 0.3, 1], 560], 'kv:al': [[0.45, 0.25, 1], 520], sik: [[1, 0.35, 0.6], 440],
  hop: [[0.9, 0.7, 0.75], 620], kel: [[0.25, 0.75, 1], 520], hv: [[0.25, 0.75, 1], 460], hs: [[0.25, 0.75, 1], 460], lh: [[-0.45, 0.6, -0.8], 380], son: [[0.8, 0.3, 1], 760],
};
const isBandi = (is) => bant(is.id.split(':')[1]) || (HOPIS.test(is.id) || is.id === 'lh' ? OS : is.id === 'son' ? BANTLAR.at(-1) : AS);
export const yon = (is) => { const [y, u] = YON[is.id] || YON[is.id.split(':')[0]]; return isBandi(is).it[0] < 0 ? [[-y[0], y[1], y[2]], u] : [y, u]; };
/** Sahnedeki yön yazıları (CAD: ön +z), bandın alt kenarının yüksekliğinde. s: üstünde çalışılan yan */
export const yonYazi = (c, s = 1, y = 300) => [['ÖN', c(70 * s, y, 260)], ['ARKA', c(70 * s, y, -240)]];
function sayfa(X) {
  X.arayuz.koseKap.classList.add('uzun');
  const { dunya, montaj, etk } = X, c = (x, y, z) => dunya.cad(x, y, z), D = (id) => ({ p: dunya.n[id].p, q: dunya.n[id].q }), KB = (b) => D('kb_' + b.k), simdi = () => K.simdiki(montaj.S), yer = (b) => bantYeri(b, dunya.F), kose = bantKose, adaylar = (is) => (is.el === 'tikla' ? [bant(is.id.split(':')[1]), ...bant(is.id.split(':')[1]).aday.map(bant)] : []), yan = (b) => b.it[0];
  const cevre = (is) => {
    const t = is.id.split(':')[0], b = isBandi(is), s = yan(b), masa = () => kose(b, dunya.masada(1, b)), brk = () => [c(BRAKET.bb[3], BRAKET.bb[1] - 20, 40), c(BRAKET.bb[3], BRAKET.bb[4] + 30, -40)], [x0, z0, x1, z1] = KARTON.kutu;
    const o = { brk, som: brk, kar: () => [...[x0, x1].flatMap((x) => [c(x, KARTON.y, z0), c(x, KARTON.y, z1)]), c(150, KARTON.y + 90, 0), dunya.tut('karton')], sec: () => adaylar(is).flatMap((q) => kose(q, KB(q))), it: () => (is.parca ? kose(b, yer(b)) : [...kose(b, yer(b)), ...masa()]), son: () => kose(b, yer(b)), hop: () => [...masa(), dunya.tut('hoparlor')], kel: () => [...masa(), dunya.tut('kelepce')], hv: () => [1, 2].map((i) => dunya.vidaYuz('hk:' + i).p).concat(dunya.tut('hv_1')), hs: () => [1, 2].map((i) => dunya.vidaYuz('hk:' + i).p).concat(dunya.tut('alyan25')), lh: () => [1, 2].flatMap((i) => [dunya.ucYeri(i).p, c(...TEL.damar[i].dinlen)]) };
    const al = ['alyan2', 'alyan25', 'alyan3'].map((q) => dunya.tut(q)), elde = Math.max(...al.map((p) => p.y)) - Math.min(...al.map((p) => p.y)) > 40, tepside = /^(sik|ks)$/.test(t) && !elde ? al : []; /* yanlış alyan da görünür; alyan önceki işten elde kaldıysa bakış yakın kalır */
    if (t === 'sik') { const p = b.delik[0].p; return [c(p[0] + 20 * s, p[1] + 65, 60), c(p[0] + 20 * s, p[1] - 65, -60), ...tepside]; } if (t === 'kv' || t === 'ks') return b.delik.filter((d) => d.is === 'dudak' && (t === 'ks' || d.n[2] > -0.5)).map((d) => c(...d.p.map((v, i) => v + 30 * d.n[i]))).concat(tepside); return o[t]?.() || [];
  };
  /** İki bandın ekrandaki alanları birbirine değiyor mu (kutuları) */
  const kutu2 = (b, d) => { const l = kose(b, d).map((p) => X.etk.ekran(p)), x = l.map((q) => q.x), y = l.map((q) => q.y); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; }, ustUste = (b, a, e, pay = 26) => { const p = kutu2(b, a), q = kutu2(b, e); return p[0] < q[2] + pay && p[2] > q[0] - pay && p[1] < q[3] + pay && p[3] > q[1] - pay; }, somun = (b) => c(...somunYeri(b).p);
  let bitenSoz = '';
  /** Ekrandaki her numaranın yeri: bildirim bunların üstüne düşmez */
  const numara = (ctx, b, d, o) => { const no = numaraCiz(ctx, b, d, o), g = o?.yer ? 'yer' : 'bant'; (ctx.arayuz.kacEk ||= []).push(...no.flatMap((n) => [[n.x, n.y, 13, 13, n.no, g], [n.q.x, n.q.y, 9, 9]])); return no; }, takilan = (b, S) => vidali(b).map((d) => d.no).filter((no) => vidaAl(b, S.b[b.k], no) > 0);
  function herZaman(ctx) {
    const { S, l, ekle, is, arayuz, E } = ctx; if (!is) { for (const b of BANTLAR) if (takili(b, S.b[b.k])) ekle(b.eklenen, c(110 * yan(b), (b.bb[1] + b.bb[4]) / 2, 60), 'kucuk'); return; }
    if (is.el === 'tikla') { for (const b of adaylar(is)) if (b.etiket) ekle(b.etiket, KB(b).p, 'olcu', 0, 0); return; } const tur = is.id.split(':')[0]; if (HOPIS.test(tur) || /^(lh|kar)$/.test(tur)) return; const b = simdi(), n = basvuruNo(b), dudak = braketDeligi(b) === null, som = n === null ? null : dudak ? 'pirinç somun' : 'perçin somun', d = KB(b), x = S.b[b.k], elde = l?.nesne === 'kabuk:' + b.k, kay = l?.faz === 'kay' && elde;
    if (kay || dunya.denk > 0) { /* itiş: başvuru numarası somununa yaklaşır, denk gelince söylenir */ const q0 = kay ? b : dunya.denkB, no = basvuruNo(q0), pp = delikYeri(q0, no, KB(q0)).p, q = E(somun(q0)), sonu = !kay || (l.is.parca || 0) === q0.yolu.length - 1, tam = !kay || (sonu && l.k > 0.97); arayuz.halka(q.x, q.y, 17, tam ? ctx.YESIL : ctx.MAVI); numara(ctx, q0, KB(q0), { yalniz: [no] }); ekle(tam ? `${no} numara somuna denk geldi` : som, tam ? pp : somun(q0), tam ? 'iyi' : 'kucuk', 0, dudak ? -38 : 38); return; }
    if (!x.yer && !/^(brk|som)$/.test(is.id)) {
      if (!(elde && ustUste(b, d, yer(b)))) numara(ctx, b, yer(b), { yer: true, guc: elde ? 1 : 0.92 }); const no = numara(ctx, b, d); if (elde) kenarYaz(ctx, b, d, no); else ekle('bandın yeri', c(150 * yan(b), b.bb[4], 0), 'kucuk', 0, -14);
    } else if (x.yer && l?.faz !== 'cevir') numara(ctx, b, d, { kirp: true, takili: takilan(b, S), yalniz: tur === 'ks' ? dudakNo(b) : undefined });   /* kısa vidalar sıkılırken yakından bakılır: öbür numaralar ekranın dışına düşüyordu, işleri de yok */
  }
  function yazilar({ ekle, is, l, serbest, arayuz, S, E, t }) {
    if (serbest && bitenSoz) { if (arayuz.mesajK.textContent === bitenSoz) arayuz.mesajKapat(); bitenSoz = ''; }   // biten işin yeşil sözü okundu: yeni işin üstünü örtmesin
    const a = is.id, b = simdi(), [tur] = a.split(':'), bos_ = !l || l.faz === 'tasi'; if ((a === 'brk' || a === 'som') && l?.faz !== 'cevir') ekle('perçin somun', somun(AS), 'kucuk', 0, 34);
    if (tur === 'it' && !is.parca && bos_) for (const [k, y] of Object.entries(b.yol)) ekle(y.ad, dunya.hedefNokta(`yol:${b.k}:${k}`, 'kabuk:' + b.k), 'kucuk', 0, /^(ust|sol|sag)$/.test(k) ? -32 : 32);
    if (is.yerinde && (serbest || l?.faz === 'kay')) { const p = dunya.tut('kabuk:' + b.k), q = E(p), y = etk.yonPx(p, V(...parcaYon(b, is.parca)).negate()), boy = b.yolu[is.parca][0]; if (serbest) arayuz.ok(q.x, q.y, y.x, y.y, 50, '#ff6a2b', t); ekle(l ? `yerine ${Math.max(0, Math.round(boy * (1 - l.k)))} mm` : `yerine ${boy} mm`, c(b.bb[3], b.bb[4], b.bb[2]), 'olcu', 0, -20); }
    if (a === 'kar' && bos_) ekle('eteğin üstü', dunya.kartonYeri().p, 'kucuk', 0, 30); if (a === 'hop' && bos_) { ekle('iç yüz', dunya.hedefNokta('hi', 'hoparlor'), 'kucuk', 0, 34); ekle('dış yüz', dunya.hedefNokta('hd', 'hoparlor'), 'kucuk', 0, -34); }
    if (a === 'lh') { const u = [1, 2].map((no) => dunya.ucYeri(no).p), [x1, x2] = u.map((p) => E(p).x); u.forEach((p, i) => ekle(TEL.damar[i + 1].isaret, p, 'kucuk', (i ? 30 : -30) * (x1 < x2 ? 1 : -1), 0)); }
    if ((tur === 'vida' || a === 'som') && serbest) { const k = dunya.kvBant(S); if (k) ekle(vidaAd(k.kisa), dunya.tut(`kv_${k.k}_${dudakNo(k)[1]}`), 'kucuk', 0, -24); }
    if (/^(sik|ks|hs)$/.test(tur) && serbest) for (const [id, ad] of [['alyan2', '2'], ['alyan25', '2,5'], ['alyan3', '3']]) { if (id === nesneOf(is, S)) continue; /* tam adı halkasında yazıyor */ const n = dunya.n[id], p = alyanUcu(+ad.replace(',', '.')).applyQuaternion(n.q).add(n.p), q = E(p), m = E(dunya.tut(id)); ekle(ad, p, 'kucuk', Math.sign(q.x - m.x) * 14, 0); } /* kolun ucunda: hangisinin adı olduğu karışmasın */
  }
  /** Köşedeki yakın görüntü, iterken: bandın yerine deliğinin kesiti çizilir, somun denk gelince tam ortasında kalır */
  const goster = (...l) => l.map((grup) => ({ u: { gor: {}, solgun: {} }, grup })), sakla = (b) => [dunya.n['kb_' + b.k].g.userData.ag, dunya.n['kb_' + b.k].g.userData.cizgi, dunya.b[b.k].saydam], arka = () => {
    const b = dunya.denk > 0 ? dunya.denkB : dunya.kayda && bant(dunya.kayda); if (!b) return null; const q = dunya.b[b.k], p = somun(b), n = V(...somunYeri(b).n), t = n.clone().cross(V(0, 1, 0)); if (t.z < 0) t.negate(); const l = etk.el || etk.bekleyen, [bas, yazi] = K.KOSE.it(b, l?.is?.parca === b.yolu.length - 1 || !l ? l?.k ?? 1 : l.k * 0.79, dunya.denk > 0); return { bas, yazi, konum: p.clone().addScaledVector(n, 33).addScaledVector(t, 11).add(V(0, 8, 0)), bak: p, goster: goster(q.kesit, q.somun), sakla: sakla(b) }; };
  /** Tutulacak parçanın adı bandın numaralarını örtmez: önce üstü, sonra altı ve yanları, hiçbiri boş değilse bir sıra ötesi */
  const adBos = (is, g, w) => { const q = etk.ekran(dunya.tut(nesneOf(is, montaj.S))), k = [...(X.arayuz.kacEk || [])], alt = [[0, g + 22], [-g - 14 - w, 0], [g + 14 + w, 0]], yer_ = /^(it:|son|sik|ks|hs)/.test(is.id) ? [[0, -g - 20], ...alt] : [...alt, [0, -g - 20]], b = dunya.kvBant(montaj.S); if (/^(som$|vida:|kv:)/.test(is.id) && b) for (const no of dudakNo(b)) { /* tepsideki kısa vidalar ve yazıları da açıkta kalır */ const p = etk.ekran(dunya.tut(`kv_${b.k}_${no}`)); k.push([p.x, p.y, 8, 0]); if (no === dudakNo(b)[1] && !is.id.startsWith('kv')) k.push([p.x, p.y - 24, 28, 12]); } return [...yer_, [0, -g - 52], [0, g + 54], [w, -g - 52], [-w, -g - 52], [w, g + 54], [-w, g + 54]].filter(([x, y]) => k.every((n) => Math.abs(n[0] - q.x - x) > w + n[2] || Math.abs(n[1] - q.y - y) > 12 + n[3])); };
  /** Yarıda bırakılan itişin yazısı tutulan yerin hemen üstünde ya da altında; orada numara ya da somunun yazısı varsa yanında, o da olmazsa bandın üstünde */
  const surYeri = (l, E) => { const b = bant(l.nesne.split(':')[1]); if (!b) return null; const t = E(dunya.tutId(l)), sy = E(somun(b)), no = [E(delikYeri(b, basvuruNo(b) ?? b.delik[0].no, D(l.id)).p), { x: sy.x, y: sy.y + (braketDeligi(b) === null ? -38 : 38) }], y = [[0, -54], [0, 54], [-98, 0], [98, 0]].map(([a, d]) => ({ x: t.x + a, y: t.y + d })).find((y) => no.every((q) => Math.abs(q.x - y.x) > 100 || Math.abs(q.y - y.y) > 38)); if (y) return y; const q = kose(b, D(l.id)).map(E); return { x: q.reduce((a, p) => a + p.x / q.length, 0), y: Math.min(...q.map((p) => p.y)) - 18 }; };
  const sure = (id) => (/^(it|sik|ks|hs|lh)/.test(id) ? { sure: 3000 } : /^(brk|som|sec|hop|kel|kar)/.test(id) ? { sure: 2200 } : id === 'son' ? { sure: 1300 } : {});
  const P = ortakSayfa(X, {
    K: SABIT, yon, cevre, yazilar, herZaman, yonler: (is) => (is.el === 'tikla' || HOPIS.test(is.id) ? [] : yonYazi(c, yan(simdi()), simdi().bb[1] + 20)), sabit: () => null, arka, surYeri, esit: (is) => (is.el === 'tikla' ? adaylar(is).map((b) => 'aday:' + b.k).sort() : null), esitYer: (is) => adaylar(is).map((b) => { const [x0, y0, x1, y1] = kutu2(b, KB(b)); return [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * 0.4, (y1 - y0) * 0.4]; }), cevirVar: (is) => K.yonIsi(montaj.S) === is.id, git: { once(x) { if (K.yonIsi(montaj.S) === x.id) montaj.S.yon = 0; } },
    mini: () => { const b = simdi(), s = yan(b), y = (b.bb[1] + b.bb[4]) / 2, q = c(120 * s, y, 0); return { nokta: q, yon: s < 0 ? V(-1.15, 0.5, 1.9) : undefined, yazilar: [['ÖN', V(0, 330, 330)], [s < 0 ? 'SOL' : 'SAĞ', V(430 * s, -90, 60)], ['', q]] }; }, bittiOnce(r) { dunya.otur(r.is, montaj.S); bitenSoz = K.oldu(r.is, montaj.S); }, bittiEk: (r) => sure(r.is.id), yaklasUzak: () => 300, bakYazi: () => '', ayir: true, adYer: adBos,
  });
  /* onarılmış kayıt: ne korundu, bir kez söylenir */ const ac0 = P.ac; P.ac = (o) => { ac0?.(o); const s = montaj.onarildi; if (!s) return; montaj.onarildi = null; const soyle = () => (X.arayuz.secimde ? setTimeout(soyle, 300) : X.arayuz.mesaj(s, 'ret', 9000)); setTimeout(soyle, 700); }; return P;
}
export const GOVDE_BANTLARI = {
  kimlik: 'govde', no: 12, ad: 'Gövde', sonraki: { kimlik: 'gogus', ad: 'Göğüs ve omuz' }, kartAd: K.kartAd, tamam: K.tamam, bitmisSoz: K.bitmisSoz, cumle: 'Gövdenin sekiz bandını aşağıdan yukarı takarsın: alt bant, iki uzatma ve orta bant. Hoparlör de orta sağ bandın içine girer.', once: 'Bantlardan önce bitecekler: etek (11. bölüm), kablaj 1 ile 14 arası, ilk enerji (17) ve direkten geçen bütün kablolar. Bu bölümü şimdiden deneyebilirsin.', anahtar: 'lale-montaj3d-govde', durum, govdeCad: true,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: GovdeDunya, Etk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, tiklanir: K.tiklanir, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.brk, zemin: (n) => /^(tepsi|robot|tabla)$/.test(n), imlecYok: (n) => /^(tepsi|robot|tabla)$/.test(n), mini: ['Robotta burası'], katmanlar: ['mini', 'plaka', 'takoz', 'teker'], kamera: { enUzak: 3200, enAlcak: -50 }, sahne: { tezgahY: -60, kur: tezgah },
};
