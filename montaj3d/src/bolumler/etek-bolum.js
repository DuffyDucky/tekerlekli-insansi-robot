// 11. bölümün tanımı ve sayfaya özel yanı: bakışlar, numaralar, yazılar. Kurallar etek.js, dünya etek-dunya.js, bant kalıbı kabuk-*.js, ortak sayfa ortak-sayfa.js.
import * as THREE from 'three';
import { V } from '../yardim.js';
import * as K from './etek.js';
import { braketDeligi, dudakNo, vidali, vidaAl, takili } from './kabuk-kalip.js';
import { kabukEtk } from './kabuk-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { ALYAN } from '../duzeltme.js';
import { EtekDunya, tezgah } from './etek-dunya.js';
import { numaraCiz, kenarYaz, bantYeri, delikYeri, bantKose, somunYeri } from './kabuk-dunya.js';
import { OS, NS, BANTLAR, bant, TAKOZ } from './etek-olcu.js';

const durum = { S: null }, SABIT = { bitis: { konum: [880, 430, 560], bak: [120, 60, -230] } }, Etk = kabukEtk(K);
/** İşin bakış yönü ve en az uzaklığı: robotun, üstünde çalışılan bandın olduğu yanından, biraz önden */
const YON = {
  brk: [[1, 0.6, 0.75], 520], som: [[1, 0.55, 0.8], 430], dis: [[1, 0.45, 0.5], 1150], ic: [[1, 0.4, 0.5], 700], tak: [[1, 0.42, 0.7], 700], it: [[1, 0.42, 0.42], 900], vida: [[1, 0.4, 0.6], 480], gor: [[1, 0.28, 0.3], 760], sik: [[1, 0.42, 0.65], 440], son: [[1, 0.35, 0.5], 620],
  'sec:ol': [[1, 0.5, 0.6], 900], 'sec:ns': [[-0.35, 0.5, 1], 900], 'it:ns': [[0.6, 0.45, 1], 900], 'it:ns:2': [[1, 0.4, 0.8], 700], 'vida:ns': [[1, 0.4, 0.75], 480], 'kv:ns': [[1, 0.2, 0.45], 480], 'kv:ns:kalan': [[1, 0.2, 0.45], 480], 'gev:os': [[1, 0.42, 0.5], 440], 'ks:ns': [[1, 0.35, 0.4], 520], 'sik:ns': [[1, 0.25, 0.7], 440], 'tc:ns': [[1, 0.28, 0.5], 760],
};
export const yon = (is) => { const [y, u] = YON[is.id] || YON[is.id.split(':')[0]] || [[1, 0.45, 0.6], 700]; return is.id.endsWith(':ol') ? [[-y[0], y[1], y[2]], u] : [y, u]; };
/** Sahnedeki yön yazıları (CAD: ön +z). s: üstünde çalışılan yan */
export const yonYazi = (c, s = 1, on = false) => [['ÖN', on ? c(110, 300, 330) : c(200 * s, 262, 190)], ['ARKA', c(120 * s, 292, -150)]];
function sayfa(X) {
  X.arayuz.koseKap.classList.add('uzun');
  const { dunya, montaj, etk } = X, c = (x, y, z) => dunya.cad(x, y, z), D = (id) => ({ p: dunya.n[id].p, q: dunya.n[id].q }), KB = (b) => D('kb_' + b.k), simdi = () => K.simdiki(montaj.S), yer = (b) => bantYeri(b, dunya.F), kose = bantKose, adaylar = (is) => (is.el === 'tikla' ? [bant(is.id.split(':')[1]), ...bant(is.id.split(':')[1]).aday.map(bant)] : []), yan = (b) => Math.sign(b.bb[0] + b.bb[3]);
  const cevre = (is) => {
    const [t, k] = is.id.split(':'), b = bant(k) || OS, s = yan(b), o = { brk: () => [c(252, 90, 60), c(252, 150, -60)], som: () => [c(252, 150, 0)], dis: () => [...kose(b, yer(b)), ...kose(b, dunya.masada(1, b))], ic: () => kose(b, { p: dunya.inceleYeri(), q: dunya.inceleSon('ic') }), tak: () => kose(b, yer(b)), it: () => (is.parca ? kose(b, yer(b)) : [...kose(b, yer(b)), ...kose(b, dunya.masada(1, b))]), gor: () => [...kose(b, yer(b)), c(TAKOZ.p[0] + 110, 0, 0)], son: () => kose(b, yer(b)), sec: () => adaylar(is).flatMap((q) => kose(q, KB(q))), tc: () => [...kose(b, yer(b)), ...kose(OS, yer(OS)), c(TAKOZ.p[0] + 110, 0, 0)] };
    const n = braketDeligi(b), h = n === null ? null : b.delik.find((d) => d.no === n).p; if (t === 'sik' || t === 'gev') return [c(h[0], 170, h[2] + 60), c(h[0], 40, h[2] - 60), ...(dunya.tut('alyan2').y > dunya.tut('alyan3').y + 40 ? [] : [dunya.tut('alyan3')])]; /* alyan önceki işten elde kaldıysa tepsi çerçeveye alınmaz, bakış yakın kalır */ if (t === 'kv' || t === 'ks') return b.delik.filter((d) => d.is === 'dudak').map((d) => c(d.p[0] + 30 * s, d.p[1], d.p[2])); return o[t]?.() || [];
  };
  /** İki bandın ekrandaki alanları birbirine değiyor mu (kutuları) */
  const kutu2 = (b, d) => { const l = kose(b, d).map((p) => X.etk.ekran(p)), x = l.map((q) => q.x), y = l.map((q) => q.y); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; }, ustUste = (b, a, e, pay = 26) => { const p = kutu2(b, a), q = kutu2(b, e); return p[0] < q[2] + pay && p[2] > q[0] - pay && p[1] < q[3] + pay && p[3] > q[1] - pay; }, somun = (b) => c(...somunYeri(b).p);
  /** Numaralar her karede: eldeki ya da masadaki bant ile saydam yeri (eldeki yaklaşınca saydam yerinkiler gizlenir). Bant takılınca yalnız onda; vidası takılan yeşil */
  let bitenSoz = '';
  /** Ekrandaki her numaranın yeri: bildirim bunların üstüne düşmez */
  const numara = (ctx, b, d, o) => { const no = numaraCiz(ctx, b, d, o), g = o?.yer ? 'yer' : 'bant'; (ctx.arayuz.kacEk ||= []).push(...no.flatMap((n) => [[n.x, n.y, 13, 13, n.no, g], [n.q.x, n.q.y, 9, 9]])); return no; }, takilan = (b, S) => vidali(b).map((d) => d.no).filter((no) => vidaAl(b, S.b[b.k], no) > 0);
  function herZaman(ctx) {
    const { S, l, ekle, is, arayuz, E } = ctx; if (!is) { for (const b of BANTLAR) if (takili(b, S.b[b.k])) ekle(b.eklenen, c((b.bb[0] + b.bb[3]) / 2, b.bb[4], (b.bb[2] + b.bb[5]) / 2), 'kucuk', 0, -14); return; }
    if (is.el === 'tikla') return; const b = simdi(), n = braketDeligi(b), d = KB(b), x = S.b[b.k], elde = l?.nesne === 'kabuk:' + b.k, kay = l?.faz === 'kay' && elde;
    if (kay || dunya.denk > 0) { /* itiş: braket numarası braketin somununa yaklaşır, denk gelince söylenir */ const p = delikYeri(b, n, d).p, q = E(somun(b)), sonu = !kay || (l.is.parca || 0) === b.yolu.length - 1, tam = !kay || (sonu && l.k > 0.97); arayuz.halka(q.x, q.y, 17, tam ? ctx.YESIL : ctx.MAVI); numara(ctx, b, d, { yalniz: [n] }); ekle(tam ? `${n} numara somuna denk geldi` : 'perçin somun', tam ? p : somun(b), tam ? 'iyi' : 'kucuk', 0, 38); return; }
    if (!x.yer && !/^(brk|som)$/.test(is.id)) {
      const inc = l?.faz === 'incele'; if (!inc && is.id !== 'ic' && !(elde && ustUste(b, d, yer(b)))) numara(ctx, b, yer(b), { yer: true, guc: elde ? 1 : 0.92, yalniz: is.id === 'tak' ? [n] : undefined }); if (is.id !== 'tak' || elde) { const no = numara(ctx, b, d); if (inc || elde) kenarYaz(ctx, b, d, no); }
      if (inc && l.is.bak === 'ic' && (l.k > 0 || l.buldu)) { const p = delikYeri(b, n, d).p, q = E(p), k = delikYeri(b, b.delik.filter((h) => h.is === 'gomme').at(1).no, d).p; arayuz.halka(q.x, q.y, 26, ctx.YESIL); ekle('kalın yer', p, 'iyi', 18, 44); ekle('kabartma', k, 'iyi', (E(k).x < q.x ? -1 : 1) * 84, 0); }
      if (!inc && !/^(ic|it:)/.test(is.id)) ekle('bandın yeri', c(150 * yan(b), b.bb[4], 0), 'kucuk', 0, -14);
    } else if (x.yer && l?.faz !== 'cevir') { if (is.id === 'gev:os') numara(ctx, OS, KB(OS), { yalniz: [braketDeligi(OS)] }); else numara(ctx, b, d, { takili: takilan(b, S) }); }
  }
  function yazilar({ ekle, is, l, serbest, arayuz, S, E, t }) {
    if (serbest && bitenSoz) { if (arayuz.mesajK.textContent === bitenSoz) arayuz.mesajKapat(); bitenSoz = ''; }   // biten işin yeşil sözü okundu: yeni işin üstünü örtmesin
    const a = is.id, b = simdi(), [tur] = a.split(':'); if ((a === 'brk' || a === 'som') && l?.faz !== 'cevir') { ekle('perçin somun', somun(OS), 'kucuk', 0, 34); if (!l) ekle('sonra takılacak bant', KB(OS).p, 'kucuk'); }
    if (tur === 'it' && !is.parca && (!l || l.faz === 'tasi')) for (const [k, y] of Object.entries(b.yol)) ekle(y.ad, dunya.hedefNokta(`yol:${b.k}:${k}`, 'kabuk:' + b.k), 'kucuk', 0, /^(ust|sol|sag)$/.test(k) ? -32 : 32);
    if (is.yerinde && (serbest || l?.faz === 'kay')) { const p = dunya.tut('kabuk:' + b.k), q = E(p), y = etk.yonPx(p, V(...b.it).negate()), boy = b.yolu[is.parca][0]; if (serbest) arayuz.ok(q.x, q.y, y.x, y.y, 50, '#ff6a2b', t); ekle(l ? `yerine ${Math.max(0, Math.round(boy * (1 - l.k)))} mm` : `yerine ${boy} mm`, c(b.bb[3], b.bb[4], b.bb[2]), 'olcu', 0, -20); ekle('en son burası, hafif dışa aç (öneri)', delikYeri(b, braketDeligi(b), KB(b)).p, 'kucuk', 152, 2); }
    if (/^(brk|gor)$/.test(a) && serbest) for (const p of a === 'brk' ? dunya.tekerTakozu.slice(0, 1) : dunya.tekerTakozu) ekle('teker takozu', p, 'kucuk', 0, 24);
    if ((tur === 'vida' || a === 'som') && serbest) ekle(`M3×${b.kisa.boy}`, dunya.tut(`kv_${dunya.kvBant(S).k}_${dudakNo(dunya.kvBant(S))[1]}`), 'kucuk', 0, -24); if (tur === 'kv' && serbest) for (const v of BANTLAR) { const id = 'vi_' + v.k; if (dunya.n[id].g.visible && !dunya.takili(id, S)) ekle(`M3×${b.vida.boy}`, dunya.tut(id), 'kucuk', 0, -24); }
    if (/^(sik|gev|ks)$/.test(tur) && serbest) { for (const [id, ad] of [['alyan25', '2,5'], ['alyan3', '3']]) { const n = dunya.n[id], p = V(0, ALYAN[+ad.replace(',', '.')].uzun + 4, 0).applyQuaternion(n.q).add(n.p), q = E(p), m = E(dunya.tut(id)); ekle(ad, p, 'kucuk', Math.sign(q.x - m.x) * 14, 0); } /* kolun ucunda: hangisinin adı olduğu karışmasın */ } if (a === 'gor' && dunya.egik > 0.4) ekle(`yaklaşık ${Math.round(dunya.egik)}° döndü`, c(200, OS.bb[4], 0), 'olcu', 0, -20); if (a === 'gev:os' && !l) ekle('orta sağ', c(200, OS.bb[4], -20), 'kucuk', 0, -14);
  }
  /** Köşedeki yakın görüntü. İç yüze bakarken: bandın braket deliğinden geçen kesiti, kalın yer duvarın yanında. İterken: bandın yerine deliğinin kesiti çizilir, somun denk gelince tam ortasında kalır */
  const goster = (...l) => l.map((grup) => ({ u: { gor: {}, solgun: {} }, grup })), sakla = (b) => [dunya.n['kb_' + b.k].g.userData.ag, dunya.n['kb_' + b.k].g.userData.cizgi, dunya.b[b.k].saydam], arka = () => {
    if (montaj.oneri()?.is.id === 'ic') { const d = KB(OS), { p, n } = delikYeri(OS, braketDeligi(OS), d), y = dunya.profil.userData.yan.clone().applyQuaternion(d.q), m = p.addScaledVector(n, -OS.kalin / 2), [bas, yazi] = K.KOSE.ic(); return { bas, yazi, konum: m.clone().addScaledVector(y, 88), bak: m, goster: goster(dunya.profil), sakla: [...sakla(OS), dunya.n.robot.g] }; }
    const b = dunya.denk > 0 ? dunya.denkB : dunya.kayda && bant(dunya.kayda); if (!b) return null; const q = dunya.b[b.k], p = somun(b), n = V(...somunYeri(b).n), t = n.clone().cross(V(0, 1, 0)); if (t.z < 0) t.negate(); const l = etk.el || etk.bekleyen, [bas, yazi] = K.KOSE.it(b, l?.is?.parca === b.yolu.length - 1 || !l ? l?.k ?? 1 : l.k * 0.79, dunya.denk > 0); return { bas, yazi, konum: p.clone().addScaledVector(n, 33).addScaledVector(t, 11).add(V(0, 8, 0)), bak: p, goster: goster(q.kesit, q.somun), sakla: sakla(b) }; };
  /** Yarıda bırakılan itişin yazısı tutulan yerin hemen üstünde ya da altında; orada numara varsa bandın üstünde */
  const surYeri = (l, E) => { const b = bant(l.nesne.split(':')[1]); if (!b) return null; const t = E(dunya.tutId(l)), no = b.delik.map((h) => E(delikYeri(b, h.no, D(l.id)).p)), y = [-54, 54].map((d) => ({ x: t.x, y: t.y + d })).find((y) => no.every((q) => Math.abs(q.x - y.x) > 100 || Math.abs(q.y - y.y) > 38)); if (y) return y; const q = kose(b, D(l.id)).map(E); return { x: q.reduce((a, p) => a + p.x / q.length, 0), y: Math.min(...q.map((p) => p.y)) - 18 }; };
  const sure = (id) => (id === 'gor' ? { sure: 3600 } : /^(it|sik|ks)/.test(id) ? { sure: 3000 } : /^(brk|som|tc|gev|sec)/.test(id) ? { sure: 2200 } : id === 'son' ? { sure: 1300 } : {});
  return ortakSayfa(X, {
    K: SABIT, yon, cevre, yazilar, herZaman, yonler: (is) => (is.el === 'tikla' ? [] : yonYazi(c, yan(simdi()), simdi().bb[2] > 0)), sabit: () => null, arka, surYeri, esit: (is) => (is.el === 'tikla' ? adaylar(is).map((b) => 'aday:' + b.k).sort() : null), esitYer: (is) => adaylar(is).map((b) => { const [x0, y0, x1, y1] = kutu2(b, KB(b)); return [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * 0.4, (y1 - y0) * 0.4]; }), cevirVar: (is) => K.yonIsi(montaj.S) === is.id, git: { once(x) { if (K.yonIsi(montaj.S) === x.id) montaj.S.yon = 0; } },
    mini: () => { const b = simdi(), s = yan(b), q = b === NS ? c(200, 150, 200) : c(230 * s, 150, 0); return { nokta: q, yon: s < 0 ? V(-1.15, 0.5, 1.9) : undefined, yazilar: [['ÖN', V(0, 330, 330)], [s < 0 ? 'SOL' : 'SAĞ', V(430 * s, -90, 60)], ['', q]] }; }, bittiOnce(r) { dunya.otur(r.is, montaj.S); bitenSoz = K.oldu(r.is, montaj.S); }, bittiEk: (r) => sure(r.is.id), yaklasUzak: () => 300, bakYazi: (l) => (l.is.bak === 'ic' ? 'iç yüzü' : 'dış yüzü'), adYer: (is, g) => (/^(dis|ic|it:|son|sik|gev|ks)/.test(is.id) ? [[0, -g - 20]] : []),
  });
}
/** Ekranda gerçekten görünen kenar deliklerinin numaraları (tarayıcı sınaması sorar): önünde başka parça ve panel yok */
function gorunenDelik({ dunya, sahne, etk, arayuz }) {
  const o = dunya.n.kb_os, d = { p: o.p, q: o.q }, isin = new THREE.Raycaster(), k = sahne.kam.position; return OS.delik.filter((h) => h.is === 'gomme').filter((h) => {
    const { p, n } = delikYeri(OS, h.no, d), a = p.clone().addScaledVector(n, -9), q = etk.ekran(a), r = a.clone().sub(k), u = r.length(); if (q.x < 0 || q.y < 0 || q.x > sahne.w || q.y > sahne.h || arayuz.panelde(q.x, q.y)) return false; isin.set(k, r.normalize()); return Object.values(dunya.n).every((e) => { if (!e.g.visible) return true; const c = isin.intersectObject(e.g, true).find((x) => x.object.isMesh && x.object.visible); return !c || c.distance > u - 8; });
  }).map((h) => h.no);
}
export const ETEK = {
  kimlik: 'etek', no: 11, ad: 'Etek', kartAd: K.kartAd, tamam: K.tamam, bitmisSoz: K.bitmisSoz, cumle: 'Robotun altını saran eteğin bantlarını biçiminden tanır, yerine iter ve vidalarsın. Şimdilik üç bant hazır: orta sağ, orta sol ve ön sağ.', once: 'Kabuktan önce bitecekler: kafa (10. bölüm, daha hazır değil), kablaj 12, 13, 14 ve ilk enerji (kablaj 17). Bu bölümü şimdiden deneyebilirsin.', anahtar: 'lale-montaj3d-etek', durum, govdeCad: true, gorunenDelik,
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: EtekDunya, Etk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, tiklanir: K.tiklanir, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.brk, zemin: (n) => n === 'tepsi' || n === 'robot', imlecYok: (n) => n === 'tepsi' || n === 'robot', mini: ['Robotta burası'], katmanlar: ['mini', 'plaka', 'takoz', 'teker'], kamera: { enUzak: 3200, enAlcak: -50 }, sahne: { tezgahY: -60, kur: tezgah },
};
