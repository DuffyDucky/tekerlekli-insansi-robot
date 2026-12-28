"""Robot haritasının kablo yolları:  py -3 harita-uret.py  → src/harita-yollar.json
Tasarlanmış yol CAD kaynağından okunur (elle kopya yok); olmayan kablo iki parçanın CAD'deki yeri arasında şematik çizilir.
uret.mjs kaynakların imzasını denetler: kaynak değiştiyse üretim durur ve bu betiğin yeniden koşulmasını ister. Kaynaklar salt okunur."""
import json, os, re, sys, zlib
sys.dont_write_bytecode = True                                   # kaynak klasörde __pycache__ değişmesin
KOK = os.path.dirname(os.path.abspath(__file__)); ROBOT = os.path.dirname(KOK); FC = os.path.join(ROBOT, "tasarim", "freecad")
CAD = os.environ.get("LALE_CAD", os.path.expanduser("~").replace(os.sep, "/") + "/Documents/Lale-film/kaynak/model")
KAYNAK = ["planlama/adim3/kablolar.json", "tasarim/freecad/taban/taban-analiz.json", "tasarim/freecad/arayuz.py", "tasarim/freecad/lale158/kablo_yolu_taban.py",
          "tasarim/freecad/lale158/kablo_yolu_ekran.py", "tasarim/freecad/lale158/kablo_yolu_kafa.py"]
sys.path[:0] = [FC, os.path.join(FC, "lale158")]
import kablo_yolu_ekran as KE, kablo_yolu_kafa as KK, kablo_yolu_taban as KT      # noqa: E402,E401
kayit = json.load(open(os.path.join(ROBOT, KAYNAK[0]), encoding="utf-8"))
TA = [k["noktalar"] for k in json.load(open(os.path.join(ROBOT, KAYNAK[1]), encoding="utf-8"))["kablo_yolu"]]
P = {p["ad"]: p["bb"] for p in json.load(open(os.path.join(CAD, "parts.json"), encoding="utf-8"))}


def kutu(desen):
    l = [b for a, b in P.items() if re.search(desen, a)]
    assert l, "CAD'de yok: " + desen
    return l[0]


def orta(desen, dx=0.0, dz=0.0):                                  # kutunun üst yüzünde bir nokta; dx, dz: yarı boyun kesri
    b = kutu(desen)
    return ((b[0] + b[3]) / 2 + dx * (b[3] - b[0]) / 2, b[4] + 2, (b[2] + b[5]) / 2 + dz * (b[5] - b[2]) / 2)


T, EK, KF = KT.yollar(), KE.yollar(), KK.yollar()
t = lambda n, a, b: TA[n - 1][a:b + 1]                            # taban-analiz yolu n, noktalar a…b
YOL = {}                                                          # kimlik → (durum, noktalar); durum: tasarim | kismen | sema
def tas(k, p): YOL[k] = ("tasarim", p)
def sem(k, *p): YOL[k] = ("sema", list(p))
SEMA_BOLUM = {}                                                   # kısmen tasarlanmış yolda şematik nokta aralıkları

