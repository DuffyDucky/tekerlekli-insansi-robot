// Kayıttaki parça (rehber-veri.json) ile CAD ağındaki parça (parts.json) eşlemesi. İki yandaki adlar aynı değil: ağda tekrar eden adın sonuna 001 gelir (M3x12 → M3x001), omuz ve kollarda (sag)/(sol) eklenir, ön tekerler ayrı parçalardır.
const ozel = (n) => n.toLowerCase().replace(/['’]/g, ' ').replace(/ψ/g, 'psi').replace(/"/g, 'in').replace(/ in\b/g, 'in').replace(/\bone-arka/g, 'on-arka').replace(/\s+/g, ' ');
/** Kayıtta tek kalem olan ön teker, ağda omni teker + adaptör + somun, pul, cıvata */
const omni = (n) => /^(?:omni|(?:isil gomme somun|pul|civata) m3).*\((?:omni )?on (sag|sol)(?: \d)?\)$/.exec(n)?.[1];
const anahtar = (modul, n) => { const o = modul === 'taban' && omni(n); return modul + '|' + (o ? `teker 125 x 58 (on ${o})` : (/^(omuz|dirsek)_/.test(modul) ? n.replace(/ \((sag|sol)\)(?=\d*$)/, '') : n).replace(/\d+$/, '')); };
/** 1. adımdan `no` numaralı adıma kadar (o hariç) takılan bütün CAD parçaları. Eşi bulunmayan ya da sayısı tutmayan tek parça bile olsa üretim durur: sessizce atlanan parça çarpma denetimini kör eder. */
export function onceTakilan({ sart, sade, rehber, parts }, no) {
  const adim = new Map(), kayit = new Map(), cad = new Map(), kat = (m, k, x) => (m.get(k) || m.set(k, []).get(k)).push(x);
  for (const x of rehber.adimlar) for (const y of [...x.parcalar, ...x.baglantilar]) for (const i of y.ids) adim.set(i, +x.no);   // numarasız adım NaN: önce sayılmaz
  for (const p of rehber.parcalar) if (adim.has(p.id)) kat(kayit, anahtar(p.modul, ozel(sade(p.ad))), adim.get(p.id));   // hiçbir adımda olmayan kayıt yalnız çizimdir (kablo yolları, anahtar düğmesi)
  for (const p of parts) kat(cad, anahtar(p.modul, ozel(sade(p.ad))), p);
  const sorun = [], l = new Set();
  for (const [k, p] of cad) if (!kayit.has(k)) sorun.push(`kayıtta yok: ${p[0].ad}`);
  for (const [k, a] of kayit) {
    const p = cad.get(k), once = a.filter((n) => n >= 1 && n < no).length, tekerlek = k.includes('|teker 125 x 58 (on '); if (!p) { sorun.push(`CAD'de yok: ${k}`); continue; }
    if (p.length !== (tekerlek ? 14 : a.length)) sorun.push(`sayı tutmuyor: ${k}, kayıtta ${a.length}, CAD'de ${p.length}`); if (once && once < a.length) sorun.push(`bir kısmı önce, bir kısmı sonra takılıyor: ${k}`); if (once) for (const q of p) l.add(q);
  }
  sart(!sorun.length, `kayıtla CAD eşleşmiyor (${sorun.length}): ${sorun.slice(0, 5).join('; ')}`); return parts.filter((p) => l.has(p));
}
