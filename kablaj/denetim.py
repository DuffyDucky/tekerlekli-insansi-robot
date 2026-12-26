# -*- coding: utf-8 -*-
"""Bağımsız denetim: kablaj/veri/model.json'u (ve index.html'e gömülü kopyasını) doğrudan
planlama/adim3/kablolar.json ve kablaj/kaynak/sira.json ile karşılaştırır.

Kullanım (depo kökünden ya da kablaj içinden):  python kablaj/denetim.py
uret.py'nin kodunu kullanmaz; her şeyi kaynak dosyalardan yeniden türetir. Hata varsa çıkış kodu 1.
"""
import json
import os
import re
import sys
from collections import Counter, OrderedDict, defaultdict

KOK = os.path.dirname(os.path.abspath(__file__))
ROBOT = os.path.dirname(KOK)
KABLOLAR = os.path.join(ROBOT, "planlama", "adim3", "kablolar.json")
SIRA = os.path.join(KOK, "kaynak", "sira.json")
MODEL = os.path.join(KOK, "veri", "model.json")
HTML = os.path.join(KOK, "index.html")

sonuc = []          # (ad, geçti mi, ayrıntı)


def sina(ad, hatalar, toplam=None):
    ok = not hatalar
    ek = "" if toplam is None else " (%d sınama)" % toplam
    sonuc.append((ad, ok, hatalar[:12], len(hatalar)))
    print("%s  %s%s" % ("GEÇTİ " if ok else "KALDI ", ad, ek))
    for h in hatalar[:12]:
        print("        - " + h)
    if len(hatalar) > 12:
        print("        … %d hata daha" % (len(hatalar) - 12))


def main():
    kab = json.load(open(KABLOLAR, encoding="utf-8"))
    sira = json.load(open(SIRA, encoding="utf-8"))
    model = json.load(open(MODEL, encoding="utf-8"))
    K = kab["kablolar"]
    D = kab["dugumler"]
    MK = {k["kimlik"]: k for k in model["kablolar"]}

    # 1. sayımlar
    h = []
    nd = sum(len(c["damarlar"]) for c in K)
    mnd = sum(len(k["damarlar"]) for k in model["kablolar"])
    if len(K) != 74:
        h.append("kablolar.json kablo sayısı %d ≠ 74" % len(K))
    if nd != 175:
        h.append("kablolar.json damar sayısı %d ≠ 175" % nd)
    if len(model["kablolar"]) != len(K):
        h.append("model kablo sayısı %d ≠ %d" % (len(model["kablolar"]), len(K)))
    if mnd != nd:
        h.append("model damar sayısı %d ≠ %d" % (mnd, nd))
    if [c["kimlik"] for c in K] != [k["kimlik"] for k in model["kablolar"]]:
        h.append("kablo kimlikleri / sırası tutmuyor")
    if model["meta"]["sayimlar"].get("kablo") != len(K) or model["meta"]["sayimlar"].get("damar") != nd:
        h.append("meta.sayimlar kablo / damar tutmuyor")
    sina("74 kablo / 175 damar", h)

    # 2. damar uçları
    h = []
    n = 0
    for c in K:
        k = MK.get(c["kimlik"])
        if not k:
            continue
        if len(k["damarlar"]) != len(c["damarlar"]):
            h.append("%s damar sayısı farklı" % c["kimlik"])
            continue
        for i, (dm, md) in enumerate(zip(c["damarlar"], k["damarlar"])):
            n += 1
            et = "%s.%d" % (c["kimlik"], i + 1)
            if md["etiket"] != et:
                h.append("%s: etiket %s" % (et, md["etiket"]))
            if md["ad"] != dm["ad"]:
                h.append("%s: ad %r ≠ %r" % (et, md["ad"], dm["ad"]))
            for y in ("a", "b"):
                u = md["uclar"][y]
                if u["dugum"] != dm[y]:
                    h.append("%s %s ucu: %r ≠ %r" % (et, y, u["dugum"], dm[y]))
                if u["parca"] != D[dm[y]]["parca"]:
                    h.append("%s %s ucu parça: %r ≠ %r" % (et, y, u["parca"], D[dm[y]]["parca"]))
                if u["uc_turu"]["anahtar"] != dm["uc_turu"][y]:
                    h.append("%s %s uç türü: %s ≠ %s" % (et, y, u["uc_turu"]["anahtar"], dm["uc_turu"][y]))
                g = dm.get("gpio") if D[dm[y]]["parca"] == "ESP32" else None
                if u.get("gpio") != g:
                    h.append("%s %s gpio: %r ≠ %r" % (et, y, u.get("gpio"), g))
                p = dm.get("pca_kanal") if D[dm[y]]["parca"] == "PCA9685" else None
                if u.get("pca_kanal") != p:
                    h.append("%s %s pca_kanal: %r ≠ %r" % (et, y, u.get("pca_kanal"), p))
    sina("her damarın a / b düğümü, parçası, uç türü, GPIO, PCA kanalı birebir", h, n)

    # 3. kesit, makaron, koruma, acil stop, malzeme
    h = []
    for c in K:
        k = MK[c["kimlik"]]
        ks = c.get("kesit") or {}
        if (k["kesit"]["awg"], k["kesit"]["mm2"]) != (ks.get("awg"), ks.get("mm2")):
            h.append("%s kesit %s/%s ≠ %s/%s" % (c["kimlik"], k["kesit"]["awg"], k["kesit"]["mm2"], ks.get("awg"), ks.get("mm2")))
        if (k["makaron"]["ad"], k["makaron"]["cizim"], k["makaron"]["sinif_anahtari"]) != (
                c["renk"]["makaron"], c["renk"]["cizim"], c["renk"]["sinif"]):
            h.append("%s makaron %s ≠ %s" % (c["kimlik"], k["makaron"]["ad"], c["renk"]["makaron"]))
        if k["koruma"]["kimlik"] != c.get("koruma"):
            h.append("%s koruma %s ≠ %s" % (c["kimlik"], k["koruma"]["kimlik"], c.get("koruma")))
        elif c.get("koruma") and k["koruma"]["akim_a"] != kab["koruyucular"][c["koruma"]].get("akim_a"):
            h.append("%s koruma akımı tutmuyor" % c["kimlik"])
        if k["acil_stopta_enerjili"]["deger"] != bool(c["acil_stopta_enerjili"]):
            h.append("%s acil stop %s ≠ %s" % (c["kimlik"], k["acil_stopta_enerjili"]["deger"], c["acil_stopta_enerjili"]))
        # ikinci düzeltme turu (R8): enerjisiz yerine "KESİLİR" (güvenli izlenimi vermesin; rozet nötr)
        bek = "ACİL STOPTA ENERJİLİ" if c["acil_stopta_enerjili"] else "ACİL STOPTA KESİLİR"
        if k["acil_stopta_enerjili"]["metin"] != bek:
            h.append("%s acil stop metni" % c["kimlik"])
        if k["malzeme"]["anahtar"] != c["malzeme"]:
            h.append("%s malzeme" % c["kimlik"])
        # boy
        b = c.get("boy")
        if b:
            degerler = {v for kk, v in b.items() if kk.endswith("_mm")}
            if k["boy"]["tur"] != "cad" or k["boy"]["mm"] not in degerler or k["boy"]["tahmin"]:
                h.append("%s boy (CAD) tutmuyor" % c["kimlik"])
        elif c.get("boy_tahmin"):
            if k["boy"]["tur"] != "tahmin" or k["boy"]["mm"] != c["boy_tahmin"]["mm"] or not k["boy"]["tahmin"]:
                h.append("%s boy tahmini tutmuyor" % c["kimlik"])
            if "tahmin" not in k["boy"]["kes_metni"]:
                h.append("%s tahmini boy kesin boy gibi yazılmış" % c["kimlik"])
    sina("kesit, makaron, koruma (+ akım), acil stop, malzeme, boy", h, len(K))

    # 4. tel rengi (güç kabloları): + kırmızı, − siyah — ağ kutbundan bağımsız türetme
    h = []
    n = 0
    for c in K:
        if not c["malzeme"].startswith("silikon"):
            continue
        for i, dm in enumerate(c["damarlar"]):
            ga, gb = D[dm["a"]]["ag"], D[dm["b"]]["ag"]
            ag = (gb if dm.get("ara_uc") == "a" else ga if dm.get("ara_uc") == "b" else (ga or gb))
            kutup = kab["aglar"].get(ag, {}).get("kutup")
            bek = {"+": "kırmızı", "−": "siyah"}.get(kutup)
            md = MK[c["kimlik"]]["damarlar"][i]
            n += 1
            if md["tel_rengi"]["ad"] != bek or md["tel_rengi"]["sinif"] != "kayit":
                h.append("%s.%d: %s (%s) ≠ %s" % (c["kimlik"], i + 1, md["tel_rengi"]["ad"], md["tel_rengi"]["sinif"], bek))
            siyah_gnd_degil = bek == "siyah" and ag != "GND"
            var = any(r["kod"] == "siyah-gnd-degil" for r in md["rozetler"])
            if siyah_gnd_degil != var:
                h.append("%s.%d: 'siyah ama GND değil' rozeti %s olmalıydı" % (c["kimlik"], i + 1, "var" if siyah_gnd_degil else "yok"))
    sina("güç damarı tel rengi (renk_kurali) ve 'siyah ama GND değil' rozeti", h, n)

    # 5. aşama kapsaması
    h = []
    say = Counter(k for a in sira["asamalar"] for k in a["kablolar"])
    for c in K:
        if say[c["kimlik"]] != 1:
            h.append("%s sira.json'da %d aşamada" % (c["kimlik"], say[c["kimlik"]]))
    masama = {}
    for a in model["asamalar"]:
        for s in a["kablolar"]:
            if s["kimlik"] in masama:
                h.append("%s modelde iki aşamada" % s["kimlik"])
            masama[s["kimlik"]] = a["no"]
    for a in sira["asamalar"]:
        for k in a["kablolar"]:
            if masama.get(k) != a["no"]:
                h.append("%s: modelde aşama %s, sira.json'da %s" % (k, masama.get(k), a["no"]))
            if MK[k]["asama"]["no"] != a["no"]:
                h.append("%s: kablo.asama.no %s ≠ %s" % (k, MK[k]["asama"]["no"], a["no"]))
    sirali = [k for a in sira["asamalar"] for k in a["kablolar"]]
    if model.get("is_sirasi") != sirali:
        h.append("is_sirasi sira.json sırasıyla aynı değil")
    for i, k in enumerate(sirali):
        m = MK[k]
        if m["is_sirasi"] != i + 1 or m["onceki"] != (sirali[i - 1] if i else None) or \
                m["sonraki"] != (sirali[i + 1] if i + 1 < len(sirali) else None):
            h.append("%s önceki / sonraki / sıra tutmuyor" % k)
    if len(model["kapilar"]) != len(sira["asamalar"]):
        h.append("kapı sayısı aşama sayısından farklı")
    sina("aşama kapsaması (her kablo tam bir aşamada) ve iş sırası", h, len(K))

    # 6. bara saplama numaraları (klemens_turleri.bara-pabuc.kopruler.yerlesim'den yeniden)
    h = []
    n = 0
    beklenen = {}
    for bara, kop in kab["klemens_turleri"]["bara-pabuc"]["kopruler"].items():
        if not isinstance(kop, dict) or "yerlesim" not in kop:
            continue
        for sap, liste in kop["yerlesim"].items():
            for j, ref in enumerate(liste):
                kid, _, dad = ref.partition("/")
                c = next(x for x in K if x["kimlik"] == kid)
                idx = [i for i, dm in enumerate(c["damarlar"]) if dm["ad"] == dad and bara in (dm["a"], dm["b"])]
                if len(idx) != 1:
                    h.append("yerleşim %s → damar bulunamadı" % ref)
                    continue
                i = idx[0]
                y = "a" if c["damarlar"][i]["a"] == bara else "b"
                beklenen[(kid, i, y)] = (int(sap), j + 1)
    for c in K:
        for i, dm in enumerate(c["damarlar"]):
            for y in ("a", "b"):
                u = MK[c["kimlik"]]["damarlar"][i]["uclar"][y]
                b = beklenen.get((c["kimlik"], i, y))
                if b:
                    n += 1
                    if not u["bara"] or (u["bara"]["saplama"], u["bara"]["yigin_sira"]) != b:
                        h.append("%s.%d %s: saplama %s ≠ %s" % (c["kimlik"], i + 1, y,
                                 u["bara"] and (u["bara"]["saplama"], u["bara"]["yigin_sira"]), b))
                elif u["bara"]:
                    h.append("%s.%d %s: yerleşimde olmayan bara bilgisi" % (c["kimlik"], i + 1, y))
    for p in model["parcalar"]:
        if p["bara"]:
            for s in p["bara"]["saplamalar"]:
                if s["pabuc_toplam"] > 4:
                    h.append("%s saplama %d: %d pabuç > 4" % (p["ad"], s["no"], s["pabuc_toplam"]))
    if n != len(beklenen):
        h.append("yerleşimdeki %d iletkenden %d'i modelde bulundu" % (len(beklenen), n))
    sina("bara saplama numarası ve yığın sırası", h, len(beklenen))

    # 7. parçalar
    h = []
    parcalar = []
    for d in D.values():
        if d["parca"] not in parcalar:
            parcalar.append(d["parca"])
    mp = {p["ad"]: p for p in model["parcalar"]}
    if set(mp) != set(parcalar):
        h.append("parça kümesi farklı: eksik %s, fazla %s" % (sorted(set(parcalar) - set(mp)), sorted(set(mp) - set(parcalar))))
    uc_say = Counter(D[dm[y]]["parca"] for c in K for dm in c["damarlar"] for y in ("a", "b"))
    for p, nn in uc_say.items():
        if p in mp and mp[p]["tel_sayisi"] != nn:
            h.append("%s tel sayısı %d ≠ %d" % (p, mp[p]["tel_sayisi"], nn))
    for p in mp.values():
        if p["sinif"] not in ("kayit", "arastirma", "oneri", "bilinmiyor"):
            h.append("%s sınıfı geçersiz" % p["ad"])
        if p["konum_durumu"] not in ("var", "kayitta-yok"):
            h.append("%s konum_durumu geçersiz" % p["ad"])
    sk = mp.get("Sigorta kutusu", {}).get("sigorta") or []
    if [s["yuva"] for s in sk] != ["F1", "F2", "F3", "F4", "F5", "F6"]:
        h.append("sigorta kutusu F1–F6 eksik")
    for s in sk:
        kk = kab["koruyucular"].get(s["yuva"])
        if kk and s["akim_a"] != kk.get("akim_a"):
            h.append("%s akım %s ≠ %s" % (s["yuva"], s["akim_a"], kk.get("akim_a")))
    sina("parçalar (dugumler ile birebir), tel sayıları, sigorta kutusu", h, len(parcalar))

    # 8. gömülü model ve kişi adı
    h = []
    html = open(HTML, encoding="utf-8").read()
    m = re.search(r'<script id="lale-model" type="application/json">(.*?)</script>', html, re.S)
    if not m:
        h.append("index.html'de gömülü model yok")
    else:
        gom = json.loads(m.group(1))
        if gom != model:
            h.append("index.html'deki model veri/model.json ile aynı değil")
    for ad in ("Ahmet", "Efe", "Duf" "fy"):
        if re.search(r"\b%s\b" % ad, html) or re.search(r"\b%s\b" % ad, json.dumps(model, ensure_ascii=False)):
            h.append("kişi adı geçiyor: %s" % ad)
    for yer in ("<!--STIL-->", "<!--MODEL-->", "<!--BETIK-->"):
        if yer in html:
            h.append("yer tutucu doldurulmamış: %s" % yer)
    if re.search(r'(src|href)=["\']https?://', html):
        h.append("index.html dış kaynak yüklüyor")
    sina("index.html gömülü modeli, yer tutucular, kişi adı, dış kaynak", h)

    arayuz_denetimleri(kab, model, MK)
    tahta_denetimleri(kab, model, MK)
    kapi_sirasi_ornegi(model)

    kalan = [s for s in sonuc if not s[1]]
    print("\nSONUÇ: %d / %d sınama geçti" % (len(sonuc) - len(kalan), len(sonuc)))
    return 1 if kalan else 0


# ====================================================================== arayüz için yeni alanlar (düzeltme turu)
YASAK_GORUNEN = [re.compile(k) for k in (
    r"\.(?:md|json|py|csv|yaml|FCStd)\b", r"\b(?:planlama|tasarim|raporlar|donanim)/", r"\bO-\d+", r"\b(?:EL|MJ|KOK|IDF|ER|AR|DS)\s?:\s?\d",
    r"\bP\d+\.\d+", r"[Oo]rkestrat", r"\bK(?!0)\d{2,}\b", r"\bKT\d", r"F10i", r"§", r"\bkalem \d", r"\b(?:Ahmet|Efe|Duf" r"fy)\b",
)]
KART_EK = os.path.join(KOK, "kaynak", "kart-ek.json")
SINIFLAR = ("kayit", "arastirma", "oneri", "bilinmiyor")


def gorunenleri_topla(o, yol, out):
    if isinstance(o, dict):
        g = o.get("gorunen")
        if isinstance(g, dict):
            for a, v in g.items():
                for x in (v if isinstance(v, list) else [v]):
                    if isinstance(x, str):
                        out.append(("%s.gorunen.%s" % (yol, a), x))
        for k, v in o.items():
            if k != "gorunen":
                gorunenleri_topla(v, yol + "." + k, out)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            gorunenleri_topla(v, "%s[%d]" % (yol, i), out)


