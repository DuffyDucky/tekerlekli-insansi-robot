# Taban modulu (V3) - PARCALAR: alt plaka, elektronik kati (on) + guc paneli (arka), burclar, 4 motorlu tahrik (JGB37 + L braket
# + kaplin + teker), aku + kayis + takoz, guc elektronigi (BTS7960 x2, XL4016 x4: servo A sag kol / servo B sol kol / cevre 5 V / servo C kafa (Y3, guc panelinde), sigorta kutusu,
# role, ana sigorta, ana anahtar), kartlar (ESP32 + tasiyici, PCA9685, BNO055, arayuz karti, 2 servo dagitim karti), HC-SR04 x3 +
# tutucular, acil stop, tum baglanti elemanlari ve kablo yolu semasi (Referans).
# 15 Ekim 2026 (duzeltme plani 3. adim): K4 Pi 5 + o gunku I2S amfi kafaya gitti (kafa/; amfi 04-05.11.2026'da PAM8403 + USB ses karti oldu); Pi'nin XL4016'si servo B oldu (E1); eski Pi yerine
# arayuz karti (E2/E3); on kat on bandinda servo dagitim A/B (E1). On iki teker omni + PETG gobek adaptoru (K75, Ahmet 23.11.2026;
# arayuz.OMNI_AKTIF, merkez arayuz.OMNI_X; TABAN_OMNI=0 ile lastik on tekere donulur). Elektrik kararlari planlama/adim3/elektrik.md. Import edilebilir: taban_montaj.py (kontroller + kayit), 2. asamada ../carpisma.py ve montaj/.
# Koordinat = global (arayuz.py): orijin zemin + robot merkezi, +X sag, +Y yukari, +Z ileri, mm. Olculer arayuz.TABAN'dan.
# 1,65 m / TABAN 520 (Y2a, 29 Ekim 2026; taslak-170 davranisi): tahrik her yana TABAN_DX (38) disari, alt plaka 346 genis, braket
# M4'leri plaka ustunde DIN 985 (ray disinda), acil stop / ana anahtar etekle (arayuz). Kat ve guc paneli 270 kalir. Aku 75 mm one
# KARARI UYGULANAMADI (arayuz TABAN notu, planlama/y2/Y2a-gunluk.md): aku yerinde.
import os, sys, math, time
import FreeCAD as App
import Part

HERE = os.path.dirname(os.path.abspath(__file__))
UST = os.path.dirname(HERE)
for _p in (HERE, UST):
    if _p not in sys.path:
        sys.path.insert(0, _p)
from taban_lib import *   # noqa
import taban_lib as L
import arayuz as A

t0 = time.time()
T = A.TABAN
P = []          # parcalar
BAG = []        # baglantilar (rapor tablosu + kontroller)
BASKI = {}      # baski parcasi -> dict(yukari, yon)
LAZER = {}      # lazer kesim parcasi -> dict(y0, malzeme, kalinlik)
YOL = []        # kablo yolu semasi: (devre, renk, nokta listesi)
DOLULUK = 0.8   # kucuk baski parcalari etkin doluluk (tahmini; dirsek/kafa ile ayni)
UP, DOWN = V(0, 1, 0), V(0, -1, 0)
# TABAN 520 (Ahmet, 25 Ekim 2026; Y2a): tahrik (motor + braket + kaplin + teker) her yana TABAN_DX (38) disari (taslak-170 davranisi).
DX = A.TABAN_DX
X_BR = (A.W0 / 2 - 2) + (A.V3_W - A.W0) / 2 + DX     # 171 (rc:95 + xm='s' 133 + TABAN_DX); arayuz._X_BR ile ayni
X_WH = X_BR + 2 + 14 + A.TEKER_W / 2                  # 216 (125 cm: 178)
assert abs(X_BR - A._X_BR) < 1e-9 and abs(X_WH - A._X_WH) < 1e-9
BRK_SOMUN_KANAL = abs(T["braket_civata"]["x"] - A.UZUN_RAY_X) < A.SG / 2 - 5   # braket civatasi uzun rayin alt kanalinda mi (125 cm: evet)
Z_WH = A.L0 / 2 - 65                                  # 185
RX = A.UZUN_RAY_X                                     # 115
RHO = {"Al 5754": 2.66, "Kontrplak": 0.68, "Celik": 7.85, "Celik 8.8": 7.85, "Naylon": 1.14, "Pirinc": 8.5,
       "Polyester": 1.38, "Kopuk": 0.10, "PETG": A.PETG_RHO}


def log(*a):
    print(*a, "%.1fs" % (time.time() - t0))


def add(ad, grup, shape, tur, malzeme, kod=None, renk="gri", patlat=(0, 0, 0), not_="", kutle=None):
    P.append(dict(ad=ad, grup=grup, shape=shape, tur=tur, malzeme=malzeme, kod=kod or ad, renk=renk, patlat=list(patlat),
                  not_=not_, kutle_sabit=kutle))
    return len(P) - 1


def ayna(sh, sx, sz=1):
    s = sh.copy()
    if sx < 0:
        s = s.mirror(V(0, 0, 0), V(1, 0, 0))
    if sz < 0:
        s = s.mirror(V(0, 0, 0), V(0, 0, 1))
    return s


def tasi(sh, x, y, z):
    """Geometriyi kopyalayarak tasir (Placement birim kalir; Part::Feature'a atanip kaydedilince konum kaybolmaz)."""
    return yerlestir(sh, App.Placement(V(x, y, z), App.Rotation()))


def pisir(s):
    """Sekil kendi Placement'ini tasiyorsa geometriye uygular (dosyada Placement birim, patlatma/AM hesabi dogru)."""
    if s.Placement.isIdentity():
        return s
    m = s.Placement.toMatrix()
    c = s.copy()
    c.Placement = App.Placement()
    c.transformShape(m, True)
    return c


def SX(sx):
    return "sag" if sx > 0 else "sol"


def SZ(sz):
    return "on" if sz > 0 else "arka"


def bag(ad, tip, rol, olcu, temas=(), eksen=None, aciklama=""):
    """rol: {'vida': i, 'pul': i, 'somun': i, 'govde': [i...], ...}; olcu: analitik uc/kavrama degerleri (mm);
    temas: dayanmasi gereken (i, j) ciftleri; eksen: (nokta, yon, [(parca i, yaricap)...]) eksen hizasi kontrolu."""
    BAG.append(dict(ad=ad, tip=tip, rol=rol, olcu=olcu, temas=list(temas), eksen=eksen, aciklama=aciklama))


# ====================================================================== 1) ALT PLAKA (rc:715, 3 mm Al, lazer kesim)
PX, PZ, PR = T["plaka"]["x"], T["plaka"]["z"], T["plaka"]["r"]
y0p, tp = A.Y_PL, A.PL_T
pl = plaka_xz(-PX, PX, -PZ, PZ, y0p, tp, {(sx, sz): PR for sx in (-1, 1) for sz in (-1, 1)})
del_ray = [(sx * RX, z) for sx in (-1, 1) for z in T["plaka_ray_z"]]
del_ara = [(x, z) for x in T["plaka_ara_x"] for z in A.ARA_RAY_Z]
del_brk = [(sx * T["braket_civata"]["x"], sz * Z_WH + s * T["braket_civata"]["dz"]) for sx in (-1, 1) for sz in (-1, 1) for s in (-1, 1)]
del_kablo = [(sx * x, z) for sx in (-1, 1) for (x, z) in T["motor_kablo_delik"]]
del_bts = [(bx + dx * L.BTS["dk"], bz + dz * L.BTS["dk"]) for (bx, bz) in T["bts"] for dx in (-1, 1) for dz in (-1, 1)]
del_xl = [(x + dx * L.XL["dx"] / 2, z + dz * L.XL["dz"] / 2) for (x, z, _) in T["xl"] for dx in (-1, 1) for dz in (-1, 1)]
del_tak = [(x, 0.5 * (T["takoz"]["z"][0] + T["takoz"]["z"][1])) for x in (-60.0, 60.0)]
kes = []
kes += [delik_y(x, z, A.CLEAR[6], y0p, tp) for (x, z) in del_ray + del_ara]
kes += [delik_y(x, z, A.CLEAR[4], y0p, tp) for (x, z) in del_brk]
kes += [delik_y(x, z, T["kablo_delik_d"], y0p, tp) for (x, z) in del_kablo]
kes += [delik_y(x, z, A.CLEAR[3], y0p, tp) for (x, z) in del_bts + del_xl + del_tak]
KAYIS_X = (90.75, 94.25)
for sx in (-1, 1):
    for z in T["kayis_z"]:
        x0, x1 = sorted((sx * KAYIS_X[0], sx * KAYIS_X[1]))
        kes.append(yarik_y(x0, x1, z - T["kayis_en"] / 2 - 2.5, z + T["kayis_en"] / 2 + 2.5, y0p, tp))
pl = pl.cut(Part.makeCompound(kes)).removeSplitter()
PLAKA = add("Alt plaka", "Plaka", pl, "Lazer", "Al 5754", kod="Alt plaka %.0f x %.0f x 3 Al 5754 (lazer kesim)" % (2 * PX, 2 * PZ), renk="alu2",
            patlat=(0, -150, 0), not_="sigma raylarina 14x M6 + cekic somun; motor braketleri 8x M4 + %s" % (
                "cekic somun" if BRK_SOMUN_KANAL else "DIN 985 kontra somun (plaka ustunde; 520 tabanda braket ray disinda, rijitlik acik)"))
LAZER["Alt plaka"] = dict(y0=y0p, malzeme="Al 5754 3 mm", kalinlik=tp)
log("alt plaka", len(kes), "kesim")

