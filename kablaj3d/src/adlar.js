// CAD parça adı → insanca ad ve tek cümle görev (üstüne gelince çıkar)
const L = [
  [/^Teker 125/, 'Arka tekerlek', 'Robotu iten tekerlek.'], [/^Omni teker/, 'Ön tekerlek (omni)', 'Yana da kayabilen tekerlek, robot kolay döner.'], [/^Omni gobek|^Isil gomme somun M3 \(omni/, 'Tekerlek göbeği', 'Ön tekerleği mile bağlar.'],
  [/^Motor JGB37/, 'Tekerlek motoru', 'Robotun öbür tekerleklerinden birini çevirir.'], [/^Motor braketi/, 'Motor tutucusu', 'Motoru tabana bağlar.'], [/^Kaplin/, 'Kaplin', 'Motorun milini tekerleğe bağlar.'],
  [/^Alt plaka/, 'Taban plakası', 'Motorlar, akü ve sürücüler buna bağlanır.'], [/^Sase|^Ic kose|^Set vida/, 'Şase', 'Robotun alüminyum iskeleti.'], [/^Govde diregi|^Kose baglanti/, 'Gövde direği', 'Üst gövdeyi taşır.'],
  [/^Aku kayisi/, 'Akü kayışı', 'Aküyü yerinde tutar.'], [/^Aku on takozu/, 'Akü takozu', 'Akünün öne kaymasını önler.'], [/^Aku/, 'Akü (12,8 V)', 'Robotun bütün elektriğini verir.'],
  [/^BTS7960.*sol/, 'Sol motor sürücüsü', 'Sol tekerleklerin motorlarını sürer.'], [/^XL4016 cevre/, 'Voltaj düşürücü (5 V)', 'Aküden kartlar için 5 V üretir.'], [/^XL4016/, 'Voltaj düşürücü (6 V)', 'Aküden servo motorlar için 6 V üretir.'],
  [/^PCA9685/, 'Servo kartı', 'Kollardaki servo motorlara sinyal dağıtır.'], [/^BNO055/, 'Denge sensörü', 'Robotun eğimini ve dönüşünü ölçer.'], [/^Arayuz karti/, 'Arayüz kartı', 'Sensör sinyallerini ESP32’ye uygun hale getirir.'], [/^Servo dagitim/, 'Servo dağıtım kartı', 'Kol servolarına güç dağıtır.'],
  [/^Elektronik kati/, 'Üst kat', 'Kontrol kartlarını taşıyan ahşap plaka.'], [/^Guc paneli/, 'Güç paneli', 'Sigortaları ve baraları taşır.'], [/^Sonar tutucu/, 'Sensör tutucusu', 'Mesafe sensörünü tutar.'], [/^Sonar/, 'Mesafe sensörü', 'Öndeki engelin uzaklığını ölçer.'],
  [/^Burc/, 'Ara yükseltici', 'Kartı metalden uzak tutar.'], [/^(Civata|Vida|Somun|Pul|Cekic|Fiberli|Kilitli|Saplama)/, 'Bağlantı vidası', 'Parçaları birbirine tutturur.'],
];
export function insanAdi(ad) { const l = L.find(([r]) => r.test(ad)); return l ? { ad: l[1], gorev: l[2] } : { ad: 'Robot parçası', gorev: 'Bu işte kullanılmıyor.' }; }
/** Tutulacak şeyin cümle içindeki adı ("Şimdi … gerekiyor") */
/** Dersin kendi nesneleri: kimlik → cümle içindeki ad (dersin dünyası doldurur) */
export const EK_AD = {};
export function nesneAdi(id, robotta) {
  if (EK_AD[id]) return EK_AD[id]; const [k, t] = id.split(':'), r = { kirmizi: 'kırmızı', beyaz: 'beyaz', sari: 'sarı', yesil: 'yeşil', mavi: 'mavi', siyah: 'siyah' }[t];
  if (k === 'tel') return r + ' motor teli'; if (k === 'uz') return r + (robotta ? ' tel' : ' uzatma teli'); if (k === 'prob') return r + ' ölçü ucu';
  return { anahtar: 'ana anahtarın kırmızı kolu', sarj: 'şarj aletinin fişi', usb: 'USB kablosunun fişi', xt60: 'akü fişinin robot tarafı', bts: 'motor sürücüsü', esp: 'ESP32 kartı', espk: 'ESP32 kartı', motor: 'motor', fis: 'altı telli fiş', makaron: 'makaron (ince boru)', demet: 'tel demetinin ucu', uzdemet: 'dört ince telin ucu',
    bag: 'kablo bağı', kuyruk: 'bağın kuyruğu', 'alet:kalem': 'kalem', teker: 'tekerlek', onfis: 'ön sağ motorun fişi', kadran: 'ölçü aletinin düğmesi', isik: 'ışık', 'alet:soyucu': 'tel soyma pensesi', 'alet:havya': 'havya', 'alet:lehimteli': 'lehim teli', 'alet:isitabancasi': 'ısı tabancası', 'alet:tornavida': 'tornavida' }[id] || 'halkadaki parça';
}
export const buyukHarf = (s) => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
export const TEL_BILGI = {
  kirmizi: ['Kırmızı tel', 'Motorun artı ucu, sürücüye gider.'], beyaz: ['Beyaz tel', 'Motorun eksi ucu, sürücüye gider.'], sari: ['Sarı tel', 'Enkoderin A sinyali, ESP32’ye gider.'],
  yesil: ['Yeşil tel', 'Enkoderin B sinyali, ESP32’ye gider.'], mavi: ['Mavi tel', 'Enkoderin 3,3 V beslemesi, ESP32’den gelir.'], siyah: ['Siyah tel', 'Enkoderin toprağı. Motorun eksisi değildir.'],
};
export const TEL_RENK = { kirmizi: '#c8242b', beyaz: '#f0f0ec', sari: '#f0c419', yesil: '#2e9e4f', mavi: '#2461b8', siyah: '#1a1a1c' };
