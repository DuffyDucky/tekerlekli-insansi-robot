// Kabuk bandı kalıbı, üç boyutlu yanı: bandın modeli (CAD ağı + ısıl gömmeler), robottaki saydam yeri, numaralı delikler. Bant kaydı bölümün ölçü dosyasında (etek-olcu.js). Modelin orijini bandın CAD kutusunun ortası, eksenler CAD.
import * as THREE from 'three';
import { V, mal } from '../yardim.js';
import { ALYAN } from '../duzeltme.js';
import { cadParca } from '../modeller/cad-parca.js';
import { gomme } from '../modeller/hazirlik-parca.js';
import { durus, Q, PI } from './ortak-dunya.js';
import { orta, BINEN, GOMME_R, M3, vidaOlc } from './kabuk-olcu.js';
import { basvuruNo, yolKay } from './kabuk-kalip.js';
const X_ = V(1, 0, 0), Y_ = V(0, 1, 0), DIK = Q();
/** Kenar çizgisi gerçek mi: orta noktasına değen, ince kıymık olmayan üçgenler aynı yöne bakıyorsa düz yüzün üstünde çiziktir (2 mm'den kısası gözle seçilmez, bakılmaz) */
function duzde(geo) {
  const P = geo.attributes.position, I = geo.index, T = []; for (let i = 0; i < I.count; i += 3) { const v = [0, 1, 2].map((k) => V(0, 0, 0).fromBufferAttribute(P, I.getX(i + k))), n = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])), al = n.length(); if (al > 0.1 * Math.max(v[0].distanceTo(v[1]), v[1].distanceTo(v[2]), v[2].distanceTo(v[0]))) T.push({ n: n.divideScalar(al), t: new THREE.Triangle(...v), b: new THREE.Box3().setFromPoints(v).expandByScalar(0.3) }); }
  const q = V(0, 0, 0); return (a, b) => { if (a.distanceTo(b) < 2) return false; const m = a.clone().add(b).multiplyScalar(0.5), N = T.filter((t) => t.b.containsPoint(m) && t.t.closestPointToPoint(m, q).distanceTo(m) < 0.3).map((t) => t.n); return N.length > 0 && N.every((x) => N.every((y) => x.dot(y) > 0.906)); };
}
/** Yuvarlatılmış köşenin üçgenlerinden kalan kopuk çizikler atılır: ucu açık, 60 mm'den kısa parça gerçek kenar değildir */
function cizikAt(ham, ag) {
  const cizik = duzde(ag), P0 = ham.attributes.position, ad0 = (i) => [P0.getX(i), P0.getY(i), P0.getZ(i)].map((v) => Math.round(v * 20)).join(), tek = new Map(); for (let i = 0; i < P0.count; i += 2) { const k = [ad0(i), ad0(i + 1)].sort().join('|'); if (!tek.has(k) && !cizik(V(P0.getX(i), P0.getY(i), P0.getZ(i)), V(P0.getX(i + 1), P0.getY(i + 1), P0.getZ(i + 1)))) tek.set(k, [i, i + 1].flatMap((j) => [P0.getX(j), P0.getY(j), P0.getZ(j)])); } /* ağın yarığında aynı çizgi iki kez gelir: bir kez sayılır */ const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([...tek.values()].flat(), 3));
  const P = geo.attributes.position, ad = (i) => [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v * 20)).join(), bag = new Map(), kok = (k) => { while (bag.get(k) !== k) k = bag.get(k); return k; }, say = new Map(); for (let i = 0; i < P.count; i += 2) { const a = ad(i), b = ad(i + 1); for (const k of [a, b]) { if (!bag.has(k)) bag.set(k, k); say.set(k, (say.get(k) || 0) + 1); } bag.set(kok(a), kok(b)); }
  const boy = new Map(), acik = new Set(), al = []; for (let i = 0; i < P.count; i += 2) { const k = kok(ad(i)); boy.set(k, (boy.get(k) || 0) + V(P.getX(i) - P.getX(i + 1), P.getY(i) - P.getY(i + 1), P.getZ(i) - P.getZ(i + 1)).length()); } for (const [k, n] of say) if (n === 1) acik.add(kok(k)); for (let i = 0; i < P.count; i += 2) { const k = kok(ad(i)); if (boy.get(k) >= (acik.has(k) ? 60 : 9)) /* en küçük delik Ø3,4: çevresi 10,7 mm; altı ağın kıymığıdır */ for (const j of [i, i + 1]) al.push(P.getX(j), P.getY(j), P.getZ(j)); } return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(al, 3));
}
/** Ağın kenar çizgileri: iç yüzdeki kalın yer ve kabartmalar düz renkte seçilmiyordu */
const kenarCiz = (geo, renk, o) => new THREE.LineSegments(cizikAt(new THREE.EdgesGeometry(geo, 28), geo), new THREE.LineBasicMaterial({ color: renk, transparent: true, depthWrite: false, ...o }));
/** Bandın modeli: ağ + kenar deliklerinin arkasındaki pirinç somunlar (ağızları dış yüzde; ek: bu bölümde boş kalan, numarasız olanlar) + kenar çizgileri. Malzemesi kendinin: iterken saydamlaşır */
export function bantModel(b) {
  const g = new THREE.Group(), o = orta(b), m = mal(b.renk, { roughness: 0.72 }).clone(); m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = 1; const a = cadParca(b.kod, m), c = kenarCiz(a.geometry, b.koyu[0], { opacity: 0.7 }); g.userData = { ag: a, cizgi: c }; g.add(a); for (const d of [...b.delik.filter((d) => d.is === 'gomme'), ...(b.ek || [])]) { const s = gomme(), y = durus(V(...d.p.map((v, i) => v - o[i])), V(...d.n), Math.abs(d.n[1]) > 0.9 ? X_ : Y_); s.position.copy(y.p); s.quaternion.copy(y.q); g.add(s); } g.add(c); return g;
}
/** Bandın rengi: seçilmemiş aday gri durur, seçilince kendi rengini alır */
export function bantRenk(g, b, gri) { const { ag, cizgi } = g.userData; ag.material.color.set(gri ? '#b9bdc0' : b.renk); cizgi.material.color.set(gri ? '#4a5157' : b.koyu[0]); }
/** Deliğin dibinden kesit: ağın somuna dayanan ilk 1 mm'si, yalnız delik kenarı çizgili. Köşedeki yakın görüntüde bandın yerine geçer: somun kendi renginde kalır, denk değilse kenardan taşar. Bandın modeline takılır, yalnız o görüntüde açılır */
export function delikKesit(b, no, model) {
  const { geometry: geo } = model.userData.ag, h = b.delik.find((x) => x.no === no), o = orta(b), p = V(...h.p.map((v, i) => v - o[i])), n = V(...h.n), P = geo.attributes.position, I = geo.index, q = V(0, 0, 0), olc = [...Array(P.count).keys()].map((i) => { q.fromBufferAttribute(P, i).sub(p); const d = q.dot(n); return { d, r: q.addScaledVector(n, -d).length() }; }), dip = Math.min(...olc.filter((k) => k.r < 6).map((k) => k.d)), yer = [];
  for (let i = 0; i < I.count; i += 3) { const u = [0, 1, 2].map((k) => I.getX(i + k)), k = u.map((j) => olc[j]); if (k.every((x) => x.r < 10 && x.d < dip + 1) && k.some((x) => x.d < dip + 0.1)) yer.push(...u); }
  const kes = geo.clone().setIndex(yer), kenar = new THREE.EdgesGeometry(kes, 28), K = kenar.attributes.position, l = [], ic = Math.min(...yer.map((j) => olc[j].r)); for (let i = 0; i < K.count; i += 2) { const c = [0, 1].map((k) => V(0, 0, 0).fromBufferAttribute(K, i + k)); if (c.every((v) => { q.copy(v).sub(p); const d = q.dot(n); return d < dip + 0.1 && q.addScaledVector(n, -d).length() < ic + 0.1; })) l.push(...c); }
  const g = new THREE.Group(), m = new THREE.Mesh(kes, new THREE.MeshStandardMaterial({ color: b.renk, emissive: b.renk, emissiveIntensity: 0.3, roughness: 0.8, side: THREE.DoubleSide, transparent: true, opacity: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })), c = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(l), new THREE.LineBasicMaterial({ color: b.koyu[0] })); m.renderOrder = 6; c.renderOrder = 7; g.add(m, c); g.visible = false; model.add(g); return g;
}
/** Aynı görüntüdeki perçin somun: braketle aynı gri olunca seçilmiyordu; flanşı (dış R, iç r) açık çelik, deliğinin içinde dişler görünür (gerçek adım bu boyda seçilmez, çizgiler iki kat aralıklı). +X dışa, orijin flanşın dış yüzü */
export function kesitSomun(R, r, adim, pirinc) {
  const g = new THREE.Group(), L = 5, me = (o) => new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.2, emissiveIntensity: 0.35, ...o }), h = (a, b, x, m) => { const k = new THREE.Mesh(a ? new THREE.RingGeometry(a, b, 48) : new THREE.CircleGeometry(b, 48), m); k.rotation.y = PI / 2; k.position.x = x; g.add(k); }, koyu = me({ color: pirinc ? '#6b4c12' : '#4a5157' }), [ac, ac2, orta_, orta2] = pirinc ? ['#e8c46a', '#a8842f', '#b98f35', '#8a6a22'] : ['#d5dade', '#9aa3ab', '#8d969d', '#6d767d'];
  h(r + 0.4, R - 0.15, 0.04, me({ color: ac, emissive: ac2 })); h(R - 0.15, R, 0.04, koyu); h(r, r + 0.4, 0.04, me({ color: orta_, emissive: orta2 }));   // havşa ve kenar: düz halka değil, dişli metal parça okunsun
  for (let x = 0; x < L; x += adim) for (const [k, renk] of [[0, '#b9c1c7'], [0.5, '#30363b']]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, adim / 2, 32, 1, true).rotateZ(PI / 2), new THREE.MeshBasicMaterial({ color: renk, side: THREE.BackSide })); d.position.x = 0.03 - x - (k + 0.25) * adim; g.add(d); }
  h(0, r, 0.03 - L, new THREE.MeshBasicMaterial({ color: '#15181b' })); g.visible = false; return g;
}
/** Başvuru deliğinin arkasındaki somunun dış yüzü ve dışa yönü (CAD): braketin perçin somunu; braketsiz bantta komşunun pirinç somunu */
export const somunYeri = (b) => { const h = b.delik.find((x) => x.no === basvuruNo(b)), ic = h.is === 'braket' ? b.somun.ic : BINEN; return { p: h.p.map((v, i) => +(v - h.n[i] * ic).toFixed(2)), n: h.n, pirinc: h.is !== 'braket' }; };
/** Köşedeki görüntünün somunu, yerinde */
export function yerliSomun(b, F) { const y = somunYeri(b), g = kesitSomun(y.pirinc ? GOMME_R : b.somun.flans, y.pirinc ? 1.5 : b.somun.r, 2 * (y.pirinc ? M3 : vidaOlc(b.vida)).adim, y.pirinc), d = durus(V(...y.p).applyQuaternion(F.q).add(F.p), V(...y.n).applyQuaternion(F.q), Y_); g.position.copy(d.p); g.quaternion.copy(d.q); return g; }
/** Bandın no numaralı delikten geçen düşey kesiti: ağın o düzlemdeki gerçek çizgisi, içi dolu. Kalın yerin duvardan ne kadar kalın olduğu burada görünür. Bandın modeline takılır, yalnız köşedeki görüntüde açılır */
export function bantKesiti(b, no, model) {
  const geo = model.userData.ag.geometry, h = b.delik.find((x) => x.no === no), o = orta(b), p = V(...h.p.map((v, i) => v - o[i])), n = V(...h.n), t = n.clone().cross(Y_).normalize(), P = geo.attributes.position, I = geo.index, v = V(0, 0, 0), nk = [...Array(P.count).keys()].map((i) => { v.fromBufferAttribute(P, i).sub(p); return [v.dot(n), v.y, v.dot(t) + 0.0037]; }), ad = (q) => `${Math.round(q[0] * 50)},${Math.round(q[1] * 50)}`, bag = new Map(), ekle = (a, c) => { const k = ad(a); if (!bag.has(k)) bag.set(k, { q: a, l: [] }); bag.get(k).l.push(c); };
  for (let i = 0; i < I.count; i += 3) { const u = [0, 1, 2].map((k) => nk[I.getX(i + k)]), c = []; for (const [a, e] of [[0, 1], [1, 2], [2, 0]]) { let x = u[a], y = u[e]; if (x[2] > 0 === y[2] > 0) continue; if (x[2] > y[2]) [x, y] = [y, x]; const f = x[2] / (x[2] - y[2]); c.push([x[0] + (y[0] - x[0]) * f, x[1] + (y[1] - x[1]) * f]); } if (c.length === 2 && ad(c[0]) !== ad(c[1])) { ekle(c[0], c[1]); ekle(c[1], c[0]); } }
  const sekil = []; while (bag.size) { const l = []; let k = bag.keys().next().value; while (bag.has(k)) { const { q, l: s } = bag.get(k); bag.delete(k); l.push(new THREE.Vector2(...q)); const y = s.find((c) => bag.has(ad(c))); if (!y) break; k = ad(y); } if (l.length > 2) sekil.push(new THREE.Shape(l)); }
  const geo2 = new THREE.ShapeGeometry(sekil), g = new THREE.Group(), m = new THREE.Mesh(geo2, new THREE.MeshBasicMaterial({ color: b.renk, side: THREE.DoubleSide })), c = new THREE.LineSegments(new THREE.EdgesGeometry(geo2, 1), new THREE.LineBasicMaterial({ color: b.koyu[0] })); g.add(m, c); g.position.copy(p); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(n, Y_, n.clone().cross(Y_))); g.visible = false; g.userData = { sekil, yan: t }; model.add(g); return g;
}
/** a 1: olduğu gibi, küçüldükçe arkası görünür (braketin ucu ve somunu) */
export function bantSaydam(g, a) { const { ag, cizgi } = g.userData, m = ag.material, s = a < 0.995; if (m.transparent !== s) { m.transparent = s; m.depthWrite = !s; m.needsUpdate = true; ag.castShadow = !s; } m.opacity = s ? a : 1; ag.renderOrder = s ? 4 : 0; cizgi.renderOrder = 5; }
/** Saydam yer: aynı ağ, aynı renk, kenar çizgili. Tutulmaz, gölge düşürmez */
export function saydamYer(b) {
  const g = new THREE.Group(), m = cadParca(b.kod, new THREE.MeshStandardMaterial({ color: b.renk, roughness: 0.8, transparent: true, opacity: 0.3, depthWrite: false })); m.castShadow = m.receiveShadow = false; m.renderOrder = 2; g.add(m);
  const c = kenarCiz(m.geometry, b.koyu[0], { opacity: 0.6 }); c.renderOrder = 3; g.add(c); return g;
}
/** Dört duruş: 0 doğru, 1 içi dışa (dik eksende yarım tur), 2 baş aşağı (itiş ekseninde yarım tur; yukarıdan inen bantta deliklerin baktığı yatay eksende), 3 ikisi */
export function bantDurus(b, yon) { const it = Math.abs(b.it[1]) > 0.7 ? V(b.delik[0]?.n[0] || 0, 0, b.delik[0]?.n[2] || 0).normalize() : V(...b.it), e = [null, Y_, it, it.clone().cross(Y_)][yon]; return e ? Q().setFromAxisAngle(e, PI) : DIK.clone(); }
/** Yerine oturmuş bandın duruşu. F: robotun duruşu, a: braket vidasının çevresinde dönmüş açı (derece; braketsiz bant dönmez) */
export function bantYeri(b, F, a = 0) { const o = V(...orta(b)), h = b.delik.find((x) => x.is === 'braket'), d = h ? V(...h.p) : o.clone(), q = h && a ? Q().setFromAxisAngle(V(...h.n), a * PI / 180) : Q(); return { p: o.sub(d).applyQuaternion(q).add(d).applyQuaternion(F.q).add(F.p), q: F.q.clone().multiply(q) }; }
/** Yolun i. parçasında yerine mm kala (verilmezse son parça) */
export function bantYolda(b, F, mm, i) { const y = bantYeri(b, F); y.p.add(V(...yolKay(b, mm, i)).applyQuaternion(F.q)); return y; }
/** Numaralı deliğin dünyadaki yeri ve dışa yönü; d: bandın duruşu */
export function delikYeri(b, no, d) { const h = b.delik.find((x) => x.no === no), o = orta(b); return { p: V(...h.p.map((v, i) => v - o[i])).applyQuaternion(d.q).add(d.p), n: V(...h.n).applyQuaternion(d.q) }; }
/** Bandın kutusunun sekiz köşesi, d duruşunda */
export function bantKose(b, d) { const y = [0, 1, 2].map((i) => (b.bb[i + 3] - b.bb[i]) / 2), l = []; for (const x of [-1, 1]) for (const u of [-1, 1]) for (const z of [-1, 1]) l.push(V(x * y[0], u * y[1], z * y[2]).applyQuaternion(d.q).add(d.p)); return l; }
/** m noktasının, P noktalarının ekranda kapladığı alana uzaklığı (px); içindeyse 0 */
export function alanaUzak(P, m) {
  const s = [...P].sort((a, b) => a.x - b.x || a.y - b.y), don = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), yarim = (l) => { const h = []; for (const p of l) { while (h.length > 1 && don(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); }, H = [...yarim(s), ...yarim(s.reverse())]; let en = 1e9, ic = true;
  H.forEach((a, i) => { const b = H[(i + 1) % H.length], x = b.x - a.x, y = b.y - a.y, t = Math.max(0, Math.min(1, ((m.x - a.x) * x + (m.y - a.y) * y) / (x * x + y * y || 1))); if (don(a, b, m) < 0) ic = false; en = Math.min(en, Math.hypot(a.x + x * t - m.x, a.y + y * t - m.y)); }); return ic ? 0 : en;
}
/** Alyanın uzun kolunun ucunun biraz ötesi, alyanın yerelinde (modeller/baglanti.js: uzun kol, kısa kolun boyu kadar yanda) */
export const alyanUcu = (s) => V(ALYAN[s].kisa - s / 2, ALYAN[s].uzun + 4, 0);
const R = 9.5, ARA = 2 * R + 1.5;
/** Numaraları çizer: deliğin çevresinde ince halka (içindeki pirinç somun görünsün), yanında numara. Dış yüz bize bakıyorsa dolu, iç yüzden bakılıyorsa kesik. yalniz: yalnız bu numaralar, takili: vidası takılmış olanlar (halkasız, yeşil). kirp: üst çubuğun altında yarım kalan numara hiç çizilmez (takılı bant; işin kendi deliği hep çerçevede). İç yüzden bakılırken halka yok: kabartmanın biçimi örtülmesin */
export function numaraCiz({ E, arayuz, dunya }, b, d, { guc = 1, yalniz, takili = [], kirp } = {}) {
  const c = arayuz.c, kam = dunya.sahne.kam.position, O = E(d.p), l = []; if (O.z >= 1) return l; for (const h of b.delik) {
    if (yalniz && !yalniz.includes(h.no)) continue; const { p, n } = delikYeri(b, h.no, d), q = E(p); if (q.z >= 1) continue; const sx = h.is === 'braket' ? 0 : Math.sign(q.x - O.x) || 1; l.push({ no: h.no, q, on: n.dot(kam.clone().sub(p)) > 0, sx, x: q.x + sx * (R + 15), y: q.y - (sx ? 0 : R + 16) });
  }
  /* aynı kenardaki numaralar küçük ekranda üst üste binmesin */ for (const s of [-1, 1]) { const k = l.filter((h) => h.sx === s).sort((a, e) => a.y - e.y); for (let t = 0; t < 3; t++) for (let i = 1; i < k.length; i++) { const e = (ARA - (k[i].y - k[i - 1].y)) / 2; if (e > 0) { k[i].y += e; k[i - 1].y -= e; } } }
  /* karşı kenardakiler ve ortadaki 1 de değmesin */ for (let t = 0; t < 4; t++) l.forEach((a, i) => l.slice(i + 1).forEach((e) => { const x = e.x - a.x, y = e.y - a.y, u = Math.hypot(x, y) || 1, g = (ARA - 0.5 - u) / 2; if (g > 0) { a.x -= x / u * g; a.y -= y / u * g; e.x += x / u * g; e.y += y / u * g; } }));
  if (kirp) for (const h of l.splice(0)) if (h.y - R > arayuz.ustAlt()) l.push(h);
  c.globalAlpha = guc; for (const { no, q, on, x, y } of l) {
    const v = takili.includes(no); if (!v && on) arayuz.cift((k) => k.arc(q.x, q.y, 7.5, 0, 7), 1.4, '#fff'); c.beginPath(); c.arc(x, y, R, 0, 7); c.fillStyle = v ? '#1f8a4c' : on ? '#fff' : 'rgba(255,255,255,.62)'; c.fill(); c.lineWidth = 2; c.strokeStyle = v ? '#0f5c30' : b.koyu[1]; if (!on) c.setLineDash([3, 2.5]); c.stroke(); c.setLineDash([]);
    c.fillStyle = v ? '#fff' : b.koyu[2]; c.font = '700 12px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(no), x, y + 0.5);
  } c.globalAlpha = 1; return l;
}
/** Bandın kenarlarına yazı (b.kenar: ad ve kutudaki yönü): alt köşenin dışında; bir numaraya (numaraCiz'in döndürdüğü yerler) değiyorsa dışa kayar */
export function kenarYaz({ E, ekle }, b, d, no = []) { const O = E(d.p); for (const [ad, n] of b.kenar) { const p = V(n[0] * (b.bb[3] - b.bb[0]) / 2, -(b.bb[4] - b.bb[1]) / 2, n[2] * (b.bb[5] - b.bb[2]) / 2).applyQuaternion(d.q).add(d.p), q = E(p), x = q.x - O.x, y = q.y - O.y, u = Math.hypot(x, y) || 1; let k = 1; while (k < 3 && no.some((n) => Math.abs(q.x + x / u * 30 * k - n.x) < 38 + R && Math.abs(q.y + y / u * 22 * k - n.y) < 13 + R)) k += 0.2; ekle(ad, p, 'kucuk', x / u * 30 * k, y / u * 22 * k); } }
