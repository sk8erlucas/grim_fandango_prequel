import * as THREE from 'three';
// Figuras provisorias de cajas. Misma interfaz que cargarPersonaje(), para cambiarlas por los modelos finales sin tocar el resto.
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o });
function caja(w, h, d, m, x, y, z, p) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; }

function figura(scene, { vel, brazo, pierna, cadencia, vestir }) {
  const obj = new THREE.Group(), cuerpo = new THREE.Group(); obj.add(cuerpo); scene.add(obj);
  const par = ({ x, y, ancho, largo, m }, p) => [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * x, y, 0); p.add(g); caja(ancho, largo, ancho, m, 0, -largo / 2, 0, g); return g; });
  const brazos = par(brazo, cuerpo), piernas = par(pierna, obj), latir = vestir(cuerpo);
  let actual = 'idle', t = 0, amp = 0;
  return {
    obj, vel, animar(n) { actual = n; },
    actualizar(dt) {
      const anda = actual !== 'idle'; t += dt * (actual === 'run' ? cadencia * 1.6 : anda ? cadencia : 2); amp += ((anda ? .6 : 0) - amp) * Math.min(1, dt * 9);
      const s = Math.sin(t); piernas[0].rotation.x = s * amp; piernas[1].rotation.x = -s * amp; brazos[0].rotation.x = -s * amp; brazos[1].rotation.x = s * amp;
      cuerpo.rotation.z = anda ? s * .04 : 0; cuerpo.position.y = anda ? Math.abs(s) * .04 : s * .012; latir?.(s);
    },
  };
}
/** Cartero bajito: cabeza de farol, capote verde azulado, gorra y bolso. */
export const crearEvaristo = scene => figura(scene, {
  vel: { walk: 1.4, run: 3 }, cadencia: 8,
  brazo: { x: .34, y: 1.08, ancho: .14, largo: .6, m: mat('#1f6f73') }, pierna: { x: .13, y: .42, ancho: .16, largo: .42, m: mat('#5a3a2c') },
  vestir(c) {
    const tela = mat('#2b8487'), cuero = mat('#8a4b2d'), bronce = mat('#c9a04a'), luz = mat('#ffe2a0', { emissive: '#ffc35a', emissiveIntensity: .5 });
    caja(.54, .75, .36, tela, 0, .77, 0, c); caja(.62, .16, .42, tela, 0, .42, 0, c); caja(.5, .12, .4, mat('#c0563a'), 0, 1.17, 0, c);
    caja(.42, .42, .38, luz, 0, 1.45, 0, c); for (const x of [-.2, .2]) for (const z of [-.18, .18]) caja(.05, .44, .05, bronce, x, 1.45, z, c);
    for (const x of [-.09, .09]) caja(.07, .1, .03, mat('#2a1c14'), x, 1.47, .2, c);
    caja(.5, .14, .46, tela, 0, 1.73, 0, c); caja(.44, .04, .2, cuero, 0, 1.67, .3, c); caja(.2, .34, .34, cuero, .36, .55, 0, c).rotation.z = -.1;
    return s => { luz.emissiveIntensity = .45 + s * .08; };
  },
});
/** Salamandra de las calderas: ancho, brazos largos, horno en el pecho. */
export const crearTizon = scene => figura(scene, {
  vel: { walk: 1.5, run: 3.2 }, cadencia: 7,
  brazo: { x: .64, y: 1.5, ancho: .25, largo: 1.15, m: mat('#48606e') }, pierna: { x: .26, y: .56, ancho: .28, largo: .56, m: mat('#48606e') },
  vestir(c) {
    const piel = mat('#6d8796'), horno = mat('#ff7a2f', { emissive: '#ff5a1f', emissiveIntensity: 1.2 });
    caja(1, 1, .7, piel, 0, 1.05, 0, c); caja(.85, .5, .65, piel, 0, 1.8, .08, c); caja(.7, .05, .04, mat('#48606e'), 0, 1.68, .42, c);
    for (const x of [-.24, .24]) { caja(.1, .12, .04, mat('#14181c'), x, 1.88, .42, c); caja(.14, .24, .14, mat('#e0b04c'), x * 1.1, 2.16, 0, c); }
    caja(.36, .36, .05, horno, 0, 1.05, .37, c);
    return s => { horno.emissiveIntensity = 1.1 + s * .25; };
  },
});