# --- plaka -> sigma raylari: M6x14 DIN 912 (pulsuz, alttan) + M6 cekic somun (rayin alt kanalinda)
# M3 (14 Ekim 2026): pulla vida ucu somunun ustunu yalniz 0,1 mm geciyordu (sart >= 0,5, taban_montaj.py). M6x16 pulla ucu kanal tabanina
# 0,4 mm yaklastirir (sart >= 0,5), M6x15 standart degil; pul kaldirilinca M6x14 ucu somunu 1,7 mm gecer, tabana 0,8 mm kalir.
# Bas dogrudan 3 mm Al plakaya oturur (basin altinda ezilme: sikma momenti sinirli tutulur, rapordaki not).
CD, CL = T["plaka_civata"]
PLAKA_PUL = False
for (x, z), ad_ray, uzun in [((x, z), "uzun ray %s" % SX(x), "X") for (x, z) in del_ray] +                             [((x, z), "ara ray z %+.0f" % z, "Z") for (x, z) in del_ara]:
    yb = y0p - (A.WASH125[CD][2] if PLAKA_PUL else 0.0)
    iw = None
    if PLAKA_PUL:
        iw = add("Pul M6 (plaka, %s, z %+.0f)" % (ad_ray, z), "Plaka", pul(CD, (x, yb, z), UP), "Baglanti", "Celik", kod="M6 DIN 125 pul",
                 renk="celik", patlat=(x * 0.2, -210, z * 0.1))
    iv = add("Civata M6x%d (plaka, %s, z %+.0f)" % (CL, ad_ray, z), "Plaka", vida912(CD, CL, (x, yb, z), UP), "Baglanti", "Celik 8.8",
             kod="M6x%d DIN 912" % CL, renk="celik", patlat=(x * 0.2, -250, z * 0.1))
    ld = V(1, 0, 0) if uzun == "X" else V(0, 0, 1)
    isn = add("Cekic somun M6 (plaka, %s, z %+.0f)" % (ad_ray, z), "Plaka", hammer_nut((x, A.Y_RAIL0 + A.LIP, z), DOWN, ld, d=6),
              "Baglanti", "Celik", kod="M6 cekic somun, kanal 10", renk="celik", patlat=(x * 0.2, 60, z * 0.1))
    uc = yb + CL
    rol = dict(vida=iv, somun=isn, govde=[PLAKA])
    temas = [(iv, PLAKA)]
    if PLAKA_PUL:
        rol["pul"] = iw
        temas = [(iw, PLAKA), (iv, iw)]
    bag("Plaka - %s (z %+.0f, x %+.0f)" % (ad_ray, z, x), "kanal", rol,
        dict(d=CD, uc=uc - A.Y_RAIL0, somun_ust=A.LIP + 5.0, taban=A.KANAL_TABAN, kavrama=min(uc, A.Y_RAIL0 + A.LIP + 5) - (A.Y_RAIL0 + A.LIP)),
        temas=temas, eksen=(V(x, 0, z), UP, [(iv, CD / 2), (isn, CD / 2)]),
        aciklama="alttan M6x14 (pulsuz, bas plakaya dayali), rayin alt kanalinda cekic somun (uzun yonu kanala dik)")

# ====================================================================== 2) BURCLAR + KAT (on) + GUC PANELI (arka)
y0d, td = A.Y_DECK0, A.DECK_T
BURC = {}
for sx in (-1, 1):
    for z in T["burc_z"]:
        x = sx * RX
        ih = add("Cekic somun M5 (burc %s z %+.0f)" % (SX(sx), z), "Plaka", hammer_nut((x, A.Y_RAIL1 - A.LIP, z), UP, V(1, 0, 0), d=5),
                 "Baglanti", "Celik", kod="M5 cekic somun, kanal 10 (tahmini olcu)", renk="celik", patlat=(sx * 40, 0, z * 0.1))
        ys = A.Y_RAIL1 - A.LIP - 5.0 + 16.0
        isv = add("Saplama M5x16 DIN 913 (burc %s z %+.0f)" % (SX(sx), z), "Plaka", setvida(5, 16, (x, ys, z), DOWN), "Baglanti", "Celik 8.8",
                  kod="M5x16 DIN 913 set vida (saplama)", renk="siyah", patlat=(sx * 40, 40, z * 0.1))
        ib = add("Burc M5x40 (%s z %+.0f)" % (SX(sx), z), "Plaka", burc(8.0, 40.0, (x, A.Y_RAIL1, z), UP, 5.0), "Satin", "Pirinc",
                 kod="M5 x 40 burc, disi-disi, AA 8", renk="pirinc", patlat=(sx * 40, 90, z * 0.1), kutle=12.0)
        BURC[(sx, z)] = ib
        bag("Burc - uzun ray %s ust kanali (z %+.0f)" % (SX(sx), z), "saplama", dict(vida=isv, somun=ih, govde=[ib]),
            dict(d=5, uc=-(ys - 16.0 - A.Y_RAIL1), somun_ust=A.LIP + 5.0, taban=A.KANAL_TABAN, kavrama_somun=5.0, kavrama_burc=ys - A.Y_RAIL1),
            temas=[], eksen=(V(x, 0, z), UP, [(isv, 2.5), (ih, 2.5), (ib, 2.5)]),
            aciklama="M5 cekic somun + M5x16 saplama (somunu tam gecer, kanal tabanina 2,5), burc saplamaya ~6,7 mm vidalanir")
YK = T["kat_ayrim_z"]
KAT_ON_Z0, KAT_ARKA_Z1 = YK + 0.25, YK - 0.25
KX = A.V3_W / 2   # kat 270 genis kalir (520 tabanda yalniz alt plaka genisler; arayuz 'Elektronik kati' bolgesi V3_W)
kat_on = plaka_xz(-KX, KX, KAT_ON_Z0, PZ, y0d, td, {(-1, 1): PR, (1, 1): PR, (-1, -1): 2.0, (1, -1): 2.0})
kat_ar = plaka_xz(-KX, KX, -PZ, KAT_ARKA_Z1, y0d, td, {(-1, -1): PR, (1, -1): PR, (-1, 1): 2.0, (1, 1): 2.0})
kes_on, kes_ar = [], []
for sx in (-1, 1):
    for z in T["burc_z"]:
        (kes_on if z > 0 else kes_ar).append(delik_y(sx * RX, z, 5.5, y0d, td))
x0, x1, z0, z1 = T["kat_kesik_on"]
kes_on.append(kesik_r(x0, x1, z0, z1, 5.0, y0d, td))
# K53 a (P10.7b2j): arka kenarda yana acik 1,5 mm centik (on sarj karti on burclari, B6 inisi); olcu arayuz TABAN['kat_on_centik']
_KC = T["kat_on_centik"]
kes_on.append(box(_KC["x"][0], _KC["x"][1], y0d - 1, y0d + td + 1, KAT_ON_Z0 - 1.0, _KC["z1"]))
kes_ar.append(box(-22, 22, y0d - 1, y0d + td + 1, -22, KAT_ARKA_Z1 + 1))          # direk cebi (onden acik)
for sx in (-1, 1):
    a0, a1 = sorted((sx * 40.0, sx * 80.0))
    kes_ar.append(yarik_y(a0, a1, -37.0, -23.0, y0d, td))                            # aku kablolari
SK = T["sigorta_kutusu"]
for sx in (-1, 1):
    kes_ar.append(delik_y(SK["merkez"][0] + sx * SK["delik_x"], SK["delik_z"], A.CLEAR[4], y0d, td))
RL = T["role"]
RL_DEL = (RL["merkez"][0], RL["merkez"][1] - RL["olcu"][1] / 2 - 5.0)
kes_ar.append(delik_y(RL_DEL[0], RL_DEL[1], A.CLEAR[4], y0d, td))
# Y3 (M6 CAD): dorduncu XL4016 (hat C) ve on sarj karti (K2 + 5,6 ohm) guc panelinde -> burc delikleri
XLK_C = T["xl_kafa"]["merkez"]
XLK_DEL = [(XLK_C[0] + dx * L.XL["dx"] / 2, XLK_C[1] + dz * L.XL["dz"] / 2) for dx in (-1, 1) for dz in (-1, 1)]
OS_C = T["on_sarj_karti"]["merkez"]
OS_DEL = [(OS_C[0] + sx * (L.PERF["l"] / 2 - L.PERF["kenar"]), OS_C[1] + sz * (L.PERF["w"] / 2 - L.PERF["kenar"])) for sx in (-1, 1) for sz in (-1, 1)]
# P10.8d (planlama/d158/P108d-gunluk.md madde 3): arka sag delik (2) aku kablo yariginin (z -37...-23) ustundeydi (burc panele %39
# oturuyordu). Delik +z'ye: burc tabaninin (altigen kosesi 3,175) yarik kenarina 1,3 mm. Kart kendi yapimi pertinaks; eski kose deligi bos kalir.
OS_DEL2_Z = -23.0 + 3.175 + 1.325
OS_DEL[2] = (OS_DEL[2][0], OS_DEL2_Z)
# P10.8d madde 4-5: acil stop dugum karti ve dagitim karti C (guc paneli, nominal zarf TAHMIN; burc delikleri kenardan PERF kenar 2,5)
ESD = dict(merkez=(-118.0, -90.0), l=30.0, w=30.0, h=10.0)      # 2x 2 pin 5,08 mm vidali klemens + tel kopru (kablolar.json A02)
DGC = dict(merkez=(112.0, -77.0), l=36.0, w=30.0, h=10.0)       # 16 AWG klemens + 2200 uF + 2x 3 pin (kablolar.json SV3); sema ucu (100; -60)


def kart_delik(k):
    return [(k["merkez"][0] + sx * (k["l"] / 2 - L.PERF["kenar"]), k["merkez"][1] + sz * (k["w"] / 2 - L.PERF["kenar"]))
            for sx in (-1, 1) for sz in (-1, 1)]


ESD_DEL, DGC_DEL = kart_delik(ESD), kart_delik(DGC)
kes_ar += [delik_y(x, z, A.CLEAR[3], y0d, td) for (x, z) in XLK_DEL + OS_DEL + ESD_DEL + DGC_DEL]
# K64 a: bara tutucularinin panel vidalari (ISO 7380 M3 alttan; tutucu ve saplamalar "guc" bolumunde)
kes_ar += [delik_y(x, b["z"], A.CLEAR[3], y0d, td) for b in T["bara_tutucu"]["baralar"].values() for x in b["vida_x"]]

# --- kart konumlari (kat ustu y = Y_DECK1)
YD1 = A.Y_DECK1
AK_C, PCA_C, BNO_C, ESP_C = T["arayuz_karti"]["merkez"], T["pca"]["merkez"], T["bno"]["merkez"], T["esp"]["merkez"]
SD_C = T["servo_dagitim"]


def perf_delik(c):
    return [(c[0] + sx * (L.PERF["l"] / 2 - L.PERF["kenar"]), c[1] + sz * (L.PERF["w"] / 2 - L.PERF["kenar"])) for sx in (-1, 1) for sz in (-1, 1)]


ak_del = perf_delik(AK_C)
sd_del = {k: perf_delik(SD_C[k]) for k in ("A", "B")}
pca_del = [(PCA_C[0] + sx * L.PCA["dx"] / 2, PCA_C[1] + sz * L.PCA["dz"] / 2) for sx in (-1, 1) for sz in (-1, 1)]
bno_del = [(BNO_C[0] + sx * L.BNO["dx"] / 2, BNO_C[1] + sz * L.BNO["dz"] / 2) for sx in (-1, 1) for sz in (-1, 1)]
perf_del = [(ESP_C[0] + sx * (L.PERF["l"] / 2 - L.PERF["kenar"]), ESP_C[1] + sz * (L.PERF["w"] / 2 - L.PERF["kenar"]))
            for sx in (-1, 1) for sz in (-1, 1)]
kes_on += [delik_y(x, z, CLEAR_T[2.5], y0d, td) for (x, z) in pca_del + bno_del]
kes_on += [delik_y(x, z, A.CLEAR[3], y0d, td) for (x, z) in perf_del + ak_del + sd_del["A"] + sd_del["B"]]
kat_on = kat_on.cut(Part.makeCompound(kes_on)).removeSplitter()
kat_ar = kat_ar.cut(Part.makeCompound(kes_ar)).removeSplitter()
KAT_ON = add("Elektronik kati (on)", "Plaka", kat_on, "Lazer", "Kontrplak", kod="Elektronik kati on 270 x 226 x 5 huş kontrplak (lazer)",
             renk="ahsap", patlat=(0, 260, 60), not_="arayuz karti, ESP32 tasiyici, PCA9685, BNO055, servo dagitim A/B; 4x M5 burca")