def arayuz_denetimleri(kab, model, MK):
    K = kab["kablolar"]
    D = kab["dugumler"]
    KB = {c["kimlik"]: c for c in K}
    MP = {p["ad"]: p for p in model["parcalar"]}

    # 9. bara tam yığını: köprü uçları dahil, kalın (12 AWG) pabuçlar altta, en çok 4, uç sırası parça listesiyle aynı
    h = []
    n = 0
    for bara, kop in kab["klemens_turleri"]["bara-pabuc"]["kopruler"].items():
        if not isinstance(kop, dict) or "yerlesim" not in kop:
            continue
        parca = D[bara]["parca"]
        p = MP.get(parca)
        if not p or not p.get("bara"):
            h.append("%s: modelde bara bilgisi yok" % parca)
            continue
        sap = {s["no"]: s for s in p["bara"]["saplamalar"]}
        say = len(kop["yerlesim"])
        kopru_ucu = 0
        for s_ad, liste in kop["yerlesim"].items():
            s = int(s_ad)
            n += 1
            ms = sap.get(s)
            if not ms or not isinstance(ms.get("yigin_tam"), list):
                h.append("%s saplama %d: yigin_tam yok" % (parca, s))
                continue
            yt = ms["yigin_tam"]
            bek_kopru = (1 if s > 1 else 0) + (1 if s < say else 0)
            m_kopru = [o for o in yt if o["tur"] == "kopru"]
            kopru_ucu += len(m_kopru)
            if len(m_kopru) != bek_kopru:
                h.append("%s saplama %d: köprü ucu %d ≠ %d" % (parca, s, len(m_kopru), bek_kopru))
            bek_dam = []
            for ref in liste:
                kid, _, dad = ref.partition("/")
                c = KB[kid]
                i = next(i for i, dm in enumerate(c["damarlar"]) if dm["ad"] == dad and bara in (dm["a"], dm["b"]))
                bek_dam.append("%s.%d" % (kid, i + 1))
            m_dam = [o["damar"] for o in yt if o["tur"] == "damar"]
            if sorted(m_dam) != sorted(bek_dam):
                h.append("%s saplama %d: damarlar %s ≠ %s" % (parca, s, m_dam, bek_dam))
            if len(yt) > 4:
                h.append("%s saplama %d: %d pabuç > 4" % (parca, s, len(yt)))
            if [o["sira"] for o in yt] != list(range(1, len(yt) + 1)):
                h.append("%s saplama %d: sıra numaraları 1..n değil" % (parca, s))
            kalin = [o.get("awg") == 12 for o in yt]
            if kalin != sorted(kalin, reverse=True):
                h.append("%s saplama %d: 12 AWG pabuç (köprü dahil) incenin üstünde" % (parca, s))
            for o in yt:
                if o["tur"] == "kopru" and (o.get("awg") != kop.get("awg") or o.get("pabuc_renk") != "sarı"):
                    h.append("%s saplama %d: köprü ucu kesit / pabuç %s / %s" % (parca, s, o.get("awg"), o.get("pabuc_renk")))
                if o.get("sinif") not in SINIFLAR:
                    h.append("%s saplama %d: sınıf geçersiz" % (parca, s))
            # uç düzeyi: yigin_sira_tam = parça listesindeki yer
            for j, et in enumerate(o["damar"] for o in yt):
                if not et:
                    continue
                kid, _, no = et.partition(".")
                md = MK[kid]["damarlar"][int(no) - 1]
                for y in ("a", "b"):
                    u = md["uclar"][y]
                    if u["dugum"] == bara:
                        if (u.get("bara") or {}).get("yigin_sira_tam") != yt[j]["sira"]:
                            h.append("%s ucu yığın sırası %s ≠ %s" % (et, (u.get("bara") or {}).get("yigin_sira_tam"), yt[j]["sira"]))
                        if (u.get("bara") or {}).get("yigin_toplam") != len(yt):
                            h.append("%s ucu yığın toplamı tutmuyor" % et)
        if kopru_ucu != 2 * (say - 1):
            h.append("%s: köprü ucu toplamı %d ≠ %d" % (parca, kopru_ucu, 2 * (say - 1)))
    sina("bara tam yığını (köprüler dahil), kalın altta, ≤ 4, uç ↔ parça sırası", h, n)

    # 10. ara elemanlar ve KONTROL beklenen değerleri
    h = []
    n = 0
    beklenen = {}
    for c in K:
        for i, dm in enumerate(c["damarlar"]):
            et = "%s.%d" % (c["kimlik"], i + 1)
            if dm.get("ara_koruyucu"):
                beklenen.setdefault(et, []).append(dm["ara_koruyucu"])
            nt = dm.get("not") or ""
            if re.search(r"kΩ seri", nt):
                beklenen.setdefault(et, []).append("seri-direnc")
            if "1N5819" in nt:
                beklenen.setdefault(et, []).append("1N5819")
    for an in kab.get("anahtarlar", {}).values():
        gd = an.get("geri_tepme_diyodu")
        if gd and gd.get("kablo") in KB:
            c = KB[gd["kablo"]]
            for i, dm in enumerate(c["damarlar"]):
                if {dm["a"], dm["b"]} & {gd.get("katot_dugumu"), gd.get("anot_dugumu")}:
                    beklenen.setdefault("%s.%d" % (c["kimlik"], i + 1), []).append("geri-tepme")
    for k in model["kablolar"]:
        sure = {s["damar"]: s for s in k["kontrol"]["sureklilik"]}
        for d in k["damarlar"]:
            aes = d.get("ara_elemanlar")
            if not isinstance(aes, list):
                h.append("%s: ara_elemanlar yok" % d["etiket"])
                continue
            bek = beklenen.get(d["etiket"], [])
            if len(aes) < len(bek):
                h.append("%s: %d ara eleman bekleniyor, modelde %d" % (d["etiket"], len(bek), len(aes)))
            for kor in bek:
                if kor in kab["koruyucular"] and not any(ae.get("koruyucu") == kor for ae in aes):
                    h.append("%s: %s ara eleman listesinde yok" % (d["etiket"], kor))
            for ae in aes:
                n += 1
                if not (ae.get("kontrol") or {}).get("beklenen"):
                    h.append("%s %s: KONTROL beklenen değeri yok" % (d["etiket"], ae.get("deger")))
                if ae.get("sinif") not in SINIFLAR or (ae.get("kontrol") or {}).get("sinif") not in SINIFLAR:
                    h.append("%s %s: sınıf damgası yok" % (d["etiket"], ae.get("deger")))
                if ae.get("deger") and ae["deger"] not in (sure.get(d["etiket"]) or {}).get("beklenen", ""):
                    h.append("%s: süreklilik satırı %s değerini söylemiyor" % (d["etiket"], ae["deger"]))
            if d["etiket"] not in sure:
                h.append("%s: süreklilik satırı yok" % d["etiket"])
        for b in k["kontrol"]["bip_yok"]:
            if b.get("anahtar") != "kk:%s:bip:%s-%s" % (k["kimlik"], b["a"], b["b"]):
                h.append("%s bip anahtarı %s" % (k["kimlik"], b.get("anahtar")))
    if len([x for v in beklenen.values() for x in v]) > n:
        h.append("kayıttan beklenen %d ara elemandan modelde %d var" % (len([x for v in beklenen.values() for x in v]), n))
    sina("her ara elemanın KONTROL beklenen değeri ve sınıfı var", h, n)

    # 11. büyük ad: her uçta dolu; aynı kablo + parçada + ile − uçları ayrı adda
    h = []
    n = 0
    for k in model["kablolar"]:
        grup = {}
        for d in k["damarlar"]:
            for y in ("a", "b"):
                u = d["uclar"][y]
                n += 1
                ba = (u.get("buyuk_ad") or {})
                if not (ba.get("metin") or "").strip():
                    h.append("%s %s: büyük ad boş" % (d["etiket"], y))
                    continue
                if ba.get("sinif") not in SINIFLAR:
                    h.append("%s %s: büyük ad sınıfı yok" % (d["etiket"], y))
                kut = (u.get("ag") or {}).get("kutup")
                if kut in ("+", "−", "-"):
                    grup.setdefault((u["parca"], u["dugum"]), set()).add((kut.replace("-", "−"), ba["metin"]))
        ads = {}
        for (parca, dug), v in grup.items():
            for kut, metin in v:
                ads.setdefault((parca, metin), set()).add(kut)
        for (parca, metin), kutlar in ads.items():
            if len(kutlar) > 1:
                h.append("%s / %s: + ve − uç aynı büyük adı taşıyor (%s)" % (k["kimlik"], parca, metin))
    sina("kutuplu uçlarda büyük ad dolu ve + / − ayrı", h, n)

    # 12. kart-ek.json kimlikleri (dosya yoksa geçer)
    h = []
    n = 0
    if os.path.exists(KART_EK):
        try:
            ke = json.load(open(KART_EK, encoding="utf-8"))
        except Exception as e:
            ke = None
            h.append("kart-ek.json okunamadı: %s" % e)
        kb = (ke or {}).get("kablolar") if isinstance(ke, dict) else None
        if ke is not None and not isinstance(kb, dict):
            h.append("kart-ek.json: 'kablolar' sözlüğü yok")
            kb = {}
        for kid, v in (kb or {}).items():
            n += 1
            if kid not in KB:
                h.append("kart-ek.json: bilinmeyen kablo %s" % kid)
                continue
            ets = {"%s.%d" % (kid, i + 1) for i in range(len(KB[kid]["damarlar"]))}
            for et in ((v or {}).get("damarlar") or {}):
                if et not in ets:
                    h.append("kart-ek.json %s: bilinmeyen damar %s" % (kid, et))
            for yan in ((v or {}).get("uclar") or {}):
                if yan not in ("a", "b", "A", "B"):
                    h.append("kart-ek.json %s: bilinmeyen uç %s" % (kid, yan))
            mod = ((v or {}).get("kes") or {}).get("mod")
            if mod is not None and mod not in ("kes", "hazir-kesilmez", "motor-kesilmez", "ek"):
                h.append("kart-ek.json %s: kes.mod %s geçersiz" % (kid, mod))
            for alan in ("dur", "uyarilar"):
                for x in ((v or {}).get(alan) or []):
                    if isinstance(x, dict) and x.get("sinif") not in SINIFLAR:
                        h.append("kart-ek.json %s.%s: sınıf damgası yok" % (kid, alan))
            if (v or {}).get("kes") and MK[kid]["kes"]["metin"] != v["kes"].get("metin", MK[kid]["kes"]["metin"]):
                h.append("kart-ek.json %s: kes metni modele geçmemiş" % kid)
    sina("kart-ek.json kablo / damar / uç kimlikleri gerçek", h, n)

    # 13. görünen (sade) metinlerde kaynak kodu, dosya yolu, kişi adı yok
    h = []
    gor = []
    gorunenleri_topla(model, "", gor)
    # gerçek damar kimliği (ör. P03.1) plan kodu değildir: kablolar.json'daki etiketler muaf
    damar_et = {"%s.%d" % (kid, i + 1) for kid, c in KB.items() for i in range(len(c["damarlar"]))}
    for yol, metin in gor:
        for rx in YASAK_GORUNEN:
            m = next((x for x in rx.finditer(metin) if x.group(0) not in damar_et), None)
            if m:
                h.append("%s: '%s' (%s)" % (yol, m.group(0), metin[:80]))
                break
    if not gor:
        h.append("modelde hiç görünen alan yok")
    sina("görünen metinlerde dosya yolu, karar / iş kodu, kişi adı yok", h, len(gor))

    # 14. kesit istisnası ve 'ana anahtar kapalıyken canlı' (kablolar.json'dan yeniden)
    h = []
    ks = kab.get("kesit_kurali", {})
    ortam = ks.get("ortam", {})
    tablo = {t["awg"]: t["en_cok_koruma_a"] for t in ks.get("tablo", [])}
    asan = []
    for c in K:
        mk = MK[c["kimlik"]]
        if c.get("kesit_istisna"):
            if not mk.get("istisna") or mk["istisna"].get("ad") != c["kesit_istisna"]:
                h.append("%s: istisna alanı %s yok" % (c["kimlik"], c["kesit_istisna"]))
                continue
            bolge = mk["istisna"]["bolge"]
            sic = ortam.get("bolgeler", {}).get(bolge, {}).get("sicaklik_c")
            kat = next((x["k"] for x in ortam.get("katsayilar", []) if sic is not None and sic <= x["en_cok_c"]), None)
            awg = (c.get("kesit") or {}).get("awg")
            ak = kab["koruyucular"].get(c.get("koruma") or "", {}).get("akim_a")
            if awg in tablo and kat and ak is not None and ak > round(tablo[awg] * kat, 2):
                asan.append(c["kimlik"])
            if not mk["istisna"].get("sart"):
                h.append("%s: istisna şartı boş" % c["kimlik"])
        elif mk.get("istisna"):
            h.append("%s: kayıtta olmayan istisna" % c["kimlik"])
        zin = [x for z in c.get("besleme_zinciri", []) for x in (z if isinstance(z, list) else [z])]
        canli = bool(zin) and zin[0] == "aku-bms" and "ana-anahtar" not in zin
        if mk["ana_anahtar_kapaliyken_canli"]["deger"] != canli:
            h.append("%s: ana anahtar kapalıyken canlı %s ≠ %s" % (c["kimlik"], mk["ana_anahtar_kapaliyken_canli"]["deger"], canli))
    masan = [k["kimlik"] for k in model["kablolar"] if k.get("istisna") and k["istisna"].get("asiyor")]
    if sorted(asan) != sorted(masan):
        h.append("sınırı aşan istisnalı kablolar: model %s ≠ kayıt %s" % (masan, asan))
    sina("kayıtlı kesit istisnası (sınırı aşanlar) ve ana anahtar kapalıyken canlı", h, len(K))

    ikinci_tur_denetimleri(kab, model, MK, gor)
    ucuncu_tur_denetimleri(kab, model, MK, gor)


# ====================================================================== ikinci düzeltme turu (R1, R3, R4, R5, R7, R8)
_BIRIM = re.compile(r"(?<![\w,.])(\d+(?:[.,]\d+)?)\s?(kΩ|Ω|mA|µF|AWG|mm²|mm|V|A|W)(?![\wÇĞİÖŞÜçğıöşü])")
_PIN_BAGLAM = re.compile(r"USB-C|Type-C|VBUS|SBU|\bCC\d?\b")


def _belirtecler(metin, ham):
    """Teknik belirteçler (R3): GPIO, sayı + birim, F1–F6, USB-C pin adları, kanal no, saplama / pin / klemens no.
    ham=True: kayıt metni (PCA 'K3' → kanal 3 olarak sayılır)."""
    t = set()
    s = metin or ""
    for m in re.finditer(r"\bGPIO\s?(\d+)", s):
        t.add("GPIO" + m.group(1))
    for m in _BIRIM.finditer(s):
        t.add(m.group(1).replace(".", ",") + " " + m.group(2))
    for m in re.finditer(r"\bF([1-6])\b", s):
        t.add("F" + m.group(1))
    if _PIN_BAGLAM.search(s):
        for m in re.finditer(r"(?<![\w-])([AB](?:1[0-2]|[1-9]))(?![\w])", s):
            t.add(m.group(1))
    for m in re.finditer(r"\bkanal\s(\d+)(?:\s?[–-]\s?(\d+))?", s):
        t.update("kanal " + x for x in m.groups() if x)
    if ham and re.search(r"\bPCA", s):
        for m in re.finditer(r"\bK(\d{1,2})(?:\s?[–-]\s?K?(\d{1,2}))?\b", s):
            if re.match(r"(?:\s?/\s?K\d+)?\s?(?:röle|rölesi|kontağ|bobin|kanal değil)", s[m.end():]):
                continue                       # K1 / K2 röledir, kanal değil
            t.update("kanal " + x for x in m.groups() if x)
    for m in re.finditer(r"\b(\d+)\.\s(saplama|pin|klemens)\b|\b(saplama|pin|klemens)\s(\d+)\b", s):
        if m.group(1):
            t.add("%s %s" % (m.group(2), m.group(1)))
        else:
            t.add("%s %s" % (m.group(3), m.group(4)))
    return t


# görünür metin hijyeni: iç kod, alan adı, ham Markdown, iç içe parantez, kırık ek / noktalama
_HIJYEN = [(re.compile(k), ad) for k, ad in (
    (r"\([^()]*\(", "iç içe parantez"),
    (r"\*\*|`", "ham Markdown"),
    (r"(?<![\w.])T[1-8]a?\b(?!\s?(?:mm|V|A)\b)", "T kodu"),
    (r"\bÖ\d\b", "Ö kodu"),
    (r"\bO-\d", "O kodu"),
    (r"\b(?:s1_boy|kesit_not|uc_turu|kablo-kurali-notu|kopruler\.|yazilim_adi)\b|'konnektor'", "alan adı"),
    (r"\bPCA\s?K\d", "PCA K kanalı"),
    (r"(?<!röle )\((?:K[12]|F1)\)", "bölge kodu"),
    (r"(?<![\w.])S[12](?![\w.])", "S1 / S2 servo kısaltması"),
    (r"\b\d{1,2}\.(?:0?[1-9]|1[0-2])\.20\d\d\b", "tarih"),
    (r"\bkayıtta kayıtta\b|,\s*\.|\(\s*\)|\s,\s|,\s?ile\b|\bve:", "kırık bağlaç / noktalama"),
    (r"robotun kendi çerçeve", "'robotun kendi çerçevesi' (R1: kayda ters)"),
)]
# görünen alan dışında arayüzün doğrudan bastığı model alanları (ikinci tur)
_GORUNUR_ANAHTAR = ("boy_etiket", "arama_adi", "ad_gorunen", "grup_kisa", "rozet_metin")
_GORUNUR_METIN = ("fiziksel_yer", "sigorta_takma", "canli_ayrinti", "canli_kosul", "tur_satiri", "uc_dur", "karar_bekliyor",
                  "baglama_kurali", "sonlandirma_uc")


def _gorunur_topla(o, yol, out):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in _GORUNUR_ANAHTAR and isinstance(v, str):
                out.append(("%s.%s" % (yol, k), v))
            elif k in _GORUNUR_METIN and isinstance(v, dict) and isinstance(v.get("metin"), str):
                out.append(("%s.%s.metin" % (yol, k), v["metin"]))
            elif k == "tarifler" and isinstance(v, list):
                out += [("%s.tarifler[%d]" % (yol, i), x["metin"]) for i, x in enumerate(v) if isinstance(x.get("metin"), str)]
            elif k == "genel" and isinstance(v, list) and yol.endswith(".sonlandirma"):
                out += [("%s.genel[%d]" % (yol, i), x) for i, x in enumerate(v) if isinstance(x, str)]
            if k not in ("gorunen", "kaynak", "kaynaklar", "gorunen_kaynak", "ham"):
                _gorunur_topla(v, yol + "." + k, out)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            _gorunur_topla(v, "%s[%d]" % (yol, i), out)


def _ham_gorunen_ciftleri(o, yol, out):
    """Her 'gorunen' alanı için (yol, ham metin, görünen metin) çiftleri."""
    if isinstance(o, dict):
        g = o.get("gorunen")
        if isinstance(g, dict):
            for a, v in g.items():
                ham = o.get(a)
                if isinstance(v, str) and isinstance(ham, str):
                    out.append(("%s.%s" % (yol, a), ham, v))
                elif isinstance(v, list) and isinstance(ham, list):
                    out += [("%s.%s[%d]" % (yol, a, i), x, y) for i, (x, y) in enumerate(zip(ham, v))
                            if isinstance(x, str) and isinstance(y, str)]
        for k, v in o.items():
            if k != "gorunen":
                _ham_gorunen_ciftleri(v, yol + "." + k, out)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            _ham_gorunen_ciftleri(v, "%s[%d]" % (yol, i), out)


