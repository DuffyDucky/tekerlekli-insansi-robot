// Başlangıç: sahne + motor + etkileşim + ekran yazıları birbirine bağlanır. window.__sinama otomatik deneme içindir.
import hamVeri from 'veri:kayit';
import { DERSLER } from './dersler/dizin.js';
import { TELLER } from './dersler/arka-sag.js';
import { dersSec, derslereDon } from './ders-secimi.js';
import { AdimMotoru } from './motor.js';
import { Sahne, cadOku } from './sahne.js';
import { Kamera } from './kamera.js';
import { Dunya } from './dunya.js';
import { DunyaSurucu } from './dersler/sag-surucu-dunya.js';
import { DunyaKalip } from './dersler/kaliplar/dunya-kalip.js';
import { DunyaTezgah } from './dersler/kaliplar/dunya-tezgah.js';
import { DunyaKart } from './dersler/kaliplar/dunya-kart.js';
import { DunyaKat } from './dersler/kaliplar/dunya-kat.js';
import { DunyaGuc } from './dersler/kaliplar/dunya-guc.js';
import { DunyaPanel } from './dersler/kaliplar/dunya-panel.js';
import { DunyaGovde } from './dersler/kaliplar/dunya-govde.js';
import { DunyaKol } from './dersler/kaliplar/dunya-kol.js';
import { DunyaEnerji } from './dersler/kaliplar/dunya-enerji.js';
import { Etkilesim } from './etkilesim.js';
import { Arayuz } from './arayuz.js';
import { V } from './yardim.js';
import { cal, sur, sesAcik, sesDegistir } from './ses.js';
import { olc, omSoz, birimli } from './devre.js';
import { nesneAdi, buyukHarf } from './adlar.js';
import { Guvenlik } from './guvenlik.js';

/** Dersin sahnesi (varsayılan: Dunya) */
const DUNYALAR = { 'sag-surucu': DunyaSurucu, 'sol-surucu': DunyaKalip, donusturucu: DunyaKalip, 'tezgah-ayari': DunyaTezgah, 'kart-yapimi': DunyaKart, 'elektronik-kati': DunyaKat, 'ana-hat': DunyaGuc, 'role-acil-stop': DunyaGuc, 'panel-cikislari': DunyaPanel, sonarlar: DunyaPanel, 'boyun-govde': DunyaGovde, 'gogus-usb': DunyaGovde, kollar: DunyaKol, 'ilk-enerji': DunyaEnerji };
const bekle = (ms) => new Promise((r) => setTimeout(r, ms)), TURUNCU = '#ff6a2b', MAVI = '#4db4ff', BEYAZ = '#ffffff', YESIL = '#3ddc84';
const GENEL = { konum: [430, 430, 640], bak: [-30, 60, -10] };

