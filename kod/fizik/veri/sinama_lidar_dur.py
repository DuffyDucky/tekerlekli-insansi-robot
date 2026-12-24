"""LiDAR bekçisi yanlış alarm sınaması: SAĞLAM LiDAR'la gerçek beyinler MuJoCo'da sürer; beklenen duruş 0.

    %V% kod\\fizik\\veri\\sinama_lidar_dur.py [--sure-dk 4.5]       (bitene dek yinele; biten koşular saklı)

  ab      AbBeyni, 6 koridor × 0,25 / 0,39 m/s, uçtan uca            kayip   KayipBeyni (keşif + rota), 6 koridor
  kesif   KesifBeyni v6, labirent 5x5 / 7x7 / 9x9; hakemsiz: çıkıştan sonra boş alanda da sürer, LiDAR hiçbir şey görmez
          (kuralın ilk hâli burada 2 koşuda 3 kez boşuna durdu; kayıt: _yanlis_alarm_ilk_kural)
  bekle   önünde kişi, 10 dk bekleyiş (gürültülü ve gürültüsüz LiDAR)
  atla    ab ile aynı, ama her 2 s'de bir tur hiç gelmez (tek atlanan tur), 10 Hz ve en yavaş tur 8 Hz
Ayrıca: robot dururken ardışık iki turda değişen ışın sayısı (içerik ölçütünün dayanağı)."""

import argparse
import json
import os
import time

import _yol
_yol.dusuk_oncelik()
import numpy as np  # noqa: E402

KLASOR = os.path.join(_yol.VERI_KOKU, "lidar_dur", "_yanlis_alarm")
T = 6


def isler():
    out = [dict(tur="ab", sahne="koridor_%d" % k, v=v) for k in range(1, 7) for v in (0.25, 0.39)]
    out += [dict(tur="kayip", sahne="koridor_%d" % k, v=0.25) for k in range(1, 7)]
    out += [dict(tur="kesif", sahne=s, v=0.25) for s in ("labirent_5x5_t1", "labirent_7x7_t1", "labirent_9x9_t2")]
    out += [dict(tur="bekle", sahne="koridor_3", v=0.25, gurultusuz=g) for g in (False, True)]
    out += [dict(tur="atla", sahne=s, v=v, hz=hz) for hz in (10.0, 8.0) for s in ("koridor_3", "koridor_5") for v in (0.25, 0.39)]
    return out


def ad(g):
    return "_".join(str(x).replace(".", "") for x in g.values())


def kos(g):
    from gezinme import rota as R
    from gezinme.beyinler import AbBeyni, KayipBeyni
    from gezinme.duzenek import Duzenek
    from gezinme.izleyici import IzleyiciAyar
    kw = {}
    if g.get("gurultusuz"):
        kw["lidar_ayar"] = dict(gurultu_sigma_m=0.0)
    if g.get("hz"):
        kw["lidar_ayar"] = dict(tarama_hz=g["hz"])
    if g["tur"] == "bekle":
        kw["ek_engeller"] = [dict(tur="daire", x=8.0, y=2.2, r=0.2)]
        kw["baslangic"] = (5.0, 2.2, 0.0)
    dz = Duzenek(g["sahne"], "ONERI", tohum=900 + T, sonar_acik=False, **kw)
    ayar = IzleyiciAyar(v_max=g["v"])
    sure = dict(ab=240.0, atla=240.0, kayip=240.0, kesif=300.0, bekle=600.0)[g["tur"]]
    if g["tur"] == "kesif":
        from kesif.beyin import KesifBeyni
        b = KesifBeyni()
    elif g["tur"] == "kayip":
        b = KayipBeyni(tohum=T, ayar=ayar)
    else:
        b = AbBeyni(g["sahne"], dz.baslangic, "son", tohum=T, ayar=ayar)
    if g["tur"] == "atla":
        asil, say = dz.lidar.dinleyiciler[0], [0]

        def atlayan(tar, ek):
            say[0] += 1
            if say[0] % int(2 * g["hz"]):
                asil(tar, ek)
        dz.lidar.dinleyiciler[0] = atlayan
    degisen, onceki, dolu = [], [None], []
    ic = b.adim

    def adim(t, tarama, artim):             # duran robotta ardışık turların farkı
        if tarama is not None:
            m = np.asarray([np.nan if d is None else d for d in tarama["mesafeler"]], dtype=float)
            dolu.append(int(np.isfinite(m).sum()))
            v, w = dz.w.hiz()
            dur = abs(v) < 0.002 and abs(w) < 0.002
            if onceki[0] is not None and dur and onceki[0][1]:
                degisen.append(int((~((m == onceki[0][0]) | (np.isnan(m) & np.isnan(onceki[0][0])))).sum()))
            onceki[0] = (m, dur)
        return ic(t, tarama, artim)
    b.adim = adim
    s = dz.kos(b, sure)
    return dict(g, bitis=s["bitis"], sure_s=s["sure_s"], yol_m=s["yol_m"], temas_olay=s["temas_olay"], durus=b.lidar_bekcisi.durma_sayisi,
                olaylar=[o for o in b.olaylar if str(o[1]).startswith("lidar")], son_mod=b.durum()["mod"], bekci=b.lidar_bekcisi.ozet(),
                en_az_dolu_isin=min(dolu), bos_tur=sum(k < 20 for k in dolu), duran_tur=len(degisen), duran_degisen_isin=[min(degisen), float(np.median(degisen))] if degisen else None)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--sure-dk", type=float, default=4.5)
    a = ap.parse_args()
    os.makedirs(KLASOR, exist_ok=True)
    bas, H = time.time(), []
    for g in isler():
        yol = os.path.join(KLASOR, ad(g) + ".json")
        if not os.path.exists(yol):
            if time.time() - bas > a.sure_dk * 60:
                print("süre doldu; aynı komut kaldığı yerden sürer")
                break
            while _yol.bos_bellek_gb() < 3.0:
                print("bekliyor: boş bellek %.1f GB" % _yol.bos_bellek_gb(), flush=True)
                time.sleep(20)
            t0 = time.time()
            r = kos(g)
            r["uretim_s"] = round(time.time() - t0, 1)
            with open(yol + ".tmp", "w", encoding="utf-8") as f:
                json.dump(r, f, ensure_ascii=False, default=lambda o: o.item() if hasattr(o, "item") else str(o))
            os.replace(yol + ".tmp", yol)
        with open(yol, encoding="utf-8") as f:
            r = json.load(f)
        H.append(r)
        print("%-34s %-6s %5.0f s %6.1f m duruş %d temas %d mod %-9s 20'den az ışınlı tur %d, duran tur %d değişen ışın (en az, orta) %s  [%s s]" % (
            ad(g), r["bitis"], r["sure_s"], r["yol_m"], r["durus"], r["temas_olay"], r["son_mod"], r.get("bos_tur", 0), r["duran_tur"], r["duran_degisen_isin"], r["uretim_s"]), flush=True)
    else:
        from coz_ortak import yaz
        yaz("lidar_dur", "yanlis_alarm", dict(kosular=H, toplam_durus=sum(r["durus"] for r in H), toplam_s=round(sum(r["sure_s"] for r in H)),
                                              toplam_m=round(sum(r["yol_m"] for r in H), 1)))