# ---- tasarlanmış: taban ana yolları (bölümler rehber_kablo.CAD_ESLEME ile aynı kablolar)
tas("G01", t(1, 0, 1)); tas("G02", t(1, 1, 8)); tas("G03", t(1, 8, 13)); tas("G04", t(1, 13, 15)); tas("G05", t(2, 0, 5))
tas("G08", t(3, 0, 1)); tas("G09", t(3, 1, 4)); tas("G12", t(3, 6, 15)); tas("M01", t(3, 15, 18))
tas("G13", t(4, 0, 10)); tas("M03", t(4, 10, 13)); tas("M04", t(4, 15, 20))
tas("G14", t(5, 0, 9)); tas("SV1", t(5, 9, 12)); tas("G15", t(7, 0, 8)); tas("SV2", t(7, 8, 12)); tas("G18", t(9, 0, 12))
tas("A01", t(10, 0, 2)); tas("A02", t(10, 2, 4)); tas("A03", t(10, 4, 8)); tas("A06", t(10, 5, 8)); tas("Q03", t(11, 0, 6)); tas("X01", t(11, 6, 8)); tas("B01", t(12, 0, 2))
for k in ("G07", "G16", "G19", "G22", "SV3", "M02", "B02", "N01", "N02", "Q01", "Q02"): tas(k, T[k])
# ---- tasarlanmış: gövde ve kafa
for k, ad in (("H02", "HDMI"), ("U03", "Hub uzatmasi"), ("U06", "ESP32 USB"), ("AU3", "Hoparlor"), ("G21", "12 V"), ("U05", "USB dokunmatik"), ("K05", "PAM 5 V")): tas(k, EK[ad])
for k in ("K01", "K02", "K03", "C01"): tas(k, KF[k])
# ---- boyun tüneli: HDMI, hub uzatması ve hoparlörün CAD'de ortak olan noktaları, yukarıdan aşağı (elle koordinat yok)
TUNEL = [q for q in EK["HDMI"] if q in EK["Hub uzatmasi"] and q in EK["Hoparlor"]]
MIL = next(i for i, q in enumerate(TUNEL) if q[0] == q[2] == 0); assert MIL and len(TUNEL) - MIL >= 10, "boyun tüneli kablo_yolu_ekran.py'de değişmiş"
TABLA, on_y = EK["HDMI"][EK["HDMI"].index(TUNEL[0]) - 1], EK["HDMI"][EK["HDMI"].index(TUNEL[-1]) + 1:][:2]      # kafa tablasındaki geçiş; travers altından arka → ön
assert on_y[0][1] == on_y[1][1] and on_y[0][2] < 0 < on_y[1][2], "travers altındaki geçiş değişmiş"
# G17: taban ve direğin ön yüzü tasarlanmış; travers altından arkaya geçiş ile tabladan sonrası (giriş kartı modelde yok) şematik
g17 = t(8, 0, 11) + [(TA[7][11][0], on_y[0][1], TA[7][11][2])]; n17 = len(g17)
YOL["G17"] = ("kismen", g17 + [(g17[-1][0], on_y[0][1], on_y[0][2])] + TUNEL[::-1] + [TABLA, KF["K01"][0]]); SEMA_BOLUM["G17"] = [[n17 - 1, n17 + 1], [n17 + 1 + len(TUNEL), n17 + 2 + len(TUNEL)]]
# ---- kısmen: omuza kadar tasarlandı, kol içi şematik (kol yolu parça çerçevesinde, ev pozuna çevrilmedi)
for sag, n, ilk in ((1, 5, 1), (0, 7, 5)):
    y, s, i = ("sag", 1, 0) if sag else ("sol", -1, 0)
    govde, om = t(n, 12, 19), t(n, 19, 19)[0]
    s2, di, bi = orta(r"^S2 servo DS3235.*\(%s\)" % y), orta(r"^Dirsek servosu MG996R \(%s\)" % y), orta(r"^Bilek servosu MG996R \(%s\)" % y)
    uc = [orta(r"^S1 servo DS3235.*\(%s\)" % y), s2, di, bi]
    ara = [[], [(s * 140, 1312, -26)], [(s * 150, 1300, -30), (s * 200, 1200, -22), (s * 206, 1110, -16)], [(s * 150, 1300, -34), (s * 206, 1200, -26), (s * 218, 1090, -20), (s * 214, 1010, -16)]]
    for j in range(4): YOL["S%02d" % (ilk + j)] = ("kismen", govde + ara[j] + [uc[j]]); SEMA_BOLUM["S%02d" % (ilk + j)] = [[len(govde) - 1, len(govde) + len(ara[j])]]