KAT_AR = add("Guc paneli (arka kat)", "Plaka", kat_ar, "Lazer", "Kontrplak", kod="Guc paneli arka 270 x 274 x 5 huş kontrplak (lazer)",
             renk="ahsap", patlat=(0, 260, -60), not_="sigorta kutusu, role, ana sigorta; akunun ustunde, aku icin sokulur")
LAZER["Elektronik kati (on)"] = dict(y0=y0d, malzeme="Huş kontrplak 5 mm", kalinlik=td)
LAZER["Guc paneli (arka kat)"] = dict(y0=y0d, malzeme="Huş kontrplak 5 mm", kalinlik=td)
for (sx, z), ib in BURC.items():
    x = sx * RX
    kat = KAT_ON if z > 0 else KAT_AR
    iw = add("Pul M5 (kat %s z %+.0f)" % (SX(sx), z), "Plaka", pul(5, (x, YD1, z), UP), "Baglanti", "Celik", kod="M5 DIN 125 pul",
             renk="celik", patlat=(sx * 40, 300, z * 0.3))
    yb = YD1 + A.WASH125[5][2]
    iv = add("Civata M5x12 (kat %s z %+.0f)" % (SX(sx), z), "Plaka", vida912(5, 12, (x, yb, z), DOWN), "Baglanti", "Celik 8.8",
             kod="M5x12 DIN 912", renk="celik", patlat=(sx * 40, 330, z * 0.3))
    bag("Kat - burc (%s z %+.0f)" % (SX(sx), z), "burc", dict(vida=iv, pul=iw, govde=[kat], burc=ib),
        dict(d=5, kavrama=12 - A.WASH125[5][2] - td, uc_burc=12 - A.WASH125[5][2] - td),
        temas=[(iw, kat), (iv, iw), (ib, kat)], eksen=(V(x, 0, z), UP, [(iv, 2.5), (ib, 2.5)]),
        aciklama="ustten pul + M5x12, burca 6 mm")
log("plakalar + burclar")

# ====================================================================== 3) TAHRIK: JGB37 + L braket + kaplin + teker (4 kose)
motor0 = tasi(jgb37_local(), X_BR, A.AX, Z_WH)
braket0 = tasi(braket_local(T["braket_civata"]["x"] - X_BR, T["braket_civata"]["dz"]), X_BR, A.AX, Z_WH)
kaplin0 = tasi(kaplin_local(), X_BR + L.BRK["t"] + 2.0, A.AX, Z_WH)
teker0 = tasi(teker_local(), X_WH, A.AX, Z_WH)
# On iki teker omni (gecerli tasarim, K75 / Ahmet 23.11.2026; arayuz.OMNI_AKTIF, TABAN_OMNI=0 ile lastik on tekere doner). Aks, motor,
# braket, kaplin, M4x16 eksenel vida ayni; omni + PETG gobek adaptoru, merkez arayuz.OMNI_X (207,25; lastik 216). Arka tekerler lastik.
OMNI = A.OMNI_AKTIF
X_OMNI = A.OMNI_X
OM = T["omni"]
omni0 = tasi(omni_local(), X_OMNI, A.AX, Z_WH) if OMNI else None
adap0 = tasi(omni_adaptor_local(), X_OMNI, A.AX, Z_WH) if OMNI else None
TEKER = {}
TEKER_DONEN = {}    # (sx, sz) -> teker ile donen parca indeksleri (ana montaj teker grubu icin; 2. asama montaj/moduller.py)
OMNI_I = {}         # (sx, sz) -> dict(teker, adaptor, kaplin, m4, pul4, m3=[...], pul3=[...], insert=[...]) (on tekerler)
for sx in (-1, 1):
    for sz in (-1, 1):
        k = "%s %s" % (SZ(sz), SX(sx))
        pk = (sx * 80, 0, sz * 40)
        im = add("Motor JGB37-520 (%s)" % k, "Tahrik", ayna(motor0, sx, sz), "Satin", "Celik", kod="JGB37-520 12 V 60 dev/dk enkoderli",
                 renk="motor", patlat=(sx * 60, -40, sz * 40), kutle=L.JGB["kutle_g"])
        ibr = add("Motor braketi L 37 mm (%s)" % k, "Tahrik", ayna(braket0, sx, sz), "Satin", "Celik", kod="37 mm L motor braketi 1,5 mm",
                  renk="celik", patlat=(sx * 90, -20, sz * 40), kutle=L.BRK["kutle_g"])
        ik = add("Kaplin 12 mm altigen (%s)" % k, "Tahrik", ayna(kaplin0, sx, sz), "Satin", "Pirinc", kod="12 mm altigen kaplin x 30, O6",
                 renk="pirinc", patlat=(sx * 120, -40, sz * 40), kutle=L.KAP["kutle_g"])
        omni_k = OMNI and sz > 0
        if omni_k:
            it = add("Omni teker %g x %g (%s)" % (OM["cap"], OM["en"], k), "Tahrik", ayna(omni0, sx, sz), "Satin", "Al + kaucuk",
                     kod="Nexus 14075 omni teker O127 x 39,5, 22 makara (14073 ayni olcu, rulmanli)", renk="lastik",
                     patlat=(sx * 210, -40, sz * 40), kutle=OM["kutle_g"], not_="on teker (K75, Ahmet 23.11.2026; model 21.12.2026); " + OM["kaynak"])
            ad_a = "Omni gobek adaptoru (%s)" % k
            ia = add(ad_a, "Tahrik", ayna(adap0, sx, sz), "Baski", OM["adaptor"]["malzeme"],
                     kod="Omni gobek adaptoru: 12 mm altigen kaplin -> omni gobegi, PETG baski", renk="petg", patlat=(sx * 160, -40, sz * 40),
                     not_="gobek deseni uretici ciziminden, parca elde olculmedi (arayuz.TABAN['omni']['tahmin']); " + OM["adaptor"]["not_"])
            if sx > 0:
                BASKI[ad_a] = dict(yukari=V(1, 0, 0), yon=OM["adaptor"]["yon"] + " (2 adet; sol ayni parca)")
        else:
            it = add("Teker 125 x 58 (%s)" % k, "Tahrik", ayna(teker0, sx, sz), "Satin", "Kaucuk + plastik", kod="Arazi tekerlegi 125 x 58",
                     renk="lastik", patlat=(sx * 170, -40, sz * 40), kutle=L.TEK["kutle_g"])
        TEKER[(sx, sz)] = it
        # braket -> plaka (-> uzun ray): 2x M4x16 + pul (flans altindan). 125 cm: uzun rayin alt kanalinda M4 cekic somun.
        # 520 taban (Y2a; taslak-170 ile ayni): braket civatasi x 153 rayin (x 95...135) disinda -> plaka ustunde M4 DIN 985 kontra somun.
        yf = A.Y_PL - L.BRK["t"]
        for s in (-1, 1):
            x, z = sx * T["braket_civata"]["x"], sz * Z_WH + s * T["braket_civata"]["dz"]
            yb = yf - A.WASH125[4][2]
            iw = add("Pul M4 (braket %s %+d)" % (k, s), "Tahrik", pul(4, (x, yb, z), UP), "Baglanti", "Celik", kod="M4 DIN 125 pul",
                     renk="celik", patlat=(sx * 90, -80, sz * 40))
            iv = add("Civata M4x16 (braket %s %+d)" % (k, s), "Tahrik", vida912(4, 16, (x, yb, z), UP), "Baglanti", "Celik 8.8",
                     kod="M4x16 DIN 912", renk="celik", patlat=(sx * 90, -110, sz * 40))
            uc = yb + 16
            if BRK_SOMUN_KANAL:
                isn = add("Cekic somun M4 (braket %s %+d)" % (k, s), "Tahrik", hammer_nut((x, A.Y_RAIL0 + A.LIP, z), DOWN, V(1, 0, 0), d=4),
                          "Baglanti", "Celik", kod="M4 cekic somun, kanal 10 (tahmini olcu)", renk="celik", patlat=(sx * 40, 60, sz * 40))
                bag("Motor braketi - plaka - uzun ray (%s %+d)" % (k, s), "kanal", dict(vida=iv, pul=iw, somun=isn, govde=[ibr, PLAKA]),
                    dict(d=4, uc=uc - A.Y_RAIL0, somun_ust=A.LIP + 5.0, taban=A.KANAL_TABAN, kavrama=min(uc, A.Y_RAIL0 + A.LIP + 5) - (A.Y_RAIL0 + A.LIP)),
                    temas=[(iw, ibr), (iv, iw), (ibr, PLAKA)], eksen=(V(x, 0, z), UP, [(iv, 2.0), (isn, 2.0)]),
                    aciklama="flans + plaka sikistirilir; braket motor takilmadan once baglanir (anahtar reduktorden gecmez)")
            else:
                isn = add("Somun M4 DIN 985 (braket %s %+d)" % (k, s), "Tahrik", nut(4, (x, A.Y_RAIL0, z), UP, kind="985"),
                          "Baglanti", "Celik", kod="M4 DIN 985 naylon somun", renk="celik", patlat=(sx * 40, 60, sz * 40))
                m985 = A.NUT985[4][1]
                bag("Motor braketi - plaka (%s %+d)" % (k, s), "somun", dict(vida=iv, pul=iw, somun=isn, govde=[ibr, PLAKA]),
                    dict(d=4, uc_disari=uc - (A.Y_RAIL0 + m985), kavrama=min(uc, A.Y_RAIL0 + m985) - A.Y_RAIL0),
                    temas=[(iw, ibr), (iv, iw), (ibr, PLAKA), (isn, PLAKA)], eksen=(V(x, 0, z), UP, [(iv, 2.0), (isn, 2.0)]),
                    aciklama="520 taban: flans + plaka sikistirilir, plaka ustunde M4 DIN 985 (braket ray disinda; taslak-170 ile ayni)")
        # motor -> braket: 4x M3x6 DIN 912 reduktor on yuzu deliklerine (O31 daire)
        for i, (yy, zz) in enumerate(jgb_delikler()):
            if (30, 90, 150, 210, 270, 330)[i] not in L.JGB_DELIK_ACI:
                continue
            p = V(sx * (X_BR + L.BRK["t"]), A.AX + yy, sz * (Z_WH + zz))
            iv = add("Civata M3x6 (motor %s %d)" % (k, i), "Tahrik", vida912(3, 6, p, V(-sx, 0, 0)), "Baglanti", "Celik 8.8",
                     kod="M3x6 DIN 912", renk="celik", patlat=(sx * 100, -40, sz * 40))
            bag("Motor - braket (%s, delik %d)" % (k, i), "dis", dict(vida=iv, govde=[ibr], dis=im),
                dict(d=3, kavrama=6 - L.BRK["t"], delik=L.JGB["delik_derin"]), temas=[(iv, ibr), (ibr, im)],
                eksen=(p, V(-sx, 0, 0), [(iv, 1.5), (im, 1.5)]), aciklama="reduktor on yuzu M3 dis (O31 daire), 4,5 mm kavrama")
        # teker -> kaplin: M4x16 + pul, teker gobek gogsunden kaplinin M4 disine. Omni: ayni vida ayni yerde, adaptor gogsunden
        # (adaptor gogsu lastik tekerin gogsuyle ayni x: kaplin ucu + 6 = 210,5).
        ig = ia if omni_k else it                            # gogsu tasiyan parca
        xg = (OM["kaplin_ucu_x"] + OM["adaptor"]["gogus"]) if omni_k else (X_WH - A.TEKER_W / 2 + L.TEK["yuva_derin"] + L.TEK["gogus"])
        p = V(sx * xg, A.AX, sz * Z_WH)
        iw = add("Pul M4 (teker %s)" % k, "Tahrik", pul(4, p, V(sx, 0, 0)), "Baglanti", "Celik", kod="M4 DIN 125 pul", renk="celik",
                 patlat=(sx * 200, -40, sz * 40))
        pb = p + V(sx * A.WASH125[4][2], 0, 0)
        iv = add("Civata M4x16 (teker %s)" % k, "Tahrik", vida912(4, 16, pb, V(-sx, 0, 0)), "Baglanti", "Celik 8.8", kod="M4x16 DIN 912",
                 renk="celik", patlat=(sx * 220, -40, sz * 40))
        kav = 16 - A.WASH125[4][2] - L.TEK["gogus"] - 0.0
        if omni_k:
            bag("Omni adaptoru - kaplin (%s)" % k, "dis", dict(vida=iv, pul=iw, govde=[ia], dis=ik),
                dict(d=4, kavrama=kav, delik=L.KAP["m4_derin"]), temas=[(iw, ia), (iv, iw), (ik, ia)],
                eksen=(p, V(-sx, 0, 0), [(iv, 2.0), (ik, 2.0)]),
                aciklama="adaptorun altigen yuvasi kaplina %.1f mm (lastik tekerde 17,5), kaplin ucu gogse dayanir, M4 eksenel vida" % (
                    L.omni_olcu()["kaplin_kavrama"]))
        else:
            bag("Teker - kaplin (%s)" % k, "dis", dict(vida=iv, pul=iw, govde=[it], dis=ik),
                dict(d=4, kavrama=kav, delik=L.KAP["m4_derin"]), temas=[(iw, it), (iv, iw), (ik, it)],
                eksen=(p, V(-sx, 0, 0), [(iv, 2.0), (ik, 2.0)]), aciklama="altigen kaplin teker yuvasina 17,5 mm girer, M4 eksenel vida")
        bag("Kaplin - motor mili (%s)" % k, "mil", dict(govde=[ik], mil=im), dict(d=6, kavrama=L.JGB["sh_l"] - 2.0 - 1.5 + 2.0 - 2.0),
            temas=[], eksen=(V(sx * X_BR, A.AX, sz * Z_WH), V(sx, 0, 0), [(ik, 3.05), (ig, 2.25)]),
            aciklama="O6 D mil kaplina 11,5 mm; kaplinin set vidalari mil duzlugune (cizilmedi)")
        donen = [it, ik, iw, iv]
        if omni_k:
            # omni -> adaptor: 3x M3x35 + pul, teker dis plakasindan gobek deliklerinden flanstaki M3 isil gomme somunlara
            Tm, Ad = OM["tahmin"], OM["adaptor"]
            m3d, m3L = Ad["civata"]
            xi = X_OMNI - OM["govde_en"] / 2                 # plaka ic yuzu = flansin teker yuzu (193,5)
            xo = X_OMNI + OM["govde_en"] / 2                 # plaka dis yuzu (221)
            oi = dict(teker=it, adaptor=ia, kaplin=ik, m4=iv, pul4=iw, m3=[], pul3=[], insert=[])
            for j in range(Tm["civata_n"]):
                a = math.radians(Tm["civata_aci0"] + 360.0 * j / Tm["civata_n"])
                yy, zz = Tm["pcd"] / 2 * math.sin(a), Tm["pcd"] / 2 * math.cos(a)
                pi_ = V(sx * xi, A.AX + yy, sz * Z_WH + zz)
                po = V(sx * xo, A.AX + yy, sz * Z_WH + zz)
                ii = add("Isil gomme somun M3 (omni %s %d)" % (k, j + 1), "Tahrik", insert(Ad["insert"], pi_, V(-sx, 0, 0)), "Baglanti", "Pirinc",
                         kod="M3 isil gomme somun", renk="pirinc", patlat=(sx * 160, -40, sz * 40))
                iw3 = add("Pul M3 (omni %s %d)" % (k, j + 1), "Tahrik", pul(m3d, po, V(sx, 0, 0)), "Baglanti", "Celik", kod="M3 DIN 125 pul",
                          renk="celik", patlat=(sx * 260, -40, sz * 40))
                pb3 = po + V(sx * A.WASH125[m3d][2], 0, 0)
                iv3 = add("Civata M%dx%d (omni %s %d)" % (m3d, m3L, k, j + 1), "Tahrik", vida912(m3d, m3L, pb3, V(-sx, 0, 0)), "Baglanti",
                          "Celik 8.8", kod="M%dx%d DIN 912" % (m3d, m3L), renk="celik", patlat=(sx * 300, -40, sz * 40))
                bag("Omni teker - adaptor (%s %d)" % (k, j + 1), "insert", dict(vida=iv3, pul=iw3, govde=[it], insert=ii, parca=ia),
                    dict(d=m3d, kavrama=m3L - A.WASH125[m3d][2] - Tm["gobek_t"], insert_boy=A.INSERT[Ad["insert"]][1]),
                    temas=[(iw3, it), (iv3, iw3), (it, ia)], eksen=(po, V(-sx, 0, 0), [(iv3, m3d / 2), (ii, m3d / 2)]),
                    aciklama="teker dis yuzunden M3, adaptor flansinda isil gomme somun; gobek deseni uretici ciziminden")
                oi["m3"].append(iv3)
                oi["pul3"].append(iw3)
                oi["insert"].append(ii)
                donen += [ii, iw3, iv3]
            donen.append(ia)
            OMNI_I[(sx, sz)] = oi
        TEKER_DONEN[(sx, sz)] = donen