def ikinci_tur_denetimleri(kab, model, MK, gor):
    KB = {c["kimlik"]: c for c in kab["kablolar"]}
    MP = {p["ad"]: p for p in model["parcalar"]}
    sag_sol = re.compile(r"(?<![\wçğıöşü])(sağ|sol)(?![\wçğıöşü])")

    # 15. R3a: ham → görünen arasında teknik belirteç kaybolmuyor (pin, klemens, saplama, GPIO, kanal, sigorta, V, A, Ω, mm, AWG)
    h = []
    cift = []
    _ham_gorunen_ciftleri(model, "", cift)
    for yol, ham, gm in cift:
        if ".kaynak" in yol or "gorunen_kaynak" in yol:
            continue
        if re.search(r"\.tahta\.bolgeler\[\d+\]\.ad$", yol):   # bölge adındaki "(F1)" bölge kodudur, sigorta değil; görünür metinde yasak (hijyen: bölge kodu)
            ham = re.sub(r"\s?\((?:K[12]|F1)\)$", "", ham)
        kayip = _belirtecler(ham, True) - _belirtecler(gm, False)
        if kayip:
            h.append("%s: kayıp %s ('%s' → '%s')" % (yol, sorted(kayip), ham[:70], gm[:70]))
    sina("R3 sade süzgeç teknik belirteç kaybetmiyor (pin / klemens / saplama / GPIO / kanal / sigorta / birim)", h, len(cift))

    # 16. R3b: görünür metin hijyeni
    h = []
    gorunur = list(gor)
    _gorunur_topla(model, "", gorunur)
    for yol, metin in gorunur:
        if re.search(r"\.(?:yazilim_adi|kaynak|ham|gorunen_kaynak)\b", yol):
            continue
        for rx, ad in _HIJYEN:
            m = rx.search(metin)
            if m:
                h.append("%s: %s '%s' (%s)" % (yol, ad, m.group(0), metin[:90]))
                break
        for m in re.finditer(r"\başama (\d+)'(da|de|ta|te)\b", metin):
            n, e = m.group(1), m.group(2)
            son = n[-2:] if n.endswith("0") else n[-1]
            bek = {"10": "da", "20": "de", "30": "da", "1": "de", "2": "de", "3": "te", "4": "te", "5": "te", "6": "da",
                   "7": "de", "8": "de", "9": "da"}.get(son)
            if bek and e != bek:
                h.append("%s: ek hatası 'aşama %s'%s' (doğrusu '%s)" % (yol, n, e, bek))
    sina("R3 görünür metinde iç kod, alan adı, ham Markdown, iç içe parantez, kırık ek yok", h, len(gorunur))

    # 17. R4: hazırlık listesindeki her pabuç / kesim satırı kartın uç bloğuyla (taraf, parça, uç türü) tutuyor
    h = []
    n = 0
    UC = {}
    for k in model["kablolar"]:
        for d in k["damarlar"]:
            for y in ("a", "b"):
                u = d["uclar"][y]
                UC[(d["etiket"], u["taraf"])] = u
    hz = model["hazirlik"]
    for it in (hz.get("uc_malzemesi") or {}).get("pabuc") or []:
        ayr = it.get("uclar_ayrinti")
        if ayr is None:
            h.append("pabuç %s: uclar_ayrinti yok" % it.get("renk"))
            continue
        for r in ayr:
            n += 1
            u = UC.get((r["damar"], r["taraf"]))
            if not u:
                h.append("%s %s: kartta böyle uç yok" % (r["damar"], r["taraf"]))
                continue
            if u["parca"] != r["parca"] or u["uc_turu"]["anahtar"] != r["uc_turu"]:
                h.append("%s %s: liste %s / %s ≠ kart %s / %s" % (r["damar"], r["taraf"], r["parca"], r["uc_turu"],
                                                               u["parca"], u["uc_turu"]["anahtar"]))
            if not (u.get("sonlandirma") or {}).get("pabuc"):
                h.append("%s %s: listede pabuçlu, kartta pabuç yok" % (r["damar"], r["taraf"]))
            if not r["metin"].startswith("%s · %s" % (r["damar"], r["parca"])):
                h.append("%s: satır 'damar · parça nokta' biçiminde değil: %s" % (r["damar"], r["metin"]))
            if not re.search(r"\b%s\b" % re.escape(r["metin"].split(" · ")[0]), " ".join(it.get("uclar") or [])):
                h.append("%s: uclar listesinde yok" % r["damar"])
    for g in hz.get("kesim_listesi") or []:
        for rr in g.get("renkler") or []:
            for s in rr.get("satirlar") or []:
                if s.get("taraf") and s.get("parca"):
                    n += 1
                    u = UC.get((s["damar"], s["taraf"]))
                    if not u or u["parca"] != s["parca"]:
                        h.append("kesim %s %s: parça %s kartla tutmuyor" % (s["damar"], s["taraf"], s["parca"]))
    if not n:
        h.append("hazırlıkta sınanacak satır yok")
    sina("R4 hazırlık listesi satırları kartın ucuyla (taraf, parça, uç türü) tutuyor", h, n)

    # 18. R1: sağ / sol fiziksel yer, yazılım adı gizli, 'robotun kendi çerçevesi' yok
    h = []
    n = 0
    tum_metin = json.dumps(model, ensure_ascii=False) + open(HTML, encoding="utf-8").read()
    if re.search(r"robotun kendi çerçeve", tum_metin):
        h.append("'robotun kendi çerçevesi' ifadesi modelde / sayfada geçiyor")
    for p in model["parcalar"]:
        if sag_sol.search(p["ad"]):
            n += 1
            f = p.get("fiziksel_yer") or {}
            yan = sag_sol.search(p["ad"]).group(1)
            if not (f.get("metin") or "").startswith("önden bakınca"):
                h.append("%s: fiziksel yer yok" % p["ad"])
            elif ("sağ" if yan == "sağ" else "sol") not in f["metin"]:
                h.append("%s: fiziksel yer yanı tutmuyor (%s)" % (p["ad"], f["metin"]))
    for k in model["kablolar"]:
        sag = [d["uclar"][y] for d in k["damarlar"] for y in ("a", "b") if sag_sol.search(d["uclar"][y]["parca"])]
        ad_sag = re.search(r"(?<![\wçğıöşü])(sağ|sol)(?![\wçğıöşü])(?! (?:kanal|giriş))", k["ad"])
        if sag or ad_sag:
            n += 1
            if sag and not k.get("fiziksel_yer"):
                h.append("%s: kablo fiziksel_yer boş" % k["kimlik"])
            if not (k.get("baglama_kurali") or {}).get("metin"):
                h.append("%s: bağlama kuralı yok" % k["kimlik"])
        for u in sag:
            if not (u.get("fiziksel_yer") or {}).get("metin"):
                h.append("%s %s: uçta fiziksel yer yok" % (k["kimlik"], u["parca"]))
        for d in k["damarlar"]:
            for ya in [d.get("yazilim_adi")] + [d["uclar"][y].get("yazilim_adi") for y in ("a", "b")]:
                if ya and ya.get("metin") and ya.get("goster") is not False:
                    h.append("%s: yazılım adı kablocu görünümünde (goster ≠ false)" % d["etiket"])
    if not (model.get("sag_sol") or {}).get("tanim", "").startswith("Bu rehberde sağ / sol, robota ÖNDEN"):
        h.append("model.sag_sol.tanim yok ya da farklı")
    sina("R1 sağ / sol: fiziksel yer her sağ / sol parçada, yazılım adı gizli, 'robotun kendi çerçevesi' yok", h, n)

    # 19. R5: karar bekleyen damar bayrağı, doğru uç, ara eleman yeri boş, arama adı
    h = []
    n = 0
    ke = json.load(open(KART_EK, encoding="utf-8")).get("kablolar", {})
    bekleyen = {et for kid, v in ke.items() for et, dv in ((v or {}).get("damarlar") or {}).items()
                if isinstance(dv, dict) and dv.get("karar_bekliyor")}
    for k in model["kablolar"]:
        kb = []
        for d in k["damarlar"]:
            n += 1
            kbd = d.get("karar_bekliyor")
            if (d["etiket"] in bekleyen) != bool(kbd and kbd.get("deger")):
                h.append("%s: karar_bekliyor bayrağı kart-ek ile tutmuyor" % d["etiket"])
                continue
            if not kbd:
                if any(d["uclar"][y].get("karar_bekliyor") for y in ("a", "b")):
                    h.append("%s: kararsız damarda uç bayrağı" % d["etiket"])
                continue
            kb.append(d["etiket"])
            for y in ("a", "b"):
                u = d["uclar"][y]
                bek = kbd["uc"] is None or u["taraf"] == kbd["uc"]
                if u.get("karar_bekliyor") != bek:
                    h.append("%s %s: uç bayrağı %s ≠ %s" % (d["etiket"], u["taraf"], u.get("karar_bekliyor"), bek))
                if not bek and (u.get("kart_ek") or {}).get("karar_bekliyor"):
                    h.append("%s %s: karar öbür uçta, bu uçta karar metni var" % (d["etiket"], u["taraf"]))
            for ae in d["ara_elemanlar"]:
                if ae.get("karar_bekliyor") and (ae.get("yer") or (ae.get("gorunen") or {}).get("yer")):
                    h.append("%s: karar bekleyen ara elemanın 'nerede' alanı dolu" % d["etiket"])
        if (k.get("karar_bekliyor") or {}).get("damarlar", []) != kb:
            h.append("%s: kablo karar_bekliyor listesi %s ≠ %s" % (k["kimlik"], (k.get("karar_bekliyor") or {}).get("damarlar"), kb))
    u05 = next(d for d in MK["U05"]["damarlar"] if d["etiket"] == "U05.1")
    if (u05.get("karar_bekliyor") or {}).get("uc") != "B":
        h.append("U05.1: karar B ucunda (ekran ucu) olmalı")
    adlar = [ae.get("arama_adi") for k in model["kablolar"] for d in k["damarlar"] for ae in d["ara_elemanlar"]]
    if not all(adlar):
        h.append("arama_adi eksik ara eleman var")
    d58 = [a for a in adlar if a and "1N5819" in a]
    if len(set(d58)) != len(d58) or not any("karar bekliyor" in a for a in d58):
        h.append("iki 1N5819 arama adında ayırt edilmiyor: %s" % d58)
    sina("R5 karar bekleyen damar: bayrak, doğru uç (U05 → B), ara eleman yeri boş, arama adı", h, n)

    # 20. R7: tarif sayıları, yanlış uca bölünmüş kayıt sonlandırması, ped türü, hazır kablo KONTROL'ü, sigorta çıkışı DUR
    h = []
    n = 0
    for k in model["kablolar"]:
        uclar = {"%s %s" % (d["etiket"], d["uclar"][y]["taraf"]): d["uclar"][y] for d in k["damarlar"] for y in ("a", "b")}
        for t in k.get("tarifler") or []:
            n += 1
            if t["uc_sayisi"] != len(t["uclar"]) or len(set(t["uclar"])) != len(t["uclar"]):
                h.append("%s Tarif %s: sayı %s ≠ liste %d" % (k["kimlik"], t["no"], t["uc_sayisi"], len(t["uclar"])))
            for x in t["uclar"]:
                u = uclar.get(x)
                if not u or (u.get("tarif_no") or {}).get(t["tur"]) != t["no"]:
                    h.append("%s Tarif %s: %s ucunda tarif_no tutmuyor" % (k["kimlik"], t["no"], x))
            ref = sum(1 for u in uclar.values() if (u.get("tarif_no") or {}).get(t["tur"]) == t["no"])
            if ref != t["uc_sayisi"]:
                h.append("%s Tarif %s: %d uç bu tarife bağlı, başlık %d diyor" % (k["kimlik"], t["no"], ref, t["uc_sayisi"]))
    # veri raporundaki 11 uç: kayıt sonlandırması o uca ait değildi
    yanlis = {("M0%d.%d" % (i, j), "B"): r"klemens" for i in range(1, 5) for j in (1, 2)}
    yanlis.update({("K03.1", "A"): r"test kart", ("K03.2", "A"): r"test kart", ("A02.1", "A"): r"düğüm kartı|röle soketi"})
    for (et, ta), rx in yanlis.items():
        n += 1
        u = UC.get((et, ta))
        m = " ".join((u.get("sonlandirma_uc") or {}).get("ham") or []) if u else ""
        if u is None or re.search(rx, m, re.I):
            h.append("%s %s: yanlış uca bölünmüş kayıt metni: %s" % (et, ta, m[:80]))
    # 350 uçta yeniden tarama: bir uca düşen kayıt bölümü yalnız ÖBÜR uçtaki parçanın adını anıyorsa yanlış uçtadır
    def koku(s):
        return {w[:4].lower() for w in re.findall(r"[A-Za-zÇĞİÖŞÜçğıöşü][\wçğıöşü\-]{3,}", parantez_disi(s))}

    def parantez_disi(s):
        return re.sub(r"\([^)]*\)", "", s or "")
    for k in model["kablolar"]:
        for d in k["damarlar"]:
            for y, o in (("a", "b"), ("b", "a")):
                u, ob = d["uclar"][y], d["uclar"][o]
                if u["parca"] == ob["parca"]:
                    continue
                kb_, ko_ = koku(u["parca"]), koku(ob["parca"])
                obur_ham = (ob.get("sonlandirma_uc") or {}).get("ham") or []
                for b in (u.get("sonlandirma_uc") or {}).get("ham") or []:
                    n += 1
                    if b in obur_ham:          # iki uca birden yazılmış bölüm (bütün uçlar aynı tür): yanlış uç değil
                        continue
                    bk = koku(b)
                    if (bk & (ko_ - kb_)) and not (bk & (kb_ - ko_)) and not re.search(r"\biki uç|öbür uç|kendi fiş|iki kart", b):
                        h.append("%s %s (%s): bölüm öbür ucun parçasını anıyor: %s" % (d["etiket"], u["taraf"], u["parca"], b[:70]))
    for et in ("G20.1", "G20.2", "G21.1", "G21.2", "K02.1", "K02.2", "K04.1", "K04.2"):
        n += 1
        d = next(x for k in model["kablolar"] for x in k["damarlar"] if x["etiket"] == et)
        if not any((d["uclar"][y].get("tur_satiri") or {}).get("metin", "").startswith("lehim pedi") for y in ("a", "b")):
            h.append("%s: ped ucunda tür satırı yok" % et)
    for k in model["kablolar"]:
        if (k.get("malzeme") or {}).get("anahtar") != "hazir":
            continue
        for s in (k.get("kontrol") or {}).get("sureklilik") or []:
            d = next(x for x in k["damarlar"] if x["etiket"] == s["damar"])
            hazir = not d["ara_elemanlar"] and all((d["uclar"][y].get("uc_isi") or {}).get("tur") == "hazir-fis" for y in ("a", "b"))
            n += 1
            if hazir and not s["beklenen"].startswith("gözle"):
                h.append("%s: hazır kabloda KONTROL bip diyor" % s["damar"])
    for k in model["kablolar"]:
        for d in k["damarlar"]:
            for y in ("a", "b"):
                u = d["uclar"][y]
                if u["parca"] == "Sigorta kutusu" and u["nokta"] and "giriş" not in u["nokta"]:
                    n += 1
                    if not (u.get("uc_dur") or {}).get("metin") or not (u["uc_dur"].get("tablo")):
                        h.append("%s %s: sigorta çıkışında DUR / karar tablosu yok" % (d["etiket"], u["taraf"]))
    sina("R7 tarif sayıları, sonlandırma doğru uçta (350 uç), ped türü, hazır kablo göz kontrolü, sigorta çıkışı DUR", h, n)

    # 21. R8: sigorta takma zamanı, nötr rozet, G06 canlı ayrıntısı, 1N5819 aralığı, 1N4007 'ters OL' yok
    h = []
    n = 0
    sigortali = {k["kimlik"] for k in model["kablolar"] if (k.get("koruma") or {}).get("kimlik") in
                 ("ana-sigorta", "F1", "F3", "F4", "F5", "F6", "hat-cevre", "hat-A", "hat-B", "hat-C", "hat-G22", "hat-sarj")}
    for k in model["kablolar"]:
        n += 1
        if k["kimlik"] in sigortali and not (k.get("sigorta_takma") or {}).get("metin"):
            h.append("%s: sigortanın ne zaman takılacağı yok" % k["kimlik"])
        ac = k.get("acil_stopta_enerjili") or {}
        if ac.get("deger") is False and ac.get("rozet_sinif") != "notr":
            h.append("%s: 'acil stopta kesilir' rozeti nötr değil" % k["kimlik"])
    if "G06" in MK and not (MK["G06"].get("canli_ayrinti") or {}).get("metin"):
        h.append("G06: canlı ayrıntısı yok")
    st = (model["hazirlik"].get("sigorta_takma_tablosu") or {}).get("satirlar") or []
    if not st or not (MP.get("Sigorta kutusu") or {}).get("sigorta_takma_tablosu"):
        h.append("sigorta → aşama tablosu hazırlıkta / sigorta kutusu sayfasında yok")
    for k in model["kablolar"]:
        for d in k["damarlar"]:
            for ae in d["ara_elemanlar"]:
                kon = (ae.get("kontrol") or {}).get("beklenen") or ""
                if ae["deger"] == "1N5819":
                    n += 1
                    if "0,15–0,45 V" not in kon:
                        h.append("%s: 1N5819 aralığı ≈ 0,15–0,45 V değil" % d["etiket"])
                if ae["deger"] == "1N4007":
                    n += 1
                    if re.search(r"ters yönde OL", kon) and "lehimlemeden ÖNCE" not in kon:
                        h.append("%s: 1N4007 soketteyken 'ters yönde OL' diyor" % d["etiket"])
    sira = json.load(open(SIRA, encoding="utf-8"))
    for k2 in sira["asamalar"]:
        for o in (k2.get("kapi") or {}).get("olcumler") or []:
            if "1N5819" in json.dumps(o, ensure_ascii=False) and "0,15–0,45 V" not in (o.get("beklenen") or ""):
                h.append("kapı %s: 1N5819 aralığı farklı" % k2["no"])
    sina("R8 sigorta takma zamanı, nötr acil stop rozeti, G06 canlı ayrıntısı, diyot ölçümleri", h, n)


