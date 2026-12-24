// İkinci ders: sağ motor sürücüsü. Ön motorun gücü (M03), 12 V beslemesi (G13), sinyal telleri (B02). Alanların anlamı: arka-sag.js başı.
// Birinci dersin bittiği yerden başlar. Yeni durum alanları:
//   onyer: ön motor kablosu 'tezgah' | 'robot'   kapak / onek: enkoder ucu yalıtımı ve uzatma ekleri   katli, onbag, onbagSik: katlanan dört uç
//   a / b: yeni tellerin sürücü ucu / öbür ucu   onyol, gyol, syol: halkalarda gelinen yer   pabuc, yigin: pabuç ve somun yığını   bur: burulan çiftler
import { AdimMotoru } from '../motor.js';
import { DERS as DERS1, ILK as ILK1 } from './arka-sag.js';
import { sebep, dogruMu, adimDenetle } from './sag-surucu-kural.js';
import './sag-surucu-devre.js';

export const ASAMALAR = ['Güvenlik', 'Ön motor kablosu', 'Aynı vidaya iki tel', '12 V besleme', 'Baraya bağla', 'Akım ucu', 'Sinyal', 'Ölç', 'Son'];
export const SAG_TANIMI = 'Sağ motor sürücüsü: robota önden bakınca sağda, taban plakasında.';
export const YALITILAN = ['siyah', 'sari', 'yesil', 'mavi'];

/** Birinci ders bitmiş hâl + bu dersin yeni alanları */
export const ILK = (() => {
  const m = new AdimMotoru(DERS1, { teller: [], uclar: [] }), S = m.durum(DERS1.ADIMLAR.length, []); delete S.gez; delete S.teker; delete S.cekildi; delete S.olculdu;
  return { ...ILK1, ...S, ders: 'sag-surucu', onfis: 'cikik', onyer: 'tezgah', prob: {}, kadran: 'kapali', xtUzak: 0, kapak: {}, katli: 0, onbag: 0, onbagSik: 0, onek: {}, onyol: 0, bur: {}, vida: { ...S.vida, 'B+': 0, 'B-': 0 }, soyuk2: {}, a: {}, b: {}, gyol: 0, syol: 0, pabuc: {}, yigin: {}, etiket: 0 };
})();

export const TERIM = {
  klemens: 'Teli vidayla sıkıştıran bağlantı yuvası.', makaron: 'Isınınca büzülen ince boru.', enkoder: 'Tekerleğin ne kadar döndüğünü sayan küçük kart.', bara: 'Aynı elektriği birçok kabloya dağıtan parça. A barası 12 V, Y barası toprak.', baranın: 'Aynı elektriği birçok kabloya dağıtan parça. A barası 12 V, Y barası toprak.', saplama: 'Baradan yukarı çıkan M5 vida. Pabuç buna geçer.',
  pabuç: 'Telin ucuna basılan metal halka. Vidaya ya da saplamaya geçer.', pabucu: 'Telin ucuna basılan metal halka. Vidaya ya da saplamaya geçer.', 'yaylı pul': 'Somunun gevşemesini zorlaştıran kesik halka.', 'düz pul': 'Somunun baskısını yayan düz halka.', somun: 'Saplamaya vidalanan altıgen parça.',
  'Y ek': 'İki dişi ucu tek tele birleştiren çatal.', RPWM: 'İleri komut girişi. Kayıttaki adı IN1.', LPWM: 'Geri komut girişi. Kayıttaki adı IN2.', VCC: 'Sürücünün küçük çipini besleyen 5 V girişi.', GND: 'Toprak: devrenin ortak sıfır noktası.', EN: 'Sürücüyü açan hat. Sıfıra inince motorlar durur.',
  R_IS: 'Akım ölçüm çıkışı: motorun çektiği akımı söyler.', L_IS: 'Akım ölçüm çıkışı: motorun çektiği akımı söyler.', 'arayüz kartı': 'Sürücü ve sensör sinyallerini ESP32’ye uygun hâle getiren kart. Elle yapılacak.', 'arayüz kartında': 'Sürücü ve sensör sinyallerini ESP32’ye uygun hâle getiren kart. Elle yapılacak.', şase: 'Robotun alüminyum iskeleti.',
  'ölçü aleti': 'Multimetre: iki nokta arasında yol var mı söyler, direnci yazar.', 'kablo bağı': 'Telleri demet hâlinde tutan plastik kelepçe.', ESP32: 'Robotun hareketini yöneten küçük bilgisayar kartı.',
};

const UST = ['katOn', 'katArka'], ARKA = ['katArka'], ON = ['katOn'];
export const K = {
  aku: { konum: [-70, 300, -440], bak: [-4, 118, -238] },
  kapak: { konum: [6, 66, 770], bak: [-10, -84, 552] },
  fis: { konum: [-62, -14, 584], bak: [-112, -82, 530] },
  katla: { konum: [-20, 120, 770], bak: [-40, -84, 540] },
  uzat: { konum: [30, 130, 760], bak: [20, -84, 520] },
  onfis: { konum: [-90, 0, 96], bak: [100, 74, 166] },
  onalt: { konum: [-60, -34, 92], bak: [88, 84, 176] },
  onust: { konum: [150, 330, 372], bak: [70, 124, 198] },
  klemens: { konum: [66, 272, 338], bak: [62, 140, 198] },
  yakin: { konum: [44, 226, 318], bak: [58, 134, 200] },
  soy: { konum: [60, 250, 380], bak: [60, 150, 236] },
  kesik: { konum: [-150, 420, 330], bak: [0, 178, 130] },
  arka: { konum: [-190, 420, 150], bak: [-20, 196, -40] },
  basma: { konum: [-151, 484, 123], bak: [-44, 262, -96] },
  bara: { konum: [-78, 400, 84], bak: [-14, 194, -84] },
  baraY: { konum: [-86, 372, 120], bak: [-24, 194, -50] },
  is: { konum: [58, 236, 262], bak: [57, 134, 146] },
  sinyal: { konum: [58, 236, 252], bak: [57, 138, 144] },
  pinTak: { konum: [124, 251, 207], bak: [50, 146, 140] } /* sağ çaprazdan: takılı uçlar arka sıradaki boş pini örtmesin */,
  sinkesik: { konum: [-90, 420, 350], bak: [10, 188, 120] },
  esp: { konum: [88, 320, 236], bak: [82, 198, 92] },
  ara: { konum: [-82, 320, -88], bak: [-81, 196, 62] },
  arkafis: { konum: [-20, 5, -10], bak: [96, 66, -150] },
  olcBara: { konum: [-78, 400, 84], bak: [-14, 194, -84] },
  olcBts: { konum: [64, 285, 345], bak: [60, 130, 192] },
  olcPin: { konum: [108, 246, 238], bak: [59, 138, 146] } /* yandan: ön sıradaki uç arkadakini örtmesin */,
  olcGnd: { konum: [150, 262, 288], bak: [66, 132, 172] } /* B− vidası ile GND pini aynı karede */,
  olcOn: { konum: [-90, -6, 120], bak: [96, 76, 184] },
  sase: { konum: [-140, -30, 84], bak: [98, 78, 160] },
};
const tez = ['ontezgah', 'alet'], bts = ['bts', 'teller', 'g13', 'alet'], altC = ['onmotor', 'teller', 'sase', 'tahrikOn', 'alet'], baraC = ['bara', 'g13', 'katArka', 'alet'], sinC = ['bts', 'sinyal', 'alet'];
const ALT = [...UST, 'tahrik'];
const RENK = { kirmizi: 'kırmızı', beyaz: 'beyaz', sari: 'sarı', yesil: 'yeşil', mavi: 'mavi', siyah: 'siyah' }, Buyuk = (s) => s[0].toLocaleUpperCase('tr') + s.slice(1);
const VR = (yazi) => ({ '*': `Bu öbür vida. Bize ${yazi} lazım.` });
const g0 = { asama: 1, gizle: UST, canli: tez }, g2 = { asama: 2, kamera: K.klemens, canli: bts, gizle: UST }, g3 = { asama: 3, kamera: K.klemens, canli: bts, gizle: UST }, g4 = { asama: 4, gizle: [], canli: baraC }, g6 = { asama: 6, kamera: K.pinTak, canli: sinC, gizle: UST }, g7 = { asama: 7 };
const PIN_ISKA = 'Uç pine denk gelmedi. Siyah dişi ucun ağzını mavi halkadaki pinin sivri ucuna getir.';

