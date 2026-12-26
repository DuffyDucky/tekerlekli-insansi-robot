// CAD ile satıcı ölçüsü arasındaki farklar ve ölçü kaynakları. CAD ve kayıt DEĞİŞMEZ; simülasyon buradaki değerleri kullanır.
// Koordinat: CAD (mm). x: robota önden bakınca sağ, y: yukarı, z: ön. Motorun "yüzü" dik sacın iç yüzüdür (x = 171).
const PARCALAR = 'kablaj3d/referans/parcalar.md § 2 (direnc.net ölçü çizimi)';

export const FARKLAR = [
  { konu: 'Mil göbeği boyu', cad: 2, sim: 6, kaynak: PARCALAR },
  { konu: 'Mil boyu (motor yüzünden)', cad: 15, sim: 21, kaynak: PARCALAR },
  { konu: 'Motordaki M3 deliğin derinliği', cad: 6, sim: 3.5, kaynak: PARCALAR },
  { konu: 'Kaplinin başladığı yer (motor yüzünden)', cad: 3.5, sim: 7, kaynak: 'hesap: mil 21, kaplin deliği 14 (taban_lib KAP.mil_derin)' },
  { konu: 'Redüktör boyu', cad: 24, sim: 26, kaynak: PARCALAR },
  // TASARIM § 3 tablosunda yoktu; satıcı çizimi okununca çıktı.
  { konu: 'Motordaki M3 deliklerin açısı', cad: [30, 150, 210, 330], sim: [60, 120, 240, 300], kaynak: PARCALAR + ': delikler 0/60/120…, 30/150/270 yerinde motorun kendi montaj vidaları var' },
  { konu: 'Motor cıvatası', cad: 'M3x6', sim: 'M3x5 + M3 pul', kaynak: 'montaj3d/TASARIM.md § 3 (hesap; gerçek motorda ölçülmedi)' },
];

export const MOTOR = { gobekR: 6, gobekBoy: 6, milR: 3, mil: 21, milDuz: 12, milDuzKalan: 5.5, kacik: 7, reduktorR: 18.5, reduktorBoy: 26, govdeR: 16.5, govdeBoy: 22, kartR: 16.15, delikDaire: 15.5, delikDerin: 3.5, delikAci: [60, 120, 240, 300] };
export const BRAKET = { t: 1.5, x: 171, kaynak: 'taban_lib.py BRK: sac 1,5 tahmin; delik düzeni parça gelince' };
// Set vidası: kayıtta, CAD'de ve satıcı sayfalarında (motorobit, robotistan) ölçüsü YOK. Alyan 2 mm kararı (TASARIM § 3) M4 set vidası demektir (ISO 4026: M3 → 1,5, M4 → 2).
export const ISO4026 = { 3: { alyan: 1.5, adim: 0.5 }, 4: { alyan: 2, adim: 0.7 } };
export const KAPLIN = { af: 12, boy: 30, milDerin: 14, m4Derin: 12, bas: 7, setX: 5, setD: 4, setBoy: 3, setAlyan: 2, kaynak: 'taban_lib.py KAP (delik derinliği tahmin); set vidasının yeri, çapı, boyu ve alyanı tahmin' };
export const TEKER = { r: 62.5, en: 58, yuva: 17.5, gogus: 6, kaynak: 'taban_lib.py TEK; iç geometri tahmin' };

// Bağlantı elemanları (standart nominal ölçüler)
export const M4 = { d: 4, adim: 0.7, basR: 3.5, basH: 4, alyan: 3, yuva: 2, pulR: 4.5, pulIc: 2.15, pulH: 0.8, somunAF: 7, somunH: 5, naylon: 3.6 };   // naylon: halkanın başladığı yer, somunun basan yüzünden (model, tahmin)
export const M3 = { d: 3, adim: 0.5, basR: 2.75, basH: 3, alyan: 2.5, yuva: 1.3, pulR: 3.5, pulIc: 1.6, pulH: 0.5 };
// Alyan: s anahtar ağzı, e köşeden köşeye (ISO 2936 en çok), kisa / uzun kol dıştan dışa.
// DIN 911 kolları: RS "Hex Key Chart" https://static.chipdip.ru/lib/085/DOC015085381.pdf (2,5: 18/56, 3: 20/63).
// ISO 2936 kolları daha uzun: https://fasten.it/en/norms/norm/din_iso_2936 (2,5: 20,5/58,5, 3: 23/66). Sığma, kısa olan DIN 911 ile hesaplanır.
export const ALYAN = {
  3: { s: 3, e: 3.39, kisa: 20, uzun: 63 }, 2.5: { s: 2.5, e: 2.82, kisa: 18, uzun: 56 },
  2: { s: 2, e: 2.25, kisa: 16, uzun: 50, tahmin: 'DIN 911 kol boyu doğrulanamadı' },
  4: { s: 4, e: 4.53, kisa: 25, uzun: 70 }, 5: { s: 5, e: 5.67, kisa: 28, uzun: 80 },   // iskelet ve alt plaka (duzeltme-iskelet.js ALYAN_EK, aynı RS çizelgesi); 3. bölüm kullanmaz
};
export const ISO2936 = { 3: { s: 3, e: 3.39, kisa: 23, uzun: 66 }, 2.5: { s: 2.5, e: 2.82, kisa: 20.5, uzun: 58.5 } };
export const ANAHTAR7 = { af: 7, boy: 105, basR: 8.5, kalin: 4, kaynak: 'yaygın çatal anahtar, tahmin' };
// Cıvata boyu: kayıtta M3x6, simülasyonda M3x5 + pul
export const MOTOR_CIVATA = { kayitBoy: 6, boy: 5, pul: true };
