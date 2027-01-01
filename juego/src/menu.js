import { crearMusica } from './musica.js';
import { idioma, elegirIdioma, tr } from './idioma.js';
import { LISTOS, abierto, completo, activarCompleto, continuar } from './completo.js';

// ---- idioma: el HTML está escrito en español; en inglés se cambia cada texto por su traducción ----
// Las voces del juego siguen en español: en inglés se juega con subtítulos.
const INGLES = {
  'Jugar': 'Play', 'Elegir capítulo': 'Choose chapter', 'Créditos': 'Credits', 'Tributo hecho por fans, sin fines de lucro.': 'A non-profit fan tribute.',
  'Un proyecto de': 'A project by', '¿Por qué una precuela?': 'Why a prequel?',
  'A muchos este juego nos enamoró, y nunca se nos borró de la memoria. Lo primero que pensamos fue una secuela, pero aquel final era tan perfecto que nada de lo que viniera después iba a estar a su altura.':
    'Many of us fell in love with this game, and it never left our memory. Our first thought was a sequel, but that ending was so perfect that nothing coming after it could live up to it.',
  'Igual queríamos volver a ver a esos personajes que tanto queremos. Así llegó la idea de una precuela: la historia que sigue ya está contada, y eso nos dejaba libres para imaginar la que vino antes.':
    'Still, we wanted to see those characters we love so much again. That is how the idea of a prequel came about: the story that follows has already been told, and that left us free to imagine the one that came before.',
  'Y nos regaló algo que nos encanta. Como Manny y Glottis todavía no se conocen, podemos jugar con los dos: trabajan en el mismo edificio, siempre a pocos metros, y nunca llegan a cruzarse.':
    'And it gave us something we love. Since Manny and Glottis haven’t met yet, we can play with both of them: they work in the same building, always a few meters apart, and never quite cross paths.',
  'Personajes y escenario en 3D': '3D characters and set', 'modelos y texturas generados con IA y adaptados para el juego': 'AI-generated models and textures, adapted for the game',
  'Objetos de otros autores': 'Objects by other authors', 'de Sketchfab, modificados para el juego, con licencia': 'from Sketchfab, modified for the game, licensed under',
  'Voces': 'Voices', 'generadas con IA': 'AI-generated, in Spanish', 'Imágenes': 'Images', 'Generadas con IA': 'AI-generated',
  'título, papeles, inventario, retratos, afiches y pantalla de carga': 'title, papers, inventory, portraits, posters and loading screen',
  'Música': 'Music', 'de lnplusmusic, en': 'by lnplusmusic, on', 'de aurec, en': 'by aurec, on', 'de softsuicide, en': 'by softsuicide, on', 'de StockTune, en': 'by StockTune, on', 'de freesound_community, en': 'by freesound_community, on',
  'de Surprising_Media (IA), en': 'by Surprising_Media (AI), on', 'de leberch, en': 'by leberch, on', 'de kaazoom (IA), en': 'by kaazoom (AI), on', 'de JuliusH, en': 'by JuliusH, on', 'de Moonpub (IA), en': 'by Moonpub (AI), on', 'de Universfield, en': 'by Universfield, on', 'de JuliusH (IA), en': 'by JuliusH (AI), on', 'de Sonican, en': 'by Sonican, on', 'de Dream-Protocol, en': 'by Dream-Protocol, on', 'de Sojan, en': 'by Sojan, on', 'de Lillycue, en': 'by Lillycue, on',
  'modificados para el juego, con licencia Creative Commons Attribution': 'modified for the game, licensed under Creative Commons Attribution', 'y sonidos CC0 de Kenney, OpenGameArt y Freesound': 'and CC0 sounds from Kenney, OpenGameArt and Freesound',
  'Sonidos': 'Sounds', 'ambientes, pasos, fuego y aire; papel, reloj, trapo, sello y tostada de freesound_community, Universfield, AudioPapkin y squareal':
    'ambience, footsteps, fire and air; paper, clock, rag, stamp and toast by freesound_community, Universfield, AudioPapkin and squareal',
  'Tipografía': 'Typeface', 'licencia SIL Open Font': 'SIL Open Font License', 'Hecho con': 'Made with', 'Código': 'Code',
  'Tributo hecho por fans, sin fines de lucro, a': 'A non-profit fan tribute to',
  '(LucasArts, 1998). No es un producto oficial ni está afiliado a Lucasfilm, Disney ni Double Fine.': '(LucasArts, 1998). It is not an official product and is not affiliated with Lucasfilm, Disney or Double Fine.',
  ', sus personajes y sus marcas pertenecen a sus dueños.': ', its characters and its trademarks belong to their owners.',
  'Gracias por jugar': 'Thanks for playing', 'Volver': 'Back',
};
if (idioma === 'en') {
  const recorrido = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = recorrido.nextNode());) { const t = n.nodeValue.trim(), en = INGLES[t]; if (en) n.nodeValue = n.nodeValue.replace(t, en); } // conserva los espacios de los bordes
  document.getElementById('creditos').setAttribute('aria-label', 'Credits');
}
{ const url = continuar(); if (url) { const b = document.createElement('button'), t = document.createElement('b'); t.textContent = tr('Continuar', 'Continue'); b.append(t); b.dataset.ir = url; document.getElementById('jugar').before(b); } } // hay una partida guardada
document.querySelector('#idioma b').textContent = tr('Idioma: Español', 'Language: English');