const SINYAL = [
  ['gnd', 'bts:GND', 'GND', 'İnce siyah telin dişi ucunu GND yazan pine tak.', 'Toprak hep önce takılır. Kartın yazıları sana ters duruyor; doğru pin ekranda turuncu etiketli olan. Pinler ikişer ikişer ve çok yakın: yere göre değil, kartın yazısına göre tak. İnce tellerin iki ucunda da dişi uç var, uzatmalarını hazır aldık.'],
  ['vcc', 'bts:VCC', 'VCC', 'İnce kırmızı teli VCC yazan pine tak.', 'VCC sürücünün küçük çipini besler, 5 V ister. VCC ile GND yan yana: ters girerse o çip yanar. Motorun 12 V’u bu pinle ilgili değil, o kalın vidalardan gelir.'],
  ['in1', 'bts:RPWM', 'RPWM', 'Tek uçlu sarı teli RPWM yazan pine tak.', 'RPWM ileri komutun girişi, kayıttaki adı IN1. Kartında IN1 / EN1 yazıyorsa dur: önce T4 denemesi yapılır, yani hangi ucun ne işe yaradığı ölçülür.'],
  ['in2', 'bts:LPWM', 'LPWM', 'Tek uçlu mavi teli LPWM yazan pine tak.', 'LPWM geri komutun girişi, kayıttaki adı IN2. RPWM ile yer değişirse sağ tekerlekler ters döner, robot düz gitmek yerine kendi çevresinde döner.'],
  ['en', 'bts:R_EN', 'R_EN', 'Çatallı sarı telin iki ucunu birden tak: bir ucu R_EN, öbürü L_EN yazan pine.', 'R_EN ile L_EN sürücünün iki yarısını açar, ikisi birlikte açılmalı. Kayıtta ikisi tek hat. İki dişi ucu tek tele birleştiren çatala Y ek diyoruz; bu, bizim önerimiz.', ['bts:L_EN']],
];
const UST_PIN = [
  ['in1', 'esp:D27', 'D27', 'esp', 'Sarı komut telini ESP32’de D27 yazan pine tak.', 'ESP32 ileri komutu GPIO27’den yollar, kartın üstünde D27 yazar. RPWM’den gelen tel budur.'],
  ['in2', 'esp:D14', 'D14', 'esp', 'Mavi komut telini ESP32’de D14 yazan pine tak.', 'Geri komut GPIO14’ten gelir. D27 ile D14 komşu: yer değişirse sağ tekerlekler ters döner, robot düz gitmek yerine kendi çevresinde döner.'],
  ['gnd', 'ara:GND', 'GND', 'ara', 'Şimdi arayüz kartındayız. “SAĞ SÜR.” yazan başlıkta (ekranda soldaki) ince siyah teli GND pinine tak.', '“SAĞ”, sağ sürücünün başlığı demek; biz karta arkadan baktığımız için solda duruyor. Sürücünün ve ESP32’nin toprağı burada birleşir. Ortak toprak yoksa sürücü komutları anlayamaz.'],
  ['vcc', 'ara:5V', '5V', 'ara', 'İnce kırmızı teli yanındaki 5V pinine tak.', 'Bu 5 V, taban plakasındaki voltaj düşürücüden gelir. ESP32’nin VIN pininden alınmaz.'],
  ['en', 'ara:EN', 'EN', 'ara', 'Çatallı sarı telin tek ucunu EN yazan pine tak.', 'Kartta bu hattan toprağa 10 kΩ’luk bir direnç var. ESP32 kapanır ya da yeniden başlarsa direnç hattı sıfıra çeker, motorlar durur. Program donarsa bu direnç yetmez: acil stop bunun için var. Yanındaki IS-SAĞ pini boş kalacak.'],
];

// ------------------------------------------------------------------------------------------------ ölçüm görünümleri
const olcC = ['bts', 'teller', 'g13', 'sinyal', 'alet'];
const G_BARA = { kamera: K.olcBara, canli: baraC, gizle: [] }, G_BTS = { kamera: K.olcBts, canli: olcC, gizle: UST }, G_GND = { kamera: K.olcGnd, canli: olcC, gizle: UST }, G_PIN = { kamera: K.olcPin, canli: olcC, gizle: UST }, G_ON = { kamera: K.olcOn, canli: altC, gizle: ALT }, G_ARKA = { kamera: K.arkafis, canli: ['motor', 'fis', 'teller', 'alet'], gizle: [...ALT, 'tahrikOn'] }, G_SASE = { ...G_ON, kamera: K.sase }, G_ESP = { kamera: K.esp, canli: ['esp', 'sinyal', 'katOn', 'alet'], gizle: ARKA }, G_ARA = { kamera: K.ara, canli: ['ara', 'sinyal', 'katOn', 'alet'], gizle: ARKA };
const PROB_ISKA = 'Uç metale değmedi. İğnenin ucunu mavi halkanın ortasına getir.', ONAR = ' Onardıysan bütün ölçümleri baştan yap.';
/** Bir dokunuş. bk verilmezse uç yalnız yerine konur ve öbür uç kalkar; verilirse öbür uç yerinde durur ve ölçülür (true: öter, false: ötmez) */
const dok = (r, h, talimat, gorus, bk, oldu) => ({ tur: 'olc', nesne: 'prob:' + r, hedef: 'olc:' + h, ...(gorus && { gorus }), ...(bk !== undefined && { beklenen: typeof bk === 'object' ? bk : { bip: bk } }), sonuc: { ['prob/' + r]: 'olc:' + h, ...(bk === undefined && { ['prob/' + (r === 'siyah' ? 'kirmizi' : 'siyah')]: null }) }, ...(talimat && { talimat }), ...(oldu && { oldu }) });
/** siy: siyahı koy · koy: kırmızıyı koy · kir: kırmızıyla ölç · sus: siyahla ölç */
const siy = (h, t, g) => dok('siyah', h, t, g), koy = (h, t, g) => dok('kirmizi', h, t, g), kir = (h, t, g, bk, oldu) => dok('kirmizi', h, t, g, bk, oldu), sus = (h, t, g, bk, oldu) => dok('siyah', h, t, g, bk, oldu);
const SAYI = 'Sayı bir an görünüp 1’e dönerse sorun değil, kondansatör doluyordur. Sayı sabit kalıyorsa dur: kırmızı uç gerçekten söylenen vidada mı, bak. Oradaysa elektrik verme, sayıyı yaz ve sor.', DENENMEDI = ' Ekranın 1’e döneceği gerçek kartta daha denenmedi: ilk ölçümde gördüğünü yaz.';
const SIN_OLC = [['bts:RPWM', 'esp:D27', 'Sarı tel', G_ESP], ['bts:LPWM', 'esp:D14', 'Mavi tel', G_ESP], ['bts:GND', 'ara:GND', 'Siyah tel', G_ARA], ['bts:VCC', 'ara:5V', 'Kırmızı tel', G_ARA], ['bts:R_EN', 'ara:EN', 'Çatalın bir ucu', G_ARA]];
const ad = (h) => h.split(':')[1].replace('-', '−');

