"""Tek giriş: kümeleri üretir, kaldığı yerden sürer, `katalog.csv` yazar.

    %V% kod\\fizik\\veri\\uret.py --kume k1 --asama pilot --surec 1 [--sure-dk 9] [--sinav-ac]
    %V% kod\\fizik\\veri\\uret.py --kosu k1_c07_duz_V0_v025 --asama pilot [--cikti yol.npz]     # tek koşuyu yeniden üret
    %V% kod\\fizik\\veri\\uret.py --katalog --asama pilot                                        # yalnız kataloğu yaz

Her koşunun katalog satırı `<asama>/_satir/<koşu>.json`'da durur (iki süreç aynı dosyaya yazmasın); `katalog.csv` bunlardan
üretilir. `--asama tam` sınav çekilişlerini yalnız `--sinav-ac` ile üretir. Ders 7 sınaması (`ders7/sonf.sh`) yaşıyorsa durur."""

import argparse
import csv
import importlib
import json
import os
import subprocess
import sys
import time

import _yol
_yol.dusuk_oncelik()

MODUL = {"k1": "kume_hareket", "k2": "kume_motor", "k2b": "kume_motor_bozuk", "k3": "kume_gezinti", "k4": "kume_ariza",
         "k5": "kume_lidar_dur"}       # k5 yalnız --asama lidar_dur
ALANLAR = ["kosu", "kume", "bolum", "cekilis", "varyant", "sahne", "tohum", "deney", "sure_s", "yol_m", "temas_olay", "sonuc",
           "dosya", "boyut_B", "sha256", "icerik_ozeti", "sozlesme", "git_commit", "git_kirli", "mujoco", "parametreler", "etiketler",
           "uretim_s", "yeniden_uret"]
F = "kod/fizik/"
DIS_KAYNAK = [  # § 4: yeniden koşulmaz; yalnız nerede olduğu
    ("dis_ab_36", "A'dan B'ye 36 koşu", F + "gezinme/sonuc/senaryo_ab.csv"),
    ("dis_kayip_30", "kayıp robot 30 koşu", F + "gezinme/sonuc/senaryo_kayip.csv"),
    ("dis_harita_eskimesi", "kapı, eşya, insan, cam, menzil, gürültü, ölçek", F + "deneyler/harita_eskimesi/sonuc/SONUC.md"),
    ("dis_koridor_karisiklik", "koridor karışıklığı", F + "deneyler/koridor_karisiklik/sonuc_v3/ozet.json"),
    ("dis_labirent", "labirent keşfi", F + "kesif/BENIOKU.md"),
    ("dis_ucurum", "uçurum sensörü", F + "deneyler/testler-rapor.html")]


def kok(asama):
    return os.path.join(_yol.VERI_KOKU, asama)


def gorev_bul(asama, kosu):
    m = importlib.import_module(MODUL[kosu.split("_")[0]])
    return next(g for g in m.gorevler(asama) if g["id"] == kosu)


def kos(g, yol):
    """Bir görevi koş, yaz; katalog satırını döndür."""
    m = importlib.import_module(MODUL[g["kume"]])
    t0 = time.perf_counter()
    dz, ek, sonuc = m.kos(g)
    r = dz.kaydet(yol, dict(kume=g["kume"], kosu=g["id"], bolum=g["bolum"], cekilis=g["cekilis"], sonuc=sonuc, **ek))
    d, meta = r["diziler"], r["meta"]
    import numpy as np
    H = d["gercek_hareket"]
    return dict(kosu=g["id"], kume=g["kume"], bolum=g["bolum"], cekilis=g["cekilis"], varyant=dz.varyant_ad, sahne=dz.sahne_ad,
                tohum=g["tohum"], deney=json.dumps(g["deney"], ensure_ascii=False), sure_s=round(dz.t, 2),
                yol_m=round(float(np.hypot(np.diff(H[:, 0]), np.diff(H[:, 1])).sum()), 3), temas_olay=dz.temas_olay, sonuc=sonuc,
                boyut_B=r["boyut"], sha256=r["sha256"], icerik_ozeti=r["icerik"], sozlesme=meta["surum"],
                git_commit=meta["git"]["commit"], git_kirli=meta["git"]["kirli"], mujoco=meta["mujoco"],
                parametreler=json.dumps(meta["gercek_parametreler"]), etiketler=json.dumps(meta["etiketler"]),
                uretim_s=round(time.perf_counter() - t0, 1))