// Los capítulos sin `url` todavía no se pueden jugar.
const CAPITULOS = [
  { nombre: tr('El sótano y la ventanilla', 'The Basement and the Window'), url: 'capitulo1.html' },
  { nombre: tr('El nacimiento del negocio', 'The Birth of the Business'), url: abierto(2) && 'capitulo2.html' },
  { nombre: tr('El primer encargo de LeMans', 'LeMans’s First Job'), url: abierto(3) && 'capitulo3.html' },
  { nombre: tr('El día antes', 'The Day Before'), url: abierto(4) && 'capitulo4.html' },
];
const ANTES = { 'capitulo2.html': 'video.html?v=cap1_cap2', 'capitulo3.html': 'video.html?v=cap2_cap3', 'capitulo4.html': 'video.html?v=cap3_cap4' }; // desde el menú, cada capítulo empieza con su video (se puede saltar)

// ---- opciones ----
const secciones = [...document.querySelectorAll('section')];
function boton(destino, titulo, { nota, ir, ver, foto, clase = '' }) {
  const b = document.createElement('button'), t = document.createElement('b'); t.textContent = titulo; b.append(t); b.className = clase;
  if (nota) { const n = document.createElement('small'); n.textContent = nota; b.append(n); }
  if (foto) { const i = new Image(), d = document.createElement('span'); i.src = foto; i.alt = ''; i.width = 640; i.height = 360; d.append(...b.childNodes); b.append(i, d); } // captura del capítulo, a la izquierda del nombre
  if (ir) b.dataset.ir = ir; if (ver) b.dataset.ver = ver; b.disabled = !ir && !ver; document.getElementById(destino).append(b);
}
CAPITULOS.forEach((c, i) => boton('capitulos', `${i + 1}. ${c.nombre}`, { nota: c.url ? (i < LISTOS ? tr('Capítulo completo', 'Full chapter') : tr('Modo debug', 'Debug mode')) : tr('Próximamente', 'Coming soon'), ir: c.url, foto: `menu/capitulo${i + 1}.webp` }));
for (const s of secciones.slice(1)) boton(s.id, tr('Volver', 'Back'), { ver: 'inicio', clase: 'volver' });

// ---- sonidos del menú ----
const ruido = (n, v) => { const a = new Audio(`sonidos/${n}.mp3`); a.volume = v; a.play().catch(() => {}); }; // antes del primer clic el navegador no deja
let elegido = 0; const elegir = () => { elegido = performance.now(); ruido('menu_elegir', .6); };
addEventListener('focusin', e => { if (e.target.matches('button') && performance.now() - elegido > 700) ruido('menu_pasar', .5); });

