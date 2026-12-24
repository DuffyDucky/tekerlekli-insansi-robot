// node sinama/ariza.mjs: ders 3 ve 4'ün ölçümlerini 129 arızayla sınar. Her arıza bitmiş devreye tek başına konur, ders baştan sona yürünür;
//   bir ölçüm beklenenden sapıyorsa YAKALANDI. Sapmıyorsa NEDEN listesinde gerekçesi olmalı. Gerekçesiz (yeni) kaçan, listede durduğu hâlde artık yakalanan ya da devreyi hiç değiştirmeyen arıza: KALDI.
//   Yakalayan “biz ölçtük” satırıysa ayrıca yazılır: o satırı robotta öğrenci değil, program ölçülmüş gösteriyor. AYRINTI=1 hepsini yazar.
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const KOK = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), SRC = process.env.LALE_SRC || path.join(KOK, 'src'), al = (f) => import(pathToFileURL(path.join(SRC, f)));
const { veriKur, kaynaklariOku } = await import(pathToFileURL(path.join(KOK, 'uret.mjs'))), ham = veriKur(kaynaklariOku()), { AdimMotoru } = await al('motor.js'), { olc, DEVRELER } = await al('devre.js');
const K = (...k) => ({ kopuk: k }), X = (...p) => ({ kisa: p });
// [ad, yanlış takılan uçlar, devre arızası]
const T3 = [
['G12 + / − kartta ters',{a:{'g12-arti':'btsL:B-','g12-eksi':'btsL:B+'}}],['G12 pabuçları A1/Y1 ters',{b:{'g12-arti':'bara:Y1','g12-eksi':'bara:A1'}}],
  ['G12+ A2 saplamasında',{b:{'g12-arti':'bara:A2'}}],['G12− Y2 saplamasında',{b:{'g12-eksi':'bara:Y2'}}],
  ['G12+ M+ vidasında, motor B+ ta (B+↔M+)',{a:{'g12-arti':'btsL:M+'},b:{'cL-kirmizi':'btsL:B+'}}],['G12− ile M− yer değiş',{a:{'g12-eksi':'btsL:M-'},b:{'cL-beyaz':'btsL:B-'}}],
  ['iki motorda da kırmızı/beyaz ters (M+/M−)',{b:{'cL-kirmizi':'btsL:M-','cL-beyaz':'btsL:M+'}}],
  ['G12+ kopuk',{},K('g12-arti')],['G12− kopuk',{},K('g12-eksi')],['GND ince kopuk',{},K('gndL')],['VCC kopuk',{},K('vccL')],['EN kopuk',{},K('enL')],
  ['GND ile VCC kartta ters',{a:{gndL:'btsL:VCC',vccL:'btsL:GND'}}],['GND/VCC arayüzde ters',{b:{gndL:'ara:5V.sol',vccL:'ara:GND.sol'}}],
  ['IN1/IN2 kartta ters',{a:{in1L:'btsL:LPWM',in2L:'btsL:RPWM'}}],['IN1/IN2 ESP ters',{b:{in1L:'esp:D26',in2L:'esp:D25'}}],
  ['EN arayüzde IS te',{b:{enL:'ara:IS.sol'}}],['EN kartta R_IS',{a:{enL:'btsL:R_IS'}}],
  ['N01 A/B ters',{b:{'n01-sari':'esp:TX2','n01-yesil':'esp:D18'}}],['N01 mavi/siyah ters',{b:{'n01-mavi':'esp:GND.3','n01-siyah':'esp:3V3.2'}}],['N01 mavi/yeşil ters',{b:{'n01-mavi':'esp:TX2','n01-yesil':'esp:3V3.2'}}],
  ['N01 mavi VIN',{b:{'n01-mavi':'esp:VIN'}}],
  ['1 kΩ yok',{}, {direncYok:1}],['IS 1k',{}, {is:1000}],['IS∞',{}, {is:1e9}],
  ['kısa B+↔B−',{},X(['btsL:B+','btsL:B-'])],['kısa M+↔M−',{},X(['btsL:M+','btsL:M-'])],['kısa M+↔B+',{},X(['btsL:M+','btsL:B+'])],['kısa M−↔B−',{},X(['btsL:M-','btsL:B-'])],
  ['A1↔şase',{},X(['bara:A1','sase'])],['Y1↔şase',{},X(['bara:Y1','sase'])],['M+↔şase',{},X(['btsL:M+','sase'])],['5V↔şase',{},X(['btsL:VCC','sase'])],['mavi enk↔şase',{},X(['arkaL:mavi','sase'])],['ön mavi enk ↔ şase',{},X(['onL:mavi','sase'])],
  ['5V↔GND',{},X(['btsL:VCC','btsL:GND'])],['5V↔RPWM',{},X(['btsL:VCC','btsL:RPWM'])],['5V↔R_EN',{},X(['btsL:VCC','btsL:R_EN'])],['RPWM↔LPWM',{},X(['btsL:RPWM','btsL:LPWM'])],['R_EN↔R_IS',{},X(['btsL:R_EN','btsL:R_IS'])],['LPWM↔GND',{},X(['btsL:LPWM','btsL:GND'])],
  ['3V3↔GND',{},X(['esp:3V3.2','esp:GND.3'])],['D18↔GND',{},X(['esp:D18','esp:GND.3'])],['D18↔3V3',{},X(['esp:D18','esp:3V3.2'])],['TX2↔3V3',{},X(['esp:TX2','esp:3V3.2'])],['D25↔D26',{},X(['esp:D25','esp:D26'])],
  ['3V3↔5V',{},X(['esp:3V3.2','btsL:VCC'])],['ek 3V3↔VIN',{},X(['esp:3V3.2','esp:VIN'])],['12V↔3V3 (A1↔mavi enk)',{},X(['bara:A1','arkaL:mavi'])],['12V↔D18',{},X(['bara:A1','arkaL:sari'])],['kırmızı motor↔mavi enk (fişte)',{},X(['arkaL:kirmizi','arkaL:mavi'])],['kırmızı motor↔siyah enk',{},X(['arkaL:kirmizi','arkaL:siyah'])],['ek: arka M beyaz↔siyah enk',{},X(['arkaL:beyaz','arkaL:siyah'])],
  ['A1↔Y1 bara',{},X(['bara:A1','bara:Y1'])]];
