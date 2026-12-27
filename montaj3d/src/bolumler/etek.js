// 11. bölüm: etek (kayıttaki F1). Şimdilik yalnız ilk bant: etek orta sağ. Durum + işler + sözler; 3B bilmez. Yerler: etek-olcu.js, bant kalıbı: kabuk-kalip.js, dayanak: referans/kabuk-etek.md. Kablo, acil stop ve ana anahtar bu bantta yok.
import { Makine, sayi, nesneOf } from '../makine.js';
import { birlestir, once, gerek, yerlestir, sirasizSoz } from './kaliplar.js';
import { bantKalibi, bantHedefler, bantYanlis, yonSoz, durusSoz, kenarNo, DURUS, MASADA } from './kabuk-kalip.js';
import { OS, TAKOZ, DENEME, hesap } from './etek-olcu.js';

export const SURUM = 1;
export const ASAMALAR = ['Bandı ve yerini tanı', 'Yerine it', 'Vidala'];
/** b: bantların durumu (kabuk-kalip.js) */
export const ilk = () => ({ yon: 0, brk: false, som: false, dis: false, ic: false, tak: false, b: { os: 0 }, gor: false, son: false });
const H = hesap(), IT = 'it:os', DL = 'dl:os:1';
/** Denenebilecek yaklaşmalar: ad ekrandaki yazı, soz ret sebebi (sayılar CAD ağından, etek-veri.js ölçer) */
OS.yol = {
  it: { ad: 'sağ yandan' }, ust: { ad: 'yukarıdan', soz: 'Yukarıdan girmez: önce gövde braketlerine, sonra etek braketlerine çarpar. Bandı sağ yandan düz it.' }, on: { ad: 'önden', soz: `Önden girmez: öndeki braketin perçin somununa takılır, yerine ${H.on} mm kala durur. Bandı sağ yandan düz it.` },
  sol: { ad: 'sol yandan', soz: 'Burası robotun sol yanı. Aynı parça oraya da olur, ama şimdi sağ yanı takıyoruz: elindekini sağ yana götür.' },
};
export const YON_SOZ = yonSoz(OS, H.ters);
const hazir = (S) => S.brk && S.som && S.dis && S.ic && S.tak;
/** Yön sorusu: itme işi yapılabilir olunca açık */
export const yonIsi = (S) => (hazir(S) && !S.b.os ? IT : null);
/** Bandın şu anki duruşu */
export const durusu = (S) => (S.b.os ? 0 : yonIsi(S) ? S.yon : MASADA);
const yonAc = (S) => { S.yon = yonIsi(S) ? MASADA : 0; }, yonlu = (S) => (yonIsi(S) && S.yon ? { tur: 'yon', soz: YON_SOZ[S.yon], coz: [] } : null);
const bay = (a) => ({ bitti: (S) => S[a], yap: (S) => { S[a] = true; yonAc(S); } });
const cekme = ({ id, asama, nesne, bitti, yap, engel, ...x }) => ({ isler: [{ id, asama, nesne, hedef: 'cek', el: 'cek', bitti, yap, engel }], metin: { [id]: x } });
const bakma = ({ id, asama, nesne, bak, bitti, yap, engel, ...x }) => ({ isler: [{ id, asama, nesne, el: 'incele', bak, bitti, yap, engel }], metin: { [id]: x } });

