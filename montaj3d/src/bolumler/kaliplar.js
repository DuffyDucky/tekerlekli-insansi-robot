// Kalıplar: tekrar eden montaj hareketlerinin hazır iş üreticileri (TASARIM § 9.1). Bölüm veriyle çağırır; kalıp işi, engelin sebep cümlesini, sökme işini ve sözleri birlikte verir.
// Dönen: { isler, sokme, metin }. metin[iş] = { t: talimat, u: kısa uyarı, n: neden, o: oldu } (değer ya da (S, V, is) işlevi). birlestir() bölümün kendi sözüyle ezer.
// İş alanları (etkileşim ortak-etk.js'de): el: 'tasi' götür-bırak · 'kaydir' ağzına götür, sonra tek eksende sür · 'it' iki yöne it, sayı tutunca biter · 'cevir' götür, daire çiz (tip: 'vida' | 'kilit' | 'alyan' | 'toplu')
//   'incele' eline al, çevir · 'dokun' değdir · 'cek' tut, çek · 'tikla' bas · 'yatir'.  tur: elin kaç dairesi. sayac: toplu işte kaç tane. hizli(S): aynı hareketin ilki yapıldı, bu kendi oturur.
import { sira } from '../makine.js';
export { sira };
const ver = (x, S) => (typeof x === 'function' ? x(S) : x), bos = { isler: [], sokme: [], metin: {} };
export function birlestir(...l) { const o = { isler: [], sokme: [], metin: {} }; for (const k of l) { const q = { ...bos, ...k }; o.isler.push(...q.isler); o.sokme.push(...q.sokme); for (const [a, m] of Object.entries(q.metin)) o.metin[a] = { ...o.metin[a], ...m }; } return o; }
/** Engelleri sırayla sorar, ilk çıkanı verir */
export const once = (...l) => (S, V) => { for (const f of l) { const e = f && f(S, V); if (e) return e; } return null; };
/** kosul tutmuyorsa sebep + onu kaldıran işler */
export const gerek = (kosul, soz, ...coz) => (S, V) => (kosul(S, V) ? null : sira(ver(soz, S), ...coz));

/** Götür, yerine koy */
export function yerlestir({ id, asama, nesne, hedef, el = 'tasi', bitti, yap, engel, hizli, ...m }) { return { isler: [{ id, asama, nesne, hedef, el, bitti, engel, hizli, yap }], metin: { [id]: m } }; }
/** Rayı (köşeyi) kanalın ağzına getir ve sür. sok: çekince geri çıkar */
export function gecir({ id, asama, nesne, hedef, takili, tak, engel, hizli, sokulur = () => true, sokEngel, sokNesne = nesne, ...m }) {
  return { isler: [{ id, asama, nesne, hedef, el: 'kaydir', hizli, bitti: takili, engel, yap: (S) => tak(S, true) }], sokme: [{ id: 'sok-' + id, nesne: sokNesne, hedef: 'cek', el: 'cek', uygun: (S) => takili(S) && sokulur(S), bitti: (S) => !takili(S), engel: sokEngel, yap: (S) => tak(S, false) }],
    metin: { [id]: { t: 'Kanalın ağzına getir, sonra sür.', ...m }, ['sok-' + id]: { t: m.sokT || 'Tut, geldiği yönde çek.', n: m.sokN || 'Kanaldan geldiği yerden çıkar.', o: 'Çıktı.' } } };
}
/** T-somunları kanala: ağızdan uzunlamasına girer, saat yönünde çeyrek turla kilitlenir. İlki elle, sonrakiler yerine konunca kendi döner.
 *  al(S) → dizi ('yok' | 'duz' | 'kilitli'), hedef(i), sokulur(S, i): cıvatası yokken */
