// Gövde ve omuz bölümünün modelleri: CAD ağından gelen baskı parçaları ve servolar, elle çizilen perçin somun, perçin pensesi, bastırma halkaları, çekiç, servo test cihazı, pil yatağı, fiş, yıldız tornavida. Alet boyları yaygın olanlardır (tahmin), öğretici ölçü değildir.
// Yerel eksen: +X dışa (alete) bakar. Omuz kutusu parçaları K ekseninde (omuz-olcu.js), kendi ortalarına göre.
import * as THREE from 'three';
import { V, mal, ag, kutu, silindir, torna, doku } from '../yardim.js';
import { cadParca } from './cad-parca.js';
import { orta } from '../bolumler/govde-cad.js';
import { PERCIN, HORN_VIDA, RUL, KAP, SV } from '../bolumler/omuz-olcu.js';
const PI = Math.PI, G = () => new THREE.Group(), xt = (nk, m, n = 28) => { const o = torna(nk, m, 'x', n); return o; };
const celik = () => mal('#b9bec3', { metalness: 0.55, roughness: 0.45 }), koyu = () => mal('#3b4046', { metalness: 0.4, roughness: 0.55 }), alu = () => mal('#a9afb5', { metalness: 0.45, roughness: 0.5 }), siyah = () => mal('#1f2226', { roughness: 0.6 });
export const BASKI = '#3f7f8c', BASKI2 = '#6aa3ad', baski = (r = BASKI) => mal(r, { roughness: 0.62 });
/** CAD ağı, verilen CAD noktası orijinde kalacak biçimde */
export function cadKoy(g, kod, m, o) { const a = cadParca(kod, m), c = orta(kod); a.position.set(c[0] - o[0], c[1] - o[1], c[2] - o[2]); g.add(a); return a; }

