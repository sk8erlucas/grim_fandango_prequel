import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { cargarObjeto } from '../objetos.js';
import { JUSTO, aire } from '../paso.js';
import { cargarDescargado } from '../descargados.js';
import { crearCalor } from './calor.js';
import { crearFuego, crearGoteo } from './fuego.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { papel as dibujo } from './papeles.js';
import { tr } from '../idioma.js';
import { GOTERA, cartel, chapa, friso, letra, madera, superficie, paredPasillo, paredTaller, pisoPasillo, pisoTaller, retrato, techo, vetear } from './texturas.js';
// Pasillo arriba y taller abajo, abiertos hacia la cámara (+z) como un corte del edificio. Metros.
// Estética: art déco y cine negro. Ocres y verdes, mucha sombra, cámaras bajas y cercanas.
// La arquitectura es geometría propia; los objetos se van reemplazando por modelos de Meshy (ver docs/ASSETS_MESHY.md).
export const DUCTO = { x: 2, z: -.9 };
// Cámaras fijas: `x` es el tramo de la sala que cubre cada una.
export const SALAS = {
  pasillo: { y: 5, x: [-6.5, 6.5], z: [-1.2, 1], cajas: [[-4.6, -2.4, -1.6, -.75], [3.7, 5.8, -1.6, -.2], [-6.9, -5.55, -.3, 1.2], [-4.95, -4.75, -1.6, -1.12], [3.4, 3.6, -1.6, -1.12]],
    camaras: [
      { x: [-9, -5], pos: [-3.7, 6.45, 2.5], mira: [-6.1, 5.85, -.2] }, // escritorio de la secretaria
      { x: [-5, -2.5], pos: [-1.9, 6.05, 3.1], mira: [-4.05, 6.05, -.9] },
      { x: [-2.5, .7], pos: [1.1, 7.25, 3.2], mira: [-1.05, 5.85, -.7] },
      { x: [.7, 3.3], pos: [.3, 6.35, 3.2], mira: [2.05, 5.8, -.8] },
      { x: [3.3, 5.6], pos: [2.1, 6.65, 1.9], mira: [4.45, 6.15, -.75] },
      { x: [5.6, 9], pos: [3.6, 6.55, 2.7], mira: [6.5, 6, .1] }, // puerta de la escalera
    ] },
  // hueco de la escalera de emergencia, detrás de la pared del taller: solo para el cruce del paso 8
  escalera: { y: 0, x: [1, 6.5], z: [-6.7, -4.25], cajas: [], camaras: [{ x: [-99, 99], pos: [1.3, .45, -6.65], mira: [3.5, 1.4, -4.3] }] },
  // tomas breves del taller: la válvula y la caldera entera, para ver qué pasa al usar el tablero
  tomas: { valvula: { pos: [-.5, 2.05, 1.2], mira: [-1.95, 2.5, -2.05] }, caldera: { pos: [-.7, 1.25, 4.3], mira: [-3.1, 1.75, -1.6] },
    // y del pasillo, para el vapor: sale por la rejilla y barre el humo de la secretaria
    rejilla: { pos: [3.7, 6.2, 2.1], mira: [1.1, 5.65, -.8] }, humo: { pos: [-2.7, 6.5, 2.9], mira: [-5.6, 5.95, -.1] } },
  taller: { y: 0, x: [-7.3, 7.5], z: [-3.5, 1.5], cajas: [[-5.2, -1.8, -3.9, -1], [3.7, 6.3, -3.9, -2.95], [6.6, 7.8, -1.3, -.3], [-6.2, -5.3, -1.5, -1.05], [6.68, 7.12, -3.52, -3.08],
    [-1.8, -.25, -3.9, -1.85], [-.4, .2, -3.9, -3.6], [.6, 1.45, -3.9, -3.3], [3.34, 3.7, -3.6, -3.05]],
    camaras: [
      { x: [-9, -4.7], pos: [-3.5, 1.95, 3.7], mira: [-5.5, 1.1, -.9] },
      { x: [-4.7, -1.5], pos: [-.7, 1.25, 4.3], mira: [-3.1, 1.75, -1.6] },
      { x: [-1.5, 3], pos: [3.2, 2.7, 4.4], mira: [.5, 1.05, -1.2] },
      { x: [3, 9], pos: [2.3, 1.9, 3.6], mira: [5.3, 1.1, -1.8] },
    ] },
};
/** Cámara para una posición. La actual se mantiene hasta pasar un poco el límite, para que no parpadee. */
export function camaraEn(sala, p, actual) {
  const c = SALAS[sala].camaras; return c.includes(actual) && p.x > actual.x[0] - .3 && p.x < actual.x[1] + .3 ? actual : c.find(k => p.x >= k.x[0] && p.x < k.x[1]);
}

