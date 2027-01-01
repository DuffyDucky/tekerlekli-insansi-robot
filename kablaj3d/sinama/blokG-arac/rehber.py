"""python -X utf8 rehber.py <girdi klasörü> <çıktı klasörü>: rehber3d'nin index.html ve sinama.mjs dosyalarına ders 16'yı işler.
Montaj 14'ün yeni kayıt sürümü de buradan girer: üçü (kablaj 16, montaj 14, rehber) birlikte canlıya alınır.
Ders 16 iki satır: birinci günü kablaj 14'ün yanında (kablaj 17'den ve montaj 13'ten önce), ekleri montaj 14'ten hemen sonra. Canlıya alma kararı gelmeden canlı klasöre yazdırılmaz."""
import os, sys
g, c = sys.argv[1:3]; os.makedirs(c, exist_ok=True)
DEG = {
    "index.html": [
        # montaj 14'ün kayıt sürümü 2 oldu (sıra değişti). Bölüm eski kaydı açılınca çevirir; o güne kadar rehber de sürüm 1'i okumalı, yoksa biten bölüm "Başla" görünür.
        ("14: ['Omuz eklemi', 'omuz-eklemi', 1, (S) => S.son]", "14: ['Omuz eklemi', 'omuz-eklemi', 2, (S) => S.son, 1]"),
        ("surum: kayıt sürümü.", "surum: kayıt sürümü; sondaki sayı: bölümün kendi çevirdiği eski sürüm."),
        ("const [, kimlik, surum, son] =", "const [, kimlik, surum, son, eski] ="),
        ("if (!k || k.surum !== surum) return '';", "if (!k || (k.surum !== surum && k.surum !== (eski ?? surum))) return '';"),
        ("16: ['Kollar'],", "16: ['Kollar', 'kollar', 1],"),
        ("{ k: 14 }, { k: 17,", "{ k: 14 }, { k: 16, n: 'Yalnız birinci günü: sekiz kabloyu kes, ekle, karta tak, döşe. Uçları bantla.' }, { k: 17,"),
        ("{ m: 14 }, { m: 15 },", "{ m: 14 }, { k: 16, n: 'Ekler: ikinci günü montaj 14’te, servo ortalanıp mili işaretlenince; üçüncü günü montaj 16’da ön kol tüpün altındayken.', yine: true }, { m: 15 },"),
        ("bırak.' }, { k: 16 }, { k: 15,", "bırak.' }, { k: 15,"),
        ("'gogus-usb'", "'gogus-usb', 'kollar'"),
    ],
    "sinama.mjs": [
        ("['K16', 'K18']]) once(a, b);", "['K14', 'K16'], ['K16', 'K18']]) once(a, b); { const p = l.flatMap((k, i) => (k === 'K16' ? [i] : [])); den(p.length === 2 && p[0] < ilk('K17') && p[0] < ilk('M13') && p[1] === ilk('M14') + 1 && p[1] < ilk('M16'), 'ders 16 iki satır'); } { const o = (surum, son) => durum('montaj', 14, () => JSON.stringify({ surum, S: { son }, gecmis: ['x'] })); den(o(1, true) === 'bitti' && o(1, false) === 'yarim' && o(2, true) === 'bitti' && o(3, true) === '', 'montaj 14: eski sürümlü kayıt'); }"),
        ("p[2] > ilk('K16') &&", "p[2] > ilk('M16') &&"),
    ],
}
for ad, l in DEG.items():
    t = open(os.path.join(g, ad), encoding="utf-8", newline="").read()
    for a, b in l:
        if ad == "index.html" and a == "'gogus-usb'":   # yalnız CANLIDA listesindeki
            i = t.index("CANLIDA"); j = t.index(a, i); t = t[:j] + b + t[j + len(a):]; continue
        if t.count(a) != 1: sys.exit(f"{ad}: {t.count(a)} eşleşme: {a}")
        t = t.replace(a, b)
    open(os.path.join(c, ad), "w", encoding="utf-8", newline="").write(t)
print("rehber yazıldı:", c)