export const ADIMLAR = [
  // ---- 0 Güvenlik
  { id: 'aku-uzak', asama: 0, tur: 'ayir', kamera: K.aku, canli: ['aku', 'xt60'], gizle: UST, talimat: 'Akü fişi hâlâ ayrık. Robot tarafını tut, akü tarafından iyice uzağa çek.', bilgi: 'Birinci dersin bittiği yerdeyiz. Orada ön motoru bağlı saymıştık, bu derste onu sen bağlayacaksın.',
    neden: 'Bugün sürücünün 12 V vidalarına dokunacağız. İki yarı yan yana durursa biri çarpınca birleşebilir. Akü tarafı hep canlıdır, ucunu kapalı tut.', bak: 'İşe başlamadan ölç: aleti DC 20 V’a al, üst kattaki A2 ile Y2 saplamaları arası 0 olmalı.',
    teyit: { soru: 'Ana anahtar OFF, şarj aleti ve USB çıkık mı?', farkli: 'Dur, önce onları kapat: anahtarı OFF yap, şarj aletini ve USB’yi çıkar. Sonra 1 dakika bekle.' },
    bekle: [{ tur: 'cek', nesne: 'xtuzak', hedef: 'uzak', sonuc: { xtUzak: 1 } }], tamam: 'Fiş uzakta. Robotta elektrik yok.', iska: 'Biraz daha çek; ok yönünde.' },

  // ---- 1 Ön motor kablosu (tezgâhta)
  { ...g0, id: 'kapak-siyah', tur: 'tak', kamera: K.kapak, basta: { kat: 'yok' }, talimat: 'Bu, ön sağ motorun kablosu. Kısa makaronu siyah telin ucuna geçir.', bilgi: 'Üst katı telleri takılı hâlde kenara aldık. Dört ince telin ucunu KESMİYORUZ.',
    neden: 'Bu motorda yalnız kırmızı ve beyaz kullanılacak. Sarı, yeşil, mavi ve siyah enkoderindir; ön motorda sayım yapılmıyor. Açık kalan uç bir metale değerse kısa devre yapar. İleride lazım olabilir diye kesmiyoruz. Makaron telin ucundan yaklaşık 5 mm taşsın.',
    teyit: { kamera: K.fis, soru: 'Kendi fişinin içinde kırmızı bir uçta, beyaz öbür uçta mı? Fişe bak, açılmış uçlara değil.', farkli: 'Renge güvenme. Motorun veri sayfasından hangi iki telin motora gittiğini bul, onları kullan.' }, bak: 'Ön motorun kendi teli kaç AWG? Üstünde yazar. 18 AWG’den inceyse takmadan önce sor.',
    bekle: [{ tur: 'kapak', nesne: 'kapak:siyah', hedef: 'on:siyah', sonuc: { 'kapak/siyah': 'telde' } }], tamam: 'Uç makaronun içinde.', ret: { '*': 'Önce siyah tel. Makaronu mavi halkadaki uca geçir.' }, iska: 'Makaron telin ucuna denk gelmedi. Ağzını mavi halkaya getir.' },
  { ...g0, id: 'isit-kapak', tur: 'tut', alet: 'isitabancasi', yakin: true, sure: 1300, kamera: K.kapak, talimat: 'Isı tabancasını makarona tut ve basılı tut. Büzülüp ucu kapatacak.', neden: 'Büzülen makaron hem teli tutar hem taşan ağzı kapatır. Sıcakken ağzını penseyle hafifçe sıkarsan tam kapanır.',
    bekle: [{ tur: 'isit', nesne: 'alet:isitabancasi', hedef: 'on:siyah', sonuc: { 'kapak/siyah': 'buzuk' } }], tamam: 'Uç kapandı, metal görünmüyor.', ret: { '*': 'Tabancayı siyah telin ucuna tut.' }, iska: 'Sıcak hava makarona gelmedi. Tabancanın ağzını mavi halkaya getir ve basılı tut.' },
  { ...g0, id: 'kapak-uc', tur: 'tak', serbest: true, kamera: K.kapak, talimat: 'Sarı, yeşil ve mavi uca da birer makaron geçir. Isıtmayı bu kez biz yapıyoruz.', neden: 'Her uç AYRI makarona girer. Dördü tek makarona konursa içeride birbirine değebilir.',
    bekle: ['sari', 'yesil', 'mavi'].map((t) => ({ tur: 'kapak', nesne: 'kapak:' + t, hedef: 'on:' + t, sonuc: { ['kapak/' + t]: 'buzuk' } })), tamam: 'Dört uç da ayrı ayrı kapalı.', ret: { '*': 'Her makaron kendi hizasındaki telin ucuna.' }, iska: 'Makaron telin ucuna denk gelmedi. Ağzını mavi halkaya getir.' },
  { ...g0, id: 'katla', tur: 'tak', kamera: K.katla, talimat: 'Dört ince teli birlikte tut. Geri katla, fişin yanındaki mavi halkaya getir.', neden: 'Katlanan demet kendi kablosuna bağlanır, sarkıp tekerleğe değmez. Teli keskin kırma, geniş bir kıvrım bırak.',
    bekle: [{ tur: 'katla', nesne: 'dortlu', hedef: 'katyeri', sonuc: { katli: 1 } }, { tur: 'onbag', nesne: 'onbag', hedef: 'bagyeri', sonuc: { onbag: 1 }, talimat: 'Katlandı. Kablo bağını tut, demetin üstündeki halkaya götür.' }, { tur: 'cek', nesne: 'onkuyruk', hedef: 'sikili', sonuc: { onbagSik: 1 }, talimat: 'Bağın kuyruğunu tut, ok yönünde çekip sık.' }],
    tamam: 'Dört tel katlı ve bağlı, metale değmiyor.', iska: 'Yerine gelmedi. Mavi halkaya kadar götür, orada bırak.' },
  { ...g0, id: 'esle-on', tur: 'tak', serbest: true, kamera: K.uzat, talimat: 'Kırmızı ve beyaz uzatmayı aynı renkteki tele götür. Soyma, lehim ve makaronu biz yapıyoruz.', ara: 'Biri eklendi, 1/2. Şimdi öbür uzatmayı kendi rengine götür.', bilgi: 'Uzatma ≈15 cm, bu bir tahmin: robotta ölç, kesiti sormadan tel kesme.',
    neden: 'Motorun kablosu 15 cm. Yol plakanın altından delikten geçip sürücünün önüne dolaşıyor, o yüzden yetişmiyor. Eki birinci derste yaptığın gibi yap: önce makaron, sonra lehim. Burada 20 AWG tel gösteriliyor, kayıtta uzatma 12 AWG. İki 12 AWG aynı vidaya girmez: kesiti proje sorumlusuyla kararlaştırmadan tel kesme.', bak: 'Ön motorun telini robotta iple ölç, uzatma boyu bizim tahminimiz. Uzatmanın kesitini sor: kayıtta 12 AWG yazıyor, iki tanesi aynı vidaya girmez.',
    bekle: ['kirmizi', 'beyaz'].map((t) => ({ tur: 'esle', nesne: 'uz2:' + t, hedef: 'on:' + t, sonuc: { ['onek/' + t]: 'bitti' } })), ret: { '*': 'Renkler aynı olmalı. Kırmızı kırmızıya, beyaz beyaza.' }, iska: 'Uçlar buluşmadı. Uzatmanın metal ucunu aynı renkteki telin ucuna değdir.', tamam: 'İki tel uzadı, ekleri makaronla kapalı.' },
  { id: 'onfis-tak', asama: 1, tur: 'tak', kamera: K.onfis, canli: altC, gizle: ALT, basta: { onyer: 'robot' }, talimat: 'Robotun altındayız, ön sağ motorun yanında. Beyaz fişi motorun yuvasına tak.', neden: 'Çıkıntılı yüz yuvanın açık yanına gelir, ters zorlama. Bu motor arka motorun ters dönmüş hâli gibi durur, fiş de ters durur.',
    bekle: [{ tur: 'tak', nesne: 'onfis', hedef: 'onmotor:soket', sonuc: { onfis: 'takili' } }], tamam: 'Klik. Fiş yerine oturdu.', iska: 'Fiş yuvaya denk gelmedi. Ağzını mavi halkaya getir.' },
  { id: 'gecir-on', asama: 1, tur: 'yol', kamera: K.onalt, canli: altC, gizle: ALT, talimat: 'Kırmızı ile beyazı tut. Plakadaki delikten yukarı geçir.', neden: 'Bu delik sürücünün hemen önüne çıkar. Katlanan dört tel altta, motorun yanında kalır. Delik kenarı keskinse lastik geçit tak. Yol bizim önerimiz: kayıtta çizilmiş bir yol yok.',
    bekle: [{ tur: 'gecir', nesne: 'ondemet', hedef: 'halka:7', sonuc: { onyol: 1 } }], tamam: 'İki tel plakanın üstüne çıktı.', iska: 'Teller elinden çıktı. Uçlarını yeniden tut, parlayan halkaya kadar götür.' },
  { id: 'gecir-on2', asama: 1, tur: 'yol', kamera: K.onust, canli: ['bts', 'teller', 'sase'], gizle: UST, talimat: 'Plakanın üstündesin. İki teli sürücünün önündeki halkadan geçir.', neden: 'Arka motorun iki teli de aynı yere geliyor. Şimdi dört tel aynı sürücünün önünde.',
    bekle: [{ tur: 'gecir', nesne: 'ondemet', hedef: 'halka:8', sonuc: { onyol: 2 } }], tamam: 'Ön motorun telleri de sürücünün önünde.', iska: 'Teller elinden çıktı. Uçlarını yeniden tut, parlayan halkaya kadar götür.' },

  // ---- 2 Aynı vidaya iki tel
  { ...g2, id: 'gevset-mp', tur: 'vida', alet: 'tornavida', talimat: 'İki motor aynı vidayı paylaşacak. Tornavidayı M+ vidasına oturt, sola çevir.', neden: 'Sağdaki iki motor hep birlikte döner, o yüzden aynı çıkışa bağlanırlar. İçerideki kırmızı teli çıkarıp iki kırmızıyı birlikte sokacağız.',
    bekle: [{ tur: 'gevset', nesne: 'alet:tornavida', hedef: 'vida:M+', sonuc: { 'vida/M+': 1 } }], tamam: 'M+ gevşedi.', ret: VR('M+') },
  { ...g2, id: 'cikar-kirmizi', tur: 'ayir', talimat: 'Arka motorun kırmızı telini tut, klemensten dışarı çek.', neden: 'Yeni teli eskisinin yanına zorla itme: damarlar kıvrılır, biri dışarıda kalır. İkisi birlikte girmeli.',
    bekle: [{ tur: 'cek', nesne: 'uz:kirmizi', hedef: 'cikti', sonuc: { 'uc/kirmizi': null, 'soyuk/kirmizi': 7 } }], tamam: 'İki kırmızı da serbest.' },
  { ...g2, id: 'bur-kirmizi', tur: 'don', kamera: K.yakin, talimat: 'İki kırmızının metal uçları yan yana. Tut ve çevir, birbirine bur.', bilgi: 'Eski uç vidada ezildiyse önce onu kes, yeniden soy, sonra bur.', neden: 'Burulan iki tel tek bir kalın tel gibi girer, vida ikisini de eşit sıkar. Lehim ya da kalay sürme: kalay vida altında ezilir, bağlantı zamanla gevşer.',
    bekle: [{ tur: 'don', nesne: 'bur:kirmizi', hedef: 'burulu', sonuc: { 'bur/kirmizi': 1 } }], tamam: 'İki tel tek uç oldu.', iska: 'Biraz daha bur. Uçlardan tut, çevirmeye devam et.' },
  { ...g2, id: 'tak-cift-kirmizi', tur: 'tak', talimat: 'Burulmuş iki kırmızıyı birlikte M+ ağzına sok.', bilgi: 'Sığmıyorsa damar kesme: önce iki motoru tek telde birleştir.', neden: 'Hiçbir damar dışarıda kalmasın: yandaki B+ gözüne değen tek damar motoru denetimsiz döndürür.', bak: 'M+ ve M− ağzı iki teli birden alıyor mu? Sığmıyorsa damar kesme: iki motoru klemensten önce tek telde birleştir (ek ve makaron), ağza tek tel girsin.',
    bekle: [{ tur: 'bagla', nesne: 'd:cift-kirmizi', hedef: 'bts:M+', sonuc: { 'uc/kirmizi': 'bts:M+', 'a/on-kirmizi': 'bts:M+' } }], tamam: 'İkisi de tamamen içeride.' },
  { ...g2, id: 'sik-mp', tur: 'vida', alet: 'tornavida', talimat: 'M+ vidasını sağa çevirip sık.', bilgi: 'Klemensin dışında metal görünmemeli.', neden: 'Parmak ucuyla sıkı, sonra en çok çeyrek tur. İki telde vida biraz daha erken dayanır.',
    bekle: [{ tur: 'sik', nesne: 'alet:tornavida', hedef: 'vida:M+', sonuc: { 'vida/M+': 0 } }], tamam: 'Vida dayandı.', ret: VR('M+') },
  { ...g2, id: 'dene-mp', tur: 'dene', serbest: true, talimat: 'İki kırmızıyı AYRI AYRI tut ve çek. İkisi de yerinde kalmalı.', ara: 'Biri sağlam, 1/2. Şimdi öbür kırmızıyı çek.', neden: 'İki telli ağızda biri sıkışır, öbürü boşta kalabilir. Birlikte çekersen bunu anlamazsın.',
    bekle: [{ tur: 'cek', nesne: 'uz:kirmizi', hedef: 'bts:M+', sonuc: { 'cek2/kirmizi': 1 }, oldu: 'Tel yerinde kaldı.' }, { tur: 'cek', nesne: 'on2:kirmizi', hedef: 'bts:M+', sonuc: { 'cek2/on-kirmizi': 1 }, oldu: 'Tel yerinde kaldı.' }], tamam: 'İkisi de tuttu.' },
  { ...g2, id: 'tak-cift-beyaz', tur: 'tak', basta: { 'vida/M-': 1, 'uc/beyaz': null, 'soyuk/beyaz': 7, 'bur/beyaz': 1 }, talimat: 'Beyazlara aynısını yaptık: gevşettik, çıkardık, burduk. İkisini birlikte M− ağzına sok.', neden: 'Bu motorlarda eksi tel BEYAZDIR. Siyah tel enkoderin toprağıdır, bu vidaya hiç girmez. İki tel sığmazsa damar kesme: klemensten önce tek telde birleştir, ağza tek tel girsin.',
    bekle: [{ tur: 'bagla', nesne: 'd:cift-beyaz', hedef: 'bts:M-', sonuc: { 'uc/beyaz': 'bts:M-', 'a/on-beyaz': 'bts:M-' } }], tamam: 'İki beyaz da içeride.' },
  { ...g2, id: 'sik-mm', tur: 'vida', alet: 'tornavida', talimat: 'M− vidasını sağa çevirip sık.', bilgi: 'Klemensin dışında metal görünmemeli.', neden: 'Aynı ölçü: parmak ucuyla sıkı, sonra en çok çeyrek tur.',
    bekle: [{ tur: 'sik', nesne: 'alet:tornavida', hedef: 'vida:M-', sonuc: { 'vida/M-': 0 } }], tamam: 'Bu da sıkıştı.', ret: VR('M−') },
  { ...g2, id: 'dene-mm', tur: 'dene', serbest: true, talimat: 'İki beyazı da ayrı ayrı çek.', ara: 'Biri sağlam, 1/2. Şimdi öbür beyazı çek.', neden: 'Robot sallanınca çıkacak tel şimdi çıksın.',
    bekle: [{ tur: 'cek', nesne: 'uz:beyaz', hedef: 'bts:M-', sonuc: { 'cek2/beyaz': 1 }, oldu: 'Tel yerinde kaldı.' }, { tur: 'cek', nesne: 'on2:beyaz', hedef: 'bts:M-', sonuc: { 'cek2/on-beyaz': 1 }, oldu: 'Tel yerinde kaldı.' }], tamam: 'Dört motor teli de sağlam.' },

  // ---- 3 12 V besleme
  { ...g3, id: 'soy-besleme', tur: 'soy', alet: 'soyucu', kamera: K.soy, talimat: 'Bu kalın tel sürücüye 12 V taşıyacak. Penseyi kırmızının ucuna getir, dışarı çek.', neden: 'Akım büyük olduğu için tel kalın: 12 AWG. Pensede 12 yazan yuvayı kullan. Uca lehim sürme, vida altında ezilir. Kablo boyu kayıtta 65 cm, tahmin: robotta ölç, kısa kesme.', bilgi: 'Önce ağzın derinliğini ölç, o kadar soy.',
    teyit: { soru: 'Kendi sürücünün B+ ağzına 12 AWG tel giriyor mu?', farkli: 'Dur ve sor. Zorlama, damar kesme. Buraya çatal pabuç da girmez, yandaki vidaya değer.' },
    bekle: [{ tur: 'soy', nesne: 'alet:soyucu', hedef: 'd:g13-arti', sonuc: { 'soyuk2/arti': 8 } }], tamam: 'Metal uç göründü. Parmağınla hafifçe bur.', ret: { '*': 'Şimdi yalnız kalın kırmızı telin ucunu soyuyoruz.' } },
  { ...g3, id: 'tak-arti', tur: 'tak', basta: { 'vida/B+': 1, 'vida/B-': 1 }, talimat: 'Sağdaki iki vidayı biz gevşettik. Kalın kırmızıyı B+ ağzına sok.', bilgi: 'Yazı kartın ALT yüzünde, önce onu oku. Ekrandaki sıra seninkinden farklı olabilir.', neden: 'B+ sürücünün 12 V girişi. Burada en pahalı yanlış, artı ile eksiyi ters takmaktır: sürücü ilk anda yanar. Emin değilsen ses kademesinde bak: sinyal başlığındaki GND ile B− öter, GND ile B+ ötmez.', bak: 'B+ ve B−’yi takmadan önce ölç: sinyal başlığındaki GND pini B− vidasıyla ötmeli, B+ vidasıyla ötmemeli.',
    bekle: [{ tur: 'bagla', nesne: 'd:g13-arti', hedef: 'bts:B+', sonuc: { 'a/g13-arti': 'bts:B+' } }], tamam: 'Metalin tamamı içeride.' },
  { ...g3, id: 'sik-arti', tur: 'vida', alet: 'tornavida', talimat: 'B+ vidasını sağa çevirip sık.', bilgi: 'Klemensin dışında metal görünmemeli.', neden: 'Bu vidadan iki motorun akımı birden geçer. Gevşek kalırsa ısınır ve klemensi eritir.',
    bekle: [{ tur: 'sik', nesne: 'alet:tornavida', hedef: 'vida:B+', sonuc: { 'vida/B+': 0 } }], tamam: 'B+ sıkıştı.', ret: VR('B+') },
  { ...g3, id: 'tak-eksi', tur: 'tak', basta: { 'soyuk2/eksi': 8 }, talimat: 'Siyahı biz soyduk. Kalın siyahı B− ağzına sok.', neden: 'Bu kalın kabloda siyah GERÇEKTEN eksidir. Motor kablosundaki ince siyahla karıştırma: o enkoderindi.',
    bekle: [{ tur: 'bagla', nesne: 'd:g13-eksi', hedef: 'bts:B-', sonuc: { 'a/g13-eksi': 'bts:B-' } }], tamam: 'Metalin tamamı içeride.' },
  { ...g3, id: 'sik-eksi2', tur: 'vida', alet: 'tornavida', talimat: 'B− vidasını sağa çevirip sık.', bilgi: 'Klemensin dışında metal görünmemeli.', neden: 'Giden akım bu telden döner, o yüzden artı kadar sıkı olmalı.',
    bekle: [{ tur: 'sik', nesne: 'alet:tornavida', hedef: 'vida:B-', sonuc: { 'vida/B-': 0 } }], tamam: 'B− sıkıştı.', ret: VR('B−') },
  { ...g3, id: 'dene-besleme', tur: 'dene', serbest: true, talimat: 'İki kalın teli sırayla tut ve çek.', ara: 'Biri sağlam, 1/2. Şimdi öbür kalın teli çek.', neden: 'Kalın tel sert olduğu için vidayı kendi ağırlığıyla zorlar. Bir saat sonra vidaları bir kez daha sıkmak iyidir.', bak: 'B+ ve B− vidalarını bir saat sonra yeniden sık: yeni tel biraz ezilir.',
    bekle: [{ tur: 'cek', nesne: 'd:g13-arti', hedef: 'bts:B+', sonuc: { 'cek2/arti': 1 }, oldu: 'Kalın tel yerinde kaldı.' }, { tur: 'cek', nesne: 'd:g13-eksi', hedef: 'bts:B-', sonuc: { 'cek2/eksi': 1 }, oldu: 'Kalın tel yerinde kaldı.' }], tamam: 'İki kalın tel de sağlam.' },
  { id: 'gecir-besleme', asama: 3, tur: 'yol', kamera: K.kesik, canli: ['katOn', 'katArka', 'g13'], gizle: [], basta: { kat: 'var' }, talimat: 'Üst kat yerinde. Kalın iki teli tut, halkaları izleyerek arkaya götür.', bilgi: 'Üst katı hâlâ VİDALAMA, ölçümde yeniden kalkacak.',
    neden: 'Teller plakanın önündeki açıklıktan çıkar, gövde direğinin solundan arkaya gider. Plaka kenarına ve direğe sürtmemeli. Yol bizim önerimiz: kayıtta çizilmiş bir yol yok.', bak: 'Kalın teller açıklığın kenarına sürtüyor mu? Sürtüyorsa kenara lastik geçit tak.',
    bekle: [{ tur: 'gecir', nesne: 'gdemet', hedef: 'halka:9', sonuc: { gyol: 1 } }, { tur: 'gecir', nesne: 'gdemet', hedef: 'halka:10', sonuc: { gyol: 2 } }, { tur: 'gecir', nesne: 'gdemet', hedef: 'halka:11', sonuc: { gyol: 3 }, gorus: { kamera: K.arka } }], tamam: 'İki uç baraların üstünde.', iska: 'Teller elinden çıktı. Uçlarını yeniden tut, parlayan halkaya kadar götür.' },

  // ---- 4 Baraya bağla
  { ...g4, id: 'pabuc-tak', tur: 'tak', kamera: K.basma, basta: { 'soyuk3/arti': 8 }, talimat: 'Kırmızının ucunu soyduk. Sarı pabucu tut ve bu uca geçir.', bilgi: 'Gerçekte önce turuncu işaret makaronunu tele geçir. Pabuçtan sonra girmez.', neden: 'Sarı pabuç 12-10 AWG tel içindir. Bizim telimiz 12 AWG, aralığın ince ucunda: önce bir artık parçada dene. İçindeki 5,3 mm delik M5 saplamaya geçer. Metal uç kovanın içini doldurmalı, dışarıda damar kalmamalı.', bak: 'Sarı pabuç 12-10 AWG tel içindir, bizim tel 12 AWG. Pakette 4-6 mm² yazabilir, aynı pabuçtur. Bir parçada dene: sık, kuvvetle çek, çıkıyorsa kullanma. Mavi pabuca geçme.',
    bekle: [{ tur: 'pabuc', nesne: 'pabuc:arti', hedef: 'd:g13-arti', sonuc: { 'pabuc/arti': 'telde' } }], tamam: 'Metal uç kovanın içinde.', ret: { '*': 'Pabuç kırmızı telin ucuna geçecek.' }, iska: 'Pabuç uca denk gelmedi. Arkasındaki sarı kovanı mavi halkaya getir.' },
  { ...g4, id: 'pabuc-bas', tur: 'tak', kamera: K.basma, talimat: 'Sıkma pensesinde üç yuva var. Pabucu SARI noktalı yuvaya koy.', neden: 'Yuvanın rengi pabucun rengiyle aynı olmalı. Küçük yuva kovanı ezer ve teli keser, büyük yuva gevşek bırakır.',
    bekle: [{ tur: 'yuva', nesne: 'd:g13-arti', hedef: 'agiz:sari', sonuc: { 'pabuc/arti': 'yuvada' } }, { tur: 'cek', nesne: 'pensesap', hedef: 'basili', sonuc: { 'pabuc/arti': 'basili' }, talimat: 'Pabuç yuvada. Pensenin oynayan sapını tut, öbür sapa doğru çek.' }], tamam: 'Pense sonuna kadar kapandı ve açıldı. Pabuç basıldı.',
    ret: { '>agiz:mavi': 'Burası mavi yuva, daha ince tel için. Sarı pabucu ezer, teli keser.', '>agiz:kirmizi': 'Burası kırmızı yuva, en ince tel için. Sarı pabuç buraya sığmaz, zorlarsan kırılır.' }, iska: 'Pabuç yuvaya girmedi. Kovanı mavi halkadaki sarı yuvaya getir.' },
  { ...g4, id: 'pabuc-dene', tur: 'dene', kamera: K.basma, talimat: 'Pabuçtan tut ve telden ayırmaya çalış. Çıkmamalı.', neden: 'İyi basılmamış pabuç elde çıkar. Robotta çıkarsa 12 V taşıyan uç boşta sallanır.',
    bekle: [{ tur: 'cek', nesne: 'd:g13-arti', hedef: 'pabuc', sonuc: { 'cek2/pabuc': 1 } }], tamam: 'Pabuç tuttu.' },
  { ...g4, id: 'arti-bara', tur: 'tak', kamera: K.bara, basta: { 'pabuc/eksi': 'basili' }, talimat: 'Kırmızının pabucunu A2 saplamasına geçir.', bilgi: 'Bara, aynı elektriği birçok kabloya dağıtan parça: A barası 12 V, Y barası toprak. Küçük resim arkadan görünüş: orada A2 sağdan ikinci.',
    neden: 'A barasının dört saplaması küçük köprülerle birbirine bağlıdır; köprüler takılı gelir. Numaralar ÖNDEN bakınca soldan sağa gider, arkadan çalışırken ters görünür. A2 sağ sürücünün yeri. Kalın pabuç altta durur, sonra ince telli olanlar gelir. Bu saplamaya ileride G16 kablosu da gelecek; o zaman somun sökülüp onun pabucu üste konur.', bak: 'A ve Y köprüleri birbirine çok yakın, arada yaklaşık 3 mm var. Birbirine değmiyorlar mı?',
    bekle: [{ tur: 'bagla', nesne: 'd:g13-arti', hedef: 'bara:A2', sonuc: { 'b/g13-arti': 'bara:A2' } }], tamam: 'Pabuç saplamada, tel sol öne çıkıyor.', iska: 'Pabuç saplamaya geçmedi. Halkanın deliğini mavi halkaya getir.' },
  { ...g4, id: 'arti-somun', tur: 'tak', kamera: K.bara, alet: 'anahtar8', talimat: 'Sırayla üstüne koyacağız. Önce düz pulu A2 saplamasına geçir.', neden: 'Düz pul baskıyı yayar, yaylı pul somunun gevşemesini önler. Bu yüzden sıra hep aynı: pabuç, düz pul, yaylı pul, somun.',
    bekle: [{ tur: 'pul', nesne: 'pul:duz', hedef: 'sap:A2', sonuc: { 'yigin/A2': 1 } }, { tur: 'pul', nesne: 'pul:yayli', hedef: 'sap:A2', sonuc: { 'yigin/A2': 2 }, talimat: 'Şimdi yaylı pul. Kesik halkayı aynı saplamaya geçir.' }, { tur: 'pul', nesne: 'pul:somun', hedef: 'sap:A2', sonuc: { 'yigin/A2': 3 }, talimat: 'En üste somun gelir.' },
      { tur: 'sik', nesne: 'alet:anahtar8', hedef: 'somun:A2', sonuc: { 'yigin/A2': 4 }, talimat: '8 mm anahtarı somuna oturt, sağa çevirip sık.' }], ret: { '*': 'Burası başka saplama. Kırmızı pabucun durduğu A2’ye koy.' }, tamam: 'Yaylı pul düzleşti, somun sıkı.', iska: 'Saplamaya denk gelmedi. Mavi halkadaki saplamanın ucuna getir.' },
  { ...g4, id: 'eksi-bara', tur: 'tak', kamera: K.baraY, talimat: 'Siyahın pabucunu biz bastık. Y2 saplamasına geçir.', bilgi: 'Pulları ve somunu bu kez biz takıp sıkıyoruz.', neden: 'Y barası toprağın toplandığı yer, beş saplaması var. Y2 sağ sürücünün dönüş yeri. Siyah yanlışlıkla A barasına girerse akü kısa devre olur.',
    bekle: [{ tur: 'bagla', nesne: 'd:g13-eksi', hedef: 'bara:Y2', sonuc: { 'b/g13-eksi': 'bara:Y2', 'yigin/Y2': 4 } }], tamam: 'Siyah Y2’de, somunu sıkı.', iska: 'Pabuç saplamaya geçmedi. Halkanın deliğini mavi halkaya getir.' },
  { ...g4, id: 'dene-bara', tur: 'dene', serbest: true, kamera: K.bara, talimat: 'İki pabucu sırayla tut ve çek. Saplamada dönmemeli.', ara: 'Biri sağlam, 1/2. Şimdi öbür pabucu çek.', neden: 'Pabuç saplamanın çevresinde dönüyorsa somun gevşektir. Gevşek bağlantı ısınır.',
    bekle: [{ tur: 'cek', nesne: 'd:g13-arti', hedef: 'bara:A2', sonuc: { 'cek2/a2': 1 }, oldu: 'Pabuç dönmedi.' }, { tur: 'cek', nesne: 'd:g13-eksi', hedef: 'bara:Y2', sonuc: { 'cek2/y2': 1 }, oldu: 'Pabuç dönmedi.' }], tamam: 'İkisi de kıpırdamadı.' },

  // ---- 5 Akım ucu: ölçmeden takılmaz
  { id: 'olc-is', asama: 5, tur: 'kadran', alet: 'multimetre', kamera: K.is, canli: bts, gizle: UST, talimat: 'Akım ucunu takmadan önce direncini ölçeceğiz. Düğmeyi Ω bölümündeki 20k’ya çevir.', bilgi: 'Ekrandaki 10 kΩ örnek. Bu kartların çoğunda böyle bildiriliyor, bazılarında 1 kΩ. Lale’nin kartı daha ölçülmedi.',
    neden: 'R_IS ve L_IS motorun çektiği akımı küçük bir gerilimle bildirir. Direnç büyükse ESP32’nin pinine fazla gerilim gider. Bu yüzden değer önce ölçülür, proje sorumlusuna bildirilir, tel ondan sonra takılır. 20k kademesinde 10.00 görmek 10 kΩ, 1.00 görmek 1 kΩ demektir. Üst katı ölçüm için yine kenara aldık.', bak: 'Akım uçlarını 20k’da ölç, yaz ve bildir: R_IS ile GND, L_IS ile GND, R_IS ile L_IS arası.',
    teyit: { soru: 'Kendi kartında R_IS ve L_IS için ne okudun? Not ettiğin iki sayıyı yaz.', deger: 'örnek: 10.00 ve 10.00', farkli: 'Değeri bildir. Arayüz kartındaki dirençler buna göre seçilecek.' }, basta: { kat: 'yok' },
    bekle: [{ tur: 'cevir', nesne: 'kadran', hedef: 'ohm20k', sonuc: { kadran: 'ohm20k' } }, kir('prob:siyah', 'Önce aleti dene. Kırmızı ucu siyah uca değdir, 0.00 görmelisin.', null, { ohm: [0, 1] }, '0.00: alet ve kabloları sağlam.'), siy('bts:GND', 'Siyah ucu sinyal başlığındaki GND pinine değdir.'), kir('bts:R_IS', 'Kırmızı ucu R_IS pinine değdir ve sayıyı oku.', null, { ohm: [8000, 12000] }, 'R_IS: 10.00, yani 10 kΩ. Kendi sayını yaz.'),
      kir('bts:L_IS', 'R_IS 10.00 çıktı, sayı ekranda duruyor. Yazdıysan kırmızı ucu L_IS pinine götür.', null, { ohm: [8000, 12000] }, 'L_IS: 10.00, bu da 10 kΩ. Bunu da yaz.'), sus('bts:R_IS', 'L_IS de 10.00 çıktı. Kırmızı uç dursun, siyah ucu R_IS pinine değdir.', null, { ekran: '1' })], sonuc: { prob: {} }, iste: 'Etiketi yanan pine değdir.', iska: PROB_ISKA,
    beklenen: { ekran: '1' }, tamam: 'Ekran {ekran}: iki akım ucu kartta birbirine bağlı değil. Örnekte ikisi de toprağa 10 kΩ.', farkli: '1.00 görürsen direnç 1 kΩ’dur, onu yaz. R_IS ya da L_IS’te 1 kalırsa önce ucun pine değdiğini denetle; yine 1 ise “direnç yok” diye bildir. Son ölçümde 1 ya da iki sayının toplamı (≈20 ya da ≈2) çıkarsa ayrıdırlar. 0.00 çıkarsa birleşiktir. Onay gelmeden teli takma.' },
  { id: 'etiketle', asama: 5, tur: 'tak', kamera: K.is, canli: [...bts, 'sinyal'], gizle: UST, basta: { kadran: 'kapali', istel: 1 }, talimat: 'Çatallı mavi tel akım telidir. Üstüne “IS · bekle” etiketini tak.', bilgi: 'Bu tel bugün hiçbir yere takılmıyor. Direnç onaylanana kadar boşta kalacak.', neden: 'Değer onaylanmadan takılırsa ESP32’nin pini yanabilir. Etiket olmazsa başkası boş pini görüp teli takar. Tel plakanın üstünde, iki ucu da boşta durur.', bak: 'Akım teli (IS) boşta ve etiketli. Direnç değeri onaylanınca takılacak.',
    bekle: [{ tur: 'etiket', nesne: 'etiket', hedef: 'd:is', sonuc: { etiket: 1 } }], tamam: 'Etiketli. Bu tel onay bekliyor.', iska: 'Etiket tele denk gelmedi. Mavi halkadaki yere getir.' },

  // ---- 6 Sinyal
  ...SINYAL.map(([k, h, yazi, talimat, neden, es]) => ({ ...g6, id: 'surucu-' + k, tur: 'tak', talimat, neden, iska: PIN_ISKA, ...(k === 'gnd' && { basta: { sinyal: 1 }, bilgi: 'Ekranda GND arka sırada, VCC tam önünde; takarken kartındaki yazıya bak.' }), ...(k === 'in1' && { bilgi: 'Kartında RPWM yerine IN1 ya da EN1 yazıyorsa dur ve sor.' }), ...(k === 'en' && { bilgi: 'İki dişi uç yan yana durur, aynı anda girer.' }),
    bekle: [{ tur: 'bagla', nesne: 'd:' + k, hedef: h, esdeger: es, sonuc: { ['a/' + k]: h } }], tamam: k === 'en' ? 'Çatalın iki ucu da yerinde.' : `${yazi} tamam.` })),
  { id: 'gecir-sinyal', asama: 6, tur: 'yol', kamera: K.sinkesik, canli: ['katOn', 'esp', 'ara', 'sinyal'], gizle: ARKA, basta: { kat: 'var' }, talimat: 'Üst kat yerine kondu. Beş ince teli açıklıktan yukarı geçir.', neden: 'İki komut teli ESP32’ye, üçü arayüz kartına gider. Kalın 12 V tellerinden birkaç santim uzakta tut: motor akımı ince tellere parazit bindirir.', bilgi: 'Arayüz kartı daha yapılmadı. Buradaki yeri örnektir.',
    bekle: [{ tur: 'gecir', nesne: 'sindemet', hedef: 'halka:12', sonuc: { syol: 1 } }, { tur: 'gecir', nesne: 'sindemet', hedef: 'halka:13', sonuc: { syol: 2 } }], tamam: 'Beş tel üst katta.', iska: 'Teller elinden çıktı. Uçlarını yeniden tut, parlayan halkaya kadar götür.' },
  ...UST_PIN.map(([k, h, yazi, kam, talimat, neden]) => ({ id: 'ust-' + k, asama: 6, tur: 'tak', kamera: K[kam], canli: ['katOn', kam, 'sinyal'], gizle: ARKA, talimat, neden, iska: PIN_ISKA, bekle: [{ tur: 'bagla', nesne: 'd:' + k, hedef: h, sonuc: { ['b/' + k]: h } }], tamam: `${yazi} tamam.` })),

  // ---- 7 Ölç
  { ...g7, id: 'fisler', tur: 'ayir', ...G_ON, talimat: 'Ölçmeden önce iki motorun fişini de çıkaracağız. Önce ön motorun beyaz fişini çek.', bilgi: 'Bu aşamada {olc} dokunuş var. Kaçıncıda olduğun kartın üstünde yazar.', neden: 'Motorun içindeki sargı iki teli birbirine bağlar. Fişler takılı kalırsa kopuk ya da vidaya girmemiş bir tel, öbür motorun üstünden sağlam görünür.',
    bekle: [{ tur: 'cek', nesne: 'onfis', hedef: 'ayrik', gorus: G_ON, sonuc: { onfis: 'cikik' } }, { tur: 'cek', nesne: 'arkafis', hedef: 'ayrik', gorus: G_ARKA, sonuc: { fis: 'cikik' }, talimat: 'Şimdi arka motorun fişini de gövdesinden tut ve çek.' }], tamam: 'İki motor da ayrıldı.' },
  { ...g7, id: 'kadran-ses', tur: 'kadran', alet: 'multimetre', ...G_BARA, talimat: 'Ölçü aletinin düğmesini tut. Ses işaretine kadar çevir.', bilgi: 'Ekrandaki 1, “iki uç arasında yol yok” demektir.', neden: 'Siyah kablo COM yuvasına, kırmızı kablo VΩ yuvasına takılır. Sessizlik ancak iki ucun da metale değdiğini biliyorsan bir şey söyler. O yüzden hep önce ötmesi gerekeni ölçüyoruz.',
    bekle: [{ tur: 'cevir', nesne: 'kadran', hedef: 'ses', sonuc: { kadran: 'ses' } }, { tur: 'olc', nesne: 'prob:kirmizi', hedef: 'olc:prob:siyah', beklenen: { bip: true }, sonuc: { 'prob/kirmizi': 'olc:prob:siyah' }, talimat: 'Alet sağlam mı, dene. Kırmızı ucu siyah uca değdir, ötmeli.' }], sonuc: { prob: {} },
    beklenen: { bip: true }, tamam: 'Öttü: alet ve kabloları sağlam.', farkli: 'Ötmezse aletin piline, düğmesine ve kabloların yuvasına bak. Alet ötmeden ölçüme geçme.', iska: 'Uçlar birbirine değmedi. Kırmızı iğneyi siyah iğnenin ucuna getir.' },
  { ...g7, id: 'olc-besleme', tur: 'prob', gezdir: true, alet: 'multimetre', ...G_BARA, talimat: 'Kalın telleri baştan sona ölçüyoruz. Siyah ucu A2 saplamasının tepesine değdir.', bilgi: 'Üst kat, altındaki işi göresin diye görünmez oluyor. Gerçekte telleriyle birlikte yana yatır.',
    neden: 'A2’den B+’ya, Y2’den B−’ye yol olmalı. Kırmızı ile siyah ya da iki vida çifti karıştıysa burada ötmez; sürücü yanmadan anlarsın. B+ ile M+ yer değiştirdiyse bu ölçüm onu göstermez, yazıyı ikinci bir kişi de okusun. Bu ölçümü ileride yinelersen önce sürücünün ince GND fişini çıkar: arayüz kartı baraya bağlandıysa toprak o telin üstünden de öter, B− ile GND denemesi de seni yanıltır.',
    bekle: [siy('bara:A2', '', G_BARA), kir('bts:B+', 'Telin öbür ucundayız, sürücüde. Kırmızı ucu B+ vidasına değdir, ötmeli.', G_BTS, true, 'Öttü, 1/3. A2’den B+’ya yol sağlam.'), siy('bts:B-', 'Sıra kalın siyahta. Siyah ucu B− vidasına değdir.', G_BTS), kir('bts:GND', 'Siyah uç kalsın, kırmızı ucu sürücünün GND pinine değdir: ötmeli. Ötmezse o vida B− değildir.', G_GND, true, 'Öttü, 2/3. Bu vida gerçekten B−.'), kir('bara:Y2', 'Kırmızı ucu Y2 saplamasının tepesine değdir. Bu da ötmeli.', G_BARA, true)], sonuc: { prob: {} }, iste: 'Etiketi yanan yere değdir.', iska: PROB_ISKA,
    beklenen: { bip: true }, tamam: 'Üçü de öttü: kalın teller sağlam, toprak gerçekten B−’de.', farkli: 'Ötmezse elektrik verme. Kartta B− ile GND aynı yerdir: bu ikisi ötmezse o vida B− değildir, kartın ALT yüzündeki yazıyı yeniden oku. Baralar ötmezse kırmızı ile siyahın yerine, pabuçlara ve vidalara bak.' + ONAR },
  { ...g7, id: 'olc-motor', tur: 'prob', gezdir: true, alet: 'multimetre', ...G_BTS, talimat: 'Aynı vidaya giren iki kırmızıyı ayrı ayrı ölçüyoruz. Siyah ucu M+ vidasına değdir.', neden: 'İki fiş de çıkık, o yüzden her tel tek başına ölçülür. Biri vidaya girmediyse onun fişinde ses çıkmaz. Telin kılıfı elektrik geçirmez: iğneyi fişin deliğindeki metale değdir.',
    bekle: [siy('bts:M+', '', G_BTS), kir('on:kirmizi', 'Kırmızı ucu ÖN fişte kırmızı telin deliğine değdir, ötmeli.', G_ON, true, 'Öttü, 1/4. Ön motorun kırmızısı vidada.'), kir('fis:kirmizi', 'Şimdi ARKA fişte kırmızı telin deliğine değdir. Bu da ötmeli.', G_ARKA, true, 'Öttü, 2/4. Arka motorun kırmızısı da vidada.'), siy('fis:beyaz', 'Sıra beyazlarda. Siyah ucu aynı ARKA fişte beyaz telin deliğine değdir.', G_ARKA), kir('bts:M-', 'Kırmızı ucu sürücüde M− vidasına değdir, ötmeli.', G_BTS, true, 'Öttü, 3/4. Arka motorun beyazı vidada.'), sus('on:beyaz', 'Kırmızı uç M−’de kalsın. Siyah ucu ÖN fişte beyaz telin deliğine değdir: ötmeli.', G_ON, true)], sonuc: { prob: {} }, iste: 'Etiketi yanan yere değdir.', iska: PROB_ISKA,
    beklenen: { bip: true }, tamam: 'Dördü de öttü: iki motorun telleri aynı vidalarda.', farkli: 'Ötmeyen tel vidaya girmemiş ya da kopuk. Vidayı gevşet, iki teli yeniden bur ve tak.' + ONAR },
  { ...g7, id: 'olc-yalitim', tur: 'prob', gezdir: true, alet: 'multimetre', ...G_SASE, talimat: 'Robotun gövdesine elektrik kaçıyor mu? Siyah ucu şasenin vidasına değdir, ikinci bir kişi orada bastırsın.', bilgi: 'Alüminyumun kaplı yüzeyi elektrik geçirmez, ucu hep vida başına değdir.',
    neden: 'Önce iki vida arasında ses duyarız: siyah uç gerçekten şasede demektir. Sonra dört ince telin deliğine, motor vidalarına ve 12 V barasına bakarız. Biri öterse o telin makaronu ya da kılıfı açılmış, metale değiyordur. En sonda siyah uç kaymış mı diye yeniden denetleriz.',
    bekle: [siy('sase', '', G_SASE), kir('sase2', 'Kırmızı ucu yandaki öbür şase vidasına değdir, ötmeli.', G_SASE, true, 'Öttü: siyah uç şasede. Şimdi sessizlik anlamlı.'), ...YALITILAN.map((t, i) => kir('on:' + t, `Ön fişte ${RENK[t]} telin deliğine değdir. Ötmemeli.`, G_ON, false, `${Buyuk(RENK[t])}: ses yok, ${i + 1}/7.`)),
      ...['M+', 'M-'].map((v, i) => kir('bts:' + v, `${i ? 'Yanındaki' : 'Siyah uç şasede kalsın. Kırmızı ucu sürücüde'} ${v.replace('-', '−')} vidasına değdir${i ? '. Bu da ötmemeli' : ': ötmemeli'}.`, G_BTS, false, `${v.replace('-', '−')}: ses yok, ${i + 5}/7.`)), kir('bara:A2', 'Kırmızı ucu A2 saplamasına değdir. 12 V gövdeye değmesin: ötmemeli.', G_BARA, false, 'A2: ses yok, 7/7.'), kir('sase2', 'Siyah uç hâlâ yerinde mi? Kırmızı ucu öbür şase vidasına yeniden değdir, ötmeli.', G_SASE, true)], sonuc: { prob: {} }, iste: 'Etiketi yanan yere değdir.', iska: PROB_ISKA,
    beklenen: { bip: true }, tamam: 'Yeniden öttü, yedisi sustu: gövdeye elektrik kaçmıyor.', farkli: 'İki şase vidası ötmezse başka bir vida başı dene ya da görünmeyen bir yerde kaplamayı kazı; ötmeden sessizliğe güvenme. Öbürlerinden biri sürekli öterse elektrik verme; o telin makaronunu ve kılıfını yenile.' + ONAR },
  { ...g7, id: 'olc-sinyal', tur: 'prob', gezdir: true, alet: 'multimetre', ...G_ESP, talimat: 'İnce telleri baştan sona ölçüyoruz. Siyah ucu ESP32’de D27 pinine değdir.', bilgi: 'Takılı dişi ucun arkasındaki metale değdir. Teli sökme.',
    neden: 'Her tel doğru iki pini mi bağlıyor, burada anlaşılır. VCC ile GND ya da RPWM ile LPWM yer değiştiyse ses çıkmaz. Çatalın iki ucu ayrı ölçülür: biri boşta kalırsa sürücünün yarısı çalışmaz.',
    bekle: [...SIN_OLC.flatMap(([p, h, yazi, g], i) => { const pinde = `sürücüde ${ad(p)} pinine değdir`, ust = `${h.startsWith('esp') ? 'ESP32’de' : 'arayüz kartında'} ${ad(h)} pinine değdir`, oldu = `${yazi}: öttü, ${i + 1}/6.`; return i % 2 ? [siy(p, `Siyah ucu ${pinde}.`, G_PIN), kir(h, `Kırmızı ucu ${ust}, ötmeli.`, g, true, oldu)] : [siy(h, i ? `Siyah ucu ${ust}.` : '', g), kir(p, `Kırmızı ucu ${pinde}, ötmeli.`, G_PIN, true, oldu)]; /* sıra, kamera en az uçsun diye iki yönlü */ }), kir('bts:L_EN', 'Siyah uç EN pininde kalsın. Çatalın öbür ucuna, L_EN pinine değdir: ötmeli.', G_PIN, true)], sonuc: { prob: {} }, iste: 'Etiketi yanan pine değdir.', iska: PROB_ISKA,
    beklenen: { bip: true }, tamam: 'Altısı da öttü: her ince tel doğru iki pinde.', farkli: 'Ötmeyen tel yanlış pinde ya da kopuk. İki ucundaki yazıyı yeniden oku.' + ONAR },
  { ...g7, id: 'olc-komsu', tur: 'prob', gezdir: true, alet: 'multimetre', ...G_BTS, talimat: 'Şimdi susması gerekenler. Kırmızı ucu M+ vidasına değdir, ikinci bir kişi orada bastırsın.', bilgi: 'Bir anlık “bip” ya da sayı sorun değil; ses sürer ya da sayı ekranda kalırsa dur.',
    neden: 'B+ ile B− arasında yol varsa akü bağlanınca kısa devre olur. B+ ile M+ arasında yol varsa motorlar hemen, denetimsiz döner. M+ ile M− yan yana, ikisine de ikişer tel giriyor: taşan damar en çok burada olur. Kırmızı ucu hep artı tarafta tutuyoruz; ters tutarsan sürücünün içindeki diyotlar ekrana sayı yazdırır.' + DENENMEDI,
    bekle: [koy('bts:M+', '', G_BTS), sus('bts:M-', 'Siyah ucu yanındaki M− vidasına değdir, sürekli ötmemeli. Duran ucun vidaya bastığını gözünle denetle.', G_BTS, false, 'M+ ile M−: ses yok, 1/6.'), sus('bts:B-', 'Kırmızı uç kalsın, vidaya bastığını gözünle denetle. Siyah ucu B− vidasına değdir: ötmemeli.', G_BTS, false, 'M+ ile B−: ses yok, 2/6.'), kir('bts:M-', 'Siyah uç B−’de kalsın, vidaya bastığını gözünle denetle. Kırmızı ucu M− vidasına değdir: ötmemeli.', G_BTS, false, 'M− ile B−: ses yok, 3/6.'), kir('bts:B+', 'Kırmızı ucu B+ vidasına değdir. Sürekli ötmemeli.', G_BTS, false, 'B+ ile B−: ses yok, 4/6.'),
      sus('bts:M+', 'Kırmızı uç artık hep B+’da duracak. Siyah ucu M+ vidasına değdir: ötmemeli.', G_BTS, false, 'B+ ile M+: ses yok, 5/6.'), sus('bts:M-', 'Siyah ucu M− vidasına değdir. Yine ötmemeli.', G_BTS, false, 'B+ ile M−: ses yok, 6/6.'), { ...sus('bara:A2', 'Kırmızı uç hâlâ B+ vidasında mı? Siyah ucu A2 saplamasına değdir, ötmeli.', G_BARA, true), bilgi: 'Bu kez ses SÜRMELİ: kırmızı uç kaymamış demektir.' }], sonuc: { 'prob/siyah': null }, iste: 'Etiketi yanan vidaya değdir.', iska: PROB_ISKA,
    beklenen: { bip: true }, tamam: 'A2 öttü, altısı sustu: uçlar kaymadıysa dört vida birbirine değmiyor.', farkli: 'A2 ötmezse kırmızı uç kaymıştır, bu ölçümü baştan yap. Öbürlerinden biri sürekli öterse elektrik verme; klemensten taşan damar var mı bak, teli söküp yeniden tak. ' + SAYI + ONAR },
  { ...g7, id: 'olc-12v', tur: 'prob', gezdir: true, alet: 'multimetre', ...G_PIN, talimat: '12 V ince pinlere değmemeli. Kırmızı uç B+’da kalsın, siyah ucu VCC pinine değdir: ötmemeli.', bilgi: 'Ses sürer ya da ekranda sayı kalırsa dur; kırmızı ucu ikinci bir kişi vidaya bastırsın.',
    neden: 'İnce pinlerden birine 12 V değerse ESP32 ve arayüz kartı birlikte yanar. En sonda kırmızı ucu yeniden denetliyoruz: A2 ötüyorsa uç yerinden kaymamış demektir.' + DENENMEDI,
    bekle: [...['VCC', 'GND', 'RPWM', 'LPWM', 'R_EN', 'L_EN', 'R_IS', 'L_IS'].map((p, i) => sus('bts:' + p, i ? `${p} pinine değdir. Ötmemeli.` : '', G_PIN, false, `${p}: ses yok, ${i + 1}/8.`)), { ...sus('bara:A2', 'Kırmızı uç hâlâ B+ vidasında mı? Siyah ucu A2 saplamasına değdir, ötmeli.', G_BARA, true), bilgi: 'Bu kez ses SÜRMELİ: kırmızı uç kaymamış demektir.' }], sonuc: { prob: {} }, iste: 'Etiketi yanan yere değdir.', iska: PROB_ISKA,
    beklenen: { bip: true }, tamam: 'Sekiz pin sustu, A2 öttü: şu anda 12 V ince pinlere değmiyor.', farkli: 'A2 ötmezse kırmızı uç kaymıştır, bu ölçümü baştan yap. İnce pinlerden biri sürekli öterse elektrik verme; o pinin çevresinde metal parçası ara. ' + SAYI + ONAR },
  { ...g7, id: 'olc-5v', tur: 'prob', serbest: true, alet: 'multimetre', ...G_PIN, talimat: 'Kırmızı ucu VCC, siyah ucu GND pinine değdir. Sürekli ötmemeli.', neden: 'İkisi birbirine değiyorsa 5 V hattı kısa devre olur ve ESP32’yi besleyen düşürücü kapanır. Bu iki pine az önce ses duyarak değdin.',
    bekle: [['kirmizi', 'VCC'], ['siyah', 'GND']].map(([p, u]) => ({ tur: 'olc', nesne: 'prob:' + p, hedef: 'olc:bts:' + u, sonuc: { ['prob/' + p]: 'olc:bts:' + u } })), sonuc: { prob: {} }, iste: 'Etiketi yanan pine değdir.', iska: PROB_ISKA,
    beklenen: { bip: false }, tamam: 'Ses yok: 5 V ile toprak birbirine değmiyor.', farkli: 'Sürekli öterse elektrik verme; VCC ile GND uçlarını çıkarıp yeniden tak.' + ONAR },
  { ...g7, id: 'dene-son', tur: 'dene', serbest: true, ...G_BTS, basta: { kadran: 'kapali' }, talimat: 'Ölçüm bitti. Üst kat son kez kapanmadan iki kalın teli yeniden çek.', bilgi: 'Çıkarsa yeniden tak, sık ve ölçümleri baştan yap.', ara: 'Biri sağlam, 1/2. Şimdi öbür kalın teli çek.', neden: 'Üst katı kaldırıp indirdikçe kalın ve sert tel B+ ile B− vidalarını zorlar. Kat kapanınca bu vidalara bir daha kolay ulaşamazsın.',
    bekle: [{ tur: 'cek', nesne: 'd:g13-arti', hedef: 'bts:B+', sonuc: { 'cek2/arti2': 1 }, oldu: 'Kalın tel yerinde kaldı.' }, { tur: 'cek', nesne: 'd:g13-eksi', hedef: 'bts:B-', sonuc: { 'cek2/eksi2': 1 }, oldu: 'Kalın tel yerinde kaldı.' }], tamam: 'İki kalın tel hâlâ sağlam.' },
  { ...g7, id: 'fisler-geri', tur: 'tak', ...G_ON, talimat: 'Motor fişlerini geri takıyoruz. Önce ön motorun fişini yuvasına tak.', neden: 'Bu fişleri ölçüm için biz çıkarmıştık. Unutulursa o tekerlek dönmez.',
    bekle: [{ tur: 'tak', nesne: 'onfis', hedef: 'onmotor:soket', gorus: G_ON, sonuc: { onfis: 'takili' } }, { tur: 'tak', nesne: 'arkafis', hedef: 'arkamotor:soket', gorus: G_ARKA, sonuc: { fis: 'takili' }, talimat: 'Arka motorun fişini de geri tak.' }], tamam: 'İki motor da yerine bağlandı.', iska: 'Fiş yuvaya denk gelmedi. Ağzını mavi halkaya getir.' },

  // ---- 8 Son
  { id: 'son2', asama: 8, tur: 'gez', kamera: { konum: [10, 252, 420], bak: [52, 138, 196] }, canli: ['bts', 'teller', 'g13', 'sinyal', 'bara', 'ara', 'esp', 'katArka', 'katOn', 'sase'], gizle: [], talimat: 'Işığı tut ve basılı tut. 12 V’un yolunu sürücüden baraya kadar izle.', neden: 'Her telin iki ucunu gözle izlemek, ölçümün göremediği şeyleri yakalar: sürten kenar, gerilmiş tel, unutulmuş alet.',
    bekle: [{ tur: 'gez', nesne: 'isik', hedef: 'yol:G13', sonuc: { gez: 1 } }], tamam: 'Hepsi yerinde.', iska: 'Işık kaldığı yerde bekliyor. Yeniden tut, devam etsin.' },
];

