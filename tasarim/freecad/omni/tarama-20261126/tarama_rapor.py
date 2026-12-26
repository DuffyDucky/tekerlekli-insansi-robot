# 26.11.2026 tam carpisma taramasi raporu: yeni carpisma-sonuc.json (omni) ile 21.11 yedegini (lastik on teker) karsilastirir.
# 8 bolum 26.11'de tam_tarama_surucu.py ile kostu (ilerleme.json, islemci.csv); omuz 27.11'de parcali kostu
# (omuz_parca_surucu.py, omuz-parca/ilerleme.json + surucu.log) ve omuz_parca_birlestir.py ile birlestirildi.
# Cikti: ../tam-tarama-20261126.html ve ../tam-tarama-20261126-ozet.json (23.11 rapor.html'in yaninda).
# Kullanim: python tarama_rapor.py
import os, sys, re, csv, json, html, datetime

BURASI = os.path.dirname(os.path.abspath(__file__))
FCDIR = os.path.abspath(os.path.join(BURASI, "..", ".."))
sys.path.insert(0, FCDIR)
import carpisma_kos as CK

YENI = json.load(open(os.path.join(FCDIR, "carpisma-sonuc.json"), encoding="utf-8"))
ESKI = json.load(open(os.path.join(BURASI, "yedek-oncesi", "carpisma-sonuc.json"), encoding="utf-8"))
ILER = json.load(open(os.path.join(BURASI, "ilerleme.json"), encoding="utf-8"))
OUT_HTML = os.path.join(BURASI, "..", "tam-tarama-20261126.html")
OUT_JSON = os.path.join(BURASI, "..", "tam-tarama-20261126-ozet.json")
PARCA_DIR = os.path.join(BURASI, "omuz-parca")
PARCALI = ("omuz",)                      # 27.11'de omuz_parca_surucu.py ile parcali kosan bolumler
AFFINITY_ZAMAN = "2026-11-26T17:02"      # 26.11: islemci.csv'de yukun dustugu dakika (17:02:05); cekirdek sinirlamasi elle not edilmisti, kosu verisinde ve oturum kayitlarinda kaydi yok. Yalniz cpu_sonra diliminin baslangici.
GUC_PLANI = "prizde işlemci üst sınırı %99 (turbo kapalı; 27.11'de <code>powercfg</code> ile okundu, koşu sırasında kaydedilmedi)"


def oku_json(p):
    try:
        return json.load(open(p, encoding="utf-8"))
    except Exception:
        return None


def oku_satir(p):
    try:
        return open(p, encoding="utf-8").read().splitlines()
    except Exception:
        return []


def omuz_parcali():
    """27.11 parcali omuz kosusu: omuz-parca/ilerleme.json + surucu.log + omuz_parca_ayar.json'dan."""
    op = oku_json(os.path.join(PARCA_DIR, "ilerleme.json")) or {}
    P = op.get("parcalar") or []
    if not P:
        return None
    log = "\n".join(oku_satir(os.path.join(PARCA_DIR, "surucu.log")))
    ayar = oku_json(os.path.join(BURASI, "omuz_parca_ayar.json")) or {}
    t = datetime.datetime.fromisoformat
    bas, son = op.get("surucu_baslangic"), max(p["bitis"] for p in P if p.get("bitis"))
    mola = [p["mola_s"] for p in P if p.get("mola_s")]
    tepe = [p["tepe_c"] for p in P if p.get("tepe_c") is not None]
    cpu = [float(x) for x in re.findall(r"\| cpu ([\d.]+)%", log)]
    return dict(baslangic=bas, bitis=son, duvar_dk=round((t(son) - t(bas)).total_seconds() / 60, 1),
                parca=len(P), biten_parca=op.get("biten_parca"), poz=sum(p["son"] - p["bas"] for p in P),
                parca_boylari=sorted(set(p["son"] - p["bas"] for p in P), reverse=True),
                hatali=[p["ad"] for p in P if p.get("durum") != "tamam" or p.get("rc") != 0],
                tekrar=[p["ad"] for p in P if (p.get("deneme") or 1) > 1],
                net_dk=round(sum(p.get("net_s") or 0 for p in P) / 60, 1), mola_dk=round(sum(mola) / 60, 1),
                mola_sayisi=len(mola), mola_en_az_s=min(mola) if mola else None,
                bayat_molalar=[(p["ad"], p.get("mola_s")) for p in P if p.get("izleyici_bayat")],
                aski=sum(p.get("aski_sayisi") or 0 for p in P), tepe_c=[min(tepe), max(tepe)] if tepe else None,
                tepe_bellek_mb=max((p.get("tepe_bellek_mb") or 0) for p in P),
                maske=sorted(set(re.findall(r"cekirdek maskesi (0x[0-9a-fA-F]+)", log))),
                oncelik=sorted(set(re.findall(r"oncelik ([A-Z_]+)", log))),
                mola_ayar_en_az_s=ayar.get("mola_en_az_sn"), askiya_al_c=ayar.get("askiya_al_c"),
                hepsi_bitti="HEPSI BITTI" in log, log_cpu_tepe=max(cpu) if cpu else None)


