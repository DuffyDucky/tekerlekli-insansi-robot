// Bozma koşusunda ölçülmüş veriyi yeniden kullanır (LALE_VERI: dosya yolu). Yol verilmemişse her zaman yeniden ölçer.
import fs from 'node:fs';
export const olculen = async (olc) => { const y = process.env.LALE_VERI; if (y && fs.existsSync(y)) return JSON.parse(fs.readFileSync(y, 'utf8')); const v = olc(); if (y) fs.writeFileSync(y, JSON.stringify(v)); return v; };
