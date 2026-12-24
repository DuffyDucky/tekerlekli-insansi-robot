// Kalıplar: ders 1 ve 2'de öğretilen hareketlerin veriyle çağrılan üreticileri. Saf veri (three yok, DOM yok). Yeni ders = bu çağrılar + kendi tuzakları + metin.
// Her üretici ADIM (ya da İŞ) döndürür; "o" içindeki alanlar (id, asama, kamera, canli, gizle, talimat, neden, bilgi, tamam, ret …) olduğu gibi adıma geçer.
// Durum alanlarının anlamı: dunya-kalip.js başı. İşe özel alanlar: gorus (kamera…), bilgi (adımın notunun yerine), iska (boşa bırakınca), ret (yanlış yere; {bu} = götürülen uç).
import { iskaSoz, yerAdi } from '../../devre.js';
const adim = (tur, varsayilan, o, bekle) => { const y = { ...o }; for (const k of ['isler', 'teller', 'demet', 'demetler', 'halkalar', 'ilk', 'toplu', 'sozler', 'oldular', 'gorusler', 'vidalar', 'somunlar', 'ciftler', 'fisler', 'etiketler', 'konum', 'tel', 'taraf', 'uc', 'renk']) delete y[k]; return { tur, ...varsayilan, ...y, bekle }; };
const listele = (x) => (Array.isArray(x) ? x : [x]);
export const ISKA = { pin: 'Uç pine denk gelmedi. Siyah dişi ucun ağzını mavi halkadaki pinin sivri ucuna getir.', yol: 'Teller elinden çıktı. Uçlarını yeniden tut, parlayan halkaya kadar götür.', klemens: 'Uç ağza girmedi. Metal ucu mavi halkaya getir.', saplama: 'Pabuç saplamaya geçmedi. Halkanın deliğini mavi halkaya getir.', etiket: 'Etiket yerine denk gelmedi. Mavi halkaya getir.', fis: 'Fiş yuvaya denk gelmedi. Ağzını mavi halkaya getir.', pabuc: 'Pabuç yuvaya girmedi. Kovanı mavi halkaya getir.', ek: 'Uçlar buluşmadı. Metal ucu mavi halkadaki uca değdir.' };

/** Bir telin bir ucunu bir yere takma işi. ek: { talimat, oldu, esdeger, sonuc } */
export const takIs = (taraf, tel, hedef, ek = {}) => ({ tur: 'bagla', nesne: `${taraf}:${tel}`, hedef, ...ek, sonuc: { [`${taraf}/${tel}`]: hedef, ...ek.sonuc } });
export const cekIs = (taraf, tel, hedef, ek = {}) => ({ tur: 'cek', nesne: `${taraf}:${tel}`, hedef, oldu: 'Tel yerinde kaldı.', ...ek, sonuc: { [`cek3/${taraf}-${tel}${ek.no || ''}`]: 1, ...ek.sonuc } });

