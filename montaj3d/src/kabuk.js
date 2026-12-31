// Kabuk: bölümden bağımsız sayfa. Sahne + durum makinesi + etkileşim + ekran yazıları birbirine bağlanır. window.__sinama otomatik deneme içindir. (23.12.2026'da ana.js'den ayrıldı; düzen: kablaj3d/src/ana.js)
// Bölüm B: kimlik, no, ad, cumle, anahtar, makine alanları (makine.js), metin (talimat, neden, uyari, oldu, bitis(V), nedenSigmaz, cumleAdi, buyuk, adi, TERIM…), Dunya, Etk, sayfa(X) → kancalar:
//   K (sabit bakışlar), bitis, bakis(is), minik(), arka(), ustCiz(t, dt), hazirla(öneri), ac(öneri), cevirVar(is), yaklasUzak(l), yaklasYok(l), hizalaSoz(l), soz(r, l) (sıra dışı biten işin sözü), bittiOnce(r), bittiEk(r, l, gs) → { ret, uzun, sure, devam }, tuzak(r, h, nesne, c) → bakış, hesap(is, dt), hesapSon(), basla(), git
import { nesneOf } from './makine.js';
import { Sahne } from './sahne.js';
import { Kamera } from './kamera.js';
import { Arayuz } from './arayuz.js';
import { V } from './yardim.js';
import { bolumlereDon, bolumeGit } from './secim.js';
import { cal, sesAcik, sesDegistir, sesHazirla } from './ses.js';
import { cadParcaKur } from './modeller/cad-parca.js';

const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
export const hatalar = []; addEventListener('error', (e) => { if (hatalar.length < 20) hatalar.push(e.message + ' @' + (e.error?.stack || '').split('\n')[1]); }); addEventListener('unhandledrejection', (e) => { if (hatalar.length < 20) hatalar.push('söz: ' + (e.reason?.stack || e.reason)); });

