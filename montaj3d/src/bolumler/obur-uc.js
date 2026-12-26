// 4. bölüm: öbür üç tahrik (kayıttaki B2a, B2b, B2; arka sağ 3. bölümde takıldı). Durum + işler + sözler; 3B bilmez. Yerler: obur-uc-olcu.js, gerçek ürün: referans/tahrik-diger.md.
// Ön sağ ayrıntılı, arka sol ayna tuzaklarıyla, ön sol hızlı. Yön ve yer seçimi hiçbir köşede hızlandırılmaz.
import { Makine, sayi, nesneOf } from '../makine.js';
import { birlestir, once, gerek, yerlestir, sikma, sirasizSoz } from './kaliplar.js';
import { MOTOR } from '../duzeltme.js';
import { KOSE, SIRALI, TEK, TAKOZ, M3UZUN, hesap, yuvaYani } from './obur-uc-olcu.js';

export const SURUM = 1;
export const ASAMALAR = ['Omniyi tanı', 'Göbek parçası', 'Ön sağ', 'Çevir', 'Arka sol', 'Ön sol', 'Kontrol'];
/** Köşenin ana zinciri: n, kaç adım bitti. Kablo (etiket, tel) motordan sonra her an yapılabilir */
export const ZINCIR = ['braket', 'm4', 'm4sik', 'motor', 'm3', 'm3sik', 'kaplin', 'set', 'teker', 'tc', 'tcsik'], TAM = ZINCIR.length;
const bosKose = () => ({ n: 0, etiket: false, tel: false });
/** Yön isteyen işler ve başta durdukları yön (0 doğru). Sol köşelerde parça sağdaki gibi durarak başlar: ayna tuzağı */
export const YONLU = { 'omni-bir': 1, 'omni-iki': 1, 'braket:os': 0, 'motor:os': 0, 'braket:al': 2, 'motor:al': 2, 'braket:ol': 2, 'motor:ol': 2 };
export const ilk = () => ({ tanis: false, gob: 'yok', iki: false, yon: YONLU['omni-bir'], k: { os: bosKose(), al: bosKose(), ol: bosKose() }, yuz: false, cek: false, ayakta: false, yana: false });
export const koseTam = (S, k) => S.k[k].n === TAM && S.k[k].etiket && S.k[k].tel, hazirMi = (S) => S.gob === 'siki' && S.iki;
/** Üstünde çalışılan köşe. Sağ bitip robot dönmeden sol köşe yok */
export const aktif = (S) => (!S.yuz ? (koseTam(S, 'os') ? null : 'os') : ['al', 'ol'].find((k) => !koseTam(S, k)) || null);
const yonSira = Object.keys(YONLU), bittiMi = { 'omni-bir': (S) => S.gob !== 'yok', 'omni-iki': (S) => S.iki }, yonBitti = (S, id) => { const [a, k] = id.split(':'); return bittiMi[id] ? bittiMi[id](S) : S.k[k].n > ZINCIR.indexOf(a); };
/** Sıradaki yön işi: S.yon hep onun yönüdür */
export const yonIsi = (S) => yonSira.find((id) => !yonBitti(S, id)) || null;
const yonAc = (S) => { const y = yonIsi(S); S.yon = y ? YONLU[y] : 0; };
const HV = { yer: 4.2, gerek: 18, dis: 3 }, AD = (k) => KOSE[k].ad, BUY = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1), UST = (k) => KOSE[k].ad.toLocaleUpperCase('tr'), E3 = 'Çevirmek için R ya da Çevir düğmesi.';
const TEKER_AD = { os: 'omni', al: 'lastik', ol: 'omni' };
// ------------------------------------------------------------------ yön sözleri (ortak engel)
export const YON_SOZ = {
  omni: () => 'Tekerin kendi cıvatası pirinç somunun üstüne geldi, teker tam oturmuyor. Çevir.',
  braket: (y) => (y === 2 ? 'Delikler denk, ama dik yüz içeri bakıyor: mil robotun içine çıkardı. Yarım tur çevir: iki basış.' : 'Braket yan duruyor, delikler denk gelmiyor. Çevir.'),
  motor: (y, k) => (y !== 2 ? 'Motor yan duruyor, vida delikleri denk gelmiyor. Çevir.' : KOSE[k].s < 0 ? 'Bu, sağdaki motorun duruşu. Solda dört delik böyle denk gelmiyor. Yarım tur çevir: iki basış.' : 'Mil plakanın yanında kaldı, dört delik denk gelmiyor. Yarım tur çevir: iki basış.'),
};
const yonluMu = (id) => (S) => { if (yonIsi(S) !== id || !S.yon) return null; const [a, k] = id.split(':'); return { tur: 'yon', soz: YON_SOZ[a.split('-')[0]](S.yon, k), coz: [] }; };
// ------------------------------------------------------------------ köşe kapıları
const HAZIRLIK = ['tanis', 'omni-bir', 'uzun:0', 'uzun:1', 'uzunsik', 'omni-iki'], isleri = (k) => ISLER.filter((x) => x.id.endsWith(':' + k)).map((x) => x.id);
const hazirKapi = gerek(hazirMi, 'Önce iki omniyi hazırla. Teker sırası gelince köşe yarım beklemesin.', ...HAZIRLIK);
const kapi = { os: hazirKapi, al: gerek((S) => S.yuz, 'Sol yan altta kaldı. Önce robotu öbür yanına yatır.', 'cevir'), ol: once(gerek((S) => S.yuz, 'Sol yan altta kaldı. Önce robotu öbür yanına yatır.', 'cevir'), (S) => (koseTam(S, 'al') ? null : { tur: 'sira', soz: 'Önce arka sol bitsin, sonra ön sol.', coz: isleri('al') })) };
const EKSIK = {
  braket: 'Braket yerinde değil. Önce onu plakaya yasla.', m4: 'Önce braketin iki cıvatası elle takılsın.', m4sik: `Braketin cıvataları daha sıkılmadı. Motor takılınca başların üstünde ${sayi(HV.yer)} mm kalır, alyan ${sayi(HV.gerek)} mm ister.`,
  motor: 'Motor brakette değil.', m3: 'Önce motorun dört cıvatası da elle takılsın.', m3sik: 'Motorun cıvataları daha sıkılmadı. Teker takılınca alyanın kısa ucu onlara sığmaz.', kaplin: 'Kaplin daha milde değil.', set: 'Set vidası sıkılmadı: kaplin milin üstünde döner. Teker takılınca vidanın üstü kapanır.', teker: 'Teker daha yerinde değil.', tc: 'Önce tekerin cıvatasını elle tak.',
};
/** Zincirde n adım bitmiş olmalı */
const zincir = (k, n) => once(kapi[k], (S) => (S.k[k].n >= n ? null : { tur: 'sira', soz: EKSIK[ZINCIR[S.k[k].n]], coz: isleri(k).filter((id) => !/^(etiket|tel):/.test(id)) }));
const ilerle = (k, n) => (S) => { S.k[k].n = n; yonAc(S); }, gecti = (k, n) => (S) => S.k[k].n >= n;
const cevirme = (o) => { const { id, asama, nesne, hedef, tip, tur, sayac, bitti, yap, engel, hizli, ...m } = o; return { isler: [{ id, asama, nesne, hedef, el: 'cevir', tip, tur, sayac, bitti, yap, engel, hizli }], metin: { [id]: m } }; };
const cekme = ({ id, asama, nesne, bitti, yap, engel, ...m }) => ({ isler: [{ id, asama, nesne, hedef: 'cek', el: 'cek', bitti, yap, engel }], metin: { [id]: m } });

