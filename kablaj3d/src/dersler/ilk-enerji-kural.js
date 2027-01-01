// On yedinci dersin kuralları: yanlış uç ve yanlış yuva için söz. Her söz iki şey söyler: ne yaptın, ne olurdu. Doğru yerler kayıttan (veri) gelir.
export { dogruMu } from './ana-hat-kural.js';
const S = {
  'g18p>sk:F1': 'ÇEVRE kartını F1’e takardın. 20 A’lik sigorta bu ince teli korumaz, tel sigortadan önce yanardı.', 'g18p>sk:F2': 'F2 yedek yuva, hep boş kalır. ÇEVRE kartı elektriksiz kalır, ESP32 açılmazdı.', 'g18p>sk:F3': 'F3 kafanın hattı, bu derste boş durur. ÇEVRE kartı elektriksiz kalır, ESP32 açılmazdı.', 'g18p>sk:F5': 'F5 mantarın hattı, 2 A. ÇEVRE kartı onu attırır, acil stop hattı da ölürdü.', 'g18p>sk:F6': 'F6 göğüs ekranının hattı, bu derste boş durur. ÇEVRE kartı elektriksiz kalır, ESP32 açılmazdı.',
  'g19m>ak:5G': '5 V’u eksiye bağlardın. Kart açılır açılmaz kısa devre olur, 2 A sigorta atardı.', 'g19m>ak:K1-': '5 V’u ana rölenin eksi ucuna bağlardın. ESP32 elektriksiz kalır, rölenin akımı da yolunu şaşırırdı.', 'g19m>ak:K2-': '5 V’u ön şarj rölesinin eksi ucuna bağlardın. ESP32 elektriksiz kalır, rölenin akımı da yolunu şaşırırdı.',
  'g19n>ak:5V': 'Eksiyi 5 V ucuna bağlardın. Kırmızı tel de oraya gelecek: kısa devre olur, 2 A sigorta atardı.', 'g19n>ak:K1-': 'Eksiyi ana rölenin ucuna bağlardın. Röle programı beklemeden çeker, bara kendiliğinden açılırdı.', 'g19n>ak:K2-': 'Eksiyi ön şarj rölesinin ucuna bağlardın. Röle programı beklemeden çeker, bara dirençten dolmaya başlardı.',
};
const TERS = (k) => [`sv${k}p>`, `sv${k}n>`];
/** Yanlış uç için söz; doğru uçta null */
export function sebep(veri, kimlik, ucId) {
  const t = veri.teller.find((x) => x.kimlik === kimlik), u = veri.uclar.find((x) => x.id === ucId); if (!t || !u) throw new Error(`bilinmeyen çift: ${kimlik} / ${ucId}`); if (t.hedefler.includes(ucId)) return null; if (S[`${kimlik}>${ucId}`]) return S[`${kimlik}>${ucId}`];
  for (const k of [1, 2]) if (TERS(k).some((x) => x === kimlik + '>') && /^k[AB]$/.test(u.parca)) return u.parca !== (k === 1 ? 'kA' : 'kB') ? 'Öbür kolun kartına takardın. İki kolun sigortası yer değiştirir, arızada yanlış kolu kapatırdın.' : u.anahtar === 'GND' ? 'Artıyı GND’ye takardın. Karttaki kondansatör ve servolar ters beslenir, ilk enerjide bozulurdu.' : 'Eksiyi V+’ya takardın. Karttaki kondansatör ve servolar ters beslenir, ilk enerjide bozulurdu.';
  return `${t.ad} buraya gitmez. Bağlasaydın bir kart elektriksiz ya da ters beslenmiş kalırdı.`;
}
const Y = 'Yanlış yuva. ';
/** Yanlış yuvaya götürülen sigorta: 'p:<sigorta>><yuva>' ya da '><yuva>' */
export const YUVA_RET = {
  '>yv:F1': Y + 'F1 bara hattı: dolu yuva, program hazır olmadan barayı açabilirdi.', '>yv:F2': Y + 'F2 yedek, hep boş kalır.', '>yv:F3': Y + 'F3 kafanın hattı. Kafa daha yok, ucu açıkta canlı kalırdı.', '>yv:F4': Y + 'F4 ÇEVRE kartının hattı, 5 A ister.', '>yv:F5': Y + 'F5 mantarın hattı, 2 A ister.', '>yv:F6': Y + 'F6 göğüs ekranının hattı. Ekran daha yok, regülatörün çıkışı açıkta canlı kalırdı.',
  '>yv:G19': Y + 'Burası G19, ESP32’nin 5 V hattı.', '>yv:G22': Y + 'Burası G22, baranın haber teli.', '>yv:A': Y + 'Burası sağ kolun hattı. Hatlar tek tek açılır, yoksa arızanın yerini bulamazsın.', '>yv:B': Y + 'Burası sol kolun hattı. Hatlar tek tek açılır, yoksa arızanın yerini bulamazsın.', '>yv:C': Y + 'Burası kafanın hattı. Hatlar tek tek açılır, yoksa arızanın yerini bulamazsın.',
};
export const TUT_RET = {
  'p:s20>': '20 A’i tuttun. O F1’in, yani baranın sigortası. Bara en son açılacak.', 'p:s5>': '5 A’i tuttun. O F4’ün sigortası, ÇEVRE kartını korur.', 'p:s2>': '2 A’i tuttun. O F5’in sigortası, mantarın ince telini korur.',
};