/** soy: { tel, uc: 'a' | 'b' } */
export const soy = (o) => adim('soy', { alet: 'soyucu' }, o, [{ tur: 'soy', nesne: 'alet:soyucu', hedef: `${o.uc || 'a'}:${o.tel}`, sonuc: { [`soyA/${o.tel}`]: 7, ...o.sonra2 } }]);
/** ucu yalıt (tezgâhta, ikinci dersin tezgâhı): o.tel ucuna makaron; o.toplu: öbür uçları ve sonrasını aynı işin sonucuna yazar */
export const yalit = (o) => adim('tak', { tezgah: 'kapak-siyah', iska: 'Makaron telin ucuna denk gelmedi. Ağzını mavi halkaya getir.' }, o, [{ tur: 'kapak', nesne: 'kapak:' + o.tel, hedef: 'on:' + o.tel, sonuc: { ['tez/kapak/' + o.tel]: 'buzuk', ...o.toplu } }]);
/** uzatma eki / sigorta yuvası: parça y:<tel>, telin b ucuna lehim + makaron */
export const ekle = (o) => adim('tak', { serbest: true, iska: ISKA.ek }, o, listele(o.tel).map((t) => ({ tur: 'esle', nesne: 'y:' + t, hedef: 'b:' + t, sonuc: { ['yuva/' + t]: 1, ...o.toplu } })));
/** halkalardan geçir: { demet, halkalar: [14, 15], gorus: [null, G] } */
export const gecir = (o) => adim('yol', { iska: ISKA.yol }, o, o.halkalar.map((h, i) => ({ tur: 'gecir', nesne: 'demet:' + o.demet, hedef: 'halka:' + h, sonuc: Object.fromEntries((o.demetler || [o.demet]).map((d) => ['gec/' + d, (o.ilk || 0) + i + 1])), ...(o.gorusler?.[i] && { gorus: o.gorusler[i] }), ...(o.sozler?.[i] && { talimat: o.sozler[i] }) })));
/** klemense tel: { taraf, teller: [[tel, hedef, ek]] }. aday: seçilebilecek teller hep birden canlı */
export const klemens = (o) => adim('tak', { iska: ISKA.klemens, aday: o.teller.map(([t]) => `${o.taraf}:${t}`) }, o, o.teller.map(([t, h, ek]) => takIs(o.taraf, t, h, ek)));
/** aynı vidaya iki tel: { ciftler: [[cift, hedef, ek]] }: burulmuş çift tek uç gibi girer */
export const ikiTel = (o) => adim('tak', { iska: ISKA.klemens, aday: o.ciftler.map(([t]) => 'b:' + t) }, o, o.ciftler.map(([t, h, ek]) => takIs('b', t, h, ek)));
const KART = { xlA: 'A kartındaki ', xlB: 'B kartındaki ', xlC: 'ÇEVRE kartındaki ' };
/** vidaları sık: { vidalar: ['btsL:M+'], sozler } */
export const sik = (o) => adim('vida', { alet: 'tornavida' }, o, o.vidalar.map((v, i) => ({ tur: 'sik', nesne: 'alet:tornavida', hedef: 'vida:' + v, ret: `Bu {bu} vidası. Şimdi ${KART[v.split(':')[0]] || ''}${v.split(':')[1].replace('-', '−')} vidası gerekiyor.`, sonuc: { ['v/' + v]: 0, ...(i === o.vidalar.length - 1 && o.toplu) }, ...(o.sozler?.[i] && { talimat: o.sozler[i] }), ...(o.oldular?.[i] && { oldu: o.oldular[i] }) })));
/** halka pabuç bas: { tel, renk } → doğru renkli yuva + pense sapı */
export const pabuc = (o) => adim('tak', { basma: o.tel, yuvaRenk: o.renk, iska: ISKA.pabuc }, o, [{ tur: 'yuva', nesne: 'b:' + o.tel, hedef: 'agiz:' + o.renk, sonuc: { ['pab/' + o.tel]: 'yuvada' } }, { tur: 'cek', nesne: 'pensesap', hedef: 'basili', sonuc: { ['pab/' + o.tel]: 'basili', ...o.toplu }, talimat: o.sikSoz || 'Pabuç yuvada. Pensenin oynayan sapını tut, öbür sapa doğru çek.' }]);
/** saplamaya geçir: { teller: [[tel, 'bara:A1', ek]] } */
export const saplama = (o) => adim('tak', { iska: ISKA.saplama, aday: o.teller.map(([t]) => 'b:' + t), hedefParca: ['bara'] }, o, o.teller.map(([t, h, ek]) => takIs('b', t, h, ek)));
/** somunu elle döndür: { somunlar: ['A1'] } (sıkma ileride) */
export const somunElle = (o) => adim('don', { iska: 'Biraz daha çevir. Somundan tut, ok yönünde döndürmeye devam et.' }, o, o.somunlar.map((s, i) => ({ tur: 'don', nesne: 'somun:' + s, hedef: 'elle', sonuc: { ['somun/' + s]: 'el', ...o.toplu }, ...(o.sozler?.[i] && { talimat: o.sozler[i] }), ...(o.oldular?.[i] && { oldu: o.oldular[i] }) })));
/** somunu 8 mm anahtarla sık */
export const somunSik = (o) => adim('vida', { alet: 'anahtar8', iska: 'Anahtar somuna oturmadı. Ağzını mavi halkadaki somuna getir.' }, o, o.somunlar.map((s, i) => ({ tur: 'sik', nesne: 'alet:anahtar8', hedef: 'somun:' + s, ret: `Bu {bu} somunu. Şimdi ${s} somunu sıkılacak.`, sonuc: { ['somun/' + s]: 'sik' }, ...(o.sozler?.[i] && { talimat: o.sozler[i] }), ...(o.oldular?.[i] && { oldu: o.oldular[i] }) })));
/** başlığa dişi uç: { taraf, teller: [[tel, hedef, ek]] }. Hepsi seçilebilir, sırası gelen parlar */
export const baslik = (o) => adim('tak', { iska: ISKA.pin, golge: true, aday: o.teller.map(([t]) => `${o.taraf}:${t}`) }, o, o.teller.map(([t, h, ek]) => takIs(o.taraf, t, h, ek)));
/** Y ek (çatallı tel): iki dişi uç tek hareketle; iki pin eşdeğer hedef */
export const yEk = (taraf, tel, [h1, h2], ek = {}) => takIs(taraf, tel, h1, { ...ek, esdeger: [h2] });
/** etiketle (+ bantla): { etiketler: [[taşınır, yer, ek]] } */
export const etiketle = (o) => adim('tak', { iska: ISKA.etiket, aday: o.etiketler.map(([k]) => 'p:' + k) }, o, o.etiketler.map(([k, yer, ek]) => ({ tur: 'etiket', nesne: 'p:' + k, hedef: yer, ...ek, sonuc: { ['p/' + k]: yer, ...ek?.sonuc } })));
/** çek-dene: { isler: [cekIs(...)] } her tel ayrı */
export const dene = (o) => adim('dene', { serbest: true }, o, o.isler);
/** motor fişi çek / tak */
export const fisCek = (o) => adim('ayir', {}, o, o.fisler.map((f, i) => ({ tur: 'cek', nesne: 'fis:' + f, hedef: 'ayrik', sonuc: { ['fisK/' + f]: 1 }, ...(o.gorusler?.[i] && { gorus: o.gorusler[i] }), ...(o.sozler?.[i] && { talimat: o.sozler[i] }) })));
export const fisTak = (o) => adim('tak', { iska: ISKA.fis }, o, o.fisler.map((f, i) => ({ tur: 'tak', nesne: 'fis:' + f, hedef: 'yuva:' + f, sonuc: { ['fisK/' + f]: 0 }, ...(o.gorusler?.[i] && { gorus: o.gorusler[i] }), ...(o.sozler?.[i] && { talimat: o.sozler[i] }) })));
/** bur: bizim yaptığımız (toplu) hazırlık: çift burulmuş gelir */
export const bur = (...renkler) => Object.fromEntries(renkler.map((r) => ['bur3/' + r, 1]));