log("tahrik")

# ====================================================================== 4) AKU + KAYIS + TAKOZ
AK = T["aku"]
AKU = add("Aku LiFePO4 12,8 V (yatik)", "Guc", tasi(aku_local(), *AK["merkez"]), "Satin", "LiFePO4",
          kod="LiFePO4 12,8 V 20 Ah Victron SuperPack (yuva 181 x 77 x 167)", renk="aku", patlat=(0, 0, -330), kutle=AK["kutle_g"], not_=AK["not_"])
ya1 = AK["merkez"][1] + AK["olcu"][1]
for z in T["kayis_z"]:
    z0, z1 = z - T["kayis_en"] / 2, z + T["kayis_en"] / 2
    dis = box(-(KAYIS_X[0] + 0.25 + T["kayis_t"]), KAYIS_X[0] + 0.25 + T["kayis_t"], y0p - T["kayis_t"], ya1 + 0.2 + T["kayis_t"], z0, z1)
    ic = box(-(KAYIS_X[0] + 0.25), KAYIS_X[0] + 0.25, y0p, ya1 + 0.2, z0 - 1, z1 + 1)
    add("Aku kayisi 25 mm (z %+.0f)" % z, "Guc", dis.cut(ic), "Satin", "Polyester", kod="25 mm cirt bant kayis (tahmini)", renk="siyah",
        patlat=(0, 30, -330), not_="plakadaki yariklardan gecip plaka altindan doner")
tk = T["takoz"]
takoz = kutu_r(tk["x"][0], tk["x"][1], tk["y"][0], tk["y"][1], tk["z"][0], tk["z"][1], 3.0, "Z")
for (x, z) in del_tak:
    takoz = takoz.cut(insert_hole(3, (x, tk["y"][0], z), UP, extra=2.5))
TAKOZ = add("Aku on takozu", "Guc", takoz.removeSplitter(), "Baski", "PETG", kod="Aku on takozu (PETG baski)", renk="petg",
            patlat=(0, 0, -200), not_="aku ile orta ara ray arasindaki 18 mm bosluk; kutuplar takozun ustunde serbest")
BASKI["Aku on takozu"] = dict(yukari=UP, yon="alt yuzu tablada")
for (x, z) in del_tak:
    ii = add("Isil gomme somun M3 (takoz x %+.0f)" % x, "Guc", insert(3, (x, tk["y"][0], z), UP), "Baglanti", "Pirinc", kod="M3 isil gomme somun",
             renk="pirinc", patlat=(0, -20, -200))
    iv = add("Civata M3x8 (takoz x %+.0f)" % x, "Guc", vida912(3, 8, (x, y0p, z), UP), "Baglanti", "Celik 8.8", kod="M3x8 DIN 912",
             renk="celik", patlat=(0, -60, -200))
    bag("Takoz - plaka (x %+.0f)" % x, "insert", dict(vida=iv, govde=[PLAKA], insert=ii, parca=TAKOZ),
        dict(d=3, kavrama=8 - tp, insert_boy=A.INSERT[3][1]), temas=[(iv, PLAKA), (TAKOZ, PLAKA)],
        eksen=(V(x, 0, z), UP, [(iv, 1.5), (ii, 1.5)]), aciklama="alttan M3x8, takoz icinde isil gomme somun")
log("aku")


# ====================================================================== 5) GUC ELEKTRONIGI (plaka ustu, burclu)
def kart_burclu(ad, grup, sh_local, cx, cz, y_alt, burc_L, delikler, d, af, malzeme_burc, kod_burc, govde_idx, kod, kutle, renk, pk,
                vida_ust=6, vida_alt=6, kalin=1.6, alt_kalin=None, not_=""):
    """Karti burc ustune koyar: burclar, ustten vida (PCB'den), alttan vida (govde plakasindan). Doner kart indeksi."""
    alt_kalin = alt_kalin if alt_kalin is not None else (A.PL_T if govde_idx == PLAKA else A.DECK_T)
    yk = y_alt + burc_L
    ik = add(ad, grup, tasi(sh_local, cx, yk, cz), "Satin", "PCB", kod=kod, renk=renk, patlat=pk, kutle=kutle, not_=not_)
    for j, (x, z) in enumerate(delikler):
        ib = add("Burc %s (%s %d)" % (kod_burc, ad, j), grup, burc(af, burc_L, (x, y_alt, z), UP, d), "Satin", malzeme_burc,
                 kod=kod_burc, renk="naylon" if malzeme_burc == "Naylon" else "pirinc", patlat=(pk[0], pk[1] - 15, pk[2]))
        iu = add("Vida M%sx%d (%s %d ust)" % (("%g" % d).replace(".", ","), vida_ust, ad, j), grup,
                 vida912(d, vida_ust, (x, yk + kalin, z), DOWN), "Baglanti", "Celik 8.8",
                 kod="M%sx%d DIN 912" % (("%g" % d).replace(".", ","), vida_ust), renk="celik", patlat=(pk[0], pk[1] + 25, pk[2]))
        ia = add("Vida M%sx%d (%s %d alt)" % (("%g" % d).replace(".", ","), vida_alt, ad, j), grup,
                 vida912(d, vida_alt, (x, y_alt - alt_kalin, z), UP), "Baglanti", "Celik 8.8",
                 kod="M%sx%d DIN 912" % (("%g" % d).replace(".", ","), vida_alt), renk="celik", patlat=(pk[0], pk[1] - 60, pk[2]))
        bag("%s - burc %d" % (ad, j), "burc_kart", dict(vida=iu, vida_alt=ia, burc=ib, govde=[govde_idx], kart=ik),
            dict(d=d, kavrama=vida_ust - kalin, kavrama_alt=vida_alt - alt_kalin, burc_L=burc_L,
                 vida_arasi=burc_L - (vida_ust - kalin) - (vida_alt - alt_kalin)),
            temas=[(ib, govde_idx), (ib, ik), (iu, ik), (ia, govde_idx)], eksen=(V(x, 0, z), UP, [(iu, d / 2), (ia, d / 2), (ib, d / 2)]),
            aciklama="kart %s burc ustunde; ustten ve alttan vida" % kod_burc)
    return ik