def _is(a):
    asama, g = a
    yol = os.path.join(kok(asama), g["kume"], g["id"] + ".npz")
    satir = os.path.join(kok(asama), "_satir", g["id"] + ".json")
    if os.path.exists(satir) and os.path.exists(yol):
        return None
    while _yol.bos_bellek_gb() < 3.0:
        print("bekliyor: boş bellek %.1f GB" % _yol.bos_bellek_gb(), flush=True)
        time.sleep(20)
    s = kos(g, yol)
    s["dosya"] = "%s/%s.npz" % (g["kume"], g["id"])
    s["yeniden_uret"] = "uret.py --kosu %s --asama %s" % (g["id"], asama)
    os.makedirs(os.path.dirname(satir), exist_ok=True)
    with open(satir + ".tmp", "w", encoding="utf-8") as f:
        json.dump(s, f, ensure_ascii=False)
    os.replace(satir + ".tmp", satir)
    return "%s %s sim %.0f s, üretim %.1f s, %.0f KB" % (s["kosu"], s["sonuc"], s["sure_s"], s["uretim_s"], s["boyut_B"] / 1024)


def satirlar(asama):
    d = os.path.join(kok(asama), "_satir")
    out = []
    for ad in sorted(os.listdir(d)) if os.path.isdir(d) else []:
        if ad.endswith(".json"):
            with open(os.path.join(d, ad), encoding="utf-8") as f:
                out.append(json.load(f))
    return out


def katalog_yaz(asama):
    S = satirlar(asama)
    yol = os.path.join(kok(asama), "katalog.csv")
    os.makedirs(kok(asama), exist_ok=True)
    with open(yol + ".tmp", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=ALANLAR)
        w.writeheader()
        w.writerows(S)
        for ad, ne, y in DIS_KAYNAK:
            w.writerow(dict(kosu=ad, kume="dis", bolum="dis kaynak", deney=ne, dosya=y, sonuc="yeniden koşulmadı"))
    os.replace(yol + ".tmp", yol)
    return yol, S


def ders7_yasiyor():
    if sys.platform != "win32":
        return False
    r = subprocess.run(["powershell", "-NoProfile", "-Command", "@(Get-CimInstance Win32_Process | Where-Object { $_.Name -eq "
                        "'bash.exe' -and $_.CommandLine -like '*ders7/sonf.sh*' }).Count"], capture_output=True, text=True)
    return r.stdout.strip() not in ("0", "")


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--kume", nargs="*", default=list(MODUL))
    ap.add_argument("--asama", choices=["pilot", "tam", "lidar_dur"], default="pilot")
    ap.add_argument("--surec", type=int, choices=[1, 2], default=1)
    ap.add_argument("--sure-dk", type=float, default=9.0)
    ap.add_argument("--kosu")
    ap.add_argument("--cikti")
    ap.add_argument("--katalog", action="store_true")
    ap.add_argument("--sinav-ac", action="store_true")
    a = ap.parse_args()
    if a.kosu:
        yol = a.cikti or os.path.join(kok("deneme"), a.kosu + ".npz")
        s = kos(gorev_bul(a.asama, a.kosu), yol)
        print(yol, s["sonuc"], s["icerik_ozeti"], "%.1f s" % s["uretim_s"])
        return 0
    if a.katalog:
        yol, S = katalog_yaz(a.asama)
        print(yol, len(S), "koşu", round(sum(s["boyut_B"] for s in S) / 1e6, 1), "MB")
        return 0
    if ders7_yasiyor():
        print("Ders 7 sınaması sürüyor (ders7/sonf.sh): üretim başlatılmadı")
        return 3
    G = [g for k in a.kume for g in importlib.import_module(MODUL[k]).gorevler(a.asama)]
    if not a.sinav_ac:
        G = [g for g in G if g["bolum"] != "sinav"]
    G = [g for g in G if not os.path.exists(os.path.join(kok(a.asama), "_satir", g["id"] + ".json"))]
    print("%d koşu kaldı, %d süreç" % (len(G), a.surec), flush=True)
    bas, bitti = time.time(), 0
    if a.surec == 1:
        ak = map(_is, [(a.asama, g) for g in G])
        havuz = None
    else:
        import multiprocessing as mp
        havuz = mp.Pool(a.surec, initializer=_yol.dusuk_oncelik)
        ak = havuz.imap_unordered(_is, [(a.asama, g) for g in G])
    for s in ak:
        bitti += 1
        if s:
            print("[%d/%d %.0f s] %s" % (bitti, len(G), time.time() - bas, s), flush=True)
        if time.time() - bas > a.sure_dk * 60:
            print("süre doldu; aynı komut kaldığı yerden sürer", flush=True)
            break
    if havuz is not None:
        havuz.terminate()
    yol, S = katalog_yaz(a.asama)
    print(yol, len(S), "koşu", round(sum(s["boyut_B"] for s in S) / 1e6, 1), "MB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