# ====================================================================== üçüncü düzeltme turu (U1, U9–U12)
KAYNAK_DIZIN = os.path.join(KOK, "kaynak")
# kaynak / ham anahtarları görünür metin değildir
_KAYNAK_ANAHTAR = re.compile(r"^(?:kaynak|kaynaklar|gorunen_kaynak|ham|dayanak|yazilim_adi|pca_ad|zincir_ham|.*_ham|.*_kaynak|kaynak_.*)$")
_XT60_AYIR = re.compile(r"XT60'(?:tan|ı)\s+ayır(?!mak)")
_ACIK_KAPALI = re.compile(r"kapalıyken|KAPALIYKEN|açıkken|AÇIKKEN|AÇIK kalmalı")
_ANAHTAR_BAGLAM = re.compile(r"anahtar|röle|\bK[12]\b|\bhub\b|kontak|şalter|bobin", re.I)
_KAPAK_KUTU = re.compile(r"(?:kapa[kğ]\w*|kutu|kutusu|kapağı)\s*$", re.I)
_YAZILIM = re.compile(r"\b(?:sag|sol|kafa|sonar)_[a-z]")
_PCA_K = re.compile(r"PCA\S*\s*·?\s*(?:kanal\s)?K\d")
_S12 = re.compile(r"(?<![\w.\-])S[12](?![\w.\-])")


def _tum_metin(o, yol, out):
    """Modeldeki bütün metinler (görünür olabilecekler): kaynak / ham alanları dışarıda; 'gorunen' karşılığı olan ham alan yerine görüneni."""
    if isinstance(o, dict):
        g = o.get("gorunen") if isinstance(o.get("gorunen"), dict) else {}
        for k, v in o.items():
            if _KAYNAK_ANAHTAR.match(k):
                continue
            if k == "gorunen":
                for a, x in v.items() if isinstance(v, dict) else []:
                    for i, y in enumerate(x if isinstance(x, list) else [x]):
                        if isinstance(y, str):
                            out.append(("%s.gorunen.%s" % (yol, a), y))
                continue
            if k in g:
                continue
            if isinstance(v, str):
                out.append(("%s.%s" % (yol, k), v))
            else:
                _tum_metin(v, "%s.%s" % (yol, k), out)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            if isinstance(v, str):
                out.append(("%s[%d]" % (yol, i), v))
            else:
                _tum_metin(v, "%s[%d]" % (yol, i), out)


def _kaynak_satiri(parca):
    """Metin parçasının kaynak dosyasındaki yeri: 'dosya:satır' (bulunamazsa 'üretici')."""
    for ad in sorted(os.listdir(KAYNAK_DIZIN)):
        if not ad.endswith(".json"):
            continue
        with open(os.path.join(KAYNAK_DIZIN, ad), encoding="utf-8") as fh:
            for i, satir in enumerate(fh, 1):
                if parca in satir:
                    return "kaynak/%s:%d" % (ad, i)
    return "üretici (uret.py) ya da kablolar.json"


_XT60_AYIR_GENIS = re.compile(r"XT60(?:'|’|\\'|&#39;|&#x27;|\\u2019)(?:tan|ı)\s+ayır(?!mak)")
_G01_ISTISNA = re.compile(r"G01\b[^.;]{0,120}?(?:canlı|kesilmez|kesmez|kesmiyor)|(?:canlı|kesilmez|kesmez)[^.;]{0,80}?G01\b")
SABLON_DIZIN = os.path.join(KOK, "sablon")


def _tum_dizgeler(o, yol, out):
    if isinstance(o, dict):
        for k, v in o.items():
            _tum_dizgeler(v, "%s.%s" % (yol, k), out)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            _tum_dizgeler(v, "%s[%d]" % (yol, i), out)
    elif isinstance(o, str):
        out.append((yol, o))


def _xt60_tarama():
    """'XT60'tan ayır' geçen metin parçaları: (yer, metin). G01 dışındaki tek bir kabloya ait parçalar muaftır
    (model kablolar[] ve kart-ek kablolar{} altında kimliği G01 olmayan kablo)."""
    out = []
    for ad in sorted(os.listdir(SABLON_DIZIN)):
        if ad.endswith(".js"):
            with open(os.path.join(SABLON_DIZIN, ad), encoding="utf-8") as fh:
                for i, satir in enumerate(fh, 1):
                    if _XT60_AYIR_GENIS.search(satir):
                        out.append(("sablon/%s:%d" % (ad, i), satir))
    for ad in sorted(os.listdir(KAYNAK_DIZIN)):
        if not ad.endswith(".json"):
            continue
        veri = json.load(open(os.path.join(KAYNAK_DIZIN, ad), encoding="utf-8"))
        ds = []
        if isinstance(veri, dict) and isinstance(veri.get("kablolar"), dict):
            for kid, v in veri["kablolar"].items():
                if kid == "G01":
                    _tum_dizgeler(v, "kaynak/%s.kablolar.G01" % ad, ds)
            _tum_dizgeler({k: v for k, v in veri.items() if k != "kablolar"}, "kaynak/" + ad, ds)
        else:
            _tum_dizgeler(veri, "kaynak/" + ad, ds)
        out += [(y, m) for y, m in ds if _XT60_AYIR_GENIS.search(m)]
    html = open(HTML, encoding="utf-8").read()
    mm = re.search(r'<script id="lale-model" type="application/json">(.*?)</script>', html, re.S)
    if mm:
        gom = json.loads(mm.group(1))
        ds = []
        for i, k in enumerate(gom.get("kablolar") or []):
            if k.get("kimlik") == "G01":
                _tum_dizgeler(k, "index.html model.kablolar.G01", ds)
        _tum_dizgeler({k: v for k, v in gom.items() if k != "kablolar"}, "index.html model", ds)
        out += [(y, m) for y, m in ds if _XT60_AYIR_GENIS.search(m)]
        kalan = html[:mm.start()] + html[mm.end():]
    else:
        kalan = html
    for i, satir in enumerate(kalan.split("\n"), 1):
        if _XT60_AYIR_GENIS.search(satir):
            out.append(("index.html (betik / sayfa) satır %d" % i, satir))
    return out


def ucuncu_tur_denetimleri(kab, model, MK, gor):
    tum = []
    _tum_metin(model, "", tum)
    UC = {(d["etiket"], d["uclar"][y]["taraf"]): d["uclar"][y] for k in model["kablolar"] for d in k["damarlar"] for y in ("a", "b")}

    # 22. U1: G01 (akü ↔ XT60 akü tarafı) enerji kesme tarifi "XT60'ı ayır" değil; öbür canlı kablolarda "XT60'tan ayır" doğru
    h = []
    g01 = []
    _tum_metin(MK["G01"], "G01", g01)
    try:
        ke = json.load(open(os.path.join(KAYNAK_DIZIN, "kart-ek.json"), encoding="utf-8")).get("kablolar", {}).get("G01") or {}
    except Exception:
        ke = {}
    _tum_metin(ke, "kart-ek.G01", g01)
    for yol, m in g01:
        x = _XT60_AYIR.search(m)
        if x:
            h.append("%s: G01 için enerji kesme tarifi '%s' (%s)" % (yol, x.group(0), m[:90]))
    aa = MK["G01"]["ana_anahtar_kapaliyken_canli"]
    if not aa.get("aku_tarafi") or "− pabucunu" not in (aa.get("neden") or "") or "kesmez" not in (aa.get("neden") or ""):
        h.append("G01: canlı nedeni pabuç sökme tarifini ve 'kesmez' uyarısını söylemiyor")
    if aa.get("neden_sinif") != "oneri":
        h.append("G01: canlı nedeni 'oneri' damgalı değil (kayıtta sökme sırası yok)")
    for kid in ("G02", "G03", "G05", "G06"):
        a2 = MK[kid]["ana_anahtar_kapaliyken_canli"]
        if not a2.get("deger") or a2.get("aku_tarafi") or not _XT60_AYIR.search(a2.get("neden") or ""):
            h.append("%s: canlı kablo, ama 'aküyü XT60'tan ayır' tarifi yok ya da akü tarafı sayıldı" % kid)
    # Genişletilmiş tarama (kapanış turu): şablon betikleri, kaynak dosyaları ve üretilmiş index.html (gömülü model
    # ve betik). G01'i kapsayan her bağlamda (genel kural, süzgeç notu, Başla, sözlük, kapı, aşama) "XT60'tan ayır"
    # tarifi aynı metin parçasında G01 istisnasını taşır. Yalnız G01 dışındaki tek bir kabloya ait metin muaftır.
    n_genis = 0
    for yol, m in _xt60_tarama():
        n_genis += 1
        if not _G01_ISTISNA.search(m):
            x = _XT60_AYIR_GENIS.search(m)
            h.append("%s: '%s' tarifi G01 istisnası olmadan (%s)" % (yol, x.group(0), m[max(0, x.start() - 50):x.end() + 40]))
    sina("U1 G01 canlı: XT60'ı ayırmak kesmez, pabuç sökme tarifi (öneri); G02 / G03 / G05 / G06 XT60'tan ayır; "
         "şablon, kaynak ve index.html'de 'XT60'tan ayır' G01 istisnasıyla", h, len(g01) + 5 + n_genis)

    # 23. U9: ana anahtar / röle / hub bağlamında 'kapalıyken / açıkken / AÇIK kalmalı' yok (kapak / kutu açıkken serbest)
    h = []
    for yol, m in tum:
        for x in _ACIK_KAPALI.finditer(m):
            once = m[max(0, x.start() - 60):x.start()]
            if _KAPAK_KUTU.search(once):
                continue
            if not _ANAHTAR_BAGLAM.search(once + m[x.end():x.end() + 25]):
                continue
            a = max(0, x.start() - 30)
            h.append("%s: '%s' (%s) ← %s" % (yol, x.group(0), m[a:x.end() + 30].replace("\n", " "),
                                              _kaynak_satiri(m[max(0, x.start() - 25):x.end()])))
    sina("U9 görünür metinde anahtar / röle / hub için 'kapalıyken / açıkken / AÇIK kalmalı' yok (ON / OFF, çekili)", h, len(tum))

    # 24. U10: ara parça rengi kendi tanımından, ayrı kutu anahtarı; etiketlerde yazılım adı, PCA 'K<n>', S1 / S2 yok; hijyen
    h = []
    n = 0
    hz = model["hazirlik"]
    anahtarlar = Counter()
    for g in hz.get("kesim_listesi") or []:
        for r in g.get("renkler") or []:
            for s in r.get("satirlar") or []:
                n += 1
                anahtarlar[s.get("kesildi_anahtari")] += 1
                if not s.get("kesildi_anahtari"):
                    h.append("kesim %s: kesildi_anahtari yok" % (s.get("damar") or s.get("kablo")))
                if (s.get("kesildi_anahtari") or "").endswith(":ara"):
                    u = UC.get((s["damar"], s["taraf"]))
                    ne = ((u or {}).get("kuyruk") or {}).get("ne_ham") or ((u or {}).get("kuyruk") or {}).get("ne") or ""
                    m = re.search(r"\d+\s*AWG\s+(\w+)\s+ara\s+parça", ne)
                    if not m or m.group(1) != r["renk"]:
                        h.append("kesim %s ara parça: renk %s ≠ kayıt '%s'" % (s["damar"], r["renk"], m.group(1) if m else "?"))
    for an, c in anahtarlar.items():
        if an and c > 1 and not re.match(r"^kesildi:[A-Z]{1,2}\d{2}$", an):   # aynı kablonun tek parça satırı (servo uzatması) hariç
            h.append("kesim kutu anahtarı iki satırda: %s" % an)
    etiket = []
    for k in model["kablolar"]:
        for t in ("A", "B"):
            etiket.append(("%s.etiket.%s" % (k["kimlik"], t), (k.get("etiket") or {}).get(t) or ""))
        for d in k["damarlar"]:
            etiket.append(("%s.etiket_metni" % d["etiket"], (d.get("etiket_metni") or {}).get("metin") or ""))
    for i, x in enumerate(hz.get("etiket_foyu") or []):
        etiket.append(("etiket_foyu[%d].metin" % i, x.get("metin") or ""))
        etiket += [("etiket_foyu[%d].parca" % i, p) for p in (x.get("parcalar") or []) + [x.get("parca") or "", x.get("nokta") or ""]]
    for yol, m in etiket:
        n += 1
        for rx, ad in ((_YAZILIM, "yazılım adı"), (_PCA_K, "PCA 'K<n>'"), (_S12, "S1 / S2")):
            x = rx.search(m)
            if x:
                h.append("%s: %s '%s' (%s)" % (yol, ad, x.group(0), m[:80]))
    for d in (dd for k in model["kablolar"] for dd in k["damarlar"]):
        m = (d.get("etiket_metni") or {}).get("metin") or ""
        if d.get("pca_kanal") is not None and d["etiket"][0] in "PQ" and "kanal %s" % d["pca_kanal"] not in m:
            h.append("%s: etiket kanal numarasını söylemiyor (%s)" % (d["etiket"], m))
    gorunur = []
    for p in model["parcalar"]:
        gorunur += [("parca.ad_gorunen", p.get("ad_gorunen") or ""), ("parca.rota", p.get("rota") or "")]
    gorunur += [("teslimde.parca_gorunen", t.get("parca_gorunen") or "") for t in hz.get("teslimde") or []]
    gorunur.append(("olcum_kurali", (hz.get("olcum_kurali") or {}).get("gorunen", {}).get("metin") or ""))
    for k in model["kablolar"]:
        _tum_metin(k.get("kart_ek") or {}, "%s.kart_ek" % k["kimlik"], gorunur)
        for d in k["damarlar"]:
            _tum_metin(d.get("kart_ek") or {}, "%s.kart_ek" % d["etiket"], gorunur)
    for yol, m in gorunur:
        n += 1
        x = _S12.search(m)
        if x:
            h.append("%s: S1 / S2 '%s' (%s)" % (yol, x.group(0), m[:80]))
    um = hz.get("uc_malzemesi") or {}
    hij = [("uc_turu_sayimi", t.get("ad") or "") for t in um.get("uc_turu_sayimi") or []]
    hij += [("klemens_508.yerler", y.get("not") or "") for y in (um.get("klemens_508") or {}).get("yerler") or []]
    hij += [("pabuc_hesap", um.get("pabuc_hesap") or ""), ("makaron.hesap", (hz.get("makaron") or {}).get("hesap") or "")]
    hij += list(gor)
    for p in model["parcalar"]:
        c = (p.get("konum") or {}).get("cumle") or ""
        n += 1
        x = re.search(r"modelde yok|\((?:[FK]\d)\)", c)
        if x:
            h.append("%s konum cümlesi: '%s' (%s)" % (p["ad"], x.group(0), c[:80]))
    _gorunur_topla(model, "", hij)
    for yol, m in hij:
        n += 1
        for rx, ad in ((r"\(O-\d+ revize\)", "revize kodu"), (r"\bÖ4\b", "Ö4 kodu"), (r"karar: proje sorumlusu", "karar sahibi kalıntısı"),
                       (r"GND\.yerlesim|koruyucular\[\]|renk_kurali|malzeme_payi|lehim_makaronu_uc|sonlandirma ve", "alan adı")):
            x = re.search(rx, m)
            if x:
                h.append("%s: %s '%s' (%s)" % (yol, ad, x.group(0), m[:80]))
    soz = " ".join(((x.get("gorunen") or {}).get("tanim") or "") for x in model.get("sozluk") or [])
    for kod in ("Y1–Y5", "A1–A4"):
        n += 1
        if kod not in soz:
            h.append("sözlük: '%s' süzgeçte düştü" % kod)
    for pb in um.get("pabuc") or []:
        for x in pb.get("uclar_ayrinti") or []:
            u = UC.get((x["damar"], x["taraf"])) or {}
            il = ((u.get("sonlandirma") or {}).get("pabuc") or {}).get("iletken") or {}
            n += 1
            if (il.get("kablo_teline") is False) != bool(x.get("iletken_notu")):
                h.append("%s: pabuç iletken notu kart alanıyla tutmuyor (%s / %s)" % (x["damar"], il.get("tur"), x.get("iletken_notu")))
    for a in model["asamalar"]:
        for alan in ("tamamlanacak_sayim", "bosta_sayim"):
            s = a.get(alan) or {}
            n += 1
            if not isinstance(s.get("grup"), int) or not isinstance(s.get("damar_ucu"), int) or s["damar_ucu"] < s["grup"]:
                h.append("aşama %s: %s iki sayıyı vermiyor (%s)" % (a["no"], alan, s))
    sina("U10 ara parça rengi ve kutusu, etiketlerde yazılım adı / PCA K / S1-S2 yok, uç malzemesi notu, hijyen, aşama sayıları", h, n)

    # 25. U11 + U12: rozet metni, motor ucu tarifi, G05 başlığı; Pi yüzü ayrı nokta etiketi, uç içi DUR sayısı
    h = []
    n = 0
    for k in model["kablolar"]:
        for d in k["damarlar"]:
            for y in ("a", "b"):
                u = d["uclar"][y]
                n += 1
                od = u.get("ozet_damga") or {}
                if od.get("metin") == "teyitsiz" and od.get("gorunen") != "yeri kayıtta yok":
                    h.append("%s %s: teyitsiz rozet metni 'yeri kayıtta yok' değil" % (d["etiket"], u["taraf"]))
                if re.match(r"^M0[1-4]$", k["kimlik"]) and u["uc_turu"]["anahtar"] == "konnektor" and u.get("genel_tarif_goster"):
                    h.append("%s %s: motor ucunda genel jumper tarifi basılıyor" % (d["etiket"], u["taraf"]))
    g05 = MK["G05"]
    a05 = next(d["uclar"][y] for d in g05["damarlar"] for y in ("a", "b") if d["uclar"][y]["taraf"] == "A")
    if not (g05.get("gorunen") or {}).get("ad", "").startswith(a05["parca"]):
        h.append("G05: başlık (%s) A ucunu (%s) söylemiyor" % ((g05.get("gorunen") or {}).get("ad"), a05["parca"]))
    for p in model["parcalar"]:
        for yu in p.get("yuz_uclari") or []:
            kul = yu.get("kullanan") or []
            if not kul:
                continue
            n += 1
            et = yu.get("nokta_etiketi") or yu.get("kart_yazisi") or yu.get("uc_adi") or ""
            for dm in kul:
                u = next((UC[(dm, t)] for t in ("A", "B") if UC.get((dm, t)) and UC[(dm, t)]["parca"] == p["ad"]), None)
                if not u:
                    continue
                ky = ((u.get("kart_yazisi") or {}).get("metin") or "")
                pin = re.sub(r"\s*\([^()]*\)\s*$", "", ky).strip()
                if pin and pin not in et:
                    h.append("%s %s: yüz etiketi '%s' uç tablosundaki '%s' ile tutmuyor" % (p["ad"], dm, et, pin))
                if yu.get("nokta_etiketi"):
                    islev = re.search(r"\(([^()]+)\)$", yu["nokta_etiketi"])
                    if islev and islev.group(1) not in (u.get("nokta") or ""):
                        h.append("%s %s: yüz etiketi işlevi '%s' uç noktasında (%s) yok" % (p["ad"], dm, islev.group(1), u.get("nokta")))
        yer = {}
        for yu in p.get("yuz_uclari") or []:
            if yu.get("kullanan") and yu.get("kenar") and yu.get("sira") is not None and not yu.get("izgara"):
                yer.setdefault((yu["kenar"], yu["sira"], yu.get("satir")), []).append(yu)
        for v in yer.values():
            ets = [x.get("nokta_etiketi") or x.get("kart_yazisi") or x.get("uc_adi") for x in v]
            if len(v) > 1 and len({x.get("kart_yazisi") or x.get("uc_adi") for x in v}) > 1 and len(set(ets)) < len(v):
                h.append("%s: aynı noktadaki farklı uçlar ayrı etiket almıyor (%s)" % (p["ad"], ets))
    for k in model["kablolar"]:
        n += 1
        bek = {"ucdur:" + (d["uclar"][y].get("dugum") or "") for d in k["damarlar"] for y in ("a", "b") if (d["uclar"][y].get("uc_dur") or {}).get("metin")}
        if k.get("uc_dur_sayisi") != len(bek) or {x["anahtar"] for x in k.get("uc_dur_listesi") or []} != bek:
            h.append("%s: uc_dur_sayisi / listesi uçlarla tutmuyor (%s ≠ %d)" % (k["kimlik"], k.get("uc_dur_sayisi"), len(bek)))
    sina("U11 / U12 'yeri kayıtta yok' rozeti, motor ucu tarifi, G05 başlığı, Pi yüzü ayrı nokta etiketi, uç içi DUR sayısı", h, n)


