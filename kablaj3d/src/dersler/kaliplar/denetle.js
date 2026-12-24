// Kalıp derslerinin üretim denetimi: adım verisi kayıtla uyuşmazsa üretim durur.
const cumle = (s) => s.split(/[.!?](?:\s|$)/).filter((x) => x.trim()).length;
/** acik: bu derste bilerek boşta kalan uçlar { 'b:g18-arti': 'etiket' } : etiketlenmiş olmalı */
export function kalipDenetle(ADIMLAR, veri, { D, acik = {}, ilk = {} }) {
  const hata = [], bagli = new Set(), tel = (k) => veri.teller.find((t) => t.kimlik === k), et = {}, olculen = new Set(), kim = new Set();
  for (const a of ADIMLAR) {
    if (kim.has(a.id)) hata.push(a.id + ': aynı kimlik iki kez'); kim.add(a.id); if (!a.neden || !a.tamam || !a.talimat) hata.push(a.id + ': talimat / neden / tamam eksik'); if (!a.kamera?.konum) hata.push(a.id + ': kamera yok');
    for (const b of a.bekle) {
      if (b.tur === 'olc') olculen.add(b.hedef.slice(4)); if (b.tur === 'etiket') { et[b.nesne.slice(2)] = b.hedef; if (D.tasinir?.[b.nesne.slice(2)]?.once?.some((x) => !olculen.has(x))) hata.push(`${a.id}: ölçülmeden etiketleniyor`); }
      if (b.tur !== 'bagla') continue; const [y, k] = b.nesne.split(':'), t = tel(k); if (!t) { hata.push(`${a.id}: tel yok: ${k}`); continue; } if (t.bekler) hata.push(`${a.id}: ${k} ölçüm bildirilmeden takılıyor`);
      for (const h of [b.hedef, ...(b.esdeger || [])]) { if (!(t[y] || []).includes(h)) hata.push(`${a.id}: ${b.nesne} → ${h}, kayıtta ${(t[y] || []).join(' / ') || 'boşta'}`); bagli.add(`${b.nesne}>${h}`); } if (D.teller[k]?.[y] && D.teller[k][y] !== b.hedef) hata.push(`${a.id}: ${b.nesne} sahnede ${D.teller[k][y]}, adımda ${b.hedef}`);
    }
    for (const t of [a.talimat, ...a.bekle.map((b) => b.talimat)].filter(Boolean)) if (cumle(t) > 2) hata.push(`${a.id}: talimat iki cümleden uzun: ${t}`);
  }
  for (const t of veri.teller) for (const y of ['a', 'b']) { if (!t[y].length || t.bekler) continue; const k = `${y}:${t.kimlik}`; if (acik[k]) continue; if (![...bagli].some((x) => x.startsWith(k + '>'))) hata.push(`${t.ad}: ${k} hiçbir adımda bağlanmıyor`); }
  for (const [k, e] of Object.entries(acik)) if (!et[e]) hata.push(`${k}: boşta kalıyor ama etiketlenmiyor (${e})`); for (const t of veri.teller) if (t.bekler && !Object.keys(et).length) hata.push(t.kimlik + ': etiketlenmiyor'); void ilk;
  return hata;
}