BTS_I = []
for (bx, bz), ad in zip(T["bts"], ("sol", "sag")):
    d = [(bx + dx * L.BTS["dk"], bz + dz * L.BTS["dk"]) for dx in (-1, 1) for dz in (-1, 1)]
    BTS_I.append(kart_burclu("BTS7960 motor surucu %s" % ad, "Guc", bts_local(), bx, bz, A.Y_RAIL0, T["bts_burc"], d, 3, 5.5, "Naylon",
                             "M3x8 naylon burc", PLAKA, "BTS7960B 43 A (IBT-2)", L.BTS["kutle_g"], "pcb_k", (bx * 0.6, 120, 120),
                             not_="%s motor cifti (on + arka paralel)" % ad))
XL_I = []
for (x, z, gorev) in T["xl"]:
    d = [(x + dx * L.XL["dx"] / 2, z + dz * L.XL["dz"] / 2) for dx in (-1, 1) for dz in (-1, 1)]
    XL_I.append(kart_burclu("XL4016 %s" % gorev, "Guc", xl_local(), x, z, A.Y_RAIL0, T["xl_burc"], d, 3, 5.5, "Naylon", "M3x8 naylon burc",
                            PLAKA, "XL4016 8 A DC-DC dusurucu", L.XL["kutle_g"], "pcb_m", (x * 0.6, 120, z * 0.3), not_=gorev))

XL_I.append(kart_burclu("XL4016 %s" % T["xl_kafa"]["gorev"], "Guc", xl_local(), XLK_C[0], XLK_C[1], A.Y_DECK1, T["xl_burc"], XLK_DEL, 3, 5.5,
                        "Naylon", "M3x8 naylon burc", KAT_AR, "XL4016 8 A DC-DC dusurucu", L.XL["kutle_g"], "pcb_m", (90, 330, 20),
                        vida_ust=6, vida_alt=8, not_="karar 29.10: kafa servo hatti C (5 A mini hat sigortasi); guc panelinde, akunun onunde (Y3)"))
def yerel_delik(c, delikler):
    return [(x - c[0], z - c[1]) for (x, z) in delikler]


def on_sarj_local():
    """perf_local() (zarf degismez) + P10.8d tasinan arka sag burc deligi."""
    (x, z), = [d for i, d in enumerate(yerel_delik(OS_C, OS_DEL)) if i == 2]
    return perf_local().cut(Part.makeCylinder(L.PERF["delik"] / 2, L.PERF["t"] + 2, V(x, -1, z), UP)).removeSplitter()


def nominal_kart_local(k, delikler):
    """P10.8d: nominal zarfli pertinaks (TAHMIN): kart + tek bilesen zarfi (yukseklik k['h'], A/B dagitim kartindaki 16 AWG klemensin
    yuksekligi). Zarf ust vida baslarinin (DIN 912 M3, O5,5) 0,75 mm icinde biter."""
    l, w, t = k["l"], k["w"], L.PERF["t"]
    ex = l / 2 - L.PERF["kenar"] - A.DIN912[3][0] / 2 - 0.75
    return L.kart(l, w, t, [(-ex, ex, t, t + k["h"], -(w / 2 - 1.0), w / 2 - 1.0)], yerel_delik(k["merkez"], delikler), L.PERF["delik"])


OSI = kart_burclu("On sarj karti (E9: K2 + 5,6 ohm)", "Guc", on_sarj_local(), OS_C[0], OS_C[1], A.Y_DECK1, T["on_sarj_karti"]["burc"], OS_DEL, 3,
                  5.5, "Naylon", "M3x8 naylon burc", KAT_AR,
                  "Delikli pertinaks 70 x 50: K2 rolesi JQC-3F 12 V 7 A + 5,6 ohm 11 W tas direnc + 1N4007 (tahmini zarf)",
                  L.PERF["kutle_g"] + 25.0, "pcb_y", (-90, 330, 20), vida_ust=6, vida_alt=8,
                  not_="E9 on sarj: K2 kontagi + 5,6 ohm K1 kontagina paralel (planlama/adim3/elektrik.md); Y3'te CAD'e girdi")
# P10.8d (planlama/d158/P108d-gunluk.md madde 4-5): iki kucuk pertinaks guc panelinde. Olcu ve kutle TAHMIN (kart olculmedi; zarf icerikten:
# planlama/adim3/kablolar.json), burc / vida on sarj karti ile ayni (M3x8 naylon burc, ustte M3x6, alttan M3x8 DIN 912). Konum: alt vida
# baslari akunun ve aku kayisinin disinda (x en az 93,75 / -102,75), M5 kat civatalarinin (x +-115, z -40) ustu acik.
ESDI = kart_burclu("Acil stop dugum karti (pertinaks, nominal zarf TAHMIN)", "Guc", nominal_kart_local(ESD, ESD_DEL), ESD["merkez"][0],
                   ESD["merkez"][1], A.Y_DECK1, 8.0, ESD_DEL, 3, 5.5, "Naylon", "M3x8 naylon burc", KAT_AR,
                   "Delikli pertinaks 30 x 30 (TAHMIN): 2x 2 pin 5,08 mm vidali klemens, dort ucu >= 18 AWG tel kopru", 10.0, "pcb_y",
                   (-90, 330, -60), vida_ust=6, vida_alt=8,
                   not_="mantar (NC) cikisi -> role K1 bobini, K2 bobini (on sarj karti), PC817 (arayuz karti); kablolar.json A02 sonlandirmasi. "
                        "Zarf ve kutle tahmini (kart yapilinca olculecek)")
DGCI = kart_burclu("Dagitim karti C (kafa pan + tilt; pertinaks, nominal zarf TAHMIN)", "Guc", nominal_kart_local(DGC, DGC_DEL), DGC["merkez"][0],
                   DGC["merkez"][1], A.Y_DECK1, 8.0, DGC_DEL, 3, 5.5, "Naylon", "M3x8 naylon burc", KAT_AR,
                   "Delikli pertinaks 36 x 30 (TAHMIN): 16 AWG giris klemensi, V+ / GND barasi, 2200 uF, 2x 3 pin cikis (pan, tilt)", 16.0,
                   "pcb_m", (90, 330, -60), vida_ust=6, vida_alt=8,
                   not_="XL4016 C'nin yaninda (karar P7b2a-6); SV3 semasinin ucu (100; 192; -60) kartin +z kenarinda. Zarf ve kutle tahmini")

# --- guc paneli (arka kat ustu): sigorta kutusu, role, ana sigorta yuvasi (tahmini zarflar), ana anahtar (etek plakasi alti)
cx, cz = SK["merkez"]
lx, lz, ly = SK["olcu"]
sk = zarf(cx - lx / 2 + 10, cx + lx / 2 - 10, YD1, YD1 + ly, cz - lz / 2, cz + lz / 2, 3.0)
for sx in (-1, 1):
    k0, k1 = sorted((cx + sx * (lx / 2 - 10), cx + sx * lx / 2))
    kul = box(k0, k1, YD1, YD1 + 3.0, SK["delik_z"] - 8, SK["delik_z"] + 8).cut(delik_y(cx + sx * SK["delik_x"], SK["delik_z"], A.CLEAR[4], YD1, 3.0))
    sk = sk.fuse(kul)
SKI = add("Sigorta kutusu 6 yollu (tahmini zarf)", "Guc", sk.removeSplitter(), "Satin", "Plastik", kod="6 yollu bicak sigorta kutusu",
          renk="koyu", patlat=(0, 330, -200), kutle=120.0, not_="olcu bilinmiyor: zarf 105 x 60 x 35 tahmini, kumpasla olculecek")
for sx in (-1, 1):
    x = cx + sx * SK["delik_x"]
    yb = YD1 + 3.0 + A.WASH125[4][2]
    iw = add("Pul M4 (sigorta kutusu %s)" % SX(sx), "Guc", pul(4, (x, YD1 + 3.0, SK["delik_z"]), UP), "Baglanti", "Celik", kod="M4 DIN 125 pul",
             renk="celik", patlat=(0, 360, -200))
    iv = add("Civata M4x16 (sigorta kutusu %s)" % SX(sx), "Guc", vida912(4, 16, (x, yb, SK["delik_z"]), DOWN), "Baglanti", "Celik 8.8",
             kod="M4x16 DIN 912", renk="celik", patlat=(0, 380, -200))
    isn = add("Somun M4 (sigorta kutusu %s)" % SX(sx), "Guc", nut(4, (x, y0d, SK["delik_z"]), DOWN, kind="985"), "Baglanti", "Celik",
              kod="M4 DIN 985 naylon somun", renk="celik", patlat=(0, 200, -200))
    uc = yb - 16
    bag("Sigorta kutusu - guc paneli (%s)" % SX(sx), "somun", dict(vida=iv, pul=iw, somun=isn, govde=[SKI, KAT_AR]),
        dict(d=4, uc_disari=(y0d - A.NUT985[4][1]) - uc, kavrama=y0d - max(uc, y0d - A.NUT985[4][1])),
        temas=[(iw, SKI), (iv, iw), (SKI, KAT_AR), (isn, KAT_AR)], eksen=(V(x, 0, SK["delik_z"]), UP, [(iv, 2.0), (isn, 2.0)]),
        aciklama="kulaktan M4x16 + kontra somun; somun akunun disinda (z -215)")
rx, rz = RL["merkez"]
rl = zarf(rx - 15, rx + 15, YD1, YD1 + RL["olcu"][2], rz - 15, rz + 15, 2.0)
kul = box(rx - 6, rx + 6, YD1, YD1 + 3.0, rz - 15 - 10, rz - 15 + 0.5).cut(delik_y(RL_DEL[0], RL_DEL[1], A.CLEAR[4], YD1, 3.0))
RLI = add("Role 12 V 40 A + soket (tahmini zarf)", "Guc", rl.fuse(kul).removeSplitter(), "Satin", "Plastik",
          kod="ISO mini role 12 V 40 A + soket (BOM'da yok)", renk="koyu", patlat=(-60, 330, -100), kutle=35.0,
          not_="acil stop NC kontagi bobini keser -> motor + servo gucu duser (Pi acik kalir)")