export async function crearEdificio(scene, renderer) {
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, ...o });
  const G = {
    corte: mat('#15171b'), negro: mat('#050505'), papel: mat('#d9cfa8'),
    bronce: mat('#a9803a', { metalness: .8, roughness: .4 }), hierro: mat('#24262a', { metalness: .6, roughness: .55 }), cobre: mat('#9a5230', { metalness: .8, roughness: .42 }),
    zocalo: madera('#2c1c13', 3, .2), marco: madera('#3d2618'), mesa: madera('#6b4628', 2.2, 1),
    luz: mat('#ffe2ad', { emissive: '#ffc26a', emissiveIntensity: 2.2 }), vidrioFrio: mat('#9fc3d6', { emissive: '#6f9fc4', emissiveIntensity: .55, roughness: .35 }),
  };
  const pon = (g, m, x, y, z, p = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, d, m, x, y, z, p) => pon(vetear(new THREE.BoxGeometry(w, h, d), m), m, x, y, z, p);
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
  scene.background = new THREE.Color('#050403'); scene.add(new THREE.HemisphereLight('#c9a878', '#2a1c14', .55));
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .16; pmrem.dispose(); // reflejos suaves en metales y piso

  const [escritorio, maquina, balde, sala, carro, herramientas] = await Promise.all(['escritorio_antiguo', 'maquina_escribir', 'balde', 'banco_pintado', 'carro_correo', 'caja_herramientas'].map(cargarDescargado)), dejar = (o, x, y, z, giro = 0) => { o.position.set(x, y, z); o.rotation.y = giro; scene.add(o); return o; };
  const [caldera, archivador, banco, rejilla, lampara, tostadora, colgante, tolva, aceitera, selloMeshy] = await Promise.all([cargarObjeto('caldera', { alto: 3.5 }), cargarObjeto('archivador', { alto: 1.7 }),
    cargarObjeto('banco_trabajo', { ancho: 2.5 }), cargarObjeto('rejilla', { ancho: .94 }), cargarObjeto('lampara_pared', { alto: .5 }), cargarObjeto('tostadora', { alto: .55 }), cargarObjeto('lampara_techo', { alto: .85 }), cargarObjeto('tolva', { alto: .95 }), cargarObjeto('aceitera', { alto: .3 }), cargarObjeto('sello', { alto: .17 })]);

  // ======== pasillo ========
  const F = -1.6, D = 6, M = F + D / 2; // fondo, profundidad y centro
  box(14.2, .3, D, G.corte, 0, 4.85, M); box(14.2, 3.2, .2, G.corte, 0, 6.5, -1.71); for (const x of [-7.01, 7.01]) box(.2, 3.2, D, G.corte, x, 6.5, M);
  lamina(13.8, D, pisoPasillo(13.8, D, F), 0, 5.002, M, 'piso'); lamina(13.8, 3, paredPasillo(13.8, 3, GOTERA.x + 6.9), 0, 6.5, -1.605);
  lamina(D, 3, paredPasillo(D, 3), -6.905, 6.5, M, 'izq'); lamina(D, 3, paredPasillo(D, 3), 6.905, 6.5, M, 'der');
  lamina(13.8, D, techo(13.8, D), 0, 8, M).rotation.set(Math.PI / 2, 0, 0); box(14.2, .1, D, G.corte, 0, 8.06, M);
  // zócalo escalonado y friso verde tallado con molduras
  G.verde = mat('#2f6450', { roughness: .55 });
  const perfil = (y, h, d, m) => { box(13.8, h, d, m, 0, y, F + d / 2); for (const s of [-1, 1]) box(d, h, D, m, s * (6.9 - d / 2), y, M); };
  perfil(5.11, .22, .05, G.zocalo); perfil(5.03, .06, .09, G.zocalo); perfil(7.3, .05, .1, G.verde); perfil(7.245, .04, .06, G.verde); perfil(7.96, .08, .2, G.verde); perfil(7.88, .06, .15, G.verde); perfil(7.82, .04, .11, G.verde);
  lamina(13.8, .5, friso(13.8, .5), 0, 7.565, F + .045); const f2 = friso(D, .5); lamina(D, .5, f2, -6.855, 7.565, M, 'izq'); lamina(D, .5, f2, 6.855, 7.565, M, 'der');
  // pilastras con capitel escalonado
  const pilastra = superficie(.26, 2.2, { color: '#a8855a', rugosidad: .8, ppm: 160, pintar(p) { p.ruido(.5, .16); p.ruido(.02, .06); p.humedad(.4, { c: '#3a2412', alfa: .3 }); } });
  for (const x of [-6.75, -4.85, -2.15, 1.25, 3.5, 6.1]) { box(.26, 2.2, .1, pilastra, x, 6.1, F + .05); box(.16, 2.1, .13, pilastra, x, 6.1, F + .065); box(.34, .26, .15, G.zocalo, x, 5.13, F + .075); [[.32, 7.2], [.4, 7.28], [.48, 7.36]].forEach(([w, y], i) => box(w, .08, .16 + i * .05, G.verde, x, y, F + .08 + i * .025)); box(.3, .46, .2, G.verde, x, 7.6, F + .1); }

  /** Panel de carpintería: marco de listones finos, un filo que toma la luz y el tablero apenas levantado. */
  function moldura(x, y, z, w, h, tablero) {
    for (const s of [-1, 1]) { box(w, .03, .03, G.marco, x, y + s * (h - .03) / 2, z + .012); box(.03, h - .06, .03, G.marco, x + s * (w - .03) / 2, y, z + .012); box(w - .06, .008, .016, tablero, x, y + s * (h - .068) / 2, z + .01); box(.008, h - .076, .016, tablero, x + s * (w - .068) / 2, y, z + .01); }
    box(w - .15, h - .15, .014, tablero, x, y, z + .006);
  }
  // puerta de recepción: vidrio esmerilado con luz fría del otro lado
  { const x = -5.75; for (const s of [-1, 1]) box(.12, 2.3, .14, G.marco, x + s * .52, 6.15, -1.55); box(1.3, .16, .18, G.marco, x, 7.35, -1.54);
    const hoja = madera('#553421'); box(.92, 2.24, .06, hoja, x, 6.12, -1.58); box(.58, .8, .03, G.vidrioFrio, x, 6.62, -1.553); // junquillo del vidrio, tablero de abajo y chapa contra los puntapiés
    for (const s of [-1, 1]) { box(.66, .04, .035, G.marco, x, 6.62 + s * .42, -1.545); box(.04, .8, .035, G.marco, x + s * .31, 6.62, -1.545); } moldura(x, 5.71, -1.55, .62, .68, hoja); box(.8, .16, .008, G.bronce, x, 5.13, -1.548);
    box(.06, .2, .01, G.bronce, x + .39, 6.0, -1.547); cano(.012, .05, G.bronce, x + .39, 6.04, -1.52, 'z'); pon(new THREE.SphereGeometry(.036, 20, 14), G.bronce, x + .39, 6.04, -1.485); box(.008, .022, .004, G.negro, x + .39, 5.945, -1.541); // picaporte y bocallave
    lamina(.5, .13, cartel(.5, .13, { fondo: '#1d2a2a', tinta: '#e6cf94' }, (c, w, h) => letra(c, tr('RECEPCIÓN', 'RECEPTION'), w / 2, h * .54, h * .55)), x, 7.36, -1.445); }

  // ventanilla: un puesto de madera que sale de la pared; adentro atiende el ventanillero (ver main.js)
  { const x = 4.75, z = -.55, caoba = madera('#5a2c16'), hueco = mat('#2a160c');
    box(1.9, 1.05, .08, caoba, x, 5.525, z); for (const s of [-1, 1]) { box(.08, 2.7, 1.02, caoba, x + s * .95, 6.35, -1.08); box(.16, 2.7, .14, G.marco, x + s * .9, 6.35, z + .01); box(.22, .1, .2, G.bronce, x + s * .9, 7.14, z); }
    box(1.8, 2.7, .02, hueco, x, 6.35, F + .03); box(1.9, .05, 1.05, G.marco, x, 7.72, -1.08);
    for (let i = 0; i < 3; i++) moldura(x - .54 + i * .54, 5.5, z + .04, .46, .74, caoba); // paneles del frente
    box(1.76, .1, .03, G.marco, x, 5.05, z + .05); box(1.76, .012, .034, G.bronce, x, 5.105, z + .05); // zócalo con filete
    box(2.06, .07, .46, G.mesa, x, 6.08, z + .08); box(2.1, .03, .5, G.bronce, x, 6.035, z + .08);
    // montante en abanico
    const arco = pon(new THREE.TorusGeometry(.62, .028, 8, 40, Math.PI), G.bronce, x, 7.16, z); arco.castShadow = false; const a2 = pon(new THREE.TorusGeometry(.26, .02, 8, 30, Math.PI), G.bronce, x, 7.16, z); a2.castShadow = false; box(1.7, .04, .06, G.bronce, x, 7.16, z);
    for (let i = 1; i < 8; i++) { const a = Math.PI * i / 8, o = cano(.011, .37, G.bronce, x + Math.cos(a) * .44, 7.16 + Math.sin(a) * .44, z); o.rotation.z = a - Math.PI / 2; }
    [[2.1, 7.84], [1.7, 7.92]].forEach(([w, y]) => box(w, .08, .3, G.verde, x, y, z - .02));
    lamina(1.1, .2, cartel(1.1, .2, { fondo: '#16362a', tinta: '#e6c276' }, (g, w, h) => letra(g, tr('VENTANILLA ÚNICA', 'SERVICE WINDOW'), w / 2, h * .55, h * .6, { max: w * .92 })), x, 5.5, z + .088); box(1.14, .24, .02, G.bronce, x, 5.5, z + .075);
    lamina(.34, .22, cartel(.34, .22, { fondo: '#e2d3a5', tinta: '#8a2318' }, (g, w, h) => { letra(g, tr('TURNO', 'NUMBER'), w / 2, h * .26, h * .2); letra(g, '0000017', w / 2, h * .62, h * .4, { max: w * .84 }); }), x - .72, 6.24, z + .2).rotation.x = -.18;
    pon(new THREE.SphereGeometry(.05, 20, 10, 0, 6.3, 0, 1.6), G.bronce, x + .62, 6.115, z + .14); // timbre
    for (let i = 0; i < 5; i++) box(.24, .025, .32, G.papel, x + .5, 6.13 + i * .025, z - .06).rotation.y = i * .3; }

  // archivadores (Meshy): el mismo mueble cuatro veces, uno con el cajón abierto
  { const ficha = t => cartel(.1, .05, { ppm: 1200 }, (g, w, h) => letra(g, t, w / 2, h * .55, h * .6, { max: w * .9 }));
    const F = tr(['PERRO', 'LLUVIA', 'TÍA', 'SIESTA', 'VIENTO', 'CORREO', 'EDIFICIO', 'OLVIDO', 'FUEGO', 'RATÓN', 'LUNES', 'OTROS', 'ABUELA', 'TRÁNSITO', 'GRIPE', 'MAREA'],
      ['DOG', 'RAIN', 'AUNT', 'NAP', 'WIND', 'MAIL', 'BUILDING', 'FORGOT', 'FIRE', 'MOUSE', 'MONDAY', 'OTHER', 'GRANDMA', 'TRAFFIC', 'FLU', 'TIDE']);
    const alto = 1.7, z0 = -1.22;
    for (let i = 0; i < 4; i++) {
      const x = -4.295 + i * .53, o = archivador.clone(), abierto = i === 1; o.position.set(x, 5, z0); scene.add(o);
      o.traverse(n => { if (n.name === 'abierto') n.visible = abierto; if (n.name === 'cerrado') n.visible = !abierto; });
      [1.49, 1.14, .766, .397].forEach((y, k) => lamina(.1, .05, ficha(F[i * 4 + k]), x, 5.018 + y, z0 + (abierto && k === 2 ? .321 : .167)));
    }
    const carpeta = mat('#b98d5a'); for (let i = 0; i < 7; i++) box(.44, .04, .32, i % 3 ? G.papel : carpeta, -4.2 + (i % 2) * .03, 6.74 + i * .04, -1.22).rotation.y = (i * 1.7) % .5 - .2;
    box(.4, .3, .34, mat('#8a6a42'), -2.66, 6.87, -1.25);
    lamina(.72, .17, cartel(.72, .17, { fondo: '#1d2a2a', tinta: '#e6cf94' }, (g, w, h) => letra(g, tr('ARCHIVO  DE  EXCUSAS', 'EXCUSE  FILES'), w / 2, h * .54, h * .36, { max: w * .9 })), -3.5, 7.08, -1.585); }

  // reglamento enmarcado y afiche
  { const x = -.75, y = 6.6, w0 = .84, h0 = 1.12;
    for (const s of [-1, 1]) { box(.05, h0 + .1, .05, G.marco, x + s * (w0 / 2 + .025), y, -1.58); box(w0, .05, .05, G.marco, x, y + s * (h0 / 2 + .025), -1.58); }
    lamina(w0, h0, cartel(w0, h0, {}, (g, w, h) => {
      letra(g, tr('REGLAMENTO', 'REGULATIONS'), w / 2, h * .09, h * .085, { max: w * .86 }); letra(g, tr('INTERNO', 'INTERNAL'), w / 2, h * .165, h * .05); g.fillRect(w * .1, h * .205, w * .8, 3);
      const art = tr(['Art. 9. Prohibido correr.', 'Art. 10. Prohibido llegar.', 'Art. 11. Los charcos no son', 'motivo de queja.', 'Art. 12. Todo útil sin uso', 'en cuarenta años es basura.', 'Art. 13. No hay artículo 13.', 'Art. 14. Ver artículo 13.'],
        ['Art. 9. No running.', 'Art. 10. No arriving.', 'Art. 11. Puddles are not', 'grounds for complaint.', 'Art. 12. Any tool unused', 'for forty years is garbage.', 'Art. 13. There is no article 13.', 'Art. 14. See article 13.']);
      g.textAlign = 'left'; art.forEach((t, i) => letra(g, t, w * .1, h * (.27 + i * .065), h * .037, { peso: i === 4 || i === 5 ? 'bold' : 'normal' }));
      g.textAlign = 'center'; g.strokeStyle = g.fillStyle = '#9b2a1c'; g.lineWidth = 6; g.save(); g.translate(w * .68, h * .88); g.rotate(-.18); g.strokeRect(-w * .24, -h * .045, w * .48, h * .09); letra(g, tr('VIGENTE', 'IN FORCE'), 0, 0, h * .055); g.restore();
    }), x, y, -1.575);
    lamina(.62, .88, cartel(.62, .88, { fondo: '#1f4a4d', tinta: '#e9c777' }, (g, w, h) => { // luna y pila de carpetas
      g.beginPath(); g.arc(w / 2, h * .36, w * .25, 0, 7); g.fill(); g.fillStyle = '#1f4a4d'; g.beginPath(); g.arc(w * .59, h * .32, w * .22, 0, 7); g.fill();
      g.fillStyle = '#c4573a'; for (let i = 0; i < 5; i++) g.fillRect(w * (.12 + i * .155), h * (.56 - (i % 2) * .05), w * .13, h * .16 + (i % 2) * h * .05);
      g.fillStyle = '#e9c777'; letra(g, tr('SILENCIO', 'SILENCE'), w / 2, h * .81, h * .1); letra(g, tr('los expedientes duermen', 'the files are sleeping'), w / 2, h * .9, h * .042, { peso: 'italic' });
    }), .62, 6.68, -1.585).rotation.z = .025; }

  // afiches de viaje en las paredes laterales
  { const tl = new THREE.TextureLoader();
    for (const [n, x, cara, z] of [['tren1', -6.88, 'izq', -.6], ['tren2', 6.88, 'der', -.6]]) { // corridos al fondo: adelante van el escritorio y la escalera
      const t = tl.load(`afiches/${n}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const s = cara === 'izq' ? 1 : -1;
      for (const [w, h, dy, dz] of [[.045, .95, 0, .3225], [.045, .95, 0, -.3225], [.6, .045, .4525, 0], [.6, .045, -.4525, 0]]) box(.05, h, w, G.marco, x + s * .015, 6.55 + dy, z + dz); // el marco pisa apenas el borde de la lámina
      lamina(.62, .88, mat('#fff', { map: t, roughness: .7 }), x + s * .02, 6.55, z, cara);
    } }

  // retratos del personal
  [[-1.72, 6.86, .32, .42], [-1.42, 6.5, .24, .31], [1.72, 6.72, .3, .4], [3.1, 6.62, .28, .37], [-5.02, 6.5, .22, .3]].forEach(([x, y, w, h], i) => { box(w + .08, h + .08, .04, G.zocalo, x, y, F + .03); box(w + .03, h + .03, .05, G.bronce, x, y, F + .03); lamina(w, h, retrato(w, h, i), x, y, F + .058); });

  // reloj detenido cinco minutos antes de la medianoche
  { const x = 2.35, y = 6.98; cano(.21, .06, G.bronce, x, y, -1.56, 'z'); sinSombra(pon(new THREE.CircleGeometry(.18, 32), mat('#e8dcb4'), x, y, -1.525));
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; box(.01, .03, .004, G.negro, x + Math.sin(a) * .15, y + Math.cos(a) * .15, -1.52).rotation.z = -a; }
    for (const [l, a] of [[.09, .04], [.14, .52]]) box(.012, l, .006, G.negro, x - Math.sin(a) * l / 2, y + Math.cos(a) * l / 2, -1.514).rotation.z = a; }

  /** Herrajes de una puerta de chapa: marco remachado, travesaño, nervios, zócalo de metal y bisagras. Van sobre su cara, que mira a +z, con el origen abajo a la izquierda; `bisagra` es el x de las bisagras. */
  function herrajes(w, h, m, padre, x, y, z, giro, { medio = 1, bisagra = 0 } = {}) {
    const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.y = giro; padre.add(p); const b = (...a) => sinSombra(box(...a, p)), R = [];
    for (const q of [.035, w - .035]) { b(.07, h, .014, m, q, h / 2, .007); for (let k = .12; k < h - .05; k += .24) R.push([q, k]); }
    for (const q of [.035, medio, h - .035]) { b(w - .14, .07, .014, m, w / 2, q, .007); for (let k = .14; k < w - .1; k += .14) R.push([k, q]); }
    for (let k = 1; k < 4; k++) b(.03, medio - .4, .01, m, w * k / 4, (medio + .33) / 2, .005); b(w - .15, .24, .008, ZOCALO_METAL, w / 2, .2, .004); // nervios y zócalo contra las patadas
    for (const q of [.3, h / 2 + .1, h - .28]) { sinSombra(pon(new THREE.CylinderGeometry(.018, .018, .13, 12), G.bronce, bisagra, q, .018, p)); b(.09, .1, .006, G.bronce, bisagra + (bisagra < w / 2 ? .045 : -.045), q, .016); }
    const r = new THREE.InstancedMesh(new THREE.SphereGeometry(.011, 8, 6), G.bronce, R.length), T = new THREE.Matrix4(); R.forEach(([a, c], i) => r.setMatrixAt(i, T.makeTranslation(a, c, .013))); p.add(r); return p;
  }
  const CHAPA_VERDE = chapa('#4c6658', 1, 1), CHAPA_PARDA = chapa('#5e4a38', 1, 1), ZOCALO_METAL = mat('#8a7f6c', { roughness: .6, metalness: .25 });

  // ======== paso 6: la secretaria entre humo y la puerta de la escalera ========
  // La secretaria es un personaje (ver main.js), de pie detrás, mirando al pasillo (+x).
  const tapado = []; // el puesto entero: no se dibuja hasta que el humo empieza a abrirse, para que no se adivine nada detrás
  { const antes = new Set(scene.children), x = -6.2, z = .42; dejar(escritorio, x + .1, 5, z, Math.PI / 2); dejar(maquina, x + .05, 5.805, z - .52, -Math.PI / 2 - .12); // los cajones miran al pasillo; las teclas, a ella
    lamina(.72, .13, cartel(.72, .13, { fondo: '#16362a', tinta: '#e6c276' }, (g, w, h) => letra(g, tr('SECRETARÍA', 'SECRETARY'), w / 2, h * .55, h * .6, { max: w * .9 })), x + .475, 5.655, z, 'izq');
    for (let i = 0; i < 9; i++) box(.24, .025, .32, G.papel, x + .15, 5.82 + i * .026, z - .16).rotation.y = (i * 1.3) % .6 - .3; // pila por firmar
    pon(new THREE.CylinderGeometry(.035, .04, .06, 14), G.negro, x + .2, 5.835, z + .4); tapado.push(...scene.children.filter(o => !antes.has(o))); } // tintero
  // pluma de escribir, aparte para que la secretaria la tome (main.js): la punta en el origen y el cañón hacia +y
  const PLUMA = { largo: .26, tintero: new THREE.Vector3(-6, 5.845, .82) }, pluma = new THREE.Group(), EJE_Y = new THREE.Vector3(0, 1, 0); scene.add(pluma); tapado.push(pluma);
  { sinSombra(pon(new THREE.CylinderGeometry(.004, .0015, PLUMA.largo, 8), G.bronce, 0, PLUMA.largo / 2, 0, pluma));
    const f = new THREE.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(.032, .06, .012, .17); f.quadraticCurveTo(-.004, .1, 0, 0); // la barba, de un solo lado del cañón
    sinSombra(pon(new THREE.ShapeGeometry(f, 8), mat('#d9cfbd', { side: THREE.DoubleSide, roughness: .9 }), 0, PLUMA.largo - .17, 0, pluma)); }
  const plumaEnTintero = () => { pluma.position.copy(PLUMA.tintero); pluma.rotation.set(0, 0, .5); pluma.scale.setScalar(1); }; plumaEnTintero();
  // humo: un banco espeso que tapa a la secretaria y su escritorio, del piso a la guarda, hasta que el vapor de la rejilla lo barre. Volutas con textura propia, más oscuras abajo y tibias arriba.
  const volutas = Array.from({ length: 4 }, () => {
    const T = 256, c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d'), r = Math.random;
    for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 66, q = 22 + r() * 34, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, v = Math.round(168 + r() * 87), s = g.createRadialGradient(x, y - q * .25, 0, x, y, q); s.addColorStop(0, `rgba(${v},${v},${v},.55)`); s.addColorStop(.55, `rgba(${v - 26},${v - 26},${v - 26},.28)`); s.addColorStop(1, `rgba(${v - 40},${v - 40},${v - 40},0)`); g.fillStyle = s; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  });
  const humo = Array.from({ length: 84 }, (_, i) => {
    const r = Math.random, k = (i % 12) / 11, capa = Math.floor(i / 12) / 6, tam = 1.05 + r() * .5; // 7 columnas de fondo a frente, 12 alturas
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: volutas[i % 4], color: new THREE.Color('#645c53').lerp(new THREE.Color('#c4b8a4'), k * .8 + r() * .2), transparent: true, depthWrite: false, rotation: r() * 6.28 }));
    s.userData = { x: -6.75 + 1.05 * ((i * 5) % 7) / 6 + (r() - .5) * .2, y: 5.3 + k * 1.75, z: -.45 + capa * 1.95 + (r() - .5) * .25, f: r() * 6.28, tam, gira: (r() - .5) * .16, demora: 0 }; s.userData.demora = THREE.MathUtils.clamp((-5.6 - s.userData.x) / 1.35, 0, 1) * .28 + r() * .07 /* el vapor llega desde la derecha */; scene.add(s); return s;
  });
  // el origen de tanto humo: el cigarrillo de la secretaria, en boquilla larga (la base en el origen y la brasa hacia +y; lo lleva main.js), y un cenicero lleno
  const LARGO = .2, cigarrillo = new THREE.Group(), blanco = mat('#e9e2d2', { roughness: .95 }), ascua = mat('#5a1c0c', { emissive: '#ff5a1c', emissiveIntensity: 1 }); scene.add(cigarrillo); tapado.push(cigarrillo);
  for (const [r0, r1, l, m, y] of [[.0045, .0032, .12, G.negro, .06], [.0056, .0056, .012, G.bronce, .122], [.005, .005, .064, blanco, .158], [.0052, .005, .01, ascua, LARGO - .006]]) sinSombra(pon(new THREE.CylinderGeometry(r0, r1, l, 10), m, 0, y, 0, cigarrillo));
  { const c = new THREE.Group(); c.position.set(-6.02, 5.808, .98); scene.add(c); tapado.push(c); sinSombra(pon(new THREE.LatheGeometry([[0, .004], [.05, .004], [.066, .03], [.074, .03], [.06, 0], [0, 0]].map(q => new THREE.Vector2(...q)), 24), G.bronce, 0, 0, 0, c)); sinSombra(pon(new THREE.CylinderGeometry(.05, .046, .01, 18), mat('#4a4642', { roughness: 1 }), 0, .011, 0, c));
    for (let i = 0; i < 9; i++) { const a = i * 2.4, o = sinSombra(pon(new THREE.CylinderGeometry(.005, .005, .032, 8), i % 3 ? blanco : mat('#b98a52', { roughness: .9 }), Math.cos(a) * .026, .024 + (i % 3) * .005, Math.sin(a) * .026, c)); o.rotation.set(1.2 + (i % 2) * .3, a, 0); } }
  const voluta = (color, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: volutas[i % 4], color, transparent: true, depthWrite: false, opacity: 0, rotation: i * 2.1 })); s.visible = false; s.userData = { p: new THREE.Vector3(), v: new THREE.Vector3(), u: 1 }; scene.add(s); return s; };
  const hilo = Array.from({ length: 22 }, (_, i) => voluta('#cfc8ba', i)), pitada = Array.from({ length: 14 }, (_, i) => voluta('#d8d0c0', i)), punta = new THREE.Vector3(); let tHumo = 0;
  /** El hilo que sube de la brasa y la bocanada que sale del pico. */
  function humear(t) {
    const dt = Math.min(.1, Math.max(0, t - tHumo)), hay = despeje > 0; tHumo = t; cigarrillo.updateWorldMatrix(true, false); cigarrillo.localToWorld(punta.set(0, LARGO, 0));
    hilo.forEach((s, i) => { const d = s.userData, u = (t / 2.8 + i / hilo.length) % 1; if (u < d.u) d.p.copy(punta); d.u = u; s.visible = hay; s.position.set(d.p.x + Math.sin(u * 7 + t * .9) * .05 * u, d.p.y + u * .62, d.p.z + Math.cos(u * 6 + t * .7) * .06 * u); s.scale.setScalar(.026 + u * .16); s.material.opacity = .75 * Math.min(1, u * 12) * (1 - u) ** 1.2; });
    for (const s of pitada) { const d = s.userData; if (d.u >= 1) { s.visible = false; continue; } d.u += dt / 2.6; if (d.u < 0) continue; s.visible = hay; d.p.addScaledVector(d.v, dt); d.v.multiplyScalar(1 - 1.5 * dt); d.v.y += .1 * dt; s.position.copy(d.p); s.scale.setScalar(.05 + Math.sqrt(Math.max(0, d.u)) * .42); s.material.opacity = .6 * Math.max(0, 1 - d.u); }
  }
  let despeje = 0; // de 0 (humo espeso) a 1 (no queda nada)
  // puerta de la escalera de emergencia, en la pared derecha
  { const x = 6.87, z = .5; for (const s of [-1, 1]) box(.14, 2.3, .12, G.marco, x, 6.15, z + s * .47); box(.18, .16, 1.1, G.marco, x, 7.35, z);
    box(.05, 2.22, .84, chapa('#3d5248', .84, 2.22), x + .02, 6.11, z); herrajes(.84, 2.22, CHAPA_VERDE, scene, x - .005, 5, z - .42, -Math.PI / 2, { medio: 1.05, bisagra: .84 });
    cano(.02, .6, G.bronce, x - .075, 6.05, z, 'z'); for (const s of [-1, 1]) box(.08, .07, .05, G.hierro, x - .045, 6.05, z + s * .29); // chapa verde y barral antipánico
    lamina(.3, .09, cartel(.3, .09, { fondo: '#e2d3a5', tinta: '#8a2318' }, (g, w, h) => letra(g, tr('EMPUJE', 'PUSH'), w / 2, h * .55, h * .66, { max: w * .86 })), x - .012, 6.24, z, 'der');
    lamina(.6, .17, cartel(.6, .17, { fondo: '#1c3a26', tinta: '#e6e0b0' }, (g, w, h) => { letra(g, tr('ESCALERA', 'STAIRS'), w / 2, h * .36, h * .36); letra(g, tr('de emergencia', 'emergency exit'), w / 2, h * .76, h * .26, { peso: 'italic' }); }), x - .03, 6.82, z, 'der');
    foco('#8fe0a0', 1.2, 2.2, x - .4, 7.2, z); }

  // rejilla (Meshy) sobre el pozo encendido
  const pozo = mat('#2a0d04', { emissive: '#ff5a1c', emissiveIntensity: 1 });
  lamina(.86, .86, pozo, DUCTO.x, 5.004, DUCTO.z, 'piso'); rejilla.scale.y *= .05 / rejilla.userData.medidas.y; rejilla.position.set(DUCTO.x, 4.99, DUCTO.z); scene.add(rejilla);
  const calor = crearCalor(scene, { ...DUCTO, y: 5.02 });

  // gotera
  const gotaAgua = pon(new THREE.SphereGeometry(.018, 8, 8), mat('#a9cfe0', { roughness: .05 }), GOTERA.x, 7.98, GOTERA.z);
  const onda = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 32), new THREE.MeshBasicMaterial({ color: '#b8d8e6', transparent: true, depthWrite: false })); onda.rotation.x = -Math.PI / 2; onda.visible = false; onda.position.set(GOTERA.x, 5.008, GOTERA.z); scene.add(onda);

  // ======== taller ========
  // la pared del fondo tiene el vano de la puerta batiente (paso 7 y 8), que da a la escalera de emergencia
  const VANO = { x0: 2.6, x1: 3.5, alto: 2.2 };
  /** Lámina de pared de taller de `x0` a `x1`, cortada por el vano; `giro` π la da vuelta para que mire a la escalera. */
  function muroConVano(z, x0, x1, giro = 0, hollin) {
    for (const [a, b] of [[x0, VANO.x0], [VANO.x1, x1]]) lamina(b - a, 4.7, paredTaller(b - a, 4.7, a === x0 ? hollin : undefined), (a + b) / 2, 2.35, z).rotation.y = giro;
    const d = lamina(VANO.x1 - VANO.x0, 4.7 - VANO.alto, paredTaller(VANO.x1 - VANO.x0, 4.7), (VANO.x0 + VANO.x1) / 2, (4.7 + VANO.alto) / 2, z), uv = d.geometry.attributes.uv; d.rotation.y = giro;
    for (let i = 0; i < uv.count; i++) uv.setY(i, VANO.alto / 4.7 + uv.getY(i) * (1 - VANO.alto / 4.7)); // solo la parte de arriba del dibujo, para que siga al resto
  }
  box(16, .3, 10.5, G.corte, 0, -.155, 1.25); for (const x of [-8.01, 8.01]) box(.2, 4.7, 10.5, G.corte, x, 2.35, 1.25);
  box(VANO.x0 + 8, 4.7, .2, G.corte, (VANO.x0 - 8) / 2, 2.35, -4.01); box(8 - VANO.x1, 4.7, .2, G.corte, (VANO.x1 + 8) / 2, 2.35, -4.01); box(VANO.x1 - VANO.x0, 4.7 - VANO.alto, .2, G.corte, (VANO.x0 + VANO.x1) / 2, (4.7 + VANO.alto) / 2, -4.01);
  lamina(15.8, 10.4, pisoTaller(15.8, 10.4), 0, .002, 1.2, 'piso'); muroConVano(-3.905, -7.9, 7.9, 0, 4.4);
  const lateral = paredTaller(10.4, 4.7); lamina(10.4, 4.7, lateral, -7.905, 2.35, 1.2, 'izq'); lamina(10.4, 4.7, lateral, 7.905, 2.35, 1.2, 'der');
  const piedra = mat('#2b2825'), pilar = chapa('#274a3d', .36, 4.5);
  box(15.8, .12, 2.5, G.corte, 0, 4.66, -2.8); for (let x = -7; x <= 7; x += 2) { box(.14, .3, 8.4, pilar, x, 4.5, .3); box(.32, .04, 8.4, pilar, x, 4.36, .3); } // techo y vigas
  box(VANO.x0 + 7.9, .22, .06, piedra, (VANO.x0 - 7.9) / 2, .11, -3.87); box(7.9 - VANO.x1, .22, .06, piedra, (VANO.x1 + 7.9) / 2, .11, -3.87); for (const s of [-1, 1]) box(.06, .22, 10.4, piedra, s * 7.87, .11, 1.2);
  for (const x of [-7.6, -.1, 7.6]) { box(.4, 4.5, .24, pilar, x, 2.25, -3.8); box(.56, .5, .34, pilar, x, .25, -3.78); [[.52, 3.9], [.68, 4.05], [.84, 4.2]].forEach(([w, y], i) => box(w, .16, .28 + i * .06, pilar, x, y, -3.78)); for (let y = .7; y < 3.8; y += .31) for (const d of [-.14, .14]) pon(new THREE.SphereGeometry(.018, 8, 6), G.bronce, x + d, y, -3.675); }
  for (const [y, r, m] of [[3.75, .09, G.cobre], [3.5, .06, G.hierro], [4.05, .13, G.hierro]]) { cano(r, 15.8, m, 0, y, -3.66, 'x'); for (let x = -6.5; x < 7; x += 2.6) cano(r * 1.35, .09, G.bronce, x, y, -3.66, 'x'); }
  lamina(1.3, .34, cartel(1.3, .34, { fondo: '#5c1d14', tinta: '#ecd08d', ppm: 350 }, (g, w, h) => { letra(g, tr('CALDERAS', 'BOILERS'), w / 2, h * .4, h * .5); letra(g, tr('no alimentar de noche', 'do not feed at night'), w / 2, h * .8, h * .18, { peso: 'italic' }); }), 2.15, 2.75, -3.89);

  // caldera (Meshy), con chimenea al techo
  caldera.position.set(-3.5, 0, -2.4); scene.add(caldera);
  caldera.traverse(o => { o.castShadow = false; }); pon(new THREE.SphereGeometry(1.2, 24, 16), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), -3.5, 1.5, -2.4); // el modelo es pesado: la sombra la da una esfera invisible
  cano(.3, 1.3, G.hierro, -3.5, 4.1, -2.4); cano(.35, .1, G.bronce, -3.5, 3.56, -2.4);
  const fuegoCaldera = crearFuego(scene, { x: -3.6, y: 1.375, z: -1.31, r: .26, achatado: .85, boca: -1.17 }); // en el fondo de la boca: el borde de la puerta tapa el contorno

  banco.position.set(5, 0, -3.84 + banco.userData.medidas.z / 2); scene.add(banco);
  // tostadora (Meshy) sobre un cajón
  redonda(.9, .9, .9, .03, madera('#4a3626', .9, .9), 7.1, .45, -.8); tostadora.position.set(7.1, .9, -.8); tostadora.rotation.y = -Math.PI / 2; scene.add(tostadora);
  // dos tostadas de carbón escondidas en las ranuras (van a lo largo de x); saltan con tostar()
  const boca = .9 + tostadora.userData.medidas.y - .04, pan = mat('#1d1510', { roughness: 1 }), corteza = mat('#0c0806', { roughness: .8 });
  const tostadas = [-.045, .045].map(dz => { const o = redonda(.2, .17, .028, .012, pan, 7.1, boca - .12, -.8 + dz); o.material = [corteza, corteza, corteza, corteza, pan, pan]; o.visible = false; return o; });
  const TIEMBLA = 1.3; let salto = null; // la tostadora tiembla y después las tostadas saltan
  /** Vuelo de una tostada desde la ranura: sale con `v` m/s, se corre `ex`, `ez` m, gira `giro` y se detiene a la altura `piso`. */
  const vuelo = (v, piso, ex = 0, ez = 0, giro = 0) => ({ v, piso, ex, ez, giro, dura: (v + Math.sqrt(v * v + 19.6 * (boca - .12 - piso))) / 9.8 });
  function tostar(t, dt) {
    const s = salto; s.t += dt; const q = s.t - TIEMBLA, a = q < 0 ? Math.min(1, s.t * 3) * .006 : 0;
    tostadora.position.set(7.1 + Math.sin(t * 61) * a, .9 + Math.abs(Math.sin(t * 43)) * a, -.8 + Math.sin(t * 53) * a);
    if (q < 0) return;
    let quietas = 0;
    tostadas.forEach((o, i) => {
      const w = s.vuelos[i], k = Math.min(1, Math.max(0, q - i * .06) / w.dura), u = k * w.dura;
      o.visible = true; o.position.set(7.1 + w.ex * k, boca - .12 + w.v * u - 4.9 * u * u, -.8 + (i ? .045 : -.045) + w.ez * k); o.rotation.set(w.giro * k, 0, w.giro * .4 * k);
      if (k === 1) quietas++;
    });
    if (quietas === 2) { salto = null; s.listo(); }
  }

  // ======== paso 4 y 5: sellos, tolva, aceitera, válvula y tablero (tolva, aceitera y sello de bronce son de Meshy) ========
  /** Sello de oficina de goma: base rectangular, cuello y mango redondo. */
  function crearSello(base, mango, k = 1) {
    const g = new THREE.Group(), p = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y * k; o.castShadow = true; g.add(o); return o; };
    p(new RoundedBoxGeometry(.12 * k, .035 * k, .08 * k, 2, .008 * k), base, .018); p(new THREE.CylinderGeometry(.012 * k, .018 * k, .07 * k, 12), mango, .07);
    p(new THREE.SphereGeometry(.03 * k, 16, 12), mango, .12); scene.add(g); return g;
  }
  const goma = mat('#6e1f17', { roughness: .7 }), madera2 = mat('#3a2416', { roughness: .6 });
  const selloGoma = crearSello(goma, madera2); selloGoma.position.set(4.3, 6.115, -.5);
  /** Copia del sello de bronce (la polilla de Meshy), apoyada en su base. */
  const bronce = () => { const o = selloMeshy.clone(); scene.add(o); return o; };
  const selloBronce = bronce(); selloBronce.position.set(5.12, 6.06, -.52);
  const telaraña = new THREE.Mesh(new THREE.CircleGeometry(.07, 8), new THREE.MeshBasicMaterial({ color: '#d8d2c0', transparent: true, opacity: .25, side: THREE.DoubleSide, depthWrite: false }));
  telaraña.position.set(0, .55, .2); telaraña.scale.setScalar(1 / selloBronce.scale.x); selloBronce.add(telaraña);
  // boca de la tolva en la pared de atrás de la ventanilla
  { const o = tolva.clone(), k = .44 / .95; o.scale.multiplyScalar(k); o.position.set(5.3, 6.36, F + .04 + tolva.userData.medidas.z * k / 2); scene.add(o); }
  // salida de la tolva en el taller (Meshy): escotilla en la pared, con un conducto que baja del techo y una manivela que gira
  const TOLVA = { x: 1, y: 1.15, z: -3.9 + tolva.userData.medidas.z / 2 }, manivela = tolva.getObjectByName('manivela');
  tolva.position.set(TOLVA.x, TOLVA.y, TOLVA.z); scene.add(tolva); box(.5, 2.5, .2, chapa('#3a4744', .5, 2.5), TOLVA.x, 3.32, -3.8); box(.58, .06, .26, G.bronce, TOLVA.x, 2.9, -3.8);
  const sacudir = (k, a) => { tolva.position.x = TOLVA.x + Math.sin(k * 55) * a * (1 - k); };
  // aceitera en el banco
  aceitera.position.set(4.25, .93, -3.18); aceitera.rotation.y = -.5; scene.add(aceitera);
  // válvula de escape sobre un caño que sale de la caldera; el brazo salta solo hasta que algo lo sujeta
  const VALV = { x: -1.95, y: 2.35, z: -2.05 };
  cano(.06, 1.1, G.hierro, VALV.x, VALV.y - .55, VALV.z); cano(.06, .5, G.hierro, VALV.x - .25, 1.8, VALV.z, 'x'); pon(new THREE.SphereGeometry(.11, 18, 12), G.bronce, VALV.x, VALV.y, VALV.z);
  const brazo = new THREE.Group(); brazo.position.set(VALV.x, VALV.y + .1, VALV.z); scene.add(brazo);
  box(.55, .035, .04, G.hierro, .26, 0, 0, brazo); pon(new THREE.SphereGeometry(.035, 12, 8), G.bronce, 0, 0, 0, brazo);
  const selloValvula = bronce(); selloValvula.visible = false; brazo.add(selloValvula); selloValvula.position.set(.44, .018, 0);
  // tablero al costado de la caldera: palanca del aire y botón grande para que cante
  const tablero = { x: -5.75, z: -1.25 }; box(.84, 1.2, .12, chapa('#2d3b35', .84, 1.2), tablero.x, 1, tablero.z); box(.5, .5, .1, G.hierro, tablero.x, .2, tablero.z);
  const rotulo = (t, x, w) => lamina(w, .13, cartel(w, .13, { fondo: '#1d2a2a', tinta: '#e6cf94' }, (c, a, h) => letra(c, t, a / 2, h * .55, h * .72, { max: a * .9 })), x, 1.49, tablero.z + .065);
  const ARRIBA = .2, ABAJO = 1.5, palanca = new THREE.Group(); palanca.position.set(-5.97, .95, tablero.z + .09); palanca.rotation.x = ARRIBA; scene.add(palanca); rotulo(tr('AIRE', 'AIR'), -5.97, .3);
  box(.12, .16, .06, G.hierro, -5.97, .95, tablero.z + .08); pon(new THREE.CylinderGeometry(.018, .018, .34, 10), G.bronce, 0, .19, 0, palanca); pon(new THREE.SphereGeometry(.055, 16, 12), mat('#8a2a1a', { roughness: .45 }), 0, .38, 0, palanca);
  rotulo(tr('CANTAR', 'SING'), -5.58, .4); cano(.17, .05, G.bronce, -5.58, 1.1, tablero.z + .08, 'z'); const botonCantar = cano(.13, .09, mat('#c2301c', { roughness: .35, emissive: '#7a1408', emissiveIntensity: .5 }), -5.58, 1.1, tablero.z + .13, 'z');
  // vapor: bocanadas blancas que suben y se abren
  const nube = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#ffffffcc'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const bocanadas = [];
  function soplar(x, y, z, { n = 1, fuerza = 1, tam = .25, vx = 0, mapa = nube } = {}) { // `vx`: cuánto lo arrastra a lo largo del pasillo
    for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mapa, transparent: true, depthWrite: false, opacity: .5, rotation: mapa === nube ? 0 : Math.random() * 6.28 })); s.position.set(x + (Math.random() - .5) * .2, y, z + (Math.random() - .5) * .2); s.userData = { v: (.8 + Math.random() * .6) * fuerza, t: 0, vida: 1.2 + Math.random() * .6, tam, vx }; scene.add(s); bocanadas.push(s); }
  }
  let chorro = 0, escape = 0, fuerzaEscape = 0, aireBajo = false, pulsado = 0, temblor = 0, tiempoTemblor = 0, rejillaVapor = 0, rafaga = 0;
  const selloPiso = bronce(); selloPiso.visible = false;
  const animaciones = [], animar = (seg, f) => new Promise(listo => animaciones.push({ t: 0, seg, f, listo }));
  /** Lleva un objeto de `a` a `b` en `seg` segundos, en arco de `alto` metros, girando `giro`. */
  const mover = (o, a, b, seg, alto = 0, giro = 0) => animar(seg, k => { o.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * alto * (alto > 0 ? .3 : 0), a[2] + (b[2] - a[2]) * k); o.rotation.z = giro * k + (alto ? k * 4 : 0); });

  // ======== paso 7 y 8: el sello al rojo, el balde, la puerta batiente y la escalera ========
  /** Le da a una copia del sello materiales propios, para que pueda ponerse al rojo sin encender las otras. */
  const brasa = o => { o.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); n.material.emissive = new THREE.Color('#ff3c0c'); n.material.emissiveIntensity = 0; } }); return o; };
  const encender = (o, k) => o.traverse(n => { if (n.isMesh) n.material.emissiveIntensity = k; });
  brasa(selloValvula); let rojoValvula = 0, valvulaFirme = false, rojoPuerta = 0, llamarada = 0; const fogonazo = foco('#ff7a2a', 0, 3, VALV.x + .4, VALV.y + .1, VALV.z + .3);
  // balde con agua de la gotera, al lado del banco
  { const x = 6.9, z = -3.3; dejar(balde, x, 0, z, .4);
    sinSombra(pon(new THREE.CircleGeometry(.168, 22), mat('#20323c', { roughness: .05, metalness: .3 }), x, .29, z)).rotation.x = -Math.PI / 2; }
  dejar(herramientas, 3.55, 0, -3.3, .35); // al otro lado del banco
  // la espera de la ventanilla (a la izquierda de la pilastra, sin tocarla) y el carro del correo, contra la pared del pasillo
  dejar(sala, .45, 5, -1.28); dejar(carro, -1.78, 5, -1.22, .06); for (let i = 0; i < 11; i++) box(.3, .022, .22, G.papel, -1.95 + (i > 6) * .36, 5.66 + (i > 6 ? i - 7 : i) * .023, -1.22).rotation.y = (i * 1.7) % .5 - .25; // la correspondencia
  SALAS.pasillo.cajas.push([-.14, 1.04, -1.6, -1.02], [-2.36, -1.2, -1.6, -.9]);
  // marco del lado del taller
  { const x = (VANO.x0 + VANO.x1) / 2; for (const s of [-1, 1]) box(.1, VANO.alto + .1, .14, G.marco, x + s * (VANO.x1 - VANO.x0 + .1) / 2, (VANO.alto + .1) / 2, -3.86); box(VANO.x1 - VANO.x0 + .3, .12, .14, G.marco, x, VANO.alto + .06, -3.86); }
  // del lado de la escalera: topes detrás de la hoja, que cierran la luz de los costados y de arriba, y su propio marco
  { const x = (VANO.x0 + VANO.x1) / 2, w = VANO.x1 - VANO.x0; for (const s of [-1, 1]) { box(.06, VANO.alto, .07, G.marco, x + s * (w / 2 - .03), VANO.alto / 2, -4.075); box(.1, VANO.alto + .1, .05, G.marco, x + s * (w + .1) / 2, (VANO.alto + .1) / 2, -4.13); }
    box(w, .08, .07, G.marco, x, VANO.alto - .04, -4.075); box(w + .3, .12, .05, G.marco, x, VANO.alto + .06, -4.13); }
  // la hoja, con la bisagra a la izquierda
  const puerta = new THREE.Group(), ancho = VANO.x1 - VANO.x0 - .04; puerta.position.set(VANO.x0 + .02, 0, -4.01); scene.add(puerta);
  const puertaArriba = new THREE.Group(); scene.add(puertaArriba); // la de arriba de la escalera, que da al pasillo: se arma con el hueco
  // la hoja tiene el ojo de buey roto: el hueco atraviesa la chapa y en el borde de abajo queda un gancho
  const OJO = { y: 1.62, r: .12 };
  { const f = new THREE.Shape([[0, 0], [ancho, 0], [ancho, VANO.alto - .04], [0, VANO.alto - .04]].map(p => new THREE.Vector2(...p))); f.holes.push(new THREE.Path().absarc(ancho / 2, OJO.y, OJO.r, 0, Math.PI * 2, true));
    const g = new THREE.ExtrudeGeometry(f, { depth: .05, bevelEnabled: false, curveSegments: 24 }); g.translate(0, 0, -.025); const uv = g.attributes.uv, p = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / ancho, p.getY(i) / VANO.alto); pon(g, chapa('#4a3a2c', ancho, VANO.alto), 0, 0, 0, puerta); } // la textura, una sola vez sobre la hoja
  for (const z of [-.03, .03]) { const o = pon(new THREE.TorusGeometry(OJO.r + .01, .02, 8, 24), G.bronce, ancho / 2, OJO.y, z, puerta); o.castShadow = false; }
  { const vidrio = mat('#9fc3d6', { emissive: '#6f9fc4', emissiveIntensity: .35, roughness: .2, transparent: true, opacity: .7, side: THREE.DoubleSide }); // astillas que quedaron en el marco
    for (const [a, l] of [[.4, .06], [1.3, .09], [2.2, .05], [3.6, .07], [4.5, .045], [5.5, .08]]) { const t = new THREE.BufferGeometry().setFromPoints([[-.025, 0], [.025, 0], [(Math.random() - .5) * .03, -l]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
      t.computeVertexNormals(); const o = sinSombra(pon(t, vidrio, ancho / 2 + Math.cos(a) * OJO.r, OJO.y + Math.sin(a) * OJO.r, 0, puerta)); o.rotation.z = a - Math.PI / 2; } }
  // por el hueco no se ve el otro lado: un disco oscuro para cada cara, detrás de las astillas
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.CircleGeometry(OJO.r, 28), new THREE.MeshBasicMaterial({ color: '#06080b' })); o.position.set(ancho / 2, OJO.y, -s * .024); if (s < 0) o.rotation.y = Math.PI; puerta.add(o); }
  herrajes(ancho, VANO.alto - .04, CHAPA_PARDA, puerta, 0, 0, .025, 0); herrajes(ancho, VANO.alto - .04, CHAPA_PARDA, puerta, ancho, 0, -.025, Math.PI, { bisagra: ancho }); // una cara para cada lado
  box(.1, .3, .012, G.bronce, ancho - .13, 1.22, .031, puerta); sinSombra(box(.1, .3, .012, G.bronce, ancho - .13, 1.22, -.031, puerta)); // placas de empujar
  lamina(.42, .1, cartel(.42, .1, { fondo: '#e2d3a5', tinta: '#8a2318' }, (g, w, h) => letra(g, tr('SOLO PERSONAL VIVO', 'LIVING STAFF ONLY'), w / 2, h * .55, h * .5, { max: w * .9 })), VANO.x0 + .02 + ancho / 2, 1.9, -4.041).rotation.y = Math.PI;
  { box(.022, .06, .022, G.bronce, ancho / 2, OJO.y - OJO.r + .025, 0, puerta); const g = pon(new THREE.TorusGeometry(.038, .011, 8, 16, Math.PI * 1.25), G.bronce, ancho / 2, OJO.y - OJO.r + .065, .022, puerta); g.rotation.set(0, Math.PI / 2, -Math.PI * .1); } // gancho en el borde del ojo de buey, a la vista desde el taller
  // el gancho sigue del otro lado: baja del borde del ojo de buey, sale de la puerta y termina en una horquilla donde se apoya el cuello del sello
  const GANCHO = { y: 1.3, z: -.126, r: .016 };
  { const x = ancho / 2, y0 = OJO.y - OJO.r + .012, bajo = GANCHO.y - GANCHO.r; const P = [[0, y0, .01], [0, y0 + .012, -.03], [0, y0 - .02, -.05], [0, bajo + .05, -.05], [0, bajo, -.062], [0, bajo - .004, GANCHO.z]].map(p => new THREE.Vector3(x + p[0], p[1], p[2]));
    sinSombra(pon(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, false, 'catmullrom', .3), 40, .009, 8), G.bronce, 0, 0, 0, puerta));
    const u = sinSombra(pon(new THREE.TorusGeometry(GANCHO.r, .009, 8, 20, Math.PI), G.bronce, x, GANCHO.y, GANCHO.z, puerta)); u.rotation.z = Math.PI; for (const s of [-1, 1]) sinSombra(pon(new THREE.SphereGeometry(.013, 10, 8), G.bronce, x + s * GANCHO.r, GANCHO.y, GANCHO.z, puerta)); }
  const selloPuerta = brasa(bronce()); puerta.add(selloPuerta); selloPuerta.position.set(ancho / 2, 1.3, -.2); selloPuerta.rotation.x = Math.PI / 2; selloPuerta.visible = false; // con la cara hacia la escalera
  // hueco de la escalera: escalones que suben hacia +x pegados a la pared, y una lamparita
  { const z0 = -4.11, z1 = -6.9, xa = .9, xb = 6.65, cx = (xa + xb) / 2, cz = (z0 + z1) / 2, revoque = mat('#3a3a34', { roughness: .95 });
    box(xb - xa, .3, z0 - z1, mat('#2e2a26'), cx, -.155, cz); lamina(xb - xa, z0 - z1, pisoTaller(xb - xa, z0 - z1), cx, .001, cz, 'piso'); box(xb - xa + .4, .2, z0 - z1 + .2, G.corte, cx, 4.75, cz);
    box(xb - xa + .4, 4.7, .2, G.corte, cx, 2.35, z1 - .1); for (const x of [xa - .1, xb + .1]) box(.2, 4.7, z0 - z1, G.corte, x, 2.35, cz);
    lamina(xb - xa, 4.7, paredTaller(xb - xa, 4.7), cx, 2.35, z1 + .005); lamina(z0 - z1, 4.7, paredTaller(z0 - z1, 4.7), xa + .005, 2.35, cz, 'izq'); lamina(z0 - z1, 4.7, paredTaller(z0 - z1, 4.7), xb - .005, 2.35, cz, 'der');
    muroConVano(-4.115, xa, xb, Math.PI); lamina(xb - xa, z0 - z1, revoque, cx, 4.64, cz).rotation.set(Math.PI / 2, 0, 0);
    const n = 13, sube = .18, pisada = .2, x0 = 3.95, contra = chapa('#2f463b', 1, .18), huella = madera('#5a3a24', 1, .23), canto = mat('#b98a34', { roughness: .55, metalness: .4 }), zanca = madera('#33201a', 3.3, .3);
    for (let i = 0; i < n; i++) { const x = x0 + i * pisada + pisada / 2, y = (i + 1) * sube; box(pisada, y - .03, 1, contra, x, (y - .03) / 2, -4.7); box(pisada + .03, .03, 1.09, huella, x - .015, y - .015, -4.665); sinSombra(box(.022, .034, 1.02, canto, x - pisada / 2 - .022, y - .016, -4.7)); } // contrahuella de chapa, huella de madera y canto de bronce gastado
    const largo = Math.hypot(n * pisada, n * sube), a = Math.atan2(n * sube, n * pisada), xm = x0 + n * pisada / 2, ym = n * sube / 2;
    const inclinar = (o, z) => { o.position.set(xm, o.position.y, z); o.rotation.z = a; return o; }; inclinar(box(largo + .1, .3, .05, zanca, xm, ym - .02, 0), -5.225); inclinar(box(largo + .1, .035, .07, G.marco, xm, ym + .17, 0), -5.225); // zanca, con su moldura
    const pasamanos = cano(.032, largo + .2, G.marco, xm, ym + .95, -5.225); pasamanos.rotation.z = -(Math.PI / 2 - a); const guia = sinSombra(cano(.012, largo, G.hierro, xm, ym + .42, -5.225)); guia.rotation.z = pasamanos.rotation.z;
    for (let i = 0; i < n; i++) sinSombra(cano(.011, .8, G.hierro, x0 + i * pisada + .1, (i + .5) * sube + .55, -5.225)); // un barrote por escalón
    box(.1, 1.12, .1, G.marco, x0 - .08, .56, -5.225); box(.14, .05, .14, G.marco, x0 - .08, 1.13, -5.225); pon(new THREE.SphereGeometry(.06, 18, 12), G.bronce, x0 - .08, 1.21, -5.225); // poste de arranque
    // lo que cuelga de la pared: caños con abrazaderas, un cartel y un matafuegos
    for (const [y, r, m] of [[3.32, .06, G.cobre], [3.5, .035, G.hierro]]) { sinSombra(cano(r, xb - xa, m, cx, y, -4.21, 'x')); for (let x = xa + .5; x < xb; x += 1.3) sinSombra(cano(r * 1.35, .07, G.bronce, x, y, -4.21, 'x')); }
    lamina(.86, .46, cartel(.86, .46, { fondo: '#e2d3a5', tinta: '#8a2318' }, (g, w, h) => { letra(g, tr('EN CASO DE EMERGENCIA', 'IN CASE OF EMERGENCY'), w / 2, h * .32, h * .17, { max: w * .86 }); letra(g, tr('espere su turno', 'wait for your number'), w / 2, h * .66, h * .2, { peso: 'italic', max: w * .8 }); }), 4.45, 2.12, -4.125).rotation.y = Math.PI;
    { const x = 2.2, z = -4.24, rojo = mat('#9b2418', { roughness: .4, metalness: .3 }); pon(new THREE.CylinderGeometry(.075, .08, .42, 20), rojo, x, .95, z); pon(new THREE.SphereGeometry(.075, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), rojo, x, 1.16, z); cano(.022, .07, G.bronce, x, 1.26, z); box(.11, .02, .03, G.hierro, x - .03, 1.3, z); box(.2, .03, .1, G.hierro, x, 1.05, -4.18); lamina(.09, .12, mat('#e2d3a5'), x, .97, z - .081).rotation.y = Math.PI; }
    // arriba, en la pared del fondo, la otra cara de la puerta verde de emergencia del pasillo: por ahí entra Manny. Abre hacia la escalera.
    const VA = { z: -4.72, ancho: .84, alto: 2.08, y: n * sube }; lamina(VA.ancho, VA.alto, G.negro, xb - .008, VA.y + VA.alto / 2, VA.z, 'der'); // lo oscuro del otro lado
    for (const s of [-1, 1]) box(.1, VA.alto + .08, .1, G.marco, xb - .05, VA.y + (VA.alto + .08) / 2, VA.z + s * (VA.ancho / 2 + .05)); box(.1, .1, VA.ancho + .2, G.marco, xb - .05, VA.y + VA.alto + .05, VA.z);
    puertaArriba.position.set(xb - .035, VA.y, VA.z + VA.ancho / 2); box(.04, VA.alto - .02, VA.ancho - .02, chapa('#3d5248', VA.ancho, VA.alto), 0, VA.alto / 2, -VA.ancho / 2, puertaArriba); herrajes(VA.ancho - .02, VA.alto - .02, CHAPA_VERDE, puertaArriba, -.02, .01, -VA.ancho + .01, -Math.PI / 2, { medio: 1.02, bisagra: VA.ancho - .02 });
    box(.03, .04, .16, G.bronce, -.035, 1.02, -VA.ancho + .12, puertaArriba); box(.03, .3, .03, G.bronce, -.035, 1.02, -VA.ancho + .2, puertaArriba); // manija y placa
    lamina(1.1, .2, cartel(1.1, .2, { fondo: '#1c3a26', tinta: '#e6e0b0' }, (g, w, h) => letra(g, tr('MANTENIMIENTO', 'MAINTENANCE'), w / 2, h * .55, h * .55, { max: w * .9 })), (VANO.x0 + VANO.x1) / 2, VANO.alto + .32, -4.125).rotation.y = Math.PI;
    { const o = colgante.clone(); o.position.set(2.2, 3.35, -5.6); scene.add(o); const y = 3.35 + colgante.userData.medidas.y; sinSombra(cano(.012, 4.64 - y, G.hierro, 2.2, (4.64 + y) / 2, -5.6)); } foco('#ffc27e', 12, 8, 2.2, 3.3, -5.6); foco('#8fe0a0', 2, 4, 5.5, 3.6, -6.2); }

  // conducto que baja de la rejilla
  box(.9, 1.5, .7, chapa('#59605e', .9, 1.5), DUCTO.x, 3.95, DUCTO.z); box(1, .07, .8, G.hierro, DUCTO.x, 3.22, DUCTO.z); box(.98, .05, .78, G.hierro, DUCTO.x, 3.95, DUCTO.z); box(.8, .01, .6, G.negro, DUCTO.x, 3.18, DUCTO.z);

  // caño y fuga
  cano(.1, 2, G.cobre, -1.35, 1.3, -2, 'x'); cano(.1, 2, G.cobre, -.4, 1.3, -2.95, 'z'); pon(new THREE.SphereGeometry(.13, 16, 12), G.cobre, -.4, 1.3, -2); for (const x of [-1.75, -.62]) cano(.14, .07, G.bronce, x, 1.3, -2, 'x');
  const aceite = mat('#0b0907', { roughness: .08, metalness: .2 }), perdida = pon(new THREE.SphereGeometry(.1, 18, 12), aceite, -.95, 1.255, -1.985); perdida.scale.set(.55, .5, .45); // mancha brillosa en el caño
  const goteo = crearGoteo(scene, aceite, { x: -.95, y: 1.21, z: -1.985 }), gota = goteo.grupo, charco = new THREE.Group(); scene.add(charco);
  for (const [x, z, r] of [[-.95, -2, .42], [-.65, -1.85, .24], [-1.2, -1.75, .2], [-.85, -1.65, .16]]) sinSombra(pon(new THREE.CylinderGeometry(r, r, .006, 28), aceite, x, .006, z, charco));
  const parche = cano(.125, .4, G.papel, -.95, 1.3, -2, 'x'); parche.visible = false;
  // papeles sueltos: el que cae por el conducto y el que se ve en la mano
  const texturas = Object.fromEntries(['formulario', 'duplicado', 'duplicado_firmado', 'duplicado_sellado'].map(id => { const t = new THREE.CanvasTexture(dibujo(id)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return [id, t]; }));
  const hojaG = new THREE.PlaneGeometry(.3, .4, 6, 8).rotateX(-Math.PI / 2); { const p = hojaG.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .012 + p.getX(i) ** 2 * .7 + Math.sin(p.getZ(i) * 9) * .008); hojaG.computeVertexNormals(); }
  const suelto = () => { const o = pon(hojaG, mat('#fff', { side: THREE.DoubleSide, emissive: '#fff', emissiveIntensity: .3 }), 0, 0, 0); o.material.alphaTest = .5; o.rotation.order = 'YXZ'; o.visible = false; o.poner = id => { o.material.map = o.material.emissiveMap = texturas[id]; }; o.poner('formulario'); return o; };
  const papel = suelto(), enMano = suelto(); enMano.scale.setScalar(.8);

  // ======== luces: cálidas en lámparas y rejilla, frías del lado de la entrada ========
  // pasillo: plafones cálidos, luz de persiana sobre la pared y frío junto a la entrada
  for (const x of [-3.6, 1.9]) { [[.3, 7.94], [.24, 7.88], [.17, 7.82]].forEach(([r, y]) => pon(new THREE.CylinderGeometry(r, r * .9, .06, 32), G.bronce, x, y, .4).castShadow = false); sinSombra(pon(new THREE.SphereGeometry(.12, 20, 12), G.luz, x, 7.77, .4)); }
  const arriba = [foco('#ffbe78', 9, 8, -3.6, 7.5, .5, true), foco('#ffb468', 9, 8, 1.9, 7.5, .5, true)]; foco('#78a9e0', 4, 4, -6.3, 6.7, .3);
  const gobo = document.createElement('canvas'); gobo.width = gobo.height = 256; const gx = gobo.getContext('2d'); gx.fillStyle = '#000'; gx.fillRect(0, 0, 256, 256); gx.fillStyle = '#fff'; for (let y = 34; y < 222; y += 19) gx.fillRect(44, y, 168, 10);
  const persiana = new THREE.SpotLight('#ffd9a0', 70, 11, .36, .3, 1.5); persiana.position.set(1.6, 7.5, 4.2); persiana.target.position.set(-.9, 6.5, F); persiana.map = new THREE.CanvasTexture(gobo); persiana.castShadow = true; persiana.shadow.mapSize.set(1024, 1024); persiana.shadow.normalBias = .03; scene.add(persiana, persiana.target);
  foco('#ffc27a', 2.6, 2.2, 4.75, 7.35, -.95); // dentro de la ventanilla
  // apliques (Meshy): la textura hace de mapa de luz, así se enciende el vidrio y el bronce casi no
  lampara.traverse(o => { if (o.isMesh) { o.castShadow = false; Object.assign(o.material, { emissive: new THREE.Color('#ffb05a'), emissiveMap: o.material.map, emissiveIntensity: 1.6 }); } });
  for (const x of [-4.85, 3.5]) { const o = lampara.clone(); o.position.set(x, 6.5, F + .13 + lampara.userData.medidas.z / 2); scene.add(o); foco('#ffab55', 2.6, 4, x, 6.85, -.95); }
  // lámparas de techo del taller (Meshy), colgadas de las vigas con un cable
  colgante.traverse(o => { if (o.isMesh) { o.castShadow = false; Object.assign(o.material, { emissive: new THREE.Color('#ffb05a'), emissiveMap: o.material.map, emissiveIntensity: .5 }); } });
  for (const x of [1, 5]) { const o = colgante.clone(); o.position.set(x, 2.7, -.4); scene.add(o); const y = 2.7 + colgante.userData.medidas.y; sinSombra(cano(.012, 4.4 - y, G.hierro, x, (4.4 + y) / 2, -.4)); } // a la altura justa para que las muestren las cámaras
  const abajo = [foco('#ffc27e', 20, 10, 4.8, 3.5, -.4, true), foco('#ffc27e', 13, 9, 1, 3.5, .2, true)]; foco('#5f8fd0', 9, 8, -6.6, 3.6, 2.4);
  const tibia = foco('#ff7a30', 2, 2.6, DUCTO.x, 5.35, DUCTO.z), fuego = foco('#ff7a35', 13, 7, -3.6, 1.35, -.2);

  return {
    papel, enMano, tintero: PLUMA.tintero,
    /** La pluma, con la punta en `punta` y el cañón hacia `mano` (se alarga si no llega); sin `punta`, vuelve al tintero. */
    sostenerPluma(punta, mano) {
      if (!punta) return plumaEnTintero();
      const d = mano.clone().sub(punta), l = d.length(); pluma.position.copy(punta); pluma.quaternion.setFromUnitVectors(EJE_Y, d.divideScalar(l || 1)); pluma.scale.setScalar(Math.max(1, (l + .04) / PLUMA.largo));
    },
    tapar() { parche.visible = true; gota.visible = charco.visible = perdida.visible = false; },
    /** Baja la palanca: tiembla, saltan las tostadas y se cumple cuando caen. `vez` (0 a 2) cambia el salto; la tercera, las dos se van al piso. */
    tostar(vez) {
      salto?.listo(); for (const o of tostadas) o.visible = false;
      const vuelos = [[vuelo(1.6, boca - .07), vuelo(1.75, boca - .07)], [vuelo(2.6, boca - .07), vuelo(2.9, boca - .07, 0, 0, Math.PI * 2)], [vuelo(2.8, .015, -.45, 1.45, Math.PI * 2.5), vuelo(3.4, .015, -.9, .85, Math.PI * 3.5)]][vez];
      return new Promise(listo => { salto = { t: 0, vuelos, listo }; });
    },
    /** La tostadora se cae del cajón hacia adelante y queda tirada en el piso, volcada. */
    async tirarTostadora() {
      const m = tostadora.userData.medidas, piso = m.x / 2, z0 = -.8, z1 = -.12; tostadora.rotation.order = 'XYZ';
      await animar(.35, k => { tostadora.position.set(7.1, .9, z0 + .3 * k); });
      await animar(.45, k => { tostadora.position.set(7.1, .9 + (piso - .9) * k * k, z0 + .3 + (z1 - z0 - .3) * k); tostadora.rotation.x = Math.PI / 2 * k; });
      SALAS.taller.cajas.push([6.75, 7.5, -.2, .45]);
      await animar(.3, k => { tostadora.position.y = piso + Math.sin(k * Math.PI) * .07; tostadora.rotation.x = Math.PI / 2 + Math.sin(k * Math.PI) * .12; });
    },
    get temblando() { return !!salto && salto.t < TIEMBLA; },
    /** El ventanillero tira el sello de bronce por la tolva: vuela del mostrador a la boca de la pared. */
    tirarSello: () => mover(selloBronce, [5.12, 6.06, -.52], [5.3, 6.62, F + .2], .7, 1.1).then(() => { selloBronce.visible = false; }),
    /** Prueba la manivela trabada: apenas se mueve. */
    trabarTolva: () => animar(.5, k => { manivela.rotation.x = Math.sin(k * Math.PI * 3) * .12 * (1 - k); sacudir(k, .008); }),
    /** Abajo: la manivela da dos vueltas y el sello sale por la escotilla y cae al piso. */
    async abrirTolva() {
      await animar(1.2, k => { manivela.rotation.x = -k * k * (3 - 2 * k) * Math.PI * 4; sacudir(k, .012); }); manivela.rotation.x = 0;
      selloPiso.visible = true; await mover(selloPiso, [TOLVA.x, TOLVA.y + .6, TOLVA.z + .1], [TOLVA.x, .05, -2.8], .6, .9); selloPiso.rotation.z = Math.PI / 2;
    },
    /** El sello que cayó de la tolva, para levantarlo. */
    levantarSello() { selloPiso.visible = false; },
    tomarAceitera() { aceitera.visible = false; },
    /** El sello sujeta el brazo de la válvula. */
    sujetarValvula() { selloValvula.visible = true; brazo.rotation.z = 0; },
    /** Baja o sube la palanca del aire. */
    palancaAire(baja) { aireBajo = baja; },
    pulsarCantar() { pulsado = .35; },
    /** El aire se va por la válvula durante `seg` segundos; `fuerza` 0 a 1. */
    escapar(seg, fuerza) { escape = seg; fuerzaEscape = fuerza; },
    /** Lo que hace la caldera al probar una combinación: `tiembla` 0 a 1 y vapor si `canta`. */
    caldera(tiembla, canta = false) { chorro = canta ? 3.5 : 0; temblor = tiembla; tiempoTemblor = 1.6; if (tiembla > .6) soplar(-3.5, 3.4, -2.4, { n: 6, tam: .5 }); },
    /** Vapor seco subiendo por la rejilla del pasillo. */
    vaporRejilla(seg = 3) { rejillaVapor = seg; },
    // ---- paso 6 ----
    /** El vapor barre el humo del escritorio: aparece la secretaria. */
    get humoCerrado() { return despeje === 0; },
    /** Entra la ráfaga de vapor por la derecha y, al llegar al escritorio, arrastra el humo. */
    despejarHumo() { rafaga = 2.4; return animar(.55, () => {}).then(() => animar(2.8, k => { despeje = k; })); },
    /** El cigarrillo de la secretaria: la base en `base`, la brasa hacia `dir`; `aspira` de 0 a 1 la enciende. */
    sostenerCigarrillo(base, dir, aspira) { cigarrillo.position.copy(base); cigarrillo.quaternion.setFromUnitVectors(EJE_Y, dir); ascua.emissiveIntensity = 1 + aspira * 2.2; },
    /** Suelta el humo por el pico, hacia `dir`. */
    exhalar(p, dir) { pitada.forEach((s, i) => { const d = s.userData; d.p.copy(p); d.u = -i * .035; d.v.copy(dir).multiplyScalar(.5 + Math.random() * .25).add(new THREE.Vector3((Math.random() - .5) * .12, (Math.random() - .3) * .12, (Math.random() - .5) * .12)); }); },
    // ---- paso 7 ----
    /** Con la caldera cantando, el sello que sujeta la válvula se pone al rojo. */
    calentarSello() { rojoValvula = 1.6; },
    /** Glottis saca el sello con el trapo mojado: la válvula ya no salta. */
    sacarSelloValvula() { rojoPuerta = rojoValvula; selloValvula.visible = false; valvulaFirme = true; soplar(VALV.x + .4, VALV.y + .1, VALV.z, { n: 6, fuerza: 1.4, tam: .2 }); },
    /** Abre la puerta, cuelga el sello del gancho de afuera y la deja cerrar sola. */
    /** Lo cuelga del gancho del ojo de buey: se balancea, se resbala por el hueco y queda colgando del otro lado, con la cara hacia la escalera. */
    async colgarSello() {
      const y = OJO.y - OJO.r + .02; selloPuerta.visible = true; selloPuerta.position.set(ancho / 2, y, .16); selloPuerta.rotation.set(-Math.PI / 2, 0, 0);
      await animar(.6, k => { selloPuerta.rotation.z = Math.sin(k * Math.PI * 3) * .3 * (1 - k); });
      await animar(.45, k => { const q = k * k; selloPuerta.position.set(ancho / 2, y + .02 - q * (y - 1.3 + .02), .16 - q * .36); selloPuerta.rotation.set(-Math.PI / 2 + q * Math.PI, 0, 0); });
      selloPuerta.position.set(ancho / 2, 1.3, -.2); selloPuerta.rotation.set(Math.PI / 2, 0, 0);
    },
    /** El trapo seco toca el sello al rojo y se prende: fogonazo y humo negro. */
    quemarTrapo() { llamarada = 1; soplar(VALV.x + .44, VALV.y + .1, VALV.z + .1, { n: 6, fuerza: 1.2, tam: .25 }); },
    // ---- paso 8 ----
    /** La puerta de arriba de la escalera queda abierta, como recién empujada por Manny. */
    abrirArriba() { puertaArriba.rotation.y = 1.2; },
    /** Se cierra sola, despacio, y se cumple cuando golpea el marco. */
    cerrarArriba: () => { const a = puertaArriba.rotation.y; return animar(1.3, k => { puertaArriba.rotation.y = a * (1 - k * k); }); },
    /** El sello colgado chisporrotea cuando le apoyan el papel: todavía está tibio. */
    chispaSello() { rojoPuerta = Math.max(rojoPuerta, .5); soplar(VANO.x0 + .02 + ancho / 2, 1.3, -4.3, { n: 3, fuerza: .4, tam: .12 }); },
    /** Qué gotas tocaron el piso en este cuadro, para que suenen. */
    gotas: { agua: false, aceite: false },

    actualizar(t, camara) {
      const dt = Math.min(.1, t - (this.antes ?? t)); this.antes = t; if (salto) tostar(t, dt);
      for (const a of [...animaciones]) { a.t = Math.min(1, a.t + dt / a.seg); a.f(a.t); if (a.t === 1) { animaciones.splice(animaciones.indexOf(a), 1); a.listo(); } }
      // la válvula salta sola mientras nada la sujete, con un soplido de vapor
      if (!selloValvula.visible && !valvulaFirme) { const v = (t % 2.3) < .25 || escape > 0; brazo.rotation.z = v ? .35 + Math.sin(t * 60) * .05 : brazo.rotation.z * .9; if (v && Math.random() < .3) soplar(VALV.x + .2, VALV.y + .15, VALV.z, { fuerza: .7, tam: .15 }); }
      palanca.rotation.x += ((aireBajo ? ABAJO : ARRIBA) - palanca.rotation.x) * Math.min(1, dt * 12); pulsado -= dt; botonCantar.position.z = tablero.z + (pulsado > 0 ? .1 : .13);
      if (escape > 0) { escape -= dt; if (Math.random() < fuerzaEscape) soplar(VALV.x + .1, VALV.y + .15, VALV.z, { n: fuerzaEscape > .5 ? 2 : 1, fuerza: 2.4 * fuerzaEscape, tam: .12 + .28 * fuerzaEscape }); }
      if (tiempoTemblor > 0) { tiempoTemblor -= dt; const a = temblor * .012 * Math.min(1, tiempoTemblor); caldera.position.set(-3.5 + Math.sin(t * 70) * a, Math.abs(Math.sin(t * 53)) * a, -2.4); }
      if (chorro > 0) { chorro -= dt; if (Math.random() < .6) soplar(VALV.x + .1, VALV.y + .25, VALV.z, { fuerza: 1.6, tam: .3 }); if (Math.random() < .4) soplar(DUCTO.x, 3.3, DUCTO.z, { fuerza: 1.4, tam: .35 }); }
      // sello al rojo: late sobre la válvula y se va enfriando colgado al fresco
      if (selloValvula.visible && rojoValvula) { encender(selloValvula, rojoValvula * (.85 + Math.sin(t * 3) * .15)); if (Math.random() < .05) soplar(VALV.x + .44, VALV.y + .2, VALV.z, { fuerza: .5, tam: .1 }); }
      if (llamarada > 0) { llamarada = Math.max(0, llamarada - dt * 1.2); fogonazo.intensity = llamarada * 14 * (.8 + Math.random() * .4); }
      if (selloPuerta.visible) { rojoPuerta = Math.max(0, rojoPuerta - dt * .12); encender(selloPuerta, Math.min(.8, rojoPuerta)); }
      // humo del escritorio
      for (const o of tapado) o.visible = despeje > 0; humear(t);
      if (despeje < 1 || humo[0].visible) for (const s of humo) { const u = s.userData, k = THREE.MathUtils.smoothstep(despeje, u.demora, u.demora + .65); s.visible = k < 1; s.position.set(u.x + Math.sin(t * .3 + u.f) * .07 - k * 1.1, u.y + Math.sin(t * .23 + u.f) * .06 + k * 1.3, u.z); s.scale.setScalar(u.tam * (1 + k)); s.material.rotation = u.f + t * u.gira; s.material.opacity = 1 - k; }
      if (rejillaVapor > 0) { rejillaVapor -= dt; for (let n = dt * 120 + Math.random(); n >= 1; n--) soplar(DUCTO.x, 5.05, DUCTO.z, { fuerza: 1.8, tam: .45, vx: -1.2 - Math.random() * 2.2 }); }
      if (rafaga > 0) { rafaga -= dt; for (let n = dt * 60 + Math.random(); n >= 1; n--) soplar(-2.2 - Math.random() * .8, 5.25 + Math.random() * 1.3, -.7 + Math.random() * 1.5, { fuerza: .35, tam: .55, vx: -3 - Math.random() * 1.6, mapa: volutas[Math.floor(Math.random() * 4)] }); }
      for (const b of [...bocanadas]) { const u = b.userData; u.t += dt; b.position.y += u.v * dt; if (u.vx) b.position.x = Math.max(-6.7, b.position.x + u.vx * dt); const k = u.t / u.vida; b.scale.setScalar(u.tam * (1 + k * 2.5)); b.material.opacity = .45 * (1 - k); if (k >= 1) { scene.remove(b); b.material.dispose(); bocanadas.splice(bocanadas.indexOf(b), 1); } }
      const f = Math.sin(t * 5) * .5 + Math.sin(t * 11.3) * .3 + Math.sin(t * 17.9) * .2, g = t % 1.6, k = (g - .77) / .7, alto = camara.position.y; // parpadeo, caída de la gota, onda en el charco
      this.gotas.aceite = goteo.actualizar(t) && gota.visible; this.gotas.agua = g >= .77 && this.gAntes < .77; this.gAntes = g; fuegoCaldera.actualizar(t, f); fuego.intensity = 12 + f * 1.8;
      tibia.intensity = 2 + Math.sin(t * 1.7) * .35; pozo.emissiveIntensity = .7 + Math.sin(t * 1.7) * .15; calor.actualizar(t, camara);
      for (const l of [...arriba, persiana]) l.shadow.autoUpdate = alto > 4; for (const l of abajo) l.shadow.autoUpdate = alto < 6; // solo se recalculan las sombras de lo que se ve
      gotaAgua.position.y = 7.95 - 4.9 * g * g; gotaAgua.visible = g < .77;
      onda.visible = k > 0 && k < 1; onda.scale.setScalar(.04 + k * .3); onda.material.opacity = .5 * (1 - k);
    },
  };
}
export const choca = (sala, p, r = JUSTO) => aire(SALAS[sala], p) < r;
