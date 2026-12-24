"""LiDAR bekçisi: LiDAR kesilince ya da donunca robotu durduran tek kural (saf mantık, yalnız standart kütüphane).

Yeri: beynin sürüş komutunun çıktığı tek nokta. `@lidar_bekcili` beynin `adim(t, tarama, artim) -> (v, w)` işlevini sarar;
beyin içeride düz de gitse, dönse de, geri çekilse de, keşif de yapsa komutu buradan geçer. Beynin gördüğü tarama ve
odometri DEĞİŞMEZ (haritalama aynı girdiyi alır); yalnız çıkan komut (0, 0) yapılır.

Kural: robot yalnız TAZE taramayla sürer. Son taze taramadan bu yana `zaman_asimi_s` geçtiyse dur. Tarama şu üç koşulla tazedir:
  1. geldi (gelmiyorsa neden "kesik");
  2. zaman damgası bir öncekinden ileride (değilse neden "damga ilerlemiyor");
  3. içeriği bir öncekinden farklı YA DA içerik son değiştiğinden beri robot `hareket_m` / `hareket_rad` kadar
     kıpırdamadı (aynı içerik + kıpırdamış robot: neden "donuk").

Neden 3. koşulda hareket var: C1'in ölçümü gürültülüdür, sağlam sensör iki turda 500 ışının hepsini birebir aynı veremez;
tek ışının bile değişmesi turu taze yapar. Ama bu yalnız gürültülü sensörde doğru: gürültüsüz (idealize) sensörde duran
robot aynı taramayı haklı olarak görür. O yüzden aynı içerik tek başına suçlama değil; odometri "yer değiştirdin" derken
tarama hiç değişmiyorsa suçlama. Bedeli: duran robotta donma fark edilmez (tehlike yok), kalkınca `hareket_m` + zaman
aşımı kadar yolda yakalanır. Dönüş veren ışın `en_az_isin`den azsa (robot 12 m içinde neredeyse hiçbir şey görmüyor,
labirentin çıkışı gibi) gürültüsü olacak ölçüm de yoktur: boş tarama hep birbirinin aynıdır, 3. koşul aranmaz.

Yakalanamayan: içeriği değişen ama yanlış tarama; sürücünün bildirmediği GECİKME; hep boş gelen tarama (üstü örtülü LiDAR).

Süre: C1 8-12 tur/s; en yavaş turda (0,125 s) bir tur atlanırsa iki tarama arası 0,25 s, denetim adımıyla (0,05 s) 0,30 s.
Sınır bunun üstünde olmalı: 0,35 s. Üst yandan: 0,39 m/s'de 0,35 s + bir adım = 16 cm, firmware freni (1,8 m/s²) 4 cm;
toplam ≈ 20 cm (ölçülen ≤ 19,4) < 30 cm (izleyicinin engele bıraktığı pay). 0,5 s olsaydı 26 cm:
pay neredeyse biterdi. (Ölçülen: BENIOKU.md, "LiDAR bekçisi".)

Kalkış: ilk tarama gelmeden ve her duruştan sonra `kalkis_turu` ardışık taze tarama gerekir (aralarında zaman aşımı yok)."""

import functools
import logging
import math

__all__ = ["BekciAyar", "LidarBekcisi", "lidar_bekcili"]

gunluk = logging.getLogger("lale.lidar_bekcisi")
gunluk.addHandler(logging.NullHandler())


class BekciAyar:
    ALANLAR = dict(
        zaman_asimi_s=0.35,       # s son taze taramadan bu yana (gerekçe: dosya başı)
        kalkis_turu=3,            # ardışık taze tarama (≈ 0,3 s): ilk kalkış ve her duruştan sonra
        hareket_m=0.02,           # m içerik aynıyken bu kadar yol = donuk (0,25 m/s'de bir tur 2,5 cm)
        hareket_rad=0.02,         # rad (1,1°; yerinde dönüşte bir tur ≈ 3°)
        en_az_isin=20,            # dönüş veren ışın; duran robotta bir ışının aynı kalma payı ≈ 0,4 (benzetim), 0,4^20 ≈ 1e-8
    )

    def __init__(self, **degis):
        for k, v in dict(self.ALANLAR, **degis).items():
            if k not in self.ALANLAR:
                raise ValueError("bilinmeyen bekçi ayarı %r" % k)
            setattr(self, k, v)


def _icerik(tarama):
    """Karşılaştırma için mesafeler; dönüşsüz ışın (None / NaN) hep None (NaN kendine eşit değildir)."""
    return [None if d is None or d != d else float(d) for d in tarama["mesafeler"]]


