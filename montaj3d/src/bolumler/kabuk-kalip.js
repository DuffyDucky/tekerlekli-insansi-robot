// Kabuk bandı kalıbı, mantık yanı (three'siz): bandı seç, yönünü bul, yerine it, vidaları önce elle tak, kenarları sık, en son braket vidasını sık. Bant kaydı bölümün ölçü dosyasından (etek-olcu.js) gelir, sözler çağırandan.
// Bandın durumu S.b[k] = { sec, yer, v, tc }: sec seçildi mi · yer itiş yolunun kaç parçası bitti (hepsi: takılı) · v vidalı deliklerin durumu, kayıttaki sırayla (VIDA) · tc altındaki takoz çekildi mi.
// Adlar: aday:<k> daha seçilmemiş bant · kabuk:<k> eldeki, kabukt:<k> takılı bant · yol:<k>:<yan> yaklaşma yeri · otur:<k> itişin son parçası · dl:<k>:<no> numaralı delik, dl:<k>:kalan elle takılacak öbür kenar vidaları.
import { birlestir, sikma } from './kaliplar.js';
/** Bandın dört duruşu: 0 doğru, 1 içi dışa, 2 baş aşağı, 3 ikisi birden. Masada içi dışa bekler */
export const DURUS = 4, MASADA = 1;
/** Vidanın durumu, hep ileri gider: elle takılı, sıkı, komşusu gelince yarım tur gevşetilmiş, en son yeniden sıkılmış */
export const VIDA = ['yok', 'elle', 'siki', 'gev', 'tam'];
export const vidali = (b) => b.delik.filter((d) => d.is !== 'gomme');
/** Braket deliğinin numarası; braketsiz bantta (dolgu) null */
export const braketDeligi = (b) => b.delik.find((d) => d.is === 'braket')?.no ?? null;
export const dudakNo = (b) => b.delik.filter((d) => d.is === 'dudak').map((d) => d.no);
export const bantIlk = (b) => ({ sec: !b.aday, yer: 0, v: vidali(b).map(() => 'yok'), tc: false });
/** x = S.b[k] */
export const takili = (b, x) => x.yer === b.yolu.length;
export const vidaAl = (b, x, no) => { const i = vidali(b).findIndex((d) => d.no === no); return i < 0 ? -1 : VIDA.indexOf(x.v[i]); };
export const vidaKoy = (b, x, no, n) => { x.v[vidali(b).findIndex((d) => d.no === no)] = VIDA[n]; };
const dudaklar = (b, x, n) => dudakNo(b).every((no) => vidaAl(b, x, no) >= n);
/** Kayıttan gelen bant durumu olabilir mi: seçilmeden itilemez, yerine girmeden vidalanamaz, kenarlar bitmeden braket sıkılmaz */
export function bantGecerli(b, x) {
  const u = bantIlk(b); if (!x || typeof x !== 'object' || typeof x.sec !== 'boolean' || typeof x.tc !== 'boolean' || !Number.isInteger(x.yer) || x.yer < 0 || x.yer > b.yolu.length || !Array.isArray(x.v) || x.v.length !== u.v.length || x.v.some((q) => !VIDA.includes(q))) return false;
  const br = braketDeligi(b), n = br === null ? 0 : vidaAl(b, x, br), k = dudakNo(b).map((no) => vidaAl(b, x, no)); return !((x.yer && !x.sec) || (x.v.some((q) => q !== 'yok') && !takili(b, x)) || (n > 1 && k.some((q) => q < 2)) || (k.some((q) => q > 1) && k.some((q) => q < 2)) || k.some((q) => q > 2) || (x.tc && n < 2));
}
// ------------------------------------------------------------ iş üreticileri. al: S → S.b[k]; sonra(S): durum değişince bölümün yapacağı (yön sorusunu açıp kapamak)
const isle = (id, o, soz) => ({ isler: [{ id, ...o }], metin: { [id]: soz } });
const x_ = (b) => (S) => S.b[b.k], en = (kosul, soz, coz) => (S) => (kosul(S) ? null : { tur: 'sira', soz, coz: [coz] });
/** Masadaki karışan bantlardan doğrusunu bul (yanlışın sebebi bandın aday sözünden gelir) */
export const secmeIsi = (b, { asama, engel, sonra, ...soz }) => isle('sec:' + b.k, { asama, nesne: 'aday:' + b.k, hedef: 'sec', el: 'tikla', engel, bitti: (S) => x_(b)(S).sec, yap: (S) => { x_(b)(S).sec = true; sonra?.(S); } }, soz);
/** İtiş, yolun her parçası ayrı iş: it:<k>, it:<k>:2 … İlkinde yön ve yan sorulur, sonrakiler bandın durduğu yerden sürer. parca: her parçanın sözü */
export const itmeIsi = (b, { asama, engel, sonra, parca }) => birlestir(...b.yolu.map((_, i) => isle(`it:${b.k}${i ? ':' + (i + 1) : ''}`, { asama, nesne: 'kabuk:' + b.k, hedef: i ? 'otur:' + b.k : `yol:${b.k}:it`, el: 'kaydir', yerinde: i > 0, parca: i, bitti: (S) => x_(b)(S).yer > i, engel: i ? en((S) => x_(b)(S).yer >= i, 'Bant daha ağzında değil. Önce onu saydam yerin önüne getir.', 'it:' + b.k) : engel, yap: (S) => { x_(b)(S).yer = i + 1; sonra?.(S); } }, parca[i])));
/** Braket vidası elle */
export const braketElle = (b, { asama, sonra, ...soz }) => isle('vida:' + b.k, { asama, nesne: b.vida.nesne, hedef: `dl:${b.k}:${braketDeligi(b)}`, el: 'cevir', tip: 'vida', tur: 2.2, bitti: (S) => vidaAl(b, x_(b)(S), braketDeligi(b)) > 0, engel: en((S) => takili(b, x_(b)(S)), 'Vida bandın üstünden girer. Önce bandı yerine it.', `it:${b.k}${b.yolu.length > 1 ? ':' + b.yolu.length : ''}`), yap: (S) => { vidaKoy(b, x_(b)(S), braketDeligi(b), 1); sonra?.(S); } }, soz);
/** Kenar vidaları elle: ilkini kullanıcı istediği numaraya takar, öbürleri tek harekette (kv:<k>:kalan) */
export function kenarElle(b, { asama, ilk, kalan }) {
  const n = dudakNo(b), var_ = (S) => n.some((no) => vidaAl(b, x_(b)(S), no) > 0); return birlestir(
    isle('kv:' + b.k, { asama, nesne: b.kisa.nesne, hedef: `dl:${b.k}:${n[0]}`, el: 'cevir', tip: 'vida', tur: 1.8, bitti: var_, engel: en((S) => takili(b, x_(b)(S)), 'Bu vida iki bandı birbirine bağlar. Önce bandı yerine it.', `it:${b.k}${b.yolu.length > 1 ? ':' + b.yolu.length : ''}`), yap: (S) => { vidaKoy(b, x_(b)(S), n[0], 1); } }, ilk),
    n.length > 1 ? isle(`kv:${b.k}:kalan`, { asama, nesne: b.kisa.nesne, hedef: `dl:${b.k}:kalan`, el: 'cevir', tip: 'toplu', sayac: n.length - 1, tur: 2, bitti: (S) => dudaklar(b, x_(b)(S), 1), engel: en(var_, 'Önce bir kenar vidasını kendin tak. Öbürleri aynı hareket.', 'kv:' + b.k), yap: (S) => { for (const no of n) if (!vidaAl(b, x_(b)(S), no)) vidaKoy(b, x_(b)(S), no, 1); } }, kalan) : {});
}
/** Komşunun sıkı braket vidasını yarım tur gevşet: kenarlar birbirine yanaşabilsin */
export const gevsetIsi = (b, { asama, engel, ...soz }) => isle('gev:' + b.k, { asama, nesne: 'alyan2', hedef: `dl:${b.k}:${braketDeligi(b)}`, el: 'cevir', arac: 'alyan', tip: 'alyan', ters: true, tur: 0.5, engel, bitti: (S) => vidaAl(b, x_(b)(S), braketDeligi(b)) > 2, yap: (S) => vidaKoy(b, x_(b)(S), braketDeligi(b), 3) }, soz);
/** Kenar vidalarını sırayla sık */
export const kenarSik = (b, { asama, engel, ...soz }) => sikma({ id: 'ks:' + b.k, asama, alyan: 'alyan2', hedef: `dl:${b.k}:${dudakNo(b)[0]}`, sayac: dudakNo(b).length, engel, bitti: (S) => dudaklar(b, x_(b)(S), 2), yap: (S) => { for (const no of dudakNo(b)) vidaKoy(b, x_(b)(S), no, 2); }, ...soz });
/** Braket vidasını sık: her bantta en son */
export const braketSik = (b, { asama, ...soz }) => { const no = braketDeligi(b), kenar = dudakNo(b).length > 0; return isle('sik:' + b.k, { asama, nesne: 'alyan2', hedef: `dl:${b.k}:${no}`, el: 'cevir', arac: 'alyan', tip: 'alyan', tur: 1.2, bitti: (S) => vidaAl(b, x_(b)(S), no) > 1, engel: (S) => en((q) => vidaAl(b, x_(b)(q), no) > 0, 'Sıkılacak vida yok. Önce onu elle tak.', 'vida:' + b.k)(S) || (kenar ? en((q) => dudaklar(b, x_(b)(q), 2), `${no} numara en son sıkılır: önce sıkarsan bant yerinden oynayamaz, kenar vidaları eğri çeker. Önce kenardakileri sık.`, 'ks:' + b.k)(S) : null), yap: (S) => vidaKoy(b, x_(b)(S), no, 2) }, soz); };
// ------------------------------------------------------------ denenebilecek yerler ve ret sebepleri
/** Nesnenin gidebileceği yerler: bant için bütün yaklaşma yanları, vida için bütün boş numaralar. Hangisi olduğunu kullanıcı bulur */
export function bantHedefler(b, n, x) {
  const no = braketDeligi(b), bos = (d) => (d.is === 'gomme' ? true : !vidaAl(b, x, d.no)), dl = (l) => l.map((d) => `dl:${b.k}:${d.no}`); if (n === 'kabuk:' + b.k) return x.yer ? (takili(b, x) ? [] : ['otur:' + b.k]) : Object.keys(b.yol).map((y) => `yol:${b.k}:${y}`); if (!takili(b, x)) return [];
  if (n === b.vida.nesne) return no !== null && !vidaAl(b, x, no) ? dl(b.delik.filter(bos)) : []; if (n === b.kisa.nesne) { const k = dudakNo(b), v = k.filter((q) => vidaAl(b, x, q)).length; return v && v < k.length ? [`dl:${b.k}:kalan`] : dl(b.delik.filter(bos)); }
  if (n.startsWith('alyan')) { const l = vidali(b).filter((d) => vidaAl(b, x, d.no) === 1), ilk = l.find((d) => d.is === 'dudak'); return dl(l.filter((d) => d.is === 'braket' || d === ilk)); /* kenar vidaları tek harekette, ilkinden başlar */ } return [];
}
/** Yanlış yaklaşma, yanlış delik, yanlış vida, yanlış alyan: sebep + ne yapmalı. Uymuyorsa null. kala: kısa vidanın ucu somuna bu kadar kala biter (yazıyla), x: bandın durumu, dip: kenar deliğinin derinliği */
export function bantYanlis(b, n, h, { kala, x, dip }) {
  const [t, k, y] = h.split(':'), no = braketDeligi(b), d = b.delik.find((q) => q.no === +y); if (k !== b.k) return null; if (t === 'yol' && n === 'kabuk:' + k) return b.yol[y]?.soz || null; if (t !== 'dl') return null; const uzun = `M3×${b.vida.boy}`, kisa = `M3×${b.kisa.boy}`, vida = x ? vidaAl(b, x, no) > 0 : false;
  if (n === b.kisa.nesne) return +y === no ? `${kisa} burada kısa: ucu somuna ${kala} mm kala biter, vida boşa döner. ${uzun} olanı al.` : d?.is === 'gomme' ? `Doğru, bu deliğe ${kisa} girecek, ama komşu bant gelince. ${vida || no === null ? 'O zamana kadar boş kalsın, vidayı tepsiye geri koy.' : `Şimdi boş bırak, ${uzun} vidayı ${no} numaraya tak.`}` : null;
  if (n === b.vida.nesne) return +y === no || !d ? null : d.is === 'gomme' ? `${y} numaranın dibi kapalı, ${dip} mm derin: ${uzun} dibe dayanır, zorlarsan pirinç somunu söker. Bu vidayı ${no} numaraya tak.` : `${y} numaranın arkasında orta bandın pirinç somunu var, dibi kapalı: ${uzun} dibe dayanır, somunu söker. Bu vidayı ${no} numaraya tak.`;
  const s = { alyan25: '2,5', alyan3: '3' }[n]; return s ? `${s} mm alyan bu başın yuvasına girmez. 2 mm olanı al.` : null;
}
/** Yanlış duruşun sebebi. Bandın kendi sözü varsa (b.yonSoz, üretim ölçer) o: köşe bandı başka parçaya çarpar */
export const yonSoz = (b, ters) => b.yonSoz || ['', 'İçi dışa bakıyor: duvar braketin ucuna çarpar, bant yerine girmez. Çevir, delikli düz yüz dışa, kabartmalar içeri baksın.', `Baş aşağı duruyor: ${braketDeligi(b)} numaralı delik somundan ${ters} mm kaçar. Çevir, kanatlı kenar üste, dik duvar alta gelsin.`, 'Hem içi dışa hem baş aşağı duruyor: duvar braketin ucuna çarpar. Çevirmeye devam et.'];
/** "Bana göster" çevirirken duruşu söyler: n kaçıncı çevirme */
export const durusSoz = (yon, n) => `${n}. çevirme: ` + ['doğru duruş. Delikli düz yüz dışarıda, kanatlı kenar üstte.', 'içi dışa. Kabartmalar sana bakıyor.', 'baş aşağı. Kanatlı kenar altta kaldı.', 'hem içi dışa hem baş aşağı. Çevirmeye devam.'][yon];
/** "2, 3 ve 4" */
export const sirala = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' ve ' + l.at(-1));
/** Bandın kenarındaki deliklerin numaraları, yazıyla (yon 1: ön kenar, −1: arka kenar) */
export const kenarNo = (b, yon) => sirala(b.delik.filter((d) => d.is !== 'braket' && Math.sign(d.p[2]) === yon).map((d) => d.no));
