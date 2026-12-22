// Birinci ders: arka sağ motor hattı. Ortak kod bu dosyayı bilmez; öbür dersler aynı biçimle yazılır (sondaki DERS nesnesi, liste: dizin.js).
import { sebep, dogruMu, adimDenetle } from '../kurallar.js';
//   kamera: { konum, bak } mm, CAD eksenleri   canli: renkli kalan katman / nesneler   gizle: görünmeyen katmanlar
//   talimat: en çok iki kısa cümle (üretim denetler); bekle[i].talimat varsa sıra ona gelince onun yerine geçer
//   bilgi: kartta görünen kısa satır   neden: isteyene ayrıntı   bak: bitiş listesine giden kontrol   teyit: iş bitince sorulan { soru, farkli }
//   basta: adım başlarken durum yaması   bekle: yapılacak işler { tur, nesne, hedef, sonuc }   sonra: { sure, yazi } iş bitince kısa bekleme
//   ret: 'nesne>hedef', '>hedef' ya da '*' → cevap   iska: boşa bırakınca söylenecek söz   beklenen: ölçümün sağlaması gereken aralık (sınama denetler)
//   bekle[i].gorus: o iş için ayrı { kamera, canli, gizle }   bekle[i].beklenen: o dokunuşta aletin göstermesi gereken   bekle[i].oldu: o dokunuş bitince söz
//   Ölçüm sözlerinde {ekran}: devre.js'in hesapladığı değer. Buraya elle ölçüm değeri yazılmaz.
export const ASAMALAR = ['Güvenlik', 'Tanış', 'Motor fişi', 'Ayır', 'Uzat', 'Geçir', 'Sürücüye tak', 'ESP32’ye tak', 'Ölç', 'Son'];
export const SAG_TANIMI = 'Arka sağ motor: robota önden bakınca sağda, arkada.';

export const ILK = {
  anahtar: 'acik', sarj: 'takili', usb: 'takili', xt60: 'takili', onfis: 'takili', esp32: 'takili',
  yer: { motor: 'tezgah', bts: 'robot', esp: 'robot' }, fis: 'bos', yol: 0, bag: 0, grup: {}, soyuk: {}, uc: {}, vida: { 'M+': 0, 'M-': 0 },
  bagSik: 0, isaret: {}, makaron: null, ek: {}, kat: 'var', uzYol: 0, kadran: 'kapali', prob: {},
};
export const TELLER = ['kirmizi', 'beyaz', 'sari', 'yesil', 'mavi', 'siyah'];

/** Altı noktalı terimler: üstüne gelince tek cümle */
export const TERIM = {
  klemens: 'Telin vidayla sıkıldığı yeşil bağlantı yuvası.', makaron: 'Isınınca büzülüp ekin üstünü saran ince boru.', enkoder: 'Tekerleğin ne kadar döndüğünü sayan küçük kart.',
  GND: 'Toprak: devrenin ortak sıfır noktası.', 'kablo bağı': 'Telleri demet hâlinde tutan plastik kelepçe.', RX2: 'ESP32’de sinyal okuyan bir pinin kart üstündeki adı.', '3V3': '3,3 voltluk besleme çıkışı.', D15: 'ESP32’de sinyal okuyan bir pinin kart üstündeki adı.',
  havya: 'Ucu ısınan lehim aleti.', 'motor sürücüsü': 'ESP32’nin zayıf komutunu motorun gücüne çeviren kart.', sargı: 'Motorun içindeki uzun bakır tel.', 'ölçü aleti': 'Multimetre: iki nokta arasında yol var mı söyler, direnci yazar.', ESP32: 'Robotun hareketini yöneten küçük bilgisayar kartı.',
};

const UST = ['katOn', 'katArka'], ARKA = ['katArka'];
export const K = {
  salter: { konum: [-52, 420, -420], bak: [-86, 262, -204] },
  usb: { konum: [262, 318, 214], bak: [122, 202, 76] },
  aku: { konum: [-70, 300, -440], bak: [-4, 118, -238] },
  tezgah: { konum: [0, 130, 850], bak: [0, -72, 500] },
  fis: { konum: [-235, 0, 640], bak: [-146, -84, 476] },
  ayir: { konum: [-62, 128, 805], bak: [-66, -82, 552] },
  uzat: { konum: [30, 130, 790], bak: [28, -84, 534] },
  ek: { konum: [40, 46, 726], bak: [34, -88, 582] },
  soyEk: { konum: [40, 46, 726], bak: [26, -80, 582] },
  alt: { konum: [-178, 8, -34], bak: [84, 80, -52] },
  teker: { konum: [-120, 22, -40], bak: [140, 72, -146] },
  ust: { konum: [196, 356, 372], bak: [80, 116, 152] },
  klemens: { konum: [66, 272, 338], bak: [64, 146, 198] },
  kesik: { konum: [150, 420, 330], bak: [38, 185, 125] },
  esp: { konum: [112, 330, -90], bak: [82, 200, 52] },
  onfis: { konum: [-120, 18, 62], bak: [116, 72, 142] },
  espCikar: { konum: [150, 372, 300], bak: [66, 204, 84] },
  olcEsp: { konum: [112, 330, -90], bak: [96, 200, 58] },
  olcBts: { konum: [64, 285, 345], bak: [60, 130, 192] },
  olcFis: { konum: [-20, 5, -10], bak: [96, 66, -150] },
};
const tez = ['motor', 'teller', 'fis', 'alet', 'kelepce'], bts = ['bts', 'teller', 'alet'], esp = ['esp', 'teller', 'katOn', 'alet'], guv = ['guvenlik', 'aku', 'katArka'];
const RENK = { kirmizi: 'kırmızı', beyaz: 'beyaz', sari: 'sarı', yesil: 'yeşil', mavi: 'mavi', siyah: 'siyah' };
const Buyuk = (s) => s[0].toLocaleUpperCase('tr') + s.slice(1);