dagC = orta(r"^Dagitim karti C")
for k, desen, dx in (("S09", r"^Pan servosu MG996R$", -6), ("S10", r"^Tilt servosu MG996R$", 6)):
    YOL[k] = ("kismen", [dagC, (60, 212, -60), (dx, 262, -26)] + [(dx + q[0], q[1], q[2]) for q in t(6, 0, 2)] + [orta(desen)]); SEMA_BOLUM[k] = [[0, 3], [5, 6]]
# S10 direğin arkasından tünele girer, milin üst ağzından çatalın içindeki tilt servosuna çıkar (S09 tünele girmez: pan servosu yuvanın içinde)
s10 = YOL["S10"][1]; YOL["S10"] = ("kismen", s10[:4] + TUNEL[MIL:][::-1] + s10[-1:]); SEMA_BOLUM["S10"] = [[0, 3], [3 + len(TUNEL) - MIL, 4 + len(TUNEL) - MIL]]
for k in ("G17", "S10", "U03", "H02", "AU3"): assert [q for q in YOL[k][1] if q in TUNEL[MIL:]] in (TUNEL[MIL:], TUNEL[MIL:][::-1]), k + " boyun tünelinden geçmiyor"
# ---- şematik: tasarlanmış yolu yok (ya da eski parçaya göre çizilmiş: H01, K04, U01, AU1, AU2)
sig, role, onsarj, dugum = orta(r"^Sigorta kutusu", -0.6), orta(r"^Role 12 V"), orta(r"^On sarj karti"), orta(r"^Acil stop dugum karti")
ara_k, esp, pca, bno = orta(r"^Arayuz karti", 0.6), orta(r"^ESP32 DevKit"), orta(r"^PCA9685"), orta(r"^BNO055")
pi, sy, pam = orta(r"^Raspberry Pi 5"), orta(r"^SY8205 kafa"), orta(r"^PAM8403 amfi")
ekr, resp = kutu(r"^Yuz ekrani"), orta(r"^ReSpeaker")
anahtar = TA[0][13]; reg = EK["12 V"][0]; bara3 = TA[2][4]; bolucu = KF["AU1"][-1]
sem("G06", anahtar, (-150, 232, -205), (-172, 236, -178)); sem("G10", sig, (-75, 224, -170), (-92, 216, -90), onsarj); sem("G11", onsarj, (-60, 212, -60), bara3)
sem("G20", sig, (0, 236, -190), reg); sem("A04", dugum, (-110, 212, -50), onsarj); sem("A05", onsarj, (-95, 214, 30), orta(r"^Arayuz karti", 0, -0.7))
sem("I01", orta(r"^ESP32 DevKit", 0.6, 0.8), pca); sem("I02", orta(r"^PCA9685", -0.8), (30, 222, 100), bno)
sem("P01", orta(r"^PCA9685", 0.2), orta(r"^Servo dagitim karti A", 0, -0.7)); sem("P02", orta(r"^PCA9685", -0.6), (0, 224, 160), orta(r"^Servo dagitim karti B", 0.6, -0.7))
sem("P03", orta(r"^PCA9685", 0.8), (128, 226, 40), (128, 226, -30), dagC)
sem("K04", sy, (30, 1530, 52), (20, 1500, ekr[2])); sem("H01", pi, (0, 1545, 30), (0, 1535, ekr[2])); sem("U01", pi, (30, 1556, -20), resp)
sem("AU1", resp, (0, 1585, -10), (-90, 1580, 0), bolucu); sem("AU2", bolucu, (-130, 1572, 12), pam)

