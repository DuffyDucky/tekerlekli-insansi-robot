// On beşinci dersin kuralları: hangi uç nereye girer, yanlışsa ne olurdu. Her söz iki şey söyler: ne yaptın, ne olurdu. Doğru yerler kayıttan (veri) gelir. Kaynak: referans/blokF-gercekler.md § 4.2.
import { sebep as sebep10 } from './panel-cikislari-kural.js';
export { dogruMu } from './ana-hat-kural.js';
export const BANT15 = { kaynakV: 12.8, kaynakA: 2, cikis: [11.4, 12.6], diyot: [80, 450], adaptor: [11, 13] };
const tr = (v, n = 2) => v.toFixed(n).replace('.', ',');
export function deger(b, v) {
  const y = v > b.aralik[1]; if (b.nesne === 'dugme:V') return `Göstergede ${tr(v)} V. ${y ? 'Aküden yüksek, kartı boşuna zorlar. Sola çevir.' : 'Robotta bu hatta akü gerilimi olacak, onu taklit ediyoruz. Sağa çevir.'}`;
  return `Göstergede ${tr(v)} A. ${y ? 'Bir şey yanlışsa bu akımın hepsi karta gider. Sola çevir.' : 'Kart direnci beslerken 0,6 A dolayı ister. Sınır az kalırsa gerilim düşer, sağlam kartı bozuk sanırsın. Sağa çevir.'}`;
}
const PORT = { P1: 'port 1', P2: 'port 2', P3: 'ortadaki port', UC: 'yandaki port' };
const S = {
  'g21p>rg:OUT-': 'Kırmızı teli OUT−’ye lehimlerdin. Ekrana artı ile eksi ters giderdi: koruması yok sayılır, yanardı.',
  'g21p>jk:-': 'Kırmızı teli dış kontağa lehimlerdin. Adaptörde içerisi artıydı: ekran ters beslenir, yanardı.',
  'h02>ek:MINI': 'Görüntü fişini yandaki mini ağza zorlardın. O ağız görüntü almaz, üstelik daha küçüktür: zorlanınca kırılırdı.',
  'h02>ek:12V': 'Görüntü fişini 12 V ağzına zorlardın. Ağzın ortasındaki ince pim eğilir, ekran bir daha beslenemezdi.',
  'h02>ek:TOUCH': 'Görüntü fişini dokunmatik ağzına zorlardın. Ağız çok küçük: metali kartından kopardı.',
  'g21f>ek:HDMI': '12 V fişini görüntü ağzına değdirirdin. Fişin metali ağızdaki ince pimlere dokunursa görüntü kartı yanabilirdi.',
  'g21f>ek:MINI': '12 V fişini mini ağza değdirirdin. Fişin metali ince pimlere dokunursa ekran bozulabilirdi.',
  'g21f>ek:TOUCH': '12 V fişini dokunmatik ağzına değdirirdin. O ağız 5 V ister: 12 V dokunmatiği yakardı.',
  'u05e>ek:HDMI': 'Dokunmatik fişini görüntü ağzına sokardın. Boşlukta sallanır, içerideki pimleri ezerdi.',
  'u05e>ek:MINI': 'Dokunmatik fişini mini ağza zorlardın. Biçimleri benzer ama aynı değil: ağız kırılırdı.',
  'u03>hb': 'Uzatmanın ucunu hub’ın çıkışına götürdün. İki ağız birbirine girmez: hub robotun bilgisayarını hiç görmezdi. Hub’ın kendi kablosunun fişine götür.',
  'u05>hb:GIR': 'Ekranın fişini hub’ın kendi fişine götürdün. İki erkek uç birbirine girmez. Hub’ın üstündeki port 1’e götür.',
  'u06>hb:GIR': 'ESP32’nin fişini hub’ın kendi fişine götürdün. İki erkek uç birbirine girmez. Hub’ın üstündeki port 2’ye götür.',
};
export function sebep(veri, kimlik, ucId) {
  const t = veri.teller.find((x) => x.kimlik === kimlik), u = veri.uclar.find((x) => x.id === ucId); if (!t || !u) throw new Error(`bilinmeyen çift: ${kimlik} / ${ucId}`); if (t.hedefler.includes(ucId)) return null; if (/^g20/.test(kimlik)) return sebep10(veri, kimlik, ucId);
  const s = S[`${kimlik}>${ucId}`] || S[`${kimlik}>${u.parca}`]; if (s) return s;
  if (u.parca === 'hb') return `${kimlik === 'u05' ? 'Ekranın' : 'ESP32’nin'} fişini hub’ın ${PORT[u.anahtar]} ağzına takardın. Bozulmaz, çalışırdı; ama arıza ararken kayıttaki yerinde bulamazdın. Yeri ${kimlik === 'u05' ? 'port 1, kablodan en uzaktaki' : 'port 2, kabloya en yakın olan'}.`;
  return `${t.ad} için burası yanlış yer. Bağlasaydın hat kayıttakinden başka yere giderdi.`;
}
/** Kaynak kıskacı yanlış uca */
export const KIS15 = {
  'k:arti>ub:g20n': 'Kırmızı kıskacı siyah tele taktın: giriş ters olurdu. Bu kartta ters bağlantı koruması yok, çıkışı açınca yanardı.',
  'k:arti>rg:OUT+': 'Kırmızı kıskacı kartın çıkışına taktın. 12,8 V tersten girerdi, kart bozulabilirdi. Kırmızı telin boş ucuna götür.', 'k:arti>rg:OUT-': 'Kırmızı kıskacı çıkışın eksisine taktın. Eksiler kartta ortak sayılır: çıkışı açınca kısa devre olurdu.',
  'k:eksi>ua:g20p': 'Siyah kıskacı kırmızı tele taktın. Orada kaynağın artısı var: çıkışı açınca artı ile eksi doğrudan birleşirdi.',
  'k:eksi>rg:OUT+': 'Siyah kıskacı OUT+’ya taktın. Kartın çıkışı kaynağın eksisiyle kısa devre olurdu. Siyah telin boş ucuna götür.', 'k:eksi>rg:OUT-': 'Siyah kıskacı çıkışın eksisine taktın. Akım giriş telinden değil karttan dönerdi, siyah telin lehimi denenmemiş kalırdı.',
};