# ====================================================================== kablo tahtası (ortak: kaynak/tahta.json; bölge verisi: kaynak/tahta/<kimlik>.json)
TAHTA = os.path.join(KOK, "kaynak", "tahta.json")
TAHTA_DIZIN = os.path.join(KOK, "kaynak", "tahta")


def _tahta_bolge_dosyalari():
    """kaynak/tahta/<kimlik>.json → {kimlik (dosya adı): içerik}. Okunamayan dosya uret.py'de zaten HATA; burada boş sözlük olur."""
    out = OrderedDict()
    if os.path.isdir(TAHTA_DIZIN):
        for ad in sorted(os.listdir(TAHTA_DIZIN)):
            if ad.endswith(".json"):
                try:
                    out[ad[:-5]] = json.load(open(os.path.join(TAHTA_DIZIN, ad), encoding="utf-8"), object_pairs_hook=OrderedDict)
                except ValueError:
                    out[ad[:-5]] = {}
    return out
# Tahta modülleri güvenlik / DUR / karar metnini kendisi yazmaz (L.kart ve aşama işlevlerini çağırır): betik dizgelerinde bu sözcükler yok.
_TH_YASAK_BUYUK = re.compile(r"\b(?:DUR|KARAR)\b")
_TH_YASAK = re.compile(r"canlı|enerji|tehlike|acil stop(?!\s+(?:mantar|plaka|düğüm))|\bOFF\b|\bsök|kesmez|kesilir|aküyü|kısa devre|\byanar\b|sigorta tak", re.I)
_TH_CAGRI = ("L.kart.g01UstBlok", "L.kart.guvenlikRozetleri", "L.kart.ucCanliRozet", "L.kart.kararKutu", "L.kart.durBlok", "L.kart.ucYakin",
             "L.asamaDurKutusu", "L.kapiSeridi", "L.asamaKablolari",
             # motor 1. iş: ilk kapı, ters sıra, ölçüm adımı ve yığın satırı da kart / kapı işlevlerinden
             "L.kart.enerjiKapisi", "L.kart.enerjiOnay", "L.kart.enerjiEksikKisa", "L.kart.tersKapi", "L.kart.yiginKisa",
             "L.kapiOlcumBlok", "L.kapiOlcumOnay")


def _js_dizgeler(metin):
    """JS kaynağındaki dizge sabitleri (yorumlar atılır; basit sözdizimi: kaçışlı tırnak desteklenir)."""
    metin = re.sub(r"/\*.*?\*/", "", metin, flags=re.S)
    metin = "\n".join(re.sub(r"(^|[^:\"'\\])//.*$", r"\1", s) for s in metin.split("\n"))
    return re.findall(r'"((?:[^"\\\n]|\\.)*)"|\'((?:[^\'\\\n]|\\.)*)\'', metin)


def _th_taraf(d):
    """L.taraflar ile aynı: damarın a / b ucunun fiziksel tarafı (A / B)."""
    r = {}
    for y in ("a", "b"):
        t = (d.get("taraf") or {}).get(y) or ("A" if y == "a" else "B")
        if t in r.values():
            t = "B" if t == "A" else "A"
        r[y] = t
    return r