// el huesito marca una sola opción: al pasar el mouse por una, pasa a ser la elegida
addEventListener('pointerover', e => { const b = e.target.closest('button:enabled'); if (b && !saliendo) b.focus({ preventScroll: true }); });
const visible = () => secciones.find(s => !s.hidden), botones = () => [...visible().querySelectorAll('button:enabled')];
function ver(id) { for (const s of secciones) s.hidden = s.id !== id; botones()[0].focus(); }
addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || saliendo) return; elegir();
  if (b.id === 'idioma') { elegirIdioma(tr('en', 'es')); return location.reload(); } if (b.id === 'vercreditos') return abrirCreditos(); if (b.id === 'cerrar') return cerrarCreditos(); if (b.id === 'depurar') return depurar();
  if (b.dataset.ver) ver(b.dataset.ver); else if (b.id === 'jugar') jugar(b.dataset.ir); else if (b.dataset.ir) { if (b.closest('#capitulos') && !empezarDeCero(b.dataset.ir)) return; location.href = b.closest('#capitulos') && ANTES[b.dataset.ir] || b.dataset.ir; }
});
const vieneDelFinal = new URLSearchParams(location.search).has('creditos'); // los créditos del final siguen con el tema que empezó en el video
const musica = crearMusica('audio/menu.mp3', si => { document.getElementById('musica').textContent = tr(`· M: música ${si ? 'sí' : 'no'}`, `· M: music ${si ? 'on' : 'off'}`); }, .85, 'musica_menu');

/** Pide la contraseña y habilita el juego completo. Si ya estaba habilitado, ofrece desactivarlo. */
function depurar() {
  if (completo()) { if (confirm(tr('El juego completo está habilitado. ¿Desactivarlo?', 'The full game is enabled. Disable it?'))) { activarCompleto(false); location.reload(); } return; }
  const c = prompt(tr('Contraseña:', 'Password:')); if (c === null) return;
  if (c.trim() !== 'grimfa') return alert(tr('Contraseña incorrecta.', 'Wrong password.'));
  activarCompleto(true); alert(tr('Juego completo habilitado: del capítulo 2 se pasa al 3, y así hasta el final.', 'Full game enabled: chapter 2 leads to chapter 3, and so on to the end.')); location.reload();
}

/** Elegir un capítulo lo empieza desde el principio. Si tenía una partida guardada, primero avisa que se borra. */
function empezarDeCero(url) {
  const clave = url.match(/capitulo(\d)/)?.[0]; let hay = false; try { hay = !!JSON.parse(localStorage.getItem(clave))?.estado?.empezado; } catch { /* partida rota */ }
  if (hay && !confirm(tr('Este capítulo tiene una partida guardada. Si lo empiezas de nuevo, se borra. ¿Seguir?', 'This chapter has a saved game. Starting over will delete it. Continue?'))) return false;
  localStorage.removeItem(clave); return true;
}

if (vieneDelFinal) musica.cambiar('audio/tema_final.mp3', { inicio: 40, vuelve: false });

// ---- créditos: suben como en el cine, con la misma música del menú ----
const cine = document.getElementById('creditos'), rollo = document.getElementById('rollo'), VELOCIDAD = 62; let pasada = null; // píxeles por segundo
function abrirCreditos() {
  cine.hidden = false; document.getElementById('cerrar').focus({ preventScroll: true });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // sin movimiento: se leen con la rueda
  pasada = rollo.animate([{ transform: 'translateY(100vh)' }, { transform: 'translateY(-100%)' }], { duration: (innerHeight + rollo.offsetHeight) / VELOCIDAD * 1000, fill: 'both' });
  pasada.onfinish = cerrarCreditos;
}
function cerrarCreditos() {
  if (cine.hidden || cine.dataset.sale) return; cine.dataset.sale = 'si'; pasada?.pause(); musica.cambiar('audio/menu.mp3');
  cine.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500 }).onfinish = () => { delete cine.dataset.sale; cine.hidden = true; if (pasada) { pasada.onfinish = null; pasada.cancel(); pasada = null; } document.getElementById('vercreditos').focus(); };
}
// se detienen con el mouse sobre un enlace, para poder hacer clic
rollo.addEventListener('pointerover', e => { if (e.target.closest('a')) pasada?.pause(); });
rollo.addEventListener('pointerout', e => { if (e.target.closest('a') && !cine.dataset.sale) pasada?.play(); });

