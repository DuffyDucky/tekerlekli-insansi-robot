// 11. bölüm: etek (kayıttaki F1). Bitmiş bantlar: etek orta sağ (ayrıntılı), etek orta sol, etek ön sağ (kısa). Durum + işler + sözler; 3B bilmez. Yerler: etek-olcu.js, bant kalıbı: kabuk-kalip.js, dayanak: referans/kabuk-etek.md, referans/etek-yollar.md. Kablo, acil stop ve ana anahtar bu bantlarda yok.
import { Makine, sayi, nesneOf } from '../makine.js';
import { birlestir, once, gerek, yerlestir, sirasizSoz } from './kaliplar.js';
import { bantIlk, bantGecerli, takili, vidaAl, vidali, braketDeligi, dudakNo, secmeIsi, itmeIsi, braketElle, kenarElle, gevsetIsi, kenarSik, braketSik, bantHedefler, bantYanlis, yonSoz, durusSoz, kenarNo, sirala, VIDA, DURUS, MASADA } from './kabuk-kalip.js';
import { OS, OL, NS, NL, BANTLAR, HEPSI, bant, TAKOZ, DENEME, OLCUM, hesap } from './etek-olcu.js';

/** 2: durum bant başına { sec, yer, v, tc }. 1: yalnız ilk bant, S.b.os sayıydı (tasi() taşır) */
export const SURUM = 2;
export const ASAMALAR = ['Bandı ve yerini tanı', 'Yerine it', 'Vidala', 'Orta sol', 'Ön sağ'];
/** b: bantların durumu (kabuk-kalip.js) */
export const ilk = () => ({ yon: 0, brk: false, som: false, dis: false, ic: false, tak: false, b: Object.fromEntries(BANTLAR.map((b) => [b.k, bantIlk(b)])), gor: false, son: false });
const H = hesap(), DL = 'dl:os:1', N = OLCUM.ns;
/** Denenebilecek yaklaşmalar: ad ekrandaki yazı, soz ret sebebi (sayılar CAD ağından, etek-veri.js ölçer) */
OS.yol = {
  it: { ad: 'sağ yandan' }, ust: { ad: 'yukarıdan', soz: 'Yukarıdan girmez: önce gövde braketlerine, sonra etek braketlerine çarpar. Bandı sağ yandan düz it.' }, on: { ad: 'önden', soz: `Önden girmez: öndeki braketin perçin somununa takılır, yerine ${H.on} mm kala durur. Bandı sağ yandan düz it.` },
  sol: { ad: 'sol yandan', soz: 'Burası robotun sol yanı. Aynı parça oraya da olur, ama şimdi sağ yanı takıyoruz: elindekini sağ yana götür.' },
};
OL.yol = {
  it: { ad: 'sol yandan' }, ust: { ad: 'yukarıdan', soz: 'Yukarıdan girmez: burada da önce gövde, sonra etek braketleri yolda. Sağdaki gibi yandan, düz it.' }, on: { ad: 'önden', soz: `Önden girmez: sol ön braketin perçin somunu yolu keser, yerine ${H.on} mm kala durur. Yandan düz it.` },
  sag: { ad: 'sağ yandan', soz: 'Sağ yan dolu, etek orta sağ orada. Elindeki aynı parça, ama yeri robotun sol yanı: oraya götür.' },
};
NS.yol = {
  it: { ad: 'önden' }, ust: { ad: 'yukarıdan', soz: `Yukarıdan girmez: bandın ön yüzü sağdaki sonarın üstüne biner, yerine ${N.ust} mm kala durur. Önden getir, sonarlar deliklerinden geçsin.` }, yan: { ad: 'sağ yandan', soz: `Sağ yandan girmez: ön yüzün kenarı sağdaki sonara çarpar, yerine ${N.yan} mm kala durur. Önden getir, sonarlar deliklerinden geçsin.` },
  sol: { ad: 'sol ön köşe', soz: `Burası sol ön köşe, onun bandı ayrı. Bu bant oraya ancak baş aşağı döner, o zaman 1 numara somundan ${H.ters} mm kaçar: sağ köşeye götür.` },
};
/** Köşe bandı yanlış duruşta braketten önce sonarlara çarpar (etek-veri.js dört duruşu da dener) */
NS.yonSoz = ['', 'İçi dışa bakıyor: duvarı öndeki sonara çarpar, bant yaklaşamaz. Çevir, delikli düz yüzler dışa, kabartmalar içeri baksın.', `Baş aşağı duruyor: üst kanadı sonarın tutucusuna çarpar, 1 numara da somundan ${H.ters} mm kaçar. Çevir, kanatlı kenar üste gelsin.`, 'Hem içi dışa hem baş aşağı duruyor: duvarı öndeki sonara çarpar. Çevirmeye devam et.'];
/** Seçerken karışan bantlar: neden o değil (ölçülen parça ve mm; etek-veri.js) */
export const ADAY_SOZ = {
  'ol:ns': 'Bu köşe bandı: iki duvarı, önünde iki yuvarlak sonar deliği var. Orta sola tutsan arkadaki tekerleğe çarpar. Tek duvarlı, sonar deliği olmayanı seç.',
  'ns:nl': `Bu ön sol: yan duvarı solda, orta kenarında pirinç somun yok. Sağ köşeye ancak baş aşağı döner, o zaman 1 numara somundan ${H.ters} mm kaçar.`,
};
/** Yanlış duruşların sözleri, bant başına */
export const YON_SOZ = Object.fromEntries(BANTLAR.map((b) => [b.k, yonSoz(b, H.ters)]));
const hazir = (S) => S.brk && S.som && S.dis && S.ic && S.tak;
/** Bandın işleri bitti mi: ilk bant yoklanınca, sonrakiler braket vidası sıkılınca, takozu çeken bant takoz çekilince */
export const bitenBant = (b, S) => (b === OS ? S.son : vidaAl(b, S.b[b.k], braketDeligi(b)) > 1 && (b !== NS || S.b.ns.tc));
/** Üstünde çalışılan bant (hepsi bittiyse sonuncusu) */
export const simdiki = (S) => BANTLAR.find((b) => !bitenBant(b, S)) || BANTLAR.at(-1);
/** Yerinde ve vidası sıkılmış bant sayısı (bölüm kartı) */
export const bantSayisi = (S) => BANTLAR.filter((b) => vidaAl(b, S.b[b.k], braketDeligi(b)) > 1).length;
export const kartAd = (S) => `Etek (${S ? bantSayisi(S) : 0} / ${HEPSI.length} bant)`;
/** Eteğin bütün bantları takılı mı: takılmadan bölüm "Bitti" görünmez */
export const tamam = (S) => bantSayisi(S) === HEPSI.length;
const acik = (b, S) => (b === OS ? hazir(S) : S.b[b.k].sec) && !S.b[b.k].yer;
/** Yön sorusu: itme işi yapılabilir olunca açık */
export const yonIsi = (S) => { const b = simdiki(S); return acik(b, S) ? 'it:' + b.k : null; };
/** Masadaki bandın şu anki duruşu (k: hangi bant). Seçilmemiş aday doğru durur, biçimi görünsün */
export const durusu = (S, k = simdiki(S).k) => (S.b[k].yer || !S.b[k].sec ? 0 : yonIsi(S) === 'it:' + k ? S.yon : MASADA);
const yonAc = (S) => { S.yon = yonIsi(S) ? MASADA : 0; }, yonlu = (b) => (S) => (yonIsi(S) === 'it:' + b.k && S.yon ? { tur: 'yon', soz: yonSoz(b, H.ters)[S.yon], coz: [] } : null);
/** İlk bandın braket vidası: 0 yok, 1 elle, 2 sıkı, 3 gevşetilmiş, 4 yeniden sıkı */
const osv = (S) => vidaAl(OS, S.b.os, 1), bitti_ = (b) => (S) => bitenBant(b, S);
const bay = (a) => ({ bitti: (S) => S[a], yap: (S) => { S[a] = true; yonAc(S); } });
const cekme = ({ id, asama, nesne, bitti, yap, engel, ...x }) => ({ isler: [{ id, asama, nesne, hedef: 'cek', el: 'cek', bitti, yap, engel }], metin: { [id]: x } });
const bakma = ({ id, asama, nesne, bak, bitti, yap, engel, ...x }) => ({ isler: [{ id, asama, nesne, el: 'incele', bak, bitti, yap, engel }], metin: { [id]: x } });

