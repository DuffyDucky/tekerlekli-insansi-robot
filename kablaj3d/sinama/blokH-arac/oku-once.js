(async () => { // kos.cjs, ON=bu dosya: betiğin her değerlendirmesinden önce koşar. Ders 17'de bekleyen okuma satırlarını GERÇEK düğme ve kutuyla cevaplar (robot modu). Takılırsa sözü döner.
  const G = window.__sinama, g = G?.guv; if (!g || window.OKU_DUR) return ''; const Z = (ms) => new Promise((r) => setTimeout(r, ms)), m = G.motor; window.OKU_SAY ||= 0;
  if (!g.mod) { g.kayit.mod = 'robot'; g.seritYaz(); g.orta.classList.remove('acik'); g.acEkran(); await Z(50); } else if (g.devamEdiyor || g.orta.classList.contains('acik') && !g.acik) { const d = [...g.orta.querySelectorAll('button')].find((b) => /işe baştan başla/.test(b.textContent)); d?.click(); [...g.orta.querySelectorAll('button')].find((b) => b.textContent === 'Evet, burada' && !g.acik)?.click(); }
  const t0 = performance.now(); while (m.acik[0]?.tur === 'oku' && performance.now() - t0 < 30000) {
    if (!g.acik || G.etk.kilit) { await Z(40); continue; } const { b, i } = g.acik, r = b.satir[i], K = b.kapi ? g.orta : g.panel, v = g.ornek(r), no = m.no, bi = m.biten.length; if (!K.classList.contains('acik')) { await Z(40); continue; }
    if (r.t === 'tik') [...K.querySelectorAll('.cevap .sec')][0].click(); else if (r.sec) { const d = [...K.querySelectorAll('.cevap .sec')].find((x) => x.textContent === r.sec.find((y) => y[0] === v)[1]); if (!d) return `${m.adim.id}.${r.k}: “${v}” düğmesi yok`; d.click(); }
    else { const k = K.querySelector('input.deger'); k.value = String(v).replace('.', ','); [...K.querySelectorAll('.cevap button')].find((x) => x.textContent === 'Yaz').click(); }
    window.OKU_SAY++; if (g.orta.classList.contains('acik') && /tutmaz/.test(g.orta.className)) return `${m.adim?.id}.${r.k}: doğru cevap ${v} kabul edilmedi`; for (let k = 0; k < 100 && m.no === no && m.biten.length === bi && g.acik?.i === i; k++) await Z(20);
  } return m.acik[0]?.tur === 'oku' ? `${m.adim.id}: okuma bitmedi, satır ${g.acik?.b.satir[g.acik.i]?.k}` : '';
})()
