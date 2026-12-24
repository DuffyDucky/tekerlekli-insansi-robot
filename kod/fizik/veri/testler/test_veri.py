"""Birim testleri (≈ 30 s):  cd kod\\fizik\\veri & %V% -m unittest testler.test_veri"""

import math
import os
import shutil
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import _yol  # noqa: E402,F401
import numpy as np  # noqa: E402

import denetle  # noqa: E402
import kurulum as K  # noqa: E402
import uret  # noqa: E402
from gezinme.duzenek import Duzenek, kayit_oku  # noqa: E402
from kaydedici import dosya_ozeti, icerik_ozeti  # noqa: E402
from oku import gercek_oku, oku  # noqa: E402


class Cekilis(unittest.TestCase):
    def test_ayrim_sabit_ve_aralikta(self):
        C = K.cekilisler()
        self.assertEqual([sum(c["bolum"] == b for c in C) for b in ("ayar", "sinav", "deneme")], [40, 20, 2])
        self.assertEqual(C, K.cekilisler())
        for ad, t in K.araliklar()["taranan"].items():
            v = [c["p"][ad] for c in C]
            alt, ust = (t["alt"], t["ust"]) if t["dagilim"] == "duzgun" else (-t["kirp"], t["kirp"])
            self.assertTrue(min(v) >= alt - 1e-6 and max(v) <= ust + 1e-6, ad)
        self.assertNotIn("sinav", [c["bolum"] for c in K.pilot_cekilisler()])

    def test_latin(self):
        U = [c["u"]["teker_zemin_surtunme"] for c in K.cekilisler() if c["bolum"] != "deneme"]
        self.assertEqual(sorted(int(u * 60) for u in U), list(range(60)))


class Kurulum(unittest.TestCase):
    def test_parametre_ve_kutle_gecer(self):
        p = dict(motor_durma_torku_Nm=1.1, motor_disli_surtunme_Nm=0.1, kutle_carpani=1.1, makara_mu_yan=0.1)
        a = K.VeriDuzenek(K.ACIK_ALAN, "ONERI", lidar=False)
        b = K.VeriDuzenek(K.ACIK_ALAN, "ONERI", lidar=False, p=p)
        self.assertAlmostEqual(b.w.tau_durma, 1.1)
        self.assertAlmostEqual(float(sum(b.w.m.body_mass)) / float(sum(a.w.m.body_mass)), 1.1, 6)
        bek = 0.1 + 0.03 * float(sum(b.w.m.body_mass)) * 9.81 / 4 * 0.0625
        self.assertAlmostEqual(b.w.teker_surtunme, bek, 6)
        self.assertAlmostEqual(float(b.w.m.dof_frictionloss[b.w.teker_dof[1]]), bek, 6)
        b.e.bekle(500)                                   # yük gerçekten arttı mı (temas kuvveti)
        self.assertAlmostEqual(sum(b.w.teker_yukleri()) / (float(sum(b.w.m.body_mass)) * 9.81), 1.0, 2)

    def test_yama_geri_alinir_ve_anma_ayni(self):
        """Sarmalayıcı anma parametreleriyle asıl Duzenek ile bit düzeyinde aynı yolu verir; modül eski hâline döner."""
        import fizik_esp32 as F
        asil = F.FizikEsp32
        out = []
        for kur in (lambda: Duzenek("koridor_3", "ONERI", 1, (3, 2.2, 0.1), sonar_acik=False),
                    lambda: K.VeriDuzenek("koridor_3", "ONERI", 1, (3, 2.2, 0.1))):
            dz = kur()
            dz.e.devreye_al_ve_bekle()
            dz.e.sur_tut(0.25, 0.4, 2000)
            out.append((dz.gercek_poz(), tuple(dz.odo), dz.lidar.son_tarama["mesafeler"]))
        self.assertIs(F.FizikEsp32, asil)
        self.assertEqual(out[0][:2], out[1][:2])
        self.assertTrue(np.array_equal(out[0][2], out[1][2], equal_nan=True))


class Imu(unittest.TestCase):
    def test_durus_ve_360(self):
        dz = K.VeriDuzenek(K.ACIK_ALAN, "ONERI", lidar=False, imu_gurultulu=False)
        dz.devreye_al()
        dz.bekle(0.5)
        i = dz.imu.dizi()
        self.assertTrue(np.allclose(i[-20:, 4:7].mean(0), (0, 0, 9.81), atol=0.02))
        from operator_ import YerIsareti
        yer, n, yaw0 = YerIsareti(dz, 0), len(i), i[-1, 7]           # IMU sıfırı açılışta, işaretinki burada
        dz.surt(0.0, 0.6, bitti=lambda: yer.aci >= 2 * math.pi, en_cok_s=30)
        i = dz.imu.dizi()[n:]
        top = float(i[:, 3].sum() * 0.01)
        self.assertGreater(yer.aci, 2 * math.pi)
        self.assertLess(abs(math.degrees(top - yer.aci)), 1.0)           # açısal hızın toplamı ≈ 360°
        self.assertLess(abs(math.degrees(i[-1, 7] - yaw0 - yer.aci)), 1e-3)     # gürültüsüz yaw = yer gerçeği


class Bozukluk(unittest.TestCase):
    def _kos(self, **k):
        dz = K.VeriDuzenek(K.ACIK_ALAN, "V0", tohum=1, lidar=False, **k)
        dz.devreye_al()
        dz.surt(0.3, 0.0, 1.5)
        return np.array(dz.gercek100)

    def test_sifir_bozukluk_asilla_ayni(self):
        bos = dict(tork=[1.0] * 4, bos_hiz=[1.0] * 4, disli=[1.0] * 4, yukte_dusme=0.0, dalgalanma_std=0.0, dalgalanma_tohumu=1)
        a, b = self._kos(), self._kos(bozuk=bos)
        self.assertTrue(np.array_equal(a, b))
        c = self._kos(bozuk=K.bozukluk(3, 1))
        self.assertFalse(np.array_equal(a, c))
        self.assertTrue(np.array_equal(c, self._kos(bozuk=K.bozukluk(3, 1))))