/** Başka bir bant aranırken bu adaya tıklandı: sıra sözü değil, neden o olmadığı */
const yanlisAday = (k) => (S) => { const b = simdiki(S), s = !S.b[b.k].sec && ADAY_SOZ[`${b.k}:${k}`]; return s ? { tur: 'sira', soz: s, coz: ['sec:' + b.k] } : null; };
const TAKOZKAL = 'Bandın altındaki takoz kalsın: tek vidayla bant döner. Komşu bantlar takılınca çekersin.';
const TAKOZERKEN = 'Bant daha sıkı bağlı değil, takozu çekersen kayar. Önce ön sağın bütün vidalarını sık.';
const K = birlestir(
  cekme({ id: 'brk', asama: 0, nesne: 'braket', ...bay('brk'), t: 'Robotun önüne geç, ona bak: senin sağ elinin tarafı sağ yandır. O yandaki orta etek braketini hafifçe çek, kıpırdamamalı.', u: 'Kablaj 1 ile 14 arası ve ilk enerji (17) bitmiş olsun. Şarj kablosu çıkık, ana anahtar kapalı, akü fişi ayrı; teker takozları yerinde.', n: `Etek bandını bu braket taşır, oynuyorsa bandı takma. Raydaki cıvatasını önce 5 mm alyanın kısa ucuyla sık: başın üstünde ${H.ray} mm yer var, uzun ucu girmez. Kafa bu resimde çizili değil, sende takılı durabilir.`, o: 'Kıpırdamadı. Ucundaki yuvarlak parça perçin somun: bandın vidası ona girecek.' }),
  { isler: [{ id: 'som', asama: 0, nesne: 'm314', hedef: 'ps', el: 'cevir', tip: 'vida', tur: 1.8, ...bay('som'), engel: gerek((S) => S.brk, 'Oynayan brakette somun denenmez. Önce braketi yokla.', 'brk') }], metin: { som: { t: 'Tepsideki M3×14 vidayı braketin ucundaki perçin somuna elle birkaç tur çevir.', u: 'Bu bir deneme, bant daha yok. Somun vidayla birlikte dönüyorsa dur: yeniden perçinlenmesi gerekir.', n: 'Perçin somun, sacın deliğine ezilerek tutturulur. Gevşekse vida hiç sıkışmaz, bant takılınca da somunu arkadan zor tutarsın.', o: 'Rahat girdi, somun dönmedi. Vidayı geri çıkarıp tepsiye koydun.' } } },
  bakma({ id: 'dis', asama: 0, nesne: 'kabuk:os', bak: 'dis', ...bay('dis'), t: 'Mor bandın dış yüzünü kendine çevir: 1’den 7’ye numaralı delikler var. Numaralar yalnız ekranda, gerçek bantta yok.', u: 'Pirinç somunları say: 2 ile 7 arasında altı tane olmalı. Aynı renkteki saydam parça, bandın robottaki yeri.', n: `Gerçek bandı biçiminden tanırsın: delikli düz yüz dışarıda, kabartmalar içeride, kanatlı kenar üstte. 1 numara bandı brakete bağlar. ${kenarNo(OS, 1)} ön kenarda, ${kenarNo(OS, -1)} arka kenarda: komşu bantlar oradan vidalanır. Rengi başka olabilir.`, o: 'Altı pirinç somun da yerinde.' }),
  bakma({ id: 'ic', asama: 0, nesne: 'kabuk:os', bak: 'ic', ...bay('ic'), t: 'Şimdi iç yüzünü çevir: 1 numaranın arkasındaki kalın yere ve kenarlardaki altı kabartmaya bak.', u: 'Braketin ucu kalın yere dayanacak. Kabartmalar pirinç somunların yuvası: biri çatlaksa bandı takma, yeniden bas.', n: 'Vida dışarıdan girer, kalın yerden geçer, braketin somununa tutunur. Ön ve arka kenar birbirinin aynısıdır; karışabilecek olan içi ile dışı, altı ile üstü.', o: 'İçini de tanıdın: çatlak yok.' }),
  yerlestir({ id: 'tak', asama: 1, nesne: 'takoz', hedef: 'ta', ...bay('tak'), t: 'Bandın geleceği yerin altına takozu koy. Gerçekte: 33 ya da 34 mm düz tahta, üstünü kartonla doldur (öneri).', u: 'Kartonu ekleyip çıkararak 1 numaralı deliği somuna denk getir. Robot da takoz da aynı düz tezgâhta dursun.', n: `Bandın alt kenarı yerden ${TAKOZ.h} mm yukarıda durur, çizilen takoz bu boyda. Gerçek tekerlek ve lastik yüzünden braket biraz yukarıda ya da aşağıda kalabilir: kalın tahtayı inceltemezsin, kartonla ayarlarsın.`, o: 'Bandın altındaki takoz yerinde. Bant onun üstünden içeri kayacak.' }),
  itmeIsi(OS, {
    asama: 1, sonra: yonAc,
    engel: once(gerek((S) => S.brk, 'Bant gelince braket içeride kalır. Önce braketi yokla.', 'brk'), gerek((S) => S.som, 'Bant gelince somunun arkasını zor tutarsın. Önce somunu vidayla dene.', 'som'), gerek((S) => S.dis, 'Önce bandın dış yüzüne bak. Delikleri tanımadan hangi kenarın nereye geldiği bilinmez.', 'dis'), gerek((S) => S.ic, 'Önce bandın iç yüzüne bak: braketin dayanacağı yer orada. Bir yuva çatlaksa bant takılmaz.', 'ic'), gerek((S) => S.tak, 'Bandı altından tutacak bir şey yok: tek vidada döner. Önce bandın altındaki takozu koy.', 'tak'), yonlu(OS)),
    parca: [{ t: 'Bandı saydam yerine it: delikli düz yüz dışa, kabartmalar içe, kanatlı kenar üste. Hangi yandan, sen karar ver.', u: 'Numaralar saydam yerdekilerle aynı sıraya gelene kadar çevir (R). Bandın yolunda kablo kalmasın, iterken arkasına bak.', n: 'Numaralar yalnız ekranda: gerçek bantta biçimine bak. Dik duvar altta, eğik yüz ve kanatlı kenar üstte kalır. Braketin ucu içeriden 1 numaranın arkasına gelir. Gerçekte iki elinle, iki kenarından tut.', o: '1 numara somuna denk geldi. Bandı bırakma, elinle tut: ağırlığının ortası takozun üstünde değil, bırakırsan robota doğru yatar.' }],
  }),
  braketElle(OS, { asama: 2, t: 'Uzun vidayı, M3×14’ü 1 numaralı deliğe elle birkaç tur çevir. Braketin somunu bu deliğin arkasında.', u: 'Öbür elinle bandı tut. Gerçekte delikten somun görünmüyorsa bandı takozun üstünde kaydır, vidayı zorlama.', n: `Ağırlığın çoğunu takoz taşır, elin bandın devrilmesini önler. Vida önce banttan, sonra braketin somunundan geçer; elle başlatırsan dişi bozmazsın. M3×6 burada kısa: ucu somuna ${sayi(H.kisaKala)} mm kala biter.`, o: 'Somunu tuttu, daha gevşek.' }),
  braketSik(OS, { asama: 2, t: '2 mm alyanla 1 numaradaki vidayı sık. Başı banda oturup dayanınca dur.', u: 'Öbür elinle bandı tut, dönmesin. Bant plastik: dayandıktan sonra zorlarsan ezilir.', n: 'Vida dayanmıyor, durmadan dönüyorsa iki şey olabilir: kısa vida taktın ya da somun braketten koptu. İkisinde de vidayı çıkar, bak.', o: 'Başı banda oturdu, boşa dönmedi. Komşu bantlar gelince bu vidayı yarım tur gevşet, kenar vidalarından sonra yeniden sık (öneri).' }),
  cekme({ id: 'gor', asama: 2, nesne: 'takozt', bitti: (S) => S.gor || osv(S) > 1, yap: (S) => { S.gor = true; }, engel: gerek((S) => osv(S) > 0, 'Vida yokken takozu çekersen bant yere düşer. Önce 1 numaranın vidasını tak.', 'vida:os'), t: 'Yalnız ekranda dene, gerçekte yapma: bandın altındaki takozu dışarı çek, banda ne oluyor bak.', u: 'Gerçekte bu takoz, komşu bantlar vidalanana kadar yerinde kalır.', n: `Bandı tek vida tutuyor. Ağırlığının ortası o vidanın ${H.kol} mm yukarısında: altı boş kalınca bant vidanın çevresinde döner.`, o: 'Bant döndü, yandaki etek braketine dayandı. Sen doğrulttun ve takozu geri koydun: komşu bantlar gelene kadar orada kalacak.' }),
  cekme({ id: 'son', asama: 2, nesne: 'kabukt:os', ...bay('son'), engel: gerek((S) => osv(S) > 1, 'Vida daha gevşek. Önce 2 mm alyanla sık.', 'sik:os'), t: 'Bandı alt kenarından iki parmakla tut, hafifçe kendine çek: braketten ayrılmamalı.', u: 'Bandın altındaki takoz kalsın. Bandı tutup robotu çekme.', n: 'Tek vida bandı brakete bağlar ama dönmesini tam önlemez. Komşu bantlar öbür altı delikten bağlanınca sağlamlaşır.', o: 'Ayrılmadı. Etek orta sağ yerinde, altındaki takoz kalıyor.' }),
  // ---------------------------------------------------------------- etek orta sol: aynı parça, kısa
  secmeIsi(OL, { asama: 3, sonra: yonAc, engel: gerek(bitti_(OS), 'Sağdaki bant daha bitmedi. Önce onu brakete sıkıca bağla.', 'son'), t: 'Masada iki bant var. Etek orta sol hangisi, ona tıkla.', u: 'Önce robotun sol yanındaki orta etek braketini çek, somununu M3×14 ile dene: sağdakiyle aynı iş.', n: 'Orta sol, sağa taktığın parçanın aynısıdır, aynı dosyadan iki tane basılır. Tek düz duvarı var, 1 numarası tam ortasında. İki kenarında üçer pirinç somun olur.', o: 'Doğru, tek duvarlı olan. Öbürünü kaldırdım, takozu da bu bandın altına koydum: sağdakiyle aynı yükseklikte.' }),
  itmeIsi(OL, { asama: 3, sonra: yonAc, engel: once(gerek((S) => S.b.ol.sec, 'Hangi bant olduğunu daha söylemedin. Önce masadaki iki banttan doğrusuna tıkla.', 'sec:ol'), yonlu(OL)), parca: [{ t: 'Etek orta solu saydam yerine it. Duruşunu ve hangi yandan geleceğini sen bul.', u: 'Bandın yolunda kablo kalmasın. İterken braketin ucuna bak.', n: 'Sağdakiyle aynı iş, yalnız robotun öbür yanı. Bant yarım tur döner, delikli düz yüzü yine dışa bakar. Sağda arkada kalan kenar burada öne gelir, iki kenar birbirinin aynısı olduğu için bu sorun değil.', o: '1 numara somuna denk geldi. Elinle tut, vidası daha yok.' }] }),
  braketElle(OL, { asama: 3, t: 'M3×14’ü 1 numaralı deliğe elle birkaç tur çevir.', u: 'Öbür elinle bandı tut.', n: `Vida banttan geçip braketin somununa girer. M3×6 burada da kısa: ucu somuna ${sayi(H.kisaKala)} mm kala biter.`, o: 'Somunu tuttu, daha gevşek.' }),
  braketSik(OL, { asama: 3, t: '2 mm alyanla 1 numaradaki vidayı sık, başı banda dayanınca dur.', u: 'Bandı tut, dönmesin. Zorlarsan plastik ezilir.', n: 'Komşusu gelene kadar bandı bu vida ve altındaki takoz tutar. Sol köşeler gelince bunu da yarım tur gevşetip en sonda yeniden sıkacaksın (öneri).', o: 'Etek orta sol yerinde. Altındaki takoz kalıyor.' }),
  // ---------------------------------------------------------------- etek ön sağ: ilk köşe
  secmeIsi(NS, { asama: 4, sonra: yonAc, engel: once(yanlisAday('ns'), gerek(bitti_(OL), 'Etek orta sol daha bitmedi. Önce onun braket vidasını sık.', 'sik:ol')), t: 'Sıra ön köşede. Etek ön sağ hangisi, ona tıkla.', u: 'Önce sağ öndeki etek braketini çek, somununu M3×14 ile dene.', n: 'İki ön köşenin de önünde ikişer yuvarlak sonar deliği var. Ön sağın yan duvarı sağda kalır. Orta kenarında ince bir dil ve iki pirinç somun bulunur, ön solda bunlar yok.', o: 'Doğru: yan duvarı sağda, orta kenarında ince dili var. Öbürünü kaldırdım, altına gelecek iki takozu da koydum.' }),
  itmeIsi(NS, { asama: 4, sonra: yonAc, engel: once(gerek((S) => S.b.ns.sec, 'Hangi bant olduğunu daha söylemedin. Önce masadaki iki banttan doğrusuna tıkla.', 'sec:ns'), yonlu(NS)), parca: [
    { t: 'Etek ön sağı saydam yerine getir. Duruşunu ve hangi yandan geleceğini sen bul.', u: 'Sonarların önünde kablo kalmasın. Onlar bandın iki yuvarlak deliğinden dışarı bakacak.', n: `Bu bant önü ve sağ yanı birden sarar. Yolu iki parça: önce düz gelir, son 10 mm’de durur. Orada braketin perçin somunu bandın yolunu keser, ona ${N.tak} mm kala değer.`, o: 'Son 10 mm kaldı, burada dur. Biraz daha gelirse bant braketin somununa takılır.' },
    { t: 'Son 10 mm’yi kapat: bandı geriye bastır, en son braketin olduğu yanı içeri al.', u: 'Braketin yanını hafifçe dışa aç, somunu öyle geçer (öneri). Önce etek ön kuponunu (K55) bas ve dene, gerçek bandı ondan sonra esnet.', n: `Somunu geçmek için duvarın ${sayi(N.esnet)} mm açılması yetiyor, bu CAD’den ölçüldü. Gerçek parçayla denenmedi. Zorlanıyorsa dur: baskı katman yerinden çatlar, kupon bunun için var.`, o: '1 numara somuna denk geldi. Bandın arka kenarı da orta sağın üstüne bindi.' }] }),
  braketElle(NS, { asama: 4, t: 'M3×14’ü 1 numaralı deliğe elle birkaç tur çevir, sıkma.', u: 'Önce bütün vidalar elle. Sıkmak en sonda.', n: 'Biri baştan sıkılırsa bant o yana çekilir, öbür delikler somununu ıskalar.', o: 'Somunu tuttu, gevşek kalsın.' }),
  kenarElle(NS, { asama: 4, ilk: { t: 'Bir M3×6 al, orta sağa binen kenardaki bir deliğe elle çevir.', u: 'Birkaç tur yeter. Dik tut, eğri girerse pirinç somunun dişi bozulur.', n: `Bu kısa vida iki bandı birbirine bağlar: ön sağın kenarından geçer, orta sağın pirinç somununa girer. ${sirala(NS.delik.filter((d) => d.is === 'gomme').map((d) => d.no))} numara boş kalır, oraya ön dolgu gelince vida girecek.`, o: 'Orta sağın somununu tuttu.' }, kalan: { t: 'Kalan iki M3×6’yı da elle tak.', u: 'Birini götür ve çevir, öbürü aynı hareketle tamamlanır. Daha sıkma.', n: 'Hepsi elle tutunca bant yerini kendi bulur. Sonra sıkılan vida kimseyi yerinden çekmez.', o: 'Üç kenar vidası da elle takılı.' } }),
  gevsetIsi(OS, { asama: 4, engel: gerek((S) => dudakNo(NS).every((no) => vidaAl(NS, S.b.ns, no)), 'Gevşetmek için erken: orta sağı şimdilik bu vida tutuyor. Önce kenar vidalarını elle tak.', 'kv:ns:kalan'), t: 'Etek orta sağın 1 numarasını 2 mm alyanla yarım tur gevşet.', u: 'Saat yönünün tersine, yalnız yarım tur. Vida yerinden çıkmasın.', n: 'Bu vida orta sağı braketine kilitliyor. Kilitliyken kenar vidaları iki bandı birbirine çekemez, plastik gerilir. Sıra bir öneri, gerçek parçayla denenmedi.', o: 'Gevşedi, yerinde duruyor. Arka sağ köşe de bağlanınca onu yeniden sıkacaksın.' }),
  kenarSik(NS, { asama: 4, engel: once(gerek((S) => vidaAl(NS, S.b.ns, 1) > 0, '1 numara boş: bant braketinden kayar. Önce M3×14’ü oraya elle tak.', 'vida:ns'), gerek((S) => dudakNo(NS).every((no) => vidaAl(NS, S.b.ns, no)), 'Boş delik varken sıkarsan o deliğin somunu kayar. Önce üç kenar vidasını da elle tak.', 'kv:ns:kalan'), gerek((S) => osv(S) > 2, 'Etek orta sağın 1 numarası daha sıkı, kenarlar birbirine yanaşamaz. Önce onu yarım tur gevşet.', 'gev:os')), t: `2 mm alyanla kenardaki üç vidayı sırayla sık: ${sirala(dudakNo(NS))}.`, u: 'Başı banda dayanınca dur, zorlarsan plastik ezilir.', n: 'Aşağıdan yukarı gidersen kenar düzgün kapanır (öneri). 2 numara yerden 60 mm yukarıda: alyanının kolu bundan uzunsa yere değer, o zaman uzun ucunu yuvaya sok.', o: 'Üç kenar vidası sıkı. İki bandın kenarı birbirine oturdu.' }),
  braketSik(NS, { asama: 4, t: 'En son 1 numarayı 2 mm alyanla sık.', u: 'Başı banda dayanınca dur, plastik ezilir.', n: 'Kenarlar birleşti, bant yerini buldu. Braket vidası onu o yerde tutar.', o: 'Etek ön sağ yerinde: üç kenar vidası ve braket vidası sıkılı.' }),
  cekme({ id: 'tc:ns', asama: 4, nesne: 'takozt', bitti: (S) => S.b.ns.tc, yap: (S) => { S.b.ns.tc = S.b.os.tc = true; }, engel: gerek((S) => vidaAl(NS, S.b.ns, 1) > 1, (S) => (S.b.ns.yer ? TAKOZERKEN : TAKOZKAL), 'sik:ns'), t: 'Etek orta sağın altındaki takozu dışarı çek. Bu kez gerçekten.', u: 'Önce bandı elinle yokla, oynamamalı. Ön sağın iki takozunu da aynı yolla alırsın.', n: 'İlk denemede bandı tek vida tutuyordu, takoz çekilince döndü. Şimdi üç vidayla ön sağa bağlı, ön sağ da kendi braketinde.', o: 'Bu kez dönmedi. Ön sağın iki takozunu da kaldırdım, etek orta solunki yerinde kalıyor.' }),
);
/** Sıradaki iş listeden okunur: dene ve gör, sıkmadan hemen önce */
const SIRA = ['brk', 'som', 'dis', 'ic', 'tak', 'it:os', 'vida:os', 'gor', 'sik:os', 'son', 'sec:ol', 'it:ol', 'vida:ol', 'sik:ol', 'sec:ns', 'it:ns', 'it:ns:2', 'vida:ns', 'kv:ns', 'kv:ns:kalan', 'gev:os', 'ks:ns', 'sik:ns', 'tc:ns'];
export const ISLER = SIRA.map((id) => K.isler.find((x) => x.id === id)), SOKME = [], METIN = K.metin;