class LidarBekcisi:
    """`adim(t, tarama, artim) -> bool` (sürülebilir mi). Durum: "bekliyor" (ilk taramalar), "suruyor", "durdu"."""

    def __init__(self, ayar=None):
        self.ayar = ayar or BekciAyar()
        self.durma_sayisi = 0
        self._sifirla()

    def _sifirla(self):
        self.durum = "bekliyor"
        self.neden = "ilk tarama gelmedi"
        self.taze_ardisik = 0
        self.ayni_tur = 0             # art arda birebir aynı gelen tur sayısı (bilgi)
        self._t = None                # son çağrı
        self._t_taze = None           # son taze taramanın işlendiği an
        self._damga = None
        self._son = None
        self._isin = 0                # son içerikte dönüş veren ışın
        self._yer = [0.0, 0.0, 0.0]   # içerik son değiştiğinden beri net hareket
        self._kusur = None            # son taze taramadan beri gelen tarama neden taze sayılmadı
        self._t_durdu = None

    def _bak(self, tarama):
        """Taramanın kusuru (None: taze)."""
        a = self.ayar
        eski, self._damga = self._damga, tarama["t"]
        icerik = _icerik(tarama)
        if icerik != self._son:
            self._son, self._yer, self.ayni_tur = icerik, [0.0, 0.0, 0.0], 0
            self._isin = sum(d is not None for d in icerik)
        else:
            self.ayni_tur += 1
        if eski is not None and self._damga <= eski:
            return "damga ilerlemiyor"
        if self.ayni_tur and self._isin >= a.en_az_isin and (math.hypot(*self._yer[:2]) >= a.hareket_m or abs(self._yer[2]) >= a.hareket_rad):
            return "donuk"
        return None

    def adim(self, t, tarama, artim):
        """Her denetim adımında bir kez. Döner: (sür mü, olay); olay None ya da (ad, ayrıntı)."""
        a = self.ayar
        if self._t is not None and t < self._t - 1e-9:      # saat başa döndü: yeni koşu
            self._sifirla()
        self._t = t
        if artim is not None:
            c, s = math.cos(self._yer[2]), math.sin(self._yer[2])
            self._yer[0] += c * artim[0] - s * artim[1]
            self._yer[1] += s * artim[0] + c * artim[1]
            self._yer[2] += artim[2]
        if tarama is not None:
            self._kusur = self._bak(tarama)
            if self._kusur is None:
                self._t_taze = t
                self.taze_ardisik += 1
            else:
                self.taze_ardisik = 0
        gecen = None if self._t_taze is None else t - self._t_taze
        if gecen is not None and gecen > a.zaman_asimi_s + 1e-6:
            self.taze_ardisik = 0
            neden = self._kusur or "kesik"
            if self.durum == "suruyor":
                self.durum, self.neden, self._t_durdu = "durdu", neden, t
                self.durma_sayisi += 1
                return False, ("lidar_dur", "%s: %.2f s taze tarama yok" % (neden, gecen))
            self.neden = neden
        elif self.durum != "suruyor" and self.taze_ardisik >= a.kalkis_turu:
            olay = None
            if self.durum == "durdu":
                olay = ("lidar_devam", "%s bitti, %.2f s durdu" % (self.neden, t - self._t_durdu))
            self.durum, self.neden = "suruyor", None
            return True, olay
        return self.durum == "suruyor", None

    def ozet(self):
        return dict(durum=self.durum, neden=self.neden, durma_sayisi=self.durma_sayisi, ayni_tur=self.ayni_tur,
                    taze_yas_s=None if self._t_taze is None else round(self._t - self._t_taze, 3))


def _kur(beyin):
    if "lidar_bekcisi" not in beyin.__dict__:
        ayar = beyin.lidar_bekcisi_ayar
        beyin.lidar_bekcisi = None if ayar is None else LidarBekcisi(ayar)
        if not isinstance(getattr(beyin, "olaylar", None), list):
            beyin.olaylar = []
    return beyin.lidar_bekcisi


def lidar_bekcili(sinif):
    """Sınıf süsü: `adim`in komutu bekçiden geçer; duruş `olaylar`a, günlüğe (logging "lale.lidar_bekcisi") ve
    `durum()`a (mod "lidar_dur", ek["lidar_bekcisi"]) yazılır. `beyin.lidar_bekcisi_ayar = None` (ilk adımdan önce)
    kuralı kapatır: yalnız eski davranışla karşılaştırma için. Beyin `komut_kesildi()` tanımlarsa komutu sıfırlanan her
    adımda çağrılır (hız belleği sıfırlansın, robotun durduğunu "sıkıştım" sanmasın)."""
    ic_adim, ic_durum = sinif.adim, sinif.durum
    sinif.lidar_bekcisi_ayar = BekciAyar()

    @functools.wraps(ic_adim)
    def adim(self, t, tarama, artim):
        b = _kur(self)
        v, w = ic_adim(self, t, tarama, artim)
        if b is None:
            return v, w
        sur, olay = b.adim(t, tarama, artim)
        if olay is not None:
            self.olaylar.append((round(t, 2),) + olay)
            gunluk.log(logging.WARNING if olay[0] == "lidar_dur" else logging.INFO, "t=%.2f %s: %s", t, *olay)
        if sur:
            return v, w
        izleyici = getattr(self, "izleyici", None)
        if izleyici is not None:
            izleyici.durduruldu()
        if hasattr(self, "komut_kesildi"):
            self.komut_kesildi()
        return 0.0, 0.0

    @functools.wraps(ic_durum)
    def durum(self):
        d = ic_durum(self)
        b = self.__dict__.get("lidar_bekcisi")
        if b is not None:
            d["ek"] = dict(d.get("ek") or {}, lidar_bekcisi=b.ozet())
            if b.durum == "durdu" and d.get("mod") != "bitti":
                d["mod"] = "lidar_dur"
        return d

    sinif.adim, sinif.durum = adim, durum
    return sinif
