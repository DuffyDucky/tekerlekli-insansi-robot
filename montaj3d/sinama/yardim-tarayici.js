// Tarayıcı denemesinin yardımcısı (sayfaya eklenir, sayfanın parçası değildir): window.T
// Fare, tarayıcının kendi PointerEvent olaylarıyla sürülür; imlecin gideceği yer etk.yol'dan okunur (gözün yerine geçer), iş elle yapılmış sayılmaz: her karar olaydan geçer.
(() => {
  const s = window.__sinama, tuval = s.sahne.tuval, bek = (ms) => new Promise((f) => setTimeout(f, ms)); s.arkaPlan = true;
  if (!document.getElementById('t-stil')) document.head.insertAdjacentHTML('beforeend', '<style id="t-stil">*{transition:none!important;animation-duration:.01s!important}</style>');
  tuval.setPointerCapture = () => {}; let p = { x: innerWidth / 2, y: innerHeight / 2 };
  const olay = (t, q, b = t === 'pointerup' ? 0 : 1, btn = 0) => { const o = new PointerEvent(t, { clientX: q.x, clientY: q.y, movementX: q.x - p.x, movementY: q.y - p.y, button: t === 'pointermove' ? -1 : btn, buttons: b, pointerId: 1, pointerType: 'mouse', isPrimary: true, bubbles: true, cancelable: true }); p = { x: q.x, y: q.y }; tuval.dispatchEvent(o); };
  const T = window.T = {
    olay, bek, get p() { return p; },
    async hazir(devam = true) { await bek(120); for (let i = 0; i < 600; i++) { const d = s.durum(); if (d.bekler && !devam) return d; if (d.bekler) s.devam(); else if (!d.kilit && !s.kamera.ucus && !s.dunya.oynuyor) return d; await bek(20); } throw Error('hazır olmadı: ' + JSON.stringify(s.durum())); },
    /** Üstünde panel varsa gerçek fare tuvale basamaz: onu da yakala */
    ustte(q) { return document.elementFromPoint(q.x, q.y) === tuval; },
    ekran(v) { return s.etk.ekran(v); }, tut(n) { return s.etk.ekran(s.dunya.tut(n)); }, yer(h, n) { return s.etk.ekran(s.dunya.hedefNokta(h, n)); },
    /** Sıradaki işi fareyle yap */
    async is(dur) {
      const d0 = await T.hazir(), id = d0.is, n0 = s.montaj.gecmis.length, not = []; if (!id) return { id: 'SON' }; if (id === 'braket-tak') while (s.montaj.S.yon) { [...document.querySelectorAll('.dug')].find((b) => /Çevir/.test(b.textContent)).click(); await bek(60); }
      const q = s.etk.yol(p); if (!T.ustte(q)) not.push('tutulacak yer panel altında ' + [q.x | 0, q.y | 0]); olay('pointermove', q, 0); olay('pointerdown', q); if (s.montaj.gecmis.length > n0) { olay('pointerup', q); return { id, oldu: true, ...(not.length && { not }) }; } if (!s.etk.el) return { id, hata: 'tutulmadı ' + JSON.stringify({ p: [p.x | 0, p.y | 0], q: [q.x | 0, q.y | 0], ep: s.etk.p, aday: s.etk.bulAday(), dn: s.etk.dunyaNesnesi(), d: { ...s.durum(), S: 0 }, u: !!s.kamera.ucus }), not, soz: s.durum().mesaj };
      let t = performance.now(); const son = t + 45000; while (s.montaj.gecmis.length === n0 && performance.now() < son) { await bek(12); const a = performance.now(), dt = Math.min(0.05, (a - t) / 1000) * s.etk.hiz; t = a; if (!s.etk.el) { if (s.etk.bekleyen) olay('pointerdown', p); else break; } const y = s.etk.yol(p, dt); if (dur && s.etk.el && dur(s.etk.el)) return { id, durdu: true, not }; olay('pointermove', y); }
      olay('pointerup', p); const oldu = s.montaj.gecmis.length > n0; return { id, oldu, ...(not.length && { not }), ...(!oldu && { hata: 'bitmedi', soz: s.durum().mesaj, faz: s.durum().faz }) };
    },
    async hepsi(en = 99) { const l = []; for (let i = 0; i < en && !s.montaj.bitti; i++) { const r = await T.is(); l.push(r.id + (r.not?.length ? ' ! ' + r.not : '') + (r.hata ? ' HATA ' + r.hata + ' · ' + r.soz : '')); if (r.hata) break; } return { l, is: s.durum().is, hatalar: s.hatalar }; },
    /** Sıra dışı bir işi fareyle sonuna kadar yap: götür, sonra gerekiyorsa çevir */
    async yap(n, h, tuttur = 0) {
      await T.hazir(); if (n === 'braket') while (s.montaj.S.yon) s.etk.cevir(1); const n0 = s.montaj.gecmis.length, g = await T.gotur(n, h, false); let t = performance.now(); const son = t + 25000;
      while (s.montaj.gecmis.length === n0 && !s.durum().tuzak && performance.now() < son) { await bek(12); const a = performance.now(), dt = Math.min(0.05, (a - t) / 1000) * s.etk.hiz; t = a; const l = s.etk.el; if (!l) { if (s.etk.bekleyen) olay('pointerdown', p); else break; } else if (l.faz === 'tasi') break; if (tuttur && l?.k > tuttur) return { ...g, faz: s.durum().faz, durdu: true }; olay('pointermove', s.etk.yol(p, dt)); }
      const d = s.durum(); if (s.etk.el) olay('pointerup', p); return { ...g, faz: d.faz, tuzak: d.tuzak, soz: d.mesaj, metin: d.metin, oldu: s.montaj.gecmis.length > n0, is: s.durum().is };
    },
    /** Bir nesneyi verilen hedefe götürüp bırak (yanlış denemeler için) */
    async gotur(n, h, birak = true) {
      await T.hazir(); const a = T.tut(n); olay('pointermove', a, 0); olay('pointerdown', a); const l = s.etk.el; if (!l) return { tutulmadi: true, soz: s.durum().mesaj }; const tl = l.nesne; for (let i = 0; i < 260 && s.etk.el?.faz === 'tasi' && !s.etk.el.red; i++) { const b = T.yer(h, tl), u = Math.hypot(b.x - p.x, b.y - p.y), k = Math.min(1, 14 / (u || 1)); const kk = Math.max(0, 1 - s.etk.el.yol / 140); olay('pointermove', { x: p.x + (b.x - s.etk.el.fark.x * kk - p.x) * k, y: p.y + (b.y - s.etk.el.fark.y * kk - p.y) * k }); await bek(14); }
      const d = s.durum(); if (birak && s.etk.el) olay('pointerup', p); return { tutulan: tl, faz: d.faz, tuzak: d.tuzak, soz: d.mesaj, metin: d.metin };
    },
  };
})();