class Kayit(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.d = tempfile.mkdtemp()
        cls.yol = os.path.join(cls.d, "a.npz")
        cls.g = uret.gorev_bul("pilot", "k4_pi_donar_duz_v039_t1")
        cls.s = uret.kos(cls.g, cls.yol)

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.d, ignore_errors=True)

    def test_eski_okuyucu(self):
        m, d = kayit_oku(self.yol)
        n = len(d["t"])
        for k, s in dict(gercek=3, odo=3, tahmin=3, komut=2, olculen=2, hedef=2).items():
            self.assertEqual(d[k].shape, (n, s))
        self.assertEqual(d["tarama_mm"].shape[1], 500)
        self.assertEqual(m["sahne"], "koridor_3")
        self.assertIn("izle", m["modlar"])
        # satır pozu ile 100 Hz gerçek aynı an, aynı değer (satır t = dünya - t0)
        i = np.searchsorted(d["gercek_t"], d["t"] + m["t0_dunya_s"] - 1e-6)
        self.assertLess(np.abs(d["gercek_hareket"][i, 0] - d["gercek"][:, 0]).max(), 1e-5)

    def test_gercek_ayri_nesnede(self):
        k = oku(self.yol)
        with self.assertRaises(AttributeError):
            k.gercek
        self.assertNotIn("gercek_parametreler", k.meta)
        self.assertGreater(len(gercek_oku(self.yol).t), 100)

    def test_seri_odo_100hz_ile_ayni(self):
        k = oku(self.yol)
        i = np.searchsorted(k.oneri.t, k.robot.odo_t - 1e-6)
        self.assertTrue(np.array_equal(k.oneri.tik[i], k.robot.tik.astype(int)))
        self.assertTrue(np.isnan(k.robot.yaw).all())                    # firmware 0.5.0: IMU yok, yaw null

    def test_ayni_tohum_ayni_kayit(self):
        s2 = uret.kos(self.g, os.path.join(self.d, "b.npz"))
        os.remove(os.path.join(self.d, "b.npz"))
        self.assertEqual(self.s["icerik_ozeti"], s2["icerik_ozeti"])

    def test_denetim_saglami_gecirir_bozugu_yakalar(self):
        self.assertEqual(denetle.kayit_denetle(self.yol, self.s), [])
        m, d = kayit_oku(self.yol)
        with np.load(self.yol) as z:
            meta = z["meta"]

        def boz(ad, f, satir_yenile=True):
            e = {k: v.copy() for k, v in d.items()}
            f(e)
            y = os.path.join(self.d, "bozuk.npz")
            np.savez_compressed(y, meta=meta, **e)
            s = dict(self.s, sha256=dosya_ozeti(y), icerik_ozeti=icerik_ozeti(e)) if satir_yenile else self.s
            h = denetle.kayit_denetle(y, s)
            os.remove(y)
            self.assertTrue(h, "yakalanmadı: " + ad)
            return h

        def zaman(e):
            e["seri_odo"][20, 0] = e["seri_odo"][19, 0] - 0.05
        def bosluk(e):
            e["seri_odo"] = np.delete(e["seri_odo"], slice(20, 30), 0)
        def nan(e):
            e["oneri_imu"][50, 2] = np.nan
        def tik(e):
            e["oneri_tik_100hz"][300:] += 3000
        def tek_deger(e):
            e["gercek_hareket"][5, 0] += 0.001
        self.assertIn("artmıyor", " ".join(boz("zaman geri", zaman)))
        self.assertIn("boşluk", " ".join(boz("akış boşluğu", bosluk)))
        self.assertIn("NaN", " ".join(boz("NaN", nan)))
        self.assertIn("sayaç", " ".join(boz("sayaç sıçraması", tik)))
        self.assertIn("SHA", " ".join(boz("sonradan değişen dosya", tek_deger, satir_yenile=False)))

    def test_beklenen_patinaj(self):
        m = lambda e, mu, tur="rampa": dict(deney=dict(tur=tur, egim_derece=e), gercek_parametreler=dict(teker_zemin_surtunme=mu))
        self.assertTrue(denetle.beklenen_patinaj(m(10, 0.31)))
        self.assertIsNone(denetle.beklenen_patinaj(m(10, 0.50)))
        self.assertIsNone(denetle.beklenen_patinaj(m(5, 0.31)))
        self.assertIsNone(denetle.beklenen_patinaj(m(10, 0.31, "basamak")))

    def test_katalog_eslesmesi(self):
        kok = os.path.join(self.d, "kume")
        os.makedirs(os.path.join(kok, "k4"))
        shutil.copy(self.yol, os.path.join(kok, "k4", "fazla.npz"))
        with open(os.path.join(kok, "katalog.csv"), "w", encoding="utf-8-sig") as f:
            f.write("kosu,kume,dosya,sha256,icerik_ozeti\nx,k4,k4/yok.npz,0,0\n")
        _, h = denetle.kume_denetle(kok)
        self.assertEqual(sorted(x[1] for x in h), ["dosya var, katalogda yok", "katalogda var, dosya yok"])


class Bolum2(unittest.TestCase):
    def test_on_deneme_sayilari(self):
        import sinama_bolum2
        self.assertEqual(sinama_bolum2.main(), 0)


if __name__ == "__main__":
    unittest.main()