/** Braket: x direkten dışa, y altından yukarı, z öne */
export function braket(kod, y) { const g = G(); cadKoy(g, kod, alu(), [20, y, 0]); return g; }
/** Perçin somun: +X flanşın dışı, orijin flanşın saca oturan yüzü. sik(k): gövde kısalır, sacın arkasında şişer */
export function percin() {
  const g = G(), m = mal('#cfd3d6', { metalness: 0.5, roughness: 0.45 }), P = PERCIN, ic = P.d / 2, L = P.boy - P.flT; g.add(xt([[ic, 0], [P.flR - 0.2, 0], [P.flR, 0.2], [P.flR, P.flT - 0.2], [P.flR - 0.2, P.flT], [ic + 0.4, P.flT], [ic, P.flT - 0.4], [ic, 0]], m));
  const b = xt([[ic, 0], [P.R, 0], [P.R, -L + 0.4], [P.R - 0.4, -L], [ic, -L], [ic, 0]], m), s = xt([[P.R, -3], [P.sisR, -3.05], [P.sisR + 0.1, -3.6], [P.R + 0.5, -5], [P.R, -5.4]], m); g.add(b, s, xt([[ic, -L + 0.2], [ic, 0.4]], mal('#4a4f54', { side: THREE.DoubleSide, roughness: 0.6 }))); const sik = (k) => { b.scale.x = 1 - k * P.kisa / L; s.visible = k > 0.02; s.scale.set(1, 0.75 + 0.25 * k, 0.75 + 0.25 * k); }; sik(0); return { grup: g, oynar: { sik } };
}
/** Perçin pensesi: orijin burnun flanşa değen yüzü, dişli uç −X'te, kollar +X'te Z yönünde açılır. kollar(k): 0 açık, 1 kapalı; uc(a): dişli ucun dönüşü */
export const PENSE = { uc: 11, kol: 112, menteseX: 34, ac: 0.5, kapa: 0.13 };
export function pense() {
  const g = G(), kirmizi = mal('#c23b2e', { roughness: 0.5 }), lastik = mal('#24272b', { roughness: 0.85 }), u = G(); g.add(xt([[2.8, 0], [7, 0], [9, 3], [9, 16], [11, 18], [11, 50], [8, 54], [0, 54]], celik()));
  u.add(silindir(2.45, 2.45, PENSE.uc + 2, mal('#8c9298', { metalness: 0.5, roughness: 0.5 }), -PENSE.uc / 2 + 1, 0, 0, 'x', 18)); for (let i = 0; i < 9; i++) { const t = ag(new THREE.TorusGeometry(2.45, 0.16, 6, 18).rotateY(PI / 2), koyu()); t.position.x = -PENSE.uc + 1 + i * 1.1; u.add(t); } u.add(silindir(6.5, 6.5, 16, koyu(), 66, 0, 0, 'x', 6), silindir(2.5, 2.5, 8, celik(), 56, 0, 0, 'x', 16)); g.add(u);
  const kol = [1, -1].map((s) => { const k = G(); k.position.set(PENSE.menteseX, 0, s * 8); const c = G(); c.add(kutu(26, 7, 9, kirmizi, 10, 0, s * 3, 2), silindir(4, 4, PENSE.kol - 20, kirmizi, PENSE.kol / 2 + 4, 0, s * 4, 'x', 18), silindir(6.4, 6, 62, lastik, PENSE.kol - 20, 0, s * 4, 'x', 20)); k.add(c); g.add(k); return [k, s]; });
  const kollar = (k) => { const a = PENSE.ac + (PENSE.kapa - PENSE.ac) * k; for (const [o, s] of kol) o.rotation.y = -s * a; }; kollar(0); return { grup: g, oynar: { kollar, uc: (a) => { u.rotation.x = a; } } };
}
/** Sağ kolun tutulan yeri (pense yereli), kollar k kadar kapalıyken */
export const penseTut = (k) => { const a = PENSE.ac + (PENSE.kapa - PENSE.ac) * k, r = PENSE.kol - 16; return V(PENSE.menteseX + Math.cos(a) * r - Math.sin(a) * 4, 0, 8 + Math.sin(a) * r + Math.cos(a) * 4); };
/** Bastırma halkası: orijin basan yüz, +X topuz; L: halkanın boyu */
export function halka(ic, dis, renk, L = 15) { const g = G(), m = mal(renk, { roughness: 0.55 }), a = ic / 2, b = dis / 2; g.add(xt([[a, 0], [b, 0], [b, L], [b - 1, L + 1], [a, L + 1], [a, 0]], m, 48), xt([[0, L], [b, L], [b, L + 4], [b - 1.5, L + 5], [0, L + 5]], m, 48), xt([[0, 20], [9, 20], [8, 30], [13, 38], [13, 46], [9, 50], [0, 50]].map(([r, x]) => [r, x - 15 + L]), mal('#8a5a34', { roughness: 0.6 }), 28)); return g; }
/** Çekiç: orijin vuran yüz, baş +X'e, sap +Z'ye */
export function cekic() { const g = G(); g.add(xt([[0, 0], [11, 0], [12, 1.5], [12, 12], [9, 16], [9, 26], [12, 30], [12, 52], [8, 62], [0, 62]], koyu()), silindir(8, 6.5, 170, mal('#b98a52', { roughness: 0.7 }), 36, 0, 92, 'z', 20)); return g; }

