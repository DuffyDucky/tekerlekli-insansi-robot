# -*- coding: utf-8 -*-
"""Lale kablolama rehberi üreticisi.

Kullanım (depo kökünden ya da kablaj klasöründen):  python kablaj/uret.py

Okur  : planlama/adim3/kablolar.json (salt okunur), kablaj/kaynak/*.json, kablaj/sablon/*
Yazar : kablaj/veri/model.json, kablaj/index.html
Yalnız Python standart kütüphanesi. Doğrulama hatası olursa açık mesajla durur (çıkış kodu 1).
Modelin alanları: kablaj/MODEL.md.
"""
import datetime
import glob
import hashlib
import heapq
import json
import os
import re
import sys
from collections import Counter, OrderedDict, defaultdict

KOK = os.path.dirname(os.path.abspath(__file__))           # .../Robot/kablaj
ROBOT = os.path.dirname(KOK)                                # .../Robot
KABLOLAR_YOL = os.path.join(ROBOT, "planlama", "adim3", "kablolar.json")
KLEMENS_PIN = re.compile(r"^(?:IN|OUT)\s?[+−-]$")   # klemens düğüm adı (IN+ / OUT−); 22-yuz.js klemensPin ile aynı ölçüt
KAYNAK = os.path.join(KOK, "kaynak")
SABLON = os.path.join(KOK, "sablon")
VERI = os.path.join(KOK, "veri")

BEKLENEN_KABLO = 74     # şartname §10; kablolar.json değişirse burası bilinçli güncellenir
BEKLENEN_DAMAR = 175
MODEL_SURUMU = 1

SINIFLAR = ("kayit", "arastirma", "oneri", "bilinmiyor")
SINIF_TARIF = OrderedDict([
    ("kayit", "kablolar.json ya da proje belgesi; düz gösterilir"),
    ("arastirma", "veri sayfası / satıcı sayfası; 'yaygın düzen: kart üstündeki yazıdan teyit et' damgası"),
    ("oneri", "bu rehberin önerisi (sinyal teli rengi, etiket metni, tolerans, aşama yerleşimi); 'öneri' işareti"),
    ("bilinmiyor", "hiçbir kaynakta yok; sarı 'kayıtta yok' kutusu ve yazma boşluğu"),
])
GUVEN_DAMGA = {
    "veri-sayfasi": "veri sayfasından",
    "yaygin-duzen": "yaygın düzen: klon kartlarda sıra değişebilir, kart üstündeki yazıya göre bağla",
    "elde-yapilan": "Bu kart elde yapılır; yerleşim kayıtta yok. Uçları bu adlarla etiketle.",
    "bilinmiyor": "sıra bilinmiyor: kart üstündeki yazıya göre",
}
TEL_HEX = {
    "kırmızı": "#d0312d", "siyah": "#1b1b1b", "sarı": "#f2c200", "mavi": "#1f6fd1",
    "beyaz": "#f2f2f2", "yeşil": "#2e9e4f", "koyu": "#5d4037", "açık": "#f39c12",
    "bilinmiyor": "#9e9e9e",
}
PABUC = {12: ("sarı", "RV5.5-5"), 16: ("mavi", "RV2-5"), 18: ("kırmızı", "RV1.25-5")}
# U10 (3. tur): görünen metin alan adı taşımaz; alan adlı eski metin kaynak notu olarak PABUC_KAYNAK_HAM'da kalır.
PABUC_KAYNAK = ("Pabuç rengi, pabucun sıkıldığı iletkenin AWG'sine göre seçilir: sarı 12–10 AWG, mavi 16–14 AWG, kırmızı 22–18 AWG "
                "(yaygın renk kodu; kablo kartlarındaki uç ve koruyucu metinleri bu eşlemeyi kullanır). "
                "Pabuç türü kaydındaki mm² aralıkları (kırmızı 0,5–1,5, mavi 1,5–2,5, sarı 4–6) "
                "bununla tam örtüşmez: 12 AWG = 3,31 mm² sarının aralığının altında kalır, 16 AWG = 1,31 mm² kırmızının "
                "aralığına düşer. Renk kartın uç metninde yazılıysa 'kayıt', yalnız kesitten türetildiyse 'öneri' damgası taşır.")
PABUC_KAYNAK_HAM = "kablolar.json sonlandirma + koruyucular[].yer; klemens_turleri.bara-pabuc.iletken_not"
# U1 (3. tur): akü ile XT60'ın akü tarafı arasındaki kablo (G01) için enerji kesme tarifi (öneri).
AKU_TARAFI_CANLI = ("Akünün pabuçları takılıyken bu kablo ve XT60'ın akü tarafındaki iki kontak HER ZAMAN akü gerilimindedir. "
                    "XT60'ı ayırmak ya da ana anahtarı OFF yapmak bu kabloyu kesmez. Üstünde çalışmak için önce − pabucunu, "
                    "sonra + pabucunu sök; sökülen pabucu ve akü kutbunu bantla.")
AKU_TARAFI_KES = "önce − pabucunu, sonra + pabucunu aküden sök; sökülen pabucu ve akü kutbunu bantla"
YUZ_TUR_UYUMU = {   # kablolar.json uç türü → yuzler.json 'tur' değerlerinden uyumlu olanlar
    "bara-pabuc": {"saplama"},
    "pabuc": {"saplama"},
    "klemens-508": {"vidalı klemens"},
    "bts-guc": {"vidalı klemens"},
    "modul-vidali": {"vidalı klemens"},
    "sigorta-kutusu": {"vidalı klemens"},
    "lehim": {"lehim pedi", "kuyruk", "konnektör", "pin başlığı"},
    "konnektor": {"konnektör", "pin başlığı", "kuyruk"},
    "wago-2273": {"vidalı klemens"},
}
SIGORTA_F2 = {"yuva": "F2", "akim_a": 15, "ad": "F2 15 A standart (yedek)", "bos": True,
              "besledigi": "yedek, kablo yok", "kaynak": "planlama/adim3/elektrik.md:366", "sinif": "kayit"}
KRITIK_KURAL_SIRASI = [0, 1, 2, 3, 5, 13, 15]   # genel_kurallar içinden büyük gösterilecek 7 (öneri; 5 = kural 6, 10 A soketi, R8)
AD_KALIPLARI = [
    (r"Ahmet\s*\+\s*Efe", "proje sorumlusu ve yazılım sorumlusu"),
    (r"Ahmet\s*/\s*Efe", "proje sorumlusu / yazılım sorumlusu"),
    (r"Ahmet['’]e\b", "proje sorumlusuna"), (r"Ahmet['’]in\b", "proje sorumlusunun"),
    (r"Ahmet['’]i\b", "proje sorumlusunu"), (r"Ahmet['’]ten\b", "proje sorumlusundan"),
    (r"Ahmet['’]le\b", "proje sorumlusuyla"), (r"\bAhmet\b", "proje sorumlusu"),
    (r"Efe['’]ye\b", "yazılım sorumlusuna"), (r"Efe['’]nin\b", "yazılım sorumlusunun"),
    (r"Efe['’]yi\b", "yazılım sorumlusunu"), (r"Efe['’]den\b", "yazılım sorumlusundan"),
    (r"\bEfe\b", "yazılım sorumlusu"),
    # rol adı (K2): "orkestratör" kablocuya "proje sorumlusu" diye görünür
    (r"[Oo]rkestratöre\b", "proje sorumlusuna"), (r"[Oo]rkestratörün\b", "proje sorumlusunun"),
    (r"[Oo]rkestratörü\b", "proje sorumlusunu"), (r"[Oo]rkestratörden\b", "proje sorumlusundan"),
    (r"[Oo]rkestratörle\b", "proje sorumlusuyla"), (r"[Oo]rkestratör\b", "proje sorumlusu"),
]
AD_DENETIM = re.compile(r"\b(Ahmet|Efe|Duf" r"fy)\b")


# ====================================================================== yardımcılar
class Rapor:
    def __init__(self):
        self.hatalar = []
        self.uyarilar = []

    def hata(self, m):
        self.hatalar.append(m)

    def uyari(self, m):
        self.uyarilar.append(m)

    def dur_gerekirse(self, asama):
        if self.hatalar:
            print("\nÜRETİM DURDU (%s): %d doğrulama hatası" % (asama, len(self.hatalar)), file=sys.stderr)
            for h in self.hatalar:
                print("  HATA: " + h, file=sys.stderr)
            sys.exit(1)


R = Rapor()


def oku_json(yol, zorunlu=True):
    if not os.path.exists(yol):
        if zorunlu:
            print("HATA: dosya yok: " + yol, file=sys.stderr)
            sys.exit(1)
        return None
    with open(yol, encoding="utf-8") as fh:
        try:
            return json.load(fh)
        except json.JSONDecodeError as e:
            print("HATA: JSON okunamadı: %s (%s)" % (yol, e), file=sys.stderr)
            sys.exit(1)


def ozet8(yol):
    with open(yol, "rb") as fh:
        return hashlib.sha256(fh.read()).hexdigest()[:8]


def sayi(x):
    if x is None:
        return None
    if isinstance(x, float) and x.is_integer():
        x = int(x)
    return str(x).replace(".", ",")


def ad_temizle(s):
    if not isinstance(s, str):
        return s
    for kalip, yerine in AD_KALIPLARI:
        def rep(m, y=yerine, metin=s):
            onceki = metin[:m.start()].rstrip()
            if not onceki or onceki[-1] in ".!?":
                return y[0].upper() + y[1:]
            return y
        s = re.sub(kalip, rep, s)
    return s


def derin(o, f):
    if isinstance(o, dict):
        return {k: derin(v, f) for k, v in o.items()}
    if isinstance(o, list):
        return [derin(v, f) for v in o]
    return f(o)


def parantezsiz(s):
    return re.sub(r"\s*\([^)]*\)", "", s or "").strip()


def isim_puani(dugum_parca, uc_parca):
    a, b = parantezsiz(dugum_parca).lower(), parantezsiz(uc_parca).lower()
    if not a or not b:
        return 0.0
    if a == b or a.startswith(b) or b.startswith(a):
        return 1.0
    ta = set(re.findall(r"[\wçğıöşü+\-]{3,}", a))
    tb = set(re.findall(r"[\wçğıöşü+\-]{3,}", b))
    if not ta or not tb:
        return 0.0
    return len(ta & tb) / len(ta | tb)


def sinifli(deger, sinif, **ek):
    d = {"deger": deger, "sinif": sinif}
    d.update(ek)
    return d


def bara_kopruleri(kt):
    """klemens_turleri.bara-pabuc.kopruler içinden yalnız bara kayıtları (yerlesim taşıyanlar)."""
    k = kt["bara-pabuc"].get("kopruler", {})
    return OrderedDict((a, v) for a, v in k.items() if isinstance(v, dict) and "yerlesim" in v)


def kisaltma_bara(parca, saplama):
    if parca == "Yıldız barası":
        return "Y%d" % saplama
    if parca == "Anahtarlı bara":
        return "A%d" % saplama
    return "S%d" % saplama


# ====================================================================== okuma
def oku_hepsi():
    kab = oku_json(KABLOLAR_YOL)
    yuzler = oku_json(os.path.join(KAYNAK, "yuzler.json"))
    sira = oku_json(os.path.join(KAYNAK, "sira.json"))
    ek = oku_json(os.path.join(KAYNAK, "ek.json"))
    konum_yol = os.path.join(KAYNAK, "konum.json")
    konum = oku_json(konum_yol, zorunlu=False)
    if konum is None:
        R.uyari("kaynak/konum.json yok: model.konum boş, her parça 'konum kayıtta yok' diye işaretlendi")
    kaynak_ozet = OrderedDict()
    kaynak_ozet["planlama/adim3/kablolar.json"] = ozet8(KABLOLAR_YOL)
    for ad in ("yuzler.json", "sira.json", "ek.json", "konum.json", "kart-ek.json", "tahta.json"):
        y = os.path.join(KAYNAK, ad)
        if os.path.exists(y):
            kaynak_ozet["kablaj/kaynak/" + ad] = ozet8(y)
    tdiz = os.path.join(KAYNAK, "tahta")   # kablo tahtası bölge dosyaları: her dosyanın özeti ayrı
    if os.path.isdir(tdiz):
        for ad in sorted(os.listdir(tdiz)):
            if os.path.isfile(os.path.join(tdiz, ad)):
                kaynak_ozet["kablaj/kaynak/tahta/" + ad] = ozet8(os.path.join(tdiz, ad))
    return kab, yuzler, sira, ek, konum, kaynak_ozet


def konum_parca_haritasi(konum):
    """konum.json içinden parça → kayıt. Desteklenen biçimler: {"parcalar": {ad: {...}}}
    ya da {"parcalar": [{"parca": ad, ...}]}."""
    if not konum:
        return {}
    p = konum.get("parcalar") if isinstance(konum, dict) else None
    if isinstance(p, dict):
        return dict(p)
    if isinstance(p, list):
        out = {}
        for x in p:
            if isinstance(x, dict):
                ad = x.get("parca") or x.get("ad")
                if ad:
                    out[ad] = x
        return out
    R.uyari("konum.json'da 'parcalar' sözlüğü / listesi bulunamadı; parça kapsaması sınanamadı")
    return {}


# ====================================================================== doğrulama (şartname §10)
def dogrula(kab, yuzler, sira, ek):
    K = kab["kablolar"]
    D = kab["dugumler"]
    if len(K) != BEKLENEN_KABLO:
        R.hata("kablo sayısı %d, beklenen %d" % (len(K), BEKLENEN_KABLO))
    nd = sum(len(c["damarlar"]) for c in K)
    if nd != BEKLENEN_DAMAR:
        R.hata("damar sayısı %d, beklenen %d" % (nd, BEKLENEN_DAMAR))
    kimlikler = [c["kimlik"] for c in K]
    for k, n in Counter(kimlikler).items():
        if n > 1:
            R.hata("kablo kimliği birden çok: %s" % k)
    kt = kab["klemens_turleri"]
    ut = sira.get("uc_turleri", {})
    for c in K:
        for i, dm in enumerate(c["damarlar"]):
            for y in ("a", "b"):
                if dm[y] not in D:
                    R.hata("%s.%d ucu %s dugumler'de yok: %s" % (c["kimlik"], i + 1, y, dm[y]))
                t = dm.get("uc_turu", {}).get(y)
                if t not in kt:
                    R.hata("%s.%d %s ucu türü klemens_turleri'nde yok: %r" % (c["kimlik"], i + 1, y, t))
                elif t not in ut:
                    R.hata("uç türü %s kaynak/sira.json uc_turleri'nde yok" % t)
            if dm.get("ara_koruyucu") and dm["ara_koruyucu"] not in kab["koruyucular"]:
                R.hata("%s.%d ara_koruyucu koruyucular'da yok: %s" % (c["kimlik"], i + 1, dm["ara_koruyucu"]))
        if c.get("koruma") and c["koruma"] not in kab["koruyucular"]:
            R.hata("%s koruma koruyucular'da yok: %s" % (c["kimlik"], c["koruma"]))
        if c["renk"]["sinif"] not in kab["renk_kurali"]["siniflar"]:
            R.hata("%s renk sınıfı renk_kurali'nda yok: %s" % (c["kimlik"], c["renk"]["sinif"]))
        if c["malzeme"] not in kab["malzeme_turleri"]:
            R.hata("%s malzeme türü yok: %s" % (c["kimlik"], c["malzeme"]))

    # parçalar ↔ yuzler birebir
    parcalar = []
    for d in D.values():
        if d["parca"] not in parcalar:
            parcalar.append(d["parca"])
    yuz_adlar = [p["parca"] for p in yuzler["parcalar"]]
    for k, n in Counter(yuz_adlar).items():
        if n > 1:
            R.hata("yuzler.json'da parça iki kez: %s" % k)
    for p in parcalar:
        if p not in yuz_adlar:
            R.hata("parça yuzler.json'da yok: %s" % p)
    for p in yuz_adlar:
        if p not in parcalar:
            R.hata("yuzler.json parçası dugumler'de yok (adlar birebir olmalı): %s" % p)
    yuz_dugum = defaultdict(int)
    for p in yuzler["parcalar"]:
        if p.get("sinif") not in SINIFLAR:
            R.hata("yuzler.json %s: sinif geçersiz: %r" % (p["parca"], p.get("sinif")))
        for u in p.get("uclar", []):
            if u["dugum"] not in D:
                R.hata("yuzler.json %s: uç düğümü dugumler'de yok: %s" % (p["parca"], u["dugum"]))
            elif D[u["dugum"]]["parca"] != p["parca"]:
                R.hata("yuzler.json %s: uç düğümü başka parçanın: %s" % (p["parca"], u["dugum"]))
            yuz_dugum[u["dugum"]] += 1
    for dg in D:
        if yuz_dugum[dg] == 0:
            R.hata("düğümün yuzler.json'da karşılık gelen ucu yok: %s" % dg)

    # aşamalar
    gorulen = Counter()
    for a in sira["asamalar"]:
        for k in a["kablolar"]:
            gorulen[k] += 1
            if k not in kimlikler:
                R.hata("aşama %s: kablolar.json'da olmayan kablo: %s" % (a["no"], k))
    for k in kimlikler:
        if gorulen[k] != 1:
            R.hata("kablo %s %d aşamada (tam bir aşamada olmalı)" % (k, gorulen[k]))
    nolar = [a["no"] for a in sira["asamalar"]]
    if nolar != sorted(nolar) or len(set(nolar)) != len(nolar):
        R.hata("aşama numaraları sıralı ve tekil değil: %s" % nolar)

    # bara yerleşimi
    bp = bara_kopruleri(kt)
    for bara, kop in bp.items():
        if bara not in D:
            R.hata("bara düğümü dugumler'de yok: %s" % bara)
        for sap, liste in kop["yerlesim"].items():
            for ref in liste:
                kid, _, dad = ref.partition("/")
                c = next((x for x in K if x["kimlik"] == kid), None)
                if not c or not any(dm["ad"] == dad and bara in (dm["a"], dm["b"]) for dm in c["damarlar"]):
                    R.hata("bara %s saplama %s: '%s' bir damara karşılık gelmiyor" % (bara, sap, ref))

    # ek.json
    for t in ek.get("teyitler", []):
        if t["kablo"] not in kimlikler:
            R.hata("ek.json teyit: bilinmeyen kablo %s" % t["kablo"])
    R.dur_gerekirse("girdi doğrulaması")
    return parcalar


# ====================================================================== dizinler
class Dizin:
    def __init__(self, kab, yuzler, sira, ek, konum):
        self.kab, self.yuzler, self.sira, self.ek = kab, yuzler, sira, ek
        self.D = kab["dugumler"]
        self.aglar = kab["aglar"]
        self.kor = kab["koruyucular"]
        self.kt = kab["klemens_turleri"]
        self.ut = sira["uc_turleri"]
        self.kablo = OrderedDict((c["kimlik"], c) for c in kab["kablolar"])
        self.yuz = OrderedDict((p["parca"], p) for p in yuzler["parcalar"])
        self.ara_eleman = {p.get("koruyucu", p["parca"]): p for p in yuzler.get("ara_elemanlar", [])}
        self.yuz_uc = defaultdict(list)     # dugum → [(parca, uc_no, uc)]
        for p in yuzler["parcalar"]:
            for i, u in enumerate(p.get("uclar", [])):
                self.yuz_uc[u["dugum"]].append((p["parca"], i, u))
        # bara yerleşimi: (bara dugum, kablo, damar adı) → (saplama, yığın sırası)
        self.bara = {}
        self.bara_yigin = {}
        for bara, kop in bara_kopruleri(self.kt).items():
            sap_say = len(kop["yerlesim"])
            self.bara_yigin[bara] = kop
            for sap, liste in kop["yerlesim"].items():
                for j, ref in enumerate(liste):
                    kid, _, dad = ref.partition("/")
                    self.bara[(bara, kid, dad)] = (int(sap), j + 1, len(liste), sap_say)
        # aşama sırası
        self.asama_of = {}
        self.is_sirasi = []
        for a in sira["asamalar"]:
            for k in a["kablolar"]:
                self.asama_of[k] = a
                self.is_sirasi.append(k)
        # ek.json
        self.ek_teyit = defaultdict(list)
        for t in ek.get("teyitler", []):
            self.ek_teyit[t["kablo"]].append(t)
        self.ek_renk = {}
        for x in ek.get("damar_renk_onerisi", {}).get("damarlar", []):
            self.ek_renk[(x["kablo"], x["damar"], x["a"], x["b"])] = x
        self.ek_hazir = {}
        for h in ek.get("hazir_kablolar", []):
            for k in genislet_kimlik(h["kablo"], list(self.kablo)):
                self.ek_hazir[k] = h
        self.ortak = set(kab.get("ortak_noktalar", []))
        self.konum = konum_parca_haritasi(konum)


def genislet_kimlik(metin, tum):
    """'S01–S10' gibi aralıkları kimlik listesine açar."""
    m = re.match(r"^([A-Z]+)(\d+)\s*[–-]\s*([A-Z]+)(\d+)$", metin.strip())
    if not m:
        return [metin.strip()]
    on, b, on2, s = m.group(1), int(m.group(2)), m.group(3), int(m.group(4))
    w = len(m.group(2))
    out = ["%s%0*d" % (on, w, i) for i in range(b, s + 1)]
    return [x for x in out if x in tum]


# ====================================================================== kablo / damar
def kesit_bilgisi(c):
    k = c.get("kesit")
    if k and k.get("awg"):
        return {"awg": k["awg"], "mm2": k["mm2"], "metin": "%s AWG · %s mm²" % (k["awg"], sayi(k["mm2"])),
                "kalinlik": {12: 4, 16: 3, 18: 2, 20: 1, 22: 1}.get(k["awg"], 1),
                "not": c.get("kesit_not"), "istisna": c.get("kesit_istisna"), "sinif": "kayit"}
    return {"awg": None, "mm2": None, "metin": "kesit kayıtta yok", "kalinlik": 1,
            "not": c.get("kesit_not"), "istisna": c.get("kesit_istisna"), "sinif": "bilinmiyor"}


def koruma_bilgisi(X, kimlik):
    if not kimlik:
        return {"kimlik": None, "ad": "kayıtta koruyan eleman yok", "tur": None, "akim_a": None,
                "akim_metin": None, "sinif": "bilinmiyor"}
    k = X.kor[kimlik]
    a = k.get("akim_a")
    if a is None:
        am = "akım sınırı kayıtta yok"
    elif a < 0.01:
        am = "%s mA" % sayi(round(a * 1000, 3))
    else:
        am = "%s A" % sayi(a)
    return {"kimlik": kimlik, "ad": k.get("ad"), "tur": k.get("tur"), "akim_a": a, "akim_metin": am,
            "yer": k.get("yer"), "kaynak": k.get("kaynak"), "sinif": "kayit"}


def boy_bilgisi(c):
    b = c.get("boy")
    if b:
        for alan, etiket in (("onerilen_mm", "CAD yolundan önerilen boy"),
                             ("gereken_mm", "CAD analizinden gereken boy"),
                             ("liste_mm", "hazır kablonun liste boyu"),
                             ("yol_mm", "CAD yol uzunluğu (pay eklenmemiş)")):
            if b.get(alan):
                mm = b[alan]
                return {"tur": "cad", "mm": mm, "alan": alan, "etiket": etiket, "tahmin": False,
                        "kes_metni": "%d mm (CAD; yine de yerinde dene)" % mm,
                        "not": b.get("not"), "kaynak": b.get("kaynak"), "ham": b, "sinif": "kayit"}
    t = c.get("boy_tahmin")
    if t and t.get("mm"):
        return {"tur": "tahmin", "mm": t["mm"], "alan": "boy_tahmin.mm", "etiket": t.get("etiket"),
                "tahmin": True,
                "kes_metni": "tahmin ≈ %d mm: önce yerinde iple ölç, ölçülen: ____ mm" % t["mm"],
                "not": c.get("boy_not"), "yontem": t.get("yontem"), "kaynak": t.get("kaynak"),
                "ham": t, "sinif": "kayit"}
    return {"tur": "yok", "mm": None, "alan": None, "etiket": "boy kayıtta yok", "tahmin": True,
            "kes_metni": "boy kayıtta yok: yerinde ölç, ölçülen: ____ mm", "not": c.get("boy_not"),
            "ham": None, "sinif": "bilinmiyor"}


def damar_agi(X, dm):
    ga, gb = X.D[dm["a"]]["ag"], X.D[dm["b"]]["ag"]
    if dm.get("ara_uc") in ("a", "b"):
        ag = gb if dm["ara_uc"] == "a" else ga
        return ag, None
    if ga == gb:
        return ga, None
    if ga is None or gb is None:
        return ga or gb, None
    return ga, "iki ucun ağı farklı: %s / %s" % (ga, gb)


def ag_bilgisi(X, ag):
    if not ag:
        return None
    a = X.aglar.get(ag, {})
    return {"kimlik": ag, "ad": a.get("ad"), "gerilim": a.get("gerilim"), "kutup": a.get("kutup"),
            "sinif": "kayit"}


def renk_kelimesi(metin):
    if not metin:
        return None
    for r in ("kırmızı", "siyah", "beyaz", "sarı", "yeşil", "mavi", "kahverengi", "turuncu"):
        if r in metin.lower():
            return r
    return None


def tel_rengi(X, c, dm, ag, yuz_uclar):
    malz = c["malzeme"]
    ham = c["renk"].get("iletken")
    if malz.startswith("silikon"):
        kutup = X.aglar.get(ag, {}).get("kutup") if ag else None
        if kutup == "+":
            return {"ad": "kırmızı", "hex": TEL_HEX["kırmızı"], "sinif": "kayit",
                    "dayanak": "renk_kurali: + kırmızı (ağ %s)" % ag, "ham": ham}
        if kutup == "−":
            return {"ad": "siyah", "hex": TEL_HEX["siyah"], "sinif": "kayit",
                    "dayanak": "renk_kurali: − / GND siyah (ağ %s)" % ag, "ham": ham}
        R.uyari("%s %s: silikon damarın kutbu belirlenemedi (ağ %s)" % (c["kimlik"], dm["ad"], ag))
        return {"ad": "bilinmiyor", "hex": TEL_HEX["bilinmiyor"], "sinif": "bilinmiyor",
                "dayanak": "ağ kutbu kayıtta yok", "ham": ham}
    if malz == "sinyal-22":
        e = X.ek_renk.get((c["kimlik"], dm["ad"], dm["a"], dm["b"]))
        if e:
            return {"ad": e["renk"], "hex": TEL_HEX.get(e["renk"], TEL_HEX["bilinmiyor"]), "sinif": "oneri",
                    "dayanak": "ek.json damar_renk_onerisi (22 AWG renkleri teslim alınan makaralara göre; etiket esastır)",
                    "ham": ham}
        R.uyari("%s %s: 22 AWG damarın renk önerisi ek.json'da yok" % (c["kimlik"], dm["ad"]))
        return {"ad": "bilinmiyor", "hex": TEL_HEX["bilinmiyor"], "sinif": "bilinmiyor",
                "dayanak": "ek.json'da öneri yok", "ham": ham}
    if malz == "servo-uzatma":
        ad = dm["ad"].lower()
        if "v+" in ad:
            r, t = "kırmızı", "kırmızı (üretici; teslimde bak)"
        elif "gnd" in ad:
            r, t = "koyu", "koyu renkli: kahverengi / siyah (üretici; teslimde bak)"
        else:   # üçüncü tur (U9): "açık" yalnız açık devre için; renk "açık renkli" yazılır
            r, t = "açık", "açık renkli: turuncu / sarı / beyaz (üretici; teslimde bak)"
        return {"ad": t, "hex": TEL_HEX[r], "sinif": "arastirma",
                "dayanak": "servo uzatmasının üretici renkleri (kablolar.json renk.iletken)", "ham": ham}
    if malz == "motor-kablosu":
        for parca, _, u in yuz_uclar:
            if parca.startswith("JGB37") and u.get("kart_yazisi"):
                r = renk_kelimesi(u["kart_yazisi"])
                if r:
                    return {"ad": r, "hex": TEL_HEX.get(r, TEL_HEX["bilinmiyor"]), "sinif": "arastirma",
                            "dayanak": "JGB37-520 veri sayfası (yuzler.json: %s)" % u["kart_yazisi"],
                            "ham": ham}
        return {"ad": "bilinmiyor", "hex": TEL_HEX["bilinmiyor"], "sinif": "bilinmiyor",
                "dayanak": "motor kablosunun damar rengi kayıtta yok", "ham": ham}
    return {"ad": "üretici rengi", "hex": TEL_HEX["bilinmiyor"], "sinif": "bilinmiyor",
            "dayanak": "hazır kablo: damar rengi kayıtta yok (gerekirse multimetreyle bul)", "ham": ham}


def yuz_uc_bul(X, dugum, kid, obur_dugum, saplama):
    """Damarın bu ucunun yuzler.json'daki fiziksel ucunu bulur → (seçilen, adaylar, yöntem)."""
    adaylar = X.yuz_uc.get(dugum, [])
    if not adaylar:
        return None, [], "yok"
    if len(adaylar) == 1:
        return adaylar[0], adaylar, "tek"
    kume = adaylar
    if saplama:
        s = [a for a in kume if a[2].get("sira") == saplama]
        if len(s) == 1:
            return s[0], adaylar, "saplama"
        if s:
            kume = s
    s = [a for a in kume if kid in (a[2].get("kablo") or [])]
    if len(s) == 1:
        return s[0], adaylar, "kablo-alani"
    if s:
        kume = s
    rx = re.compile(r"(?<![A-Z0-9])%s(?![0-9])" % re.escape(kid))
    s = [a for a in kume if rx.search(a[2].get("not") or "")]
    if len(s) == 1:
        return s[0], adaylar, "not-kimlik"
    if s:
        kume = s
    op = X.D[obur_dugum]["parca"]
    on = obur_dugum.split(" · ", 1)[1] if " · " in obur_dugum else ""
    for yontem, anahtar in (("not-parca", op), ("not-parca-kelime", op.split()[0] if op else ""),):
        if anahtar:
            s = [a for a in kume if anahtar in (a[2].get("not") or "")]
            if len(s) == 1:
                return s[0], adaylar, yontem
            if s:
                kume = s
    jetonlar = [t for t in re.findall(r"[\w+\-]+", on) if len(t) >= 2 and re.search(r"[A-Z0-9]", t)]
    for t in jetonlar:
        s = [a for a in kume if re.search(r"(?<!\w)%s(?!\w)" % re.escape(t), a[2].get("not") or "")]
        if len(s) == 1:
            return s[0], adaylar, "not-nokta"
    return None, kume, "belirsiz"


def pabuc_hesap(X, c, dm, yan):
    """Pabuç uçlu (pabuc / bara-pabuc) ucun pabuç rengi: (renk, tip, dayanak, ham)."""
    if dm.get("ara_uc") == yan and dm.get("ara_koruyucu"):
        yer = X.kor[dm["ara_koruyucu"]].get("yer") or ""
        r = re.search(r"(sarı|mavi|kırmızı) M5 halka pabuç", yer)
        if r:
            renk = r.group(1)
            tip = {"sarı": "RV5.5-5", "mavi": "RV2-5", "kırmızı": "RV1.25-5"}[renk]
            return renk, tip, "hat sigortası yuvasının 16 AWG kuyruğu (koruyucular.%s.yer)" % dm["ara_koruyucu"], yer
    kuy = (dm.get("uc_kuyrugu") or {}).get(yan)
    if kuy:
        if kuy.get("pabuc"):
            renk = kuy["pabuc"]
            tip = {"sarı": "RV5.5-5", "mavi": "RV2-5", "kırmızı": "RV1.25-5"}.get(renk)
            return renk, tip, "uc_kuyrugu.%s.pabuc (direnç bacağı pabuç kovanına)" % yan, kuy.get("ne")
        if kuy.get("awg") in PABUC:
            renk, tip = PABUC[kuy["awg"]]
            return renk, tip, "uc_kuyrugu.%s: %s AWG ara parça" % (yan, kuy["awg"]), kuy.get("ne")
    awg = (c.get("kesit") or {}).get("awg")
    if awg in PABUC:
        renk, tip = PABUC[awg]
        return renk, tip, "kablo kesiti %s AWG" % awg, None
    return None, None, "kesite göre pabuç rengi bulunamadı", None


def kablo_etiketi(kid, karsi):
    """karsi: [(parca, nokta, bara_kisaltma)] — bu ucun karşı tarafı."""
    parcalar = OrderedDict()
    for parca, nokta, kis in karsi:
        parcalar.setdefault(parca, [])
        n = kis or nokta
        if n and n not in parcalar[parca]:
            parcalar[parca].append(n)
    parcalar_metin = []
    for parca, noktalar in parcalar.items():
        if parca == "Anahtarlı bara":
            parcalar_metin.append("bara " + " / ".join(noktalar))
        elif parca == "Yıldız barası":
            parcalar_metin.append("yıldız " + " / ".join(noktalar))
        elif len(noktalar) <= 3:
            parcalar_metin.append("%s %s" % (parca, "/".join(noktalar)))
        else:
            parcalar_metin.append(parca)
    return "%s → %s" % (kid, " | ".join(parcalar_metin))


def kablolari_kur(X):
    kablolar = []
    uc_dizin = []      # parça sayfaları ve sayımlar için düz uç listesi
    celiski_uc = []
    pabuc_celiski = []
    belirsizler = []
    yon_belirsiz = []
    sira = X.is_sirasi
    for c in X.kab["kablolar"]:
        kid = c["kimlik"]
        A, B = c["uc_a"]["parca"], c["uc_b"]["parca"]
        asama = X.asama_of[kid]
        sn = sira.index(kid)
        kesit = kesit_bilgisi(c)
        renk_sinifi = X.kab["renk_kurali"]["siniflar"][c["renk"]["sinif"]]
        damarlar = []
        # damar etiketi zorunluluğu: ek.json damar_renk_onerisi (4) yalnız 22 AWG sinyal teli kablolarına
        # uygulanır (servo uzatması, motor kablosu, hazır kablo üretici rengindedir) → öbürlerinde zorunlu değil
        pabuc_renkleri = set()
        for i, dm in enumerate(c["damarlar"]):
            et = "%s.%d" % (kid, i + 1)
            pa, pb = X.D[dm["a"]]["parca"], X.D[dm["b"]]["parca"]
            normal = isim_puani(pa, A) + isim_puani(pb, B)
            ters = isim_puani(pa, B) + isim_puani(pb, A)
            if normal == ters:
                yon_belirsiz.append(et)
            taraf = {"a": "B", "b": "A"} if ters > normal else {"a": "A", "b": "B"}
            ag, ag_uyari = damar_agi(X, dm)
            if ag_uyari:
                R.uyari("%s: %s" % (et, ag_uyari))
            yuz_hepsi = X.yuz_uc.get(dm["a"], []) + X.yuz_uc.get(dm["b"], [])
            renk = tel_rengi(X, c, dm, ag, yuz_hepsi)
            rozet_d = []
            if renk["ad"] == "siyah" and ag != "GND":
                rozet_d.append({"kod": "siyah-gnd-degil", "metin": "siyah ama GND değil (%s)" % (
                    X.aglar.get(ag, {}).get("ad") or "ağ kayıtta yok"), "sinif": "kayit"})
            if c["malzeme"] == "motor-kablosu" and "−" in dm["ad"]:
                rozet_d.append({"kod": "motor-eksi-beyaz",
                                "metin": "motorun eksi teli BEYAZ; siyah tel enkoder toprağıdır",
                                "sinif": "arastirma"})
            uclar = {}
            for yan in ("a", "b"):
                dg = dm[yan]
                obur = dm["b" if yan == "a" else "a"]
                d = X.D[dg]
                parca = d["parca"]
                nokta = dg.split(" · ", 1)[1] if " · " in dg else dg
                bara = None
                saplama = None
                if dg in X.bara_yigin:
                    b = X.bara.get((dg, kid, dm["ad"]))
                    if not b:
                        R.hata("%s %s ucu baraya gidiyor ama yerleşimde saplaması yok" % (et, yan))
                    else:
                        saplama, yigin_sira, yigin_n, sap_say = b
                        kop = X.bara_yigin[dg]
                        kopru_ucu = 1 if saplama in (1, sap_say) else 2
                        bara = {"saplama": saplama, "kisaltma": kisaltma_bara(parca, saplama),
                                "yigin_sira": yigin_sira, "yigin_iletken": yigin_n,
                                "kopru_ucu": kopru_ucu, "pabuc_toplam": yigin_n + kopru_ucu,
                                "besleme_saplamasi": saplama == kop.get("besleme_saplamasi"),
                                "yigin": kop["yerlesim"][str(saplama)],
                                "aciklama": "yığında alttan %d. iletken (kalın pabuç altta); köprü uçları ayrı" % yigin_sira,
                                "sinif": "kayit"}
                secilen, adaylar, yontem = yuz_uc_bul(X, dg, kid, obur, saplama)
                ysinif = X.yuz[parca]["sinif"]
                if secilen:
                    u = secilen[2]
                    kart = {"metin": u.get("kart_yazisi"),
                            "sinif": ysinif if u.get("kart_yazisi") else "bilinmiyor"}
                    yuz_ref = {"parca": parca, "uc_no": secilen[1], "kenar": u.get("kenar"), "sira": u.get("sira"),
                               "satir": u.get("satir"), "grup": u.get("grup"), "tur": u.get("tur"),
                               "not": u.get("not"), "eslesme": yontem, "sinif": ysinif}
                else:
                    kart = {"metin": None, "sinif": "bilinmiyor"}
                    yuz_ref = {"parca": parca, "uc_no": None, "eslesme": yontem,
                               "adaylar": [{"uc_no": a[1], "kart_yazisi": a[2].get("kart_yazisi"),
                                            "kenar": a[2].get("kenar"), "sira": a[2].get("sira")} for a in adaylar],
                               "sinif": "bilinmiyor"}
                    belirsizler.append("%s %s (%s): %d aday" % (et, yan, dg, len(adaylar)))
                tur = dm["uc_turu"][yan]
                ktur = X.kt[tur]
                uc_tur = {"anahtar": tur, "ad": ktur.get("ad"), "kisa": X.ut[tur].get("ad"),
                          "tarif": (X.ut[tur].get("nasil") or [None])[0], "sinif": "kayit"}
                if secilen and secilen[2].get("tur") and secilen[2]["tur"] not in YUZ_TUR_UYUMU.get(tur, set()):
                    uc_tur["celiski"] = "kablolar.json uç türü '%s', parça yüzü araştırması '%s' diyor" % (
                        tur, secilen[2]["tur"])
                    celiski_uc.append((parca, tur, secilen[2]["tur"], et, yan, dg))
                sonl = {"ham": c.get("sonlandirma"), "sinif": "kayit", "pabuc": None}
                if tur in ("pabuc", "bara-pabuc"):
                    renk_p, tip, dayanak, ham_p = pabuc_hesap(X, c, dm, yan)
                    p_sinif = "kayit" if renk_p else "bilinmiyor"
                    if renk_p and dayanak.startswith("kablo kesiti") and renk_p not in (c.get("sonlandirma") or ""):
                        p_sinif = "oneri"      # renk yalnız kesitten türetildi (veri denetimi, küçük bulgu 2)
                    sonl["pabuc"] = {"renk": renk_p, "tip": tip, "delik": "M5" if tur == "bara-pabuc" else "M5, varsayım" if parca == "Ana anahtar" else "M5",
                                     "dayanak": dayanak, "ham": ham_p,
                                     "sinif": p_sinif}
                    if renk_p:
                        pabuc_renkleri.add(renk_p)
                rozet = []
                if d["ag"] == "3v3":
                    rozet.append({"kod": "3v3", "metin": "3,3 V: 5 V verme", "sinif": "kayit"})
                if parca == "ESP32" and dm.get("gpio") is not None:
                    rozet.append({"kod": "3v3-mantik", "metin": "ESP32 ucu 3,3 V mantık: 5 V verme",
                                  "sinif": "arastirma"})
                if renk["ad"] == "siyah" and d["ag"] not in ("GND", None) and ag != "GND":
                    rozet.append({"kod": "siyah-gnd-degil", "metin": "siyah ama GND değil", "sinif": "kayit"})
                for tk, tv in X.kab.get("tvs", {}).items():
                    if dg == tv.get("arti_dugumu"):
                        rozet.append({"kod": "tvs-katot", "metin": "%s katodu (bantlı uç) bu uçta" % tv["parca"],
                                      "sinif": "kayit"})
                    if dg == tv.get("eksi_dugumu"):
                        rozet.append({"kod": "tvs-anot", "metin": "%s anodu bu uçta" % tv["parca"], "sinif": "kayit"})
                if uc_tur.get("celiski"):
                    rozet.append({"kod": "uc-turu-celiski", "metin": "uç türü kayıtla araştırma arasında çelişkili: kartı gelince bak",
                                  "sinif": "bilinmiyor"})
                if dg in X.ortak:
                    rozet.append({"kod": "ortak-nokta", "metin": "ortak nokta: burada birden çok tel birleşir",
                                  "sinif": "kayit"})
                ara = None
                if dm.get("ara_uc") == yan:
                    kk = X.kor[dm["ara_koruyucu"]]
                    ara = {"koruyucu": dm["ara_koruyucu"], "ad": kk.get("ad"), "tur": kk.get("tur"),
                           "akim_a": kk.get("akim_a"), "metin": dm.get("ara"), "yer": kk.get("yer"),
                           "yuz": X.ara_eleman.get(dm["ara_koruyucu"]), "sinif": "kayit"}
                uc = OrderedDict()
                uc["dugum"] = dg
                uc["parca"] = parca
                uc["nokta"] = nokta
                uc["taraf"] = taraf[yan]
                uc["ag"] = ag_bilgisi(X, d["ag"])
                uc["kart_yazisi"] = kart
                uc["yuz_uc"] = yuz_ref
                uc["uc_turu"] = uc_tur
                uc["sonlandirma"] = sonl
                uc["bara"] = bara
                uc["gpio"] = dm.get("gpio") if parca == "ESP32" else None
                uc["pin"] = dm.get("pin") if parca == "ESP32" else None
                uc["pca_kanal"] = dm.get("pca_kanal") if parca == "PCA9685" else None
                uc["pca_ad"] = dm.get("pca_ad") if parca == "PCA9685" else None
                uc["ara"] = ara
                uc["kuyruk"] = (dm.get("uc_kuyrugu") or {}).get(yan)
                uc["rozetler"] = rozet
                uclar[yan] = uc
            e = X.ek_renk.get((kid, dm["ad"], dm["a"], dm["b"]))
            metin = None
            zorunlu = False
            if e:
                q = re.search(r"'([^']+)'", e.get("isaret", ""))
                if "damar etiketi yok" in e.get("isaret", ""):
                    zorunlu = False
                elif q:
                    metin = q.group(1)
                    zorunlu = True
            if not metin:
                metin = "%s %s" % (et, dm["ad"])
                if dm.get("gpio") is not None:
                    metin += " · GPIO%d" % dm["gpio"]
            # etiket_bicimi: "sıra numarası ve gerilim adı hiç atlanmaz" (X01.12 → 3V3; veri denetimi önemli bulgu 8)
            ge = gerilim_etiketi(X, ag)
            if zorunlu and ge and X.aglar.get(ag, {}).get("kutup") == "+" and ge.replace(" ", "") not in metin.replace(" ", ""):
                metin += " · " + ge
            damar = OrderedDict()
            damar["etiket"] = et
            damar["sira"] = i + 1
            damar["ad"] = dm["ad"]
            damar["tel_rengi"] = renk
            damar["ag"] = ag_bilgisi(X, ag)
            damar["gerilim"] = X.aglar.get(ag, {}).get("gerilim") if ag else None
            damar["taraf"] = taraf
            damar["uclar"] = uclar
            damar["gpio"] = dm.get("gpio")
            damar["pin"] = dm.get("pin")
            damar["pca_kanal"] = dm.get("pca_kanal")
            damar["pca_ad"] = dm.get("pca_ad")
            damar["not"] = dm.get("not")
            damar["rozetler"] = rozet_d
            goster = zorunlu or (c["malzeme"].startswith("silikon") and len(c["damarlar"]) >= 3)
            damar["etiket_metni"] = {"metin": metin, "zorunlu": zorunlu,
                                     "dayanak": "ek.json etiket_bicimi / damar_renk_onerisi (4)", "sinif": "oneri",
                                     "goster": goster,
                                     "gerekce": None if goster else (
                                         "1–2 damarlı güç kablosu: damar etiketi gerekmez, kırmızı / siyah yeter (isteğe bağlı)"
                                         if c["malzeme"].startswith("silikon") else
                                         "az damarlı sinyal kablosu: damar etiketi kuralına girmez, kablo etiketi yeter (isteğe bağlı)"
                                         if c["malzeme"] == "sinyal-22" else
                                         "üretici renkli kablo: damar etiketi gerekmez, kablo etiketi yeter (isteğe bağlı)")}
            damarlar.append(damar)
            for yan in ("a", "b"):
                uc_dizin.append((kid, damar, yan))
        # pabuç rengi metin karşılaştırması
        metindeki = set(re.findall(r"(sarı|mavi|kırmızı)(?: M5)? halka pabuç", c.get("sonlandirma") or ""))
        fark = metindeki - pabuc_renkleri
        if fark:
            pabuc_celiski.append((kid, sorted(fark), sorted(pabuc_renkleri)))
        # taraflar
        taraflar = {"A": OrderedDict(), "B": OrderedDict()}
        for dmr in damarlar:
            for yan in ("a", "b"):
                u = dmr["uclar"][yan]
                taraflar[u["taraf"]].setdefault(u["parca"], []).append(
                    {"damar": dmr["etiket"], "nokta": u["nokta"], "kart_yazisi": u["kart_yazisi"]["metin"]})
        etiketler = {}
        for t, k in (("A", "B"), ("B", "A")):
            karsi = []
            for dmr in damarlar:
                for yan in ("a", "b"):
                    u = dmr["uclar"][yan]
                    if u["taraf"] == k:
                        karsi.append((u["parca"], u["nokta"], u["bara"]["kisaltma"] if u["bara"] else None))
            etiketler[t] = kablo_etiketi(kid, karsi)
        # teyit
        kisa = [{"id": "%s-k%d" % (kid, j + 1), "metin": t["kisa"], "ne_zaman": t["ne_zaman"], "sinif": "oneri"}
                for j, t in enumerate(X.ek_teyit.get(kid, []))]
        tam = [{"id": "%s-t%d" % (kid, j + 1), "metin": t, "sinif": "kayit"} for j, t in enumerate(c.get("teyit", []))]
        if len(kisa) != len(tam):
            R.uyari("%s: kısa teyit sayısı (%d, ek.json) tam teyit sayısından (%d, kablolar.json) farklı; ikisi ayrı listede" % (
                kid, len(kisa), len(tam)))
        hz = None
        if c.get("hazir_kablo") or kid in X.ek_hazir:
            hz = {"kayit": c.get("hazir_kablo"), "kayit_sinif": "kayit" if c.get("hazir_kablo") else "bilinmiyor",
                  "ek": X.ek_hazir.get(kid), "ek_sinif": "oneri" if kid in X.ek_hazir else None}
        malz = X.kab["malzeme_turleri"][c["malzeme"]]
        kab = OrderedDict()
        kab["kimlik"] = kid
        kab["ad"] = c["ad"]
        kab["devre"] = c["devre"]
        kab["demet"] = c["demet"]
        kab["dal"] = c.get("dal")
        kab["bolge"] = c.get("bolge")
        kab["asama"] = {"no": asama["no"], "ad": asama["ad"]}
        kab["is_sirasi"] = sn + 1
        kab["onceki"] = sira[sn - 1] if sn > 0 else None
        kab["sonraki"] = sira[sn + 1] if sn + 1 < len(sira) else None
        kab["uc_a"] = c["uc_a"]
        kab["uc_b"] = c["uc_b"]
        kab["taraflar"] = {t: [{"parca": p, "uclar": v} for p, v in taraflar[t].items()] for t in ("A", "B")}
        kab["kesit"] = kesit
        kab["malzeme"] = {"anahtar": c["malzeme"], "ad": malz.get("ad"), "hesap_disi": bool(malz.get("hesap_disi")),
                          "sinif": "kayit"}
        kab["iletken_rengi"] = {"metin": c["renk"].get("iletken"), "sinif": "kayit"}
        kab["makaron"] = {"sinif_anahtari": c["renk"]["sinif"], "ad": c["renk"]["makaron"], "cizim": c["renk"]["cizim"],
                          "devre": renk_sinifi.get("devre"), "sette_var": None, "sinif": "kayit"}
        kab["koruma"] = koruma_bilgisi(X, c.get("koruma"))
        # ikinci düzeltme turu (R8): "enerjisiz" rozeti güvenli (yeşil) değil nötr; röle kontağı yapışabilir, kondansatör yük tutar
        kab["acil_stopta_enerjili"] = {"deger": bool(c["acil_stopta_enerjili"]),
                                       "metin": "ACİL STOPTA ENERJİLİ" if c["acil_stopta_enerjili"] else "ACİL STOPTA KESİLİR",
                                       "rozet_metin": ("ACİL STOPTA ENERJİLİ: mantara basınca da gerilim var" if c["acil_stopta_enerjili"] else
                                                       "acil stopta kesilir; üzerinde çalışmak için ana anahtarı OFF yap, aküyü ayır"),
                                       "rozet_sinif": "tehlike" if c["acil_stopta_enerjili"] else "notr",
                                       "sinif": "kayit"}
        kab["boy"] = boy_bilgisi(c)
        kab["sema_boy"] = ({"mm": c["sema_boy"]["mm"], "etiket": c["sema_boy"].get("etiket"),
                            "kaynak": c["sema_boy"].get("kaynak"), "sinif": "kayit"} if c.get("sema_boy") else None)
        kab["sonlandirma"] = {"metin": c.get("sonlandirma"), "sinif": "kayit"}
        kab["rehber"] = [dict(r, sinif="kayit") for r in c.get("rehber", [])]
        kab["durum"] = {"metin": c.get("durum"), "sinif": "kayit"}
        kab["notlar"] = [x for x in [c.get("not"), c.get("boy_not")] if x]
        kab["eksik"] = c.get("eksik", [])
        kab["kaynaklar"] = c.get("kaynak", [])
        kab["besleme_zinciri"] = c.get("besleme_zinciri", [])
        kab["ortak_donus"] = c.get("ortak_donus")
        kab["gerilim_dusumu_kontrol"] = c.get("gerilim_dusumu_kontrol")
        kab["hazir"] = hz
        kab["teyitler"] = {"kisa": kisa, "tam": tam}
        kab["etiket"] = {"A": etiketler["A"], "B": etiketler["B"], "dayanak": "ek.json etiket_bicimi",
                         "sinif": "oneri"}
        kab["damar_sayisi"] = len(damarlar)
        kab["damarlar"] = damarlar
        kablolar.append(kab)
    if yon_belirsiz:
        R.uyari("%d damarın çizim tarafı (A/B) uc_a / uc_b adlarından kesin çıkmadı, kablolar.json a/b alındı: %s" % (
            len(yon_belirsiz), ", ".join(yon_belirsiz)))
    for b in belirsizler:
        R.uyari("parça yüzünde uç eşleşmesi belirsiz: " + b)
    return kablolar, uc_dizin, celiski_uc, pabuc_celiski, belirsizler


# ====================================================================== parçalar
def parcalari_kur(X, parca_sirasi, kablolar, uc_dizin):
    gelen = defaultdict(list)
    dugum_tel = defaultdict(list)
    yuz_kullanim = defaultdict(list)
    kid_of = {}
    for kid, damar, yan in uc_dizin:
        u = damar["uclar"][yan]
        o = damar["uclar"]["b" if yan == "a" else "a"]
        kab = next(k for k in kablolar if k["kimlik"] == kid)
        ref = OrderedDict()
        ref["kablo"] = kid
        ref["damar"] = damar["etiket"]
        ref["damar_ad"] = damar["ad"]
        ref["yan"] = yan
        ref["dugum"] = u["dugum"]
        ref["nokta"] = u["nokta"]
        ref["kart_yazisi"] = u["kart_yazisi"]
        ref["uc_no"] = u["yuz_uc"].get("uc_no")
        ref["tel_rengi"] = {"ad": damar["tel_rengi"]["ad"], "hex": damar["tel_rengi"]["hex"],
                            "sinif": damar["tel_rengi"]["sinif"]}
        ref["kesit"] = kab["kesit"]["metin"]
        ref["makaron"] = kab["makaron"]["ad"]
        ref["uc_turu"] = {"anahtar": u["uc_turu"]["anahtar"], "kisa": u["uc_turu"]["kisa"]}
        ref["bara"] = ({"saplama": u["bara"]["saplama"], "kisaltma": u["bara"]["kisaltma"],
                        "yigin_sira": u["bara"]["yigin_sira"]} if u["bara"] else None)
        ref["obur"] = {"parca": o["parca"], "nokta": o["nokta"], "dugum": o["dugum"],
                       "kart_yazisi": o["kart_yazisi"]["metin"]}
        ref["rozetler"] = u["rozetler"]
        gelen[u["parca"]].append(ref)
        dugum_tel[u["dugum"]].append(damar["etiket"])
        if u["yuz_uc"].get("uc_no") is not None:
            yuz_kullanim[(u["parca"], u["yuz_uc"]["uc_no"])].append(damar["etiket"])
        kid_of[damar["etiket"]] = kid
    parca_asama = {}
    for k in kablolar:
        for t in ("A", "B"):
            for p in k["taraflar"][t]:
                parca_asama.setdefault(p["parca"], set()).add(k["asama"]["no"])
    kt = X.kt
    parcalar = []
    for p in parca_sirasi:
        y = X.yuz[p]
        dugumler = [dg for dg, v in X.D.items() if v["parca"] == p]
        dlist = []
        for dg in dugumler:
            n = len(dugum_tel[dg])
            dlist.append({"dugum": dg, "nokta": dg.split(" · ", 1)[1], "ag": ag_bilgisi(X, X.D[dg]["ag"]),
                          "tel_sayisi": n, "damarlar": dugum_tel[dg], "ortak": dg in X.ortak,
                          "metin": ("burada %d tel birleşir" % n) if n >= 2 else None})
        yuz_uclari = []
        for i, u in enumerate(y.get("uclar", [])):
            yuz_uclari.append({"uc_no": i, "dugum": u["dugum"], "kart_yazisi": u.get("kart_yazisi"),
                               "kenar": u.get("kenar"), "sira": u.get("sira"), "satir": u.get("satir"),
                               "grup": u.get("grup"), "tur": u.get("tur"), "not": u.get("not"),
                               "kullanan": yuz_kullanim.get((p, i), []), "bos": False})
        for u in y.get("bos_uclar", []):
            yuz_uclari.append({"uc_no": None, "dugum": None, "kart_yazisi": u.get("kart_yazisi"),
                               "kenar": u.get("kenar"), "sira": u.get("sira"), "satir": u.get("satir"),
                               "grup": u.get("grup"), "tur": u.get("tur"), "not": u.get("not"),
                               "kullanan": [], "bos": True})
        kutuplu = []
        kd = X.kab.get("kondansatorler", {})
        for yer in kd.get("yerler", []):
            if yer["kart"] == p:
                kutuplu.append({"tur": "kondansatör", "deger": kd.get("deger"), "adet": yer["adet"],
                                "yon": kd.get("yon"), "isaret": kd.get("isaret"), "teyit": kd.get("teyit"),
                                "kaynak": kd.get("kaynak"), "sinif": "kayit"})
        for tk, tv in X.kab.get("tvs", {}).items():
            pa = X.D.get(tv.get("arti_dugumu"), {}).get("parca")
            if pa == p:
                kutuplu.append({"tur": "TVS", "kimlik": tk, "parca_kodu": tv.get("parca"), "ad": tv.get("ad"),
                                "yer": tv.get("yer"), "arti_dugumu": tv.get("arti_dugumu"),
                                "eksi_dugumu": tv.get("eksi_dugumu"), "yon": tv.get("yon"),
                                "isaret": tv.get("isaret"), "teyit": tv.get("teyit"), "kaynak": tv.get("kaynak"),
                                "sinif": "kayit"})
        bara = None
        bdg = [dg for dg in dugumler if dg in X.bara_yigin]
        if bdg:
            dg = bdg[0]
            kop = X.bara_yigin[dg]
            n = len(kop["yerlesim"])
            saplamalar = []
            for sap in sorted(kop["yerlesim"], key=int):
                s = int(sap)
                iletkenler = []
                for j, ref in enumerate(kop["yerlesim"][sap]):
                    kid, _, dad = ref.partition("/")
                    kab = next(k for k in kablolar if k["kimlik"] == kid)
                    dmr = next(d for d in kab["damarlar"] if d["ad"] == dad and dg in (d["uclar"]["a"]["dugum"], d["uclar"]["b"]["dugum"]))
                    yan = "a" if dmr["uclar"]["a"]["dugum"] == dg else "b"
                    pab = dmr["uclar"][yan]["sonlandirma"]["pabuc"] or {}
                    iletkenler.append({"yigin_sira": j + 1, "kablo": kid, "damar": dmr["etiket"], "damar_ad": dad,
                                       "kesit": kab["kesit"]["metin"], "pabuc": pab.get("renk"),
                                       "ara": dmr["uclar"][yan]["ara"]["koruyucu"] if dmr["uclar"][yan]["ara"] else None,
                                       "obur": dmr["uclar"]["b" if yan == "a" else "a"]["parca"]})
                kopru = []
                if s > 1:
                    kopru.append("%d–%d" % (s - 1, s))
                if s < n:
                    kopru.append("%d–%d" % (s, s + 1))
                top = len(iletkenler) + len(kopru)
                if top > kt["bara-pabuc"].get("saplama_basina_en_cok_pabuc", 4):
                    R.uyari("%s saplama %d: %d pabuç (en çok 4)" % (p, s, top))
                saplamalar.append({"no": s, "kisaltma": kisaltma_bara(p, s), "iletkenler": iletkenler,
                                   "kopru_uclari": kopru, "pabuc_toplam": top,
                                   "besleme": s == kop.get("besleme_saplamasi")})
            bara = {"dugum": dg, "saplama_sayisi": n, "saplamalar": saplamalar,
                    "kopruler": {"adet": kop["adet"], "awg": kop["awg"], "renk": kop["renk"], "boy_mm": kop["boy_mm"],
                                 "pabuc": kt["bara-pabuc"]["kopruler"].get("pabuc")},
                    "besleme_saplamasi": kop.get("besleme_saplamasi"), "gerekce": kop.get("gerekce"),
                    "en_cok_pabuc": kt["bara-pabuc"].get("saplama_basina_en_cok_pabuc"),
                    "yon": "robota önden bakarken soldan sağa 1…%d (ÖN)" % n,
                    "kural": kt["bara-pabuc"].get("not"), "sinif": "kayit"}
        sigorta = None
        if p == "Sigorta kutusu":
            sigorta = []
            for f in ("F1", "F2", "F3", "F4", "F5", "F6"):
                if f == "F2" and f not in X.kor:
                    sigorta.append(dict(SIGORTA_F2))
                    continue
                kk = X.kor.get(f)
                if not kk:
                    sigorta.append({"yuva": f, "akim_a": None, "ad": None, "bos": True, "besledigi": "kayıtta yok",
                                    "sinif": "bilinmiyor"})
                    continue
                dg = "Sigorta kutusu · %s çıkışı" % f
                kablo_ids = sorted({kid_of[e] for e in dugum_tel.get(dg, [])})
                dal = next((v["p12"] for k, v in X.kab.get("dallar", {}).items() if v.get("eleman") == f), None)
                sigorta.append({"yuva": f, "akim_a": kk.get("akim_a"), "ad": kk.get("ad"), "bos": not kablo_ids,
                                "kablolar": kablo_ids, "besledigi": dal, "kaynak": kk.get("kaynak"), "sinif": "kayit"})
        kon = X.konum.get(p)
        demetler = sorted({k["demet"] for k in kablolar for t in ("A", "B") for q in k["taraflar"][t] if q["parca"] == p})
        po = OrderedDict()
        po["ad"] = p
        po["model"] = y.get("model")
        po["sinif"] = y["sinif"]
        po["guven"] = y.get("yerlesim_guveni")
        po["guven_damgasi"] = (y.get("yer_damga") or {}).get("metin") or GUVEN_DAMGA.get(y.get("yerlesim_guveni"))
        po["cizim"] = "yuz" if y.get("yerlesim_guveni") in ("veri-sayfasi", "yaygin-duzen") else "serit"
        po["bakis"] = y.get("bakis")
        po["govde"] = y.get("govde")
        po["konum"] = kon
        po["konum_durumu"] = "var" if kon else "kayitta-yok"
        po["demetler"] = demetler
        po["asamalar"] = sorted(parca_asama.get(p, []))
        po["tel_sayisi"] = len(gelen[p])
        po["kablolar"] = sorted({r["kablo"] for r in gelen[p]})
        po["gelen"] = gelen[p]
        po["dugumler"] = dlist
        po["yuz_uclari"] = yuz_uclari
        po["kutuplu"] = kutuplu
        po["bara"] = bara
        po["sigorta"] = sigorta
        po["uyarilar"] = y.get("uyarilar", [])
        po["teslimde_teyit"] = [{"id": "P-%s-%d" % (re.sub(r"\W+", "", p), i + 1), "metin": t, "ne_zaman": "teslimde",
                                 "sinif": y["sinif"] if y["sinif"] != "oneri" else "oneri"}
                                for i, t in enumerate(y.get("teslimde_teyit", []))]
        po["yuz_kaynak"] = y.get("yerlesim_kaynak", [])
        po["birlesim"] = y.get("birlesim")
        parcalar.append(po)
    return parcalar


# ====================================================================== aşamalar, kapılar
def asamalari_kur(X, kablolar):
    kd = {k["kimlik"]: k for k in kablolar}
    asamalar, kapilar = [], []
    for a in X.sira["asamalar"]:
        satirlar = [{"kimlik": k, "ad": kd[k]["ad"], "damar_sayisi": kd[k]["damar_sayisi"], "demet": kd[k]["demet"]}
                    for k in a["kablolar"]]
        rehber = []
        for k in a["kablolar"]:
            for r in kd[k]["rehber"]:
                e = {"no": r["no"], "kod": r["kod"]}
                if e not in rehber:
                    rehber.append(e)
        rehber.sort(key=lambda r: r["no"])
        asamalar.append({"no": a["no"], "ad": a["ad"], "amac": a.get("amac"), "nerede": a.get("nerede"),
                         "sira_gerekcesi": a.get("sira_gerekcesi"), "adim_notlari": a.get("adim_notlari", []),
                         "kablolar": satirlar, "kablo_sayisi": len(satirlar),
                         "damar_sayisi": sum(s["damar_sayisi"] for s in satirlar),
                         "rehber_adimlari": rehber, "kapi_no": a["no"],
                         # ikinci düzeltme turu: sira.json alanları modele geçer (önceden arayüzde türetiliyordu)
                         "adim_notlari_sinif": list(a.get("adim_notlari_sinif") or []),
                         "tamamlanacak_uclar": [dict(x) for x in a.get("tamamlanacak_uclar") or []],
                         "bosta_birakilacak_uclar": [dict(x) for x in a.get("bosta_birakilacak_uclar") or []],
                         "sinif": "oneri", "sinif_notu": "aşama yerleşimi bu rehberin önerisi (rehber adım sırasına göre)"})
        kp = a.get("kapi") or {}
        olc = []
        for j, o in enumerate(kp.get("olcumler", [])):
            metin = " ".join(str(o.get(x) or "") for x in ("beklenen", "kaynak"))
            snf = "oneri" if ("mühendislik çıkarımı" in metin or "kaynakta yok" in metin) else "kayit"
            # ikinci düzeltme turu (İÇERİK): kimlik sira.json'da dondurulur ("id"); yeni ölçüm yeni kimlik alır, eski ko:/kv: kayıtları aynı ölçümde kalır
            olc.append(dict(o, id=o.get("id") or "K%d-%d" % (a["no"], j + 1), sinif=snf))
        kapilar.append({"no": a["no"], "asama_no": a["no"], "ad": kp.get("ad"), "enerji": kp.get("enerji"),
                        "enerji_var": kp.get("enerji") == "var", "olcumler": olc, "gecmezse": kp.get("gecmezse"),
                        "enerji_yeri": kp.get("enerji_yeri"), "tehlike": kp.get("tehlike"), "enerji_yazi": kp.get("enerji_yazi")})
    return asamalar, kapilar


# ====================================================================== hazırlık
def hazirlik_kur(X, kablolar, parcalar):
    kt = X.kt
    pay = X.kab.get("malzeme_payi", 0.3)
    kesim = OrderedDict()
    kesilmeyen = []
    for k in kablolar:
        m = k["malzeme"]["anahtar"]
        if k["malzeme"]["hesap_disi"]:
            kesilmeyen.append({"kablo": k["kimlik"], "ad": k["ad"], "malzeme": k["malzeme"]["ad"],
                               "boy_mm": k["boy"]["mm"], "boy_tur": k["boy"]["tur"],
                               "not": (k["hazir"] or {}).get("kayit") and k["hazir"]["kayit"].get("tur"),
                               "sinif": "kayit"})
            continue
        if m == "servo-uzatma":
            satirlar = [{"kablo": k["kimlik"], "damar": None, "damar_ad": "üç damarlı uzatma (tek parça)",
                         "boy_mm": k["boy"]["mm"], "boy_tur": k["boy"]["tur"], "tahmin": k["boy"]["tahmin"],
                         "boy_etiket": k["boy"]["etiket"]}]
            kesim.setdefault(m, OrderedDict()).setdefault("üretici rengi", []).extend(satirlar)
            continue
        for d in k["damarlar"]:
            kesim.setdefault(m, OrderedDict()).setdefault(d["tel_rengi"]["ad"], []).append(
                {"kablo": k["kimlik"], "damar": d["etiket"], "damar_ad": d["ad"], "boy_mm": k["boy"]["mm"],
                 "boy_tur": k["boy"]["tur"], "tahmin": k["boy"]["tahmin"], "boy_etiket": k["boy"]["etiket"],
                 "renk_sinif": d["tel_rengi"]["sinif"]})
    # köprüler ve ara parçalar
    ekler = []
    for bara, kop in bara_kopruleri(kt).items():
        for i in range(kop["adet"]):
            ekler.append({"malzeme": "silikon-%d" % kop["awg"], "renk": kop["renk"],
                          "kablo": "köprü %s %d–%d" % (kisaltma_bara(bara.split(" · ")[0], 1)[0], i + 1, i + 2),
                          "damar": None, "damar_ad": "bara köprüsü (%s)" % bara, "boy_mm": kop["boy_mm"],
                          "boy_tur": "kayit", "tahmin": True, "boy_etiket": "≈ %d mm (kayıtta boy tahmini)" % kop["boy_mm"]})
    for k in kablolar:
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                ku = u["kuyruk"]
                if ku and ku.get("malzeme"):
                    # ikinci düzeltme turu (R4): uç, damar düğümünün a/b'si değil fiziksel taraf (A/B) ve parça · nokta ile yazılır
                    # üçüncü tur (U10): renk ara parçanın kendi tanımından ("… 18 AWG siyah ara parça…"); cümledeki ilk renk
                    # pabucun rengi olabilir. Tanımda renk yoksa ilk renk kelimesine düşer.
                    m_ara = re.search(r"\d+\s*AWG\s+(\w+)\s+ara\s+parça", ku.get("ne") or "")
                    ara_renk = m_ara.group(1) if m_ara and m_ara.group(1) in TEL_HEX else None
                    ekler.append({"malzeme": ku["malzeme"], "renk": ara_renk or renk_kelimesi(ku.get("ne")) or "siyah",
                                  "kesildi_anahtari": "kesildi:%s:ara" % d["etiket"],
                                  "kablo": k["kimlik"], "damar": d["etiket"],
                                  "damar_ad": "ara parça · %s" % uc_yeri_metni(u),
                                  "taraf": u["taraf"], "parca": u["parca"], "nokta": uc_nokta_metni(u),
                                  "boy_mm": ku.get("boy_mm"), "boy_tur": "kayit", "tahmin": False,
                                  "boy_etiket": "%s mm ara parça" % ku.get("boy_mm")})
    for e in ekler:
        kesim.setdefault(e["malzeme"], OrderedDict()).setdefault(e["renk"], []).append(
            {k2: e.get(k2) for k2 in ("kablo", "damar", "damar_ad", "taraf", "parca", "nokta", "boy_mm", "boy_tur", "tahmin", "boy_etiket",
                                      "kesildi_anahtari")
             if k2 in e})
    # üçüncü tur (U10): her kesim satırı kendi kutu anahtarını taşır (eski "kesildi:<damar|kablo>" anahtarı aynen kalır)
    for renkler in kesim.values():
        for satirlar in renkler.values():
            for s in satirlar:
                s.setdefault("kesildi_anahtari", "kesildi:%s" % (s.get("damar") or s["kablo"]))
    kesim_listesi = []
    for m, renkler in kesim.items():
        mt = X.kab["malzeme_turleri"].get(m, {})
        rl = []
        for r, satirlar in renkler.items():
            top = sum(s["boy_mm"] or 0 for s in satirlar)
            tah = sum(s["boy_mm"] or 0 for s in satirlar if s["tahmin"])
            bos = [s["kablo"] for s in satirlar if not s["boy_mm"]]
            rl.append({"renk": r, "hex": TEL_HEX.get(r, TEL_HEX["bilinmiyor"]),
                       "sinif": "oneri" if m == "sinyal-22" else ("arastirma" if m == "servo-uzatma" else "kayit"),
                       "satirlar": satirlar, "adet": len(satirlar), "toplam_mm": top, "tahminli_mm": tah,
                       "boyu_olmayan": bos,
                       "siparis_mm": int(round(top * (1 + pay))),
                       "hesap": "toplam = satır boyları toplamı; sipariş = toplam × (1 + %s), malzeme payı; tahminli boylar üst sınırdır" % sayi(pay)})
        kesim_listesi.append({"malzeme": m, "ad": mt.get("ad", m), "renkler": rl})
    # uç malzemesi
    pabuc = Counter()
    pabuc_ayrinti = defaultdict(list)
    pabuc_uclar = defaultdict(list)
    tur_say = Counter()
    for k in kablolar:
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                tur_say[u["uc_turu"]["anahtar"]] += 1
                pb = u["sonlandirma"]["pabuc"]
                if pb:
                    r = pb["renk"] or "bilinmiyor"
                    pabuc[r] += 1
                    # ikinci düzeltme turu (R4): "G12.2 b" yerine "G12.2 · Yıldız barası 1. saplama (Y1)" (fiziksel taraf kartla aynı)
                    pabuc_ayrinti[r].append("%s · %s" % (d["etiket"], uc_yeri_metni(u)))
                    pabuc_uclar[r].append({"damar": d["etiket"], "kablo": k["kimlik"], "taraf": u["taraf"], "parca": u["parca"],
                                           "nokta": uc_nokta_metni(u), "uc_turu": u["uc_turu"]["anahtar"], "pabuc_renk": pb["renk"],
                                           "metin": "%s · %s" % (d["etiket"], uc_yeri_metni(u))})
    kop_uc = sum(v["adet"] * 2 for v in bara_kopruleri(kt).values())
    pabuc["sarı"] += kop_uc
    pabuc_ayrinti["sarı"].append("bara köprüleri: %d uç" % kop_uc)
    kl = X.kab.get("klemens_yerleri", {})
    klemens_adet = sum(y.get("adet", 0) for y in kl.get("yerler", []))
    uc_malzemesi = {
        "pabuc": [{"renk": r, "tip": {"sarı": "RV5.5-5", "mavi": "RV2-5", "kırmızı": "RV1.25-5"}.get(r),
                   "adet": n, "uclar": pabuc_ayrinti[r], "uclar_ayrinti": pabuc_uclar.get(r, []),
                   "sinif": "kayit"} for r, n in pabuc.most_common()],
        "pabuc_hesap": "Her pabuç ya da bara pabucu ucu bir pabuçtur; hat sigortası yuvalı uçta yuvanın 16 AWG kuyruğu mavi, ara parçalı uçta ara parçanın kesiti; bara köprüsü başına iki sarı. " + PABUC_KAYNAK,
        "pabuc_hesap_kaynak": PABUC_KAYNAK_HAM,
        "pabuc_ham": kt["bara-pabuc"].get("iletken_not"),
        "uc_turu_sayimi": [{"anahtar": t, "ad": kt[t].get("ad"), "uc": n} for t, n in tur_say.most_common()],
        "klemens_508": {"uc": tur_say.get("klemens-508", 0), "klemens_adet_kayit": klemens_adet,
                        "yerler": kl.get("yerler", []), "ilke": kl.get("ilke"), "sinif": "kayit"},
        "hat_sigortasi_yuvasi": [{"kimlik": k2, "ad": v.get("ad"), "akim_a": v.get("akim_a")}
                                 for k2, v in X.kor.items() if k2.startswith("hat-")],
        "sinif": "kayit",
    }
    # makaron
    setteki = set()
    mak_metin = (X.ek.get("satin_alinan") or {}).get("makaron", "")
    m = re.search(r"(\d+) renk ([^;.]+)", mak_metin)
    if m:
        setteki = {x.strip() for x in re.split(r",|ve", m.group(2)) if x.strip()}
    mak = OrderedDict()
    for k in kablolar:
        s = k["makaron"]["sinif_anahtari"]
        if s not in mak:
            mak[s] = {"sinif_anahtari": s, "ad": k["makaron"]["ad"], "cizim": k["makaron"]["cizim"],
                      "devre": k["makaron"]["devre"], "kablolar": [], "uc_adedi": 0}
        mak[s]["kablolar"].append(k["kimlik"])
        if "yok" not in k["makaron"]["ad"]:
            mak[s]["uc_adedi"] += 2
    for s, v in mak.items():
        v["sette_var"] = None if "yok" in v["ad"] else ((v["ad"] in setteki) if setteki else None)
        v["sinif"] = "kayit"
    for k in kablolar:
        k["makaron"]["sette_var"] = mak[k["makaron"]["sinif_anahtari"]]["sette_var"]
    makaron = {"siniflar": list(mak.values()), "sette_olan_renkler": sorted(setteki),
               "set_kaynak": mak_metin, "eksik_renk_onerisi": (X.ek.get("ek_oneriler") or [None])[0],
               "lehim_makaronu_uc": tur_say.get("lehim", 0),
               "hesap": "Sınıf makaronu kablo başına iki uçtur (renk kuralı: 'iki uçta ≈ 2 cm'); hazır kablolarda yok. Lehim uçlarının ayrıca yalıtım makaronu var (lehim ucu sayısı kadar).",
               "hesap_kaynak": "kablolar.json renk_kurali; lehim_makaronu_uc",
               "sinif": "oneri"}
    # etiket föyü
    foy = []
    for k in kablolar:
        for t in ("A", "B"):
            foy.append({"tur": "kablo", "kablo": k["kimlik"], "uc": t, "metin": k["etiket"][t],
                        "parcalar": [p["parca"] for p in k["taraflar"][t]], "sinif": "oneri"})
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                foy.append({"tur": "damar", "kablo": k["kimlik"], "damar": d["etiket"], "yan": yan, "taraf": u["taraf"],
                            "metin": d["etiket_metni"]["metin"], "zorunlu": d["etiket_metni"]["zorunlu"],
                            "parca": u["parca"], "nokta": u["nokta"], "sinif": "oneri"})
    teslimde = [{"kablo": k["kimlik"], **t} for k in kablolar for t in k["teyitler"]["kisa"] if t["ne_zaman"] == "teslimde"]
    teslimde += [{"parca": p["ad"], **t} for p in parcalar for t in p["teslimde_teyit"]]
    return {"teslimde": teslimde, "teslimde_dur": [dict(x) for x in (X.ek.get("teslimde_dur") or [])], "tezgah_asamasi": 1,
            "kesim_listesi": kesim_listesi, "kesilmeyenler": kesilmeyen,
            "kesilmeyenler_aciklama": "hazır kablolar ve motorun kendi kablosu: boyuna kesilmez (malzeme_turleri hesap_disi); uçtaki iş (kesik uç, seri diyot, lehim) kablo kartında",
            "olcum_kurali": {"metin": X.ek.get("boy_kurali"), "sinif": "oneri"},
            "uc_malzemesi": uc_malzemesi, "makaron": makaron,
            "etiket_bicimi": dict(X.ek.get("etiket_bicimi") or {}, sinif="oneri"),
            "etiket_malzemesi": {"metin": (X.ek.get("satin_alinan") or {}).get("etiket_malzemesi"), "sinif": "oneri"},
            "etiket_foyu": foy}


# ====================================================================== açık sorular
def acik_kur(X, kablolar, parcalar, celiski_uc, pabuc_celiski, belirsizler):
    cel = []
    for c in X.ek.get("celiskiler", []):
        cel.append(dict(c, kaynak_dosya="kaynak/ek.json", sinif="kayit"))
    grup = defaultdict(list)
    for parca, tur, ytur, et, yan, dg in celiski_uc:
        grup[(parca, tur, ytur)].append("%s (%s ucu)" % (et, yan))
    for (parca, tur, ytur), uclar in grup.items():
        cel.append({"konu": "Uç türü: %s" % parca,
                    "a": "kablolar.json uc_turu '%s' (%s)" % (tur, X.kt[tur].get("ad")),
                    "b": "parça yüzü araştırması (yuzler.json): '%s'" % ytur,
                    "kablocuya_etkisi": "Kart gelince uç türüne bak; kayıttaki yöntem uymuyorsa proje sorumlusuna bildir. Etkilenen uçlar: " + ", ".join(uclar),
                    "kaynaklar": ["planlama/adim3/kablolar.json#kablolar", "kablaj/kaynak/yuzler.json#%s" % parca],
                    "kaynak_dosya": "uret.py", "sinif": "arastirma"})
    for p in X.yuzler["parcalar"]:
        b = p.get("birlesim") or {}
        if b.get("ayrilik"):
            cel.append({"konu": "Parça yüzü araştırmaları ayrışıyor: %s" % p["parca"],
                        "a": "esas alınan: %s" % b.get("esas"), "b": "; ".join(b["ayrilik"]),
                        "kablocuya_etkisi": b.get("gerekce"), "kaynaklar": ["kablaj/kaynak/yuzler.json#%s" % p["parca"]],
                        "kaynak_dosya": "kaynak/yuzler.json", "sinif": "arastirma"})
    for kid, fark, hesap in pabuc_celiski:
        cel.append({"konu": "Pabuç rengi: %s" % kid,
                    "a": "sonlandırma metni: %s pabuç" % ", ".join(fark),
                    "b": "kesit / kuyruk hesabı: %s" % (", ".join(hesap) or "pabuçlu uç yok"),
                    "kablocuya_etkisi": "Pabucu telin kesitine göre seç; metinle hesap farkı proje sorumlusuna bildirilir.",
                    "kaynaklar": ["planlama/adim3/kablolar.json#%s.sonlandirma" % kid], "kaynak_dosya": "uret.py",
                    "sinif": "kayit"})
        R.uyari("%s: sonlandırma metnindeki pabuç rengi (%s) hesapla tutmuyor (%s)" % (kid, ", ".join(fark), ", ".join(hesap)))
    yok = []
    for p in parcalar:
        if p["guven"] == "bilinmiyor":
            yok.append({"konu": "uç sırası kayıtta yok", "parca": p["ad"], "metin": p["guven_damgasi"], "sinif": "bilinmiyor"})
        if p["guven"] == "elde-yapilan":
            yok.append({"konu": "kart yerleşimi kayıtta yok (elde yapılan kart)", "parca": p["ad"],
                        "metin": GUVEN_DAMGA["elde-yapilan"], "sinif": "bilinmiyor"})
        if p["konum_durumu"] != "var":
            yok.append({"konu": "konum kayıtta yok", "parca": p["ad"], "metin": "robottaki yeri (bölge, konum cümlesi) kaynak/konum.json'da yok", "sinif": "bilinmiyor"})
        n = sum(1 for r in p["gelen"] if not r["kart_yazisi"]["metin"])
        if n:
            yok.append({"konu": "kart yazısı kayıtta yok", "parca": p["ad"],
                        "metin": "%d tel ucunda kart üstü yazı bilinmiyor: kart gelince yaz" % n, "sinif": "bilinmiyor"})
    for k in kablolar:
        if k["kesit"]["sinif"] == "bilinmiyor":
            yok.append({"konu": "kesit kayıtta yok", "kablo": k["kimlik"], "metin": k["kesit"]["not"] or "kesit yok", "sinif": "bilinmiyor"})
        if k["boy"]["tur"] != "cad" and not k["malzeme"]["hesap_disi"]:
            yok.append({"konu": "CAD boyu yok (tahmin)", "kablo": k["kimlik"], "metin": k["boy"]["kes_metni"], "sinif": "bilinmiyor"})
        for e in k["eksik"]:
            yok.append({"konu": "karar bekliyor", "kablo": k["kimlik"], "metin": e, "sinif": "bilinmiyor"})
        for d in k["damarlar"]:
            if d["not"] and re.search(r"kayıtta yok|belgede yok", d["not"]):
                yok.append({"konu": "damar notu", "kablo": k["kimlik"], "damar": d["etiket"], "metin": d["not"], "sinif": "bilinmiyor"})
        if k["hazir"] and k["hazir"].get("ek") and k["hazir"]["ek"].get("eksik"):
            yok.append({"konu": "hazır kablo", "kablo": k["kimlik"], "metin": k["hazir"]["ek"]["eksik"], "sinif": "oneri"})
    for o in X.kab.get("orkestratore", []):
        yok.append({"konu": "açık karar %s" % o.get("kod"), "metin": o.get("konu"), "sinif": "bilinmiyor"})
    for e in (X.ek.get("ek_oneriler") or [])[1:]:
        yok.append({"konu": "rehber önerisi", "metin": e, "sinif": "oneri"})
    for b in belirsizler:
        yok.append({"konu": "uç eşleşmesi belirsiz", "metin": b, "sinif": "bilinmiyor"})
    teyitler = []
    for k in kablolar:
        for t in k["teyitler"]["kisa"]:
            teyitler.append(dict(t, tur="kablo-kisa", kablo=k["kimlik"]))
        for t in k["teyitler"]["tam"]:
            teyitler.append(dict(t, tur="kablo-tam", kablo=k["kimlik"], ne_zaman="kablajda"))
    for p in parcalar:
        for t in p["teslimde_teyit"]:
            teyitler.append(dict(t, tur="parca", parca=p["ad"]))
        for kp in p["kutuplu"]:
            if kp.get("teyit"):
                teyitler.append({"id": "Y-%s-%s" % (re.sub(r"\W+", "", p["ad"]), kp["tur"]), "tur": "kutuplu",
                                 "parca": p["ad"], "metin": kp["teyit"], "ne_zaman": "teslimde", "sinif": "kayit"})
    say = {"celiski": len(cel), "kayitta_yok": len(yok), "teyit": len(teyitler),
           "teyit_tur": dict(Counter(t["tur"] for t in teyitler)),
           "teyit_ne_zaman": dict(Counter(t["ne_zaman"] for t in teyitler))}
    return {"celiskiler": cel, "kayitta_yok": yok, "teyitler": teyitler, "sayimlar": say}


# ====================================================================== sınıf sayımı
def sinif_dagilimi(model):
    alan = Counter()
    for k in model["kablolar"]:
        for f in ("kesit", "makaron", "koruma", "acil_stopta_enerjili", "boy", "etiket"):
            alan[(f, k[f]["sinif"])] += 1
        for d in k["damarlar"]:
            alan[("tel_rengi", d["tel_rengi"]["sinif"])] += 1
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                alan[("kart_yazisi", u["kart_yazisi"]["sinif"])] += 1
                alan[("yuz_uc", u["yuz_uc"]["sinif"])] += 1
    for p in model["parcalar"]:
        alan[("parca_yuzu", p["sinif"])] += 1
    toplam = Counter()
    for (f, s), n in alan.items():
        toplam[s] += n
    alanlar = defaultdict(dict)
    for (f, s), n in sorted(alan.items()):
        alanlar[f][s] = n
    return {"toplam": {s: toplam.get(s, 0) for s in SINIFLAR}, "alanlar": dict(alanlar)}


# ====================================================================== düzeltme turu: arayüz için yeni alanlar
# Kararlar K1–K12 (scratchpad/duzeltme-kararlar.md). Bütün alanlar eski alanların YANINA eklenir; eski alan
# silinmez, anlamı değişmez. Alan başvurusu: MODEL.md "Arayüz için yeni alanlar".

def gerilim_etiketi(X, ag):
    """Ağın kısa gerilim adı ('3V3', '5 V', '12 V'); bilinmiyorsa None."""
    if not ag:
        return None
    if ag == "3v3":
        return "3V3"
    g = (X.aglar.get(ag) or {}).get("gerilim")
    if isinstance(g, str) and re.match(r"^\d+(?:,\d+)? V$", g):
        return g
    return None


def demet_gosterim(ad):
    """'etek (F1)' → 'etek', 'taban (K1)' → 'taban', 'gövde (K2)' → 'gövde' (K1: kablolama bölgesinde kod yok)."""
    if not isinstance(ad, str):
        return ad
    return re.sub(r"\s*\((?:[A-Z]{1,2}\d+[a-z]?)\)\s*$", "", ad).strip()


def uc_nokta_metni(u):
    """Ucun parça içindeki yeri, kablocunun kartta gördüğü adla: bara '1. saplama (Y1)', PCA 'kanal 3', öbürü düğüm adı."""
    if u.get("bara"):
        return "%d. saplama (%s)" % (u["bara"]["saplama"], u["bara"]["kisaltma"])
    if u.get("pca_kanal") is not None:
        return "kanal %s" % u["pca_kanal"]
    return re.sub(r"(?<=\w)-$", "−", u.get("nokta") or "") or None


def uc_yeri_metni(u):
    """'Yıldız barası 1. saplama (Y1)' / 'PCA9685 kanal 3' / 'XL4016 A IN−' (R4: liste satırı kartın uç bloğuyla aynı)."""
    n = uc_nokta_metni(u)
    return "%s %s" % (u["parca"], n) if n else u["parca"]


# ---------- sadeleştirme (K2) ----------
# Görünen metinden çıkan kaynak göndermeleri: dosya yolları, belge satırları, karar / test / iş kodları.
_SADE_GUCLU = [re.compile(k) for k in (
    r"(?:planlama|tasarim|kablaj|raporlar|rapor|donanim|kod|nextion)/[^\s,;)'\"]+(?:\s?§\s?[\d.\-–]+)?",
    r"\bmaliyet(?:\.json)?\s?kalem(?:ler)?\s?\d+(?:[-–/]\d+)*",
    r"\b[\w\-]+\.md\s(?:\d+|[A-Z]\d{1,2}[a-z]?)\b(?![,.]\d)",
    r"\b[\w\-]+\.(?:md|json|py|csv|yaml|yml|pdf|png|FCStd|txt)\b(?:#[^\s,;)'\"]+)?"
    r"(?::\d+(?:[-–]\d+)?(?:,\s?\d+(?:[-–]\d+)?)*)?(?:\s?§\s?[\d.\-–]+)?(?:\s(?:kalem(?:ler)?\s?\d+(?:[-–/]\d+)*|satır\s?\d+))?",
    r"\bkalem(?:ler)?(?:\[\d+\]|[ .]\d+(?:[-–/]\d+)*)",
    r"\bpin-haritasi(?:\ssürüm \d+)?\b",
    r"\brehber\s[A-Z]\d+[a-z]?\b",
    r"\b(?:EL|MJ|KOK|IDF\d*|ER|AR|DS|PH)\s?:\s?\d+(?:[-–]\d+)?",
    r"\bKOK\s?§\s?\d+(?:\s?sıra\s?\d+)?",
    r"\b(?:PH|EL)\s[A-Z]\d+[a-z]?\b",
    r"\bO-\d+[a-z]?(?:\s?[a-z](?![\wçğıöşü]))?(?:\s?[/+,]\s?O-\d+[a-z]?(?:\s?[a-z](?![\wçğıöşü]))?)+",
    r"\bO-\d+(?:\s?[a-z](?:\s?\+\s?[a-z])?(?![\wçğıöşü]))?",
    r"\bP\d+\.\d+[a-z0-9]*\b",
    r"\bK(?!0)\d{2,}\b(?:\s[a-z](?![\wçğıöşü]))?",
    r"\bKT\d+\b",
    r"\bF10i?-kontrol(?:-\d+)?(?:\s[A-ZÜ]\d+)?",
    r"\b(?:birinci|ikinci|üçüncü|dördüncü|beşinci)\s(?:bakış|kontrol)(?:\s?§\s?[\d.\-–]+)?",
    r"\bbağımsız kontrol(?:\s?§\s?[\d.\-–]+)?(?:\s?açık iş \d+)?",
    r"\bkontrol-\d+\s[A-Z]\d+\b",
    r"\bdüzeltme turu \d+(?: devamı)?",
    r"\b[Kk]arar: proje sorumlusu,? \d{1,2}\.\d{1,2}(?:\.\d{4})?",
    r"\bproje sorumlusu(?:nun)? kararı,? \d{1,2}\.\d{1,2}(?:\.\d{4})?",
    r"\bproje sorumlusu,? \d{1,2}\.\d{1,2}\.\d{4}",
    r"\bmain kanallar\.yaml",
    r"§\s?\d+(?:[.\-–]\d+)*",
)]
# Yalnız parantez içinde kaynak sayılan parçalar (dışarıda anlamlı olabilir: D5 ESP32 pin yazısıdır).
_SADE_PARANTEZ = [re.compile(k) for k in (
    r"\b[DETY]\d+[a-z]?\b(?:\s[A-E]\b)?", r"\b[ABCE]\d[a-z]?\b", r"\b\d{1,2}\.\d{1,2}(?:\.\d{4})?\b", r"\bmadde \d+\s?[a-z]?\b",
    r"\bkarar \d+\b", r"\bPH\b",
    r"\bek tur\b", r"\bsürüm \d+\b", r"\bkayıtlı karar(?:ı)?\b", r"\bşema \d+\b",
)]
# Parantez içinde tek başına kaynak sayılmayan, ama kaynakla birlikte gelince atılan dolgu sözcükleri.
_SADE_DOLGU = [re.compile(k) for k in (
    r"\bkarar(?:ı)?\b", r"\bproje sorumlusu(?:nun)?\b", r"\bbkz\.?", r"\bkural\b", r"\bdeğer\b", r"\bve\b", r"\bile\b",
    r"\bkontrol\b", r"\bnotu?\b", r"\bsayım\b", r"\brevize\b", r"\bokundu\b", r"[:+/]",
)]
_HARF = re.compile(r"[A-Za-zÇĞİÖŞÜçğıöşü]")

# ikinci düzeltme turu (R1): tek tanım cümlesi ve bağlama kuralı (planlama/d158/sag-sol-karari.md, K65)
# ikinci düzeltme turu (R7): uç türüne göre fiilli kısa tarif (sira.json uc_turleri 'nasil' maddelerinden; öneri)
UC_SABLON = {
    "pabuc": "Teli pabucun kovan boyu kadar (≈ 6–8 mm) soy, pabuca sok, pabucun rengindeki kalıpta tek seferde sık, çekerek dene.",
    "bara-pabuc": "Teli pabucun kovan boyu kadar (≈ 6–8 mm) soy, pabuca sok, pabucun rengindeki kalıpta tek seferde sık, çekerek dene; "
                  "saplamada yığın sırasına göre diz.",
    "klemens-508": "Teli ≈ 6 mm soy, telleri bük (kalay sürme), klemense sok, vidayı sık, çekerek dene.",
    "modul-vidali": "Teli ≈ 6 mm soy, telleri bük (kalay sürme), klemense sok, vidayı sık, çekerek dene.",
    "bts-guc": "Teli ≈ 7 mm soy, telleri bük (kalay sürme), klemense sok, vidayı sık, çekerek dene.",
    "lehim": "Makaronu önce tele geçir; teli soy, lehimle, makaronu eklemin üstüne çekip ısıt, soğuyunca çekerek dene.",
    "konnektor": "Hazır fişse yalnız tak. Senin yaptığın uçta dişi-dişi jumper'ı ortadan kes, teli ≈ 6 mm soy, yan yana bük, lehimle, "
                 "makaronla ört; dişi ucu pine sonuna kadar it.",
    "sigorta-kutusu": "Uç tipine kutu elindeyken bak: vidalıysa teli bükerek sok, sık, çekerek dene; saplamalıysa kesite uygun halka pabuç sık.",
}
FIIL = re.compile(r"\b(?:soy|sık|sok|lehiml|lehimle|tak[ıa]?l?|bük|geçir|çek|dene|ısıt|kes\b|kesip|kesil|bağla|ört|yalıt|it\b|diz|"
                  r"vidala|sıkıl|lehimlen|uzatıl|bağlan|girer|girmez|ekle|yapıştır|kısalt)\w*", re.I)
SIGORTA_CIKIS_DUR = ("Sigorta kutusunun çıkış ucunun tipi (vida / faston / saplama) ve aldığı kesit kayıtta yok: kutu elindeyken bak, "
                     "tabloya yaz, sonra pabucu seç.")
SIGORTA_CIKIS_TABLO = [
    {"tip": "vida (vidalı klemens)", "yap": "teli ≈ 6 mm soy, bük, kalay sürmeden sok, vidayı sık, çekerek dene"},
    {"tip": "faston (yassı dil)", "yap": "kesite uygun dişi faston gerekir; listede yoksa dur, proje sorumlusuna sor"},
    {"tip": "saplama (vida dişli pim)", "yap": "saplama çapına ve kesite uygun halka pabuç sık (12 AWG sarı, 16 AWG mavi)"},
]

SAG_SOL_TANIM = ("Bu rehberde sağ / sol, robota ÖNDEN bakan kişinin sağı / soludur (robotun kendi sağı / solu değildir). "
                 "Kablo adları, etiketler ve kart üstü yazılar da böyledir.")
BAGLAMA_KURALI = "Kart üstündeki / etiketteki ada göre bağla."
YAZILIM_ADI_NOTU = ("yazılım adı (firmware'deki ad): yalnız Proje kaydında; kablocu görünümünde basılmaz. "
                    "Bağlarken kart üstündeki / etiketteki ada bak.")


class Sadelestirici:
    """sade(metin) → (görünen metin, [çıkarılan kaynak göndermeleri]). Kararlar K1 ve K2."""

    def __init__(self, X):
        # F1–F5 ve K1 / K2 hem rehber adımı hem sigorta / röle adı: belirsiz olduğu için atılmaz
        kodlar = sorted({r["kod"] for c in X.kab["kablolar"] for r in c.get("rehber", []) if r.get("kod")
                         and not re.match(r"^[FK]\d$", r["kod"])}, key=len, reverse=True)
        self.adim = re.compile(r"\b(?:%s)\b" % "|".join(re.escape(k) for k in kodlar)) if kodlar else None
        self.amper = {k: v.get("akim_a") for k, v in X.kor.items() if re.match(r"^F\d$", k)}
        self.amper.setdefault("F2", SIGORTA_F2["akim_a"])

    _EK = re.compile(r"['’]([a-zçğıöşü]+)")
    _DOSYA_EK = {"a": "kayda", "e": "kayda", "ya": "kayda", "ye": "kayda", "de": "kayıtta", "da": "kayıtta", "te": "kayıtta",
                 "ta": "kayıtta", "deki": "kayıttaki", "daki": "kayıttaki", "teki": "kayıttaki", "taki": "kayıttaki",
                 "den": "kayıttan", "dan": "kayıttan", "ten": "kayıttan", "tan": "kayıttan",
                 "in": "kayıttaki", "ın": "kayıttaki", "nin": "kayıttaki", "nın": "kayıttaki", "un": "kayıttaki", "ün": "kayıttaki"}

    def _guclu(self, s, refs):
        # P10.7b kablolama iş maddesidir: "P10.7b'de ölçülecek" → "kablolamada ölçülecek"
        def p107(m):
            refs.append(m.group(0))
            return "kablolamada"
        s = re.sub(r"\bP10\.7b[0-9a-z]*['’](?:de|da)\b", p107, s)
        # yüz kayıtları birbirinin öznesi olarak geçer: dosya adı yerine okunur ad
        yuz_ad = {"denetleyici": "denetleyici", "guc": "güç", "kafa": "kafa", "surucu": "sürücü"}

        def yuzrep(m):
            refs.append(m.group(0))
            return "%s yüz kaydı" % yuz_ad.get(m.group(1), m.group(1))
        s = re.sub(r"\byuz-([a-z]+)\.json\b(?!['’])", yuzrep, s)
        # KTn: kablolama öncesi masa denemesi maddesi
        def ktrep(m):
            refs.append(m.group(0))
            return "masa denemesinde" if m.group(1) else "masa denemesi"
        s = re.sub(r"(?<!\()\bKT\d+(['’](?:te|de|ta|da|ün|un)\b)?(?=\s+[a-zçğıöşü])", ktrep, s)
        # montaj rehberi adım kodu (B2b, E3a, G2, H1) metnin öznesiyse okunur biçimde kalır
        s = re.sub(r"(?<![\w(/–\-])([BEGH]\d[a-z]?)\b(?=\s*:\s|\s+[a-zçğıöşü])", r"montaj rehberi \1", s)
        for rx in _SADE_GUCLU:
            out, son = [], 0
            for m in rx.finditer(s):
                if m.start() < son:
                    continue
                out.append(s[son:m.start()])
                refs.append(m.group(0).strip())
                son = m.end()
                e = self._EK.match(s, son)
                yerine = " "
                if e:
                    son = e.end()
                    if re.search(r"\.(?:md|json|py|csv|yaml|yml|pdf|txt)\b", m.group(0)):
                        yerine = " " + self._DOSYA_EK.get(e.group(1), "kayıt") + " "
                    elif re.match(r"^K\d{2,}", m.group(0)):
                        ek = e.group(1)
                        yerine = " kayıtlı karar%s " % ("a" if ek in ("e", "a", "ye", "ya") else "da" if ek in ("de", "da", "te", "ta")
                                                       else "dan" if ek in ("den", "dan", "ten", "tan") else "ın")
                out.append(yerine)
            out.append(s[son:])
            s = "".join(out)
        return s

    def _parantez(self, m, refs):
        ic = m.group(1)
        bol = re.split(r"(;\s*|,\s+)", ic)
        parcalar, ayraclar = bol[0::2], [""] + bol[1::2]
        kalan = []
        alnum = re.compile(r"[A-Za-zÇĞİÖŞÜçğıöşü0-9]")
        herhangi_kaynak = False
        for p, ay in zip(parcalar, ayraclar):
            r = []
            p2 = self._guclu(p, r)
            artik = p2
            eslesti = bool(r)
            for rx in _SADE_PARANTEZ + ([self.adim] if self.adim else []):
                artik, n = rx.subn(" ", artik)
                eslesti = eslesti or n > 0
            for rx in _SADE_DOLGU:
                artik = rx.sub(" ", artik)
            if eslesti and not alnum.search(artik):
                refs.append(p.strip())
                herhangi_kaynak = True
                continue
            refs.extend(r)
            herhangi_kaynak = herhangi_kaynak or bool(r)
            p2 = re.sub(r"\s{2,}", " ", p2).strip(" ,;:")
            if p2:
                kalan.append(((ay.strip() + " ") if ay.strip() else "", p2, not alnum.search(artik)))
        # kaynakla birlikte gelen yalnız dolgu parçaları ("proje sorumlusu kararı, 14.11") da atılır
        if herhangi_kaynak and kalan and all(x[2] for x in kalan):
            refs.extend(x[1] for x in kalan)
            kalan = []
        if not kalan:
            return " "
        out = kalan[0][1] + "".join(ay + p for ay, p, _ in kalan[1:])
        return "(" + out + ")"

    def _sigorta(self, s):
        """F1 → 'F1 sigortası (20 A)' (K1); aralık (F1–F6) ve zaten adlandırılmış olanlar dokunulmaz."""
        ek_harita = (("ndan", "sından"), ("nden", "sından"), ("dan", "sından"), ("den", "sından"), ("tan", "sından"), ("ten", "sından"),
                     ("nın", "sının"), ("nin", "sının"), ("ın", "sının"), ("in", "sının"), ("un", "sının"), ("ün", "sının"),
                     ("ya", "sına"), ("ye", "sına"), ("a", "sına"), ("e", "sına"),
                     ("yı", "sını"), ("yi", "sını"), ("ı", "sını"), ("i", "sını"),
                     ("da", "sında"), ("de", "sında"), ("ta", "sında"), ("te", "sında"))

        # ikinci düzeltme turu (R3): "pedi F3 5 A akım yolu değil" sigorta adı değil, akım yolu cümlesidir
        s = re.sub(r"\bpedi F([1-6]) (\d+(?:,\d+)?) A akım yolu değil", r"pedi F\1 sigortasının \2 A'lik akım yolu olamaz", s)

        def derinlik(i):
            d = 0
            for ch in s[:i]:
                if ch == "(":
                    d += 1
                elif ch == ")":
                    d = max(0, d - 1)
            return d

        def rep(m):
            f, ek = m.group(1), m.group(3)
            a = self.amper.get("F" + f)
            son = "sı"
            if ek:
                son = dict(ek_harita).get(ek, "sı")
                if son == "sı":
                    return m.group(0)
            if a is None:
                return "F%s sigorta%s" % (f, son)
            # parantez içinde iç içe parantez üretme: "20 A'lik F1 sigortasından"
            if derinlik(m.start()):
                return "%s A'lik F%s sigorta%s" % (sayi(a), f, son)
            return "F%s sigorta%s (%s A)" % (f, son, sayi(a))
        s = re.sub(r"(?<![–\-/\w])F([1-6])(\s+\d+(?:,\d+)?\s*A\b(?:\s+standart)?)?(?:['’]([a-zçğıöşü]+))?"
                   r"(?![\w–\-]|\s*sigorta|\s*[–\-]\s*F|\s+adım)", rep, s)
        s = re.sub(r"sigorta(s[ıi]\w*) \((\d+(?:,\d+)? A)\) \(", r"sigorta\1 (\2, ", s)
        return re.sub(r"\((\d+(?:,\d+)? A), \1([,)])", r"(\1\2", s)

    # ---------- ikinci düzeltme turu (R2, R3): ön işlem, pin koruması, iç kodlar, son temizlik ----------
    _SERVO = {"1": "omuz öne-arka", "2": "omuz yana"}
    # pin-haritasi.md sınama kodları: kablocu için okunur karşılıkları (kod Proje kaydında kalır)
    _T_KOK = (("T2a", "BC337-40 ayak"), ("T1", "ESP32 kart"), ("T2", "röle sürücüsü"), ("T3", "EN kilidi"),
              ("T4", "BTS EN / IN"), ("T5", "PC817 3,3 V tarafı"), ("T6", "BTS IS direnci"), ("T7", "enkoder çıkış türü"),
              ("T8", "kart LED'i"))
    _PIN_BAGLAM = re.compile(r"(?:VBUS|GND|\bCC\d?\b|SBU|Type-C|USB-C|\bpin)", re.I)

    @classmethod
    def servo_adi(cls, s):
        """S1 / S2 → işlev adı (omuz öne-arka / omuz yana); üçüncü turda kart eki ve etiketlerde de kullanılır."""
        if not isinstance(s, str):
            return s
        sv = cls._SERVO
        s = re.sub(r"\b(sağ|sol)( kol)? S([12]) \((omuz [^()]+)\)( servosu)?",
                   lambda m: "%s%s %s servosu" % (m.group(1), m.group(2) or "", m.group(4)), s)
        s = re.sub(r"\b(sağ|sol) omuz S([12])\b", lambda m: "%s %s servosu" % (m.group(1), sv[m.group(2)]), s)
        s = re.sub(r"\bS([12]) \((omuz [^()]+)\)", r"\2", s)
        s = re.sub(r"\bS([12]) (servosu\w*|kaseti\w*|lopu\w*)", lambda m: "%s %s" % (sv[m.group(1)], m.group(2)), s)
        return re.sub(r"(?<![\w/])S([12])\b(?![\w.\-–])", lambda m: sv[m.group(1)], s)

    def _on_islem(self, s, refs):
        """Ham metin sade süzgecine girmeden: Markdown, PCA kanalı, servo adı, yazılım adı, T8 E, tarih kalıpları."""
        s = s.replace("**", "").replace("__", "")
        # PCA kanalı (R2): K0…K15 → kanal N (K1 / K2 yalnız röle)
        s = re.sub(r"\bPCA(?:9685)?\s+K(\d{1,2})\s*/\s*K(\d{1,2})\b", r"PCA kanal \1 / \2", s)   # üçüncü tur (U10)
        s = re.sub(r"\bPCA(?:9685)?\s+K(\d{1,2})(?:\s*[–-]\s*K(\d{1,2}))?\b",
                   lambda m: "PCA kanal %s%s" % (m.group(1), ("–" + m.group(2)) if m.group(2) else ""), s)
        # üçüncü tur (U10): karar sahibi adı yerine "proje kararı"
        s = re.sub(r"\bkarar:\s*proje sorumlusu(?:,\s*\d{1,2}\.\d{1,2}(?:\.\d{4})?)?", "proje kararı", s)
        s = re.sub(r"\bK(\d{1,2})\s*[–-]\s*K(\d{1,2})\b(?=\s+(?:servo|sonar|kanal|PWM|sinyal|sırası|→|kullanıl|boş))",
                   lambda m: "kanal %s–%s" % (m.group(1), m.group(2)), s)
        s = re.sub(r"\b(P0[1-3]|Q0[1-3]|AU\d)\s+K(\d{1,2})\b", r"\1 kanal \2", s)
        s = re.sub(r"\bK(\d{1,2})\s+(?=(?:sag|sol|kafa|sonar|hoparlor|ses)_)", r"kanal \1 ", s)
        # yazılım adları (R1): görünür metne girmez
        s = re.sub(r"\s*\(\s*(?:(?:sag|sol|kafa|sonar)_[a-z_]+|(?:SAG|SOL)_[A-Z_]+)(?:\s*,\s*(?:(?:sag|sol|kafa|sonar)_[a-z_]+|(?:SAG|SOL)_[A-Z_]+))*"
                   r"(?:\s+gibi)?\s*\)", "", s)
        s = re.sub(r"(?:\s*·\s*|\s+)?\b(?:(?:sag|sol|kafa|sonar)_[a-z_]+|(?:SAG|SOL)_[A-Z_]+)\b", "", s)
        # servo adları (R2): S1 / S2 işlevle yazılır (kablo kimlikleri S01–S10 dokunulmaz)
        s = self.servo_adi(s)
        # tezgâh kısa devre denemesi (T8 test kâğıdının E bölümü)
        s = re.sub(r"\s*\(T8 E(?: bölümü)?\)", "", s)
        s = re.sub(r";\s*T8 test kâğıdı, E bölümü(?=\))", "", s)
        s = re.sub(r"\bT8 test kâğıdı, E bölümü\b", "tezgâh kısa devre denemesi", s)
        s = re.sub(r"\bT8 E(?: bölümü)?\b", "tezgâh kısa devre denemesi", s)
        s = re.sub(r"(tezgâh kısa devre denemesi)\s+tezgâh kısa devre denemesi", r"\1", s)
        # tarih ve döküm geçmişi (R2)
        s = re.sub(r"\b\d{1,2}\.1[0-2](?:\.\d{4})? (dökümü|dökümünde)\b", lambda m: "eski " + {"dökümü": "döküm", "dökümünde": "dökümde"}[m.group(1)], s)
        s = re.sub(r",\s*\d{1,2}\.1[0-2](?:\.\d{4})? okundu", "", s)
        s = re.sub(r"\bK\d{2,}(?:\s?[a-z])?(?:,\s*K\d{2,}(?:\s?[a-z])?)+ ile birlikte\b", "öbür kayıtlı kararlarla birlikte", s)
        s = re.sub(r"(?:\b\d{1,2}\.1[0-2](?:\.\d{4})?\s+)?\bK\d{2,}(?:\s[a-z](?![\wçğıöşü]))?(?:\s\(\d{1,2}\.1[0-2](?:\.\d{4})?\))? ile\b",
                   "kayıtlı kararla", s)
        s = re.sub(r"\b\d{1,2}\.1[0-2](?:\.\d{4})? ile\b", "kayıtlı kararla", s)
        s = re.sub(r"\bpin-haritasi(?:\ssürüm \d+)? ile\b", "pin haritasının yeni sürümünde", s)
        return s

    def _maskele(self, s):
        """USB-C pin listeleri (A4, A9, B4, B9) ve 'GPIO13 (D13)' süzgeçten korunur (R3)."""
        maske = []

        def koy(metin):
            maske.append(metin)
            return "%d" % (len(maske) - 1)

        def pin_rep(m):
            once = s[max(0, m.start() - 45):m.start()]
            coklu = bool(re.search(r"[,/]", m.group(0)))
            if self._PIN_BAGLAM.search(once) and (coklu or re.search(r"(?:VBUS|GND)\s*[=:]\s*$", once)):
                return koy(m.group(0))
            return m.group(0)
        # üçüncü tur (U10): bara saplama kodları (yıldız Y1–Y5, anahtarlı bara A1–A4) kartlarda kullanılır, süzgeç silmez
        s = re.sub(r"\b([YA])([1-5])\s*[–-]\s*\1([1-5])\b", lambda m: koy(m.group(0)), s)

        def bara_rep(m):
            once = s[max(0, m.start() - 40):m.start()]
            return koy(m.group(0)) if re.search(r"(?i)saplama|bara|yıldız", once) else m.group(0)
        s = re.sub(r"(?<![\w\-])(?:Y[1-5]|A[1-4])\b(?![\w\-–])", bara_rep, s)
        s = re.sub(r"(?<![\w\-])[AB]\d{1,2}\b(?:\s*[,/]\s*[AB]\d{1,2}\b)*", pin_rep, s)
        s = re.sub(r"\bGPIO(\d+) \((D\1)\)", lambda m: "GPIO%s (%s)" % (m.group(1), koy(m.group(2))), s)
        return s, maske

    def _kodlar(self, s, refs):
        """Parantez dışında kalan iç kodlar: T sınamaları, Ö4, PH; kalan tarih."""
        def t_rep(m):
            refs.append(m.group(1))
            kok = dict(self._T_KOK)[m.group(1)]
            sonra = s_ref[0][m.end():m.end() + 12]
            if re.match(r"\s*(?:ölç|sınama|denetim|testi)", sonra):
                return kok
            return kok + " sınaması"
        s_ref = [s]
        s = re.sub(r"\b(T2a|T[1-8])\s+\(([^()]+)\)", lambda m: (refs.append(m.group(1)), m.group(2))[1], s)
        s_ref[0] = s
        s = re.sub(r"(?<![\w\-/])(T2a|T[1-8])\b(?![\w\-])", t_rep, s)
        # veri alan adları (R2): kablocu için 'kayıtta'
        s = re.sub(r"(?:\b[\w\-]+\.json\s+)?\b(?:s1_boy|kesit_not|uc_turu)\b(?:['’][a-zçğıöşü]+)?(?:\s+alanında)?", "kayıtta", s)
        # üçüncü tur (U10): "kopruler.Yıldız barası · GND.yerlesim" gibi boşluklu alan yolu da tümüyle gider
        s = re.sub(r"(?:\byerleşim\s+)?(?:\bkayıtta\s+)?\bkopruler\.[^,;)]*?\.[a-z_]+\b", "yerleşim kayıtta", s)
        s = re.sub(r"\bkopruler\.[^\s,;)]*(?:\s·\s[^\s,;)]*)?", "kayıtta", s)
        s = re.sub(r"\bkablo-kurali-notu(?::\d+)?", "kayıtta", s)
        s = re.sub(r"['‘’]konnektor['’]", "konnektör", s)
        s = re.sub(r"\bmain\s+(?=kayıt)", "", s)
        s = re.sub(r"\bkayıtta kayıtta\b", "kayıtta", s)
        s = re.sub(r"\bÖ4 \(elde taşınan acil stop\)", "elde taşınan acil stop", s)
        s = re.sub(r"\bÖ4\b", "el acil stopu", s)
        s = re.sub(r"\bPH\b\s*", "", s)
        s = re.sub(r"(?<![\d,.])\b(?:[1-9]|[12]\d|3[01])\.1[0-2](?:\.\d{4})?\b(?![.,]\d)", " ", s)
        return s

    @staticmethod
    def _son_temizlik(s):
        # iç içe parantez yok: içteki parantez virgüle çevrilir
        for _ in range(4):
            yeni = re.sub(r"\(([^()]*)\(([^()]*)\)([^()]*)\)", lambda m: "(%s, %s%s)" % (m.group(1).rstrip(), m.group(2).strip(), m.group(3)), s)
            if yeni == s:
                break
            s = yeni
        s = re.sub(r"\(\s*,\s*", "(", s)
        s = re.sub(r",\s*,", ",", s)
        s = re.sub(r",\s*\.", ".", s)
        s = re.sub(r"([;:(]\s*)ile\s+", r"\1", s)
        s = re.sub(r"(,\s*)ile\s+(?=[a-zçğıöşü])", r"\1", s)
        s = re.sub(r"\bve:\s", "ve ", s)
        # ikinci düzeltme turu (İÇERİK): satın alma durumu, adres, eski cinsiyet adı, yazım ve birim birliği (dil#21, #24, #27, #29; güvenlik#14)
        s = re.sub(r"(sinyal teli 22 AWG listede), fiyat bekliyor", r"\1", s)
        s = re.sub(r"\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|io)/[^\s;:)]*:?\s*", "", s)
        s = s.replace("XT60E-F erkek panel girişinin", "şarj girişi konnektörünün")
        s = re.sub(r"\s*\(fiyat bekliyor\)", "", s)
        s = s.replace("yol 'taban güç panelinden' çizildi; bunu regülatör → ekran boyu sayar, kutu → regülatör ayrı (G20)",
                      "Bu boy regülatörden ekrana kadardır; sigorta kutusundan regülatöre giden parça G20'dir")
        # üçüncü tur (U9, kural 1): ana anahtar ON / OFF; röle kontağı "çekili"; "açık" yalnız açık devre
        s = re.sub(r"\b([Aa]na anahtar|[Aa]nahtar)(ı)? (?:kapalıyken|KAPALIYKEN)", r"\1\2 OFF iken", s)
        s = re.sub(r"\b([Aa]na anahtar|[Aa]nahtar)(ı)? (?:açıkken|AÇIKKEN)", r"\1\2 ON iken", s)
        s = re.sub(r"\b((?:[Rr]öle )?K[12]) kapalıyken", r"\1 çekiliyken", s)
        s = re.sub(r"\b([Aa])nahtar AÇIK kalmalı", r"\1nahtarı ON (devrede) kalmalı", s)
        for _e, _y in (("kolektör", "kollektör"), ("PSRAM'siz", "PSRAM'sız"), ("kağıt", "kâğıt"), ("ucunundu", "ucuna aitti"),
                       ("deneme sıkışı", "deneme sıkması"), ("ana anahtar kapalıyken", "ana anahtar OFF iken"),
                       ("ana anahtarı kapat", "ana anahtarı OFF yap")):
            s = s.replace(_e, _y)
        # kapanış turu: tarih silinince kalan kırık ek ("; 'den beri koruyan") ve G20 "modelde yok" (veri#4, #7)
        s = re.sub(r"(^|[\s;,(])['’](?:n?den|n?dan|ten|tan) beri\s+", r"\1", s)
        s = re.sub(r"\byeri modelde yok\s*\(model [^()]*\)", "yeri kayıtta yok (CAD çiziminde henüz yok)", s)
        s = re.sub(r"\bmodelde yok\b", "CAD çiziminde yok", s)
        s = re.sub(r"(?<![A-Za-z0-9,.])(\d+(?:,\d+)?)(V|W|mm)\b", r"\1 \2", s)
        s = re.sub(r"~\s?(?=\d)", "≈ ", s)
        s = re.sub(r"(?<![A-Za-z0-9])([1-9]\d*)x(\d+)(?![A-Za-z0-9])", "\\1×\\2", s)
        s = re.sub(r"\(\s*\)", "", s)
        s = re.sub(r"\s+([,;.:)])", r"\1", s)
        s = re.sub(r"([,;:])(?:\s*[,;:])+", r"\1", s)
        # yinelenen sözcük / söz öbeği ("1N4007 1N4007", "seri seri", "tezgâh … tezgâh …")
        s = re.sub(r"\b((?:[\wçğıöşüÇĞİÖŞÜ'’\-]+\s+){1,4}[\wçğıöşüÇĞİÖŞÜ'’\-]+)\s+\1\b", r"\1", s)
        s = re.sub(r"\b(?!(?:tek|ayrı|bir|iki|yavaş|azar|teker)\b)([A-Za-zçğıöşüÇĞİÖŞÜ][\wçğıöşüÇĞİÖŞÜ\-]{2,})\s+\1\b", r"\1", s)
        s = re.sub(r"\s{2,}", " ", s).strip()
        return s

    def sade(self, metin):
        if not isinstance(metin, str):
            return metin, []
        refs = []
        s = ad_temizle(metin)
        s = self._on_islem(s, refs)
        s, maske = self._maskele(s)
        onceki = None
        while onceki != s:
            onceki = s
            s = re.sub(r"\(([^()]*)\)", lambda m: self._parantez(m, refs), s)
        s = self._guclu(s, refs)
        s = self._kodlar(s, refs)
        # temizlik
        s = re.sub(r"\(\s*[;,:]*\s*\)", " ", s)
        s = re.sub(r"\(\s*(?:[;,:]|/(?=\s))\s*", "(", s)
        s = re.sub(r"\s*[;,:]\s*\)", ")", s)
        s = re.sub(r"\s+([,;.:)])", r"\1", s)
        s = re.sub(r"\(\s+", "(", s)
        s = re.sub(r"([,;:])(?:\s*[,;:])+", r"\1", s)
        s = re.sub(r"([.;,])\s*:", r"\1", s)
        s = re.sub(r"\s{2,}", " ", s).strip()
        s = re.sub(r"^[,;:.\s]+|[,;:\s]+$", "", s)
        s = re.sub(r"\b(kaynak|karar|kural|bkz\.?)\s*:\s*(?=[.;,)]|$)", "", s).strip(" ,;:")
        s = self._sigorta(s)
        s = self._son_temizlik(s)
        s = re.sub(r"^[,;:.\s]+|[,;:\s]+$", "", s)
        s = re.sub("(\\d+)", lambda m: maske[int(m.group(1))], s)
        s = re.sub(r"(^|[.!?]\s+)(montaj rehberi|masa denemesi|kayıtlı karar|kayda|kayıt|eski döküm|tezgâh kısa|el acil|omuz)",
                   lambda m: m.group(1) + m.group(2)[0].upper() + m.group(2)[1:], s)
        tekil = []
        for r in refs:
            r = r.strip(" ,;:()")
            if r and r not in tekil:
                tekil.append(r)
        return s, tekil

    def gorunen_ekle(self, d, alanlar, kaynak_alani="kaynak"):
        """d içine 'gorunen' {alan: sade metin | [sade metin]} ve 'gorunen_kaynak' [çıkarılanlar] ekler."""
        if not isinstance(d, dict):
            return d
        g = d.get("gorunen") if isinstance(d.get("gorunen"), dict) else OrderedDict()
        refs = list(d.get("gorunen_kaynak") or [])
        for a in alanlar:
            v = d.get(a)
            if isinstance(v, str):
                g[a], r = self.sade(v)
                refs += r
            elif isinstance(v, list) and all(isinstance(x, str) for x in v):
                g[a] = []
                for x in v:
                    t, r = self.sade(x)
                    g[a].append(t)
                    refs += r
        kv = d.get(kaynak_alani)
        if isinstance(kv, str):
            refs.append(kv)
        elif isinstance(kv, list):
            refs += [x for x in kv if isinstance(x, str)]
        d["gorunen"] = g
        d["gorunen_kaynak"] = list(OrderedDict.fromkeys(x for x in refs if x))
        return d


# ---------- kart-ek.json (içerik ajanının kart ekleri; yoksa / yarımsa sessizce boş) ----------
def kart_ek_oku():
    yol = os.path.join(KAYNAK, "kart-ek.json")
    if not os.path.exists(yol):
        return {}
    try:
        with open(yol, encoding="utf-8") as fh:
            d = json.load(fh)
    except Exception as e:      # yarım yazılmış dosya üretimi durdurmaz
        R.uyari("kaynak/kart-ek.json okunamadı, yok sayıldı (%s)" % e)
        return {}
    k = d.get("kablolar") if isinstance(d, dict) else None
    if not isinstance(k, dict):
        R.uyari("kaynak/kart-ek.json'da 'kablolar' sözlüğü yok, yok sayıldı")
        return {}
    return k


def _sozluk(v):
    return v if isinstance(v, dict) else {}


def _liste(v):
    if isinstance(v, list):
        return [x for x in v if isinstance(x, dict) and x.get("metin")]
    return []


# ---------- sonlandırma metnini uçlara bölme (K3) ----------
_DURAK = {"ucu", "ucun", "ucunda", "uca", "uçta", "uç", "tarafı", "tarafında", "kartı", "kartın", "kartında", "girişi", "girişine",
          "çıkışı", "çıkışına", "noktası", "modülün", "modülü", "kendi", "kablo", "kabloya", "kablosu", "lehim", "makaron",
          "pabuç", "halka", "vidalı", "klemens", "klemensi", "sarı", "mavi", "kırmızı", "siyah", "üstünde", "üstüne", "dibinde",
          "saplama", "saplamada", "saplamasına", "sonra", "önce", "aynı", "yalnız", "bir", "iki", "her", "için"}


def _kokler(metin):
    out = set()
    for w in re.findall(r"[0-9A-Za-zÇĞİÖŞÜçğıöşü+\-]+", (metin or "").lower()):
        if len(w) < 3 or w in _DURAK:
            continue
        out.add(w[:4] if len(w) >= 4 else w)
    return out


def _bolum_ayir(metin):
    """';' ile ayır ama parantez içinde ayırma."""
    out, cur, d = [], "", 0
    for ch in metin or "":
        if ch == "(":
            d += 1
        elif ch == ")":
            d = max(0, d - 1)
        if ch == ";" and d == 0:
            if cur.strip():
                out.append(cur.strip())
            cur = ""
            continue
        cur += ch
    if cur.strip():
        out.append(cur.strip())
    return out


_TUR_KELIME = {
    "lehim": ("lehim",), "konnektor": ("başlı", "jumper", "dişi", "fiş", "konnektör"),
    "pabuc": ("pabuç",), "bara-pabuc": ("pabuç",),
    "klemens-508": ("klemens",), "modul-vidali": ("klemens", "vida"), "bts-guc": ("klemens",), "sigorta-kutusu": ("klemens", "kutu"),
}


def _parca_kokleri(u, takma=True):
    """Bir ucun parça adı kökleri (R7: bölme yalnız parça adına göre; nokta adı tek başına uca bağlamaz)."""
    pk = _kokler(parantezsiz(u["parca"]).replace("Type-C", "USB-C")) | _kisa_kokler(parantezsiz(u["parca"]))
    if u["parca"] == "Anahtarlı bara":
        pk |= {"bara"}
    if u["parca"] == "Yıldız barası":
        pk |= {"yıld", "bara"}
    if u["parca"].startswith("Sigorta kutusu"):
        pk |= {"f1", "f3", "f4", "f5", "f6", "sigo", "kutu"}
    for on, on_takma in (("HC-SR04", "sona"), ("JGB37", "moto"), ("BTS7960", "bts"), ("PCA9685", "pca"), ("XL4016", "xl"),
                      ("Raspberry Pi", "pi"), ("Acil stop mantar", "mant")):
        if u["parca"].startswith(on) and (takma or on != "JGB37"):
            pk.add(on_takma)
    pk |= set(u.get("ek_kokler") or ())
    return pk


def _kisa_kokler(metin):
    """İki harfli büyük harfle başlayan kısaltmalar (XL, Pi): parça adı eşleşmesinde sayılır (_kokler 3 harften kısayı atar)."""
    return {w.lower() for w in re.findall(r"(?<![\w])([A-Z][A-Za-z])(?![\wçğıöşü])", metin or "")}


def _kok_eslesme(kb, pk):
    """Metin köklerinden kaçı parça köklerinden birine uyar (biri öbürünün başıysa: 'bts' ~ 'bts7')."""
    def uyar(a, b):
        if a == b:
            return True
        kisa, uzun = (a, b) if len(a) <= len(b) else (b, a)
        return len(kisa) >= 2 and uzun.startswith(kisa) and uzun[len(kisa)].isdigit()
    return sum(1 for a in kb if any(uyar(a, b) for b in pk))


def sonlandirma_uclara(c, uclar_list):
    """c['sonlandirma'] metnini uçlara dağıtır → ({(damar_idx, yan): [bölüm]}, [genel bölümler]).

    İkinci düzeltme turu (R7): bölüm önce PARÇA ADINA göre uca bağlanır; yalnız tek fiziksel tarafın (A ya da B)
    uçlarına uyan bölüm o uçlara gider. '→' zinciri her iki tarafı anlatıyorsa parçalarına ayrılır. Parça adı geçmeyen
    bölümde uç türü sözcüğü ('klemens', 'jumper') yalnız tek tarafın uçlarına uyuyorsa (ya da kablonun bütün uçları
    aynı türdeyse) kullanılır. Nokta adı (M+, OUT−) tek başına uca bağlamaz. Kalan her bölüm 'kablonun genel
    sonlandırması' olarak bir kez gösterilir, hiçbir uca yapıştırılmaz."""
    bolumler = _bolum_ayir(c.get("sonlandirma"))
    atama = defaultdict(list)
    genel = []
    eslesen_herhangi = set()
    bekleyen_obur = []
    # JGB37'nin takma adı ('motor') yalnız baştaki "X ucu" kalıbında; cümle içindeki 'iki motor' parçayı göstermez (M01–M04)
    kokler = {key: _parca_kokleri(u, takma=False) for key, u in uclar_list}
    kokler_bas = {key: _parca_kokleri(u) for key, u in uclar_list}
    taraf = {key: u.get("taraf") for key, u in uclar_list}
    tum = [key for key, _ in uclar_list]

    parca_of = {key: u.get("parca") for key, u in uclar_list}

    def tek_taraf(keys):
        """Bölüm tek bir fiziksel tarafın ya da tek bir parçanın uçlarına uyuyor (A02: düğüm kartı iki damarda iki ayrı yanda)."""
        return bool(keys) and (len({taraf[k] for k in keys}) == 1 or len({parca_of[k] for k in keys}) == 1)

    def ata(keys, b):
        for key in keys:
            if b not in atama[key]:
                atama[key].append(b)
            eslesen_herhangi.add(key)

    def parca_eslesen(b):
        """Parça adına göre en çok uyan uçlar (boş: parça adı geçmiyor)."""
        bl = b.lower()
        bas = re.match(r"^([^\s:;,()]+(?:\s[^\s:;,()]+)?)\s(?:ucu|ucunda|tarafı)\b", bl)
        if bas:
            kbas = _kokler(bas.group(1)) | _kisa_kokler(b.split()[0] if b.split() else "")
            t = [key for key in tum if _kok_eslesme(kbas, kokler_bas[key])]
            if t:
                return t
        kb = _kokler(b.replace("Type-C", "USB-C")) | _kisa_kokler(b)
        puan = {key: _kok_eslesme(kb, kokler[key]) for key in tum}
        en = max(puan.values()) if puan else 0
        return [key for key, n in puan.items() if n == en] if en else []

    def grup_eslesen(b):
        """Yüz grubu köklerinden yalnız bir tarafta geçenler; en az iki kök uymalı (zayıf eşleşme uca bağlamaz)."""
        kb = _kokler(b.replace("Type-C", "USB-C"))
        tg = {}
        for t_ in ("A", "B"):
            tg[t_] = set()
            for key, u in uclar_list:
                if u.get("taraf") == t_:
                    tg[t_] |= _kokler((u.get("grup") or "").replace("Type-C", "USB-C"))
        ayirt = {t_: tg[t_] - tg["B" if t_ == "A" else "A"] for t_ in tg}
        puan = {t_: len(kb & ayirt[t_]) for t_ in ayirt}
        en = max(puan.values()) if puan else 0
        kazanan = [t_ for t_, n in puan.items() if n == en]
        if en < 2 or len(kazanan) != 1:
            return []
        return [key for key in tum if taraf[key] == kazanan[0]]

    def tur_eslesen(b):
        bl = b.lower()
        return [key for key, u in uclar_list if any(k in bl for k in _TUR_KELIME.get(u["tur"], ()))]

    for b in bolumler:
        bl = b.lower()
        if re.search(r"\biki uç(?:ta|un)?\b|iki uç fişli|kendi fişleri|\biki kart aras", bl):
            ata(tum, b)
            continue
        if re.match(r"^öbür uç", bl):
            bekleyen_obur.append(b)
            continue
        if re.match(r"^boyundan\b", bl):        # döşeme notu, bir uca ait değil
            genel.append(b)
            continue
        # hat sigortası yuvası bölümü yalnız yuvanın durduğu uca
        if re.search(r"\byuva kuyru|sigorta\w* yuvas", bl) and any(u.get("kaynak_ucu") for _, u in uclar_list):
            ata([key for key, u in uclar_list if u.get("kaynak_ucu")], b)
            continue
        if re.match(r"^kart (?:ucu|klemens)", bl):
            tk = [key for key, u in uclar_list if "kart" in parantezsiz(u["parca"]).lower()]
            if tek_taraf(tk):
                ata(tk, b)
                continue
        t = parca_eslesen(b)
        if t and tek_taraf(t):
            ata(t, b)
            continue
        # '→' zinciri iki tarafı anlatıyor: her halka kendi parçasına
        halkalar = [x.strip() for x in re.split(r"\s*→\s*", b) if x.strip()]
        if len(halkalar) > 1:
            kalan_h = []
            for h in halkalar:
                th = parca_eslesen(h)
                if th and tek_taraf(th):
                    ata(th, h)
                else:
                    kalan_h.append(h)
            if len(kalan_h) < len(halkalar):
                genel.extend(kalan_h)
                continue
        if t:                                     # parça adı iki tarafta da geçiyor: belirsiz
            genel.append(b)
            continue
        # parça adı geçmiyor: ucun yüz grubundaki AYIRT EDİCİ sözcükler ('test kartı', 'USB-C') tek tarafı gösteriyorsa
        tg = grup_eslesen(b)
        if tg and tek_taraf(tg):
            ata(tg, b)
            continue
        tt = tur_eslesen(b)
        if tt and (tek_taraf(tt) or len(tt) == len(tum)):
            ata(tt, b)
            continue
        genel.append(b)
    for b in bekleyen_obur:
        kalan = [key for key in tum if key not in eslesen_herhangi]
        if kalan and tek_taraf(kalan):
            ata(kalan, b)
        else:
            genel.append(b)
    return atama, genel


# ---------- ara elemanlar (K6) ----------
def ara_elemanlari(X, c, dm, et, dmodel):
    """Damarın üstündeki seri / uçtaki elemanlar (sigorta yuvası, direnç, diyot)."""
    out = []
    ak = dm.get("ara_koruyucu")
    if ak:
        k = X.kor[ak]
        tur = {"sigorta": "sigorta", "direnc": "direnç"}.get(k.get("tur"), k.get("tur"))
        if tur == "sigorta":
            deger = "%s A" % sayi(k.get("akim_a"))
            kontrol = {"beklenen": "sigorta takılı değilken yuvanın iki kuyruğu arası açık devre (OL); her kuyruk kendi kablosunun ucuyla ≈ 0 Ω",
                       "not": "süreklilik ölçümünde sigorta takma: yuvanın iki kuyruğunu ayrı ayrı ölç, ölçü ucunu yuvaya zorlama",
                       "sinif": "oneri"}
            nasil = "yuvanın bir kuyruğu pabuçla saplamaya, öbür kuyruğu kablonun teline lehim + makaron"
        else:
            deger = "100 kΩ" if "100 kΩ" in (k.get("ad") or "") else (k.get("ad") or "")
            kontrol = {"beklenen": "≈ 100 kΩ (pabuç ile arayüz kartı ucu arasında); tolerans kayıtta yok, ±%5 mühendislik çıkarımı",
                       "not": "pabuç saplamaya takılmadan ölç; takılıysa ana anahtar devresi ölçüme karışır", "sinif": "oneri"}
            nasil = "direncin bir bacağı tele lehim + makaron, öbür bacağı pabuç kovanına sıkılıp lehimlenir"
        out.append({"tur": tur, "deger": deger, "ad": k.get("ad"), "koruyucu": ak, "uc": dm.get("ara_uc"),
                    "baglanti": "seri", "yer": k.get("yer") or dm.get("ara"), "nasil": dm.get("ara") or nasil,
                    "nasil_sinif": "kayit", "kaynak": [k.get("kaynak")] if k.get("kaynak") else [],
                    "yuz": (X.ara_eleman.get(ak) or {}).get("parca"), "kontrol": kontrol, "sinif": "kayit"})
    nt = dm.get("not") or ""
    m = re.search(r"(\d+(?:,\d+)?)\s*kΩ seri", nt)
    if m:
        uc = "b" if X.D[dm["b"]]["parca"] == "ESP32" else "a" if X.D[dm["a"]]["parca"] == "ESP32" else None
        out.append({"tur": "direnç", "deger": "%s kΩ" % m.group(1), "ad": "%s kΩ seri direnç" % m.group(1), "koruyucu": None,
                    "uc": uc, "baglanti": "seri", "yer": "ESP32 pinine yakın" if "pine yakın" in nt else None,
                    "nasil": "ESP32 ucuna yakın yerde teli kes, %s kΩ direnci araya lehimle, makaronla kapat" % m.group(1),
                    "nasil_sinif": "oneri", "kaynak": ["planlama/adim3/pin-haritasi.md D6", "kablolar.json damar notu"],
                    "kontrol": {"beklenen": "≈ %s kΩ (A↔B; bip ötmez)" % m.group(1), "not": "direnç kademesinde ölç", "sinif": "oneri"},
                    "sinif": "kayit"})
    if "1N5819" in nt:
        uc = None           # diyot telin üstünde; hangi uca yakın olduğu kayıtta yok
        yer_bilinmiyor = "kayıtta yok" in nt or "yeri" in nt and "yok" in nt
        out.append({"tur": "diyot", "deger": "1N5819", "ad": "1N5819 Schottky diyot (seri)", "koruyucu": None, "uc": uc,
                    "baglanti": "seri",
                    "yon": "anot hub (Pi) tarafında, katot ESP32 tarafında" if c.get("devre") == "USB" else
                           "anot çevre 5 V tarafında, katot ESP32 VIN tarafında",
                    "yer": None if yer_bilinmiyor else ("VBUS damarında" if c.get("devre") == "USB" else None),
                    "yer_sinif": "bilinmiyor" if yer_bilinmiyor else "kayit",
                    "nasil": c.get("sonlandirma") if c.get("devre") == "USB" else None,
                    "nasil_sinif": "kayit" if c.get("devre") == "USB" else "bilinmiyor",
                    "kaynak": ["kablolar.json damar notu"],
                    "kontrol": {"beklenen": "diyot kademesinde anot → katot (kırmızı uç anotta) ≈ 0,15–0,45 V; ters yönde OL; "
                                            "direnç kademesinde bip ötmeyebilir",
                                "not": "Schottky ileri gerilimi mühendislik çıkarımı", "sinif": "oneri"},
                    "sinif": "kayit"})
    if c["kimlik"] == "G11" and et == "G11.1":
        out.append({"tur": "direnç", "deger": "5,6 Ω", "ad": "ön şarj direnci 5,6 Ω (ön şarj kartında)", "koruyucu": None,
                    "uc": "a" if X.D[dm["a"]]["parca"] == "Ön şarj kartı" else "b", "baglanti": "seri (kablonun ucunda, kart üstünde)",
                    "yer": "ön şarj kartı ucu: telin ucu 5,6 Ω taş direncin bacağına lehimli",
                    "nasil": "5,6 Ω taş direncin bacağına hat üstünde lehim + makaron", "nasil_sinif": "kayit",
                    "kaynak": ["kablolar.json G11 sonlandirma", "anahtarlar.K2-kontak"],
                    "kontrol": {"beklenen": "direnç bacağı ↔ bara ucu ≈ 0 Ω (bip); K2'nin NO pimi ↔ bara ucu ≈ 5,6 Ω",
                                "not": "ölçüyü hangi noktadan aldığına bak", "sinif": "oneri"},
                    "sinif": "kayit"})
    for an in X.kab.get("anahtarlar", {}).values():
        gd = an.get("geri_tepme_diyodu")
        if gd and gd.get("kablo") == c["kimlik"] and (dm["a"] in (gd.get("katot_dugumu"), gd.get("anot_dugumu"))
                                                         or dm["b"] in (gd.get("katot_dugumu"), gd.get("anot_dugumu"))):
            uc = "a" if dm["a"] in (gd.get("katot_dugumu"), gd.get("anot_dugumu")) else "b"
            out.append({"tur": "diyot", "deger": gd.get("parca"), "ad": "%s geri tepme diyodu (bobine ters paralel)" % gd.get("parca"),
                        "koruyucu": None, "uc": uc, "baglanti": "paralel (bobin uçları arasında, kablonun ucunda)",
                        "yon": gd.get("yon"), "yer": gd.get("yer"), "yer_sinif": "kayit",
                        "nasil": gd.get("yer"), "nasil_sinif": "kayit", "kaynak": [gd.get("kaynak")] if gd.get("kaynak") else [],
                        # ikinci düzeltme turu (R8): diyot bobine paraleldir; lehimden sonra diyot kademesi bobini okur, OL çıkmaz
                        "kontrol": {"beklenen": "telin A↔B sürekliliğini etkilemez (≈ 0 Ω, bip). Diyodun yönü aşama 1'de ölçüldü; şimdi gözle "
                                                "ve kapı 6'daki diyot bacağı satırıyla: çizgili uç (katot) bobinin + tarafında",
                                    "not": "soketteyken diyot kademesi bobini okur, OL çıkmaz; ileri gerilim mühendislik çıkarımı",
                                    "sinif": "oneri"},
                        "sinif": "kayit"})
    return out


# ---------- ana işlev ----------
def arayuz_alanlari(X, model, kart_ek):
    S = Sadelestirici(X)
    kablolar = model["kablolar"]
    KM = {k["kimlik"]: k for k in kablolar}
    PM = {p["ad"]: p for p in model["parcalar"]}
    ks = X.kab.get("kesit_kurali", {})
    ortam = ks.get("ortam", {})
    tablo = {t["awg"]: t for t in ks.get("tablo", [])}
    istisnalar = {i["ad"]: i for i in ks.get("istisnalar", [])}

    # --- gösterim adları (K1)
    demetler = list(X.kab.get("demet_sirasi", [])) or sorted({k["demet"] for k in kablolar})
    sigorta_g = OrderedDict()
    for f in ("F1", "F2", "F3", "F4", "F5", "F6"):
        a = (X.kor.get(f) or {}).get("akim_a") if f != "F2" else SIGORTA_F2["akim_a"]
        sigorta_g[f] = "%s sigortası (%s A)" % (f, sayi(a)) if a is not None else "%s sigortası" % f
    for k2, v in X.kor.items():
        if k2.startswith("hat-"):
            sigorta_g[k2] = "%s (%s A)" % (re.sub(r"\s*\d+(?:,\d+)?\s*A\b.*$", "", v.get("ad") or k2).strip(), sayi(v.get("akim_a")))
    model["gosterim"] = {
        "demet": OrderedDict((d, demet_gosterim(d)) for d in demetler),
        "bolge": OrderedDict((b.get("ad"), demet_gosterim(b.get("ad"))) for b in (model.get("konum") or {}).get("bolgeler", [])
                             if isinstance(b, dict) and b.get("ad")),
        "sigorta": sigorta_g,
        "role": {"K1": "K1 rölesi", "K2": "K2 rölesi"},
        "asama": "aşama N: bu rehberin 13 iş aşaması; montaj rehberinin adım kodları görünmez, gerekirse 'montaj rehberi adım N'",
        "terim_satiri": "F1–F6 sigortadır; aşama numaraları bu rehberin iş sırasıdır.",
        "sinif": "oneri",
    }

    # --- üst düzey metinler
    for g in model["genel_kurallar"]:
        S.gorunen_ekle(g, ("kural",))
    for t in model["uc_turleri"].values():
        S.gorunen_ekle(t, ("ad", "kisa", "nasil", "malzeme", "not", "iletken_not"), kaynak_alani="tarif_kaynak")
    for a in model["asamalar"]:
        S.gorunen_ekle(a, ("ad", "amac", "nerede", "sira_gerekcesi", "adim_notlari"))
        # aşama adındaki parantez yalnız montaj rehberi adım kodlarıdır ("(F3)", "(rehber B2b, B3)")
        m_ad = re.match(r"^(.*?)\s*\((?:rehber\s)?[A-Z]\d[a-z]?(?:,\s*[A-Z]\d[a-z]?)*\)\s*$", a["ad"] or "")
        if m_ad:
            a["gorunen"]["ad"] = S.sade(m_ad.group(1))[0]
        for r in a["rehber_adimlari"]:
            r["gosterim"] = "montaj rehberi adım %s" % r["no"]
        for s in a["kablolar"]:
            s["demet_ad"] = demet_gosterim(s["demet"])
            s["gorunen"] = {"ad": S.sade(s["ad"])[0]}
    for g in model["kapilar"]:
        S.gorunen_ekle(g, ("ad", "gecmezse"))
        for o in g["olcumler"]:
            S.gorunen_ekle(o, ("ne", "nereden", "nereye", "beklenen", "kademe", "not"))
            b = o["gorunen"].get("beklenen") or ""
            if re.search(r"kablolar\.md|rehberde değil", o.get("beklenen") or "") or (not b and o.get("beklenen")):
                o["gorunen"]["beklenen"] = "rehberde yok: dur, proje sorumlusuna sor"
    acik = model["acik"]
    for c in acik["celiskiler"]:
        S.gorunen_ekle(c, ("konu", "a", "b", "kablocuya_etkisi"), kaynak_alani="kaynaklar")
    for y in acik["kayitta_yok"]:
        S.gorunen_ekle(y, ("konu", "metin"))
    for t in acik["teyitler"]:
        S.gorunen_ekle(t, ("metin",))
    hz = model["hazirlik"]
    for t in hz["teslimde"]:
        S.gorunen_ekle(t, ("metin",))
    for t in hz.get("teslimde_dur") or []:
        S.gorunen_ekle(t, ("metin",))
    S.gorunen_ekle(hz["olcum_kurali"], ("metin",))
    S.gorunen_ekle(hz["etiket_malzemesi"], ("metin",))
    S.gorunen_ekle(hz["etiket_bicimi"], ("kural", "ornek"))
    S.gorunen_ekle(hz["uc_malzemesi"], ("pabuc_hesap", "pabuc_ham"))
    S.gorunen_ekle(hz["makaron"], ("set_kaynak", "eksik_renk_onerisi", "hesap"))
    S.gorunen_ekle(hz, ("kesilmeyenler_aciklama",), kaynak_alani="-")

    # --- akü tarafı ağlar (ana anahtar kapalıyken canlı): aku+'tan ana anahtardan geçmeden ulaşılanlar
    kenar = defaultdict(list)
    for kid2, v in list(X.kor.items()) + list(X.kab.get("anahtarlar", {}).items()):
        if kid2 == "ana-anahtar":
            continue
        for cx in v.get("cikis") or []:
            if v.get("giris"):
                kenar[v["giris"]].append(cx)
    canli_ag = {"aku+"}
    yigin = ["aku+"]
    while yigin:
        a = yigin.pop()
        for b in kenar.get(a, []):
            if b not in canli_ag:
                canli_ag.add(b)
                yigin.append(b)

    # --- fiziksel uç kullanımı (ortak uç, K6)
    fiz = defaultdict(list)       # (parca, uc_no | dugum) → [damar etiketi]
    for p in model["parcalar"]:
        for yu in p["yuz_uclari"]:
            if yu["uc_no"] is not None and yu["kullanan"]:
                fiz[(p["ad"], yu["uc_no"])] = list(yu["kullanan"])
    for k in kablolar:
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                if u["yuz_uc"].get("uc_no") is None:
                    fiz[(u["parca"], "dugum:" + u["dugum"])].append(d["etiket"])
    kablo_of = {d["etiket"]: k["kimlik"] for k in kablolar for d in k["damarlar"]}

    # --- bara yığınları (K5): köprüler dahil tam liste; sıra öneri (12 AWG pabuçlar, köprü dahil, altta)
    def pabuc_iletken(X, c, dm, yan, u):
        """Pabucun sıkıldığı iletken: (tür, awg, metin)."""
        if dm.get("ara_uc") == yan and dm.get("ara_koruyucu") and X.kor[dm["ara_koruyucu"]].get("tur") == "sigorta":
            return "sigorta yuvası kuyruğu", 16, "sigorta yuvasının 16 AWG kuyruğu"
        kuy = (dm.get("uc_kuyrugu") or {}).get(yan) or {}
        if kuy.get("pabuc"):
            return "direnç bacağı", None, "direnç bacağı (pabuç kovanına lehim)"
        if kuy.get("awg"):
            return "ara parça", kuy["awg"], "%s AWG ara parça" % kuy["awg"]
        awg = (c.get("kesit") or {}).get("awg")
        return "kablo teli", awg, ("kablonun %s AWG teli" % awg) if awg else "kablonun teli"

    bara_yigin = {}            # (dugum, saplama) → liste
    for bara, kop in bara_kopruleri(X.kt).items():
        parca = X.D[bara]["parca"]
        n = len(kop["yerlesim"])
        for sap in sorted(kop["yerlesim"], key=int):
            s = int(sap)
            ogeler = []
            for j, ref in enumerate(kop["yerlesim"][sap]):
                kid, _, dad = ref.partition("/")
                c = X.kablo[kid]
                i, dm = next((i, x) for i, x in enumerate(c["damarlar"]) if x["ad"] == dad and bara in (x["a"], x["b"]))
                yan = "a" if dm["a"] == bara else "b"
                mu = KM[kid]["damarlar"][i]["uclar"][yan]
                tur, awg, metin = pabuc_iletken(X, c, dm, yan, mu)
                pb = mu["sonlandirma"]["pabuc"] or {}
                ogeler.append({"tur": "damar", "kim": "%s.%d" % (kid, i + 1), "kablo": kid, "damar": "%s.%d" % (kid, i + 1),
                               "damar_ad": dad, "iletken": tur, "awg": awg, "iletken_metni": metin,
                               "pabuc_renk": pb.get("renk"), "kayit_sira": j + 1, "sinif": "kayit"})
            for a2, b2 in ((s - 1, s), (s, s + 1)):
                if 1 <= a2 and b2 <= n:
                    kis = kisaltma_bara(parca, a2)[0]
                    ogeler.append({"tur": "kopru", "kim": "köprü %s%d–%s%d" % (kis, a2, kis, b2), "kablo": None, "damar": None,
                                   "damar_ad": None, "iletken": "bara köprüsü", "awg": kop["awg"],
                                   "iletken_metni": "%s AWG %s köprü (≈ %d mm)" % (kop["awg"], kop["renk"], kop["boy_mm"]),
                                   "pabuc_renk": "sarı", "kayit_sira": None, "sinif": "oneri"})
            # sıralama: kalın iletken altta; aynı kalınlıkta önce köprü, sonra kayıttaki sıra
            def anahtar(o):
                awg = o["awg"] if o["awg"] else 99
                return (awg, 0 if o["tur"] == "kopru" else 1, o["kayit_sira"] or 0)
            ogeler.sort(key=anahtar)
            for idx, o in enumerate(ogeler):
                o["sira"] = idx + 1
            bara_yigin[(bara, s)] = ogeler
    yigin_kurali = {"metin": "Kayıt köprülerin yığındaki yerini vermiyor; 12 AWG pabuçlar (köprü uçları dahil) altta, "
                             "sonra incelen kesitler; aynı kesitte kayıttaki sıra. Üste düz pul + yaylı pul + somun. En çok 4 pabuç.",
                    "sinif": "oneri"}

    # --- kablolar
    for k in kablolar:
        kid = k["kimlik"]
        c = X.kab_kablo[kid] if hasattr(X, "kab_kablo") else X.kablo[kid]
        ke = _sozluk(kart_ek.get(kid))
        k["demet_ad"] = demet_gosterim(k["demet"])
        k["koruma"]["gosterim"] = (sigorta_g.get(k["koruma"]["kimlik"]) or
                                   (("%s (%s)" % (k["koruma"]["ad"], k["koruma"]["akim_metin"])) if k["koruma"]["kimlik"] and k["koruma"]["akim_metin"]
                                    else k["koruma"]["ad"]))
        S.gorunen_ekle(k["koruma"], ("ad", "yer"))
        for r in k["rehber"]:
            r["gosterim"] = "montaj rehberi adım %s" % r["no"]
        # görünen metinler
        k["kesit_not"] = k["kesit"].get("not")
        S.gorunen_ekle(k, ("ad", "notlar", "eksik", "kesit_not"), kaynak_alani="kaynaklar")
        k.pop("kesit_not")
        S.gorunen_ekle(k["sonlandirma"], ("metin",))
        S.gorunen_ekle(k["boy"], ("not", "kes_metni", "etiket", "yontem"))
        S.gorunen_ekle(k["durum"], ("metin",))
        for t in k["teyitler"]["kisa"] + k["teyitler"]["tam"]:
            S.gorunen_ekle(t, ("metin",))
        if k["hazir"]:
            if isinstance(k["hazir"].get("ek"), dict):
                S.gorunen_ekle(k["hazir"]["ek"], ("ne", "nereden", "nereye", "eksik"))
            if isinstance(k["hazir"].get("kayit"), dict):
                S.gorunen_ekle(k["hazir"]["kayit"], ("tur", "liste"))

        # K8: kablo türü
        malz = c["malzeme"]
        hk = c.get("hazir_kablo") or {}
        if malz == "motor-kablosu":
            tur = ("motor-kendi", "motorun kendi kablosu", "motor-kesilmez")
        elif malz == "servo-uzatma":
            tur = ("servo-uzatma", "servo uzatması (fabrika JR fişli)", "ek")
        elif malz == "hazir" and re.search(r"kordon", hk.get("tur") or ""):
            tur = ("makaradan", "makaradan kesilir (kordon)", "kes")
        elif malz == "hazir":
            tur = ("hazir", "hazır kablo", "hazir-kesilmez")
        else:
            tur = ("makaradan", "makaradan kesilir", "kes")
        kes_ek = _sozluk(ke.get("kes"))
        if tur[2] == "hazir-kesilmez":
            kes_metni = "hazır kablo, kesilmez · boy ≈ %s (sipariş kontrolü)" % (("%d mm" % k["boy"]["mm"]) if k["boy"]["mm"] else "kayıtta yok")
            if re.search(r"kesil|kesik", c.get("sonlandirma") or "") or re.search(r"kesilir", hk.get("tur") or ""):
                kes_metni = "hazır kablo: boyuna kesilmez, yalnız bir ucu kesilip yapılır (uç kutusuna bak)"
        elif tur[2] == "motor-kesilmez":
            kes_metni = "motorun kendi kablosu: kesilmez; yalnız BTS ucu soyulup klemense girer, motor fişine dokunulmaz"
        elif tur[2] == "ek":
            kes_metni = "servo uzatması kesilmez; boy yetmezse uzatmalar eklenir (EK kutusu)"
        else:
            kes_metni = k["boy"]["kes_metni"]
            if k["boy"]["tahmin"]:
                kes_metni += "; kesme boyu = ölçülen + her uç için 20 mm; ölçü tahmini %30'dan çok aşarsa kesme, proje sorumlusuna sor"
        k["kablo_turu"] = {"kod": tur[0], "ad": tur[1], "kesit_rozeti": tur[1] if malz in ("hazir", "motor-kablosu", "servo-uzatma") else None,
                           "sinif": "kayit"}
        k["kes"] = {"mod": kes_ek.get("mod") or tur[2], "metin": kes_ek.get("metin") or kes_metni,
                    "sinif": kes_ek.get("sinif") or ("oneri" if tur[2] == "kes" and k["boy"]["tahmin"] else "kayit"),
                    "kaynak": "kart-ek.json" if kes_ek.get("metin") else "uret.py (kablolar.json malzeme / boy)",
                    "pay_mm_uc_basi": 20 if (tur[2] == "kes" and k["boy"]["tahmin"]) else None}
        S.gorunen_ekle(k["kes"], ("metin",), kaynak_alani="-")

        # K11: motor kablosunda proje renk kuralı fabrika kablosuna uymaz
        if malz == "motor-kablosu":
            k["iletken_rengi"]["durum"] = "fabrika-kablosuna-uymaz"
            k["iletken_rengi"]["uyari"] = ("proje renk kuralı (+ kırmızı, − siyah) motorun fabrika kablosuna uymaz: motor eksisi BEYAZ, "
                                           "siyah tel enkoder toprağıdır (JGB37-520 veri sayfası; teslimde teyit)")
            k["iletken_rengi"]["uyari_sinif"] = "arastirma"
        else:
            k["iletken_rengi"]["durum"] = "gecerli"
        if k["hazir"] and isinstance(k["hazir"].get("ek"), dict):
            uz = []
            if malz == "motor-kablosu":
                uz.append({"metin": "Damar renkleri veri sayfasında var (1 kırmızı motor +, 2 beyaz motor −, 6 siyah enkoder −): "
                                    "'renk sırası yok' cümlesi bunun yerine geçmez; teslimde kablodan teyit et.",
                           "sinif": "arastirma", "celisen": "hazir.ek.eksik"})
            if kid == "U01":
                uz.append({"metin": "USB 1 projenin CAD kabulüdür: Pi'nin mavi USB 3.0 yığınının üst portu (parça yüzü). "
                                    "Kartta yazmaz; fişe numara etiketi yapıştır.",
                           "sinif": "kayit", "celisen": "hazir.ek.eksik"})
            if kid in ("U03", "U04"):
                uz.append({"metin": "USB %s projenin CAD kabulüdür (parça yüzündeki yer); kartta yazmaz, fişe numara etiketi yapıştır." % kid[-1],
                           "sinif": "kayit", "celisen": "hazir.ek.eksik"})
            k["hazir"]["uzlasma"] = uz

        # K10: ana anahtar kapalıyken canlı
        zin = []
        for z in c.get("besleme_zinciri", []):
            zin += z if isinstance(z, list) else [z]
        artilar = [X.aglar.get(damar_agi(X, dm)[0] or "", {}) for dm in c["damarlar"]]
        canli = bool(zin) and zin[0] == "aku-bms" and "ana-anahtar" not in zin
        # U1 (3. tur): akü ile XT60'ın akü tarafı arasındaki kablo, XT60 ayrılınca da akü gerilimindedir.
        aku_tarafi = canli and any(
            {X.D[dm["a"]]["parca"], X.D[dm["b"]]["parca"]} == {"Akü", "XT60 (akü tarafı)"} for dm in c["damarlar"])
        if aku_tarafi:
            neden, kes_yol, kes_sinif = AKU_TARAFI_CANLI, AKU_TARAFI_KES, "oneri"
        else:
            neden = ("Ana anahtar bu kablonun beslemesinde yok: akü XT60'ta takılıyken bu kablo hep gerilimlidir. "
                     "Enerjiyi kesmek için ana anahtarı OFF yap ve aküyü XT60'tan ayır.") if canli else None
            kes_yol, kes_sinif = "ana anahtarı OFF yap ve aküyü XT60'tan ayır", "kayit"
        k["ana_anahtar_kapaliyken_canli"] = {
            "deger": canli,
            "metin": "ANA ANAHTAR OFF İKEN DE CANLI" if canli else None,
            "neden": neden,
            "enerjiyi_kes": kes_yol,
            "aku_tarafi": aku_tarafi,
            "sinif": "kayit",
            "neden_sinif": kes_sinif if canli else None,
            "enerjiyi_kes_sinif": kes_sinif,
            "zincir_ham": zin}

        # K10: kayıtlı istisna (koruma akımı kablonun düzeltilmiş sınırını aşıyor)
        k["istisna"] = None
        if c.get("kesit_istisna") in istisnalar:
            ist = istisnalar[c["kesit_istisna"]]
            bolge = c.get("bolge")
            if not bolge:
                parcalar_k = {X.D[dm[y]]["parca"] for dm in c["damarlar"] for y in ("a", "b")}
                bolge = "kafa" if parcalar_k & set(ortam.get("kafa_parcalari", [])) else ortam.get("demet_bolge", {}).get(c["demet"], "etek")
            sic = (ortam.get("bolgeler", {}).get(bolge) or {}).get("sicaklik_c")
            kat = next((x["k"] for x in ortam.get("katsayilar", []) if sic is not None and sic <= x["en_cok_c"]), None)
            awg = (c.get("kesit") or {}).get("awg")
            sinir = round(tablo[awg]["en_cok_koruma_a"] * kat, 2) if awg in tablo and kat else None
            ak = k["koruma"]["akim_a"]
            asiyor = (ak is not None and sinir is not None and ak > sinir)
            sart_s, r1 = S.sade(ist.get("sart") or "")
            kon_s, r2 = S.sade(ist.get("kontrol") or "")
            ger_s, r3 = S.sade(ist.get("gerekce") or "")
            k["istisna"] = {
                "ad": ist["ad"], "asiyor": asiyor, "koruma_a": ak, "kablo_siniri_a": sinir, "bolge": bolge,
                "rozet": "KAYITLI İSTİSNA" if asiyor else "kayıtlı kesit istisnası",
                "metin": (("Koruyan eleman %s A, bu kablonun %s bölgesindeki sınırı %s A: kablo kısa devrede korunmaz, kayıtlı istisna. "
                           "Şartı: %s" % (sayi(ak), bolge, sayi(sinir), sart_s)) if asiyor else ("Kayıtlı kesit istisnası. Şartı: %s" % sart_s)),
                "sart": sart_s, "kontrol": kon_s, "gerekce": ger_s,
                "kaynak": ["planlama/adim3/kablolar.json#kesit_kurali.istisnalar." + ist["ad"]] + r1 + r2 + r3,
                "sinif": "kayit"}

        # damarlar ve uçlar
        bara_d = {}
        for i, (d, dm) in enumerate(zip(k["damarlar"], c["damarlar"])):
            S.gorunen_ekle(d, ("not",))
            # yazılım adı (K11)
            ya = d.get("pca_ad") or d.get("pin")
            # ikinci düzeltme turu (R1): yazılım adı yalnız Proje kaydında; kablocu görünümünde basılmaz (goster: false)
            d["yazilim_adi"] = ({"metin": ya, "yonlu": bool(re.search(r"(^|_)(sag|sol)(_|$)|SAG|SOL", ya)), "goster": False,
                                 "yer": "proje_kaydi", "uyari": YAZILIM_ADI_NOTU, "sinif": "kayit"} if ya else None)
            # ara elemanlar (K6)
            d["ara_elemanlar"] = ara_elemanlari(X, c, dm, d["etiket"], d)
            for ae in d["ara_elemanlar"]:
                S.gorunen_ekle(ae, ("ad", "yer", "nasil", "yon"))
                if ae.get("yuz"):
                    ae["iki_uclu"] = (X.ara_eleman.get(ae["koruyucu"]) or {}).get("iki_uclu")
                    ae["uclar"] = [{"uc_adi": u.get("uc_adi"), "grup": u.get("grup")} for u in (X.ara_eleman.get(ae["koruyucu"]) or {}).get("bos_uclar", [])]
            d["kopru_talimati"] = None
            # uçlar
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                yu = u["yuz_uc"]
                p = PM[u["parca"]]
                yraw = X.yuz[u["parca"]]
                uraw = yraw["uclar"][yu["uc_no"]] if yu.get("uc_no") is not None else None
                ky = u["kart_yazisi"]
                nok = u["nokta"]
                # büyük ad (K4)
                if u["bara"]:
                    buyuk = {"metin": "%d. saplama (%s)" % (u["bara"]["saplama"], u["bara"]["kisaltma"]), "sinif": "kayit", "kaynak": "bara"}
                elif u["pca_kanal"] is not None:
                    buyuk = {"metin": "kanal %s" % u["pca_kanal"], "sinif": ky["sinif"] if ky["metin"] else "arastirma", "kaynak": "pca"}
                elif ky["metin"] and not (ky["metin"].strip() in ("+", "-", "−") and nok and nok.strip() not in ("+", "-", "−")
                                          and not KLEMENS_PIN.match(nok.strip())):
                    # yüzdeki kart yazısı önce; yalnız "+" yazan klemens ucunda da (XL4016 girişi IN+: yüzde "+"), düğüm adı alt satırda "düğüm: …"
                    buyuk = {"metin": ky["metin"], "sinif": ky["sinif"], "kaynak": "kart_yazisi"}
                elif (uraw or {}).get("uc_adi"):
                    buyuk = {"metin": uraw["uc_adi"], "sinif": yu.get("sinif") or "arastirma", "kaynak": "uc_adi"}
                else:
                    buyuk = {"metin": re.sub(r"(?<=\w)-$", "−", nok) if nok else None, "sinif": "kayit", "kaynak": "dugum"}
                u["buyuk_ad"] = buyuk
                alt = []
                if yu.get("grup"):
                    alt.append(S.sade(re.sub(r";\s*sira\s*=[^)]*(?=\))", "", yu["grup"]))[0])
                if ky["metin"] and buyuk["kaynak"] != "kart_yazisi":
                    alt.append("kartta yazı: %s" % ky["metin"])
                # ikinci düzeltme turu (R2): PCA ucunda düğüm adı 'K1' yazılmaz (K1 yalnız röle); büyük ad zaten 'kanal N'
                if nok and buyuk["metin"] and L_sade(nok) != L_sade(buyuk["metin"]) and not u["bara"] and u["pca_kanal"] is None:
                    alt.append("düğüm: %s" % S.sade(nok)[0])
                u["nokta_gorunen"] = uc_nokta_metni(u)
                u["alt_ad"] = {"metin": " · ".join(alt) if alt else None, "parcalar": alt}
                # ipucu (fiziksel not; 'kablo: …' eki atılır)
                ham_not = yu.get("not") or ""
                ip = re.sub(r";?\s*kablo:\s*[^;]*$", "", ham_not).strip(" ;")
                ip_s, ip_r = S.sade(ip)
                u["ipucu"] = {"metin": ip_s or None, "sinif": yu.get("sinif") or "bilinmiyor", "kaynak": ip_r} if ip_s else None
                # yer ve damgası (K4, K11)
                kenar_ad = {"sol": "sol kenar", "sag": "sağ kenar", "ust": "üst kenar", "alt": "alt kenar", "yuz": "yüz"}
                yer_m = None
                if yu.get("kenar"):
                    yer_m = kenar_ad.get(yu["kenar"], yu["kenar"]) + ((" · sıra %s" % yu["sira"]) if yu.get("sira") is not None and yu["kenar"] != "yuz" else "")
                yd = yraw.get("yer_damga") or {}
                gv = p["guven"]
                u["yer_damga"] = {
                    "yer": yer_m, "not": "parçayı resimdeki gibi tutunca" if yer_m else None,
                    "kod": yd.get("kod") or gv, "metin": yd.get("metin") or {
                        "veri-sayfasi": "veri sayfasından", "yaygin-duzen": "yaygın düzen: kart üstündeki yazıya göre bağla",
                        "elde-yapilan": "öneri: kart elde yapılır, yerleşim kayıtta yok",
                        "bilinmiyor": "yer kayıtta yok: kartın yazısına bak ya da ölçerek bul"}.get(gv),
                    "sinif": yd.get("sinif") or {"veri-sayfasi": "arastirma", "yaygin-duzen": "arastirma", "elde-yapilan": "oneri",
                                                  "bilinmiyor": "bilinmiyor"}.get(gv, "bilinmiyor")}
                # pin numarası (K12)
                pn = yraw.get("pin_no") or {}
                u["pin_no"] = ({"deger": yu.get("sira"), "metin": "pin %s" % yu.get("sira"), "sinif": pn.get("sinif", "arastirma"),
                                "kaynak": pn.get("kaynak")}
                               if pn and yu.get("grup") in pn.get("gruplar", []) and yu.get("sira") is not None else None)
                iz = next((z for z in yraw.get("izgara", []) if z.get("grup") == yu.get("grup")), None)
                u["izgara"] = ({"satir": yu.get("satir"), "sutun": (yu["sira"] + 1) // 2, "satir_sayisi": iz["satir_sayisi"],
                                "sutun_sayisi": iz["sutun_sayisi"], "sinif": iz.get("sinif", "arastirma")}
                               if iz and yu.get("sira") is not None else None)
                # iki uçlu güvenlik elemanı (K4)
                ik = yraw.get("iki_uclu")
                u["iki_uclu"] = ({"eleman": ik["eleman"], "uc_adi": (uraw or {}).get("uc_adi"),
                                  "obur_uc_adi": next((x.get("uc_adi") for j, x in enumerate(yraw["uclar"]) if j != yu.get("uc_no") and x.get("uc_adi")), None),
                                  "ayni_vida_uyarisi": ik["uyari"], "sinif": ik.get("sinif", "oneri")} if ik else None)
                # köprülü pinler (K11)
                if uraw and uraw.get("kopru"):
                    kp = uraw["kopru"]
                    u["kopru"] = dict(kp, fiziksel_uclar=[x.get("kart_yazisi") for x in yraw["uclar"] if x["dugum"] == u["dugum"]])
                    d["kopru_talimati"] = {"metin": "Bu damar %s pinine gider: %s. %s" % (
                        " ve ".join(u["kopru"]["fiziksel_uclar"]), kp["metin"], "Yöntem (öneri): " + kp["yontem"]),
                        "kayit_kismi": kp["metin"], "kayit_sinif": kp["sinif"], "yontem": kp["yontem"], "yontem_sinif": kp["yontem_sinif"],
                        "parca": u["parca"], "yan": yan, "kaynak": kp.get("kaynak")}
                else:
                    u["kopru"] = None
                # canlı uç
                u["kapaliyken_canli"] = bool(u["ag"] and u["ag"]["kimlik"] in canli_ag)
                # yazılım adı uç düzeyinde
                u["yazilim_adi"] = ({"metin": u.get("pca_ad") or u.get("pin"), "goster": False, "yer": "proje_kaydi",
                                     "uyari": YAZILIM_ADI_NOTU, "sinif": "kayit"} if (u.get("pca_ad") or u.get("pin")) else None)
                # ara eleman bu uçta mı
                u["ara_elemanlar"] = [j for j, ae in enumerate(d["ara_elemanlar"]) if ae.get("uc") == yan]
                # özet damgası (K4)
                if buyuk["sinif"] == "oneri" or u["yer_damga"]["sinif"] == "oneri" and buyuk["kaynak"] != "kart_yazisi":
                    od = {"metin": "öneri", "sinif": "oneri"}
                elif not ky["metin"] and buyuk["kaynak"] in ("dugum", "uc_adi"):
                    od = {"metin": "kartta yazı yok", "sinif": "bilinmiyor"}
                elif ky["metin"] and ky["sinif"] == "bilinmiyor":
                    od = {"metin": "teyitsiz", "sinif": "bilinmiyor"}
                elif buyuk["sinif"] == "arastirma":
                    od = {"metin": "yaygın düzen" if gv != "veri-sayfasi" else "veri sayfası", "sinif": "arastirma"}
                else:
                    od = None
                u["ozet_damga"] = od
                # bara tam yığın (K5)
                if u["bara"]:
                    lst = bara_yigin[(u["dugum"], u["bara"]["saplama"])]
                    me = next(o for o in lst if o["damar"] == d["etiket"])
                    u["bara"]["yigin_tam"] = lst
                    u["bara"]["yigin_sira_tam"] = me["sira"]
                    u["bara"]["yigin_toplam"] = len(lst)
                    u["bara"]["yigin_metni"] = "yığında alttan %d. pabuç (toplam %d: %s)" % (
                        me["sira"], len(lst), ", ".join("%d %s" % (o["sira"], o["kim"]) for o in lst))
                    u["bara"]["yigin_kurali"] = yigin_kurali
                # pabuç hangi iletkende (K3)
                pb = u["sonlandirma"]["pabuc"]
                if pb:
                    it, awg, im = pabuc_iletken(X, c, dm, yan, u)
                    pb["iletken"] = {"tur": it, "awg": awg, "metin": "pabuç %s, %s" % (
                        {"kablo teli": "kablonun teline", "sigorta yuvası kuyruğu": "sigorta yuvasının 16 AWG kuyruğuna",
                         "ara parça": "%s AWG ara parçaya" % awg, "direnç bacağı": "direnç bacağına (kovana lehim)"}[it], pb["renk"]),
                        "kablo_teline": it == "kablo teli", "sinif": pb["sinif"]}
            # bara uçlarının karşılaştırması için
        # aynı parçada + ve − uç aynı büyük adı taşıyorsa (bir fişin iki pini: 'DC', 'Power') düğüm adına geç
        ad_kutup = defaultdict(set)
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                kut = (u["ag"] or {}).get("kutup")
                if kut in ("+", "−", "-"):
                    ad_kutup[(u["parca"], u["buyuk_ad"]["metin"])].add(kut.replace("-", "−"))
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                if len(ad_kutup.get((u["parca"], u["buyuk_ad"]["metin"]), ())) > 1 and u["nokta"]:
                    eski = u["buyuk_ad"]["metin"]
                    u["buyuk_ad"] = {"metin": u["nokta"], "sinif": "kayit", "kaynak": "dugum",
                                     "not": "kart yazısı '%s' iki kutupta aynı: kayıttaki uç adı gösterilir" % eski}
                    parc = [x for x in (u["alt_ad"]["parcalar"] or []) if not x.startswith("düğüm:")]
                    if not any(x.startswith("kartta yazı") for x in parc):
                        parc.append("kartta yazı: %s" % eski)
                    u["alt_ad"] = {"metin": " · ".join(parc) if parc else None, "parcalar": parc}

        # kablo içi ek noktası: aynı düğüm bir damarda B, başka damarda A tarafında (ör. A02 acil stop düğümü)
        taraf_of = defaultdict(set)
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                taraf_of[d["uclar"][yan]["dugum"]].add(d["uclar"][yan]["taraf"])
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                if len(taraf_of[u["dugum"]]) > 1:
                    ilgili = ["%s %s ucu" % (x["etiket"], x["uclar"][y2]["taraf"]) for x in k["damarlar"] for y2 in ("a", "b")
                              if x["uclar"][y2]["dugum"] == u["dugum"]]
                    u["ara_dugum"] = {"metin": "kablo içi ek noktası: %s aynı noktada birleşir; bu nokta kartta hem A hem B tarafında görünür"
                                      % " ve ".join(ilgili), "uclar": ilgili, "sinif": "kayit"}
                    if u["buyuk_ad"]["metin"] in ("+", "−", "-"):
                        u["buyuk_ad"] = dict(u["buyuk_ad"], metin="ek noktası (%s)" % u["buyuk_ad"]["metin"].replace("-", "−"),
                                             kaynak="ara_dugum")
                else:
                    u["ara_dugum"] = None

        # sonlandırma uçlara (K3)
        uclar_list = []
        for i, (d, dm) in enumerate(zip(k["damarlar"], c["damarlar"])):
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                mdl = (PM.get(u["parca"]) or {}).get("model") or ""
                ek_k = {w.lower()[:4] for w in re.findall(r"\b[A-Za-z]+\d[\w\-]*", mdl)[:2]}
                uclar_list.append(((i, yan), {"parca": u["parca"], "nokta": u["nokta"], "tur": u["uc_turu"]["anahtar"],
                                              "kaynak_ucu": dm.get("ara_uc") == yan, "ek_kokler": ek_k,
                                              "taraf": u["taraf"], "grup": (u.get("yuz_uc") or {}).get("grup")}))
        atama, genel = sonlandirma_uclara(c, uclar_list)
        k["sonlandirma"]["genel"] = [S.sade(b)[0] for b in genel]
        ke_uclar = _sozluk(ke.get("uclar"))
        ke_dam = _sozluk(ke.get("damarlar"))
        for i, (d, dm) in enumerate(zip(k["damarlar"], c["damarlar"])):
            kd = _sozluk(ke_dam.get(d["etiket"]))
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                parcalar_m = list(atama.get((i, yan), []))
                ozel = []
                if dm.get("ara_uc") == yan and dm.get("ara"):
                    ozel.append(dm["ara"])
                kuy = (dm.get("uc_kuyrugu") or {}).get(yan) or {}
                if kuy.get("ne"):
                    ozel.append(kuy["ne"])
                metinler = list(OrderedDict.fromkeys(parcalar_m + ozel))
                sm, sr = [], []
                for m in metinler:
                    t, r = S.sade(m)
                    sm.append(t)
                    sr += r
                u["sonlandirma_uc"] = ({"metin": "; ".join(x for x in sm if x), "parcalar": sm, "ham": metinler, "sinif": "kayit",
                                        "kaynak": ["kablolar.json %s sonlandirma" % kid] + sr} if metinler else None)
                # ikinci düzeltme turu (R7): genel tarif uç türünün fiilli kısa tarifidir (öneri); eski ilk madde 'tarif_ilk_madde'
                ut = u["uc_turu"]
                if "tarif_ilk_madde" not in ut:
                    ut["tarif_ilk_madde"] = ut.get("tarif")
                    ut["tarif"] = UC_SABLON.get(ut["anahtar"]) or ut.get("tarif")
                    ut["tarif_sinif"] = "oneri" if ut["anahtar"] in UC_SABLON else "kayit"
                tarif = ut.get("tarif") or ""
                awg_u = (u["sonlandirma"]["pabuc"] or {}).get("iletken", {}).get("awg") if u["sonlandirma"]["pabuc"] else (c.get("kesit") or {}).get("awg")
                celisir = bool(re.search(r"(\d+) AWG", tarif)) and awg_u is not None and str(awg_u) not in re.findall(r"(\d+) AWG", tarif)
                celisir = celisir or bool(re.search(r"kaynakta YOK", tarif) and u["sonlandirma_uc"])
                u["genel_tarif_goster"] = not (u["sonlandirma_uc"] or celisir)
                # hazır fiş / yapılacak uç (K3)
                ham_uc = " ".join(metinler).lower()
                if malz == "hazir":
                    isi = "yapilacak" if re.search(r"kes|lehim", ham_uc) else "hazir-fis"
                elif malz == "motor-kablosu":
                    isi = "hazir-fis" if u["parca"].startswith("JGB37") else "yapilacak"
                elif malz == "servo-uzatma":
                    ff = (_sozluk(ke.get("ek")).get("fabrika_fisi") or "").lower()
                    isi = "hazir-fis" if ff in ("", "her-iki", "ikisi") or ff == u["taraf"].lower() else "yapilacak"
                else:
                    isi = "yapilacak"
                kt_uc = _sozluk(ke_uclar.get(u["taraf"].lower()) or ke_uclar.get(u["taraf"]))
                yap = None
                if kd.get("yapilis_" + yan):
                    yap = {"metin": kd["yapilis_" + yan], "sinif": kd.get("yapilis_sinif") or "oneri", "kaynak": "kart-ek.json damar"}
                elif kt_uc.get("yapilis"):
                    yap = {"metin": kt_uc["yapilis"], "sinif": kt_uc.get("yapilis_sinif") or "oneri", "kaynak": "kart-ek.json uç"}
                elif u["sonlandirma_uc"]:
                    yap = {"metin": u["sonlandirma_uc"]["metin"], "sinif": "kayit", "kaynak": "kablolar.json sonlandirma"}
                elif isi == "yapilacak" and u["uc_turu"]["anahtar"] == "konnektor":
                    yap = {"metin": "dişi jumper kablosunu ortadan kes, kesik ucu bu telin ucuna lehimle, makaronla kapat; dişi ucu pine tak",
                           "sinif": "oneri", "kaynak": "uret.py (satın alınan dişi-dişi jumper seti)"}
                elif isi == "yapilacak":
                    yap = {"metin": tarif or None, "sinif": ut.get("tarif_sinif") or "kayit", "kaynak": "uç türü tarifi (genel)"} if tarif else None
                if yap and isi == "hazir-fis" and yap["kaynak"] == "kablolar.json sonlandirma" and " / " in (yap["metin"] or ""):
                    # motor kapanışı m1 B5: hazır fişli uçta (kablo kesilmez) kayıttaki "… / lehim ek" seçeneği bu uca ait değil;
                    # yalnız fişli seçenek kalır (kayıttaki söz aynen, seçeneklerden biri)
                    sec = yap["metin"].split(" / ")
                    fisli = [p for p in sec if not re.search(r"lehim", p, re.I)]
                    if fisli and len(fisli) < len(sec):
                        yap = dict(yap, metin=" / ".join(fisli))
                u["uc_isi"] = {"tur": isi, "metin": "hazır fiş: yalnız takılır" if isi == "hazir-fis" else "bu ucu sen yaparsın",
                               "yapilis": yap, "sinif": "kayit" if isi == "hazir-fis" or (yap and yap["sinif"] == "kayit") else "oneri"}
                if yap:
                    yap["gorunen"] = S.sade(yap["metin"])[0] if yap["metin"] else None
                    # R7: fiilsiz kayıt parçası ("XL vidalı klemens") yapılışı anlatmaz: altında uç türünün fiilli tarifi basılır
                    yap["fiilsiz"] = not FIIL.search(yap["gorunen"] or "")
                    if yap["kaynak"] == "uç türü tarifi (genel)" or (yap["gorunen"] or "") == tarif:
                        u["genel_tarif_goster"] = False          # dil#16: aynı cümle iki kez basılmaz
                    elif yap["fiilsiz"] and isi == "yapilacak" and not celisir:
                        u["genel_tarif_goster"] = True
                    elif not yap["fiilsiz"] and yap["kaynak"].startswith("kart-ek"):
                        u["genel_tarif_goster"] = False
                # üçlü düzeltme 1 (ders 4): hazır fişli uçta (kablo kesilmez) uç türünün genel tarifindeki "senin yaptığın uç: jumper kes,
                # lehimle" seçeneği bu uca ait değil; "hazır fiş: yalnız takılır" yeter (U06 hub ve ESP32 uçları)
                if isi == "hazir-fis" and re.search(r"lehim|jumper", tarif, re.I):
                    u["genel_tarif_goster"] = False
                # R7: sigorta kutusu çıkış ucu: tipi kayıtta yok (DUR + öneri karar tablosu)
                u["uc_dur"] = None
                # ikinci tahta düzeltmesi D4h: giriş ucunun tipi de kayıtta yok (yüz ucu notu: "gerçek uç tipi belgede yok"): aynı DUR, uç adıyla
                if ut["anahtar"] == "sigorta-kutusu" and u["nokta"]:
                    giris = bool(re.search(r"giriş", u["nokta"], re.I))
                    u["uc_dur"] = {"metin": SIGORTA_CIKIS_DUR.replace("çıkış ucunun", "giriş ucunun") if giris else SIGORTA_CIKIS_DUR,
                                   "sinif": "bilinmiyor", "tablo": SIGORTA_CIKIS_TABLO,
                                   "tablo_sinif": "oneri", "kaynak": "kablolar.json uc_turleri.sigorta-kutusu (uç tipi yok)"}
                # kart-ek uç düzeyi (K7, K8)
                ku = OrderedDict()
                for a2 in ("bu_asamada", "takilacagi_asama", "yapilis", "yapilis_sinif", "asama_sinif", "asama_notu"):
                    if a2 in kt_uc:
                        ku[a2] = kt_uc[a2]
                # tarafın parçaları farklı aşamada (parca_asamalari) ve damar düğümü düzeyi (asama_a / asama_b) uca iner
                pa = _sozluk(_sozluk(kt_uc.get("parca_asamalari")).get(u["parca"]))
                if pa.get("bu_asamada"):
                    ku["bu_asamada"] = pa["bu_asamada"]
                    ku["takilacagi_asama"] = pa.get("takilacagi_asama")
                    ku["asama_sinif"] = pa.get("sinif")
                    if pa.get("not"):
                        ku["asama_notu"] = pa["not"]
                da = _sozluk(kd.get("asama_" + yan))
                if da.get("bu_asamada"):
                    ku["bu_asamada"] = da["bu_asamada"]
                    ku["takilacagi_asama"] = da.get("takilacagi_asama")
                    ku["asama_sinif"] = da.get("sinif") or ku.get("asama_sinif")
                for a2 in ("karar_bekliyor", "uyari"):
                    if kd.get(a2):
                        ku[a2] = kd[a2]
                u["kart_ek"] = ku or None
            d["kart_ek"] = kd or None

        # ortak uç (K6)
        ou = []
        gor = set()
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                if u["bara"]:
                    continue
                anah = (u["parca"], u["yuz_uc"]["uc_no"]) if u["yuz_uc"].get("uc_no") is not None else (u["parca"], "dugum:" + u["dugum"])
                tum = fiz.get(anah, [])
                if len(tum) < 2 or anah in gor:
                    continue
                gor.add(anah)
                bu = [x for x in tum if kablo_of[x] == kid]
                obur = [x for x in tum if kablo_of[x] != kid]
                dag = u["ipucu"]["metin"] if u.get("ipucu") else None
                ou.append({"parca": u["parca"], "uc": u["buyuk_ad"]["metin"], "dugum": u["dugum"], "uc_no": u["yuz_uc"].get("uc_no"),
                           "tel_sayisi": len(tum), "damarlar": tum, "bu_kablodan": bu, "obur_kablolar": sorted({kablo_of[x] for x in obur}),
                           "metin": "bu uca %d tel gelir: %s" % (len(tum), ", ".join(tum)),
                           "dagitim": ({"metin": dag, "sinif": u["ipucu"]["sinif"]} if dag else
                                       {"metin": "dağıtım kayıtta yok: parça sayfasına bak, proje sorumlusuna sor", "sinif": "bilinmiyor"}),
                           "sinif": "kayit"})
        k["ortak_uc"] = ou

        # KONTROL (K6)
        sure = []
        for d in k["damarlar"]:
            aes = d["ara_elemanlar"]
            ser = [ae for ae in aes if ae["baglanti"].startswith("seri") and ae["kontrol"]]
            if ser:
                bek = "; ".join("%s: %s" % (ae["deger"], ae["kontrol"]["beklenen"]) for ae in ser)
                snf = "oneri"
            elif aes:
                bek = "≈ 0 Ω (bip); " + "; ".join("%s: %s" % (ae["deger"], ae["kontrol"]["beklenen"]) for ae in aes)
                snf = "oneri"
            else:
                bek = "≈ 0 Ω (bip)"
                snf = "kayit"
            sure.append({"damar": d["etiket"], "anahtar": "s:" + d["etiket"], "beklenen": bek,
                         "ara_elemanlar": list(range(len(aes))), "sinif": snf})
        bip = []
        art = [d for d in k["damarlar"] if d["ag"] and d["ag"]["kutup"] == "+"]
        eks = [d for d in k["damarlar"] if d["ag"] and d["ag"]["kutup"] in ("−", "-")]
        for a2 in art:
            for b2 in eks:
                if a2["ag"]["kimlik"] == b2["ag"]["kimlik"]:
                    continue
                bip.append({"a": a2["etiket"], "b": b2["etiket"], "neden": "+ ile −", "beklenen": "bip YOK (OL)",
                            "anahtar": "kk:%s:bip:%s-%s" % (kid, a2["etiket"], b2["etiket"]), "sinif": "kayit"})
        for x in range(len(art)):
            for y in range(x + 1, len(art)):
                a2, b2 = art[x], art[y]
                if a2["ag"]["kimlik"] != b2["ag"]["kimlik"] and a2["ag"].get("gerilim") != b2["ag"].get("gerilim"):
                    bip.append({"a": a2["etiket"], "b": b2["etiket"],
                                "neden": "farklı gerilimli artılar (%s ↔ %s)" % (gerilim_etiketi(X, a2["ag"]["kimlik"]) or a2["ag"]["gerilim"],
                                                                               gerilim_etiketi(X, b2["ag"]["kimlik"]) or b2["ag"]["gerilim"]),
                                "beklenen": "bip YOK (OL)", "anahtar": "kk:%s:bip:%s-%s" % (kid, a2["etiket"], b2["etiket"]),
                                "sinif": "kayit"})
        k["kontrol"] = {
            "sureklilik": sure, "bip_yok": bip,
            "kondansator_notu": ({"metin": "kondansatörlü uçta kısa bip normal (kondansatör dolar), sürekli bip kısa devredir",
                                  "sinif": "oneri"} if bip else None),
            "cekme": {"metin": "çekme testi: her uç elle çekince yerinde", "anahtar": "kk:%s:cekme" % kid, "sinif": "oneri"},
            "sinif": "kayit"}

        # kart-ek kablo düzeyi (K7, K8, K9)
        kk = OrderedDict()
        kk["dur"] = _liste(ke.get("dur"))
        kk["kes"] = kes_ek or None
        kk["ek"] = _sozluk(ke.get("ek")) or None
        kk["uyarilar"] = _liste(ke.get("uyarilar"))
        kk["karar_bekleyen"] = [{"damar": et, "metin": v.get("karar_bekliyor")} for et, v in ke_dam.items()
                                if isinstance(v, dict) and v.get("karar_bekliyor")]
        for x in kk["dur"] + kk["uyarilar"]:
            S.gorunen_ekle(x, ("metin",), kaynak_alani="-")
        k["kart_ek"] = kk

    # --- kart-ek kimlik doğrulaması (uyarı; denetim.py ayrıca sınar)
    for kid, v in kart_ek.items():
        if kid not in KM:
            R.uyari("kart-ek.json: bilinmeyen kablo %s yok sayıldı" % kid)
            continue
        ets = {d["etiket"] for d in KM[kid]["damarlar"]}
        for et in _sozluk(_sozluk(v).get("damarlar")):
            if et not in ets:
                R.uyari("kart-ek.json %s: bilinmeyen damar %s yok sayıldı" % (kid, et))

    # --- parçalar
    for p in model["parcalar"]:
        yraw = X.yuz[p["ad"]]
        p["demetler_ad"] = [demet_gosterim(x) for x in p["demetler"]]
        p["yer_damga"] = yraw.get("yer_damga") or {"kod": p["guven"], "metin": p["guven_damgasi"],
                                                   "sinif": {"veri-sayfasi": "arastirma", "yaygin-duzen": "arastirma",
                                                             "elde-yapilan": "oneri"}.get(p["guven"], "bilinmiyor")}
        p["iki_uclu"] = yraw.get("iki_uclu")
        S.gorunen_ekle(p, ("bakis", "uyarilar", "model"), kaynak_alani="yuz_kaynak")
        for t in p["teslimde_teyit"]:
            S.gorunen_ekle(t, ("metin",))
        for kp in p["kutuplu"]:
            S.gorunen_ekle(kp, ("yon", "isaret", "teyit", "yer"))
        for j, yu in enumerate(p["yuz_uclari"]):
            raw = (yraw["uclar"][yu["uc_no"]] if yu["uc_no"] is not None else None) or {}
            S.gorunen_ekle(yu, ("not", "grup"))
            yu["uc_adi"] = raw.get("uc_adi")
            yu["kopru"] = raw.get("kopru")
            pn = yraw.get("pin_no") or {}
            yu["pin_no"] = ({"deger": yu["sira"], "metin": "pin %s" % yu["sira"], "sinif": pn.get("sinif", "arastirma")}
                            if pn and yu.get("grup") in pn.get("gruplar", []) and yu.get("sira") is not None else None)
            iz = next((z for z in yraw.get("izgara", []) if z.get("grup") == yu.get("grup")), None)
            yu["izgara"] = ({"satir": yu.get("satir"), "sutun": (yu["sira"] + 1) // 2, "satir_sayisi": iz["satir_sayisi"],
                             "sutun_sayisi": iz["sutun_sayisi"]} if iz and yu.get("sira") is not None else None)
        if p["bara"]:
            S.gorunen_ekle(p["bara"], ("gerekce", "kural", "yon"), kaynak_alani="-")
            p["bara"]["yigin_kurali"] = yigin_kurali
            for s in p["bara"]["saplamalar"]:
                lst = bara_yigin[(p["bara"]["dugum"], s["no"])]
                s["yigin_tam"] = lst
                s["pabuc_sayisi"] = len(lst)
                s["metin"] = "%s: %d pabuç (alttan: %s)" % (s["kisaltma"], len(lst), ", ".join(o["kim"] for o in lst))
        if p["sigorta"]:
            for s in p["sigorta"]:
                s["gosterim"] = sigorta_g.get(s["yuva"])
        # ortak uçlar parça düzeyinde
        p["ortak_uclar"] = [{"uc_no": yu["uc_no"], "kart_yazisi": yu["kart_yazisi"], "tel_sayisi": len(yu["kullanan"]),
                             "damarlar": yu["kullanan"], "metin": "bu uca %d tel gelir" % len(yu["kullanan"])}
                            for yu in p["yuz_uclari"] if len(yu["kullanan"]) >= 2 and not p["bara"]]

    # --- hazırlık: ara eleman sayımı (K6)
    say = OrderedDict()
    for k in kablolar:
        for d in k["damarlar"]:
            for ae in d["ara_elemanlar"]:
                anah = (ae["tur"], ae["deger"])
                say.setdefault(anah, {"tur": ae["tur"], "deger": ae["deger"],
                                      "ad": {"sigorta": "%s mini hat sigortası (yuvasıyla)" % ae["deger"]}.get(ae["tur"], ae["ad"]),
                                      "adet": 0, "damarlar": [], "sinif": "kayit"})
                say[anah]["adet"] += 1
                say[anah]["damarlar"].append(d["etiket"])
    hz["ara_eleman_sayimi"] = list(say.values())
    hz["ara_eleman_notu"] = {"metin": "hat sigortası yuvaları kendi kuyruklarıyla gelir; sigortalar kablolama bitene kadar takılmaz", "sinif": "kayit"}

    # --- açık sorular: yeni çelişkiler
    g01, g02 = KM.get("G01"), KM.get("G02")
    if g01 and g02:
        toplam = (g01["boy"]["mm"] or 0) + (g02["boy"]["mm"] or 0)
        if toplam > 150:
            cel = {"konu": "Akü ile ana sigorta arası sigortasız boy",
                   "a": "kural: akü → ana sigorta ≤ 15 cm (akü raporu; rehberin boy kuralı 7)",
                   "b": "tahmini boylar: G01 ≈ %d mm + G02 ≈ %d mm = %d mm (artı XT60); CAD'deki parça arası uzaklık 177 mm" % (
                       g01["boy"]["mm"] or 0, g02["boy"]["mm"] or 0, toplam),
                   "kablocuya_etkisi": "G01 ve G02'yi kesmeden önce dur: akü → ana sigorta yolu 15 cm'yi aşıyorsa sigortayı aküye yaklaştırmak "
                                       "gerekir; proje sorumlusuna sor. Ölçtüğün boyu yaz.",
                   "kaynaklar": ["planlama/adim3/kablolar.json#G01.not", "06-aku-secimi.md:161", "kaynak/ek.json boy_kurali (7)"],
                   "kaynak_dosya": "uret.py", "sinif": "kayit", "kablolar": ["G01", "G02"]}
            S.gorunen_ekle(cel, ("konu", "a", "b", "kablocuya_etkisi"), kaynak_alani="kaynaklar")
            acik["celiskiler"].append(cel)
    cel = {"konu": "Motor kablosu renkleri ve proje renk kuralı",
           "a": "kablolar.json renk.iletken: '+ kırmızı, − / GND siyah' (proje kuralı)",
           "b": "JGB37-520 veri sayfası: 1 kırmızı motor +, 2 beyaz motor −, 6 siyah enkoder GND",
           "kablocuya_etkisi": "M01–M04'te siyah teli M−'ye takma: motor eksisi beyazdır. Teslimde kablodan teyit et.",
           "kaynaklar": ["planlama/adim3/kablolar.json#M01.renk", "kablaj/kaynak/yuzler.json#JGB37"],
           "kaynak_dosya": "uret.py", "sinif": "arastirma", "kablolar": ["M01", "M02", "M03", "M04"]}
    S.gorunen_ekle(cel, ("konu", "a", "b", "kablocuya_etkisi"), kaynak_alani="kaynaklar")
    acik["celiskiler"].append(cel)
    bts_kopru = any(u.get("kopru") for p in X.yuzler["parcalar"] if p["parca"].startswith("BTS7960") for u in p["uclar"])
    if not bts_kopru:
        acik["kayitta_yok"].append({"konu": "BTS7960 L_EN / L_IS köprüsü", "metin": "kayıtta köprü bilgisi bulunamadı", "sinif": "bilinmiyor"})
    acik["sayimlar"]["celiski"] = len(acik["celiskiler"])
    acik["sayimlar"]["kayitta_yok"] = len(acik["kayitta_yok"])
    model["meta"]["sayimlar"]["celiski"] = acik["sayimlar"]["celiski"]
    model["meta"]["sayimlar"]["kayitta_yok"] = acik["sayimlar"]["kayitta_yok"]
    model["meta"]["arayuz_alanlari"] = {"surum": 3, "belge": "kablaj/MODEL.md#arayüz-için-yeni-alanlar",
                                        "kart_ek_kablo": len([x for x in kart_ek if x in KM])}
    ikinci_tur_alanlari(X, model, S)
    ucuncu_tur_alanlari(X, model, S)
    tahta_alanlari(X, model, S)


# ---------- ikinci düzeltme turu: sonradan türetilen arayüz alanları (R1, R4, R5, R7, R8, aktarımlar) ----------
# R5: kararı bekleyen UÇ (fiziksel taraf). Listede olmayan karar_bekliyor damarı damar düzeyidir (iki uç da bağlanmaz).
# kart-ek.json damar girdisi 'karar_ucu' ("A" / "B") yazarsa o geçerlidir.
KARAR_UCU = {"U05.1": "B", "C01.1": "A", "AU2.1": "A"}
# R8: sigorta ne zaman takılır (sira.json aşama 10 not 3–4 ve 10; aşama 11 not 2 ve kapı 11; aşama 13 not 0–1 ve kapı 13)
# koruma kimliği → (aşama, alt adım, ad, sınıf, kaynak)
SIGORTA_TAKMA = OrderedDict([
    ("ana-sigorta", (10, None, "ana sigorta (30 A)", "kayit", "sira.json aşama 10 not 3")),
    ("F4", (10, None, "F4 sigortası (5 A)", "kayit", "sira.json aşama 10 not 3")),
    ("F5", (10, None, "F5 sigortası (2 A)", "kayit", "sira.json aşama 10 not 3")),
    ("hat-cevre", (10, None, "çevre 5 V hattının 2 A mini sigortası", "kayit",
                   "sira.json aşama 10 not 3; sırası not 4 (öneri): çevre çıkışını yüksüz ölçtükten sonra")),
    ("F6", (11, None, "F6 sigortası (3 A)", "kayit", "sira.json aşama 11 not 2 ve kapı 11 (F6 takılı, ekran bağlı değil)")),
    ("F3", (13, 1, "F3 sigortası (5 A)", "oneri", "sira.json aşama 13 not 1 (alt adım 1) ve kapı 13")),
    ("F1", (13, 2, "F1 sigortası (20 A)", "oneri", "sira.json aşama 13 not 1 (alt adım 2)")),
    ("hat-G22", (13, 2, "bara durumu hattının 2 A mini sigortası", "oneri", "sira.json aşama 13 not 1 (alt adım 2)")),
    ("hat-A", (13, 3, "XL4016 A hat sigortası (7,5 A)", "oneri", "sira.json aşama 13 not 1 (alt adım 3)")),
    ("hat-B", (13, 3, "XL4016 B hat sigortası (7,5 A)", "oneri", "sira.json aşama 13 not 1 (alt adım 3)")),
    ("hat-C", (13, 3, "XL4016 C hat sigortası (5 A)", "oneri", "sira.json aşama 13 not 1 (alt adım 3)")),
    ("hat-sarj", (None, None, "şarj sigortası (7,5 A)", "bilinmiyor", "sira.json aşama 10 not 10, aşama 13 not 0")),
])
SIGORTA_GENEL = ("Sigortayı akü XT60'tan ayrıkken ve ana anahtar OFF iken tak. Aşama 10'a kadar hiçbir sigorta takılı değildir; "
                 "sonra takılan sigortalar takılı kalır: bir uç bağlamadan önce enerjiyi kes.")
TARIF_ESIGI = 2          # R10: aynı metin 2 ve daha çok uçta "Tarif N" olur
HAZIR_GOZLE = "gözle: fiş tam oturdu, kilit kapalı, kablo ezik değil"
PED_TUR_SATIRI = "lehim pedi (kayıtta vidalı klemens; satıcı fotoğrafında ped)"


def ek_de(n):
    """Sayıya bulunma eki: 10'da, 11'de, 13'te."""
    s = str(n)
    if s.endswith("0"):
        e = {"10": "da", "20": "de", "30": "da", "40": "ta", "50": "de", "60": "ta", "70": "te", "80": "de", "90": "da"}.get(s[-2:], "da")
    else:
        e = {"1": "de", "2": "de", "3": "te", "4": "te", "5": "te", "6": "da", "7": "de", "8": "de", "9": "da"}[s[-1]]
    return "%s'%s" % (s, e)


def _fiziksel_parca(p):
    """Sağ / sol adlı (ya da konumu önden bakana göre sağ / sol yazılı dağıtım kartı) parçanın fiziksel yeri (R1)."""
    ad = p["ad"]
    kon = p.get("konum") or {}
    cumle = kon.get("cumle") or ""
    m = re.search(r"(?<![\wçğıöşü])(sağ|sol)(?![\wçğıöşü])", ad)
    yan = m.group(1) if m else None
    if not yan and ad.startswith("Dağıtım kartı"):
        mm = re.search(r"önden bakana göre (sağda|solda)", cumle)
        yan = {"sağda": "sağ", "solda": "sol"}[mm.group(1)] if mm else None
    if not yan:
        return None
    daki = "sağdaki" if yan == "sağ" else "soldaki"
    karsi = "sol" if yan == "sağ" else "sağ"
    low = ad.lower()
    if "servosu" in low:
        if "S1" in ad:
            metin = "önden bakınca %s kolun omzu, öne-arka eklemi" % daki
        elif "S2" in ad:
            metin = "önden bakınca %s kolun omzu, yana açma eklemi" % daki
        elif "dirsek" in low:
            metin = "önden bakınca %s kolun dirseği" % daki
        elif "bilek" in low:
            metin = "önden bakınca %s kolun bileği" % daki
        else:
            metin = "önden bakınca %s kol" % daki
        robot = "robotun kendi %s kolu" % karsi
    elif ad.startswith("BTS7960"):
        metin, robot = "önden bakınca %s motor sürücüsü" % daki, "robotun kendi %s tarafı" % karsi
    elif ad.startswith("HC-SR04"):
        metin, robot = "önden bakınca %s sonar" % daki, "robotun kendi %s tarafı" % karsi
    elif ad.startswith("JGB37"):
        on = "ön" if " ön " in " %s " % ad else "arka"
        metin = "önden bakınca %s %sdaki teker motoru" % (yan, "ön" if on == "ön" else "arka")
        metin = metin.replace("öndaki", "öndeki")
        robot = "robotun kendi %s tarafı" % karsi
    elif ad.startswith("Dağıtım kartı"):
        if "kol %s" % yan not in (kon.get("demetler") or []):
            return None
        metin = "önden bakınca %s kolun servolarını besleyen dağıtım kartı" % daki
        robot = "robotun kendi %s kolu" % karsi
    else:
        metin, robot = "önden bakınca %s %s" % (daki, ad), "robotun kendi %s tarafı" % karsi
    return {"yan": yan, "metin": metin, "yer": cumle or None, "robot_cercevesi": robot, "sinif": "kayit",
            "kaynak": ["planlama/d158/sag-sol-karari.md", kon.get("cad_kaynak") or "kablaj/kaynak/konum.json"]}


def _grup_parcasi(grup):
    """Arayüz kartı başlık adındaki sağ / sol ('BTS sağ başlığı', 'sonar sol başlığı') → o başlığın beslediği parça."""
    m = re.search(r"\bBTS (sağ|sol)\b", grup or "")
    if m:
        return "BTS7960 " + m.group(1)
    m = re.search(r"\bsonar (sağ|sol)\b", grup or "")
    if m:
        return "HC-SR04 " + m.group(1)
    return None


def _ara_arama_adi(d, ae, bekliyor):
    """R5: aramada iki ayrı 1N5819 ayırt edilsin ('U06.1: USB VBUS diyodu', 'X01.13: VIN diyodu, karar bekliyor')."""
    tum = " ".join(str(ae.get(x) or "") for x in ("yon", "yer", "ad"))
    if ae["tur"] == "diyot" and ae.get("baglanti", "").startswith("seri"):
        if "VIN" in tum:
            islev = "VIN diyodu"
        elif "VBUS" in tum:
            islev = "USB VBUS diyodu"
        else:
            islev = "seri diyot"
    elif ae["tur"] == "diyot":
        islev = "röle bobini geri tepme diyodu"
    elif ae["tur"] == "sigorta":
        islev = "%s hat sigortası" % ae["deger"]
    elif ae["tur"] == "direnc":
        islev = re.sub(r"\s*\([^)]*\)", "", ae.get("ad") or "direnç").strip()
    else:
        islev = re.sub(r"\s*\([^)]*\)", "", ae.get("ad") or ae["tur"]).strip()
    return "%s: %s (%s)%s" % (d["etiket"], islev, ae["deger"], ", karar bekliyor" if bekliyor else "")


def _tarif_metinleri(u):
    """30-kablo.js tarifMetinleri ile aynı kural: 'Kayıtta bu uç' satırı + yapılış satırı."""
    r = []
    isi = u.get("uc_isi") or {}
    yap = isi.get("yapilis")
    son = u.get("sonlandirma_uc")
    if son and son.get("metin") and not (yap and yap.get("kaynak") in ("kablolar.json sonlandirma", "kart-ek.json damar")):
        r.append({"tur": "kayit", "metin": son["metin"], "sinif": "kayit", "hazir": False})
    if yap and (yap.get("gorunen") or yap.get("metin")):
        r.append({"tur": "yapilis", "metin": yap.get("gorunen") or yap["metin"], "sinif": yap.get("sinif"),
                  "hazir": isi.get("tur") == "hazir-fis"})
    return r


def ikinci_tur_alanlari(X, model, S):
    """İkinci düzeltme turunun model alanları. Belge: kablaj/MODEL.md 'İkinci düzeltme turu alanları'."""
    kablolar, parcalar = model["kablolar"], model["parcalar"]
    PM = {p["ad"]: p for p in parcalar}

    # --- R1: sağ / sol tanımı, parçanın fiziksel yeri, görünen parça adı
    model["sag_sol"] = {"tanim": SAG_SOL_TANIM, "baglama_kurali": BAGLAMA_KURALI, "sinif": "kayit",
                        "kaynak": ["planlama/d158/sag-sol-karari.md", "planlama/adim3/pin-haritasi.md"]}
    gp = OrderedDict()
    for p in parcalar:
        p["fiziksel_yer"] = _fiziksel_parca(p)
        p["ad_gorunen"] = S.sade(p["ad"])[0] or p["ad"]
        gp[p["ad"]] = p["ad_gorunen"]
    model.setdefault("gosterim", {})["parca"] = gp

    for k in kablolar:
        kfiz = OrderedDict()
        for d in k["damarlar"]:
            fz = {}
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                f = (PM.get(u["parca"]) or {}).get("fiziksel_yer")
                if not f:
                    gpar = _grup_parcasi((u.get("yuz_uc") or {}).get("grup"))
                    f = (PM.get(gpar) or {}).get("fiziksel_yer") if gpar else None
                    if f:
                        f = dict(f, metin="bu başlık " + f["metin"] + " içindir", baslik=True)
                fz[yan] = f
            for yan, obur in (("a", "b"), ("b", "a")):
                u = d["uclar"][yan]
                f = fz[yan]
                if f:
                    u["fiziksel_yer"] = {"metin": f["metin"], "yer": f.get("yer"), "kendi": True, "sinif": f["sinif"],
                                         "kaynak": f["kaynak"]}
                elif fz[obur]:
                    u["fiziksel_yer"] = {"metin": "öbür ucu: " + fz[obur]["metin"], "yer": None, "kendi": False,
                                         "sinif": fz[obur]["sinif"], "kaynak": fz[obur]["kaynak"]}
                else:
                    u["fiziksel_yer"] = None
                if f and f["metin"] not in kfiz:
                    kfiz[f["metin"]] = {"parca": u["parca"], "metin": f["metin"], "sinif": f["sinif"]}
        k["fiziksel_yer"] = list(kfiz.values())
        # ses kanalı (PAM8403 'sol girişi', 'sağ kanal') robotun sağı / solu değildir: bağlama kuralı basılmaz
        sagsol = bool(kfiz) or bool(re.search(r"(?<![\wçğıöşü])(sağ|sol)(?![\wçğıöşü])(?! (?:kanal|giriş))", k["ad"]))
        k["baglama_kurali"] = ({"metin": BAGLAMA_KURALI, "tanim": SAG_SOL_TANIM, "sinif": "kayit",
                                "kaynak": "planlama/d158/sag-sol-karari.md"} if sagsol else None)

    # --- R5: karar bekleyen damar / uç / ara eleman
    for k in kablolar:
        bek = []
        for d in k["damarlar"]:
            kd = d.get("kart_ek") or {}
            km = kd.get("karar_bekliyor")
            if not km:
                d["karar_bekliyor"] = None
                for yan in ("a", "b"):
                    d["uclar"][yan]["karar_bekliyor"] = False
                for ae in d["ara_elemanlar"]:
                    ae["karar_bekliyor"] = False
                continue
            uc_t = kd.get("karar_ucu") or KARAR_UCU.get(d["etiket"])
            d["karar_bekliyor"] = {"deger": True, "metin": S.sade(km)[0], "uc": uc_t, "damar_duzeyi": uc_t is None,
                                   "sinif": "bilinmiyor", "kaynak": "kablaj/kaynak/kart-ek.json %s" % d["etiket"]}
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                bu = uc_t is None or u["taraf"] == uc_t
                u["karar_bekliyor"] = bu
                if not bu and u.get("kart_ek"):
                    u["kart_ek"].pop("karar_bekliyor", None)
                    u["kart_ek"] = u["kart_ek"] or None
            for ae in d["ara_elemanlar"]:
                ae_t = d["taraf"].get(ae["uc"]) if ae.get("uc") else None
                ae["karar_bekliyor"] = uc_t is None or ae_t is None or ae_t == uc_t
                if ae["karar_bekliyor"]:
                    ae["yer_kayit"] = ae.get("yer")
                    ae["yer"] = None
                    ae["yer_sinif"] = "bilinmiyor"
                    if isinstance(ae.get("gorunen"), dict):
                        ae["gorunen"].pop("yer", None)
            if kd.get("ara_eleman"):
                kd["ara_eleman"] = dict(kd["ara_eleman"], karar_bekliyor=True, yer=None)
            bek.append(d["etiket"])
        k["karar_bekliyor"] = {"deger": bool(bek), "sayi": len(bek), "damarlar": bek}
        for x in (k.get("kart_ek") or {}).get("karar_bekleyen") or []:
            dd = next((d for d in k["damarlar"] if d["etiket"] == x["damar"]), None)
            x["uc"] = dd["karar_bekliyor"]["uc"] if dd and dd.get("karar_bekliyor") else None
        for d in k["damarlar"]:
            for ae in d["ara_elemanlar"]:
                ae["arama_adi"] = _ara_arama_adi(d, ae, ae["karar_bekliyor"])
                S.gorunen_ekle(ae, ("yer", "nasil") if not ae["karar_bekliyor"] else ("nasil",), kaynak_alani="-")

    # --- R7: uç türü satırı (lehim pedi), tarifler, hazır kablo KONTROL'ü
    for k in kablolar:
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                ut = u["uc_turu"]
                S.gorunen_ekle(ut, ("ad", "kisa", "tarif"), kaynak_alani="-")
                if isinstance(u.get("ara"), dict):
                    S.gorunen_ekle(u["ara"], ("metin", "yer", "ad", "ne"), kaynak_alani="-")
                yap = (u.get("uc_isi") or {}).get("yapilis") or {}
                ym = " ".join(str(yap.get(x) or "") for x in ("metin", "gorunen"))
                u["tur_satiri"] = None
                if ut["anahtar"] == "modul-vidali" and re.search(r"pede lehim|pedine lehim|^\s*lehim pedi", ym, re.I):
                    u["tur_satiri"] = {"metin": PED_TUR_SATIRI, "simge": "lehim", "sinif": "arastirma",
                                       "kaynak": "kablolar.json uc_turu (vidalı klemens) / satıcı fotoğrafı (ped)"}
                    u["genel_tarif_goster"] = False
                    # tür satırı çelişkiyi zaten söylüyor: "kartla tartışan" rozet ikinci kez basılmaz (R7)
                    u["rozetler"] = [r for r in (u.get("rozetler") or []) if r.get("kod") != "uc-turu-celiski"]
        # tarifler (30-kablo.js tarifKur'un model karşılığı; sayılar listedeki uçlarla aynı)
        say, sira = {}, []
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                u["tarif_no"] = None
                if u.get("karar_bekliyor"):      # üçüncü tur (U10): tarif başlığı karar bekleyen ucu saymaz
                    continue
                for x in _tarif_metinleri(u):
                    an = x["tur"] + "|" + x["metin"]
                    if an not in say:
                        say[an] = dict(x, uclar=[], _uc=[])
                        sira.append(an)
                    say[an]["uclar"].append("%s %s" % (d["etiket"], u["taraf"]))
                    say[an]["_uc"].append(u)
        k["tarifler"] = []
        for an in sira:
            o = say[an]
            if len(o["uclar"]) < TARIF_ESIGI:
                continue
            no = len(k["tarifler"]) + 1
            for u in o.pop("_uc"):
                u["tarif_no"] = dict(u["tarif_no"] or {}, **{o["tur"]: no})
            o["no"] = no
            o["anahtar"] = an
            o["uc_sayisi"] = len(o["uclar"])
            k["tarifler"].append(o)
        for o in say.values():
            o.pop("_uc", None)
        k["tarif_esigi"] = TARIF_ESIGI
        # hazır kablo: iki ucu da hazır fiş, ara elemanı yok → süreklilik değil göz kontrolü
        kn = k.get("kontrol") or {}
        gozle = 0
        for s in kn.get("sureklilik") or []:
            d = next((x for x in k["damarlar"] if x["etiket"] == s["damar"]), None)
            hazir = d and (k.get("malzeme") or {}).get("anahtar") == "hazir" and not d["ara_elemanlar"] and all((d["uclar"][y].get("uc_isi") or {}).get("tur") == "hazir-fis" for y in ("a", "b"))
            s["tur"] = "gozle" if hazir else "bip"
            if hazir:
                s["beklenen_bip"] = s["beklenen"]
                s["beklenen"] = HAZIR_GOZLE
                s["sinif"] = "oneri"
                gozle += 1
        if kn and gozle and gozle == len(kn.get("sureklilik") or []):
            kn["bip_yok_hazir"] = kn.get("bip_yok") or []
            kn["bip_yok"] = []
            kn["cekme"] = None
            kn["hazir_gozle"] = True
        elif kn:
            kn["hazir_gozle"] = False

    # --- R8: canlı koşulu, sigorta ne zaman takılır
    tablo = OrderedDict()
    for k in kablolar:
        ko = k.get("koruma") or {}
        st = SIGORTA_TAKMA.get(ko.get("kimlik"))
        if st:
            asama, alt, ad, snf, kyn = st
            if asama is None:
                metin = "Bu kabloyu koruyan %s: ne zaman takılacağı kayıtta yok; takma, proje sorumlusuna sor." % ad
            else:
                metin = "Bu kabloyu koruyan %s aşama %s%s takılır; kablolarken takma." % (
                    ad, ek_de(asama), (", %d. alt adımda" % alt) if alt else "")
            # kisa: kablo tahtası ilk ekranının çipi (L.kart.uyariSeridi); tam cümle metin
            kisa = "Sigortayı takma: aşama %s" % ek_de(asama) if asama is not None else "Sigortayı takma: proje sorumlusuna sor"
            k["sigorta_takma"] = {"koruyucu": ko.get("kimlik"), "ad": ad, "asama": asama, "alt_adim": alt, "metin": metin, "kisa": kisa,
                                  "genel": SIGORTA_GENEL, "sinif": snf, "kaynak": kyn}
            r = tablo.setdefault(ko["kimlik"], {"koruyucu": ko["kimlik"], "ad": ad, "asama": asama, "alt_adim": alt,
                                                 "metin": ("aşama %s%s" % (asama, (", alt adım %d" % alt) if alt else "")) if asama
                                                 else "kayıtta yok: takma, proje sorumlusuna sor",
                                                 "kablolar": [], "sinif": snf, "kaynak": kyn})
            r["kablolar"].append(k["kimlik"])
        else:
            k["sigorta_takma"] = None
        aa = k.get("ana_anahtar_kapaliyken_canli") or {}
        k["canli_ayrinti"] = None
        for d in k["damarlar"]:
            sig = [ae for ae in d["ara_elemanlar"] if ae["tur"] == "sigorta" and ae.get("uc")]
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                u["canli_kosul"] = None
                if not u.get("kapaliyken_canli"):
                    continue
                if sig and sig[0]["uc"] != yan:
                    sad = (k.get("sigorta_takma") or {}).get("ad") or ("%s hat sigortası" % sig[0]["deger"])
                    u["canli_kosul"] = {"metin": "%s takılıyken canlı" % sad, "her_zaman": False,
                                        "sinif": "kayit", "kaynak": "kablolar.json besleme zinciri + ara eleman yeri"}
                elif aa.get("aku_tarafi"):      # üçüncü tur (U1): G01, XT60 ayrılınca da canlı
                    u["canli_kosul"] = {"metin": "akünün pabuçları takılıyken her zaman canlı; XT60'ı ayırmak kesmez",
                                        "her_zaman": True, "sinif": "oneri",
                                        "kaynak": "kablolar.json besleme zinciri + uçlar (akü kutbu → XT60 akü tarafı)"}
                else:
                    u["canli_kosul"] = {"metin": "akü bağlıyken her zaman canlı", "her_zaman": True, "sinif": "kayit",
                                        "kaynak": "kablolar.json besleme zinciri"}
            if sig and aa.get("deger"):
                s0 = sig[0]
                ka = d["uclar"][s0["uc"]]
                kb = d["uclar"]["b" if s0["uc"] == "a" else "a"]
                k["canli_ayrinti"] = {
                    "metin": "%s ucundan sigorta yuvasına kadar akü bağlıyken her zaman canlı; sigortadan %s ucuna kadar sigorta "
                             "takılıyken canlı. Enerjiyi kesmek için ana anahtarı OFF yap ve aküyü XT60'tan ayır." % (
                                 uc_yeri_metni(ka), uc_yeri_metni(kb)),
                    "sinif": "kayit", "kaynak": "kablolar.json %s besleme zinciri + ara eleman yeri" % k["kimlik"]}
    tl = list(tablo.values())
    tl.sort(key=lambda r: (r["asama"] is None, r["asama"] or 0, r["alt_adim"] or 0))
    model["hazirlik"]["sigorta_takma_tablosu"] = {"satirlar": tl, "genel": SIGORTA_GENEL, "sinif": "kayit",
                                                  "not": "aşama 13 alt adım sırası bu rehberin önerisi; şarj sigortasının zamanı kayıtta yok"}
    if PM.get("Sigorta kutusu"):
        PM["Sigorta kutusu"]["sigorta_takma_tablosu"] = model["hazirlik"]["sigorta_takma_tablosu"]

    # --- aktarımlar: sözlük, yüz uçları (kısa grup adı, Pi / hub port adı), kesim listesi boy etiketi, AU3 tek görünüm
    model["sozluk"] = []
    for x in X.sira.get("sozluk") or []:
        y = dict(x)
        S.gorunen_ekle(y, ("tanim",), kaynak_alani="-")
        model["sozluk"].append(y)
    # ikinci düzeltme turu (İÇERİK): Başla sayfasının başvuru blokları ve R9 ilerleme uyarı metinleri sira.json'dan aynen geçer
    model["basvuru"] = X.sira.get("basvuru") or {}
    model["uyari_metinleri"] = X.sira.get("uyari_metinleri") or {}
    for p in parcalar:
        for yu in p["yuz_uclari"]:
            g = (yu.get("gorunen") or {}).get("grup") or yu.get("grup") or ""
            yu["grup_kisa"] = re.split(r"\s*[(;:→]", g)[0].strip() or None
            yu["uc_adi_sinif"] = None
            notm = (yu.get("gorunen") or {}).get("not") or yu.get("not") or ""
            if not yu.get("uc_adi") and not yu.get("kart_yazisi"):
                m = re.search(r"\bport (\d)\b", yu.get("dugum") or "")
                if p["ad"] == "USB hub" and m:
                    yu["uc_adi"] = "port %s" % m.group(1)
                    yu["uc_adi_sinif"] = "oneri"          # kartta numara yok; rehberin önerisi (yuzler.json notu)
                elif re.match(r"(Üst|Alt) port\b", notm):
                    yu["uc_adi"] = notm.split(".")[0].lower()
                    yu["uc_adi_sinif"] = yu.get("sinif") or "arastirma"
    for g in model["hazirlik"].get("kesim_listesi") or []:
        for r in g.get("renkler") or []:
            for s in r.get("satirlar") or []:
                if s.get("boy_etiket"):
                    s["boy_etiket_ham"] = s["boy_etiket"]
                    s["boy_etiket"] = S.sade(s["boy_etiket"])[0]
    for k in kablolar:
        mz, kt = k.get("malzeme") or {}, k.get("kablo_turu") or {}
        if mz.get("anahtar") == "hazir" and kt.get("kod") == "makaradan":
            mz["ad_kayit"] = mz.get("ad")
            tur = (((k.get("hazir") or {}).get("kayit") or {}).get("tur") or "kordon")
            mz["ad"] = "ayrı satın alınan %s" % tur      # AU3: "hazır kablo" ile "makaradan kesilir" birlikte basılmasın


# ---------- üçüncü düzeltme turu (U1, U9–U12): görünen metin hijyeni ve arayüz için sayılar ----------
_YAZILIM_ADI_RX = re.compile(r"(?:\s*·\s*|\s+)?\b(?:sag|sol|kafa|sonar|hoparlor|ses)_[a-z_]+\b")
_S12_RX = re.compile(r"(?<![\w.\-])S[12](?![\w.\-])")
# pabucun tele değil başka iletkene sıkıldığı uç: iletken türü → kısa not (kart alanından üretilir)
_ILETKEN_NOTU = {"sigorta yuvası kuyruğu": "sigorta yuvası kuyruğuna", "ara parça": "%s AWG ara parçaya", "direnç bacağı": "%s direncin bacağına"}


def _pca_etiket(s):
    """Etiket metni: PCA9685 'K<n>' ve 'PCA <n>' → 'kanal <n>' (röle K1 / K2 ve ölçüm kimlikleri bu kalıba girmez)."""
    if not isinstance(s, str):
        return s
    s = re.sub(r"\bPCA9685(\s*·?\s*)K(\d{1,2})\s*/\s*K(\d{1,2})\b", r"PCA9685\1kanal \2 / \3", s)
    s = re.sub(r"\bPCA9685(\s*·?\s*)K(\d{1,2})\b", r"PCA9685\1kanal \2", s)
    s = re.sub(r"\s*·?\s*\bPCA\s+(\d{1,2})\b", r" · kanal \1", s)
    s = _YAZILIM_ADI_RX.sub("", s)
    return re.sub(r"\s{2,}", " ", s).strip()


def _uc_sayim(gruplar):
    g = len(gruplar)
    n = sum(len(x["damarlar"]) for x in gruplar)
    return {"grup": g, "damar_ucu": n, "metin": "%d uç grubu · %d damar ucu" % (g, n), "sinif": "kayit"}


def ucuncu_tur_alanlari(X, model, S):
    kablolar, parcalar, hz = model["kablolar"], model["parcalar"], model["hazirlik"]
    gp = model.get("gosterim", {}).get("parca", {})
    PM = {p["ad"]: p for p in parcalar}

    # --- U10: servo işlev adı (PCA kanalı → servo uzatmasının servo parçası; kayıt pca_kanal alanından)
    servo = {}
    for k in kablolar:
        for d in k["damarlar"]:
            if d.get("pca_kanal") is None:
                continue
            for yan in ("a", "b"):
                p = d["uclar"][yan]["parca"]
                ad = gp.get(p, p)
                if re.search(r"servosu$", ad):
                    servo[d["pca_kanal"]] = re.sub(r"\s+servosu$", "", ad)

    def parca_sade(s):
        if not isinstance(s, str):
            return s
        for ad in sorted(gp, key=len, reverse=True):
            if gp[ad] != ad and ad in s:
                s = s.replace(ad, gp[ad])
        return Sadelestirici.servo_adi(_pca_etiket(s))

    # damar ve kablo etiket metinleri: yazılım adı ve PCA 'K<n>' yok; "P01.1 · kanal 0 · sağ omuz öne-arka"
    for k in kablolar:
        for d in k["damarlar"]:
            em = d.get("etiket_metni") or {}
            m0 = em.get("metin")
            if not m0:
                continue
            m = _pca_etiket(m0)
            if re.search(r"\bPCA\b", m0) and d.get("pca_kanal") in servo and servo[d["pca_kanal"]] not in m:
                m += " · " + servo[d["pca_kanal"]]
            if m != m0:
                em["metin_ham"] = m0
                em["metin"] = m
        et = k.get("etiket") or {}
        for t in ("A", "B"):
            if isinstance(et.get(t), str):
                yeni = parca_sade(et[t])
                if yeni != et[t]:
                    et.setdefault("ham", {})[t] = et[t]
                    et[t] = yeni
    KM = {k["kimlik"]: k for k in kablolar}
    UC = {(d["etiket"], yan): d["uclar"][yan] for k in kablolar for d in k["damarlar"] for yan in ("a", "b")}
    DM = {d["etiket"]: d for k in kablolar for d in k["damarlar"]}
    for x in hz.get("etiket_foyu") or []:
        if x["tur"] == "kablo":
            x["metin"] = KM[x["kablo"]]["etiket"][x["uc"]]
            x["parcalar_ham"] = x.get("parcalar") or []
            x["parcalar"] = [gp.get(p, p) for p in x["parcalar_ham"]]
        else:
            x["metin"] = DM[x["damar"]]["etiket_metni"]["metin"]
            u = UC[(x["damar"], x["yan"])]
            x["parca_ham"], x["nokta_ham"] = x.get("parca"), x.get("nokta")
            x["parca"] = gp.get(x["parca_ham"], x["parca_ham"])
            x["nokta"] = u.get("nokta_gorunen") or _pca_etiket(x["nokta_ham"])

    # --- U10: parça rotası (adresde S1 / S2 yok); eski ad rotası arayüzde takma ad olarak çalışır
    adlar = {p["ad"] for p in parcalar}
    for p in parcalar:
        p["rota"] = p["ad"]
        if _S12_RX.search(p["ad"]) and p["ad_gorunen"] not in adlar and not _S12_RX.search(p["ad_gorunen"]):
            p["rota"] = p["ad_gorunen"]
    for t in hz.get("teslimde") or []:
        if t.get("parca"):
            t["parca_gorunen"] = gp.get(t["parca"], t["parca"])
    # konum cümlesi: bölge kodu "(F1)" ve "modelde yok" kablocuya "tam yeri kayıtta yok" (U10)
    for p in parcalar:
        kn = p.get("konum")
        if isinstance(kn, dict) and isinstance(kn.get("cumle"), str) and "cumle_ham" not in kn:
            c = re.sub(r"\s*\((?:[FK]\d)\)", "", kn["cumle"])
            c = re.sub(r"\bkonumu modelde yok\b", "tam yeri kayıtta yok", c)
            c = re.sub(r"\bmodelde yok\b", "kayıtta yok", c)
            if c != kn["cumle"]:
                kn["cumle_ham"] = kn["cumle"]
                kn["cumle"] = c
    S.gorunen_ekle(hz["olcum_kurali"], ("metin",), kaynak_alani="-")

    # --- U10: Hazırlık › uç malzemesi: alan adı ve iç kod yok; pabucun sıkıldığı iletken notu kart alanından
    um = hz["uc_malzemesi"]
    for t in um.get("uc_turu_sayimi") or []:
        t["ad_ham"] = t.get("ad")
        t["ad"] = S.sade(t["ad"])[0] if t.get("ad") else t.get("ad")
    kl = um.get("klemens_508") or {}
    yeni_yer = []
    for y in kl.get("yerler") or []:
        y2 = dict(y)
        if isinstance(y2.get("not"), str):
            y2["not_ham"] = y2["not"]
            y2["not"] = S.sade(y2["not"])[0]
        yeni_yer.append(y2)
    if kl:
        kl["yerler"] = yeni_yer
    for pb in um.get("pabuc") or []:
        for x in pb.get("uclar_ayrinti") or []:
            u = next((UC[(x["damar"], y)] for y in ("a", "b") if UC.get((x["damar"], y)) and UC[(x["damar"], y)]["taraf"] == x["taraf"]), None)
            il = (((u or {}).get("sonlandirma") or {}).get("pabuc") or {}).get("iletken") or {}
            x["iletken_notu"] = None
            if il.get("kablo_teline") is False and il.get("tur") in _ILETKEN_NOTU:
                kal = _ILETKEN_NOTU[il["tur"]]
                if il["tur"] == "ara parça":
                    kal = kal % il.get("awg") if il.get("awg") else "ara parçaya"
                elif il["tur"] == "direnç bacağı":
                    dg = next((ae.get("deger") for ae in DM[x["damar"]]["ara_elemanlar"] if ae.get("tur") != "sigorta" and ae.get("deger")), None)
                    kal = kal % dg if dg else "direncin bacağına"
                x["iletken_notu"] = kal       # metin aynı kalır: 62-hazirlik.js uclar ↔ uclar_ayrinti eşlemesi metinle yapılır
                x["iletken_notu_kaynak"] = "kablo kartı uç alanı: pabuç iletkeni (%s)" % il["tur"]

    # --- U10: S1 / S2 kart eki metinlerinde de işlev adıyla (kimlikler S01–S10 dokunulmaz)
    def servo_derin(o):
        if isinstance(o, str):
            return Sadelestirici.servo_adi(o)
        if isinstance(o, list):
            return [servo_derin(x) for x in o]
        if isinstance(o, dict):
            return OrderedDict((a, servo_derin(v) if a not in ("kaynak", "ham") else v) for a, v in o.items())
        return o
    for k in kablolar:
        if k.get("kart_ek"):
            k["kart_ek"] = servo_derin(k["kart_ek"])
        for d in k["damarlar"]:
            if d.get("kart_ek"):
                d["kart_ek"] = servo_derin(d["kart_ek"])

    # --- U10: aynı tarifin yinelenen parçası (G07: sonlandırma ile kuyruk metni aynı işi iki kez anlatır)
    for k in kablolar:
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                yap = (u.get("uc_isi") or {}).get("yapilis") or {}
                su = u.get("sonlandirma_uc") or {}
                pr = su.get("parcalar") or []
                if yap.get("kaynak") != "kablolar.json sonlandirma" or len(pr) < 2:
                    continue
                kalan = [pr[0]]
                for x in pr[1:]:
                    once = set(re.findall(r"[\wçğıöşüÇĞİÖŞÜ]{3,}", " ".join(kalan).lower()))
                    kel = re.findall(r"[\wçğıöşüÇĞİÖŞÜ]{3,}", x.lower())
                    if kel and sum(w in once for w in kel) / len(kel) >= 0.7:
                        continue
                    kalan.append(x)
                if len(kalan) < len(pr):
                    yap["gorunen_ham"] = yap.get("gorunen")
                    yap["gorunen"] = S.sade("; ".join(kalan))[0]
                    yap["yineleme_atildi"] = len(pr) - len(kalan)
                ku = u.get("kuyruk")
                if isinstance(ku, dict) and ku.get("ne") and len(kalan) < len(pr):
                    ku["ne_ham"] = ku["ne"]
                    ku["ne"] = S.sade(ku["ne"])[0]

    # --- U11: kart yazısı doğrulanmamış uçta rozet metni "yeri kayıtta yok"; motor ucunda genel jumper tarifi yok
    for k in kablolar:
        motor = (k.get("malzeme") or {}).get("anahtar") == "motor-kablosu" or re.match(r"^M0[1-4]$", k["kimlik"])
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                od = u.get("ozet_damga")
                if od and od.get("metin") == "teyitsiz":
                    od["gorunen"] = "yeri kayıtta yok"
                ky = u.get("kart_yazisi") or {}
                u["yazi_damgasi"] = ({"metin": "yeri kayıtta yok", "sinif": "bilinmiyor",
                                      "ipucu": "Bu yazının kart üstündeki yeri hiçbir kaynakta doğrulanmadı; kart üstündeki yazıya bak."}
                                     if ky.get("metin") and ky.get("sinif") == "bilinmiyor" else None)
                if motor and (u.get("uc_turu") or {}).get("anahtar") == "konnektor":
                    u["genel_tarif_goster"] = False
                    u["genel_tarif_neden"] = "motorun kendi kablosu: genel jumper tarifi bu uca uymaz"
    # G05: başlık, damar satırıyla aynı ucu söyler (kayıttaki ad "Akü −" der; fiziksel uç XT60'ın robot tarafıdır)
    for k in kablolar:
        if len(k["damarlar"]) != 1:
            continue
        d = k["damarlar"][0]
        ta = {d["uclar"][y]["taraf"]: d["uclar"][y] for y in ("a", "b")}
        A, B = ta.get("A"), ta.get("B")
        if not (A and B) or not k["ad"].startswith("Akü ") or A["parca"] == "Akü":
            continue
        g = k.setdefault("gorunen", OrderedDict())
        g["ad_ham"] = g.get("ad") or k["ad"]
        g["ad"] ="%s %s → %s%s" % (gp.get(A["parca"], A["parca"]), A.get("nokta_gorunen") or A["nokta"], gp.get(B["parca"], B["parca"]),
                                   (" " + B.get("nokta_gorunen")) if B.get("nokta_gorunen") else "")
        k["baslik_kaynagi"] = "damar uçları (kayıttaki ad: %s)" % k["ad"]

    # --- U10: aşama başlığı için iki sayı (64-sira.js L.bostaUclar ile aynı gruplama)
    gruplar = OrderedDict()
    for k in kablolar:
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                ke = u.get("kart_ek") or {}
                if ke.get("bu_asamada") != "bosta" or not ke.get("takilacagi_asama"):
                    continue
                an = (k["kimlik"], u["taraf"], u["parca"], ke["takilacagi_asama"])
                g = gruplar.setdefault(an, {"kablo": k["kimlik"], "kablo_asama": (k.get("asama") or {}).get("no"),
                                            "takilacagi_asama": ke["takilacagi_asama"], "damarlar": []})
                g["damarlar"].append(d["etiket"])
    for a in model["asamalar"]:
        a["tamamlanacak_sayim"] = _uc_sayim([g for g in gruplar.values() if g["takilacagi_asama"] == a["no"]])
        a["bosta_sayim"] = _uc_sayim([g for g in gruplar.values() if g["kablo_asama"] == a["no"]])

    # --- U12: uç içi DUR maddeleri ("bitti" koruması sayar) ve paylaşılan yüz noktasının ayrı etiketi
    for k in kablolar:
        lst, gor = [], set()
        for d in k["damarlar"]:
            for yan in ("a", "b"):
                u = d["uclar"][yan]
                if (u.get("uc_dur") or {}).get("metin"):
                    an = "ucdur:" + (u.get("dugum") or "")
                    lst.append({"damar": d["etiket"], "taraf": u["taraf"], "parca": u["parca"], "anahtar": an,
                                "ayni_anahtar_once": an in gor})
                    gor.add(an)
        k["uc_dur_listesi"] = lst
        k["uc_dur_sayisi"] = len(gor)
    for p in parcalar:
        yer = defaultdict(list)
        for yu in p.get("yuz_uclari") or []:
            if yu.get("kenar") and yu.get("sira") is not None and not yu.get("izgara"):
                yer[(yu["kenar"], yu["sira"], yu.get("satir"))].append(yu)
        for v in yer.values():
            kul = [x for x in v if x.get("kullanan")]
            yaz = {x.get("kart_yazisi") or x.get("uc_adi") for x in kul}
            for x in v:
                x["nokta_etiketi"] = None
                x["ayni_nokta"] = [y["uc_no"] for y in v if y is not x] or None
            if len(kul) < 2 or len(yaz) < 2:
                continue
            for x in kul:
                pin = re.sub(r"\s*\([^()]*\)\s*$", "", x.get("kart_yazisi") or x.get("uc_adi") or "").strip()
                islev = re.sub(r"^USB-C\s+", "", (x.get("dugum") or "").split(" · ")[-1]).strip()
                x["nokta_etiketi"] = "%s (%s)" % (pin, islev) if pin and islev and islev not in pin else (pin or islev)
                x["nokta_etiketi_sinif"] = x.get("sinif") or "kayit"


# ====================================================================== kablo tahtası (bölge başına bir tahta)
# Tahta = bölgenin, işi yapanın durduğu yerden görünüşü (kat başına: üstten / önden / arkadan), kat kat şerit. Geometri burada
# hesaplanır (tarayıcı yalnız çizer): parça kutuları (konum.json yerinden, büyütülmüş; yönü bölge dosyasından), uç noktaları
# (yuz_uclari kenar / sıra), geçitler, ızgarada A* tel yolları, adım listesi (aşama → iş sırası → damar → A, B).
# Elle veri: ortak kaynak/tahta.json + bölge başına kaynak/tahta/<kimlik>.json (damga: öneri). Bilgi: MODEL.md "Kablo tahtası",
# bölge ekleme tarifi BOLGE-TARIFI.md.
TAHTA_ORTAK_ALAN = ("surum", "sinif", "aciklama", "olcek", "metinler", "bakislar", "fiiller", "fiiller_kisa_aciklama", "fiiller_kisa",
                    "gorunusler", "kuyruk", "ilk_enerji", "kapi_sonra")
TAHTA_BOLGE_ALAN = ("kimlik", "bolge", "ad", "hazir", "sinif", "aciklama", "bakis", "olcek", "metinler", "katlar", "parcalar", "gecitler",
                    "tamamlanacak_yer", "tamamlanacak_dayanak", "kaydir", "yol_duzelt", "once_adimi", "olcum_adimi", "uc_sonra", "fis_grubu",
                    "tel_gecitleri")
TAHTA_KAT_ALAN = ("kimlik", "konum_kat", "ad_anahtar", "bakis", "sinir_mm", "raf_w")
TAHTA_PARCA_ALAN = ("gorunus", "kat", "raf", "boyut", "yon")
# m2 A1: "ara" = aynı kat içinde yol noktası (telin geçtiği kayıtlı delik / çentik; bölge dışına çıkış değil, kat da değiştirmez)
TAHTA_GECIT_ALAN = ("kimlik", "no", "ad", "kayit_gecis", "yer", "katlar_arasi", "not", "hedef_bolgeler", "hedef_parcalar", "sinif",
                    "dayanak", "ayni_plaka_kat", "kablolar", "ara")
TAHTA_BAKIS = ("ustten", "onden", "arkadan")
TAHTA_GECIT_SINIF = ("kayit", "ayni-plaka", "bilinmiyor")
TAHTA_ONCE_METIN = ("once_baslik", "once_giris", "once_eksik")
# kapı sırası eki: tahta.json kapi_sonra[] girdisi (cumle_icerir: aşamanın sira_gerekcesi'nde tek cümleyi seçen alt dize; kayıt alıntısının işaretçisi,
# metni kopyalanmaz) ve bölge dosyası olcum_adimi öğesi (alt_adim YA DA olcumler: alt adımı olmayan kapıda ölçüm kimlikleri, kayıt sırasıyla)
TAHTA_KAPI_SONRA_ALAN = ("kapi", "sonra_parca", "cumle_icerir", "dayanak")
TAHTA_OLCUM_ALAN = ("alt_adim", "olcumler", "yer", "dayanak")


def tahta_oku():
    """Ortak kaynak/tahta.json ve bölge dosyaları kaynak/tahta/*.json. Okunamayan dosya o dosyanın adıyla HATA verir
    (tahta sessizce kapanmaz; yarım bir bölge dosyası öbür bölgeleri gizlemez, üretimi durdurur). Dönüş: (ortak, [bölge])."""
    yol = os.path.join(KAYNAK, "tahta.json")
    if not os.path.exists(yol):
        R.hata("kaynak/tahta.json yok: kablo tahtasının ortak dosyası gerekli")
        return None, []
    try:
        with open(yol, encoding="utf-8") as fh:
            T = json.load(fh)
    except Exception as e:
        R.hata("kaynak/tahta.json okunamadı: %s" % e)
        return None, []
    if not isinstance(T, dict):
        R.hata("kaynak/tahta.json: nesne değil")
        return None, []
    for k in T:
        if k not in TAHTA_ORTAK_ALAN:
            R.hata("kaynak/tahta.json: bilinmeyen alan %r%s" % (k, " (bölge verisi kaynak/tahta/<kimlik>.json dosyasında)" if k == "bolgeler" else ""))
    bol = []
    diz = os.path.join(KAYNAK, "tahta")
    for ad in (sorted(os.listdir(diz)) if os.path.isdir(diz) else []):
        y = os.path.join(diz, ad)
        if not os.path.isfile(y):
            continue
        if not ad.endswith(".json"):
            R.hata("kaynak/tahta/%s: bölge dosyası .json olmalı" % ad)
            continue
        try:
            with open(y, encoding="utf-8") as fh:
                b = json.load(fh)
        except Exception as e:
            R.hata("kaynak/tahta/%s okunamadı: %s" % (ad, e))
            continue
        if not isinstance(b, dict):
            R.hata("kaynak/tahta/%s: nesne değil" % ad)
            continue
        b["_dosya"] = "kaynak/tahta/" + ad
        bol.append(b)
    return T, bol


def _th_alanlar(nesne, izin, yer):
    for k in nesne:
        if k not in izin and k != "_dosya":
            R.hata("%s: bilinmeyen alan %r" % (yer, k))


def _th_dosya_denetle(T, bol, konum):
    """Bölge dosyası kuralları (dosya başına HATA): dosya adı = kimlik = kodun ürettiği bölge kimliği (_th_kimlik), bölge konum.json'da,
    alanlar bilinen, hazir true / false, bakış / sınır / yön / geçit sınıfı geçerli. Hazır olmayan dosya da denetlenir (üretilmez).
    Dönüş: bölge adı → dosya nesnesi."""
    adlar = [b["ad"] for b in (konum or {}).get("bolgeler") or []]
    BAK = (T or {}).get("bakislar") or {}
    for v in TAHTA_BAKIS:
        if v not in BAK:
            R.hata("kaynak/tahta.json bakislar: %s bakışı yok" % v)
    met = (T or {}).get("metinler") or {}
    out = OrderedDict()
    for b in bol:
        f = b["_dosya"]
        kok = os.path.splitext(os.path.basename(f))[0]
        _th_alanlar(b, TAHTA_BOLGE_ALAN, f)
        if b.get("kimlik") != kok:
            R.hata("%s: kimlik %r dosya adıyla aynı değil (%r)" % (f, b.get("kimlik"), kok))
        if b.get("bolge") not in adlar:
            R.hata("%s: bölge %r konum.json'da yok" % (f, b.get("bolge")))
        elif _th_kimlik(b["bolge"]) != b.get("kimlik"):
            R.hata("%s: kimlik %r kodun ürettiği kimlik değil (%r)" % (f, b.get("kimlik"), _th_kimlik(b["bolge"])))
        if b.get("bolge") in out:
            R.hata("%s: %r bölgesi için ikinci dosya (%s)" % (f, b.get("bolge"), out[b["bolge"]]["_dosya"]))
        if not isinstance(b.get("hazir"), bool):
            R.hata("%s: hazir alanı true ya da false olmalı" % f)
        if "ad" in b:   # görünen ad (liste, enerji kutusu, üst yol); kimlik ve rota değişmez
            ga = b.get("ad")
            if not isinstance(ga, str) or not ga.strip() or len(ga) > 40 or re.search(r"\([FK]\d\)|[_{}§]", ga):
                R.hata("%s: ad 1–40 harflik düz söz olmalı (kod, parantezli bölge kodu yok): %r" % (f, ga))
            elif any(x is not b and (x.get("ad") or "").strip().lower() == ga.strip().lower() for x in bol):
                R.hata("%s: ad %r başka bölge dosyasında da var" % (f, ga))
        if b.get("sinif") != "oneri":
            R.hata("%s: sinif 'oneri' olmalı (bölge dosyasındaki her şey rehberin önerisi)" % f)
        bk0 = b.get("bakis") or "ustten"
        if bk0 not in TAHTA_BAKIS:
            R.hata("%s: bakis %r (ustten / onden / arkadan)" % (f, bk0))
        bm = b.get("metinler") or {}
        if not isinstance(bm, dict) or any(not isinstance(v, str) for v in bm.values()):
            R.hata("%s: metinler düz söz olmalı" % f)
        if b.get("once_adimi"):
            for k in TAHTA_ONCE_METIN:
                if not (bm.get(k) or met.get(k)):
                    R.hata("%s: once_adimi var ama %s sözü yok (bölge dosyasının metinler alanına)" % (f, k))
        katlar = b.get("katlar") or []
        if not katlar:
            R.hata("%s: katlar boş" % f)
        kimler = set()
        for kt in katlar:
            yer = "%s kat %s" % (f, kt.get("kimlik"))
            _th_alanlar(kt, TAHTA_KAT_ALAN, yer)
            if kt.get("kimlik") in kimler:
                R.hata("%s: kat kimliği iki kez" % yer)
            kimler.add(kt.get("kimlik"))
            bk = kt.get("bakis") or bk0
            if bk not in TAHTA_BAKIS:
                R.hata("%s: bakis %r" % (yer, bk))
                continue
            dk = "z" if bk == "ustten" else "y"
            sm = kt.get("sinir_mm") or {}
            if set(sm) != {"x0", "x1", dk + "0", dk + "1"} or not (sm["x1"] > sm["x0"] and sm[dk + "1"] > sm[dk + "0"]):
                R.hata("%s: sinir_mm %s bakışında x0, x1, %s0, %s1 olmalı (x1 > x0)" % (yer, bk, dk, dk))
            if kt.get("ad_anahtar") and not (bm.get(kt["ad_anahtar"]) or met.get(kt["ad_anahtar"])):
                R.hata("%s: ad_anahtar %r sözü yok" % (yer, kt["ad_anahtar"]))
        for ad, cfg in (b.get("parcalar") or {}).items():
            yer = "%s parça %s" % (f, ad)
            _th_alanlar(cfg, TAHTA_PARCA_ALAN, yer)
            if cfg.get("kat") is not None and cfg["kat"] not in kimler:
                R.hata("%s: kat %r yok" % (yer, cfg["kat"]))
            yon = cfg.get("yon")
            if yon is not None:
                if not isinstance(yon, dict) or set(yon) - {"aci", "ayna", "dayanak"} or yon.get("aci", 0) not in (0, 90, 180, 270) \
                        or not isinstance(yon.get("ayna", False), bool) or not yon.get("dayanak"):
                    R.hata("%s: yon {aci: 0 / 90 / 180 / 270, ayna: true / false, dayanak: kaynak} olmalı" % yer)
        gk = set()
        for g in b.get("gecitler") or []:
            yer = "%s geçit %s" % (f, g.get("kimlik"))
            _th_alanlar(g, TAHTA_GECIT_ALAN, yer)
            if g.get("kimlik") in gk:
                R.hata("%s: geçit kimliği iki kez" % yer)
            gk.add(g.get("kimlik"))
            if not g.get("yer"):
                R.hata("%s: yer yok (en az bir katta)" % yer)
            sn = g.get("sinif") or ("kayit" if g.get("kayit_gecis") else None)
            if sn not in TAHTA_GECIT_SINIF:
                R.hata("%s: sınıf %r (kayit: kayit_gecis ile, ayni-plaka: dayanak ile, bilinmiyor)" % (yer, sn))
            if sn == "kayit" and not g.get("kayit_gecis"):
                R.hata("%s: kayıtlı geçit kayit_gecis istiyor" % yer)
            if sn == "ayni-plaka" and not (g.get("dayanak") and g.get("ayni_plaka_kat")):
                R.hata("%s: aynı plaka geçidi dayanak ve ayni_plaka_kat istiyor" % yer)
            if g.get("ara") is not None and (not isinstance(g.get("ara"), bool) or (g["ara"] and (g.get("katlar_arasi") or len(g.get("yer") or {}) != 1
                                                                                               or g.get("hedef_bolgeler") or g.get("hedef_parcalar")))):
                R.hata("%s: ara (yol noktası) geçidi tek katta yeri olan, katlar arası olmayan, bölge dışına çıkmayan geçittir" % yer)
        # m2 A1: tel başına sıralı geçit listesi {kablo: [geçit, ...]}: telin bu bölgedeki ucundan öbür ucuna (iki ucu da bölgedeyse A'dan B'ye)
        tg = b.get("tel_gecitleri")
        if tg is not None:
            if not isinstance(tg, dict):
                R.hata("%s tel_gecitleri: {kablo: [geçit kimliği, ...]} olmalı" % f)
            else:
                for kb_, lst in tg.items():
                    if not isinstance(lst, list) or not lst or not all(isinstance(x, str) for x in lst) or len(set(lst)) != len(lst):
                        R.hata("%s tel_gecitleri %s: boş olmayan, yinelenmeyen geçit kimliği listesi olmalı" % (f, kb_))
                    elif set(lst) - gk:
                        R.hata("%s tel_gecitleri %s: dosyada olmayan geçit %s" % (f, kb_, sorted(set(lst) - gk)))
        for x in b.get("fis_grubu") or []:
            if set(x) - {"kablo", "taraf", "dayanak"} or not x.get("kablo") or x.get("taraf") not in ("A", "B") or not x.get("dayanak"):
                R.hata("%s fis_grubu: {kablo, taraf: A / B, dayanak} olmalı: %s" % (f, x))
        if b.get("bolge") not in out:
            out[b.get("bolge")] = b
    return out


def _th_cizerler():
    """26-tahta-ciz.js görünüş kütüphanesi: R.<ad> = function / R["ad"] = function ile tanımlı görünüşler."""
    metin = open(os.path.join(SABLON, "26-tahta-ciz.js"), encoding="utf-8").read()
    return set(re.findall(r"\bR\.([A-Za-z_]\w*)\s*=\s*function", metin)) | set(re.findall(r"\bR\[\"([^\"]+)\"\]\s*=\s*function", metin))


def _th_yon_uygula(u, v, yn, yon):
    """Parça yönü: parçanın kendi yüz çerçevesindeki uç yeri (u, v ∈ [0, 1], ekranda sağa / aşağı) ve dışa yönü, önce ayna (sağ ↔ sol),
    sonra saat yönünde aci derece döner. Dönüş: (u, v, yön, kenar)."""
    if yon.get("ayna"):
        u = 1 - u
        if yn:
            yn = [-yn[0], yn[1]]
    for _ in range(int(yon.get("aci") or 0) // 90):
        u, v = 1 - v, u
        if yn:
            yn = [-yn[1], yn[0]]
    kn = {(0, -1): "ust", (0, 1): "alt", (-1, 0): "sol", (1, 0): "sag"}.get(tuple(yn)) if yn else "yuz"
    return u, v, yn, kn


_TR_KUCUK = str.maketrans("çğıöşüÇĞİÖŞÜ", "cgiosuCGIOSU")


def _th_kimlik(s):
    return re.sub(r"[^a-z0-9]+", "-", (s or "").translate(_TR_KUCUK).lower()).strip("-")


def _th_buyuk(s):
    s = s or ""
    if not s:
        return s
    ilk = {"i": "İ", "ı": "I"}.get(s[0], s[0].upper())
    return ilk + s[1:]


def _th_taraf(d):
    """L.taraflar ile aynı: fiziksel taraf → damar ucu harfi."""
    r = OrderedDict()
    for s in ("a", "b"):
        t = (d.get("taraf") or {}).get(s) or ("A" if s == "a" else "B")
        if t in r:
            t = "B" if t == "A" else "A"
        r[t] = s
    return OrderedDict(sorted(r.items()))


def _th_yer(kalip, **x):
    s = kalip or ""
    for k, v in x.items():
        s = s.replace("{" + k + "}", str(v))
    return s


def konnektor_disi_fiil(k, u):
    """Hedef yüz dişi fişse (kayıt: yuzler.json grup "… dişi …", ör. servonun kendi fişi) genel "Dişi ucu bu pine tak" yanlıştır.
    Dönüş (fiil anahtarı, "{fise}" sözü) ya da None. Kayıt bu uç için erkek uç diyor, lehim seçeneği yok ve kablonun DUR maddesi yoksa
    "konnektor_erkek"; öbür durumda (K3: uç türü fiş, aşama notu lehim) yönsüz "konnektor_yonsuz". Fişin adı yüz grubunun başı."""
    g = str((u.get("yuz_uc") or {}).get("grup") or "")
    if not re.search(r"\bdişi\b", g, re.I):
        # motor kapanışı m1 A4: yüz erkek pin (grup / tür "erkek" ya da "pin başlığı") değilse, kayıtta hedefin cinsi yok (motor kuyruğu,
        # DC jak, vidalı klemens yüzü): "Dişi ucu bu pine tak" denmez, yönsüz fiil. Köprülü uç (iki pin) kendi dalında kalır.
        yc = " ".join([g, str((u.get("yuz_uc") or {}).get("tur") or "")])
        if re.search(r"\berkek\b|pin başlığı", yc, re.I) or len(((u.get("kopru") or {}).get("fiziksel_uclar")) or []) > 1:
            return None
        return "konnektor_yonsuz", "buraya"
    ad = re.split(r"\s*\(", g)[0].strip()
    fise = ad + "ne" if re.search(r"fişi$", ad) else "bu fişe"
    ysz = " ".join([str((u.get("sonlandirma") or {}).get("ham") or ""), str(((u.get("uc_isi") or {}).get("yapilis") or {}).get("metin") or "")])
    celiski = bool((k.get("kart_ek") or {}).get("dur")) or bool((u.get("uc_dur") or {}).get("metin"))
    erkek = re.search(r"\berkek\b", ysz, re.I) and not re.search(r"lehim", ysz, re.I)
    return ("konnektor_erkek" if erkek and not celiski else "konnektor_yonsuz"), fise


def _th_izgara(v, G, yukari=None):
    if yukari is None:
        return int(round(v / G)) * G
    import math
    return int(math.ceil(v / G)) * G if yukari else int(math.floor(v / G)) * G


def _th_yerlesim(parcalar, kat, aralik=24, tur=200):
    """Aynı kattaki üst üste binen kutuları az bindikleri eksende iter; sıra (sağ / sol, ön / arka) korunur."""
    for _ in range(tur):
        oynadi = False
        for i in range(len(parcalar)):
            for j in range(i + 1, len(parcalar)):
                a, b = parcalar[i], parcalar[j]
                ox = min(a["x"] + a["w"], b["x"] + b["w"]) + aralik - max(a["x"], b["x"])
                oy = min(a["y"] + a["h"], b["y"] + b["h"]) + aralik - max(a["y"], b["y"])
                if ox <= 0 or oy <= 0:
                    continue
                oynadi = True
                if ox <= oy:
                    sol, sag = (a, b) if (a["_kx"], a["ad"]) <= (b["_kx"], b["ad"]) else (b, a)
                    d = ox / 2.0 + 0.5
                    sol["x"] -= d
                    sag["x"] += d
                else:
                    ust, alt = (a, b) if (a["_kz"], a["ad"]) <= (b["_kz"], b["ad"]) else (b, a)
                    d = oy / 2.0 + 0.5
                    ust["y"] -= d
                    alt["y"] += d
                for p in (a, b):   # plaka içinde kal
                    p["x"] = min(max(p["x"], kat["x"]), kat["x"] + kat["w"] - p["w"])
                    p["y"] = min(max(p["y"], kat["y"]), kat["y"] + kat["h"] - p["h"])
        if not oynadi:
            return True
    return False


def _th_astar(izg, bas, son, kullanilan):
    """4 yönlü A*: adım 1, dönüş +6, başka telin hücresi +3, engel komşusu +2. bas / son: hücre (i, j)."""
    nx, ny, engel, yakin = izg["nx"], izg["ny"], izg["engel"], izg["yakin"]
    yon = ((1, 0), (-1, 0), (0, 1), (0, -1))
    h0 = lambda c: abs(c[0] - son[0]) + abs(c[1] - son[1])
    acik = [(h0(bas), 0, 0, bas, -1)]
    en = {(bas, -1): 0}
    geri = {}
    sayac = 0
    while acik:
        f, g, _, c, dy = heapq.heappop(acik)
        if c == son:
            yol = [c]
            an = (c, dy)
            while an in geri:
                an = geri[an]
                yol.append(an[0])
            return yol[::-1]
        if g > en.get((c, dy), 1e18):
            continue
        for k, (ddx, ddy) in enumerate(yon):
            n = (c[0] + ddx, c[1] + ddy)
            if not (0 <= n[0] < nx and 0 <= n[1] < ny):
                continue
            # engel geçilmez değil, çok pahalı: dar yerde de yol çıkar (parçanın üstünden geçen yol denetimde görünür)
            ng = g + 1 + (6 if dy not in (-1, k) else 0) + (3 if n in kullanilan else 0) + (2 if n in yakin else 0) +                 (60 if n in engel and n != son else 0)
            if ng < en.get((n, k), 1e18):
                en[(n, k)] = ng
                geri[(n, k)] = (c, dy)
                sayac += 1
                heapq.heappush(acik, (ng + h0(n), ng, sayac, n, k))
    return None


def _th_sadelestir(nokta):
    r = []
    for p in nokta:
        p = [int(round(p[0])), int(round(p[1]))]
        if r and r[-1] == p:
            continue
        if len(r) >= 2 and (r[-2][0] == r[-1][0] == p[0] or r[-2][1] == r[-1][1] == p[1]):
            r[-1] = p
            continue
        r.append(p)
    return r


def _th_taslak_denetle(model, T, bd):
    """Hazır olmayan bölge dosyası (taslak): hazır yapılınca _th_bolge'nin durduracağı ya da sessizce atlayacağı içerik yanlışları şimdiden
    HATA: parça kümesi = bölgenin kayıttaki parçaları, görünüş kitaplıkta, kayıtlı geçiş adı konum.json'da, geçit yeri bilinen katta,
    geçidin andığı kablo kayıtta, kaydir parçası dosyada, uc_sonra uçları bu bölgede. Tahta üretilmez."""
    f, bolge = bd["_dosya"], bd.get("bolge")
    adlar = [p["ad"] for p in model["parcalar"] if (p.get("konum") or {}).get("bolge") == bolge]
    hp = bd.get("parcalar") or {}
    for ad in adlar:
        if ad not in hp:
            R.hata("%s: parça eksik: %s" % (f, ad))
    GR, CIZ = (T or {}).get("gorunusler") or {}, _th_cizerler()
    for ad, cfg in hp.items():
        if ad not in adlar:
            R.hata("%s: bölgede olmayan parça: %s" % (f, ad))
        if (cfg or {}).get("gorunus") not in GR or (cfg or {}).get("gorunus") not in CIZ:
            R.hata("%s: %s parçasının görünüşü %r kütüphanede yok" % (f, ad, (cfg or {}).get("gorunus")))
    katlar = {k.get("kimlik") for k in bd.get("katlar") or []}
    gecis_adlari = {g.get("ad") for g in (model.get("konum") or {}).get("gecisler") or []}
    kablolar = {k["kimlik"] for k in model["kablolar"]}
    for g in bd.get("gecitler") or []:
        yer = "%s geçit %s" % (f, g.get("kimlik"))
        if g.get("kayit_gecis") and g["kayit_gecis"] not in gecis_adlari:
            R.hata("%s: konum.json'da '%s' geçişi yok" % (yer, g["kayit_gecis"]))
        for k in g.get("yer") or {}:
            if k not in katlar:
                R.hata("%s: yer katı %r dosyanın katlarında yok" % (yer, k))
        for k in g.get("kablolar") or []:
            if k not in kablolar:
                R.hata("%s: %s kablosu kayıtta yok" % (yer, k))
    for k in bd.get("tel_gecitleri") or {}:
        if k not in kablolar:
            R.hata("%s tel_gecitleri: %s kablosu kayıtta yok" % (f, k))
    for ad in bd.get("kaydir") or {}:
        if ad not in hp:
            R.hata("%s kaydir: %s parçası dosyada yok" % (f, ad))
    uclar = {"u:%s%s" % (d["etiket"], y) for k in model["kablolar"] for d in k["damarlar"] for y, u in (d.get("uclar") or {}).items()
             if u.get("parca") in adlar}
    for an, sonra_an in (bd.get("uc_sonra") or {}).items():
        if an not in uclar or sonra_an not in uclar:
            R.hata("%s uc_sonra: %s ya da %s bu bölgenin ucu değil" % (f, an, sonra_an))
    for asama, l in (bd.get("olcum_adimi") or {}).items():   # kapı sırası eki: ölçüm adımı alt_adim ya da olcumler (kapıda var)
        for oz in l or []:
            _th_olcum_oge(model, int(asama) if str(asama).isdigit() else asama, oz, "%s olcum_adimi %s" % (f, asama))


def _th_kapi_alt_adimlari(g):
    """Kapı ölçümleri alt adıma (66-kapi.js L.kapiKaynaklari ile aynı kural: 'alt adım N' sözü, yoksa önceki alt adım; alt adımı olmayan
    kapıda bütün satırlar None anahtarında)."""
    r, simdiki = OrderedDict(), None
    for o in g["olcumler"]:
        m = re.search(r"alt adım (\d+)", str(o.get("ne") or ""))
        if m:
            simdiki = int(m.group(1))
        r.setdefault(simdiki, []).append(o["id"])
    return r


def _th_olcum_oge(model, asama, oz, yer):
    """Bölge dosyası olcum_adimi öğesi → (kapı, ölçüm kimlikleri, kapıdaki madde no'ları) ya da None (HATA yazılır). alt_adim: alt adımlı
    kapının bir alt adımı (kapı 10); olcumler (kapı sırası eki): alt adımı olmayan kapıda (kapı 11) ölçüm kimlikleri, kapıdaki sırayla, yinelenmesiz."""
    if not isinstance(oz, dict):
        R.hata("%s: öğe nesne değil" % yer)
        return None
    _th_alanlar(oz, TAHTA_OLCUM_ALAN, yer)
    g = next((x for x in model["kapilar"] if x["asama_no"] == asama), None)
    if not g:
        R.hata("%s: aşamanın kapısı yok" % yer)
        return None
    tum = [o["id"] for o in g["olcumler"]]
    if ("alt_adim" in oz) == ("olcumler" in oz) or ("alt_adim" in oz and oz["alt_adim"] is None):
        R.hata("%s: alt_adim (alt adımlı kapı) ya da olcumler (alt adımı olmayan kapı) gerekli, ikisinden yalnız biri" % yer)
        return None
    if "olcumler" in oz:
        ids = oz.get("olcumler")
        if not isinstance(ids, list) or not ids or any(i not in tum for i in ids) or len(set(ids)) != len(ids) or ids != sorted(ids, key=tum.index):
            R.hata("%s: olcumler %r kapı %s ölçümlerinden olmalı, kapıdaki sırayla ve yinelenmesiz (%s)" % (yer, ids, g["no"], ", ".join(tum)))
            return None
        if any(k is not None for k in _th_kapi_alt_adimlari(g)):
            R.hata("%s: kapı %s alt adımlı; olcumler yerine alt_adim yaz" % (yer, g["no"]))
            return None
        return g, list(ids), [tum.index(i) + 1 for i in ids]
    ids = _th_kapi_alt_adimlari(g).get(oz.get("alt_adim")) or []
    if not ids:
        R.hata("tahta.json olcum_adimi %s: kapıda alt adım %s yok" % (asama, oz.get("alt_adim")))
        return None
    return g, ids, [tum.index(i) + 1 for i in ids]


def tahta_alanlari(X, model, S):
    T, BD = tahta_oku()
    konum = model.get("konum") or {}
    gos = (model.get("gosterim") or {}).get("bolge") or {}
    dosya = _th_dosya_denetle(T, BD, konum)
    for bd in dosya.values():   # hazır olmayan dosya da içerikçe denetlenir (üretilmez)
        if bd.get("hazir") is not True:
            _th_taslak_denetle(model, T, bd)
    R.dur_gerekirse("tahta")

    def bolge_ad(b):
        return gos.get(b) or re.sub(r"\s*\((?:[FK]\d)\)$", "", b or "")
    met = OrderedDict((T or {}).get("metinler") or {})
    met_str = [k for k, v in met.items() if isinstance(v, str)]
    S.gorunen_ekle(met, met_str)
    fiil = OrderedDict((T or {}).get("fiiller") or {})
    S.gorunen_ekle(fiil, [k for k, v in fiil.items() if isinstance(v, str)])
    out = OrderedDict([("surum", 1), ("sinif", "oneri"), ("metinler", met), ("fiiller", fiil), ("bolgeler", [])])
    for b in konum.get("bolgeler") or []:
        bd = dosya.get(b["ad"])
        hz = bd if bd and bd.get("hazir") is True else None
        e = OrderedDict([("kimlik", _th_kimlik(b["ad"])), ("bolge", b["ad"]),
                         ("gorunen", {"ad": (bd.get("ad") if bd and bd.get("ad") else None) or bolge_ad(b["ad"])}), ("hazir", bool(hz)), ("dosya", bool(bd)),
                         ("parca_sayisi", b.get("parca_sayisi")), ("demet_kablo_sayisi", b.get("kablo_sayisi"))])
        if hz:
            e.update(_th_bolge(X, model, S, T, hz, bolge_ad))
        out["bolgeler"].append(e)
    R.dur_gerekirse("tahta")
    out["uclar"] = _th_uc_haritasi(model, out)
    for e in out["bolgeler"]:   # liste: bölgenin uç sayısı ve uçlarının takılacağı aşamalar (liste aşama sırasıyla dizilir)
        ass = sorted({v["asama"] for v in out["uclar"].values() if v["bolge"] == e["kimlik"]})
        e["uc_sayisi"] = sum(1 for v in out["uclar"].values() if v["bolge"] == e["kimlik"])
        # kablo sayısı kayıttan (bölgede en az bir ucu olan kablo), hazır olsun olmasın; konum.json demet sayısı başka bir sayıdır
        e["kablo_sayisi"] = len({v["kablo"] for v in out["uclar"].values() if v["bolge"] == e["kimlik"]})
        if e.get("sayimlar") and e["sayimlar"].get("kablo") != e["kablo_sayisi"]:
            R.hata("tahta %s: liste kablo sayısı %s, tahtanın sayımı %s" % (e["kimlik"], e["kablo_sayisi"], e["sayimlar"].get("kablo")))
        e["asamalar"] = [ass[0], ass[-1]] if ass else []
    out["ilk_enerji"] = _th_ilk_enerji(model, T, out)
    out["kapi_sonra"] = _th_kapi_sonra(model, T, out)
    _th_kapsama(model, out)
    R.dur_gerekirse("tahta")
    model["tahta"] = out
    hz = [b for b in out["bolgeler"] if b["hazir"]]
    model["meta"]["sayimlar"]["tahta"] = {"hazir_bolge": len(hz), "adim": sum(len(b["adimlar"]) for b in hz),
                                          "uc_adimi": sum(1 for b in hz for a in b["adimlar"] if a["tur"] == "uc"),
                                          "uc": sum(b["sayimlar"]["uc"] for b in hz),
                                          "tahtasiz_uc": sum(1 for v in out["uclar"].values() if not v["hazir"])}


def _th_uc_asama(k, u):
    """Ucun takılacağı aşama: kartta "şimdi takma" (bosta) ise takılacağı aşama, değilse kablonun aşaması."""
    ke = u.get("kart_ek") or {}
    return ke.get("takilacagi_asama") if ke.get("bu_asamada") == "bosta" and ke.get("takilacagi_asama") else k["asama"]["no"]


def _th_uc_karar(d, y):
    """Uç karar bekliyor mu (bağlanmaz): damar düzeyinde karar ya da ucun kendi kararı (uç adımındaki kuralla aynı)."""
    kb = d.get("karar_bekliyor") or {}
    u = d["uclar"][y]
    return bool(kb.get("deger")) and ((kb.get("damar_duzeyi") is not False and not kb.get("uc")) or bool(u.get("karar_bekliyor")))


def _th_uc_haritasi(model, out):
    """Kayıttaki bütün uçlar (350): anahtar → takılacağı aşama, bölge kimliği, kablo, karar; hazır tahtada adımı.
    "Aşama geldi mi" ve enerji kapısı bu haritadan hesaplanır (tahtası olmayan bölgenin uçları da sayılır)."""
    P = {p["ad"]: p for p in model["parcalar"]}
    kim = {b["bolge"]: b["kimlik"] for b in out["bolgeler"]}
    hazir = {b["kimlik"]: b for b in out["bolgeler"] if b["hazir"]}
    adim = {}
    for b in hazir.values():
        for a in b["adimlar"]:
            if a["tur"] == "uc":
                for u in a["uclar"]:
                    adim.setdefault(u["anahtar"], []).append((b["kimlik"], a["no"]))
    h = OrderedDict()
    for k in model["kablolar"]:
        for d in k["damarlar"]:
            for t, y in _th_taraf(d).items():
                u = d["uclar"][y]
                bo = (P.get(u["parca"], {}).get("konum") or {}).get("bolge")
                an = "u:%s%s" % (d["etiket"], y)
                if bo not in kim:
                    R.hata("tahta: %s ucunun parçası (%s) bilinen bir bölgede değil (%s)" % (an, u["parca"], bo))
                ad = adim.get(an) or []
                h[an] = OrderedDict([("asama", _th_uc_asama(k, u)), ("bolge", kim.get(bo)), ("kablo", k["kimlik"]),
                                     ("damar", d["etiket"]), ("taraf", t), ("parca", u["parca"]), ("karar", _th_uc_karar(d, y)),
                                     ("hazir", kim.get(bo) in hazir), ("adim", ad[0][1] if ad else None)])
    return h


def _th_ilk_enerji(model, T, out):
    """Enerji kapısı (öneri): ilk enerji kapı N'nin enerjisiz alt adımından sonraki tezgâh kaynağıdır. Kapı, o alt adımdan önce durur.
    Kapı kümesi: takılacağı aşaması kapının aşamasından küçük bütün uçlar + o aşamada kapıdan sonra takılmayan uçlar (karar bekleyen sayılmaz,
    ayrı yazılır) ve kapı 1..N−1. "Sonra" uçları: tahta.json ilk_enerji.sonra_parca (kayıttaki aşama sıra gerekçesi)."""
    ie = (T or {}).get("ilk_enerji") or {}
    if not ie:
        return None
    asama, kno = ie.get("asama"), ie.get("kapi")
    g = next((x for x in model["kapilar"] if x["no"] == kno), None)
    if not g or g["asama_no"] != asama:
        R.hata("tahta.json ilk_enerji: kapı %s aşama %s ile eşleşmiyor" % (kno, asama))
        return None
    U = out["uclar"]
    sonra = [an for an, v in U.items() if v["asama"] == asama and v["parca"] in (ie.get("sonra_parca") or [])]
    if not sonra:
        R.hata("tahta.json ilk_enerji: aşama %s'te %s parçasına takılan uç yok" % (asama, ie.get("sonra_parca")))
    kume = [an for an, v in U.items() if (v["asama"] < asama or (v["asama"] == asama and an not in sonra))]
    return OrderedDict([("asama", asama), ("kapi_no", kno), ("alt_adim", ie.get("alt_adim")), ("kapilar", [x["no"] for x in model["kapilar"] if x["no"] < kno]),
                        ("sonra", sonra), ("kume_sayisi", len(kume)), ("karar_sayisi", sum(1 for an in kume if U[an]["karar"])),
                        ("dayanak", ie.get("dayanak")), ("sinif", "oneri")])


def _th_kapi_sonra(model, T, out):
    """Kapanış düzeltmesi 2: ilk enerji kapısından sonraki, aküden enerjili kapıda (kapı 11) kapının kendi aşamasında kapı ölçümünden SONRA takılan uçlar
    (tahta.json kapi_sonra[].sonra_parca; dayanak kayıttaki aşama sıra gerekçesi). Kapı kutusu o aşamanın öbür uçlarını kapıdan önce sayar; "Sıradaki iş" ve
    "ilk eksik" bu uçlara kapı geçmeden göndermez (65-tahta.js). Her ucun kablosu aşamanın sira_gerekcesi'nde adıyla geçmeli (kayıtta dayanağı yoksa hata).
    Dönüş: {"<kapı no>": {kapi_no, asama, sonra: [anahtar], sonra_parca, dayanak, sinif, kayit_not}}.
    Kapı sırası eki: girdi alanları bilinen; her sonra-ucun kablosu sıra gerekçesinde ilk ölçüm sözünden ("ölçül…") SONRA geçmeli; bir uç iki kapının
    sonrasında olamaz; cumle_icerir gerekçede tek bir cümleyi seçmeli ve o cümlede her sonra-ucun kablosu geçmeli. kayit_not {alan, icerir, sinif}
    yalnız alıntının işaretçisidir: metni çalışma anında kart işlevi (L.kart.durakAlinti) aşamanın kaydından keser, tahta yazmaz."""
    ie, r, U = (T or {}).get("ilk_enerji") or {}, OrderedDict(), out["uclar"]
    gor = {}
    for i, ks in enumerate((T or {}).get("kapi_sonra") or []):
        _th_alanlar(ks, TAHTA_KAPI_SONRA_ALAN, "tahta.json kapi_sonra[%d]" % i)
        kno = ks.get("kapi")
        g = next((x for x in model["kapilar"] if x["no"] == kno), None)
        if not g or not g.get("enerji_var") or not ie or kno <= ie.get("kapi"):
            R.hata("tahta.json kapi_sonra: kapı %s ilk enerji kapısından sonraki enerjili bir kapı değil" % kno)
            continue
        asama = g["asama_no"]
        A = next((x for x in model["asamalar"] if x["no"] == asama), {})
        # karar bekleyen uç (U05 dokunmatik) bağlanmaz: listede yok (kapı kutusu onu ayrıca "karar bekleyen" diye yazar)
        sonra = [an for an, v in U.items() if v["asama"] == asama and v["parca"] in (ks.get("sonra_parca") or []) and not v["karar"]]
        if not sonra:
            R.hata("tahta.json kapi_sonra: aşama %s'te %s parçasına takılan uç yok" % (asama, ks.get("sonra_parca")))
        sg = str(A.get("sira_gerekcesi") or "")
        i0 = sg.find("ölçül")
        for an in sonra:
            kre = r"\b%s\b" % re.escape(U[an]["kablo"])
            if not re.search(kre, sg):
                R.hata("tahta.json kapi_sonra: %s kablosu aşama %s sıra gerekçesinde yok (kayıtta dayanak yok)" % (U[an]["kablo"], asama))
            elif i0 < 0 or not re.search(kre, sg[i0:]):
                R.hata("tahta.json kapi_sonra: %s kablosu aşama %s sıra gerekçesinde ölçüm sözünden ('ölçül…') sonra geçmiyor (kayıtta 'ölçümden sonra' dayanağı yok)"
                       % (U[an]["kablo"], asama))
            if an in gor:
                R.hata("tahta.json kapi_sonra: %s iki kapının sonrasında (kapı %s ve %s)" % (an, gor[an], kno))
            gor[an] = kno
        kn = None
        if ks.get("cumle_icerir"):
            ci = ks["cumle_icerir"]
            cl = [c for c in re.split(r"(?<=[.!?])\s+", sg) if ci in c]
            if len(cl) != 1 or sg.count(ci) != 1:
                R.hata("tahta.json kapi_sonra: cumle_icerir %r aşama %s sıra gerekçesinde tek bir cümleyi seçmiyor (%d yerde)" % (ci, asama, sg.count(ci)))
            else:
                for an in sonra:
                    if not re.search(r"\b%s\b" % re.escape(U[an]["kablo"]), cl[0]):
                        R.hata("tahta.json kapi_sonra: %s kablosu cumle_icerir ile seçilen cümlede yok: %r" % (U[an]["kablo"], cl[0]))
                kn = OrderedDict([("alan", "sira_gerekcesi"), ("icerir", ci), ("sinif", "kayit")])
        r[str(kno)] = OrderedDict([("kapi_no", kno), ("asama", asama), ("sonra", sonra), ("sonra_parca", list(ks.get("sonra_parca") or [])),
                                   ("dayanak", ks.get("dayanak")), ("sinif", "oneri")])
        if kn:
            r[str(kno)]["kayit_not"] = kn
    return r


def _th_durak_sonra(model, T):
    """Kapı sırası eki: tahta.json kapi_sonra[] girdilerinin kayıttan uç kümesi (kapının aşamasında sonra_parca parçasına takılan, karar
    beklemeyen uçlar; _th_kapi_sonra ile aynı kural, bölge tahtası kurulurken o daha hesaplanmadığı için kayıttan). Dönüş: anahtar → kapı no.
    Girdinin denetimi (HATA) _th_kapi_sonra'da."""
    r = OrderedDict()
    ie = (T or {}).get("ilk_enerji") or {}
    for ks in (T or {}).get("kapi_sonra") or []:
        g = next((x for x in model["kapilar"] if x["no"] == ks.get("kapi")), None)
        if not g or not g.get("enerji_var") or not ie or g["no"] <= ie.get("kapi"):
            continue
        for k in model["kablolar"]:
            for d in k["damarlar"]:
                for t, y in _th_taraf(d).items():
                    u = d["uclar"][y]
                    if _th_uc_asama(k, u) == g["asama_no"] and u["parca"] in (ks.get("sonra_parca") or []) and not _th_uc_karar(d, y):
                        r.setdefault("u:%s%s" % (d["etiket"], y), g["no"])
    return r


def _th_durak_denetle(hz, adimlar, DS):
    """Kapı sırası eki (üretimi durdurur): tahtada kapıdan sonra takılacak uç (DS: anahtar → kapı; kayıt: aşama sıra gerekçesi) olan her aşamada
    a) kapı adımı var; b) her sonra-uç adımı kapı adımından ve o kapının bu aşamadaki ölçüm adımlarından sonra; c) aşamanın sonra-uç olmayan,
    karar beklemeyen her uç adımı kapı adımından ve ilk ölçüm adımından önce; d) ölçüm adımları kapı adımından önce. Bölge dosyasıyla bozulan
    sıra (uc_sonra, olcum_adimi yer) burada durur."""
    f = hz["_dosya"]
    for asama in sorted({a["asama"] for a in adimlar if a["tur"] == "uc" and any(u["anahtar"] in DS for u in a["uclar"])}):
        kno = next(DS[u["anahtar"]] for a in adimlar if a["tur"] == "uc" and a["asama"] == asama for u in a["uclar"] if u["anahtar"] in DS)
        kp = [a["no"] for a in adimlar if a["tur"] == "kapi" and a["asama"] == asama]
        ol = [a["no"] for a in adimlar if a["tur"] == "olcum" and a["asama"] == asama and a.get("kapi_no") == kno]
        if len(kp) != 1:
            R.hata("%s aşama %s: kapı %s durağının kapı adımı yok ya da birden çok (%s)" % (f, asama, kno, kp))
            continue
        gec = kp[0]
        for a in adimlar:
            if a["tur"] != "uc" or a["asama"] != asama:
                continue
            ans = [u["anahtar"] for u in a["uclar"]]
            if any(x in DS for x in ans):
                if a["no"] < gec or any(a["no"] < o for o in ol):
                    R.hata("%s adım %d: kapıdan sonra takılacak uç %s kapı %s durağından (kapı adımı %d, ölçüm adımı %s) önce"
                           % (f, a["no"], ", ".join(ans), kno, gec, ol or "yok"))
            elif not a.get("karar") and (a["no"] > gec or (ol and a["no"] > min(ol))):
                R.hata("%s adım %d: %s kapı %s durağından önce takılmalı (kapı adımı %d, ölçüm adımı %s)" % (f, a["no"], ", ".join(ans), kno, gec, ol or "yok"))
        if ol and max(ol) > gec:
            R.hata("%s aşama %s: kapı %s ölçüm adımı (adım %d) kapı adımından (adım %d) sonra" % (f, asama, kno, max(ol), gec))


def _th_kapsama(model, out):
    """T10 (uret tarafı): 350 ucun bölge haritası tam; hazır tahtalarda her uç en çok bir uç adımında; her hazır bölgenin uç kümesi
    beklenen kümeyle (parçası o bölgede olan uçlar) eşit; bölge dışı listesinde kendi bölgesinin ucu yok."""
    U = out["uclar"]
    beklenen = sum(2 * len(k["damarlar"]) for k in model["kablolar"])
    if len(U) != beklenen:
        R.hata("tahta: uç haritasında %d uç var, kayıtta %d" % (len(U), beklenen))
    gor = defaultdict(list)
    for b in out["bolgeler"]:
        if not b["hazir"]:
            continue
        kume = set()
        for a in b["adimlar"]:
            if a["tur"] == "uc":
                for u in a["uclar"]:
                    gor[u["anahtar"]].append("%s/%s" % (b["kimlik"], a["no"]))
                    kume.add(u["anahtar"])
            for x in a.get("bolge_disi") or []:
                if (U.get(x["anahtar"]) or {}).get("bolge") == b["kimlik"]:
                    R.hata("tahta %s adım %s: bölge dışı listesinde bu bölgenin ucu: %s" % (b["kimlik"], a["no"], x["anahtar"]))
        bek = {an for an, v in U.items() if v["bolge"] == b["kimlik"]}
        if kume != bek:
            R.hata("tahta %s: uç kümesi beklenenle aynı değil (eksik %s, fazla %s)" % (b["kimlik"], sorted(bek - kume)[:8], sorted(kume - bek)[:8]))
    for an, yer in gor.items():
        if len(yer) > 1:
            R.hata("tahta: %s birden çok uç adımında: %s" % (an, ", ".join(yer)))


KISA_SINIR = 52   # kısa talimat satırı en çok (tahta_sina.js ile aynı)


def _th_bolge(X, model, S, T, hz, bolge_ad):
    olc = dict(T.get("olcek") or {})
    olc.update(hz.get("olcek") or {})   # bölge başına ölçek (bölge dosyası olcek alanı; verilmeyen ortaktan)
    s, pay, G = olc.get("birim_mm", 3), olc.get("pay", 40), olc.get("izgara", 10)
    EP, CK, ARA = olc.get("engel_pay", 8), olc.get("cikis", 24), olc.get("kat_arasi", 90)
    IZ_IC = olc.get("izgara_ic", 20)   # m2 B3: 2 sıralı başlığın iç sırasının kenardan uzaklığı (birim)
    met = dict(T.get("metinler") or {})
    met.update(hz.get("metinler") or {})   # bölgeye özgü sözler (giriş, kat adları, önce adımı, akü notu) bölge dosyasında
    fiil, kisa = T.get("fiiller") or {}, T.get("fiiller_kisa") or {}
    KEK = kart_ek_oku()   # ara eleman yalnız kart ekinde kayıtlıysa (ara_elemanlar boş; ör. A02.1 el acil stopu köprüsü) talimat adını söyler
    BAK = T.get("bakislar") or {}
    CIZ = _th_cizerler()
    bolge = hz["bolge"]
    P = {p["ad"]: p for p in model["parcalar"]}
    KM = {k["kimlik"]: k for k in model["kablolar"]}
    A = {a["no"]: a for a in model["asamalar"]}
    kapi_asama = {g["asama_no"]: g["no"] for g in model["kapilar"]}
    DS = _th_durak_sonra(model, T)   # kapı sırası eki: kapı ölçümünden sonra takılacak uç → kapı no (kayıttan)
    adlar = [p["ad"] for p in model["parcalar"] if (p.get("konum") or {}).get("bolge") == bolge]
    hp = hz.get("parcalar") or {}
    for ad in adlar:
        if ad not in hp:
            R.hata("tahta.json %s: parça eksik: %s" % (hz["kimlik"], ad))
    for ad in hp:
        if ad not in adlar:
            R.hata("tahta.json %s: bölgede olmayan parça: %s" % (hz["kimlik"], ad))
    gecis_adlari = {g.get("ad") for g in (model.get("konum") or {}).get("gecisler") or []}
    for g in hz.get("gecitler") or []:
        if g.get("kayit_gecis") and g["kayit_gecis"] not in gecis_adlari:
            R.hata("tahta.json geçit %s: konum.json'da '%s' geçişi yok" % (g["kimlik"], g["kayit_gecis"]))
    R.dur_gerekirse("tahta")

    # ---------- katlar (kat başına bakış: üstten x / z, önden ve arkadan x / y; arkadan bakışta x ekranda ters)
    katlar, ust, W = [], 0, 0
    bakis0 = hz.get("bakis") or "ustten"
    ilk_bakis = hz["katlar"][0].get("bakis") or bakis0
    for kt in hz["katlar"]:
        bk = kt.get("bakis") or bakis0
        bt = BAK[bk]
        sm = kt["sinir_mm"]
        dk = "z" if bk == "ustten" else "y"
        w, h = (sm["x1"] - sm["x0"]) * s, (sm[dk + "1"] - sm[dk + "0"]) * s
        rw = kt.get("raf_w") or 0
        # çerçeve sözleri: robota önden bakanın sağı (+x) ekranın hangi yanındaysa o yanda "sağ" (arkadan bakışta yer değiştirir)
        sx = 1 if bt.get("yatay", 1) > 0 else -1
        sol_ad, sag_ad = (met["yan_ad_sol"], met["yan_ad_sag"]) if sx > 0 else (met["yan_ad_sag"], met["yan_ad_sol"])
        bo = OrderedDict([("tur", bk), ("yatay", sx), ("ad", bt.get("ad")), ("cumle", bt.get("cumle")), ("ust", bt.get("ust")), ("alt", bt.get("alt")),
                          ("sol", _th_yer(met.get("yan_sol"), yan=sol_ad)), ("sag", _th_yer(met.get("yan_sag"), yan=sag_ad))])
        if bt.get("ters_cevir"):
            bo["ters_cevir"] = bt["ters_cevir"]
        S.gorunen_ekle(bo, [x for x in ("ad", "cumle", "ust", "alt", "sol", "sag", "ters_cevir") if bo.get(x)])
        kad = met.get(kt.get("ad_anahtar")) or kt["kimlik"]
        if bk != ilk_bakis:   # tahtada başka bakışla çizilen kat: bant adında bakışı da yazar
            kad = "%s · %s" % (kad, bt.get("ad"))
        k = OrderedDict([("kimlik", kt["kimlik"]), ("konum_kat", kt.get("konum_kat")),
                         ("gorunen", {"ad": kad}),
                         ("ust", ust), ("alt", ust + h + 2 * pay), ("x", pay), ("y", ust + pay), ("w", w), ("h", h),
                         ("sinir_mm", sm), ("raf", OrderedDict([("x", pay + w + pay), ("y", ust + pay), ("w", rw), ("h", h)]) if rw else None),
                         ("bakis", bo)])
        katlar.append(k)
        W = max(W, pay + w + pay + rw + 20)
        ust = k["alt"] + ARA
    KAT = {k["kimlik"]: k for k in katlar}
    H = katlar[-1]["alt"]

    def XY(k, x, z=None, y=None):
        sm, bk = k["sinir_mm"], k["bakis"]["tur"]
        if bk == "ustten":
            return (x - sm["x0"]) * s + pay, (z - sm["z0"]) * s + k["ust"] + pay
        yx = (x - sm["x0"]) if bk == "onden" else (sm["x1"] - x)
        return yx * s + pay, (sm["y1"] - y) * s + k["ust"] + pay

    def kat_yeri(k, m, ad):
        """konum.json merkezi kat bakışında: üstten x / z (yoksa kutu ortası), önden / arkadan x / y. Eksikse None (uydurulmaz)."""
        if k["bakis"]["tur"] == "ustten":
            if m.get("x") is None and m.get("_kutu"):
                return XY(k, (m["_kutu"]["x0"] + m["_kutu"]["x1"]) / 2.0, z=(m["_kutu"]["z0"] + m["_kutu"]["z1"]) / 2.0)
            return XY(k, m["x"], z=m["z"]) if m.get("x") is not None and m.get("z") is not None else None
        return XY(k, m["x"], y=m["y"]) if m.get("x") is not None and m.get("y") is not None else None

    # ---------- parçalar
    gorunus = T.get("gorunusler") or {}
    parcalar = []
    for ad in adlar:
        p, cfg = P[ad], hp[ad]
        ko = p.get("konum") or {}
        gr = cfg.get("gorunus")
        kat = cfg.get("kat") or next((k["kimlik"] for k in katlar if k["konum_kat"] == ko.get("kat")), None)
        if kat not in KAT:
            R.hata("tahta.json %s: %s parçasının katı belli değil" % (hz["kimlik"], ad))
            continue
        if gr == "bara" and not p.get("bara"):
            R.hata("tahta.json: %s bara değil ama görünüşü bara" % ad)
        if gr == "sigorta-kutusu" and not p.get("sigorta"):
            R.hata("tahta.json: %s sigorta kutusu değil" % ad)
        # görünüş kütüphanesi: ortak tahta.json gorunusler (boyut) + 26-tahta-ciz.js R.<ad> (çizim) + stil.css .th-* (renk)
        if gr not in gorunus or gr not in CIZ:
            R.hata("%s: %s parçasının görünüşü %r kütüphanede yok (tahta.json gorunusler: %s, 26-tahta-ciz.js R.%s: %s)"
                   % (hz["_dosya"], ad, gr, "var" if gr in gorunus else "yok", gr, "var" if gr in CIZ else "yok"))
        yon = cfg.get("yon")
        if yon and gr == "bara":
            R.hata("%s: %s bara; saplama sırası konum.json'dan gelir, yön verilmez" % (hz["_dosya"], ad))
        guven = ko.get("guven") or "yok"
        raf = bool(cfg.get("raf")) or guven == "yok"
        if guven == "yok" and not cfg.get("raf"):
            R.hata("tahta.json: %s parçasının yeri kayıtta yok; rafta durmalı" % ad)
        if gr == "bara":
            xs = [sp["x"] for sp in ko.get("saplamalar") or []]
            w, h = ((max(xs) - min(xs)) * s + 120 if xs else 300), 70
        else:
            w, h = cfg.get("boyut") or gorunus.get(gr) or [160, 120]
        if yon and int(yon.get("aci") or 0) in (90, 270):   # dik takılan parça: kutu döner
            w, h = h, w
        m = dict(ko.get("merkez") or {})
        if ko.get("kutu"):
            m["_kutu"] = ko["kutu"]
        bk = KAT[kat]["bakis"]["tur"]
        if not raf:
            xy = kat_yeri(KAT[kat], m, ad)
            if xy is None:
                R.hata("%s: %s parçasının %s bakışındaki yeri kayıtta yok (merkez %s); rafa koy (raf: n)" % (hz["_dosya"], ad, bk, "x / z" if bk == "ustten" else "x / y"))
                continue
            cx, cy = xy
            if m.get("x") is None and m.get("_kutu"):
                m["x"], m["z"] = (m["_kutu"]["x0"] + m["_kutu"]["x1"]) / 2.0, (m["_kutu"]["z0"] + m["_kutu"]["z1"]) / 2.0
        else:
            cx = cy = 0
        sx = KAT[kat]["bakis"]["yatay"]
        parcalar.append({"ad": ad, "gorunus": gr, "kat": kat, "raf": raf, "raf_sira": cfg.get("raf") or 99,
                         "x": cx - w / 2.0, "y": cy - h / 2.0, "w": w, "h": h, "_kx": sx * (m.get("x") or 0),
                         "_kz": (m.get("z") or 0) if bk == "ustten" else -(m.get("y") or 0), "_mx": m.get("x") or 0, "_sx": sx,
                         "guven": guven, "cfg": cfg, "p": p, "yon": yon})
    R.dur_gerekirse("tahta")
    for k in katlar:
        ps = [x for x in parcalar if x["kat"] == k["kimlik"] and not x["raf"]]
        if not _th_yerlesim(ps, k, aralik=olc.get("aralik", 50)):
            kalan = [(a["ad"], b["ad"]) for i, a in enumerate(ps) for b in ps[i + 1:]
                     if min(a["x"] + a["w"], b["x"] + b["w"]) - max(a["x"], b["x"]) > 0 and min(a["y"] + a["h"], b["y"] + b["h"]) - max(a["y"], b["y"]) > 0]
            if kalan:
                R.hata("tahta: %s katında parçalar 200 turda ayrılmadı (%s); tahta.json'da kaydir ver" % (k["kimlik"], "; ".join(" / ".join(x) for x in kalan)))
            else:
                R.uyari("tahta: %s katında bazı parçalar arası %s u'dan dar (binme yok)" % (k["kimlik"], olc.get("aralik", 50)))
        rafta = sorted([x for x in parcalar if x["kat"] == k["kimlik"] and x["raf"]], key=lambda x: (x["raf_sira"], x["ad"]))
        if rafta and not k["raf"]:
            R.hata("tahta: %s katında raf yok ama yeri kayıtta olmayan parça var" % k["kimlik"])
        if rafta:
            rf = k["raf"]
            satirlar, sat, sw = [], [], 0
            for x in rafta:
                if sat and sw + 20 + x["w"] > rf["w"] - 20:
                    satirlar.append(sat)
                    sat, sw = [], 0
                sat.append(x)
                sw += (20 if len(sat) > 1 else 0) + x["w"]
            satirlar.append(sat)
            toplam = sum(max(x["h"] for x in sa) for sa in satirlar) + 40 * (len(satirlar) - 1)
            yy = rf["y"] + (rf["h"] - toplam) / 2.0
            for sa in satirlar:
                sw = sum(x["w"] for x in sa) + 20 * (len(sa) - 1)
                xx = rf["x"] + (rf["w"] - sw) / 2.0
                for x in sa:
                    x["x"], x["y"] = xx, yy
                    xx += x["w"] + 20
                yy += max(x["h"] for x in sa) + 40
    for ad, d in (hz.get("kaydir") or {}).items():
        for x in parcalar:
            if x["ad"] == ad:
                x["x"] += d[0]
                x["y"] += d[1]
    for x in parcalar:
        x["x"], x["y"] = int(round(x["x"])), int(round(x["y"]))

    # ---------- uç noktaları (yuz_uclari sırasıyla; kenar → yan, sıra → yan boyunca eşit aralık, yüz → gövde ortası)
    ROLE = {"87": "ust", "30": "alt", "86": "sol", "85": "sag"}
    for x in parcalar:
        p, bx, by, bw, bh = x["p"], x["x"], x["y"], x["w"], x["h"]
        kenar = defaultdict(list)
        for i, u in enumerate(p.get("yuz_uclari") or []):
            kn = u.get("kenar") or "yuz"
            if x["gorunus"] == "role":
                kn = ROLE.get(str(u.get("kart_yazisi") or "").strip(), "yuz")
            kenar[kn].append((u.get("sira") or 0, i, u))
        nok = {}
        stud = {sp["no"]: sp["x"] for sp in (p.get("konum") or {}).get("saplamalar") or []}
        mx, yon = x["_mx"], x.get("yon")
        # yön verilmemişse uçların yeri parçanın kendi yüz çerçevesinden (döndürmeden): kartta "uç yeri temsilî" notu (port_temsili)
        x["port_temsili"] = not yon and x["gorunus"] != "bara"
        for kn, liste in kenar.items():
            liste.sort(key=lambda t: (t[0], t[1]))
            n = len(liste)
            # m2 B3: kayıtta ızgaralı başlık (2x4: sira = pin no, satir = sıra; yuzler.json izgara): sütun kenar boyunca, 1. sıra içte (kenardan
            # IZ_IC birim), 2. sıra kenarda (22-yuz.js yüz resmiyle aynı). Aynı sütunun iki pini çeyrek sütun kaydırılır: soldan sağa sıra pin
            # numarasıyla aynı kalır (fiş çipi, tel ve ad sırası değişmez; iç sıranın teli dış sıranın pininin üstünden geçmez). Sıra temsilî.
            izl = [u.get("izgara") for _s, _i, u in liste]
            izg_kenar = not yon and kn in ("ust", "alt", "sol", "sag") and all(z and z.get("satir") in (1, 2) and z.get("satir_sayisi") == 2 for z in izl) \
                and len({z["sutun_sayisi"] for z in izl}) == 1
            for j, (sira, i, u) in enumerate(liste):
                if izg_kenar:
                    z = u["izgara"]
                    fr = (z["sutun"] - 0.5 + (-0.25 if z["satir"] == 1 else 0.25)) / float(z["sutun_sayisi"])
                    ic = IZ_IC if z["satir"] == 1 else 0
                    if kn in ("ust", "alt"):
                        px, py, yn = bx + bw * fr, (by + ic) if kn == "ust" else (by + bh - ic), [0, -1 if kn == "ust" else 1]
                        px = _th_izgara(px, G)
                    else:
                        px, py, yn = (bx + ic) if kn == "sol" else (bx + bw - ic), by + bh * fr, [-1 if kn == "sol" else 1, 0]
                        py = _th_izgara(py, G)
                    nok[i] = OrderedDict([("i", i), ("uc_no", u.get("uc_no")), ("kenar", kn), ("x", int(round(px))), ("y", int(round(py))),
                                          ("yon", yn), ("kullanan", list(u.get("kullanan") or [])), ("bos", bool(u.get("bos"))),
                                          ("izgara", OrderedDict([("satir", z["satir"]), ("sutun", z["sutun"])])), ("_ic", ic)])
                    continue
                if yon:   # parçanın yüz çerçevesinde (u, v) → bölge dosyasındaki yönle döndür / aynala → kutuda yer
                    if kn in ("ust", "alt"):
                        uu, vv, yn = (j + 0.5) / n, 0.0 if kn == "ust" else 1.0, [0, -1 if kn == "ust" else 1]
                    elif kn in ("sol", "sag"):
                        uu, vv, yn = 0.0 if kn == "sol" else 1.0, (j + 0.5) / n, [-1 if kn == "sol" else 1, 0]
                    else:
                        uu, vv, yn = (j + 0.5) / n, 0.5, None
                    uu, vv, yn, kn2 = _th_yon_uygula(uu, vv, yn, yon)
                    px, py = bx + bw * uu, by + bh * vv
                    if kn2 in ("sol", "sag"):
                        py = _th_izgara(py, G)
                    else:
                        px = _th_izgara(px, G)
                    nok[i] = OrderedDict([("i", i), ("uc_no", u.get("uc_no")), ("kenar", kn2), ("x", int(round(px))), ("y", int(round(py))),
                                          ("yon", yn), ("kullanan", list(u.get("kullanan") or [])), ("bos", bool(u.get("bos")))])
                    continue
                if kn in ("ust", "alt"):
                    px, py, yn = bx + bw * (j + 0.5) / n, by if kn == "ust" else by + bh, [0, -1 if kn == "ust" else 1]
                    px = _th_izgara(px, G)
                elif kn in ("sol", "sag"):
                    px, py, yn = bx if kn == "sol" else bx + bw, by + bh * (j + 0.5) / n, [-1 if kn == "sol" else 1, 0]
                    py = _th_izgara(py, G)
                else:
                    if x["gorunus"] == "bara" and sira in stud:   # saplama yeri kayıttan (arkadan bakışta x ters)
                        px = bx + bw / 2.0 + x["_sx"] * (stud[sira] - mx) * s
                    else:
                        px = bx + bw * (j + 0.5) / n
                    px, py, yn = _th_izgara(px, G), by + bh / 2.0, None
                nok[i] = OrderedDict([("i", i), ("uc_no", u.get("uc_no")), ("kenar", kn), ("x", int(round(px))), ("y", int(round(py))),
                                      ("yon", yn), ("kullanan", list(u.get("kullanan") or [])), ("bos", bool(u.get("bos")))])
        x["noktalar"] = [nok[i] for i in sorted(nok)]

    # ---------- geçitler
    gecitler = []
    plan_y = {kt.get("ad"): (kt.get("y_mm") or [None])[0] for kt in ((model.get("konum") or {}).get("taban_plani") or {}).get("katlar") or []}
    for g in hz.get("gecitler") or []:
        yerler = []
        for kid, yy in (g.get("yer") or {}).items():
            if kid not in KAT:
                R.hata("tahta.json geçit %s: kat yok: %s" % (g["kimlik"], kid))
                continue
            dk = "z" if KAT[kid]["bakis"]["tur"] == "ustten" else "y"
            if yy.get("x") is None or yy.get(dk) is None:
                R.hata("%s geçit %s: %s katında yer x / %s olmalı (%s bakışı)" % (hz["_dosya"], g["kimlik"], kid, dk, KAT[kid]["bakis"]["tur"]))
                continue
            gx, gy = XY(KAT[kid], yy["x"], **{dk: yy[dk]})
            yerler.append(OrderedDict([("kat", kid), ("x", _th_izgara(gx, G)), ("y", _th_izgara(gy, G))]))
        # sınıf: kayıtlı (konum.json geçişi) · aynı plaka (taban planında iki kat aynı yükseklikte; delik yok) · kayıtta yok
        sinif = g.get("sinif") or ("kayit" if g.get("kayit_gecis") else None)
        if sinif == "ayni-plaka":
            y0 = plan_y.get(g.get("ayni_plaka_kat"))
            for kid in (g.get("yer") or {}):
                ky = plan_y.get((KAT.get(kid) or {}).get("konum_kat"))
                if y0 is None or ky is None or abs(y0 - ky) > 0.01:
                    R.hata("%s geçit %s: aynı plaka doğrulanamadı (%s y %s, %s y %s; konum.json taban_plani)"
                           % (hz["_dosya"], g["kimlik"], (KAT.get(kid) or {}).get("konum_kat"), ky, g.get("ayni_plaka_kat"), y0))
        for kb_ in g.get("kablolar") or []:
            if kb_ not in KM:
                R.hata("%s geçit %s: kablolar listesinde kayıtta olmayan kablo %s" % (hz["_dosya"], g["kimlik"], kb_))
        gecitler.append(OrderedDict([("kimlik", g["kimlik"]), ("no", g["no"]), ("ad", g["ad"]), ("gorunen", {"ad": g["ad"]}),
                                     ("kayit_gecis", g.get("kayit_gecis")), ("sinif", sinif),
                                     ("katlar_arasi", bool(g.get("katlar_arasi"))), ("yerler", yerler),
                                     ("hedef_parcalar", g.get("hedef_parcalar") or []), ("hedef_bolgeler", g.get("hedef_bolgeler") or []),
                                     ("kablolar", g.get("kablolar") or []), ("dayanak", g.get("dayanak"))]))
        if g.get("ara"):   # m2 A1: aynı kat içinde yol noktası (yalnız işaretli geçitte; alan yoksa eski geçit)
            gecitler[-1]["ara"] = True
    GC = {g["kimlik"]: g for g in gecitler}
    arasilar = [g for g in gecitler if g["katlar_arasi"]]
    TG = hz.get("tel_gecitleri") or {}
    for kb_, lst in TG.items():
        if kb_ not in KM:
            R.hata("%s tel_gecitleri: %s kablosu kayıtta yok" % (hz["_dosya"], kb_))
        for gid in lst:
            if gid not in GC:
                R.hata("%s tel_gecitleri %s: geçit %s yok" % (hz["_dosya"], kb_, gid))

    def cikis_gecidi(g):   # bölge dışına çıkılan geçit (katlar arası ya da yol noktası değil)
        return not g["katlar_arasi"] and not g.get("ara")

    def arasi_sec(tel, ka, kb, pa, pb):
        """Kat geçen telin geçidi (tel başına): iki katta da yeri olan katlar arası geçitlerden, kablosunu adıyla sayan; yoksa iki ucuna
        en yakın (ızgara uzaklığı). Seçim öneridir; geçidin kendisi kayıtlı / aynı plaka / kayıtta yok diye çizilir."""
        ad = [g for g in arasilar if {ka, kb} <= {y["kat"] for y in g["yerler"]}]
        if not ad:
            return None
        ad_k = [g for g in ad if tel["kablo"] in g["kablolar"]]
        if ad_k:
            return ad_k[0]

        def uz(g):
            ya = next(y for y in g["yerler"] if y["kat"] == ka)
            yb = next(y for y in g["yerler"] if y["kat"] == kb)
            return abs(pa[0] - ya["x"]) + abs(pa[1] - ya["y"]) + abs(pb[0] - yb["x"]) + abs(pb[1] - yb["y"])
        return min(ad, key=lambda g: (uz(g), g["no"]))

    def gecit_bul(parca, kablo=None):
        b = (P.get(parca, {}).get("konum") or {}).get("bolge")
        if kablo in TG:   # m2 A1: sıralı geçit listesi yazılmış kablo bölge dışına listedeki çıkış geçidinden çıkar
            ad = [GC[x] for x in TG[kablo] if x in GC and cikis_gecidi(GC[x]) and (parca in GC[x]["hedef_parcalar"] or b in GC[x]["hedef_bolgeler"])]
            if len(ad) != 1:
                R.hata("%s tel_gecitleri %s: %s (%s) ucu için listede tek çıkış geçidi olmalı (%d)" % (hz["_dosya"], kablo, parca, b, len(ad)))
            return ad[0] if ad else None
        # bölge dışı uçta geçidin kablolar listesi önce: aynı parçaya iki ayrı yerden giden teller (ör. etekte sigorta kutusuna A01 mantar
        # deliğinden, G04 ana anahtar yanından). Katlar arası geçit burada seçilmez (arasi_sec); kablolar listesi yoksa eski kural.
        for g in gecitler:
            if kablo and kablo in g["kablolar"] and not g["katlar_arasi"] and (parca in g["hedef_parcalar"] or b in g["hedef_bolgeler"]):
                return g
        for g in gecitler:
            if parca in g["hedef_parcalar"]:
                return g
        for g in gecitler:
            if b in g["hedef_bolgeler"]:
                return g
        return None

    # ---------- uçlar ve teller
    PX = {x["ad"]: x for x in parcalar}

    def nokta_bul(u):
        x = PX.get(u["parca"])
        yu = u.get("yuz_uc") or {}
        if not x or yu.get("uc_no") is None:
            return None
        for n in x["noktalar"]:
            if n["uc_no"] == yu["uc_no"]:
                return n["i"]
        return None
    uclar, teller = [], OrderedDict()
    for k in model["kablolar"]:
        for d in k["damarlar"]:
            ta = _th_taraf(d)
            if not any(d["uclar"][y]["parca"] in PX for y in "ab"):
                continue
            tel = OrderedDict([("kimlik", d["etiket"]), ("kablo", k["kimlik"]), ("damar", d["etiket"]), ("sira", d["sira"]),
                               ("renk", OrderedDict([("hex", (d.get("tel_rengi") or {}).get("hex") or "#9e9e9e"),
                                                     ("ad", ((d.get("tel_rengi") or {}).get("ad") or "renk kayıtta yok").split(" (")[0]),
                                                     ("sinif", (d.get("tel_rengi") or {}).get("sinif") or "bilinmiyor")])),
                               ("kalinlik", (k.get("kesit") or {}).get("kalinlik") or 1), ("kesit", (k.get("kesit") or {}).get("metin")),
                               # kesit kayıtta yoksa kalınlık sözü yazılmaz (çizimdeki çizgi kalınlığı temsilî)
                               ("kalinlik_kayit", bool((k.get("kesit") or {}).get("awg"))),
                               ("uclar", []), ("yol", []), ("yol_sinif", "oneri"), ("ara", []),
                               ("enerjili", OrderedDict([("acil", bool((k.get("acil_stopta_enerjili") or {}).get("deger"))),
                                                         ("canli_uclar", []), ("aku_tarafi", bool((k.get("ana_anahtar_kapaliyken_canli") or {}).get("aku_tarafi")))])),
                               # üçlü düzeltme 1 (M2): "karar bekliyor: bağlama" etiketi yalnız kararı bekleyen uç bu tahtadaysa (R5 uç düzeyi;
                               # damar düzeyi kararda iki uç da bekler). U05: karar ekran ucunda; hub tahtasında etiket yok, hub ucu takılır.
                               ("karar", bool((d.get("karar_bekliyor") or {}).get("deger")) and any(
                                   d["uclar"][y]["parca"] in PX and d["uclar"][y].get("karar_bekliyor") for y in "ab"))])
            for t, y in ta.items():
                u = d["uclar"][y]
                ke = u.get("kart_ek") or {}
                asama = ke.get("takilacagi_asama") if ke.get("bu_asamada") == "bosta" and ke.get("takilacagi_asama") else k["asama"]["no"]
                ic = u["parca"] in PX
                uc = OrderedDict([("damar", d["etiket"]), ("yan", y), ("taraf", t), ("parca", u["parca"]),
                                  ("bolge", (P.get(u["parca"], {}).get("konum") or {}).get("bolge")), ("bolgede", ic),
                                  ("nokta_i", nokta_bul(u) if ic else None), ("gecit", None), ("asama", asama),
                                  ("anahtar", "u:%s%s" % (d["etiket"], y))])
                if ic and uc["nokta_i"] is None:
                    R.hata("tahta: %s %s ucu %s parçasında nokta bulunamadı" % (d["etiket"], t, u["parca"]))
                if not ic:
                    g = gecit_bul(u["parca"], k["kimlik"])
                    if not g:
                        R.hata("tahta: %s %s ucu (%s, %s) için geçit yok" % (d["etiket"], t, u["parca"], uc["bolge"]))
                    else:
                        uc["gecit"] = g["kimlik"]
                if u.get("kapaliyken_canli"):
                    tel["enerjili"]["canli_uclar"].append(y)
                tel["uclar"].append(uc)
                if ic:
                    uclar.append({"k": k, "d": d, "u": u, "uc": uc, "tel": tel, "asama": asama, "durak": DS.get(uc["anahtar"])})
            for ae in d.get("ara_elemanlar") or []:
                tel["ara"].append(OrderedDict([("uc", ae.get("uc")), ("deger", ae.get("deger")), ("ad", ae.get("ad")),
                                               ("t", 0.25 if ae.get("uc") == "a" else 0.75 if ae.get("uc") == "b" else 0.5)]))
            teller[d["etiket"]] = tel
    R.dur_gerekirse("tahta")

    # ---------- sıra: aşama → kablo bloğu (iş sırası; tamamlanacak uçlar tahta.json'daki yere) → damar → A, B
    ty = hz.get("tamamlanacak_yer") or {}

    def blok(asama, kid):
        k = KM[kid]
        if k["asama"]["no"] == asama:
            return (k["is_sirasi"], 0)
        sonra = (ty.get(str(asama)) or {}).get(kid)
        if sonra:
            if sonra not in KM or KM[sonra]["asama"]["no"] != asama:
                R.hata("tahta.json tamamlanacak_yer %s: %s bu aşamanın kablosu değil" % (asama, sonra))
                return (-1, k["is_sirasi"])
            return (KM[sonra]["is_sirasi"], 1 + k["is_sirasi"] / 1000.0)
        return (-1, k["is_sirasi"])
    # kapı sırası eki: kapı ölçümünden sonra takılacak uç (DS, tahta.json kapi_sonra; kayıt: aşama sıra gerekçesi) aşamasında en sona; hazır
    # bölgelerde böyle uç yoksa anahtarın ikinci öğesi hep 0, sıra aynı
    uclar.sort(key=lambda x: (x["asama"], 1 if x["durak"] else 0, blok(x["asama"], x["k"]["kimlik"]), x["d"]["sira"], x["uc"]["taraf"]))
    # tahta.json uc_sonra {"u:X": "u:Y"}: X ucu Y ucundan hemen sonra (aynı aşama; ör. "ölç, sonra tak" sırası). Öneri; dayanak bölge dosyasında.
    for an, sonra_an in (hz.get("uc_sonra") or {}).items():
        xi = next((i for i, x in enumerate(uclar) if x["uc"]["anahtar"] == an), None)
        yi = next((i for i, x in enumerate(uclar) if x["uc"]["anahtar"] == sonra_an), None)
        if xi is None or yi is None:
            R.hata("tahta.json uc_sonra: %s ya da %s bu tahtada yok" % (an, sonra_an))
            continue
        if uclar[xi]["asama"] != uclar[yi]["asama"]:
            R.hata("tahta.json uc_sonra: %s ile %s aynı aşamada değil" % (an, sonra_an))
            continue
        x = uclar.pop(xi)
        yi = next(i for i, y in enumerate(uclar) if y["uc"]["anahtar"] == sonra_an)
        uclar.insert(yi + 1, x)
    ds_ilk = OrderedDict()   # kapı sırası eki: aşama → bu tahtadaki ilk sonra-uç (yeri verilmemiş ölçüm adımı ve kapı adımı ondan hemen önce)
    for x in uclar:
        if x["durak"] and x["asama"] not in ds_ilk:
            ds_ilk[x["asama"]] = x["uc"]["anahtar"]

    # ---------- uç adı: aynı parçada aynı büyük ad (ör. dört "+") birden çok düğümde geçiyorsa grup adı önde ("klemens 1 (giriş) · +")
    def _buyuk(u):
        return re.sub(r"\s*·\s*düğüm:.*$", "", ((u.get("buyuk_ad") or {}).get("metin") or u.get("nokta") or "")).strip()
    buyuk_dugum = defaultdict(set)   # (parça, büyük ad) → ayrı yüz uçları (aynı düğümün dört vidası da ayrı uçtur)
    for k in model["kablolar"]:
        for d in k["damarlar"]:
            for y in "ab":
                u = d["uclar"][y]
                buyuk_dugum[(u["parca"], _buyuk(u))].add((u.get("yuz_uc") or {}).get("uc_no", u.get("dugum")))

    def uc_ad(u):
        b = _buyuk(u)
        alt = (u.get("alt_ad") or {}).get("metin")
        if len(buyuk_dugum[(u["parca"], b)]) > 1 and alt and alt not in b:
            b = "%s · %s" % (alt, b)
        return re.sub(r"\s*·\s*düğüm:.*?(?=\s*·\s*[^·]*$|$)", "", b).strip() if "düğüm:" in b else b   # iç düğüm adı görünen ada girmez

    # Sade süzgeç damar kimliğini (ör. P03.1, plan kodu sanılır) silmesin: kimlikler süzgeçten geçerken yer tutucuyla korunur.
    def sade_korur(a, alan, korunan):
        tok, gecici = OrderedDict(), []
        for i, kz in enumerate(sorted(set(korunan), key=len, reverse=True)):
            tok["§%s§" % chr(65 + i)] = kz
        for c in a[alan]:
            for t, kz in tok.items():
                c = c.replace(kz, t)
            gecici.append(c)
        g = OrderedDict([(alan, gecici)])
        S.gorunen_ekle(g, [alan])
        out = list(g["gorunen"][alan])
        for t, kz in tok.items():
            out = [x.replace(t, kz) for x in out]
        for x, h in zip(out, a[alan]):
            for kz in tok.values():
                if kz in h and kz not in x:
                    R.hata("tahta: sade metin %r kimliğini düşürdü (%r)" % (kz, x))
        a.setdefault("gorunen", OrderedDict())[alan] = out

    # ---------- bölge dışında kalan uçlar, takılacağı aşamaya göre (kablonun aşamasına değil): tahtadaki bütün teller + demet kabloları
    disari_asama = defaultdict(list)
    gor_disari = set()

    def disari_ekle(asama, d, y, t, k, parca):
        an = "u:%s%s" % (d["etiket"], y)
        if an in gor_disari:
            return
        gor_disari.add(an)
        disari_asama[asama].append(OrderedDict([("damar", d["etiket"]), ("yan", y), ("taraf", t), ("kablo", k["kimlik"]), ("parca", parca),
                                                ("bolge", (P.get(parca, {}).get("konum") or {}).get("bolge")), ("anahtar", an),
                                                ("tahtada", d["etiket"] in teller)]))
    kablo_tahtada = {t["kablo"] for t in teller.values()}
    for k in model["kablolar"]:
        for d in k["damarlar"]:
            # bu tahtada teli olan kablonun bütün damarları (ör. G06.1: iki ucu da etekte, aynı kablonun öbür damarı tahtada) + demet kabloları
            if k["kimlik"] not in kablo_tahtada and k.get("demet") != bolge:
                continue
            for t, y in _th_taraf(d).items():
                u = d["uclar"][y]
                if u["parca"] in PX:
                    continue
                ke = u.get("kart_ek") or {}
                au = ke.get("takilacagi_asama") if ke.get("bu_asamada") == "bosta" and ke.get("takilacagi_asama") else k["asama"]["no"]
                disari_ekle(au, d, y, t, k, u["parca"])
    once_ayar = hz.get("once_adimi") or {}
    fis_grubu = {(x["kablo"], x["taraf"]): x for x in hz.get("fis_grubu") or []}
    fis_grubu_gor = set()
    kuyruk = T.get("kuyruk") or {}

    # ---------- adımlar
    adimlar, gor_bara, ilk_uc_kablo = [], set(), set()
    takili_once = OrderedDict()   # bu tahtada daha önce adımı geçen damarlar → ilk adımı (ikinci uç cümlesi "ilk ucu adım N")

    def ekle(a):
        adimlar.append(a)
        return a
    ie_ayar = (T or {}).get("ilk_enerji") or {}
    olcum_ayar = hz.get("olcum_adimi") or {}

    def kapi_adimi(asama, durak=None):
        # kablolar bu aşamanın olmasa da: takılacağı aşama bu aşama olan bölge dışı uçlar (ör. aşama 10'da etekte bağlanan G03.1 B)
        a = OrderedDict([("tur", "kapi"), ("asama", asama), ("kapi_no", kapi_asama.get(asama)), ("bolge_disi", list(disari_asama.get(asama) or []))])
        if durak:   # kapı sırası eki: kapı adımı ilk sonra-uçtan hemen önce; sonra-uçlar ve ölçüm adımları (numaralamadan sonra) adımda
            a["durak"] = str(durak)
            a["sonra"] = [x["uc"]["anahtar"] for x in uclar if x["asama"] == asama and x["durak"]]
        return ekle(a)

    def yer_uyar(yer, k, uc_an):
        return (yer.get("kablo") and yer["kablo"] == k) or (yer.get("uc") and yer["uc"] == uc_an)
    ARA_KUYRUK = {"sigorta": "sigorta yuvası kuyruğu", "direnç": "direnç", "diyot": "diyot"}   # ara elemanın türü → tahta.json kuyruk kalıbı (pabucu olmayan uçta)

    def ara_kalip(ae):   # seri eleman telin ucunda ("ucunda …"), paralel eleman (bobine ters diyot) uçta telin yanında ("bu uçta: …")
        return "tel_yaninda" if str(ae.get("baglanti") or "").startswith("paralel") else "tel_kuyruk"
    VIDALI = ("modul-vidali", "klemens-508", "bts-guc")   # vidalı klemens fiilleri (aynı klemense iki tel: ilk telde vida sıkılmaz)
    ORTAK_FIIL = VIDALI + ("sigorta-kutusu",)   # sigorta kutusu çıkışı da klemens (kayıt: G10.1 sonlandırma "sigorta kutusu çıkış klemensi")
    for asama in sorted({x["asama"] for x in uclar}):
        seg = [x for x in uclar if x["asama"] == asama]
        ekle(OrderedDict([("tur", "asama"), ("asama", asama), ("uc_sayisi", len(seg))]))
        bekleyen = []   # (yer, adım): yer {"kablo": K} | {"uc": "u:X"}, "konum": "once" (varsayılan) | "sonra"; tahta.json öneri
        oa = once_ayar.get(str(asama))
        if oa:   # bölge dışı uçlar ve kapı alt adımları bu tahtadaki uçlardan önce (kayıttaki aşama sırası; yer: tahta.json öneri)
            notlar = (A.get(asama) or {}).get("adim_notlari") or []
            ni = next((i for i, s in enumerate(notlar) if oa.get("not_basi") and str(s).startswith(oa["not_basi"])), None)
            if oa.get("not_basi") and ni is None:
                R.hata("tahta.json once_adimi %s: '%s' ile başlayan aşama notu yok" % (asama, oa["not_basi"]))
            o = OrderedDict([("tur", "once"), ("asama", asama), ("kapi_no", kapi_asama.get(asama)), ("not_i", ni),
                             ("enerji_kapisi", bool(ie_ayar) and ie_ayar.get("asama") == asama),
                             ("bolge_disi", list(disari_asama.get(asama) or [])), ("olcum_adimlari", []),
                             ("yer", oa.get("yer")), ("dayanak", oa.get("dayanak")), ("sinif", "oneri")])
            if oa.get("yer"):
                bekleyen.append((oa["yer"], o))
            else:
                ekle(o)
        for oz in olcum_ayar.get(str(asama)) or []:   # kapı ölçümünün alt adımı tahtada ayrı adım (ölçüm metni kapı kaydından; burada yalnız kimlik)
            ro = _th_olcum_oge(model, asama, oz, "%s olcum_adimi %s" % (hz["_dosya"], asama))
            if not ro:
                continue
            g, ids, madde = ro
            o = OrderedDict([("tur", "olcum"), ("asama", asama), ("kapi_no", g["no"]), ("alt_adim", oz.get("alt_adim")), ("olcumler", ids),
                             ("yer", oz.get("yer")), ("dayanak", oz.get("dayanak")), ("sinif", "oneri")])
            if "olcumler" in oz:   # kapı sırası eki: alt adımı olmayan kapıda kapıdaki madde no'ları (başlık "Kapı N · madde 1–4")
                o["madde"] = madde
            # kapı sırası eki: yeri verilmemiş ölçüm adımı, kapısının durağı bu tahtadaysa ilk sonra-uçtan (ve kapı adımından) hemen önce
            yo = oz.get("yer") or ({"uc": ds_ilk[asama]} if asama in ds_ilk and DS.get(ds_ilk[asama]) == g["no"] else None)
            if yo:
                bekleyen.append((yo, o))
            else:
                ekle(o)
        durak_no = DS.get(ds_ilk[asama]) if asama in ds_ilk and DS.get(ds_ilk[asama]) == kapi_asama.get(asama) else None
        kapi_kondu = False

        def bosalt(k, uc_an, konum, gorulen=None):
            kal = []
            for yer, o in bekleyen:
                if (yer.get("konum") or "once") == konum and (yer_uyar(yer, k, uc_an) if gorulen is None else (yer.get("kablo") in gorulen and yer["kablo"] != k)):
                    ekle(o)
                else:
                    kal.append((yer, o))
            bekleyen[:] = kal
        dur_gor, i, kullanildi = set(), 0, set()
        while i < len(seg):
            x = seg[i]
            if id(x) in kullanildi:   # fiş grubunun öbür damarı (grubun adımında takıldı)
                i += 1
                continue
            k, d, u, uc = x["k"], x["d"], x["u"], x["uc"]
            kid = k["kimlik"]
            grup = [x]
            fgx = fis_grubu.get((kid, uc["taraf"]))
            if (u.get("uc_isi") or {}).get("tur") == "hazir-fis":
                grup = [y for y in seg[i:] if y["k"]["kimlik"] == kid and y["uc"]["taraf"] == uc["taraf"] and y["u"]["parca"] == u["parca"]
                        and (y["u"].get("uc_isi") or {}).get("tur") == "hazir-fis"]
                fgx = None
            elif fgx:   # bölge dosyası fis_grubu: aynı kablonun aynı taraftaki, aynı parçaya giden damarları tek adım (fiil uç türünden + "_grup")
                grup = [y for y in seg[i:] if y["k"]["kimlik"] == kid and y["uc"]["taraf"] == uc["taraf"] and y["u"]["parca"] == u["parca"]]
                fis_grubu_gor.add((kid, uc["taraf"]))
            kullanildi.update(id(y) for y in grup)
            bosalt(kid, None, "sonra", gorulen=dur_gor)   # "kablodan sonra": kablonun son adımı geçti
            for y in grup:
                bosalt(kid if kid not in dur_gor else None, y["uc"]["anahtar"], "once")
            # kapı sırası eki: kapı ölçümünden sonra takılacak ilk uçtan (DUR ve köprü adımından da) önce kapı adımı (durak); aşama sonunda yinelenmez
            if durak_no and not kapi_kondu and any(y["durak"] for y in grup):
                kapi_kondu = True
                kapi_adimi(asama, durak_no)
            if P[u["parca"]].get("bara") and u["parca"] not in gor_bara:
                gor_bara.add(u["parca"])
                j = len(adimlar)
                while j > 0 and adimlar[j - 1]["tur"] in ("uc", "dur") and adimlar[j - 1].get("kablo") == kid:
                    j -= 1
                adimlar.insert(j, OrderedDict([("tur", "kopru"), ("asama", asama), ("bara", u["parca"]), ("kat", PX[u["parca"]]["kat"])]))
            # DUR: kablonun bu tahtada uç adımı olan her aşamasında (ucun takıldığı aşamada da; kart_ek.dur kablo kartıyla aynı maddeler)
            if kid not in dur_gor and (k.get("kart_ek") or {}).get("dur"):
                ekle(OrderedDict([("tur", "dur"), ("asama", asama), ("kablo", kid)]))
            dur_gor.add(kid)
            i += 1
            a = OrderedDict([("tur", "uc"), ("asama", asama), ("kablo", kid), ("teller", [y["d"]["etiket"] for y in grup]),
                             ("uclar", [OrderedDict([("damar", y["d"]["etiket"]), ("yan", y["uc"]["yan"]), ("taraf", y["uc"]["taraf"]),
                                                     ("anahtar", y["uc"]["anahtar"])]) for y in grup]),
                             ("hedef", OrderedDict([("parca", u["parca"]), ("noktalar", [y["uc"]["nokta_i"] for y in grup]),
                                                    ("ad", " / ".join(uc_ad(y["u"]) for y in grup))])),
                             ("obur", [])])
            for y in grup:
                o = next(z for z in y["tel"]["uclar"] if z is not y["uc"])
                ou = y["d"]["uclar"][o["yan"]]
                a["obur"].append(OrderedDict([("damar", o["damar"]), ("yan", o["yan"]), ("taraf", o["taraf"]), ("parca", o["parca"]),
                                              ("bolge", o["bolge"]), ("bolgede", o["bolgede"]), ("nokta_i", o["nokta_i"]),
                                              ("gecit", o["gecit"]), ("anahtar", o["anahtar"]), ("ad", uc_ad(ou)),
                                              # öbür uç bu aşamadan sonra takılıyorsa (kartta "şimdi takma"): tahtada "SONRA · aşama N"
                                              ("asama", o["asama"]), ("sonra", o["asama"] > asama)]))
            if len(grup) > 1:   # fiş: hangi renk hangi pine (kayıttaki uç adı; renk damgası tel satırında)
                a["fis"] = [OrderedDict([("damar", y["d"]["etiket"]), ("renk", y["tel"]["renk"]["ad"]), ("hex", y["tel"]["renk"]["hex"]),
                                         ("renk_sinif", y["tel"]["renk"]["sinif"]), ("uc", uc_ad(y["u"]))]) for y in grup]
            # iki cümle
            # kesit kayıtta yoksa ("çok ince" gibi) kalınlık sözü uydurulmaz: cümlede yalnız renk ve damar
            kal = (met.get("kalinlik") or {}).get(str((k.get("kesit") or {}).get("kalinlik") or 1), "") \
                if (k.get("kesit") or {}).get("awg") else ""
            hp_ad = P[u["parca"]].get("ad_gorunen") or u["parca"]
            hedef = "%s · %s" % (hp_ad, uc_ad(u))
            il = ((u.get("sonlandirma") or {}).get("pabuc") or {}).get("iletken") or {}
            a["pabuc_baska"] = OrderedDict([("metin", il.get("metin")), ("sinif", il.get("sinif") or "kayit")]) \
                if il.get("kablo_teline") is False and il.get("metin") else None
            if len(grup) > 1 and fgx:   # fiş grubu: fiil kayıttaki uç türünden ("<tür>_grup" kalıbı; yoksa HATA)
                tur = (u.get("uc_turu") or {}).get("anahtar")
                ts = (u.get("tur_satiri") or {}).get("simge")
                if ts and fiil.get(ts):
                    tur = ts
                if not fiil.get("%s_grup" % tur) or not fiil.get("grup"):
                    R.hata("%s fis_grubu %s %s: tahta.json fiiller '%s_grup' ya da 'grup' kalıbı yok" % (hz["_dosya"], kid, uc["taraf"], tur))
                c1 = _th_yer(fiil.get("grup"), n=len(grup), kablo=kid)
                c2 = _th_yer(fiil.get("%s_grup" % tur), hedef=hp_ad)   # grupta hedef parçanın adı (tek pin adı değil; pinler renk çiplerinde)
                a["fiil"] = "%s_grup" % tur
                a["grup"] = OrderedDict([("tur", "fis_grubu"), ("dayanak", fgx.get("dayanak")), ("sinif", "oneri")])
            elif len(grup) > 1:
                # hazır fiş: damar sayısı kayıttaki yüz grubundan (bu adımda takılan damar sayısı değil: motor kablosu 6 damar, 2'si motor);
                # parçanın kendi kablosu (kesit istisnası motor-fabrika-kablosu): ad kesit notundan, "fişe dokunma" kes kaydından
                yg = (u.get("yuz_uc") or {}).get("grup")
                nd = len([z for z in (P[u["parca"]].get("yuz_uclari") or []) if yg and z.get("grup") == yg]) or len(grup)
                kn = (k.get("kesit") or {})
                kad = re.split(r"\s*[(;]", kn.get("not") or "")[0].strip() if kn.get("istisna") == "motor-fabrika-kablosu" else ""
                if kad and fiil.get("fis_kendi") and (k.get("kes") or {}).get("mod") == "motor-kesilmez":
                    kad_b = _th_buyuk(re.sub(r"kablosu$", "kablosunu", kad))
                    c1 = _th_yer(fiil.get("fis_kendi"), Ad=kad_b, n=nd, kablo=kid)
                    c2 = _th_yer(fiil.get("konnektor-fis_kendi"), hedef=hp_ad)
                    a["fiil"] = "konnektor-fis_kendi"
                    a["fis_kendi"] = OrderedDict([("ad", kad), ("damar_sayisi", nd), ("kes", (k.get("kes") or {}).get("mod")),
                                                  ("uc_isi", (u.get("uc_isi") or {}).get("metin")), ("sinif", "kayit")])
                else:
                    c1 = _th_yer(fiil.get("fis"), n=nd, kablo=kid)
                    c2 = _th_yer(fiil.get("konnektor-fis"), hedef=hp_ad)
                    a["fiil"] = "konnektor-fis"
            else:
                ara_bu = [ae for ae in d.get("ara_elemanlar") or [] if ae.get("uc") == uc["yan"]]
                # kart ekindeki ara eleman (hangi uca yakın olduğu kayıtta yok): "telin arasında" sözüyle, adı kaydın "ne" alanının başı
                ara_ke = None if d.get("ara_elemanlar") or (d.get("karar_bekliyor") or {}).get("deger") else \
                    _sozluk(_sozluk(_sozluk(KEK.get(kid)).get("damarlar")).get(d["etiket"])).get("ara_eleman")
                ara_ke_ad = str((ara_ke or {}).get("ne") or "").split(":")[0].strip()
                if d["etiket"] in takili_once:
                    c1 = _th_yer(fiil.get("tel_ikinci"), damar=d["etiket"], adim="§ADIM§")
                elif a["pabuc_baska"] and fiil.get("tel_kuyruk") and kuyruk.get(il.get("tur")):
                    # pabuç bu tele değil, hat sigortası yuvasının kuyruğuna ya da ara parçaya sıkılır (kayıt: sonlandirma.pabuc.iletken)
                    ky = kuyruk[il["tur"]]
                    c1 = _th_yer(fiil.get("tel_kuyruk"), Renk=_th_buyuk(x["tel"]["renk"]["ad"]), kalinlik=kal, damar=d["etiket"],
                                 ara=_th_yer(ky.get("ara"), deger=(ara_bu[0].get("deger") if ara_bu else "") or "", awg=il.get("awg") or ""))
                elif ara_bu and fiil.get("tel_kuyruk") and kuyruk.get(ARA_KUYRUK.get(ara_bu[0].get("tur"))):
                    # ara eleman bu ucun dibinde, pabuç yok (ör. G19.1: 2 A sigorta yuvası OUT+ ucunda; kayıt: ara_elemanlar uc / yer)
                    ky = kuyruk[ARA_KUYRUK[ara_bu[0]["tur"]]]
                    c1 = _th_yer(fiil.get(ara_kalip(ara_bu[0])) or fiil.get("tel_kuyruk"), Renk=_th_buyuk(x["tel"]["renk"]["ad"]), kalinlik=kal, damar=d["etiket"],
                                 ara=_th_yer(ky.get("ara"), deger=ara_bu[0].get("deger") or "", awg=""))
                elif ara_ke_ad and fiil.get("tel_arasi"):
                    c1 = _th_yer(fiil["tel_arasi"], Renk=_th_buyuk(x["tel"]["renk"]["ad"]), kalinlik=kal, damar=d["etiket"], ara=ara_ke_ad)
                else:
                    c1 = _th_yer(fiil.get("tel"), Renk=_th_buyuk(x["tel"]["renk"]["ad"]), kalinlik=kal, damar=d["etiket"])
                if ara_bu:   # ilk ekran satırı (L.kart.tahtaUcSatirlari) ve kısa cümle bu elemanı adıyla söyler; bu uca ne girdiği kayıttaki kuyruk satırından
                    ae0 = ara_bu[0]
                    kq = [z for z in ae0.get("uclar") or [] if u["parca"].lower() in str(z.get("grup") or "").lower()]
                    a["ara_uc"] = OrderedDict([("deger", ae0.get("deger")), ("tur", ae0.get("tur")), ("kuyruk_bu_uca", bool(kq)),
                                               ("kalip", ara_kalip(ae0)), ("sinif", "kayit")])
                tur = (u.get("uc_turu") or {}).get("anahtar")
                ts = (u.get("tur_satiri") or {}).get("simge")
                if ts and fiil.get(ts):   # kayıtta vidalı klemens yazan ama satıcı fotoğrafında lehim pedi olan uç: kartın tür satırı önce
                    tur = ts
                if (u.get("uc_isi") or {}).get("tur") == "hazir-fis":
                    tur = "konnektor-fis"
                fise = konnektor_disi_fiil(k, u)   # hedef dişi fiş (servonun kendi fişi): "Dişi ucu bu pine tak" denmez
                if tur == "konnektor" and fise:
                    tur, fise = fise
                    if not fiil.get(tur) or not kisa.get(tur):
                        R.hata("tahta.json fiiller / fiiller_kisa: '%s' kalıbı yok (%s)" % (tur, d["etiket"]))
                else:
                    fise = None
                # motor kapanışı m1 B6: kablonun DUR maddesi lehimlemeyi bir karara bağlıyorsa ("karar verilmeden / onaylamadan / doğrulanmadan …
                # lehimleme"; ölçüme bağlı DUR değil) lehim ucunda emir yok: yönsüz, koşullu fiil (K3 kalıbı)
                # DUR bu ucun parçasını anıyorsa (parça adının bir sözcüğü DUR metninde: "XT60", "şarj"); kablonun öbür lehim ucu (ör. sigorta kuyruğu) değişmez
                dur_p = [w for w in re.split(r"[\s(),·]+", re.sub(r"\(.*?\)", "", hp_ad)) if len(w) >= 4]
                dur_l = [str((x or {}).get("metin") or "") for x in ((k.get("kart_ek") or {}).get("dur") or [])]
                if tur == "lehim" and any(re.search(r"(karar verilmeden|onaylamadan|doğrulanmadan)[^.]*\blehimleme\b", t, re.I) and
                                          any(re.search(r"(?<!\w)%s" % re.escape(w), t, re.I) for w in dur_p) for t in dur_l):
                    if not fiil.get("lehim_dur") or not kisa.get("lehim_dur"):
                        R.hata("tahta.json fiiller / fiiller_kisa: 'lehim_dur' kalıbı yok (%s)" % d["etiket"])
                    tur = "lehim_dur"
                sira = (u.get("bara") or {}).get("yigin_sira_tam") or (u.get("bara") or {}).get("yigin_sira")
                ky = kuyruk.get(il.get("tur")) if a["pabuc_baska"] else None
                kp = u.get("kopru") or {}
                if tur == "bara-pabuc" and u.get("bara"):
                    c2 = _th_yer(fiil.get("bara-kuyruk") if ky and fiil.get("bara-kuyruk") else fiil.get("bara-pabuc"),
                                 saplama=u["bara"]["kisaltma"], sira=sira, Pabuc_yeri=(ky or {}).get("yer", ""))
                elif tur == "konnektor" and len(kp.get("fiziksel_uclar") or []) > 1 and fiil.get("konnektor_kopru"):
                    # aynı düğümün iki pini (kayıt: köprü; yapılış: Y ek): iki pin de hedef, tek tel ucu tek adım (T10 aynı uç)
                    yu = P[u["parca"]].get("yuz_uclari") or []
                    noktaya = {n["uc_no"]: n["i"] for n in PX[u["parca"]]["noktalar"]}
                    ekler = []
                    for ad_ in kp["fiziksel_uclar"]:
                        z = next((q for q in yu if q.get("kart_yazisi") == ad_), None)
                        if z is None or z.get("uc_no") not in noktaya:
                            R.hata("tahta: %s köprü pini %s yüzde yok" % (d["etiket"], ad_))
                            continue
                        if noktaya[z["uc_no"]] not in a["hedef"]["noktalar"]:
                            ekler.append(noktaya[z["uc_no"]])
                    a["hedef"]["noktalar"] += ekler
                    a["hedef"]["ad"] = " / ".join(kp["fiziksel_uclar"])
                    c2 = _th_yer(fiil.get("konnektor_kopru"), hedef="%s · %s" % (hp_ad, a["hedef"]["ad"]))
                    yp = ((u.get("uc_isi") or {}).get("yapilis") or {})
                    a["kopru"] = OrderedDict([("pinler", list(kp["fiziksel_uclar"])), ("y_ek", bool(re.search(r"\bY ek\b", yp.get("metin") or ""))),
                                              ("kart_ustunde", bool(re.search(r"kart üstünde", kp.get("metin") or ""))), ("sinif", "oneri")])
                    tur = "konnektor_kopru"
                elif a.get("ara_uc") and a["ara_uc"]["kuyruk_bu_uca"] and tur in VIDALI and fiil.get("kuyruk_klemens"):
                    c2 = _th_yer(fiil.get("kuyruk_klemens"), hedef=hedef)   # klemense kablonun teli değil yuvanın kuyruğu girer (kayıt: kuyruk satırı)
                    a["ara_uc"]["klemens_fiil"] = tur
                    tur = "kuyruk_klemens"
                else:
                    c2 = _th_yer(fiil.get(tur) or fiil.get("pabuc"), hedef=hedef, fise=fise or "")
                a["fiil"] = tur
            for y in grup:
                takili_once.setdefault(y["d"]["etiket"], a)
            a["cumleler"] = [re.sub(r"\s{2,}", " ", c1), c2]
            sade_korur(a, "cumleler", [y["d"]["etiket"] for y in grup] + [kid, "§ADIM§"])
            # kısa talimat (telefonda tahtanın üstü, bir iki satır): yer tahtada; yığın sırası rozet. Kalıp yoksa tam cümle.
            k1, k2 = c1, c2
            if len(grup) == 1:
                if d["etiket"] in takili_once and takili_once[d["etiket"]] is not a and kisa.get("tel_ikinci"):
                    k1 = _th_yer(kisa["tel_ikinci"], damar=d["etiket"])
                elif a["pabuc_baska"] and fiil.get("tel_kuyruk") and kuyruk.get(il.get("tur")) and kisa.get("tel_kuyruk"):
                    # kısa cümlede de ara elemanın adı kalır (ilk geçiş); sığmazsa daha kısa kalıp
                    ky = kuyruk[il["tur"]]
                    ara_k = _th_yer(ky.get("kisa_ara") or ky.get("ara"), deger=(ara_bu[0].get("deger") if ara_bu else "") or "", awg=il.get("awg") or "")
                    k1 = _th_yer(kisa["tel_kuyruk"], Renk=_th_buyuk(x["tel"]["renk"]["ad"]), kalinlik=kal, damar=d["etiket"], ara=ara_k)
                    if len(k1) > KISA_SINIR and kisa.get("tel_kuyruk_dar"):
                        k1 = _th_yer(kisa["tel_kuyruk_dar"], Renk=_th_buyuk(x["tel"]["renk"]["ad"]), kalinlik=kal, damar=d["etiket"], ara=ara_k)
                elif a.get("ara_uc") and fiil.get("tel_kuyruk") and kisa.get("tel_kuyruk") and kuyruk.get(ARA_KUYRUK.get(a["ara_uc"]["tur"])):
                    ky2 = kuyruk[ARA_KUYRUK[a["ara_uc"]["tur"]]]
                    ara_k = _th_yer(ky2.get("kisa_ara") or ky2.get("ara"), deger=a["ara_uc"]["deger"] or "", awg="")
                    kk_ = a["ara_uc"]["kalip"] if kisa.get(a["ara_uc"]["kalip"]) else "tel_kuyruk"
                    k1 = _th_yer(kisa[kk_], Renk=_th_buyuk(x["tel"]["renk"]["ad"]), kalinlik=kal, damar=d["etiket"], ara=ara_k)
                    if len(re.sub(r"\s{2,}", " ", k1)) > KISA_SINIR and kisa.get(kk_ + "_dar"):
                        k1 = _th_yer(kisa[kk_ + "_dar"], Renk=_th_buyuk(x["tel"]["renk"]["ad"]), kalinlik=kal, damar=d["etiket"], ara=ara_k)
                elif ara_ke_ad and kisa.get("tel_arasi"):   # kısa cümlede de kart ekindeki ara elemanın adı kalır; sığmazsa kalınlıksız kalıp
                    k1 = _th_yer(kisa["tel_arasi"], Renk=_th_buyuk(x["tel"]["renk"]["ad"]), kalinlik=kal, damar=d["etiket"], ara=ara_ke_ad)
                    if len(re.sub(r"\s{2,}", " ", k1)) > KISA_SINIR and kisa.get("tel_arasi_dar"):
                        k1 = _th_yer(kisa["tel_arasi_dar"], Renk=_th_buyuk(x["tel"]["renk"]["ad"]), kalinlik=kal, damar=d["etiket"], ara=ara_ke_ad)
                elif len(re.sub(r"\s{2,}", " ", k1)) > KISA_SINIR and kisa.get("tel_dar"):
                    # uzun renk adı (ör. "koyu renkli: kahverengi / siyah"): kısa talimatta renk ve damar kalır, kalınlık tel satırında ve tam cümlede
                    k1 = _th_yer(kisa["tel_dar"], Renk=_th_buyuk(x["tel"]["renk"]["ad"]), kalinlik=kal, damar=d["etiket"])
                if tur == "bara-pabuc" and u.get("bara"):
                    kk = kisa.get("bara-kuyruk") if ky and fiil.get("bara-kuyruk") else kisa.get("bara-pabuc")
                    if kk:
                        k2 = _th_yer(kk, saplama=u["bara"]["kisaltma"], Pabuc_yeri=(ky or {}).get("yer", ""))
                elif kisa.get(tur) or (not fiil.get(tur) and kisa.get("pabuc")):
                    k2 = _th_yer(kisa.get(tur) or kisa.get("pabuc"), fise=fise or "", hedef=hp_ad)   # {hedef} yalnız fiş kalıbında (kapanış düzeltmesi 1)
                    if len(k2) > KISA_SINIR and tur == "konnektor-fis" and kisa.get("konnektor-fis_dar"):
                        k2 = kisa["konnektor-fis_dar"]
            elif fgx:
                k2 = kisa.get(a["fiil"]) or c2
            elif a.get("fis_kendi"):
                k1 = _th_yer(kisa.get("fis_kendi"), Ad=_th_buyuk(re.sub(r"kablosu$", "kablosunu", a["fis_kendi"]["ad"])),
                             n=a["fis_kendi"]["damar_sayisi"], kablo=kid) if kisa.get("fis_kendi") else c1
                k2 = kisa.get("konnektor-fis_kendi") or c2
            else:
                # kapanış düzeltmesi 1: kısa talimat fişin takılacağı parçanın adını da söyler (telefonda tahta parça adını çizmeyebilir: kol sağ adım 7);
                # sınırı aşarsa adsız kalıp
                k2 = _th_yer(kisa.get("konnektor-fis"), hedef=hp_ad) if kisa.get("konnektor-fis") else c2
                if len(k2) > KISA_SINIR and kisa.get("konnektor-fis_dar"):
                    k2 = kisa["konnektor-fis_dar"]
            a["kisa"] = [re.sub(r"\s{2,}", " ", k1), k2]
            sade_korur(a, "kisa", [y["d"]["etiket"] for y in grup] + [kid])
            a["rozet"] = [_th_yer(kisa["yigin_rozet"], sira=(u.get("bara") or {}).get("yigin_sira_tam") or (u.get("bara") or {}).get("yigin_sira"))] \
                if len(grup) == 1 and tur == "bara-pabuc" and u.get("bara") and kisa.get("yigin_rozet") else []
            if a["rozet"]:
                sade_korur(a, "rozet", [])
            a["_ilk"] = takili_once[d["etiket"]] if takili_once[d["etiket"]] is not a else None
            a["ilk_uc"] = kid not in ilk_uc_kablo
            ilk_uc_kablo.add(kid)
            b = u.get("bara")
            a["yigin"] = OrderedDict([("saplama", b["kisaltma"]), ("sira", b.get("yigin_sira_tam") or b.get("yigin_sira")),
                                      ("toplam", b.get("yigin_toplam") or b.get("pabuc_toplam"))]) if b else None
            a["yigin_uyari"] = None
            a["ucdur"] = bool((u.get("uc_dur") or {}).get("metin"))
            aa = k.get("ana_anahtar_kapaliyken_canli") or {}
            a["guvenlik"] = OrderedDict([("g01", bool(aa.get("deger") and aa.get("aku_tarafi"))),
                                         ("canli", any(y["u"].get("kapaliyken_canli") for y in grup)),
                                         ("acil", bool((k.get("acil_stopta_enerjili") or {}).get("deger")))])
            kb = d.get("karar_bekliyor") or {}
            a["karar"] = any(bool((y["d"].get("karar_bekliyor") or {}).get("deger")) and ((y["d"]["karar_bekliyor"].get("damar_duzeyi") is not False and not y["d"]["karar_bekliyor"].get("uc"))
                             or y["u"].get("karar_bekliyor")) for y in grup)
            a["tak"] = not a["karar"]
            a["sinif"] = "oneri"
            a["kat"] = PX[u["parca"]]["kat"]   # çerçevedeki bakış sözleri bu katın bakışından
            a["port_temsili"] = PX[u["parca"]]["port_temsili"]
            ekle(a)
            for y in grup:
                bosalt(None, y["uc"]["anahtar"], "sonra")
        bosalt(None, None, "sonra", gorulen=dur_gor)
        for yer, o in bekleyen:
            R.hata("tahta.json %s adımı (aşama %s): yer %s bu aşamada bulunmadı" % (o["tur"], asama, yer))
        if not kapi_kondu:   # kapı adımı aşamanın sonunda (durak bu tahtada değilse)
            kapi_adimi(asama)
    ekle(OrderedDict([("tur", "son")]))
    for kx in fis_grubu:
        if kx not in fis_grubu_gor:
            R.hata("%s fis_grubu %s %s: bu tahtada o taraftan takılan uç yok (ya da hazır fiş)" % (hz["_dosya"], kx[0], kx[1]))
    for n, a in enumerate(adimlar, 1):
        a["no"] = n
        a.move_to_end("no", last=False)
    # aynı vidalı klemense birden çok tel (ör. aynı yandaki iki motorun M+ damarı): ilk tel(ler)de vida sıkılmaz, son telde sıkılır.
    # Cümle tahta.json kalıbından; ilk ekrandaki ayrıntı satırı L.kart.tahtaUcSatirlari (30-kablo.js). Adım sayısı değişmez.
    # Bara dışı tek saplamaya (fiil "pabuc", ör. ana anahtarın giriş saplaması) birden çok pabuç da aynı yol: ilk pabuçta sıkılmaz,
    # sıra adım sırasıdır (alttan üste); kalıp saplama_ilk / saplama_son, ortak_klemens.tur "saplama". Bara yığını (bara-pabuc) ayrı.
    ortak = OrderedDict()
    for a in adimlar:
        if a["tur"] == "uc" and len(a["teller"]) == 1 and len(a["hedef"]["noktalar"]) == 1 and (a.get("fiil") in ORTAK_FIIL or a.get("fiil") == "pabuc"):
            ortak.setdefault((a.get("fiil") == "pabuc", a["hedef"]["parca"], a["hedef"]["noktalar"][0]), []).append(a)
    for (sap, pc, ni), l in ortak.items():
        if len(l) < 2:
            continue
        kal = "saplama" if sap else "klemens"
        if len({a["asama"] for a in l}) > 1:
            R.uyari("tahta %s: %s · %s %s giren teller ayrı aşamalarda (%s); ilk telin vidası aşama sonunda sıkılmalı" %
                    (hz["kimlik"], pc, l[0]["hedef"]["ad"], "saplamasına" if sap else "klemensine", ", ".join(a["teller"][0] for a in l)))
        hed = "%s · %s" % (P[pc].get("ad_gorunen") or pc, l[0]["hedef"]["ad"])
        for j, a in enumerate(l):
            son = j == len(l) - 1
            dig = [OrderedDict([("damar", z["teller"][0]), ("anahtar", z["uclar"][0]["anahtar"]), ("adim", z["no"])]) for z in l if z is not a]
            a["ortak_klemens"] = OrderedDict([("sira", j + 1), ("toplam", len(l)), ("son", son), ("digerleri", dig), ("sinif", "oneri")])
            if sap:
                a["ortak_klemens"]["tur"] = "saplama"
            if son:
                c2 = _th_yer(fiil.get(kal + "_son"), onceki=" ve ".join(z["teller"][0] for z in l[:-1]), hedef=hed)
            else:
                c2 = _th_yer(fiil.get(kal + "_ilk"), sonraki=" ve ".join(z["teller"][0] for z in l[j + 1:]), hedef=hed)
            k2 = kisa.get(kal + ("_son" if son else "_ilk"))
            if not c2 or not k2:
                R.hata("tahta.json fiiller: '%s_ilk' / '%s_son' kalıbı yok" % (kal, kal))
                continue
            a["cumleler"][1] = c2
            a["kisa"][1] = k2
            ids = [z["teller"][0] for z in l] + [a["kablo"], "§ADIM§"]
            sade_korur(a, "cumleler", ids)
            sade_korur(a, "kisa", ids)
    # ilk enerji aşamasında önce / ölçüm adımı akü uçlarının arasına düşemez (ölçüm akü pabuçlarından önce biter)
    aku_no = [a["no"] for a in adimlar if a["tur"] == "uc" and ie_ayar and a["asama"] == ie_ayar.get("asama")
              and a["hedef"]["parca"] in (ie_ayar.get("sonra_parca") or [])]
    if aku_no:
        for a in adimlar:
            if a["tur"] in ("once", "olcum") and a["asama"] == ie_ayar.get("asama") and min(aku_no) < a["no"] < max(aku_no):
                R.hata("%s %s adımı (aşama %s): yer akü uçlarının arasına düşüyor (adım %d, akü uçları %s)"
                       % (hz["_dosya"], a["tur"], a["asama"], a["no"], aku_no))
    for a in adimlar:   # "önce" adımı: aynı aşamadaki kapı ölçüm adımlarının numarası (listede "adım N: kapı K alt adım M")
        if a["tur"] == "once":
            a["olcum_adimlari"] = [OrderedDict([("no", b["no"]), ("alt_adim", b["alt_adim"])] + ([("madde", b["madde"])] if "madde" in b else []))
                                   for b in adimlar if b["tur"] == "olcum" and b["asama"] == a["asama"]]
        elif a["tur"] == "kapi" and a.get("durak"):   # kapı sırası eki: durağın bu tahtadaki ölçüm adımları (kapı adımı sözü "ölçümler adım N")
            a["olcum_adimlari"] = [OrderedDict([("no", b["no"]), ("alt_adim", b["alt_adim"])] + ([("madde", b["madde"])] if "madde" in b else []))
                                   for b in adimlar if b["tur"] == "olcum" and b["asama"] == a["asama"] and b["kapi_no"] == a["kapi_no"]]
    _th_durak_denetle(hz, adimlar, DS)
    # yığın: şimdi alttan kaçıncı (altındaki pabuçlardan yalnız önceki adımlarda takılanlar ve köprüler) ve sonra altına kaç pabuç girecek
    yer_no = {}
    for a in adimlar:
        if a["tur"] == "uc":
            for u in a["uclar"]:
                yer_no[(u["damar"], a["hedef"]["parca"])] = a["no"]
    for a in adimlar:
        if a["tur"] != "uc" or not a.get("yigin"):
            continue
        b = (KM[a["kablo"]]["damarlar"][[d["etiket"] for d in KM[a["kablo"]]["damarlar"]].index(a["uclar"][0]["damar"])]["uclar"][a["uclar"][0]["yan"]].get("bara") or {})
        alt = [y for y in b.get("yigin_tam") or [] if y.get("sira") and y["sira"] < a["yigin"]["sira"]]
        sonra = [y for y in alt if y.get("tur") == "damar" and yer_no.get((y["damar"], a["hedef"]["parca"]), 0) > a["no"]]
        a["yigin"]["simdi"] = a["yigin"]["sira"] - len(sonra)
        a["yigin"]["alta_sonra"] = len(sonra)
        if sonra and kisa.get("yigin_rozet_sonra") and a.get("rozet"):
            a["rozet"] = [_th_yer(kisa["yigin_rozet_sonra"], simdi=a["yigin"]["simdi"], n=len(sonra))]
            a.get("gorunen", {}).pop("rozet", None)
            sade_korur(a, "rozet", [])
    for a in adimlar:   # ikinci uç cümlesi: "ilk ucu adım N" (telin ilk elle tutulduğu adım)
        ilk = a.pop("_ilk", None)
        if a["tur"] != "uc":
            continue
        no = str(ilk["no"]) if ilk else ""
        a["cumleler"] = [c.replace("§ADIM§", no) for c in a["cumleler"]]
        a["gorunen"]["cumleler"] = [c.replace("§ADIM§", no) for c in a["gorunen"]["cumleler"]]

    # ---------- bara yığını: rehber sırası ile yığın sırası çakışıyorsa iki adımda uyarı (sıra değişmez)
    cakisma = []
    yer = defaultdict(list)
    for a in adimlar:
        if a["tur"] == "uc" and a.get("yigin"):
            yer[(a["hedef"]["parca"], a["yigin"]["saplama"])].append(a)
    for (pa, sp), liste in sorted(yer.items()):
        for i in range(len(liste)):
            for j in range(i + 1, len(liste)):
                ust_a, alt_a = liste[i], liste[j]
                if ust_a["yigin"]["sira"] > alt_a["yigin"]["sira"]:
                    ud, ad_ = ust_a["uclar"][0]["damar"], alt_a["uclar"][0]["damar"]
                    cakisma.append(OrderedDict([("saplama", sp), ("ust", ud), ("alt", ad_), ("adimlar", [ust_a["no"], alt_a["no"]])]))
                    ust_a["yigin_uyari"] = OrderedDict([("metin", _th_yer(met.get("yigin_ust"), alt=ad_)), ("sinif", "oneri")])
                    alt_a["yigin_uyari"] = OrderedDict([("metin", _th_yer(met.get("yigin_alt"), ust=ud)), ("sinif", "oneri")])
                    S.gorunen_ekle(ust_a["yigin_uyari"], ["metin"])
                    S.gorunen_ekle(alt_a["yigin_uyari"], ["metin"])
                    R.uyari("tahta %s: %s saplamasında iş sırası ile yığın sırası çelişiyor (%s yığında %s'nin üstünde, önce takılıyor)"
                            % (hz["kimlik"], sp, ud, ad_))

    # ---------- tel yolları (adım sırasıyla, kat başına ızgara A*)
    izg = {}
    for k in katlar:
        nx, ny = int(W // G) + 1, int((k["alt"] - k["ust"]) // G) + 1
        engel, yakin = set(), set()
        for x in parcalar:
            if x["kat"] != k["kimlik"]:
                continue
            i0, i1 = int((x["x"] - EP) // G), int((x["x"] + x["w"] + EP) // G) + 1
            j0, j1 = int((x["y"] - EP - k["ust"]) // G), int((x["y"] + x["h"] + EP - k["ust"]) // G) + 1
            for i in range(max(0, i0), min(nx, i1 + 1)):
                for j in range(max(0, j0), min(ny, j1 + 1)):
                    cx, cy = i * G, j * G + k["ust"]
                    if x["x"] - EP <= cx <= x["x"] + x["w"] + EP and x["y"] - EP <= cy <= x["y"] + x["h"] + EP:
                        engel.add((i, j))
        for (i, j) in engel:
            for di in (-1, 0, 1):
                for dj in (-1, 0, 1):
                    if (i + di, j + dj) not in engel:
                        yakin.add((i + di, j + dj))
        izg[k["kimlik"]] = {"nx": nx, "ny": ny, "engel": engel, "yakin": yakin, "ust": k["ust"], "kul": set(), "gecit": {}}
    # m2 B2: geçit dairesinin (r 15) çevresi, o geçitten geçmeyen tel için engel gibi pahalı (tel başka geçidin numarasını örtmez)
    for g in gecitler:
        for y in g["yerler"]:
            gz = izg.get(y["kat"])
            if not gz:
                continue
            hc = gz["gecit"].setdefault(g["kimlik"], set())
            for i in range(int((y["x"] - 20) // G), int((y["x"] + 20) // G) + 2):
                for j in range(int((y["y"] - 20 - gz["ust"]) // G), int((y["y"] + 20 - gz["ust"]) // G) + 2):
                    if abs(i * G - y["x"]) <= 20 and abs(j * G + gz["ust"] - y["y"]) <= 20 and 0 <= i < gz["nx"] and 0 <= j < gz["ny"]:
                        hc.add((i, j))

    def uc_terminal(uc, kat_tercih=None):
        """(kat, uç noktası, çıkış noktası|None, nokta|None); bölge dışı uçta geçidin öbür ucun katındaki yeri (yoksa ilk yeri)"""
        if uc["bolgede"]:
            x = PX[uc["parca"]]
            n = x["noktalar"][[m["i"] for m in x["noktalar"]].index(uc["nokta_i"])]
            return x["kat"], (n["x"], n["y"]), n, x
        g = GC[uc["gecit"]]
        y = next((y for y in g["yerler"] if y["kat"] == kat_tercih), g["yerler"][0])
        return y["kat"], (y["x"], y["y"]), None, None

    def cikis(n, x, hedef_xy):
        yn = n["yon"]
        if yn is None:
            yn = [0, 1 if hedef_xy[1] >= n["y"] else -1]
            kenar = x["y"] + x["h"] if yn[1] > 0 else x["y"]
            return yn, (n["x"], _th_izgara(kenar + yn[1] * CK, G, yn[1] > 0))
        ic = n.get("_ic") or 0   # m2 B3: ızgaralı başlığın iç sırası: çıkış kenardan ölçülür
        if yn[0]:
            return yn, (_th_izgara(n["x"] + yn[0] * (CK + ic), G, yn[0] > 0), n["y"])
        return yn, (n["x"], _th_izgara(n["y"] + yn[1] * (CK + ic), G, yn[1] > 0))

    def parca_yol(katid, a_xy, a_n, a_x, b_xy, b_n, b_x, izinli=()):
        gz = izg[katid]
        nokta_a, nokta_b = [a_xy], [b_xy]
        if a_n is not None:
            yn, c = cikis(a_n, a_x, b_xy)
            a_n.setdefault("_yon", {})
            nokta_a.append(c)
        if b_n is not None:
            yn, c = cikis(b_n, b_x, a_xy)
            nokta_b.append(c)
        s0, s1 = nokta_a[-1], nokta_b[-1]
        c0 = (int(round(s0[0] / G)), int(round((s0[1] - gz["ust"]) / G)))
        c1 = (int(round(s1[0] / G)), int(round((s1[1] - gz["ust"]) / G)))
        for c in (c0, c1):
            gz["engel"].discard(c)
        ek = set()
        for gid, hc in gz["gecit"].items():
            if gid not in izinli:
                ek |= hc
        ek -= {c0, c1}
        eski = gz["engel"]
        if ek:
            gz["engel"] = eski | ek
        try:
            hucre = _th_astar(gz, c0, c1, gz["kul"])
        finally:
            gz["engel"] = eski
        if not hucre:
            return None
        for c in hucre:
            gz["kul"].add(c)
        orta = [(c[0] * G, c[1] * G + gz["ust"]) for c in hucre]
        return _th_sadelestir(nokta_a + orta + nokta_b[::-1])
    sira_tel = []
    for a in adimlar:
        for t in a.get("teller") or []:
            if t not in sira_tel:
                sira_tel.append(t)
    sira_tel += [t for t in teller if t not in sira_tel]
    duzelt = hz.get("yol_duzelt") or {}
    for t in sira_tel:
        tel = teller[t]
        if t in duzelt:
            tel["yol"] = duzelt[t]
            continue
        ua, ub = tel["uclar"]
        ic = [u for u in (ua, ub) if u["bolgede"]]
        tercih = PX[ic[0]["parca"]]["kat"] if ic else None
        ka, pa, na, xa = uc_terminal(ua, tercih)
        kb, pb, nb, xb = uc_terminal(ub, tercih)
        parcalar_yol = []
        arasi = None
        ara_g = []   # parça i'den önceki geçit (m2 A1: sıralı geçit listesi; i = 1, 2, ...)
        if tel["kablo"] in TG:
            # m2 A1: telin sıralı geçitleri (listede bu bölgedeki uçtan öbür uca; iki ucu da bölgedeyse A'dan B'ye). Yol A'dan B'ye kurulur:
            # bölge dışı uç listenin ucundaki çıkış geçidinde biter; aradaki her geçit kat değiştirir (katlar arası) ya da aynı katta yol noktasıdır.
            lst = [GC[x] for x in TG[tel["kablo"]] if x in GC]
            ab = list(reversed(lst)) if (ub["bolgede"] and not ua["bolgede"]) else list(lst)
            if not ua["bolgede"]:
                if not ab or ab[0]["kimlik"] != ua["gecit"]:
                    R.hata("tahta %s: %s tel_gecitleri listesi A ucunun çıkış geçidiyle (%s) bitmiyor" % (hz["kimlik"], t, ua["gecit"]))
                    continue
                ab = ab[1:]
            if not ub["bolgede"]:
                if not ab or ab[-1]["kimlik"] != ub["gecit"]:
                    R.hata("tahta %s: %s tel_gecitleri listesi B ucunun çıkış geçidiyle (%s) bitmiyor" % (hz["kimlik"], t, ub["gecit"]))
                    continue
                ab = ab[:-1]
            ck, cp, cn, cx = ka, pa, na, xa
            bozuk = False
            for g in ab:
                yk = {y["kat"]: y for y in g["yerler"]}
                if ck not in yk:
                    R.hata("tahta %s: %s tel_gecitleri: %s geçidinin %s katında yeri yok" % (hz["kimlik"], t, g["kimlik"], ck))
                    bozuk = True
                    break
                parcalar_yol.append((ck, cp, cn, cx, (yk[ck]["x"], yk[ck]["y"]), None, None))
                if g["katlar_arasi"]:
                    diger = [k_ for k_ in yk if k_ != ck]
                    if not diger:
                        R.hata("tahta %s: %s tel_gecitleri: %s katlar arası ama tek katta yeri var" % (hz["kimlik"], t, g["kimlik"]))
                        bozuk = True
                        break
                    nk_ = kb if kb in diger else diger[0]
                    ck, cp = nk_, (yk[nk_]["x"], yk[nk_]["y"])
                else:
                    if not g.get("ara"):
                        R.hata("tahta %s: %s tel_gecitleri: %s ne katlar arası ne yol noktası (ara)" % (hz["kimlik"], t, g["kimlik"]))
                        bozuk = True
                        break
                    cp = (yk[ck]["x"], yk[ck]["y"])
                cn = cx = None
                ara_g.append(g)
            if bozuk:
                continue
            if ck != kb:
                R.hata("tahta %s: %s tel_gecitleri: son geçitten sonra kat %s, öbür uç %s katında (katlar arası geçit eksik)" % (hz["kimlik"], t, ck, kb))
                continue
            parcalar_yol.append((ck, cp, cn, cx, pb, nb, xb))
        elif ka == kb:
            parcalar_yol.append((ka, pa, na, xa, pb, nb, xb))
        else:
            arasi = arasi_sec(tel, ka, kb, pa, pb)
            if not arasi:
                R.hata("tahta %s: %s iki katta (%s, %s) ama iki katta da yeri olan katlar arası geçit yok" % (hz["kimlik"], t, ka, kb))
                continue
            ya = next(y for y in arasi["yerler"] if y["kat"] == ka)
            yb = next(y for y in arasi["yerler"] if y["kat"] == kb)
            parcalar_yol.append((ka, pa, na, xa, (ya["x"], ya["y"]), None, None))
            parcalar_yol.append((kb, (yb["x"], yb["y"]), None, None, pb, nb, xb))
        yol = []
        izinli = {u["gecit"] for u in (ua, ub) if not u["bolgede"] and u.get("gecit")} | {g["kimlik"] for g in ara_g} | ({arasi["kimlik"]} if arasi else set())
        for i, py in enumerate(parcalar_yol):
            nk = parca_yol(*py, izinli=izinli)
            if nk is None:
                R.uyari("tahta: %s telinin yolu bulunamadı; düz çizgi (tahta.json yol_duzelt ile düzelt)" % t)
                nk = [list(py[1]), list(py[4])]
                tel["yol_sinif"] = "bilinmiyor"
            if i:
                gi = ara_g[i - 1] if ara_g else arasi
                yol.append(OrderedDict([("gecit", gi["kimlik"])] + ([("ara", True)] if gi.get("ara") else [])))
            yol.append(OrderedDict([("kat", py[0]), ("noktalar", nk)]))
        tel["yol"] = yol
    R.dur_gerekirse("tahta")
    # m2 A1: öbür ucun geçitleri bu uçtan öbür uca sırayla (öbür uç kutusu, kartın öbür uç satırı). Sıralı listesi yazılmamış kabloda
    # yalnız öbür ucun çıkış geçidi (önceki biçim; katlar arası geçit kutuda yazılmaz).
    for a in adimlar:
        if a.get("tur") != "uc":
            continue
        for o in a["obur"]:
            tel = teller.get(o["damar"])
            if tel is None or tel["kablo"] not in TG:
                o["gecitler"] = [o["gecit"]] if o.get("gecit") else []
                continue
            ua, ub = tel["uclar"]
            ab = ([ua["gecit"]] if not ua["bolgede"] and ua.get("gecit") else []) + [y["gecit"] for y in tel["yol"] if y.get("gecit")] + \
                 ([ub["gecit"]] if not ub["bolgede"] and ub.get("gecit") else [])
            o["gecitler"] = ab if o["yan"] == "b" else list(reversed(ab))

    # ---------- dışa: parçalar
    p_out = []
    for x in parcalar:
        p = x["p"]
        ko = p.get("konum") or {}
        p_out.append(OrderedDict([("ad", x["ad"]), ("rota", p.get("rota") or x["ad"]), ("gorunus", x["gorunus"]), ("kat", x["kat"]),
                                  ("x", x["x"]), ("y", x["y"]), ("w", x["w"]), ("h", x["h"]),
                                  ("yer", OrderedDict([("durum", {"CAD": "CAD", "tahmin": "tahmin"}.get(x["guven"], "yok")), ("raf", x["raf"]),
                                                       ("sinif", {"CAD": "kayit", "tahmin": "oneri"}.get(x["guven"], "bilinmiyor"))])),
                                  ("konum_merkez", OrderedDict([("x", (ko.get("merkez") or {}).get("x")), ("y", (ko.get("merkez") or {}).get("y")),
                                                                ("z", (ko.get("merkez") or {}).get("z"))]) if ko.get("merkez") else None),
                                  ("yon", x.get("yon")), ("port_temsili", x["port_temsili"]),
                                  ("noktalar", x["noktalar"])]))
    for n in [m for x in p_out for m in x["noktalar"]]:
        n.pop("_yon", None)
        n.pop("_ic", None)
    takma = OrderedDict()
    for a in adimlar:
        for u in a.get("uclar") or []:
            takma[u["damar"] + u["yan"]] = a["no"]
    demet_disi = [OrderedDict([("kablo", k["kimlik"])]) for k in model["kablolar"]
                  if k.get("demet") == bolge and not any(d["uclar"][y]["parca"] in PX for d in k["damarlar"] for y in "ab")]
    sayim = OrderedDict([("parca", len(p_out)), ("kablo", len({t["kablo"] for t in teller.values()})), ("tel", len(teller)),
                         ("uc", len(uclar)), ("adim", len(adimlar)), ("uc_adimi", sum(1 for a in adimlar if a["tur"] == "uc")),
                         ("yigin_cakisma", len(cakisma))])
    bm = OrderedDict(hz.get("metinler") or {})   # bölgeye özgü sözler (65-tahta.js MB: ortak sözlerin üstüne)
    S.gorunen_ekle(bm, [k for k, v in bm.items() if isinstance(v, str)])
    return OrderedDict([("ad", bolge), ("metinler", bm), ("tuval", OrderedDict([("w", int(W)), ("h", int(H))])), ("katlar", katlar), ("parcalar", p_out),
                        ("gecitler", gecitler), ("teller", list(teller.values())), ("adimlar", adimlar), ("takma_adlar", takma),
                        ("yigin_cakismalari", cakisma), ("demet_disi", demet_disi), ("sayimlar", sayim),
                        ("tamamlanacak_dayanak", hz.get("tamamlanacak_dayanak"))])


def L_sade(s):
    """Arayüzdeki L.sade karşılığı: küçük harf, boşluksuz, − = -."""
    return re.sub(r"\s+", "", (s or "").lower().replace("−", "-"))


# ====================================================================== html
def html_yaz(model):
    sayfa_yol = os.path.join(SABLON, "sayfa.html")
    if not os.path.exists(sayfa_yol):
        R.hata("şablon yok: " + sayfa_yol)
        R.dur_gerekirse("şablon")
    sayfa = open(sayfa_yol, encoding="utf-8").read()
    css = sorted(glob.glob(os.path.join(SABLON, "*.css")))
    js = sorted(glob.glob(os.path.join(SABLON, "*.js")))
    stil = "\n".join(open(f, encoding="utf-8").read() for f in css)
    betik = "\n".join(open(f, encoding="utf-8").read() for f in js)
    if re.search(r"</style", stil, re.I):
        R.hata("şablon CSS'inde '</style' var")
    if re.search(r"</script", betik, re.I):
        R.hata("şablon JS'inde '</script' var")
    for yer in ("<!--STIL-->", "<!--MODEL-->", "<!--BETIK-->"):
        n = sayfa.count(yer)
        if n != 1:
            R.hata("sayfa.html'de %s yer tutucusu %d kez (tam bir kez olmalı)" % (yer, n))
    R.dur_gerekirse("şablon")
    veri = json.dumps(model, ensure_ascii=False, separators=(",", ":"))
    veri = veri.replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026")
    veri = veri.replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")
    sayfa = sayfa.replace("<!--STIL-->", "<style>\n%s\n</style>" % stil, 1)
    sayfa = sayfa.replace("<!--MODEL-->", '<script id="lale-model" type="application/json">%s</script>' % veri, 1)
    sayfa = sayfa.replace("<!--BETIK-->", "<script>\n%s\n</script>" % betik, 1)
    out = os.path.join(KOK, "index.html")
    with open(out, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(sayfa)
    return out, [os.path.basename(f) for f in css], [os.path.basename(f) for f in js]


# ====================================================================== ana akış
def _js_sade(s):
    """10-cekirdek.js L.sade (küçük harf tr, Türkçe harf sadeleşir, harf / rakam / + / - dışı gider)."""
    s = str(s or "").replace("I", "ı").replace("İ", "i").lower()
    for a, b in (("ı", "i"), ("ş", "s"), ("ğ", "g"), ("ü", "u"), ("ö", "o"), ("ç", "c"), ("−", "-"), ("–", "-"), ("—", "-")):
        s = s.replace(a, b)
    return re.sub(r"[^a-z0-9+\-]", "", s)


def dur_birlesme_denetimi(model):
    """motor kapanışı m1 B4: 64-sira.js durKutusu aşama sayfasında kartların DUR maddelerini kök benzerliğiyle (benzer(…, 5)) tek maddede birleştirir;
    birleşen maddenin metni ilkinden farklıysa sayfada görünmez. Aynı kuralı burada yürütür, düşen her farklı metni uyarır (sessiz kayıp yok)."""
    def gor(o, alan):
        g = (o or {}).get("gorunen")
        return g.get(alan) if isinstance(g, dict) and g.get(alan) is not None else (o or {}).get(alan)

    def dur_metni(s):
        s = re.sub(r"^DUR:?\s*", "", str(s or ""))
        return (s[:1].replace("i", "İ").upper() + s[1:]) if s else s

    def kok(s):
        r = set()
        for w in str(s or "").split():
            w = _js_sade(w)
            if len(w) >= 4 and not w.isdigit():
                r.add(w[:4])
        return r

    def benzer(k1, k2, esik):
        o = len(k1 & k2)
        return o >= esik and o >= 0.4 * min(len(k1), len(k2))

    K = {k["kimlik"]: k for k in model["kablolar"]}
    bosta = []
    for k in model["kablolar"]:
        for d in k["damarlar"]:
            for y in ("a", "b"):
                ke = d["uclar"][y].get("kart_ek") or {}
                if ke.get("bu_asamada") == "bosta" and ke.get("takilacagi_asama"):
                    bosta.append((ke["takilacagi_asama"], k["kimlik"]))
    for a in model["asamalar"]:
        notlar = gor(a, "adim_notlari") or []
        m = [{"metin": dur_metni(n), "kok": kok(dur_metni(n)), "ham": n} for n in notlar if re.match(r"DUR\b", str(n))]
        gorulen = {_js_sade(x["metin"])[:48] for x in m}
        kl = [x["kimlik"] for x in a.get("kablolar") or []]
        for asm, kid in bosta:   # 64-sira.js durKutusu: ucu bu aşamada takılan kablolar da (m1 B7)
            if asm == a["no"] and kid not in kl:
                kl.append(kid)
        kartlar, dz = [], {}
        for kid in kl:
            for d in ((K.get(kid) or {}).get("kart_ek") or {}).get("dur") or []:
                t = dur_metni(gor(d, "metin")); an = _js_sade(t)[:48]; kk = kok(t)
                if any((an in gorulen and _js_sade(y["metin"])[:48] == an) or
                       benzer(kk, y["kok"], 3 if re.search(r"\b%s\b" % re.escape(kid), y["ham"]) else 4) for y in m):
                    continue
                if an in dz:
                    continue
                es = next((y for y in kartlar if benzer(kk, y["kok"], 5)), None)
                if es is not None:
                    dz[an] = es
                    if es["metin"] != t:
                        R.uyari("aşama %s sayfası: %s kartının DUR maddesi '%s…' benzer diye '%s…' (%s) maddesine katıldı; metni sayfada görünmez" % (
                            a["no"], kid, t[:60], es["metin"][:60], ", ".join(es["kablolar"])))
                    es["kablolar"].append(kid)
                else:
                    dz[an] = {"metin": t, "kok": kk, "kablolar": [kid]}
                    kartlar.append(dz[an])


def main():
    kab, yuzler, sira, ek, konum, kaynak_ozet = oku_hepsi()
    parca_sirasi = dogrula(kab, yuzler, sira, ek)
    X = Dizin(kab, yuzler, sira, ek, konum)
    kablolar, uc_dizin, celiski_uc, pabuc_celiski, belirsizler = kablolari_kur(X)
    R.dur_gerekirse("kablo modeli")
    parcalar = parcalari_kur(X, parca_sirasi, kablolar, uc_dizin)
    if konum is not None:
        eksik = [p["ad"] for p in parcalar if p["konum_durumu"] != "var"]
        if eksik:
            R.uyari("konum.json %d parçayı kapsamıyor ('konum kayıtta yok' işaretlendi): %s" % (len(eksik), ", ".join(eksik)))
    asamalar, kapilar = asamalari_kur(X, kablolar)
    hazirlik = hazirlik_kur(X, kablolar, parcalar)
    acik = acik_kur(X, kablolar, parcalar, celiski_uc, pabuc_celiski, belirsizler)
    rk = kab["renk_kurali"]
    uc_turleri = OrderedDict()
    tur_say = Counter(d["uclar"][y]["uc_turu"]["anahtar"] for k in kablolar for d in k["damarlar"] for y in ("a", "b"))
    for t, v in X.kt.items():
        u = X.ut.get(t, {})
        uc_turleri[t] = {"anahtar": t, "ad": v.get("ad"), "kisa": u.get("ad"), "nasil": u.get("nasil", []),
                         "malzeme": u.get("malzeme"), "tarif_kaynak": u.get("kaynak"),
                         "en_az_mm2": v.get("en_az_mm2"), "en_cok_mm2": v.get("en_cok_mm2"),
                         "iletken": v.get("iletken"), "iletken_not": v.get("iletken_not"), "not": v.get("not"),
                         "uc_sayisi": tur_say.get(t, 0), "sinif": "kayit"}
    kurallar = []
    for i, g in enumerate(sira.get("genel_kurallar", [])):
        kurallar.append(dict(g, no=i + 1, kritik=i in KRITIK_KURAL_SIRASI, sinif="kayit"))
    simdi = datetime.datetime.now().astimezone()
    model = OrderedDict()
    model["meta"] = {
        "model_surumu": MODEL_SURUMU,
        "kablolar_surum": kab.get("surum"), "kablolar_tarih": kab.get("tarih"),
        "kablolar_ozet": kaynak_ozet["planlama/adim3/kablolar.json"],
        "kaynak_ozetleri": kaynak_ozet,
        "uretim_zamani": simdi.isoformat(timespec="seconds"),
        "depolama_anahtari": "lale-kablaj-v%s-%s-%s" % (kab.get("surum"), kab.get("tarih"), kaynak_ozet["planlama/adim3/kablolar.json"]),
        "uretici": "kablaj/uret.py",
        "sayimlar": {},
        "sinif_dagilimi": {},
        "uyarilar": [],
    }
    model["siniflar"] = SINIF_TARIF
    model["guven_damgalari"] = GUVEN_DAMGA
    model["renk_kurali"] = {
        "ilke": rk.get("ilke"),
        "siniflar": [dict(v, anahtar=k) for k, v in rk["siniflar"].items()],
        "tel_renkleri": TEL_HEX,
        "damar_renk_onerisi": {"kural": (ek.get("damar_renk_onerisi") or {}).get("kural"),
                               "durum": (ek.get("damar_renk_onerisi") or {}).get("durum"), "sinif": "oneri"},
        "not_22awg": "22 AWG renkleri teslim alınan makaralara göre; etiket esastır.",
        "sinif": "kayit",
    }
    model["genel_kurallar"] = kurallar
    model["uc_turleri"] = uc_turleri
    model["kablolar"] = kablolar
    model["parcalar"] = parcalar
    model["asamalar"] = asamalar
    model["kapilar"] = kapilar
    model["is_sirasi"] = X.is_sirasi
    model["hazirlik"] = hazirlik
    model["acik"] = acik
    model["konum"] = konum if konum is not None else {}
    model["uc_sayimlari"] = {"toplam": sum(tur_say.values()), "uc_turu": dict(tur_say.most_common()),
                             "eslesme": dict(Counter(d["uclar"][y]["yuz_uc"]["eslesme"] for k in kablolar for d in k["damarlar"] for y in ("a", "b")))}
    model["meta"]["sayimlar"] = {
        "kablo": len(kablolar), "damar": sum(k["damar_sayisi"] for k in kablolar),
        "uc": sum(tur_say.values()), "parca": len(parcalar), "asama": len(asamalar), "kapi": len(kapilar),
        "olcum": sum(len(k["olcumler"]) for k in kapilar), "teyit": acik["sayimlar"]["teyit"],
        "celiski": acik["sayimlar"]["celiski"], "kayitta_yok": acik["sayimlar"]["kayitta_yok"],
        "etiket": len(hazirlik["etiket_foyu"]),
    }
    arayuz_alanlari(X, model, kart_ek_oku())
    R.dur_gerekirse("arayüz alanları")
    dur_birlesme_denetimi(model)
    model["meta"]["sinif_dagilimi"] = sinif_dagilimi(model)
    # kişi adı temizliği ve denetimi
    model = derin(model, ad_temizle)
    metin = json.dumps(model, ensure_ascii=False)
    kalan = sorted(set(AD_DENETIM.findall(metin)))
    if kalan:
        R.hata("modelde kişi adı kaldı: %s" % ", ".join(kalan))
    R.dur_gerekirse("kişi adı denetimi")
    uyari_ozet = list(OrderedDict.fromkeys(R.uyarilar))
    model["meta"]["uyarilar"] = uyari_ozet
    os.makedirs(VERI, exist_ok=True)
    with open(os.path.join(VERI, "model.json"), "w", encoding="utf-8", newline="\n") as fh:
        json.dump(model, fh, ensure_ascii=False, indent=1)
        fh.write("\n")
    out, css, js = html_yaz(model)
    s = model["meta"]["sayimlar"]
    print("Lale kablaj üretimi: kablolar.json sürüm %s (%s, sha256 %s)" % (
        kab.get("surum"), kab.get("tarih"), model["meta"]["kablolar_ozet"]))
    print("  kablo %d · damar %d · uç %d · parça %d · aşama %d · kapı %d (ölçüm %d)" % (
        s["kablo"], s["damar"], s["uc"], s["parca"], s["asama"], s["kapi"], s["olcum"]))
    print("  teyit %d · çelişki %d · kayıtta yok %d · etiket %d" % (s["teyit"], s["celiski"], s["kayitta_yok"], s["etiket"]))
    print("  uç eşleşmesi: " + ", ".join("%s %d" % kv for kv in model["uc_sayimlari"]["eslesme"].items()))
    sd = model["meta"]["sinif_dagilimi"]["toplam"]
    print("  sınıf dağılımı: " + ", ".join("%s %d" % (k, sd[k]) for k in SINIFLAR))
    th = s.get("tahta") or {}
    if th:
        print("  kablo tahtası: hazır bölge %d · adım %d (uç adımı %d) · uç %d" % (th["hazir_bolge"], th["adim"], th["uc_adimi"], th["uc"]))
    print("  şablon: css %s · js %s" % (", ".join(css) or "-", ", ".join(js) or "-"))
    print("  yazıldı: %s, %s" % (os.path.relpath(os.path.join(VERI, "model.json"), ROBOT), os.path.relpath(out, ROBOT)))
    if uyari_ozet:
        print("  uyarılar (%d):" % len(uyari_ozet))
        for u in uyari_ozet:
            print("    - " + u)


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8")
            sys.stderr.reconfigure(encoding="utf-8")
        except Exception:
            pass
    main()
