import { THREE, V, TEL, mal, M, gKutu, gSil, gCek, yuvarlakDik, dikDelik, gBoru, Topla } from './ortak.js';

export const bilgi = {
  kimlik: 'motor-fisi', ad: 'Altı telli motor fişi', gorev: 'Motorun iki, enkoderin dört telini tek yuvada toplar.', guven: 'yaygın düzen',
  kaynaklar: ['https://www.jst-mfg.com/product/pdf/eng/ePH.pdf', 'https://www.direnc.net/jgb37-520-12v-60rpm-enkoderli-motor'],
  notlar: ['Tip (JST PH, 2,0 adım) satıcı çizimindeki 16 mm genişlikten çıkarıldı.', 'Tel sırası (kırmızı, siyah, sarı, yeşil, mavi, beyaz) satıcı fotoğrafından; satıcının çizimi ortadaki dördü başka diziyor. Bağlantı renge göre yapılır.', 'Yön çıkıntılarının yeri tahmin.'],
};
export const SIRA = ['kirmizi', 'siyah', 'sari', 'yesil', 'mavi', 'beyaz'];
export const TEL_CAP = 1.35;
// Takılma yönü −Z, teller +Z'den çıkar, altı yol Y boyunca (kırmızı üstte). Yön çıkıntıları −X yüzünde. PHR-6: 13,8 x 4,5 x 6,85.
// secenek.telBoy: verilirse fişten çıkan altı tel de çizilir (mm).
export function yap(_T, _y, { telBoy = 2.2 } = {}) {
  const grup = new THREE.Group(), t = new Topla(), b = mal('#f3f2ec', { roughness: 0.42 }), S = M.kalay(), B = 6.85;
  const s = yuvarlakDik(4.5, 13.8, 0.35); SIRA.forEach((_, i) => s.holes.push(dikDelik(0.15, 5 - i * 2, 1.7, 1.45))); t.e(gCek(s, B, 0.12, 1), b, 0, 0, -B / 2);
  for (const k of [-1, 1]) t.e(gKutu(0.7, 1.2, 5.2, 0.15, 1), b, -2.5, k * 4, -0.55);                     // yön çıkıntıları
  for (const k of [-1, 1]) t.e(gKutu(1.4, 0.55, 1.6, 0.15, 1), b, -0.3, k * 7, 1.6);
  const uclar = { agiz: { konum: V(0, 0, -B / 2), yon: V(0, 0, -1), tur: 'soket' } };
  SIRA.forEach((ad, i) => {
    const h = 5 - i * 2; t.e(gKutu(1.45, 1.2, 0.3), M.ic(), 0.15, h, 0.2); t.e(gKutu(0.12, 0.95, 2.4), S, -0.62, h, -2); t.e(gKutu(0.12, 0.95, 2.4), S, 0.92, h, -2);
    t.e(gKutu(0.05, 1.05, 1.5), mal('#3a3b3a'), 2.26, h, -0.4); t.e(gKutu(0.06, 0.75, 1.0), S, 2.27, h, -0.3);                                                          // kontak penceresi
    const r = TEL_CAP / 2, m = mal(TEL[ad], { roughness: 0.36 }); uclar['tel:' + ad] = { konum: V(0.15, h, B / 2 - 0.3), yon: V(0, 0, 1), tur: 'tel', renk: TEL[ad], cap: TEL_CAP };
    if (telBoy <= 6) t.e(gSil(r, r, telBoy + 1.5, 'z', 14), m, 0.15, h, B / 2 + telBoy / 2 - 0.75);
    else { const y = h * 0.62, L = telBoy, e = [[0.15, h, B / 2 - 1.4], [0.15, h, B / 2 + 4], [0.6 + (i % 2) * 1.1, h * 0.8, B / 2 + L * 0.22], [-1 - (i % 3), y, B / 2 + L * 0.55], [1.6 - (i % 2) * 2.4, y * 1.25, B / 2 + L * 0.85], [0.4, h * 1.15, B / 2 + L]]; t.e(gBoru(e, r, 60, 12), m); t.e(gSil(0.33, 0.33, 4, 'z', 10), S, 0.4, h * 1.15, B / 2 + L + 1.6); t.e(gSil(r, r, 0.02, 'z', 14), m, 0.4, h * 1.15, B / 2 + L); }
  });
  t.bitir(grup, 'motor-fisi'); return { grup, uclar, oynar: {} };
}
