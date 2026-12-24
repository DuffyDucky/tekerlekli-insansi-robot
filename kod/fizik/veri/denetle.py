"""Kayıt denetimi. Hata listesi boşsa geçer.

    %V% kod\\fizik\\veri\\denetle.py --asama pilot [--yeniden 5]      # çıkış kodu 0 = 0 hata

Kayıt başına: SHA-256 tutuyor, eski okuyucu açıyor, zamanlar hep artıyor, akış hızları beklenen (odo 10, tik / IMU 100, LiDAR 10
Hz), boş / sonsuz değer yok (tarama 0 = ölçüm yok ve komut NaN = komut gönderilmedi hariç), sayaç yolu ile gerçek yol makul,
ivmeölçer dururken ≈ 9,81. Küme düzeyinde: katalog ↔ dosya birebir; rastgele N koşu yeniden üretilince içerik özeti aynı."""

import argparse
import csv
import math
import os
import random
import sys

import _yol
_yol.dusuk_oncelik()
import numpy as np  # noqa: E402

from kaydedici import dosya_ozeti, icerik_ozeti  # noqa: E402

# (dizi, beklenen Hz, seri hat arızasında kesilebilir)
NAN_SERBEST = {"tahmin", "hedef", "komut", "komut_t", "seri_odo", "oneri_sonar"}


def _artan(ad, t, hata, kati=True):
    if len(t) > 1:
        f = np.diff(t)
        if (f <= 0).any() if kati else (f < 0).any():
            hata.append("%s: zaman artmıyor (dizin %d)" % (ad, int(np.argmin(f))))


def _hiz(ad, t, hz, hata, pay=0.02):
    if len(t) > 5:
        o = (len(t) - 1) / (t[-1] - t[0])
        if abs(o / hz - 1) > pay:
            hata.append("%s: %.2f Hz, beklenen %g" % (ad, o, hz))
        if np.diff(t).max() > 2.5 / hz:
            hata.append("%s: %.2f s boşluk" % (ad, np.diff(t).max()))


def beklenen_patinaj(m):
    """Rampada ön tekerin gereken T/N oranı µ'den büyükse gerekçe, değilse None.
    Dört teker eşit çeker (sin θ / 4); teker başına ön yük payı 0,236 cos θ - 0,72 sin θ (dunya.teker_yukleri ile ölçüldü:
    0 / 5 / 10°'de 0,236 / 0,173 / 0,110). Sayaç ön tekerde: ön kayınca sayaç gerçek yolu göstermez."""
    d = m.get("deney") or {}
    if d.get("tur") != "rampa":
        return None
    th, mu = math.radians(d["egim_derece"]), m["gercek_parametreler"]["teker_zemin_surtunme"]
    gerek = math.sin(th) / 4 / (0.236 * math.cos(th) - 0.72 * math.sin(th))
    return "ön teker T/N %.2f > µ %.2f" % (gerek, mu) if gerek > mu else None


