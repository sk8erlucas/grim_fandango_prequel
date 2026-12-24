import * as THREE from 'three';
import { acomodar } from '../postura.js';
import { mezcla, tramo } from './estudio.js';
import { box, brillo, ciudadAerea, foco, humo, lamina, luz, mat, pon } from './decorados.js';
// Final: la mañana siguiente. El libreto está en docs/VIDEOS.md.
const v = (x, y, z) => new THREE.Vector3(x, y, z);
/** Media corbata atada a la muñeca izquierda. */
const muneca = (cor, pj, o) => { const a = pj.obj.getObjectByName('forearmL').getWorldPosition(v(0, 0, 0)).lerp(pj.obj.getObjectByName('handL').getWorldPosition(v(0, 0, 0)), .82), r = pj.obj.rotation.y; cor.position.set(a.x - o[0] + Math.sin(r) * .09, a.y - o[1] - .32, a.z + Math.cos(r) * .09); cor.rotation.y = r; };
export default [
  // 1. Amanece
  async s => {
    const c = ciudadAerea(s, { dia: true }), petalo = new THREE.InstancedMesh(new THREE.CircleGeometry(.13, 6).rotateX(-Math.PI / 2), mat('#ff9a2c', { side: THREE.DoubleSide, emissive: '#c45a10', emissiveIntensity: .35 }), 1500), M = new THREE.Matrix4(); for (let i = 0; i < 1500; i++) petalo.setMatrixAt(i, M.makeRotationY(i).setPosition((Math.random() - .5) * 6.5, .03 + Math.random() * .04, 14 - Math.random() * 70)); c.e.add(petalo); brillo(c.e, '#ffe2a0', 0, 9, -118, 46, .9); brillo(c.e, '#fff2cc', 0, 9, -117, 14, 1);
    const nubes = c.ventanas.filter((q, i) => i % 23 === 0 && q.p.z > -40).slice(0, 34).map(q => { const f = humo(c.e, 4, { sube: .55, vx: .1, vida: 2.6, tam: .28, op: .4, color: '#f0dccb' }); return t => f(t, [q.p.x, q.p.y, q.p.z + .2], tramo(t, q.cuando * 3.2, q.cuando * 3.2 + .8)); }), cam = s.camara([0, 0, 0], [[2, 17, 18], [0, 6, -28]], [[0, 3.4, 13], [0, 5.6, -20]], 46);
    return (t, k) => { cam(s.suave(k)); c.prender(1.05 * (1 - tramo(t, .2, 4.4)), t); nubes.forEach(f => f(t)); };
  },
  // 2. Zapatos brillantes
  async s => {
    const m = await s.mundo(4), m4 = await s.objetos(4), { scene, esc } = m; s.scene = scene; const [ox, oy] = m.o('pasillo'); esc.aplicar({ tieneCorneta: true }); esc.ver('pasillo', 1); const g = esc.g.pasillo, ma = await s.actor('evaristo', g), gu = m4.objeto('guadana', g, 0, 0, 0, 0, .82); gu.rotation.order = 'YXZ';
    // el piso refleja: una copia de Manny, cabeza abajo, detrás de un piso apenas transparente
    const re = await s.actor('evaristo', g, 1), gr = m4.objeto('guadana', g); gr.rotation.order = 'YXZ'; const cara = new THREE.Group(); cara.scale.y = -1; g.add(cara); cara.add(re.obj, gr); g.traverse(o => { if (o.isMesh && Math.abs(o.rotation.x + Math.PI / 2) < .01 && o.geometry.type === 'PlaneGeometry' && o.position.y < .01) { o.userData.piso = o.material; o.material = o.material.clone(); Object.assign(o.material, { transparent: true, opacity: .8 }); } if (o.isMesh && o.position.y < -.1) o.visible = false; }); re.obj.traverse(o => { if (o.isMesh) { o.castShadow = false; } }); gr.traverse(o => { if (o.isMesh) o.castShadow = false; }); s.luzReflejo = luz(cara, '#ffe2b0', 5, 5, 0, 1.6, 2);
    return (t, k, dt) => { esc.actualizar(20 + t); const x = -3.6 + t * 1.12, r = Math.PI / 2; s.camara([ox, oy, 0], [[x + .55, .24, 1.9], [x + .22, .24, .3]], undefined, 38)(0); s.actuar(ma, 'walk', dt * .85, x, .35, r); s.actuar(re, 'walk', dt * .85, x, .35, r); const h = ma.mano(v(0, 0, 0)); for (const o of [gu, gr]) { o.position.set(h.x - ox, h.y - oy - .25, h.z + .06); o.rotation.set(0, 0, -1.9); o.scale.setScalar(.7); } };
  },
  // 3. Glottis dormido sobre el capó
  async s => {
    const m = await s.mundo(4), m4 = await s.objetos(4), { scene, esc } = m; s.scene = scene; const [ox, oy] = m.o('garaje'); esc.aplicar({ silencio: true, compresorApagado: true, radioApagada: true, goteraApagada: true, bujiaPuesta: true, correaTensa: true }); esc.ver('garaje', 1); const g = esc.g.garaje; esc.E.auto.visible = true; esc.E.auto.traverse(o => { if (o.name === 'capo') { o.rotation.x = 0; } }); const gl = await s.actor('tizon', g), ll = m4.objeto('llave_inglesa', g, 0, 0, 0, 0, 1.25), cor = m4.objeto('media_corbata', g, 0, 0, 0, 0, 1.1); foco(g, '#ffd08a', 120, 13, [6.5, 4.2, 2.2], [1.3, 1, -1], .4, 1024); const cam = s.camara([ox, oy, 0], [[3.9, 1.75, 2.0], [1.32, 1.28, -1.2]], [[3.75, 1.75, 1.85], [1.32, 1.32, -1.2]], 42);
    return (t, k, dt) => {
      cam(k); esc.actualizar(50 + t); const d = tramo(t, 3.6, 4.0), res = Math.sin(t * 1.9) * (1 - d); s.actuar(gl, 'idle', dt, 1.3, -.7, .55); const c = [1.22, 1.17, -1.06]; acomodar(gl, { cadera: v(ox + c[0], oy + c[1], c[2]), inclina: -.30 + .36 * d + res * .03, pies: [v(ox + 1.86, oy + .42 + .1 * d, -.34), v(ox + 1.36, oy + .40, -.18)], manos: [v(ox + 1.44, oy + 1.60 + res * .02 + .05 * d, -.60), v(ox + 1.26, oy + 1.42 + res * .02, -.55)] }); const cab = gl.obj.getObjectByName('head'); cab.rotation.x += mezcla(.32, -.05, d); cab.rotation.z += mezcla(.36, 0, d);
      ll.position.set(1.32, 1.28 + res * .02, -.52); ll.rotation.set(0, .5, -.5); muneca(cor, gl, [ox, oy]); if (t < 3.6) gl.boca(Math.max(0, res) * .5); else s.hablar(gl, t, 4.2, 6.6);
    };
  },
  // 4. El ascensor baja
  async s => {
    const m = await s.mundo(4), { scene, esc } = m; s.scene = scene; const [ox, oy] = m.o('pasillo'); esc.aplicar({ tieneCorneta: true }); esc.ver('pasillo', 2); const g = esc.g.pasillo, ma = await s.actor('evaristo', g); scene.traverse(o => { if (o.userData.piso) { o.material = o.userData.piso; } }); luz(g, '#ffd9a0', 6, 4, 5.0, 1.0, .9); const cam = s.camara([ox, oy, 0], [[4.75, .42, 1.15], [5.42, .20, -.55]], [[5.05, 1.95, .95], [5.5, 2.46, -1.5]], 42);
    return (t, k, dt) => { esc.actualizar(20 + t); cam(tramo(t, 2.5, 4.4)); const compas = t % .5; s.actuar(ma, 'idle', dt, 5.42, -.62, Math.PI); const toca = Math.max(0, Math.sin(compas / .5 * Math.PI)) * .5; ma.obj.getObjectByName('footR').rotation.x -= toca; esc.E.flecha.rotation.z = mezcla(.95, -1.0, Math.min(1, Math.max(0, (t - 2.2) / 4.4))) + Math.sin(t * 14) * .012; };
  },
  // 5. Desde adentro del ascensor
  async s => {
    const m2 = await s.objetos(2), m3 = await s.objetos(3), { escena, NEGRO } = await import('./decorados.js'), e = escena(s, { k: .2 }); const j = m2.objeto('montacargas', e, 0, 0, 0), reja = m2.pieza(j, 'reja'); foco(e, '#ffd9a0', 70, 8, [.2, 2.2, 4.4], [0, 1.0, 0], .5, 1024); luz(e, '#ffb870', 2.4, 3, 0, 2.1, 0); lamina(e, 5, 4, mat('#ffcf8a', { emissive: '#e8953a', emissiveIntensity: .30 }), 0, 1.6, 4.2, 'frente'); lamina(e, 5, 4, NEGRO, 0, -.05, 2.6, 'piso'); const nube = humo(e, 10, { x: 0, y: .7, z: 2.6, sube: .1, vida: 5, tam: .8, op: .10, abre: 1.2, color: '#ffd9a0' }); const x0 = reja.position.x, mano = m3.objeto('mano', e, 0, 0, 0, 0, 1); const cam = s.camara([0, 0, 0], [[.20, 1.52, -.72], [.0, 1.30, .9]], [[.16, 1.46, -.20], [.02, 1.28, .9]], 50), sombra = mat('#000');
    return (t, k) => { cam(tramo(t, .3, 6)); nube(t + 4); const u = tramo(t, 1.4, 2.8); mano.position.set(mezcla(.75, .20, u), mezcla(.85, 1.24, u) + Math.sin(t * 2) * .004, mezcla(.15, .74, u)); mano.rotation.set(.1, 1.0 + .0 * u, -.12); if (t > 6.1) { const a = tramo(t, 6.1, 7); reja.scale.x = 1 - .25 * a; mano.position.x -= .25 * a; } };
  },
  // 6. La puerta se abre
  async s => {
    const m = await s.mundo(4), m4 = await s.objetos(4), { scene, esc } = m; s.scene = scene; const [ox, oy] = m.o('garaje'); esc.aplicar({ silencio: true, compresorApagado: true, radioApagada: true, goteraApagada: true }); esc.ver('garaje', 2); const g = esc.g.garaje, gl = await s.actor('tizon', g), cor = m4.objeto('media_corbata', g, 0, 0, 0, 0, 1.1); scene.children.forEach(l => { if (l.isPointLight || l.isSpotLight) l.intensity *= .16; if (l.isHemisphereLight) l.intensity = .22; }); box(g, 1.3, 2.3, .05, new THREE.MeshBasicMaterial({ color: '#ffd89a' }), 7.75, 1.15, -2.99);
    const haz = foco(g, '#ffd9a0', 0, 16, [7.75, 1.5, -3.6], [4.2, .2, .6], .5), hoja = pon(g, new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffcf88', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })), P = hoja.geometry.attributes.position; hoja.castShadow = hoja.receiveShadow = false; const cara = luz(g, '#ffd9a0', 0, 4, 5.1, 1.5, .1), cam = s.camara([ox, oy, 0], [[3.0, 1.55, 3.4], [5.7, 1.10, -1.1]], undefined, 46);
    return (t, k, dt) => { cam(0); esc.actualizar(60 + t); const a = tramo(t, 1.6, 4.8), w = .02 + .16 * a; esc.E.hojasAbajo[0].position.x = -.5 * a * .30; esc.E.hojasAbajo[1].position.x = .5 * a * .30; const dx = -3.7, dz = 2.75, q = tramo(t, 1.7, 3.6); [[-w, 0, 0], [w, 0, 0], [-w * 3.2 + dx * q, 0, dz * q], [w * 3.2 + dx * q, 0, dz * q]].forEach(([x, y, z], i) => P.setXYZ(i, 7.75 + x, .015, -2.86 + z)); P.needsUpdate = true; hoja.material.opacity = .55 * tramo(t, 1.6, 2.2); hoja.material.side = THREE.DoubleSide; hoja.frustumCulled = false; haz.intensity = 0; cara.intensity = 10 * tramo(t, 3.2, 4.8); const gira = tramo(t, 3.6, 4.8); s.actuar(gl, 'idle', dt, 4.25, -.15, mezcla(-.75, 1.75, gira) ); muneca(cor, gl, [ox, oy]); gl.boca(.35 * tramo(t, 4.8, 5.4)); return t > 6.0; };
  },
];
