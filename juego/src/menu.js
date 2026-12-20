import * as THREE from 'three';
import { crearPueblo } from './pueblo.js';
import { EVARISTO, PERSONAJES, cargarPersonaje } from './personajes.js';
import { crearMusica } from './musica.js';

// Los capítulos sin `url` todavía no se pueden jugar.
const CAPITULOS = [
  { nombre: 'El sótano y la ventanilla', url: '/capitulo1.html' },
  { nombre: 'El nacimiento del negocio' },
  { nombre: 'El primer encargo de LeMans' },
  { nombre: 'El día antes' },
];
const PRESENTACION = { evaristo: 'Necesita hacer un trámite', tizon: 'Cuida las calderas', nilda: 'Personaje de prueba' };
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- opciones ----
const secciones = [...document.querySelectorAll('section')];
function boton(destino, titulo, { nota, ir, ver, clase = '' }) {
  const b = document.createElement('button'), t = document.createElement('b'); t.textContent = titulo; b.append(t); b.className = clase;
  if (nota) { const n = document.createElement('small'); n.textContent = nota; b.append(n); }
  if (ir) b.dataset.ir = ir; if (ver) b.dataset.ver = ver; b.disabled = !ir && !ver; document.getElementById(destino).append(b);
}
CAPITULOS.forEach((c, i) => boton('capitulos', `${i + 1}. ${c.nombre}`, { nota: c.url ? 'Primer tramo jugable' : 'Próximamente', ir: c.url }));
for (const p of PERSONAJES) boton('simulador', p.nombre, { nota: PRESENTACION[p.archivo], ir: `/simulador.html?personaje=${p.archivo}` });
for (const s of secciones.slice(1)) boton(s.id, 'Volver', { ver: 'inicio', clase: 'volver' });

const visible = () => secciones.find(s => !s.hidden), botones = () => [...visible().querySelectorAll('button:enabled')];
function ver(id) { for (const s of secciones) s.hidden = s.id !== id; botones()[0].focus(); }
addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.ver) ver(b.dataset.ver); else if (b.dataset.ir) location.href = b.dataset.ir;
});
crearMusica('/audio/musica.mp3', () => {});
addEventListener('keydown', e => {
  if (e.code === 'Escape') return ver('inicio');
  const paso = { ArrowDown: 1, ArrowUp: -1 }[e.code]; if (!paso) return;
  e.preventDefault(); const b = botones(), i = b.indexOf(document.activeElement); b[(i + paso + b.length) % b.length].focus();
});
botones()[0].focus();

// ---- adornos: calavera con huesos y papel picado ----
/** Calavera centrada en (0, 0), de unos 40 de ancho. `h` es el color de los huecos. */
const calavera = (c, h) => `<path d="M-17-5C-17-20-8-24 0-24S17-20 17-5C17 2 14 5 11 7V16Q11 19 8 19H-8Q-11 19-11 16V7C-14 5-17 2-17-5Z" fill="${c}"/>
  <g fill="${h}"><ellipse cx="-7" cy="-4" rx="5" ry="6.2"/><ellipse cx="7" cy="-4" rx="5" ry="6.2"/><path d="M0 3l3 6h-6z"/><path d="M0-21l2 4-2 4-2-4z"/><path d="M-7.6 12h1.4v7h-1.4zM-2.8 12h1.4v7h-1.4zM1.6 12H3v7H1.6zM6.2 12h1.4v7H6.2z"/></g>`;
const hueso = (x1, x2) => `<g fill="#f1e6cb">${[x1, x2].map(x => `<circle cx="${x}" cy="-4" r="5"/><circle cx="${x}" cy="4" r="5"/>`).join('')}<path d="M${x1}-3.5H${x2}V3.5H${x1}z"/></g>`;
for (const s of document.querySelectorAll('.adorno')) { s.setAttribute('viewBox', '-150 -26 300 48'); s.innerHTML = hueso(-143, -32) + hueso(32, 143) + calavera('#f1e6cb', '#14100c'); }