def kayit_denetle(yol, satir=None):
    """Tek kayıt -> hata listesi."""
    from gezinme.duzenek import kayit_oku
    hata = []
    if satir is not None and dosya_ozeti(yol) != satir["sha256"]:
        hata.append("SHA-256 tutmuyor")
    try:
        m, d = kayit_oku(yol)                       # ESKİ okuyucu: geriye uyum her kayıtta sınanır
    except Exception as h:
        return hata + ["açılmıyor: %r" % h]
    if satir is not None and icerik_ozeti(d) != satir["icerik_ozeti"]:
        hata.append("içerik özeti tutmuyor")
    for k in ("t", "gercek", "odo", "tahmin", "komut", "olculen", "temas", "mod", "hedef", "seri_odo", "komut_t", "olay",
              "oneri_t", "oneri_tik_100hz", "oneri_imu", "gercek_t", "gercek_hareket", "gercek_tork"):
        if k not in d:
            return hata + ["alan yok: " + k]
    for k, a in d.items():
        if a.dtype.kind != "f":
            continue
        if np.isinf(a).any():
            hata.append("%s: sonsuz değer" % k)
        if k not in NAN_SERBEST and np.isnan(a).any():
            hata.append("%s: boş (NaN) değer" % k)
    if np.isnan(d["seri_odo"][:, :4]).any():
        hata.append("seri_odo: boş değer")
    if hata:
        return hata
    n = len(d["t"])
    for k in ("gercek", "odo", "tahmin", "komut", "komut_t", "olculen", "temas", "mod", "hedef"):
        if len(d[k]) != n:
            hata.append("%s: %d satır, t %d" % (k, len(d[k]), n))
    if len(d["oneri_t"]) != len(d["oneri_imu"]) or len(d["oneri_t"]) != len(d["oneri_tik_100hz"]):
        hata.append("oneri_*: boylar farklı")
    # taranan arıza koşullarının bilerek kestiği akışlar
    ariza = (m.get("deney") or {}).get("ariza", "").removeprefix("sonar_kapali_")
    kt = d["komut_t"][np.isfinite(d["komut_t"])]
    so = d["seri_odo"]
    for ad, t in (("t", d["t"]), ("seri_odo", so[:, 0]), ("seri_odo ms", so[:, 1]), ("oneri_t", d["oneri_t"]),
                  ("gercek_t", d["gercek_t"]), ("komut_t", kt)):
        _artan(ad, t, hata)
    _hiz("seri_odo", so[:, 0], 10, hata)
    _hiz("oneri_t", d["oneri_t"], 100, hata)
    _hiz("t", d["t"], 20, hata)
    if "tarama_t" in d:
        _artan("tarama_t", d["tarama_t"], hata)
        if d["tarama_mm"].shape != (len(d["tarama_t"]), len(d["acilar"])):
            hata.append("tarama_mm: boyut %s" % (d["tarama_mm"].shape,))
        if not ariza.startswith("lidar_gecikme") and ariza != "pi_donar":
            _hiz("tarama_t", d["tarama_t"], 10, hata)
        dolu = (d["tarama_mm"] > 0).mean() if len(d["tarama_mm"]) else 0
        if dolu < 0.2:
            hata.append("tarama_mm: ölçüm oranı %.2f" % dolu)
    # sayaç yolu / gerçek yol (arka dingil): tekerlerin zeminde aldığı yolun ± %8'i (yerinde dönüşte dönme merkezi dingil
    # ortasından 6-12 mm yanda; robot yerinde kalsa da işaretli ileri yol turla birikir). Enkoder arızası ve tutuşun
    # yetmediği rampa hariç (`beklenen_patinaj`).
    H = d["gercek_hareket"].astype(float)
    if not ariza.startswith("enkoder") and not beklenen_patinaj(m):
        r = m["robot"]
        tm = math.pi * r["teker_capi_m"] / r["tik_tur"]
        T = d["oneri_tik_100hz"].astype(float)
        yaw = np.unwrap(H[:, 2])
        dx, dy = H[:, 0] - 0.185 * np.cos(yaw), H[:, 1] - 0.185 * np.sin(yaw)
        gs = np.sum(np.diff(dx) * np.cos(yaw[:-1]) + np.diff(dy) * np.sin(yaw[:-1])) / max(math.cos(float(np.median(H[:, 6]))), 0.5)
        ss = float((T[-1] - T[0]).sum()) / 2 * tm
        teker_yolu = np.hypot(np.diff(dx), np.diff(dy)).sum() + np.abs(np.diff(yaw)).sum() * r["iz_m"] / 2
        if abs(ss - gs) > 0.05 + 0.08 * float(teker_yolu):
            hata.append("sayaç yolu %.3f m, gerçek %.3f m" % (ss, gs))
        sy = float(np.diff(T[-1] - T[0])[0]) * tm / r["iz_m"]
        gy = float(yaw[-1] - yaw[0])
        if abs(sy - gy) > math.radians(8) + 0.35 * float(np.abs(np.diff(yaw)).sum()):
            hata.append("sayaç dönüşü %.1f°, gerçek %.1f°" % (math.degrees(sy), math.degrees(gy)))
    a = d["oneri_imu"][30:60, 3:6].astype(float)
    if abs(float(np.linalg.norm(a.mean(0))) - 9.81) > 0.1:
        hata.append("ivmeölçer dururken %.2f m/s²" % np.linalg.norm(a.mean(0)))
    return hata


def kume_denetle(kok, yeniden=0, tohum=1, yaz=print):
    """Katalog + dosyalar + yeniden üretim -> toplam hata listesi [(koşu, hata)]."""
    out = []
    with open(os.path.join(kok, "katalog.csv"), encoding="utf-8-sig", newline="") as f:
        S = [s for s in csv.DictReader(f) if s["kume"] != "dis"]
    katalog = {os.path.normpath(s["dosya"]): s for s in S}
    dosya = {os.path.normpath(os.path.relpath(os.path.join(d, a), kok)) for d, _, A in os.walk(kok) for a in A if a.endswith(".npz")}
    out += [(k, "katalogda var, dosya yok") for k in katalog if k not in dosya]
    out += [(k, "dosya var, katalogda yok") for k in dosya if k not in katalog]
    for k in sorted(dosya & set(katalog)):
        y = os.path.join(kok, k)
        out += [(k, h) for h in kayit_denetle(y, katalog[k])]
        if "rampa" in k:
            from gezinme.duzenek import kayit_oku
            p = beklenen_patinaj(kayit_oku(y)[0])
            if p:
                yaz("NOT %s: patinaj beklenen, sayaç yolu denetlenmedi (%s)" % (k, p))
    if yeniden:
        import uret
        for s in random.Random(tohum).sample(S, min(yeniden, len(S))):
            y = os.path.join(_yol.VERI_KOKU, "deneme", "yeniden_%s.npz" % s["kosu"])
            r = uret.kos(uret.gorev_bul(os.path.basename(kok), s["kosu"]), y)
            ayni = r["icerik_ozeti"] == s["icerik_ozeti"]
            yaz("yeniden üretim %s: %s" % (s["kosu"], "aynı" if ayni else "FARKLI"))
            if not ayni:
                out.append((s["kosu"], "yeniden üretilince içerik farklı"))
    return S, out


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--asama", choices=["pilot", "tam"], default="pilot")
    ap.add_argument("--yeniden", type=int, default=0)
    a = ap.parse_args()
    S, H = kume_denetle(os.path.join(_yol.VERI_KOKU, a.asama), a.yeniden)
    for k, h in H:
        print("HATA", k, h)
    print("%d kayıt, %.1f MB, %d hata" % (len(S), sum(int(s["boyut_B"]) for s in S) / 1e6, len(H)))
    return 1 if H else 0


if __name__ == "__main__":
    sys.exit(main())