# ---- denetim: her kablo tam bir kez; uç parçası modelde olan yerde yolun ucu o parçaya yakın
kim = [k["kimlik"] for k in kayit["kablolar"]]
assert len(kim) == 73 and sorted(kim) == sorted(YOL), "kablo listesi tutmuyor: %s" % sorted(set(kim) ^ set(YOL))
UC = {"Akü": "^Aku LiFePO4", "Ana sigorta": "^Ana sigorta yuvasi", "Ana anahtar": "^Ana anahtar ASW", "Sigorta kutusu": "^Sigorta kutusu", "Röle K1": "^Role 12 V", "Ön şarj": "^On sarj karti",
      "BTS7960 sol": "^BTS7960 motor surucu sol", "BTS7960 sağ": "^BTS7960 motor surucu sag", "JGB37-520 ön sol": r"^Motor JGB37-520 \(on sol", "JGB37-520 arka sol": r"^Motor JGB37-520 \(arka sol",
      "JGB37-520 ön sağ": r"^Motor JGB37-520 \(on sag", "JGB37-520 arka sağ": r"^Motor JGB37-520 \(arka sag", "XL4016 A": "^XL4016 servo 6 V A", "XL4016 B": "^XL4016 servo 6 V B", "XL4016 C": "^XL4016 servo 6 V C",
      "XL4016 çevre": "^XL4016 cevre", "Dağıtım kartı A": "^Servo dagitim karti A", "Dağıtım kartı B": "^Servo dagitim karti B", "Dağıtım kartı C": "^Dagitim karti C", "Arayüz kartı": "^Arayuz karti",
      "ESP32": "^ESP32 (tasiyici|DevKit)", "PC817": "^Arayuz karti", "PCA9685": "^PCA9685", "BNO055": "^BNO055", "HC-SR04 sağ": r"^Sonar HC-SR04 \(sag", "HC-SR04 orta": r"^Sonar HC-SR04 \(orta",
      "HC-SR04 sol": r"^Sonar HC-SR04 \(sol", "Anahtarlı bara": "^Bara tutucusu anahtarli", "Yıldız": "^Bara tutucusu yildiz", "Acil stop mantarı": "^Acil stop kontak", "Acil stop düğümü": "^Acil stop dugum",
      "Raspberry Pi 5": "^Raspberry Pi 5", "USB hub": "^USB Hub", "Göğüs ekranı 11": "^Gogus ekrani 11,6", "Hoparlör": "^Hoparlor 40", "PAM8403": "^PAM8403 amfi", "Pololu": "^5 V cevirici Pololu", "SY8205": "^SY8205 kafa",
      "Kamera": "^Kamera Raspberry", "Kafa pan": "^Pan servosu MG996R$", "Kafa tilt": "^Tilt servosu MG996R$"}
uyari = []
def uzak(p, b): return sum(max(b[i] - p[i], 0, p[i] - b[i + 3]) ** 2 for i in range(3)) ** 0.5
for k in kayit["kablolar"]:
    y = YOL[k["kimlik"]][1]
    for u in ("uc_a", "uc_b"):
        d = next((v for a, v in UC.items() if k[u]["parca"].startswith(a)), None)
        if not d: continue
        e = min(uzak(q, b) for q in (y[0], y[-1]) for a, b in P.items() if re.search(d, a))
        if e > 45: uyari.append("%s %s: yolun ucu %s parçasına %.0f mm" % (k["kimlik"], u, k[u]["parca"][:30], e))
print("uzak uç:", *(uyari or ["yok"]), sep="\n  ")
imza = {f: zlib.crc32(open(os.path.join(ROBOT, f), "rb").read()) for f in KAYNAK}
o = {"aciklama": "harita-uret.py üretir, elle yazma", "imza": imza, "yollar": {k: {"d": YOL[k][0], "p": [[round(c, 1) for c in q] for q in YOL[k][1]], **({"s": SEMA_BOLUM[k]} if k in SEMA_BOLUM else {})} for k in kim}}
open(os.path.join(KOK, "src", "harita-yollar.json"), "w", encoding="utf-8", newline="\n").write(json.dumps(o, ensure_ascii=False, separators=(",", ":")) + "\n")
say = {d: sum(v[0] == d for v in YOL.values()) for d in ("tasarim", "kismen", "sema")}
print("73 kablo:", say)
