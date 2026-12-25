// Enerjili tezgâh hareketleri: veriyle çağrılan üreticiler (uretici.js'in eşi; dünyası dunya-tezgah.js, sayıları enerji.js). Saf veri.
//   kiskac: kaynak kıskacını kısa tele   prob: iğne ucu bacağa   kprob: kıskaçlı ucu kısa tele   dugme: kaynağın V / A düğmesi   trimpot: tornavidayla ayar   cikis: çıkışı aç / kapat
//   boya: vidaya bir damla   koy: etiket, diyot, jumper bir yere   evir: kartı çevir   karar: [adaylar] (yanlış aleti tutmak hemen, sebebiyle reddedilir)
import { iskaSoz } from '../../devre.js';
const adim = (tur, o, isler) => { const y = { ...o }; delete y.isler; return { tur, canli: [], gizle: [], alet: 'multimetre', ...y, bekle: isler }; };
export const tek = (o, is) => adim(is.tur, o, [is]);
export const cok = (o) => adim(o.isler[0].tur, o, o.isler);
export const kiskac = (ad, hedef, ek = {}) => ({ tur: 'kiskac', nesne: 'k:' + ad, hedef, iska: 'Kıskaç teli ısırmadı. Ağzını mavi halkadaki çıplak uca getir.', ...ek, sonuc: { ['kis/' + ad]: hedef, ...ek.sonuc } });
/** r: 'kirmizi' | 'siyah'. sil: öbür uç kalksın */
export const prob = (r, h, ek = {}) => { const { sil, ...o } = ek; return { tur: 'olc', nesne: 'prob:' + r, hedef: 'olc:' + h, iska: iskaSoz(r, 'olc:' + h), ...o, sonuc: { ...(sil && { ['prob/' + (r === 'siyah' ? 'kirmizi' : 'siyah')]: null }), ['prob/' + r]: 'olc:' + h, ...o.sonuc } }; };
/** Kıskaçlı ölçü ucu kısa tele: 'xlA:OUT-' */
export const kprob = (r, h, ek = {}) => prob(r, h, { iska: `${r === 'siyah' ? 'Siyah' : 'Kırmızı'} uç ${h.split(':')[1].replace('-', '−')} telini ısırmadı. Ağzını mavi halkadaki çıplak uca getir.`, ...ek });
/** V / A düğmesi: aralik kabul bandı, orta hedef */
export const dugme = (ad, orta, pay, ek = {}) => ({ tur: 'ayarla', nesne: 'dugme:' + ad, hedef: 'deger:' + ad, orta, aralik: [+(orta - pay).toFixed(3), +(orta + pay).toFixed(3)], degerYer: 'kay/' + ad, birim: ad, ...ek, sonuc: { ['kay/' + ad]: orta, ...ek.sonuc } });
export const trimpot = (kart, orta, aralik, ek = {}) => ({ tur: 'ayarla', nesne: 'alet:tornavida', hedef: 'ayar:' + kart, orta, aralik, degerYer: 'ayar/' + kart, birim: 'V', iska: 'Tornavida vidaya oturmadı. Ucunu mavi halkadaki küçük pirinç vidaya getir.', ...ek, sonuc: { ['ayar/' + kart]: orta, ...ek.sonuc } });
export const cikis = (ac, ek = {}) => ({ tur: 'bas', nesne: 'dugme:cikis', hedef: ac ? 'acik' : 'kapali', ...ek, sonuc: { cikis: ac ? 1 : 0, ...ek.sonuc } });
export const boya = (kart, ek = {}) => ({ tur: 'boya', nesne: 'alet:boya', hedef: 'ayar:' + kart, iska: 'Fırça vidaya değmedi. Ucunu mavi halkadaki küçük pirinç vidaya getir.', ...ek, sonuc: { ['boya/' + kart]: 1, ...ek.sonuc } });
export const koy = (ne, yer, ek = {}) => ({ tur: 'koy', nesne: 'p:' + ne, hedef: yer, iska: 'Yerine denk gelmedi. Mavi halkaya getir.', ...ek, sonuc: { ['p/' + ne]: yer, ...ek.sonuc } });
export const evir = (kart, ek = {}) => ({ tur: 'evir', nesne: 'kart:' + kart, hedef: 'alt', ...ek, sonuc: { ['cevrik/' + kart]: 1, ...ek.sonuc } });