// Motor telinin sürücüye takılışı. Kırmızıda beş hareketin hepsi elle; beyazda soyma ve gevşetme hazır gelir (aynı hareket ikinci kez yaptırılmaz).
const VR = (yazi) => ({ '>vida:B+': 'B+ akünün vidası, ona dokunmuyoruz.', '>vida:B-': 'B− akünün vidası, ona dokunmuyoruz.', '*': `Bu öbür vida. Bize ${yazi} lazım.` });
const g6 = { asama: 6, kamera: K.klemens, canli: bts, gizle: UST };
const SURUCU = [
  { ...g6, id: 'soy-kirmizi', tur: 'soy', alet: 'soyucu', talimat: 'Penseyi kırmızı telin ucuna getir. Kavrayınca dışarı doğru çek.',
    neden: 'Vida yalnız çıplak bakıra basarsa akım iyi geçer. 6-7 mm soy: kısa kalırsa vida kılıfı sıkar, uzun kalırsa bakır dışarıda kalıp yandaki göze değebilir. Pensede 20 yazan yuvayı kullan. Bu uca lehim sürme; lehim vida altında ezilir ve bağlantı zamanla gevşer. Burada 20 AWG tel gösteriliyor; kayıtta 12 AWG yazıyor, kalınlık motor gelince kesinleşecek.',
    bekle: [{ tur: 'soy', nesne: 'alet:soyucu', hedef: 'uz:kirmizi', sonuc: { 'soyuk/kirmizi': 7 } }], tamam: 'Bakır göründü. Gerçek telde damarları parmağınla hafifçe bur.', ret: { '*': 'Şimdi yalnız kırmızı telin ucunu soyuyoruz.' } },
  { ...g6, id: 'gevset-kirmizi', tur: 'vida', alet: 'tornavida', talimat: 'Tornavidayı M+ vidasına oturt. Oku izleyip sola çevir, ağız açılsın.',
    neden: 'Yeşil klemensin içinde metal bir kafes var. Vida sola dönünce kafes açılır ve tel içeri girebilir.',
    bekle: [{ tur: 'gevset', nesne: 'alet:tornavida', hedef: 'vida:M+', sonuc: { 'vida/M+': 1 } }], tamam: 'M+ ağzı açıldı.', ret: VR('M+') },
  { ...g6, id: 'tak-kirmizi', tur: 'tak', talimat: 'Kırmızı telin bakır ucunu M+ ağzına sok.',
    neden: 'Kırmızı tel motorun artı ucu. Tel, klemensin kart kenarına bakan yüzündeki kare ağızdan girer; vida üstte kalır. Gerçek robotta ön sağ motorun kırmızı teli de bu ağza girer, ikisi birlikte sıkılır.',
    bak: 'Klemens iki teli birden sıkıyor mu? Ön ve arka motorun telini ayrı ayrı çekerek dene.',
    bekle: [{ tur: 'bagla', nesne: 'uz:kirmizi', hedef: 'bts:M+', sonuc: { 'uc/kirmizi': 'bts:M+' } }], tamam: 'Bakırın tamamı içeride.' },
  { ...g6, id: 'sik-kirmizi', tur: 'vida', alet: 'tornavida', talimat: 'Şimdi M+ vidasını sağa çevirip sık.', bilgi: 'Klemensin dışında bakır görünmemeli.',
    neden: 'Gevşek vida ısınır, zamanla tel çıkar. Parmak ucuyla sıkı olunca dur, en çok çeyrek tur daha ver; fazlası klemensi kırar. Dışarıda kalan tek bir bakır damarı yandaki B+ gözüne değerse motor sen istemeden döner.',
    bekle: [{ tur: 'sik', nesne: 'alet:tornavida', hedef: 'vida:M+', sonuc: { 'vida/M+': 0 } }], tamam: 'Vida dayandı, tel sıkıştı.', ret: VR('M+') },
  { ...g6, id: 'tak-beyaz', tur: 'tak', basta: { 'soyuk/beyaz': 7, 'vida/M-': 1 }, talimat: 'Beyazı biz soyduk, M− vidasını da gevşettik. Beyaz telin ucunu M− ağzına sok.',
    neden: 'Bu motorda eksi tel BEYAZDIR. Siyah tel enkoderin toprağıdır; “siyah eksidir” alışkanlığı burada yanıltır.',
    bekle: [{ tur: 'bagla', nesne: 'uz:beyaz', hedef: 'bts:M-', sonuc: { 'uc/beyaz': 'bts:M-' } }], tamam: 'Bakırın tamamı içeride.' },
  { ...g6, id: 'sik-beyaz', tur: 'vida', alet: 'tornavida', talimat: 'M− vidasını sağa çevirip sık.', bilgi: 'Klemensin dışında bakır görünmemeli.', neden: 'Aynı ölçü: parmak ucuyla sıkı, sonra en çok çeyrek tur.',
    bekle: [{ tur: 'sik', nesne: 'alet:tornavida', hedef: 'vida:M-', sonuc: { 'vida/M-': 0 } }], tamam: 'Bu da sıkıştı.', ret: VR('M−') },
  { ...g6, id: 'dene-iki', tur: 'dene', serbest: true, talimat: 'İki teli sırayla tut ve çek. Yerinden çıkmamalı.',
    neden: 'Çekme denemesi, iyi görünen ama tutmayan bağlantıyı yakalar. Robot sallanınca çıkacak tel şimdi çıksın.',
    bekle: [{ tur: 'cek', nesne: 'uz:kirmizi', hedef: 'bts:M+', sonuc: { 'cekildi/kirmizi': 1 } }, { tur: 'cek', nesne: 'uz:beyaz', hedef: 'bts:M-', sonuc: { 'cekildi/beyaz': 1 } }], tamam: 'Teller kıpırdamadı. Bağlantı sağlam.' },
];

const PIN = [['siyah', 'esp:GND.sag', 'GND', 'Toprak hep önce takılır. Böylece öbür teller takılırken ortak sıfır noktası hazır olur.', ['esp:GND.sol'], 'Siyah telin ucunu, üstünde GND yazan pine tak. Yazı ESP32’nin üstünde, pinin hizasında.'],
  ['mavi', 'esp:3V3', '3V3', 'Enkoder 3,3 V ile beslenir. Karşı köşedeki VIN pininde 5 V vardır; oraya takılırsa enkoderin sinyali ESP32’ye zarar verir. 3V3 ile GND yan yanadır: bir pin kayarsa ikisi karışır, takmadan önce yazıyı bir daha oku.'],
  ['sari', 'esp:RX2', 'RX2', 'Programda bu pinin adı GPIO16, kartın üstünde ise RX2 yazar. İkisi aynı pindir. Bu hatta 1 kΩ’luk küçük bir direnç vardır, pini korur. Sarı A sinyali, yeşil B sinyali: sayım ters çıkarsa yazılımda çevrilir, tel sökülmez.'],
  ['yesil', 'esp:D15', 'D15', 'İkinci enkoder sinyali. İki sinyalin sırası robotun ileri mi geri mi gittiğini söyler. Sayım ters çıkarsa yazılımda çevrilir.']];

const g8 = { asama: 8, gizle: UST }, fisli = ['alet', 'motor', 'fis', 'teller'];
const GOR_ESP = { kamera: K.olcEsp, canli: esp, gizle: ARKA }, GOR_FIS = { kamera: K.olcFis, canli: fisli, gizle: [...UST, 'tahrik', 'tahrikOn'] }, GOR_BTS = { kamera: K.olcBts, canli: bts, gizle: UST };
const ONAR = ' Onardıysan bütün ölçümleri baştan yap.', IGNE = ' Telin kılıfı elektrik geçirmez: iğneyi deliğin içindeki metale değdir. İğne deliğe sığmazsa ince iğne ucu kullan.';
const PROB_ISKA = 'Uç metale değmedi. İğnenin ucunu mavi halkanın ortasına getir.';

