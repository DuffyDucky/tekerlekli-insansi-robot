// Kabuk bandı kalıbı, hareket yanı: bandı elde taşımak, saydam yerin tamamına bırakabilmek, çevirmek, yarıda kalan itişi yerinden sürdürmek. K: bölümün mantığı (simdiki, yonIsi, durusSoz, bos).
import { yonEtk } from './yon-etk.js';
import { bantYeri, bantKose, alanaUzak } from './kabuk-dunya.js';
export const kabukEtk = (K) => class extends yonEtk(K, () => 'kabuk') {
  /** Vida ve alyan tepsinin üstünde, bant ve takoz tezgâhta gezer */
  enAlt(n) { return /^(kabuk|takoz)/.test(n || '') ? -56 : n ? 4 : -40; }
  get BOS() { return K.bos(this.S); }
  cevirSoz(n) { return K.durusSoz(this.S.yon, n); }
  /** Doğru yan nokta değil alan: bant saydam yerin neresine bırakılırsa bırakılsın doğru yandan sayılır */
  uzaklik(h, l, m) { const u = super.uzaklik(h, l, m), [t, k, y] = h.split(':'); if (t !== 'yol' || y !== 'it') return u; const b = K.simdiki(this.S), a = b.k === k ? alanaUzak(bantKose(b, bantYeri(b, this.dunya.F)).map((p) => this.ekran(p)), m) : 1; return a ? Math.min(u, a + 40) : 0; }
  /** Bant tutulduğu yerden imlecin altında kalır, hiçbir halkaya çekilmez */
  tasiKoy(l, w, dt) {
    if (!l.nesne.startsWith('kabuk:')) return false; const D = this.dunya, b = K.simdiki(this.S), c = D.n[l.id], q = D.hedefDurus(l.id, this.S).q, p = w.clone().sub(D.tutYerel(l.id).applyQuaternion(q)), f = 1 - Math.exp(-dt * 26); p.y = Math.max(p.y, D.zeminY + (b.bb[4] - b.bb[1]) / 2); D.koy(l.id, { p: c.p.clone().lerp(p, f), q: c.q.clone().slerp(q, f) }); return true;
  }
  /** Yolu iki parçalı bant: ikinci parça bandın durduğu yerden başlar, yeniden götürülmez */
  tutKural(n, S, o, D, soyle) {
    if (!o.yerinde || o.nesne !== n) return super.tutKural(n, S, o, D, soyle); const r = this.montaj.kontrol(n, o.hedef); if (r.sonuc !== 'oldu') return soyle(r.soz);
    const l = { nesne: n, is: o, hedef: o.hedef, id: D.somut(n), H: [o.hedef], faz: 'kay' }; D.elde = l.id; this.basla(l); return this.vardiEk(l, { is: o }, o.hedef);
  }
  /** Bant durduğu yerde döner */
  incele(is) { const r = super.incele(is); if (this.el?.faz === 'incele') this.el.orta = this.dunya.inceleYeri(); return r; }
  /** Yüz bulundu: bant saydam yerle aynı duruşa gelir (iç yüzde yarım tur dönmüşü) */
  faz_incele(l, dt) { const q = l.buldu && l.q.clone(); super.faz_incele(l, dt); if (q) l.q.copy(q).slerp(this.dunya.inceleSon(l.is.bak), Math.min(1, dt * 5)); }
};
