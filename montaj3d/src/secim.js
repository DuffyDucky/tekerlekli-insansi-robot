// Açılıştaki bölüm seçimi (düzen: kablaj3d/src/ders-secimi.js, 22.12.2026). Adresin sonunda #kimlik varsa doğrudan o bölüm açılır; "Bölümler" düğmesi buraya döndürür.
const el = (ad, sinif, yazi, ana) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi !== undefined) e.textContent = yazi; ana?.appendChild(e); return e; };
/** Kayıtta kalınan yer: { bitti, asama, yapilan } ya da null (başlanmamış). Kaydı bölümün kendi makinesi okur. */
export function kalinan(B, veri) { try { const m = new B.Montaj(veri), o = JSON.parse(localStorage.getItem(B.anahtar)); if (!o || !m.yukle(o) || !B.yarim(m.S)) return null; return { bitti: m.bitti, /* hazır işleri bitmiş ama bölümün tamamı daha hazır değil (etek) */ tamam: m.bitti && (B.tamam?.(m.S) ?? true), S: m.S, asama: m.asama(), yapilan: B.ISLER.filter((x) => x.bitti(m.S)).length }; } catch { return null; } }
/** → { B, taze, sorma } */
export function bolumSec(BOLUMLER, SIRADA, veriler) {
  const h = BOLUMLER.find((b) => location.hash === '#' + b.kimlik); if (h) { const s = gecis(); return Promise.resolve({ B: h, taze: s === 'bastan', sorma: s === 'devam' }); }
  return new Promise((son) => {
    const k = el('main', 'bolum-sec', undefined, document.body); el('h1', '', 'Hangi bölümü açalım?', k); el('p', 'giris', 'Her bölüm robotun bir parçasını takar. Sırayla git, istediğin yerde bırak; kaldığın yer kayıtlı kalır.', k); const ol = el('ol', '', undefined, k), y = BOLUMLER.map((b) => kalinan(b, veriler[b.kimlik]));
    BOLUMLER.forEach((b, i) => {
      const q = y[i], n = b.ISLER.length, li = el('li', '', undefined, ol); el('b', 'no' + (q?.tamam ? ' bitti' : ''), q?.tamam ? '✓' : String(b.no), li); const o = el('div', 'orta', undefined, li); el('h2', '', b.kartAd?.(q?.S) || b.ad, o); el('p', '', b.cumle, o);
      el('p', 'durum', q?.tamam ? `Bitti · ${n} iş` : q?.bitti ? `Hazır olan ${n} iş yapıldı. ${b.bitmisSoz?.(q.S) || ''}`.trim() : q ? `Kaldığın yer: ${b.ASAMALAR[q.asama]} · ${q.yapilan} / ${n} iş` : `${n} iş`, o); const once = [b.no > 1 && !y[i - 1]?.tamam && `Önce ${BOLUMLER[i - 1].no}. bölüm: bu bölüm onun bıraktığı yerden başlar.`, b.once].filter(Boolean).join(' '); if (!q && once) el('p', 'once', once, o);
      const g = el('div', 'dugmeler', undefined, li), ac = (taze) => { k.remove(); try { history.replaceState(null, '', '#' + b.kimlik); } catch { location.hash = b.kimlik; } son({ B: b, taze, sorma: true }); }, dug = (yazi, sinif, f) => { const d = el('button', 'dug ' + sinif, undefined, g); d.type = 'button'; el('span', '', yazi, d); d.onclick = () => f(d); };
      dug(q?.bitti ? 'Bitiş listesini aç' : q ? 'Kaldığın yerden' : 'Başla', q?.bitti ? '' : 'ana', () => ac(!q)); if (q) dug('Baştan başla', '', (d) => { if (d.dataset.emin) return ac(true); d.dataset.emin = 1; d.firstChild.textContent = 'Emin misin? Kayıt silinir'; });
    });
    el('h3', '', 'Sırada', k); el('p', 'sirada', SIRADA.join(' · '), k);
  });
}
/** Bölümden bölüme geçerken söylenen niyet (sayfa yeniden yüklenir, bir kez okunur) */
function gecis() { try { const s = sessionStorage.getItem('lale-montaj3d-gecis'); sessionStorage.removeItem('lale-montaj3d-gecis'); return s; } catch { return null; } }
/** Sayfa yeniden yüklenir: önceki sahne, çizici ve ağlar bellekten bütünüyle atılır */
export function bolumlereDon() { try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = ''; } location.reload(); }
export function bolumeGit(kimlik) { try { sessionStorage.setItem('lale-montaj3d-gecis', 'devam'); } catch {} location.hash = kimlik; location.reload(); }
