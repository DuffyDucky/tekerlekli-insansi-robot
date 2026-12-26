import fs from 'node:fs';
const P = process.argv[2], T = process.argv[3], L = fs.readFileSync(T + '/yedek-bolum/src/ana.js', 'utf8').split('\n'), s = (a, b = a) => L.slice(a - 1, b).join('\n');
const hal = (t) => t.replace(/(?<![\w.$'])(devamEt|sonIs|tuzak|vurgu|nesil|gezT|klavYeni|zaman)(?![\w(':]|\s*:(?!\s*\{))/g, 'H.$1');
// ---------------------------------------------------------------- 3. bölümün sayfası
let ust = hal(s(98, 133)).replace(/function ustCiz\(t, dt\)/, 'function ustCiz(t, dt)');
const bakis = s(49, 56), yandan = s(76, 77);
let as = `// 3. bölüm: arka sağ tahrik (ilk örnek). Kuralları ../durum.js, sözleri ../metin.js, dünyası ../dunya.js; burada bölümün tanımı ve sayfaya özel yanı var.
// 23.12.2026'da ana.js'den ayrıldı, davranış aynı. Sayfa kancaları: ../kabuk.js başı.
import * as THREE from 'three';
import { Montaj, BOLUM, nesneOf, sayi } from '../durum.js';
import { yonler } from '../olcu.js';
import { KAPLIN } from '../duzeltme.js';
import { talimat, neden, uyari, oldu, bitis, nedenSigmaz, cumleAdi, buyuk, adi, TERIM, TERIM_BICIM, SAG } from '../metin.js';
import { olsaydi } from '../durum.js';
import { hizli } from '../cevirme.js';
import { Dunya } from '../dunya.js';
import { EtkArkaSag, OKLU } from './arka-sag-etk.js';
import { V } from '../yardim.js';

const TURUNCU = '#ff6a2b', MAVI = '#4db4ff', YESIL = '#3ddc84', KIRMIZI = '#ff4b3a';
${s(19, 29)}
${s(167)}

function sayfa(X) {
  const { sahne, montaj, kamera, dunya, etk, arayuz, veri, H, not_ } = X;
${bakis}
${yandan}
  ${s(78).trim().split(' const not_')[0]}
${ust}
  const AYAK = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(1, 0, 0), V(0, 1, 0), V(0, 0, 1))), ${/yaziYer = .*$/.exec(s(138))[0]}
${s(139)}
${hal(s(140, 141))}
  return {
    K, bitis: K.bitis, minik, arka, ustCiz, bakis,
    /** Öneri değişince (dünya kurulmadan önce) */
    hazirla(o) { dunya.hayalGoster(o?.is.el === 'gor' ? o.is.carpan : null); dunya.hazirla = o && ['pul4', 'pul3'].includes(o.is.id) ? o.is.id : null; },
    ac() { arayuz.yatikYaz(montaj.S.yatik, yonler(veri).yatis); }, cevirVar: (is) => is.id === 'braket-tak',
    yaklasUzak: (l) => (l.hedef === 'td' || l.hedef === 'dondur' ? 330 : 235), yaklasYok: (l) => l.tur === 'teker',
    hizalaSoz: (l) => (l.tur === 'motor' ? 'Basılı tut, daire çizerek motoru çevir. Dört delik üst üste gelince oturur.' : 'Teker altıgenin üstünde duruyor. Basılı tut, biraz çevir; köşeler denk gelince iner.'),
    bittiOnce(r) { if (r.is.id === 'deney-kiyas') dunya.serbest.add('motor'); },
    bittiEk(r, l, gs) {
      const kaydi = r.is.id === 'kaplin-dene' && montaj.S.dene === 'kaydi', olcum = r.is.id === 'deney-kiyas', uzun = /^deney/.test(r.is.id) || r.is.id === 'yatir';
      if (kaydi) not_('Set vidasını yanlış açıda sıktın, kaplin kaydı. Düz yüze çevirip düzelttin.'); if (olcum) { dunya.n.motor.h = dunya.motorKenar(); dunya.gonder(dunya.n.motor, { p: dunya.motorKenar().p.add(V(0, 0, 0.05)), q: dunya.motorKenar().q }, false, 0.35); H.vurgu = 'kiyas'; } else if (r.is.id === 'deney-6') H.vurgu = 'bosluk6'; else if (r.is.id === 'deney-5') { H.vurgu = 'bosluk5'; dunya.koy('m3x0', dunya.mdDurus(veri_.m35)); dunya.serbest.add('m3x0'); }
      return { ret: kaydi, uzun, devam: olcum || /^deney-[56]$/.test(r.is.id) ? () => (olcum ? K.kenarYakin : yandan(r.is.id === 'deney-6' ? 'm36' : 'm3x0')) : null, sure: uzun ? 1900 : l.faz === 'incele' ? 500 : kaydi ? 1500 : Math.max(gs ? 1500 : 0, SONUC[r.is.id] || 620) };
    },
    /** Sığmadı: not, ölçü çizgisi ve bakış */
    tuzak(r, h, nesne, c) {
      const e = r.engel; if (r.is.el !== 'gor') not_(e.carpan === 'motor' ? \`Motoru önce taktın: braketin cıvatasına yer kalmadı (\${sayi(e.sayi.yer)} mm var, \${sayi(e.sayi.gerek)} mm gerek).\` : \`Tekeri önce taktın: motor cıvatalarına alyan sığmadı (\${sayi(e.sayi.yer)} mm var, \${sayi(e.sayi.gerek)} mm gerek).\`);
      const civ = e.ne === 'civata', bas = civ ? c.bas.clone().addScaledVector(c.d, -4.8) : c.bas.clone(); const mo = e.carpan === 'motor', sa = h === 'bd:0' ? -1 : 1; H.tuzak = { ...e.sayi, bas, d: c.d.clone(), nesne, carpan: e.carpan, kay: mo ? [-150, -186] : [-120, -165] }; return mo ? { konum: [sa * 175, 152, 150], bak: [sa * 2, 146, 22] } : K.tm3;
    },
    hesap(o) { const sf = !H.tuzak && o && (/^m4-(somun|anahtar|sik)/.test(o.id) || /^(somun|anahtar)/.test(etk.el?.nesne || '')); sahne.katman.plaka.hG = sf ? 0.42 : 1; sahne.katman.sase.hS = sahne.katman.uzak.hS = 0.35; dunya.tekerSaydam(etk.el?.nesne === 'teker' && (etk.el.faz === 'hizala' || (etk.el.faz === 'tasi' && etk.el.d < 160)) || (etk.bekleyen?.tur === 'teker')); },
    hesapSon() { sahne.takoz.visible = dunya.fi > 1.35; },
    basla() { dunya.fi = montaj.S.yatik ? Math.PI / 2 : 0; dunya.guncelle(0); }, git: { once(x) { if (x.id === 'braket-tak') montaj.S.yon = 0; }, son(id) { if (id === 'braket-tak') montaj.S.yon = 1; }, kur() { dunya.telKur(true); }, on: 2 },
  };
}

export const ARKA_SAG = {
  ...BOLUM, kimlik: 'arka-sag', no: 3, ad: 'Arka sağ tahrik', cumle: 'Motoru, kaplini ve tekerleği arka sağ köşeye takarsın. Hangi cıvatanın neden orada olduğunu görürsün.', anahtar: 'lale-montaj3d-arka-sag', Montaj, Dunya, Etk: EtkArkaSag, sayfa,
  talimat, neden, uyari, oldu, bitis, nedenSigmaz, cumleAdi, buyuk, adi, TERIM, TERIM_BICIM, SAG, olsaydi, imlecYok: (n) => ['plaka', 'sase'].includes(n), yarim: (S) => S.yatik,
};
`;
fs.writeFileSync(P + '/src/bolumler/arka-sag.js', as);

// ---------------------------------------------------------------- kabuk
let kb = `// Kabuk: bölümden bağımsız sayfa. Sahne + durum makinesi + etkileşim + ekran yazıları birbirine bağlanır. window.__sinama otomatik deneme içindir. (23.12.2026'da ana.js'den ayrıldı; düzen: kablaj3d/src/ana.js)
// Bölüm B: kimlik, no, ad, cumle, anahtar, makine alanları (makine.js), metin (talimat, neden, uyari, oldu, bitis(V), nedenSigmaz, cumleAdi, buyuk, adi, TERIM…), Dunya, Etk, sayfa(X) → kancalar:
//   K (sabit bakışlar), bitis, bakis(is), minik(), arka(), ustCiz(t, dt), hazirla(öneri), ac(öneri), cevirVar(is), yaklasUzak(l), yaklasYok(l), hizalaSoz(l), bittiOnce(r), bittiEk(r, l, gs) → { ret, uzun, sure, devam }, tuzak(r, h, nesne, c) → bakış, hesap(is, dt), hesapSon(), basla(), git
import { nesneOf } from './makine.js';
import { Sahne } from './sahne.js';
import { Kamera } from './kamera.js';
import { Arayuz } from './arayuz.js';
import { V } from './yardim.js';
import { cal, sesAcik, sesDegistir } from './ses.js';

const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
export const hatalar = []; ${s(18).replace('const hatalar = []; ', '')}

/** taze: kayıt silinip baştan; sorma: seçim ekranından gelindi, "kaldığın yer" sorusu tekrarlanmaz */
export async function basla(B, veri, { taze = false, sorma = false } = {}) {
${s(32)}
  const sahne = new Sahne(kap, B.sahne), dv = document.getElementById('cad'); await sahne.cadKur(JSON.parse(dv.textContent), B.katmanlar); dv.remove(); document.getElementById('cad2')?.remove();
  const montaj = new B.Montaj(veri), kamera = new Kamera(sahne.kam, B.kamera), H = { nesil: 0, devamEt: null, sonIs: null, tuzak: null, vurgu: null, gezT: 0, klavYeni: true, zaman: 0 }; let kayitli = false, notlar = []; if (!taze) try { const o = JSON.parse(localStorage.getItem(B.anahtar)); kayitli = montaj.yukle(o) && !!B.yarim(montaj.S); notlar = (kayitli && o.notlar) || []; } catch {}
  const sakla = () => { try { localStorage.setItem(B.anahtar, JSON.stringify({ ...montaj.kaydet(), notlar })); } catch {} }; montaj.dinle = sakla; if (taze) sakla();
  const dunya = new B.Dunya(sahne, veri); let hiz = 1, ipT = 0, sonFare = '';
${s(37, 42)}
${s(43, 45)}
${s(46)}
  const not_ = (s) => { if (!notlar.includes(s)) notlar.push(s); sakla(); }, X = { B, veri, sahne, montaj, kamera, dunya, etk, arayuz, H, not_ }, P = B.sayfa(X), K = P.K;
${s(47)}
  const hazirla = () => { const o = montaj.oneri(); if (dunya.askida && (!o || nesneOf(o.is, montaj.S) !== dunya.askida.id)) dunya.askida = null; dunya.S = montaj.S; P.hazirla?.(o); };
${s(57, 75)}
  /** Alet (ya da cıvata) sığmadı: olduğu yerde göster, sayıyı yaz, Devam deyince sökmeye geç */
  etk.tuzak = async (r, h, nesne) => {
    const n = ++nesil, e = r.engel, c = dunya.uc(h), gs = r.gor || r.is.el === 'gor' ? etk.gosteri : null; etk.gosteri = null; etk.kilit = true; kamera.git(P.tuzak(r, h, nesne, c)); sonIs = null;
${s(83, 84)}

${s(86, 95)}

${s(134, 135)}

${s(137, 137)}
  let son = performance.now(); const sure = [];
${s(142, 165)}
}
`;
kb = hal(kb).replace(/H = \{ H\.nesil[^}]*\}|H = \{[^}]*\}/, 'H = { nesil: 0, devamEt: null, sonIs: null, tuzak: null, vurgu: null, gezT: 0, klavYeni: true, zaman: 0 }');
const de = (a, b) => { if (!kb.includes(a)) throw Error('yok: ' + a.slice(0, 80)); kb = kb.replace(a, () => b); };
de("let H.gezT = 0, H.klavYeni = true; const arayuz = new Arayuz(document.body, is), etk = new Etkilesim({ montaj, sahne, dunya, kamera, arayuz, oldu: (x) => oldu(x, montaj.S, veri) })", "const arayuz = new Arayuz(document.body, is, B), etk = new B.Etk({ B, montaj, sahne, dunya, kamera, arayuz, oldu: (x) => B.oldu(x, montaj.S, veri) })");
de("['cevir', 'hizala', 'burk'].includes(l.faz) && l.tur !== 'teker')", "['cevir', 'hizala', 'burk'].includes(l.faz) && !P.yaklasYok?.(l))");
de("(l.hedef === 'td' || l.hedef === 'dondur' ? 330 : 235)", '(P.yaklasUzak?.(l) ?? 235)');
de('kamera.git(K.bitis); H.gezT = 9', 'kamera.git(P.bitis); H.gezT = 9'); de("arayuz.son(notlar, is, bitis(veri))", 'arayuz.son(notlar, is, B.bitis(veri))'); de('kamera.git(K.bitis, hemen)', 'kamera.git(P.bitis, hemen)');
de('l = ISLER.filter((x) => x.asama === o.asil.asama)', 'l = B.ISLER.filter((x) => x.asama === o.asil.asama)'); de("t: talimat(o.is, S, veri), n: neden(o.is, S, veri), u: uyari(o.is, S, veri), cevir: o.is.id === 'braket-tak' }); arayuz.yatikYaz(S.yatik, yonler(veri).yatis);", 't: B.talimat(o.is, S, veri), n: B.neden(o.is, S, veri), u: B.uyari(o.is, S, veri), cevir: !!P.cevirVar?.(o.is, S) }); P.ac?.(o);');
de('kamera.git(bakis(o.is), hemen)', 'kamera.git(P.bakis(o.is), hemen)');
{ const a = kb.indexOf("arayuz.talimatYaz(etk.el?.faz === 'hizala' ? "), b = kb.indexOf(' : talimat(o.is, montaj.S, veri))', a); kb = kb.slice(0, a) + "arayuz.talimatYaz(etk.el?.faz === 'hizala' && P.hizalaSoz ? P.hizalaSoz(etk.el)" + ' : B.talimat(o.is, montaj.S, veri, etk.el))' + kb.slice(b + ' : talimat(o.is, montaj.S, veri))'.length); }
{ const a = kb.indexOf("if (r.is.id === 'deney-kiyas') { dunya.serbest"), b = kb.indexOf('    if (!gel()) return; if (gs)', a); kb = kb.slice(0, a) + `P.bittiOnce?.(r, l); dunya.kur(montaj.S); const soz = B.oldu(r.is, montaj.S, veri), e = P.bittiEk?.(r, l, gs) || {}, uzun = !!e.uzun;
    if (l.faz !== 'incele') arayuz.mesaj(soz, e.ret ? 'ret' : '', uzun ? 0 : 4200); else arayuz.mesaj(soz, '', 2600); cal(montaj.bitti ? 'bitti' : 'tamam');
    if (e.devam) { arayuz.bekliyor(true); kamera.git(e.devam()); H.sonIs = null; await new Promise((f) => { H.devamEt = f; }); H.devamEt = null; if (!gel()) return; arayuz.bekliyor(false); arayuz.mesajKapat(); H.vurgu = null; dunya.serbest.clear(); } else await bekle((e.sure ?? Math.max(gs ? 1500 : 0, l.faz === 'incele' ? 500 : 620)) / hiz);
` + kb.slice(b); }
de('arayuz.talimatYaz(e.soz || oldu(r.is, montaj.S, veri)); arayuz.nedenYaz(nedenSigmaz(e, veri))', 'arayuz.talimatYaz(e.soz || B.oldu(r.is, montaj.S, veri)); arayuz.nedenYaz(B.nedenSigmaz(e, veri))');
de("!['plaka', 'sase'].includes(n) ? 'grab'", "!(B.imlecYok || B.zemin)?.(n) ? 'grab'"); de('const a = adi(n);', 'const a = B.adi(n);');
{ const a = kb.indexOf("const o = montaj.oneri()?.is, sf = "), b = kb.indexOf(' sahne.guncelle(dt); etk.guncelle(dt);', a); kb = kb.slice(0, a) + 'P.hesap?.(montaj.oneri()?.is, dt);' + kb.slice(b); }
de('sahne.takoz.visible = dunya.fi > 1.35;', 'P.hesapSon?.(dt);');
de("const g = arka();", 'const g = P.arka?.();'); de('? null : minik()', '? null : P.minik()'); de('ustCiz(H.zaman, dt);', 'P.ustCiz(H.zaman, dt);');
de("dunya.fi = montaj.S.yatik ? Math.PI / 2 : 0; dunya.guncelle(0); ac(true); requestAnimationFrame", 'P.basla?.(); ac(true); requestAnimationFrame'); de('if (kayitli) arayuz.secim(', 'if (kayitli && !sorma) arayuz.secim('); de('Son bölüm: ${ASAMALAR[', 'Son bölüm: ${B.ASAMALAR[');
de("isler: ISLER.map((x) => x.id), isAl, K,", 'B, P, isler: B.ISLER.map((x) => x.id), isAl: (id) => montaj.isAl(id), K,');
de("if (x.id === 'braket-tak') montaj.S.yon = 0; return", 'P.git?.once?.(x); return'); de('montaj.asama() < 2;', 'montaj.asama() < (P.git?.on ?? 0);'); de('yap(isAl(a))', 'yap(montaj.isAl(a))'); de("if (id === 'braket-tak') montaj.S.yon = 1; dunya.fi = montaj.S.yatik ? Math.PI / 2 : 0; dunya.guncelle(0); ac(true); dunya.telKur(true);", 'P.git?.son?.(id); P.basla?.(); ac(true); P.git?.kur?.();');
fs.writeFileSync(P + '/src/kabuk.js', kb);