export const ADIMLAR = [
  // ---- 0 Güvenlik
  { id: 'anahtar', asama: 0, tur: 'don', kamera: K.salter, canli: guv, gizle: [], talimat: 'Önce robotun elektriğini kes. Kırmızı ana anahtarı tut ve OFF yazısına çevir.', bilgi: 'Bu alıştırma tek motoru bağlar. ' + SAG_TANIMI,
    neden: 'Ana anahtar kapanınca aküden robota giden yol kesilir. Yine de anahtarın akü tarafı canlı kalır; bu yüzden öbür üç adım da gerekli. Gerçek robotta önce Raspberry Pi’yi kendi menüsünden kapat. Elektrik kesilince kollar düşebilir, altlarına elini koyma.',
    bekle: [{ tur: 'don', nesne: 'anahtar', hedef: 'OFF', sonuc: { anahtar: 'kapali' } }], tamam: 'Ana anahtar kapandı.', iska: 'Biraz daha çevir: kol OFF yazısını göstermeli.', ters: 'Ters yöne çevirdin. Kolu turuncu okun gösterdiği yöne, OFF yazısına çevir.' },
  { id: 'sarj', asama: 0, tur: 'ayir', kamera: K.salter, canli: guv, gizle: [], talimat: 'Şarj aletinin sarı fişini tut. Yukarı çekip çıkar.',
    neden: 'Gerçekte şarj aletini önce prizden çek. Şarj girişi akü fişinden SONRA, robot tarafında. Şarj aleti takılıysa akü fişi ayrılsa bile robota elektrik gelir. Şarj girişinin yeri çizimde yok; burada ana anahtarın yanında gösteriliyor, robotta arka üst plakada ara.',
    bekle: [{ tur: 'cek', nesne: 'sarj', hedef: 'ayrik', sonuc: { sarj: 'cikik' } }], tamam: 'Şarj aleti çıktı.' },
  { id: 'usb', asama: 0, tur: 'ayir', kamera: K.usb, canli: ['esp', 'guvenlik', 'katOn'], gizle: ARKA, talimat: 'ESP32’nin USB kablosunu tut. Karttan dışarı doğru çek.',
    neden: 'USB takılıyken ESP32 bilgisayardan elektrik alır: 3V3 pini canlıdır. Tel takarken kayan bir uç kartı yakabilir.',
    bekle: [{ tur: 'cek', nesne: 'usb', hedef: 'ayrik', sonuc: { usb: 'cikik' } }], tamam: 'USB çıktı.' },
  { id: 'guc', asama: 0, tur: 'ayir', kamera: K.aku, canli: ['aku', 'xt60'], gizle: UST, talimat: 'Sarı akü fişinin robot tarafını GÖVDESİNDEN tut. Çekip ayır.',
    neden: 'Telden değil sarı gövdeden tutulur; telden çekmek lehimi koparır. Öbür elinle akü tarafının gövdesini tut, yoksa akünün kablosu çekilir. Akü tarafındaki uç hep canlı kalır, metale değdirme. Fişin robottaki kesin yeri ve hangi yarının aküde olduğu akü gelince belli olacak.',
    bak: 'Akü fişinin hangi yarısı aküde? Canlı kalan yarı odur, ucunu kapat.',
    bekle: [{ tur: 'cek', nesne: 'xt60', hedef: 'ayrik', sonuc: { xt60: 'ayrik' } }], sonra: { sure: 4, yazi: '1 dakika bekle: kartlarda kalan elektrik boşalıyor', sayac: 60 }, tamam: 'Dördü de kapalı. Şarj ve USB takılıyken fişi ayırmak yetmez.' },

  // ---- 1 Tanış
  { id: 'tanis-bts', asama: 1, tur: 'incele', kamera: K.tezgah, canli: ['bts'], gizle: UST, basta: { kat: 'yok', 'yer/bts': 'tezgah', 'yer/esp': 'tezgah' }, incele: { nesne: 'bts', uc: 'M+', esik: 0.86 }, talimat: 'Parçalar tezgâhta. Motor sürücüsünü tut ve çevir: yeşil klemensin dört tel ağzı sana baksın.',
    neden: 'ESP32 motoru doğrudan çeviremez, gücü yetmez. Sürücü, ESP32’nin zayıf komutunu motorun istediği 12 V’luk güce çevirir. Motor telleri M+ ve M− ağızlarına girer.',
    teyit: { cizim: 'bts-alt', soru: 'Kendi kartının ALT yüzünü oku: M+ ile B+ ortada, yan yana mı?', farkli: 'Kendi kartındaki yazıya uy: kırmızı tel M+ yazan ağza, beyaz tel M− yazan ağza girer. Kart takılınca alt yüz görünmez, yazıları şimdi not al.' },
    bak: 'Kart, altındaki soğutucuyla ≈22 mm yüksek. Ara yükselticiler yetiyor mu?',
    bekle: [{ tur: 'bul', nesne: 'bts', hedef: 'M+', sonuc: { 'yer/bts': 'robot' } }], tamam: 'Buldun. Motorun iki teli M+ ve M− ağızlarına girecek.' },
  { id: 'tanis-esp', asama: 1, tur: 'incele', kamera: K.tezgah, canli: ['esp'], gizle: UST, incele: { nesne: 'esp', uc: '3V3' }, talimat: 'ESP32 kartını tut ve çevir. 3V3 yazan pini bul.',
    neden: 'ESP32 robotun hareket beynidir. Enkoderin dört teli bu karta gelir: 3,3 V, toprak ve iki sinyal. Tellerin takıldığı dış pin sırası bizim önerimiz; taşıyıcı kart yapılınca kesinleşir.',
    teyit: { soru: 'Kendi kartının iki kenarında da 15 pin mi var?', farkli: 'Dur: pinlerin yeri değişir. Yere göre değil, kartın üstündeki yazıya göre tak; taşıyıcı kartı da bu ESP32’ye göre yap.' },
    bekle: [{ tur: 'bul', nesne: 'esp', hedef: '3V3', sonuc: { 'yer/esp': 'robot' } }], tamam: 'Buldun. Dört ince tel bu sıraya takılacak.' },
  { id: 'tanis-motor', asama: 1, tur: 'incele', kamera: K.tezgah, canli: ['motor'], gizle: UST, incele: { nesne: 'motor', uc: 'soket' }, talimat: 'Motoru tut ve çevir. Altı pinli açık renk yuvayı bul.',
    neden: 'Bu yuvadan altı tel çıkar: ikisi motoru döndürür, dördü enkoderindir. Enkoder, tekerleğin ne kadar döndüğünü sayan küçük yeşil karttır.',
    bekle: [{ tur: 'bul', nesne: 'motor', hedef: 'soket', sonuc: { 'yer/motor': 'is' } }], tamam: 'Buldun: motorun altı telli yuvası.' },

  // ---- 2, 3
  { id: 'fis', asama: 2, tur: 'tak', kamera: K.fis, canli: tez, gizle: UST, talimat: 'Altı telli fiş motora girecek ama ters duruyor. Önce “Fişi çevir” düğmesine bas.',
    neden: 'Yuvanın bir yanı açıktır, fişin iki çıkıntısı oraya girer. Fiş ters zorlanırsa enkoderin artısı ile eksisi yer değiştirir ve enkoder yanar. Motor robota takılıysa kabloyu motordan çıkar, ekleri tezgâhta yap, sonra geri tak.', bak: 'Fişi takmadan önce tel sırasının fotoğrafını çek.',
    bekle: [{ tur: 'tak', nesne: 'fis', hedef: 'motor:soket', sonuc: { fis: 'takili' } }], tamam: 'Klik. Fiş yerine oturdu.', ret: { '*': 'Fiş ters: çıkıntılar yuvanın duvarına çarpıyor. R tuşuna ya da “Fişi çevir” düğmesine bas.' } },
  { id: 'ayir', asama: 3, tur: 'tak', serbest: true, kamera: K.ayir, canli: tez, gizle: UST, talimat: 'Kırmızı ile beyazı SÜRÜCÜ tutucusuna götür. Öbür dört teli ESP32 tutucusuna.',
    neden: 'Tek kabloda iki ayrı iş var. Kırmızı ve beyaz motoru döndürür, 12 V taşır. Sarı, yeşil, mavi ve siyah enkoderindir, 3,3 V ile çalışır.',
    teyit: { soru: 'Kendi motorunda da altı tel bu renklerde mi?', farkli: 'Renge güvenme. Motorun veri sayfasında hangi pinin ne işe yaradığına bak, telleri ona göre etiketle.' },
    bekle: TELLER.map((t) => [t, t === 'kirmizi' || t === 'beyaz' ? 'surucu' : 'esp32']).map(([t, g]) => ({ tur: 'ayir', nesne: 'tel:' + t, hedef: 'grup:' + g, sonuc: { ['grup/' + t]: g } })),
    ret: { 'tel:siyah>grup:surucu': 'Siyah tel motorun eksisi değil, enkoderin toprağı. Sürücüye giderse enkoder yanabilir.', '>grup:surucu': 'Bu ince tel enkoderin. Sürücüdeki 12 V onu yakar.',
      'tel:beyaz>grup:esp32': 'Beyaz tel motorun eksisi. Motor akımı ESP32’yi yakar, sürücüye gitmeli.', '>grup:esp32': 'Kırmızı tel motorun artısı. Motor akımı ESP32’yi yakar, sürücüye gitmeli.' },
    tamam: 'İki tel sürücüye, dört tel ESP32’ye gidecek.' },

  // ---- 4 Uzat
  { id: 'makaron', asama: 4, tur: 'tak', kamera: K.ek, canli: tez, gizle: UST, talimat: 'Motorun telleri 15 cm, karta yetişmez. Önce makaronu (ince boru) siyah uzatma telinin ucuna geçir.',
    neden: 'Makaron ısınınca büzülür ve lehimi örter. Lehimden sonra geçirilemez, o yüzden hep önce gelir. Ekten en az 5 cm uzakta bekletilir; yoksa lehimin ısısıyla erken büzülür.',
    bekle: [{ tur: 'gecirMakaron', nesne: 'makaron', hedef: 'uz:siyah', sonuc: { makaron: 'telde' } }], tamam: 'Makaron ekten 5 cm uzakta bekliyor.', ret: { '>tel:siyah': 'Bu da olur ama motor teli kısa, boru lehime yakın kalır. Uzun siyah uzatmaya geçir.', '*': 'Siyah telle başlıyoruz. Makaronu sağdaki siyah uzatmaya geçir.' }, iska: 'Boru telin ucuna denk gelmedi. Boruyu sağdaki siyah telin çıplak ucuna getir.' },
  { id: 'soy-ek', asama: 4, tur: 'soy', alet: 'soyucu', kamera: K.soyEk, canli: tez, gizle: UST, talimat: 'Motor telinin fabrika ucu kısa, taze bakır açacağız. Penseyi siyah motor telinin ucuna getir, kavrayınca dışarı çek.',
    neden: 'Lehim için iki uçta da yaklaşık 8 mm çıplak bakır gerekir. Pensede tele uyan numarayı kullan: motorun ince teli için 24. Küçük yuva damarları keser, büyük yuva kılıfı sıyırmaz. Uzatmanın ucunu biz soyduk.',
    bekle: [{ tur: 'soy', nesne: 'alet:soyucu', hedef: 'tel:siyah', sonuc: { 'soyuk/siyah': 8 } }], tamam: 'Taze bakır göründü.', ret: { '*': 'Şimdi yalnız siyah motor telini soyuyoruz.' }, iska: 'Pensenin ağzı teli kavramadı. Ağzı, siyah motor telinin ucundaki mavi halkaya getir.' },
  { id: 'esle-siyah', asama: 4, tur: 'tak', kamera: K.ek, canli: tez, gizle: UST, talimat: 'Siyah uzatmanın bakır ucunu, siyah motor telinin bakır ucuna getir.', bilgi: 'Uzatma boyu: kırmızı ve beyaz ≈35 cm, öbür dördü ≈50 cm. Tahmindir; robotta ölç, kısa kesme.',
    neden: 'İki bakır yan yana, üst üste gelir; lehim ikisini birden sarar. Uzatma aynı renkte, böylece telin ne işe yaradığı sonuna kadar belli kalır.',
    bekle: [{ tur: 'esle', nesne: 'uz:siyah', hedef: 'tel:siyah', sonuc: { 'ek/siyah': 'sarili' } }], tamam: 'Bakırlar üst üste geldi.', ret: { '*': 'Renkler aynı olmalı. Siyah uzatma siyah motor teline gider.' }, iska: 'Uçlar buluşmadı. Siyah uzatmanın bakırını siyah motor telinin bakırına değdir.' },
  { id: 'lehim-siyah', asama: 4, tur: 'tut', alet: 'havya', alet2: 'lehimteli', kamera: K.ek, canli: tez, gizle: UST, sure: 1300, talimat: 'Havyayı yalnız sapından tut, metal kısmı yakar. Ucunu bakıra değdir ve basılı tut: önce bakır ısınacak.',
    neden: 'Lehim sıcak bakıra akar, soğuk bakıra yapışmaz. Bu yüzden önce havya, sonra lehim teli. Lehim telini havyaya değil bakıra değdir. Metal kısım 350 °C olur; işin bitince havyayı sehpasına koy. Gözlük tak, pencereyi aç, telleri bir tutucuyla sabitle.',
    bekle: [{ tur: 'isitbakir', nesne: 'alet:havya', hedef: 'ek:siyah', sonuc: { havya: 'ekte' } }, { tur: 'lehim', nesne: 'alet:lehimteli', hedef: 'ek:siyah', sonuc: { havya: null, 'ek/siyah': 'lehimli' }, talimat: 'Bakır ısındı, havya yerinde duruyor. Lehim telini bakıra değdir ve basılı tut.' }],
    sonra: { sure: 2.6, yazi: 'Lehim soğuyor: dokunma, üfleme' }, tamam: 'Lehim yayıldı ve dondu: parlak, pürüzsüz.', ret: { '*': 'Ucu, bakırların birleştiği yere değdir.' }, iska: 'Ucun bakıra değmesi gerek. Birleşme yerindeki mavi halkaya getir ve basılı tut.' },
  { id: 'dene-ek', asama: 4, tur: 'dene', kamera: K.ek, canli: tez, gizle: UST, talimat: 'Soğudu. Eki dene: siyah uzatmayı tut ve hafifçe çek.', neden: 'Soğuk lehim iyi görünüp elde kopabilir. Makaron kapanmadan önce anlamak için hafif bir çekiş yeter.',
    bekle: [{ tur: 'cek', nesne: 'uz:siyah', hedef: 'ek:siyah', sonuc: { 'cekildi/siyah': 1 } }], tamam: 'Ek tuttu.' },
  { id: 'kaydir-siyah', asama: 4, tur: 'kaydir', kamera: K.ek, canli: tez, gizle: UST, talimat: 'Makaronu tut ve sola, lehimin üstüne kaydır.', neden: 'Çıplak lehim yandaki tele ya da şaseye değerse kısa devre olur. Makaron iki yandaki kılıfın da en az 5 mm üstüne binmeli.',
    bekle: [{ tur: 'kaydir', nesne: 'makaron', hedef: 'ek:siyah', sonuc: { makaron: 'ekte' } }], tamam: 'Bakır tamamen örtüldü.', iska: 'Makaron bıraktığın yerde duruyor. Tekrar tut, lehimin üstüne kadar kaydır.' },
  { id: 'isit-siyah', asama: 4, tur: 'tut', alet: 'isitabancasi', yakin: true, kamera: K.ek, canli: tez, gizle: UST, sure: 1400, talimat: 'Isı tabancasını makarona tut ve basılı tut. Isınınca büzülecek.', neden: 'Ortadan uçlara doğru gezdir ki içinde hava kalmasın. Çakmak kullanma: kılıfı yakar, is bırakır.',
    bekle: [{ tur: 'isit', nesne: 'alet:isitabancasi', hedef: 'ek:siyah', sonuc: { makaron: 'buzuk', 'ek/siyah': 'bitti' } }], tamam: 'Makaron eki sıkıca sardı.', ret: { '*': 'Tabancayı makarona doğru tut.' }, iska: 'Sıcak hava makarona gelmedi. Tabancanın ağzını mavi halkaya getir ve basılı tut.' },
  { id: 'esle', asama: 4, tur: 'tak', serbest: true, kamera: K.uzat, canli: tez, gizle: UST, talimat: 'Kalan beş uzatmayı aynı renkteki tele götür. Soyma, lehim ve makaronu bu kez biz yapıyoruz.', bilgi: 'Uzatma boyu: kırmızı ve beyaz ≈35 cm, öbür dördü ≈50 cm. Tahmindir; robotta ölç, kısa kesme.',
    neden: 'Dört ince uzatmanın ucunda, fabrikada takılmış dişi uç var; ESP32 pinine o geçer. Kırmızı ile beyazın ucu boş, onlar vidaya girecek. Ekleri yan yana değil 15-20 mm kaydırarak yap, demet kalınlaşmasın.',
    bak: 'Yeşil ve beyaz uzatma teli var mı? Yoksa başka tel kullan, iki ucuna aynı renkte makaron tak.',
    bekle: TELLER.filter((t) => t !== 'siyah').map((t) => ({ tur: 'esle', nesne: 'uz:' + t, hedef: 'tel:' + t, sonuc: { ['ek/' + t]: 'bitti' } })),
    ret: { '*': 'Renkler aynı olmalı. Renk değişirse ileride hangi telin ne olduğu karışır.' }, iska: 'Uçlar buluşmadı. Uzatmanın bakırını aynı renkteki telin bakırına değdir.', tamam: 'Altı tel de uzadı.' },

  // ---- 5 Geçir
  { id: 'gecir-alt', asama: 5, tur: 'yol', kamera: K.alt, canli: ['tahrikSag', 'tekerSag', 'motor', 'teller', 'fis', 'sase'], gizle: [...UST, 'tahrik', 'tahrikOn'], basta: { 'yer/motor': 'robot' }, talimat: 'Motor robotta, sen plakanın ALTINA bakıyorsun. Demetin ucunu tut, halkadan geçirip delikten yukarı çıkar.',
    neden: 'Robot takozda ve sabit olmalı, yoksa altına uzanırken devrilir. Motor solda, sürücü plakanın üstünde. Teller plakanın altından gider ve delikten yukarı çıkar. Delik 16 mm; kenarı keskinse lastik geçit tak ki kılıf kesilmesin.',
    bekle: [{ tur: 'gecir', nesne: 'demet', hedef: 'halka:1', sonuc: { yol: 1 } }, { tur: 'gecir', nesne: 'demet', hedef: 'halka:2', sonuc: { yol: 2 } }], tamam: 'Teller delikten yukarı çıktı.', iska: 'Demet elinden çıktı. Ucunu yeniden tut, parlayan halkaya kadar götür.' },
  { id: 'bag', asama: 5, tur: 'tak', kamera: K.alt, canli: ['tahrikSag', 'tekerSag', 'motor', 'teller', 'fis', 'sase'], gizle: [...UST, 'tahrik', 'tahrikOn'], talimat: 'Demeti plakaya bağla. Kablo bağını tut, mavi halkadaki yere götür.',
    neden: 'Bağlanmayan demet titreşimle sarkar, tekerleğe ya da yere değer. İki bağ noktası bizim önerimiz: biri motorun yanında, biri delikten önce. Demet kıpırdamayacak kadar sık, teli ezme; artan kuyruğu yan keskiyle dipten kes.',
    bekle: [{ tur: 'bag', nesne: 'bag', hedef: 'nokta:1', sonuc: { bag: 1 } }, { tur: 'cek', nesne: 'kuyruk', hedef: 'sikili:1', sonuc: { bagSik: 1 }, talimat: 'Bağ yerinde ama gevşek. Kuyruğundan tut, ok yönünde çekip sık.' },
      { tur: 'bag', nesne: 'bag', hedef: 'nokta:2', sonuc: { bag: 2 }, talimat: 'Sıkıldı, artan kuyruğu kestik. İkinci bağı da mavi halkaya götür.' }, { tur: 'cek', nesne: 'kuyruk', hedef: 'sikili:2', sonuc: { bagSik: 2 }, talimat: 'Bunun da kuyruğunu çekip sık.' }], tamam: 'Demet iki yerden sıkıca bağlı, sarkmıyor.', iska: 'Bağ demete denk gelmedi. Mavi halkadaki yere, tellerin üstüne getir.' },
  { id: 'teker', asama: 5, tur: 'don', kamera: K.teker, canli: ['tahrikSag', 'tekerSag', 'motor', 'teller', 'fis', 'sase'], gizle: [...UST, 'tahrik', 'tahrikOn'], talimat: 'Tekerleği tut ve bir tur çevir. Hiçbir tel tekerleğe değmemeli.',
    neden: 'Dönen parçaya değen tel birkaç dakikada soyulur. Gerçek robotta, robot takozda ve sabitken tekerleği yavaşça iki yöne de çevir; zorlama. Tel değiyorsa bağın yerini değiştir.',
    bekle: [{ tur: 'don', nesne: 'teker', hedef: 'tur', sonuc: { teker: 1 } }], tamam: 'Tekerlek boşta dönüyor, tel değmiyor.', iska: 'Tam bir tur olmadı. Tekerleği tut, çevirmeye devam et.' },
  { id: 'gecir-ust', asama: 5, tur: 'yol', kamera: K.ust, canli: ['bts', 'teller', 'sase'], gizle: UST, talimat: 'Şimdi plakanın üstündesin. Kırmızı ile beyazı tut, halkalardan geçirip sürücünün önüne getir.',
    neden: 'Teller, ısınan voltaj düşürücü kartların üstünden değil yanından dolaşır. Öbür dört tel üst kata çıkacak, şimdilik kenarda bekliyor. Sürücünün önüne dolaşan son bölüm önerimizdir.',
    bekle: [{ tur: 'gecir', nesne: 'demet', hedef: 'halka:3', sonuc: { yol: 3 } }, { tur: 'gecir', nesne: 'demet', hedef: 'halka:4', sonuc: { yol: 4 } }], tamam: 'İki tel sürücünün önünde.', iska: 'Teller elinden çıktı. Uçlarını yeniden tut, parlayan halkaya kadar götür.' },

  ...SURUCU,

  // ---- 7 ESP32
  { id: 'kat', asama: 7, tur: 'yol', kamera: K.kesik, canli: ['katOn', 'esp', 'teller'], gizle: ARKA, basta: { kat: 'var' }, talimat: 'Üst kat yerine kondu. Dört ince teli tut, plakadaki açıklıktan yukarı geçirip ESP32’ye getir.',
    neden: 'ESP32 üst katta. Teller plakanın önündeki açıklıktan çıkar, kartların arasından ESP32’ye gider. Üst katı daha VİDALAMA: ölçümde sürücünün vidalarına ulaşman gerekecek.',
    bak: 'Üst katı ancak bütün ölçümler bitince vidala.',
    bekle: [{ tur: 'gecir', nesne: 'uzdemet', hedef: 'halka:5', sonuc: { uzYol: 1 } }, { tur: 'gecir', nesne: 'uzdemet', hedef: 'halka:6', sonuc: { uzYol: 2 } }], tamam: 'Uçlar ESP32’nin yanında.', iska: 'Teller elinden çıktı. Uçlarını yeniden tut, parlayan halkaya kadar götür.' },
  ...PIN.map(([t, h, yazi, neden, es, talimat]) => ({
    id: 'pin-' + t, asama: 7, tur: 'tak', kamera: K.esp, canli: esp, gizle: ARKA, talimat: talimat || `${Buyuk(RENK[t])} telin ucunu ${yazi} yazan pine tak.`, neden,
    bak: t === 'sari' ? 'ESP32’nin metal kapağında “WROVER” yazıyorsa dur: o modelde RX2 başka işe ayrılmıştır.' : t === 'mavi' ? 'Taşıyıcı kartta birkaç 3V3 pini olacak. Hangisine taktığını not al.' : undefined,
    iska: 'Tel boşta kaldı. Siyah dişi ucun ağzını pinin sivri ucuna getir.', bekle: [{ tur: 'bagla', nesne: 'uz:' + t, hedef: h, esdeger: es, sonuc: { ['uc/' + t]: h } }], tamam: `${yazi} tamam.` })),

  // ---- 8 Ölç
  { ...g8, id: 'on-fis', tur: 'ayir', kamera: K.onfis, canli: ['onmotor', 'teller', 'sase', 'tahrikOn'], gizle: [...UST, 'tahrik'], talimat: 'Ölçmeden önce ÖN sağ motorun fişini çıkar. Beyaz fişi gövdesinden tut ve çek.',
    neden: 'Ön sağ motor da aynı M+ ve M− vidalarına bağlı. Takılı kalırsa ölçü iki motorun karışımını gösterir: yaklaşık 5 Ω yerine 2,6 Ω. Kopuk bir tel de öbür motorun üstünden sağlam görünür. Ölçüm bitince fişi geri takacağız.',
    bekle: [{ tur: 'cek', nesne: 'onfis', hedef: 'ayrik', sonuc: { onfis: 'cikik' } }], tamam: 'Artık yalnız arka sağ motoru ölçeceğiz.' },
  { ...g8, id: 'isaretle', tur: 'tut', alet: 'kalem', sure: 420, kamera: K.olcEsp, canli: esp, gizle: ARKA, talimat: 'ESP32 birazdan çıkacak, pin yazıları da onunla gidecek. Kalemi al, alttaki karta 3V3 pininin altına adını yaz.', bilgi: 'Yazıdan pine kısa bir çizgi çek. Ölçerken delikleri bu işaretlerden bulacaksın.',
    neden: 'Alttaki taşıyıcı kartta yazı yok; pin adını ESP32’nin kendi yazısından okuyorsun. Yanlış deliğe değen uç susar, sen de “sorun yok” sanırsın. 30 pinli kartta, 3V3 yazan sırada USB’den sayınca 1. delik 3V3, 2. delik GND, 3. delik D15, 6. delik RX2.',
    bekle: [{ tur: 'isaret', nesne: 'alet:kalem', hedef: 'isaret:3V3', sonuc: { 'isaret/3V3': '3V3' } }, { tur: 'isaret', nesne: 'alet:kalem', hedef: 'isaret:@siyah', sonuc: { 'isaret/GND': '@siyah' }, talimat: 'Şimdi GND hizasını yaz.' },
      { tur: 'isaret', nesne: 'alet:kalem', hedef: 'isaret:D15', sonuc: { 'isaret/D15': 'D15' }, talimat: 'Sırada D15 hizası var.' }, { tur: 'isaret', nesne: 'alet:kalem', hedef: 'isaret:RX2', sonuc: { 'isaret/RX2': 'RX2' }, talimat: 'Şimdi RX2 hizasını yaz.' },
      { tur: 'isaret', nesne: 'alet:kalem', hedef: 'isaret:USB', sonuc: { 'isaret/USB': 'USB' }, talimat: 'Son olarak USB girişinin baktığı kenara USB yaz.' }], tamam: 'Beş işaret kartta. ESP32’yi artık çıkarabilirsin.', ret: { '*': 'Burası değil. Kalemi mavi halkadaki yere götür.' }, iska: 'Kalem karta değmedi. Ucunu mavi halkaya getir ve kısa süre tut.' },
  { ...g8, id: 'esp-cikar', tur: 'ayir', kamera: K.espCikar, canli: ['esp', 'katOn'], gizle: ARKA, talimat: 'ESP32’yi iki yanından tut. Yuvasından yukarı doğru çekip çıkar.',
    neden: 'ESP32 takılıyken kartın kendi parçaları da ölçülür ve sonuç karışır; çıkarınca kart da korunur. Aynı 3V3 hattına başka kartlar da bağlıysa ekranda sayı görebilirsin, ama alet sürekli ötmemeli.',
    bekle: [{ tur: 'cek', nesne: 'espk', hedef: 'ayrik', sonuc: { esp32: 'cikik' } }], tamam: 'ESP32 çıktı. Delikleri artık kendi işaretlerinden bulacaksın.' },
  { ...g8, id: 'kadran', tur: 'kadran', alet: 'multimetre', kamera: K.olcEsp, canli: esp, gizle: ARKA, talimat: 'Ölçü aletinin düğmesini tut. Ses işaretine kadar çevir.', bilgi: 'Ekrandaki 1, “iki uç arasında yol yok” demektir.',
    neden: 'Siyah kablo COM yuvasına, kırmızı kablo VΩ yuvasına takılır. Otomatik kademeli alette 200 ve 2000 yazmaz: yalnız Ω seçersin, kademeyi alet bulur. Ses kademesinde yalnız sesi dinle: iki uç arasında kolay bir yol varsa öter, ekrandaki sayıya bakma.',
    bekle: [{ tur: 'cevir', nesne: 'kadran', hedef: 'ses', sonuc: { kadran: 'ses' } }, { tur: 'olc', nesne: 'prob:kirmizi', hedef: 'olc:prob:siyah', beklenen: { bip: true }, sonuc: { 'prob/kirmizi': 'olc:prob:siyah' }, talimat: 'Alet sağlam mı, dene. Kırmızı ucu siyah uca değdir, ötmeli.' }], sonuc: { prob: {} },
    beklenen: { bip: true }, tamam: 'Öttü: alet ve kabloları sağlam.', farkli: 'Ötmezse aletin piline, düğmesine ve kabloların yuvasına bak. Alet ötmeden ölçüme geçme.', iska: 'Uçlar birbirine değmedi. Kırmızı iğneyi siyah iğnenin ucuna getir.' },
  { ...g8, id: 'olc-uctan-uca', tur: 'prob', gezdir: true, alet: 'multimetre', ...GOR_ESP, talimat: 'Önce ötmesi gerekenler: üç ince teli baştan sona ölçüyoruz. Siyah ucu 3V3 işaretinin hizasındaki yuva deliğine sok.',
    neden: 'Yol sağlamsa alet öter; böylece hem telin sağlam olduğunu hem de uçların metale değdiğini görürsün. Mavi ile siyah yer değiştirdiyse burada ötmez, enkoder yanmadan anlarsın.' + IGNE,
    bekle: [['3V3', 'mavi', '3V3'], ['@siyah', 'siyah', 'GND'], ['D15', 'yesil', 'D15']].flatMap(([delik, t, yazi], i) => [
      { tur: 'olc', nesne: 'prob:siyah', hedef: 'olc:yuva:' + delik, gorus: GOR_ESP, sonuc: { 'prob/siyah': 'olc:yuva:' + delik }, ...(i && { talimat: `Siyah ucu ${yazi} işaretinin hizasındaki yuva deliğine sok.` }) },
      { tur: 'olc', nesne: 'prob:kirmizi', hedef: 'olc:fis:' + t, gorus: GOR_FIS, beklenen: { bip: true }, sonuc: i < 2 ? { 'prob/siyah': null, ['olculdu/' + t]: 1 } : { 'prob/kirmizi': 'olc:fis:' + t, ['olculdu/' + t]: 1 }, oldu: `${Buyuk(RENK[t])}: öttü, ${i + 1}/3. ${yazi} deliğinden motora kadar sağlam.`,
        talimat: i ? `Kırmızı ucu fişte ${RENK[t]} telin deliğine değdir. Bu da ötmeli.` : 'Telin öbür ucundayız: motor fişinin arkası. Kırmızı ucu mavi telin deliğine değdir, ötmeli.' }]), sonuc: { prob: {} }, iste: 'Etiketi yanan yere değdir.', iska: PROB_ISKA,
    beklenen: { bip: true }, tamam: 'Üçü de öttü: mavi, siyah ve yeşil doğru delikte, baştan sona sağlam.', farkli: 'Ötmeyen tel kopuk ya da yanlış pinde; pinine ve ekine bak.' + ONAR },
  { ...g8, id: 'olc-kisa', tur: 'prob', serbest: true, alet: 'multimetre', ...GOR_ESP, talimat: 'Kırmızı ucu 3V3, siyah ucu GND işaretinin hizasındaki deliğe değdir. Sürekli ötmemeli.',
    neden: 'Mavi tel 3V3’te, siyah tel GND’de. İkisi birbirine değiyorsa ESP32 elektrik verildiği an zarar görür. Az önce bu iki delik de öttü, yani uçların metale değdiğini biliyorsun; şimdiki sessizlik bu yüzden bir şey söyler. Kısa bir “bip” duyup kesilirse sorun değil, küçük parçalar doluyordur.',
    bekle: [['kirmizi', 'olc:yuva:3V3'], ['siyah', 'olc:yuva:@siyah']].map(([p, h]) => ({ tur: 'olc', nesne: 'prob:' + p, hedef: h, sonuc: { ['prob/' + p]: h } })), sonuc: { prob: {} }, iste: 'Etiketi yanan deliğe değdir.', iska: PROB_ISKA,
    beklenen: { bip: false }, tamam: 'Ses yok: 3,3 V ile toprak birbirine değmiyor.', farkli: 'Sürekli öterse elektrik verme; mavi ile siyahın eklerine bak.' + ONAR },
  { ...g8, id: 'olc-12v', tur: 'prob', gezdir: true, alet: 'multimetre', ...GOR_BTS, basta: { kat: 'kalkik' }, talimat: 'Üst katı kaldırdık, sürücünün vidaları açıkta. Siyah ucu M+ vidasına değdir.', bilgi: 'Gerçekte ikinci bir kişi siyah ucu vidaya bastırsın; kayarsa sessizlik seni yanıltır.',
    neden: 'M+ hattında 12 V olacak; ince tellerden birine değiyorsa bu gerilim ESP32’ye geçer ve kartı yakar. Önce kırmızı ötmeli: iki uç da metale değiyor demektir. Dört ince telden sonra kırmızı yeniden ötmeli: siyah uç arada kaymamış demektir. Ancak o zaman sessizlik “değmiyor” anlamına gelir.' + IGNE,
    bekle: [{ tur: 'olc', nesne: 'prob:siyah', hedef: 'olc:bts:M+', gorus: GOR_BTS, sonuc: { 'prob/siyah': 'olc:bts:M+' } },
      { tur: 'olc', nesne: 'prob:kirmizi', hedef: 'olc:fis:kirmizi', gorus: GOR_FIS, beklenen: { bip: true }, sonuc: { 'prob/kirmizi': 'olc:fis:kirmizi' }, oldu: 'Kırmızı: öttü. İki uç da metale değiyor, şimdi sessizlik anlamlı.', talimat: 'Siyah uç M+ vidasında duruyor. Kırmızı ucu fişte önce KIRMIZI telin deliğine değdir, ötmeli.' },
      ...['siyah', 'sari', 'yesil', 'mavi'].map((t, i) => ({ tur: 'olc', nesne: 'prob:kirmizi', hedef: 'olc:fis:' + t, gorus: GOR_FIS, beklenen: { bip: false }, sonuc: { 'prob/kirmizi': 'olc:fis:' + t }, oldu: `${Buyuk(RENK[t])}: ses yok, ${i + 1}/4.`, talimat: 'Şimdi dört ince telin deliğine sırayla değdir. Hiçbirinde ötmemeli.' })),
      { tur: 'olc', nesne: 'prob:kirmizi', hedef: 'olc:fis:kirmizi', gorus: GOR_FIS, beklenen: { bip: true }, sonuc: { 'prob/kirmizi': 'olc:fis:kirmizi' }, talimat: 'Son olarak yeniden KIRMIZI telin deliğine değdir, yine ötmeli. Öterse siyah uç yerinden kaymamış demektir.' }], sonuc: { prob: {} }, iste: 'Etiketi yanan yere değdir.', iska: PROB_ISKA,
    beklenen: { bip: true }, tamam: 'Dördü sustu, kırmızı yine öttü: 12 V, ESP32’nin tellerine geçemez.', farkli: 'Kırmızı ötmezse önce siyah ucu vidaya yeniden bastır ve bu ölçümü baştan yap. Yine ötmezse ekine, vidasına ve fişine bak. Ekranda sayı görünüp ses çıkmıyorsa sorun değil. İnce tellerden biri öterse elektrik verme; o telin eki kırmızıya ya da beyaza değiyordur.' + ONAR },
  { ...g8, id: 'olc-komsu', tur: 'prob', alet: 'multimetre', ...GOR_BTS, basta: { 'prob/siyah': 'olc:bts:M+' }, talimat: 'Siyah uç M+ vidasında kalsın. Kırmızı ucu yanındaki B+ vidasına değdir, sürekli ötmemeli.', bilgi: 'Kısa bir “bip” duyup kesilirse sorun değil. İğneyi vidanın metal başına bastır.',
    neden: 'B+ akünün artısı ve M+ ile yan yana. Klemensten taşan tek bir bakır damarı ikisini birleştirirse motor denetimsiz döner, durdurulamaz.',
    bekle: [{ tur: 'olc', nesne: 'prob:kirmizi', hedef: 'olc:bts:B+', sonuc: { 'prob/kirmizi': 'olc:bts:B+' } }], sonuc: { prob: {} }, iste: 'B+ vidasına değdir.', iska: PROB_ISKA,
    beklenen: { bip: false }, tamam: 'Ses yok: M+ ile akünün artısı birbirine değmiyor.', farkli: 'Sürekli öterse elektrik verme; kırmızı teli sök, taşan damarı kes, yeniden tak.' + ONAR },
  { ...g8, id: 'olc-kirmizi', tur: 'kadran', alet: 'multimetre', ...GOR_FIS, basta: { 'prob/siyah': 'olc:bts:M+' }, talimat: 'Şimdi sayı okuyacağız. Düğmeyi Ω bölümündeki 200’e çevir.',
    neden: '200 kademesi küçük dirençleri virgülden sonrasıyla gösterir. Sağlam tel 1 Ω’un altında kalır; gördüğün sayının çoğu ölçü uçlarının kendi direncidir.',
    bekle: [{ tur: 'cevir', nesne: 'kadran', hedef: 'ohm200', sonuc: { kadran: 'ohm200' } }, { tur: 'olc', nesne: 'prob:kirmizi', hedef: 'olc:fis:kirmizi', sonuc: { 'prob/kirmizi': 'olc:fis:kirmizi' }, talimat: 'Siyah uç hâlâ M+ vidasında. Kırmızı ucu fişte kırmızı telin deliğindeki metale değdir.' }], sonuc: { prob: {} }, iste: 'Kırmızı telin deliğine değdir.', iska: PROB_ISKA,
    beklenen: { ohm: [0, 1] }, tamam: '{ekran} Ω: kırmızı tel, ek dahil, baştan sona sağlam.', farkli: 'Önce siyah uç M+ vidasından kaymış mı bak; kaydıysa 12 V ölçümünü de yinele. Solda 1 kalıyorsa yol kopuk, 1 Ω’dan büyükse ek ya da vida gevşek.' + ONAR },
  { ...g8, id: 'olc-sargi', tur: 'prob', alet: 'multimetre', ...GOR_BTS, basta: { 'prob/siyah': 'olc:bts:M+' }, talimat: 'Yine yukarıdayız, siyah uç M+ vidasında. Kırmızı ucu M− vidasına değdir.',
    neden: 'Motorun içinde iki teli birbirine bağlayan bir sargı var: 12 V ÷ 2,3 A ≈ 5 Ω, hesapla bulundu. 4 ile 8 Ω arası iyidir. Mili biraz çevir, bırak, dursun, sonra ölç; zorlama. Bunu dört beş kez yap, en küçük değeri al, uçların kendi direncini (≈0,2 Ω) çıkar. İki motor birden takılıysa ≈2,6 Ω okursun.',
    bak: 'Kırmızı ile motorun metal gövdesi, beyaz ile motorun metal gövdesi arasında da ölç: ötmemeli.',
    bekle: [{ tur: 'olc', nesne: 'prob:kirmizi', hedef: 'olc:bts:M-', sonuc: { 'prob/kirmizi': 'olc:bts:M-' } }], sonuc: { prob: {} }, iste: 'M− vidasına değdir.', iska: PROB_ISKA,
    beklenen: { ohm: [4, 8] }, tamam: '{ekran} Ω: kısa devre değil, motorun sargısı. Beyaz tel de kopuk değil.', farkli: '0’a yakınsa iki tel birbirine değiyor, 1 kalıyorsa tel kopuk.' + ONAR },
  { ...g8, id: 'olc-rx2', tur: 'kadran', alet: 'multimetre', ...GOR_ESP, basta: { kat: 'var' }, talimat: 'Sarı tel farklı: yolunda 1000 Ω’luk bir direnç var. Düğmeyi Ω bölümündeki 2000’e çevir.', bilgi: 'Üst katı yerine koyduk; dört ucun pinlerde tam oturduğuna bak. Direnç, sarı fişin arkasındaki küçük parça.',
    neden: 'Bizim önerimizde direnç, dış pin ile ESP32’nin yuvası arasında; kayıt yalnız “pine yakın” diyor. Bu yüzden siyah ucu tellerin takıldığı dış pine değil, yuvanın deliğine sokuyoruz: ölçü direncin İKİ ucunu da kapsasın.',
    bekle: [{ tur: 'cevir', nesne: 'kadran', hedef: 'ohm2000', sonuc: { kadran: 'ohm2000' } }, { tur: 'olc', nesne: 'prob:siyah', hedef: 'olc:yuva:RX2', sonuc: { 'prob/siyah': 'olc:yuva:RX2' }, talimat: 'Siyah ucu RX2 işaretinin hizasındaki yuva deliğine sok.' }], sonuc: { prob: {} }, iste: 'RX2 deliğine sok.', iska: PROB_ISKA, tamam: 'Siyah uç RX2’de. Kırmızı uç şimdi fişe gidecek.' },
  { ...g8, id: 'olc-sari', tur: 'prob', alet: 'multimetre', ...GOR_FIS, basta: { 'prob/siyah': 'olc:yuva:RX2' }, talimat: 'Siyah uç RX2 deliğinde duruyor. Kırmızı ucu fişte sarı telin deliğindeki metale değdir.',
    neden: '950 ile 1050 Ω arası iyidir. Bu direnç ESP32’nin pinini korur. Aynı hattı ses kademesinde ölçseydin ötmezdi; doğrusu da odur. İnce tellerin kendi aralarındaki değme (sarı ile yeşil gibi) bu ölçümlerde görünmez: kartı yakmaz ama sayımı bozar, ekleri gözle de kontrol et.',
    bekle: [{ tur: 'olc', nesne: 'prob:kirmizi', hedef: 'olc:fis:sari', sonuc: { 'prob/kirmizi': 'olc:fis:sari' } }], sonuc: { prob: {} }, iste: 'Sarı telin deliğine değdir.', iska: PROB_ISKA,
    beklenen: { ohm: [950, 1050] }, tamam: '{ekran} Ω: sarı tel sağlam, koruma direnci yerinde.', farkli: '0’a yakınsa direnç atlanmış, 1 kalıyorsa yol kopuk ya da tel yanlış pinde.' + ONAR },
  { ...g8, id: 'esp-tak', tur: 'tak', kamera: K.espCikar, canli: ['esp', 'katOn'], gizle: ARKA, basta: { kadran: 'kapali' }, talimat: 'Altı tel de ölçüldü, ESP32’yi yuvasına geri tak. USB girişi, USB yazdığın kenara baksın.', bilgi: 'O kenar, robota önden bakınca sağ kenar.',
    neden: 'Ters takılırsa 5 V, D23 pinine gelir ve kart yanar. İki pin sırasının da deliklere tam girdiğine bak; bir sıra kayık takmak da aynı kadar zararlıdır.',
    bekle: [{ tur: 'tak', nesne: 'espk', hedef: 'yuva:esp', sonuc: { esp32: 'takili' } }], tamam: 'ESP32 yerinde, doğru yönde.', iska: 'ESP32 yuvaya denk gelmedi. Kartı mavi halkanın üstüne getir.' },
  { ...g8, id: 'on-tak', tur: 'tak', kamera: K.onfis, canli: ['onmotor', 'teller', 'sase', 'tahrikOn'], gizle: [...UST, 'tahrik'], talimat: 'Ölçüm bitti. Ön sağ motorun fişini tut ve yuvasına geri tak.',
    neden: 'Bu fişi ölçüm için biz çıkarmıştık; unutulursa robotun ön sağ tekerleği dönmez. Gerçek fişte çıkıntılı yüz yuvanın açık yanına gelir, ters zorlama.',
    bekle: [{ tur: 'tak', nesne: 'onfis', hedef: 'onmotor:soket', sonuc: { onfis: 'takili' } }], tamam: 'Klik. Ön sağ motor da yerine bağlandı.', iska: 'Fiş yuvaya denk gelmedi. Ağzını mavi halkaya getir.' },

  // ---- 9 Son
  { id: 'son', asama: 9, tur: 'gez', kamera: { konum: [-96, 40, -40], bak: [92, 78, -112] }, canli: ['motor', 'fis', 'teller', 'bts', 'esp', 'sase'], gizle: [...UST, 'tahrik', 'tahrikOn'], talimat: 'Işığı tut ve basılı tut: motor akımının yolunda ilerler. Kırmızı ile beyazı baştan sona izle.', neden: 'Gerçek robotta da işin sonunda her teli iki ucundan gözle izlemek iyi alışkanlıktır.',
    bekle: [{ tur: 'gez', nesne: 'isik', hedef: 'yol:M04', sonuc: { gez: 1 } }], tamam: 'Hepsi yerinde.', iska: 'Işık kaldığı yerde bekliyor. Yeniden tut, devam etsin.' },
];

