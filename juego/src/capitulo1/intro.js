import { tr } from '../idioma.js';
// Video de introducción. Con ?intro en la URL se reproduce a pantalla completa mientras el capítulo carga por detrás.
const capa = document.getElementById('intro'), video = capa.querySelector('video'), saltar = document.getElementById('saltar'), ver = document.getElementById('ver');
// lo que viene escrito en capitulo1.html está en español: acá se traduce antes de que se vea
saltar.textContent = tr('Saltar (Espacio)', 'Skip (Space)'); ver.textContent = tr('Ver la introducción', 'Watch the intro');
document.getElementById('cargando').textContent = tr('Cargando…', 'Loading…'); document.title = tr(document.title, document.title.replace('Capítulo', 'Chapter'));
// Los subtítulos: [segundo en que entra, en que sale, quién, texto]. Los tiempos salen de las voces, que se ponen con arte/musica/intro_voces.py: si se cambian, hay que corregirlos. Cada línea cae en un solo plano.
const PARCA = tr('La Parca', 'The Reaper'), LINEAS = [
  [tr(1.5, 1.2), tr(7.9, 8), PARCA, tr('Tuviste una vida llena de pecados, y deberás pagar por todo lo que hiciste.', 'You led a life full of sin... and you shall pay for everything you did.')],
  [9.1, 14.9, 'Manny', tr('¿Pagar? Oiga, espere, ¿y de cuánto dinero estamos hablando?', 'Pay? Hey, wait, how much money are we talking about?')],
  [tr(16.6, 15.7), tr(19.8, 19.1), PARCA, tr('No, no, dinero no, solo trabajo, lo normal,', 'No, no, not money. Just work:')],
  [tr(19.8, 19.1), 23.6, PARCA, tr('de lunes a viernes, de 9 a 5, dos sábados al mes.', 'Monday to Friday, 9 to 5, two Saturdays a month.')],
  [24.7, 26.7, 'Manny', tr('¿Sábados y domingos?', 'Saturdays and Sundays?')],
  [26.9, 30.8, 'Manny', tr('Pensé que el infierno al menos tenía mejores prestaciones.', 'I thought hell would at least have better benefits.')],
  [32.6, 37, 'Manny', tr('Bueno, ¿y qué pasó con el que en paz descanse?', 'So, what happened to "rest in peace"?')],
  [37.2, 40.6, 'Manny', tr('¿O es que en este lugar tampoco se puede descansar?', "Or can't you get any rest in this place either?")],
  [43.8, 46.3, 'Manny', tr('¡Oye! ¡Cuidado!', 'Hey! Watch it!')],
], sub = capa.querySelector('p');
let puesta = null;
function subtitular() {
  const t = video.currentTime, l = LINEAS.find(([ini, fin]) => t >= ini && t < fin) ?? null;
  if (l !== puesta) { puesta = l; sub.hidden = !l; if (l) { const b = document.createElement('b'); b.textContent = l[2] + ': '; sub.replaceChildren(b, l[3]); } }
  if (!capa.hidden) requestAnimationFrame(subtitular);
}
let terminar, arrancar;
/** Se cumple cuando el video termina, se salta o no se puede reproducir. */
export const fin = new Promise(listo => { terminar = listo; });
/** Se cumple cuando el video ya se ve andando. Cargar el capítulo traba la página: si empieza antes, el video queda congelado en el primer cuadro. */
export const enMarcha = new Promise(listo => { arrancar = listo; });
fin.then(() => arrancar());

function cerrar() {
  removeEventListener('keydown', tecla); capa.classList.add('sale'); video.pause();
  setTimeout(() => { capa.hidden = true; video.removeAttribute('src'); video.load(); }, 500); terminar();
}
function tecla(e) { if (!e.repeat && ['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); ver.hidden ? cerrar() : ver.click(); } }

if (new URLSearchParams(location.search).has('intro')) {
  video.src = tr('video/intro_musica.mp4', 'video/intro_musica_en.mp4'); // una por idioma: copias con las voces y la música de arte/musica/intro.py; intro.mp4 queda sin tocar
  video.onended = cerrar; video.onerror = () => { if (video.getAttribute('src')) cerrar(); };
  saltar.onclick = cerrar; addEventListener('keydown', tecla); subtitular();
  let cuadros = 0; const contar = () => ++cuadros < 4 ? video.requestVideoFrameCallback(contar) : arrancar();
  if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(contar); else video.onplaying = () => setTimeout(arrancar, 200);
  // algunos navegadores no dejan arrancar con sonido sin un clic en la página: en ese caso se pide
  ver.onclick = () => { ver.hidden = true; video.play(); };
  video.play().catch(e => { if (e.name === 'NotAllowedError') { ver.hidden = false; ver.focus(); arrancar(); } });
} else terminar();
