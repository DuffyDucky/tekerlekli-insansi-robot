// Taşıyıcı karta kalemle yazılan pin adlarının yeri. Saf hesap (three yok): sınama, çizginin gerçekten kendi pinine gittiğini buradan denetler.
// Yazı kendi pininin tam altındadır; 3V3, GND, D15 yan yana olduğu için GND bir satır dışarı yazılır, çizgisi iki yazının arasından pine çıkar.
export const PIN_YUZ = 21.55, YAZI = 1.8;          // pin gövdesinin dış yüzü (mm, kart ortasından), yazı boyu
export const ISARET = [{ pin: '3V3', yazi: '3V3', satir: 1 }, { pin: 'GND.sag', yazi: 'GND', satir: 2 }, { pin: 'GND.sol', yazi: 'GND', satir: 1 }, { pin: 'D15', yazi: 'D15', satir: 1 }, { pin: 'RX2', yazi: 'RX2', satir: 1 }];
/** uclar: taşıyıcı modelin uçları → her işaret için yazının ortası (x, z), çizginin pindeki ucu (cx, cz), kutusu */
export function isaretYerleri(uclar) {
  return ISARET.map((m) => { const u = uclar[m.pin].konum, i = Math.sign(u.z), orta = m.satir === 1 ? 1.22 : 2.66, boy = orta + 0.78; return { ...m, i, x: u.x, z: i * (PIN_YUZ + orta), cx: u.x, cz: i * PIN_YUZ, cizgi: orta - 0.74, orta, boy, en: 4.5 }; });
}