def kosu_26_11():
    """26.11 eski surucu kosusu: biten bolumlerin duvar suresi, yarim kalanlar, islemci.csv dilimleri."""
    t = datetime.datetime.fromisoformat
    bol = ILER.get("bolumler", {})
    biten = {b: v for b, v in bol.items() if v.get("bitis")}
    r = dict(biten=list(biten), yarim=[b for b in bol if b not in biten], surucu_baslangic=ILER.get("surucu_baslangic"),
             son_olcum=g(ILER, "son_olcum", "zaman"), duvar_dk=None, ilk=None, son=None, omuz_log=None, cpu_sonra=None)
    try:
        r["ilk"] = min(v["baslangic"] for v in biten.values())
        r["son"] = max(v["bitis"] for v in biten.values())
        r["duvar_dk"] = round((t(r["son"]) - t(r["ilk"])).total_seconds() / 60, 1)
    except Exception:
        pass
    m = re.findall(r"(omuz_s\w+) (\d+)/(\d+) poz", "\n".join(oku_satir(os.path.join(BURASI, "log", "carpisma-omuz.log"))))
    if m:
        r["omuz_log"] = "%s %s/%s" % m[-1]
    try:   # affinity'den sonraki tam dakikadan 8 bolumun bitisine kadar toplam yuk dilimi
        a, b = t(AFFINITY_ZAMAN) + datetime.timedelta(minutes=1), t(r["son"])
        v = sorted(float(x[1]) for x in list(csv.reader(open(os.path.join(BURASI, "islemci.csv"), encoding="utf-8")))[1:]
                   if x and x[1] and a <= t(x[0]) < b)
        q = lambda f: v[min(len(v) - 1, int(f * len(v)))]
        r["cpu_sonra"] = dict(aralik="%s..%s" % (a.strftime("%H:%M"), b.strftime("%H:%M")), p10=q(.1), p90=q(.9), en_cok=v[-1], n=len(v))
    except Exception:
        pass
    return r


def g(d, *yol, vars=None):
    for k in yol:
        if not isinstance(d, dict) or k not in d:
            return vars
        d = d[k]
    return d


def satirlar(s):
    """Bolum bazinda sayilar (toplam cakisma, eklem araliginda cakisma)."""
    r = []
    for t in ("sag", "sol"):
        o = g(s, "tarama", "omuz_" + t) or {}
        r.append(("omuz_" + t + " tarama", o.get("cakisan_poz"), o.get("eklem_araliginda_cakisan"), o.get("poz_sayisi")))
    for t in ("sag", "sol"):
        k = g(s, "kol_tarama", t) or {}
        r.append(("kol_" + t, (k.get("cakisan_tam_poz_aralikta", 0) + k.get("cakisan_tam_poz_aralik_disi", 0)),
                  k.get("cakisan_tam_poz_aralikta", 0) + k.get("cakisan_alt_poz_aralikta", 0), k.get("tam_olcum")))
    kk = s.get("kol_kol") or {}
    r.append(("kol x kol", kk.get("cakisan"), kk.get("cakisan"), kk.get("poz_cifti")))
    kt = g(s, "toplam", "kafa") or {}
    r.append(("kafa (sabit + iki kol)", kt.get("toplam"), kt.get("eklem_araliginda"), None))
    tt = g(s, "toplam", "taban") or {}
    r.append(("taban (kol x taban)", tt.get("toplam"), tt.get("eklem_araliginda"), None))
    r.append(("ev pozu (statik)", len(s.get("ev_pozu_cakisma") or []), len(s.get("ev_pozu_cakisma") or []), None))
    return r


