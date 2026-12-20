import * as THREE from 'three';
import { cargarMalla } from './adaptador.js';
/** Carga public/objetos/<nombre>/ (modelo.glb y texturas .jpg) con la altura (o el ancho) que se pida, en metros, apoyado en y=0 y centrado. */
export async function cargarObjeto(nombre, { alto, ancho, giro = 0 }) {
  const { objeto, material } = await cargarMalla({ carpeta: `/objetos/${nombre}`, giro, liviano: true }), g = new THREE.Group();
  objeto.traverse(o => { if (o.isMesh) { o.material = material; o.castShadow = o.receiveShadow = true; } });
  const caja = new THREE.Box3().setFromObject(objeto), t = caja.getSize(new THREE.Vector3()), c = caja.getCenter(new THREE.Vector3()), k = ancho ? ancho / t.x : alto / t.y;
  objeto.position.sub(new THREE.Vector3(c.x, caja.min.y, c.z)); g.add(objeto); g.scale.setScalar(k);
  g.userData.medidas = t.multiplyScalar(k); return g;
}
