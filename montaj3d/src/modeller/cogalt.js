// Hareket etmeyen tekrarlı parçalar: bir modelin her ağını tek çizimde, verilen duruşlarda çoğaltır (yüz cıvata yüz ayrı ağ olmasın).
import * as THREE from 'three';
export function cogalt(ornek, durusler) {
  const g = new THREE.Group(), kok = ornek.grup || ornek, ters = new THREE.Matrix4(), M = new THREE.Matrix4(), bir = new THREE.Vector3(1, 1, 1); kok.updateMatrixWorld(true); ters.copy(kok.matrixWorld).invert();
  kok.traverse((a) => { if (!a.isMesh || !a.visible || !a.parent.visible) return; const y = ters.clone().multiply(a.matrixWorld), q = new THREE.InstancedMesh(a.geometry, a.material, durusler.length); durusler.forEach((d, i) => q.setMatrixAt(i, M.compose(d.p, d.q, bir).multiply(y))); q.castShadow = q.receiveShadow = true; q.computeBoundingSphere(); g.add(q); }); return g;
}
