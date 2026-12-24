"""LiDAR bekçisi birim testleri (saf mantık + beyinlere bağlanışı). MuJoCo gerekmez.

    %V% -m unittest gezinme.testler.test_lidar_bekcisi        (cd kod\\fizik)"""

import logging
import os
import random
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from gezinme import _yol  # noqa: E402,F401
from gezinme.izleyici import YolIzleyici  # noqa: E402
from gezinme.lidar_bekcisi import BekciAyar, LidarBekcisi, lidar_bekcili  # noqa: E402

DT = 0.05
ILERI = (0.25 * DT, 0.0, 0.0)
DONUS = (0.0, 0.0, 0.5 * DT)
DUR = (0.0, 0.0, 0.0)


class Lidar:
    """10 Hz tur; gürültülü (C1 gibi: σ 10 mm, 15 mm basamak) ya da idealize (hep aynı içerik)."""

    def __init__(self, gurultulu=True, tohum=1):
        self.rng, self.gurultulu, self.i = random.Random(tohum), gurultulu, 0
        self.sabit = [round(1.0 + 0.01 * k, 3) for k in range(400)] + [None, float("nan")] * 50

    def tur(self, t):
        if not self.gurultulu:
            return dict(t=t, mesafeler=list(self.sabit))
        return dict(t=t, mesafeler=[d if d is None or d != d else round((d + self.rng.gauss(0, 0.01)) / 0.015) * 0.015
                                    for d in self.sabit])


class Kosu:
    """Bekçiyi 20 Hz yürütür; her 2. adımda bir tur gelir."""

    def __init__(self, lidar=None, ayar=None):
        self.b, self.l, self.n, self.olaylar = LidarBekcisi(ayar), lidar or Lidar(), 0, []

    def yurut(self, sure_s, artim=ILERI, tur=None):
        """tur(i, t): o adımın taraması; verilmezse sağlam LiDAR. Döner: her adımın 'sür mü' listesi."""
        out = []
        for _ in range(round(sure_s / DT)):
            t = self.n * DT
            if tur is not None:
                tar = tur(self.n, t)
            else:
                tar = self.l.tur(t - 0.1) if self.n % 2 == 0 else None
            sur, olay = self.b.adim(t, tar, artim)
            if olay:
                self.olaylar.append((t,) + olay)
            out.append(sur)
            self.n += 1
        return out


