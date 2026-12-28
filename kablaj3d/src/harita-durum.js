// Haritadaki kablonun durumu ve sözü (çizicisiz: sinama/harita.mjs doğrudan sınar).
// k.bekler: dersin kendi verisindeki `bekleyen` listesinden gelir (uret.mjs haritaVeri). O ders bitse de kablo takılmış sayılmaz.
export const kabloDurum = (k, bitti, PLAN) => (bitti.has(k.ders) ? (k.bekler ? 'bekler' : 'bitti') : PLAN[k.ders - 1].hazir ? 'hazir' : 'sirada');
export const DURUM_SOZU = { bitti: 'bitti', bekler: 'yeri ayrıldı, bekliyor', hazir: 'hazır, tıkla ve aç', sirada: 'sırada, daha açılmıyor' };
/** Haritanın altındaki sayı: yalnız gerçekten takılan kablolar */
export const sayac = (l, bitti, PLAN) => { const say = (d) => l.filter((k) => kabloDurum(k, bitti, PLAN) === d).length, b = say('bekler'); return `Yapılan kablo: ${say('bitti')} / ${l.length}${b ? `, yeri ayrılıp bekleyen: ${b}` : ''}`; };
