// Onuncu dersin elektrik kuralları: hangi uç nereye girer, yanlışsa ne olurdu. Her söz iki şey söyler: ne yaptın, ne olurdu. Doğru yerler kayıttan (veri) gelir.
export { dogruMu } from './ana-hat-kural.js';
export const BANT10 = { cikis: [11.9, 12.1], kaynakV: 12.8, kaynakA: 0.5 };
const tr = (v, n = 2) => v.toFixed(n).replace('.', ',');
/** Ayar işinde bandın dışında bırakılan değer */
export function deger(b, v) {
  const y = v > b.aralik[1]; if (b.nesne === 'dugme:V') return `Göstergede ${tr(v)} V. ${y ? 'Aküden yüksek, kartı boşuna zorlar. Sola çevir.' : 'Robotta bu hatta akü gerilimi olacak, onu taklit ediyoruz. Sağa çevir.'}`;
  if (b.nesne === 'dugme:A') return `Göstergede ${tr(v)} A. ${y ? 'Lehimde bir yanlış varsa bu akımın hepsi karta gider. Sola çevir.' : 'Bu kadar az akımla kart çalışmaya başlayamayabilir. Sağa çevir.'}`;
  return `Ekranda ${tr(v, 1)}. ${y ? 'Göğüs ekranı 12 V ister, bu ona fazla: ekranı bozabilirdi. Sola çevir.' : 'Göğüs ekranı 12 V ister, bununla açılmayabilir. Sağa çevir.'}`;
}
const DOLU = 'Dolu bir saplamaya takardın: orada köprülerle birlikte dört halka var. Beşincisiyle somun iyi tutmaz, ek yeri ısınır. Yeri';
const BASKA_Y = 'Başka saplamaya takardın. Çalışırdı, ama arıza ararken kayıttaki yerinde bulamazdın. Yeri';
const S = {
  'g20p>rg:IN-': 'Kırmızı teli IN−’ye lehimlerdin, giriş ters olurdu. Bu kartta ters bağlantı koruması yok, ilk elektrikte bozulurdu.',
  'g20p>rg:OUT+': 'Kırmızı teli çıkışa lehimlerdin. Akü gerilimi kartı atlayıp doğruca ekrana giderdi, ayarın hiçbir işe yaramazdı.',
  'g20p>rg:OUT-': 'Kırmızı teli çıkışın eksisine lehimlerdin. Eksiler kartta ortak sayılır: artı ile eksi birleşir, kısa devre olurdu.',
  'g20p>sk:F5': 'F5’ten alırdın. Orası mantarın hattı: göğüs ekranı akımı aşınca F5 atar, robot sebepsiz dururdu.',
  'g20p>sk:F1': 'F1’den alırdın. Oranın sigortası 20 A, bu tele çok büyük: tel ezilince sigorta geç atar, tel yanardı.',
  'g20p>sk': 'Başka bir hattın çıkışından alırdın. O hattın sigortası bu ekrana göre seçilmedi: ikisinden biri atınca ikisi de kesilirdi. Ekranın yuvası F6, 3 A.',
  'sv3p>dc:GND': 'Artıyı GND vidasına takardın, siyah tel de V+’ya kalırdı. Karttaki büyük kondansatör ters gerilim görür, patlayabilirdi.',
  'sv3p>dc': '6 V’u bir sinyal pinine takardın. Oraya servo kartının ince çıkışı gelecek: 6 V o çıkışı bozabilirdi.',
  'g16u>yb': 'Artı hattını eksi baraya takardın. Yuvaya sigorta konunca artı yerine eksi gider, C kartı çalışmazdı.',
  'g16u>ab:S3': `${DOLU} A2.`,
  'g16u>ab:S1': `${DOLU} A2.`,
  'g16u>ab': `${BASKA_Y} A2.`,
  'g16p>xc:OUT+': 'Artıyı çıkışa takardın. Akü gerilimi kartı atlar, kafa motorlarına 6 V yerine 12 V giderdi.',
  'g16p>xc': 'Artıyı eksi vidasına takardın, giriş ters olurdu. Bu kartta da ters bağlantı koruması yok, ilk elektrikte bozulurdu.',
  'g16n>ab': 'Kartın eksisini artı baraya takardın. Röle çekince C kartının eksisi 12 V’a çıkar: kafa çalışmaz, sinyal telinden servo kartı bozulabilirdi.',
  'g16n>yb:S5': `${BASKA_Y} Y2.`,
  'g16n>yb': `${DOLU} Y2.`,
  'g20n>ab': 'Ekran hattının eksisini artı baraya takardın. Röle çekince kartın eksisi 12 V’a çıkar: ekran açılmaz, sonradan bağlanan görüntü kablosu da bozulabilirdi.',
  'g20n>yb': `${DOLU} Y5.`,
  'p03p>dc': 'Pan telini TILT’e takardın. Program kafayı döndürmek isteyince kafa eğilir, yanlış motor zorlanırdı.',
  'g22p>oc:IN1': 'IN1’e takardın. Mantardan gelen artı da orada, ikisi birleşirdi: mantara bassan da bobin baradan beslenir, röle bırakmazdı.',
  'g22p>oc': 'Artıyı G ağzına takardın. G toprağa gidecek: yuvaya sigorta konunca kısa devre olur, sigorta atardı.',
  'g22n>ab': 'Haberin eksisini artı baraya takardın. PC817’nin iki G’si ortak: toprak artıya bağlanır, röle çekince kısa devre olurdu.',
  'g22n>yb': `${DOLU} Y5.`,
};
/** Servo kartının kanalları: kim kullanıyor (kayıt: P01–P03, Q01–Q03) */
const kanal = (n) => (n <= 3 ? 'sağ kolun' : n >= 5 && n <= 8 ? 'sol kolun' : n >= 10 && n <= 12 ? 'bir sonarın' : null);
export function kanalSoz(kimlik, u) {
  const d = kimlik === 'p03p' ? ['kafa dönmez', 'K4'] : ['kafa eğilmez', 'K9'], n = +u.slice(1); if (u === 'K4V') return 'V+ pinine takardın, orası kırmızı sıra. Sinyal yerine boş bir besleme pini gelir, kafa hiç kımıldamazdı. Sarı sıraya tak.';
  if (n === 4) return 'K4’e takardın. Orası pan motorunun kanalı: program dön deyince kafa eğilirdi.'; if (n === 9) return 'K9’a takardın. Orası tilt motorunun kanalı: program eğil deyince kafa dönerdi.';
  const k = kanal(n), b = `K${n}’${{ 0: 'a', 1: 'e', 2: 'ye', 3: 'e', 5: 'e', 6: 'ya', 7: 'ye', 8: 'e', 10: 'a', 11: 'e', 12: 'ye', 13: 'e', 14: 'e', 15: 'e' }[n]} takardın.`; return k ? `${b} Orası ${k} kanalı: ${n >= 10 ? 'sonar sorusu motora gider, kafa titreyebilirdi' : 'kol oynarken kafa da oynardı'}. Doğrusu ${d[1]}.` : `${b} Orası boş bir kanal, program oraya komut göndermez: ${d[0]}di. Doğrusu ${d[1]}.`;
}
/** Yanlış uç için söz; doğru uçta null */
export function sebep(veri, kimlik, ucId) {
  const t = veri.teller.find((x) => x.kimlik === kimlik), u = veri.uclar.find((x) => x.id === ucId); if (!t || !u) throw new Error(`bilinmeyen çift: ${kimlik} / ${ucId}`); if (t.hedefler.includes(ucId)) return null; if (u.parca === 'pca') return kanalSoz(kimlik, u.anahtar);
  return S[`${kimlik}>${ucId}`] || S[`${kimlik}>${u.parca}`] || `${t.ad} için burası yanlış yer. Bağlasaydın akımın yolu değişir, sigorta yolun dışında kalabilirdi.`;
}
/** Kaynak kıskacı yanlış uca */
export const KIS10 = {
  'k:arti>ub:g20n': 'Kırmızı kıskacı siyah tele taktın: giriş ters olurdu. Bu kartta ters bağlantı koruması yok, çıkışı açınca bozulurdu.',
  'k:arti>rg:OUT+': 'Kırmızı kıskacı kartın çıkışına taktın. 12,8 V tersten girerdi, kart bozulabilirdi. Kırmızı telin boş ucuna götür.', 'k:arti>rg:OUT-': 'Kırmızı kıskacı çıkışın eksisine taktın. Eksiler kartta ortak sayılır: çıkışı açınca kısa devre olurdu.',
  'k:eksi>ua:g20p': 'Siyah kıskacı kırmızı tele taktın. Orada kaynağın artısı var: çıkışı açınca artı ile eksi doğrudan birleşirdi.',
  'k:eksi>rg:OUT+': 'Siyah kıskacı OUT+’ya taktın. Kartın çıkışı kaynağın eksisiyle kısa devre olurdu. Siyah telin boş ucuna götür.', 'k:eksi>rg:OUT-': 'Siyah kıskacı çıkışın eksisine taktın. Akım giriş telinden değil karttan dönerdi, lehimlediğin siyah tel denenmemiş kalırdı.',
};