class TestBekci(unittest.TestCase):
    def test_ilk_tarama_gelmeden_surmez(self):
        k = Kosu()
        self.assertFalse(any(k.yurut(5.0, DUR, tur=lambda i, t: None)))
        self.assertEqual((k.b.durum, k.b.neden, k.b.durma_sayisi), ("bekliyor", "ilk tarama gelmedi", 0))
        s = k.yurut(1.0, DUR)
        self.assertEqual(s.index(True), 4)              # 3. taze tarama (0., 2., 4. adım)
        self.assertTrue(all(s[4:]))
        self.assertEqual(k.olaylar, [])                 # ilk bekleyiş duruş sayılmaz

    def test_kesik(self):
        k = Kosu()
        k.yurut(3.0)
        s = k.yurut(3.0, tur=lambda i, t: None)
        # son tur 2,90 s'de işlendi (58. adım); 0,35 s aşımı ilk 3,30'da
        self.assertEqual(s.index(False), 6)
        self.assertFalse(any(s[6:]))
        self.assertEqual(k.b.neden, "kesik")
        self.assertEqual([o[1] for o in k.olaylar], ["lidar_dur"])
        self.assertIn("kesik", k.olaylar[0][2])

    def _donuk(self, artim, damga_ilerler=True):
        k = Kosu()
        k.yurut(3.0, artim)
        son = k.l.tur(2.9)
        k.b.adim(3.0 - 1e-3, son, DUR)
        s = k.yurut(3.0, artim, tur=lambda i, t: dict(son, t=t - 0.1 if damga_ilerler else 2.9) if i % 2 == 0 else None)
        self.assertLessEqual(s.index(False), 9)          # ≤ 0,45 s
        self.assertFalse(any(s[s.index(False):]))
        return k

    def test_donuk_icerik_duz_ve_donus(self):
        for artim in (ILERI, DONUS):
            self.assertEqual(self._donuk(artim).b.neden, "donuk")

    def test_damga_ilerlemiyor(self):
        self.assertEqual(self._donuk(ILERI, damga_ilerler=False).b.neden, "damga ilerlemiyor")

    def test_damga_ilerlemiyor_icerik_degisse_ve_robot_dursa_bile(self):
        k = Kosu()
        k.yurut(3.0, DUR)
        s = k.yurut(2.0, DUR, tur=lambda i, t: dict(k.l.tur(0), t=2.8) if i % 2 == 0 else None)
        self.assertFalse(s[-1])
        self.assertEqual(k.b.neden, "damga ilerlemiyor")

    def test_duran_robot_yanlis_alarm_yok(self):
        """10 dakika sabit sahne: gürültülü LiDAR'da da, içeriği hiç değişmeyen idealize LiDAR'da da duruş yok."""
        for g in (True, False):
            k = Kosu(Lidar(gurultulu=g))
            s = k.yurut(600.0, DUR)
            self.assertTrue(all(s[4:]), g)
            self.assertEqual(k.b.durma_sayisi, 0)

    def test_duran_robotta_enkoder_titremesi(self):
        """İdealize LiDAR + ±1 tiklik titreme (net hareket 0): alarm yok (yol değil net yer değiştirme sayılır)."""
        k = Kosu(Lidar(gurultulu=False))
        for _ in range(600):
            k.yurut(DT, (0.005, 0.0, 0.002))
            k.yurut(DT, (-0.005, 0.0, -0.002))
        self.assertEqual(k.b.durma_sayisi, 0)

    def test_bos_tarama_donuk_sayilmaz(self):
        """Labirentten açığa çıkış (MuJoCo'da görüldü, 5x5_t1 / 7x7_t1): bütün ışınlar boş, robot sürüyor -> duruş yok."""
        for dolu in (0, 3):
            k = Kosu()
            k.yurut(3.0)
            s = k.yurut(5.0, tur=lambda i, t: dict(t=t - 0.1, mesafeler=[2.0] * dolu + [None] * (500 - dolu)) if i % 2 == 0 else None)
            self.assertTrue(all(s), dolu)
            self.assertFalse(all(k.yurut(1.0, tur=lambda i, t: None)))       # kesilme yine yakalanır

    def test_dururken_donan_kalkinca_yakalanir(self):
        k = Kosu()
        k.yurut(3.0, DUR)
        son = k.b._son
        donuk = lambda i, t: dict(t=t - 0.1, mesafeler=son) if i % 2 == 0 else None  # noqa: E731
        self.assertTrue(all(k.yurut(5.0, DUR, tur=donuk)))
        s = k.yurut(2.0, ILERI, tur=donuk)
        self.assertLessEqual(s.index(False) * DT, 0.55)
        self.assertEqual(k.b.neden, "donuk")

    def test_tek_atlanan_tur(self):
        """10 Hz'de ve en yavaş turda (8 Hz) tek atlanan tur durdurmaz; 10 Hz'de ardışık dördü durdurur."""
        k = Kosu()
        k.yurut(3.0)
        self.assertTrue(all(k.yurut(1.0, tur=lambda i, t: k.l.tur(t - 0.1) if i % 2 == 0 and i != 64 else None)))
        self.assertTrue(all(k.yurut(1.0, tur=lambda i, t: k.l.tur(t - 0.1) if i % 2 == 0 and i not in (84, 86) else None)))
        k = Kosu()
        gelen = {int(-(-j * 0.125 // DT)): j for j in range(200) if j % 20 != 10}     # her 2,5 s'de bir tur yok
        s = k.yurut(24.0, tur=lambda i, t: k.l.tur(gelen[i] * 0.125) if i in gelen else None)
        self.assertTrue(all(s[s.index(True):]))
        k = Kosu()
        k.yurut(3.0)
        s = k.yurut(1.0, tur=lambda i, t: k.l.tur(t - 0.1) if i % 2 == 0 and i not in (60, 62, 64, 66) else None)
        self.assertFalse(all(s))

    def test_geri_gelince_uc_taze_tarama(self):
        k = Kosu()
        k.yurut(3.0)
        k.yurut(2.0, DUR, tur=lambda i, t: None)
        tek = k.yurut(2.0, DUR, tur=lambda i, t: k.l.tur(t - 0.1) if i % 20 == 0 else None)       # saniyede bir tur
        self.assertFalse(any(tek))
        s = k.yurut(1.0, DUR)
        self.assertEqual(s.index(True), 4)
        self.assertEqual([o[1] for o in k.olaylar], ["lidar_dur", "lidar_devam"])

    def test_donuk_geri_gelince(self):
        k = self._donuk(ILERI)
        self.assertFalse(any(k.yurut(3.0, DUR, tur=lambda i, t: dict(t=t, mesafeler=k.b._son) if i % 2 == 0 else None)))
        self.assertTrue(k.yurut(1.0, DUR)[-1])

    def test_saat_basa_donerse_yeni_kosu(self):
        k = Kosu()
        k.yurut(3.0)
        self.assertEqual(k.b.adim(0.0, None, DUR), (False, None))
        self.assertEqual(k.b.durum, "bekliyor")

    def test_damga_geri_sicrarsa_kilitlenmez(self):
        k = Kosu()
        k.yurut(3.0)
        s = k.yurut(2.0, tur=lambda i, t: k.l.tur(t - 1000.0) if i % 2 == 0 else None)
        self.assertTrue(all(s))                          # tek kusurlu tur, sonrası ilerliyor

    def test_bilinmeyen_ayar(self):
        with self.assertRaises(ValueError):
            BekciAyar(zaman=1)


@lidar_bekcili
class _Sahte:
    def __init__(self):
        self.izleyici = YolIzleyici()
        self.kesildi, self.gorulen = 0, 0

    def adim(self, t, tarama, artim):
        self.gorulen += tarama is not None
        self.izleyici._v = 0.3
        return 0.3, 0.2

    def komut_kesildi(self):
        self.kesildi += 1

    def durum(self):
        return dict(mod="izle", ek={})


class TestBaglanti(unittest.TestCase):
    def _yurut(self, b):
        lid, cik = Lidar(), []
        for i in range(120):
            t = i * DT
            cik.append(b.adim(t, lid.tur(t) if i % 2 == 0 and i < 60 else None, ILERI))
        return cik

    def test_komut_durum_ve_gunluk(self):
        b = _Sahte()
        with self.assertLogs("lale.lidar_bekcisi", logging.WARNING) as g:
            c = self._yurut(b)
        self.assertEqual((c[0], c[30], c[-1]), ((0.0, 0.0), (0.3, 0.2), (0.0, 0.0)))
        self.assertEqual(b.gorulen, 30)                  # beyin bütün taramaları gördü
        self.assertEqual(b.izleyici._v, 0.0)             # hız rampası sıfırlandı
        self.assertEqual(b.kesildi, c.count((0.0, 0.0)))
        self.assertEqual([o[1] for o in b.olaylar], ["lidar_dur"])
        self.assertIn("kesik", g.output[0])
        d = b.durum()
        self.assertEqual((d["mod"], d["ek"]["lidar_bekcisi"]["neden"]), ("lidar_dur", "kesik"))

    def test_kapatilabilir(self):
        b = _Sahte()
        b.lidar_bekcisi_ayar = None
        self.assertEqual(set(self._yurut(b)), {(0.3, 0.2)})
        self.assertEqual(b.durum(), dict(mod="izle", ek={}))

    def test_butun_beyinler_bagli(self):
        from gezinme.beyinler import AbBeyni, KayipBeyni, OdometriBeyni
        from gezinme.ornek_beyin import OrnekHaritaBeyni
        from kesif.beyin import KesifBeyni
        for s in (OdometriBeyni, AbBeyni, KayipBeyni, OrnekHaritaBeyni, KesifBeyni):
            self.assertIsInstance(s.lidar_bekcisi_ayar, BekciAyar, s)

    def test_kesif_beyni_durusu_sikisma_sanmaz(self):
        """Gerçek KesifBeyni, LiDAR 6 s kesik, robot kıpırdamıyor: komut 0 ve kurtarma (geri çekilme) başlamıyor."""
        from kesif.beyin import KesifBeyni
        import numpy as np
        b = KesifBeyni()
        a = np.linspace(-np.pi, np.pi, 500, endpoint=False)
        rng = np.random.default_rng(1)
        yari = 3.0 / np.maximum(np.abs(np.cos(a)), np.abs(np.sin(a)))       # 6 x 6 m boş oda
        cik = []
        for i in range(160):
            t = i * DT
            tar = None
            if i % 2 == 0 and i < 8:         # kısa sür: sahte robot kıpırdamıyor, uzun sürüş gerçekten sıkışma olurdu
                tar = dict(t=t, acilar=a, mesafeler=(yari + rng.normal(0, 0.01, 500)).tolist(), artim_once=DUR, artim_sonra=DUR)
            cik.append(b.adim(t, tar, DUR))
        self.assertTrue(any(c != (0.0, 0.0) for c in cik[:20]))
        self.assertEqual(set(cik[30:]), {(0.0, 0.0)})
        self.assertEqual(b.sayac["kurtarma"], 0)
        self.assertEqual([o[1] for o in b.olaylar if o[1].startswith("lidar")], ["lidar_dur"])


if __name__ == "__main__":
    unittest.main()