const T4 = [
['G14 A kartında +/− ters',{a:{'g14-arti':'xlA:IN-','g14-eksi':'xlA:IN+'}}],['G15 B +/− ters',{a:{'g15-arti':'xlB:IN-','g15-eksi':'xlB:IN+'}}],['G18 ÇEVRE +/− ters',{a:{'g18-arti':'xlC:IN-','g18-eksi':'xlC:IN+'}}],
  ['G14 OUT ucunda (IN↔OUT, A)',{a:{'g14-arti':'xlA:OUT+','sv1-arti':'xlA:IN+','g14-eksi':'xlA:OUT-','sv1-eksi':'xlA:IN-'}}],['yalnız artılar IN↔OUT, A',{a:{'g14-arti':'xlA:OUT+','sv1-arti':'xlA:IN+'}}],['yalnız eksiler IN↔OUT, A',{a:{'g14-eksi':'xlA:OUT-','sv1-eksi':'xlA:IN-'}}],
  ['IN↔OUT, B',{a:{'g15-arti':'xlB:OUT+','sv2-arti':'xlB:IN+','g15-eksi':'xlB:OUT-','sv2-eksi':'xlB:IN-'}}],['IN↔OUT, ÇEVRE',{a:{'g18-arti':'xlC:OUT+','g19-arti':'xlC:IN+','g18-eksi':'xlC:OUT-','g19-eksi':'xlC:IN-'}}],
  ['SV1/SV2 artı yer değiş',{a:{'sv1-arti':'xlB:OUT+','sv2-arti':'xlA:OUT+'}}],['SV1/SV2 tümü yer değiş',{a:{'sv1-arti':'xlB:OUT+','sv2-arti':'xlA:OUT+','sv1-eksi':'xlB:OUT-','sv2-eksi':'xlA:OUT-'}}],['SV1−/SV2− yer değiş',{a:{'sv1-eksi':'xlB:OUT-','sv2-eksi':'xlA:OUT-'}}],['SV1 +/− ters',{a:{'sv1-arti':'xlA:OUT-','sv1-eksi':'xlA:OUT+'}}],['SV2 +/− ters',{a:{'sv2-arti':'xlB:OUT-','sv2-eksi':'xlB:OUT+'}}],['G19 +/− ters',{a:{'g19-arti':'xlC:OUT-','g19-eksi':'xlC:OUT+'}}],
  ['SV1/G19 tümü yer değiş (5V↔6V)',{a:{'sv1-arti':'xlC:OUT+','g19-arti':'xlA:OUT+','sv1-eksi':'xlC:OUT-','g19-eksi':'xlA:OUT-'}}],
  ['G14/G15 artı yer değiş',{a:{'g14-arti':'xlB:IN+','g15-arti':'xlA:IN+'}}],['G14/G15 eksi yer değiş',{a:{'g14-eksi':'xlB:IN-','g15-eksi':'xlA:IN-'}}],['G14/G18 yer değiş (A↔ÇEVRE hattı)',{a:{'g14-arti':'xlC:IN+','g18-arti':'xlA:IN+','g14-eksi':'xlC:IN-','g18-eksi':'xlA:IN-'}}],
  ['G14 pabuçları ters',{b:{'g14-arti':'bara:Y1','g14-eksi':'bara:A1'}}],['G15 pabuçları ters',{b:{'g15-arti':'bara:Y1','g15-eksi':'bara:A1'}}],['G18− A1 de',{b:{'g18-eksi':'bara:A1'}}],['G18− A4 te',{b:{'g18-eksi':'bara:A4'}}],['G14+ A2 de',{b:{'g14-arti':'bara:A2'}}],['G18− Y1 de',{b:{'g18-eksi':'bara:Y1'}}],['G15+ A3 te',{b:{'g15-arti':'bara:A3'}}],
  ...['g14-arti','g14-eksi','g15-arti','g15-eksi','g18-arti','g18-eksi','sv1-arti','sv1-eksi','sv2-arti','sv2-eksi','g19-arti','g19-eksi'].map(k=>[k+' kopuk',{},K(k)]),
['G14 sigorta unutulmuş',{},{dolu:['g14-arti']}],['G15 dolu',{},{dolu:['g15-arti']}],['G19 dolu (2 A takılı)',{},{dolu:['g19-arti']}],
  ['A IN+↔OUT+',{},X(['xlA:IN+','xlA:OUT+'])],['B IN+↔OUT+',{},X(['xlB:IN+','xlB:OUT+'])],['ÇEVRE IN+↔OUT+',{},X(['xlC:IN+','xlC:OUT+'])],
  ...['A','B','C'].flatMap(c=>[[c+' IN+↔IN−',{},X([`xl${c}:IN+`,`xl${c}:IN-`])],[c+' OUT+↔OUT−',{},X([`xl${c}:OUT+`,`xl${c}:OUT-`])],[c+' IN+↔OUT−',{},X([`xl${c}:IN+`,`xl${c}:OUT-`])]]),
['A OUT+↔B OUT+',{},X(['xlA:OUT+','xlB:OUT+'])],['A OUT+↔ÇEVRE OUT+ (6V↔5V)',{},X(['xlA:OUT+','xlC:OUT+'])],['A1↔ÇEVRE IN+ (acil stop atlanır)',{},X(['bara:A1','xlC:IN+'])],['A1↔ÇEVRE OUT+',{},X(['bara:A1','xlC:OUT+'])],
  ['ÇEVRE IN+↔B OUT+ (12V↔6V)',{},X(['xlC:IN+','xlB:OUT+'])],['B OUT+↔ÇEVRE OUT+ (6V↔5V)',{},X(['xlB:OUT+','xlC:OUT+'])],
  ...[['ÇEVRE IN+','xlC:IN+'],['A1','bara:A1'],['A OUT+','xlA:OUT+'],['B OUT+','xlB:OUT+'],['şase','sase'],['A IN+','xlA:IN+'],['B IN+','xlB:IN+']].map(([a,u])=>['G19 yuvadan sonra ↔ '+a,{},X(['uc:g19-arti',u])]),
  ['G19 arayüz yanı ↔ G19−',{},X(['uc:g19-arti','uc:g19-eksi'])],['G14 yuva-kart arası ↔ −',{},X(['g14-arti:b','bara:Y1'])],['G14 yuva-bara arası ↔ −',{},X(['g14-arti:a','bara:Y1'])],
  ['A1↔şase',{},X(['bara:A1','sase'])],['A IN+↔şase',{},X(['xlA:IN+','sase'])],['ÇEVRE IN+↔şase',{},X(['xlC:IN+','sase'])],['A OUT+↔şase',{},X(['xlA:OUT+','sase'])],['ÇEVRE OUT+↔şase',{},X(['xlC:OUT+','sase'])],['ÇEVRE IN−↔şase',{},X(['xlC:IN-','sase'])],['Y4↔şase',{},X(['bara:Y4','sase'])]];