iw = add("Pul M4 (role)", "Guc", pul(4, (RL_DEL[0], YD1 + 3.0, RL_DEL[1]), UP), "Baglanti", "Celik", kod="M4 DIN 125 pul", renk="celik",
         patlat=(-60, 360, -100))
iv = add("Civata M4x16 (role)", "Guc", vida912(4, 16, (RL_DEL[0], YD1 + 3.0 + A.WASH125[4][2], RL_DEL[1]), DOWN), "Baglanti", "Celik 8.8",
         kod="M4x16 DIN 912", renk="celik", patlat=(-60, 380, -100))
isn = add("Somun M4 (role)", "Guc", nut(4, (RL_DEL[0], y0d, RL_DEL[1]), DOWN, kind="985"), "Baglanti", "Celik", kod="M4 DIN 985 naylon somun",
          renk="celik", patlat=(-60, 200, -100))
uc = YD1 + 3.0 + A.WASH125[4][2] - 16
bag("Role soketi - guc paneli", "somun", dict(vida=iv, pul=iw, somun=isn, govde=[RLI, KAT_AR]),
    dict(d=4, uc_disari=(y0d - A.NUT985[4][1]) - uc, kavrama=y0d - max(uc, y0d - A.NUT985[4][1])),
    temas=[(iw, RLI), (iv, iw), (RLI, KAT_AR), (isn, KAT_AR)], eksen=(V(RL_DEL[0], 0, RL_DEL[1]), UP, [(iv, 2.0), (isn, 2.0)]),
    aciklama="soket kulagindan M4 + kontra somun; somun uzun rayin ustunde (akunun disinda)")
AS = T["ana_sigorta"]
ax_, az_ = AS["merkez"]
ASI = add("Ana sigorta yuvasi 30 A (tahmini zarf)", "Guc", zarf(ax_ - AS["olcu"][0] / 2, ax_ + AS["olcu"][0] / 2, YD1, YD1 + AS["olcu"][2],
                                                            az_ - AS["olcu"][1] / 2, az_ + AS["olcu"][1] / 2, 4.0),
          "Satin", "Plastik", kod="Kablolu kapakli bicak sigorta yuvasi 12 AWG + 30 A", renk="kirmizi", patlat=(60, 330, -100), kutle=40.0,
          not_="kablo uzerinde; panele 2 kablo bagi ile (cizilmedi)")
AA = T["ana_anahtar"]
aax, aaz = AA["merkez"]
ya_ust = A.Y_COV1 - A.KABUK_T - 3.0
AAI = add("Ana anahtar ASW-A01 govdesi (tahmini zarf)", "Guc", zarf(aax - 25, aax + 25, ya_ust - AA["olcu"][2], ya_ust, aaz - 25, aaz + 25, 4.0),
          "Satin", "Plastik", kod="ASW-A01 100 A aku ayirici", renk="kirmizi", patlat=(-60, 420, -200), kutle=150.0,
          not_="oneri: etek ust plakasinin altinda, acil stobun aynasi; kabukta delik yok (2. asama). Olcu bilinmiyor (zarf)")
add("Ana anahtar dugmesi (gosterim, kabuk deligi gerekir)", "Referans",
    Part.makeCylinder(20.0, 22.0, V(aax, A.Y_COV1, aaz), UP), "Referans", "-", kod="(gosterim)", renk="kirmizi", patlat=(-60, 470, -200),
    kutle=0.0)
# --- K64 a (P10.7b2j; planlama/d158/F10s-gunluk.md): iki bara tutucusu (basilmis yalitkan, PETG) guc panelinde, akunun ustunde.
# Saplama: M5x25 altigen basli (DIN 933, VARSAYIM: takimin bas tipi kayitta yok, maliyet.json 'Bara saplamasi M5') basi tutucunun alt
# yuzundeki altigen cepte (donmez), ustte duz pul + yayli pul (DIN 127) + M5 somun; pabuc yigini pulun altina (modelde yok).
# Tutucu panele: 2x ISO 7380 M3x10 alttan (bas 1,65 mm; panel alti - aku ustu 3 mm) -> tutucudaki M3 isil gomme somun.
# Olcu ve yer arayuz TABAN['bara_tutucu'].
BT = T["bara_tutucu"]
D933 = BT["civata_bas"]                                   # (s, k) altigen bas


def vida933(d, L, p, direction):
    """Altigen basli civata (DIN 933). p: bas ust yuzu (govdenin basladigi yuz) merkezi, direction: govdenin gittigi yon."""
    s, k = D933
    u = unit(direction)
    p = V(*p)
    return hexprism(s, p - u * k, p, V(1, 0, 0)).fuse(Part.makeCylinder(d / 2, L, p, u)).removeSplitter()


def yayli_pul(d, p, direction):
    di, do, t = BT["yayli_pul"]
    u = unit(direction)
    p = V(*p)
    return Part.makeCylinder(do / 2, t, p, u).cut(Part.makeCylinder(di / 2, t + 2, p - u, u))


BARA_I = {}
H_T = BT["h"]
y_ust = YD1 + H_T
for anahtar, b in BT["baralar"].items():
    xs = b["saplama_x"]
    zc = b["z"]
    x0, x1 = xs[0] - BT["uc_pay"], xs[-1] + BT["uc_pay"]
    z0, z1 = zc - BT["w"] / 2, zc + BT["w"] / 2
    sh = kutu_r(x0, x1, YD1, y_ust, z0, z1, BT["r"], "Y")
    for x in xs:
        sh = sh.cut(hexprism(D933[0] + BT["cep_pay"][0], V(x, YD1 - 1.0, zc), V(x, YD1 + D933[1] + BT["cep_pay"][1], zc), V(1, 0, 0)))
        sh = sh.cut(delik_y(x, zc, A.CLEAR[5], YD1 - 1.0, H_T + 2.0))
    for x in b["vida_x"]:
        sh = sh.cut(insert_hole(3, (x, YD1, zc), UP, extra=BT["insert_ek"]))
    ad_t = "Bara tutucusu %s (%d saplama)" % (b["ad"], len(xs))
    it = add(ad_t, "Guc", sh.removeSplitter(), "Baski", "PETG", kod="Bara tutucusu %s, PETG baski (K64 a)" % b["ad"], renk="petg",
             patlat=(0, 300, zc * 0.3), not_=b["not_"])
    BASKI[ad_t] = dict(yukari=DOWN, yon="ust yuzu tablada (altigen cepler ve insert delikleri yukari)")
    BARA_I[anahtar] = it
    for j, x in enumerate(xs, 1):
        etk = "%s %d" % (b["kisa"], j)
        y_bas = YD1 + D933[1] + BT["cep_pay"][1]                 # somun sikilinca bas cep tavanina dayanir (panelle arasi 0,3 mm)
        ic = add("Bara civatasi M5x25 DIN 933 (%s)" % etk, "Guc", vida933(5, 25.0, (x, y_bas, zc), UP), "Baglanti", "Celik",
                 kod="M5x25 altigen basli civata (DIN 933, bara saplamasi takimi)", renk="celik", patlat=(0, 260, zc * 0.3))
        iw = add("Pul M5 (%s)" % etk, "Guc", pul(5, (x, y_ust, zc), UP), "Baglanti", "Celik", kod="M5 DIN 125 pul", renk="celik",
                 patlat=(0, 340, zc * 0.3))
        yw = y_ust + A.WASH125[5][2]
        iy = add("Yayli pul M5 (%s)" % etk, "Guc", yayli_pul(5, (x, yw, zc), UP), "Baglanti", "Celik", kod="M5 DIN 127 yayli pul (takim)",
                 renk="celik", patlat=(0, 360, zc * 0.3))
        yn = yw + BT["yayli_pul"][2]
        isn = add("Somun M5 (%s)" % etk, "Guc", nut(5, (x, yn, zc), UP, kind="934"), "Baglanti", "Celik", kod="M5 DIN 934 somun (takim)",
                  renk="celik", patlat=(0, 380, zc * 0.3))
        uc = y_bas + 25.0
        n_ust = yn + A.NUT934[5][1]
        bag("Bara saplamasi - tutucu (%s)" % etk, "somun", dict(vida=ic, pul=iw, somun=isn, govde=[it]),
            dict(d=5, uc_disari=uc - n_ust - BT["pabuc_yigini"], uc_bos=uc - n_ust, pabuc_yigini=BT["pabuc_yigini"]),
            temas=[(ic, it), (iw, it), (iy, iw), (isn, iy)], eksen=(V(x, 0, zc), UP, [(ic, 2.5), (isn, 2.5)]),
            aciklama="bas tutucunun altigen cebinde (donmez); pabuc yigini (en cok 4, %.1f mm VARSAYIM) pulun altinda, ustte yayli pul + somun"
                     % BT["pabuc_yigini"])
    for x in b["vida_x"]:
        ii = add("Isil gomme somun M3 (bara tutucusu %s x %+.1f)" % (b["kisa"], x), "Guc", insert(3, (x, YD1, zc), UP), "Baglanti", "Pirinc",
                 kod="M3 isil gomme somun", renk="pirinc", patlat=(0, 280, zc * 0.3))
        iv = add("Civata M3x10 ISO 7380 (bara tutucusu %s x %+.1f)" % (b["kisa"], x), "Guc", vida7380(3, 10, (x, y0d, zc), UP), "Baglanti",
                 "Celik", kod="M3x10 ISO 7380", renk="celik", patlat=(0, 150, zc * 0.3))
        bag("Bara tutucusu %s - guc paneli (x %+.1f)" % (b["kisa"], x), "insert", dict(vida=iv, govde=[KAT_AR], insert=ii, parca=it),
            dict(d=3, kavrama=10 - td, insert_boy=A.INSERT[3][1]), temas=[(iv, KAT_AR), (it, KAT_AR)],
            eksen=(V(x, 0, zc), UP, [(iv, 1.5), (ii, 1.5)]),
            aciklama="alttan ISO 7380 M3x10 (bas panel altinda 1,65 mm; aku ustune 1,35 mm), tutucuda M3 isil gomme somun")

log("guc")

# ====================================================================== 6) ELEKTRONIK KATI (on)
# K4: Raspberry Pi 5 kafada (kafa_parcalar). Eski yerinde E2/E3 arayuz karti (planlama/adim3/elektrik.md).
AKI = kart_burclu("Arayuz karti (E2/E3)", "Elektronik", arayuz_karti_local(), AK_C[0], AK_C[1], YD1, T["arayuz_karti"]["burc"], ak_del, 3,
                  5.5, "Naylon", "M3x8 naylon burc", KAT_ON, "Delikli pertinaks 70 x 50: PC817 x2, MOSFET + 1N4007, bolucu direncler, klemens (tahmini zarf)",
                  L.PERF["kutle_g"] + 10.0, "pcb_y", (-80, 120, 40), vida_ust=6, vida_alt=8, not_=T["arayuz_karti"]["not_"])
