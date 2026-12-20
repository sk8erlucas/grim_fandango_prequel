// Video de introducción. Con ?intro en la URL se reproduce a pantalla completa mientras el capítulo carga por detrás.
const capa = document.getElementById('intro'), video = capa.querySelector('video'), saltar = document.getElementById('saltar'), ver = document.getElementById('ver');
let terminar;
/** Se cumple cuando el video termina, se salta o no se puede reproducir. */
export const fin = new Promise(listo => { terminar = listo; });

function cerrar() {
  removeEventListener('keydown', tecla); capa.classList.add('sale'); video.pause();
  setTimeout(() => { capa.hidden = true; video.removeAttribute('src'); video.load(); }, 500); terminar();
}
function tecla(e) { if (!e.repeat && ['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); ver.hidden ? cerrar() : ver.click(); } }

if (new URLSearchParams(location.search).has('intro')) {
  capa.hidden = false; video.src = '/video/intro.mp4';
  video.onended = cerrar; video.onerror = () => { if (video.getAttribute('src')) cerrar(); };
  saltar.onclick = cerrar; addEventListener('keydown', tecla);
  // algunos navegadores no dejan arrancar con sonido sin un clic en la página: en ese caso se pide
  ver.onclick = () => { ver.hidden = true; video.play(); };
  video.play().catch(e => { if (e.name === 'NotAllowedError') { ver.hidden = false; ver.focus(); } });
} else terminar();