def aralikta_cakismalar(s):
    out = []
    for t in ("sag", "sol"):
        for c in (g(s, "kol_tarama", t, "cakismalar_aralikta") or []):
            out.append(("kol_" + t, c))
        for c in (g(s, "kafa_tarama", "kol", t, "cakismalar_aralikta") or []):
            out.append(("kafa x kol_" + t, c))
        for c in (g(s, "taban_tarama", "kol", t, "cakismalar") or []):
            if c.get("aralikta"):
                out.append(("taban x kol_" + t, c))
    for c in (g(s, "kafa_tarama", "sabit", "cakisma_aralikta") or []):
        out.append(("kafa sabit", c))
    for c in (s.get("ev_pozu_cakisma") or []):
        out.append(("ev pozu", c))
    for t in ("sag", "sol"):
        o = g(s, "tarama", "omuz_" + t) or {}
        if o.get("eklem_araliginda_cakisan"):
            out.append(("omuz_" + t, "eklem araliginda %s poz" % o["eklem_araliginda_cakisan"]))
    return out


def omni_gecen(s):
    """Sonuc metninde omni / adaptor parca adi gecen cakisma kayitlari."""
    bul = []

    def gez(d, yol):
        if isinstance(d, dict):
            for k, v in d.items():
                gez(v, yol + [str(k)])
        elif isinstance(d, list):
            for i, v in enumerate(d):
                gez(v, yol + [str(i)])
        elif isinstance(d, str):
            low = d.lower()
            if ("omni" in low or "adapt" in low) and any("cakism" in y for y in yol):
                bul.append(("/".join(yol), d))
    gez(s, [])
    return bul


def taban_bosluk(s):
    r = {}
    for t in ("sag", "sol"):
        for kat, v in (g(s, "taban_tarama", "kol", t, "en_kucuk_aralikta") or {}).items():
            r[(t, kat)] = v
    return r


def statik_taban(s):
    return {m: (len(v.get("cakisma") or []), v.get("temas"), v.get("en_kucuk_bosluk_mm") if "en_kucuk_bosluk_mm" in v else v.get("bosluk_mm"))
            for m, v in (g(s, "taban_tarama", "statik") or {}).items()}


e = lambda x: html.escape(str(x))
sy, se = satirlar(YENI), satirlar(ESKI)
ar = aralikta_cakismalar(YENI)
om = omni_gecen(YENI)
tby, tbe = taban_bosluk(YENI), taban_bosluk(ESKI)
sty, ste = statik_taban(YENI), statik_taban(ESKI)
kontrol = CK.eskime_metni() or "guncel: izlenen %d dosyanin ozetleri kayitla ayni" % len(CK.kaynak_listesi())
tek = YENI.get("tek_kosu")
hukum = "GEÇER" if (tek and not ar and YENI["toplam"]["eklem_araliginda"] == 0) else "GEÇMEZ / İNCELE"
K26, OP = kosu_26_11(), omuz_parcali()
sure_duvar = dict(gun_26_11_biten_bolumler=K26["duvar_dk"], gun_27_11_omuz_parcali=(OP or {}).get("duvar_dk"))

ozet = dict(tarih="2026-11-26", bitis_tarihi=max(x for x in (K26.get("son"), (OP or {}).get("bitis")) if x)[:10], hukum=hukum, kosu=sorted(set(v["kosu"] for v in YENI["bolumler"].values() if v.get("kosu"))),
            tek_kosu=tek, toplam_yeni=YENI["toplam"], toplam_eski_21_11=ESKI["toplam"], eklem_araliginda_cakisma_kayitlari=ar,
            omni_adi_gecen_cakisma=om, kontrol=kontrol, duvar_suresi_dk=sure_duvar, kosu_26_11=K26, omuz_parcali_27_11=OP,
            tepe_toplam_cpu=ILER.get("tepe_toplam_cpu"),
            tepe_surec_cpu=ILER.get("tepe_surec_cpu"), tepe_ws_mb=ILER.get("tepe_ws_mb"),
            tepe_cpu_ws_notu="tepe_toplam_cpu / tepe_surec_cpu / tepe_ws_mb: 26.11 tam_tarama_surucu.py olcumu (ilerleme.json, "
                             "islemci.csv); omuz degerleri 26.11'de yarim kalan omuz surecine ait, 27.11 parcali kosuya degil",
            bolum_sureleri_s={b: v.get("sure_s") for b, v in YENI["bolumler"].items()},
            kutle_toplam_g=YENI.get("kutle_toplam_g"), birlestirme_notu=YENI.get("birlestirme_notu"),
            taban_kol_en_kucuk_bosluk_mm={"%s/%s" % k: v.get("bosluk_mm") for k, v in tby.items()},
            taban_kol_en_kucuk_bosluk_mm_eski={"%s/%s" % k: v.get("bosluk_mm") for k, v in tbe.items()})
