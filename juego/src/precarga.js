// Baja en segundo plano todas las voces del capítulo, en el orden de la historia y de a pocas, para que cada diálogo suene sin esperar a la red.
// Devuelve id → URL local (blob), o una promesa con ella si todavía no bajó.
// En el juego compilado las voces vienen en paquetes de varias líneas (vite.config.js los arma: itch.io no admite más de 1000 archivos); en desarrollo, cada una es un mp3 suelto.
const indice = import.meta.env.PROD ? fetch('voces/paquetes.json').then(r => r.json()) : null;
export function precargarVoces(ids, idioma, simultaneas = 3) {
  const listas = new Map(), pedidos = new Map(), base = `voces/${idioma}/`;
  const traer = async ruta => { const r = await fetch(base + ruta); if (!r.ok) throw new Error(`${r.status} ${ruta}`); return r.blob(); };
  const pedir = (ruta, abrir) => { if (!pedidos.has(ruta)) { const p = traer(ruta).then(abrir); pedidos.set(ruta, p); p.catch(() => pedidos.delete(ruta)); } return pedidos.get(ruta); };
  const guardar = (id, b) => listas.set(id, URL.createObjectURL(b));
  const bajar = async id => {
    if (listas.has(id)) return listas.get(id);
    if (!indice) await pedir(id + '.mp3', b => guardar(id, b));
    else { const q = (await indice)[idioma].find(q => id in q.voces); await pedir(q.archivo, b => { for (const [i, [a, z]] of Object.entries(q.voces)) guardar(i, b.slice(a, z, 'audio/mpeg')); }); }
    return listas.get(id);
  };
  const cola = [...ids], seguir = async () => { for (let id; (id = cola.shift());) await bajar(id).catch(() => {}); }; // si falla, se vuelve a pedir al decirla
  for (let i = 0; i < simultaneas; i++) seguir();
  return id => listas.get(id) ?? bajar(id);
}
// Los fondos del inventario se bajan y se decodifican al empezar, y se guardan: si no, el navegador los pide recién al abrirlo y se ven a medias.
const bolsillos = ['evaristo', 'tizon'].map(q => { const i = new Image(); i.src = `inventario/bolsillo_${q}.webp`; return i; });
export const precargarBolsillos = () => Promise.all(bolsillos.map(i => i.decode().catch(() => {}))); // sin la imagen se juega igual
