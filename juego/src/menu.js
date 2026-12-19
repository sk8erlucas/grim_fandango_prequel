import * as THREE from 'three';
import { crearPueblo } from './pueblo.js';
import { PERSONAJES } from './personajes.js';
import { crearMusica } from './musica.js';

// Los capítulos sin `url` todavía no se pueden jugar.
const CAPITULOS = [
  { nombre: 'El sótano y la ventanilla', url: '/capitulo1.html' },
  { nombre: 'El nacimiento del negocio' },
  { nombre: 'El primer encargo de LeMans' },
  { nombre: 'El día antes' },
];
const PRESENTACION = { evaristo: 'Necesita hacer un trámite', tizon: 'Cuida las calderas', nilda: 'Personaje de prueba' };

const secciones = [...document.querySelectorAll('section')];
function boton(destino, titulo, nota, url) {
  const b = document.createElement('button'), n = document.createElement('small');
  b.append(titulo, n); n.textContent = nota; b.disabled = !url; if (url) b.dataset.ir = url; document.getElementById(destino).append(b);
}
CAPITULOS.forEach((c, i) => boton('capitulos', `${i + 1}. ${c.nombre}`, c.url ? 'Primer tramo jugable' : 'Próximamente', c.url));
for (const p of PERSONAJES) boton('simulador', p.nombre, PRESENTACION[p.archivo] ?? '', `/simulador.html?personaje=${p.archivo}`);
for (const s of secciones.slice(1)) { const b = document.createElement('button'); b.className = 'volver'; b.dataset.ver = 'inicio'; b.textContent = '← Volver'; s.append(b); }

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

// ---- la aldea de fondo, con un paneo lento ----
const renderer = new THREE.WebGLRenderer({ antialias: true }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, .1, 120);
renderer.shadowMap.enabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
document.body.prepend(renderer.domElement); crearPueblo(scene);
const ajustar = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); };
addEventListener('resize', ajustar); ajustar();
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
renderer.setAnimationLoop(t => { const a = quieto ? 0 : Math.sin(t / 9000); camera.position.set(a * 1.6, 3.1, 10.5); camera.lookAt(-2 + a * .5, 1.5, -1); renderer.render(scene, camera); });