json.dump(ozet, open(OUT_JSON, "w", encoding="utf-8"), ensure_ascii=False, indent=1)

H = ["<!doctype html><html lang='tr'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>",
     "<title>Lale tam çakışma taraması 26–27.11.2026</title><style>",
     ":root{--bg:#fff;--fg:#1d1d1f;--mut:#666;--ln:#ddd;--ok:#1e7d43;--no:#b3261e}",
     "@media (prefers-color-scheme:dark){:root{--bg:#161618;--fg:#eee;--mut:#aaa;--ln:#333;--ok:#5fd08a;--no:#ff8a80}}",
     "body{background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,sans-serif;max-width:1000px;margin:0 auto;padding:16px}",
     "table{border-collapse:collapse;width:100%;margin:8px 0 18px;font-size:14px}td,th{border-bottom:1px solid var(--ln);padding:4px 6px;text-align:left}",
     ".ok{color:var(--ok);font-weight:600}.no{color:var(--no);font-weight:600}.m{color:var(--mut);font-size:13px}",
     ".k{overflow-x:auto}</style></head><body>",
     "<h1>Lale: tam çakışma taraması (omni sonrası), 26–27.11.2026</h1>",
     "<p class='m'>23.11 omni raporunun (<a href='rapor.html'>rapor.html</a>) koşulu (1): resmî tam tarama. Yöntem: <code>carpisma_kos.py</code> ile aynı "
     "(9 bölüm ayrı freecadcmd süreçlerinde: 8'i <code>carpisma.py</code> ile, omuz <code>tarama-20261126/omuz_parca.py</code> ile; bu betik "
     "<code>carpisma.py</code>'nin ön kısmını çalıştırır ve omuz bölümünün md5 ile kaynağa bağlı dilimli bir kopyasını koşar; ortak koşu kimliği, "
     "sonunda <code>birlestir()</code>). "
     "26.11'de sürücü <code>tarama-20261126/tam_tarama_surucu.py</code> iki zinciri paralel koştu (omuz tek başına, kalan 8 bölüm sırayla); "
     "8 bölüm bitti, omuz makine ani kapanınca yarım kaldı. Omuz 27.11'de aynı koşu kimliği ve aynı kaynakla, ısı yükünü bölmek için "
     "<code>omuz_parca_surucu.py</code> ile parça parça koştu ve <code>omuz_parca_birlestir.py</code> ile <code>carpisma-bolum/omuz.json</code>'a "
     "birleştirildi (ayrıntı: Koşu). "
     "CAD: dal <code>lale-duzeltme</code> <code>6e16361</code> (26.11 07:36; iki koşudan önce, sonrasında commit yok; tasarim/ ağacı 23.11'deki "
     "<code>c038ab3</code> ile aynı). Koşucu ve rapor betikleri (<code>tam_tarama_surucu.py</code>, <code>omuz_parca*.py</code>, "
     "<code>tarama_rapor.py</code>) çalışma ağacında, commit yok. "
     "Karşılaştırma: 21.11 tam taraması (lastik ön teker), yedeği <code>tarama-20261126/yedek-oncesi/</code>.</p>",
     "<h2>Hüküm: <span class='%s'>%s</span></h2>" % ("ok" if hukum == "GEÇER" else "no", e(hukum)),
     "<p>Toplam çakışma (eklem aralığı dışı dahil) <b>%s</b> (21.11: %s); <b>eklem aralığında %s</b> (21.11: %s). Tek koşu: %s. "
     "Kaynak kontrolü: %s.</p>" % (e(YENI["toplam"]["cakisma"]), e(ESKI["toplam"]["cakisma"]), e(YENI["toplam"]["eklem_araliginda"]),
                                    e(ESKI["toplam"]["eklem_araliginda"]), e(tek), e(kontrol)),
     "<div class='k'><table><tr><th>Bölüm</th><th>Çakışan (toplam) yeni</th><th>21.11</th><th>Eklem aralığında yeni</th><th>21.11</th><th>Poz / ölçüm</th></tr>"]