/** taze: kayıt silinip baştan; sorma: seçim ekranından gelindi, "kaldığın yer" sorusu tekrarlanmaz */
export async function basla(B, veri, { taze = false, sorma = false } = {}) {
  const kap = document.createElement('div'); document.body.appendChild(kap); const bos = document.createElement('div'); bos.className = 'bosluk'; bos.textContent = 'Tezgâh hazırlanıyor…'; document.body.appendChild(bos); await bekle(30); sesHazirla();
  const sahne = new Sahne(kap, B.sahne), dv = document.getElementById('cad'), cd = JSON.parse(dv.textContent); await sahne.cadKur(cd, B.katmanlar); if (B.govdeCad && cd.govde) await cadParcaKur(cd.govde); dv.remove(); document.getElementById('cad2')?.remove();
  const montaj = new B.Montaj(veri), kamera = new Kamera(sahne.kam, B.kamera), H = { nesil: 0, devamEt: null, sonIs: null, tuzak: null, vurgu: null, gezT: 0, klavYeni: true, zaman: 0 }; let kayitli = false, notlar = []; if (!taze) try { const o = JSON.parse(localStorage.getItem(B.anahtar)); kayitli = montaj.yukle(o) && !!B.yarim(montaj.S); notlar = (kayitli && o.notlar) || []; } catch {}
  const sakla = () => { try { localStorage.setItem(B.anahtar, JSON.stringify({ ...montaj.kaydet(), notlar })); } catch {} }; montaj.dinle = sakla; if (taze) sakla();
  const dunya = new B.Dunya(sahne, veri); let hiz = 1, ipT = 0, sonFare = '';
  const is = {
    geri() { const yarim = etk.yarimBirak?.(), ask = yarim && dunya.askida; iptal(); if (ask) dunya.askida = ask; /* elde bekleyen alet elde kalır: tepsi bu bakışta görünmeyebilir */ if (yarim) arayuz.mesaj('Yarım kalan hareketi geri aldım. Biten işler duruyor.', 'notr', 2600); else if (!montaj.geri()) arayuz.mesaj('Daha geri alınacak bir şey yok.', 'ret', 2000); ac(); }, bastan() { iptal(); if (!montaj.bastan()) arayuz.mesaj(B.asamali ? 'Bu aşamada daha bir şey yapmadın.' : 'Bu bölümde daha bir şey yapmadın.', 'ret', 2000); ac(); }, kamera() { kamera.eve(); }, ses() { arayuz.ses(sesDegistir()); }, bolumler() { bolumlereDon(); }, sonraki() { bolumeGit(B.sonraki.kimlik); }, cevir() { etk.cevir(1); }, devam() { H.devamEt?.(); },
    async goster() { if (mesgul()) return; if (!kamera.evde) kamera.eve(); arayuz.mesajKapat(); etk.gosteri = { yon: montaj.S.yon }; await etk.jest(); if (!etk.kilit) etk.gosteri = null; },
    /** İşi kullanıcının yerine yapar ve sıradakine geçer (gösteriyle aynı yol, hızlı) */
    async gec() { if (mesgul()) return; if (!kamera.evde) kamera.eve(); arayuz.mesajKapat(); const h = hiz; hiz = etk.hiz = Math.max(h, 3); try { await etk.jest(); } finally { hiz = etk.hiz = h; } }, sifirla() { iptal(); notlar = []; montaj.sifirla(); ac(); }, gez() { kamera.git(P.bitis); H.gezT = 9; },
  };
  const mesgul = () => etk.kilit || etk.sanal || montaj.bitti || arayuz.secimde || kamera.ucus || H.devamEt;
  /** "Bana göster" bitti: iş geri sarılır, sıra kullanıcıda */
  function geriSar(g) { etk.iptal(); montaj.geri(); montaj.S.yon = g.yon; etk.kilit = false; ac(); arayuz.mesaj('Böyle yapılıyor. Geri aldım, şimdi sen yap.', '', 5200); }
  const arayuz = new Arayuz(document.body, is, B), etk = new B.Etk({ B, montaj, sahne, dunya, kamera, arayuz, oldu: (x) => B.oldu(x, montaj.S, veri) }); arayuz.ses(sesAcik()); etk.gosterT = 0;
  const not_ = (s) => { if (!notlar.includes(s)) notlar.push(s); sakla(); }, X = { B, veri, sahne, montaj, kamera, dunya, etk, arayuz, H, not_ }, P = B.sayfa(X), K = P.K;
  function iptal() { H.nesil++; etk.iptal(); etk.kilit = false; H.devamEt = null; H.tuzak = null; H.vurgu = null; arayuz.mesajKapat(); arayuz.yardimAc(false); arayuz.bekliyor(false); }
  const hazirla = () => { const o = montaj.oneri(); if (dunya.askida && (!o || nesneOf(o.is, montaj.S) !== dunya.askida.id)) dunya.askida = null; dunya.S = montaj.S; P.hazirla?.(o); };
  /** Çevirirken cıvataya yaklaş: görüntüde yeri değişmez (kamera ona doğru düz gider), bitince geri çekil */
  function yaklas() {
    const l = etk.el || etk.bekleyen; if (l && !l.yakin && ['cevir', 'hizala', 'burk'].includes(l.faz) && !P.yaklasYok?.(l)) { l.yakin = true; if (!kamera.evde || kamera.ucus || kamera.ev.asil) return; const m = etk.merkez(l), e = kamera.ev, k = V(...e.konum), u = k.distanceTo(m), son = l.faz === 'cevir' ? (P.yaklasUzak?.(l) ?? 235) : 330; if (u < son * 1.12) return; const d = m.clone().sub(k).multiplyScalar(1 - son / u); kamera.git({ konum: k.add(d).toArray(), bak: V(...e.bak).add(d).toArray(), asil: e }, false, true); }
    else if (!l && !etk.kilit && kamera.ev?.asil && !kamera.ucus) kamera.git(kamera.ev.asil, false, true);
  }
  /** Şimdiki öneriyi aç: talimat, kamera, dünya */
  function ac(hemen = false) {
    ipT = 300; H.klavYeni = true; arayuz.ipucuYaz(null);     hazirla(); dunya.kur(montaj.S, hemen); const o = montaj.oneri(); arayuz.bittiMi(!o); if (!o) { arayuz.is_(null); arayuz.son(notlar, is, B.bitis(veri)); H.sonIs = null; kamera.git(P.bitis, hemen); return; }
    const S = montaj.S, l = B.ISLER.filter((x) => x.asama === o.asil.asama), sok = o.is.id.startsWith('sok-') || !!o.sokme; arayuz.is_({ asama: o.asil.asama, no: l.indexOf(o.asil) + 1, kac: l.length, sokme: sok, t: B.talimat(o.is, S, veri), n: B.neden(o.is, S, veri), u: B.uyari(o.is, S, veri), cevir: !!P.cevirVar?.(o.is, S) }); P.ac?.(o);
    if (H.sonIs !== o.is.id || hemen) { const b = P.bakis(o.is), e = kamera.ev, ay = P.ayniBakis && !hemen && e && kamera.evde && !kamera.ucus && !e.asil && V(...e.konum).distanceTo(V(...b.konum)) < 3 && V(...e.bak).distanceTo(V(...b.bak)) < 3; /* aynı yere uçma: arka arkaya tıklama beklemesin */ if (!ay) kamera.git(b, hemen); H.sonIs = o.is.id; etk.gosterT = 0; }
  }
  etk.ilerledi = () => { const o = montaj.oneri(); if (o) arayuz.talimatYaz(etk.el?.faz === 'hizala' && P.hizalaSoz ? P.hizalaSoz(etk.el) : B.talimat(o.is, montaj.S, veri, etk.el)); etk.gosterT = 0; };
  etk.bitti = async (r, l) => {
    const n = ++H.nesil, gel = () => n === H.nesil, gs = etk.gosteri; etk.gosteri = null; if (r.sonuc !== 'oldu') { dunya.kur(montaj.S); return; } etk.kilit = true; hazirla(); P.bittiOnce?.(r, l); dunya.kur(montaj.S); const soz = P.soz?.(r, l) || B.oldu(r.is, montaj.S, veri), e = P.bittiEk?.(r, l, gs) || {}, uzun = !!e.uzun;
    if (l.faz !== 'incele') arayuz.mesaj(soz, e.ret ? 'ret' : '', uzun ? 0 : 4200); else arayuz.mesaj(soz, '', 2600); cal(montaj.bitti ? 'bitti' : 'tamam');
    if (e.devam) { arayuz.bekliyor(true); kamera.git(e.devam()); H.sonIs = null; await new Promise((f) => { H.devamEt = f; }); H.devamEt = null; if (!gel()) return; arayuz.bekliyor(false); arayuz.mesajKapat(); H.vurgu = null; dunya.serbest.clear(); } else await bekle((e.sure ?? Math.max(gs ? 1500 : 0, l.faz === 'incele' ? 500 : 620)) / hiz);
    if (!gel()) return; if (gs) { H.vurgu = null; return geriSar(gs); } H.vurgu = null; etk.kilit = false; ac();
  };
  /** Alet (ya da cıvata) sığmadı: olduğu yerde göster, sayıyı yaz, Devam deyince sökmeye geç */
  etk.tuzak = async (r, h, nesne) => {
    const n = ++H.nesil, e = r.engel, c = dunya.uc(h), gs = r.gor || r.is.el === 'gor' ? etk.gosteri : null; etk.gosteri = null; etk.kilit = true; kamera.git(P.tuzak(r, h, nesne, c)); H.sonIs = null;
    arayuz.talimatYaz(e.soz || B.oldu(r.is, montaj.S, veri)); arayuz.nedenYaz(B.nedenSigmaz(e, veri)); arayuz.uyariY.style.display = 'none'; arayuz.bekliyor(true); await new Promise((f) => { H.devamEt = f; }); if (n !== H.nesil) return; H.devamEt = null; H.tuzak = null; arayuz.bekliyor(false); dunya.tuzakKapat(); etk.kilit = false; arayuz.metin = null; if (gs) return geriSar(gs); if (r.is.el === 'gor') etk.eldeKalsin(nesne, dunya.yaklas(nesne, h, 0), c.d); ac();
  };

  // ---------------------------------------------------------------- klavye: farenin yaptığı her iş
  let secili = -1; /* klavYeni: iş değişti, el daha oynatılmadı → Enter önerileni tutar */ addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, dug = document.activeElement?.tagName === 'BUTTON'; if (arayuz.secimde) return; if (k === 'h' || k === 'H' || k === '?') return arayuz.yardimAc(); if (k === 'Escape') { arayuz.yardimAc(false); if (etk.el || etk.bekleyen) { const ask = etk.yarimBirak?.() && dunya.askida; etk.iptal(); if (ask) dunya.askida = ask; ac(); } return; }
    const T = { c: 'kamera', g: 'goster', a: 'gec', s: 'ses', z: 'geri', r: 'cevir', b: 'bolumler' }[k.toLowerCase()]; if (T) return is[T](); if (k === 'n' || k === 'N') return arayuz.neden(); if (k === 'Backspace') { e.preventDefault(); return montaj.bitti ? undefined : is.bastan(); } if (k === 'Enter' && H.devamEt && !dug) { e.preventDefault(); return H.devamEt(); } if (k === 'Tab' && !dug && !montaj.bitti && (etk.kilit || etk.sanal)) return e.preventDefault(); /* kısa bekleyişte odak düğmeye kaçmasın: sonraki Enter biten işi geri alıyordu */ if (dug || etk.sanal || etk.kilit || montaj.bitti) return;
    if (k === 'Tab') { e.preventDefault(); etk.klavye = true; H.klavYeni = false; const l = etk.el; if (l?.faz === 'tasi') { const o = montaj.oneri()?.is, H = [...l.H]; if (o && nesneOf(o, montaj.S) === l.nesne && H.includes(o.hedef)) { H.splice(H.indexOf(o.hedef), 1); H.unshift(o.hedef); } if (!H.length) return; l.tn = ((l.tn ?? -1) + (e.shiftKey ? -1 : 1) + H.length) % H.length; l.yol = 999; etk.p = etk.ekran(dunya.hedefNokta(H[l.tn], l.nesne)); } else if (!l) { const N = tutulur(); secili = (secili + (e.shiftKey ? -1 : 1) + N.length) % N.length; etk.p = etk.ekran(dunya.tut(N[secili])); } return; }
    if (k === 'Enter' || k === ' ') { e.preventDefault(); if (e.repeat) return; if (etk.el) return etk.birak(); if (!etk.klavye || (H.klavYeni && !etk.bekleyen)) { etk.klavye = true; const o = montaj.oneri(); if (o && P.esit?.(o.is)) return arayuz.mesaj('Birkaç parça var, hangisi olduğunu sen seç: Tab ile gez, Enter ile al.', 'notr', 5000); if (o) etk.p = etk.ekran(dunya.tut(nesneOf(o.is, montaj.S))); } secili = -1; if (!etk.bas()) etk.bosTut(); return; }
    const ok = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k]; if (ok) { e.preventDefault(); etk.klavye = true; H.klavYeni = false; const l = etk.el || etk.bekleyen; if (l && ['cevir', 'hizala', 'don', 'burk'].includes(l.faz)) { etk.el = l; etk.bekleyen = null; l.yol += 12; return etk.adimla(ok[0] || ok[1], l); } if (etk.okla?.(ok)) return; etk.p = { x: Math.max(0, Math.min(innerWidth, etk.p.x + ok[0] * 14)), y: Math.max(0, Math.min(innerHeight, etk.p.y + ok[1] * 14)) }; }
  });
  /** Tab sırası: önce önerilen, sonra tepsidekiler */
  const tutulur = () => { const o = montaj.oneri(), l = o ? P.esit?.(o.is) || [nesneOf(o.is, montaj.S)] : []; for (const q of Object.values(dunya.n)) { if (!q.g.visible) continue; const a = etk.nesneAdi(q.id); if (!/t:|^m3[56]t/.test(a) && !l.includes(a)) l.push(a); } return l; };

  let fareVar = false; addEventListener('pointermove', (e) => { fareVar = e.target === sahne.tuval; if (etk.klavye && !etk.el && Math.hypot(e.movementX, e.movementY) > 1) etk.klavye = false; }); document.addEventListener('pointerleave', () => { fareVar = false; });
  function ipucuBak() { const f = etk.p; if (etk.el || etk.sanal || etk.bekleyen || etk.yorunge || kamera.ucus || !fareVar || H.devamEt || arayuz.secimde || etk.kilit) { arayuz.ipucuYaz(null); document.body.style.cursor = etk.el ? 'grabbing' : ''; sonFare = `${f.x | 0},${f.y | 0}`; ipT = 300; return; } const y = `${f.x | 0},${f.y | 0}`; if (y !== sonFare) { sonFare = y; ipT = 0; arayuz.ipucuYaz(null); } ipT++; if (ipT === 7) { const n = etk.bulAday(); document.body.style.cursor = n && !(B.imlecYok || B.zemin)?.(n) ? 'grab' : ''; } else if (ipT === 26) { const n = etk.dunyaNesnesi(), o = montaj.oneri()?.is; if (n && !(o && P.esit?.(o)?.includes(n))) /* seçilecek parçanın biçimini kutu örtmesin */ { const a = B.adi(n); arayuz.ipucuYaz({ ad: a[0], gorev: a[1] }, f.x, f.y); } } else if (ipT === 230) arayuz.ipucuYaz(null); }

  // ---------------------------------------------------------------- döngü
  let son = performance.now(); const sure = [];
  function hesap(dt) {
    H.zaman += dt; { const u = arayuz.nedenUst(), h = sahne.h, y0 = arayuz.ustAlt(); if (u === null) sahne.kaydir(0, dt); else { const k0 = Math.max(u, arayuz.kartUst || u), z = Math.max(0.5, Math.min(1, (u - y0) / (k0 - y0))); sahne.kaydir(h * 0.445 + z * (k0 - h * 0.445) - u, dt, z); } } /* üst çubukla kart arasındaki alan, kart büyüyünce kalan alana tam sığar: üstteki halka çubuğun altına girmez */
    yaklas(); kamera.guncelle(dt); { const u = kamera.k.radius; sahne.s.fog.near = Math.max(1500, u * 1.25); sahne.s.fog.far = Math.max(3800, u * 2.1); } P.hesap?.(montaj.oneri()?.is, dt); sahne.guncelle(dt); etk.guncelle(dt); dunya.guncelle(dt); P.hesapSon?.(dt);
    if (H.gezT > 0 && montaj.bitti) { H.gezT -= dt; if (etk.yorunge) H.gezT = 0; else kamera.hk.theta += dt * 0.35 * Math.min(1, H.gezT); if (kamera.ucus) H.gezT = 8; }
  }
  function cizKare(dt) { sahne.isikla(kamera.bak, Math.min(620, kamera.k.radius)); arayuz.bKam.classList.toggle('uzak', !montaj.bitti && !H.devamEt && !kamera.evde); const g = P.arka?.(); arayuz.koseYaz(g?.yazi, g?.bas); if (g) g.kutu = arayuz.koseKutu; sahne.ciz(arayuz.secimde && sahne.yazilim ? null : P.minik(), g?.kutu ? g : null); arayuz.miniYaz(sahne.miniYazi); P.ustCiz(H.zaman, dt); ipucuBak(); }
  let dokunus = performance.now(); for (const n of ['pointerdown', 'pointermove', 'wheel', 'keydown']) addEventListener(n, () => { dokunus = performance.now(); }, { capture: true, passive: true }); const dinlen = () => performance.now() - dokunus > 20000 && !etk.el && !etk.sanal && !kamera.ucus;
  function dongu(t) { requestAnimationFrame(dongu); if (t - son < 12.5 || (t - son < 80 && dinlen())) return; const dt = Math.min(0.05, (t - son) / 1000); son = t; if (dt <= 0) return; const a = performance.now(); for (let i = 0; i < hiz; i++) hesap(dt); cizKare(dt); sure.push([t, performance.now() - a]); if (sure.length > 240) sure.shift(); }
  setInterval(() => { if (performance.now() - son > 120) for (let i = 0; i < hiz; i++) hesap(0.033); }, 33);
  P.basla?.(); ac(true); requestAnimationFrame(dongu); await bekle(120); bos.style.opacity = 0; setTimeout(() => bos.remove(), 500);
  const devamSor = () => { if (kayitli && !sorma) arayuz.secim('Kaldığın yer kayıtlı', montaj.bitti ? B.bitmisSoz?.(montaj.S) || 'Alıştırmayı daha önce bitirmişsin.' : `Son bölüm: ${B.ASAMALAR[montaj.asama()]}.`, [[montaj.bitti ? 'Bitiş listesini aç' : 'Kaldığın yerden', () => {}, 'ana'], ['Baştan başla', is.sifirla]]); };
  if (sahne.yazilim) arayuz.secim('Bu tarayıcı ekran kartını kullanmıyor', 'Görüntüyü işlemci çiziyor, o yüzden sayfa kasar ve bilgisayar ısınır. Çözüm: sayfayı Edge’de aç. Chrome’da kalacaksan Ayarlar > Sistem (System) bölümünde “grafik hızlandırma” (graphics acceleration) seçeneğini aç, sonra Chrome’u kapatıp yeniden başlat. O zamana kadar görüntüyü sadeleştirdim.', [['Anladım', () => setTimeout(devamSor, 0), 'ana']]); else devamSor();

  // ---------------------------------------------------------------- otomatik deneme kapısı
  window.__sinama = {
    hatalar, veri, montaj, dunya, etk, kamera, sahne, arayuz, B, P, isler: B.ISLER.map((x) => x.id), isAl: (id) => montaj.isAl(id), K,
    durum: () => ({ is: montaj.oneri()?.is.id ?? null, S: JSON.parse(JSON.stringify(montaj.S)), kilit: etk.kilit, el: etk.el?.nesne ?? null, faz: etk.el?.faz ?? (etk.bekleyen ? 'bekleyen' : null), mesaj: arayuz.sonMesaj?.t, bekler: !!H.devamEt, tuzak: H.tuzak && { var: H.tuzak.yer, gerek: H.tuzak.gerek }, metin: arayuz.metin }), hiz(n) { hiz = n; etk.hiz = n; }, devam: () => H.devamEt?.(), jest: () => etk.jest(),
    /** Verilen işe kadar olan bütün işleri mantıkta yapar, dünyayı oraya kurar. on: sırayla yapılacak iş listesi (yanlış sıra için) */
    git(id, on) { iptal(); montaj.sifirla(); montaj.dinle = null; const yap = (x) => { P.git?.once?.(x); return montaj.dene(nesneOf(x, montaj.S), x.hedef).sonuc; }; if (on) { for (let i = 0; i < 20 && montaj.asama() < (P.git?.on ?? 0); i++) yap(montaj.oneri().is); for (const a of on) yap(montaj.isAl(a)); } else for (let i = 0; i < 90 && montaj.oneri() && montaj.oneri().is.id !== id; i++) yap(montaj.oneri().is); montaj.dinle = sakla; P.git?.son?.(id); P.basla?.(); ac(true); P.git?.kur?.(); return montaj.oneri()?.is.id ?? 'SON'; },
    /** Sıradaki işi sanal imleçle (aynı etkileşim yolundan) yapar */
    async yap() { const n = montaj.gecmis.length; for (let i = 0; i < 200 && (kamera.ucus || etk.kilit || dunya.oynuyor); i++) { H.devamEt?.(); await bekle(20); } await etk.jest(); for (let i = 0; i < 100 && montaj.gecmis.length === n; i++) await bekle(20); for (let i = 0; i < 400 && etk.kilit; i++) { H.devamEt?.(); await bekle(20); } return this.durum().is; },
    async hepsi() { const iz = []; for (let i = 0; i < 90 && !montaj.bitti; i++) { const a = montaj.oneri().is.id, n = montaj.gecmis.length; await this.yap(); iz.push(a); if (montaj.gecmis.length === n) { iz.push('TAKILDI ' + a + ' · ' + arayuz.sonMesaj?.t); break; } } return iz; },
    kare() { const s = sure.slice(-120); if (s.length < 2) return null; return { fps: +((s.length - 1) * 1000 / (s.at(-1)[0] - s[0][0])).toFixed(1), islemMs: +(s.reduce((a, x) => a + x[1], 0) / s.length).toFixed(2), cizilen: sahne.cizilen, yazilim: sahne.yazilim, cagri: sahne.r.info.render.calls, ucgen: sahne.r.info.render.triangles }; },
  };
}
