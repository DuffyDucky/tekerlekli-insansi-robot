// Dördüncü dersin elektrik kuralları (dönüştürücüler): hangi tel hangi uca girer, yanlışsa ne olur. Doğru yerler kayıttan (veri) gelir.
export function dogruMu(veri, kimlik, ucId) { return veri.teller.find((t) => t.kimlik === kimlik).hedefler.includes(ucId); }
const AD = { xlA: 'A kartı', xlB: 'B kartı', xlC: 'ÇEVRE kartı' }, YERI = { xlA: 'A', xlB: 'B', xlC: 'ÇEVRE' };
const SAP = { A1: 'sol sürücü ile kolların yeri', A2: 'sağ sürücünün yeri', A3: 'baraya gelen besleme telinin yeri', A4: 'ince algı telinin yeri', Y1: 'sol sürücü ile kolların yeri', Y2: 'sağ sürücünün yeri', Y3: 'aküden gelen telin yeri', Y4: 'ÇEVRE kartının yeri', Y5: 'göğüs ekranının yeri' };
const boyun = (t) => ({ k: t.kablo, giris: /^G1[458]$/.test(t.kablo), arti: t.kimlik.endsWith('arti'), kart: t.a[0].split(':')[0] });
/** Başka karta götürülen tel */
function baskaKart(t, u) {
  const { k, giris, kart } = boyun(t), yer = `${AD[u.parca]}. Bu tel (${k}) ${YERI[kart]} kartının`;
  if (u.parca === 'xlC') return `Burası ${yer}. ${giris ? 'ÇEVRE kartının girişi ayrı, 5 A sigortadan beslenir' : 'ÇEVRE 5 V verir, kol servoları 6 V ister'}.`;
  if (kart === 'xlC') return giris ? `Burası ${yer}. Üstelik ince (18 AWG): kol servolarının akımı onu ısıtır.` : `Burası ${yer}. Burada 6 V var: 5 V isteyen ESP32 ve kartlar yanabilir.`;
  return `Burası ${yer}. A sağ kolu, B sol kolu besler: karışırsa sigorta ve ayar yanlış kolu gösterir.`;
}
function kendiKart(t, u) {
  const { giris, arti, k } = boyun(t), cikis = u.anahtar.startsWith('OUT'), art = u.anahtar.endsWith('+');
  if (giris && cikis) return arti ? `${u.yazi} kartın ÇIKIŞI. 12 V buraya girerse kart da arkasındaki ${k === 'G18' ? 'ESP32 de' : 'servolar da'} yanabilir.` : `${u.yazi} kartın ÇIKIŞI. Aküden gelen toprak girişe, IN− ucuna bağlanır.`;
  if (!giris && !cikis) return arti ? `${u.yazi} kartın GİRİŞİ, orada 12 V olur. ${k === 'G19' ? 'Bu tel 5 V’luk kartlara gidiyor: 12 V hepsini' : 'Bu tel 6 V’luk servolara gidiyor: 12 V hepsini'} yakar.` : `${u.yazi} kartın GİRİŞİ. Bu tel çıkıştan alınır, OUT− ucuna bağlanır.`;
  if (giris) return `${u.yazi} girişin ${art ? 'artısı' : 'eksisi'}. + ile − ters girerse kart ilk anda yanabilir: ters bağlantı koruması yazmıyor.`;
  return `${u.yazi} çıkışın ${art ? 'artısı' : 'eksisi'}. + ile − ters girerse ${k === 'G19' ? 'ESP32 ve kartlar ters beslenir, yanar' : 'servolar ters beslenir, dağıtım kartındaki kondansatörler patlayabilir'}.`;
}
function bara(t, u) {
  const { k, giris, arti } = boyun(t), A = u.anahtar[0] === 'A';
  if (!giris) return `Burası ${A ? '12 V' : 'toprak'} barası. Bu tel (${k}) kartın çıkışıdır, ${k === 'G19' ? 'arayüz kartına' : 'dağıtım kartına'} gider. ${A ? 'Baraya değerse kartın çıkışına 12 V basılır.' : arti ? 'Baraya değerse kartın çıkışı kısa devre olur.' : 'Baraya takılırsa servo akımı yanlış yoldan döner.'}`;
  if (A !== arti) return arti ? 'Y saplamaları toprak barası. 12 V teli buraya girerse kısa devre olur.' : 'A saplamaları 12 V barası. Toprak teli buraya girerse akü kısa devre olur.';
  if (k === 'G18' && arti) return 'ÇEVRE’nin 12 V artısı (G18) baraya değil, sigorta kutusundaki F4 ucuna gider. Baradan alırsan bu ince tel sigortasız kalır.';
  const dogru = t.b[0].split(':')[1]; return `${u.yazi} de aynı baraya bağlı, ama orası ${SAP[u.anahtar]}. Bu tel (${k}) ${dogru} saplamasına gider: bir saplamaya en çok 4 pabuç sığar.`;
}
/** Yanlış uç için en çok üç kısa cümle: ne ve neden. Doğru uçta null. */
export function sebep(veri, kimlik, ucId) {
  const t = veri.teller.find((x) => x.kimlik === kimlik), u = veri.uclar.find((x) => x.id === ucId); if (!t || !u) throw new Error(`bilinmeyen çift: ${kimlik} / ${ucId}`); if (t.hedefler.includes(ucId)) return null;
  return u.parca === 'bara' ? bara(t, u) : u.parca !== t.a[0].split(':')[0] ? baskaKart(t, u) : kendiKart(t, u);
}