const K = birlestir(
  cekme({ id: 'brk', asama: 0, nesne: 'braket', ...bay('brk'), t: 'Robotun önüne geç, ona bak: senin sağ elinin tarafı sağ yandır. O yandaki orta etek braketini hafifçe çek, kıpırdamamalı.', u: 'Kablaj 1 ile 14 arası ve ilk enerji (17) bitmiş olsun. Şarj kablosu çıkık, ana anahtar kapalı, akü fişi ayrı; teker takozları yerinde.', n: `Etek bandını bu braket taşır, oynuyorsa bandı takma. Raydaki cıvatasını önce 5 mm alyanın kısa ucuyla sık: başın üstünde ${H.ray} mm yer var, uzun ucu girmez. Kafa bu resimde çizili değil, sende takılı durabilir.`, o: 'Kıpırdamadı. Ucundaki yuvarlak parça perçin somun: bandın vidası ona girecek.' }),
  { isler: [{ id: 'som', asama: 0, nesne: 'm314', hedef: 'ps', el: 'cevir', tip: 'vida', tur: 1.8, ...bay('som'), engel: gerek((S) => S.brk, 'Oynayan brakette somun denenmez. Önce braketi yokla.', 'brk') }], metin: { som: { t: 'Tepsideki M3×14 vidayı braketin ucundaki perçin somuna elle birkaç tur çevir.', u: 'Bu bir deneme, bant daha yok. Somun vidayla birlikte dönüyorsa dur: yeniden perçinlenmesi gerekir.', n: 'Perçin somun, sacın deliğine ezilerek tutturulur. Gevşekse vida hiç sıkışmaz, bant takılınca da somunu arkadan zor tutarsın.', o: 'Rahat girdi, somun dönmedi. Vidayı geri çıkarıp tepsiye koydun.' } } },
  bakma({ id: 'dis', asama: 0, nesne: 'kabuk:os', bak: 'dis', ...bay('dis'), t: 'Mor bandın dış yüzünü kendine çevir: 1’den 7’ye numaralı delikler var. Numaralar yalnız ekranda, gerçek bantta yok.', u: 'Pirinç somunları say: 2 ile 7 arasında altı tane olmalı. Aynı renkteki saydam parça, bandın robottaki yeri.', n: `Gerçek bandı biçiminden tanırsın: delikli düz yüz dışarıda, kabartmalar içeride, kanatlı kenar üstte. 1 numara bandı brakete bağlar. ${kenarNo(OS, 1)} ön kenarda, ${kenarNo(OS, -1)} arka kenarda: komşu bantlar oradan vidalanır. Rengi başka olabilir.`, o: 'Altı pirinç somun da yerinde.' }),
  bakma({ id: 'ic', asama: 0, nesne: 'kabuk:os', bak: 'ic', ...bay('ic'), t: 'Şimdi iç yüzünü çevir: 1 numaranın arkasındaki kalın yere ve kenarlardaki altı kabartmaya bak.', u: 'Braketin ucu kalın yere dayanacak. Kabartmalar pirinç somunların yuvası: biri çatlaksa bandı takma, yeniden bas.', n: 'Vida dışarıdan girer, kalın yerden geçer, braketin somununa tutunur. Ön ve arka kenar birbirinin aynısıdır; karışabilecek olan içi ile dışı, altı ile üstü.', o: 'İçini de tanıdın: çatlak yok.' }),
  yerlestir({ id: 'tak', asama: 1, nesne: 'takoz', hedef: 'ta', ...bay('tak'), t: 'Bandın geleceği yerin altına takozu koy. Gerçekte: 33 ya da 34 mm düz tahta, üstünü kartonla doldur (öneri).', u: 'Kartonu ekleyip çıkararak 1 numaralı deliği somuna denk getir. Robot da takoz da aynı düz tezgâhta dursun.', n: `Bandın alt kenarı yerden ${TAKOZ.h} mm yukarıda durur, çizilen takoz bu boyda. Gerçek tekerlek ve lastik yüzünden braket biraz yukarıda ya da aşağıda kalabilir: kalın tahtayı inceltemezsin, kartonla ayarlarsın.`, o: 'Bandın altındaki takoz yerinde. Bant onun üstünden içeri kayacak.' }),
  bantKalibi(OS, {
    asama: [1, 2], al: (S) => S.b.os, koy: (S, n) => { S.b.os = n; yonAc(S); },
    engel: once(gerek((S) => S.brk, 'Bant gelince braket içeride kalır. Önce braketi yokla.', 'brk'), gerek((S) => S.som, 'Bant gelince somunun arkasını zor tutarsın. Önce somunu vidayla dene.', 'som'), gerek((S) => S.dis, 'Önce bandın dış yüzüne bak. Delikleri tanımadan hangi kenarın nereye geldiği bilinmez.', 'dis'), gerek((S) => S.ic, 'Önce bandın iç yüzüne bak: braketin dayanacağı yer orada. Bir yuva çatlaksa bant takılmaz.', 'ic'), gerek((S) => S.tak, 'Bandı altından tutacak bir şey yok: tek vidada döner. Önce bandın altındaki takozu koy.', 'tak'), yonlu),
    it: { t: 'Bandı saydam yerine it: delikli düz yüz dışa, kabartmalar içe, kanatlı kenar üste. Hangi yandan, sen karar ver.', u: 'Numaralar saydam yerdekilerle aynı sıraya gelene kadar çevir (R). Bandın yolunda kablo kalmasın, iterken arkasına bak.', n: 'Numaralar yalnız ekranda: gerçek bantta biçimine bak. Dik duvar altta, eğik yüz ve kanatlı kenar üstte kalır. Braketin ucu içeriden 1 numaranın arkasına gelir. Gerçekte iki elinle, iki kenarından tut.', o: '1 numara somuna denk geldi. Bandı bırakma, elinle tut: ağırlığının ortası takozun üstünde değil, bırakırsan robota doğru yatar.' },
    vida: { t: 'Uzun vidayı, M3×14’ü 1 numaralı deliğe elle birkaç tur çevir. Braketin somunu bu deliğin arkasında.', u: 'Öbür elinle bandı tut. Gerçekte delikten somun görünmüyorsa bandı takozun üstünde kaydır, vidayı zorlama.', n: `Ağırlığın çoğunu takoz taşır, elin bandın devrilmesini önler. Vida önce banttan, sonra braketin somunundan geçer; elle başlatırsan dişi bozmazsın. M3×6 burada kısa: ucu somuna ${sayi(H.kisaKala)} mm kala biter.`, o: 'Somunu tuttu, daha gevşek.' },
    sik: { t: '2 mm alyanla 1 numaradaki vidayı sık. Başı banda oturup dayanınca dur.', u: 'Öbür elinle bandı tut, dönmesin. Bant plastik: dayandıktan sonra zorlarsan ezilir.', n: 'Vida dayanmıyor, durmadan dönüyorsa iki şey olabilir: kısa vida taktın ya da somun braketten koptu. İkisinde de vidayı çıkar, bak.', o: 'Başı banda oturdu, boşa dönmedi. Komşu bantlar gelince bu vidayı yarım tur gevşet, kenar vidalarından sonra yeniden sık (öneri).' },
  }),
  cekme({ id: 'gor', asama: 2, nesne: 'takozt', bitti: (S) => S.gor || S.b.os > 2, yap: (S) => { S.gor = true; }, engel: gerek((S) => S.b.os > 1, 'Vida yokken takozu çekersen bant yere düşer. Önce 1 numaranın vidasını tak.', 'vida:os'), t: 'Yalnız ekranda dene, gerçekte yapma: bandın altındaki takozu dışarı çek, banda ne oluyor bak.', u: 'Gerçekte bu takoz, komşu bantlar vidalanana kadar yerinde kalır.', n: `Bandı tek vida tutuyor. Ağırlığının ortası o vidanın ${H.kol} mm yukarısında: altı boş kalınca bant vidanın çevresinde döner.`, o: 'Bant döndü, yandaki etek braketine dayandı. Sen doğrulttun ve takozu geri koydun: komşu bantlar gelene kadar orada kalacak.' }),
  cekme({ id: 'son', asama: 2, nesne: 'kabukt:os', ...bay('son'), engel: gerek((S) => S.b.os > 2, 'Vida daha gevşek. Önce 2 mm alyanla sık.', 'sik:os'), t: 'Bandı alt kenarından iki parmakla tut, hafifçe kendine çek: braketten ayrılmamalı.', u: 'Bandın altındaki takoz kalsın. Bandı tutup robotu çekme.', n: 'Tek vida bandı brakete bağlar ama dönmesini tam önlemez. Komşu bantlar öbür altı delikten bağlanınca sağlamlaşır.', o: 'Ayrılmadı. Etek orta sağ yerinde, altındaki takoz kalıyor.' }),
);
/** Sıradaki iş listeden okunur: dene ve gör, sıkmadan hemen önce */
const SIRA = ['brk', 'som', 'dis', 'ic', 'tak', 'it:os', 'vida:os', 'gor', 'sik:os', 'son'];
export const ISLER = SIRA.map((id) => K.isler.find((x) => x.id === id)), SOKME = [], METIN = K.metin;

