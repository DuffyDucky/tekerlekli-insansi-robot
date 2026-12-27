// Yeni bölümlerin ortak sayfası: bakış hesabı, halkalar, oklar, sayaç ve canlı ölçü yazıları (../kabuk.js kancaları). Bölüm o ile kendine özel olanı verir:
//   K (sabit bakışlar: bitis zorunlu), yon(is, S) → [yön, en az uzaklık], cevre(is, dunya) → görünmesi gereken ek noktalar, yazilar({ t, ekle, E, S, l, is, serbest }) → ek yazılar, mini(dunya) → { nokta, yon, uzak }, yonler(is, S) → [[yazı, yer], …] (sahnede sabit ÖN / ARKA / SAĞ / SOL), bittiEk, bittiOnce, tuzak, hazirla, hesap
import * as THREE from 'three';
import { V } from '../yardim.js';
import { nesneOf, sayi } from '../makine.js';

const TURUNCU = '#ff6a2b', MAVI = '#4db4ff', YESIL = '#3ddc84', AYAK = new THREE.Quaternion();
const GIDER = ['tasi', 'kaydir', 'dokun', 'cevir'];
export function ortakSayfa(X, o) {
  const { B, sahne, montaj, kamera, dunya, etk, arayuz, veri, H } = X, buyuk = B.buyuk;
  /** Önerilen iş dışında da seçilebilen yerler hep birlikte görünür: hangisi olduğunu kullanıcı bulur */
  const secim = (n) => (n.startsWith('alyan') && !o.hepGoster?.(n, montaj.S) ? [] : B.hedefler(n, montaj.S)), yerinde = (is) => dunya.yerinde?.(is, montaj.S);
  /** ev bakışında P noktalarının hepsi boş alanda mı (kamera.sigdir ile aynı izdüşüm) */
  function sigar(ev, P, kutu, h, ust, pay) { const b = V(...ev.bak), n = V(...ev.konum).sub(b), d = n.length(); n.divideScalar(d); const r = V(0, 1, 0).cross(n).normalize(), u = n.clone().cross(r), f = h / 2 / Math.tan(sahne.kam.fov * Math.PI / 360), w = sahne.kam.aspect * h; return P.every((p) => { const v = p.clone().sub(b), z = d - v.dot(n), x = w / 2 + v.dot(r) / z * f, y = h / 2 - ust - v.dot(u) / z * f; return z > 0 && x > kutu[0] - pay && x < kutu[2] + pay && y > kutu[1] - pay && y < kutu[3] + pay; }); }
  let sonYon = '';
  function bakis(is) {
    const S = montaj.S, sb = o.sabit?.(is, S); if (sb) return sb; const [yon, enAz] = o.yon(is, S), n = nesneOf(is, S), q = dunya.n[dunya.somut(n)], es = q?.h && [q.p.clone(), q.q.clone()]; if (es) { q.p.copy(q.h.p); q.q.copy(q.h.q); } const P = [dunya.tut(n).clone()]; if (es) { q.p.copy(es[0]); q.q.copy(es[1]); }
    if (GIDER.includes(is.el) && !yerinde(is)) { P.push(dunya.hedefNokta(is.hedef, n).clone()); for (const h of secim(n)) P.push(dunya.hedefNokta(h, n).clone()); } if (is.tip === 'toplu') for (const c of dunya.toplu(is, S)) P.push((c.bas || c.yuz.p).clone()); P.push(...(o.cevre?.(is, dunya, S) || []));   // yön yazıları ayrıca eklenmez: çerçevenin hemen dışında dururlar
    const k = arayuz.kart.querySelector('.govde').getBoundingClientRect(), h = sahne.h, w = sahne.w, mw = arayuz.miniKap.offsetWidth; const kutu = [mw * 0.4 + 70 + (o.solPay?.(is) || 0), arayuz.ustAlt() + (is.el === 'cevir' ? 92 : 70), w - mw - 74, Math.min(k.height ? k.top : h, h - 170) - 50], ad = JSON.stringify([yon, enAz, w, h]), e = kamera.ev && !kamera.ev.asil ? kamera.ev : kamera.ev?.asil;
    if (ad === sonYon && e && sigar(e, P, kutu, h, h * 0.055, 26)) return e;   /* aynı türden iş, her şey zaten görünüyor: görüntü oynamasın */ sonYon = ad; return kamera.sigdir(yon, P, kutu, h, h * 0.055, enAz);
  }
  function ustCiz(t, dt) {
    arayuz.temizle(); const et = [], E = (p) => etk.ekran(p), ekle = (yazi, p, sinif = '', dx = 0, dy = 0) => { const q = E(p); if (q.z < 1) et.push({ yazi, x: q.x + dx, y: q.y + dy, sinif }); }, S = montaj.S, l = etk.el || etk.bekleyen, on = montaj.oneri(), is = on?.is, bitir = () => { arayuz.kacin = et; arayuz.etiket(et); };
    const ctx = { t, et, E, ekle, S, l, is, arayuz, dunya, sayi, H, YESIL, MAVI, TURUNCU }; o.herZaman?.(ctx); if (H.tuzak) { o.tuzakCiz?.(ctx); return bitir(); } if (l?.faz === 'incele') { incele(l, et, E, t); return bitir(); } if (!on || H.devamEt) return bitir();
    const n = nesneOf(is, S), parlak = performance.now() - (arayuz.retT || -1e9) < 3000 ? 1 : 0.55, serbest = !etk.kilit && !l && !kamera.ucus && !dunya.oynuyor; if (serbest) etk.gosterT += dt; const g = Math.min(1, etk.gosterT * 3); ctx.serbest = serbest && g > 0; ctx.n = n;
    if (ctx.serbest) {
      const q = E(dunya.tut(n)), gen = is.el === 'incele' || is.el === 'it' ? 32 : 24; arayuz.halka(q.x, q.y, gen, TURUNCU, t, g); const ad = dunya.askida?.id === n ? 'Elinde: ' + B.cumleAdi(n) : buyuk(B.cumleAdi(n)), w = ad.length * 3.7 + 12, L = GIDER.includes(is.el) && !yerinde(is) ? secim(n) : null, hep = L && (L.length > 1 ? L : [is.hedef]), mavi = (hep || []).map((h) => E(dunya.hedefNokta(h, n))), yer = [...(o.adYer?.(is, gen, w) || []), [0, gen + 22], [-gen - 14 - w, 0], [gen + 14 + w, 0], [0, -gen - 22]].filter(([x, y]) => !arayuz.panelde(q.x + x - w, q.y + y, 12) && !arayuz.panelde(q.x + x + w, q.y + y, 12)), okUcu = is.el === 'cek' ? etk.yonPx(dunya.tut(n), dunya.cekYol(is, dunya.somut(n)).yon) : null, engeller = okUcu ? [{ x: q.x + okUcu.x * 62, y: q.y + okUcu.y * 62 }] : mavi, [dx, dy] = yer.find(([x, y]) => engeller.every((c) => Math.abs(c.x - q.x - x) > w + 24 || Math.abs(c.y - q.y - y) > 36)) || yer[0] || [0, -gen - 22];   /* ad, mavi hedefin üstüne yazılmaz */ if (g > 0.5) et.push({ yazi: ad, x: q.x + dx, y: q.y + dy, sinif: 'kucuk' }); const nk = [[q.x, q.y, gen + 8, gen + 8], [q.x + dx, q.y + dy, w, 13]];
      if (hep) { for (const c of mavi) { arayuz.halka(c.x, c.y, hep.length > 5 ? 13 : 19, MAVI, undefined, parlak * g); nk.push([c.x, c.y, 26, 26]); } }
      arayuz.mesajKac(nk); if (is.el === 'cek' || is.el === 'it') { const y = etk.yonPx(dunya.tut(n), is.el === 'cek' ? dunya.cekYol(is, dunya.somut(n)).yon : dunya.itYon(is)); if (is.el === 'cek') arayuz.ok(q.x, q.y, y.x, y.y, 50, TURUNCU, t); else for (const s of [1, -1]) arayuz.ok(q.x, q.y, y.x * s, y.y * s, 34, TURUNCU, t); }
    }
    if (l && l === etk.bekleyen) { const p = E(l.faz === 'kay' ? dunya.kayUc?.(l) || dunya.tutId(l) : etk.merkez(l)), r = l.faz === 'cevir' ? 66 : 38; arayuz.mesajKac([[p.x, p.y, r, r], [p.x, p.y + (l.faz === 'cevir' ? 86 : 48), 60, 13]]); }   /* yarıda bekleyen parçanın üstüne bildirim binmesin */
    if (l?.faz === 'tasi' && l.H.length) { const bu = n === l.nesne && l.H.includes(is.hedef) ? is.hedef : l.h, L = (l.nesne.startsWith('alyan') && !o.hepGoster?.(l.nesne, S)) || l.H.length < 2 ? [bu] : l.H; for (const h of L) { if (!h) continue; const p = E(dunya.hedefNokta(h, l.nesne)); arayuz.halka(p.x, p.y, L.length > 5 ? 13 : 19, h === l.red ? '#ff4b3a' : MAVI, L.length > 1 && h !== l.h ? undefined : t); } }
    if (l?.faz === 'kay') { const p = E(dunya.kayUc?.(l) || dunya.tutId(l)), y = etk.yonPx(l.a, l.yon); if (!l.oto) { arayuz.ilerleme(p.x, p.y, 30, l.k, YESIL); if (l.k < 1) arayuz.ok(p.x, p.y, y.x, y.y, 46, TURUNCU, t); } if (l.is.olc) et.push({ yazi: `${sayi(l.k * l.boy)} mm`, x: p.x, y: p.y - 48, sinif: l.k >= 1 ? 'iyi' : 'olcu' }); if (l === etk.bekleyen) et.push({ yazi: 'basılı tut, sür', x: p.x, y: p.y + 48, sinif: 'kucuk' }); }
    if (l?.faz === 'it') { const p = E(dunya.tutId(l)), y = etk.yonPx(l.a, l.yon), s = -Math.sign(l.mm) || 1; arayuz.ilerleme(p.x, p.y, 32, l.k, YESIL); et.push({ yazi: 'yavaşça it', x: p.x, y: p.y + 50, sinif: 'kucuk' }); if (Math.abs(l.mm) > l.is.pay) arayuz.ok(p.x, p.y, y.x * s, y.y * s, 40, TURUNCU, t); }
    if (l?.faz === 'cek') { const p = E(dunya.tutId(l)), y = etk.yonPx(l.a, l.yon); arayuz.ilerleme(p.x, p.y, 34, l.k || 0, YESIL); arayuz.ok(p.x, p.y, y.x, y.y, 50, TURUNCU, t); }
    if (l?.faz === 'cevir' && !l.oto) { const q = E(l.bas), s = etk.yuzYon(l), R = 60; arayuz.ilerleme(q.x, q.y, R, l.k, YESIL); arayuz.okBasi(q.x, q.y, R, s, l === etk.bekleyen ? '#fff' : TURUNCU, t); if (l === etk.bekleyen) et.push({ yazi: 'basılı tut, daire çiz', x: q.x, y: q.y + 86, sinif: 'kucuk' }); if (l.tp) et.push({ yazi: `${Math.min(l.tp.length, (l.sira || 0) + (l.k >= 1 ? 0 : 1))} / ${l.tp.length} · hızlandırıldı`, x: q.x, y: q.y - 82, sinif: 'olcu' }); else if (l.arac && l.k > 0.72) et.push({ yazi: 'sertleşiyor', x: q.x, y: q.y - 82, sinif: 'kucuk' }); else if (l.is.tip === 'kilit') et.push({ yazi: `${Math.round(l.k * 90)}°`, x: q.x, y: q.y - 82, sinif: 'olcu' }); }
    o.yazilar?.(ctx); for (const [yazi, p] of o.yonler?.(is, S) || []) { const q = E(p); if (q.z < 1 && !arayuz.panelde(q.x, q.y, 16)) et.push({ yazi, x: q.x, y: q.y, sinif: 'yonet' }); }
    if (etk.sanal || etk.klavye) arayuz.el(etk.p.x, etk.p.y, !!etk.el); bitir();
  }
  function incele(l, et, E, t) {
    const s = E(l.orta), w = etk.inceleYol(l), yakin = w.kalan < 26; if (l.buldu) { o.buldu?.(l, et, E); return; } if (l.k > 0.02) arayuz.ilerleme(etk.p.x, etk.p.y, 22, l.k, MAVI); if (w.kalan > 0) arayuz.ok(s.x + w.x * 56, s.y + w.y * 56, w.x, w.y, yakin ? 34 : 62, yakin ? YESIL : TURUNCU, t); if (yakin) et.push({ yazi: w.kalan > 0 ? 'az kaldı' : o.bakYazi?.(l) || 'işte burası', x: s.x, y: s.y + 90, sinif: 'iyi' });
  }
  /** Vidanın başını hiçbir parçanın kapatmadığı yan (yoksa ilki) */
  const isin = new THREE.Raycaster(); function acikYan(p, d, id) { const L = (Math.abs(d.y) > 0.7 ? [[0.35, 0, 0.9], [-0.35, 0, 0.9], [0.9, 0, 0.35], [-0.9, 0, 0.35], [0.35, 0, -0.9], [-0.35, 0, -0.9]] : [[0, 0.75, 0.25], [0, 0.75, -0.25], [0.25, 0.75, 0], [-0.25, 0.75, 0], [0, -0.75, 0.25], [0, -0.75, -0.25]]).map((a) => V(...a)); return L.find((y) => { const k = p.clone().addScaledVector(d, 92).addScaledVector(y, 62), u = p.clone().sub(k), m = u.length(); isin.set(k, u.normalize()); return Object.values(dunya.n).every((o) => { if (!o.g.visible || o.id === id) return true; const h = isin.intersectObject(o.g, true).find((q) => q.object.visible); return !h || h.distance > m - 9; }); }) || L[0]; }
  /** Toplu sıkarken alyanın o anda girdiği vida köşede yakından: uzaktan 16 vida seçilmiyordu */
  function yakinVida() { const l = etk.el || etk.bekleyen; if (!l?.tp || H.tuzak) return null; const n = l.tp.length, i = Math.min(n - 1, l.sira || 0), c = l.tp[i], p = c.bas || c.yuz.p, d = c.d || c.yuz.d, yan = ((l.yanlar ??= {})[i] ??= acikYan(p, d, l.id)); return { bas: 'Çevrilen vida', yazi: `${i + 1} / ${n}`, konum: p.clone().addScaledVector(d, 92).addScaledVector(yan, 62), bak: p.clone(), goster: [], sakla: [] }; }
  return {
    K: o.K, bitis: o.K.bitis, ayniBakis: true, bakis, ustCiz, tuzak: o.tuzak, arka: () => o.arka?.() || yakinVida(), cevirVar: (is) => !!o.cevirVar?.(is, montaj.S), ac() { arayuz.yatikYaz(false); o.ac?.(); },
    minik() { const m = o.mini(dunya, montaj.S); return arayuz.mini?.slice(0, 1).map((k) => ({ kutu: k, dur: { don: m.don || AYAK, yon: m.yon || V(1.15, 0.5, 1.9), nokta: m.nokta, yazilar: m.yazilar || [['ÖN', V(0, 330, 330)], ['SAĞ', V(430, -90, 60)], ['', m.nokta]], uzak: m.uzak || 3 } })); },
    /** Öneri değişti: ölçü bitince yerinde bekletilen parça serbest */
    hazirla(x) { B.durum.S = montaj.S; if (!etk.el && !etk.bekleyen) dunya.serbest.clear(); o.hazirla?.(x); },
    /** Sıradakinden başka bir iş yapıldıysa söz onu adıyla söyler ve sıradakini verir */
    soz: (r, l) => (!l.onceki || l.onceki === r.is.id ? null : B.sirasiz(r.is, montaj.isAl(l.onceki), montaj.oneri()?.is, montaj.S, veri)),
    bittiOnce(r, l) { if (r.is.olc || r.is.el === 'dokun') dunya.serbest.add(l.id); o.bittiOnce?.(r, l); },
    bittiEk(r, l, gs) { const e = o.bittiEk?.(r, l, gs) || {}, bekle = r.is.olc || r.is.el === 'dokun' ? 1500 : r.is.el === 'it' ? 1000 : l.oto ? 260 : 560; return { sure: Math.max(gs ? 1500 : 0, bekle), ...e }; },
    yaklasYok: (l) => !!l.oto || !!l.tp || !!o.yaklasYok?.(l), yaklasUzak: (l) => o.yaklasUzak?.(l) ?? 260, hesap: o.hesap, hesapSon: o.hesapSon, basla: o.basla, git: o.git || {},
  };
}
