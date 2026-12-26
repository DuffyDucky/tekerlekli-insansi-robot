// 45x45 K10 gizli köşe (zamak) + iki M8 set vida. Çerçeve CAD ic_kose_baglanti ile aynı: birleşim köşesi orijinde,
// KISA ayak +X boyunca (ara rayın z yüzündeki kanalda, derinlik −Z), UZUN ayak +Z boyunca (uzun rayın iç yüzündeki kanalda, derinlik −X). Y: kanal eni.
import { THREE, V, PI, mal, gCek, sekil, yuvDelik } from './ortak.js';
import { GIZLI as G, GIZLI_VIDA, PROFIL, SETVIDA } from '../duzeltme-iskelet.js';
import { kalip, agla, disMal, delikIci } from './ornek.js';
import * as setvida from './setvida.js';

export const bilgi = {
  kimlik: 'gizli-kose', ad: 'Gizli köşe', gorev: 'İki profili kanalın içinden birleştirir, dışarıdan görünmez.', guven: 'üretici',
  kaynaklar: ['https://www.doguskalip.com.tr/Urun/2635/45x45-gizli-kose-baglanti-parcasi', 'https://www.cnc-marketi.com/urun/45x45-gizli-kose-baglanti-90-k10'],
  notlar: ['Ürün 45’lik profil için; 40’lık ağır profilin kanalına girip girmediği denenmeli.', 'Kalınlık ve flanş yerleri çizimden ölçüldü. Alt köşenin 1 mm kırığı tahmin.', 'Kanala yalnız profilin ucundan girer.'],
};
/** Dış köşenin birleşim köşesine uzaklığı (iki eksende de): boyunun arka yüzü yüzden bu kadar içeride */
export const DIP = PROFIL.dudak - G.flansPay + G.kalin, YUZ = PROFIL.dudak - G.flansPay;      // 12,3 ve 4,2
/** Ayağın düzlem biçimi (u: dış köşeden boy, v: en) kalınlık boyunca çekilir. Yerel: u → +X, v → Y, kalınlık z 0 (arka) … kalin (vida tarafı) */
function ayak(t, uzun, m, koy) {
  const L = uzun ? G.uzun : G.kisa, f0 = uzun ? G.flansUzun : G.flansKisa, f1 = uzun ? L - G.tepePah : L, dl = uzun ? G.delikUzun : G.delikKisa, b = G.boyun / 2, fz0 = G.kalin - G.flansPay - G.flansT, R = G.vidaD / 2, bas = uzun ? G.kalin : 0, son = uzun ? L - G.tepePah : L;
  const e = (g, mm) => t.e(g.applyMatrix4(koy), mm), s = sekil([[bas, -b], [son, -b], [son, b], [bas, b]]); s.holes.push(yuvDelik(dl, 0, R + 0.12)); e(gCek(s, G.kalin, 0, 0, 14), m);
  if (uzun) e(gCek(sekil([[son, 0], [L, G.tepePah], [L, G.kalin - G.tepePah], [son, G.kalin]]), G.boyun).applyMatrix4(new THREE.Matrix4().makeBasis(V(1, 0, 0), V(0, 0, 1), V(0, -1, 0)).setPosition(0, b, 0)), m);
  // flanşlar: iki yanda; arka köşesi kırık (döküm), uzun ayağın ucu 45° inceliyor
  const w = G.flans / 2, p = uzun ? G.ucPah : 0, a = G.altPah, z0 = fz0, z1 = fz0 + G.flansT;
  for (const y of [-1, 1]) { const K = [[b - 0.2, z0], [w - a, z0], [w, z0 + a], [w, z1], [b - 0.2, z1]], v = []; const n = K.length, q = (i, uc) => { const [h, z] = K[i]; return [uc ? f1 - Math.max(0, p - (w - h)) : f0, y * h, z]; };
    const uc3 = (A, B, C) => (y < 0 ? v.push(...A, ...B, ...C) : v.push(...A, ...C, ...B)); for (let i = 0; i < n; i++) { const j = (i + 1) % n; uc3(q(i, 0), q(i, 1), q(j, 1)); uc3(q(i, 0), q(j, 1), q(j, 0)); } for (let i = 1; i < n - 1; i++) { uc3(q(0, 0), q(i, 0), q(i + 1, 0)); uc3(q(0, 1), q(i + 1, 1), q(i, 1)); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v.map((x) => x), 3)); g.computeVertexNormals(); e(g, m); }
  e(delikIci(R, G.kalin, 28).rotateX(PI / 2).translate(dl, 0, G.kalin / 2), disMal(SETVIDA[G.vidaD].adim, { ic: true, ad: 'zamak', renk: ['#4d5256', '#868c91', '#a7acb0', '#868c91', '#5a5f63'] }));
}
const KISA = new THREE.Matrix4().makeBasis(V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)).setPosition(-DIP, 0, -DIP), UZUN = new THREE.Matrix4().makeBasis(V(0, 0, 1), V(0, -1, 0), V(1, 0, 0)).setPosition(-DIP, 0, -DIP);
export const kalipVer = () => kalip('gizli', (t) => { const m = mal('#a9aeb2', { metalness: 0.8, roughness: 0.46 }); ayak(t, false, m, KISA); ayak(t, true, m, UZUN); });
/** Vida ekseni üstündeki yer: sik 0 gevşek (ucu tabandan GEVSEK mm geride) … 1 ucu kanal tabanında */
export const GEVSEK = 2;
export const vidaYeri = (hangi, sik = 1) => { const d = PROFIL.taban - (1 - sik) * GEVSEK; return hangi === 'kisa' ? V(G.delikKisa - DIP, 0, -d) : V(-d, 0, G.delikUzun - DIP); };
export function yap({ vidali = true, sik = 0 } = {}) {
  const grup = agla(kalipVer(), 'gizli-kose'), oynar = { vidaKisa: null, vidaUzun: null }; const b = GIZLI_VIDA.boy;
  if (vidali) for (const [ad, h] of [['vidaKisa', 'kisa'], ['vidaUzun', 'uzun']]) { const g = new THREE.Group(), v = setvida.yap(); g.add(v.grup); if (h === 'kisa') g.rotation.y = -PI / 2; g.position.copy(vidaYeri(h, sik)); g.userData.govde = v.grup; grup.add(g); oynar[ad] = g; }
  /** Vidayı ilerlet: s 0…1; kendi ekseninde de döner (sağ diş, saat yönünde girer) */
  oynar.sik = (ad, s) => { const g = oynar[ad]; if (!g) return; g.position.copy(vidaYeri(ad === 'vidaKisa' ? 'kisa' : 'uzun', s)); g.userData.govde.rotation.x = -s * GEVSEK / SETVIDA[G.vidaD].adim * 2 * PI; };
  const ust = (h) => { const p = vidaYeri(h, 1); return h === 'kisa' ? p.add(V(0, 0, b)) : p.add(V(b, 0, 0)); };
  return { grup, oynar, uclar: { kisa: { konum: V(G.kisa - DIP, 0, -YUZ - G.kalin / 2), yon: V(1, 0, 0), tur: 'ayak' }, uzun: { konum: V(-YUZ - G.kalin / 2, 0, G.uzun - DIP), yon: V(0, 0, 1), tur: 'ayak' }, vidaKisa: { konum: ust('kisa'), yon: V(0, 0, 1), tur: 'alyan', s: 4 }, vidaUzun: { konum: ust('uzun'), yon: V(1, 0, 0), tur: 'alyan', s: 4 } } };
}
