import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { cargarObjeto } from '../objetos.js';
import { crearCalor } from './calor.js';
import { GOTERA, cartel, chapa, letra, madera, paredPasillo, paredTaller, pisoPasillo, pisoTaller } from './texturas.js';
// Pasillo arriba y taller abajo, abiertos hacia la cámara (+z) como un corte del edificio. Metros.
// La arquitectura es geometría propia; los objetos se van reemplazando por modelos de Meshy (ver docs/ASSETS_MESHY.md).
export const DUCTO = { x: 2, z: -.9 };
export const SALAS = {
  pasillo: { y: 5, x: [-6.6, 6.6], z: [-1.25, 1.4], cajas: [[-4.6, -2.4, -1.6, -.75]],
    camaras: [
      { en: p => p.x > 0, pos: [4.2, 7.5, 5.2], mira: [2, 5.75, -.6] },
      { en: () => true, pos: [-.6, 7.1, 5.6], mira: [-3.2, 5.95, -.6] },
    ] },
  taller: { y: 0, x: [-7.5, 7.5], z: [-3.5, 2.7], cajas: [[-5.2, -1.8, -3.9, -1.05], [3.8, 6.2, -3.9, -2.6], [6.5, 7.8, -1.4, -.2]],
    camaras: [
      { en: p => p.x < -.6, pos: [.6, 2.7, 6.6], mira: [-3, 1.35, -1.4] },
      { en: () => true, pos: [-.4, 3.3, 8.4], mira: [2.6, 1.2, -1.2] },
    ] },
};

