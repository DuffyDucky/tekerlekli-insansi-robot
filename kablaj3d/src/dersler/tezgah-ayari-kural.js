// Beşinci dersin sayıları ve ret sözleri. Sayılar referans/blokB-gercekler.md § 1'den; her ret sözü: ne yaptın, ne olurdu.
export const BANT = { servo: [5.95, 6.05], cevre: [4.9, 5.1], kaynakV: 12, kaynakA: 0.5 };
const tr = (v, n = 2) => v.toFixed(n).replace('.', ',');
/** ÇEVRE çıkışı v volt olursa sonarın ESP32 pinine verdiği gerilim: 4,7 kΩ / 10 kΩ bölücü */
export const sonarPin = (v) => v * 10 / 14.7;
export const PIN_SINIR = 3.6;
/** Bırakılan değer bandın dışında: ekrandaki sayı + ne olurdu + ne yapmalı */
export function deger(b, v) {
  const yuksek = v > b.aralik[1]; if (b.nesne === 'dugme:V') return `Göstergede ${tr(v)} V. ${yuksek ? 'Robotun aküsünden yüksek, kartı boşuna zorlar. Sola çevir.' : 'Kart gerçekte 12 V ile çalışacak, onu taklit ediyoruz. Sağa çevir.'}`;
  if (b.nesne === 'dugme:A') return `Göstergede ${tr(v)} A. ${yuksek ? 'Bir şey yanlış bağlanırsa bu akımın hepsi karta gider. Sola çevir.' : 'Bu kadar az akımla kart çalışmaya başlayamayabilir. Sağa çevir.'}`;
  if (b.hedef === 'ayar:tzD') { if (Math.abs(v - 6) <= 0.12) return `Ekranda ${tr(v)}: bu kolların gerilimi, ÇEVRE’nin değil. Böyle bıraksaydın ESP32 pinine ${tr(sonarPin(v))} V giderdi, sınırı ${tr(PIN_SINIR, 1)} V. 5,00’a in.`; return yuksek ? `Ekranda ${tr(v)}. ÇEVRE 5,10’u geçmemeli: sonarlar ESP32 pinine ${tr(sonarPin(v))} V verirdi, sınırı ${tr(PIN_SINIR, 1)} V. Sola çevir.` : `Ekranda ${tr(v)}. 4,90’ın altında ESP32 kararsız çalışabilir. Sağa çevir.`; }
  return `Ekranda ${tr(v)}. ${yuksek ? 'Servolar 6 V istiyor, bu onlara fazla. Sola çevir.' : 'Servolar 6 V istiyor, bununla güçsüz kalırlar. Sağa çevir.'}`;
}
/** Kaynak kıskacı yanlış uca: kart kimliği → sözler */
export const kisRet = (k) => ({
  [`k:arti>${k}:IN-`]: 'Artıyı IN−’ye götürdün: giriş ters olurdu. Bu kartta ters giriş koruması yok, çıkışı açınca bozulabilirdi.',
  [`k:arti>${k}:OUT+`]: 'Artıyı OUT+’ya götürdün. Orası kartın çıkışı: 12 V’u tersinden verirdin, kart bozulabilirdi. IN+ ucuna götür.',
  [`k:arti>${k}:OUT-`]: 'Artıyı OUT−’ye götürdün. Eksiler kartta ortak: çıkışı açınca artı ile eksi birleşirdi. IN+ ucuna götür.',
  [`k:eksi>${k}:IN+`]: 'Eksiyi IN+’ya götürdün: giriş ters olurdu. Bu kartta ters giriş koruması yok, çıkışı açınca bozulabilirdi.',
  [`k:eksi>${k}:OUT+`]: 'Eksiyi OUT+’ya götürdün. Kartın çıkışı kaynağın eksisiyle kısa devre olurdu. IN− ucuna götür.',
  [`k:eksi>${k}:OUT-`]: 'Eksiyi OUT−’ye götürdün. Bu kartta iki eksi ortak görünüyor ama ölçmeden güvenme: giriş kendi ucundan beslenir. IN−’ye götür.',
});
/** Ölçü ucu yanlış uca */
export const probRet = (k) => ({
  [`prob:siyah>olc:${k}:OUT+`]: 'Siyah ucu OUT+’ya götürdün. Uçlar ters olunca ekran eksi yazar, ayarlarken şaşırırsın. OUT−’ye götür.',
  [`prob:siyah>olc:${k}:IN-`]: 'Siyah ucu girişe götürdün. Biz çıkışı ölçeceğiz, OUT−’ye götür.', [`prob:siyah>olc:${k}:IN+`]: 'Siyah ucu IN+’ya götürdün. Orada kaynağın 12 V’u olacak, çıkışı değil onu ölçerdin. OUT−’ye götür.',
  [`prob:kirmizi>olc:${k}:OUT-`]: 'Kırmızı ucu OUT−’ye götürdün. İki uç aynı yere değerse ekran 0,00’da kalır. OUT+’ya götür.',
  [`prob:kirmizi>olc:${k}:IN+`]: 'Kırmızı ucu IN+’ya götürdün. Ekranda kaynağın 12 V’unu okurdun, vidayı çevirsen de değişmezdi. OUT+’ya götür.', [`prob:kirmizi>olc:${k}:IN-`]: 'Kırmızı ucu IN−’ye götürdün. Orası eksi, ekran 0,00’da kalırdı. OUT+’ya götür.',
});
/** Çıkış açıkken kıskaca dokunmak; bağlamadan açmak */
export const ACIKKEN = { 'k:arti>': 'Çıkış açık. Kıskacı şimdi sökseydin ucunda 12 V olurdu, değdiği yerde kısa devre yapardı. Önce çıkışı kapat, sonra sök.', 'k:eksi>': 'Çıkış açık. Bağlantı açıkken değişmez: kıskaç kayıp artıya değerse kısa devre olurdu. Önce çıkışı kapat, sonra sök.' };
export const BAGLAMADAN = { 'dugme:cikis>': 'Çıkışı açmak için erken. Şimdi açsaydın boştaki kıskaçta 12 V olurdu, değdiği yerde kısa devre yapardı. Önce bağla.' };
export const KAPATMA = { 'dugme:cikis>': 'Çıkışı kapatırsan ekran 0’a iner, neyi ayarladığını göremezsin. Önce ekrandaki işi bitir.' };
