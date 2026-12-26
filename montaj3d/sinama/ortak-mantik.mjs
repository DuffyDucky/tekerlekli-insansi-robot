// Yeni bölümlerin (iskelet, alt plaka) ortak mantık sınaması: durum uzayı taraması, her durumdan sona yol, her yanlış denemenin sebebi, metin kuralları (TASARIM § 8).
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
export const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SRC = process.env.LALE_KAYNAK || KOK, al = (f) => import(pathToFileURL(path.join(SRC, f)).href);
let gecti = 0; const kaldi = [], gorulen = new Set();
export function den(k, m) { if (k) { gecti++; return true; } if (!gorulen.has(m)) { gorulen.add(m); kaldi.push(m); if (kaldi.length <= 12) console.log('KALDI: ' + m); } return false; }
export function bitir() { console.log(`${gecti} geçti, ${kaldi.length} kaldı`); process.exit(kaldi.length ? 1 : 0); }
export const kopya = (S) => JSON.parse(JSON.stringify(S));
/** Ekrana çıkan her söz: boş değil, iç kod yok, en çok iki (neden: dört) cümle, uzunluk sınırı */
export function soz(s, nerede, enCok = 2, uz = 175) {
  if (!den(typeof s === 'string' && s.trim().length > 3, `${nerede}: söz yok (${s})`)) return; den(!/undefined|NaN|null|\[object/.test(s), `${nerede}: bozuk söz: ${s}`); den(!/\b[AB]\d[ab]?\b|\bz ?[=−-]\d|\bx ?[=−-]\d|DIN \d|kap:|:\d/.test(s), `${nerede}: ekranda iç kod: ${s}`);
  const n = s.replace(/\d+\.\d+/g, '').split(/[.!?](?:\s|$)/).filter((x) => x.trim()).length; den(n <= enCok, `${nerede}: ${n} cümle (en çok ${enCok}): ${s}`); den(s.length <= uz, `${nerede}: ${s.length} harf: ${s}`); den(/^[A-ZÇĞİÖŞÜ0-9“]/.test(s), `${nerede}: büyük harfle başlamıyor: ${s}`); den(/[.!?:]$/.test(s), `${nerede}: nokta yok: ${s}`); den(!/ {2}|—/.test(s), `${nerede}: çift boşluk ya da uzun tire: ${s}`); den(!/tork|(?<!\p{L})N·?m(?!\p{L})/iu.test(s), `${nerede}: tork yazılmış: ${s}`);
}
/** B: { TANIM, Montaj, hedefler, takiliSoz, talimat, neden, uyari, oldu, METIN }  → { gorulen: Map, enUzun } */
export function tara(B, V, { sinir = 6000, ek = [], enCokIs = 75 } = {}) {
  const { TANIM: T, Montaj } = B, tum = [...T.ISLER, ...T.SOKME], anah = (S) => JSON.stringify(S), M = new Montaj(V), NES = new Set(), HED = new Set(); const kur = (S) => { M.S = kopya(S); M.gecmis = []; M.bas = {}; return M; };
  for (const S of [T.ilk()]) for (const x of tum) { NES.add(typeof x.nesne === 'function' ? x.nesne(S) : x.nesne); if (x.hedef) HED.add(x.hedef); }
  const yol = new Map(), say = { ret: 0, oldu: 0, sigmaz: 0 }, isGor = new Set();
  /** Öneriyi izleyince kaç işte biter; bitmezse −1 */
  const sona = (S0) => { const iz = []; let S = S0, k = anah(S); for (let i = 0; i <= enCokIs; i++) { if (yol.has(k)) { const y = yol.get(k); iz.reverse().forEach((a, j) => yol.set(a, y < 0 ? -1 : y + j + 1)); return y < 0 ? -1 : y + iz.length; } iz.push(k); kur(S); const o = M.oneri(); if (!o) { yol.set(k, 0); iz.pop(); iz.reverse().forEach((a, j) => yol.set(a, j + 1)); return iz.length; }
    const n = B.nesneOf(o.is, M.S), r = M.dene(n, o.is.hedef, o.is.ornekEk); if (r.sonuc === 'ret') { den(false, `öneri reddediliyor: ${o.is.id} · ${r.soz}`); break; } isGor.add(o.is.id); S = kopya(M.S); k = anah(S); if (iz.includes(k)) { den(false, `öneri döngüsü: ${o.is.id}`); break; } } iz.forEach((a) => yol.set(a, -1)); return -1; };
  const kuyruk = [T.ilk()], gor = new Map([[anah(kuyruk[0]), 1]]); let enUzun = 0, bas = 0, i = 0;
  // genişlik öncelikli + derinlik karışımı: baştan ve sondan sırayla alınır, böylece sınır dolmadan her aşama görülür
  while (kuyruk.length && i < sinir) {
    const S = i++ % 3 ? kuyruk.pop() : kuyruk.splice(Math.floor(kuyruk.length / 2), 1)[0]; kur(S); den(T.gecerli(S), 'olamayacak durum: ' + anah(S).slice(110, 900)); const u = sona(S); den(u >= 0, 'sona yol yok: ' + anah(S).slice(0, 200)); enUzun = Math.max(enUzun, u);
    kur(S); const o = M.oneri(); if (o) { const n = B.nesneOf(o.is, S), H = B.hedefler(n, S); if (['tasi', 'kaydir', 'dokun', 'cevir', 'gor'].includes(o.is.el) && !o.is.yerinde && !/t:\d/.test(n)) den(H.includes(o.is.hedef), `önerilen hedef gidilebilir değil: ${o.is.id} (${n} → ${o.is.hedef})`); const ts = B.takiliSoz(n, S); if (!o.sokme && !['it', 'cek', 'tikla', 'incele', 'yatir'].includes(o.is.el)) den(!ts, `önerilen nesne tutulamıyor: ${o.is.id} · ${ts}`); }
    const denemeler = new Set(); for (const n of [...NES, ...ek]) { for (const h of HED) denemeler.add(n + '|' + h); for (const h of B.hedefler(n, S)) denemeler.add(n + '|' + h); } for (const x of tum) { const n = B.nesneOf(x, S); denemeler.add(n + '|' + (x.hedef ?? '')); }
    for (const d of denemeler) {
      const [n, h0] = d.split('|'), h = h0 || undefined; const r0 = M.kontrol(n, h ?? '', S), sun = B.hedefler(n, S).includes(h);
      if (h === undefined) { const x = T.ISLER.find((q) => B.nesneOf(q, S) === n && !q.hedef && !q.bitti(S)); if (!x) continue; }
      const r = h === undefined ? (kur(S), M.dene(n, undefined)) : r0; say[r.sonuc] = (say[r.sonuc] || 0) + 1;
      if (r.sonuc === 'ret') { soz(r.soz, `ret ${n} → ${h}`, 3, 190); continue; } if (r.sonuc === 'sigmaz') soz(r.soz, `sığmaz ${n} → ${h}`, 3, 190);
      if (h !== undefined && !r.is.id.startsWith('sok-') && !sun && !B.kisitli?.(n, S) && !['it', 'cek', 'tikla', 'incele', 'yatir'].includes(r.is.el) && !/t:\d/.test(n)) den(false, `yapılabilen iş hedeflerde yok: ${r.is.id} (${n} → ${h})`);
      for (const ek_ of [undefined, ...(r.is.ekler || []), ...(r.is.tip === 'kilit' && r.is.duzOlur ? [{ duz: true }] : [])]) { kur(S); const q = M.dene(n, h, ek_); if (q.sonuc !== 'oldu' && q.sonuc !== 'sigmaz') continue;
        if (q.sonuc === 'oldu' && B.sirasiz && o && q.is.id !== o.is.id && !q.is.id.startsWith('sok-')) { // önerilenden başka iş kabul edildi: söz ne yapıldığını ve sıradakini söylemeli
          const s = M.oneri()?.is, x = B.sirasiz(q.is, o.is, s, M.S, V), ayni = B.yerAdi(q.is)[1] === B.yerAdi(o.is)[1]; for (const [ad, y] of [['yapılan', q.is], ['önerilen', o.is]]) den(y.id.startsWith('sok-') || B.yerAdi(y)[1], `yer adı yok (${ad}): ${y.id}`); if (x) soz(x, `sıra dışı ${q.is.id}`, 4, 190); den(x || ayni, `sıra dışı iş sessiz: ${q.is.id} (önerilen ${o.is.id})`); if (x && s && !s.id.startsWith('sok-')) den(x.includes(` Şimdi ${B.yerAdi(s)[1]}.`) && B.yerAdi(s)[1], `sıra dışı söz sıradakini vermiyor: ${q.is.id} → ${s.id}: ${x}`); } const k = anah(M.S); if (!gor.has(k)) { gor.set(k, 1); kuyruk.push(kopya(M.S)); } }
    }
  }
  for (const x of T.ISLER) { den(x.bitti({ ...T.ilk() }) === false, `iş baştan bitmiş: ${x.id}`); }
  return { durum: i, kalan: kuyruk.length, enUzun, say, isGor, NES, HED };
}
/** Bütün işlerin sözleri, önerilen yol boyunca */
export function sozler(B, V) {
  const M = new B.Montaj(V), l = []; l.metin = {}; for (let i = 0; i < 90 && M.oneri(); i++) { const { is } = M.oneri(), S = M.S; soz(B.talimat(is, S, V), 'talimat ' + is.id); soz(B.neden(is, S, V), 'neden ' + is.id, 4, 260); if (B.uyari(is, S, V)) soz(B.uyari(is, S, V), 'uyarı ' + is.id); const m = l.metin[is.id] = { nesne: B.nesneOf(is, S), t: B.talimat(is, S, V), u: B.uyari(is, S, V), n: B.neden(is, S, V) }; M.dene(B.nesneOf(is, S), is.hedef); m.o = B.oldu(is, M.S, V); soz(m.o, 'oldu ' + is.id, 3, 190); l.push(is.id); den(B.TANIM.gecerli(M.S), 'geçersiz: ' + is.id); }
  den(M.bitti, 'öneriyle sona varılmadı'); for (const x of B.TANIM.SOKME) { soz(typeof B.METIN[x.id]?.t === 'function' ? B.METIN[x.id].t(M.S, V, x) : B.METIN[x.id]?.t, 'sökme sözü ' + x.id); } return l;
}
// ------------------------------------------------------------------ yazı ↔ veri: yön, parça, boy, güvenlik (blok 1 denetimi, Ö9)
export const kelime = (s, k) => new RegExp(`(?<!\\p{L})${k}(?!\\p{L})`, 'u').test(s);
/** Cümlede yalnız bu yan geçmeli: x işareti → sağ / sol */
export const yanDogru = (s, x, nerede) => { const [d, y] = x > 0 ? ['sağ', 'sol'] : ['sol', 'sağ'], k = s.toLocaleLowerCase('tr'); return den(kelime(k, d) && !kelime(k, y), `${nerede}: parça ${d} yanda, yazı: ${s}`); };
/** Güvenlik ve sınır sözü işin ekranda duran yazısında (talimat ya da kısa uyarı) olmalı: [iş, düzenli ifade] */
export function guvenlik(metin, l) { for (const [id, re] of l) { const m = metin[id]; den(m && re.test(m.t + ' ' + m.u), `güvenlik sözü eksik: ${id} ${re} · ${m?.t} ${m?.u}`); } }
/** Yazılardaki her "… mm" ve vida kodu veriden gelen kümede olmalı. sayilar: izinli mm'ler, kodlar: izinli M…×… */
export function boylar(yazilar, sayilar, kodlar) {
  const s = new Set(sayilar.map((x) => (Math.round(x * 10) / 10).toString().replace('.', ','))); for (const [ad, y] of yazilar) { for (const [, a, b] of y.matchAll(/(?:(\d+(?:,\d+)?) (?:×|ve) )?(\d+(?:,\d+)?)(?= mm)/g)) for (const q of [a, b]) if (q) den(s.has(q), `${ad}: ${q} mm veride yok: ${y}`); for (const [q] of y.matchAll(/M\d+×\d+/g)) den(kodlar.includes(q), `${ad}: ${q} listede yok: ${y}`); }
}
/** Nesnesi vida ya da alyan olan işin talimatında adı geçen kod o nesnenin kodu olmalı. kod: nesne → 'M3×6' | '5 mm alyan' */
export function kodDogru(metin, kod) { for (const [id, m] of Object.entries(metin)) { const k = kod[m.nesne]; if (!k) continue; const y = [...m.t.matchAll(/M\d+×\d+|\d+(?:,\d+)? mm alyan/g)].map((x) => x[0]); den(y.every((x) => x === k), `${id}: elinde ${k}, talimat: ${m.t}`); } }
export const duzYazi = (metin) => Object.entries(metin).flatMap(([id, m]) => ['t', 'u', 'n', 'o'].filter((k) => m[k]).map((k) => [id + ' ' + k, m[k]]));
