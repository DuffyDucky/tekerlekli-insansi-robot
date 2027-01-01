// Kol dünyası (ders 16): DunyaGovde + iki uzatmanın kesilen fişleri. Durum: kes.u1, kes.u2 (birinci ve ikinci uzatmanın kesik fişi)
import { DunyaGovde } from './dunya-govde.js';
export class DunyaKol extends DunyaGovde {
  kur(S, hemen = false) { super.kur(S, hemen); this.P.uz?.m.kes(this.S.kes?.u1, this.S.kes?.u2); }
}
