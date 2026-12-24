"""En küçük yeniden üretme: `Duzenek.engel_tasi` ile getirilen engele çarpma neden bazı sahnelerde sayılmıyor?

    %V% kod\\fizik\\veri\\engel_tasi_hatasi.py            # ≈ 30 s; hiçbir dosyayı değiştirmez

Neden: MuJoCo, dünya gövdesinin duran geom'ları için DERLEME ANINDA bir kutu ağacı (BVH) kurar ve temas ararken çiftleri önce
bununla eler ("orta evre"). `engel_tasi` yalnız `geom_pos`'u değiştirir; ağaç engelin eski yerini tutar, engel elenir. Işın
(LiDAR, sonar) bu durumda da engeli görüyor. Orta evrenin devreye girip girmemesi sahneye bağlı: `koridor_3`'te hata var, boş
zeminde yok. Bu yüzden boş zeminde yapılan bir kontrol hatayı kaçırır.

Düzeltme önerisi (dosya DEĞİŞTİRİLMEDİ), `gezinme/duzenek.py` `engel_tasi` içine tek satır, `mj_forward`'dan önce:
    self.w.m.opt.disableflags |= mujoco.mjtDisableBit.mjDSBL_MIDPHASE
Seçenek: ek engelleri `mocap="true"` gövde yapıp `mocap_pos` ile taşımak (`dunya.py` sahne üretimi değişir)."""

import time

import _yol
_yol.dusuk_oncelik()
import mujoco as mj  # noqa: E402
import numpy as np  # noqa: E402

GEOM = '<geom name="kisi" type="cylinder" pos="%g 0 .5" size=".2 .5"/>'
MOCAP = '<body name="kisi" mocap="true" pos="%g 0 .5"><geom type="cylinder" size=".2 .5"/></body>'
XML = """<mujoco><option gravity="0 0 0"/><worldbody>%s %s
<body name="r" pos="0 0 .5"><freejoint/><geom type="box" size=".2 .2 .2"/><geom type="box" pos="0 0 .3" size=".1 .1 .1"/></body>
</worldbody></mujoco>"""


def saf(ad, n_duvar, engel, x0, yontem=None, ortaevre=True):
    duvar = "".join('<geom type="box" pos="%g %g .5" size=".4 .05 .5"/>' % (i // 2 - 2, 3 if i % 2 else -3) for i in range(n_duvar))
    m = mj.MjModel.from_xml_string(XML % (duvar, engel % x0))
    if not ortaevre:
        m.opt.disableflags |= mj.mjtDisableBit.mjDSBL_MIDPHASE
    d = mj.MjData(m)
    if yontem == "geom_pos":
        m.geom("kisi").pos[0] = 1.0
    elif yontem == "mocap_pos":
        d.mocap_pos[0][0] = 1.0
    mj.mj_forward(m, d)
    d.qvel[0] = 0.5
    isin = mj.mj_ray(m, d, np.array([0.3, 0, .5]), np.array([1.0, 0, 0]), None, 1, -1, np.zeros(1, np.int32))
    temas = 0
    for _ in range(3000):
        mj.mj_step(m, d)
        temas += d.ncon > 0
    print("  %-44s %2d duvar  ışın %s  temaslı adım %3d  son x %.2f" % (ad, n_duvar, "%.2f m" % isin if isin >= 0 else "yok", temas, d.qpos[0]))
    return dict(durum=ad, duvar=n_duvar, isin_m=float(isin), temasli_adim=int(temas), son_x_m=float(d.qpos[0]))


class Duz:
    def adim(self, t, tarama, artim):
        return 0.25, 0.0

    def durum(self):
        return {}


def duzenek(ad, sahne, x0, y0, tasi, ortaevre=True):
    from gezinme.duzenek import Duzenek
    x, y = (100.0, 100.0) if tasi else (x0 + 1.6, y0)
    dz = Duzenek(sahne, "ONERI", tohum=1, baslangic=(x0, y0, 0.0), ek_engeller=[dict(tur="daire", x=x, y=y, r=0.2)], sonar_acik=False)
    if not ortaevre:
        dz.w.m.opt.disableflags |= mj.mjtDisableBit.mjDSBL_MIDPHASE
    if tasi:
        dz.engel_tasi(0, x0 + 1.6, y0)
    t0 = time.perf_counter()
    dz.kos(Duz(), 8.0)
    s = time.perf_counter() - t0
    print("  %-44s %-10s temas dilimi %3d  gövde %.2f m, kişi %.2f m  (%.1f s)" % (ad, dz.sahne_ad, dz.temas_dilim, dz.gercek_poz()[0], x0 + 1.6, s))
    return dict(durum=ad, sahne=dz.sahne_ad, temas_dilimi=int(dz.temas_dilim), son_x_m=float(dz.gercek_poz()[0]), kisi_x_m=x0 + 1.6, sure_s=s)


if __name__ == "__main__":
    from coz_ortak import yaz
    from kurulum import ACIK_ALAN
    print("MuJoCo", mj.__version__, "- yalnız MuJoCo: kutu 0,5 m/s ile x = 1,0'daki kişiye gidiyor")
    A = [saf("baştan yerinde", 40, GEOM, 1.0)]
    A += [saf("geom_pos ile getirildi", n, GEOM, 50.0, "geom_pos") for n in (0, 2, 4, 8, 16, 40)]
    A += [saf("geom_pos, orta evre kapalı", 40, GEOM, 50.0, "geom_pos", False), saf("mocap gövde, mocap_pos ile", 40, MOCAP, 50.0, "mocap_pos")]
    print("asıl Duzenek: ONERI, 0,25 m/s, 8 s")
    B = [duzenek("baştan yerinde", "koridor_3", 7.0, 2.2, False), duzenek("engel_tasi", ACIK_ALAN, 20.0, 20.0, True),
         duzenek("engel_tasi", "koridor_3", 7.0, 2.2, True), duzenek("engel_tasi, orta evre kapalı", "koridor_3", 7.0, 2.2, True, False)]
    yaz("engel_tasi_hatasi", "anma", dict(mujoco=mj.__version__, saf=A, duzenek=B))