export async function crearEdificio(scene) {
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, ...o });
  const G = {
    corte: mat('#15171b'), negro: mat('#050505'), papel: mat('#d9cfa8'),
    bronce: mat('#a9803a', { metalness: .8, roughness: .4 }), hierro: mat('#24262a', { metalness: .6, roughness: .55 }), cobre: mat('#9a5230', { metalness: .8, roughness: .42 }),
    zocalo: madera('#2c1c13', 3, .2), marco: madera('#3d2618'), mesa: madera('#6b4628', 2.2, 1),
    luz: mat('#ffe2ad', { emissive: '#ffc26a', emissiveIntensity: 2.2 }), vidrioFrio: mat('#9fc3d6', { emissive: '#6f9fc4', emissiveIntensity: .55, roughness: .35 }),
  };
  const pon = (g, m, x, y, z, p = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, d, m, x, y, z, p) => pon(new THREE.BoxGeometry(w, h, d), m, x, y, z, p);
  const redonda = (w, h, d, r, m, x, y, z) => pon(new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z);
  const cano = (r, l, m, x, y, z, eje) => { const o = pon(new THREE.CylinderGeometry(r, r, l, 18), m, x, y, z); if (eje === 'x') o.rotation.z = Math.PI / 2; if (eje === 'z') o.rotation.x = Math.PI / 2; return o; };
  const sinSombra = o => { o.castShadow = false; return o; };
  /** lámina con textura propia: 'muro' mira a +z, 'izq' a +x, 'der' a -x, 'piso' hacia arriba */
  function lamina(w, h, m, x, y, z, cara = 'muro') {
    const o = sinSombra(pon(new THREE.PlaneGeometry(w, h), m, x, y, z));
    if (cara === 'piso') o.rotation.x = -Math.PI / 2; else o.rotation.y = { muro: 0, izq: Math.PI / 2, der: -Math.PI / 2 }[cara]; return o;
  }
  function foco(c, i, d, x, y, z, sombra) {
    const l = new THREE.PointLight(c, i, d, 1.7); l.position.set(x, y, z); scene.add(l);
    if (sombra) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.normalBias = .04; } return l;
  }
  scene.background = new THREE.Color('#080b10'); scene.add(new THREE.HemisphereLight('#a9c0dc', '#4a3d34', 1.25));

  // ======== pasillo ========
  box(14.2, .3, 3.2, G.corte, 0, 4.85, 0); box(14.2, 3.2, .2, G.corte, 0, 6.5, -1.71); for (const x of [-7.01, 7.01]) box(.2, 3.2, 3.2, G.corte, x, 6.5, 0);
  lamina(13.8, 3.2, pisoPasillo(13.8, 3.2), 0, 5.002, 0, 'piso'); lamina(13.8, 3, paredPasillo(13.8, 3, GOTERA.x + 6.9), 0, 6.5, -1.605);
  lamina(3.2, 3, paredPasillo(3.2, 3), -6.905, 6.5, 0, 'izq'); lamina(3.2, 3, paredPasillo(3.2, 3), 6.905, 6.5, 0, 'der');
  // zócalo, guarda a media altura, moldura y vigas del techo
  const perfil = (y, h, d, m) => { box(13.8, h, d, m, 0, y, -1.6 + d / 2); for (const s of [-1, 1]) box(d, h, 3.2, m, s * (6.9 - d / 2), y, 0); };
  perfil(5.09, .18, .05, G.zocalo); perfil(5.2, .035, .075, G.zocalo); perfil(6.07, .07, .06, G.zocalo); perfil(7.9, .16, .12, G.marco); perfil(7.79, .05, .07, G.marco);
  box(14, .12, 3.2, G.corte, 0, 8.06, 0); for (let x = -6; x <= 6; x += 2) box(.16, .16, 3, G.marco, x, 7.93, 0);

  // puerta de recepción: vidrio esmerilado con luz fría del otro lado
  { const x = -5.75; for (const s of [-1, 1]) box(.12, 2.3, .14, G.marco, x + s * .52, 6.15, -1.55); box(1.3, .16, .18, G.marco, x, 7.35, -1.54);
    box(.92, 2.24, .06, madera('#4a3020', .92, 2.24), x, 6.12, -1.58); box(.68, .9, .03, G.marco, x, 6.62, -1.545); box(.58, .8, .03, G.vidrioFrio, x, 6.62, -1.535); box(.62, .62, .03, G.marco, x, 5.66, -1.545);
    pon(new THREE.SphereGeometry(.045, 16, 12), G.bronce, x + .38, 6.02, -1.5);
    lamina(.5, .13, cartel(.5, .13, { fondo: '#1d2a2a', tinta: '#e6cf94' }, (c, w, h) => letra(c, 'RECEPCIÓN', w / 2, h * .54, h * .55)), x, 7.36, -1.445); }

  // ventanilla cerrada
  { const x = 4.75, persiana = chapa('#54624f', 1.44, .1);
    box(1.5, 1.35, .04, G.negro, x, 6.65, -1.59); for (const s of [-1, 1]) box(.12, 1.5, .16, G.marco, x + s * .78, 6.65, -1.54); box(1.85, .16, .24, G.marco, x, 7.44, -1.5); box(1.6, .06, .18, G.marco, x, 7.55, -1.52);
    for (let i = 0; i < 12; i++) box(1.44, .1, .035, persiana, x, 6.07 + i * .108, -1.56).rotation.x = .22;
    box(1.9, .08, .42, G.mesa, x, 5.96, -1.4); for (const s of [-1, 1]) box(.08, .26, .28, G.marco, x + s * .75, 5.8, -1.46);
    lamina(.62, .26, cartel(.62, .26, { fondo: '#e2d3a5', tinta: '#8a2318' }, (g, w, h) => { letra(g, 'CERRADO', w / 2, h * .4, h * .42); letra(g, 'vuelve enseguida (1961)', w / 2, h * .78, h * .16, { peso: 'italic' }); }), x, 6.75, -1.5).rotation.z = -.05; }

  // archivador (provisorio)
  { const cuerpo = chapa('#5b6a58', .66, 1.7), cajon = chapa('#6b7a66', .56, .34), ficha = t => cartel(.2, .08, { ppm: 700 }, (g, w, h) => letra(g, t, w / 2, h * .55, h * .42, { max: w * .9 }));
    const F = ['PERRO', 'LLUVIA', 'TÍA', 'SIESTA', 'VIENTO', 'CORREO', 'EDIFICIO', 'OLVIDO', 'FUEGO', 'RATÓN', 'LUNES', 'OTROS'];
    for (let i = 0; i < 3; i++) {
      const x = -4.2 + i * .7; redonda(.66, 1.7, .7, .02, cuerpo, x, 5.87, -1.22);
      for (let k = 0; k < 4; k++) {
        const sale = i === 1 && k === 2 ? .07 : 0, y = 5.24 + k * .4; redonda(.56, .34, .05, .012, cajon, x, y, -.86 + sale); if (sale) box(.5, .26, .07, G.papel, x, y + .02, -.87);
        lamina(.2, .08, ficha(F[i * 4 + k]), x, y + .07, -.832 + sale); cano(.011, .16, G.bronce, x, y - .05, -.8 + sale, 'x'); for (const s of [-1, 1]) box(.014, .014, .04, G.bronce, x + s * .07, y - .05, -.82 + sale);
      }
    }
    const carpeta = mat('#b98d5a'); for (let i = 0; i < 7; i++) box(.44, .04, .32, i % 3 ? G.papel : carpeta, -4.2 + (i % 2) * .03, 6.74 + i * .04, -1.22).rotation.y = (i * 1.7) % .5 - .2;
    box(.4, .3, .34, mat('#8a6a42'), -2.85, 6.87, -1.25);
    lamina(.72, .17, cartel(.72, .17, { fondo: '#1d2a2a', tinta: '#e6cf94' }, (g, w, h) => letra(g, 'ARCHIVO  DE  EXCUSAS', w / 2, h * .54, h * .36, { max: w * .9 })), -3.5, 7.45, -1.58); }

  // reglamento enmarcado y afiche
  { const x = -.75, y = 6.72, w0 = .84, h0 = 1.12;
    for (const s of [-1, 1]) { box(.05, h0 + .1, .05, G.marco, x + s * (w0 / 2 + .025), y, -1.58); box(w0, .05, .05, G.marco, x, y + s * (h0 / 2 + .025), -1.58); }
    lamina(w0, h0, cartel(w0, h0, {}, (g, w, h) => {
      letra(g, 'REGLAMENTO', w / 2, h * .09, h * .085); letra(g, 'INTERNO', w / 2, h * .165, h * .05); g.fillRect(w * .1, h * .205, w * .8, 3);
      const art = ['Art. 9. Prohibido correr.', 'Art. 10. Prohibido llegar.', 'Art. 11. La lluvia interior', 'no es motivo de queja.', 'Art. 12. Todo útil sin uso', 'en cuarenta años es basura.', 'Art. 13. No hay artículo 13.', 'Art. 14. Ver artículo 13.'];
      g.textAlign = 'left'; art.forEach((t, i) => letra(g, t, w * .1, h * (.27 + i * .065), h * .037, { peso: i === 4 || i === 5 ? 'bold' : 'normal' }));
      g.textAlign = 'center'; g.strokeStyle = g.fillStyle = '#9b2a1c'; g.lineWidth = 6; g.save(); g.translate(w * .68, h * .88); g.rotate(-.18); g.strokeRect(-w * .24, -h * .045, w * .48, h * .09); letra(g, 'VIGENTE', 0, 0, h * .055); g.restore();
    }), x, y, -1.575);
    lamina(.62, .88, cartel(.62, .88, { fondo: '#1f4a4d', tinta: '#e9c777' }, (g, w, h) => { // luna y pila de carpetas
      g.beginPath(); g.arc(w / 2, h * .36, w * .25, 0, 7); g.fill(); g.fillStyle = '#1f4a4d'; g.beginPath(); g.arc(w * .59, h * .32, w * .22, 0, 7); g.fill();
      g.fillStyle = '#c4573a'; for (let i = 0; i < 5; i++) g.fillRect(w * (.12 + i * .155), h * (.56 - (i % 2) * .05), w * .13, h * .16 + (i % 2) * h * .05);
      g.fillStyle = '#e9c777'; letra(g, 'SILENCIO', w / 2, h * .81, h * .1); letra(g, 'los expedientes duermen', w / 2, h * .9, h * .042, { peso: 'italic' });
    }), .62, 6.78, -1.585).rotation.z = .025; }

  // reloj detenido cinco minutos antes de la medianoche
  { const x = 2.35, y = 7.25; cano(.21, .06, G.bronce, x, y, -1.56, 'z'); sinSombra(pon(new THREE.CircleGeometry(.18, 32), mat('#e8dcb4'), x, y, -1.525));
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; box(.01, .03, .004, G.negro, x + Math.sin(a) * .15, y + Math.cos(a) * .15, -1.52).rotation.z = -a; }
    for (const [l, a] of [[.09, .04], [.14, .52]]) box(.012, l, .006, G.negro, x - Math.sin(a) * l / 2, y + Math.cos(a) * l / 2, -1.514).rotation.z = a; }

  // rejilla: marco, pozo encendido y barrotes ondulados
  const pozo = mat('#2a0d04', { emissive: '#ff5a1c', emissiveIntensity: .7 });
  { const { x, z } = DUCTO; lamina(.84, .64, pozo, x, 5.004, z, 'piso');
    for (const s of [-1, 1]) { box(1, .035, .08, G.hierro, x, 5.018, z + s * .36); box(.08, .035, .64, G.hierro, x + s * .46, 5.018, z); box(.86, .02, .022, G.hierro, x, 5.016, z + s * .12); }
    for (let i = 0; i < 9; i++) { const c = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, k) => new THREE.Vector3(x - .37 + i * .0925 + (k % 2 ? .022 : -.022), 5.018, z - .33 + k * .0825))); pon(new THREE.TubeGeometry(c, 24, .011, 6), G.hierro, 0, 0, 0); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) pon(new THREE.SphereGeometry(.018, 8, 6), G.bronce, x + a * .46, 5.036, z + b * .36); }
  const calor = crearCalor(scene, { ...DUCTO, y: 5.02 });

  // gotera
  const gotaAgua = pon(new THREE.SphereGeometry(.018, 8, 8), mat('#a9cfe0', { roughness: .05 }), GOTERA.x, 8, GOTERA.z);
  const onda = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 32), new THREE.MeshBasicMaterial({ color: '#b8d8e6', transparent: true, depthWrite: false })); onda.rotation.x = -Math.PI / 2; onda.visible = false; onda.position.set(GOTERA.x, 5.008, GOTERA.z); scene.add(onda);

  // ======== taller ========
  box(16, .3, 7, G.corte, 0, -.155, -.5); box(16, 4.7, .2, G.corte, 0, 2.35, -4.01); for (const x of [-8.01, 8.01]) box(.2, 4.7, 7, G.corte, x, 2.35, -.5);
  lamina(15.8, 7, pisoTaller(15.8, 7), 0, .002, -.5, 'piso'); lamina(15.8, 4.7, paredTaller(15.8, 4.7, 4.4), 0, 2.35, -3.905);
  lamina(7, 4.7, paredTaller(7, 4.7), -7.905, 2.35, -.5, 'izq'); lamina(7, 4.7, paredTaller(7, 4.7), 7.905, 2.35, -.5, 'der');
  const piedra = mat('#2b2825'), pilar = mat('#3a3531');
  box(15.8, .12, 2.5, G.corte, 0, 4.66, -2.8); for (let x = -7; x <= 7; x += 2) box(.22, .26, 5.4, G.marco, x, 4.5, -1.3); // techo y vigas
  box(15.8, .22, .06, piedra, 0, .11, -3.87); for (const s of [-1, 1]) box(.06, .22, 7, piedra, s * 7.87, .11, -.5);
  for (const x of [-7.6, -.1, 7.6]) box(.36, 4.5, .24, pilar, x, 2.25, -3.8);
  for (const [y, r, m] of [[3.75, .09, G.cobre], [3.5, .06, G.hierro], [4.05, .13, G.hierro]]) { cano(r, 15.8, m, 0, y, -3.66, 'x'); for (let x = -6.5; x < 7; x += 2.6) cano(r * 1.35, .09, G.bronce, x, y, -3.66, 'x'); }
  lamina(1.3, .34, cartel(1.3, .34, { fondo: '#5c1d14', tinta: '#ecd08d', ppm: 350 }, (g, w, h) => { letra(g, 'CALDERAS', w / 2, h * .4, h * .5); letra(g, 'no alimentar de noche', w / 2, h * .8, h * .18, { peso: 'italic' }); }), 1.7, 2.75, -3.89);

  // caldera (Meshy), con chimenea al techo
  const caldera = await cargarObjeto('caldera', { alto: 3.5 }); caldera.position.set(-3.5, 0, -2.4); scene.add(caldera);
  caldera.traverse(o => { o.castShadow = false; }); pon(new THREE.SphereGeometry(1.2, 24, 16), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), -3.5, 1.5, -2.4); // el modelo es pesado: la sombra la da una esfera invisible
  cano(.3, 1.3, G.hierro, -3.5, 4.1, -2.4); cano(.35, .1, G.bronce, -3.5, 3.56, -2.4);
  const brasa = new THREE.Mesh(new THREE.CircleGeometry(.24, 24), new THREE.MeshBasicMaterial({ color: '#ff6a1f', transparent: true, opacity: .4, blending: THREE.AdditiveBlending, depthWrite: false })); brasa.scale.y = .8; brasa.position.set(-3.63, 1.37, -.96); scene.add(brasa);

  // banco de trabajo y tostadora (provisorios)
  redonda(2.2, .12, 1, .02, G.mesa, 5, .95, -3.2); for (const x of [4.05, 5.95]) for (const z of [-3.6, -2.8]) box(.12, .9, .12, G.marco, x, .45, z); box(2, .06, .8, G.marco, 5, .25, -3.2);
  ['#8c3b2c', '#b9a679', '#3e6668', '#b9a679'].forEach((c, i) => { redonda(.5, .05, .38, .02, mat(c), 4.75 + i * .015, 1.04 + i * .05, -3.1).rotation.y = i * .25; }); box(.5, .3, .3, chapa('#8a2f22', .5, .3), 5.65, 1.16, -3.25);
  redonda(.9, .9, .9, .03, madera('#4a3626', .9, .9), 7.1, .45, -.8); redonda(.5, .34, .34, .07, chapa('#8d8f88', .5, .34), 7.1, 1.07, -.8); for (const s of [-.07, .07]) box(.34, .01, .05, G.negro, 7.1, 1.243, -.8 + s); cano(.035, .26, G.hierro, 7.28, 1.35, -.9);

  // conducto que baja de la rejilla
  box(.9, 1.5, .7, chapa('#59605e', .9, 1.5), DUCTO.x, 3.95, DUCTO.z); box(1, .07, .8, G.hierro, DUCTO.x, 3.22, DUCTO.z); box(.98, .05, .78, G.hierro, DUCTO.x, 3.95, DUCTO.z); box(.8, .01, .6, G.negro, DUCTO.x, 3.18, DUCTO.z);

  // caño y fuga
  cano(.1, 2, G.cobre, -1.35, 1.3, -2, 'x'); cano(.1, 2, G.cobre, -.4, 1.3, -2.95, 'z'); pon(new THREE.SphereGeometry(.13, 16, 12), G.cobre, -.4, 1.3, -2); for (const x of [-1.75, -.62]) cano(.14, .07, G.bronce, x, 1.3, -2, 'x');
  const aceite = mat('#0b0907', { roughness: .12 }), perdida = pon(new THREE.SphereGeometry(.1, 14, 10), aceite, -.95, 1.23, -1.97);
  const gota = pon(new THREE.SphereGeometry(.035, 10, 8), aceite, -.95, 1.1, -2), charco = new THREE.Group(); scene.add(charco);
  for (const [x, z, r] of [[-.95, -2, .42], [-.65, -1.85, .24], [-1.2, -1.75, .2], [-.85, -1.65, .16]]) sinSombra(pon(new THREE.CylinderGeometry(r, r, .006, 28), aceite, x, .006, z, charco));
  const parche = cano(.125, .4, G.papel, -.95, 1.3, -2, 'x'); parche.visible = false;
  const papel = box(.3, .01, .4, mat('#f0e6c4', { emissive: '#f0e6c4', emissiveIntensity: .25 }), 0, 0, 0); papel.visible = false;

  // ======== luces: cálidas en lámparas y rejilla, frías del lado de la entrada ========
  const arriba = foco('#ffd2a0', 11, 10, -1.2, 7.6, .9, true); foco('#78a9e0', 5, 4.5, -6.2, 6.7, .2); foco('#8fb2d6', 2.5, 4, GOTERA.x, 7.5, -.6);
  for (const x of [-4.95, 3.55]) { // apliques (provisorios)
    cano(.018, .22, G.bronce, x, 7.06, -1.48, 'z'); box(.1, .2, .03, G.bronce, x, 7.06, -1.585); sinSombra(pon(new THREE.SphereGeometry(.1, 20, 14), G.luz, x, 7.14, -1.36));
    foco('#ffbd70', 4.2, 5, x, 7.05, -1.05);
  }
  const pantalla = mat('#2c3a38', { side: THREE.DoubleSide, metalness: .5, roughness: .5 });
  for (const x of [1, 4.8]) { cano(.012, .7, G.hierro, x, 4.1, -.4); sinSombra(pon(new THREE.ConeGeometry(.26, .2, 24, 1, true), pantalla, x, 3.72, -.4)); sinSombra(pon(new THREE.SphereGeometry(.07, 16, 12), G.luz, x, 3.66, -.4)); }
  const abajo = [foco('#ffcf95', 16, 10, 4.8, 3.5, -.4, true), foco('#ffcf95', 9, 9, 1, 3.5, .2, true)]; foco('#6f95c4', 5, 7, -7, 3.4, 1.8);
  const tibia = foco('#ff7a30', 2, 2.6, DUCTO.x, 5.35, DUCTO.z), fuego = foco('#ff7a35', 12, 7, -3.6, 1.35, -.3);

  return {
    papel,
    tapar() { parche.visible = true; gota.visible = charco.visible = perdida.visible = false; },
    actualizar(t, camara) {
      const f = Math.sin(t * 5) * .5 + Math.sin(t * 11.3) * .3 + Math.sin(t * 17.9) * .2, g = t % 1.6, k = (g - .77) / .7, alto = camara.position.y; // parpadeo, caída de la gota, onda en el charco
      gota.position.y = 1.15 - (t % 1) ** 2 * 1.1; brasa.material.opacity = .4 + f * .12; fuego.intensity = 12 + f * 1.8;
      tibia.intensity = 2 + Math.sin(t * 1.7) * .35; pozo.emissiveIntensity = .7 + Math.sin(t * 1.7) * .15; calor.actualizar(t, camara);
      arriba.shadow.autoUpdate = alto > 4; for (const l of abajo) l.shadow.autoUpdate = alto < 6; // solo se recalculan las sombras de lo que se ve
      gotaAgua.position.y = 7.95 - 4.9 * g * g; gotaAgua.visible = g < .77;
      onda.visible = k > 0 && k < 1; onda.scale.setScalar(.04 + k * .3); onda.material.opacity = .5 * (1 - k);
    },
  };
}
export function choca(sala, p, r = .28) {
  const s = SALAS[sala];
  return p.x < s.x[0] || p.x > s.x[1] || p.z < s.z[0] || p.z > s.z[1] || s.cajas.some(([a, b, c, d]) => p.x > a - r && p.x < b + r && p.z > c - r && p.z < d + r);
}
