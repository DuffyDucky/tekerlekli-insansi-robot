import { THREE, V, PI, bir, fiz, mal, M, doku, yaz, gKutu, gCek, sekil, Topla } from './ortak.js';
import { gHortum } from './blokA-ortak.js';

export const bilgi = {
  kimlik: 'mini-sigorta', ad: 'Mini bıçak sigorta', gorev: 'Akım fazla olursa içindeki tel erir ve hattı keser.', guven: 'satıcı',
  kaynaklar: ['https://www.motorobit.com/75a-mikro-oto-sigorta-bicak-sigorta', 'https://www.motorobit.com/2a-mikro-oto-sigorta-bicak-sigorta', 'https://www.farnell.com/datasheets/2288831.pdf'],
  notlar: ['Alçak profil mini, 10,9 x 8,73 mm (satıcı). 7,5 A kahverengi, 2 A gri (satıcı fotoğrafı).', 'Bıçak eni ve aralığı fotoğraftan oranla. Üstteki sayının biçimi temsili.', 'Bu boyun alınan yuvada sıkı tutup tutmadığı bilinmiyor: sigorta gelince dene.'],
};
export const DEGER = { '7,5': { renk: '#6e4310', ad: '7,5 A', yazi: '7.5' }, '5': { renk: '#b98a5a', ad: '5 A', yazi: '5' }, '2': { renk: '#6f7276', ad: '2 A', yazi: '2' } };
export const MS = { boy: 8.73, en: 10.9, kalin: 3.81, bicak: 3.4 };
/** Sigortayı grup'a kurar: bıçak uçları y = 0, bıçaklar Z boyunca yan yana, üstü y = 8,73 */
export function sigortaKur(grup, deger = '7,5') {
  const D = DEGER[deger] || DEGER['7,5'], t = new Topla(), S = M.kalay(), g = fiz(D.renk, { roughness: 0.22, clearcoat: 0.5, transparent: true, opacity: 0.8 }), H = MS.boy, yan = (n, w) => gCek(sekil(n), w, 0.12, 1).rotateY(-PI / 2).translate(w / 2, 0, 0);
  t.e(yan([[-5.45, H - 2.6], [5.45, H - 2.6], [5.45, H], [-5.45, H]], MS.kalin), g); t.e(yan([[-2.2, 0.75], [-1, 0.55], [1, 0.55], [2.2, 0.75], [2.2, 1.4], [3.3, 1.4], [3.3, H - 2.55], [-3.3, H - 2.55], [-3.3, 1.4], [-2.2, 1.4]], 2.9), g);
  for (const s of [-1, 1]) t.e(gCek(sekil([[1.95, 0.35], [2.3, 0], [4.55, 0], [4.9, 0.35], [4.9, 6.9], [1.95, 6.9]].map(([z, y]) => [z * s, y])[s > 0 ? 'slice' : 'reverse']()), 0.8, 0.08, 1).rotateY(-PI / 2).translate(0.4, 0, 0), S);
  t.e(gHortum([V(0, 5.6, -2.2), V(0, 6, -1.4), V(0, 3, -0.9), V(0, 2.6, -0.4), V(0, 5.6, 0), V(0, 6, 0.5), V(0, 3, 1), V(0, 2.8, 1.5), V(0, 5, 2.2)], 0.22, 30, 6), S); t.bitir(grup, 'mini-sigorta');
  const e = new THREE.Mesh(new THREE.PlaneGeometry(8, 3).rotateX(-PI / 2).rotateY(PI / 2), bir('miniSayi' + deger, () => new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.5, map: doku(8, 3, (c) => yaz(c, D.yazi, 4, 1.6, 2.9, { renk: '#f6f4ec', kalin: 700 }), 40) }))); e.position.y = H + 0.02; e.name = 'sayi'; e.userData.yaprak = true; grup.add(e); return grup;
}
export function yap(_T, _y, { deger = '7,5' } = {}) {
  const grup = new THREE.Group(), i = new THREE.Group(); sigortaKur(i, deger); i.position.y = -MS.boy / 2; grup.add(i); return { grup, oynar: {}, deger, uclar: { uc: { konum: V(0, -MS.boy / 2, 0), yon: V(0, -1, 0), tur: 'bicak' }, tut: { konum: V(0, MS.boy / 2, 0), yon: V(0, -1, 0), tur: 'tut' } } };
}