// ------------------------------------------------------------------------------------------------ ölç
/** Bir dokunuş. bk yoksa uç yalnız yerine konur, öbür uç kalkar; varsa öbür uç durur ve ölçülür (true öter, false susar) */
export const dok = (r, h, talimat, gorus, bk, oldu) => ({ tur: 'olc', nesne: 'prob:' + r, hedef: 'olc:' + h, iska: iskaSoz(r, 'olc:' + h), ...(gorus && { gorus }), ...(bk !== undefined && { beklenen: typeof bk === 'object' ? bk : { bip: bk } }), sonuc: { ['prob/' + r]: 'olc:' + h, ...(bk === undefined && { ['prob/' + (r === 'siyah' ? 'kirmizi' : 'siyah')]: null }) }, ...(talimat && { talimat }), ...(oldu && { oldu }) });
export const siy = (h, t, g) => dok('siyah', h, t, g), koy = (h, t, g) => dok('kirmizi', h, t, g), kir = (h, t, g, bk, oldu) => dok('kirmizi', h, t, g, bk, oldu), sus = (h, t, g, bk, oldu) => dok('siyah', h, t, g, bk, oldu);
/** işin kendi notu: adımın notu bu iş için yanlış ya da eksikse */
export const notlu = (is, bilgi) => ({ ...is, bilgi });
/** ölçüm adımı: { isler, beklenen, biz: [[x, y, bip, söz]] (tekrarları biz ölçeriz: sonucu model hesaplar, ekranda satır satır görünür) } */
export const olc = (o) => adim('prob', { gezdir: true, alet: 'multimetre', iste: 'Etiketi yanan yere değdir.', sonuc: { prob: {} } }, o, o.isler);
/** alet kademesi + kendini deneme. Deneme bitince kırmızı uç siyahtan ayrılır: sonraki işte tek uç havadayken ekran 1 gösterir */
export const kademe = (o) => adim('kadran', { alet: 'multimetre', sonuc: { prob: {} } }, o, [{ tur: 'cevir', nesne: 'kadran', hedef: o.konum, sonuc: { kadran: o.konum } }, ...o.isler.map((b, i) => (i < o.isler.length - 1 && /^olc:prob:/.test(b.hedef) ? { ...b, sonuc: { [b.nesne.replace(':', '/')]: null } } : b))]);
/** Aşamadaki okuma sayısı: sonucu olan dokunuşlar (kartın üstündeki “ölçüm k / n” sayacıyla aynı) */
export const okuma = (ADIMLAR, asama) => ADIMLAR.filter((a) => a.asama === asama).flatMap((a) => a.bekle.filter((b, j) => b.tur === 'olc' && (b.beklenen || (a.beklenen && j === a.bekle.length - 1)))).length;
/** Dersin bütün ölçümleri, sırayla: [{ yer, ne }] (bitiş kartındaki liste). Aletin kendi denemesi ve “hâlâ yerinde mi” dokunuşu listeye girmez */
export function olcumler(ADIMLAR) {
  const l = [], gor = new Set(), ad = (h) => (h === 'sase2' ? 'öbür şase vidası' : yerAdi('olc:' + h)), ekle = (x, y, bk) => { const k = [x, y].sort().join('~') + (bk.ohm ? 'ohm' : ''); if (gor.has(k)) return; gor.add(k); const s = ad(x); l.push({ yer: `${s[0].toLocaleUpperCase('tr') + s.slice(1)} ile ${ad(y)}`, ne: bk.soz || (bk.ohm ? `≈ ${Math.round((bk.ohm[0] + bk.ohm[1]) / 2)} Ω` : bk.ekran ? 'ekran 1: yol yok' : bk.bip ? 'ötmeli' : 'ötmemeli') }); };
  const P = {}; for (const a of ADIMLAR) { a.bekle.forEach((b, i) => { if (b.tur !== 'olc') return; const r = b.nesne.split(':')[1], o = r === 'siyah' ? 'kirmizi' : 'siyah', bk = b.beklenen || (i === a.bekle.length - 1 ? a.beklenen : null); if (bk && P[o] && !/prob:/.test(P[o] + b.hedef.slice(4))) ekle(P[o], b.hedef.slice(4), bk); for (const [k, v] of Object.entries(b.sonuc)) if (k.startsWith('prob/')) P[k.slice(5)] = v && v.slice(4); }); for (const [k, v] of Object.entries(a.sonuc || {})) if (k.startsWith('prob/')) P[k.slice(5)] = v && v.slice(4); for (const [x, y, bip] of a.biz || []) ekle(x, y, { bip }); }
  return l;
}

/** Sıra dışı ama doğru iş: ne yapıldığını ve sıradakini adıyla söyler (kural.siraDisi) */
export function siraDisi(veri, k, h, b) {
  const t = veri.teller.find((x) => x.kimlik === k), yer = (id) => { const u = veri.uclar.find((x) => x.id === id); return `${u.yazi} ${{ vidali: 'ağzı', saplama: 'saplaması' }[u.tur] || (u.parca === 'bara' ? 'saplaması' : 'pini')}`; }; if (!t || b?.tur !== 'bagla') return null; const n = veri.teller.find((x) => x.kimlik === b.nesne.slice(2));
  return n && n !== t ? `${t.ad} için ${yer(h)} doğru, ama sıra onda değil. Önce şu tel: ${/^(ÇEV|ESP)/.test(n.ad) ? n.ad : n.ad[0].toLocaleLowerCase('tr') + n.ad.slice(1)}, yeri ${yer(b.hedef)}.` : `Yer doğru, ama şimdi sıra ${yer(b.hedef)}nde.`;
}