/** Bir köşenin işleri. hiz: ön sol; elle takılanlar sıkılmış da olur */
function kose(k, asama, hiz) {
  const ad = AD(k), sol = KOSE[k].s < 0, j = (a) => `${a}:${k}`, on = KOSE[k].z > 0, tk = TEKER_AD[k];
  const kab = gerek((S) => S.k[k].n > ZINCIR.indexOf('motor'), 'Bu köşenin motoru daha yerinde değil, kablosu da yok.', ...ZINCIR.slice(0, 4).map(j));
  return birlestir(
    yerlestir({ id: j('braket'), asama, nesne: 'braket', hedef: 'br:' + k, bitti: gecti(k, 1), yap: ilerle(k, 1), engel: once(zincir(k, 0), yonluMu(j('braket'))),
      t: sol ? (hiz ? 'Ön sol: braketi köşeye yasla. Duruşuna sen karar ver.' : 'Arka sol: braketi köşeye yasla. Dik yüzün hangi yana bakacağına sen karar ver.') : 'Ön sağ: braketi köşeye yasla. İki delik üst üste, dik yüz robotun dışında.', u: sol ? E3 : 'Arka sağdakiyle aynı duruş. Robot yattığı için dışarısı şimdi yukarıda.',
      n: 'Dört braket de aynı parça. Dik yüz hep robotun dışına bakar, çünkü mil oradan tekere çıkar. Yön yanlışken de iki delik denk gelir, onun için deliğe değil yüze bak.', o: 'Dik yüz dışarıda, delikler üst üste. Braketi öbür elin tutuyor.' }),
    cevirme({ id: j('m4'), asama, nesne: 'm4', hedef: 'bd:' + k, tip: 'toplu', tur: 2, sayac: 2, bitti: gecti(k, hiz ? 3 : 2), yap: ilerle(k, hiz ? 3 : 2), engel: zincir(k, 1),
      t: hiz ? 'Braketin iki M4×16’sını tak: birini götür, daire çiz.' : 'İki M4×16’yı bize bakan yüzden tak: birini götür, daire çiz. Öbür elin arkadan somunu tutuyor.', u: hiz ? 'Sıkma da kendi tamamlanır. Gerçekte: motordan önce, 3 mm alyanla.' : 'Pul başın altında. Şimdilik elle.',
      n: 'Naylonlu somun elle yalnız halkasına kadar gider, kalanı aletle döner. Halka, titreşimde gevşemeyi önler.', o: hiz ? 'İkisi de takıldı ve sıkıldı.' : 'İkisi de elle tutuyor.' }),
    hiz ? {} : sikma({ id: j('m4sik'), asama, alyan: 'alyan3', hedef: 'bs:' + k, sayac: 2, bitti: gecti(k, 3), yap: ilerle(k, 3), engel: zincir(k, 2), t: '3 mm alyanla iki cıvatayı da sık. 7 mm anahtar arkadaki somunu tutuyor.', u: 'Motoru takmadan önce, sonra alyan girmez.', n: `Motor takılınca başın üstünde ${sayi(HV.yer)} mm kalır, alyan ${sayi(HV.gerek)} mm ister. Anahtar somunu tutmazsa somun cıvatayla birlikte döner.`, o: 'Braket sıkı.' }),
    yerlestir({ id: j('motor'), asama, nesne: 'motor', hedef: 'mt:' + k, bitti: gecti(k, 4), yap: ilerle(k, 4), engel: once(zincir(k, 3), yonluMu(j('motor'))),
      t: sol ? (hiz ? 'Motoru alttan brakete getir, mil büyük delikten çıksın. Duruşuna sen karar ver.' : 'Motoru alttan brakete getir, mil büyük delikten çıksın. Dört vida deliği denk gelene dek çevir.') : 'Motoru alttan brakete getir: mil büyük delikten çıksın, kablo yuvası öne baksın.', u: sol ? E3 : 'Motor aşağı düşmek ister, bir elin alttan tutsun.',
      n: `Mil gövdenin ortasında değil, ${sayi(MOTOR.kacik)} mm kaçık: motor yalnız bir duruşta oturur. Solda da aynı motor var: yarım tur dönmüş durur, kablo yuvası ${yuvaYani('al')}ya bakar. Seninkinde yuva başka yandaysa zorlama: duruşu delikler belirler.`, o: `Dört delik denk, kablo yuvası ${yuvaYani(k) === 'ön' ? 'öne' : 'arkaya'} bakıyor. Gerçekte öbür elin tutsun, yoksa düşer.` }),
    cevirme({ id: j('m3'), asama, nesne: 'm3', hedef: 'mh:' + k, tip: 'toplu', tur: 2.2, sayac: 4, bitti: gecti(k, hiz ? 6 : 5), yap: ilerle(k, hiz ? 6 : 5), engel: zincir(k, 4),
      t: hiz ? 'Motorun dört M3×5’ini tak: birini götür, daire çiz.' : 'Dört M3×5’i puluyla elle tak: birini götür, daire çiz.', u: hiz ? 'Sıkma da kendi tamamlanır. Gerçekte: çapraz, 2,5 mm alyanla.' : 'Hiçbirini sıkma. M3×6 da olmaz: dibe vurur, sacı sıkmaz.', n: 'Dördü de önce elle birkaç diş girer. Biri hemen sıkılırsa motor kayar, öbür delikler kaçar.', o: hiz ? 'Dördü de takıldı ve sıkıldı. Motoru bırakabilirsin.' : 'Dördü de tutuyor. Motoru bırakabilirsin.' }),
    hiz ? {} : sikma({ id: j('m3sik'), asama, alyan: 'alyan25', hedef: 'ms:' + k, sayac: 4, bitti: gecti(k, 6), yap: ilerle(k, 6), engel: zincir(k, 5), t: '2,5 mm alyanla dördünü çapraz sık.', u: `Dayanınca dur: diş yalnız ${HV.dis} mm, zorlarsan sıyrılır.`, n: 'Çapraz sıkınca motor brakete düz oturur. Şimdi sık: teker takılınca alyanın kısa ucu bunlara sığmaz.', o: 'Motor sıkı.' }),
    yerlestir({ id: j('kaplin'), asama, nesne: 'kaplin', hedef: 'mil:' + k, bitti: gecti(k, hiz ? 8 : 7), yap: ilerle(k, hiz ? 8 : 7), engel: zincir(k, 6), t: 'Kaplini mile geçir, set vidası milin düz yüzüne baksın.', u: hiz ? 'Set vidası kendi sıkılır. Gerçekte: tekerden önce, 2 mm alyanla.' : 'Gerçekte önce set vidasını biraz geri çevir. Kapline vurma, motorun dişlileri bozulur.', n: 'Set vidası düz yüze basarsa kaplin milde dönmez. Yuvarlak yüze basarsa yük binince kayar ve mili çizer.', o: hiz ? 'Kaplin yerinde, set vidası düz yüzde sıkı.' : 'Mil dibe dayandı, set vidası düz yüzün karşısında.' }),
    hiz ? {} : sikma({ id: j('set'), asama, alyan: 'alyan2', hedef: 'set:' + k, bitti: gecti(k, 8), yap: ilerle(k, 8), engel: zincir(k, 7), t: '2 mm alyanla set vidasını sık.', u: 'Küçük vida: dayanınca dur.', n: 'Teker takılınca bu vidanın üstü kapanır, onun için şimdi. Ölçüsü listede yok, başka alyan isteyebilir: parça gelince bak.', o: 'Kaplin mile kilitlendi.' }),
    yerlestir({ id: j('teker'), asama, nesne: tk, hedef: 'uc:' + k, bitti: gecti(k, 9), yap: ilerle(k, 9), engel: zincir(k, 8),
      t: on ? `${hiz ? 'Kalan' : 'Ön köşe:'} omniyi kaplinin üstüne getir. Altıgenler denk gelince iner.` : 'Arka köşe: lastiği kaplinin üstüne getir. Altıgenler denk gelince iner.', u: on ? 'Göbek parçası motora baksın, cıvata başları dışa.' : 'Omni değil: arkada lastik durur.',
      n: on ? 'Robot dönerken ön uç yana kayar. Omninin makaraları yana döner, sürtünmez. Önde lastik olsaydı robot dönerken yerde sürüklenirdi.' : 'Arka iki lastik robotu iter ve yerinde tutar. Arkaya omni takarsan robot eğimde yana kayar.', o: on ? 'Omni altıgene oturdu.' : 'Lastik altıgene oturdu.' }),
    cevirme({ id: j('tc'), asama, nesne: 'm4', hedef: 'td:' + k, tip: 'vida', tur: 2, bitti: gecti(k, hiz ? TAM : 10), yap: ilerle(k, hiz ? TAM : 10), engel: zincir(k, 9), t: 'M4×16’yı puluyla tekerin ortasına götür, elle çevir.', u: hiz ? 'Sıkma da kendi tamamlanır. Gerçekte: öbür elinle tekeri tut.' : '', n: 'Cıvata kaplinin ucundaki dişe girer ve tekeri kapline bastırır.', o: hiz ? 'Teker sıkı.' : 'Diş tuttu.' }),
    hiz ? {} : sikma({ id: j('tcsik'), asama, alyan: 'alyan3', hedef: 'ts:' + k, tur: 1.2, bitti: gecti(k, TAM), yap: ilerle(k, TAM), engel: zincir(k, 10), t: on ? '3 mm alyanın kısa ucuyla sık. Öbür elin tekeri tutuyor.' : '3 mm alyanın bu kez uzun ucuyla sık. Öbür elin tekeri tutuyor.', n: on ? 'Omnide cıvata yüzeye yakın, kısa uç yeter. Tekeri tutmazsan cıvatayla birlikte döner.' : 'Lastikte cıvata jantın dibinde: kısa ucu sokarsan uzun kol janta çarpar.', o: 'Teker sıkı.' }),
    yerlestir({ id: j('etiket'), asama, nesne: 'etk:' + k, hedef: 'tu:' + k, bitti: (S) => S.k[k].etiket, yap: (S) => { S.k[k].etiket = true; if (hiz) S.k[k].tel = true; }, engel: once(kapi[k], kab), t: `Motorun kablosuna “${UST(k)}” etiketini tak.`, u: hiz ? 'Kablo delikten kendi geçer.' : '', n: 'Dört motorun kablosu aynı renkte. Etiketsiz kalırsa hangisinin hangi teker olduğu sonradan anlaşılmaz.', o: hiz ? 'Etiket takıldı, kablo içeride.' : 'Etiket takıldı.' }),
    hiz ? {} : cekme({ id: j('tel'), asama, nesne: 'tel', bitti: (S) => S.k[k].tel, yap: (S) => { S.k[k].tel = true; }, engel: once(kapi[k], kab, gerek((S) => S.k[k].etiket, 'Önce ucuna etiketini tak. İçeri girince uca ulaşmak zor.', j('etiket'))),
      t: on ? 'Kabloyu motorun yanındaki büyük delikten robotun içine geçir: ucunu ok yönünde çek.' : 'Kabloyu plakanın yan kenarından robotun içine al: ucunu ok yönünde çek.', u: on ? '' : 'Plakanın kenarı keskin: kabloyu sürterek çekme.',
      n: on ? 'Aşağıda kalan kablo tekere dolanır. Bu 16 mm’lik delik ön motorların kablosu için.' : 'Arkadaki kablo deliği uzakta, motorun kısa kablosu yetişmez. Kablo işinde uzatılıp o delikten geçecek. Aşağıda kalırsa tekere dolanır.', o: 'Kablo içeride, tekerden uzakta.' }),
  );
}
const K = birlestir(
  { isler: [{ id: 'tanis', asama: 0, nesne: 'omni', el: 'incele', bak: 'makara', bitti: (S) => S.tanis, yap: (S) => { S.tanis = true; } }], metin: { tanis: { t: 'Bu teker omni. Tut ve çevir, makaraların dizildiği kenarı kendine getir.', n: 'Öndeki iki teker lastik değil omni. Kenarındaki küçük makaralar yana döner: teker ileri giderken yuvarlanır, yana da kayabilir.', o: 'Makaralar yana dönüyor. Robot dönerken ön uç bunların üstünde kayacak.' } } },
  yerlestir({ id: 'omni-bir', asama: 1, nesne: 'omni', hedef: 'gb', bitti: (S) => S.gob !== 'yok', yap: (S) => { S.gob = 'otur'; yonAc(S); }, engel: once(gerek((S) => S.tanis, 'Önce tekeri eline alıp bir bak.', 'tanis'), yonluMu('omni-bir')), t: 'Omniyi turuncu göbek parçasının üstüne indir. Tekerin kendi üç cıvatası, parçadaki üç boş cebe gelsin.', u: E3,
    n: 'Omninin ortası düz delik, kaplin ona geçmez. Bu parça arada durur: içi altıgen, dışı tekerin deliğine oturur. Hangi üç delikte cıvata olduğu tekere göre değişir: parça gelince bak.', o: 'Teker düz oturdu. Pirinç somunlar boş deliklerin altında.' }),
  cevirme({ id: 'uzun:0', asama: 1, nesne: 'm335', hedef: 'gv:0', tip: 'vida', tur: 2.5, bitti: (S) => !['yok', 'otur'].includes(S.gob), yap: (S) => { S.gob = 'bir'; }, engel: gerek((S) => S.gob !== 'yok', 'Cıvatanın gireceği teker daha göbek parçasının üstünde değil.', 'omni-bir'), t: `Uzun M3×${M3UZUN.boy}’i puluyla tekerin boş deliğine götür, elle çevir.`, u: 'Bu cıvata alışveriş listesinde yok: almayı unutma.', n: `Cıvata tekerin içinden geçer, alttaki pirinç somunu boydan boya geçer. Bu bir hesap: teker gelince kalınlığını ölç, boyu ona göre al.`, o: 'Tuttu. İkisi kaldı.' }),
  cevirme({ id: 'uzun:1', asama: 1, nesne: 'm335', hedef: 'gv:kalan', tip: 'toplu', tur: 2, sayac: 2, bitti: (S) => ['elle', 'siki'].includes(S.gob), yap: (S) => { S.gob = 'elle'; }, engel: gerek((S) => !['yok', 'otur'].includes(S.gob), 'Önce ilkini kendin tak.', 'uzun:0', 'omni-bir'), t: 'Kalan iki M3×35’i de elle tak: birini götür, daire çiz.', n: 'Üçü de gevşekken teker parçanın üstünde ortalanır.', o: 'Üçü de tutuyor.' }),
  sikma({ id: 'uzunsik', asama: 1, alyan: 'alyan25', hedef: 'gs', sayac: 3, bitti: (S) => S.gob === 'siki', yap: (S) => { S.gob = 'siki'; }, engel: gerek((S) => ['elle', 'siki'].includes(S.gob), 'Önce üç cıvata da elle takılsın.', 'uzun:1', 'uzun:0', 'omni-bir'), t: '2,5 mm alyanla üç cıvatayı sırayla sık.', u: 'Dayanınca dur: pirinç somun plastiğin içinde döner, yuvasını bozar.', n: 'Somunlar ısıtılarak plastiğe gömülmüş. Birini sonuna kadar sıkıp öbürüne geçersen teker eğik kalır, ikişer turla dolaş.', o: 'Birinci omni hazır.' }),
  yerlestir({ id: 'omni-iki', asama: 1, nesne: 'omni', hedef: 'gb', bitti: (S) => S.iki, yap: (S) => { S.iki = true; yonAc(S); }, engel: once(gerek((S) => S.gob === 'siki', 'Önce birinci omniyi bitir.', 'uzunsik', 'uzun:1', 'uzun:0', 'omni-bir'), yonluMu('omni-iki')), t: 'İkinci omniyi de öbür göbek parçasına indir. Cepler yine tekerin kendi cıvatalarına gelsin.', u: 'Üç uzun cıvata bu kez kendi takılır.', n: 'İki ön teker de aynı. Yanlış yerleşimde teker, kendi cıvata başlarının üstünde kalır ve eğik durur.', o: 'İki omni de hazır.' }),
  kose('os', 2, false),
  cekme({ id: 'cevir', asama: 3, nesne: 'robot', bitti: (S) => S.yuz, yap: (S) => { S.yuz = true; }, engel: once(hazirKapi, (S) => (koseTam(S, 'os') ? null : { tur: 'sira', soz: 'Ön sağ köşe bitmedi. Robot dönünce o köşe altta kalır.', coz: isleri('os') })), t: 'İki kişi robotu kaldırıp öbür yanına yatırın: sol yanı yukarı gelsin. Ok yönünde çek.', u: 'Gerçekte önce takozları diz: çerçeveye 13, direğe 24,5 cm. Parmağını altında bırakma.', n: '', o: 'Sol yan yukarıda. Dikkat: robotun önü artık öbür uçta.' }),
  kose('al', 4, false), kose('ol', 5, true),
  cekme({ id: 'cek-teker', asama: 6, nesne: 'tekert:ol', bitti: (S) => S.cek, yap: (S) => { S.cek = true; }, engel: (S) => (koseTam(S, 'ol') ? null : { tur: 'sira', soz: 'Önce ön sol köşe bitsin.', coz: [...isleri('al'), ...isleri('ol')] }), t: 'Son tekeri tut ve ok yönünde çek: kaplinden çıkmamalı.', u: 'Gerçekte sonra elinle bir tam tur çevir: sürtmemeli. Öbür tekerlerde de dene.', n: 'Çıkıyorsa ortadaki cıvata dişe girmemiştir ya da set vidası düz yüze basmıyordur.', o: 'Teker oynamıyor: iyi takılmış.' }),
  cekme({ id: 'kaldir', asama: 6, nesne: 'robot', bitti: (S) => S.ayakta, yap: (S) => { S.ayakta = true; }, engel: gerek((S) => S.cek, 'Önce son tekeri bir çekip dene.', 'cek-teker'), t: 'İki kişi robotu çerçevesinden tutup tekerlerinin üstüne kaldırın: ok yönünde çek.', u: 'Takozları robot havadayken üçüncü kişi alsın. Önce alırsan robot tekerlerin üstüne düşer.', n: 'Dört teker de yere değmeli. Biri havadaysa önce zemine bak, sonra o tekerin braketine: eğik sıkılmış olabilir.', o: 'Robot ilk kez kendi tekerlerinin üstünde.' }),
  cekme({ id: 'yana', asama: 6, nesne: 'robot', bitti: (S) => S.yana, yap: (S) => { S.yana = true; }, engel: gerek((S) => S.ayakta, 'Robot daha yatıyor. Önce kaldır.', 'kaldir', 'cek-teker'), t: 'Biri direği tutsun. Sen önünü çerçeveden yana it: ön kaymalı, arka yerinde kalmalı.', u: 'Gerçekte yerde yap. Yüksekten itersen robot devrilir.', n: 'Ön omniler yana kayar, arka lastikler tutunur. Tersi oluyorsa omnilerle lastikler yer değiştirmiştir. Bitince tekerlere takoz koy.', o: 'Ön kaydı, arka durdu. Omniler önde, lastikler arkada.' }),
);
export const ISLER = K.isler, SOKME = K.sokme, METIN = K.metin;

