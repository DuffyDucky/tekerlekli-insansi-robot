// Kaynak: kablaj3d/src/ses.js (22.12.2026 kopyası). Eklenen: tik, gicir, dayandi, carp, kay, otur.
// Kısa sesler, hepsi WebAudio ile üretilir (dosya yok).
let c = null, ana = null, ac = true; const surekli = {};
try { ac = localStorage.getItem('lale-montaj3d-ses') !== '0'; } catch {}
function kur() { if (c) return true; const A = window.AudioContext; if (!A) return false; c = new A(); ana = c.createGain(); ana.gain.value = 0.55; ana.connect(c.destination); return true; }
/** Ses aygıtını yükleme ekranında açar: ilk açılış yaklaşık 0,4 sn sürüyor, ilk hareketi donduruyordu */
export function sesHazirla() { try { if (ac) kur(); } catch {} }
function hazir() { if (!ac || !kur()) return false; if (c.state === 'suspended') c.resume(); return true; }
function gurultu(sure, f, q, g, tur = 'bandpass', gec = 0) { const n = Math.floor(c.sampleRate * sure), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), y = c.createBiquadFilter(), k = c.createGain(); s.buffer = b; y.type = tur; y.frequency.value = f; y.Q.value = q; k.gain.value = g; s.connect(y).connect(k).connect(ana); s.start(c.currentTime + gec); }
function ton(f, sure, g, tur = 'sine', f2 = f, gec = 0) { const o = c.createOscillator(), k = c.createGain(), t = c.currentTime + gec; o.type = tur; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + sure); k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(g, t + 0.004); k.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(k).connect(ana); o.start(t); o.stop(t + sure + 0.02); }
const SES = {
  tut: () => gurultu(0.03, 1800, 1.2, 0.12), birak: () => gurultu(0.045, 700, 1, 0.14), klik: () => { gurultu(0.022, 3600, 2.2, 0.6); ton(1500, 0.03, 0.12, 'square', 700); gurultu(0.05, 900, 1.5, 0.5, 'bandpass', 0.028); },
  kucukKlik: () => gurultu(0.02, 2600, 3, 0.35), disli: () => gurultu(0.014, 2100, 5, 0.2), sinir: () => { gurultu(0.05, 420, 2, 0.6); ton(170, 0.07, 0.2, 'triangle', 110); }, kopar: () => { gurultu(0.09, 1500, 0.8, 0.5); gurultu(0.04, 4200, 2, 0.3, 'bandpass', 0.07); },
  ayril: () => { gurultu(0.08, 600, 0.9, 0.7); ton(220, 0.09, 0.2, 'triangle', 90); }, ret: () => { ton(210, 0.11, 0.16, 'triangle', 165); ton(165, 0.14, 0.14, 'triangle', 130, 0.1); }, tamam: () => { ton(660, 0.13, 0.1); ton(990, 0.22, 0.1, 'sine', 990, 0.09); },
  bitti: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.35, 0.1, 'sine', f, i * 0.11)), halka: () => ton(780, 0.09, 0.09, 'sine', 1100), kalem: () => gurultu(0.07, 3400, 1.4, 0.1), gergin: () => gurultu(0.12, 300, 2, 0.3),
  tik: () => gurultu(0.012, 2900, 6, 0.16), gicir: () => { gurultu(0.05, 520, 3, 0.22); ton(140, 0.05, 0.05, 'sawtooth', 120); }, dayandi: () => { gurultu(0.06, 300, 1.6, 0.8); ton(125, 0.1, 0.3, 'triangle', 80); gurultu(0.02, 2200, 3, 0.3, 'bandpass', 0.01); }, carp: () => { gurultu(0.03, 2600, 5, 0.7); ton(1900, 0.09, 0.16, 'triangle', 1500); ton(2750, 0.06, 0.08, 'sine', 2500); }, kay: () => { gurultu(0.16, 900, 1.2, 0.35); ton(420, 0.14, 0.06, 'sawtooth', 260); }, otur: () => { gurultu(0.05, 240, 1.2, 0.9); ton(95, 0.09, 0.3, 'sine', 60); },
};
export function cal(ad) { if (hazir()) try { SES[ad]?.(); } catch {} }
/** Sürekli ses: 'cizirti' (lehim), 'hava' (ısı tabancası), 'bip' (ölçü aleti). ac=false durdurur. */
export function sur(ad, calsin) {
  const v = surekli[ad]; if (!calsin) { if (v) { v.k.gain.setTargetAtTime(0, c.currentTime, 0.03); setTimeout(() => { try { v.s.stop(); } catch {} }, 200); delete surekli[ad]; } return; } if (v || !hazir()) return;
  const k = c.createGain(); k.gain.value = 0; k.connect(ana); let s; if (ad === 'bip') { s = c.createOscillator(); s.type = 'square'; s.frequency.value = 2050; k.gain.setTargetAtTime(0.045, c.currentTime, 0.004); s.connect(k); }
  else { const n = c.sampleRate, b = c.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (ad === 'cizirti' ? (Math.random() > 0.93 ? 1 : 0.22) : 0.8); s = c.createBufferSource(); s.buffer = b; s.loop = true; const y = c.createBiquadFilter(); y.type = 'bandpass'; y.frequency.value = ad === 'cizirti' ? 5200 : 850; y.Q.value = 0.6; s.connect(y).connect(k); k.gain.setTargetAtTime(ad === 'cizirti' ? 0.12 : 0.22, c.currentTime, 0.08); }
  s.start(); surekli[ad] = { s, k };
}
export const sesAcik = () => ac;
export function sesDegistir() { if (ac) for (const a of Object.keys(surekli)) sur(a, false); ac = !ac; try { localStorage.setItem('lale-montaj3d-ses', ac ? '1' : '0'); } catch {} if (ac) cal('kucukKlik'); return ac; }
