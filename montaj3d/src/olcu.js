// Bütün montaj konumları (CAD koordinatı, mm). Kayıttan / CAD'den gelen: veri.yer. Satıcı düzeltmeleri: duzeltme.js. Saf hesap.
import { MOTOR, BRAKET, KAPLIN, TEKER, M4, M3, MOTOR_CIVATA } from './duzeltme.js';
export function olculer(veri) {
  const y = veri.yer, orta = (b, c) => (b[c] + b[c + 3]) / 2;
  const milY = orta(y.kaplin, 1), milZ = orta(y.kaplin, 2), x0 = BRAKET.x, govdeY = milY + MOTOR.kacik, dis = x0 + BRAKET.t;   // dis: dik sacın dış yüzü
  const flansAlt = y.braket[4] - BRAKET.t, plakaUst = y.plaka[4];
  const m4 = y.m4.map((b) => { const x = orta(b, 0), z = orta(b, 2); return { x, z, basYuz: flansAlt - M4.pulH, basUst: flansAlt - M4.pulH - M4.basH }; }).sort((a, b) => b.z - a.z);
  const m3 = MOTOR.delikAci.map((a) => { const r = a * Math.PI / 180; return { y: govdeY + MOTOR.delikDaire * Math.sin(r), z: milZ + MOTOR.delikDaire * Math.cos(r) }; });
  const boy4 = veri.boy.m4, uc4 = flansAlt - M4.pulH + boy4 - plakaUst, elle = uc4 - M4.naylon, kapBas = x0 + KAPLIN.bas, kapSon = kapBas + KAPLIN.boy, tekIc = kapSon - TEKER.yuva, tekMerkez = tekIc + TEKER.en / 2, gogus = kapSon + TEKER.gogus;
  return {
    x0, dis, milY, milZ, govdeY, flansAlt, plakaAlt: y.plaka[1], plakaUst, m4, m3, boy4, kapBas, kapSon, tekIc, tekDis: tekIc + TEKER.en, tekMerkez, gogus, setX: kapBas + KAPLIN.setX,
    tc: { yuz: gogus + M4.pulH, ust: gogus + M4.pulH + M4.basH, dis: boy4 - TEKER.gogus - M4.pulH },
    // cıvata boyu hesabı: boşluk = baş altında kalan, dayanır = dibe vurduğunda sacı sıkmaz
    deney: { m36: { boy: MOTOR_CIVATA.kayitBoy, bosluk: MOTOR_CIVATA.kayitBoy - MOTOR.delikDerin, sac: BRAKET.t }, m35: { boy: MOTOR_CIVATA.boy, bosluk: MOTOR_CIVATA.boy - MOTOR.delikDerin, sac: BRAKET.t + M3.pulH, dis: MOTOR_CIVATA.boy - BRAKET.t - M3.pulH, pay: MOTOR.delikDerin - (MOTOR_CIVATA.boy - BRAKET.t - M3.pulH) } },
    // naylon somun: uc = cıvatanın plakadan taşan boyu; bas = ilk diş tuttuğunda, elle = naylona dayandığında somunla plaka arası; tur = oradan sıkıya kalan tur
    somun: { uc: uc4, bas: uc4 - 0.5, elle, tur: elle / M4.adim },
    setUst: MOTOR.milDuzKalan - MOTOR.milR + KAPLIN.setBoy, gobekBos: KAPLIN.bas - MOTOR.gobekBoy,      // set vidası düz yüze dayanınca dış ucunun eksene uzaklığı; göbekle kaplin arası
    m3bas: dis + M3.pulH, m3ust: dis + M3.pulH + M3.basH,
    kaplinKose: KAPLIN.af / Math.sqrt(3) * 2, braketDelik: veri.boy.braketDelik,
  };
}
/** Yön sözleri tek yerden: tahrikin hangi yanda olduğu ve kablo yuvasının baktığı yer CAD kutularından okunur. karsi: aynadaki tahrik (motor aynalanamaz, eksen çevresinde döner: yuva ters yana geçer) */
export function yonler(veri) {
  const y = veri.yer, sag = y.teker[0] + y.teker[3] > 0, milZ = (y.kaplin[2] + y.kaplin[5]) / 2, on = y.motor[5] - milZ > milZ - y.motor[2];
  return { yan: sag ? 'sağ' : 'sol', karsi: sag ? 'sol' : 'sağ', yatis: sag ? 'sol' : 'sağ', karsiYatis: sag ? 'sağ' : 'sol', yuva: on ? 'ön' : 'arka', karsiYuva: on ? 'arka' : 'ön' };
}
/** Takılıyken karşı köşe (çapraz) cıvatası */
export const CAPRAZ = [2, 3, 0, 1];