SDI = {}
for k, ad in (("A", "sag kol"), ("B", "sol kol")):
    c = SD_C[k]
    SDI[k] = kart_burclu("Servo dagitim karti %s (%s)" % (k, ad), "Elektronik", servo_dagitim_local(), c[0], c[1], YD1, SD_C["burc"], sd_del[k],
                         3, 5.5, "Naylon", "M3x8 naylon burc", KAT_ON,
                         "Delikli pertinaks 70 x 50: 16 AWG klemens, 2200 uF, 6x 3 pin cikis (tahmini zarf)", L.PERF["kutle_g"] + 15.0,
                         "pcb_m", (c[0] * 0.6, 120, 80), vida_ust=6, vida_alt=8, not_=SD_C["not_"])
PCA_I = kart_burclu("PCA9685 servo surucu", "Elektronik", pca_local(), PCA_C[0], PCA_C[1], YD1, T["pca"]["burc"], pca_del, 2.5, 5.0, "Pirinc",
                    "M2,5x8 pirinc burc", KAT_ON, "PCA9685 16 kanal (Adafruit 815 delik duzeni)", L.PCA["kutle_g"], "pcb_m",
                    (80, 120, 60), vida_ust=5, vida_alt=8)
BNO_I = kart_burclu("BNO055 IMU", "Elektronik", bno_local(), BNO_C[0], BNO_C[1], YD1, T["bno"]["burc"], bno_del, 2.5, 5.0, "Pirinc",
                    "M2,5x8 pirinc burc", KAT_ON, "BNO055 9 eksen (Adafruit 2472 delik duzeni; eldeki muadil olculecek)", L.BNO["kutle_g"],
                    "pcb_m", (0, 120, 60), vida_ust=5, vida_alt=8)
PERF_I = kart_burclu("ESP32 tasiyici kart (pertinaks)", "Elektronik", perf_local(), ESP_C[0], ESP_C[1], YD1, T["esp"]["burc"], perf_del, 3,
                     5.5, "Naylon", "M3x8 naylon burc", KAT_ON, "Delikli pertinaks 70 x 50 + 2x 15'li disi header (tahmini; BOM'da yok)",
                     L.PERF["kutle_g"], "pcb_y", (80, 120, 20), vida_ust=6, vida_alt=8)
y_esp = YD1 + T["esp"]["burc"] + L.PERF["t"] + 8.5
ESP_I = add("ESP32 DevKit 30 pin", "Elektronik", tasi(esp_local(), ESP_C[0], y_esp, ESP_C[1]), "Satin", "PCB", kod="ESP32-WROOM-32 DevKit 30 pin",
            renk="pcb_k", patlat=(80, 170, 20), kutle=L.ESP["kutle_g"], not_="disi header'a takili (pin 6 mm)")
bag("ESP32 - tasiyici header", "gecme", dict(govde=[PERF_I], kart=ESP_I), dict(d=0.64, kavrama=6.0), temas=[(ESP_I, PERF_I)],
    aciklama="ESP32 pinleri 15'li disi header'lara 6 mm gecer")
# K4: tabanda amfi yok (Pi ile kafaya gitti; 1,58 m'de ses yukseltici PAM8403 + USB ses karti, kafa sol duvarinda).
log("elektronik kati")

# ====================================================================== 7) SONARLAR + TUTUCULAR, ACIL STOP
SN = A.SONAR
ZF = T["sonar_on_z"]
ZB = A.L0 / 2                     # on ara rayin on yuzu (250)
YS = SN["y"]


def sonar_tutucu(s, kulak):
    sh = box(s - 26, s + 26, 96, 124, ZB, ZB + 3)
    sh = sh.cut(box(s - 19, s + 19, 103, 117, ZB - 1, ZB + 4))
    ust = box(s - 22, s + 22, 118.5, 124, ZB + 3, 257.6).cut(box(s - 23, s + 23, 118.4, 120.3, 254.3, 256.1))
    sh = sh.fuse(ust)
    for (a, b) in ((s - 22, s - 6.5), (s + 6.5, s + 22)):
        alt = box(a, b, 96, 101.5, ZB + 3, 257.6).cut(box(a - 1, b + 1, 99.7, 101.6, 254.3, 256.1))
        sh = sh.fuse(alt)
    for xe in kulak:
        x0 = min(xe - 5, s + (26 if xe > s else -26))
        x1 = max(xe + 5, s + (26 if xe > s else -26))
        sh = sh.fuse(box(x0, x1, 104, 125, ZB, ZB + 3))
    for xe in kulak:
        sh = sh.cut(Part.makeCylinder(A.CLEAR[6] / 2, 6, V(xe, A.RAY_YC, ZB - 1), V(0, 0, 1)))
    return sh.removeSplitter()


for s in SN["x"]:
    nm = "orta" if abs(s) < 1 else SX(s)
    kulak = (s - 31, s + 31) if abs(s) < 1 else ((s - 31,) if s > 0 else (s + 31,))
    isn_ = add("Sonar HC-SR04 (%s)" % nm, "Sensor", tasi(sonar_local(), s, YS, ZF - L.SONAR["t"]), "Satin", "PCB", kod="HC-SR04",
               renk="pcb_m", patlat=(s * 0.3, 0, 140), kutle=L.SONAR["kutle_g"], not_="transduserler etek deliklerinden (O17)")
    ad_t = "Sonar tutucu %s" % nm
    itu = add(ad_t, "Sensor", sonar_tutucu(s, kulak), "Baski", "PETG", kod="Sonar tutucu (PETG baski)", renk="petg",
              patlat=(s * 0.3, 0, 90), not_="PCB yandan raylara surulur; on ara rayin on kanalina M6")
    BASKI[ad_t] = dict(yukari=V(0, 0, 1), yon="arka yuzu (ray tarafi) tablada")
    for xe in kulak:
        pb = V(xe, A.RAY_YC, ZB + 3)
        iv = add("Civata M6x14 ISO 7380 (sonar %s x %+.0f)" % (nm, xe), "Sensor", vida7380(6, 14, pb, V(0, 0, -1)), "Baglanti", "Celik",
                 kod="M6x14 ISO 7380", renk="celik", patlat=(s * 0.3, 0, 130))
        ih = add("Cekic somun M6 (sonar %s x %+.0f)" % (nm, xe), "Sensor", hammer_nut((xe, A.RAY_YC, ZB - A.LIP), V(0, 0, 1), V(0, 1, 0), d=6),
                 "Baglanti", "Celik", kod="M6 cekic somun, kanal 10", renk="celik", patlat=(s * 0.3, 0, 40))
        uc = 14 - 3
        bag("Sonar tutucu %s - on ara ray (x %+.0f)" % (nm, xe), "kanal", dict(vida=iv, somun=ih, govde=[itu]),
            dict(d=6, uc=uc, somun_ust=A.LIP + 5.0, taban=A.KANAL_TABAN, kavrama=min(uc, A.LIP + 5.0) - A.LIP),
            temas=[(iv, itu)], eksen=(pb, V(0, 0, -1), [(iv, 3.0), (ih, 3.0)]),
            aciklama="bombe basli M6 (etek duvarina 3,2 mm), on ara rayin on kanalinda cekic somun")
    bag("Sonar - tutucu (%s)" % nm, "ray", dict(govde=[itu], kart=isn_), dict(d=1.6, kavrama=1.5), temas=[],
        aciklama="PCB ust ve alt kenari tutucunun raylarinda (arka dayama 0,1, on dudak 1,5 mm); transduserler etek deliginde")
ES = A.ACIL_STOP
ust, alt = acil_stop_local()
ESU = add("Acil stop mantari + bilezik", "Sensor", tasi(ust, ES["x"], A.Y_COV1, ES["z"]), "Satin", "Plastik", kod="Emas B200E60 acil stop",
          renk="kirmizi", patlat=(0, 120, -60), kutle=35.0, not_=T["acil_stop"])
ESA = add("Acil stop kontak govdesi (1NC)", "Sensor", tasi(alt, ES["x"], A.Y_COV1, ES["z"]), "Satin", "Plastik", kod="Emas B200E60 kontak blogu",
          renk="koyu", patlat=(0, 60, -60), kutle=50.0, not_="etek ust plakasinin O22,4 deliginde; bilezik plaka ustune oturur")
log("sensor")

# ====================================================================== 8) KABLO YOLU SEMASI (Referans: taramaya ve kutleye girmez)
ex, ez = ES["x"], ES["z"]
S3Y = A.S3   # 1,65 m: govde ici dikey hatlar omuz / kafa yuksekligine kadar (125 cm'de 955)
SKC = V(cx, YD1 + 36, cz)
# P10.7b2j (planlama/d158/F10v-gunluk.md § 1): yollar eski WAGO / role noktalari yerine bara tutucularinin saplamalarina (K64 a). Saplama
# numarasi = BT saplama_x sirasi (robota onden bakinca soldan saga), atama planlama/adim3/kablolar.json bara-pabuc yerlesimi.
# Bara ucu: saplama ekseninden 10 mm (pabuc dili yonunde), pabuc yigini yuksekliginde (y 194: tutucu ustu 189,5 + 4,5; tup alti tutucuya 2 mm).
# Bara ustu yatay hat y 197 (somun ustu 195,7; tup alti 194,5): tutucuyu yalniz iki saplamanin ortasindan (12,5 mm) asar. Panelden alt
# kata inis aku kablo yariklarinin ortasindan (z -30; yarik z -37...-23, aku govdesinin on yuzu z -38). U06 seridi (x 14...40, z -40...-30,
# y >= 205) ustte kalir: bu bolgedeki en yuksek tup ustu y 201,5.
Y_BU, Y_BH, BU_D, Z_YRK = YD1 + BT["h"] + 4.5, YD1 + BT["h"] + 7.5, 10.0, -30.0


def bara_uc(bara, no, yon=1):
    """Baranin no. saplamasinin (1'den) kablo ucu: +z (yon 1) ya da -z (yon -1) yaninda."""
    b = BT["baralar"][bara]
    return (b["saplama_x"][no - 1], Y_BU, b["z"] + yon * BU_D)


def bara_arasi(bara, no):
    """Baranin no. ve no+1. saplamasinin ortasi (x)."""
    return 0.5 * sum(BT["baralar"][bara]["saplama_x"][no - 1:no + 1])


def yarik_inis(x):
    """Panel ustunden aku kablo yarigindan alt kata (x yarigin icinde)."""
    return [(x, Y_BH - 1.0, -38.0), (x, 186.0, Z_YRK), (x, 168.0, Z_YRK)]


