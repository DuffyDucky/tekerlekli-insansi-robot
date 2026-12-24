"""Kayıt yazıcı (sözleşme sürüm 2; alan listesi BENIOKU.md "Kayıt sözleşmesi"). Eski `gezinme.duzenek.kayit_oku` açar.

Dosyada duvar saati ve makineye bağlı bilgi YOK (yalnız git alanı değişebilir): aynı koşu aynı dizileri verir.
`icerik_ozeti` yalnız dizilerin SHA-256'sıdır (yeniden üretme denetimi), `dosya_ozeti` dosyanın kendisi."""

import hashlib
import json
import os

import numpy as np

import _yol
from gezinme.duzenek import MODLAR_SABIT, _json_yedek

SURUM = 2
OLAY_DISI_CEVAP = ("sur", "ping")       # her 50 ms'de gelen onay cevapları olay listesine yazılmaz (reddedilenler yazılır)


def icerik_ozeti(diz):
    h = hashlib.sha256()
    for k in sorted(diz):
        if k == "meta":
            continue
        a = np.ascontiguousarray(diz[k])
        h.update(("%s|%s|%s|" % (k, a.dtype.str, a.shape)).encode())
        h.update(a.tobytes())
    return h.hexdigest()


def dosya_ozeti(yol):
    with open(yol, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def _seri(dz):
    """İstemcinin aldığı iletiler -> (odo dizisi, sonar dizisi, olay listesi). Alış zamanı istemci saati = dünya saati."""
    nan = float("nan")
    s = lambda v: nan if v is None else float(v)
    odo, sonar, olay = [], [], []
    for ms, m in dz.e.gelen:
        t = ms / 1000.0
        k = m.get("k")
        if "ok" in m:
            if m["ok"] and k in OLAY_DISI_CEVAP:
                continue
            olay.append((t, "<", m))
        elif k == "odo":
            odo.append((t, m["ms"], m["sol"], m["sag"], s(m["yaw"])))
        elif k == "sonar":
            sonar.append((t, m["ms"], s(m["sol"]), s(m["orta"]), s(m["sag"])))
        else:
            olay.append((t, "<", m))
    olay += [(t, ">", k) for t, k in dz.gonderilen if k.get("k") != "sur"]
    olay += [(t, "#", {"isaret": ad}) for t, ad in dz.isaretler]
    olay.sort(key=lambda o: o[0])
    return (np.array(odo, dtype=float).reshape(-1, 5), np.array(sonar, dtype=float).reshape(-1, 5), olay)


def diziler(dz):
    modlar = list(MODLAR_SABIT)
    for s in dz.satir:
        if s[15] not in modlar:
            modlar.append(s[15])
    S = np.array([s[:15] + (modlar.index(s[15]),) + s[16:] for s in dz.satir], dtype=float).reshape(-1, 18)
    odo, sonar, olay = _seri(dz)
    d = dict(
        # eski alanlar (sürüm 1 ile aynı ad, sıra ve anlam)
        t=S[:, 0], gercek=S[:, 1:4], odo=S[:, 4:7], tahmin=S[:, 7:10], komut=S[:, 10:12], olculen=S[:, 12:14],
        temas=S[:, 14].astype(np.uint8), mod=S[:, 15].astype(np.int16), hedef=S[:, 16:18],
        # 1. katman
        komut_t=np.array(dz.komut_t, dtype=float), seri_odo=odo,
        olay=np.array(json.dumps(olay, ensure_ascii=False)))
    if dz.lidar_var:
        d["tarama_t"] = np.array(dz.tarama_t, dtype=float)
        d["tarama_mm"] = np.stack(dz.tarama_mm) if dz.tarama_mm else np.zeros((0, dz.lidar.N), np.uint16)
        d["acilar"] = np.asarray(dz.lidar.acilar, dtype=float)
    # 2. katman (öneri; bugünkü robotta yok)
    T = np.array(dz.tik100, dtype=float).reshape(-1, 3)
    imu = dz.imu.dizi()
    d["oneri_t"] = T[:, 0]
    d["oneri_tik_100hz"] = T[:, 1:].astype(np.int32)
    d["oneri_imu"] = imu[:, 1:].astype(np.float32)
    if dz.c.sonar_acik:
        d["oneri_sonar"] = sonar
    # 3. katman (yalnız simülasyon)
    G = np.array(dz.gercek100, dtype=float).reshape(-1, 22)
    d["gercek_t"] = G[:, 0]
    d["gercek_hareket"] = G[:, 1:8].astype(np.float32)
    d["gercek_teker_hiz"] = G[:, 8:12].astype(np.float32)
    d["gercek_tork"] = G[:, 12:16].astype(np.float32)
    d["gercek_durum"] = G[:, 16:20].astype(np.uint8)
    d["gercek_rampa_hiz"] = G[:, 20:22].astype(np.float32)
    return d, modlar


def kaydet(dz, yol, meta):
    import mujoco
    import kurulum
    d, modlar = diziler(dz)
    a = dz.lidar.ayar
    m = dict(
        surum=SURUM, sahne=dz.sahne_ad, varyant=dz.varyant_ad, tohum=dz.tohum, baslangic=list(dz.baslangic),
        denetim_hz=20, t0_dunya_s=round(dz.t0, 6), zaman_tabani="t = dunya - t0_dunya_s; öbür zaman dizileri dunya saati",
        modlar=modlar, yollar=[], haritalar=[], ekler=[], ek_engeller=dz.ek_engeller, montaj=list(dz.lidar.montaj),
        # robotun bildiği sabitler (1. katman)
        robot=dict(teker_capi_m=dz.sabit_cap, iz_m=dz.sabit_iz, tik_tur=dz.c.tik_tur, dingil_x_m=-0.185,
                   kutle_kg=round(float(sum(dz.w.m.body_mass)), 3),      # tartılmış sayılır (plan § 7 K2)
                   aku_v=dz.c.aku_v, teker_azami_hiz_m_s=dz.c.azami_hiz, sonar_acik=bool(dz.c.sonar_acik),
                   lidar=dict(tarama_hz=a.tarama_hz, donus_yonu=a.donus_yonu, tur_baslangic_derece=a.tur_baslangic_derece)),
        # yalnız simülasyonun bildiği (3. katman)
        gercek_parametreler=dict(dz.par, teker_surtunme_Nm=float(dz.w.teker_surtunme),
                                 toplam_kutle_kg=float(sum(dz.w.m.body_mass)),
                                 teker_capi_m=dz.c.teker_capi, fiziksel_iz_m=dz.c.iz),
        etiketler=kurulum.etiketler(), mujoco=mujoco.__version__, numpy=np.__version__)
    m.update(meta)
    m["git"] = _yol.git_bilgisi()
    os.makedirs(os.path.dirname(os.path.abspath(yol)), exist_ok=True)
    gecici = yol + ".tmp.npz"
    np.savez_compressed(gecici, meta=np.array(json.dumps(m, ensure_ascii=False, default=_json_yedek)), **d)
    os.replace(gecici, yol)
    return dict(boyut=os.path.getsize(yol), sha256=dosya_ozeti(yol), icerik=icerik_ozeti(d), diziler=d, meta=m)
