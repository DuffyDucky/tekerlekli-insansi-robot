// Panel dünyası (ders 10, 11): tezgâh kaynağı bir telin boş ucuna takılır, göğüs regülatörü ayarlanır, ince teller dişi uçla girer. DunyaGuc'un üstüne kurulur; dersin SAHNE verisini okur.
// SAHNE'ye ekler: teller3[…].uc: 'jumper' (ince dişi uç)   trimpot: { rg2: ['rg', 'ayar2'] } (yanlış trimpotlar)   ayarli: 'rg' (elde ayarlanan kart)   evirKart: { snS: [x, y, z] } (kartı tutma yeri)
// Uç adları: 'ua:<tel>' / 'ub:<tel>' telin boştaki a / b ucu. Durum: ders 5'inki (cikis, kay, kis, ayar, boya) + ders 8, 9'unki
import * as THREE from 'three';
import { MASA } from '../../dunya.js';
import { V } from '../../yardim.js';
import { DunyaGuc } from './dunya-guc.js';
import { panelCoz } from './panel-olcer.js';

const ASAGI = V(0, -1, 0), BOS = /^u([ab]):(.+)$/;
export class DunyaPanel extends DunyaGuc {
  // ------------------------------------------------------------------------------------------------ tel uçları
  ucModel(o, y) { return o.uc?.[y] === 'jumper' ? ['jumper-ucu', { renk: o.renk }] : super.ucModel(o, y); }
  /** Boş uç: metalin ortası; yön telden dışarı doğru değil, tele doğru (kıskaç ve iğne ucun önünden gelir) */
  uc3(h) {
    if (h.startsWith('ayar:')) return this.yerBul(h); const t = BOS.exec(h); if (t) { const p = this.T7[t[2]].uc[t[1]], y = p.uclar.tel.yon.clone().applyQuaternion(p.hq); return { konum: V(0, 0.3, { pabuc: 1.5, disi: 2.5, jumper: 0.4 }[p.tip] ?? 0).applyQuaternion(p.hq).add(p.hp), yon: y }; }
    const [k, u] = h.split(':'), g = this.gud[k]?.[u], p = this.P[k]; if (g && p.guduk.visible) return { konum: g.p.clone().applyQuaternion(p.hq).add(p.hp), yon: g.d.clone().negate().applyQuaternion(p.hq) }; return super.uc3(h);
  }
  olcYer(h) { const t = BOS.exec(h); if (!t) return super.olcYer(h); const p = this.T7[t[2]].uc[t[1]], u = this.uc3(h); if (p.tip === 'jumper') return { konum: V(0, 1.2, -1.7).applyQuaternion(p.hq).add(p.hp), yon: u.yon }; return { konum: u.konum.add(V(0, 0.8, 0)), yon: ASAGI.clone() }; }
  /** Pine giren ince dişi ucun ağzı kısa sürer; kalın uçların payı uzun */
  tutma(id) { const u = this.uclu(id); if (u && this.T7[u.l[0]].uc[u.y].tip === 'jumper') return this.T7[u.l[0]].uc[u.y].grup.localToWorld(V(0, 0, 6)); const [k, t] = id.split(':'), e = k === 'kart' && this.D.evirKart?.[t]; if (e) return this.P[t].grup.localToWorld(V(...e)); return super.tutma(id); }
/** Boştaki ucun masadaki yeri; SAHNE.teller3[…].bekleP: panel düzenindeki yeri. [x, z, yön, y] */
  takili(k, y) {
    if (this.S[y]?.[k]) return super.takili(k, y); const o = this.D.teller3[k], [x, z, d, yy = 5] = ((this.S.duzen === 'panel' && o.bekleP) || o.bekle)[y], t = this.T7[k].uc[y].tip, pb = t === 'pabuc'; return { konum: V(x, MASA + yy + (pb ? 0.15 : t === 'jumper' ? 1.4 : t === 'disi' ? 3.9 : (o.r || 2.2) + 0.9), z), yon: pb ? ASAGI.clone() : V(d, 0, 0), kuy: pb ? [-d, 0, 0] : null };
  }
  // ------------------------------------------------------------------------------------------------ durum → sahne
  kur(S, hemen = false) {
    const once = this.S, r = this.D.ayarli, p = r && this.P[r]; if (p?.guduk) p.guduk.visible = !!S.guduk; super.kur(S, hemen); S = this.S;
    if (p) { p.oynar.boya.visible = !!S.boya?.[r]; p.m.ayarCevir((S.ayar[r] || 0) / this.D.ayar.xl); if (p.guduk) p.guduk.visible = !!S.guduk; for (const [ad, h] of Object.entries(S.kis || {})) if (h && this.k[ad].hG && this.tasinan !== this.k[ad]) this.kisKoy(ad, h, hemen); /* teller yerine geçtikten sonra */ if (once?.cikis && !S.cikis && !hemen) { this.artikV[r] = S.ayar[r]; this.ekranYaz(); } }
  }
  kaynakYaz() { const K = this.P.kaynak; if (!K?.hG) return; const S = this.canliS, g = panelCoz(this.D, S).kaynak; K.m.cikis(S.cikis); K.m.isik(g.isik); K.m.yaz(g.V.toFixed(2), g.A.toFixed(3)); }
  yerBul(h) { const [k, u] = h.split(':'), t = k === 'ayar' && this.D.trimpot?.[u]; if (t) { const p = this.P[t[0]], q = p.uclar[t[1]]; return { konum: q.konum.clone().applyQuaternion(p.hq).add(p.hp), yon: ASAGI.clone() }; } return super.yerBul(h); }
  probHedef(h) { const [, k, u] = h.split(':'); return this.prob === this.probK && k !== 'prob' ? this.uc3(`${k}:${u}`).konum : super.probHedef(h); }
  // ------------------------------------------------------------------------------------------------ hedefler: yanlış yerler adımın kendi listesinden (a.oteki, a.olcYer)
  hedefler(a) {
    const b = this.motor.acik[0], l = [b.hedef, ...(a.oteki || [])]; if (b.tur === 'kiskac') return l.map((h) => ({ id: h, ...this.uc3(h), yaklas: 16, dar: true }));
    if (b.tur === 'olc' && this.S.ucTipi !== 'igne') return a.olcYer.map((h) => ({ id: 'olc:' + h, ...this.uc3(h), yaklas: 16, dar: a.dar }));
    if ((b.tur === 'ayarla' && b.nesne === 'alet:tornavida') || b.tur === 'boya') return l.map((h) => ({ id: h, konum: this.yerBul(h).konum, yon: null, yaklas: 9, dar: true }));
    const h = super.hedefler(a); if (b.tur === 'bagla' && this.uclu(b.nesne) && this.T7[b.nesne.slice(2)].uc[b.nesne[0]].tip === 'jumper') for (const x of h) { x.kol = x.konum.clone().addScaledVector(x.yon, -9.4); x.im = x.konum.clone().addScaledVector(x.yon, -6); x.yaklas = 15; } return h;
  }
  /** Çevrilen kart (sonar): kalıptaki gibi sayfa gibi döner, ama yerine geri iner. evirBoy: [havadaki yükseklik, kartın boyu] */
  evirYer(y, k) { const e = this.D.evirBoy; if (!e) return super.evirYer(y, k); const q = Math.min(1, k); return V(y[0], MASA + y[1] + e[1] * q + e[0] * Math.sin(Math.PI * q), y[2]); }
  cevrikQ(k, o) { if (!this.D.evirBoy) return super.cevrikQ(k, o); return new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), -Math.PI * k).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.don || [0, 0, 0])))); }
}
