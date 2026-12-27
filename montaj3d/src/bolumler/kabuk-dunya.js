// Kabuk bandı kalıbı, üç boyutlu yanı: bandın modeli (CAD ağı + ısıl gömmeler), robottaki saydam yeri, numaralı delikler. Bant kaydı: etek-olcu.js. Modelin orijini bandın CAD kutusunun ortası, eksenler CAD.
import * as THREE from 'three';
import { V, mal } from '../yardim.js';
import { cadParca } from '../modeller/cad-parca.js';
import { gomme } from '../modeller/hazirlik-parca.js';
import { durus, Q, PI } from './ortak-dunya.js';
import { orta } from './etek-olcu.js';
const X_ = V(1, 0, 0), Y_ = V(0, 1, 0), DIK = Q();
const CIZGI = '#3d2c7d';
/** Ağın kenar çizgileri: iç yüzdeki kalın yer ve kabartmalar düz renkte seçilmiyordu */
const kenarCiz = (geo, o) => new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), new THREE.LineBasicMaterial({ color: CIZGI, transparent: true, depthWrite: false, ...o }));
/** Bandın modeli: ağ + kenar deliklerinin arkasındaki pirinç somunlar (ağızları dış yüzde) + kenar çizgileri. Malzemesi kendinin: iterken saydamlaşır */
export function bantModel(b) {
  const g = new THREE.Group(), o = orta(b), m = mal(b.renk, { roughness: 0.72 }).clone(); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = 1; const a = cadParca(b.kod, m), c = kenarCiz(a.geometry, { opacity: 0.7 }); g.userData = { ag: a, cizgi: c }; g.add(a); for (const d of b.delik) if (d.is === 'dikis') { const s = gomme(), y = durus(V(...d.p.map((v, i) => v - o[i])), V(...d.n), Math.abs(d.n[1]) > 0.9 ? X_ : Y_); s.position.copy(y.p); s.quaternion.copy(y.q); g.add(s); } g.add(c); return g;
}
/** Deliğin dibinden kesit: ağın somuna dayanan ilk 1 mm'si, yalnız delik kenarı çizgili. Köşedeki yakın görüntüde bandın yerine geçer: somun kendi renginde kalır, denk değilse kenardan taşar. Bandın modeline takılır, yalnız o görüntüde açılır */
export function delikKesit(b, no, model) {
  const { geometry: geo } = model.userData.ag, h = b.delik.find((x) => x.no === no), o = orta(b), p = V(...h.p.map((v, i) => v - o[i])), n = V(...h.n), P = geo.attributes.position, I = geo.index, q = V(0, 0, 0), olc = [...Array(P.count).keys()].map((i) => { q.fromBufferAttribute(P, i).sub(p); const d = q.dot(n); return { d, r: q.addScaledVector(n, -d).length() }; }), dip = Math.min(...olc.filter((k) => k.r < 6).map((k) => k.d)), yer = [];
  for (let i = 0; i < I.count; i += 3) { const u = [0, 1, 2].map((k) => I.getX(i + k)), k = u.map((j) => olc[j]); if (k.every((x) => x.r < 10 && x.d < dip + 1) && k.some((x) => x.d < dip + 0.1)) yer.push(...u); }
  const kes = geo.clone().setIndex(yer), kenar = new THREE.EdgesGeometry(kes, 28), K = kenar.attributes.position, l = [], ic = Math.min(...yer.map((j) => olc[j].r)); for (let i = 0; i < K.count; i += 2) { const c = [0, 1].map((k) => V(0, 0, 0).fromBufferAttribute(K, i + k)); if (c.every((v) => { q.copy(v).sub(p); const d = q.dot(n); return d < dip + 0.1 && q.addScaledVector(n, -d).length() < ic + 0.1; })) l.push(...c); }
  const g = new THREE.Group(), m = new THREE.Mesh(kes, new THREE.MeshStandardMaterial({ color: b.renk, emissive: b.renk, emissiveIntensity: 0.3, roughness: 0.8, side: THREE.DoubleSide, transparent: true, opacity: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })), c = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(l), new THREE.LineBasicMaterial({ color: CIZGI })); m.renderOrder = 6; c.renderOrder = 7; g.add(m, c); g.visible = false; model.add(g); return g;
}
/** Aynı görüntüdeki perçin somun: braketle aynı gri olunca seçilmiyordu; flanşı (dış R, iç r) açık çelik, deliğinin içinde dişler görünür (gerçek adım 0,5 mm bu boyda seçilmez, çizgiler iki kat aralıklı). +X dışa, orijin flanşın dış yüzü */
export function kesitSomun(R, r, adim) {
  const g = new THREE.Group(), L = 5, me = (o) => new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.2, emissiveIntensity: 0.35, ...o }), h = (a, b, x, m) => { const k = new THREE.Mesh(a ? new THREE.RingGeometry(a, b, 48) : new THREE.CircleGeometry(b, 48), m); k.rotation.y = PI / 2; k.position.x = x; g.add(k); }, koyu = me({ color: '#4a5157' });
  h(r + 0.4, R - 0.15, 0.04, me({ color: '#d5dade', emissive: '#9aa3ab' })); h(R - 0.15, R, 0.04, koyu); h(r, r + 0.4, 0.04, me({ color: '#8d969d', emissive: '#6d767d' }));   // havşa ve kenar: düz halka değil, dişli metal parça okunsun
  for (let x = 0; x < L; x += adim) for (const [k, renk] of [[0, '#b9c1c7'], [0.5, '#30363b']]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, adim / 2, 32, 1, true).rotateZ(PI / 2), new THREE.MeshBasicMaterial({ color: renk, side: THREE.BackSide })); d.position.x = 0.03 - x - (k + 0.25) * adim; g.add(d); }
  h(0, r, 0.03 - L, new THREE.MeshBasicMaterial({ color: '#15181b' })); g.visible = false; return g;
}
/** a 1: olduğu gibi, küçüldükçe arkası görünür (braketin ucu ve somunu) */
export function bantSaydam(g, a) { const { ag, cizgi } = g.userData, m = ag.material, s = a < 0.995; if (m.transparent !== s) { m.transparent = s; m.depthWrite = !s; m.needsUpdate = true; ag.castShadow = !s; } m.opacity = s ? a : 1; ag.renderOrder = s ? 4 : 0; cizgi.renderOrder = 5; }
/** Saydam yer: aynı ağ, aynı renk, kenar çizgili. Tutulmaz, gölge düşürmez */
export function saydamYer(b) {
  const g = new THREE.Group(), m = cadParca(b.kod, new THREE.MeshStandardMaterial({ color: b.renk, roughness: 0.8, transparent: true, opacity: 0.3, depthWrite: false })); m.castShadow = m.receiveShadow = false; m.renderOrder = 2; g.add(m);
  const c = kenarCiz(m.geometry, { opacity: 0.6 }); c.renderOrder = 3; g.add(c); return g;
}
/** Dört duruş: 0 doğru, 1 içi dışa (dik eksende yarım tur), 2 baş aşağı (itiş ekseninde yarım tur), 3 ikisi */
export function bantDurus(b, yon) { const it = V(...b.it), e = [null, Y_, it, it.clone().cross(Y_)][yon]; return e ? Q().setFromAxisAngle(e, PI) : DIK.clone(); }
/** Yerine oturmuş bandın duruşu. F: robotun duruşu, a: braket vidasının çevresinde dönmüş açı (derece) */
export function bantYeri(b, F, a = 0) { const o = V(...orta(b)), d = V(...b.delik.find((x) => x.is === 'braket').p), q = Q().setFromAxisAngle(V(...b.it), a * PI / 180); return { p: o.sub(d).applyQuaternion(q).add(d).applyQuaternion(F.q).add(F.p), q: F.q.clone().multiply(q) }; }
/** Numaralı deliğin dünyadaki yeri ve dışa yönü; d: bandın duruşu */
export function delikYeri(b, no, d) { const h = b.delik.find((x) => x.no === no), o = orta(b); return { p: V(...h.p.map((v, i) => v - o[i])).applyQuaternion(d.q).add(d.p), n: V(...h.n).applyQuaternion(d.q) }; }
/** Bandın kutusunun sekiz köşesi, d duruşunda */
export function bantKose(b, d) { const y = [0, 1, 2].map((i) => (b.bb[i + 3] - b.bb[i]) / 2), l = []; for (const x of [-1, 1]) for (const u of [-1, 1]) for (const z of [-1, 1]) l.push(V(x * y[0], u * y[1], z * y[2]).applyQuaternion(d.q).add(d.p)); return l; }
/** m noktasının, P noktalarının ekranda kapladığı alana uzaklığı (px); içindeyse 0 */
export function alanaUzak(P, m) {
  const s = [...P].sort((a, b) => a.x - b.x || a.y - b.y), don = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), yarim = (l) => { const h = []; for (const p of l) { while (h.length > 1 && don(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); }, H = [...yarim(s), ...yarim(s.reverse())]; let en = 1e9, ic = true;
  H.forEach((a, i) => { const b = H[(i + 1) % H.length], x = b.x - a.x, y = b.y - a.y, t = Math.max(0, Math.min(1, ((m.x - a.x) * x + (m.y - a.y) * y) / (x * x + y * y || 1))); if (don(a, b, m) < 0) ic = false; en = Math.min(en, Math.hypot(a.x + x * t - m.x, a.y + y * t - m.y)); }); return ic ? 0 : en;
}
const R = 9.5, ARA = 2 * R + 1.5;
/** Numaraları çizer: deliğin çevresinde ince halka (içindeki pirinç somun görünsün), yanında numara. Dış yüz bize bakıyorsa dolu, iç yüzden bakılıyorsa kesik. yalniz: yalnız bu numaralar, takili: vidası takılmış olanlar (halkasız, yeşil). İç yüzden bakılırken halka yok: kabartmanın biçimi örtülmesin */
export function numaraCiz({ E, arayuz, dunya }, b, d, { guc = 1, yalniz, takili = [] } = {}) {
  const c = arayuz.c, kam = dunya.sahne.kam.position, O = E(d.p), l = []; if (O.z >= 1) return l; for (const h of b.delik) {
    if (yalniz && !yalniz.includes(h.no)) continue; const { p, n } = delikYeri(b, h.no, d), q = E(p); if (q.z >= 1) continue; const sx = h.is === 'braket' ? 0 : Math.sign(q.x - O.x) || 1; l.push({ no: h.no, q, on: n.dot(kam.clone().sub(p)) > 0, sx, x: q.x + sx * (R + 15), y: q.y - (sx ? 0 : R + 16) });
  }
  /* aynı kenardaki numaralar küçük ekranda üst üste binmesin */ for (const s of [-1, 1]) { const k = l.filter((h) => h.sx === s).sort((a, e) => a.y - e.y); for (let t = 0; t < 3; t++) for (let i = 1; i < k.length; i++) { const e = (ARA - (k[i].y - k[i - 1].y)) / 2; if (e > 0) { k[i].y += e; k[i - 1].y -= e; } } }
  c.globalAlpha = guc; for (const { no, q, on, x, y } of l) {
    const v = takili.includes(no); if (!v && on) arayuz.cift((k) => k.arc(q.x, q.y, 7.5, 0, 7), 1.4, '#fff'); c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = v ? '#1f8a4c' : on ? '#fff' : 'rgba(255,255,255,.62)'; c.fill(); c.lineWidth = 2; c.strokeStyle = v ? '#0f5c30' : '#5b45a3'; if (!on) c.setLineDash([3, 2.5]); c.stroke(); c.setLineDash([]);
    c.fillStyle = v ? '#fff' : '#2c2160'; c.font = '700 12px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(no), x, y + 0.5);
  } c.globalAlpha = 1; return l;
}
/** Bandın ön ve arka kenarına yazı: alt köşenin dışında; bir numaraya (numaraCiz'in döndürdüğü yerler) değiyorsa dışa kayar */
export function kenarYaz({ E, ekle }, b, d, no = []) { const O = E(d.p); for (const [ad, s] of [['ön kenar', 1], ['arka kenar', -1]]) { const p = V((b.bb[3] - b.bb[0]) / 2 * 0.95, -(b.bb[4] - b.bb[1]) / 2, s * (b.bb[5] - b.bb[2]) / 2).applyQuaternion(d.q).add(d.p), q = E(p), x = q.x - O.x, y = q.y - O.y, u = Math.hypot(x, y) || 1; let k = 1; while (k < 3 && no.some((n) => Math.abs(q.x + x / u * 30 * k - n.x) < 38 + R && Math.abs(q.y + y / u * 22 * k - n.y) < 13 + R)) k += 0.2; ekle(ad, p, 'kucuk', x / u * 30 * k, y / u * 22 * k); } }
