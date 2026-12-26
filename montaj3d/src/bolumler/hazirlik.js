// 0. bölüm: hazırlık (kayıttaki adım 0). Durum + işler + sözler; 3B bilmez. Yerler ve ölçüler: hazirlik-olcu.js, dayanak: referans/hazirlik.md.
// Isıl gömme somunun ilki kuponda, ikincisi gerçek parçada elle; kalan üçü tek harekette. Yön ve kutu seçimi hiç hızlandırılmaz.
import { Makine, sayi, nesneOf } from '../makine.js';
import { birlestir, once, gerek, yerlestir, dayama, sirasizSoz } from './kaliplar.js';
import { SOMUN, PROFIL_BOY, DENEVIDA, KUTULAR, POSETLER, PROFIL_SAY, hesap } from './hazirlik-olcu.js';

export const SURUM = 1;
export const ASAMALAR = ['Baskılar', 'Somun denemesi', 'Bara tutucuları', 'Ölç ve ayır'];
export const YONLU = { somun: [1, 2], tutucu: [1, 2] };
/** kp: 1 somun kondu, 2 havyayla bastırıldı, 3 düz metalle bitti, 4 vida takıldı, 5 çekildi. bs: 1 dört somun kondu, 2 ilki, 3 hepsi bastırıldı, 4 düz metalle bitti. isi: 0 kapalı, 1 açık, 2 işi bitti */
export const ilk = () => ({ yon: 1, destek: false, yaz: false, isi: 0, kp: 0, tt: false, bs: 0, gon: false, ay: Object.fromEntries(POSETLER.map((p) => [p.kod, false])) });
const H = hesap(), SIRA = Object.keys(YONLU), yonBitti = (S, id) => (id === 'somun' ? S.kp > 0 : S.tt);
export const yonIsi = (S) => SIRA.find((id) => !yonBitti(S, id)) || null;
const yonAc = (S) => { const y = yonIsi(S); S.yon = y ? YONLU[y][0] : 0; };
export const YON_SOZ = { somun: 'Kalın ucu aşağı geldi. Delikten geniş, içine girmez ve havya bastırınca yan yatar. Ters çevir.', tutucu: 'Somun delikleri alta geldi. Altıgen yuvaların olduğu yüz üste baksın, ters çevir.' };
const yonlu = (id) => (S) => (yonIsi(S) === id && S.yon ? { tur: 'yon', soz: YON_SOZ[id], coz: [] } : null);
// ------------------------------------------------------------------ kapılar
const KP = ['somun', 'bas0', 'duz0', 'dene0', 'cek0'], BS = ['somun1', 'bas1', 'bas-kalan', 'duz1'], asagi = (alan, l) => (n, soz, ...ek) => gerek((S) => S[alan] >= n, soz, ...ek, ...l.slice(0, n)), kp = asagi('kp', KP), bs = asagi('bs', BS);
const sicak = gerek((S) => S.isi > 0, 'Havya soğuk, somun plastiğe girmez. Önce havyayı aç.', 'isit'), kupon = kp(5, 'Önce kuponda dene. Sıcaklık ya da delik tutmazsa gerçek parçayı bozarsın.'), tutuculu = gerek((S) => S.tt, 'Tutucular daha altlıkta değil. Önce onları koy.', 'tutucu');
const cekme = ({ id, asama, nesne, bitti, yap, engel, ...m }) => ({ isler: [{ id, asama, nesne, hedef: 'cek', el: 'cek', bitti, yap, engel }], metin: { [id]: m } });
const surme = ({ id, asama, nesne, hedef, bitti, yap, engel, ...m }) => ({ isler: [{ id, asama, nesne, hedef, el: 'kaydir', bitti, yap, engel }], metin: { [id]: m } });
const basma = ({ id, asama, hedef, bitti, yap, engel, ...m }) => ({ isler: [{ id, asama, nesne: 'dugme', hedef, el: 'tikla', bitti, yap, engel }], metin: { [id]: m } });
const E3 = 'Çevirmek için R ya da Çevir düğmesi.', KUTU = Object.fromEntries(KUTULAR.map((k) => [k.kod, k.ad])), KUTUDA = { isk: 'iskelet', pla: 'alt plaka', tek: 'teker', kat: 'alt kat' };
/** Poşetlerin sözü: ne işe yarar */
export const NEREDE = { m616: 'M6×16 geniş köşeleri direğe ve rayların üstüne bağlar', m416: 'M4×16 motorun braketini plakaya, tekeri de motora bağlar', m38: 'M3×8 akü takozunu plakaya alttan bağlar', m516: 'M5×16’nın başı yok: kat burcunun altına giren set vida' };
const poset = (k, m) => yerlestir({ id: 'ayir:' + k, asama: 3, nesne: 'pk:' + k, hedef: 'ku:' + POSETLER.find((p) => p.kod === k).kutu, bitti: (S) => S.ay[k], yap: (S) => { S.ay[k] = true; }, engel: () => null, ...m });