const ALY = ['alyan2', 'alyan25', 'alyan3'];
export function hedefler(n, S) {
  if (n === 'takoz') return S.tak ? [] : ['ta']; if (/^(braket$|takozt|kabukt:)/.test(n)) return ['cek']; if ((n === 'm314' || n === 'm36') && !S.som && !S.b.os.yer) return ['ps']; const b = simdiki(S); if (b === OS && S.son) return [];
  if (n.startsWith('alyan') && b === NS && osv(S) === 2 && dudakNo(NS).every((no) => vidaAl(NS, S.b.ns, no))) return [DL, ...bantHedefler(b, n, S.b[b.k])]; return bantHedefler(b, n, S.b[b.k]);
}
export const kisitli = () => false;
/** Hiçbir işe uymayan nesne × hedef: neden olmaz */
export function yanlis(n, h, S) {
  if (n === 'm36' && h === 'ps') return 'Bandı M3×14 tutacak. Somunu da takacağın vidayla dene: uzun olanı al.'; const b = bant(h.split(':')[1]), s = b?.yol && bantYanlis(b, n, h, { kala: sayi(H.kisaKala), x: S?.b?.[b.k], dip: H.dip }); if (s) return s; if (n.startsWith('aday:')) return adaySoz(n.slice(5), S || ilk());
  if (n === 'takozt' && h === 'cek') return TAKOZKAL; if (n === 'alyan2' && h === DL && S && osv(S) > 2) return 'Bu vidayı gevşettin, öyle kalsın. Arka sağ köşe de bağlanınca sıkılacak.'; const T = { braket: 'Braket yerinde, sökülmez. Yalnız çekip yoklanır.', kabuk: 'Bant kendi saydam yerine gider. Başka yere konmaz.', 'kabuk:os': 'Bant robotun sağ yanındaki saydam yere gider.', kabukt: 'Bant yerinde. Oradan oynatma, sıradaki işe geç.', m314: 'Bu vida bandı brakete bağlar.', m36: 'Bu kısa vida komşu bantları bağlamak için, şimdi gerekmez.', takoz: 'Takoz bandın altına girer.', takozt: 'Bandın altındaki takoz yerinde.', alyan2: '2 mm alyan M3 vidanın başı için.' };
  return T[n] || T[n.split(':')[0]] || (ALY.includes(n) ? 'Bu alyanla sıkılacak bir vida yok.' : 'Bunun yeri burası değil.');
}
const isi = (S) => ISLER.find((x) => !x.bitti(S))?.id;
/** Masadaki adaya tıklandı ama aranan o değil */
export function adaySoz(k, S) { const b = simdiki(S); return ADAY_SOZ[`${b.k}:${k}`] || `${bant(k)?.ad || 'Bu bant'} daha sırada değil. ${simdi(S)}`; }
/** Takılı (ya da sırası olmayan) nesneye dokununca söylenecek söz; null: tutulabilir */
export function takiliSoz(n, S) {
  const [t, k] = n.split(':'), o = osv(S), s = simdi(S); if (t === 'aday') return isi(S) === 'sec:' + k ? null : adaySoz(k, S);
  if (n === 'takozt') return !S.b.os.yer ? 'Bandın altındaki takoz yerinde. Bant onun üstüne oturacak.' : !o ? 'Vida yokken takozu çekersen bant yere düşer. Önce 1 numaranın vidasını tak.' : S.b.os.tc ? `Bu takozu çektin, bandı artık komşusu tutuyor. ${s}` : isi(S) === 'tc:ns' ? null : S.gor || o > 1 ? (S.b.ns.yer ? TAKOZERKEN : TAKOZKAL) : null; if (t === 'takozt') return S.b[k].tc ? `Bu takozların işi bitti. ${s}` : k === 'ol' ? `Bu takoz etek orta solu tutuyor, komşuları gelene kadar kalsın. ${s}` : `Bu takoz ön sağın altında, braket vidası sıkılana kadar kalsın. ${s}`;
  if (n === 'kabukt:os') return o > 1 && !S.son ? null : S.son ? `Bandı yokladın, sağlam. ${s}` : o ? 'Vida daha gevşek, bandı çekme. Önce 2 mm alyanla sık.' : S.b.os.yer ? 'Bant yerinde ama vidasız. Vidasını tak.' : null; if (t === 'kabukt') return `${bant(k).ad} yerinde, oradan oynatma. ${s}`;
  if (t === 'm314t') { const v = vidaAl(bant(k), S.b[k], 1); return v === 3 ? `Bu vidayı yarım tur gevşettin, öyle kalsın. ${s}` : v > 1 ? `Vida sıkılı. ${s}` : 'Vida elle takılı. Alyanla sıkılacak.'; } if (t === 'm36t') return S.b[k].v.at(-1) === 'siki' ? `Kenar vidası sıkılı, iki bandı bağlıyor. ${s}` : `Kenar vidası elle takılı, hepsi birlikte sıkılacak. ${s}`;
  return { braket: S.brk ? `Braketi yokladın, sağlam. ${s}` : null, robot: 'Robot tekerleklerinin üstünde, akü fişi ayrı. Yerinde kalsın.', tepsi: `Tepside vidalar ve alyanlar var. ${s}` }[n] || null;
}
/** Gideceği yer kalmamış nesnenin sözü, bandın durumuna göre (anahtar: adın sayısız başı) */
export const bos = (S) => { const b = simdiki(S), x = S.b[b.k], yer = takili(b, x) || (b === OS && S.son); return {
  m: yer ? `Bu vidanın gideceği delik kalmadı. ${simdi(S)}` : 'Vida bandın üstünden girer. Önce bandı yerine it.', alyan: osv(S) > 1 && !BANTLAR.some((q) => S.b[q.k].v.includes('elle')) ? `Vida sıkıldı, alyanla işin bitti. ${simdi(S)}` : 'Alyanla sıkılacak vida daha yok. Önce sıradaki işi bitir.', takoz: 'Bandın altındaki takoz yerinde. Orada kalsın.', kabuk: 'Bandın sırası gelmedi. Önce sıradaki işi bitir.', aday: 'Bu bant taşınmaz, yalnız seçilir. Aradığın o ise tıkla.',
}; };
export const tiklanir = () => false;
/** Kayıttan gelen durum olabilir mi */
export function gecerli(S) {
  const u = ilk(); if (!S || typeof S !== 'object' || Object.keys(u).some((k) => typeof S[k] !== typeof u[k]) || !S.b || !BANTLAR.every((b) => bantGecerli(b, S.b[b.k])) || !Number.isInteger(S.yon) || S.yon < 0 || S.yon >= DURUS) return false; const o = osv(S), ns = S.b.ns, kn = dudakNo(NS).map((no) => vidaAl(NS, ns, no));
  return !((S.som && !S.brk) || (S.b.os.yer && !hazir(S)) || (S.gor && !o) || (S.son && o < 2) || (S.b.ol.sec && !S.son) || (ns.sec && !bitenBant(OL, S)) || o > 3 || vidaAl(OL, S.b.ol, 1) > 2 || vidaAl(NS, ns, 1) > 2 || (o === 3 && kn.some((q) => !q)) || (kn.some((q) => q > 1) && o < 3) || ns.tc !== S.b.os.tc || S.b.ol.tc || (!yonIsi(S) && S.yon));
}
/** Eski kaydı bugünkü biçime taşır. 1. sürümde yalnız ilk bant vardı ve durumu sayıydı (0 masada, 1 yerinde, 2 vida elle, 3 sıkı); 2. sürümde sonradan eklenen bantlar baştan başlar. Çeviremezse null */
export function tasi(S) {
  if (!S || typeof S !== 'object' || !S.b || S.b.os === undefined) return null; const b = Object.fromEntries(BANTLAR.map((q) => [q.k, bantIlk(q)])), e = S.b.os; if (typeof e === 'number') { if (!Number.isInteger(e) || e < 0 || e > 3) return null; b.os = { ...b.os, yer: e ? 1 : 0, v: [VIDA[Math.max(0, e - 1)]] }; return { ...S, b }; }
  return { ...S, b: { ...b, ...S.b } };
}
export const TANIM = { SURUM, ASAMALAR, ilk, ISLER, SOKME, yanlis, gecerli, takili: () => true };
export class Montaj extends Makine {
  constructor(V, S = ilk()) { super(TANIM, V, S); }
  cevir(yon) { const n = yonIsi(this.S) ? DURUS : 1; this.S.yon = (((this.S.yon + yon) % n) + n) % n; this.dinle?.(); return this.S.yon; }
  /** İlk kenar vidası üç delikten hangisine götürülürse oraya takılır: iş aynı, yeri kullanıcının seçtiği */
  bul(n, h, S = this.S) {
    const b = simdiki(S), [t, k, no] = (h || '').split(':'), is = t === 'dl' && k === b.k && n === b.kisa.nesne && dudakNo(b).includes(+no) && this.isAl('kv:' + k); return is && !is.bitti(S) ? { ...is, hedef: h, yap: (S2) => { S2.b[k].v[vidali(b).findIndex((d) => d.no === +no)] = 'elle'; } } : super.bul(n, h, S);
  }
  /** Eski sürümün kaydı silinmez, taşınır: takılmış ilk bant takılı kalır */
  yukle(o) {
    if (!o || ![1, SURUM].includes(o.surum)) return false; const c = (m) => { try { const q = tasi(JSON.parse(m)); return q && gecerli(q) ? JSON.stringify(q) : null; } catch { return null; } }; return super.yukle({ ...o, surum: SURUM, S: tasi(o.S), gecmis: (o.gecmis || []).map(c).filter(Boolean), bas: Object.fromEntries(Object.entries(o.bas || {}).map(([a, m]) => [a, c(m)]).filter(([, m]) => m)) });
  }
}