def tahta_denetimleri(kab, model, MK):
    K = kab["kablolar"]
    D = kab["dugumler"]
    KB = {c["kimlik"]: c for c in K}
    T = model.get("tahta") or {}
    TK = json.load(open(TAHTA, encoding="utf-8"))
    TB = _tahta_bolge_dosyalari()
    hazir = [b for b in T.get("bolgeler") or [] if b.get("hazir")]
    MP = {p["ad"]: p for p in model["parcalar"]}
    # bütün tahta kaynak dizgeleri: ortak dosya + her bölge dosyası (T4 / T5 / T8 bunları tarar)
    TK_DIZ = _th_dizgeler(TK, "tahta.json") + [x for k, v in TB.items() for x in _th_dizgeler(v, "tahta/%s.json" % k)]

    # T1. uçlar kayıtla birebir: parça, düğüm, nokta (yüz ucu), taraf, anahtar; yol uçları noktalarda / geçitte
    h, n = [], 0
    for b in hazir:
        P = {p["ad"]: p for p in b["parcalar"]}
        G = {g["kimlik"]: g for g in b["gecitler"]}
        for t in b["teller"]:
            kid, i = t["kablo"], int(t["damar"].split(".")[-1]) - 1
            c = KB.get(kid)
            if not c or i >= len(c["damarlar"]):
                h.append("%s: kayıtta yok" % t["damar"]); continue
            dm, md = c["damarlar"][i], MK[kid]["damarlar"][i]
            tr = _th_taraf(md)
            uclar = {u["yan"]: u for u in t["uclar"]}
            ends = []
            for y in ("a", "b"):
                n += 1
                u = uclar.get(y)
                if not u:
                    h.append("%s %s ucu tahtada yok" % (t["damar"], y)); continue
                parca = D[dm[y]]["parca"]
                if u["parca"] != parca:
                    h.append("%s %s: parça %r ≠ kayıt %r" % (t["damar"], y, u["parca"], parca))
                if u["anahtar"] != "u:%s%s" % (t["damar"], y):
                    h.append("%s %s: anahtar %s" % (t["damar"], y, u["anahtar"]))
                if u["taraf"] != tr[y]:
                    h.append("%s %s: taraf %s ≠ %s" % (t["damar"], y, u["taraf"], tr[y]))
                if u["bolgede"] != (parca in P):
                    h.append("%s %s: bölgede bayrağı yanlış" % (t["damar"], y))
                if u["bolgede"]:
                    pt = P[parca]
                    nk = [x for x in pt["noktalar"] if x["i"] == u["nokta_i"]]
                    if not nk:
                        h.append("%s %s: nokta %s yok" % (t["damar"], y, u["nokta_i"])); continue
                    nk = nk[0]
                    yu = MP[parca]["yuz_uclari"][nk["uc_no"]] if nk["uc_no"] is not None else None
                    if not yu or yu.get("dugum") != dm[y] or t["damar"] not in (yu.get("kullanan") or []):
                        h.append("%s %s: noktanın yüz ucu kayıttaki düğüm değil (%s)" % (t["damar"], y, yu and yu.get("dugum")))
                    ends.append((nk["x"], nk["y"]))
                else:
                    g = G.get(u["gecit"])
                    if not g:
                        h.append("%s %s: bölge dışı uç geçitsiz" % (t["damar"], y)); continue
                    ends.append(None)
            parcalar = [s for s in t["yol"] if s.get("noktalar")]
            if not parcalar:
                h.append("%s: yol yok" % t["damar"]); continue
            bas, son = tuple(parcalar[0]["noktalar"][0]), tuple(parcalar[-1]["noktalar"][-1])
            ic = [e for e in ends if e]
            if len(ic) == 2 and {bas, son} != set(ic):
                h.append("%s: yol uçları noktalarda değil" % t["damar"])
            if len(ic) == 1:
                gy = [(yy["x"], yy["y"]) for yy in G[[u for u in t["uclar"] if not u["bolgede"]][0]["gecit"]]["yerler"]]
                if ic[0] not in (bas, son) or not ({bas, son} - {ic[0]}) <= set(gy):
                    h.append("%s: yol bir ucta noktada, öbüründe geçitte bitmiyor" % t["damar"])
            for s in parcalar:
                for (x1, y1), (x2, y2) in zip(s["noktalar"], s["noktalar"][1:]):
                    if x1 != x2 and y1 != y2:
                        h.append("%s: yol parçası eğik" % t["damar"]); break
            # m2 A1: ardışık iki parça arasında tek geçit; kat değişiyorsa katlar arası geçit, kat aynıysa yol noktası (ara) geçidi,
            # ve yol noktasında iki parça da geçidin o kattaki yerinde birleşir
            for j, s in enumerate(t["yol"]):
                if not s.get("gecit"):
                    continue
                g = G.get(s["gecit"])
                on, ar = (t["yol"][j - 1] if j else {}), (t["yol"][j + 1] if j + 1 < len(t["yol"]) else {})
                if not g or not on.get("noktalar") or not ar.get("noktalar"):
                    h.append("%s: yolda geçit %s iki parça arasında değil" % (t["damar"], s["gecit"])); continue
                if on["kat"] != ar["kat"]:
                    if not g.get("katlar_arasi"):
                        h.append("%s: kat geçen yolda katlar arası geçit yok (%s)" % (t["damar"], s["gecit"]))
                else:
                    yk = {(yy["kat"], yy["x"], yy["y"]) for yy in g["yerler"]}
                    if not g.get("ara") or bool(s.get("ara")) != True:
                        h.append("%s: aynı katta geçit %s yol noktası değil" % (t["damar"], s["gecit"]))
                    elif (on["kat"],) + tuple(on["noktalar"][-1]) not in yk or (ar["kat"],) + tuple(ar["noktalar"][0]) not in yk:
                        h.append("%s: yol noktası %s geçidin yerinden geçmiyor" % (t["damar"], s["gecit"]))
            if sum(1 for s in t["yol"] if s.get("gecit")) != len(parcalar) - 1:
                h.append("%s: parça ve geçit sayısı tutmuyor" % t["damar"])
    sina("T1 tahta uçları kayıtla birebir (parça, düğüm, yüz ucu, taraf, anahtar), yol uçları noktada / geçitte, dik açılı", h, n)

    # T2. kapsam: bölge parçasına değen her uç tam bir uç adımında; tel ve uç sayısı; demet dışı kablolar
    h, n = [], 0
    for b in hazir:
        tb = TB.get(b["kimlik"])
        if not tb:
            h.append("%s: hazır ama kaynak/tahta/%s.json yok" % (b["kimlik"], b["kimlik"]))
            continue
        P = set((tb.get("parcalar") or {}).keys())
        if {p["ad"] for p in b["parcalar"]} != P:
            h.append("%s: tahtadaki parçalar tahta/%s.json ile aynı değil" % (b["kimlik"], b["kimlik"]))
        bek_uc, bek_tel = set(), set()
        for c in K:
            for i, dm in enumerate(c["damarlar"]):
                for y in ("a", "b"):
                    if D[dm[y]]["parca"] in P:
                        bek_uc.add("u:%s.%d%s" % (c["kimlik"], i + 1, y)); bek_tel.add("%s.%d" % (c["kimlik"], i + 1))
        say = Counter(u["anahtar"] for a in b["adimlar"] if a["tur"] == "uc" for u in a["uclar"])
        n += len(bek_uc)
        if set(say) != bek_uc:
            h.append("%s: uç adımları kümesi farklı (eksik %s, fazla %s)" % (b["kimlik"], sorted(bek_uc - set(say))[:5], sorted(set(say) - bek_uc)[:5]))
        h += ["%s birden çok adımda" % k for k, v in say.items() if v > 1]
        if {t["damar"] for t in b["teller"]} != bek_tel:
            h.append("%s: tel kümesi farklı" % b["kimlik"])
        if (len(bek_uc), len(bek_tel)) != (64, 48) and b["kimlik"] == "taban-k1":
            h.append("taban-k1: uç / tel %d / %d ≠ 64 / 48" % (len(bek_uc), len(bek_tel)))
        demet_disi = sorted(c["kimlik"] for c in K if c.get("demet") == b["bolge"] and not any(D[dm[y]]["parca"] in P for dm in c["damarlar"] for y in ("a", "b")))
        if sorted(x["kablo"] for x in b.get("demet_disi") or []) != demet_disi:
            h.append("%s: demet dışı kablolar %s ≠ %s" % (b["kimlik"], b.get("demet_disi"), demet_disi))
        s = b.get("sayimlar") or {}
        if (s.get("uc"), s.get("tel"), s.get("adim")) != (len(bek_uc), len(bek_tel), len(b["adimlar"])):
            h.append("%s: sayımlar tutmuyor %s" % (b["kimlik"], s))
    ms = (model["meta"]["sayimlar"].get("tahta") or {})
    if ms.get("hazir_bolge") != len(hazir) or ms.get("adim") != sum(len(b["adimlar"]) for b in hazir):
        h.append("meta.sayimlar.tahta tutmuyor: %s" % ms)
    sina("T2 tahta kapsamı: bölgeye değen her uç tam bir adımda (taban: 64 uç / 48 tel), demet dışı kablo listesi", h, n)

    # T3. sıra: adım aşaması uçun takılacağı aşama (boşta → sonraki aşama), aşamalar artan; bara yığını alttan üste (çelişki işaretli)
    h, n = [], 0
    for b in hazir:
        son_as = 0
        yer = {}
        for a in b["adimlar"]:
            if a.get("asama"):
                if a["asama"] < son_as:
                    h.append("adım %d: aşama geriye gidiyor" % a["no"])
                son_as = a["asama"]
            if a["tur"] != "uc":
                continue
            for u in a["uclar"]:
                n += 1
                kid, i = u["damar"].rsplit(".", 1)
                mu = MK[kid]["damarlar"][int(i) - 1]["uclar"][u["yan"]]
                ke = mu.get("kart_ek") or {}
                bek = ke.get("takilacagi_asama") if ke.get("bu_asamada") == "bosta" and ke.get("takilacagi_asama") else MK[kid]["asama"]["no"]
                if a["asama"] != bek:
                    h.append("adım %d %s: aşama %s ≠ beklenen %s" % (a["no"], u["anahtar"], a["asama"], bek))
                if mu.get("bara"):
                    yer.setdefault(mu["bara"]["kisaltma"], []).append((a["no"], mu["bara"].get("yigin_sira_tam") or mu["bara"].get("yigin_sira"), u["damar"]))
        cak = {(c["saplama"], c["ust"], c["alt"]) for c in b.get("yigin_cakismalari") or []}
        for sp, l in yer.items():
            l.sort()
            for (n1, s1, d1), (n2, s2, d2) in zip(l, l[1:]):
                if s2 < s1 and (sp, d1, d2) not in cak:
                    h.append("%s: %s (alttan %s) %s'den (alttan %s) sonra takılıyor, çelişki işaretli değil" % (sp, d2, s2, d1, s1))
        for c in b.get("yigin_cakismalari") or []:
            for no in c["adimlar"]:
                if not b["adimlar"][no - 1].get("yigin_uyari"):
                    h.append("%s çelişkisi: adım %d yığın uyarısı yok" % (c["saplama"], no))
    sina("T3 tahta sırası: adım aşaması = uçun takılacağı aşama, aşamalar artan, bara yığını alttan üste (çelişki işaretli)", h, n)

    # T4. kendi güvenlik metni yok: betik dizgelerinde güvenlik sözcüğü yok, L.kart / aşama işlevleri çağrılıyor; güvenlik bayrakları modelden
    h, n = [], 0
    for ad in ("26-tahta-ciz.js", "65-tahta.js"):
        metin = open(os.path.join(SABLON_DIZIN, ad), encoding="utf-8").read()
        for g in _js_dizgeler(metin):
            s = g[0] or g[1]
            n += 1
            if _TH_YASAK_BUYUK.search(s) or _TH_YASAK.search(s):
                h.append("%s: kendi güvenlik dizgesi: %r" % (ad, s[:60]))
        if ad == "65-tahta.js":
            h += ["65-tahta.js %s çağırmıyor" % c for c in _TH_CAGRI if c not in metin]
    for yol, s in TK_DIZ:
        n += 1
        if (_TH_YASAK_BUYUK.search(s) or _TH_YASAK.search(s)) and not yol.endswith("karar_etiket"):
            h.append("%s: güvenlik sözcüğü: %r" % (yol, s[:60]))
    for b in hazir:
        for a in b["adimlar"]:
            if a["tur"] != "uc":
                continue
            k = MK[a["kablo"]]
            aa = k.get("ana_anahtar_kapaliyken_canli") or {}
            g = {"g01": bool(aa.get("deger") and aa.get("aku_tarafi")), "acil": bool((k.get("acil_stopta_enerjili") or {}).get("deger")),
                 "canli": any(MK[u["damar"].rsplit(".", 1)[0]]["damarlar"][int(u["damar"].rsplit(".", 1)[1]) - 1]["uclar"][u["yan"]].get("kapaliyken_canli") for u in a["uclar"])}
            n += 1
            if a.get("guvenlik") != g:
                h.append("adım %d: güvenlik bayrakları %s ≠ %s" % (a["no"], a.get("guvenlik"), g))
            if a.get("sinif") != "oneri":
                h.append("adım %d: damga %s (öneri olmalı)" % (a["no"], a.get("sinif")))
    if TK.get("sinif") != "oneri" or T.get("sinif") != "oneri":
        h.append("tahta.json / model.tahta damgası öneri değil")
    h += ["tahta/%s.json damgası öneri değil" % k for k, v in TB.items() if v.get("sinif") != "oneri"]
    sina("T4 tahta kendi güvenlik / DUR / karar metni yazmıyor (L.kart çağrıları), güvenlik bayrakları kayıttan, damga öneri", h, n)

    # T5. G01: akü tarafı işaretli, adımlarında G01 bayrağı; tahta metinlerinde 'XT60 ayır / anahtarı kapat' tarifi yok
    h, n = [], 0
    XT = re.compile(r"XT60\S*\s+(?:ayır|çıkar|sök)|anahtar\S*\s+(?:kapat|OFF)", re.I)
    for b in hazir:
        for t in b["teller"]:
            n += 1
            if t["kablo"] == "G01" and not t["enerjili"].get("aku_tarafi"):
                h.append("%s: akü tarafı işaretli değil" % t["damar"])
            if t["kablo"] != "G01" and t["enerjili"].get("aku_tarafi"):
                h.append("%s: yanlış akü tarafı işareti" % t["damar"])
        for a in b["adimlar"]:
            if a["tur"] == "uc" and a["kablo"] == "G01" and not a["guvenlik"]["g01"]:
                h.append("adım %d: G01 bayrağı yok" % a["no"])
    for yol, s in _th_dizgeler(T, "model.tahta") + TK_DIZ:
        n += 1
        if XT.search(s):
            h.append("%s: %r" % (yol, s[:80]))
    for ad in ("26-tahta-ciz.js", "65-tahta.js"):
        for g in _js_dizgeler(open(os.path.join(SABLON_DIZIN, ad), encoding="utf-8").read()):
            n += 1
            if XT.search(g[0] or g[1]):
                h.append("%s: %r" % (ad, (g[0] or g[1])[:80]))
    sina("T5 tahta G01: akü tarafı ve adım bayrağı; tahta metninde XT60 ayırma / anahtar kapatma tarifi yok", h, n)

    # T6. yerleşim: parçalar binmiyor (≥ 8 birim), CAD komşuluğu korunuyor, yeri kayıtta olmayan rafta, yollar tuvalde
    h, n = [], 0
    for b in hazir:
        W, H = b["tuval"]["w"], b["tuval"]["h"]
        for kat in b["katlar"]:
            pl = [p for p in b["parcalar"] if p["kat"] == kat["kimlik"]]
            for i, p in enumerate(pl):
                for q in pl[i + 1:]:
                    n += 1
                    ax = max(p["x"], q["x"]) - min(p["x"] + p["w"], q["x"] + q["w"])
                    ay = max(p["y"], q["y"]) - min(p["y"] + p["h"], q["y"] + q["h"])
                    if max(ax, ay) < 8:
                        h.append("%s × %s binişik ya da < 8 birim" % (p["ad"], q["ad"]))
                    if p["yer"]["raf"] or q["yer"]["raf"]:
                        continue
                    # komşuluk katın bakışına göre: yatay eksen x (arkadan bakışta ters), dikey eksen üstten bakışta z (ön aşağıda),
                    # önden / arkadan bakışta y (üst yukarıda)
                    bk = kat.get("bakis") or {"tur": "ustten", "yatay": 1}
                    pc, qc = p["konum_merkez"], q["konum_merkez"]
                    dx = (qc["x"] - pc["x"]) * bk.get("yatay", 1)
                    dz = (qc["z"] - pc["z"]) if bk["tur"] == "ustten" else -((qc.get("y") or 0) - (pc.get("y") or 0))
                    bx = (q["x"] + q["w"] / 2) - (p["x"] + p["w"] / 2)
                    by = (q["y"] + q["h"] / 2) - (p["y"] + p["h"] / 2)
                    if abs(dx) > 40 and abs(dx) >= abs(dz) and dx * bx <= 0:
                        h.append("%s / %s: sağ-sol komşuluğu ters (%s)" % (p["ad"], q["ad"], bk["tur"]))
                    if abs(dz) > 40 and abs(dz) >= abs(dx) and dz * by <= 0:
                        h.append("%s / %s: %s komşuluğu ters" % (p["ad"], q["ad"], "ön-arka" if bk["tur"] == "ustten" else "üst-alt"))
        for p in b["parcalar"]:
            n += 1
            if (p["yer"]["durum"] == "yok") != bool(p["yer"]["raf"]):
                h.append("%s: yeri kayıtta yok ama rafta değil (ya da tersi)" % p["ad"])
            if p["yer"]["durum"] != "CAD" and p["yer"]["sinif"] == "kayit":
                h.append("%s: yer tahmini kayıt damgalı" % p["ad"])
            if not (0 <= p["x"] and p["x"] + p["w"] <= W and 0 <= p["y"] and p["y"] + p["h"] <= H):
                h.append("%s: tuvalin dışında" % p["ad"])
        for t in b["teller"]:
            for s in t["yol"]:
                for x, y in s.get("noktalar") or []:
                    if not (0 <= x <= W and 0 <= y <= H):
                        h.append("%s: yol noktası tuvalin dışında" % t["damar"]); break
            if t.get("yol_sinif") != "oneri":
                h.append("%s: tel yolu öneri damgalı değil" % t["damar"])
    sina("T6 tahta yerleşimi: binme yok (≥ 8 birim), CAD komşuluğu korunuyor, yeri kayıtta olmayan rafta, yollar tuvalde ve öneri", h, n)

    # T7. rotalar ve giriş: adımlar 1..N, takma adlar, 11 bölge (biri hazır), üst şerit ve Başla bağı, zorunlu metinler
    h, n = [], 0
    bolgeler = T.get("bolgeler") or []
    if len(bolgeler) != 11 or len({b["kimlik"] for b in bolgeler}) != 11:
        h.append("bölge listesi 11 değil: %d" % len(bolgeler))
    if "taban-k1" not in [b["kimlik"] for b in hazir]:
        h.append("taban-k1 hazır bölgeler arasında yok: %s" % [b["kimlik"] for b in hazir])
    for b in bolgeler:   # hazır bayrağı bölge dosyasından; dosyası olmayan bölge hazır olamaz
        n += 1
        tb = TB.get(b["kimlik"])
        if bool(b.get("hazir")) != bool(tb and tb.get("hazir") is True):
            h.append("%s: hazır bayrağı bölge dosyasıyla aynı değil" % b["kimlik"])
    for b in hazir:
        nos = [a["no"] for a in b["adimlar"]]
        n += len(nos)
        if nos != list(range(1, len(nos) + 1)):
            h.append("%s: adım numaraları 1..N değil" % b["kimlik"])
        for an, no in (b.get("takma_adlar") or {}).items():
            n += 1
            a = b["adimlar"][no - 1]
            if a["tur"] != "uc" or "u:" + an not in [u["anahtar"] for u in a["uclar"]]:
                h.append("%s: takma ad %s → adım %d yanlış" % (b["kimlik"], an, no))
        if len(b.get("takma_adlar") or {}) != (b.get("sayimlar") or {}).get("uc"):
            h.append("%s: takma ad sayısı uç sayısı değil" % b["kimlik"])
    html = open(HTML, encoding="utf-8").read()
    M = T.get("metinler") or {}
    if 'href="#tahta" data-bolum="tahta"' not in html or 'data-bolum="tahta">Kablo tahtası<' not in html:
        h.append("üst şeritte #tahta bağı ya da 'Kablo tahtası' adı yok")
    if "L.sayfalar.tahta" not in html or "basla_bag" not in open(os.path.join(SABLON_DIZIN, "60-basla.js"), encoding="utf-8").read():
        h.append("tahta sayfası ya da Başla bağı yok")
    if M.get("basla_bag", "").find("Kablo tahtası") < 0 or M.get("baslik") != "Kablo tahtası" or "(örnek)" in M.get("basla_bag", ""):
        h.append("Başla bağı / başlık metni 'Kablo tahtası' değil")
    if M.get("tel_yolu") != "Tel yolu temsilidir; gerçek geçiş yeri kayıtta yok." or M.get("olcek") != "Ölçekli değil, yer doğru.":
        h.append("zorunlu metin (tel yolu / ölçek) değişmiş")
    if not re.search(r"robota önden bakan", M.get("sag_sol_kisa", "")):
        h.append("sağ / sol tanımı (önden bakan) yok")
    sina("T7 tahta rotaları: adımlar 1..N, takma adlar, 11 bölge (hazır bayrağı bölge dosyasından, taban-k1 hazır), üst şerit 'Kablo tahtası' ve Başla bağı, zorunlu metinler", h, n)

    # T8. ikinci kör acemi turu: tel rengi / kesit kayıttan, fiil uç türünden, öbür uç SONRA bayrağı ve kapı listesi,
    #     G01 akü adımından önce 'önce' adımı, tek ilerleme deposu, XT60 / anahtar ile kesme fiili birlikte yok
    h, n = [], 0
    fiiller = TK.get("fiiller") or {}
    for b in hazir:
        tb = TB.get(b["kimlik"]) or {}
        for t in b["teller"]:
            n += 1
            kid, i = t["kablo"], int(t["damar"].split(".")[-1]) - 1
            md, k = MK[kid]["damarlar"][i], MK[kid]
            tr = md.get("tel_rengi") or {}
            if (t["renk"].get("hex"), t["renk"].get("sinif")) != (tr.get("hex"), tr.get("sinif")):
                h.append("%s: renk %s ≠ kayıt %s" % (t["damar"], t["renk"], tr))
            if t.get("kesit") != (k.get("kesit") or {}).get("metin"):
                h.append("%s: kesit %r ≠ kayıt" % (t["damar"], t.get("kesit")))
        kapilar = {a["asama"]: a for a in b["adimlar"] if a["tur"] == "kapi"}
        for a in b["adimlar"]:
            if a["tur"] != "uc":
                continue
            n += 1
            if not a.get("uclar"):
                h.append("%s adım %s: uç adımında uç listesi boş" % (b["kimlik"], a.get("no")))
                continue
            if len(a["teller"]) > 1:
                bek = "konnektor-fis"
            else:
                u0 = a["uclar"][0]
                kd, ii = u0["damar"].rsplit(".", 1)
                mu = MK[kd]["damarlar"][int(ii) - 1]["uclar"][u0["yan"]]
                bek = (mu.get("uc_turu") or {}).get("anahtar")
                ts = (mu.get("tur_satiri") or {}).get("simge")
                if ts and fiiller.get(ts):
                    bek = ts
                if (mu.get("uc_isi") or {}).get("tur") == "hazir-fis":
                    bek = "konnektor-fis"
                # aynı düğümün iki pini (kayıt: köprü, iki fiziksel pin): tek tel ucu iki pine (Y ek)
                if bek == "konnektor" and len(((mu.get("kopru") or {}).get("fiziksel_uclar")) or []) > 1:
                    bek = "konnektor_kopru"
                # hedef yüz dişi fiş (yuzler.json grup "… dişi …", servonun kendi fişi): "Dişi ucu" denmez. Kayıt erkek uç diyor,
                # lehim seçeneği yok ve kablonun DUR maddesi yoksa "Erkek ucu"; yoksa yönsüz fiil (K3 çelişkisi çözülene kadar)
                gy = str((mu.get("yuz_uc") or {}).get("grup") or "")
                if bek == "konnektor" and re.search(r"\bdişi\b", gy, re.I):
                    ys = "%s %s" % ((mu.get("sonlandirma") or {}).get("ham") or "", ((mu.get("uc_isi") or {}).get("yapilis") or {}).get("metin") or "")
                    cel = bool((MK[kd].get("kart_ek") or {}).get("dur")) or bool((mu.get("uc_dur") or {}).get("metin"))
                    bek = "konnektor_erkek" if (re.search(r"\berkek\b", ys, re.I) and not re.search(r"lehim", ys, re.I) and not cel) else "konnektor_yonsuz"
                    fad = re.split(r"\s*\(", gy)[0].strip()
                    for c in (a.get("cumleler") or []) + (a.get("kisa") or []):
                        if re.search(r"\bdişi ucu\b", c, re.I):
                            h.append("%s adım %s: hedef dişi fiş (%s), cümle 'dişi ucu' diyor: %s" % (b["kimlik"], a.get("no"), fad, c))
                    if not any(fad.lower() in c.lower() for c in a.get("kisa") or []) and re.search(r"fişi$", fad):
                        h.append("%s adım %s: kısa talimat hedef fişi (%s) anmıyor" % (b["kimlik"], a.get("no"), fad))
                elif bek == "konnektor" and not re.search(r"\berkek\b|pin başlığı", "%s %s" % (gy, (mu.get("yuz_uc") or {}).get("tur") or ""), re.I):
                    # hedef yüzün cinsi kayıtta yok (motor kuyruğu, DC jak, vidalı klemens yüzü): yönsüz fiil, "dişi ucu" denmez (motor kapanışı m1 A4)
                    bek = "konnektor_yonsuz"
                    for c in (a.get("cumleler") or []) + (a.get("kisa") or []):
                        if re.search(r"\bdişi ucu\b", c, re.I):
                            h.append("%s adım %s: hedef yüzün cinsi kayıtta yok, cümle 'dişi ucu' diyor: %s" % (b["kimlik"], a.get("no"), c))
                # ara elemanın kuyruğu bu vidalı uca girer (kayıt: ara_elemanlar uc / uclar grup)
                ae = [x for x in MK[kd]["damarlar"][int(ii) - 1].get("ara_elemanlar") or [] if x.get("uc") == u0["yan"]]
                if ae and bek in ("modul-vidali", "klemens-508", "bts-guc") and (
                        any(a["hedef"]["parca"].lower() in str(z.get("grup") or "").lower() for z in ae[0].get("uclar") or [])):
                    bek = "kuyruk_klemens"
            for c in (a.get("cumleler") or []) + (a.get("kisa") or []):   # kalıp yerleri ({hedef}, {fise} …) doldurulmuş
                if re.search(r"\{\w+\}", c):
                    h.append("%s adım %s: kalıp yeri doldurulmamış: %s" % (b["kimlik"], a.get("no"), c))
            ka = MK.get(a.get("kablo")) or {}
            if bek == "konnektor-fis" and len(a["teller"]) > 1 and (ka.get("kesit") or {}).get("istisna") == "motor-fabrika-kablosu" and (
                    (ka.get("kes") or {}).get("mod") == "motor-kesilmez"):
                bek = "konnektor-fis_kendi"   # parçanın kendi kablosu: fişe dokunulmaz (kayıt: kes)
            # kablonun DUR maddesi lehimlemeyi karara bağlıyor: lehim ucunda "lehimle" emri yok, yönsüz koşullu fiil (motor kapanışı m1 B6)
            # DUR maddesi bu ucun parçasını anıyor (parça adının bir sözcüğü); kablonun öbür lehim ucu (sigorta kuyruğu) lehim kalır
            dml = [str((x or {}).get("metin") or "") for x in ((ka.get("kart_ek") or {}).get("dur") or [])]
            hpa = next((p.get("ad_gorunen") or p["ad"] for p in model.get("parcalar") or [] if p["ad"] == a["hedef"]["parca"]), a["hedef"]["parca"])
            dpw = [w for w in re.split(r"[\s(),·]+", re.sub(r"\(.*?\)", "", hpa)) if len(w) >= 4]
            if bek == "lehim" and any(re.search(r"(karar verilmeden|onaylamadan|doğrulanmadan)[^.]*\blehimleme\b", t, re.I) and
                                      any(re.search(r"(?<!\w)%s" % re.escape(w), t, re.I) for w in dpw) for t in dml):
                bek = "lehim_dur"
                for c in (a.get("cumleler") or []) + (a.get("kisa") or []):
                    if re.search(r"\blehimle\b", c, re.I):
                        h.append("%s adım %s: DUR kararı çözülmeden lehim emri: %s" % (b["kimlik"], a.get("no"), c))
            if a.get("grup"):   # bölge dosyası fis_grubu: fiil kayıttaki uç türünden + "_grup"
                u0 = a["uclar"][0]
                kd, ii = u0["damar"].rsplit(".", 1)
                mu = MK[kd]["damarlar"][int(ii) - 1]["uclar"][u0["yan"]]
                ts = (mu.get("tur_satiri") or {}).get("simge")
                bek = "%s_grup" % (ts if ts and fiiller.get(ts) else (mu.get("uc_turu") or {}).get("anahtar"))
                if a["grup"].get("sinif") != "oneri" or not a["grup"].get("dayanak"):
                    h.append("adım %d: fiş grubu damgası / dayanağı yok" % a["no"])
            if a.get("fiil") != bek or not fiiller.get(bek):
                h.append("adım %d: fiil %s ≠ uç türü %s (ya da tahta.json'da kalıbı yok)" % (a["no"], a.get("fiil"), bek))
            for o in a["obur"]:
                n += 1
                if o.get("sonra") != (o.get("asama", 0) > a["asama"]):
                    h.append("adım %d %s: SONRA bayrağı aşamayla tutmuyor" % (a["no"], o["anahtar"]))
                if not o["bolgede"] and o["asama"] in kapilar and o["anahtar"] not in [x["anahtar"] for x in kapilar[o["asama"]]["bolge_disi"]]:
                    h.append("adım %d %s: bölge dışı uç kapı %d listesinde yok" % (a["no"], o["anahtar"], o["asama"]))
        for asama_s, ayar in (tb.get("once_adimi") or {}).items():
            n += 1
            asama = int(asama_s)
            yer = ayar.get("yer") or {}
            on = [a for a in b["adimlar"] if a["tur"] == "once" and a["asama"] == asama]
            if yer.get("uc"):   # yer bir uç: 'önce' adımı o ucun adımından hemen önce ("once") ya da hemen sonra ("sonra"; etek-f1: son uçtan sonra, kapıdan önce)
                ykab = yer["uc"]
                ref = [a["no"] for a in b["adimlar"] if a["tur"] == "uc" and a["asama"] == asama and yer["uc"] in [u["anahtar"] for u in a["uclar"]]]
                bek_no = (ref[0] + 1 if yer.get("konum") == "sonra" else ref[0] - 1) if ref else None
                yok = not ref or len(on) != 1 or on[0]["no"] != bek_no
            else:
                ykab = yer.get("kablo") or "G01"   # 'önce' adımının yeri bölge dosyasında (taban-k1: G01'in ilk uç adımı)
                g01 = [a["no"] for a in b["adimlar"] if a["tur"] == "uc" and a["asama"] == asama and a["kablo"] == ykab]
                yok = not g01 or len(on) != 1 or on[0]["no"] > min(g01)
            if yok:
                h.append("%s aşama %d: %s yerinde tek 'önce' adımı yok" % (b["kimlik"], asama, ykab))
            elif on[0]["sinif"] != "oneri" or [x["anahtar"] for x in on[0]["bolge_disi"]] != [x["anahtar"] for x in (kapilar.get(asama) or {}).get("bolge_disi", [])]:
                h.append("aşama %d: 'önce' adımı damgası ya da listesi kapıyla aynı değil" % asama)
        # K4: ilk enerji kapısının adımı (ve o aşamadaki kapı ölçüm adımları) bu tahtada ancak onaylı duraktan ('önce' adımı, enerji_kapisi) sonra gelir
        ie = (T.get("ilk_enerji") or {}) if isinstance(T, dict) else {}
        for a in b["adimlar"]:
            if ie and a["tur"] == "kapi" and a.get("kapi_no") == ie.get("kapi_no"):
                n += 1
                ilk = min([x["no"] for x in b["adimlar"] if x["tur"] in ("kapi", "olcum") and x["asama"] == a["asama"]])
                if not [x for x in b["adimlar"] if x["tur"] == "once" and x.get("enerji_kapisi") and x["asama"] == a["asama"] and x["no"] < ilk]:
                    h.append("%s adım %d: ilk enerji kapısı (kapı %s) öncesinde onaylı durak ('önce' adımı) yok" % (b["kimlik"], a["no"], a["kapi_no"]))
        for a in b["adimlar"]:
            for u in (a.get("uclar") or []) + (a.get("bolge_disi") or []):
                n += 1
                if not re.match(r"^u:[A-Z]+\d+\.\d+[ab]$", u.get("anahtar", "")):
                    h.append("adım %d: depo anahtarı %r tek biçimde değil" % (a["no"], u.get("anahtar")))
    js = open(os.path.join(SABLON_DIZIN, "65-tahta.js"), encoding="utf-8").read()
    for m in re.finditer(r"L\.depo\.(?:koy|al)\(\s*([\"'])([^\"']*)\1", js):
        n += 1
        if not m.group(2).startswith(("u:", "dur:")):
            h.append("65-tahta.js: yeni depo anahtarı %r" % m.group(2))
    # parça adı da dahil tüm dizge: "Ana anahtarı kapat" adın içinden geçse de yakalanır
    XT2 = re.compile(r"(?:XT60|anahtar)", re.I)
    KESF = re.compile(r"\b(?:ayır\w*|aç(?:ın|ıp|arak)?|çıkar\w*|sök\w*|kapat\w*|OFF|kes|kesin|boşa\w*)\b", re.I)
    for yol, s in _th_dizgeler(T, "model.tahta") + TK_DIZ + \
            [("65-tahta.js", g[0] or g[1]) for g in _js_dizgeler(js)]:
        n += 1
        if XT2.search(s) and KESF.search(s):
            h.append("%s: XT60 / anahtar ile kesme fiili: %r" % (yol, s[:80]))
    sina("T8 tahta acemi turu: renk / kesit kayıttan, fiil uç türünden, SONRA bayrağı ve kapı listesi, G01 öncesi 'önce' adımı, tek depo, XT60 / anahtar kesme fiili yok", h, n)

    # T9. ikinci tahta düzeltmesi: çizim ve sayfa kuralları tarayıcısız (tahta_sina.js; sablon/*.js node içinde, model.json ile)
    #     BURAYA ve nabız yalnız adımın hedefinde (öbür / SONRA uçta asla), hap görünür alanda ve hedefe bağlı, hedef halkası görünür,
    #     öbür uç görünmüyorsa tahta bölünür; /b'de takma düğmesi yok; tarif ve şerit o aşamada "şimdi takma" demez; uç ve kablo DUR'u,
    #     G01 şeritte; kutupsuz uçta "+ / −" notu yok; "DC / DC" yok; R9 aşama türetimi u: işaretlerinden; son adım sayaçları; köprü parlıyor;
    #     yazı kutusu çakışması tavanı (hedef 0; kalanlar duzeltme2 günlüğünde tek tek).
    #     Üçüncü düzeltme: geçit panelinde başka parçanın yazısı yok, öbür panelde tel kimliği yok, hedef parçanın adı görünür alanda,
    #     küçük önizleme yazısız, DUR görünümü kablonun ucunu gösterir, /b öbür uç yüzü mavi, uç şeridinde aynı yazılı iki çip yok,
    #     kısa talimat iki kısa cümle, son adımda "Bütün tahta" tek, kapı adımında tel listesi, parça adı kenarda kesilmez.
    h, n = [], 0
    import shutil, subprocess
    #     Bölge başına: her hazır bölge ayrı çağrı (--bolge), zaman aşımı adım sayısıyla ölçekli, çakışma tavanı bölge başına (yazılmayan bölgede 0).
    #     Bütün modele ait kurallar (R9 boş depo, ilk kapı sayıları, bölge listesi) her çağrıda çalışır; sayısı ve hataları yalnız ilk çağrıdan alınır.
    TAVAN = {"taban-k1": {"telefon": 0, "genis": 0}}   # üçüncü düzeltmede adım 74 "PAN +" çakışması da kapandı (halka kutusu çizilen dış halka kadar)
    node = shutil.which("node")
    if not node:
        h.append("node bulunamadı: T9 çalıştırılamadı (Node 14+ gerekli)")
    elif not hazir:
        h.append("hazır bölge yok: T9 çalıştırılamadı")
    else:
        for i, b in enumerate(hazir):
            sure = 120 + 45 * len(b["adimlar"])   # süre sınırı 120 + 45 × adım (taban-k1 88 adım → 4080 s): taban-k1 tek başına 554 s, yükte / turbo kapalı 923 s ölçüldü (30.11); sınır en kötü ölçümün 4 katından çok (pay ≥ 3 × süre), asılı koşu yine kesilir
            try:
                arg = [node, os.path.join(KOK, "tahta_sina.js"), "--bolge", b["kimlik"]]
                c = subprocess.run(arg, capture_output=True, timeout=sure, cwd=KOK)
                r = json.loads(c.stdout.decode("utf-8"))
                bl = [x for x in r.get("bolgeler") or [] if x.get("kimlik") == b["kimlik"]]
                if i == 0:
                    n += r.get("sinama", 0)
                    h += r.get("hatalar", [])
                else:
                    n += sum(x.get("sinama", 0) for x in bl)
                    h += [x for x in r.get("hatalar", []) if x.startswith(b["kimlik"] + ": ")]
                if len(bl) != 1:
                    h.append("%s: tahta_sina.js bölge çıktısı yok" % b["kimlik"])
                    continue
                for ek, tavan in TAVAN.get(b["kimlik"], {"telefon": 0, "genis": 0}).items():
                    if bl[0]["cakisma"][ek] > tavan:
                        h.append("%s yazı çakışması %s: %d > tavan %d (node tahta_sina.js --ayrinti --bolge %s)" % (b["kimlik"], ek, bl[0]["cakisma"][ek], tavan, b["kimlik"]))
                for ek, say in (bl[0].get("adKesik") or {}).items():
                    if say:
                        h.append("%s parça adı kenarda kesik %s: %d" % (b["kimlik"], ek, say))
            except Exception as x:  # noqa: BLE001 — sınama aracı hatası da kaldı sayılır
                h.append("tahta_sina.js --bolge %s çalışmadı: %s" % (b["kimlik"], x))
    sina("T9 tahta çizimi: BURAYA / nabız yalnız hedefte, hap bağlı ve kesiksiz, bölünmüş tahta, /b takma düğmesiz, tarif ve şerit aşamaya göre, R9, son sayaçları, çakışma tavanı", h, n)

    # T10. kapsama (K0.9): kayıttaki 350 ucun bölge haritası; hazır tahtalarda her uç en çok bir uç adımında; her hazır bölgenin uç kümesi
    #      beklenen kümeyle eşit; tahtası olmayan uç sayısı yazılır. İlk kapı (K4): akü öncesi küme, kapılar, adım sırası, DUR takıldığı aşamada.
    h, n = [], 0
    bolge_kim = {b["bolge"]: b["kimlik"] for b in T.get("bolgeler") or []}
    U = T.get("uclar") or {}
    bek_harita = {}
    for c in K:
        mk = MK[c["kimlik"]]
        for i, dm in enumerate(c["damarlar"]):
            for y in ("a", "b"):
                an = "u:%s.%d%s" % (c["kimlik"], i + 1, y)
                bo = (MP.get(D[dm[y]]["parca"], {}).get("konum") or {}).get("bolge")
                ke = mk["damarlar"][i]["uclar"][y].get("kart_ek") or {}
                asama = ke.get("takilacagi_asama") if ke.get("bu_asamada") == "bosta" and ke.get("takilacagi_asama") else mk["asama"]["no"]
                bek_harita[an] = (bolge_kim.get(bo), asama, D[dm[y]]["parca"])
    n += len(bek_harita)
    if len(bek_harita) != 350:
        h.append("kayıtta %d uç (350 olmalı)" % len(bek_harita))
    if set(U) != set(bek_harita):
        h.append("uç haritası kayıtla aynı değil (eksik %s, fazla %s)" % (sorted(set(bek_harita) - set(U))[:5], sorted(set(U) - set(bek_harita))[:5]))
    for an, (bk, asama, _p) in bek_harita.items():
        v = U.get(an) or {}
        if bk is None:
            h.append("%s: parçasının bölgesi 11 bölgeden biri değil" % an)
        if (v.get("bolge"), v.get("asama")) != (bk, asama):
            h.append("%s: haritada bölge / aşama %s ≠ kayıt %s" % (an, (v.get("bolge"), v.get("asama")), (bk, asama)))
    yer = defaultdict(list)
    for b in hazir:
        kume = set()
        for a in b["adimlar"]:
            if a["tur"] == "uc":
                for u in a["uclar"]:
                    yer[u["anahtar"]].append("%s/%d" % (b["kimlik"], a["no"]))
                    kume.add(u["anahtar"])
        bek = {an for an, v in bek_harita.items() if v[0] == b["kimlik"]}
        n += len(bek)
        if kume != bek:
            h.append("%s: uç kümesi beklenenle aynı değil (eksik %s, fazla %s)" % (b["kimlik"], sorted(bek - kume)[:5], sorted(kume - bek)[:5]))
    h += ["%s birden çok uç adımında: %s" % (an, ", ".join(l)) for an, l in yer.items() if len(l) > 1]
    hazir_kim = {b["kimlik"] for b in hazir}
    tahtasiz = sum(1 for v in bek_harita.values() if v[0] not in hazir_kim)
    if (model["meta"]["sayimlar"].get("tahta") or {}).get("tahtasiz_uc") != tahtasiz:
        h.append("meta.sayimlar.tahta.tahtasiz_uc %s ≠ %d" % ((model["meta"]["sayimlar"].get("tahta") or {}).get("tahtasiz_uc"), tahtasiz))
    # ilk kapı: kayıttan bağımsız hesap (kapı 10'un aşaması; sonraki uçlar aşama 10'da akü parçasına takılanlar)
    IE = T.get("ilk_enerji") or {}
    kp = next((g for g in model["kapilar"] if g["no"] == IE.get("kapi_no")), None)
    if not IE or not kp or kp["asama_no"] != IE.get("asama"):
        h.append("ilk kapı tanımı yok ya da kapı aşamayla eşleşmiyor")
    else:
        sonra = sorted(an for an, v in bek_harita.items() if v[1] == IE["asama"] and v[2] == "Akü")
        kume = [an for an, v in bek_harita.items() if v[1] < IE["asama"] or (v[1] == IE["asama"] and an not in sonra)]
        n += len(kume)
        if sorted(IE.get("sonra") or []) != sonra or IE.get("kume_sayisi") != len(kume) or len(kume) != 315:
            h.append("ilk kapı kümesi: sonra %s, küme %s (beklenen %s, %d = 315)" % (IE.get("sonra"), IE.get("kume_sayisi"), sonra, len(kume)))
        if IE.get("kapilar") != [g["no"] for g in model["kapilar"] if g["no"] < IE["kapi_no"]]:
            h.append("ilk kapı: kapı listesi %s" % IE.get("kapilar"))
        if not all(U.get(an, {}).get("karar") is not None for an in kume) or IE.get("karar_sayisi") != sum(1 for an in kume if U[an]["karar"]):
            h.append("ilk kapı: karar sayısı tutmuyor")
        alt = OrderedDict()
        sim = None
        for o in kp["olcumler"]:
            m = re.search(r"alt adım (\d+)", o["ne"])
            if m:
                sim = int(m.group(1))
            alt.setdefault(sim, []).append(o["id"])
        for b in hazir:
            ad = [a for a in b["adimlar"] if a.get("asama") == IE["asama"]]
            on = [a for a in ad if a["tur"] == "once"]
            ol = [a for a in ad if a["tur"] == "olcum"]
            aku = [a for a in ad if a["tur"] == "uc" and any(u["anahtar"] in sonra for u in a["uclar"])]
            if not aku:
                continue
            n += 4
            if len(on) != 1 or not on[0].get("enerji_kapisi") or on[0]["sinif"] != "oneri":
                h.append("%s: aşama %d'de tek, damgalı ilk kapı adımı yok" % (b["kimlik"], IE["asama"]))
                continue
            ilk_alt = min(k for k in alt if k is not None)
            if not ol or ol[0]["alt_adim"] != ilk_alt or not (on[0]["no"] < ol[0]["no"] < min(a["no"] for a in aku)):
                h.append("%s: ilk kapı kapı %d alt adım %d'den önce değil" % (b["kimlik"], IE["kapi_no"], ilk_alt))
            for a in ol:
                n += 1
                if a["olcumler"] != alt.get(a["alt_adim"]):
                    h.append("%s adım %d: ölçümler kapı alt adımıyla aynı değil" % (b["kimlik"], a["no"]))
            if [x["no"] for x in on[0].get("olcum_adimlari") or []] != [a["no"] for a in ol]:
                h.append("%s: ilk kapı adımı ölçüm adımlarının numarasını taşımıyor" % b["kimlik"])
            disari = {x["anahtar"] for x in on[0]["bolge_disi"]}
            bek_d = {an for an, v in bek_harita.items() if v[1] == IE["asama"] and v[0] != b["kimlik"] and an not in sonra and
                     an.split(".")[0][2:] in {t["kablo"] for t in b["teller"]}}
            if not bek_d <= disari:
                h.append("%s: ilk kapı listesinde eksik bölge dışı uç: %s" % (b["kimlik"], sorted(bek_d - disari)))
    # DUR: kablonun bu tahtada uç adımı olan her aşamasında, o kablonun ilk uç adımından önce (K4)
    for b in hazir:
        for asama in sorted({a["asama"] for a in b["adimlar"] if a["tur"] == "uc"}):
            ad = [a for a in b["adimlar"] if a.get("asama") == asama]
            for kid in sorted({a["kablo"] for a in ad if a["tur"] == "uc"}):
                if not (MK[kid].get("kart_ek") or {}).get("dur"):
                    continue
                n += 1
                ilk = min(a["no"] for a in ad if a["tur"] == "uc" and a["kablo"] == kid)
                if not any(a["tur"] == "dur" and a["kablo"] == kid and a["no"] < ilk for a in ad):
                    h.append("%s aşama %d: %s DUR'u uç adımından önce yok" % (b["kimlik"], asama, kid))
    # Kart ekindeki kısa devre notu servonun takıldığı aşamayla çelişmez (K4; kol-duzelt-2 Ö2): kısa devre denemesinin kapısına gönderen not,
    # servo ucu o kapının aşamasından önce takılan kartta "servolar takılmadan önce" demez; kart ucu dağıtım kartına daha önce takılıyor ve kapı
    # "servo fişleri çıkık" istiyorsa not fişin çıkarılacağını söyler (aradaki başka metin söylemiyor). Uç aşamaları yukarıdaki haritadan.
    kd = next((g for g in model["kapilar"] if any("kısa devre denemesi" in (o.get("ne") or "").lower() for o in g["olcumler"])), None)
    cikik = bool(kd) and any("fişleri çıkık" in (o.get("ne") or "") for o in kd["olcumler"])
    for c in K:
        if not kd:
            break
        for u in (MK[c["kimlik"]].get("kart_ek") or {}).get("uyarilar") or []:
            t = u.get("metin") or ""
            if "ısa devre denemesi" not in t or ("kapı %d" % kd["no"]) not in t:
                continue
            n += 1
            ucl = [v for an, v in bek_harita.items() if an.startswith("u:%s." % c["kimlik"])]
            servo = [v[1] for v in ucl if re.search(r"servosu\b", v[2])]
            dk = [v[1] for v in ucl if v[2].startswith("Dağıtım kartı")]
            if servo and min(servo) < kd["asama_no"] and "servolar takılmadan önce" in t:
                h.append("%s: kart ekindeki kısa devre notu 'servolar takılmadan önce' diyor; servo ucunun aşaması %d, kapı %d'ün aşamasından önce"
                         % (c["kimlik"], min(servo), kd["no"]))
            if servo and cikik and dk and min(dk) < kd["asama_no"] and "fişini çıkar" not in t:
                h.append("%s: kart ucu dağıtım kartına takılıyor (aşama %d), kapı %d servo fişlerini çıkık istiyor; kısa devre notu fişin "
                         "çıkarılacağını söylemiyor" % (c["kimlik"], min(dk), kd["no"]))
    # Kapı sırası eki: kapı ölçümünden SONRA takılan uçlar (kayıttan bağımsız hesap) motorun kapi_sonra listesiyle aynı; hazır tahtada bu uçlar
    # kapının tek durak kapı adımından ve ölçüm adımlarından sonra, aşamanın öbür uçları önce (uret.py _th_durak_denetle'nin aynası).
    DS = _durak_sirasi(model)
    KSm = {int(k): sorted(v.get("sonra") or []) for k, v in (T.get("kapi_sonra") or {}).items()}
    n += 1
    if KSm != DS:
        h.append("kapıdan sonra takılan uçlar: motorda %s, kayıttan %s" % (KSm, DS))
    for b in hazir:
        for no, l in sorted(DS.items()):
            n += 1
            h += _durak_denetle(b, no, l)
    sina("T10 kapsama: 350 ucun bölge haritası, hazır tahtada her uç en çok bir adımda, bölge uç kümesi beklenen, tahtası olmayan uç %d; "
         "ilk kapı (akü öncesi %s uç, kapı 1–%d) alt adım 1'den önce, DUR takıldığı aşamada; kısa devre notu servo aşamasıyla çelişmez; "
         "kapıdan sonra takılan uçlar durağın ardında"
         % (tahtasiz, IE.get("kume_sayisi"), len(IE.get("kapilar") or [])), h, n)


    # T11. motor 2. iş (çok bölge): bölge dosyası kuralları (ad = kimlik = bölge adından, bölge 11 bölgeden biri, kaynak özetinde sha),
    #      bakış (çerçeve yazıları ve sağ / sol katın bakışından, "ters çevir" yalnız üstten), geçit sınıfı (kayit / ayni-plaka / bilinmiyor
    #      ve dayanağı), kat geçen telde tel başına geçit (kabloyu adıyla anan geçit varsa o), görünüş kitaplığı (tahta.json gorunusler ↔
    #      26-tahta-ciz.js R.* çizicileri; bilinmeyen görünüş yok), yönü kayıtta olmayan parçada uç yeri temsilî.
    h, n = [], 0
    import hashlib
    TRK = str.maketrans("çğıöşüÇĞİÖŞÜ", "cgiosuCGIOSU")
    bolge_ad = {b["bolge"]: b["kimlik"] for b in T.get("bolgeler") or []}
    ozet = model["meta"].get("kaynak_ozetleri") or {}
    for k, v in TB.items():
        n += 1
        bek = re.sub(r"[^a-z0-9]+", "-", (v.get("bolge") or "").translate(TRK).lower()).strip("-")
        if v.get("kimlik") != k or bek != k:
            h.append("tahta/%s.json: dosya adı / kimlik / bölge adı tutmuyor (%s, %s)" % (k, v.get("kimlik"), bek))
        if bolge_ad.get(v.get("bolge")) != k:
            h.append("tahta/%s.json: bölge %r 11 bölgeden biri değil" % (k, v.get("bolge")))
        if not isinstance(v.get("hazir"), bool):
            h.append("tahta/%s.json: hazır bayrağı true / false değil" % k)
        yol = os.path.join(TAHTA_DIZIN, k + ".json")
        if ozet.get("kablaj/kaynak/tahta/%s.json" % k) != hashlib.sha256(open(yol, "rb").read()).hexdigest()[:8]:
            h.append("tahta/%s.json: kaynak özetinde sha yok ya da eski" % k)
    BK = TK.get("bakislar") or {}
    if sorted(BK) != ["arkadan", "onden", "ustten"]:
        h.append("tahta.json bakışlar üç değil: %s" % sorted(BK))
    MG = (T.get("metinler") or {})
    MG = MG.get("gorunen") or MG
    for b in hazir:
        for kat in b["katlar"]:
            n += 1
            bk = kat.get("bakis") or {}
            tb = BK.get(bk.get("tur")) or {}
            if not tb:
                h.append("%s kat %s: bakış %r tanımsız" % (b["kimlik"], kat["kimlik"], bk.get("tur")))
                continue
            if (bk.get("ust"), bk.get("alt"), bk.get("cumle"), bk.get("yatay")) != (tb.get("ust"), tb.get("alt"), tb.get("cumle"), tb.get("yatay")):
                h.append("%s kat %s: çerçeve yazıları bakıştan değil" % (b["kimlik"], kat["kimlik"]))
            sol_ad, sag_ad = (MG.get("yan_ad_sol"), MG.get("yan_ad_sag")) if bk.get("yatay", 1) > 0 else (MG.get("yan_ad_sag"), MG.get("yan_ad_sol"))
            if sol_ad not in (bk.get("sol") or "") or sag_ad not in (bk.get("sag") or ""):
                h.append("%s kat %s: ekranın solu / sağı bakışa göre değil (%s / %s)" % (b["kimlik"], kat["kimlik"], bk.get("sol"), bk.get("sag")))
            if bool(bk.get("ters_cevir")) != (bk.get("tur") == "ustten"):
                h.append("%s kat %s: 'ters çevir' sözü yalnız üstten bakışta olmalı" % (b["kimlik"], kat["kimlik"]))
            # geometri: yerinde (rafta değil) iki parçanın ekran sırası robot ekseninin bakışa göre yönüyle aynı
            pl = sorted([p for p in b["parcalar"] if p["kat"] == kat["kimlik"] and not p["yer"]["raf"]], key=lambda p: p["x"])
            for p, q in zip(pl, pl[1:]):
                n += 1
                d = (q["konum_merkez"]["x"] - p["konum_merkez"]["x"]) * bk.get("yatay", 1)
                if abs(d) > 40 and q["x"] - p["x"] > 40 and d < 0:
                    h.append("%s kat %s: %s / %s ekranda bakışın tersine dizili" % (b["kimlik"], kat["kimlik"], p["ad"], q["ad"]))
        G = {g["kimlik"]: g for g in b["gecitler"]}
        for g in b["gecitler"]:
            n += 1
            sn = g.get("sinif")
            if sn not in ("kayit", "ayni-plaka", "bilinmiyor"):
                h.append("%s geçit %s: sınıf %r" % (b["kimlik"], g["kimlik"], sn))
            elif sn == "kayit" and not g.get("kayit_gecis"):
                h.append("%s geçit %s: kayıt sınıfı ama kayıttaki geçiş adı yok" % (b["kimlik"], g["kimlik"]))
            elif sn != "kayit" and g.get("kayit_gecis"):
                h.append("%s geçit %s: kayıttaki geçiş adı var ama sınıf %s" % (b["kimlik"], g["kimlik"], sn))
            elif sn == "ayni-plaka" and (not g.get("dayanak") or g.get("katlar_arasi")):
                h.append("%s geçit %s: aynı plaka dayanaksız ya da katlar arası" % (b["kimlik"], g["kimlik"]))
        ka = [g for g in b["gecitler"] if g.get("katlar_arasi")]
        for t in b["teller"]:
            kul = [s_["gecit"] for s_ in t["yol"] if s_.get("gecit") and G.get(s_["gecit"], {}).get("katlar_arasi")]
            if not kul:
                continue
            n += 1
            adli = [g["kimlik"] for g in ka if t["kablo"] in (g.get("kablolar") or [])]
            if adli and set(kul) - set(adli):
                h.append("%s: kat geçişi %s, kabloyu anan geçit %s" % (t["damar"], kul, adli))
        for p in b["parcalar"]:
            n += 1
            if p["port_temsili"] != (not p.get("yon") and p["gorunus"] != "bara"):
                h.append("%s: uç yeri temsilî bayrağı yönle tutmuyor" % p["ad"])
    js = open(os.path.join(SABLON_DIZIN, "26-tahta-ciz.js"), encoding="utf-8").read()
    R = set(re.findall(r"R\.([A-Za-z_]\w*)\s*=\s*function", js)) | set(re.findall(r'R\["([^"]+)"\]\s*=\s*function', js))
    GR = TK.get("gorunusler") or {}
    for g, wh in GR.items():
        n += 1
        if g not in R:
            h.append("görünüş %s: tahta.json'da var, 26-tahta-ciz.js'de R.%s çizicisi yok" % (g, g))
        if not (isinstance(wh, list) and len(wh) == 2 and all(isinstance(x, (int, float)) and x > 0 for x in wh)):
            h.append("görünüş %s: boyut [en, boy] değil" % g)
    for b in hazir:
        for p in b["parcalar"]:
            n += 1
            if p["gorunus"] not in GR or p["gorunus"] not in R:
                h.append("%s: görünüş %r kitaplıkta yok" % (p["ad"], p["gorunus"]))
    # hazır olmayan bölge dosyası da sınanır: parça kümesi bölgenin kayıttaki parçaları, görünüşler kitaplıkta, geçit yeri dosyanın katında
    hz_kim = {b["kimlik"] for b in hazir}
    for k, v in TB.items():
        if k in hz_kim:
            continue
        n += 1
        kayit = {p["ad"] for p in model["parcalar"] if (p.get("konum") or {}).get("bolge") == v.get("bolge")}
        if set(v.get("parcalar") or {}) != kayit:
            h.append("tahta/%s.json (hazır değil): parça kümesi bölgenin kayıttaki parçaları değil (eksik %s, fazla %s)"
                     % (k, sorted(kayit - set(v.get("parcalar") or {})), sorted(set(v.get("parcalar") or {}) - kayit)))
        for ad, cfg in (v.get("parcalar") or {}).items():
            if (cfg or {}).get("gorunus") not in GR or (cfg or {}).get("gorunus") not in R:
                h.append("tahta/%s.json (hazır değil): %s görünüşü %r kitaplıkta yok" % (k, ad, (cfg or {}).get("gorunus")))
        kt = {x.get("kimlik") for x in v.get("katlar") or []}
        for g in v.get("gecitler") or []:
            if set(g.get("yer") or {}) - kt:
                h.append("tahta/%s.json (hazır değil): geçit %s yeri bilinmeyen katta" % (k, g.get("kimlik")))
    sina("T11 çok bölge: bölge dosyası (ad = kimlik, sha), bakış ve sağ / sol, 'ters çevir' yalnız üstten, geçit sınıfı, tel başına kat geçidi, görünüş kitaplığı, uç yeri temsilî, hazır olmayan dosyanın parça / görünüş / geçit katı", h, n)


