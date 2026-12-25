// Altıncı dersin ret sözleri. Her söz iki şey söyler: ne yaptın, ne olurdu. Sayılar referans/blokB-gercekler.md § 2.3, 2.5, 2.6'dan.
/** Havyanın (ve telin) birleşimdeki yanlış yerleri. k: 'kd:BAS1.0' */
export const havyaRet = (k) => ({ ['>ada:' + k]: 'Havya yalnız bakır adaya değdi. Bacak soğuk kalırdı, lehim ona tutunmazdı. Adanın ve bacağın birleştiği köşeye değdir.', ['>ucu:' + k]: 'Havya yalnız bacağın ucuna değdi. Ada soğuk kalırdı, lehim top olup dururdu. Dibe, adayla birleştiği köşeye in.' });
export const telRet = (k) => ({ '>havya': 'Teli havyanın ucuna götürdün. Lehim orada erir, soğuk bakıra damlardı. Teli havyaya değil, birleşime değdir.', ['>ucu:' + k]: 'Tel bacağın ucuna değdi. Lehim yukarıda kalırdı, adaya inmezdi. Dibe, havyanın karşı yanına değdir.' });
export const SOGUK = 'Lehim telini aldın, ama bakır daha soğuk. Tel erimez, erise de tutunmazdı. Önce havyayı al.';
export const HAVYA_ERKEN = 'Havyayı çekiyorsun, ama daha lehim yok. Bakır soğurdu. Havya kalsın, lehim telini getir.';
export const TEL_ICERDE = 'Önce havyayı çekseydin lehim donar, tel içinde yapışıp kalırdı. Önce lehim telini çek.';
export const KOMSU = (ad) => `Burası komşu bacak. Lehim oraya aksaydı sıra karışırdı. ${ad}`;