/** Bilerek yakalanmayan arızalar: ad → neden */
const NEDEN = {
  3: {
    "G12+ A2 saplamasında": "zararsız: saplamalar köprülü, aynı bakır; “bak” satırı yazıyı okutuyor",
    "G12− Y2 saplamasında": "zararsız: saplamalar köprülü, aynı bakır; “bak” satırı yazıyı okutuyor",
    "GND ince kopuk": "ses gösteremez: toprak kalın telden de dolaşır; ders bunu söylüyor ve ince telin uçlarını çektiriyor",
    "Y1↔şase": "ders 4 yakalar (Y4 ile şase, aynı bara); eksinin şaseye bağlanması açık karar",
    "5V↔şase": "ölçülmüyor: eksi şasede olmadığı için tek başına akım akmaz",
    "5V↔RPWM": "komşu pin ölçülmüyor; “bak” satırı gözle baktırıyor",
    "5V↔R_EN": "komşu pin ölçülmüyor; “bak” satırı gözle baktırıyor",
    "RPWM↔LPWM": "komşu pin ölçülmüyor; “bak” satırı gözle baktırıyor",
    "LPWM↔GND": "komşu pin ölçülmüyor; “bak” satırı gözle baktırıyor",
    "D18↔GND": "komşu pin ölçülmüyor; “bak” satırı gözle baktırıyor",
    "D18↔3V3": "komşu pin ölçülmüyor; “bak” satırı gözle baktırıyor",
    "TX2↔3V3": "komşu pin ölçülmüyor; “bak” satırı gözle baktırıyor",
    "D25↔D26": "komşu pin ölçülmüyor; “bak” satırı gözle baktırıyor",
    "3V3↔5V": "ölçülmüyor: sürücünün VCC’si ile ek 3V3 ayrı kartlarda. ESP32’nin kendi 5 V pini (VIN) ile ek 3V3 ölçülüyor (olc-n01)",
    "12V↔3V3 (A1↔mavi enk)": "ölçülmüyor: 12 V’un enkoderle yan yana geldiği yer motor fişi, orası ölçülüyor (olc-ayri)",
    "12V↔D18": "ölçülmüyor: 12 V’un enkoderle yan yana geldiği yer motor fişi, orası ölçülüyor (olc-ayri)",
  },
  4: {
    "yalnız eksiler IN↔OUT, A": "zararsız: kartın iki eksisi ortak; ortaklık olc-eksi’de ölçülüyor",
    "SV1−/SV2− yer değiş": "zararsız: eksiler ortak, aynı toprak; “bak” satırı telleri izletiyor",
    "G14/G15 eksi yer değiş": "zararsız: eksiler ortak, aynı toprak",
    "G14+ A2 de": "zararsız: saplamalar köprülü, aynı bakır; “bak” satırı yazıyı okutuyor",
    "G15+ A3 te": "zararsız: saplamalar köprülü, aynı bakır; “bak” satırı yazıyı okutuyor",
    "G18− Y1 de": "zararsız: saplamalar köprülü, aynı bakır; “bak” satırı yazıyı okutuyor ve 5. pabucu yasaklıyor",
    "A OUT+↔B OUT+": "ölçülmüyor: ikisi de 6 V; “bak” satırı bunu söylüyor ve gözle baktırıyor",
    "A1↔ÇEVRE OUT+": "ölçülmüyor: arada ortak klemens yok; çıkış yine ilk elektrik gününde ölçülmeden sigorta takılmıyor",
  },
};
function hazir({ ADIMLAR, DERS }) {
  const veri = DERS.veri(ham), uygun = (bk, r) => (bk.bip === undefined || r.bip === bk.bip) && (bk.ekran === undefined || r.ekran === bk.ekran) && (!bk.ohm || (r.ohm >= bk.ohm[0] && r.ohm <= bk.ohm[1] && r.ekran !== '1'));
  const ort = (n, y = {}) => ({ ...n, ...Object.fromEntries(Object.entries(y).filter(([k]) => n?.[k])) }), sok = (S, y, ariza) => ({ ...S, a: ort(S.a, y.a), b: ort(S.b, y.b), ariza });
  const tara = (y = {}, ariza) => { const g = new AdimMotoru(DERS, veri); let biz = null; for (const a of ADIMLAR) for (let j = 0; j < a.bekle.length; j++) { const S = sok(g.durum(), y, ariza), b = g.acik[0], sonIs = j === a.bekle.length - 1, bak = (h, q, bk) => (bk && q && !uygun(bk, olc(S, h, q)) ? `${a.id} ${h.slice(4)} ↔ ${q.slice(4)}` : null);
    if (b.tur === 'olc') { const r = bak(b.hedef, S.prob?.[b.nesne === 'prob:kirmizi' ? 'siyah' : 'kirmizi'], b.beklenen || (sonIs ? a.beklenen : null)); if (r) return { yer: r, biz: false }; }
    if (sonIs && !biz) for (const [x, z, bip] of a.biz || []) { const r = bak('olc:' + z, 'olc:' + x, { bip }); if (r) { biz = r; break; } }
    g.dene({ tur: b.tur, nesne: b.nesne, hedef: b.hedef }); } return biz && { yer: biz, biz: true }; };
  const m = new AdimMotoru(DERS, veri); m.no = ADIMLAR.length; const son = m.durum(), ag = (y, ar) => JSON.stringify(DEVRELER[DERS.kimlik](sok(son, y, ar))); return { tara, degisir: (y, ar) => ag(y, ar) !== ag({}, undefined) };
}
let kotu = 0; const hata = (s) => { kotu++; console.log('  HATA  ' + s); };
for (const [no, dosya, T] of [[3, 'dersler/sol-surucu.js', T3], [4, 'dersler/donusturucu.js', T4]]) {
  const h = hazir(await al(dosya)), N = NEDEN[no], kacan = []; let ogr = 0, biz = 0; const bos = h.tara(); if (bos) hata(`ders ${no}: arızasız devrede ölçüm sapıyor: ${bos.yer}`);
  for (const k of Object.keys(N)) if (!T.some(([ad]) => ad === k)) hata(`ders ${no}: NEDEN listesinde olmayan arıza: ${k}`); if (new Set(T.map((x) => x[0])).size !== T.length) hata(`ders ${no}: aynı adlı iki arıza`);
  for (const [ad, y, ar] of T) { if (!h.degisir(y, ar)) hata(`ders ${no}: “${ad}” devreyi değiştirmiyor, arıza kurulmamış`); const r = h.tara(y, ar); if (r) { r.biz ? biz++ : ogr++; if (N[ad]) hata(`ders ${no}: “${ad}” artık yakalanıyor (${r.yer}), NEDEN satırını sil`); if (process.env.AYRINTI) console.log(`  ${r.biz ? 'biz    ' : 'öğrenci'}  ${ad} → ${r.yer}`); } else { kacan.push(ad); if (!N[ad]) hata(`ders ${no}: YENİ KAÇAN, gerekçesi yok: ${ad}`); } }
  console.log(`ders ${no}: ${T.length} arıza, ${ogr + biz} yakalandı (${ogr} öğrencinin ölçümü, ${biz} “biz ölçtük” satırı), ${kacan.length} bilerek kaçan`); for (const k of kacan) if (N[k]) console.log(`  kaçan  ${k}: ${N[k]}`);
}
console.log(kotu ? `KALDI, ${kotu} hata` : 'GEÇTİ, yeni kaçan yok'); process.exit(kotu ? 1 : 0);
