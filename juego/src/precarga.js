// Baja en segundo plano todas las voces del capítulo, en el orden de la historia y de a pocas, para que cada diálogo suene sin esperar a la red.
// Devuelve id → URL local (blob); mientras una no termine de bajar, se usa la de la red.
export function precargarVoces(ids, carpeta, simultaneas = 4) {
  const listas = new Map(), cola = [...ids];
  const bajar = async () => { for (let id; (id = cola.shift());) { try { const r = await fetch(`${carpeta}/${id}.mp3`); if (r.ok) listas.set(id, URL.createObjectURL(await r.blob())); } catch { /* queda la de la red */ } } };
  for (let i = 0; i < simultaneas; i++) bajar();
  return id => listas.get(id) ?? `${carpeta}/${id}.mp3`;
}
// Los fondos del inventario se bajan y se decodifican al empezar, y se guardan: si no, el navegador los pide recién al abrirlo y se ven a medias.
const bolsillos = ['evaristo', 'tizon'].map(q => { const i = new Image(); i.src = `inventario/bolsillo_${q}.webp`; return i; });
export const precargarBolsillos = () => Promise.all(bolsillos.map(i => i.decode().catch(() => {}))); // sin la imagen se juega igual