export function tsomunlar({ on = 'somun', asama, n, al, hedef, engel = () => null, sokulur = () => true, ilkEl = true, duzOlur = true, adi = () => '', ...m }) {
  const l = [...Array(n).keys()], var_ = (S) => al(S).some((x) => x === 'kilitli');
  return {
    isler: l.map((i) => ({ id: `${on}:${i}`, asama, no: i, nesne: (S) => (al(S)[i] === 'duz' ? `${on}t:${i}` : 'tsomun'), hedef: hedef(i), el: 'cevir', tip: 'kilit', tur: 0.25, duzOlur, hizli: (S) => !ilkEl || var_(S), bitti: (S) => al(S)[i] === 'kilitli' || (al(S)[i] === 'duz' && !sokulur(S, i)), engel: (S, V) => engel(S, V, i), yap: (S, ek) => { al(S)[i] = ek?.duz ? 'duz' : 'kilitli'; } })),
    sokme: l.map((i) => ({ id: `sok-${on}:${i}`, no: i, nesne: `${on}t:${i}`, hedef: 'cek', el: 'cek', uygun: (S) => al(S)[i] !== 'yok' && sokulur(S, i), bitti: (S) => al(S)[i] === 'yok', yap: (S) => { al(S)[i] = 'yok'; } })),
    metin: Object.fromEntries(l.flatMap((i) => [[`${on}:${i}`, { t: (S) => (al(S)[i] === 'duz' ? 'Bu somun daha dönmedi. Tut, daire çizerek çeyrek tur çevir.' : !ilkEl || var_(S) ? `T-somunu ${adi(i)} kanala bırak. Çeyrek turu kendi atar.` : `T-somunu ${adi(i)} kanala uzunlamasına sok, sonra daire çizerek çeyrek tur çevir.`), n: 'Somunun eni ağızdan geçer, boyu geçmez. İçeride çeyrek tur dönünce enine gelir ve dudağın altına tutunur.', o: 'Döndü ve dayandı: somun kanalda kilitli.', ...m }], [`sok-${on}:${i}`, { t: 'Somunu geri çevirip kanaldan al.', n: 'Uzunlamasına gelince ağızdan çıkar.', o: 'Somun çıktı.' }]])),
  };
}
/** Cıvata (+ pul) elle: al(S) → dizi ('yok' | 'elle' | 'siki') */
export function civatalar({ on = 'civ', asama, nesne = 'm6', l, al, hedef, engel = () => null, tur = 1.5, ilkEl = 1, adi = () => '', ad = 'cıvata', ...m }) {
  const say = (S) => al(S).filter((x) => x !== 'yok').length;
  return {
    isler: l.map((i) => ({ id: `${on}:${i}`, asama, no: i, nesne, hedef: hedef(i), el: 'cevir', tip: 'vida', tur, hizli: (S) => say(S) >= ilkEl, bitti: (S) => al(S)[i] !== 'yok', engel: (S, V) => engel(S, V, i), yap: (S) => { al(S)[i] = 'elle'; } })),
    sokme: l.map((i) => ({ id: `sok-${on}:${i}`, no: i, nesne: `${on}t:${i}`, hedef: 'cek', el: 'cek', uygun: (S) => al(S)[i] === 'elle', bitti: (S) => al(S)[i] === 'yok', yap: (S) => { al(S)[i] = 'yok'; } })),
    metin: Object.fromEntries(l.flatMap((i) => [[`${on}:${i}`, { t: (S) => (say(S) >= ilkEl ? `Sıradaki ${ad}yı ${adi(i)} deliğe götür. Turlarını kendi atar.` : `${ad[0].toLocaleUpperCase('tr') + ad.slice(1)}yı ${adi(i)} deliğe götür, elle birkaç tur çevir.`), n: 'Önce hepsi elle. Biri baştan sıkılırsa öbürlerinin deliği somunu ıskalar.', o: 'Tuttu, daha gevşek.', ...m }], [`sok-${on}:${i}`, { t: `Gevşek ${ad}yı elle geri çıkar.`, n: 'Sıkılmadığı için elle çıkar.', o: 'Çıktı.' }]])),
  };
}
/** Alyanla sıkma: ilki (ilkler) elle, kalanı tek harekette sayaçlı. */
export function sikma({ id, asama, alyan, hedef, bitti, yap, engel, tur = 1, sayac, ...m }) { return { isler: [{ id, asama, nesne: alyan, hedef, el: 'cevir', arac: alyan.startsWith('alyan') ? 'alyan' : undefined, tip: sayac ? 'toplu' : 'alyan', tur: sayac ? Math.max(2, Math.min(3, sayac * 0.2)) : tur, sayac, bitti, engel, yap }], metin: { [id]: m } }; }
/** İki yöne itilen parça; doğru yerde canlı sayı tutunca biter. bas: baştaki kaçıklık (mm), birim: sayfanın yazdığı */
export function itme({ id, asama, nesne, hedef = 'it', bitti, yap, engel, bas, pay = 0.25, ...m }) { return { isler: [{ id, asama, nesne, hedef, el: 'it', bas, pay, bitti, engel, yap }], metin: { [id]: m } }; }
/** Şerit metre: ucunu tak, çek, sayıyı oku. boy(S, V): mm */
export function olcme({ id, asama, hedef, boy, bitti, yap, engel, ...m }) { return { isler: [{ id, asama, nesne: 'metre', hedef, el: 'kaydir', olc: boy, bitti, engel, yap }], metin: { [id]: m } }; }
/** Bir aleti değdir ve bak (gönye, su terazisi) */
export function dayama({ id, asama, nesne, hedef, bitti, yap, engel, ...m }) { return { isler: [{ id, asama, nesne, hedef, el: 'dokun', bitti, engel, yap }], metin: { [id]: m } }; }
/** Önerilenden başka, ama geçerli bir iş bitti: ne olduğunu adıyla söyler, sıradakini verir. yer(is, S) → [bu, simdi]: 'sol uzun raydı', 'sol uzun ray'. bu boşsa işin kendi sözü kullanılır; iki işin yeri aynıysa null (seçim zaten serbestti) */
export const sirasizSoz = (yer, oldu) => (is, onceki, sonra, S, V) => {
  if (is.id.startsWith('sok-')) return null; const a = yer(is, S), b = onceki && yer(onceki, S), c = sonra && yer(sonra, S), son = c ? ` Şimdi ${c[1]}.` : ''; if (b && a[1] === b[1]) return null; return (a[0] ? `Bu ${a[0]}, o da tamam.` : oldu(is, S, V)) + son;
};