// ------------------------------------------------------------------ sözler
const ver = (x, S, V, is) => (typeof x === 'function' ? x(S, V, is) : x), al = (is) => METIN[is.id];
export const talimat = (is, S, V) => ver(al(is)?.t, S, V, is), neden = (is, S, V) => ver(al(is)?.n, S, V, is), uyari = (is, S, V) => ver(al(is)?.u, S, V, is) || '', oldu = (is, S, V) => ver(al(is)?.o, S, V, is);
export const nedenSigmaz = () => '';
const SIMDI = { brk: 'braketi yokla', som: 'somunu vidayla dene', dis: 'bandın dış yüzüne bak, somunları say', ic: 'iç yüzüne bak', tak: 'bandın altındaki takozu koy', 'it:os': 'bandı yerine it', 'vida:os': '1 numaranın vidasını tak', gor: 'ekranda takozu çekip gör', 'sik:os': 'vidayı 2 mm alyanla sık', son: 'bandı hafifçe çekip dene', 'sec:ol': 'masadan etek orta solu seç', 'it:ol': 'etek orta solu yerine it', 'vida:ol': 'orta solun 1 numarasına M3×14 tak', 'sik:ol': 'orta solun vidasını 2 mm alyanla sık', 'sec:ns': 'masadan etek ön sağı seç', 'it:ns': 'etek ön sağı saydam yerine getir', 'it:ns:2': 'bandı son 10 mm geriye bastır', 'vida:ns': 'ön sağın 1 numarasına M3×14 tak', 'kv:ns': 'kenardaki deliklerden birine M3×6 tak', 'kv:ns:kalan': 'kalan iki M3×6’yı elle tak', 'gev:os': 'orta sağın 1 numarasını yarım tur gevşet', 'ks:ns': 'üç kenar vidasını 2 mm alyanla sık', 'sik:ns': 'ön sağın 1 numarasını 2 mm alyanla sık', 'tc:ns': 'orta sağın altındaki takozu çek' };
const simdi = (S) => { const x = ISLER.find((y) => !y.bitti(S)); return x ? `Şimdi ${SIMDI[x.id]}.` : 'Hazır olan bantların işi bitti.'; };
export function yerAdi(is) { return ['', SIMDI[is.id] || '']; }
export const sirasiz = sirasizSoz(yerAdi, oldu);
/** Köşedeki yakın görüntünün yazıları: [ne görünüyor, şu anki hâl]. Bandın kesiti (kalın yer) ve itişte deliğin somuna göre yeri */
export const KOSE = { ic: () => ['Kesit:', `duvar ${OS.duvar} mm, kalın yer ${OS.kalin} mm.`], it: (b, k, denk) => [`${b.renkAd}: bandın deliği. Gri: somun.`, denk ? 'Denk geldi.' : k < 0.8 ? 'Bant geliyor.' : 'Yaklaştı.'] };
export const SAG = 'Sağ: robota önden bakınca sağ.';
export const TERIM = { 'etek braketi': 'Raydan yana uzanan L biçimli metal kol. Etek bandı buna bağlanır.', 'perçin somun': 'Sacın deliğine ezilerek tutturulan metal dişli burç.', kabartma: 'Yüzeyden dışarı taşan küçük kalın yer. Buradaki altısının içinde pirinç somun var.', bant: 'Robotun dışını saran kabuğun bir parçası.', 'pirinç somun': 'Baskı parçaya sıcakken gömülen küçük dişli burç.', takoz: 'Bir şeyi yerinde ya da yüksekte tutan tahta parça.', alyan: 'Altı köşeli, L biçimli anahtar.', ray: 'Robotun tabanındaki alüminyum profil.' };
export const TERIM_BICIM = { 'etek braketi': 'etek braketi', bant: 'ban[td]', 'pirinç somun': 'pirinç somun', 'perçin somun': 'perçin somun' };
export const PAR = {
  braket: ['Etek braketi, orta sağ', 'Ucundaki yuvarlak parça perçin somun.'], m314: ['M3×14 vida', 'Bandı brakete bağlar.'], 'm314t:os': ['M3×14 vida', 'Bir numaralı delikte.'], 'm314t:ol': ['M3×14 vida', 'Bir numaralı delikte.'], 'm314t:ns': ['M3×14 vida', 'Bir numaralı delikte.'], 'm36t:ns': ['M3×6 vida', 'Ön sağı orta sağa bağlar.'], m36: ['M3×6 vida', 'Komşu bantları birbirine bağlar.'], 'kabuk:os': ['Etek orta sağ', 'Plastik baskı, 3 mm duvar.'], 'kabukt:os': ['Etek orta sağ', 'Yerinde.'], 'kabuk:ol': ['Etek orta sol', 'Orta sağın aynısı.'], 'kabukt:ol': ['Etek orta sol', 'Yerinde.'], 'kabuk:ns': ['Etek ön sağ', 'Önü ve sağ yanı sarar.'], 'kabukt:ns': ['Etek ön sağ', 'Yerinde.'], 'aday:ol': ['Etek bandı', 'Hangisi olduğunu biçiminden bul.'], 'aday:ns': ['Etek bandı', 'Hangisi olduğunu biçiminden bul.'], 'aday:nl': ['Etek bandı', 'Hangisi olduğunu biçiminden bul.'], takoz: ['Bandın altındaki takoz', 'Tahta ve karton, bandı altından tutar.'], takozt: ['Orta sağın altındaki takoz', 'Yerinde.'], 'takozt:ol': ['Orta solun altındaki takoz', 'Yerinde.'], 'takozt:ns': ['Ön sağın altındaki takoz', 'Yerinde.'], alyan2: ['2 mm alyan', 'M3 bombe başlı vidalar için.'], alyan25: ['2,5 mm alyan', 'M3 silindir başlı vidalar için.'], alyan3: ['3 mm alyan', 'M4 cıvatalar için.'], tepsi: ['Tepsi', 'Vidalar ve alyanlar burada.'], robot: ['Robot', 'Tekerleklerinin üstünde. Akü fişi ayrı.'],
};
export const adi = (id) => PAR[id] || ['Parça', 'Bu işte kullanılmıyor.'];
export const cumleAdi = (id) => { const s = adi(id)[0]; return /^[A-ZÇĞİÖŞÜ][\d-]|^\d/.test(s) ? s : s.charAt(0).toLocaleLowerCase('tr') + s.slice(1); };
export const buyuk = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
export const bitis = () => ({
  baslik: 'Üç etek bandı yerinde', giris: 'Etek orta sağ, orta sol ve ön sağ takılı. Eteğin öbür beş bandı bu sayfada daha hazır değil; sırada ön dolgu var.', sira: ['Şarj kablosu çıkık, ana anahtar kapalı, akü fişi ayrı', 'Üç etek braketi de oynamıyor, uçlarındaki perçin somunlar dönmüyor', 'Orta bantlarda altışar, ön sağda iki pirinç somun var, yuvalarında çatlak yok', 'Bantların altında 33 ya da 34 mm tahta, üstü kartonla doldurulmuş (öneri)', 'Orta bantlar kendi yanından düz girdi: delikli düz yüzü dışarıda, kabartmaları içeride, kanatlı kenarı üstte', 'Ön sağ önden geldi, son 10 mm’de braket yanı hafif açılarak bastırıldı (öneri)', 'Önce hepsi elle: braket deliğinde (ekrandaki 1 numara) M3×14, kenarda üç M3×6', 'Orta sağın braket vidası yarım tur gevşek, sonra kenar vidaları, en son ön sağın braket vidası sıkıldı (2 mm alyan)', 'Orta sağın ve ön sağın takozları çekildi, orta solunki yerinde'],
  uyari: 'Kolay yapılan yanlış: vidaları karıştırmak. M3×6 ile M3×14’ün başları aynıdır, braket deliğine yalnız uzunu yeter, kenar deliğine yalnız kısası girer.', yatis: 'Etek orta solun altındaki takozu çekme: bandı tek vida tutuyor. Etek orta sağın braket vidası da şimdilik yarım tur gevşek, arka sağ köşe gelince sıkılacak.', fark: 'Etek orta sol ile orta sağ aynı parçadır, aynı dosyadan iki tane basılır. Ön sağ ile ön sol ise ayrı parçalardır: ince dil ve iki pirinç somun yalnız ön sağda.',
  olc: ['Bu bantlar daha basılmadı, bu yollar gerçek parçayla denenmedi. Önce vidasız yerine tutup dene.', 'Etek ön kuponunu (K55) gerçek bantlardan önce bas: kenar esneyerek geçiyor mu, çatlıyor mu, orada gör.', 'Perçin somunun ölçüsü tahmin: gelince braketin deliğine ve M3 vidaya uyuyor mu, bak.', 'Ne kadar sıkılacağı belli değil. Başı oturup dayanınca dur, plastik ezilmesin.', 'Öneri, denenmedi: komşu bant gelince orta bandın braket vidasını yarım tur gevşet. Bütün etekte sıra: hepsi gevşek, sonra kenar vidaları, en son braket vidası.', `Bandın alt kenarı yerden ${TAKOZ.h} mm yukarıda mı, cetvelle ölç. Tutmuyorsa takozun üstündeki kartonu değiştir.`, 'Pirinç somunların her birine M3×6 vidayı elle birkaç tur çevirip dene.'],
  sonra: 'Sırada ön dolgu şeridi var, sonra etek ön sol ve arka bantlar. Onlar bu sayfada daha hazır değil.',
});
/** Kaldığı yer sorusu: takılı bant sayısı kadar iş bitmiş olabilir, bölüm bitmiş değildir */
export const bitmisSoz = (S) => `${bantSayisi(S)} bant yerinde. Öbür bantlar bu sayfada daha hazır değil.`;
export { sayi, nesneOf, hesap as HESAP, DENEME, durusSoz };