const alyanHedef = (S) => { if (S.gob === 'elle') return ['gs']; const k = aktif(S), n = k && hazirMi(S) ? S.k[k].n : -1, a = { 2: 'bs', 5: 'ms', 7: 'set', 10: 'ts' }[n]; return a ? [`${a}:${k}`] : []; };
/** Bu nesnenin gidebileceği (doğru ya da yanlış) yerler */
export function hedefler(n, S) {
  const k = aktif(S), a = k && hazirMi(S) ? S.k[k] : null, y = (kosul, h) => (a && kosul ? [`${h}:${k}`] : []); if (n.startsWith('alyan')) return alyanHedef(S);
  if (n === 'omni') return !S.tanis ? [] : S.gob === 'yok' || (S.gob === 'siki' && !S.iki) ? ['gb'] : y(a?.n === 8, 'uc'); if (n === 'lastik') return y(a?.n === 8, 'uc'); if (n === 'm335') return S.gob === 'otur' ? ['gv:0'] : S.gob === 'bir' ? ['gv:kalan'] : [];
  if (n === 'braket') return y(a?.n === 0, 'br'); if (n === 'm4') return a?.n === 9 ? [`td:${k}`] : y(a?.n === 1, 'bd'); if (n === 'motor') return y(a?.n === 3, 'mt'); if (n === 'm3') return S.gob === 'otur' ? ['gv:0'] : y(a?.n === 4, 'mh'); if (n === 'kaplin') return y(a?.n === 6, 'mil'); if (n.startsWith('etk:')) return y(a?.n > 3 && !a.etiket, 'tu');
  if (n === 'tel' || n === 'robot' || n.startsWith('tekert')) return ['cek']; return [];
}
export const kisitli = () => false;
/** Hiçbir işe uymayan nesne × hedef: neden olmaz */
export function yanlis(n, h, S) {
  const [a, k] = (h || '').split(':'), AL = { alyan3: '3 mm', alyan25: '2,5 mm', alyan2: '2 mm' };
  if (n.startsWith('alyan')) { if (a === 'gs' || a === 'ms') return n === 'alyan3' ? '3 mm alyan M3 cıvatanın yuvasına girmez. 2,5 mm olanı al.' : '2 mm alyan bu yuvada boşa döner, köşelerini yuvarlar. 2,5 mm olanı al.'; if (a === 'bs' || a === 'ts') return `${AL[n]} alyan M4 cıvatanın yuvasında boşa döner. 3 mm olanı al.`; if (a === 'set') return `${AL[n]} alyan set vidasına girmez. 2 mm olanı al.`; return 'Bu alyanla sıkılacak bir vida yok.'; }
  if (n === 'lastik') return KOSE[k]?.z > 0 ? 'Ön köşelere omni gelir. Lastik burada, robot dönerken yerde sürüklenirdi.' : 'Lastik arka köşeye gelir.'; if (n === 'omni') return a === 'uc' ? 'Arka köşeye lastik gelir. Omni arkada olursa robot eğimde yana kayar.' : 'Omni ön köşelere gelir.';
  if (n.startsWith('etk:')) return KOSE[k] ? `Bu etikette “${UST(n.slice(4))}” yazıyor, burası ${AD(k)}. “${UST(k)}” yazanı al.` : 'Etiket motorun kablosuna takılır.'; if (n === 'm3') return a === 'gv' ? `Bu M3×5, kısa: tekerin içinden geçip somuna varmaz. M3×${M3UZUN.boy} al.` : 'M3×5 motoru brakete bağlar.'; if (n === 'm335') return 'Bu uzun cıvata yalnız omniyi göbek parçasına bağlar.';
  if (n === 'm4') return 'M4×16 braketi plakaya, bir de tekeri kapline bağlar.'; if (n === 'braket') return 'Bu köşenin braketi yerinde.'; if (n === 'motor') return 'Bu köşenin motoru yerinde.'; if (n === 'kaplin') return 'Kaplin milin ucuna geçer.'; if (n === 'robot') return S.ayakta ? 'Robot tekerlerinin üstünde.' : 'Robotu şimdi çevirme, bu yan bitsin.'; if (n === 'tel') return 'Kablo içeride.'; return 'Bunun yeri burası değil.';
}
/** Takılı (ya da sırası olmayan) nesneye dokununca söylenecek söz; null: tutulabilir */
export function takiliSoz(n, S) {
  const [a, k] = n.split(':'), T = { brakett: 'Braket yerinde.', motort: 'Motor yerinde.', kaplint: 'Kaplin milde.', m4t: 'Bu cıvata takılı.', m3t: 'Bu cıvata takılı.', somunt: 'Bu somun cıvatasında.', m335t: S.gob === 'siki' ? 'Bu cıvata sıkılı.' : 'Bu cıvata elle takılı. Onu 2,5 mm alyan sıkar.', etkt: 'Etiket yerinde.', telt: 'Kablo içeride.' }; if (T[a]) return T[a];
  if (a === 'tekert') return koseTam(S, k) ? 'Teker takılı.' : S.k[k]?.n > 9 ? 'Tekerin cıvatası daha sıkılmadı.' : 'Teker kaplinin üstünde, cıvatası yok daha.'; if (n === 'gobek') return S.gob === 'yok' || !S.iki ? 'Göbek parçası tepside bekler, omni onun üstüne iner.' : 'Göbek parçası omninin altında.'; if (n === 'somun') return 'Somunu cıvatayla birlikte öbür elin takıyor.'; if (n === 'anahtar') return '7 mm anahtarı öbür elin tutuyor, sen alyanı al.';
  if (n === 'robot') { if (S.ayakta) return S.yana ? 'Robot tekerlerinin üstünde.' : null; if (!S.yuz) return koseTam(S, 'os') ? null : 'Robot sol yanına yatık. Ön sağ köşe bitmeden çevirme.'; return koseTam(S, 'ol') && S.cek ? null : 'Robot sağ yanına yatık, takozların üstünde.'; } if (n === 'tel') { const q = aktif(S); return q && S.k[q].n > 3 && !S.k[q].tel ? null : 'Bu kablo motorla birlikte gider.'; } return null;
}
export const tiklanir = () => false;
/** Kayıttan gelen durum olabilir mi */
export function gecerli(S) {
  const ayni = (a, b) => (a && typeof a === 'object' ? !!b && typeof b === 'object' && Object.keys(a).every((k) => ayni(a[k], b[k])) : typeof a === typeof b); if (!S || typeof S !== 'object' || !ayni(ilk(), S)) return false;
  if (!['yok', 'otur', 'bir', 'elle', 'siki'].includes(S.gob) || ![0, 1, 2, 3].includes(S.yon) || SIRALI.some((k) => !Number.isInteger(S.k[k].n) || S.k[k].n < 0 || S.k[k].n > TAM)) return false; const bas = (k) => S.k[k].n > 0, y = yonIsi(S);
  return !((S.gob !== 'yok' && !S.tanis) || (S.iki && S.gob !== 'siki') || (bas('os') && !hazirMi(S)) || (S.yuz && !koseTam(S, 'os')) || (bas('al') && !S.yuz) || (bas('ol') && !koseTam(S, 'al')) || SIRALI.some((k) => (S.k[k].etiket && S.k[k].n < 4) || (S.k[k].tel && !S.k[k].etiket)) || [2, 5, 7, 10].includes(S.k.ol.n) || (S.k.ol.etiket !== S.k.ol.tel) || (S.cek && !koseTam(S, 'ol')) || (S.ayakta && !S.cek) || (S.yana && !S.ayakta) || (!y && S.yon) || (y?.startsWith('omni') && S.yon > 1));
}
export const TANIM = { SURUM, ASAMALAR, ilk, ISLER, SOKME, yanlis, gecerli, takili: () => true };
export class Montaj extends Makine {
  constructor(V, S = ilk()) { super(TANIM, V, S); }
  /** Omni göbek parçasında iki duruş (altıda bir tur), braket ve motorda dört */
  cevir(yon) { const y = yonIsi(this.S), n = y?.startsWith('omni') ? 2 : 4; this.S.yon = (((this.S.yon + yon) % n) + n) % n; this.dinle?.(); return this.S.yon; }
}