const COLORES = ['#c8452e', '#1f7a6d', '#e3a02c', '#7b3f7d', '#d2643a', '#2d6a96'];
function tenderPapel() {
  const W = innerWidth, n = Math.ceil(W / 112), paso = W / n, svg = document.getElementById('picado'); svg.setAttribute('viewBox', `0 0 ${W} 150`);
  const y = x => 14 + 26 * Math.sin(Math.PI * ((x / W * 3) % 1)); // el hilo cuelga en tres tramos
  let hilo = `M0 ${y(0)}`; for (let x = 8; x <= W; x += 8) hilo += `L${x} ${y(x)}`;
  const flecos = Array.from({ length: 6 }, (_, i) => `l-7 11l-7-11`).join('');
  svg.innerHTML = `<defs><mask id="calado"><path d="M-42 0H42V82${flecos}z" fill="#fff"/><g transform="translate(0 40) scale(1.05)">${calavera('#000', '#fff')}</g>
    <g fill="#000">${[-32, 32].map(x => [12, 40, 68].map(v => `<path d="M${x} ${v - 8}l5 8-5 8-5-8z"/>`).join('')).join('')}<circle cx="-16" cy="72" r="3.4"/><circle cy="72" r="3.4"/><circle cx="16" cy="72" r="3.4"/><circle cx="-14" cy="8" r="2.6"/><circle cx="14" cy="8" r="2.6"/></g></mask></defs>
    ${Array.from({ length: n }, (_, i) => { const x = (i + .5) * paso; return `<g transform="translate(${x} ${y(x) - 1})"><g class="papel" style="animation-delay:${-(i * 1.37) % 5}s"><path d="M-42 0H42V82${flecos}z" fill="${COLORES[i % COLORES.length]}" mask="url(#calado)"/></g></g>`; }).join('')}
    <path d="${hilo}" fill="none" stroke="#e9dcbc" stroke-width="1.5"/>`;
}
tenderPapel(); addEventListener('resize', tenderPapel);

// ---- imágenes generadas (docs/IMAGENES.md): si están en public/menu se usan solas ----
const imagen = async nombre => {
  for (const ext of ['webp', 'png', 'jpg']) { const i = new Image(); i.src = `/menu/${nombre}.${ext}`; try { await i.decode(); return i; } catch { /* prueba la siguiente extensión */ } }
};
imagen('titulo').then(i => { if (i) { i.alt = 'Correo de Medianoche'; document.getElementById('titulo').replaceChildren(i); } });
const escena = document.getElementById('escena'), fondo = await imagen('fondo');
if (fondo) { fondo.alt = ''; escena.append(fondo); } else aldea();

// ---- mientras no haya imagen de fondo: la aldea, con Manny y pétalos de cempasúchil ----
function aldea() {
  const renderer = new THREE.WebGLRenderer({ antialias: true }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, .1, 120);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  escena.append(renderer.domElement); crearPueblo(scene);
  const luz = new THREE.SpotLight('#ffb866', 60, 12, .5, .7, 1.6); luz.position.set(3.4, 4.2, 7.5); luz.target.position.set(1.6, .8, 4); scene.add(luz, luz.target);
  let pj; cargarPersonaje(EVARISTO, scene).then(p => { pj = p; p.obj.position.set(1.6, 0, 4); p.obj.rotation.y = -.35; });
  const N = 70, petalos = new THREE.InstancedMesh(new THREE.CircleGeometry(.045, 7), new THREE.MeshStandardMaterial({ color: '#f58a1f', emissive: '#c2500a', emissiveIntensity: .5, side: THREE.DoubleSide }), N), o = new THREE.Object3D(); scene.add(petalos);
  petalos.frustumCulled = false; const datos = Array.from({ length: N }, () => ({ x: Math.random() * 9 - 3.5, y: Math.random() * 5, z: Math.random() * 6 + 1, v: .25 + Math.random() * .3, f: Math.random() * 6.3 }));
  const ajustar = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); };
  addEventListener('resize', ajustar); ajustar();
  const reloj = new THREE.Timer();
  renderer.setAnimationLoop(() => {
    reloj.update(); const t = quieto ? 0 : reloj.getElapsed(), a = Math.sin(t / 9); if (!quieto || !pj?.listo) { pj?.actualizar(Math.min(reloj.getDelta(), .1)); if (pj) pj.listo = true; }
    camera.position.set(.2 + a * .35, 1.25, 9.6); camera.lookAt(.35 + a * .1, 1.35, 3);
    datos.forEach((d, i) => { o.position.set(d.x + Math.sin(t * .8 + d.f) * .3, (((d.y - t * d.v) % 5) + 5) % 5, d.z); o.rotation.set(t * d.v * 4 + d.f, d.f, t * d.v * 3); o.updateMatrix(); petalos.setMatrixAt(i, o.matrix); }); petalos.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  });
}
