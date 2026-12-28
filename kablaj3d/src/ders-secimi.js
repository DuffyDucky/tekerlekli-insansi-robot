// Açılıştaki ders seçimi. Adresin sonunda #ders-kimligi varsa doğrudan o ders açılır; "Dersler" düğmesi buraya döndürür.
import { PLAN } from './dersler/dizin.js';
import { Harita } from './harita.js';
const el = (ad, sinif, yazi, ana) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (yazi !== undefined) e.textContent = yazi; ana?.appendChild(e); return e; };
/** Kayıtta kalınan yer: { no, bitti } ya da null */
export function kalinan(ders) { try { const k = JSON.parse(localStorage.getItem(ders.anahtar)); if (!k || k.surum !== ders.surum) return null; const no = k.id === null ? ders.ADIMLAR.length : ders.ADIMLAR.findIndex((a) => a.id === k.id); return no > 0 || (no === 0 && k.biten?.length) ? { no, bitti: k.id === null } : null; } catch { return null; } }
/** → { ders, giris: 'adres' | 'devam' | 'bastan' } */
export function dersSec(DERSLER) {
  const h = DERSLER.find((d) => location.hash === '#' + d.kimlik); if (h) return Promise.resolve({ ders: h, giris: 'adres' });
  return new Promise((son) => {
    const ana = el('main', 'ders-sec', undefined, document.body), k = el('div', 'sol', undefined, ana), satir = new Map(); let harita = null; el('h1', '', 'Hangi dersi açalım?', k); el('p', 'giris', 'Her ders robotta bir bölümü bağlar. Sırayla git, istediğin yerde bırak; kaldığın yer kayıtlı kalır.', k); const ol = el('ol', '', undefined, k);
    for (const d of DERSLER) {
      const y = kalinan(d), li = el('li', '', undefined, ol); satir.set(d.no, li); el('b', 'no', y?.bitti ? '✓' : String(d.no), li); const o = el('div', 'orta', undefined, li); el('h2', '', d.ad, o); el('p', '', d.cumle, o);
      el('p', 'durum', y?.bitti ? `Bitti · ${d.ADIMLAR.length} adım` : y ? `Kaldığın yer: ${d.ASAMALAR[d.ADIMLAR[y.no].asama]} · ${y.no + 1}. adım, toplam ${d.ADIMLAR.length}` : `${d.ADIMLAR.length} adım`, o);
      const o1 = DERSLER.find((x) => x.no === d.no - 1); if (d.no > 1 && !(o1 && kalinan(o1)?.bitti)) el('p', 'once', d.onceSoz || `Önce ${d.no - 1}. ders: bu ders onun bıraktığı yerden başlar.`, o);
      const g = el('div', 'dugmeler', undefined, li), ac = (giris) => { harita?.kapat(); ana.remove(); try { history.replaceState(null, '', '#' + d.kimlik); } catch { location.hash = d.kimlik; } son({ ders: d, giris }); }, dug = (yazi, sinif, f) => { const b = el('button', 'dug ' + sinif, undefined, g); b.type = 'button'; el('span', '', yazi, b); b.onclick = () => f(b); return b; };
      dug(y?.bitti ? 'Bitiş listesini aç' : y ? 'Kaldığın yerden' : 'Başla', y?.bitti ? '' : 'ana', () => ac('devam')); if (y) dug('Baştan başla', '', (b) => { if (b.dataset.emin) return ac('bastan'); b.dataset.emin = 1; b.firstChild.textContent = 'Emin misin? Kayıt silinir'; });
    }
    el('h3', '', 'Sırada', k); const sr = el('p', 'sirada', undefined, k); for (const p of PLAN.filter((x) => !x.hazir)) satir.set(p.no, el('span', '', p.ad, sr));
    // robot haritası: listedeki ders ile haritadaki kabloları birlikte yanar; tıklama listedeki ana düğmeyle aynı işi yapar
    const yak = (no) => { for (const [n, e] of satir) e.classList.toggle('yanar', n === no); };
    harita = new Harita(ana, { bitti: new Set(DERSLER.filter((d) => kalinan(d)?.bitti).map((d) => d.no)), yak, sec: (no) => satir.get(no)?.querySelector('button')?.click() });
    for (const [no, e] of satir) { const yan = () => { yak(no); harita.vurgula(no); }, son2 = () => { yak(null); harita.vurgula(null); }; e.addEventListener('pointerenter', yan); e.addEventListener('pointerleave', son2); e.addEventListener('focusin', yan); e.addEventListener('focusout', son2); }
  });
}
export function derslereDon() { location.hash = ''; location.reload(); }
