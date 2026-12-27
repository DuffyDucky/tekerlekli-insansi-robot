// Gövde ve boyun parçalarının CAD adı ve kutusu [x0, y0, z0, x1, y1, z1] (mm). Kutular üretimde CAD ile karşılaştırılır (omuz-veri.js, boyun-veri.js, etek-veri.js); ağları uret.mjs govdePaket ile sayfaya girer.
export const GOVDE = {
  braketK: { ad: 'Govde braketi sag y400', bb: [20.0, 400.0, -15.0, 111.86, 450.0, 15.0] },
  braketO: { ad: 'Govde braketi sag y530', bb: [20.0, 530.25, -15.0, 115.0, 580.25, 15.0] },
  braketU: { ad: 'Govde braketi sag y1095', bb: [20.0, 1095.0, -15.0, 142.0, 1145.0, 15.0] },
  yuva: { ad: 'Omuz yuvasi (sag)', bb: [70.0, 1228.0, -38.0, 146.0, 1295.0, 38.0] },
  ds: { ad: 'S1 servo DS3235 (one-arka) (sag)', bb: [104.3, 1232.75, -10.0, 144.7, 1287.25, 10.0] },
  dsMil: { ad: 'S1 servo cikis mili (sag)', bb: [144.7, 1263.5, -6.5, 150.0, 1276.5, 6.5] },
  kapak: { ad: 'Rulman kapagi (sag)', bb: [146.0, 1240.0, -38.0, 160.0, 1300.0, 38.0] },
  rulDis: { ad: '6808-2RS rulman (dis bilezik) (sag)', bb: [153.0, 1244.0, -26.0, 160.0, 1296.0, 26.0] },
  rulIc: { ad: '6808-2RS rulman (ic bilezik) (sag)', bb: [153.0, 1247.7, -22.3, 160.0, 1292.3, 22.3] },
  horn: { ad: 'S1 horn 25T aluminyum disk (sag)', bb: [146.7, 1257.5, -12.5, 150.0, 1282.5, 12.5] },
  plaka: { ad: 'Boyun plakasi', bb: [-48.0, 1290.0, -25.0, 48.0, 1293.0, 45.0] },
  syuva: { ad: 'Servo yuvasi', bb: [-48.0, 1293.0, -30.0, 48.0, 1336.0, 44.0] },
  ryuva: { ad: 'Rulman yuvasi', bb: [-30.0, 1336.0, -30.0, 30.0, 1372.0, 37.5] },
  mg: { ad: 'Pan servosu MG996R', bb: [-9.85, 1295.0, -16.65, 9.85, 1331.6, 36.95] },
  mgMil: { ad: 'Pan servosu cikis mili', bb: [-6.5, 1331.6, -6.5, 6.5, 1337.9, 6.5] },
  phorn: { ad: 'Pan horn 25T aluminyum disk', bb: [-12.5, 1334.6, -12.5, 12.5, 1337.9, 12.5] },
  mil: { ad: 'Boyun mili', bb: [-30.0, 1337.9, -30.0, 30.0, 1386.0, 30.0] },
  adaptor: { ad: 'Boyun yukseltme adaptoru', bb: [-30.0, 1386.0, -30.0, 30.0, 1444.88, 30.0] },
  catal: { ad: 'Egme catali', bb: [-30.0, 1444.88, -30.0, 30.0, 1493.88, 44.5] },
  tilt: { ad: 'Tilt servosu MG996R', bb: [-12.7, 1469.03, -11.95, 23.9, 1488.73, 41.65] },
  tiltMil: { ad: 'Tilt servosu cikis mili', bb: [23.9, 1472.38, 18.5, 30.2, 1485.38, 31.5] },
  etekOS: { ad: 'Etek orta sag', bb: [38.0, 35.0, -99.5, 260.0, 262.0, 99.5] },   // parts.json'daki kutusu yanlış: ağdan ölçüldü (etek-veri.js)
  thorn: { ad: 'Tilt horn 25T aluminyum disk', bb: [26.9, 1466.38, 12.5, 30.2, 1491.38, 37.5] },
};
export const orta = (k) => [0, 1, 2].map((i) => (GOVDE[k].bb[i] + GOVDE[k].bb[i + 3]) / 2), yari = (k) => [0, 1, 2].map((i) => (GOVDE[k].bb[i + 3] - GOVDE[k].bb[i]) / 2);