/** DS3235: orijin gövdenin ortası (kulaklar arası), mil +Y yanda 10 mm kaçık. mil(a): milin dönüşü; kablo ucu ayrıca gösterilir */
export const SERVO_O = [124.5, 1260, 0], SERVO_KABLO = V(-14, 20, 0);
export function servo() {
  const g = G(); cadKoy(g, 'ds', mal('#2a2d31', { roughness: 0.55 }), SERVO_O); const y = new THREE.MeshStandardMaterial({ roughness: 0.6, map: doku(26, 12, (c) => { c.fillStyle = '#c9a13b'; c.fillRect(0, 0, 26, 12); c.fillStyle = '#16191c'; c.font = '700 5px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DS3235', 13, 6.3); }, 12) }); const e = ag(new THREE.PlaneGeometry(26, 12), y); e.rotation.set(0, PI / 2, PI / 2); e.position.set(20.3, -12, 0); g.add(e);
  const m = G(); m.position.set(0, 10, 0); const c = cadKoy(m, 'dsMil', mal('#d6b45a', { metalness: 0.5, roughness: 0.45 }), [SERVO_O[0], 1270, 0]); void c; m.add(kutu(0.5, 5, 1.1, mal('#e4572e', { roughness: 0.6 }), 25.6, 3.4, 0)); g.add(m); const k = G(); k.add(kabloAg([V(-14, 19, 0), V(-14, 27, 0), V(-6, 30, 4), V(-2, 30, 14), V(-8, 29, 20)])); g.add(k); return { grup: g, oynar: { mil: (a) => { m.rotation.x = a; }, uc: (v) => { k.visible = v; } } };
}
/** Üç telli yassı servo kablosu; noktalar dünya ya da yerel */
const TEL = ['#4a3026', '#c0392b', '#e08a2e'];
export function kabloAg(n) { const g = G(), y = new THREE.CatmullRomCurve3(n, false, 'centripetal'); TEL.forEach((r, i) => { const t = ag(new THREE.TubeGeometry(y, 28, 0.75, 8), mal(r, { roughness: 0.6 })); t.position.y = (i - 1) * 0.05; t.position.z = (i - 1) * 1.35; g.add(t); }); return g; }
/** Servo ile cihaz arasındaki kablo: uçlar değişince yeniden çizilir */
export function kabloCiz() { const g = G(); let son = ''; const ciz = (n) => { const a = n.map((p) => p.toArray().map((x) => x.toFixed(1)).join()).join('|'); if (a === son) return; son = a; for (const c of [...g.children]) { c.traverse((o) => o.geometry?.dispose()); g.remove(c); } g.add(kabloAg(n)); }; return { grup: g, oynar: { ciz } }; }
/** Rulman kapağı: orijin CAD kutusunun ortası */
export function kapak() { const g = G(); cadKoy(g, 'kapak', baski(BASKI2), orta('kapak')); for (const [y, z] of KAP.d) g.add(silindir(1.66, 1.66, 0.1, siyah(), KAP.bas - orta('kapak')[0] + 0.02, y, z, 'x', 16)); return g; }
/** 6808-2RS: +X dış yüz, orijin dış yüzün ortası */
export function rulman() { const g = G(), o = [RUL.x[1], 1270, 0]; cadKoy(g, 'rulDis', celik(), o); cadKoy(g, 'rulIc', celik(), o); for (const x of [-0.45, -RUL.t + 0.45]) { const r = ag(new THREE.RingGeometry(22.2, 24.1, 48).rotateY(x > -1 ? PI / 2 : -PI / 2), mal('#7c2f28', { roughness: 0.75 })); r.position.x = x; g.add(r); } return g; }
export function yuva() { const g = G(); cadKoy(g, 'yuva', baski(), [0, 1270, 0]); return g; }
/** Kutunun üstündeki kalem yazısı (SAĞ / SOL): kovanın ön yüzünde */
export function yazi(s) { const m = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.8, map: doku(30, 12, (c) => { c.font = '700 9.5px "Segoe Print","Comic Sans MS",cursive'; c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 15, 6.4); }, 12) }); const g = G(), a = new THREE.Mesh(new THREE.PlaneGeometry(26, 10.4), m); g.add(a); return g; }
/** Horn: orijin iç yüzün ortası, CAD duruşunda (kol aşağıda) delikler çarpı */
export function horn(kod = 'horn', o = [146.7, 1270, 0], renk = '#8f979e') { const g = G(); cadKoy(g, kod, mal(renk, { metalness: 0.45, roughness: 0.45 }), o); return g; }
/** Horn vidası: orijin başın altı */
export function hornVida() { const g = G(); g.add(xt([[0, 2.1], [1.6, 2.1], [2.7, 1.2], [2.75, 0], [1.5, 0], [1.5, -HORN_VIDA], [0, -HORN_VIDA]], celik(), 24)); for (const a of [0, PI / 2]) { const k = kutu(0.1, 3, 0.6, siyah(), 2.08, 0, 0); k.rotation.x = a; g.add(k); } return g; }
/** Yıldız tornavida, ucunda vidası: orijin vidanın başının altı */
export function tornavida() { const g = G(), v = hornVida(); g.add(v, silindir(2.6, 2.6, 72, celik(), 2 + 36, 0, 0, 'x', 18), xt([[0, 72], [7, 72], [9.5, 78], [11, 92], [11, 138], [9, 146], [0, 148]], mal('#d9a02c', { roughness: 0.5 }), 24)); for (let i = 0; i < 6; i++) { const a = i * PI / 3; g.add(silindir(1.6, 1.6, 44, siyah(), 114, Math.cos(a) * 10.4, Math.sin(a) * 10.4, 'x', 10)); } return { grup: g, oynar: { vida: v } }; }

