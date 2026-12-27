// Kabuk bandı kalıbı, mantık yanı (three'siz): "saydam yer + aynı renk + numaralı delik" ve "bandı yönüyle it, elle vidala, sık". Bant kaydı (etek-olcu.js) ve sözlerle çağrılır.
// Bandın durumu sayı: 0 masada, 1 yerinde, 2 braket vidası elle, 3 sıkı. Adlar: kabuk:<k> eldeki, kabukt:<k> takılı bant; yol:<k>:<yan> yaklaşma yeri; dl:<k>:<no> numaralı delik.
import { birlestir } from './kaliplar.js';
/** Bandın dört duruşu: 0 doğru, 1 içi dışa, 2 baş aşağı, 3 ikisi birden. Masada içi dışa bekler */
export const DURUS = 4, MASADA = 1;
export const braketDeligi = (b) => b.delik.find((d) => d.is === 'braket').no;
/** Üç iş: it:<k>, vida:<k>, sik:<k>. al(S) → 0…3, koy(S, n). engel: itmeden önce bakılacaklar (yön sorusu dahil) */
export function bantKalibi(b, { asama: [a0, a1], al, koy, engel, it, vida, sik }) {
  const { k } = b, dl = `dl:${k}:${braketDeligi(b)}`, en = (n, soz, coz) => (S) => (al(S) >= n ? null : { tur: 'sira', soz, coz: [coz] }), yap = (n) => ({ bitti: (S) => al(S) >= n, yap: (S) => koy(S, n) });
  return birlestir(
    { isler: [{ id: 'it:' + k, asama: a0, nesne: 'kabuk:' + k, hedef: `yol:${k}:it`, el: 'kaydir', ...yap(1), engel }], metin: { ['it:' + k]: it } },
    { isler: [{ id: 'vida:' + k, asama: a1, nesne: b.vida.nesne, hedef: dl, el: 'cevir', tip: 'vida', tur: 2.2, ...yap(2), engel: en(1, 'Vida bandın üstünden girer. Önce bandı yerine it.', 'it:' + k) }], metin: { ['vida:' + k]: vida } },
    { isler: [{ id: 'sik:' + k, asama: a1, nesne: 'alyan2', hedef: dl, el: 'cevir', arac: 'alyan', tip: 'alyan', tur: 1.2, ...yap(3), engel: en(2, 'Sıkılacak vida yok. Önce onu elle tak.', 'vida:' + k) }], metin: { ['sik:' + k]: sik } },
  );
}
/** Nesnenin gidebileceği yerler: bant için bütün yaklaşma yanları, vida için bütün numaralar. Hangisi olduğunu kullanıcı bulur */
export function bantHedefler(b, n, x) { if (n === 'kabuk:' + b.k) return x ? [] : Object.keys(b.yol).map((y) => `yol:${b.k}:${y}`); if (n === b.vida.nesne) return x === 1 ? b.delik.map((d) => `dl:${b.k}:${d.no}`) : []; /* kısa vida bant yerindeyken hep denenebilir, dolu delik dışında */ if (n === b.kisa.nesne) return x ? b.delik.filter((d) => x === 1 || d.is !== 'braket').map((d) => `dl:${b.k}:${d.no}`) : []; if (n.startsWith('alyan')) return x === 2 ? [`dl:${b.k}:${braketDeligi(b)}`] : []; return []; }
/** Yanlış yaklaşma, yanlış delik, yanlış vida, yanlış alyan: sebep + ne yapmalı. Uymuyorsa null. kala: kısa vidanın ucu somuna bu kadar kala biter (yazıyla), x: bandın durumu, dip: kenar deliğinin derinliği */
export function bantYanlis(b, n, h, { kala, x, dip }) {
  const [t, k, y] = h.split(':'), no = braketDeligi(b); if (k !== b.k) return null; if (t === 'yol' && n === 'kabuk:' + k) return b.yol[y]?.soz || null; if (t !== 'dl') return null;
  if (n === b.kisa.nesne) return +y === no ? `M3×${b.kisa.boy} burada kısa: ucu somuna ${kala} mm kala biter, vida boşa döner. M3×${b.vida.boy} olanı al.` : `Doğru, bu deliğe M3×${b.kisa.boy} girecek, ama komşu bant gelince. ${x > 1 ? 'O zamana kadar boş kalsın, vidayı tepsiye geri koy.' : `Şimdi boş bırak, M3×${b.vida.boy} vidayı ${no} numaraya tak.`}`;
  if (n === b.vida.nesne) return +y === no ? null : `${y} numaranın dibi kapalı, ${dip} mm derin: M3×${b.vida.boy} dibe dayanır, zorlarsan pirinç somunu söker. Bu vidayı ${no} numaraya tak.`;
  const s = { alyan25: '2,5', alyan3: '3' }[n]; return s ? `${s} mm alyan bu başın yuvasına girmez. 2 mm olanı al.` : null;
}
/** Yanlış duruşun sebebi */
export const yonSoz = (b, ters) => ['', 'İçi dışa bakıyor: duvar braketin ucuna çarpar, bant yerine girmez. Çevir, delikli düz yüz dışa, kabartmalar içeri baksın.', `Baş aşağı duruyor: ${braketDeligi(b)} numaralı delik somundan ${ters} mm kaçar. Çevir, kanatlı kenar üste, dik duvar alta gelsin.`, 'Hem içi dışa hem baş aşağı duruyor: duvar braketin ucuna çarpar. Çevirmeye devam et.'];
/** "Bana göster" çevirirken duruşu söyler: n kaçıncı çevirme */
export const durusSoz = (yon, n) => `${n}. çevirme: ` + ['doğru duruş. Delikli düz yüz dışarıda, kanatlı kenar üstte.', 'içi dışa. Kabartmalar sana bakıyor.', 'baş aşağı. Kanatlı kenar altta kaldı.', 'hem içi dışa hem baş aşağı. Çevirmeye devam.'][yon];
/** Bandın kenarındaki deliklerin numaraları, yazıyla (yon 1: ön kenar, −1: arka kenar) */
export const kenarNo = (b, yon) => { const l = b.delik.filter((d) => d.is === 'dikis' && Math.sign(d.p[2]) === yon).map((d) => d.no); return l.slice(0, -1).join(', ') + ' ve ' + l.at(-1); };
