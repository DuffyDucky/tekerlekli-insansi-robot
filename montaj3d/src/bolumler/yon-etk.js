// Yönü sorulan parçanın çevrilmesi (0, 6 ve 7. bölümler; alt-kat-bolum.js'deki hareketin aynısı). K: bölümün mantığı (yonIsi), parcasi(iş) → çevrilen nesnenin adı (iki noktadan önceki yanı)
import { OrtakEtk } from './ortak-etk.js';
import { nesneOf } from '../makine.js';
import { cal } from '../ses.js';
export const yonEtk = (K, parcasi, kartAlt = 0) => class extends OrtakEtk {
  /** Taşınan kart yatık katın üstünden geçer, içinden değil */
  enAlt(n) { return super.enAlt(n) + (n?.startsWith('kt:') ? kartAlt : 0); }
  /** Yanlış yere yakın bırakıldıysa sebebi, doğru yerin yakınındaysa yalnız nereye */
  yakinSoz(l) { const r = this.montaj.kontrol(l.nesne, l.h), o = this.oneri()?.is; return r.sonuc === 'ret' && o && (nesneOf(o, this.S) !== l.nesne || o.hedef !== l.h) ? r.soz : 'Daha yerinde değil: mavi halkanın tam üstüne getir.'; }
  yonIs() { const o = this.oneri()?.is.id, y = K.yonIsi(this.S); return o === y ? y : null; }
  uyar(n) { const y = this.yonIs(); return !!y && n.split(':')[0] === parcasi(y); }
  cevrilir(l) { return this.uyar(l.nesne); }
  cevrilmeli() { return !!this.yonIs() && this.S.yon !== 0; }
  cevir(yon = 1) {
    const l = this.el, y = this.yonIs(); if (l && l.faz === 'cevir') return this.adimla(yon, l); if (!y || (l && !this.uyar(l.nesne))) return;
    this.montaj.cevir(yon); cal('kucukKlik'); if (l) { l.red = null; const h = l.h || this.oneri().is.hedef, d = this.dunya.yaklas(l.nesne, h, 0); l.q0 = l.h && d ? d.q : this.dunya.hedefDurus(l.id, this.S).q; } else this.dunya.kur(this.S); this.arayuz.mesajKapat(); if (!l) this.arayuz.mesaj('Çevrildi. Yerine götür: olmazsa neden olmadığını görürsün.', 'notr', 3600);
  }
};
