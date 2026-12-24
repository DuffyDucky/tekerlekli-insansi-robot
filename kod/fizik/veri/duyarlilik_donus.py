"""360° dönüşte sayaç / gerçek oranını µ'den başka ne değiştiriyor? Anma değerlerinden tek tek sapma (ONERI, w 0,8).

    %V% kod\\fizik\\veri\\duyarlilik_donus.py

coz_motor.py'nin µ tahmini bu orana dayanıyor; buradaki tablo hangi bilinmeyenlerin µ ile karıştığını gösterir."""

import math
import multiprocessing

import _yol
_yol.dusuk_oncelik()

DENEME = [("anma", {})] + [("teker_zemin_surtunme", {"teker_zemin_surtunme": v}) for v in (0.3, 0.5, 1.0)] + [
    (k, {k: v}) for k, D in (("makara_mu_yan", (0.0, 0.05, 0.15)), ("motor_disli_surtunme_Nm", (0.03, 0.25)),
                             ("yuvarlanma_direnci_katsayisi", (0.015, 0.05)), ("motor_durma_torku_Nm", (0.883, 2.059)),
                             ("motor_bos_hiz_dev_dk", (55.0, 66.0)), ("kutle_carpani", (0.9, 1.1))) for v in D]


def oran(is_):
    from kurulum import ACIK_ALAN, VeriDuzenek, anma
    from operator_ import YerIsareti
    ad, degis = is_
    p = dict(anma(), **degis)
    p.update(teker_capi_sabit_hatasi=0.0, iz_sabit_hatasi=0.0)
    dz = VeriDuzenek(ACIK_ALAN, "ONERI", tohum=1, p=p, lidar=False)
    dz.devreye_al()
    dz.bekle(0.5)
    yer, t0 = YerIsareti(dz, 0), list(dz.c.tik)
    dz.surt(0.0, 0.8, bitti=lambda: yer.aci >= 2 * math.pi, en_cok_s=30)
    dz.gonder({"k": "dur"})
    dz.bekle(1.0)
    fark = (dz.c.tik[1] - t0[1]) - (dz.c.tik[0] - t0[0])
    return dict(parametre=ad, deger=degis.get(ad), oran=fark * math.pi * 0.125 / dz.c.tik_tur / 0.426 / yer.aci)


if __name__ == "__main__":
    from coz_ortak import yaz
    with multiprocessing.Pool(2, initializer=_yol.dusuk_oncelik) as h:
        T = h.map(oran, DENEME, chunksize=1)
    a = T[0]["oran"]
    for q in T:
        print("%-30s %-7s oran %.4f  fark %+.4f" % (q["parametre"], q["deger"], q["oran"], q["oran"] - a))
    yaz("duyarlilik_donus", "anma", dict(tablo=T))
