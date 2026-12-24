"""veri klasörünün ortak kurulumu: modül yolları, düşük öncelik, veri kökü, git bilgisi, boş bellek."""

import os
import subprocess
import sys

VERI_KOD = os.path.dirname(os.path.abspath(__file__))
FIZIK = os.path.dirname(VERI_KOD)
KOD = os.path.dirname(FIZIK)
DEPO = os.path.dirname(KOD)
for _y in (FIZIK, VERI_KOD):
    if _y not in sys.path:
        sys.path.insert(0, _y)
from gezinme._yol import dusuk_oncelik  # noqa: E402,F401  (ortak / pi / araclar yollarını da ekler)

VERI_KOKU = os.environ.get("LALE_VERI", os.path.join(os.path.expanduser("~"), "Documents", "Lale-Veri"))


def git_bilgisi():
    """{commit, kirli}: kirli yalnız kod/ altındaki izlenen dosyalar için (planlama, tasarim vb. veriyi etkilemez)."""
    def g(*a):
        return subprocess.run(["git", "-C", DEPO] + list(a), capture_output=True, text=True, encoding="utf-8").stdout.strip()
    return {"commit": g("rev-parse", "HEAD"), "kirli": bool(g("status", "--porcelain", "--", "kod"))}


def bos_bellek_gb():
    if sys.platform != "win32":
        return 99.0
    import ctypes

    class M(ctypes.Structure):
        _fields_ = [("n", ctypes.c_ulong), ("yuk", ctypes.c_ulong)] + [(k, ctypes.c_ulonglong) for k in "abcdefg"]
    m = M()
    m.n = ctypes.sizeof(M)
    ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m))
    return m.b / 2 ** 30
