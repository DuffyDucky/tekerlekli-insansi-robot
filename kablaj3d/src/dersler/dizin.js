// Ders listesi. Yeni ders: verisini bu klasöre yaz, DERS nesnesini buraya ekle, dünyasını ana.js'teki DUNYALAR'a bağla.
import { DERS as arkaSag } from './arka-sag.js';
import { DERS as sagSurucu } from './sag-surucu.js';
import { DERS as solSurucu } from './sol-surucu.js';
import { DERS as donusturucu } from './donusturucu.js';
import { DERS as tezgahAyari } from './tezgah-ayari.js';
import { DERS as kartYapimi } from './kart-yapimi.js';
import { DERS as elektronikKati } from './elektronik-kati.js';
import { DERS as anaHat } from './ana-hat.js';
import { DERS as roleAcil } from './role-acil-stop.js';
import { DERS as panelCikis } from './panel-cikislari.js';
import { DERS as sonarlar } from './sonarlar.js';
import { DERS as boyunGovde } from './boyun-govde.js';
import { DERS as gogusUsb } from './gogus-usb.js';
import { DERS as kollar } from './kollar.js';
import { DERS as ilkEnerji } from './ilk-enerji.js';
export const DERSLER = [arkaSag, sagSurucu, solSurucu, donusturucu, tezgahAyari, kartYapimi, elektronikKati, anaHat, roleAcil, panelCikis, sonarlar, boyunGovde, gogusUsb, kollar, ilkEnerji];
/** Bütün rehber: 73 kablonun her biri tam bir derste (uret.mjs denetler). Kablosu olmayan ders haritada çizgi yakmaz. */
export const PLAN = [
  ['Arka sağ motor', 'M04 N02'], ['Sağ motor sürücüsü', 'M03 G13 B02'], ['Sol motor sürücüsü', 'M01 M02 N01 G12 B01'], ['Dönüştürücüler', 'G14 G15 SV1 SV2 G18 G19'], ['Tezgâh ayarı', ''], ['Kart yapımı', ''],
  ['Elektronik katı', 'X01 I01 I02 P01 P02'], ['Ana hat ve şarj', 'G01 G02 G03 G04 G05 G06 G07'], ['Röle, ön şarj, acil stop', 'G08 G09 G10 G11 A01 A02 A03 A04 A05 A06'], ['Panel çıkışları', 'G16 SV3 P03 G20 G22'],
  ['Sonarlar', 'Q01 Q02 Q03'], ['Kafa gücü', 'K01 K02 K03 K04 K05'], ['Kafa veri ve ses', 'U01 AU1 AU2 C01 H01'], ['Boyun ve gövde', 'G17 S09 S10 U03 H02 AU3'], ['Göğüs ve USB', 'G21 U05 U06'],
  ['Kollar', 'S01 S02 S03 S04 S05 S06 S07 S08'], ['İlk enerji', ''], ['Devreye alma', ''],
].map(([ad, k], i) => ({ no: i + 1, ad, kablolar: k ? k.split(' ') : [], hazir: DERSLER.some((d) => d.no === i + 1) }));
/** Daha yapılmamış dersler: seçim ekranında "sırada" diye görünür, açılmaz */
export const SIRADA = PLAN.filter((p) => !p.hazir).map((p) => p.ad);
