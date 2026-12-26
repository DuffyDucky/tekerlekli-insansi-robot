// Gövde ve boyunun CAD ağları (uret.mjs govdePaket): sayfa açılırken bir kez çözülür, modeller adıyla ister. Orijin parçanın CAD kutusunun ortası, eksenler CAD.
import * as THREE from 'three';
import { ag } from '../yardim.js';
let G = null;
async function coz(b64, T) { const b = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)); return new T(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); }
export async function cadParcaKur(g) { const [P, N, I] = await Promise.all([coz(g.pos, Int16Array), coz(g.nor, Int8Array), coz(g.idx, Uint16Array)]); G = {}; for (const q of g.parcalar) { const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(P.subarray(q.v0 * 3, (q.v0 + q.nv) * 3), (x) => x * 0.01), 3)); e.setAttribute('normal', new THREE.BufferAttribute(N.slice(q.v0 * 4, (q.v0 + q.nv) * 4), 4, true)); e.setIndex(new THREE.BufferAttribute(I.slice(q.i0, q.i0 + q.ni), 1)); G[q.kod] = e; } }
/** Ağın kendisi; m: malzeme */
export const cadParca = (kod, m) => { if (!G?.[kod]) throw new Error('CAD ağı yok: ' + kod); return ag(G[kod], m); };