def _durak_sirasi(model):
    """Kapı sırası eki (bağımsız hesap; uret.py'yi kullanmaz): aküden enerjili, ilk enerji kapısından sonraki kapıda kapı ölçümünden SONRA takılan
    uçlar. Kayıt (kaynak/sira.json): aşamanın sira_gerekcesi'nde ilk ölçüm sözünden ("ölçül…") sonra adı geçen ve aşamanın tamamlanacak_uclar
    listesinde olan (kablo, taraf). Aşama 11: "… regülatör çıkışı ölçülür; enerji kesilip H02 ve G21 ekrana takılır" → G21 B, H02 B.
    Dönüş {kapı no: sıralı uç anahtarları}; boş liste yazılmaz."""
    T = model.get("tahta") or {}
    U = T.get("uclar") or {}
    ie = (T.get("ilk_enerji") or {}).get("kapi_no")
    A = {a["no"]: a for a in json.load(open(SIRA, encoding="utf-8"))["asamalar"]}
    r = {}
    for g in model["kapilar"]:
        if not g.get("enerji_var") or ie is None or g["no"] <= ie:
            continue
        a = A.get(g["asama_no"]) or {}
        sg = a.get("sira_gerekcesi") or ""
        m = re.search("ölçül", sg)
        if not m:
            continue
        son = sg[m.start():]
        tl = [t for t in a.get("tamamlanacak_uclar") or [] if re.search(r"(^|[^A-Z0-9])%s([^0-9]|$)" % re.escape(t["kablo"]), son)]
        l = sorted(an for an, v in U.items() if v.get("asama") == g["asama_no"] and
                   any(t["kablo"] == v.get("kablo") and t["taraf"] == v.get("taraf") for t in tl))
        if l:
            r[g["no"]] = l
    return r