const ALY = ['alyan2', 'alyan25', 'alyan3'];
export function hedefler(n, S) {
  if (n === 'takoz') return S.tak ? [] : ['ta']; if (n === 'braket' || n === 'takozt' || n === 'kabukt:os') return ['cek']; if ((n === 'm314' || n === 'm36') && !S.som && !S.b.os) return ['ps'];
  return bantHedefler(OS, n, S.b.os);
}
export const kisitli = () => false;
/** Hiçbir işe uymayan nesne × hedef: neden olmaz */
export function yanlis(n, h, S) {
  if (n === 'm36' && h === 'ps') return 'Bandı M3×14 tutacak. Somunu da takacağın vidayla dene: uzun olanı al.'; const s = bantYanlis(OS, n, h, { kala: sayi(H.kisaKala), x: S?.b?.os || 0, dip: H.dip }); if (s) return s;
  if (n === 'takozt' && h === 'cek') return TAKOZKAL; const T = { braket: 'Braket yerinde, yalnız çekip yoklanır.', 'kabuk:os': 'Bant robotun sağ yanındaki saydam yere gider.', 'kabukt:os': 'Bant yerinde, oradan oynatılmaz.', m314: 'Bu vida bandı brakete bağlar.', m36: 'Bu kısa vida komşu bantları bağlamak için, şimdi gerekmez.', takoz: 'Takoz bandın altına girer.', takozt: 'Bandın altındaki takoz yerinde.', alyan2: '2 mm alyan M3 vidanın başı için.' };
  return T[n] || (ALY.includes(n) ? 'Bu alyanla sıkılacak bir vida yok.' : 'Bunun yeri burası değil.');
}
const TAKOZKAL = 'Bandın altındaki takoz kalsın: tek vidayla bant döner. Komşu bantlar takılınca çekersin.';
/** Takılı (ya da sırası olmayan) nesneye dokununca söylenecek söz; null: tutulabilir */
export function takiliSoz(n, S) {
  if (n === 'takozt') return !S.b.os ? 'Bandın altındaki takoz yerinde. Bant onun üstüne oturacak.' : S.b.os < 2 ? 'Vida yokken takozu çekersen bant yere düşer. Önce 1 numaranın vidasını tak.' : S.gor || S.b.os > 2 ? TAKOZKAL : null; if (n === 'kabukt:os') return S.b.os > 2 && !S.son ? null : S.b.os > 2 ? 'Bandı yokladın, sağlam. Bu bölümün işleri bitti.' : S.b.os > 1 ? 'Vida daha gevşek, bandı çekme. Önce 2 mm alyanla sık.' : S.b.os ? 'Bant yerinde ama vidasız. Vidasını tak.' : null;
  const s = simdi(S); return { braket: S.brk ? `Braketi yokladın, sağlam. ${s}` : null, m314t: S.b.os > 2 ? `Vida sıkılı. ${s}` : 'Vida elle takılı. Alyanla sıkılacak.', robot: 'Robot tekerleklerinin üstünde, akü fişi ayrı. Yerinde kalsın.', tepsi: `Tepside vidalar ve alyanlar var. ${s}` }[n] || null;
}
/** Gideceği yer kalmamış nesnenin sözü, bandın durumuna göre (anahtar: adın sayısız başı) */
export const bos = (S) => ({
  m: 'Vida bandın üstünden girer. Önce bandı yerine it.', alyan: S.b.os > 2 ? `Vida sıkıldı, alyanla işin bitti. ${simdi(S)}` : 'Alyanla sıkılacak vida daha yok. Önce sıradaki işi bitir.', takoz: 'Bandın altındaki takoz yerinde. Orada kalsın.', kabuk: 'Bandın sırası gelmedi. Önce sıradaki işi bitir.',
});
export const tiklanir = () => false;
/** Kayıttan gelen durum olabilir mi */
export function gecerli(S) {
  const u = ilk(); if (!S || typeof S !== 'object' || Object.keys(u).some((k) => typeof S[k] !== typeof u[k]) || !S.b || !Number.isInteger(S.b.os) || S.b.os < 0 || S.b.os > 3 || !Number.isInteger(S.yon) || S.yon < 0 || S.yon >= DURUS) return false;
  return !((S.som && !S.brk) || (S.b.os && !hazir(S)) || (S.gor && S.b.os < 2) || (S.son && S.b.os < 3) || (!yonIsi(S) && S.yon));
}
export const TANIM = { SURUM, ASAMALAR, ilk, ISLER, SOKME, yanlis, gecerli, takili: () => true };
export class Montaj extends Makine {
  constructor(V, S = ilk()) { super(TANIM, V, S); }
  cevir(yon) { const n = yonIsi(this.S) ? DURUS : 1; this.S.yon = (((this.S.yon + yon) % n) + n) % n; this.dinle?.(); return this.S.yon; }
}

