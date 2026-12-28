// İskelet + alt plaka parçalarının ölçüleri ve kaynakları (referans/iskelet.md; [n] oradaki kaynak numarası). CAD ve kayıt DEĞİŞMEZ.
// "çizimden": üretici / satıcı çizimindeki yazılı olmayan ölçü, çizim ölçeğinden okundu. "tahmin": kaynağı yok.
export const FARKLAR_ISKELET = [
  { konu: 'Gizli köşenin set vidası', cad: 'M6x10', sim: 'M8', kaynak: '[1][2] delik M8; M6 boşa düşer. Vida boyu kaynaklarda yok' },
  { konu: 'Gizli köşenin ayakları', cad: [26, 26], sim: [27, 40.5], kaynak: '[1][2] kısa ayak ara raya, uzun ayak uzun raya (üretici videosu)' },
  { konu: 'Set vida alyanı', cad: 3, sim: 4, kaynak: '[12][13] M8 set vida' },
  { konu: 'Kanal dudağı', cad: 4.3, sim: 5.9, kaynak: '[3]' },
  { konu: 'Kanal tabanı (yüzden)', cad: 11.8, sim: 12.95, kaynak: '[3] çizimden' },
  { konu: 'T-somun', cad: '16 x 10 x 5, boyunsuz', sim: '19 x 10 x 8,7, boyunlu', kaynak: '[6]' },
  { konu: 'Geniş köşe deliği (en)', cad: 6.6, sim: 9, kaynak: '[9][10]' },
  { konu: 'Geniş köşe ayak kalınlığı', cad: 4.5, sim: 7, kaynak: '[10] çizimden, 43 g ile uyumlu; ±1' },
];

/** Sigma 40x40 ağır, kanal 10. Derinlikler profil yüzünden içeri. */
export const PROFIL = {
  dis: 40, koseR: 2,                       // [3]
  agiz: 10.2, agizUst: 12, basamak: 1.5,   // [3] ağız; ilk 1,5 mm'de 12 (5,9 − 4,4)
  dudak: 5.9, dudakTirnak: 2.5, kancaR: 1.25,   // [3]
  ic: 20.3,                                // [3]
  dikSon: 8.17, taban: 12.95, tabanR: 3,   // [3] dikSon ve taban çizimden (±0,1); R3 yazılı
  orta: 8.8, ortaCentik: 1.6, ortaUzan: 5.1, caprazUzan: 6.1,   // [3] Ø8,8 ve 1,6 yazılı; uzanma çizimden
  cep: 5.85, cepBas: 2,                    // [3] köşe boşluğu: kare, dış yüzden 2 içeride
  alan: 608.9, kgM: 1.65,                  // [3] denetim için
};
/** 45x45 K10 gizli köşe (2.1.010.10.00). Uzunluklar dış köşeden. */
export const GIZLI = {
  kisa: 27, uzun: 40.5, boyun: 10, flans: 17, vidaD: 8,      // [1][2]
  kalin: 8.1, flansT: 4.7, flansPay: 1.7,                    // [1] çizimden (±0,2)
  flansKisa: 13.3, flansUzun: 11.85, delikKisa: 19, delikUzun: 25.4,   // [1] çizimden (±0,4)
  ucPah: 3.5, tepePah: 1.7,                                  // [1] çizimden
  altPah: 1,                                                 // tahmin: dökümün köşe yuvarlağı (satıcı fotoğrafı). 0,8'den azı 40'lık kanala girmez
};
/** Tırtıllı T-somun M6 K10 (2.1.001.10.06). boyunH: dudağın altından ağza giren bölüm */
export const TSOMUN = { boy: 19, en: 10, h: 8.7, boyunBoy: 9.8, boyunH: 3, d: 6, adim: 1,      // [6]; üretici çizimi 8,5 / 2,5 [19]
  ucDik: 1.44, donR: 9.95, boyunR: 5.05, altR: 5.95,   // uç dikliği çizimden; dönme yarıçapları kanaldan türedi (dönebilmesi için ≤ 10,15, ≤ 5,1 ve altta ≤ 6), tahmin
  dis: 10, disH: 0.45 };                   // tırtıl: diş sayısı çizimden, yükseklik tahmin
/** Geniş köşe 40x40 K10 (Doğuş 2.2.001.10.4040.33). Uzunluklar dış köşeden, ayak yüzü y = 0 */
export const GENIS = { A: 37, W: 37, wKavis: 37.7, delikEn: 9,     // [10]; kavisli tür [9] 37,7
  T: 7, duvar: 3.2, oyuk: 3, gobek: 6.6,   // [10] çizimden (T ±1)
  delikBas: 12, delikSon: 29,              // [9][10] çizimden (±1)
  kamaEn: 9.8, kamaH: 1.2,                 // tahmin ([9] yalnız "tırnaklar kanala oturur" diyor)
  civata: 22 };                            // CAD arayuz.KOSE DELIK_M; uzun deliğin içinde
