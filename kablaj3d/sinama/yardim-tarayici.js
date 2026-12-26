// Tarayıcı denemesi için küçük fare yardımcıları (sayfaya elle eklenir; simülasyonun parçası değildir). Koordinatlar CSS pikseli.
(() => {
  const F = (t, x, y) => document.querySelector('canvas').dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, button: 0, buttons: t === 'pointerup' ? 0 : 1, pointerId: 1, bubbles: true })), Z = (ms) => new Promise((r) => setTimeout(r, ms)), G = __sinama;
  const Y = async (x0, y0, x1, y1, ms = 500) => { const n = Math.max(3, ms / 33 | 0); for (let i = 1; i <= n; i++) { F('pointermove', x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); await Z(33); } };
  const I = () => G.isler()[0], bekle = async (f, ms = 9000) => { const t = performance.now(); while (!f() && performance.now() - t < ms) await Z(40); };
  const hazir = () => bekle(() => !G.etk.kilit && !G.kamera.ucus && !G.dunya.oturuyor && I() && isFinite(I().tut.x)), bas = async (x, y) => { F('pointermove', x, y); await Z(60); F('pointerdown', x, y); await Z(120); };
  /** Bir insan bu noktayı görüp basabilir mi? Pencerenin içinde (12 px pay), üstündeki öge sahne tuvali, önünde opak alet yok. Sorun yoksa null */
  const gorunur = (x, y, id) => {
    x = Math.round(x); y = Math.round(y); if (!(x >= 12 && y >= 12 && x <= innerWidth - 12 && y <= innerHeight - 12)) return `ekran dışı (${x},${y})`;
    const el = document.elementFromPoint(x, y); if (el !== G.sahne.tuval) return `üstünde ${(el?.closest?.('[class]')?.className || el?.tagName || '?')} (${x},${y})`; if (!id) return null;
    const D = G.dunya, E = G.etk, p0 = E.p, uz = D.tutma(id).distanceTo(E.kam.position), kendi = E.agac(id), on = []; let bos = 0;
    for (const [dx, dy] of [[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7]]) { E.p = { x: x + dx, y: y + dy }; const r = E.isin().clone(); let ort = null; for (const [ad, p] of [...Object.entries(D.alet).map((q) => ['alet:' + q[0], q[1]]), ...Object.entries(D.prob).map((q) => ['prob:' + q[0], q[1]])]) { if (ad === id || id === 'kadran' && ad === 'alet:multimetre' || !p.grup.visible || p.u.gor.value < 0.5 || p.u.solgun.value > 0.5) continue; E.ray.ray.copy(r); const h = E.ray.intersectObject(p.grup, true)[0]; if (h && h.distance < uz - 2) { E.ray.ray.copy(r); const k = kendi && E.ray.intersectObject(kendi, true)[0]; if (!k || k.distance > h.distance) ort = ad; } } if (ort) on.push(ort); else bos++; }
    E.p = p0; return bos < 3 ? `önünde ${on[0]} (${x},${y})` : null;
  };
  window.T = { F, Z, Y, I, hazir, bas, gorunur,
    /** Sıradaki işin tutma noktası görünür ve basılır mı (null: evet) */
    tutGor() { const i = I(); return i ? gorunur(i.tut.x, i.tut.y, i.nesne) : null; }, B: () => JSON.stringify([G.durum().id, G.durum().biten.length, G.durum().faz, G.durum().mesaj, G.hatalar.slice(0, 2)]),
    /** sıradaki işi gerçek fare olaylarıyla yapar: tur başına ayrı hareket */
    async is() {
      await hazir(); await Z(350); { const g = this.tutGor(); if (g) { (window.GORUNMEZ ||= []).push(G.durum().id + ' ' + G.durum().biten.length + ': ' + g); return 'KALDI görünmüyor: ' + g; } } const i = I(), t = [i.tut.x, i.tut.y], h = i.nereye && [i.nereye.x, i.nereye.y], D = G.dunya, E = G.etk;
      if (i.tur === 'don') { const d = D.donen(i.nesne), c = E.ekran(d.orta), a0 = Math.atan2(t[1] - c.y, t[0] - c.x), R = Math.max(50, Math.hypot(t[0] - c.x, t[1] - c.y)); await bas(...t); for (let q = 0; E.el && q < d.hedef + 0.5; q += 0.12) { F('pointermove', c.x + Math.cos(a0 + q * (d.yon || 1)) * R, c.y + Math.sin(a0 + q * (d.yon || 1)) * R); await Z(33); } if (E.el) F('pointerup', ...t); }
      else if (i.tur === 'cek') { const y = E.cekYon(i.nesne); await bas(...t); await Y(...t, t[0] + y.x * 135, t[1] + y.y * 135, 900); await Z(400); F('pointerup', t[0] + y.x * 135, t[1] + y.y * 135); }
      else if (i.tur === 'bul') { await bas(...t); let [x, y] = t; for (let k = 0; k < 90 && E.el && !E.el.buldu; k++) { const p = i.nesne === 'motor' ? D.motorP : D[i.nesne], kk = D.ekranda(0, 0), n = p.uc(G.motor.adim.incele.uc).yon.negate(), c = kk.f.clone().negate(), v = n.clone().cross(c); x += Math.max(-9, Math.min(9, v.dot(kk.t) * 40)); y += Math.max(-9, Math.min(9, v.dot(kk.r) * 40)); F('pointermove', x, y); await Z(33); } F('pointerup', x, y); }
      else if (i.tur === 'cevir') { const m = D.alet.multimetre, c = E.ekran(m.oynar.kadran.getWorldPosition(D.isik.position.clone())), f = ((m.m.kademe[i.hedef] - D.kadranHedef + 540) % 360 - 180) * Math.PI / 180, a0 = Math.atan2(t[1] - c.y, t[0] - c.x); await bas(...t); for (let k = 0; k <= 1.001 && E.el; k += 0.05) { F('pointermove', c.x + Math.cos(a0 + f * k) * 50, c.y + Math.sin(a0 + f * k) * 50); await Z(33); } await Z(700); F('pointerup', c.x, c.y); }
      else if (i.tur === 'kaydir') { const u = E.ekran(E.ekYeri); await bas(...t); await Y(...t, u.x - 6, u.y, 900); await Z(200); F('pointerup', u.x - 6, u.y); }
      else if (i.tur === 'bas') { await bas(...t); await bekle(() => !E.el, 1500); F('pointerup', ...t); }
      else if (i.tur === 'evir') { const y = D.evirYon?.(i.nesne) || { x: 1, y: 0 }, u = [t[0] + 110 * y.x, t[1] + 110 * y.y]; await bas(...t); await Y(...t, ...u, 700); F('pointerup', ...u); await bekle(() => !E.el, 1500); }
      else if (i.tur === 'ayarla') { await bas(...t); if (h && E.el?.faz === 'tasi') { await Y(...t, ...h, 800); await bekle(() => E.el?.faz === 'ayar', 1500); } if (E.el?.faz === 'ayar') await this.ayarla(); }
      else if (i.tur === 'gez') { await bas(...t); await bekle(() => !E.el, 26000); F('pointerup', ...t); }
      else if (i.tur === 'gecir' || i.tur === 'olc' && G.motor.adim.gezdir) { const no = G.motor.no; await bas(...t); let y = t; const nes = i.nesne; for (let k = 0; k < 8 && E.el && G.motor.no === no && I().nesne === nes; k++) { const n = I(), p = [n.nereye.x, n.nereye.y], b = G.motor.biten.length; await Y(...y, ...p, 800); y = p; for (let d = 0; d < 3 && E.el && i.tur === 'olc' && G.motor.biten.length === b; d++) { const c = E.isaret(E.el), z = [y[0] + p[0] - c.x, y[1] + p[1] - c.y]; if (Math.hypot(z[0] - y[0], z[1] - y[1]) < 3) break; await Y(...y, ...z, 200); y = z; } /* kısa yolda ucun imlece göre kayıklığı sönmez; insan gibi göz kararı düzeltir */ await bekle(() => !E.el || G.motor.biten.length !== b || G.motor.no !== no, 2500); } F('pointerup', ...y); }
      else { await bas(...t); await Y(...t, ...h, 800); await Z(350);
        if (E.el?.faz === 'cevir') { const c = h, yon = i.tur === 'gevset' ? -1 : 1; await Y(...h, h[0] + 78, h[1], 200); for (let a = 0; E.el && a < 14; a += 0.22) { F('pointermove', c[0] + Math.cos(a * yon) * 78, c[1] + Math.sin(a * yon) * 78); await Z(33); } }
        else if (E.el?.faz === 'soy') { const y = E.yonPx(E.el.h.konum, E.el.h.telYon); await Z(250); await Y(...h, h[0] + y.x * 140, h[1] + y.y * 140, 600); }
        else if (E.el?.faz === 'tut') await bekle(() => !E.el, 6000); if (i.tur === 'olc') await Z(600); F('pointerup', ...h); }
      return this.B();
    },
    /** elindeki ayarı ekrana bakar gibi çevirir: hedefe yaklaştıkça yavaşlar, bandın içinde bırakır */
    async ayarla(hedef) { const D = G.dunya, E = G.etk, l = E.el, c = E.ekran(l.h.konum), son = hedef ?? D.ayarHedef(G.motor.acik[0]), oran = D.ayarOran(l); let a = Math.atan2(E.p.y - c.y, E.p.x - c.x); if (Math.hypot(E.p.x - c.x, E.p.y - c.y) < 40) { a = 0; await Y(E.p.x, E.p.y, c.x + 78, c.y, 200); } for (let k = 0; k < 700 && E.el === l; k++) { const f = (son - l.deger) / oran * 2 * Math.PI; if (Math.abs(f) < 0.03) break; a += Math.sign(f) * Math.min(0.24, Math.max(0.02, Math.abs(f) * 0.7)); F('pointermove', c.x + Math.cos(a) * 78, c.y + Math.sin(a) * 78); await Z(33); } await Z(250); F('pointerup', c.x + Math.cos(a) * 78, c.y + Math.sin(a) * 78); },
    /** adım değişene ya da iş bitene dek; ölçüm panelinde Devam, soruda cevap gerçek düğmeyle */
    async adim(cevap = 'Parça gelince') { const no = G.motor.no, b = G.motor.biten.length; await this.is(); await bekle(() => G.motor.no !== no || G.motor.biten.length !== b, 4000); for (let k = 0; k < 400 && G.etk.kilit; k++) { const d = [...document.querySelectorAll('.bekler .devam, .soru.acik button')].find((x) => x.offsetWidth && (x.classList.contains('devam') || x.textContent.includes(cevap))); if (d) { await Z(700); d.click(); } await Z(50); } return this.B(); },
  };
})();
// Yarı yolda durup bakmak için: T.tasi(kesir) tutar ve taşır, bırakmaz; T.cek(px) çekerken durur; T.birak() bırakır
T.tasi = async (f = 0.5, dx = 0, dy = 0) => { await T.hazir(); await T.Z(400); const i = T.I(), t = [i.tut.x, i.tut.y], h = [i.nereye.x, i.nereye.y]; await T.bas(...t); const p = [t[0] + (h[0] - t[0]) * f + dx, t[1] + (h[1] - t[1]) * f + dy]; await T.Y(...t, ...p, 700); await T.Z(700); T.son = p; return JSON.stringify([i.nesne, i.hedef, __sinama.etk.el?.faz]); };
T.cek = async (px = 45) => { const G = __sinama; await T.hazir(); await T.Z(500); const i = T.I(), y = G.etk.cekYon(i.nesne); await T.bas(i.tut.x, i.tut.y); T.son = [i.tut.x + y.x * px, i.tut.y + y.y * px]; await T.Y(i.tut.x, i.tut.y, ...T.son, 500); await T.Z(700); return JSON.stringify([i.nesne, G.etk.el?.faz, G.etk.el?.k]); };
T.birak = () => T.F('pointerup', ...T.son);
T.gor = async (id, f, dx, dy) => { if (__sinama.etk.el) T.birak(); __sinama.git(id); return f === undefined ? (await T.hazir(), await T.Z(700), T.B()) : T.tasi(f, dx, dy); };
/** Sıradaki işi yarıda keser. oran: ne kadarı yapılsın; bicim: 'birak' (tuşu bırak), 'blur' (pencere odağı gitti), 'elde' (bırakmadan). Dönen: [tur, faz, k] */
T.yarim = async (oran = 0.45, bicim = 'birak', ters = false) => {
  const G = __sinama, E = G.etk, D = G.dunya, { F, Z, Y, bas } = T; for (let k = 0; k < 200 && E.sanal; k++) await Z(20); /* önceki gösteri tam bitsin */ await T.hazir(); await Z(350); const i = T.I(), t = [i.tut.x, i.tut.y], h = i.nereye && [i.nereye.x, i.nereye.y]; let p = t, c, faz; const no = G.motor.no, b = G.motor.biten.length, bitti = () => G.motor.no !== no || G.motor.biten.length !== b, cember = async (c, a0, top, R, yon = 1) => { for (let q = 0; E.el && q < top; q += 0.14) { p = [c.x + Math.cos(a0 + q * yon) * R, c.y + Math.sin(a0 + q * yon) * R]; F('pointermove', ...p); await Z(33); } };
  await bas(...t); faz = E.el?.faz;
  if (faz === 'don') { const d = D.donen(i.nesne); c = E.ekran(d.orta); await cember(c, Math.atan2(t[1] - c.y, t[0] - c.x), d.hedef * oran, Math.max(50, Math.hypot(t[0] - c.x, t[1] - c.y)), d.yon || (ters ? -1 : 1)); }
  else if (faz === 'cek') { const y = E.cekYon(i.nesne); p = [t[0] + y.x * 85 * oran, t[1] + y.y * 85 * oran]; await Y(...t, ...p, 500); }
  else if (faz === 'incele') { const s = ters ? -1 : 1; p = [t[0] + 60 * s, t[1] + 10]; await Y(...t, ...p, 600); await Z(500); }
  else if (faz === 'kadran') { const m = D.alet.multimetre; c = E.ekran(m.oynar.kadran.getWorldPosition(D.isik.position.clone())); const f = ((m.m.kademe[i.hedef] - D.kadranHedef + 540) % 360 - 180) * Math.PI / 180; await cember(c, Math.atan2(t[1] - c.y, t[0] - c.x), Math.abs(f) * oran, 50, Math.sign(f) * (ters ? -1 : 1)); }
  else if (faz === 'kaydir') { const u = E.ekran(E.ekYeri); p = [t[0] + (u.x - t[0]) * oran, t[1] + (u.y - t[1]) * oran]; await Y(...t, ...p, 700); }
  else if (faz === 'evir') { const y = D.evirYon?.(i.nesne) || { x: 1, y: 0 }; p = [t[0] + 150 * oran * y.x, t[1] + 150 * oran * y.y]; await Y(...t, ...p, 500); }
  else if (faz === 'gez') await Z(2500);
  else if (faz === 'tasi') {
    const yerinde = ['gevset', 'sik', 'soy', 'lehim', 'isit', 'isitbakir', 'isaret', 'ayarla'].includes(i.tur);
    if (!yerinde) { p = [t[0] + (h[0] - t[0]) * oran, t[1] + (h[1] - t[1]) * oran]; await Y(...t, ...p, 500); }
    else { p = h; await Y(...t, ...h, 700); for (let k = 0; k < 40 && E.el && E.el.faz === 'tasi'; k++) await Z(33); }
  }
  faz = E.el?.faz || faz; const l = E.el; if (l) {
    if (faz === 'cevir') { c = E.ekran(l.h.konum); await Y(...p, c.x + 78, c.y, 200); await cember(c, 0, 7.6 * oran, 78, i.tur === 'gevset' ? -1 : 1); }
    else if (faz === 'soy') { const y = E.yonPx(l.h.konum, l.h.telYon); await Z(250); const q = [p[0] + y.x * 64 * oran, p[1] + y.y * 64 * oran]; await Y(...p, ...q, 400); p = q; }
    else if (faz === 'tut') await Z((G.motor.adim.sure || 1500) * oran / G.etk.hiz);
    else if (faz === 'ayar') { const son = D.ayarHedef(G.motor.acik[0]), bas0 = l.deger, kalan = (son - bas0) / D.ayarOran(l) * 2 * Math.PI; c = E.ekran(l.h.konum); await Y(...p, c.x + 78, c.y, 200); await cember(c, 0, Math.min(12, Math.abs(kalan) * oran), 78, Math.sign(kalan) || 1); }
  }
  const r = [i.tur, faz, +(l?.k || 0).toFixed(2), bitti()]; if (bicim === 'birak') F('pointerup', ...p); else if (bicim === 'blur') window.dispatchEvent(new Event('blur')); T.son = p; await Z(bicim === 'elde' ? 30 : ters ? 60 : 900); r[3] = bitti(); return r;
};
/** Yarıda bırakılan işi "Bana göster" (tus: G tuşu, değilse düğmenin kendisi) sonuna götürüyor mu? Dönen: { tur, faz, k, bicim, oldu, sn } */
T.yarimGoster = async (oran, bicim, ters, tus, sinir = 14000) => {
  const G = __sinama, no = G.motor.no, b = G.motor.biten.length, id = G.durum().id, oldu = () => G.motor.no !== no || G.motor.biten.length !== b, y = await T.yarim(oran, bicim, ters), s = { is: `${id}/${b}`, tur: y[0], faz: y[1], k: y[2], bicim, ters: !!ters, tus: !!tus, yarimdaBitti: y[3], oldu: y[3] }; if (y[3]) return s;
  const t0 = performance.now(), l = G.etk.bekleyen || (bicim === 'elde' && ['cevir', 'soy', 'ayar'].includes(G.etk.el?.faz) ? G.etk.el : null); /* aleti yerinde bekleyen iş: baştan değil, kaldığı yerden bitmeli */ if (tus) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'g', bubbles: true })); else [...document.querySelectorAll('button')].find((x) => /Bana göster/.test(x.textContent)).click();
  let geri = 0; while (!oldu() && performance.now() - t0 < (y[1] === 'gez' ? 26000 : sinir)) { if (l && G.etk.el && G.etk.el !== l) geri = 1; await T.Z(30); } s.oldu = oldu(); s.sn = +((performance.now() - t0) / 1000).toFixed(1); s.bastan = geri; if (!s.oldu) { s.k2 = G.etk.bekleyen?.k ?? G.etk.el?.k ?? null; s.mesaj = G.durum().mesaj; } if (bicim === 'elde') T.F('pointerup', ...T.son); return s;
};
