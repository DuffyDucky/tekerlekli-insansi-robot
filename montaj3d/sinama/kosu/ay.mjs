import fs from 'node:fs';
const P = process.argv[2]; const f = (n, l) => { let s = fs.readFileSync(P + '/' + n, 'utf8'); for (const [a, b] of l) { if (s.split(a).length !== 2) throw Error(n + ' ' + (s.split(a).length - 1) + ' tane: ' + a.slice(0, 90)); s = s.replace(a, () => b); } fs.writeFileSync(P + '/' + n, s); };
f('src/arayuz.js', [
  ["Karar vermez; ana.js ne derse onu gösterir.\nimport { ASAMALAR } from './durum.js';\nimport { TERIM, SAG, TERIM_BICIM } from './metin.js';\n", "Karar vermez; kabuk.js ne derse onu gösterir. Bölüm (B): ASAMALAR, TERIM, TERIM_BICIM, SAG, mini (küçük görünüm başlıkları).\n"],
  ["  constructor(kap, is) {\n    this.is = is;", "  constructor(kap, is, B) {\n    this.is = is; this.B = B;"],
  ["ASAMALAR.map((a) => `<li>", "B.ASAMALAR.map((a) => `<li>"],
  ["'<span><b>Ayaktayken</b></span><div></div><span><b>Şimdi: sol yanına yatık</b></span><div></div><i></i>'", "(B.mini || ['Ayaktayken', 'Şimdi: sol yanına yatık']).map((a) => `<span><b>${a}</b></span><div></div>`).join('') + '<i></i>'"],
  ["textContent = SAG;", "textContent = B.SAG;"],
  ["dug('yardim', 'Yardım', 'H', () => this.yardimAc());", "dug('yardim', 'Yardım', 'H', () => this.yardimAc()); dug('bolumler', 'Bölümler', 'B', is.bolumler);"],
  ["goster: S('<path d=\"M8.5 5.5v13l10.5-6.5z\"/>'),", "goster: S('<path d=\"M8.5 5.5v13l10.5-6.5z\"/>'), bolumler: S('<path d=\"M4.5 5h6v6h-6zM13.5 5h6v6h-6zM4.5 14h6v5h-6zM13.5 14h6v5h-6z\"/>'),"],
  ["<dt>S</dt><dd>Ses</dd>", "<dt>S</dt><dd>Ses</dd><dt>B</dt><dd>Bölümler (yerin kayıtlı kalır)</dd>"],
  ["const b = this.miniKap.querySelectorAll('b')[1], s", "const b = this.miniKap.querySelectorAll('b')[1]; if (!b) return; const s"],
  ["this.sira.textContent = ASAMALAR[a.asama]", "this.sira.textContent = this.B.ASAMALAR[a.asama]"],
  ["const gor = new Set(), k = Object.keys(TERIM)", "const { TERIM, TERIM_BICIM } = this.B, gor = new Set(), k = Object.keys(TERIM)"],
  ["this.asama(ASAMALAR.length, 0);", "this.asama(this.B.ASAMALAR.length, 0);"],
]);
f('src/sahne.js', [
  ["constructor(kap) {", "/** o.kur(sahne): bölümün kendi tezgâhı; verilmezse 3. bölümün tepsisi ve takozları */\n  constructor(kap, o = {}) {"],
  ["this.tezgahKur(); addEventListener", "this.tezgahKur(o.tezgahY ?? TEZGAH_Y, o.kur); addEventListener"],
  ["  tezgahKur() {\n    const y = TEZGAH_Y, ah", "  tezgahKur(y, kur) {\n    const ah"],
  ["t.castShadow = false; this.s.add(t);", "t.castShadow = false; this.s.add(t); if (kur) return kur(this);"],
  ["async cadKur(c) {", "/** katmanlar: yalnız bu katmanlar kurulur (verilmezse hepsi) */\n  async cadKur(c, katmanlar) {"],
  ["for (const [k, renkler] of Object.entries(top)) {", "for (const [k, renkler] of Object.entries(top)) { if (katmanlar && !katmanlar.includes(k)) continue;"],
]);
f('src/kabuk.js', [["ses() { arayuz.ses(sesDegistir()); },", "ses() { arayuz.ses(sesDegistir()); }, bolumler() { bolumlereDon(); },"], ["r: 'cevir' }", "r: 'cevir', b: 'bolumler' }"], ["import { V } from './yardim.js';", "import { V } from './yardim.js';\nimport { bolumlereDon } from './secim.js';"]]);
f('src/kamera.js', [["constructor(kam) { this.kam = kam;", "constructor(kam, o = {}) { this.kam = kam; this.enUzak = o.enUzak || 2600; this.enAlcak = o.enAlcak ?? -160;"], ["Math.min(2600, this.hk", "Math.min(this.enUzak, this.hk"], ["if (this.kam.position.y < -160) this.kam.position.y = -160;", "if (this.kam.position.y < this.enAlcak) this.kam.position.y = this.enAlcak;"]]);
f('src/stil.css', [["\n.dug.gec{color:var(--soluk)}", `
.dug.gec{color:var(--soluk)}

/* Açılış: bölüm seçimi (kaynak: kablaj3d/src/stil.css .ders-sec, 22.12.2026) */
.bolum-sec{position:fixed;inset:0;overflow:auto;padding:max(28px,7vh) 24px 28px;background:#dfe3e4}
.bolum-sec>*{max-width:760px;margin-left:auto;margin-right:auto}
.bolum-sec h1{margin-top:0;margin-bottom:6px;font-size:30px;line-height:1.2}
.bolum-sec .giris{margin-top:0;margin-bottom:22px;font-size:17px;color:#3f4a51;text-wrap:pretty}
.bolum-sec ol{list-style:none;padding:0;margin-top:0;margin-bottom:26px;display:grid;gap:12px}
.bolum-sec li{display:flex;gap:18px;align-items:center;background:var(--kagit);border-radius:12px;padding:16px 20px;box-shadow:0 2px 12px rgba(20,26,32,.12)}
.bolum-sec .no{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--murekkep);color:#fff;font-size:18px}
.bolum-sec .no.bitti{background:var(--iyi)}
.bolum-sec .orta{flex:1;min-width:0}
.bolum-sec h2{margin:0;font-size:21px;line-height:1.25}
.bolum-sec li p{margin:3px 0 0;font-size:16px;text-wrap:pretty}
.bolum-sec li .durum{font-size:14px;color:var(--soluk)}
.bolum-sec li .once{margin-top:4px;font-size:15px;font-weight:600;color:var(--uyari)}
.bolum-sec .dugmeler{margin:0;flex-direction:column;flex:none}
.bolum-sec .dug{justify-content:center;font:inherit;color:inherit;cursor:pointer}
.bolum-sec h3{margin-top:0;margin-bottom:4px;font-size:15px;color:var(--soluk)}
.bolum-sec .sirada{margin-top:0;font-size:16px;color:var(--soluk)}
@media (max-width:640px){.bolum-sec li{flex-wrap:wrap}.bolum-sec .dugmeler{width:100%;flex-direction:row}}
@media (min-width:1700px) and (min-height:840px){.bolum-sec>*{max-width:900px}.bolum-sec h1{font-size:36px}.bolum-sec h2{font-size:25px}.bolum-sec li p,.bolum-sec .giris{font-size:19px}.bolum-sec li .durum{font-size:16.5px}}`]]);