for (a, t1, r1, n1), (_, t0, r0, _n) in zip(sy, se):
    H.append("<tr><td>%s</td><td>%s</td><td>%s</td><td class='%s'>%s</td><td>%s</td><td>%s</td></tr>" % (
        e(a), e(t1), e(t0), "ok" if not r1 else "no", e(r1), e(r0), e(n1 if n1 is not None else "")))
H.append("</table></div>")
H.append("<h3>Eklem aralığında çakışma kayıtları</h3>")
H.append("<p>%s</p>" % ("yok" if not ar else "<br>".join(e(x) for x in ar)))
H.append("<h3>Omni / adaptör adı geçen çakışma kaydı</h3><p>%s</p>" % ("yok" if not om else "<br>".join(e(x) for x in om[:40])))
H.append("<h3>Kol × taban en küçük boşluk (eklem aralığında, mm)</h3><div class='k'><table><tr><th>Kol</th><th>Kategori</th><th>Yeni</th><th>21.11</th><th>Hedef parça</th><th>Kol pozu</th></tr>")
for k in sorted(set(tby) | set(tbe)):
    v1, v0 = tby.get(k, {}), tbe.get(k, {})
    H.append("<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>" % (
        e(k[0]), e(k[1]), e(v1.get("bosluk_mm")), e(v0.get("bosluk_mm")), e(v1.get("hedef")), e(v1.get("kol_poz"))))
H.append("</table></div>")
H.append("<h3>Taban ev pozu (taban × modüller)</h3><div class='k'><table><tr><th>Modül</th><th>Çakışma yeni</th><th>21.11</th><th>Temas yeni</th><th>21.11</th></tr>")
for m in sorted(set(sty) | set(ste)):
    a1, a0 = sty.get(m, (None,) * 3), ste.get(m, (None,) * 3)
    H.append("<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>" % (e(m), e(a1[0]), e(a0[0]), e(a1[1]), e(a0[1])))
H.append("</table></div>")
H.append("<p>Kütle toplam %s g (21.11: %s g); ağırlık merkezi %s (21.11: %s).</p>" % (
    e(YENI.get("kutle_toplam_g")), e(ESKI.get("kutle_toplam_g")), e(YENI.get("agirlik_merkezi")), e(ESKI.get("agirlik_merkezi"))))
H.append("<h3>Koşu</h3><div class='k'><table><tr><th>Bölüm</th><th>Süre (s, tarama)</th><th>Yükleme (s)</th><th>Tepe bellek (MB)</th><th>Tepe süreç CPU (% toplam kapasite)</th><th>Başlangıç</th><th>Bitiş</th></tr>")
for b, v in YENI["bolumler"].items():
    cpu_b = "ölçülmedi (27.11 parçalı)" if b in PARCALI else (ILER.get("tepe_surec_cpu") or {}).get(b)
    H.append("<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>" % (
        e(b), e(v.get("sure_s")), e(v.get("yukleme_s")), e(v.get("tepe_bellek_mb")), e(cpu_b),
        e(v.get("baslangic")), e(v.get("bitis"))))
