"""K2b: K2 ile aynı koşular, aynı çekilişler; dört motor birbirinden farklı ve gerilim koşu içinde oynuyor (`kurulum.bozukluk`).
Tüketici (`coz_motor.py`) bu bozukluğu BİLMEZ: K2'deki isabet aynı denklemi kullandığı için iyimser."""

import kume_motor
from kurulum import bozukluk
from kume_motor import kos  # noqa: F401


def gorevler(asama):
    n = len(kume_motor.deneyler())
    return [dict(g, id="k2b" + g["id"][2:], kume="k2b", bozuk=bozukluk(g["tohum"] - 200, i % n))
            for i, g in enumerate(kume_motor.gorevler(asama))]