const K = birlestir(
  cekme({ id: 'destek', asama: 0, nesne: 'destek', bitti: (S) => S.destek, yap: (S) => { S.destek = true; }, engel: () => null, t: 'Omuz göbeğinin çevresindeki desteği tut, yukarı çek.', u: 'Gerçekte penseyle, parça parça sökülür. Kopan uçlar batar: gözünü ve elini koru.', n: 'Destek, havada kalan yüzü baskıda taşıyan geçici duvarlardır. İçinde kalan kırıntı rulmanı ve vidayı eğri oturtur, o yüzden delikleri de temizle.', o: 'Göbeğin çevresi temiz. Öbürünün desteği de söküldü.' }),
  dayama({ id: 'yaz', asama: 0, nesne: 'kalem', hedef: 'om:sol', bitti: (S) => S.yaz, yap: (S) => { S.yaz = true; }, engel: gerek((S) => S.destek, 'Yazılacak yüz desteğin altında. Önce desteği sök.', 'destek'), t: 'Kalemle sol göbeğin üstüne “SOL” yaz.', u: 'Hangisi sol, baskı dosyasının adı söyler. Desteği sökerken ikisini ayrı yere koy.', n: 'İki göbek birbirinin aynadaki görüntüsü, elinde çevirsen de aynı olmaz. İşaretsiz kalırsa karışır ve takınca fark edersin. Sol, robota önden bakınca soldur.', o: 'Sol göbek işaretli.' }),

  basma({ id: 'isit', asama: 1, hedef: 'ac', bitti: (S) => S.isi > 0, yap: (S) => { S.isi = 1; }, engel: () => null, t: `Havyayı ${H.isi} °C’ye ayarla, düğmesine basıp aç.`, u: 'Ucu ve değdiği metal deriyi hemen yakar: yalnız sapından tut, pencereyi aç. Isıl somunun ucunu havya soğukken tak.', n: `Pirinç somun plastiği eriterek yerine girer. PETG için ${H.isi} °C; genel kural, baskı sıcaklığının ${H.kurallar[0]}–${H.kurallar[1]} °C üstü. Karbonlu PETG’yi (PETG-CF) kendi kuponunda ayrıca dene.`, o: 'Havya ısındı. Ucu altlığında, değme.' }),
  yerlestir({ id: 'somun', asama: 1, nesne: 'gomme', hedef: 'kd', bitti: (S) => S.kp > 0, yap: (S) => { S.kp = 1; yonAc(S); }, engel: yonlu('somun'), t: `Isıl gömme somunu kuponun ${SOMUN.delik} mm’lik deliğine koy. Hangi ucu aşağı gelecek, sen karar ver.`, u: E3, n: `Kupon, büyük parçalardan önce basılan deneme parçası. Somunun bir ucu ince: deliğe elle girer ve somunu dik tutar. Kalın yanı ${sayi(SOMUN.dis)} mm, onu ancak sıcakla batırırsın.`, o: 'İnce uç delikte, somun dik duruyor.' }),
  surme({ id: 'bas0', asama: 1, nesne: 'havya', hedef: 'kh', bitti: (S) => S.kp > 1, yap: (S) => { S.kp = 2; }, engel: once(kp(1, 'Delikte somun yok. Önce somunu koy.'), sicak), t: 'Havyanın ucunu somunun içine sok, yavaşça bastır. Yeşil halka dolunca dur: onda biri dışarıda kalır.', u: 'Somun da havya kadar sıcak: parmağınla düzeltme.', n: `Somun ${sayi(H.boy)} mm, delik ${sayi(H.derin)} mm: eriyen plastik alttaki boşluğa iner. Takılırsa zorlama, ısınmasını bekle. Sonuna kadar havyayla itersen, havyayı çekerken somun da geri gelir.`, o: `Yaklaşık ${sayi(H.kalan)} mm dışarıda. Havya altlığına döndü.` }),
  dayama({ id: 'duz0', asama: 1, nesne: 'duz', hedef: 'kz', bitti: (S) => S.kp > 2, yap: (S) => { S.kp = 3; }, engel: once(kp(1, 'Delikte somun yok daha.'), kp(2, 'Somun soğuk, metalle itince girmez. Önce havyayla bastır.', 'isit')), t: 'Beklemeden düz metali somunun üstüne koy, yüzle aynı hizaya bastır.', u: 'Gerçekte birkaç saniye bastırılı tut. Metal de ısınır: ucundan tut.', n: 'Düz metal somunu hem iter hem soğutur. Somun plastik donarken yerinde durursa bir daha kıpırdamaz.', o: 'Somun yüzle aynı hizada ve dik.' }),
  { isler: [{ id: 'dene0', asama: 1, nesne: 'm3d', hedef: 'kv', el: 'cevir', tip: 'vida', tur: 2, bitti: (S) => S.kp > 3, yap: (S) => { S.kp = 4; }, engel: kp(3, 'Somun daha yerinde değil. Önce onu sonuna kadar bastır.', 'isit') }], metin: { dene0: { t: `Somun soğuyunca M3×${DENEVIDA} vidayı elle çevir.`, u: 'Gerçekte tamamen soğumasını bekle. Sıcak somun vidayla birlikte döner.', n: `Vida elle, zorlamadan girmeli. Yarıda takılıyorsa somun eğri batmıştır: hafifçe ısıt, düzelt, yeniden soğut. Delik ${sayi(H.derin)} mm ve dibi kapalı: daha uzun vida dibe dayanır, zorlarsan somunu söker.`, o: 'Vida elle girdi.' } } },
  cekme({ id: 'cek0', asama: 1, nesne: 'm3dt', bitti: (S) => S.kp > 4, yap: (S) => { S.kp = 5; }, engel: kp(4, 'Çekilecek vida daha takılı değil.', 'isit'), t: 'Vidayı tut ve çek: somun yerinden gelmemeli.', u: 'Gerçekte bir de hafifçe sık: somun dönmemeli.', n: 'Dönüyorsa delik büyük, düz girmediyse küçük: yandaki ölçüyle dene. Satılan somunların dış çapı değişiyor, bu yüzden büyük parçaları kupondan sonra bas.', o: 'Somun tuttu. Bu ölçü ve sıcaklık olur, ikisini de not et.' }),

  yerlestir({ id: 'tutucu', asama: 2, nesne: 'tut', hedef: 'al', bitti: (S) => S.tt, yap: (S) => { S.tt = true; yonAc(S); }, engel: once(kupon, yonlu('tutucu')), t: 'Uzun bara tutucusunu tahta altlığa koy. Hangi yüzü üste gelecek, sen karar ver.', u: E3, n: 'Bara, akımı dağıtan vida sırası. İki tutucu o vidaları güç katında taşıyacak. Somun delikleri, altıgen yuvalarla aynı yüzde.', o: 'Altıgen yuvalar üstte. Kısa tutucu da yanına geldi.' }),
  yerlestir({ id: 'somun1', asama: 2, nesne: 'gomme', hedef: 'bd', bitti: (S) => S.bs > 0, yap: (S) => { S.bs = 1; }, engel: once(kupon, tutuculu), t: 'Uçlardaki dört yuvarlak deliğe birer somun koy: birini götür, öbürleri kendi gelir.', u: 'İnce uçları yine aşağıda. Altıgen yuvalar boş kalacak.', n: 'Her tutucu panele bu iki somunla, alttan vidalanacak. Altıgen yuvalara güç katında M5 cıvataların başı girer.', o: 'Dört somun da dik duruyor.' }),
  surme({ id: 'bas1', asama: 2, nesne: 'havya', hedef: 'bh:0', bitti: (S) => S.bs > 1, yap: (S) => { S.bs = 2; }, engel: once(kupon, tutuculu, bs(1, 'Deliklerde somun yok daha.'), sicak), t: 'Havyayla ilk somunu bastır. Yeşil halka dolunca yine onda biri dışarıda kalır.', u: 'Havyayı dik tut, uç ve somun yakar.', n: 'Havya yana yatarsa somun eğri girer, vida da eğri gelir. Yavaş bas: plastik kenardan taşıyorsa hızlısın.', o: 'İlki tamam, havya altlığında.' }),
  surme({ id: 'bas-kalan', asama: 2, nesne: 'havya', hedef: 'bh:kalan', bitti: (S) => S.bs > 2, yap: (S) => { S.bs = 3; }, engel: once(kupon, tutuculu, bs(2, 'Önce ilkini bastır.'), sicak), t: 'Kalan üç somunu da bastır: birini sen, öbürleri kendi iner.', u: 'Gerçekte her birinden sonra düz metalle bitir. Sıcak somunlara değme.', n: 'Gerçekte tek tek yapılır: havya, düz metal, sıradaki. Bütün robotta yaklaşık 170 somun var, her baskı parçasınınki o parça takılmadan önce basılır.', o: 'Dördü de neredeyse dipte.' }),
  dayama({ id: 'duz1', asama: 2, nesne: 'duz', hedef: 'bz', bitti: (S) => S.bs > 3, yap: (S) => { S.bs = 4; }, engel: once(kupon, tutuculu, bs(1, 'Deliklerde somun yok daha.'), bs(3, 'Önce dördünü de havyayla bastır.', 'isit')), t: 'Düz metalle somunları yüzle aynı hizaya bastır.', u: 'Dışarıda kalan somun panele dayanır, tutucu eğri oturur. Gerçekte bitince uzununa kalemle “TOPRAK”, kısasına “ARTI” yaz.', n: 'Tutucunun bu yüzü panele yatacak. Parmağını soğuduktan sonra gezdir: somun ne çıkıntı yapmalı ne de çukurda kalmalı. İki yazı güç katında artı ile eksiyi ayırır.', o: 'Dört somun da yüzle aynı hizada.' }),
  basma({ id: 'kapat', asama: 2, hedef: 'kapa', bitti: (S) => S.isi > 1, yap: (S) => { S.isi = 2; }, engel: once(sicak, kupon, tutuculu, bs(4, 'Basılacak somun kaldı, havya daha gerekli.')), t: 'Havyanın işi bitti: düğmesine basıp kapat.', u: 'Kapalı havya da dakikalarca yakar. Gerçekte fişini de çek, altlığında soğusun.', n: 'Açık unutulan havya yangın çıkarır. Kapatmadan masadan kalkma.', o: 'Havya kapalı, ama ucu hâlâ sıcak.' }),

  dayama({ id: 'gonye', asama: 3, nesne: 'gonye', hedef: 'pr', bitti: (S) => S.gon, yap: (S) => { S.gon = true; }, engel: () => null, t: 'Gönyeyi profilin ucuna daya: arada ışık görünmemeli.', u: 'Kesik uçlar keskindir. Gerçekte çapağı önce eğeyle al.', n: `Eğri kesilen uç, çerçeveyi de eğri yapar. ${PROFIL_SAY} profilin ${H.uc} ucuna da bak. Sonra lazerden gelen plakaların deliklerini kumpasla ölç.`, o: 'Işık yok: bu uç dik.' }),
  poset('m616', { t: 'M6×16 poşetini, ilk kullanılacağı bölümün kutusuna koy.', u: 'Her adımın bağlantı elemanı kendi kutusunda dursun.', n: `${NEREDE.m616}. Direk ve rayların kurulduğu bölüm iskelet.`, o: 'M6×16 iskelet kutusunda.' }),
  poset('m416', { t: 'M4×16 poşeti ilk hangi bölümde gerekecek? O kutuya koy, ipucu Neden düğmesinde.', u: 'Gerçekte kalanını ayır: üçü güç katına, çoğu daha sonraki bölümlere.', n: `${NEREDE.m416}. İkisi de aynı bölümde.`, o: 'M4×16 teker kutusunda.' }),
  poset('m38', { t: 'M3×8 poşeti ilk hangi bölümde gerekecek? O kutuya koy, ipucu Neden düğmesinde.', u: 'M3×6 ile karıştırma: gerçekte ikisini yan yana koy, boylarına bak.', n: `${NEREDE.m38}. Yerine M3×6 konursa takoza yeterince girmez. Kalanı sonraki bölümlerin: gerçekte onları ayrı kutula.`, o: 'M3×8 alt plaka kutusunda.' }),
  poset('m516', { t: 'M5×16 poşeti ilk hangi bölümde gerekecek? O kutuya koy, ipucu Neden düğmesinde.', n: `${NEREDE.m516}. Kat burçları alt kat bölümünde takılır.`, o: 'M5×16 alt kat kutusunda.' }),
);
export const ISLER = K.isler, SOKME = K.sokme, METIN = K.metin;

