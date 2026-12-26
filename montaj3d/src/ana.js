// Giriş: adresteki karma ya da seçim ekranı bir bölüm seçer, kabuk o bölümü açar. (Bölümler: src/bolumler/dizin.js)
import veri from 'veri:kayit';
import { BOLUMLER, SIRADA } from './bolumler/dizin.js';
import { bolumSec } from './secim.js';
import { basla, hatalar } from './kabuk.js';

const bolumVeri = (B) => (B.kimlik === 'arka-sag' ? veri : veri.bolum[B.kimlik]);
addEventListener('hashchange', () => { if (BOLUMLER.some((b) => location.hash === '#' + b.kimlik && b.kimlik !== window.__bolum)) location.reload(); });
(async () => { const { B, ...o } = await bolumSec(BOLUMLER, SIRADA, Object.fromEntries(BOLUMLER.map((b) => [b.kimlik, bolumVeri(b)]))); window.__bolum = B.kimlik; document.title = `Lale: ${B.ad}`; await basla(B, bolumVeri(B), o); })()
  .catch((e) => { console.error(e); hatalar.push(String(e.stack || e)); window.__hata = hatalar; const b = document.querySelector('.bosluk'); if (b) b.textContent = 'Açılamadı. Sayfayı yenile, olmazsa başka bir tarayıcıda aç.'; });
