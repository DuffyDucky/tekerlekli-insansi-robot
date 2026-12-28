// Kabuk bandı kalıbı, mantık yanı (three'siz): bandı seç, yönünü bul, yerine it, vidaları önce elle tak, kenarları sık, en son braket vidasını sık. Bant kaydı bölümün ölçü dosyasından (etek-olcu.js) gelir, sözler çağırandan.
// Bandın durumu S.b[k] = { sec, yer, v, tc }: sec seçildi mi · yer itiş yolunun kaç parçası bitti (hepsi: takılı) · v vidalı deliklerin durumu, kayıttaki sırayla (VIDA) · tc altındaki takoz çekildi mi.
// Adlar: aday:<k> daha seçilmemiş bant · kabuk:<k> eldeki, kabukt:<k> takılı bant · yol:<k>:<yan> yaklaşma yeri · otur:<k> itişin son parçası · dl:<k>:<no> numaralı delik, dl:<k>:kalan elle takılacak öbür kenar vidaları.
import { birlestir, sikma } from './kaliplar.js';
import { vidaAd, alyanAd } from './kabuk-olcu.js';
/** Bandın dört duruşu: 0 doğru, 1 içi dışa, 2 baş aşağı, 3 ikisi birden. Masada içi dışa bekler */
export const DURUS = 4, MASADA = 1;
/** Vidanın durumu, hep ileri gider: elle takılı, sıkı, komşusu gelince yarım tur gevşetilmiş, en son yeniden sıkılmış */
export const VIDA = ['yok', 'elle', 'siki', 'gev', 'tam'];
export const vidali = (b) => b.delik.filter((d) => d.is !== 'gomme');
/** Braket deliğinin numarası; braketsiz bantta (dolgu) null */
export const braketDeligi = (b) => b.delik.find((d) => d.is === 'braket')?.no ?? null;
export const dudakNo = (b) => b.delik.filter((d) => d.is === 'dudak').map((d) => d.no);
export const bantIlk = (b) => ({ sec: !b.aday, yer: 0, v: vidali(b).map(() => 'yok'), tc: false });
/** Yol parçasının geldiği yön: parçada yazıyorsa onunki ([baş, son, yön]), yoksa bandınki. Göğüs ve omuz bantları önce yandan gelir, sonra aşağı iner */
export const parcaYon = (b, i = 0) => b.yolu[i][2] || b.it;
/** Bandın i. yol parçasında, o parçanın sonuna göre yazılan mm'deyken yerinden kayması (CAD ekseni): sonraki parçaların başı üstüne eklenir */
export function yolKay(b, mm, i = b.yolu.length - 1) { const y = parcaYon(b, i), s = b.yolu[i + 1], k = s ? mm - b.yolu[i][1] : mm, o = s ? yolKay(b, s[0], i + 1) : [0, 0, 0]; return o.map((v, n) => v + y[n] * k); }
/** Deliğe giren vidanın kaydı: braket deliğinde uzun, kenarda kısa */
export const vidaKaydi = (b, no) => (no === braketDeligi(b) ? b.vida : b.kisa);
/** x = S.b[k] */
export const takili = (b, x) => x.yer === b.yolu.length;
export const vidaAl = (b, x, no) => { const i = vidali(b).findIndex((d) => d.no === no); return i < 0 ? -1 : VIDA.indexOf(x.v[i]); };
export const vidaKoy = (b, x, no, n) => { x.v[vidali(b).findIndex((d) => d.no === no)] = VIDA[n]; };
/** Köşedeki görüntüde ve denk gelmede bakılan delik: braket deliği; braketsiz bantta komşuya binen ilk delik */
export const basvuruNo = (b) => braketDeligi(b) ?? dudakNo(b)[0] ?? null;
/** Bant sıkıca bağlı mı: braket vidası sıkı, braketsizde bütün kenar vidaları */
export const bagli = (b, x) => (braketDeligi(b) === null ? dudakNo(b).length > 0 && dudaklar(b, x, 2) : vidaAl(b, x, braketDeligi(b)) > 1);
const dudaklar = (b, x, n) => dudakNo(b).every((no) => vidaAl(b, x, no) >= n);
/** Kayıttan gelen bant durumu olabilir mi: seçilmeden itilemez, yerine girmeden vidalanamaz, kenarlar bitmeden braket sıkılmaz */
export function bantGecerli(b, x) {
  const u = bantIlk(b); if (!x || typeof x !== 'object' || typeof x.sec !== 'boolean' || typeof x.tc !== 'boolean' || !Number.isInteger(x.yer) || x.yer < 0 || x.yer > b.yolu.length || !Array.isArray(x.v) || x.v.length !== u.v.length || x.v.some((q) => !VIDA.includes(q))) return false;
  const br = braketDeligi(b), n = br === null ? 0 : vidaAl(b, x, br), k = dudakNo(b).map((no) => vidaAl(b, x, no)); return !((x.yer && !x.sec) || (x.v.some((q) => q !== 'yok') && !takili(b, x)) || (n > 1 && k.some((q) => q < 2)) || (k.some((q) => q > 1) && k.some((q) => q < 2)) || k.some((q) => q > 2) || (x.tc && !bagli(b, x)));
}
// ------------------------------------------------------------ iş üreticileri. al: S → S.b[k]; sonra(S): durum değişince bölümün yapacağı (yön sorusunu açıp kapamak)
const isle = (id, o, soz) => ({ isler: [{ id, ...o }], metin: { [id]: soz } });
const x_ = (b) => (S) => S.b[b.k], en = (kosul, soz, coz) => (S) => (kosul(S) ? null : { tur: 'sira', soz, coz: [coz] });
/** Masadaki karışan bantlardan doğrusunu bul (yanlışın sebebi bandın aday sözünden gelir) */
export const secmeIsi = (b, { asama, engel, sonra, ...soz }) => isle('sec:' + b.k, { asama, nesne: 'aday:' + b.k, hedef: 'sec', el: 'tikla', engel, bitti: (S) => x_(b)(S).sec, yap: (S) => { x_(b)(S).sec = true; sonra?.(S); } }, soz);
/** İtiş, yolun her parçası ayrı iş: it:<k>, it:<k>:2 … İlkinde yön ve yan sorulur, sonrakiler bandın durduğu yerden sürer. parca: her parçanın sözü, ara: iki parça arasında bitmesi gereken iş (engel) */
export const itmeIsi = (b, { asama, engel, ara, sonra, parca }) => birlestir(...b.yolu.map((_, i) => isle(`it:${b.k}${i ? ':' + (i + 1) : ''}`, { asama, nesne: 'kabuk:' + b.k, hedef: i ? 'otur:' + b.k : `yol:${b.k}:it`, el: 'kaydir', yerinde: i > 0, parca: i, bitti: (S) => x_(b)(S).yer > i, engel: i ? (S) => en((q) => x_(b)(q).yer >= i, 'Bant daha ağzında değil. Önce onu saydam yerin önüne getir.', 'it:' + b.k)(S) || ara?.(S) || null : engel, yap: (S) => { x_(b)(S).yer = i + 1; sonra?.(S); } }, parca[i])));
/** Braket vidası elle */
export const braketElle = (b, { asama, sonra, ...soz }) => isle('vida:' + b.k, { asama, nesne: b.vida.nesne, hedef: `dl:${b.k}:${braketDeligi(b)}`, el: 'cevir', tip: 'vida', tur: 2.2, bitti: (S) => vidaAl(b, x_(b)(S), braketDeligi(b)) > 0, engel: en((S) => takili(b, x_(b)(S)), 'Vida bandın üstünden girer. Önce bandı yerine it.', `it:${b.k}${b.yolu.length > 1 ? ':' + b.yolu.length : ''}`), yap: (S) => { vidaKoy(b, x_(b)(S), braketDeligi(b), 1); sonra?.(S); } }, soz);
/** Kenar vidaları elle: ilkini kullanıcı istediği numaraya takar, öbürleri tek harekette (kv:<k>:kalan). Kayıtta toplu yazan bantta hepsi ilk vidanın hareketiyle takılır: hareketi kullanıcı önceki bantta öğrendi */
export function kenarElle(b, { asama, ilk, kalan }) {
  const n = dudakNo(b), var_ = (S) => n.some((no) => vidaAl(b, x_(b)(S), no) > 0), yerde = en((S) => takili(b, x_(b)(S)), 'Bu vida iki bandı birbirine bağlar. Önce bandı yerine it.', `it:${b.k}${b.yolu.length > 1 ? ':' + b.yolu.length : ''}`);
  if (b.toplu) return isle('kv:' + b.k, { asama, nesne: b.kisa.nesne, hedef: `dl:${b.k}:${n[0]}`, el: 'cevir', tip: 'toplu', sayac: n.length, tur: Math.min(3, 1 + n.length * 0.4), bitti: (S) => dudaklar(b, x_(b)(S), 1), engel: yerde, yap: (S) => { for (const no of n) if (!vidaAl(b, x_(b)(S), no)) vidaKoy(b, x_(b)(S), no, 1); } }, ilk);
  return birlestir(
    isle('kv:' + b.k, { asama, nesne: b.kisa.nesne, hedef: `dl:${b.k}:${n[0]}`, el: 'cevir', tip: 'vida', tur: 1.8, bitti: var_, engel: yerde, yap: (S) => { vidaKoy(b, x_(b)(S), n[0], 1); } }, ilk),
    n.length > 1 ? isle(`kv:${b.k}:kalan`, { asama, nesne: b.kisa.nesne, hedef: `dl:${b.k}:kalan`, el: 'cevir', tip: 'toplu', sayac: n.length - 1, tur: 2, bitti: (S) => dudaklar(b, x_(b)(S), 1), engel: en(var_, 'Önce bir kenar vidasını kendin tak. Öbürleri aynı hareket.', 'kv:' + b.k), yap: (S) => { for (const no of n) if (!vidaAl(b, x_(b)(S), no)) vidaKoy(b, x_(b)(S), no, 1); } }, kalan) : {});
}
/** Komşunun sıkı braket vidasını yarım tur gevşet: kenarlar birbirine yanaşabilsin */
export const gevsetIsi = (b, { asama, engel, ...soz }) => isle('gev:' + b.k, { asama, nesne: b.vida.alyan, hedef: `dl:${b.k}:${braketDeligi(b)}`, el: 'cevir', arac: 'alyan', tip: 'alyan', ters: true, tur: 0.5, engel, bitti: (S) => vidaAl(b, x_(b)(S), braketDeligi(b)) > 2, yap: (S) => vidaKoy(b, x_(b)(S), braketDeligi(b), 3) }, soz);
/** Gevşetilmiş braket vidasını, iki komşusu da bağlandıktan sonra yeniden sık */
export const tamSik = (b, { asama, engel, ...soz }) => isle('tam:' + b.k, { asama, nesne: b.vida.alyan, hedef: `dl:${b.k}:${braketDeligi(b)}`, el: 'cevir', arac: 'alyan', tip: 'alyan', tur: 0.6, engel, bitti: (S) => vidaAl(b, x_(b)(S), braketDeligi(b)) > 3, yap: (S) => vidaKoy(b, x_(b)(S), braketDeligi(b), 4) }, soz);
/** Kenar vidalarını sırayla sık */
export const kenarSik = (b, { asama, engel, ...soz }) => sikma({ id: 'ks:' + b.k, asama, alyan: b.kisa.alyan, hedef: `dl:${b.k}:${dudakNo(b)[0]}`, sayac: dudakNo(b).length, engel, bitti: (S) => dudaklar(b, x_(b)(S), 2), yap: (S) => { for (const no of dudakNo(b)) vidaKoy(b, x_(b)(S), no, 2); }, ...soz });
/** Braket vidasını sık: her bantta en son */
export const braketSik = (b, { asama, engel, ...soz }) => { const no = braketDeligi(b), kenar = dudakNo(b).length > 0; return isle('sik:' + b.k, { asama, nesne: b.vida.alyan, hedef: `dl:${b.k}:${no}`, el: 'cevir', arac: 'alyan', tip: 'alyan', tur: 1.2, bitti: (S) => vidaAl(b, x_(b)(S), no) > 1, engel: (S) => en((q) => vidaAl(b, x_(b)(q), no) > 0, 'Sıkılacak vida yok. Önce onu elle tak.', 'vida:' + b.k)(S) || (kenar ? en((q) => dudaklar(b, x_(b)(q), 2), `${no} numara en son sıkılır: önce sıkarsan bant yerinden oynayamaz, kenar vidaları eğri çeker. Önce kenardakileri sık.`, 'ks:' + b.k)(S) : null) || engel?.(S) || null, yap: (S) => vidaKoy(b, x_(b)(S), no, 2) }, soz); };
// ------------------------------------------------------------ denenebilecek yerler ve ret sebepleri
/** Nesnenin gidebileceği yerler: bant için bütün yaklaşma yanları, vida için bütün boş numaralar. Hangisi olduğunu kullanıcı bulur */
export function bantHedefler(b, n, x) {
  const no = braketDeligi(b), bos = (d) => (d.is === 'gomme' ? true : !vidaAl(b, x, d.no)), dl = (l) => l.map((d) => `dl:${b.k}:${d.no}`); if (n === 'kabuk:' + b.k) return x.yer ? (takili(b, x) ? [] : ['otur:' + b.k]) : Object.keys(b.yol).map((y) => `yol:${b.k}:${y}`); if (!takili(b, x)) return [];
  if (n === b.vida.nesne) return (no !== null ? !vidaAl(b, x, no) : dudakNo(b).some((q) => !vidaAl(b, x, q))) ? dl(b.delik.filter(bos)) : []; if (n === b.kisa.nesne) { const k = dudakNo(b), v = k.filter((q) => vidaAl(b, x, q)).length; return v && v < k.length ? [`dl:${b.k}:kalan`, ...dl(b.delik.filter((d) => d.is !== 'dudak' && bos(d)))] : dl(b.delik.filter(bos)); }
  if (n.startsWith('alyan')) { const l = vidali(b).filter((d) => vidaAl(b, x, d.no) === 1), ilk = l.find((d) => d.is === 'dudak'); return dl(l.filter((d) => d.is === 'braket' || d === ilk)); /* kenar vidaları tek harekette, ilkinden başlar */ } return [];
}
/** Yanlış yaklaşma, yanlış delik, yanlış vida, yanlış alyan: sebep + ne yapmalı. Uymuyorsa null. kala: kısa vidanın ucu somuna bu kadar kala biter (yazıyla), x: bandın durumu, dip: kenar deliğinin derinliği, komsu(k): somunu altta kalan bandın adı, '…nın' hâliyle */
export function bantYanlis(b, n, h, { kala, x, dip, komsu = () => 'komşu bandın' }) {
  const [t, k, y] = h.split(':'), no = braketDeligi(b), d = b.delik.find((q) => q.no === +y); if (k !== b.k) return null; if (t === 'yol' && n === 'kabuk:' + k) return b.yol[y]?.soz || null; if (t !== 'dl') return null; const uzun = vidaAd(b.vida), geri = no === null ? `Bu bandın braketi yok, uzun vida burada hiç gerekmez: ${vidaAd(b.kisa)} olanı al.` : `Bu vidayı ${no} numaraya tak.`, kisa = vidaAd(b.kisa), vida = x ? vidaAl(b, x, no) > 0 : false, ayri = b.vida.dis !== b.kisa.dis; /* braket vidası daha kalınsa kenar deliğine hiç girmez, kısa vida da braket deliğinde boşta kalır */
  if (n === b.kisa.nesne) return +y === no ? ayri ? `${kisa} bu deliğe ince ve kısa gelir, braketin somununa tutunmaz. ${uzun} olanı al.` : `${kisa} burada kısa: ucu somuna ${kala} mm kala biter, vida boşa döner. ${uzun} olanı al.` : d?.is === 'gomme' ? `Doğru, bu deliğe ${kisa} girecek, ama komşu bant gelince. ${vida || no === null ? 'O zamana kadar boş kalsın, vidayı tepsiye geri koy.' : `Şimdi boş bırak, ${uzun} vidayı ${no} numaraya tak.`}` : null;
  if (n === b.vida.nesne) return +y === no || !d ? null : ayri ? `${uzun} bu deliğe kalın gelir, girmez: ${y} numara ${b.kisa.dis} vida için. ${geri}` : d.is === 'gomme' ? `${y} numaranın dibi kapalı, ${dip} mm derin: ${uzun} dibe dayanır, zorlarsan pirinç somunu söker. ${geri}` : `${y} numaranın arkasında ${komsu(d.es.bant)} pirinç somunu var, dibi kapalı: ${uzun} dibe dayanır, somunu söker. ${geri}`;
  const dogru = d && d.is !== 'gomme' && (d.is === 'braket' ? b.vida : b.kisa).alyan; return dogru && n.startsWith('alyan') && n !== dogru ? `${alyanAd(n)} mm alyan bu başın yuvasın${+alyanAd(n).replace(',', '.') < +alyanAd(dogru).replace(',', '.') ? 'da boşa döner, köşelerini yer' : 'a girmez'}. ${alyanAd(dogru)} mm olanı al.` : null;
}
/** Alyan hangi kenar vidasına götürülürse götürülsün iş aynıdır: elle takılı kenarların hepsi sırayla sıkılır. Uyuyorsa işin kimliği */
export const kenarSikiyor = (b, n, h, x) => { const [t, k, no] = h.split(':'); return t === 'dl' && k === b.k && n === b.kisa.alyan && dudakNo(b).includes(+no) && vidaAl(b, x, +no) === 1 ? 'ks:' + k : null; };
/** "2, 3 ve 4" */
export const sirala = (l) => (l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' ve ' + l.at(-1));
/** Bandın bir kenarındaki deliklerin numaraları, yazıyla. ad: kayıttaki kenar adı; her delik kutuda en yakın olduğu kenarındır */
export function kenarNo(b, ad) { const o = [0, 1, 2].map((i) => (b.bb[i] + b.bb[i + 3]) / 2), y = [0, 1, 2].map((i) => (b.bb[i + 3] - b.bb[i]) / 2), yakin = (d) => b.kenar.map(([a, n]) => [a, n.reduce((t, v, i) => t + v * (d.p[i] - o[i]) / y[i], 0)]).sort((p, q) => q[1] - p[1])[0][0]; return sirala(b.delik.filter((d) => d.is !== 'braket' && yakin(d) === ad).map((d) => d.no)); }
/** Bozuk kayıttan en uzun sağlam baş: ilk n bant korunur, gerisi baştan. kes(n): o kadar bandı koruyan durum ya da null; döner { S, n } ya da null */
export function onar(bantlar, kes, gecerli) { for (let n = bantlar.length; n >= 0; n--) { let S = null; try { S = kes(n); } catch { /* okunamayan parça: daha azını dene */ } if (S && gecerli(S)) return { S, n }; } return null; }