export const GEZI = [[0.0, 'Fiş: altı tel motordan buradan çıkıyor.'], [0.14, 'Uzatma ekleri plakanın altında, makaronla örtülü. Demet iki yerden bağlı.'], [0.42, 'Delikten yukarı geçiyor.'], [0.55, 'Burada ayrılıyor: ikisi sürücüye, dördü üst kattaki ESP32’ye.'], [0.88, 'Kırmızı M+, beyaz M−. Siyah burada yok.']];

/** Bitiş kartının en üstündeki kalıcı bölüm: sıra değişmez (sınama denetler) */
export const ELEKTRIK = {
  baslik: 'Elektrik vermeden önce', giris: 'Bu alıştırma tek motorun hattıydı. Gerçek robotta sırayla:',
  sira: ['Aşağıdaki bakılacakların hepsine baktın.', 'Robotun kalan kabloları da bitti ve hepsi ölçüldü.', 'Ölçü aleti robottan ayrıldı.', 'Ön sağ motorun fişi geri takıldı.', 'ESP32 yuvasında, USB girişi USB yazdığın kenarda (önden bakınca sağ).', 'Üst kat vidalandı.', 'Şarj aleti takılı değil.', 'Robot takozda, tekerlekler boşta.', 'Ana anahtar OFF iken akü fişini tak.', 'En son ana anahtarı aç. İlk açılışta kollardan uzak dur.'],
  uyari: 'Koku, ısınma ya da duman olursa ana anahtarı hemen kapat.',
};
/** "Robotun burasındasın" yazısı ve noktası: adıma göre */
export function yerBilgisi(a, is) {
  if (!a) return { yazi: SAG_TANIMI, yer: 'motor' };
  if (['on-fis', 'on-tak'].includes(a.id)) return { yazi: 'Ön sağ motor: önden bakınca sağda, önde.', yer: 'onMotor' };
  if (a.asama === 0) return { yazi: { anahtar: 'Ana anahtar: arka üst plakada.', sarj: 'Şarj girişi: ana anahtarın yanında.', usb: 'ESP32: üst katta.', guc: 'Akü fişi: arkada, altta.' }[a.id], yer: 'bak' };
  if (a.asama <= 4) { const n = a.incele?.nesne || 'motor'; return { yazi: 'Şu an tezgâhtasın. Nokta, parçanın robottaki yeri.', yer: n }; }
  const k = (is?.gorus || a).kamera; if (k === K.olcFis || a.asama === 5 && a.id !== 'gecir-ust') return { yazi: SAG_TANIMI, yer: 'bak' };
  if (a.asama === 6 || k === K.olcBts || a.id === 'gecir-ust') return { yazi: 'Sağ motor sürücüsü: taban plakasının üstünde.', yer: 'bak' };
  if (a.asama === 9) return { yazi: SAG_TANIMI, yer: 'bak' };
  return { yazi: 'ESP32: üst katta.', yer: 'bak' };
}
/** Dersin ortak koda verdiği her şey. anahtar ve surum değişirse eski kayıt tanınmaz. */
export const DERS = {
  kimlik: 'arka-sag', no: 1, ad: 'Arka sağ motor', cumle: 'Motorun altı telini uzatır, sürücüye ve ESP32’ye takar, ölçersin.', anahtar: 'lale-kablaj3d-arka-sag', surum: 4,
  ASAMALAR, ADIMLAR, ILK, TERIM, GEZI, ELEKTRIK, SAG_TANIMI, yerBilgisi, sonBaslik: 'Arka sağ motor hattı bitti', kural: { uc: /^(bts|esp):/, sebep, dogruMu }, denetle: adimDenetle, veri: (v) => v,
};
