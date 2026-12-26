// 4. bölümün tanımı ve sayfaya özel yanı: omniyi, braketi, motoru çevirme, yön yazıları, bakışlar. Kurallar obur-uc.js, dünya obur-uc-dunya.js, ortak sayfa ortak-sayfa.js.
import { V } from '../yardim.js';
import * as K from './obur-uc.js';
import { OrtakEtk } from './ortak-etk.js';
import { ortakSayfa } from './ortak-sayfa.js';
import { OburDunya, tezgah } from './obur-uc-dunya.js';
import { KOSE } from './obur-uc-olcu.js';
import { nesneOf } from '../makine.js';
import { cal } from '../ses.js';

const durum = { S: null }, SABIT = { bitis: { konum: [820, 620, 1720], bak: [130, 60, -300] } };
const YON_AD = { 'omni-bir': 'omni', 'omni-iki': 'omni' }, parcasi = (id) => YON_AD[id] || id?.split(':')[0];
class OburEtk extends OrtakEtk {
  /** Halkanın yakınına bırakılan parçanın sırası değilse "az kaldı" yerine nedeni söylenir */
  yakinSoz(l) { const r = this.montaj.kontrol(l.nesne, l.h); return r.sonuc === 'ret' && nesneOf(this.oneri().is, this.S) !== l.nesne ? r.soz : null; }
  yonIs() { const o = this.oneri()?.is.id, y = K.yonIsi(this.S); return o === y ? y : null; }
  cevrilir(l) { const y = this.yonIs(); return !!y && l.nesne === parcasi(y); }
  cevrilmeli() { return !!this.yonIs() && this.S.yon !== 0; }
  cevir(yon = 1) {
    const l = this.el, y = this.yonIs(); if (l && l.faz === 'cevir') return this.adimla(yon, l); if (!y || (l && l.nesne !== parcasi(y))) return;
    this.montaj.cevir(yon); cal('kucukKlik'); if (l) { l.red = null; const h = this.oneri().is.hedef, d = this.dunya.yaklas(l.nesne, h, 0); if (l.h && d) l.q0 = d.q; else l.q0 = this.dunya.hedefDurus(l.id, this.S).q; } else this.dunya.kur(this.S); this.arayuz.mesajKapat(); if (!l) this.arayuz.mesaj('Çevrildi. Yerine götür: olmazsa neden olmadığını görürsün.', 'notr', 3600);
  }
}
const U = 1;
/** İşin bakış yönü ve en az uzaklığı. Sıkılan vidanın başı hep bize bakar (sinama/dunya-bolum.mjs denetler). Köşe yönleri 3. bölümdekiler */
export const yon = (is) => {
  const [a] = is.id.split(':'); switch (a) {
    case 'tanis': return [[0, 0.75, 1], 520]; case 'omni-bir': case 'omni-iki': return [[0.05, 0.8, 1], 520]; case 'uzun': return [[0, 1, 0.75], 330]; case 'uzunsik': return [[0, 1, 0.75], 380];
    case 'braket': return [[50, 180, 390], 430]; case 'm4': return [[40, 90, 390], 330]; case 'm4sik': return [[40, 90, 390], 360]; case 'motor': return [[50, 150, 390], 460]; case 'm3': case 'm3sik': return [[26, 342, 239], 340]; case 'kaplin': return [[36, 190, 355], 360]; case 'set': return [[60, 150, 360], 280]; case 'teker': return [[52, 290, 510], 620]; case 'tc': return [[14, 410, 260], 480]; case 'tcsik': return [[14, 330, 330], 480];
    case 'etiket': return [[30, 170, 390], 460]; case 'tel': return is.id === 'tel:al' ? [[-260, 300, 250], 330] : [[30, 170, 390], 250]; case 'cevir': return [[0.25, 0.55, 1], 1500]; case 'cek-teker': return [[0.2, 0.6, 1], 760]; case 'kaldir': return [[0.75, 0.5, 1], 2300]; case 'yana': return [[0.55, 0.75, 1], 1500];
  } return [[0.1, 0.5, 1], 900 * U];
};
function sayfa(X) {
  const { dunya, montaj, etk } = X, yk = (k, x, y, z) => dunya.yerel(dunya.KF(k), x, y, z);
  /** Tepside bekleyen parça boydan boya görünsün: duruşuna kullanıcı karar veriyor */
  const tepside = (a) => { const n = { motor: 'motor', braket: 'braket', teker: 'omni' }[a]; if (!n || dunya.elde) return []; const o = dunya.n[dunya.somut(n)], p = (o.h || o).p; return a === 'teker' ? [V(p.x, 0, p.z + 66), V(p.x - 64, 0, p.z), V(p.x + 64, 0, p.z)] : a === 'motor' ? [V(p.x, 20, p.z + 26), V(p.x, 20, p.z - 60)] : [V(p.x, 10, p.z + 30)]; };
  const cevre = (is, _, S) => {
    const [a, k] = is.id.split(':'), T = tepside(a); return T.length ? [...T, ...cevre0(is, S)] : cevre0(is, S);
  };
  const cevre0 = (is, S) => {
    const [a, k] = is.id.split(':'); if (a === 'tanis') return []; if (is.asama === 1) { const p = dunya.gobUst(is.id === 'omni-iki' ? 1 : 0).p; return [p.clone().add(V(-66, 0, 0)), p.clone().add(V(66, 0, 0))]; }
    if (KOSE[k]) return a === 'teker' || a === 'tc' || a === 'tcsik' ? [yk(k, 40, -60, 0), yk(k, 40, 0, 60), yk(k, 40, 0, -60)] : a === 'tel' ? [yk(k, -20, 0, 30), yk(k, -20, 0, -20), dunya.tel[k].uc.clone().applyQuaternion(dunya.n['mt_' + k].q).add(dunya.n['mt_' + k].p).add(V(0, -16, 0)), dunya.tel[k].uc.clone().applyQuaternion(dunya.n['mt_' + k].q).add(dunya.n['mt_' + k].p)] : a === 'motor' || a === 'etiket' ? [yk(k, 10, 0, 30), yk(k, 10, 0, -30), yk(k, -80, 0, 0)] : [yk(k, 6, 0, 26), yk(k, 6, 0, -26), yk(k, -34, 0, 0)];
    if (is.id === 'cevir') return [dunya.cad(0, 90, 250), dunya.cad(0, 90, -250), dunya.cad(170, 90, 0), dunya.cad(0, 900, 0), V(0, -336, 0), V(0, 460, -60)]; if (is.id === 'kaldir') return [V(-260, -336, -300), V(260, -336, -100), V(0, 1000, -300), dunya.cad(0, 1290, 0)]; if (is.id === 'yana') return [V(-260, -336, -560), V(290, -336, 40), V(-260, -336, -40), V(0, 200, -300)]; void S; return [];
  };
  function yazilar({ ekle, is, l, serbest, S }) {
    const [a, k] = is.id.split(':'); if (is.asama === 1 && (a.startsWith('omni')) && (serbest || l?.nesne === 'omni')) ekle('boş cep', cepYer(is.id === 'omni-iki' ? 1 : 0), 'kucuk', -62, 0);
    if (is.id === 'tel:al') ekle('plakanın yan kenarı', yk(k, 3, 27, 74), 'kucuk'); if (KOSE[k] && a === 'braket') ekle('plakanın dış kenarı', yk(k, 6, 29, -64), 'kucuk'); if (a === 'yana' && S.ayakta) { ekle('omni', dunya.cad(-250, 62, 185), 'kucuk', -60, 14); ekle('lastik', dunya.cad(-250, 62, -185), 'kucuk', 0, 24); }
  }
  const cepYer = (i) => { const w = 105 * Math.PI / 180, d = dunya.gobUst(i); return dunya.yerel(d, -14, 23.75 * Math.cos(w), 23.75 * Math.sin(w)); };
  /** Yatan robotun uçları ve yukarıdaki yanı: sahnede sabit yazar, robot dönünce yer değiştirir */
  function yonler(is, S) {
    if (etk.el?.faz === 'cek' && etk.el.nesne === 'robot') { const r = dunya.n.robot, y = (a, b, c) => dunya.yerel(r, a, b, c); return [['ÖN', y(0, 70, 330)], ['ARKA', y(0, 70, -330)], ['SAĞ YAN', y(215, 80, 0)], ['SOL YAN', y(-215, 80, 0)]]; }   /* robot dönerken yazılar onunla döner */
    if (is.asama < 2 || dunya.oynuyor || S.ayakta) return S.ayakta ? [['ÖN', dunya.cad(0, 100, 300)], ['ARKA', dunya.cad(0, 100, -300)]] : []; const s = S.yuz ? -1 : 1; return [['ÖN', dunya.cad(s * 96, 70, 300)], ['ARKA', dunya.cad(s * 96, 70, -300)], [s > 0 ? 'SAĞ YAN' : 'SOL YAN', dunya.cad(s * 190, 80, 0)]]; }
  const MINI = (S) => { const k = K.aktif(S); return k || (S.yuz ? 'ol' : 'os'); };
  return ortakSayfa(X, {
    K: SABIT, yon, adYer: (is, gen, w) => (is.id === 'tel:al' ? [[gen + 14 + w, 0]] : []), cevre, yazilar, yonler, sabit: () => null, cevirVar: (is) => K.yonIsi(montaj.S) === is.id && !(is.id.endsWith(':os') && !montaj.S.yon),
    git: { once(x) { if (K.yonIsi(montaj.S) === x.id) montaj.S.yon = 0; } }, mini: (_, S) => { const { s, z } = KOSE[MINI(S)], p = V(s * 210, 63, z), yn = z > 0 ? 'ÖN' : 'ARKA'; return { nokta: p, yon: V(s * 1.15, 0.28, Math.sign(z) * 1.9), yazilar: [[yn, V(0, 330, Math.sign(z) * 330)], [s > 0 ? 'SAĞ' : 'SOL', V(s * 430, -90, z > 0 ? 60 : -60)], ['', p]] }; },
    bittiOnce(r) { dunya.otur(r.is, montaj.S); }, bittiEk: (r) => (r.is.id === 'yana' ? { sure: 3800 } : r.is.el === 'cek' ? { sure: 900 } : r.is.id === 'tanis' ? { sure: 1200 } : {}), yaklasYok: () => false, yaklasUzak: () => 260,
  });
}
export const OBUR_UC = {
  kimlik: 'obur-uc', no: 4, ad: 'Öbür üç tekerlek', cumle: 'İki omniyi hazırlar, ön sağ, arka sol ve ön sol köşeye motorunu ve tekerini takarsın. Robotu öbür yanına yatırıp sonunda ayağa kaldırırsın.', anahtar: 'lale-montaj3d-obur-uc', durum, sonraki: { kimlik: 'alt-kat', ad: 'Alt kat' },
  Montaj: K.Montaj, ISLER: K.ISLER, SOKME: K.SOKME, ASAMALAR: K.ASAMALAR, Dunya: OburDunya, Etk: OburEtk, sayfa, hedefler: K.hedefler, takiliSoz: K.takiliSoz, sirasiz: K.sirasiz, asamali: true, tiklanir: K.tiklanir, talimat: K.talimat, neden: K.neden, uyari: K.uyari, oldu: K.oldu, bitis: K.bitis, nedenSigmaz: K.nedenSigmaz, buyuk: K.buyuk, TERIM: K.TERIM, TERIM_BICIM: K.TERIM_BICIM, SAG: K.SAG,
  adi: (n) => K.adi(n), cumleAdi: (n) => K.cumleAdi(n), yarim: (S) => S.tanis, zemin: () => false, imlecYok: () => false, mini: ['Biten robotta burası'], katmanlar: ['mini', 'plaka', 'takoz', 'teker'], kamera: { enUzak: 4200, enAlcak: -60 }, sahne: { tezgahY: -336, kur: tezgah },
  BOS: { omni: 'Omninin sırası daha gelmedi. Önce bu köşenin kaplini.', lastik: 'Lastik arka sol köşenin. Sırası gelince.', m335: 'Bu uzun cıvata omniyle göbek parçası için. Şimdi gireceği delik yok.', braket: 'Şimdi braket bekleyen bir köşe yok.', motor: 'Önce braket yerine gelsin, cıvataları sıkılsın.', kaplin: 'Önce motor sıkılsın, sonra kaplin.', m4: 'Şimdi bu cıvatanın gireceği delik hazır değil.', m3: 'Bu cıvata motoru brakete bağlar. Motor daha yerinde değil.', alyan: 'Şimdi bu alyanla sıkılacak bir vida yok.', etk: 'Etiket motorun kablosuna takılır. O köşenin motoru daha yerinde değil.', etk_os: '' },
};