const hatalar = []; addEventListener('error', (e) => { if (hatalar.length < 20) hatalar.push(e.message + ' @' + (e.error?.stack || '').split('\n')[1]); }); addEventListener('unhandledrejection', (e) => { if (hatalar.length < 20) hatalar.push('söz: ' + (e.reason?.stack || e.reason)); });
async function basla() {
  const { ders, giris } = await dersSec(DERSLER), { ADIMLAR, ASAMALAR, GEZI, ELEKTRIK, yerBilgisi, anahtar: ANAHTAR } = ders, veri = ders.veri(hamVeri), D1 = ders.no === 1;
  const kap = document.createElement('div'); document.body.appendChild(kap); const bos = document.createElement('div'); bos.className = 'bosluk'; bos.textContent = 'Tezgâh hazırlanıyor…'; document.body.appendChild(bos); await bekle(30);
  const sahne = new Sahne(kap), dv = document.getElementById('cad'); await sahne.cadKur(cadOku(), ders.cadHaric); dv.remove();
  const motor = new AdimMotoru(ders, veri), kamera = new Kamera(sahne.kam); try { motor.yukle(JSON.parse(localStorage.getItem(ANAHTAR))); } catch {}
  motor.dinle = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(motor.kaydet())); } catch {} };
  const dunya = new (DUNYALAR[ders.kimlik] || Dunya)(sahne, veri, motor, kamera); let ipT = 0, sonFare = '', nesil = 0, devamEt = null, hiz = 1, gosterildi = -1;
  const is = {
    geri() { iptal(); motor.geri(); ac(); }, bastan() { iptal(); motor.bastan(); ac(); }, kamera() { kamera.eve(); dunya.uclariGozet(); }, ses() { arayuz.ses(sesDegistir()); }, cevir() { etk.fisCevir(); }, devam() { devamEt?.(); }, dersler() { derslereDon(); },
    sonraki: ders.no > 2 && DERSLER.some((d) => d.no === ders.no + 1) ? () => { location.hash = DERSLER.find((d) => d.no === ders.no + 1).kimlik; location.reload(); } : null,
    async goster() { if (guv?.kapali) return guv.vurgula(); if (etk.kilit || etk.sanal || !motor.adim || arayuz.secimde) return; if (!kamera.evde) kamera.eve(); arayuz.mesajKapat(); gosterildi = motor.no; await etk.jest(); },
  };
  const arayuz = new Arayuz(document.body, is, ders), etk = new Etkilesim({ motor, sahne, dunya, kamera, arayuz }); arayuz.ses(sesAcik()); dunya.panelde = (x, y, p) => arayuz.panelde(x, y, p); etk.ilerledi = () => { arayuz.talimatYaz((motor.biten.length && motor.adim?.ara) || motor.acik[0]?.talimat || motor.adim?.talimat); if (motor.adim) { arayuz.isYaz(motor.biten.length + 1, motor.adim.bekle.length, olcumSira()); arayuz.bilgiYaz(motor.acik[0]?.bilgi ?? motor.adim.bilgi); } arayuz.yerYaz(yerBilgisi(motor.adim, motor.acik[0]).yazi); const k = motor.gorunum?.kamera; if (k && kamera.ev !== k) kamera.git(k); /* iş telin öbür ucundaysa kamera oraya gider */ dunya.uclariGozet(); etk.gosterT = 0; if (!acilis) guv?.ac(); };
  /** Ölçme aşamasında (ders.sayac) kaçıncı ölçüm: yalnız sonucu okunan dokunuşlar sayılır */
  const OKUMA = ADIMLAR.flatMap((a, i) => (a.asama === ders.sayac ? a.bekle.map((b, j) => (b.tur === 'olc' && (b.beklenen || (a.beklenen && j === a.bekle.length - 1)) ? i * 100 + j : -1)).filter((x) => x >= 0) : []));
  let guv = null; /* yalnız ders.guvenlik olan derste */
  function olcumSira() { const a = motor.adim; if (a.asama !== ders.sayac || !a.bekle.some((b) => b.tur === 'olc')) return null; const y = motor.no * 100 + motor.biten.length; return [Math.min(OKUMA.length, OKUMA.filter((x) => x < y).length + 1), OKUMA.length]; }
  function iptal() { nesil++; etk.dur = true; etk.iptal(); etk.kilit = false; devamEt = null; sur('bip', false); dunya.ekranTut = false; dunya.birak(); arayuz.mesajKapat(); arayuz.soruKapat(); arayuz.yardimAc(false); }
  /** Bulunulan adımı aç: dünya, kamera, yazı */
  function ac(hemen = false) {
    acilis = true; try { ac2(hemen); } finally { acilis = false; } guv?.ac();
  }
  let acilis = false;
  function ac2(hemen) {
    acildi = performance.now(); const a = motor.adim, S = motor.durum(); dunya.fisTers = S.fis !== 'takili'; dunya.isikS = 0; dunya.kur(S, hemen); arayuz.adim(a, motor.no, ADIMLAR); if (a) kamera.git(motor.gorunum.kamera, hemen); etk.ilerledi(); soruda = null;
    if (a); else { kamera.git(ders.genel || GENEL, hemen); arayuz.son(guv ? guv.son(ELEKTRIK) : ELEKTRIK, ADIMLAR.filter((x) => x.bak).map((x) => ({ s: x.bak })), ADIMLAR.filter((x) => x.teyit).map((x) => ({ s: x.teyit.soru, f: x.teyit.farkli, t: motor.teyit[x.id] || 'sonra' })), sifirla); }
    sesGezi = -1; ipT = 300; arayuz.ipucuYaz(null);          // eski adımın ipucu yeni adımda asılı kalmasın
  }
  let soruda = null, acildi = 0, isNo = '', isT = 0;
  /** Düşünme sorusu (adım.dusun): doğru yer bir yanlıştan, ≈ 8 saniyeden ya da “Bana göster”den sonra parlar */
  const dusunuyor = (a) => !!(a.dusun || a.karar) && !etk.sanal && gosterildi !== motor.no && !(arayuz.retT > acildi) && (performance.now() - acildi) * hiz < 8000;
  function sifirla() { iptal(); motor.secim = guv ? { guv: Object.assign(guv.kayit, { mod: null, okunan: {}, sapma: [] }) } : {}; motor.teyit = {}; motor.git(0); ac(); }
  let boyZ = 0; addEventListener('resize', () => { clearTimeout(boyZ); boyZ = setTimeout(() => { if (motor.adim && !etk.el && !etk.bekleyen && !etk.kilit && !etk.eldeki) dunya.kur(motor.durum()); }, 250); });      // pencere boyu değişince alet ve uçlar yeni kadraja oturur
  let sesGezi = -1; etk.gezi = (s) => { let i = 0; GEZI.forEach(([t], j) => { if (s >= t) i = j; }); if (i !== sesGezi) { sesGezi = i; arayuz.mesaj(GEZI[i][1], '', 0); } };
  etk.bitti = async (r, l) => {
    const a = r.adim, t = r.is.tur, n = ++nesil; if (l?.h && t === 'soy') { dunya.telOf(l.h.id).soyuk = l.h.boy; }
    if (r.sonuc === 'oldu') { if (r.is.oldu) arayuz.mesaj(r.is.oldu, '', 3600); else arayuz.mesajKapat(); /* yolda çıkan uyarı doğru işten sonra kalmasın */ dunya.birak(); if (t === 'esle') birlestir(r.is.hedef.split(':')[1]); else cal('kucukKlik'); dunya.kur(motor.durum()); etk.ilerledi(); return; }
    etk.kilit = true; const gel = () => n === nesil, devam = () => new Promise((f) => { devamEt = f; }); let soz = a.tamam;
    if (a.beklenen) {                                // ölçüm: değer adım verisinden değil, devre modelinden
      const S = motor.durum(motor.no - 1, a.bekle.map((_, i) => i)), o = olc(S, S.prob.kirmizi, S.prob.siyah); soz = soz.replace('{ekran}', omSoz(o)); if (o.enerji) { dunya.birak(); dunya.adimTut = { ...a, ...r.is.gorus }; dunya.kur(S); dunya.adimTut = null; } /* Devam beklenirken kaynak, ışıklar ve boya yeni durumda */ dunya.ekranTut = true; dunya.alet.multimetre.m.yaz(o.ekran); sur('bip', o.bip); await bekle(700 / hiz); if (!gel()) return;
    }
    if (t === 'esle' && a.serbest) birlestir(r.is.hedef.split(':')[1]);
    if (!a.sonra && (t === 'gecir' || t === 'ayir' || (t === 'cek' && a.tur === 'ayir'))) {      // önce hareket bitsin (demet dursun, fiş yana gelsin), sonra söz ve kamera
      dunya.birak(); dunya.adimTut = { ...a, ...r.is.gorus }; dunya.kur(motor.durum(motor.no - 1, a.bekle.map((_, i) => i))); dunya.adimTut = null; if (t === 'gecir') { const t0 = performance.now(); await bekle(120); while (performance.now() - t0 < 1700 / hiz && dunya.kayiyor()) { await bekle(40); if (!gel()) return; } } else await bekle(250 / hiz); if (!gel()) return; }
    if (a.sonra) { dunya.birak(); dunya.adimTut = a; dunya.kur(motor.durum(motor.no - 1, a.bekle.map((_, i) => i))); dunya.adimTut = null; const T = a.sonra.sure * 1000 / hiz, t0 = performance.now(); for (let k = 0; k < 1;) { k = Math.min(1, (performance.now() - t0) / T); arayuz.sayac(a.sonra.yazi + (a.sonra.sayac ? ` · ${Math.round(a.sonra.sayac * (1 - k))} sn (hızlı gösterim)` : ''), k); await bekle(40); if (!gel()) return; } }
    cal(motor.bitti ? 'bitti' : 'tamam');
    if (a.beklenen) { arayuz.sonucYaz(soz, a.farkli && 'Sende farklı çıkarsa: ' + a.farkli); if (a.biz) { const S = motor.durum(motor.no - 1, a.bekle.map((_, i) => i)); arayuz.bizYaz(a.biz.map(([x, y, , ad, ek]) => { const o = olc(ek ? { ...S, ...ek } : S, 'olc:' + x, 'olc:' + y); return { ad, oldu: o.enerji ? birimli(o) : o.bip ? 'öttü' : 'ses yok' }; })); } arayuz.bekliyor(true); setTimeout(() => { if (gel()) sur('bip', false); }, 900 / hiz); await devam(); devamEt = null; if (!gel()) return; sur('bip', false); arayuz.mesajKapat(); arayuz.bekliyor(false); dunya.ekranTut = false; }
    else { arayuz.mesaj(soz + (gosterildi === motor.no - 1 && !a.teyit ? ' Kendin denemek istersen Geri al’a bas.' : ''), '', a.teyit ? 0 : 4600); await bekle((a.sonra ? 1500 : t === 'gevset' || t === 'sik' || t === 'soy' ? 520 : t === 'bul' && !a.teyit ? 1900 : t === 'cek' && a.tur === 'ayir' ? 1250 : 850) / hiz); if (!gel()) return; }
    if (a.teyit) {                                   // kendi parçasına baksın: cevap bitiş listesine gider
      const c = await new Promise((f) => { devamEt = () => f('sonra'); soruda = a; if (a.teyit.kamera) kamera.git(a.teyit.kamera); arayuz.sor(a.teyit, f); }); soruda = null; devamEt = null; if (!gel()) return; motor.teyit[a.id] = c; motor.dinle(); arayuz.soruKapat(); arayuz.mesajKapat();
      if (c === 'farkli' || c.startsWith('deger:')) { arayuz.sonucYaz((c === 'farkli' ? '' : `Yazdın: ${c.slice(6)}. `) + a.teyit.farkli, ''); arayuz.bekliyor(true); await devam(); devamEt = null; if (!gel()) return; arayuz.mesajKapat(); }
    }
    etk.kilit = false; dunya.birak(); ac();
  };
  function birlestir(t) { cal('klik'); sur('cizirti', true); setTimeout(() => sur('cizirti', false), 420); const b = dunya.ekParcasi(t); b.scale.set(0.01, 0.01, 0.01); dunya.canlandir(0.6, (k) => { const s = k < 0.35 ? 0.01 : 1 + 0.35 * (1 - (k - 0.35) / 0.65); b.scale.set(s, s, k < 0.35 ? 0.01 : 1); if (Math.random() < 0.25) dunya.dumanCik(b.position); }); }

  // ---------------------------------------------------------------- klavye: farenin yaptığı her iş
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target?.tagName === 'INPUT') return; const k = e.key, dug = document.activeElement?.tagName === 'BUTTON'; if (arayuz.secimde) return; if (k === 'h' || k === 'H' || k === '?') return arayuz.yardimAc(); if (k === 'Escape') { arayuz.yardimAc(false); if (etk.el || etk.bekleyen) { etk.iptal(); dunya.kur(motor.durum()); } return; }
    if (k === 'c' || k === 'C') return is.kamera(); if (k === 'n' || k === 'N') return arayuz.neden(); if (k === 'g' || k === 'G') return is.goster(); if (k === 's' || k === 'S') return is.ses(); if (k === 'z' || k === 'Z') return is.geri(); if (k === 'r' || k === 'R') return is.cevir(); if (k === 'Backspace') { e.preventDefault(); return is.bastan(); }
    if (k === 'Enter' && devamEt && !dug) { e.preventDefault(); return devamEt(); } if (dug || etk.sanal || etk.kilit || !motor.adim) return;
    const ok = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
    if (k === 'Tab') { e.preventDefault(); etk.klavye = true; const l = etk.el; if (l?.faz === 'tasi') { const H = l.hedefler.filter((h) => !h.halka || motor.acik.some((b) => b.hedef === h.id)); if (l.tn === undefined && !e.shiftKey) { const i = H.findIndex((h) => motor.acik.some((b) => b.nesne === l.id && b.hedef === h.id)); if (i > 0) H.unshift(...H.splice(i, 1)); } if (!H.length) return; l.tn = ((l.tn ?? (e.shiftKey ? 0 : -1)) + (e.shiftKey ? -1 : 1) + H.length) % H.length; const h = H[l.tn], q = etk.ekran(h.nokta || (h.satir ? etk.satir(l, h) : h.konum)); etk.p = { x: q.x, y: q.y }; l.yol = 999; } else if (!l) { const A = etk.adaylar(); if (!A.length) return; const ic = `${motor.no}/${motor.biten.length}`; if (etk.seciliYer !== ic) { etk.seciliYer = ic; etk.secili = Math.max(0, A.indexOf(etk.asil())); } /* ilk Tab hep sıradaki işin nesnesine gider */ else etk.secili = (etk.secili + (e.shiftKey ? -1 : 1) + A.length) % A.length; const q = etk.ekran(dunya.tutma(A[etk.secili])); etk.p = { x: q.x, y: q.y }; } return; }
    if (k === 'Enter' || k === ' ') { e.preventDefault(); if (e.repeat) return; etk.klavye = true; if (etk.el) etk.birak(); else if (!etk.bas()) { const A = etk.adaylar(); if (A.length) { const q = etk.ekran(etk.bekleyen ? etk.bekleyen.h.konum : dunya.tutma(etk.seciliYer === `${motor.no}/${motor.biten.length}` ? A[Math.max(0, etk.secili) % A.length] : etk.asil() || A[0])); etk.p = { x: q.x, y: q.y }; etk.bas(); } } return; }
    if (ok) { e.preventDefault(); etk.klavye = true; const l = etk.el; if (l?.faz === 'cevir') return etk.dondur((ok[0] || ok[1]) * 0.45); if (l?.faz === 'ayar') return etk.ayarDondur(ok[0] ? ok[0] * 0.35 : -ok[1] * 0.05); /* sol / sağ kaba, yukarı / aşağı ince */ if (l?.faz === 'gez') return; if (l?.faz === 'don') { const c = etk.ekran(l.d.orta), q = Math.atan2(etk.p.y - c.y, etk.p.x - c.x) + (ok[0] || ok[1]) * 0.22, R = Math.max(40, Math.hypot(etk.p.x - c.x, etk.p.y - c.y)); etk.p = { x: c.x + Math.cos(q) * R, y: c.y + Math.sin(q) * R }; etk.faz_don(l, 0); return; } if (l?.faz === 'kadran') { l.aci = null; return etk.kadranCevir(l, (ok[0] || ok[1]) * 13); } const a = l?.faz === 'incele' ? 34 : 13; etk.p = { x: Math.max(0, Math.min(innerWidth, etk.p.x + ok[0] * a)), y: Math.max(0, Math.min(innerHeight, etk.p.y + ok[1] * a)) }; if (l) l.yol += a; }
  });

  // ---------------------------------------------------------------- üst çizim: neyi tut, nereye götür, ne kadar kaldı
  function ustCiz(t) {
    try { ustCiz2(t); } finally { etk.gT0 = t; }
  }
  function ustCiz2(t) {
    arayuz.temizle(); const a = motor.adim, l = etk.el || etk.bekleyen, et = [], E = (p) => etk.ekran(p), ekle = (yazi, p, sinif, dx = 0, dy = 0) => { const q = E(p); if (q.z < 1) et.push({ yazi, x: q.x + dx, y: q.y + dy, sinif }); }, S = dunya.S; const agizlar = () => { for (const u of ['M-', 'M+', 'B+', 'B-']) ekle(u.replace('-', '−'), dunya.bts.uc(u).konum, u[0] === 'M' ? 'hedef' : '', 0, 34); };
    if (soruda?.incele?.nesne === 'bts') agizlar(); const tutucuAdi = () => { const A = soruda || a; if (S.yer.motor !== 'robot' && S.fis === 'takili' && A?.asama >= 3) { const yakin = A.kamera.konum[2] < 740; ekle('SÜRÜCÜ', dunya.kelepce.surucu.etiket, yakin ? 'yok' : 'surucu', -30, -20); ekle('ESP32', dunya.kelepce.esp32.etiket, yakin ? 'yok' : 'esp32', -36, 0); } }; if (!a || devamEt || dunya.oturuyor) { if (!dunya.oturuyor) tutucuAdi(); arayuz.kacin = et; arayuz.etiket(et); return; }
    // tek asıl hedef: elde bir şey yokken tutulacak TEK nesne, eldeyken götürülecek TEK yer parlar
    const parlak = performance.now() - (arayuz.retT || -1e9) < 3000 ? 1 : 0.45, isi = motor.acik[0], bosta = !etk.kilit && !l && !kamera.ucus && !arayuz.vurguF && !etk.eldeki;   // hedef halkası baştan soluk görünür; uyarıda 3 sn parlar
    { const n = motor.no + '.' + motor.biten.length; if (n !== isNo) { isNo = n; isT = performance.now(); } } const kar = isi.karar || a.karar, kararda = !!kar && !l && (isi.karar ? !etk.sanal && gosterildi !== motor.no && !(arayuz.retT > isT) && (performance.now() - isT) * hiz < 8000 : dusunuyor(a)); /* isi.karar: adımın tek işinde karar */ const halkalar = [], halka = (x, y, r, ...o) => { arayuz.halka(x, y, r, ...o); halkalar.push({ x, y }); };
    if (!etk.kilit && !l && !kamera.ucus && !arayuz.vurguF && etk.adaylar().length) { etk.gosterT += Math.max(0, t - (etk.gT0 ?? t)); const g = Math.min(1, etk.gosterT * 2), id = etk.asil(), q = E(dunya.tutma(id)); if (kararda) for (const x of kar) if (x !== id) { const p = E(dunya.tutma(x)), ad = buyukHarf(nesneAdi(x, false)); halka(p.x, p.y, 24, TURUNCU, t, g); et.push({ yazi: ad, x: p.x, y: p.y + 42, sinif: 'kucuk' }); } /* karar adımı: bütün adaylar eşit parlar, cevap ele verilmez */ const kd = motor.acik[0].tur === 'cevir'; halka(q.x, q.y, a.tur === 'incele' ? 58 : kd ? 46 : 24, TURUNCU, t, g); if (g > 0.6 && a.tur !== 'incele' && !kd && !dunya.yaziliMi?.(id)) { const ad = buyukHarf(nesneAdi(id, S.yer.motor === 'robot')), w = ad.length * 3.6 + 12, L = isi.tur === 'ayir' ? [[96, 0]] : isi.tur === 'don' ? [[0, D1 ? -42 : 72]] : [[0, 42], [-32 - w, 0], [-32 - w, 34], [0, -42], [32 + w, 0]], [dx, dy] = L.find(([x, y]) => !arayuz.panelde(q.x + x - w, q.y + y, 14) && !arayuz.panelde(q.x + x + w, q.y + y, 14)) || L[0]; et.push({ yazi: ad, x: q.x + dx, y: q.y + dy, sinif: 'kucuk' }); } /* etiket hiçbir panelin altında kalmaz */ }
    const dusun = dusunuyor(a); if (bosta && !dusun) { const h = dunya.hedefler(a).find((x) => x.id === isi.hedef && (!x.halka || ders.no > 2)); if (h) { const q = E(h.im || h.kol || h.nokta || (h.satir ? etk.satir({ id: isi.nesne }, h) : h.konum)); halka(q.x, q.y, h.dar ? 11 : h.satir ? 26 : 20, MAVI, undefined, parlak); } if (isi.tur === 'kaydir') { const u = E(etk.ekYeri); halka(u.x, u.y, 22, MAVI, undefined, parlak); } }
    if (l?.faz === 'tasi' && !dusun) for (const h of l.hedefler) { if ((h.halka && !(ders.no > 2)) || !motor.acik.some((b) => b.nesne === l.id && b.hedef === h.id)) continue; const q = E(h.im || h.kol || h.nokta || h.konum); halka(q.x, q.y, h.dar ? 11 : h.satir ? 26 : 20, l.yer === h ? YESIL : MAVI, l.yer === h ? undefined : t); break; }
    if (l?.faz === 'don' || (motor.acik[0]?.tur === 'don' && !etk.kilit && !l && !kamera.ucus)) { const id = l?.id || motor.acik[0].nesne, D = l?.d || dunya.donen(id), q = E(D.orta), u = E(id === 'anahtar' ? dunya.donen(id).tut : D.tut), R = Math.hypot(u.x - q.x, u.y - q.y); if (id === 'anahtar') { const s = E(dunya.kolOff()); arayuz.yayOk(q.x, q.y, R + 30, Math.atan2(u.y - q.y, u.x - q.x), Math.atan2(s.y - q.y, s.x - q.x), TURUNCU, t); } else arayuz.donenOk(q.x, q.y, Math.max(52, a.id === 'teker' ? R * 0.72 : R + 34), l?.yon || 1, TURUNCU, t); if (l) arayuz.ilerleme(q.x, q.y, 20, l.k || 0, YESIL); }
    if (l?.faz === 'cevir') { const q = E(l.h.konum), y = l.tur === 'gevset' ? -1 : 1; arayuz.ilerleme(q.x, q.y, 60, Math.max(0, l.k || 0), YESIL); arayuz.okBasi(q.x, q.y, 60, y, TURUNCU, t); }   // tek halka: ilerleme + yön
    if (l?.faz === 'ayar') { const q = E(l.h.konum), y = motor.acik[0]?.aralik, s = l.icinde ? 0 : etk.sanal || arayuz.retT > acildi ? Math.sign(dunya.ayarHedef(motor.acik[0]) - l.deger) : 0; arayuz.ilerleme(q.x, q.y, 60, l.icinde ? 1 : 0, YESIL); if (l.icinde && y) et.push({ yazi: etk.el ? 'Tamam, bırak' : 'Tamam', x: q.x, y: q.y - 88, sinif: 'hedef' }); else if (s) arayuz.okBasi(q.x, q.y, 60, s, TURUNCU, t); else for (const f of [-1, 1]) arayuz.yarimOk(q.x, q.y, 60, f, TURUNCU); }   // yön önce söylenmez: öğrenci ekrana bakıp bulur
    if (l?.faz === 'evir' || (bosta && isi.tur === 'evir')) { const q = E(l ? l.m0 : dunya.tutma(isi.nesne)); const y = dunya.evirYon?.(l ? l.id : isi.nesne) || { x: 1, y: 0 }; arayuz.ok(q.x, q.y, y.x, y.y, 100, TURUNCU, t); if (l?.k > 0.05) arayuz.ilerleme(q.x, q.y, 24, l.k, YESIL); }
    if (l?.faz === 'soy') { const q = E(l.h.konum), y = etk.yonPx(l.h.konum, l.h.telYon); arayuz.ok(q.x, q.y, y.x, y.y, 46, TURUNCU, t); if (l.k > 0.05) arayuz.ilerleme(q.x, q.y, 22, l.k, YESIL); }
    if (l?.faz === 'tut') { const q = E(l.h.nokta || l.h.konum); arayuz.ilerleme(q.x, q.y, 34, l.k || 0, YESIL); }
    if (l?.faz === 'cek' || (bosta && isi.tur === 'cek' && !(isi.karar && kararda))) { const id = l?.id || isi.nesne, ck = dunya.cekilen(id), q = E(ck ? (l ? ck.ev : ck.p.grup.position) : l ? dunya.telOf(id)?.el?.p || l.m0 : dunya.tutma(id)), y = etk.cekYon(id); arayuz.ok(q.x, q.y, y.x, y.y, 52, TURUNCU, t); if (l?.k > 0.05) arayuz.ilerleme(q.x, q.y, 24, l.k, YESIL); }
    if (l?.faz === 'kaydir') { const q = E(dunya.mk.p); arayuz.ok(q.x, q.y, -1, 0, 42, TURUNCU, t); const u = E(etk.ekYeri); arayuz.halka(u.x, u.y, 22, MAVI, t); }
    if (l?.faz === 'incele' && !l.buldu) arayuz.ilerleme(etk.p.x, etk.p.y, 20, l.k || 0, MAVI);
    if (l?.faz === 'kadran' || (motor.acik[0]?.tur === 'cevir' && !etk.kilit && !l)) { const m = dunya.alet.multimetre, k = m.m.kademe[motor.acik[0].hedef], c = E(V(0, 0, 8).applyMatrix4(m.oynar.kadran.matrixWorld)), g = k * Math.PI / 180, o = m.uclar.kadran.konum, h = E(V(o.x + Math.sin(g) * 26, o.y + Math.cos(g) * 26, o.z - 9).applyMatrix4(m.grup.matrixWorld)); arayuz.halka(h.x, h.y, 17, MAVI, t); if (l) arayuz.donenOk(c.x, c.y, Math.hypot(h.x - c.x, h.y - c.y) + 26, ((k - dunya.kadranHedef) % 360 + 540) % 360 - 180 > 0 ? 1 : -1, TURUNCU, t); }
    if (arayuz.vurguF && a.incele?.nesne === 'bts') agizlar(); else if (arayuz.vurguF) { const q = arayuz.vurguF(); arayuz.halka(q.x, q.y, 34, YESIL, t * 1.6); et.push({ yazi: { esp: '3V3', motor: 'Altı pinli yuva' }[a.incele?.nesne] || '', x: q.x, y: q.y - 56, sinif: 'hedef' }); }
    // etiketler
    const ilk = l ? motor.acik.find((b) => b.nesne === l.id) : motor.acik[0], bek = ilk ? [ilk.hedef] : [], uz = (h) => h.split(':').pop();
    if (a.id === 'guc') { ekle('AKÜ TARAFI', dunya.xtA.grup.position, '', 40, -44); if (l) ekle('ROBOT TARAFI', dunya.xtR.grup.position, '', -60, 46); }
    if (a.id === 'sarj' && l) ekle('Şarj fişi', dunya.sarjE.grup.position, 'kucuk', 0, 46);
    if (D1 && a.asama === 1 && !l && !etk.eldeki) for (const [p, ad] of [[dunya.bts, 'Motor sürücüsü'], [dunya.esp, 'ESP32'], [dunya.motorP, 'Motor']]) if (p.grup.visible && p.grup.position.z > 400) ekle(ad, p.grup.position, 'kucuk', 0, 78);
    tutucuAdi();
    if (['makaron', 'esle-siyah', 'esle'].includes(a.id)) for (const k of a.id === 'esle' ? TELLER : ['siyah']) if (dunya.telKangal[k].visible) ekle(k === 'kirmizi' || k === 'beyaz' ? '≈35 cm' : '≈50 cm', dunya.telKangal[k].position, 'kucuk', 58, 4);
    if (D1) { if (a.asama === 6 || a.id === 'olc-sargi' || /^olc:bts/.test(bek[0])) for (const u of Math.abs(E(dunya.bts.uc('M-').konum).x - E(dunya.bts.uc('M+').konum).x) < 34 && bek.length ? [uz(bek[0])].filter((q) => /^[MB][+-]$/.test(q)) : ['M-', 'M+', 'B+', 'B-']) { /* yer daralınca yalnız sıradaki ağız yazılır */ const p = dunya.bts.uc(u).konum.clone(); p.y -= 6.5; ekle(u.replace('-', '−'), p, bek.some((b) => uz(b) === u && !b.startsWith('uz')) ? 'hedef' : '', 0, 6); }
    // pin ve delik etiketi: değme noktasının hemen yanında
    if (a.asama === 7 && a.id !== 'kat') { const g = new Set(bek.map(uz)); if (l?.h?.dar && l.h.d < 60) g.add(uz(l.h.id)); for (const u of g) { const c = dunya.esp.uc(u), p = c.konum.clone().addScaledVector(c.yon, -9.4); ekle(u.replace(/\..*/, ''), p, bek.some((b) => uz(b) === u) ? 'hedef' : '', 0, 38); } } /* pinin altında: karttaki basılı yazı açık kalsın */
    for (const b of bek) if (/^isaret:/.test(b)) { const u = uz(b); ekle(u === 'USB' ? 'USB kenarı' : u.replace(/\..*/, '') + ' hizası', dunya.isaretYer(u), 'hedef', 0, u === 'USB' ? 40 : 36); } else if (/^olc:yuva/.test(b)) { const u = uz(b); ekle(u.replace(/\..*/, ''), dunya.isaretYer(u), 'elyazi', 0, 24); } else if (/^olc:fis/.test(b)) { ekle({ kirmizi: 'kırmızı', beyaz: 'beyaz', sari: 'sarı', yesil: 'yeşil', mavi: 'mavi', siyah: 'siyah' }[uz(b)], dunya.probHedef(b), 'hedef', -52, 0); }
    }
    dunya.etiketle?.({ a, l, bek, uz, ekle, E, et, t, halka: (p, r, ...o) => { const q = E(p); halka(q.x, q.y, r, ...o); } });
    if (l?.tur === 'olc' && l.h?.dar && l.h.d < 40 && !bek.includes(l.h.id) && l.h.id.startsWith('olc:yuva')) ekle(uz(l.h.id).replace(/\..*/, ''), l.h.konum, '', 0, 34);
    if (a.id === 'olc-rx2') { const p = dunya.esp.uc('direnc').konum; if (!motor.biten.length && !kamera.ucus) { const q = E(p); halka(q.x, q.y, 15, BEYAZ, t); } ekle('1000 Ω direnç, fişin arkasında', p, 'kucuk', -128, -34); }
    arayuz.kacin = [...et, ...halkalar]; arayuz.mesajKacir(halkalar, et);
    if (etk.sanal || etk.klavye) arayuz.el(etk.p.x, etk.p.y, !!etk.el); arayuz.etiket(et);
  }
  function ipucuBak() { const l = etk.el || etk.sanal || etk.bekleyen, f = etk.p; if (l || etk.yorunge || kamera.ucus || !fareVar || devamEt || arayuz.secimde || etk.kilit) { arayuz.ipucuYaz(null); document.body.style.cursor = etk.el ? 'grabbing' : ''; return; } const y = `${f.x | 0},${f.y | 0}`; if (y !== sonFare) { sonFare = y; ipT = 0; } if (++ipT === 7) { const g = !!etk.bulAday(); document.body.style.cursor = g ? 'grab' : ''; } else if (ipT === 26) { arayuz.ipucuYaz(dunya.adBul(etk.isin()), f.x, f.y); } else if (ipT === 230) arayuz.ipucuYaz(null); /* okundu: işin önünde durmasın */ else if (ipT < 7 && ipT > 1) { /* bekle */ } else if (ipT === 1) arayuz.ipucuYaz(null); }
  let fareVar = false; addEventListener('pointermove', (e) => { fareVar = e.target === sahne.tuval; if (etk.klavye && !etk.el && Math.hypot(e.movementX, e.movementY) > 1) etk.klavye = false; }); document.addEventListener('pointerleave', () => { fareVar = false; });

  // ---------------------------------------------------------------- döngü
  let son = performance.now(), zaman = 0, kare = 0; const sure = [];
  function hesap(dt) { zaman += dt; { const u = arayuz.nedenUst(), h = sahne.h, y0 = arayuz.ustAlt(); /* "Neden?" açıkken iş, üst şerit ile kartın arasına sığar */ sahne.kaydir(u === null ? 0 : Math.max(0, h * 0.445 - (y0 + u) / 2), dt, u === null ? 1 : Math.max(0.62, Math.min(1, (u - y0) / (h * 0.62)))); } { const u = kamera.ucus; kamera.guncelle(dt); if (u && !kamera.ucus) dunya.uclariGozet(); } sahne.guncelle(dt); etk.guncelle(dt); dunya.guncelle(dt); if (motor.adim?.tur === 'gez' && etk.el?.faz === 'gez') { const p = dunya.isik.position, f = 1 - Math.exp(-dt * 2), y = dunya.gezYonu(p); kamera.ucus = null; kamera.hBak.lerp(p, Math.min(1, f * 1.6)); const k = kamera.hk.clone().setFromVector3(y); let d = k.theta - kamera.hk.theta; d -= Math.round(d / 2 / Math.PI) * 2 * Math.PI; kamera.hk.theta += d * f; kamera.hk.phi += (k.phi - kamera.hk.phi) * f; kamera.hk.radius += (k.radius - kamera.hk.radius) * f; }
    if (motor.adim?.tur === 'gez') { const q = kamera.kam.position, ic = q.y > 55 && q.y < 185 && Math.abs(q.x) < 200 && Math.abs(q.z) < 275; for (const v of Object.values(sahne.katman)) v.hG = ic ? v.h0 * 0.12 : v.h0; } /* kamera plakanın içinden geçerken gövde saydamlaşır */ }
  function cizKare() { sahne.isikla(kamera.bak, kamera.k.radius); arayuz.bKam.classList.toggle('uzak', !!motor.adim && !kamera.evde); { const y = yerBilgisi(motor.adim, motor.acik[0]).yer, g = kamera.ucus ? null : dunya.koseGorunum(); arayuz.koseYaz(g?.yazi, g?.baslik); if (g) g.kutu = arayuz.koseKutu; sahne.ciz(arayuz.mini, zaman, y === 'bak' ? kamera.bak : dunya.YER[y], g?.kutu ? g : null); arayuz.nabizYaz(sahne.miniNokta); } ustCiz(zaman); ipucuBak(); }
  let dokunus = performance.now(); for (const n of ['pointerdown', 'pointermove', 'wheel', 'keydown']) addEventListener(n, () => { dokunus = performance.now(); }, { capture: true, passive: true });
  const dinlen = () => performance.now() - dokunus > 20000 && !etk.el && !etk.sanal && !kamera.ucus;      // 20 sn dokunulmazsa saniyede ~12 kare: bilgisayar boşuna ısınmasın
  function dongu(t) { requestAnimationFrame(dongu); if (t - son < 12.5 || (t - son < 80 && dinlen())) return; /* 144 Hz ekranda 72 kare yeter */ const dt = Math.min(0.05, (t - son) / 1000); son = t; if (dt <= 0) return; const a = performance.now(); for (let i = 0; i < hiz; i++) hesap(dt); cizKare(); kare++; sure.push([t, performance.now() - a]); if (sure.length > 240) sure.shift(); }
  setInterval(() => { if (performance.now() - son > 120) for (let i = 0; i < hiz; i++) hesap(0.033); }, 33);
  if (ders.guvenlik) guv = new Guvenlik({ ders, motor, dunya, kamera, arayuz, etk, ac: () => ac() });
  ac(true); requestAnimationFrame(dongu); await bekle(120); bos.style.opacity = 0; setTimeout(() => bos.remove(), 500);
  if (giris === 'bastan') sifirla(); const devamSor = () => { if (giris === 'adres' && motor.no > 0) { const a = motor.adim; arayuz.secim('Kaldığın yer kayıtlı', a ? `Son açtığın adım: ${ASAMALAR[a.asama]} (${motor.no + 1}. adım, toplam ${ADIMLAR.length}).` : 'Alıştırmayı daha önce bitirmişsin.', [[a ? 'Kaldığın yerden' : 'Bitiş listesini aç', () => {}, 'ana'], ['Baştan başla', sifirla]]); } };
  if (sahne.yazilim) arayuz.secim('Bu tarayıcı ekran kartını kullanmıyor', 'Görüntüyü işlemci çiziyor, o yüzden sayfa kasar ve bilgisayar ısınır. Çözüm: sayfayı Edge’de aç. Chrome’da kalacaksan Ayarlar > Sistem (System) bölümünde “grafik hızlandırma” (graphics acceleration) seçeneğini aç, sonra Chrome’u kapatıp yeniden başlat. O zamana kadar görüntüyü sadeleştirdim.', [['Anladım', () => setTimeout(devamSor, 0), 'ana']]); else devamSor();

  // ---------------------------------------------------------------- otomatik deneme kapısı
  window.__sinama = {
    hatalar, ders: ders.kimlik, adimlar: ADIMLAR.map((a) => a.id), veri, motor, dunya, etk, kamera, sahne, arayuz, guv, git(n) { iptal(); motor.git(typeof n === 'string' ? ADIMLAR.findIndex((a) => a.id === n) : n); ac(true); return motor.adim?.id; },
    durum: () => ({ no: motor.no, id: motor.adim?.id ?? null, biten: [...motor.biten], S: motor.durum(), kilit: etk.kilit, el: etk.el?.id ?? null, faz: etk.el?.faz ?? null, mesaj: arayuz.sonMesaj?.t }),
    hiz(n) { hiz = n; etk.hiz = n; }, dene: (e) => motor.dene(e), jest: (h) => etk.jest(h), devam: () => devamEt?.(), adimVerisi: ADIMLAR,
    /** Sıradaki işi gerçek etkileşim yolundan (sanal imleç) yapar, adım değişene kadar bekler */
    async yap() { const n = motor.no, b = motor.biten.length; if (guv && !guv.mod) await guv.sina(); if (guv?.kapali) await guv.sina(); else await etk.jest(); for (let i = 0; i < 200 && motor.no === n && motor.biten.length === b; i++) await bekle(20); for (let i = 0; i < 600 && etk.kilit; i++) { devamEt?.(); await bekle(20); } for (let i = 0; i < 200 && kamera.ucus; i++) await bekle(20); return this.durum().id; },
    async hepsi(son = ADIMLAR.length) { const k = []; await bekle(400); for (let i = 0; i < 400 && motor.no < son; i++) { const a = motor.adim.id, b = motor.biten.length; await this.yap(); if (motor.adim?.id === a && motor.biten.length === b) { k.push('TAKILDI: ' + a + ' · ' + (arayuz.sonMesaj?.t || '')); break; } } return { id: motor.adim?.id ?? 'SON', k }; },
    kare() { const s = sure.slice(-120); if (s.length < 2) return null; const T = s.at(-1)[0] - s[0][0]; return { fps: +((s.length - 1) * 1000 / T).toFixed(1), islemMs: +(s.reduce((a, x) => a + x[1], 0) / s.length).toFixed(2), uzun: +Math.max(...s.map((x) => x[1])).toFixed(1), cizilen: sahne.cizilen, yazilim: sahne.yazilim, cagri: sahne.r.info.render.calls, ucgen: sahne.r.info.render.triangles }; },
    ekran(p) { const e = etk.ekran(p); return { x: Math.round(e.x), y: Math.round(e.y) }; }, isler() { return motor.acik.map((b) => ({ ...b, tut: this.ekran(dunya.tutma(b.nesne)), nereye: (() => { const h = dunya.hedefler(motor.adim).find((x) => x.id === b.hedef); return h ? this.ekran(h.im || h.kol || h.nokta || (h.satir ? etk.satir({ id: b.nesne }, h) : h.konum)) : null; })() })); }, TELLER,
  };
}
basla().catch((e) => { console.error(e); const b = document.querySelector('.bosluk'); if (b) b.textContent = 'Açılamadı. Sayfayı yenile, olmazsa başka bir tarayıcıda aç.'; });