/** Set vida: DIN 913 düz uç, DIN 916 çukur uç [12][13]. uc: uç çapı, yuva: alyan yuvası derinliği (en az) */
export const SETVIDA = {
  6: { d: 6, adim: 1, alyan: 3, yuva: 3.5, uc: { duz: 4, cukur: 3 } },
  8: { d: 8, adim: 1.25, alyan: 4, yuva: 5, uc: { duz: 5.5, cukur: 5 } },
};
export const GIZLI_VIDA = { d: 8, boy: 10, uc: 'cukur', tahmin: 'boy ve uç biçimi kaynakta yok' };
/** M6 imbus (DIN 912) + pul (DIN 125): baglanti.js civata() / pul() bunu alır. yuva: baştaki altıgenin derinliği (nominal) */
export const M6 = { d: 6, adim: 1, basR: 5, basH: 6, alyan: 5, yuva: 3, pulR: 6, pulIc: 3.2, pulH: 1.6 };
/** M5 imbus (DIN 912) + pul (DIN 125). hex: altıgen başlı bara saplaması (DIN 933): anahtar ağzı 8, başı 3,5 (CAD aynı), somunu DIN 934 */
export const M5 = { d: 5, adim: 0.8, basR: 4.25, basH: 5, alyan: 4, yuva: 2.5, pulR: 5, pulIc: 2.65, pulH: 1, hexAF: 8, hexH: 3.5, somunH: 4 };
/** M2,5 imbus (DIN 912): dk / 2, k, alyan 2, yuva (en az) */
export const M25 = { d: 2.5, adim: 0.45, basR: 2.25, basH: 2.5, alyan: 2, yuva: 1.1, pulR: 3, pulIc: 1.35, pulH: 0.5 };
/** Bombe başlı (ISO 7380): dk / 2, k, alyan, yuva derinliği (en az) */
export const BOMBE = { 3: { d: 3, adim: 0.5, basR: 2.85, basH: 1.65, alyan: 2, yuva: 1.04 }, 5: { d: 5, adim: 0.8, basR: 4.75, basH: 2.75, alyan: 3, yuva: 1.56 }, 6: { d: 6, adim: 1, basR: 5.25, basH: 3.3, alyan: 4, yuva: 2.08 } };
/** Alyan kolları: RS Hex Key Chart [14] (2,5 ve 3 duzeltme.js'de, aynı kaynak). e: köşeden köşeye (ISO 2936 en çok) */
export const ALYAN_EK = { 4: { s: 4, e: 4.53, kisa: 25, uzun: 70 }, 5: { s: 5, e: 5.67, kisa: 28, uzun: 80 } };
/** Naylon burç: Robotistan 8 mm M3 dişi-dişi, altıgen [18]; anahtar ağzı CAD'den (taban, 5,5), kaynağı yok */
export const BURC = { boy: 8, af: 5.5, d: 3 };
/** Isıl gömme somun M3: CAD arayuz.INSERT (tipik, tahmin) */
export const GOMME = { d: 3, dis: 4.6, boy: 5.7 };
export const PLAKA_T = 3;
/** Aletler: yaygın boylar, tahmin; öğretici ölçü değildir */
export const ALET = { gonye: { uzun: 150, kisa: 100, lama: 25, lamaT: 2, govde: 20, govdeT: 14 }, metre: { en: 19, govde: 62, derin: 30, enUzun: 3000 }, terazi: { boy: 230, h: 40, t: 20 } };

// ---- türeyen sayılar (denetimde ve metinde kullanılacaksa buradan)
/** Yüzden derinlik: cıvata ucu, somunun ilk dişi, dişe giren boy, tabana kalan. bos: baş altından profil yüzüne (pul + parça) */
export function disPayi(boy, bos, S = TSOMUN, P = PROFIL) { const ucu = boy - bos, ilk = P.dudak - S.boyunH, son = ilk + S.h; return { ucu: +ucu.toFixed(2), dis: +(Math.min(ucu, son) - ilk).toFixed(2), tabanaKalan: +(P.taban - ucu).toFixed(2) }; }
/** Somunun en'i kadar açık kalan en büyük derinlik: kanalın dibi yuvarlak (tabanR), dipte 10 mm'lik somuna yer kalmaz */
export const somunDip = (S = TSOMUN, P = PROFIL) => { const x = S.en / 2 - (P.ic / 2 - (P.taban - P.dikSon) - P.tabanR * Math.tan(Math.PI / 8)); return P.taban - (x > 0 ? P.tabanR - Math.sqrt(P.tabanR ** 2 - x * x) : 0); };
/** Cıvata, ucunda dis diş takılı T-somunla kanala birlikte girerken: baş ne kadar açıkta durmalı (mm). enAz: daha azında somun dibe değer; enCok: daha çoğunda somun dudağın altına inmez, dönemez. omuz(acik): somunun omzunun yüzden derinliği */
export function onTakili(boy, bos, dis = 3, S = TSOMUN, P = PROFIL) { const uc = boy - bos - dis, y = (x) => +x.toFixed(2); return { dis, enAz: y(uc + S.h - somunDip(S, P)), enCok: y(uc - (P.dudak - S.boyunH)), omuz: (acik) => y(uc - acik + S.boyunH) }; }
/** Çerçeve köşegeni */
export const kosegen = (a, b) => Math.hypot(a, b);
