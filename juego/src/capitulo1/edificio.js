import * as THREE from 'three';
// Caja gris: pasillo arriba y taller abajo, abiertos hacia la cámara (+z) como un corte del edificio. Metros.
export const DUCTO = { x: 2, z: -.9 };
export const SALAS = {
  pasillo: { y: 5, x: [-6.6, 6.6], z: [-1.25, 1.4], cajas: [[-4.6, -2.4, -1.6, -.75]],
    camaras: [
      { en: p => p.x > 0, pos: [4.2, 7.5, 5.2], mira: [2, 5.75, -.6] },
      { en: () => true, pos: [-.6, 7.1, 5.6], mira: [-3.2, 5.95, -.6] },
    ] },
  taller: { y: 0, x: [-7.5, 7.5], z: [-3.5, 2.7], cajas: [[-5.4, -1.6, -3.9, -.9], [3.8, 6.2, -3.9, -2.6], [6.5, 7.8, -1.4, -.2]],
    camaras: [
      { en: p => p.x < -.6, pos: [.6, 2.7, 6.6], mira: [-3, 1.35, -1.4] },
      { en: () => true, pos: [-.4, 3.3, 8.4], mira: [2.6, 1.2, -1.2] },
    ] },
};
export function crearEdificio(scene) {
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, ...o });
  const G = { piso: mat('#6f747c'), muro: mat('#8d929a'), caja: mat('#b3b7bd'), osc: mat('#4b5058'), uso: mat('#c98b3c') };
  const pon = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  const box = (w, h, d, m, x, y, z) => pon(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  scene.background = new THREE.Color('#0d1117'); scene.add(new THREE.HemisphereLight('#cfdcf0', '#4a4038', 1.1));
  // pasillo
  box(14, .3, 3.2, G.piso, 0, 4.85, 0); box(14, 3, .2, G.muro, 0, 6.5, -1.7);
  for (const x of [-7, 7]) box(.2, 3, 3.2, G.muro, x, 6.5, 0);
  for (let i = 0; i < 3; i++) box(.66, 1.7, .7, G.caja, -4.2 + i * .7, 5.85, -1.25);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) box(.5, .3, .04, i === 1 && k === 2 ? G.uso : G.osc, -4.2 + i * .7, 5.25 + k * .4, -.88);
  box(.8, 1.1, .05, G.uso, -.9, 6.5, -1.58);
  box(.9, .03, .7, G.osc, DUCTO.x, 5.015, DUCTO.z); for (let i = 0; i < 6; i++) box(.05, .04, .7, G.uso, DUCTO.x - .375 + i * .15, 5.03, DUCTO.z);
  // taller
  box(16, .3, 7, G.piso, 0, -.15, -.5); box(16, 4.7, .2, G.muro, 0, 2.35, -4);
  for (const x of [-8, 8]) box(.2, 4.7, 7, G.muro, x, 2.35, -.5);
  pon(new THREE.CylinderGeometry(1.35, 1.5, 2.6, 24), G.caja, -3.5, 1.5, -2.4); pon(new THREE.SphereGeometry(1.35, 24, 12, 0, 6.3, 0, 1.6), G.caja, -3.5, 2.8, -2.4);
  box(.9, .7, .2, G.osc, -3.5, 1, -.95);
  const brasa = pon(new THREE.BoxGeometry(.66, .46, .05), mat('#ff7a2f', { emissive: '#ff5a1f', emissiveIntensity: 1.4 }), -3.5, 1, -.83); brasa.castShadow = false;
  box(2.2, .12, 1, G.caja, 5, .95, -3.2); for (const x of [4.05, 5.95]) box(.12, .9, .9, G.osc, x, .45, -3.2); box(.5, .2, .4, G.uso, 5, 1.11, -3.1);
  box(.9, .9, .9, G.caja, 7.1, .45, -.8); box(.5, .35, .35, G.uso, 7.1, 1.08, -.8);
  box(.9, 1.5, .7, G.osc, DUCTO.x, 3.95, DUCTO.z); // conducto
  // caño y fuga
  const cano = pon(new THREE.CylinderGeometry(.12, .12, 1.7, 14), G.osc, -1.35, 1.3, -2); cano.rotation.z = Math.PI / 2;
  const fuga = pon(new THREE.SphereGeometry(.17, 14, 10), G.uso, -.95, 1.3, -2);
  const gota = pon(new THREE.SphereGeometry(.06, 10, 8), mat('#15120e', { roughness: .2 }), -.95, 1.1, -2);
  const charco = pon(new THREE.CylinderGeometry(.5, .5, .02, 24), mat('#15120e', { roughness: .15 }), -.95, .01, -2);
  const parche = box(.36, .4, .03, mat('#f0e6c4'), -.95, 1.3, -1.82); parche.visible = false;
  const papel = box(.3, .01, .4, mat('#f0e6c4', { emissive: '#f0e6c4', emissiveIntensity: .25 }), 0, 0, 0); papel.visible = false;
  // luces
  for (const [x, y, z, c, i] of [[-3.5, 7.6, 1, '#ffd9a0', 14], [3, 7.6, 1, '#ffd9a0', 14], [-3.5, 1.2, .6, '#ff8a45', 12], [3.5, 3.9, 1.5, '#ffd0a0', 26]]) {
    const l = new THREE.PointLight(c, i, 12, 1.7); l.position.set(x, y, z); if (z > .9) { l.castShadow = true; l.shadow.normalBias = .04; } scene.add(l);
  }
  return {
    papel,
    tapar() { parche.visible = true; gota.visible = charco.visible = false; },
    actualizar(t) { gota.position.y = 1.12 - (t % 1) ** 2 * 1.1; brasa.material.emissiveIntensity = 1.3 + Math.sin(t * 5) * .2; },
  };
}
export function choca(sala, p, r = .28) {
  const s = SALAS[sala];
  return p.x < s.x[0] || p.x > s.x[1] || p.z < s.z[0] || p.z > s.z[1] || s.cajas.some(([a, b, c, d]) => p.x > a - r && p.x < b + r && p.z > c - r && p.z < d + r);
}
