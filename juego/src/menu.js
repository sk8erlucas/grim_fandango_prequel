import { PERSONAJES } from './personajes.js';
import { crearMusica } from './musica.js';

// Los capítulos sin `url` todavía no se pueden jugar.
const CAPITULOS = [
  { nombre: 'El sótano y la ventanilla', url: '/capitulo1.html' },
  { nombre: 'El nacimiento del negocio' },
  { nombre: 'El primer encargo de LeMans' },
  { nombre: 'El día antes' },
];
const PRESENTACION = { evaristo: 'Necesita hacer un trámite', tizon: 'Cuida las calderas', ventanillero: 'Rechaza papeles mojados', nilda: 'Personaje de prueba' };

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

// ---- adorno: calavera con huesos ----
/** Calavera centrada en (0, 0), de unos 40 de ancho. `h` es el color de los huecos. */
const calavera = (c, h) => `<path d="M-17-5C-17-20-8-24 0-24S17-20 17-5C17 2 14 5 11 7V16Q11 19 8 19H-8Q-11 19-11 16V7C-14 5-17 2-17-5Z" fill="${c}"/>
  <g fill="${h}"><ellipse cx="-7" cy="-4" rx="5" ry="6.2"/><ellipse cx="7" cy="-4" rx="5" ry="6.2"/><path d="M0 3l3 6h-6z"/><path d="M0-21l2 4-2 4-2-4z"/><path d="M-7.6 12h1.4v7h-1.4zM-2.8 12h1.4v7h-1.4zM1.6 12H3v7H1.6zM6.2 12h1.4v7H6.2z"/></g>`;
const hueso = (x1, x2) => `<g fill="#f1e6cb">${[x1, x2].map(x => `<circle cx="${x}" cy="-4" r="5"/><circle cx="${x}" cy="4" r="5"/>`).join('')}<path d="M${x1}-3.5H${x2}V3.5H${x1}z"/></g>`;
for (const s of document.querySelectorAll('.adorno')) { s.setAttribute('viewBox', '-150 -26 300 48'); s.innerHTML = hueso(-143, -32) + hueso(32, 143) + calavera('#f1e6cb', '#14100c'); }

// título dibujado (docs/IMAGENES.md): si está en public/menu reemplaza al texto
(async () => {
  for (const ext of ['webp', 'png']) { const i = new Image(); i.src = `/menu/titulo.${ext}`; i.alt = 'Grim Fandango - La precuela'; try { await i.decode(); document.getElementById('titulo').replaceChildren(i); return; } catch { /* prueba la siguiente extensión */ } }
})();
