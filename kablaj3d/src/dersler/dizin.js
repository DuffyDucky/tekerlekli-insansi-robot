// Ders listesi. Yeni ders: verisini bu klasöre yaz, DERS nesnesini buraya ekle, dünyasını ana.js'teki DUNYALAR'a bağla.
import { DERS as arkaSag } from './arka-sag.js';
import { DERS as sagSurucu } from './sag-surucu.js';
export const DERSLER = [arkaSag, sagSurucu];
/** Daha yapılmamış dersler: seçim ekranında "sırada" diye görünür, açılmaz */
export const SIRADA = ['Sol motor sürücüsü', 'Güç paneli', 'Sinyal katı', 'Kollar', 'Kafa'];