H.append("</table></div>")
hh = lambda s: (s or "?")[11:19]
cs = K26.get("cpu_sonra") or {}
H.append("<p class='m'>26.11 (eski sürücü): sürücü başlangıcı %s; %d bölüm %s–%s arasında %s dk'da bitti. Yarım kalan bölüm: %s; makine ani kapandı "
         "(<code>ilerleme.json</code> son ölçüm %s, bitti=false; <code>log/carpisma-omuz.log</code> son ilerleme %s poz). "
         "En yüksek toplam işlemci yükü (5 sn örnek, tüm sistem) %%%s; ölçümler <code>tarama-20261126/islemci.csv</code>. "
         "İlk dakikalarda toplam %%90'a çıktı; yük 17:02:05'te %%77,7'den %%58,3'e düştü (<code>islemci.csv</code>). O sırada süreçlerin "
         "kullanabileceği çekirdek sayısının elle sınırlandığı not edilmişti, ama bunun koşu verisinde (<code>islemci.csv</code>, "
         "<code>ilerleme.json</code>, loglar) kaydı yok; aynı dakika içinde kol_sag bölümü de bittiği için (%s) düşüşün nedeni ayırt edilemiyor. "
         "Sonra (%s) örneklerin %%10–90 dilimi %%%s–%s, en çok %%%s.</p>" % (
             e(hh(K26["surucu_baslangic"])), len(K26["biten"]), e(hh(K26["ilk"])), e(hh(K26["son"])), e(K26["duvar_dk"]),
             e(", ".join(K26["yarim"]) or "Hiçbir bölüm"), e(hh(K26["son_olcum"])), e(K26["omuz_log"]),
             e(ILER.get("tepe_toplam_cpu")), e(hh(g(ILER, "bolumler", "kol_sag", "bitis"))),
             e(cs.get("aralik")), e(cs.get("p10")), e(cs.get("p90")), e(cs.get("en_cok"))))
if OP:
    H.append("<p class='m'>27.11 omuz (parçalı, <code>omuz-parca/surucu.log</code>, <code>omuz-parca/ilerleme.json</code>): %s–%s, duvar %s dk. "
             "%d/%s parça (%s poz; %s'er poz), her parça ayrı freecadcmd sürecinde; çekirdek maskesi %s (16 mantıksal çekirdeğin 8'i), öncelik %s. "
             "Parçaların net süresi toplam %s dk, %d mola toplam %s dk (en az %s sn; izleyici okunamadığı için sabit mola: %s). "
             "Isı askısı (eşik %s °C) %d kez tetiklendi; parça tepe sıcaklıkları (tsz0) %s–%s °C, tepe bellek %s MB; hatalı parça %s, tekrar %s. "
             "Güç planı: %s. Tablodaki omuz süresi ve yükleme 26 sürecin toplamıdır; başlangıç / bitiş ilk ve son parçanın içinden.</p>" % (
                 e(hh(OP["baslangic"])), e(hh(OP["bitis"])), e(OP["duvar_dk"]), OP["parca"], e(OP["biten_parca"]), e(OP["poz"]),
                 e(" / ".join(str(x) for x in OP["parca_boylari"])), e(", ".join(OP["maske"]) or "?"), e(", ".join(OP["oncelik"]) or "?"),
                 e(OP["net_dk"]), OP["mola_sayisi"], e(OP["mola_dk"]), e(OP["mola_en_az_s"]),
                 e("; ".join("%s sonrası %s sn" % x for x in OP["bayat_molalar"]) or "yok"),
                 e(OP["askiya_al_c"]), OP["aski"], e(OP["tepe_c"][0] if OP["tepe_c"] else "?"), e(OP["tepe_c"][1] if OP["tepe_c"] else "?"),
                 e(OP["tepe_bellek_mb"]), e(", ".join(OP["hatali"]) or "yok"), e(", ".join(OP["tekrar"]) or "yok"), GUC_PLANI))
H.append("<h3>Sınırlar</h3><ul>"
         "<li>Uçurum sensörü düzeni 3A (14 VL53L1X, 26.11) yalnız simülasyonda (<code>kod/fizik</code>); CAD'e işlenmedi, bu taramada yok.</li>"
         "<li>Göbek ölçüleri hâlâ TAHMİN (23.11 koşulu 2); tarama TAHMİN geometriyle koştu.</li>"
         "<li>Eklem aralığı dışı çakışmalar (omuz × kabuk sınır pozları vb.) 21.11'de de vardı; bilgi amaçlı.</li></ul>")
H.append("<p class='m'>Birleştirme notu (<code>carpisma_kos.birlestir()</code> kalıp metni): %s Düzeltme: \"tek seferlik\" ve \"sırayla\" "
         "omuz için geçerli değil; omuz 27.11'de %s ayrı süreçte parçalı koştu. Tek koşu sayılması ortak koşu kimliğine ve aynı kaynak "
         "özetlerine dayanır.</p></body></html>" % (e(YENI.get("birlestirme_notu")), e((OP or {}).get("parca", "?"))))
open(OUT_HTML, "w", encoding="utf-8").write("\n".join(H))
print("yazildi:", OUT_HTML, OUT_JSON, "| hukum:", hukum, "| aralikta:", len(ar), "| omni gecen:", len(om))