// ------------------------------------------------------------------ sözler
const ver = (x, S, V, is) => (typeof x === 'function' ? x(S, V, is) : x), al = (is) => METIN[is.id];
METIN.cevir.n = (S, V) => { const H = hesap(V); return `Sağda iki teker takılı ve raydan ${sayi(H.tasma)} mm taşıyor. Ray ${TAKOZ} mm takozun üstünde durunca tekerler havada kalır, robot onların üstüne yatmaz.`; };
export const talimat = (is, S, V) => ver(al(is)?.t, S, V, is), neden = (is, S, V) => ver(al(is)?.n, S, V, is), uyari = (is, S, V) => ver(al(is)?.u, S, V, is) || '', oldu = (is, S, V) => ver(al(is)?.o, S, V, is);
export const nedenSigmaz = () => '';
const YAP = { braket: 'braketi yasla', m4: 'iki M4×16’yı tak', m4sik: 'braketi sık', motor: 'motoru yerleştir', m3: 'motorun cıvatalarını tak', m3sik: 'motoru sık', kaplin: 'kaplini geçir', set: 'set vidasını sık', teker: 'tekeri tak', tc: 'tekerin cıvatasını tak', tcsik: 'tekeri sık', etiket: 'etiketi tak', tel: 'kabloyu içeri al' };
const SIMDI = { tanis: 'omniyi eline al', 'omni-bir': 'omniyi göbek parçasına indir', 'uzun:0': 'ilk uzun cıvatayı tak', 'uzun:1': 'kalan iki uzun cıvatayı tak', uzunsik: 'üç cıvatayı sık', 'omni-iki': 'ikinci omniyi indir', cevir: 'robotu öbür yanına yatır', 'cek-teker': 'son tekeri çekip dene', kaldir: 'robotu kaldır', yana: 'robotun önünü yana it' };
/** İşin yeri: [bu, simdi] (kaliplar.js sirasizSoz) */
export function yerAdi(is) { const [a, k] = is.id.split(':'); return ['', SIMDI[is.id] || (KOSE[k] ? `${AD(k)}da ${YAP[a]}` : '')]; }
export const sirasiz = sirasizSoz(yerAdi, oldu);
export const SAG = 'Sağ: robota önden bakınca sağ.';
export const TERIM = { omni: 'Kenarında yana dönen makaralar olan teker.', 'göbek parçası': '3B baskı ara parça: içi kapline, dışı omniye uyar.', kaplin: 'Motorun miliyle tekeri birleştiren altıgen parça.', 'set vidası': 'Başı olmayan küçük vida. Kaplini milde tutar.', mil: 'Motorun dönen çubuğu.', braket: 'Motoru plakaya bağlayan L biçimli sac.', 'pirinç somun': 'Plastiğe ısıtılarak gömülmüş dişli bilezik.', alyan: 'Altı köşeli, L biçimli anahtar.', takoz: 'Bir parçayı yerinde tutan ya da yukarı kaldıran blok.', jant: 'Lastiğin içindeki sert gövde.', çapraz: 'Bir köşeden karşı köşeye giderek.', 'kablo yuvası': 'Motorun arkasında, kablonun takıldığı beyaz yuva.', 'dik yüz': 'Braketin büyük delikli, plakaya dik duran yüzü.' };
export const TERIM_BICIM = { omni: 'omni', mil: 'mil(?=$|[^a-zçğıöşü’])', takoz: 'takoz', jant: 'jant', kaplin: 'kapli', 'pirinç somun': 'pirinç somun' };
export const PAR = {
  omni: ['Omni teker', '127 mm, kenarında 22 makara. Öne iki tane.'], lastik: ['Lastik teker', '125 × 58 mm. Arkaya.'], gobek: ['Göbek parçası', '3B baskı. Omniyi kapline bağlar.'], m335: [`M3×${M3UZUN.boy} cıvata`, 'Omniyi göbek parçasına bağlar.'], braket: ['Motor braketi', 'L biçimli sac, 1,5 mm.'], motor: ['Motor', 'Tekeri çevirir.'], kaplin: ['Kaplin', 'Mili tekere bağlar.'], m4: ['M4×16 cıvata', 'Pulu takılı.'], m3: ['M3×5 cıvata', 'Motoru brakete bağlar.'], somun: ['M4 naylonlu somun', 'Titreşimde gevşemez.'], anahtar: ['7 mm anahtar', 'Somunu tutar.'],
  alyan3: ['3 mm alyan', 'M4 cıvatalar için.'], alyan25: ['2,5 mm alyan', 'M3 cıvatalar için.'], alyan2: ['2 mm alyan', 'Kaplinin set vidası için.'], robot: ['Robot', 'Yan yatık duruyor.'], tel: ['Motor kablosu', 'Altı ince tel.'], tekert: ['Teker', 'Kapline takılı.'], brakett: ['Motor braketi', 'Yerinde.'], motort: ['Motor', 'Yerinde.'], kaplint: ['Kaplin', 'Milde.'], m4t: ['M4×16 cıvata', 'Takılı.'], m3t: ['M3×5 cıvata', 'Takılı.'], somunt: ['M4 naylonlu somun', 'Takılı.'], m335t: [`M3×${M3UZUN.boy} cıvata`, 'Takılı.'], telt: ['Motor kablosu', 'Robotun içinde.'],
};
export const adi = (id) => { const [a, k] = id.split(':'); if (a === 'etk' || a === 'etkt') return [`“${KOSE[k] ? UST(k) : ''}” etiketi`, 'Motorun kablosuna.']; return PAR[a] || ['Parça', 'Bu işte kullanılmıyor.']; };
export const cumleAdi = (id) => { const s = adi(id)[0]; return /^[A-ZÇĞİÖŞÜ][\d-]|^“/.test(s) ? s : s.charAt(0).toLocaleLowerCase('tr') + s.slice(1); };
export const buyuk = BUY;
export const bitis = (S, V) => ({
  baslik: 'Dört teker de yerinde', giris: 'Önde iki omni, arkada iki lastik. Robot ilk kez kendi tekerlerinin üstünde.', sira: ['İki omniyi göbek parçasına bağla: üçer M3×35, dayanınca dur', 'Her köşede sıra aynı: braket, iki M4×16, sonra motor', 'Motor: dört M3×5 elle, sonra çapraz sık', 'Kaplin mile, set vidası düz yüze, tekerden önce sık', 'Teker ve ortadaki M4×16; lastikte alyanın uzun ucu', 'Kabloya etiket, sonra robotun içine', 'Sağ yan bitince iki kişi öbür yana yatır, tekrarla'],
  uyari: 'En sinsi yanlış: soldaki parçayı sağdakinin aynısı gibi takmak. Braketin dik yüzü solda da dışa bakar, motorun kablo yuvası ise solda arkaya döner.', yatis: 'Robotu tekerlerinin üstünde, takozlu bırak: sıradaki bölümde kartlar ve akü üstten girecek.', fark: 'Kablolar şimdilik yalnız etiketli ve içeride. Bağlamayı “kablo takma” alıştırmasında yapacaksın.',
  olc: [`M3×${M3UZUN.boy} (6 tane) alışveriş listesinde yok. Omni gelince iki yan sacının arasını ölç: ${sayi(27.5)} mm çıkmazsa cıvata boyu da değişir.`, 'Göbek parçasını basmadan önce omniyi ölç: orta delik, altı deliğin yeri, hangi üçünde cıvata var, başlarının yüksekliği.', 'Göbek parçasının altıgen yuvasını kaplinle dene: sıkı geçmeli, sallanmamalı.', `Göbek parçasıyla motorun cıvata başları arasında ${sayi(V ? hesap(V).gobekPay : 6.5)} mm kalıyor (hesap). Tekeri elle çevir, sürtmemeli.`, 'Kaplinin set vidası: çapı, yeri ve alyanı pakete göre değişir.', 'Dört teker de düz zemine değiyor mu? Biri havadaysa önce zemini değiştir, sonra braketine bak.', 'Motorun kablo yuvası hangi yana bakıyor? Sağda öne, solda arkaya bekliyoruz. Başka yandaysa motoru zorlama.'],
  sonra: 'Sırada alt kat var: motor sürücüleri, güç kartları ve akü bu plakanın üstüne gelecek.',
});
export { sayi, nesneOf, hesap as HESAP, TEK };
