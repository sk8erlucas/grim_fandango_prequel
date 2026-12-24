// Baja en segundo plano todas las voces del capítulo, en el orden de la historia y de a pocas, para que cada diálogo suene sin esperar a la red.
// Devuelve id → URL local (blob); mientras una no termine de bajar, se usa la de la red.
export function precargarVoces(ids, carpeta, simultaneas = 4) {
  const listas = new Map(), cola = [...ids];
  const bajar = async () => { for (let id; (id = cola.shift());) { try { const r = await fetch(`${carpeta}/${id}.mp3`); if (r.ok) listas.set(id, URL.createObjectURL(await r.blob())); } catch { /* queda la de la red */ } } };
  for (let i = 0; i < simultaneas; i++) bajar();
  return id => listas.get(id) ?? `${carpeta}/${id}.mp3`;
}
