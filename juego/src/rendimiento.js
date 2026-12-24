// Lo que mantiene fluidos los capítulos 2 a 4. Las sombras de las luces de punto se dibujan seis veces cada una (una por cara) y son más de la mitad del trabajo de cada cuadro.
/** Reparte las sombras: en cada cuadro se recalcula una sola luz (el foco, una de punto, el foco, la otra). Si una luz cambia de lugar o se enciende, se recalcula en el momento; apagada, no se calcula. */
export function repartirSombras(scene) {
  const puntos = [], focos = [], antes = new Map(); let n = 0;
  scene.traverse(o => { if (!o.isLight || !o.castShadow || o.isDirectionalLight) return; o.shadow.autoUpdate = false; o.shadow.needsUpdate = true; antes.set(o, ''); (o.isPointLight ? puntos : focos).push(o); });
  const turnos = puntos.flatMap(p => [...focos, p]);
  return () => {
    const toca = turnos[n++ % turnos.length];
    for (const [l, a] of antes) { const { x, y, z } = l.position, t = l.target?.position, donde = `${x},${y},${z},${l.distance},${t?.x},${t?.y},${t?.z},${l.intensity > 0}`; if (donde !== a) antes.set(l, donde); l.shadow.needsUpdate = l.intensity > 0 && (l === toca || donde !== a); }
  };
}
/** Si la computadora no llega, baja de a poco la nitidez (nunca de 0,75 puntos por píxel). Si bajarla no ayuda, el freno es otro: la devuelve y no insiste. No cuenta las pausas de la pestaña. */
export function cuidarFluidez(renderer) {
  let suma = 0, cuadros = 0, antes = 0, lentos = 0, previo = null, listo = false;
  return ahora => {
    const d = ahora - antes; antes = ahora; if (listo) return; if (d > 250) { suma = cuadros = 0; return; } suma += d; cuadros++; if (suma < 500) return;
    const ms = suma / cuadros, k = renderer.getPixelRatio(); suma = cuadros = 0; lentos = ms > 26 ? lentos + 1 : 0; if (lentos < 4) return; lentos = 0;
    if (previo && ms > previo.ms * .93) { renderer.setPixelRatio(previo.k); listo = true; return; }
    if (k <= .75) { listo = true; return; } previo = { ms, k }; renderer.setPixelRatio(Math.max(.75, k * .8));
  };
}
