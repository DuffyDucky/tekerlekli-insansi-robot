"""python -X utf8 rehber.py <girdi klasörü> <çıktı klasörü>: rehber3d'nin index.html ve sinama.mjs dosyalarına ders 17'yi işler.
Ders 17'nin yalnız alıştırması bittiyse rehber "bitti" demez. Canlıya alma kararı gelmeden canlı klasöre yazdırılmaz."""
import os, sys
g, c = sys.argv[1:3]; os.makedirs(c, exist_ok=True)
DEG = {
    "index.html": [
        ("17: ['İlk enerji'],", "17: ['İlk enerji', 'ilk-enerji', 1],"),
        ("'gogus-usb', 'kollar'", "'gogus-usb', 'kollar', 'ilk-enerji'"),
        ("return k.id === null ? 'bitti' :", "return k.id === null && k.secim?.guv?.mod !== 'alistirma' ? 'bitti' :"),
        ("{ k: 17, n: 'Acil stop ve ana anahtarı geçici olarak dışarıda bağla. İkisi de bağlı değilse enerji verme.' }", "{ k: 17, n: 'Acil stop ve ana anahtarı geçici olarak dışarıda bağla. İkisi de bağlı değilse enerji verme. Akım sınırlı tezgâh kaynağı ve yanında elektrik bilen biri gerekir; yazılım hazır değilse ders 6. işte durur.' }"),
    ],
    "sinama.mjs": [
        ("'montaj 14: eski sürümlü kayıt'); }", "'montaj 14: eski sürümlü kayıt'); } { const o = (mod) => durum('kablaj', 17, () => JSON.stringify({ surum: 1, id: null, no: 33, biten: [], secim: { guv: { mod } } })); den(o('robot') === 'bitti' && o('alistirma') === 'yarim', 'ders 17: yalnız alıştırması biten, bitti görünüyor'); }"),
    ],
}
for ad, l in DEG.items():
    t = open(os.path.join(g, ad), encoding="utf-8", newline="").read()
    for a, b in l:
        if t.count(a) != 1: sys.exit(f"{ad}: {t.count(a)} eşleşme: {a}")
        t = t.replace(a, b)
    open(os.path.join(c, ad), "w", encoding="utf-8", newline="").write(t)
print("rehber yazıldı:", c)
