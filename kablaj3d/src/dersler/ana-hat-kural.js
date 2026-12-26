// Sekizinci dersin elektrik kuralları: hangi uç nereye girer, yanlışsa ne olurdu. Her söz iki şey söyler: ne yaptın, ne olurdu. Doğru yerler kayıttan (veri) gelir.
export function dogruMu(veri, kimlik, ucId) { return veri.teller.find((t) => t.kimlik === kimlik).hedefler.includes(ucId); }
const S = {
  'g02>xr:-': 'Kırmızı teli eksi kabına sokardın. Akü takılınca bütün kartlar ters beslenir, yanardı.',
  'g02>sy:b': 'Bu kuyruk anahtara gidecek. Yuva yönsüzdür, çalışırdı; ama tel dolanır, sigortasız kalan parça uzardı.',
  'g02>*': 'Kırmızı telin yeri burası değil. Aküden gelen artı önce ana sigortadan geçmeli, yoksa kısa devrede onu hiçbir şey kesmezdi.',
  'g03>sw:CIKIS': 'Teli ÇIKIŞ’a geçirirdin. Kutuya giden tel de oraya gelecek: ikisi aynı saplamada olunca OFF hiçbir şeyi kesmezdi.',
  'g04>sw:GIRIS': 'Teli GİRİŞ’e geçirirdin. Akım anahtara hiç uğramaz, kol OFF’tayken de robot enerjili kalırdı.',
  'g04>çıkış': 'Çıkış diline takardın. O hat kendi sigortasına uğramadan beslenir: ince tel eksiye değince önünde yalnız 30 A’lik ana sigorta kalır, tel ondan önce yanardı.',
  'g04>giriş': 'Bu da giriş, köprüyle hepsi bir. Ama bu dilde köprünün ucu var, ikinci uç tutmaz. Boş dil F1’in sırtında.',
  'g05>xr:+': 'Siyah teli artı kabına sokardın. Akünün iki kutbu yıldız barasında buluşur, tel kızarırdı.',
  'g05>sas:vida': 'Akünün eksisini şaseye bağlardın. Soyulan her artı tel iskelete değince kısa devre olurdu. Şase iki kutba da bağlanmaz.',
  'g05>yb': 'Akünün eksisini baranın yanına takardın. Ortadan girmezse bir yandaki parçalar uzun yoldan döner, köprüler fazla akım taşırdı. Kayıtta yeri Y3.',
  'g06p>pn:-': 'Kırmızıyı eksi kabına sokardın. Şarj aleti aküye ters bağlanır, akü ya da alet bozulurdu.',
  'g06p>cy:a': 'Kırmızı teli yuvanın öbür ucuna takardın. Panel sigortadan geçmez, şarj kablosu ezilince tel yanardı.',
  'g06n>sas:vida': 'Şarjın eksisini şaseye bağlardın. Şaseden aküye yol yok: şarj başlamaz, aletin eksisi iskelete çıkardı.',
  'g06n>yb': 'Şarjın eksisini başka saplamaya takardın. Çalışırdı, ama kayıtta akünün eksisiyle yan yana durur: Y3. Arayan orada bulsun.',
  'g07>sw:GIRIS': 'İnce teli GİRİŞ’e geçirirdin. Kol OFF’tayken de canlı kalır, elektriksiz duran ESP32’ye gerilim giderdi.',
  'g01p>aku:-': 'Kırmızı teli eksi kutba bağlardın. Fişten çıkan elektrik ters olur, robotun bütün kartları ilk anda yanardı.',
  'g01n>aku:+': 'Siyah teli artı kutba bağlardın. Orada kırmızı tel var: fişin iki yuvası da artıya bağlanır, ekranda 0 görür, robotu çalıştıramazdın.',
};
/** Yanlış uç için söz; doğru uçta null */
export function sebep(veri, kimlik, ucId) {
  const t = veri.teller.find((x) => x.kimlik === kimlik), u = veri.uclar.find((x) => x.id === ucId); if (!t || !u) throw new Error(`bilinmeyen çift: ${kimlik} / ${ucId}`); if (t.hedefler.includes(ucId)) return null;
  const s = S[`${kimlik}>${ucId}`] || S[`${kimlik}>${u.parca}`] || (u.parca === 'sk' && S[`${kimlik}>${u.anahtar.startsWith('G.') ? 'giriş' : 'çıkış'}`]) || S[`${kimlik}>*`]; if (s) return s;
  return `${t.ad} için burası yanlış yer. Bağlasaydın akımın yolu değişir, sigorta ya da anahtar yolun dışında kalabilirdi.`;
}