/** Bu nesnenin gidebileceği (doğru ya da yanlış) yerler */
export function hedefler(n, S) {
  const [a] = n.split(':'); switch (a) {
    case 'kalem': return S.yaz ? [] : ['om:sol', 'om:sag']; case 'gomme': return !S.kp ? ['kd', 'kx:0', 'kx:2'] : S.tt && !S.bs ? ['bd'] : []; case 'havya': return S.kp === 1 ? ['kh'] : S.bs === 1 ? ['bh:0'] : S.bs === 2 ? ['bh:kalan'] : []; case 'duz': return S.kp === 1 || S.kp === 2 ? ['kz'] : [1, 2, 3].includes(S.bs) ? ['bz'] : []; case 'm3d': return S.kp < 4 ? ['kv'] : [];
    case 'tut': return S.tt ? [] : ['al']; case 'gonye': return S.gon ? [] : ['pr']; case 'pk': return S.ay[n.split(':')[1]] ? [] : KUTULAR.map((k) => 'ku:' + k.kod); case 'destek': case 'm3dt': return ['cek'];
  } return [];
}
export const kisitli = () => false;
/** Hiçbir işe uymayan nesne × hedef: neden olmaz */
export function yanlis(n, h) {
  const [a, b] = n.split(':'), [c, d] = (h || '').split(':');
  if (a === 'pk') { const p = POSETLER.find((q) => q.kod === b); if (c !== 'ku' || !p) return 'Poşetler adım kutularına gider.'; return `${NEREDE[b]}. Yeri ${KUTUDA[p.kutu]} kutusu.`; }
  if (a === 'kalem') return c === 'om' ? 'Bu, sağ göbek: dosyasının adında “sağ” yazıyor. Yazıyı soldakine yaz.' : 'Kalemle sol göbek işaretlenir.'; if (a === 'gomme' && c === 'kx') return +d ? 'Bu delik 4,1 mm: somun bol kalıp dönebilir. Önce ortadaki 4 mm’lik deliği dene.' : 'Bu delik 3,9 mm: somun sıkı girer, plastiği taşırır. Önce ortadaki 4 mm’lik deliği dene.'; if (a === 'gomme') return 'Isıl gömme somun, baskıdaki yuvarlak deliğe girer.'; if (a === 'havya') return 'Havya yalnız pirinç somuna değer. Plastiğe değerse eritir.'; if (a === 'duz') return 'Düz metal, sıcak somunu yüzle aynı hizaya bastırmak için.'; if (a === 'm3d') return 'Bu vida kupondaki somunu denemek için.'; if (a === 'tut') return 'Bara tutucusu tahta altlığa konur.'; if (a === 'gonye') return 'Gönye profilin ucuna dayanır.'; return 'Bunun yeri burası değil.';
}
/** Takılı (ya da sırası olmayan) nesneye dokununca söylenecek söz; null: tutulabilir */
export function takiliSoz(n, S) {
  const [a, b] = n.split(':'), T = { gommet: 'Bu somun yerinde. Sıcak olabilir, değme.', tutt: 'Tutucu altlıkta, yeri tamam.', kupon: 'Kupon tezgâhta dursun.', gobek: 'Omuz göbeği. Yerinde kalsın.', altlik: 'Tahta altlık: sıcak iş tezgâhı yakmasın.', kutu: 'Adım kutusu. Poşeti içine getir.', profil: 'Profil. Gönyeyi ucuna götür.' }; if (T[a]) return T[a];
  if (a === 'dugme') return S.isi === 2 ? 'Havya kapalı. Soğuyana dek ucuna değme.' : S.isi ? 'Havya açık kalsın, işi bitmedi.' : 'Havya, somuna sıra gelince açılacak.'; if (a === 'havya') return S.isi === 2 ? 'Havyanın işi bitti. Altlığında soğusun, değme.' : null; if (a === 'destek') return S.destek ? 'Bu, sökülen destek. Çöpe gidecek.' : null; if (a === 'm3dt') return S.kp === 4 ? null : 'Deneme vidası.'; if (a === 'pk') return S.ay[b] ? 'Bu poşet kutusunda.' : null; return null;
}
export const tiklanir = () => false;
/** Kayıttan gelen durum olabilir mi */
export function gecerli(S) {
  const ayni = (a, b) => (a && typeof a === 'object' ? !!b && typeof b === 'object' && Object.keys(a).every((k) => ayni(a[k], b[k])) : typeof a === typeof b), tam = (x, u) => Number.isInteger(x) && x >= 0 && x <= u; if (!S || typeof S !== 'object' || !ayni(ilk(), S)) return false;
  if (!tam(S.isi, 2) || !tam(S.kp, 5) || !tam(S.bs, 4) || !tam(S.yon, 3)) return false; const y = yonIsi(S); return !((S.yaz && !S.destek) || (S.kp > 1 && !S.isi) || (S.tt && S.kp < 5) || (S.bs && !S.tt) || (S.isi === 2 && S.bs < 4) || (y ? S.yon >= YONLU[y][1] : S.yon));
}
export const TANIM = { SURUM, ASAMALAR, ilk, ISLER, SOKME, yanlis, gecerli, takili: () => true };
export class Montaj extends Makine {
  constructor(V, S = ilk()) { super(TANIM, V, S); }
  cevir(yon) { const y = yonIsi(this.S), n = y ? YONLU[y][1] : 1; this.S.yon = (((this.S.yon + yon) % n) + n) % n; this.dinle?.(); return this.S.yon; }
}