// ---- Jugar: se va el menú y queda solo el fondo, que es el primer cuadro del video ----
const FUNDIDO = 1200; let saliendo = false;
function jugar(url) {
  if (saliendo) return; saliendo = true; musica.apagar(FUNDIDO / 1000);
  const img = document.querySelector('#escena img'), r = img.getBoundingClientRect(), { naturalWidth: w, naturalHeight: h } = img;
  if (w) {
    // de donde está ahora (object-fit: cover) a donde lo va a mostrar el video (object-fit: contain)
    const [px, py] = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100), k = Math.max(r.width / w, r.height / h), f = Math.min(innerWidth / w, innerHeight / h);
    const en = (x, y, e) => `translate(${x}px, ${y}px) scale(${e})`;
    Object.assign(img.style, { inset: '0 auto auto 0', width: w + 'px', height: h + 'px', maxWidth: 'none', transformOrigin: '0 0' });
    img.animate([{ transform: en(r.x + (r.width - w * k) * px, r.y + (r.height - h * k) * py, k) }, { transform: en((innerWidth - w * f) / 2, (innerHeight - h * f) / 2, f) }],
      { duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : FUNDIDO * .7, easing: 'ease-in-out', fill: 'forwards' });
  }
  document.body.classList.add('sale'); setTimeout(() => { location.href = url; }, FUNDIDO + 50);
}
addEventListener('pageshow', e => { if (e.persisted && saliendo) location.reload(); }); // al volver con «atrás»
addEventListener('keydown', e => {
  if (saliendo) return e.preventDefault();
  if (e.code === 'KeyM' && !e.repeat) return musica.alternar();
  if (!cine.hidden) { if (e.code === 'Escape') cerrarCreditos(); if (/^Arrow|^Tab$/.test(e.code)) e.preventDefault(); return; }
  if (e.code === 'Escape') return ver('inicio');
  const paso = { ArrowDown: 1, ArrowUp: -1 }[e.code]; if (!paso) return;
  e.preventDefault(); const b = botones(), i = b.indexOf(document.activeElement); b[(i + paso + b.length) % b.length].focus();
});
botones()[0].focus();
if (vieneDelFinal) { history.replaceState(null, '', location.pathname); abrirCreditos(); } // al terminar el video final

// ---- adorno: calavera con huesos ----
/** Calavera centrada en (0, 0), de unos 40 de ancho. `h` es el color de los huecos. */
const calavera = (c, h) => `<path d="M-17-5C-17-20-8-24 0-24S17-20 17-5C17 2 14 5 11 7V16Q11 19 8 19H-8Q-11 19-11 16V7C-14 5-17 2-17-5Z" fill="${c}"/>
  <g fill="${h}"><ellipse cx="-7" cy="-4" rx="5" ry="6.2"/><ellipse cx="7" cy="-4" rx="5" ry="6.2"/><path d="M0 3l3 6h-6z"/><path d="M0-21l2 4-2 4-2-4z"/><path d="M-7.6 12h1.4v7h-1.4zM-2.8 12h1.4v7h-1.4zM1.6 12H3v7H1.6zM6.2 12h1.4v7H6.2z"/></g>`;
const hueso = (x1, x2) => `<g fill="#f1e6cb">${[x1, x2].map(x => `<circle cx="${x}" cy="-4" r="5"/><circle cx="${x}" cy="4" r="5"/>`).join('')}<path d="M${x1}-3.5H${x2}V3.5H${x1}z"/></g>`;
for (const s of document.querySelectorAll('.adorno')) { s.setAttribute('viewBox', '-150 -26 300 48'); s.innerHTML = hueso(-143, -32) + hueso(32, 143) + calavera('#f1e6cb', '#14100c'); }
