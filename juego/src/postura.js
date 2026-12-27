import * as THREE from 'three';
// Posturas que no tienen animación propia: montar en un triciclo, empujar, sentarse al volante. Se aplican después de la animación, cuadro a cuadro.
// Todo se da en coordenadas del mundo. Los pies y las manos llegan a su lugar doblando rodillas y codos.
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), T = new THREE.Vector3(), J = new THREE.Vector3(), eje = new THREE.Vector3(), lado = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), q = new THREE.Quaternion(), w = new THREE.Quaternion(), p = new THREE.Quaternion();
/** Suma a un hueso un giro dado en el mundo. */
function girarHueso(h, giro) { h.getWorldQuaternion(w); h.parent.getWorldQuaternion(p); h.quaternion.copy(p.invert().multiply(giro).multiply(w)); h.updateWorldMatrix(false, true); }
/** Lleva la punta de una cadena de dos huesos hasta `meta`; `hacia` dice para dónde se dobla. La punta conserva su orientación si `firme`. */
function alcanzar(a, b, c, meta, hacia, firme) {
  a.getWorldPosition(A); b.getWorldPosition(B); c.getWorldPosition(C); const fin = c.getWorldQuaternion(new THREE.Quaternion()), l1 = A.distanceTo(B), l2 = B.distanceTo(C); T.copy(meta).sub(A); const d = Math.min(T.length(), (l1 + l2) * .995); eje.copy(T).normalize();
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), alto = Math.sqrt(Math.max(0, l1 * l1 - k * k)); lado.copy(hacia).addScaledVector(eje, -hacia.dot(eje)).normalize(); J.copy(A).addScaledVector(eje, k).addScaledVector(lado, alto);
  girarHueso(a, q.setFromUnitVectors(u.copy(B).sub(A).normalize(), v.copy(J).sub(A).normalize())); b.getWorldPosition(B); c.getWorldPosition(C); T.copy(A).addScaledVector(eje, d); girarHueso(b, q.setFromUnitVectors(u.copy(C).sub(B).normalize(), v.copy(T).sub(B).normalize()));
  if (firme) { c.parent.getWorldQuaternion(p); c.quaternion.copy(p.invert().multiply(fin)); c.updateWorldMatrix(false, true); }
}
/** Aplica una postura: `cadera` (posición), `inclina` (radianes hacia adelante), `pies` y `manos` ([izquierda, derecha]), y `dedos`: hacia dónde apunta cada mano. Lo que no se da queda como en la animación. */
export function acomodar(pj, { cadera, inclina = 0, pies, manos, dedos }) {
  const h = n => pj.obj.getObjectByName(n), o = pj.obj; o.updateWorldMatrix(true, true); const r = o.rotation.y, frente = new THREE.Vector3(Math.sin(r), 0, Math.cos(r)), izq = new THREE.Vector3(Math.cos(r), 0, -Math.sin(r));
  if (cadera) { h('hips').getWorldPosition(A); o.position.add(T.copy(cadera).sub(A)); o.updateWorldMatrix(true, true); }
  if (inclina) girarHueso(h('spine'), q.setFromAxisAngle(izq, inclina));
  ['L', 'R'].forEach((s, i) => { const f = i ? -1 : 1; if (pies?.[i]) alcanzar(h('thigh' + s), h('shin' + s), h('foot' + s), pies[i], u.clone().copy(frente).addScaledVector(izq, f * .55).setY(.3), true); if (manos?.[i]) alcanzar(h('upperarm' + s), h('forearm' + s), h('hand' + s), manos[i], v.clone().copy(izq).multiplyScalar(f * .8).setY(-1), false); if (dedos?.[i]) { const m = h('hand' + s); m.getWorldPosition(A); girarHueso(m, q.setFromUnitVectors(m.localToWorld(u.set(0, .1, 0)).sub(A).normalize(), v.copy(dedos[i]).sub(A).normalize())); } });
}
