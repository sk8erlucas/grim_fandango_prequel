import { tr } from '../idioma.js';
// Video de introducción. Con ?intro en la URL se reproduce a pantalla completa mientras el capítulo carga por detrás.
const capa = document.getElementById('intro'), video = capa.querySelector('video'), saltar = document.getElementById('saltar'), ver = document.getElementById('ver');
// lo que viene escrito en capitulo1.html está en español: acá se traduce antes de que se vea
saltar.textContent = tr('Saltar (Espacio)', 'Skip (Space)'); ver.textContent = tr('Ver la introducción', 'Watch the intro');
document.getElementById('cargando').textContent = tr('Cargando…', 'Loading…'); document.title = tr(document.title, document.title.replace('Capítulo', 'Chapter'));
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
  video.src = 'video/intro_musica.mp4'; // copia con la música de arte/musica/intro.py; intro.mp4 queda sin tocar
  video.onended = cerrar; video.onerror = () => { if (video.getAttribute('src')) cerrar(); };
  saltar.onclick = cerrar; addEventListener('keydown', tecla);
  let cuadros = 0; const contar = () => ++cuadros < 4 ? video.requestVideoFrameCallback(contar) : arrancar();
  if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(contar); else video.onplaying = () => setTimeout(arrancar, 200);
  // algunos navegadores no dejan arrancar con sonido sin un clic en la página: en ese caso se pide
  ver.onclick = () => { ver.hidden = true; video.play(); };
  video.play().catch(e => { if (e.name === 'NotAllowedError') { ver.hidden = false; ver.focus(); arrancar(); } });
} else terminar();
