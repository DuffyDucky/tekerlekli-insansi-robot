// Dokuzuncu dersin elektrik kuralları: hangi uç nereye girer, yanlışsa ne olurdu. Her söz iki şey söyler: ne yaptın, ne olurdu. Doğru yerler kayıttan (veri) gelir.
export { dogruMu } from './ana-hat-kural.js';
const S = {
  'g08>r1:87': 'Kalın teli 87’ye lehimlerdin. Baraya giden tel de oraya gelecek: bara hep enerjili kalır, mantar kesemezdi.',
  'g08>r1:87a': 'Kalın teli 87a’ya lehimlerdin. Röle çekince bu uç boşta kalır, bara hiç beslenmezdi.',
  'g08>r1:85': 'Kalın teli bobinin eksi ucuna lehimlerdin. BC337 açılınca F1 onun üstünden toprağa kısa devre olur, kart yanardı.',
  'g08>r1:86': 'Kalın teli bobinin artı ucuna lehimlerdin. Bobin F1’den, mantara uğramadan beslenir, acil stop işe yaramazdı.',
  'g09>r1:87a': '87a’dan alırdın. Röle bırakınca bara enerjili kalır: mantara basınca robot durmaz, çalışmaya başlardı.',
  'g09>r1:30': '30’da F1’den gelen tel var. Oradan alsaydın bara röleye uğramaz, mantar hiçbir şeyi kesemezdi.',
  'g09>r1:86': 'Bobinin artı ucundan alırdın. Bara bobinle birleşir: mantara bassan da bara bobini besler, röle bırakmayabilirdi.',
  'g09>r1:85': 'Bobinin eksi ucundan alırdın. Motorlara yalnız bobinden geçen küçük akım kalır, program röleyi çekince de bara toprağa bağlanırdı.',
  'g09>yb': 'Artıyı yıldız barasına bağlardın. Orada bütün eksiler var: röle çekince akü kısa devre olurdu.',
  'g09>ab': 'Başka saplamaya takardın. Akım baranın bir ucundan öbür ucuna yürür, köprüler fazla akım taşırdı. Kayıtta yeri A3.',
  'g10>ab': 'F1’i doğrudan baraya bağlardın. Akım röleye de ön şarja da uğramaz, mantar barayı kesemezdi.',
  'g10>ks:CIK': 'Teli ÇIKIŞ’a takardın. Baraya giden tel de oradan çıkıyor: F1 baraya doğrudan bağlanır, mantar hiçbir şeyi kesmezdi.',
  'g10>ks:B+': 'F1’i bobin vidasına takardın. Oradan iki bobine de ulaşır, mantara bassan da röleler çekili kalabilirdi.',
  'g10>ks:B-': 'F1’i bobinin eksi vidasına takardın. BC337 açılınca F1 onun üstünden toprağa kısa devre olur, kart yanardı.',
  'g11>yb': 'Ön şarjın çıkışını eksiye bağlardın. K2 çekince direnç doğruca kısa devrede kalır, kızarırdı.',
  'g11>ab': 'Başka saplamaya takardın. Çalışırdı, ama kayıtta kalın telle aynı yerde durur: A3. Arayan orada bulsun.',
  'a01>sk:F2': 'F2’den alırdın. Oranın sigortası 15 A, bu ince tele büyük: tel ezilince sigorta geç atar, tel ısınıp yanardı.',
  'a01>sk': 'Başka bir hattın sigortasından alırdın. O hattın sigortası atınca röle de bırakır, robot sebepsiz dururdu. Bobinlerin kendi yuvası F5, 2 A.',
  'a02r>r1:85': 'Artıyı 85’e lehimlerdin. Oradan arayüz kartına tel gidecek: BC337 açılınca 12 V bobine uğramadan toprağa akar, kart yanardı.',
  'a02r>r1:87': 'Artıyı kontağın çıkışına bağlardın. Mantardan gelen ince tel barayı beslemeye kalkar, F5 atardı.',
  'a02r>r1:87a': 'Artıyı 87a’ya bağlardın. Röle dinlenirken 87a, F1’den gelen 30 ile birleşir: mantar basılıyken de bobin devresi canlı kalırdı.',
  'a02r>r1:30': 'Artıyı 30’a bağlardın. F1’in akımı ince telle bobin devresine girer, mantar basılıyken de ön şarj rölesi beslenirdi.',
  'a03>ak:K2-': 'Ana röleyi K2’nin anahtarına bağlardın. Program ön şarj derken ana röle çeker, bara bir anda dolar, kontak yapışabilirdi.',
  'a03>ak:GND': 'Bobinin eksisini doğrudan GND’ye bağlardın. Program röleyi bırakamaz: mantar serbestken bara hep enerjili kalırdı.',
  'a03>ak:AKU': 'Bobinin eksisini akü ölçümünün ucuna takardın. 12 V bobinden geçip ESP32’ye ulaşır, kartı yakardı.',
  'a04>ks:B-': 'Artıyı eksi vidaya takardın. Oradan arayüz kartına tel gidecek: BC337 açılınca 12 V bobine uğramadan toprağa akar, kart yanardı.',
  'a05>ak:K1-': 'Ön şarjı K1’in anahtarına bağlardın. İki röle birlikte çeker, bara yavaş dolacağına bir anda dolardı.',
  'a05>ak:GND': 'Bobinin eksisini doğrudan GND’ye bağlardın. Mantar serbest kaldığı an ön şarj rölesi çeker, bara program istemeden dolardı.',
  'a05>ak:AKU': 'Bobinin eksisini akü ölçümünün ucuna takardın. 12 V bobinden geçip ESP32’ye ulaşır, kartı yakardı.',
  'a06p>oc:V1': '12 V’u modülün ESP32 yanına verirdin. Işık yalıtımı atlanır, 12 V doğruca ESP32’ye gider, yakardı.',
  'a06p>oc:V2': '12 V’u modülün ESP32 yanına verirdin. Işık yalıtımı atlanır, 12 V doğruca ESP32’ye gider, yakardı.',
  'a06p>oc:IN2': 'İkinci girişe takardın. Orası baraya bağlanacak: bobin baradan beslenir, mantara bassan da röle bırakmazdı.',
  'a06p>oc': '12 V’u G ağzına takardın. G toprağa gidecek: siyah tel de takılınca kısa devre olur, F5 atardı.',
  'a06n>ak:AKU': 'LED’in eksisini akü ölçümünün ucuna takardın. ESP32’ye fazla gerilim gidebilir, mantarın haberi de gelmezdi.',
  'a06n>ak': 'Burası bir röle bobininin eksisi. LED yalnız o röle çekiliyken yanar, mantarın haberi yanlış gelirdi.',
  'g07>ak:GND': 'Akünün artısını toprağa lehimlerdin. Teldeki direnç yangını önler, ama program aküyü hep boş görürdü.',
  'g07>ak': 'Akünün artısını bir röle bobininin eksisine bağlardın. Program aküyü okuyamazdı.',
};
/** Yanlış uç için söz; doğru uçta null */
export function sebep(veri, kimlik, ucId) {
  const t = veri.teller.find((x) => x.kimlik === kimlik), u = veri.uclar.find((x) => x.id === ucId); if (!t || !u) throw new Error(`bilinmeyen çift: ${kimlik} / ${ucId}`); if (t.hedefler.includes(ucId)) return null;
  return S[`${kimlik}>${ucId}`] || S[`${kimlik}>${u.parca}`] || `${t.ad} için burası yanlış yer. Bağlasaydın akımın yolu değişir, mantar ya da sigorta yolun dışında kalabilirdi.`;
}