X_Y12 = bara_arasi("yildiz", 1)                                   # -37,5: yildiz 1-2 arasi
# anahtarli 1 (+) -> yildiz 1 (-) -> sol yarik: G12 / G14 / G15 ayni saplama cifti (yol 3, 5, 7 ortak bas)
BAS_A1 = [bara_uc("anahtarli", 1), (X_Y12, Y_BH, -80.0), (X_Y12, Y_BH, -42.0), bara_uc("yildiz", 1)]
YOL += [
    ("12 V ana hat: aku + -> XT60 -> ana sigorta 30 A -> ana anahtar -> sigorta kutusu", "kirmizi",
     # P10.8d: (88; -60)'tan sigorta yuvasina capraz bolum dagitim karti C'nin (x 94...130, z -92...-62) yerinden geciyordu -> x 88'den
     # yuvanin +z ucuna (z -100) iner, oradan yuvaya
     [(-65.5, 133, -29), (-60, 160, Z_YRK), (-57, 168, Z_YRK), (-57, 186, Z_YRK), (-50, 199, -36), (72, 199, -36), (88, 199, -60),
      (88, 199, az_ + 30), (ax_, 192, az_ + 30), (ax_, 192, az_ - 30), (60, 200, -165), (-80, 205, -165),
      (aax, 220, aaz + 25), (aax, 214, aaz - 10), (-20, 196, -215), (cx - 30, YD1 + 36, cz)]),
    ("Toprak: aku - -> yildiz barasi 3. saplama (guc paneli) -> tum donusturuculer", "siyah",
     [(65.5, 133, -29), (62, 160, Z_YRK), (62, 168, Z_YRK), (62, 186, Z_YRK), (10, Y_BU, -36), bara_uc("yildiz", 3)]),
    ("Motor 12 V: F1 20 A -> role K1 -> anahtarli bara 3. saplama (kopru) 1. saplama -> BTS7960 sol -> on sol motor", "turuncu",
     [(cx - 40, YD1 + 36, cz), (rx, YD1 + 46, rz), (-95, 200, -95), (5, Y_BH, -95), bara_uc("anahtarli", 3), bara_uc("anahtarli", 2)]
     + BAS_A1 + yarik_inis(-55.0) + [(-55, 150, 0), (-50, 145, 60), (-67.5, 145, 140), (-80, 120, 196), (-80, 87, 200), (-(100 + DX), 85, 185)]),
    # dal: yol 3'un anahtarli 2. saplama ucundan (rehber_kablo GEO_DAL)
    ("Motor 12 V sag kol + arka motorlar: anahtarli bara / yildiz 2. saplama -> BTS7960 sag (plaka altindan z 36 deliginden)", "turuncu",
     [bara_uc("anahtarli", 2), (bara_arasi("yildiz", 2), Y_BH, -80.0), (bara_arasi("yildiz", 2), Y_BH, -42.0), bara_uc("yildiz", 2),
      (-15, Y_BH, -38)] + yarik_inis(54.0) + [(52, 150, 20), (50, 145, 60), (67.5, 145, 140), (80, 120, 196), (80, 88, 200),
                                               (100 + DX, 85, 185), (80, 88, 200), (80, 120, 196), (87, 120, 140), (87, 112, 40), (80, 88, 36), (80, 85.5, -150),
                                               (100 + DX, 85, -185)]),
    ("Servo 6 V A (E1): anahtarli bara / yildiz 1. saplama -> 7,5 A hat sigortasi -> XL4016 A (0; 170) -> 16 AWG -> dagitim A (72; 205) -> uzatmalar: sag kol", "sari",
     BAS_A1 + yarik_inis(-45.0) + [(-30, 150, 40), (0, 130, 150), (0, 140, 170), (20, 150, 160), (30, 190, 165), (SD_C["A"][0], 200, SD_C["A"][1]),
      (40, 205, 180), (25, 230, 26), (25, 262, -26), (0, 400, -26), (0, S3Y - 55, -26), (60, S3Y, -26), (100, S3Y, -26)]),
    ("Servo uzatmalari kafaya: pan + tilt (hat C, XL4016 C guc panelinde; direk ustu, R62 halkasindan)", "sari", [(0, S3Y - 55, -26), (0, S3Y + 20, -30), (0, S3Y + 55, -10)]),
    ("Servo 6 V B (E1): anahtarli bara / yildiz 1. saplama -> 7,5 A hat sigortasi -> XL4016 B (-49; 75) -> 16 AWG -> dagitim B (-72; 205) -> sol kol", "sari",
     BAS_A1 + yarik_inis(-50.0) + [(-55, 150, 20), (T["xl"][0][0], 125, T["xl"][0][1]), (-36, 150, 130), (-38, 152, 150), (-30, 190, 165),
      (SD_C["B"][0], 200, SD_C["B"][1]), (-40, 205, 180), (-25, 230, 26), (-25, 262, -26), (-5, 400, -26), (-5, S3Y - 55, -26), (-60, S3Y, -26),
      (-100, S3Y, -26)]),
    ("Kafa 12 V (K4/E4): F3 5 A + yildiz 4. saplama -> 18 AWG cift -> direk on yuzu -> R62 -> kafada 5 V/5,5 A cevirici (Pi 5, LCD)", "kirmizi",
     [(cx - 20, YD1 + 36, cz), (-20, 219, -176), (-5, 199, -150), (bara_arasi("anahtarli", 2), Y_BH, -130), (bara_arasi("anahtarli", 2), Y_BH, -85),
      (bara_arasi("yildiz", 4), Y_BH, -80), (bara_arasi("yildiz", 4), Y_BH, -40), bara_uc("yildiz", 4), (-40, Y_BH, -38),
      (-40, 200, 20), (-24, 230, 26), (-24, 262, 26), (-24, S3Y - 55, 26), (-24, S3Y + 20, 30), (0, S3Y + 55, 20)]),
    # 1,65 m (Y2a): gogus Nextion ekrani kaldirildi (Ahmet, 25 Ekim 2026) -> cevre 5 V hatti govdeye cikmaz, ESP32'de biter
    # Rehber yalniz noktalar[0..12]'yi (F4 -> yildiz 4 -> sag yarik -> XL4016 cevre) cizer; [13..] eski XL4016 -> ESP32 hatti (rehber_kablo CAD_KIRP 9)
    ("Cevre 5 V: F4 5 A + yildiz 4. saplama -> XL4016 cevre -> ESP32 / sensorler / PCA ve BNO 3V3 (ESP32 regulatorunden)", "mavi",
     [(cx, YD1 + 36, cz), (0, 219, -176), (20, 199, -150), (bara_arasi("anahtarli", 3), Y_BH, -130), (bara_arasi("anahtarli", 3), Y_BH, -85),
      bara_uc("yildiz", 4, -1), (bara_arasi("yildiz", 4), Y_BH, -66), (bara_arasi("yildiz", 4), Y_BH, -40)] + yarik_inis(46.0)
     + [(55, 150, 20), (T["xl"][1][0], 125, T["xl"][1][1]), (40, 150, 150), (40, 185, 160), (ESP_C[0], 200, ESP_C[1])]),
    ("Acil stop (E3): F5 -> mantar (NC) -> role bobini -> MOSFET (arayuz karti, ESP32 'devreye al') ; PC817 mantar sonrasi gerilimi okur", "yesil",
     # P10.8d: roleden sonra acil stop dugum kartina (klemens zarfinin icinde, y 197); on sarj kartinin ustunden y 203 (eski 200: kartin
     # zarfina 0,1 mm giriyordu)
     [(cx + 30, YD1 + 36, cz), (ex, 205, ez), (ex, 214, ez), (ex - 10, 205, ez + 20), (rx, YD1 + 46, rz), (ESD["merkez"][0], 197, ESD["merkez"][1]),
      (-110, 203, -60), (-100, 203, 40), (AK_C[0], 195, AK_C[1])]),
    # P10.8d: Q01 / Q02 semasi gibi: sonar pin blogu (PCB ust kenarinin ustu, TAHMIN) -> on ara rayin ustu -> kat alti y 155 -> on kat
    # kesigi (x -28, z 162,5; BTS7960 sol kutusuna > 10 mm: rehber_kablo GEO_ESIK, B01 bu yola ulasmaz) -> kat ustu y 184 -> arayuz karti
    # -> ESP32 (tasiyicinin kose vidalarindan uzak, z 85). Eski yol alt plakayi, ara rayi ve kati kesik disinda deliyordu.
    ("Sinyal: sonar x3 -> arayuz karti bolucu (4,7k/10k) -> ESP32 (on ara ray ustunden)", "mor",
     [(-79.41, 127, 255), (-79.41, 140, 255), (-79.41, 140, 235), (-28, 155, 200), (-28, 155, 162.5), (-28, 184, 162.5),
      (AK_C[0], 195, AK_C[1] + 15), (0, 195, 90), (ESP_C[0], 195, 85)]),
    # P10.8d: noktalar[1] on kat kesiginin icinden (katin orta duzleminde x -25,0, z 160,7; PCA9685 kosesine >= 1 mm); rehber yalniz noktalar[0..2]'yi cizer
    # (rehber_kablo CAD_KIRP 12: son 2, en buyuk y 190 degismedi). [2..] eski ESP32 -> kafa USB bolumu, degismedi.
    ("Sinyal: enkoder + BTS PWM/EN/IS -> ESP32; ESP32 -> kafa USB (VBUS hattinda seri 1N5819)", "mor",
     [(-67.5, 140, 140), (-10, 190, 168), (ESP_C[0], 190, ESP_C[1]), (40, 205, 30), (20, 230, 26), (20, 262, 26), (20, S3Y - 55, 26), (20, S3Y + 20, 30),
      (0, S3Y + 55, 20)]),
]


def tup(pts, r=2.5):
    pts = [V(*p) for p in pts]
    parca = [Part.makeSphere(r, p) for p in pts]
    for a, b in zip(pts[:-1], pts[1:]):
        if (b - a).Length > 1e-6:
            parca.append(Part.makeCylinder(r, (b - a).Length, a, (b - a).normalize()))
    s = parca[0].fuse(parca[1:])
    return s.removeSplitter()


for i, (devre, renk, pts) in enumerate(YOL):
    add("Kablo yolu %d: %s" % (i + 1, devre), "Referans", tup(pts), "Referans", "-", kod="(gosterim)", renk="k_" + renk,
        patlat=(0, 0, 0), kutle=0.0)
log("kablo yolu")

# ====================================================================== 9) kutle ve merkez
for p in P:
    p["shape"] = pisir(p["shape"])
    sh = p["shape"]
    p["hacim"] = sh.Volume
    p["kati"] = len(sh.Solids)
    p["merkez"] = sh.Solids[0].CenterOfMass if p["kati"] == 1 else sh.BoundBox.Center
    p["bb"] = sh.BoundBox
    if p["kutle_sabit"] is not None:
        p["kutle"] = p["kutle_sabit"]
    elif p["tur"] == "Baski":
        p["kutle"] = p["hacim"] / 1000.0 * RHO["PETG"] * DOLULUK
    else:
        p["kutle"] = p["hacim"] / 1000.0 * RHO[p["malzeme"]]
KABLO_PAY = dict(kutle_g=400.0, merkez=(0.0, 150.0, -60.0),
                 not_="kablo payi (tahmini): 12 AWG ~4 m, 18 AWG ~10 m, servo uzatma ~8 m, Dupont, XT60, WAGO; parca listesine girmez")
log("parca", len(P), "toplam %.0f g" % sum(p["kutle"] for p in P))
