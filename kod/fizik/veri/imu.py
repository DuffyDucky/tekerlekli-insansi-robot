"""Sanal IMU (BNO055 benzeri; bugünkü robotta YOK, `oneri_` katmanı). Yer gerçeğinden açısal hız, özgül kuvvet, yaw.

Çerçeve: gövde (+x ileri, +y sol, +z yukarı), yer taban kökeni (VARSAYIM). Çıkış satırı, 10 ms'de bir:
    t, wx, wy, wz (rad/s), ax, ay, az (m/s², özgül kuvvet: dururken +9,81 z), yaw (rad, açılışta 0)
Ham açısal hız = (1 + ölçek) w + ham kayma + gürültü. Yaw = ∫ ((1 + ölçek) w_z + kalan kayma) dt: sensörün füzyonu duruşta
ham kaymayı çıkarmış sayılır (VARSAYIM; veri sayfası IMU kipinin yaw kaymasını vermiyor). `ek_kayma` arıza denemesi içindir
(anlık sabit kayma; ikisine de girer). Sayıların kaynağı `araliklar.json`.
"""

import math

import numpy as np

G = 9.81


class SanalImu:
    def __init__(self, dunya, tohum=0, olcek=0.0, ham_kayma=0.0, kalan_kayma=0.0, jiro_std=0.0, ivme_std=0.0):
        """Birimler rad/s, m/s². Varsayılan: gürültüsüz, hatasız (doğrulama)."""
        self.w = dunya
        self.olcek, self.ham_kayma, self.kalan_kayma = olcek, ham_kayma, kalan_kayma
        self.jiro_std, self.ivme_std = jiro_std, ivme_std
        self.ek_kayma = 0.0
        self.rng = np.random.default_rng(tohum)
        self.yaw = 0.0
        self.satir = []
        self._v = None
        self._yaw_g = None
        self.g = np.array(dunya.m.opt.gravity, dtype=float)

    @classmethod
    def cekilisten(cls, dunya, p, sabit, tohum):
        bant = sabit["imu_bant_Hz"]
        d = math.pi / 180.0
        return cls(dunya, tohum=tohum, olcek=p["imu_olcek_hatasi"], ham_kayma=p["imu_ham_kayma_derece_s"] * d,
                   kalan_kayma=p["imu_kalan_kayma_derece_s"] * d,
                   jiro_std=sabit["imu_jiro_gurultu_derece_s_karekok_Hz"] * d * math.sqrt(bant),
                   ivme_std=sabit["imu_ivme_gurultu_ug_karekok_Hz"] * 1e-6 * G * math.sqrt(bant))

    def adim(self, dt=0.01):
        d = self.w.d
        q = d.xquat[self.w.taban]            # dunya.poz() ile aynı kaynak: mj_step sonrası ikisi de 1 ms geridedir (qpos değil)
        w, x, y, z = q
        R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)],
                      [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)],
                      [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]])
        v = np.array(d.qvel[0:3])
        a = np.zeros(3) if self._v is None else (v - self._v) / dt      # 10 ms fark = 50 Hz civarı doğal süzgeç
        self._v = v
        f = R.T @ (a - self.g)
        wg = np.array(d.qvel[3:6])                                      # serbest eklem: açısal hız gövde çerçevesinde
        # yaw artımı gerçek yaw farkından (hızın 10 ms örneklemesinden değil): integral hatası girmesin
        yaw_g = math.atan2(R[1, 0], R[0, 0])
        dyaw = 0.0 if self._yaw_g is None else (yaw_g - self._yaw_g + math.pi) % (2 * math.pi) - math.pi
        self._yaw_g = yaw_g
        self.yaw += (1.0 + self.olcek) * dyaw + (self.kalan_kayma + self.ek_kayma) * dt
        n = self.rng.standard_normal(6)
        g = (1.0 + self.olcek) * wg + self.ham_kayma * np.array([0, 0, 1.0]) + self.jiro_std * n[:3]
        g[2] += self.ek_kayma
        self.satir.append((self.w.zaman_s, g[0], g[1], g[2], *(f + self.ivme_std * n[3:]), self.yaw))

    def dizi(self):
        return np.array(self.satir, dtype=float).reshape(-1, 8)