/** Servo test cihazı (CCPM): tabanı y = 0, pinler −X'te, düğme ve ışıklar üstte. led(i): −1 kapalı, 0 Manual, 1 Neutral, 2 Auto */
export const TEST = { w: 58, d: 46, h: 20, pin: [-29, 12, 0], tus: [15, 21.5, 12] };
export function test() {
  const g = G(), { w, d, h } = TEST, m = mal('#26436b', { roughness: 0.55 }), ust = new THREE.MeshStandardMaterial({ roughness: 0.6, map: doku(w, d, (c) => { c.fillStyle = '#26436b'; c.fillRect(0, 0, w, d); c.fillStyle = '#ffffff'; c.font = '700 4.4px "Segoe UI",sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; ['Manual', 'Neutral', 'Auto'].forEach((s, i) => c.fillText(s, 11, 7 + i * 7.4)); c.textAlign = 'center'; c.font = '600 3.6px "Segoe UI",sans-serif'; c.fillText('Select', w / 2 + 15, d / 2 + 20.4); c.fillText('SERVO', 9, 40.5); }, 14) });
  g.add(kutu(w, h, d, [m, m, ust, m, m, m], 0, h / 2, 0)); const led = [0, 1, 2].map((i) => { const y = new THREE.MeshStandardMaterial({ color: '#4d5560', roughness: 0.4, emissive: '#000000' }), a = ag(new THREE.SphereGeometry(2, 18, 12), y); a.position.set(-w / 2 + 6, h + 0.3, -d / 2 + 7 + i * 7.4); g.add(a); return y; });
  const k = G(); k.position.set(15, h, -9); k.add(silindir(8.5, 9.5, 11, siyah(), 0, 5.5, 0, 'y', 28), kutu(1.4, 0.6, 7, mal('#f2f2f2'), 0, 11.1, -3.6)); g.add(k); const t = silindir(5, 5, 4, mal('#d2453a', { roughness: 0.45 }), TEST.tus[0], h + 1.4, TEST.tus[2], 'y', 28); g.add(t);
  for (const y of [-1, 0, 1]) g.add(kutu(7, 0.8, 0.8, mal('#cfa94c', { metalness: 0.5, roughness: 0.4 }), -w / 2 - 3, 12, y * 2.54)); g.add(kutu(1.4, 7, 11, siyah(), -w / 2 - 0.4, 12, 0));
  return { grup: g, oynar: { led: (i) => led.forEach((y, j) => { y.emissive.set(j === i ? '#39ff6a' : '#000000'); y.color.set(j === i ? '#b9ffc9' : '#4d5560'); }) } };
}
/** 4 × AA pil yatağı, kablosu −X'e (cihaza) */
export function pil() { const g = G(); g.add(kutu(62, 4, 66, siyah(), 0, 2, 0, 1)); for (const s of [-1, 1]) g.add(kutu(62, 14, 2.5, siyah(), 0, 8, s * 32)); [0, 1, 2, 3].forEach((i) => { const x = (i - 1.5) * 15; g.add(silindir(7, 7, 34, mal('#2f7d4a', { roughness: 0.45 }), x, 11, i % 2 ? 8 : -8, 'z', 24), silindir(7.05, 7.05, 15, mal('#d8a53a', { roughness: 0.45 }), x, 11, i % 2 ? -16.4 : 16.4, 'z', 24)); }); for (const [r, z] of [['#c0392b', -2.4], ['#26292d', 2.4]]) { const y = new THREE.CatmullRomCurve3([V(-31, 6, z), V(-40, 5, z), V(-52, 11, z)]); g.add(ag(new THREE.TubeGeometry(y, 16, 1.1, 8), mal(r, { roughness: 0.6 }))); } return g; }
/** Servo fişi: orijin ağzı, +X takma yönü */
export function fis() { const g = G(); g.add(kutu(15, 4, 9, siyah(), -7.5, 0, 0, 0.6)); TEL.forEach((r, i) => g.add(kutu(0.2, 1.4, 1.6, mal('#cfa94c'), 0.02, 0, (i - 1) * 2.54), silindir(0.8, 0.8, 6, mal(r), -17, 0, (i - 1) * 1.35, 'x', 10))); return g; }
export { SV };