// ------------------------------------------------------------------ sözler
const ver = (x, S, V, is) => (typeof x === 'function' ? x(S, V, is) : x), al = (is) => METIN[is.id];
export const talimat = (is, S, V) => ver(al(is)?.t, S, V, is), neden = (is, S, V) => ver(al(is)?.n, S, V, is), uyari = (is, S, V) => ver(al(is)?.u, S, V, is) || '', oldu = (is, S, V) => ver(al(is)?.o, S, V, is);
export const nedenSigmaz = () => '';
const SIMDI = { brk: 'braketi yokla', som: 'somunu vidayla dene', dis: 'bandın dış yüzüne bak, somunları say', ic: 'iç yüzüne bak', tak: 'bandın altındaki takozu koy', 'it:os': 'bandı yerine it', 'vida:os': '1 numaranın vidasını tak', gor: 'ekranda takozu çekip gör', 'sik:os': 'vidayı 2 mm alyanla sık', son: 'bandı hafifçe çekip dene' };
const simdi = (S) => { const x = ISLER.find((y) => !y.bitti(S)); return x ? `Şimdi ${SIMDI[x.id]}.` : 'Bu bölümün işleri bitti.'; };
export function yerAdi(is) { return ['', SIMDI[is.id] || '']; }
export const sirasiz = sirasizSoz(yerAdi, oldu);
export const SAG = 'Sağ: robota önden bakınca sağ.';
export const TERIM = { 'etek braketi': 'Raydan yana uzanan L biçimli metal kol. Etek bandı buna bağlanır.', 'perçin somun': 'Sacın deliğine ezilerek tutturulan metal dişli burç.', kabartma: 'Yüzeyden dışarı taşan küçük kalın yer. Buradaki altısının içinde pirinç somun var.', bant: 'Robotun dışını saran kabuğun bir parçası.', 'pirinç somun': 'Baskı parçaya sıcakken gömülen küçük dişli burç.', takoz: 'Bir şeyi yerinde ya da yüksekte tutan tahta parça.', alyan: 'Altı köşeli, L biçimli anahtar.', ray: 'Robotun tabanındaki alüminyum profil.' };
export const TERIM_BICIM = { 'etek braketi': 'etek braketi', bant: 'ban[td]', 'pirinç somun': 'pirinç somun', 'perçin somun': 'perçin somun' };
export const PAR = {
  braket: ['Etek braketi, orta sağ', 'Ucundaki yuvarlak parça perçin somun.'], m314: ['M3×14 vida', 'Bandı brakete bağlar.'], m314t: ['M3×14 vida', 'Bir numaralı delikte.'], m36: ['M3×6 vida', 'Komşu bantları birbirine bağlar.'], 'kabuk:os': ['Etek orta sağ', 'Plastik baskı, 3 mm duvar.'], 'kabukt:os': ['Etek orta sağ', 'Yerinde.'], takoz: ['Bandın altındaki takoz', 'Tahta ve karton, bandı altından tutar.'], takozt: ['Bandın altındaki takoz', 'Yerinde.'], alyan2: ['2 mm alyan', 'M3 bombe başlı vidalar için.'], alyan25: ['2,5 mm alyan', 'M3 silindir başlı vidalar için.'], alyan3: ['3 mm alyan', 'M4 cıvatalar için.'], tepsi: ['Tepsi', 'Vidalar ve alyanlar burada.'], robot: ['Robot', 'Tekerleklerinin üstünde. Akü fişi ayrı.'],
};
export const adi = (id) => PAR[id] || ['Parça', 'Bu işte kullanılmıyor.'];
export const cumleAdi = (id) => { const s = adi(id)[0]; return /^[A-ZÇĞİÖŞÜ][\d-]|^\d/.test(s) ? s : s.charAt(0).toLocaleLowerCase('tr') + s.slice(1); };
export const buyuk = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
export const bitis = () => ({
  baslik: 'İlk etek bandı yerinde', giris: 'Etek orta sağ braketine vidalı, altında takozu duruyor. Eteğin öbür yedi bandı daha takılmadı; sırada etek orta sol var.', sira: ['Şarj kablosu çıkık, ana anahtar kapalı, akü fişi ayrı', 'Braket oynamıyor, ucundaki perçin somun dönmüyor', 'Bantta altı pirinç somun var, yuvalarında çatlak yok', 'Bandın altında 33 ya da 34 mm tahta, üstü kartonla doldurulmuş (öneri)', 'Bant sağ yandan düz girdi: delikli düz yüzü dışarıda, kabartmaları içeride, kanatlı kenarı üstte', 'Braketin önündeki delikte (ekrandaki 1 numara) M3×14 vida, 2 mm alyanla sıkılı', 'Bandın altındaki takoz yerinde, kenarlardaki altı delik boş'],
  uyari: 'Kolay yapılan yanlış: vidaları karıştırmak. M3×6 ile M3×14’ün başları aynıdır, bu deliğe yalnız uzunu yeter.', yatis: 'Bandın altındaki takozu çekme: bandı tek vida tutuyor. Komşu bantlar vidalanınca çekeceksin.', fark: 'Etek orta sol aynı parçadır, aynı dosyadan iki tane basılır. Robotun öbür yanına yarım tur dönmüş olarak takılır.',
  olc: ['Bu bant daha basılmadı, bu yol gerçek parçayla denenmedi. Önce vidasız yerine tutup dene.', 'Perçin somunun ölçüsü tahmin: gelince braketin deliğine ve M3 vidaya uyuyor mu, bak.', 'Ne kadar sıkılacağı belli değil. Başı oturup dayanınca dur, plastik ezilmesin.', 'Öneri, denenmedi: komşu bantlar gelince bu vidayı yarım tur gevşet. Bütün etekte sıra: hepsi gevşek, sonra kenar vidaları, en son braket vidası.', `Bandın alt kenarı yerden ${TAKOZ.h} mm yukarıda mı, cetvelle ölç. Tutmuyorsa takozun üstündeki kartonu değiştir.`, 'Altı pirinç somunun her birine M3×6 vidayı elle birkaç tur çevirip dene.'],
  sonra: 'Sırada etek orta sol var: aynı işi robotun sol yanında yapacaksın. O bant bu sayfada daha hazır değil.',
});
export { sayi, nesneOf, hesap as HESAP, DENEME, durusSoz };