// ------------------------------------------------------------------ sözler
const ver = (x, S, V, is) => (typeof x === 'function' ? x(S, V, is) : x), al = (is) => METIN[is.id];
export const talimat = (is, S, V) => ver(al(is)?.t, S, V, is), neden = (is, S, V) => ver(al(is)?.n, S, V, is), uyari = (is, S, V) => ver(al(is)?.u, S, V, is) || '', oldu = (is, S, V) => ver(al(is)?.o, S, V, is);
export const nedenSigmaz = () => '';
const SIMDI = { destek: 'göbeğin desteğini çek', yaz: 'sol göbeği işaretle', isit: 'havyayı aç', somun: 'somunu kupona koy', bas0: 'onu havyayla bastır', duz0: 'düz metalle bitir', dene0: 'vidayı elle dene', cek0: 'vidayı çekip dene', tutucu: 'uzun tutucuyu altlığa koy', somun1: 'dört somunu koy', bas1: 'ilk somunu bastır', 'bas-kalan': 'kalan üçünü bastır', duz1: 'düz metalle bitir', kapat: 'havyayı kapat', gonye: 'gönyeyi profile daya' };
/** İşin yeri: [bu, simdi] (kaliplar.js sirasizSoz) */
export function yerAdi(is) { const [a, k] = is.id.split(':'); if (a === 'ayir') { const p = POSETLER.find((q) => q.kod === k); return [`${p.yazi} poşetiydi`, `${p.yazi} poşetini kutusuna koy`]; } return ['', SIMDI[is.id] || '']; }
export const sirasiz = sirasizSoz(yerAdi, oldu);
export const SAG = 'Sağ: robota önden bakınca sağ.';
export const TERIM = { destek: 'Baskı havada kalmasın diye basılan geçici duvar.', göbek: 'Omuzda dönen yuvarlak parça.', kupon: 'Ölçüyü denemek için basılan küçük parça.', 'ısıl gömme somun': 'Sıcakken plastiğe batırılan pirinç somun.', PETG: 'Baskıda kullandığımız plastik.', havya: 'Ucu ısınan kalem biçimli alet.', bara: 'Akımı dağıtan vida sırası.', çapak: 'Kesikte kalan sivri kenar.', gönye: 'İki kenarın dik olup olmadığını gösteren alet.', kumpas: 'Küçük ölçüleri ölçen alet.', 'set vida': 'Başı olmayan vida.' };
export const TERIM_BICIM = { göbek: 'göbe[kğ]', 'ısıl gömme somun': 'ısıl gömme somun', havya: 'havya', bara: 'bara(?= |,)', çapak: 'çapa[kğ]', kumpas: 'kumpas', 'set vida': 'set vida' };
export const PAR = {
  destek: ['Baskı desteği', 'Sökülüp atılır.'], kalem: ['Kalem', 'Sol parçayı işaretlemek için.'], dugme: ['Havya düğmesi', 'Isıtıcıyı açar, kapatır.'], gomme: ['Isıl gömme somun', `M3, pirinç, ${sayi(SOMUN.boy)} mm.`], gommet: ['Isıl gömme somun', 'Yerinde.'], havya: ['Havya', 'Ucu yakar. Sapından tut.'], duz: ['Düz metal', 'Somunu yüzle aynı hizaya bastırır.'], m3d: [`M3×${DENEVIDA} vida`, 'Somunu denemek için.'], m3dt: ['Deneme vidası', 'Somuna takılı.'], tut: ['Uzun bara tutucusu', 'Beş M5 cıvata taşır.'], tutk: ['Kısa bara tutucusu', 'Dört M5 cıvata taşır.'], tutt: ['Bara tutucusu', 'Altlıkta.'], gonye: ['Gönye', 'Ucun dik olup olmadığını gösterir.'],
  ...Object.fromEntries(POSETLER.map((p) => ['pk:' + p.kod, [`${p.yazi} poşeti`, 'Kendi adım kutusuna.']])), gobek: ['Omuz göbeği', 'Sağ ve sol, ayna.'], kupon: ['Kupon', 'Delik ölçüsünü denemek için.'], altlik: ['Tahta altlık', 'Sıcak iş için.'], kutu: ['Adım kutusu', 'Her adımın vidası ayrı.'], profil: ['Sigma profil', `${PROFIL_BOY} mm, şasinin ara rayı.`],
};
export const adi = (id) => PAR[id] || PAR[id.split(':')[0]] || ['Parça', 'Bu işte kullanılmıyor.'];
export const cumleAdi = (id) => { const s = adi(id)[0]; return /^[A-ZÇĞİÖŞÜ][\d-]|^\d/.test(s) ? s : s.charAt(0).toLocaleLowerCase('tr') + s.slice(1); };
export const buyuk = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
export const bitis = () => ({
  baslik: 'Hazırlık tamam', giris: 'Destek söküldü, sol parça işaretli, bara tutucularının dört somunu yerinde, bağlantı elemanları kutularında.', sira: ['Baskıların desteğini sök, delikleri temizle', 'Aynalı parçanın üstüne hemen “SOL” yaz', `Isıl somun: önce kuponda, PETG için ${H.isi} °C`, 'İnce uç aşağı, onda dokuzuna kadar havya, sonu düz metal', 'Soğuyunca vidayla dene: dönmemeli', 'Bara tutucularına yaz: uzununa “TOPRAK”, kısasına “ARTI”', 'Profil uçlarına gönyeyle, plaka deliklerine kumpasla bak', 'Vidaları adım adım kutula'],
  uyari: 'En sinsi yanlış: somunu sonuna kadar havyayla itmek. Havyayı çekerken somun geri gelir ve dışarıda kalır.', yatis: 'Gerçekte havyanın fişini çek, ucu altlığında soğusun. Soğumadan kaldırma.', fark: 'Burada beş somun bastın. Gerçekte yaklaşık 170 tane var; her parçanınki, o parça takılmadan önce basılır.',
  olc: [`Isıl somunun dış çapı: çizimdeki ${SOMUN.delik} mm delik, dışı ${sayi(SOMUN.dis)} mm olan somuna göre. Satıcıda 4 ve 5 mm seçenekleri var: gelince ölç, deliği kuponla seç.`, 'M5 ısıl somunun deliği de tahmin: aynı kuponda dene.', 'Karbonlu PETG’nin sıcaklığı bu listede yok: kendi kuponunda 245 °C’den başla.', 'Perçin somun pensesi ve somunları hazır olsun: iki braket türü tezgâhta delinip çakılıyor.', 'Servo kablolarını şimdi kesme. İki kablo ileride kısaltılacak, öbürleri olduğu gibi kalır.'],
  sonra: 'Sırada iskelet var: profiller ve köşeler.',
});
export { sayi, nesneOf, hesap as HESAP, KUTU };