def _durak_denetle(b, no, sonra):
    """Hazır tahtada kapı N durağının sırası: bu tahtada kapıdan sonra takılan uç varsa tek durak kapı adımı; ölçüm adımları ondan önce;
    kapıdan sonra takılan uç adımları kapı ve ölçüm adımlarından sonra; aşamanın öbür (karar beklemeyen) uç adımları önce. Hata listesi."""
    ad = b["adimlar"]
    burada = sorted(u["anahtar"] for a in ad if a["tur"] == "uc" for u in a["uclar"] if u["anahtar"] in sonra)
    if not burada:
        return []
    kd = [a for a in ad if a["tur"] == "kapi" and a.get("kapi_no") == no]
    if len(kd) != 1 or not kd[0].get("durak"):
        return ["%s: kapı %d sonrası uçlar bu tahtada, durak kapı adımı %d tane (1 olmalı)" % (b["kimlik"], no, len(kd))]
    h, ka = [], kd[0]
    ol = [a["no"] for a in ad if a["tur"] == "olcum" and a.get("kapi_no") == no]
    if sorted(ka.get("sonra") or []) != burada:
        h.append("%s adım %d: kapı adımının sonraki uç listesi %s, tahtada %s" % (b["kimlik"], ka["no"], ka.get("sonra"), burada))
    if [x["no"] for x in ka.get("olcum_adimlari") or []] != ol:
        h.append("%s adım %d: kapı adımının ölçüm adımı listesi tahtadakiyle aynı değil" % (b["kimlik"], ka["no"]))
    if any(o > ka["no"] for o in ol):
        h.append("%s: kapı %d ölçüm adımı kapı adımından sonra" % (b["kimlik"], no))
    ust, alt = max([ka["no"]] + ol), min([ka["no"]] + ol)
    for a in ad:
        if a["tur"] != "uc" or a.get("asama") != ka.get("asama"):
            continue
        sm = any(u["anahtar"] in sonra for u in a["uclar"])
        if sm and a["no"] < ust:
            h.append("%s adım %d: kapı %d ölçümünden sonra takılacak uç kapı / ölçüm adımından önce" % (b["kimlik"], a["no"], no))
        if not sm and not a.get("karar") and a["no"] > alt:
            h.append("%s adım %d: kapı %d öncesi uç kapı / ölçüm adımından sonra" % (b["kimlik"], a["no"], no))
    return h


def kapi_sirasi_ornegi(model):
    """T12. Kapı sırası eki örneği: sinama/gogus-ornek.json (gerçek göğüs tahtası değil; rehbere girmez) geçici bir kopyada kaynak/tahta/gogus.json
    olarak konur. uret.py çıkış 0, durak sırası (_durak_denetle), tahta_sina.js --bolge gogus hatasız; iki bozma (kapıdan sonraki uç kapının önüne,
    ölçüm adımı ekran uçlarının arkasına) üretimi durdurur. Gerçek model ve index.html örneği taşımaz. Geçici klasör sonunda silinir."""
    import shutil, subprocess, tempfile
    h, n = [], 0
    ornek = os.path.join(KOK, "sinama", "gogus-ornek.json")
    node = shutil.which("node")
    ad = "T12 kapı sırası örneği: göğüs kapı 11 durağı geçici kopyada üretilir, sırası ve sayfaları sınanır, iki bozma üretimi durdurur, örnek rehbere girmez"
    if not os.path.isfile(ornek):
        sina(ad, ["sinama/gogus-ornek.json yok"], 0)
        return
    ham = open(ornek, encoding="utf-8").read()
    isaret = json.loads(ham).get("aciklama", "")[:40]
    n += 2
    if isaret and isaret in json.dumps(model, ensure_ascii=False):
        h.append("sınama örneği gerçek modelde")
    if isaret and os.path.isfile(HTML) and isaret in open(HTML, encoding="utf-8").read():
        h.append("sınama örneği index.html'de")
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    gecici = tempfile.mkdtemp(prefix="kapi-sirasi-")
    try:
        kab = os.path.join(gecici, "Robot", "kablaj")
        shutil.copytree(KOK, kab, ignore=shutil.ignore_patterns("index.html", "veri", "__pycache__"))
        os.makedirs(os.path.join(kab, "veri"))
        os.makedirs(os.path.join(gecici, "Robot", "planlama", "adim3"))
        shutil.copy2(KABLOLAR, os.path.join(gecici, "Robot", "planlama", "adim3", "kablolar.json"))
        hedef = os.path.join(kab, "kaynak", "tahta", "gogus.json")
        shutil.copy2(ornek, hedef)

        def uret():
            return subprocess.run([sys.executable, os.path.join(kab, "uret.py")], capture_output=True, timeout=900, cwd=kab, env=env)

        c = uret()
        n += 1
        if c.returncode != 0:
            cik = c.stdout.decode("utf-8", "replace") + c.stderr.decode("utf-8", "replace")
            h.append("örnek: uret.py çıkış %d: %s" % (c.returncode, " | ".join(cik.strip().splitlines()[-3:])))
        else:
            m2 = json.load(open(os.path.join(kab, "veri", "model.json"), encoding="utf-8"))
            b = next((x for x in m2["tahta"]["bolgeler"] if x.get("kimlik") == "gogus"), None)
            DS = _durak_sirasi(m2)
            n += 1
            if not b or not b.get("hazir") or not any(a.get("durak") for a in b["adimlar"]):
                h.append("örnek: göğüs tahtası hazır değil ya da durak kapı adımı yok")
            else:
                for no, l in sorted(DS.items()):
                    n += 1
                    h += ["örnek: " + x for x in _durak_denetle(b, no, l)]
            if not node:
                h.append("node bulunamadı: örnek tahta_sina.js ile sınanamadı")
            else:
                c2 = subprocess.run([node, os.path.join(kab, "tahta_sina.js"), "--bolge", "gogus"], capture_output=True, timeout=1800, cwd=kab)
                try:
                    r = json.loads(c2.stdout.decode("utf-8"))
                    n += r.get("sinama", 0)
                    h += ["örnek tahta_sina: " + x for x in r.get("hatalar", [])]
                    if c2.returncode and not r.get("hatalar"):
                        h.append("örnek tahta_sina.js çıkış %d" % c2.returncode)
                except ValueError:
                    h.append("örnek tahta_sina.js çıktısı okunamadı: %s" % c2.stderr.decode("utf-8", "replace")[-200:])
        # bozmalar: üretim durmalı (HATA)
        bozma = (("kapıdan sonra takılan uç kapının önünde (uc_sonra H02 B → AU3 B)",
                  lambda v: v.__setitem__("uc_sonra", OrderedDict([("u:H02.1b", "u:AU3.1b")]))),
                 ("ölçüm adımı ekran ucunun arkasında (yer H02 B sonrası)",
                  lambda v: v["olcum_adimi"]["11"][0].__setitem__("yer", OrderedDict([("uc", "u:H02.1b"), ("konum", "sonra")]))))
        for bad, f in bozma:
            v = json.loads(ham, object_pairs_hook=OrderedDict)
            f(v)
            with open(hedef, "w", encoding="utf-8", newline="") as fh:
                fh.write(json.dumps(v, ensure_ascii=False, indent=1).replace("\n", "\r\n") + "\r\n")
            c = uret()
            n += 1
            cik = c.stdout.decode("utf-8", "replace") + c.stderr.decode("utf-8", "replace")
            if c.returncode == 0:
                h.append("örnek bozması (%s): üretim durmadı" % bad)
            elif "HATA" not in cik:   # durdu ama doğrulama hatası yazmadan (çökme): bozmayı söylemiyor
                h.append("örnek bozması (%s): üretim doğrulama hatası (HATA) yazmadan durdu: %s" % (bad, " | ".join(cik.strip().splitlines()[-2:])))
    except Exception as x:  # noqa: BLE001 — sınama aracı hatası da kaldı sayılır
        h.append("T12 çalışmadı: %s" % x)
    finally:
        shutil.rmtree(gecici, ignore_errors=True)
    sina(ad, h, n)


def _th_dizgeler(o, yol):
    out = []
    _tum_dizgeler(o, yol, out)
    return out


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        try:
            sys.stdout.reconfigure(encoding="utf-8")
        except Exception:
            pass
    sys.exit(main())
