// Kafa kartlarının derste durduğu yerler: TEMSİLÎ. Gerçek yerleri montajın onuncu dersinde kesinleşir; o gün yalnız bu dosya değişir (konum, kamera). Uç adları, sıra ve ölçümler buna bağlı değildir.
// Birim mm, masa düzeni: x sağ, y masadan yukarı, z sana doğru.
export const KAFA = {
  pi: { yer: [0, 0, 500], bak: [6, 14, 536], uzak: 280 },            // Raspberry Pi 5: USB kenarı sana bakar
  amfi: { yer: [0, 0, 520], bak: [-2, 6, 524], uzak: 175 },          // PAM8403: hoparlör pedleri sana bakar
  giris: { yer: [40, 12.3, 500], bak: [24, 12, 500], uzak: 150 },    // kafa giriş kartı: giriş klemensi solda
  tilt: { yer: [150, 5, 500], bak: [150, 8, 540], uzak: 170 },       // tilt servosu: fişi sana bakar
};
export const TEMSILI = 'Kafa kartlarının yeri temsilî: kesin yerini montajın onuncu dersinde görürsün.';