{ const f = ADIMLAR.find((a) => a.id === 'fisler'); f.bilgi = f.bilgi.replace('{olc}', ADIMLAR.filter((a) => a.asama === 7).flatMap((a) => a.bekle).filter((b) => b.tur === 'olc').length); }

export const GEZI = [[0.0, 'B+: 12 V sürücüye buradan giriyor. Yanındaki M+ vidasında iki motorun kırmızısı var.'], [0.2, 'Kalın teller öndeki açıklıktan üst kata çıkıyor.'], [0.45, 'Gövde direğinin solundan arkaya gidiyor.'], [0.72, 'Toprak barasının üstünden geçiyor, ona değmiyor.'], [0.9, 'A2: kalın pabuç altta, üstünde düz pul, yaylı pul ve somun.']];

/** Bitiş kartının kalıcı bölümü: robot HÂLÂ enerjiye hazır değil */
export const ELEKTRIK = {
  baslik: 'Elektrik vermeden önce', giris: 'Robot HÂLÂ elektriğe hazır değil. Önce bunlar yapılacak:',
  sira: ['Aşağıdaki bakılacakların hepsine baktın.', 'Güç vidalarını bir saat sonra yeniden sıktın, tel boylarını robotta ölçtün.', 'B+ ile M+ karışmasını ölçüm yakalamaz: kartın altındaki yazıyı ikinci bir kişi de okusun.', 'Şase ölçümünü robotta ön raydaki bir vidayla da yinele.', 'Fişler takılıyken M+ ile M− arası ≈2,6 Ω olmalı (hesap); iki motorun telleri de kendi motorunun gövdesiyle ötmemeli.', 'Röle takılmadı: 12 V barası daha beslenmiyor.', 'Sigortalar takılmadı: kısa devrede akımı kesecek bir şey yok.', 'Arayüz kartı yapılmadı. Yapılınca yazılarını karşılaştır, sonra ölç: EN ile 5V ve EN ile GND ötmemeli.', 'IS direnci bildirilip onaylanmadı. Akım teli etiketli ve boşta duracak.', 'Sürücünün uç adları ve EN hattı denenmedi (T3 ve T4 denemeleri).', 'Sol sürücü, güç paneli ve sensörler bağlanmadı.', 'Bunların hepsi bitip ölçülünce boştaki saplamalar kapatılır, üst kat vidalanır, ölçü aleti robottan ayrılır.', 'O gün gelince robot takozda olacak, tekerlekler boşta. En son ana anahtar açılacak. İlk denemede iki sağ teker aynı yöne dönmeli, dönmüyorsa hemen kapat.'],
  uyari: 'O güne kadar akü fişini takma, şarj aletini takma, ana anahtarı OFF’ta bırak.',
};
export function yerBilgisi(a, is) {
  if (!a) return { yazi: SAG_TANIMI, yer: 'bts' }; const k = (is?.gorus || a).kamera || a.kamera;
  if (a.asama === 0) return { yazi: 'Akü fişi: arkada, altta.', yer: 'bak' };
  if (['kapak-siyah', 'isit-kapak', 'kapak-uc', 'katla', 'esle-on'].includes(a.id)) return { yazi: 'Şu an tezgâhtasın. Nokta, bu kablonun robottaki yeri: ön sağ motor.', yer: 'onMotor' };
  if ([K.onfis, K.onalt, K.olcOn, K.sase].includes(k)) return { yazi: 'Ön sağ motor: plakanın altında, önden bakınca sağda.', yer: 'bak' };
  if (k === K.arkafis) return { yazi: 'Arka sağ motor: plakanın altında, arkada.', yer: 'bak' };
  if ([K.basma, K.bara, K.baraY, K.olcBara, K.arka].includes(k)) return { yazi: 'Baralar: üst katta, arkada.', yer: 'bak' };
  if (k === K.esp) return { yazi: 'ESP32: üst katta.', yer: 'bak' }; if (k === K.ara) return { yazi: 'Arayüz kartı: üst katta, önden bakınca solda.', yer: 'bak' };
  if (k === K.kesik || k === K.sinkesik) return { yazi: 'Üst katın önündeki açıklık.', yer: 'bak' };
  return { yazi: a.asama === 8 ? 'Sürücüden baraya giden yol.' : 'Sağ motor sürücüsü: taban plakasının üstünde.', yer: 'bak' };
}
export const DERS = {
  kimlik: 'sag-surucu', no: 2, ad: 'Sağ motor sürücüsü', cumle: 'Ön motoru da bağlar, sürücüye 12 V ve komut tellerini getirir, ölçersin.', anahtar: 'lale-kablaj3d-sag-surucu', surum: 3,
  ASAMALAR, ADIMLAR, ILK, TERIM, GEZI, ELEKTRIK, SAG_TANIMI, yerBilgisi, sonBaslik: 'Sağ motor sürücüsü bağlandı', kural: { uc: /^(bts|esp|ara|bara):/, sebep, dogruMu }, denetle: adimDenetle, veri: (v) => ({ ...v, teller: v.d2.teller, uclar: v.d2.uclar }),
  cadHaric: /^(Bara tutucusu|Bara civatasi|Arayuz karti \(E2\/E3\)$|XL4016 (servo 6 V A|cevre 5 V)|(Pul|Yayli pul|Somun) M5.*(yildiz|anahtarli))/,
};
