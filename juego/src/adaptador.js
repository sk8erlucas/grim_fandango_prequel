import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
// Adaptador: viste el esqueleto y los clips de un personaje (.glb) con una malla externa (.fbx + texturas).
// No supone nada de la malla salvo que es un humanoide de pie: la voxeliza, estima las articulaciones,
// coloca ahí los huesos, calcula los pesos por distancia interior y adapta los clips a sus proporciones.

const LADOS = [['L', 1], ['R', -1]];
const FILAS = 60; // vóxeles de alto

/** Con `liviano`, la carpeta trae modelo.glb y texturas .jpg (versión optimizada); si no, modelo.fbx y .png como los entrega Meshy. */
export async function cargarMalla({ carpeta, giro = 0, liviano = false }) {
  const tl = new THREE.TextureLoader(), tex = n => tl.loadAsync(`${carpeta}/${n}.${liviano ? 'jpg' : 'png'}`);
  const [fbx, map, normalMap, roughnessMap, metalnessMap] = await Promise.all(
    [liviano ? new GLTFLoader().loadAsync(`${carpeta}/modelo.glb`).then(g => g.scene) : import('three/addons/loaders/FBXLoader.js').then(m => new m.FBXLoader().loadAsync(`${carpeta}/modelo.fbx`)), tex('color'), tex('normal'), tex('roughness'), tex('metallic')]);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  fbx.rotation.y += giro;
  return { objeto: fbx, material: new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap, metalnessMap, roughness: 1, metalness: 1 }) };
}

/** Une todas las mallas en una geometría con los pies en y=0, centrada y con la altura pedida. */
function unir(objeto, altura) {
  objeto.updateMatrixWorld(true);
  const pos = [], nor = [], uv = [], v = new THREE.Vector3(), nm = new THREE.Matrix3();
  objeto.traverse(o => {
    if (!o.isMesh) return;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    if (!g.attributes.normal) { g = g.clone(); g.computeVertexNormals(); }
    const { position: p, normal: n, uv: t } = g.attributes; nm.getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z);
      uv.push(t ? t.getX(i) : 0, t ? t.getY(i) : 0);
    }
  });
  if (!pos.length) throw new Error('el modelo no contiene mallas');
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeBoundingBox(); const b = geo.boundingBox, k = altura / (b.max.y - b.min.y);
  geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); geo.scale(k, k, k);
  geo.computeBoundingBox();
  return geo;
}

/** Une los vértices repetidos: la placa mueve la quinta parte de puntos en cada cuadro, también en las sombras. Los de los labios quedan separados si la boca los mueve distinto. */
function soldar(geo) {
  const boca = geo.morphAttributes.position?.[0]; if (boca) geo.setAttribute('mueve', boca);
  const g = mergeVertices(geo, 1e-4); g.deleteAttribute('mueve'); g.morphTargetsRelative = geo.morphTargetsRelative; geo.deleteAttribute('mueve'); return g;
}
/** Cede el hilo cada 12 ms: adaptar un personaje lleva un segundo de cálculo y, de corrido, congela el video que se ve mientras el capítulo carga. */
let ultimoRespiro = 0;
const respiro = () => performance.now() - ultimoRespiro < 12 ? null : new Promise(r => setTimeout(r)).then(() => { ultimoRespiro = performance.now(); });
const suave = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
/** Distancia horizontal (m) a la línea que separa brazo y torso: positiva hacia el brazo. */
function aLaLinea(x, y, linea, H) {
  if (!Array.isArray(linea)) linea = x > 0 ? linea.L : linea.R; // una línea para cada lado
  const f = y / H; let i = 1; while (i < linea.length - 1 && f > linea[i][0]) i++;
  const [[a, b], [c, d]] = [linea[i - 1], linea[i]], t = Math.min(1, Math.max(0, (f - a) / (c - a)));
  return Math.abs(x) - (b + (d - b) * t) * H;
}

/** Las puntas de dedo o pliegues que el corte dejó sueltos, de menos de `minimo` triángulos, pasan al otro lado: si no, quedan flotando cuando el brazo se mueve. */
function devolverRestos({ pos, parte }, minimo = 60) {
  const ids = new Map(), padre = [], raiz = i => { while (padre[i] !== i) i = padre[i] = padre[padre[i]]; return i; }, de = [];
  for (let v = 0; v < parte.length; v++) { const k = [parte[v], ...[0, 1, 2].map(e => Math.round(pos[v * 3 + e] * 2e4))].join(); let i = ids.get(k); if (i === undefined) { ids.set(k, i = padre.length); padre.push(i); } de.push(i); }
  for (let v = 0; v < de.length; v += 3) { const a = raiz(de[v]); padre[raiz(de[v + 1])] = a; padre[raiz(de[v + 2])] = raiz(a); }
  const cuantos = new Map(), cruza = new Set(); for (let v = 0; v < de.length; v += 3) { const a = raiz(de[v]); cuantos.set(a, (cuantos.get(a) ?? 0) + 1); }
  for (const [k, i] of ids) if (ids.has((k[0] === '1' ? '0' : '1') + k.slice(1))) cruza.add(raiz(i)); // solo las que tocan el corte: los botones no
  for (let v = 0; v < de.length; v++) { const a = raiz(de[v]); if (cruza.has(a) && cuantos.get(a) < minimo) parte[v] = 1 - parte[v]; }
}

/** Corta la malla por la línea brazo/torso, tapa los dos lados y anota en `parte` (1 brazo, 0 torso) a cuál pertenece cada vértice. */
function separarBrazos(geo, H, { hombro, linea, tapas = true }) {
  const { position: P, normal: N, uv: U } = geo.attributes, sal = { pos: [], nor: [], uv: [], parte: [] }, bordes = { 1: [], '-1': [] };
  const leer = i => { const p = [P.getX(i), P.getY(i), P.getZ(i)]; return { p, n: [N.getX(i), N.getY(i), N.getZ(i)], u: [U.getX(i), U.getY(i)], d: aLaLinea(p[0], p[1], linea, H) }; };
  const mezcla = (a, b) => { const t = a.d / (a.d - b.d), m = k => a[k].map((v, i) => v + (b[k][i] - v) * t); return { p: m('p'), n: m('n'), u: m('u'), d: 0 }; };
  const tri = (vs, parte) => { for (const v of vs) { sal.pos.push(...v.p); sal.nor.push(...v.n); sal.uv.push(...v.u); sal.parte.push(parte); } };
  for (let i = 0; i < P.count; i += 3) {
    const t = [leer(i), leer(i + 1), leer(i + 2)], brazo = t.map(v => v.d > 0), n = brazo.filter(Boolean).length;
    if (n % 3 === 0) { tri(t, n ? 1 : 0); continue; }
    const k = brazo.indexOf(n === 1), a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3], ab = mezcla(a, b), ac = mezcla(a, c), solo = n === 1 ? 1 : 0;
    tri([a, ab, ac], solo); tri([ab, b, c], 1 - solo); tri([ab, c, ac], 1 - solo);
    if (Math.min(ab.p[1], ac.p[1]) < hombro * H) bordes[Math.sign(a.p[0])].push([ab, ac]);
  }
  if (tapas) for (const s of [1, -1]) { // tapas: abanico desde el centro del corte. Sobran si el brazo ya venía separado y apenas roza la ropa
    const b = bordes[s]; if (!b.length) continue;
    const c = [0, 1, 2].map(i => b.reduce((a, [p, q]) => a + p.p[i] + q.p[i], 0) / b.length / 2);
    const arriba = b.flat().filter(v => v.p[1] > (hombro - .012) * H).sort((p, q) => p.p[2] - q.p[2]);
    for (const [p, q] of arriba.length > 1 ? [...b, [arriba[0], arriba.at(-1)]] : b) for (const parte of [0, 1]) {
      const n = [parte ? -s : s, 0, 0], v = x => ({ p: x, n, u: p.u }), t = [v(p.p), v(q.p), v(c)];
      const cruz = (q.p[1] - p.p[1]) * (c[2] - p.p[2]) - (q.p[2] - p.p[2]) * (c[1] - p.p[1]);
      tri(cruz * n[0] > 0 ? t : t.reverse(), parte);
    }
  }
  if (!tapas) devolverRestos(sal);
  const g = new THREE.BufferGeometry();
  for (const [k, a, n] of [['position', sal.pos, 3], ['normal', sal.nor, 3], ['uv', sal.uv, 2], ['parte', sal.parte, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
  g.computeBoundingBox(); return g;
}

/** Rejilla sólida: 1 = superficie o interior, 0 = aire. */
function voxelizar(geo, altura) {
  const h = altura / FILAS, b = geo.boundingBox, p = geo.attributes.position.array;
  const o = b.min.clone().addScalar(-1.5 * h), n = ['x', 'y', 'z'].map(e => Math.ceil((b.max[e] - b.min[e]) / h) + 3);
  const [nx, ny, nz] = n, total = nx * ny * nz, solido = new Uint8Array(total).fill(2);
  const id = (i, j, k) => i + nx * (j + ny * k);
  const lim = (v, m) => Math.min(m - 1, Math.max(0, v));
  const celda = (x, y, z) => id(lim(Math.floor((x - o.x) / h), nx), lim(Math.floor((y - o.y) / h), ny), lim(Math.floor((z - o.z) / h), nz));
  const centro = c => new THREE.Vector3(o.x + (c % nx + .5) * h, o.y + (Math.floor(c / nx) % ny + .5) * h, o.z + (Math.floor(c / (nx * ny)) + .5) * h);
  for (let t = 0; t < p.length; t += 9) {
    let l = 0; for (const [a, c] of [[0, 3], [3, 6], [6, 0]]) l = Math.max(l, Math.hypot(p[t + a] - p[t + c], p[t + a + 1] - p[t + c + 1], p[t + a + 2] - p[t + c + 2]));
    const m = Math.max(1, Math.ceil(l / (h * .5)));
    for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) {
      const u = i / m, v = j / m, w = 1 - u - v, e = a => p[t + a] * w + p[t + 3 + a] * u + p[t + 6 + a] * v;
      solido[celda(e(0), e(1), e(2))] = 1;
    }
  }
  const pila = [0]; solido[0] = 0; // inunda el exterior; lo que no se alcanza es interior
  while (pila.length) {
    const c = pila.pop(), i = c % nx, j = Math.floor(c / nx) % ny, k = Math.floor(c / (nx * ny));
    const ir = (ok, q) => { if (ok && solido[q] === 2) { solido[q] = 0; pila.push(q); } };
    ir(i > 0, c - 1); ir(i < nx - 1, c + 1); ir(j > 0, c - nx); ir(j < ny - 1, c + nx); ir(k > 0, c - nx * ny); ir(k < nz - 1, c + nx * ny);
  }
  for (let c = 0; c < total; c++) if (solido[c]) solido[c] = 1;
  const vecinos = [];
  for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++)
    if (i || j || k) vecinos.push([i, j, k, id(i, j, k), [0, 10, 14, 17][Math.abs(i) + Math.abs(j) + Math.abs(k)]]);
  /** Distancia en metros desde las semillas por dentro del cuerpo. Cruzar aire es posible (piezas sueltas) pero cuesta 20 veces más. */
  async function distancias(semillas) {
    const d = new Int32Array(total).fill(1e9), cubos = [];
    const poner = (c, v) => { if (v < d[c]) { d[c] = v; (cubos[v] ??= []).push(c); } };
    for (const s of semillas) poner(s, 0);
    for (let v = 0; v < cubos.length; v++) {
      const cubo = cubos[v]; if (!cubo) continue; cubos[v] = undefined; if (!(v & 7)) await respiro();
      for (const c of cubo) {
        if (d[c] !== v) continue;
        const i = c % nx, j = Math.floor(c / nx) % ny, k = Math.floor(c / (nx * ny));
        for (const [a, b2, e, salto, coste] of vecinos) {
          const x = i + a, y = j + b2, z = k + e;
          if (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz) continue;
          poner(c + salto, v + (solido[c + salto] ? coste : coste * 20));
        }
      }
    }
    return Float32Array.from(d, v => v * h / 10);
  }
  return { h, o, n, total, solido, id, celda, centro, vecinos, distancias };
}

/** Altura de la entrepierna: el corte más bajo de la malla con planos verticales entre las piernas (exacto, sin vóxeles). */
function buscarEntrepierna(geo, cx, H) {
  const p = geo.attributes.position.array; let mejor = 0;
  for (let k = -4; k <= 4; k++) {
    const x = cx + k * .008 * H; let y = H;
    for (let t = 0; t < p.length; t += 9) for (const [a, b] of [[0, 3], [3, 6], [6, 0]]) {
      const xa = p[t + a] - x, xb = p[t + b] - x; if (xa * xb > 0 || xa === xb) continue;
      const yy = p[t + a + 1] + (p[t + b + 1] - p[t + a + 1]) * xa / (xa - xb); if (yy > .12 * H && yy < y) y = yy;
    }
    mejor = Math.max(mejor, y / H);
  }
  return mejor;
}

/** Estima las articulaciones. `ajuste` corrige cualquiera a mano, en fracciones de la altura. */
async function medir(geo, vx, H, ajuste = {}) {
  const { h, n: [nx, ny, nz], solido, celda, centro, total, vecinos, distancias } = vx, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const solidos = []; for (let c = 0; c < total; c++) if (solido[c]) solidos.push(centro(c));
  const media = (f, si) => { const s = solidos.filter(f); return s.length ? s.reduce((a, p) => a.add(p), V(0, 0, 0)).divideScalar(s.length) : si; };
  const recentrar = p => media(q => q.distanceTo(p) < 2.2 * h, p);
  const xs = solidos.map(p => p.x).sort((a, b) => a - b), cx = xs[xs.length >> 1];
  const eje = y => V(cx, y, media(p => Math.abs(p.y - y) < 2 * h && Math.abs(p.x - cx) < .08 * H, V(0, 0, 0)).z);

  // silueta frontal: cuello = fila central más angosta
  const frente = new Set(solidos.map(p => Math.round((p.x - cx) / h) + ',' + Math.round(p.y / h - .5))), hay = (i, j) => frente.has(i + ',' + j);
  let entre = buscarEntrepierna(geo, cx, H);
  if (entre < .2 || entre > .55) entre = .45; // túnica o piernas pegadas
  let cuello = .8, minimo = 1e9;
  for (let j = Math.ceil(.6 * FILAS); j < .9 * FILAS; j++) {
    if (!hay(0, j)) continue;
    let a = 0, b = 0; while (hay(a - 1, j)) a--; while (hay(b + 1, j)) b++;
    if (b - a < minimo) { minimo = b - a; cuello = (j + .5) / FILAS; }
  }
  entre = ajuste.entrepierna ?? entre; cuello = ajuste.cuello ?? cuello;

  const J = {}, yc = (entre + .03) * H, yn = cuello * H;
  J.hips = eje(yc); J.neck = eje(yn - .02 * H); J.head = eje(yn + .02 * H); J.coronilla = V(cx, H * .97, J.head.z);
  J.spine = eje(yc + (yn - yc) * .2); J.chest = eje(yc + (yn - yc) * .58);
  const pecho = eje(yn - .09 * H), dPecho = await distancias([celda(pecho.x, pecho.y, pecho.z)]); await respiro(); const dCabeza = await distancias([celda(cx, H * .95, J.head.z)]);

  for (const [S, s] of LADOS) {
    const lado = p => s * (p.x - cx) > 0;
    // pierna
    const tob = media(p => lado(p) && Math.abs(p.y - .07 * H) < 1.5 * h && s * (p.x - cx) < .22 * H, V(cx + s * .08 * H, .07 * H, 0));
    const cad = V(cx + s * Math.min(.085 * H, Math.max(.04 * H, s * (tob.x - cx))), yc, J.hips.z);
    J['thigh' + S] = cad; J['foot' + S] = tob; J['shin' + S] = recentrar(cad.clone().lerp(tob, .5));
    J['punta' + S] = V(tob.x, .03 * H, tob.z + .1 * H);
    // brazo: la mano es el punto que más se aparta del camino cabeza-pie
    await respiro(); const dPie = await distancias([celda(tob.x, tob.y, tob.z)]); let mano = -1, mejor = -1;
    for (let c = 0; c < total; c++) if (solido[c] && lado(centro(c)) && dCabeza[c] + dPie[c] > mejor) { mejor = dCabeza[c] + dPie[c]; mano = c; }
    const camino = [centro(mano)];
    for (let c = mano; dPecho[c] > 0;) { // baja por el gradiente hasta el pecho
      let sig = c; for (const [, , , salto] of vecinos) { const q = c + salto; if (q >= 0 && q < total && dPecho[q] < dPecho[sig]) sig = q; }
      if (sig === c) break; c = sig; const p = centro(c); if (s * (p.x - cx) < .1 * H) break; camino.push(p);
    }
    const punta = camino[0], arco = [0]; for (let i = 1; i < camino.length; i++) arco.push(arco[i - 1] + camino[i].distanceTo(camino[i - 1]));
    const largo = arco.at(-1), en = f => recentrar(camino[arco.findIndex(a => a >= largo * (1 - f))]);
    if (largo > .2 * H && largo < .75 * H) {
      J['upperarm' + S] = en(0); J['forearm' + S] = en(.45); J['hand' + S] = en(.82); J['dedos' + S] = punta;
    } else { // brazos pegados al cuerpo: proporciones típicas, colgando
      const x = cx + s * .15 * H, y = yn - .06 * H;
      J['upperarm' + S] = V(x, y, pecho.z); J['forearm' + S] = V(x, y - .17 * H, pecho.z); J['hand' + S] = V(x, y - .31 * H, pecho.z); J['dedos' + S] = V(x, y - .4 * H, pecho.z);
      if (!ajuste.huesos?.['upperarm' + S]) console.warn(`adaptador: brazo ${S} estimado por proporciones; se puede corregir con "ajuste.huesos"`);
    }
  }
  for (const [n, f] of Object.entries(ajuste.huesos ?? {})) J[n] = V(f[0] * H, f[1] * H, f[2] * H);
  vx.cx = cx; vx.entrepierna = entre * H;
  return J;
}

/** Cuatro huesos por vértice según la distancia por dentro del cuerpo. */
async function pesar(geo, vx, J, H, { corte, suavizar = 0, faldon, pollera } = {}) {
  const { h, o, n: [nx, ny, nz], solido, id, celda, distancias } = vx, m = (a, b, t) => J[a].clone().lerp(J[b], t);
  const tramos = {
    hips: [[J.hips, J.spine], [J.thighL, J.thighR]], spine: [[J.spine, J.chest]],
    chest: [[J.chest, J.neck], [m('neck', 'upperarmL', .7), m('neck', 'upperarmR', .7)]],
    neck: [[J.neck, J.head]], head: [[J.head, J.coronilla]],
  };
  for (const [S] of LADOS) Object.assign(tramos, {
    ['upperarm' + S]: [[J['upperarm' + S], J['forearm' + S]]], ['forearm' + S]: [[J['forearm' + S], J['hand' + S]]], ['hand' + S]: [[J['hand' + S], J['dedos' + S]]],
    ['thigh' + S]: [[J['thigh' + S], J['shin' + S]]], ['shin' + S]: [[J['shin' + S], J['foot' + S]]], ['foot' + S]: [[J['foot' + S], J['punta' + S]]],
  });
  const nombres = Object.keys(tramos), D = [];
  for (const nombre of nombres) {
    await respiro(); const s = new Set();
    for (const [a, b] of tramos[nombre]) for (let i = 0, k = Math.ceil(a.distanceTo(b) / (h * .5)) || 1; i <= k; i++) { const p = a.clone().lerp(b, i / k); s.add(celda(p.x, p.y, p.z)); }
    D.push(await distancias(s));
  }
  // peso de cada hueso en cada vóxel; `suavizar` lo promedia con los vecinos para que los bordes no salgan dentados
  let campo = !suavizar ? [] : D.map(d => Float32Array.from(d, (v, c) => solido[c] ? 1 / (v + h * .5) ** 4 : 0));
  const dentro = []; if (suavizar) for (let c = 0; c < vx.total; c++) if (solido[c]) { dentro.push(c); let t = 0; for (const f of campo) t += f[c]; for (const f of campo) f[c] /= t; }
  for (let r = 0; r < suavizar; r++) { await respiro(); campo = campo.map(f => {
    const g = new Float32Array(f.length);
    for (const c of dentro) { let t = f[c], n = 1; for (const [, , , salto] of vx.vecinos) if (solido[c + salto]) { t += f[c + salto]; n++; } g[c] = t / n; }
    return g;
  }); }
  const pos = geo.attributes.position, si = new Uint16Array(pos.count * 4), sw = new Float32Array(pos.count * 4);
  for (let v = 0; v < pos.count; v++) {
    if (!(v & 1023)) await respiro();
    const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v), g = [(x - o.x) / h - .5, (y - o.y) / h - .5, (z - o.z) / h - .5], b = g.map(Math.floor), esq = [];
    for (let e = 0; e < 8; e++) { // interpola entre vóxeles vecinos para que los pesos no salgan escalonados
      const q = [e & 1, e >> 1 & 1, e >> 2], i = b[0] + q[0], j = b[1] + q[1], k = b[2] + q[2];
      if (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz || !solido[id(i, j, k)]) continue;
      esq.push([id(i, j, k), q.reduce((w, c, a) => w * (c ? g[a] - b[a] : 1 - g[a] + b[a]), 1) + 1e-4]);
    }
    if (!esq.length) esq.push([celda(x, y, z), 1]);
    const ajeno = n => /^(thigh|shin|foot)/.test(n) && y < vx.entrepierna && (n.endsWith('L') ? x < vx.cx : x > vx.cx); // una pierna no arrastra a la otra
    const st = esq.reduce((a, e) => a + e[1], 0);
    const crudo = suavizar && solido[esq[0][0]]
      ? campo.map((d, i) => [i, ajeno(nombres[i]) ? 0 : esq.reduce((a, [c, f]) => a + d[c] * f, 0) / st + 1e-9])
      : D.map((d, i) => [i, ajeno(nombres[i]) ? 0 : 1 / (esq.reduce((a, [c, f]) => a + d[c] * f, 0) / st + h * .5) ** 4]);
    if (faldon) { // por encima de esta franja las piernas ya no arrastran la ropa
      const k = 1 - suave((y / H - faldon[0]) / (faldon[1] - faldon[0])); for (const e of crudo) if (/^(thigh|shin|foot)/.test(nombres[e[0]])) e[1] *= k;
    }
    if (pollera && y < pollera[0] * H && y > pollera[1] * H && !geo.attributes.parte?.getX(v)) { // pollera ancha, de la cintura al borde: va entera con los muslos, que si no la atraviesan al sentarse
      const k = suave((pollera[0] - y / H) / .07), l = suave(.5 + (x - vx.cx) / (.07 * H)), total = crudo.reduce((a, e) => a + e[1], 0);
      const b = .9 * suave((pollera[0] - .07 - y / H) / (pollera[0] - .07 - pollera[1])), va = { thighL: l * (1 - b), thighR: (1 - l) * (1 - b), shinL: l * b, shinR: (1 - l) * b }; // hacia el borde sigue a la pantorrilla, y cae sobre las rodillas
      for (const e of crudo) e[1] = e[1] / total * (1 - k) + k * (va[nombres[e[0]]] ?? 0) + 1e-9;
    }
    if (corte) { // brazo y torso se pesan por separado; solo se funden, gradualmente, en el hombro
      const d = aLaLinea(x, y, corte.linea, H), junto = suave(.5 + d / (.1 * H)), a = junto + (geo.attributes.parte.getX(v) - junto) * suave((corte.hombro * H - y) / (.05 * H));
      const suma = [0, 0], g = n => /^(upperarm|forearm|hand)/.test(n) ? 1 : 0;
      for (const [i, p] of crudo) suma[g(nombres[i])] += p;
      for (const e of crudo) { const k = g(nombres[e[0]]); e[1] *= (k ? a : 1 - a) / suma[k]; }
    }
    const w = crudo.sort((a, c) => c[1] - a[1]).slice(0, 4), t = w.reduce((a, e) => a + e[1], 0);
    w.forEach(([i, p], k) => { si[v * 4 + k] = i; sw[v * 4 + k] = p / t; });
  }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  return nombres;
}

/** Altura del corte de la boca en x, en metros. `linea` es una fracción de la altura o una curva [[x, y], ...] de izquierda a derecha. */
function alturaLabio(linea, H) {
  if (!Array.isArray(linea)) return () => linea * H;
  return x => { let i = 1; while (i < linea.length - 1 && x / H > linea[i][0]) i++; const [[a, b], [c, d]] = [linea[i - 1], linea[i]]; return (b + (d - b) * Math.min(1, Math.max(0, (x / H - a) / (c - a)))) * H; };
}

/** Parte los triángulos que cruzan la línea de la boca, para que abra con un borde limpio. Con `esDiente` corta solo esos y anota en `lado` a qué mandíbula van (1 arriba, -1 abajo, 0 el resto). */
function cortarBoca(geo, labio, esDiente) {
  const { position: P, normal: N, uv: U } = geo.attributes, sal = { position: [], normal: [], uv: [] }, lado = [];
  const leer = i => [P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i), U.getX(i), U.getY(i)], alto = v => v[1] - labio(v[0], v[2]);
  const tri = (l, ...vs) => { for (const v of vs) { sal.position.push(...v.slice(0, 3)); sal.normal.push(...v.slice(3, 6)); sal.uv.push(...v.slice(6)); lado.push(l); } };
  const cruce = (a, b) => { const t = alto(a) / (alto(a) - alto(b)); return a.map((v, i) => v + (b[i] - v) * t); };
  for (let i = 0; i < P.count; i += 3) {
    const t = [leer(i), leer(i + 1), leer(i + 2)], arriba = t.map(v => alto(v) > 0), n = arriba.filter(Boolean).length, diente = !esDiente || esDiente(t), l = si => esDiente && diente ? (si ? 1 : -1) : 0;
    if (n % 3 === 0 || !diente) { tri(l(n === 3), ...t); continue; }
    const k = arriba.indexOf(n === 1), a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3], ab = cruce(a, b), ac = cruce(a, c);
    tri(l(n === 1), a, ab, ac); tri(l(n !== 1), ab, b, c); tri(l(n !== 1), ab, c, ac);
  }
  const g = new THREE.BufferGeometry(); for (const k in sal) g.setAttribute(k, new THREE.Float32BufferAttribute(sal[k], k === 'uv' ? 2 : 3));
  if (esDiente) g.setAttribute('lado', new THREE.Float32BufferAttribute(lado, 1));
  g.computeBoundingBox(); return g;
}

/** Altura, en metros, de un perfil visto de costado: [[z, y], ...] de atrás hacia adelante, en fracciones de la altura. */
const perfil = (puntos, H) => { const f = alturaLabio(puntos, H); return (x, z) => f(z); };

/** Reconoce por el color de la textura los dientes que vienen pegados arriba con abajo, dentro de las franjas `fundidos` [[x0, x1], ...]. */
function buscarDientes(imagen, H, { fundidos = [], bisagra }) {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(imagen, 0, 0, 1024, 1024); const px = g.getImageData(0, 0, 1024, 1024).data;
  return t => {
    const m = i => (t[0][i] + t[1][i] + t[2][i]) / 3, x = m(0) / H; if (m(2) < bisagra * H || !fundidos.some(([a, b]) => x > a && x < b)) return false;
    const q = 4 * (Math.min(1023, Math.max(0, Math.floor((1 - m(7)) * 1024))) * 1024 + Math.min(1023, Math.max(0, Math.floor(m(6) * 1024)))), rgb = [px[q], px[q + 1], px[q + 2]], alto = Math.max(...rgb);
    return rgb[1] > 90 && (alto - Math.min(...rgb)) / alto < .45; // claro y poco saturado; piel y paladar no lo son
  };
}

/**
 * Mandíbula para una boca que ya viene modelada abierta, con dientes e interior: baja lo que está debajo de la curva `linea`
 * girando sobre `bisagra` (z de las comisuras). La piel cede de a poco hasta `menton`; los dientes de `fundidos` se separan.
 * Con `cerrada`, la boca viene con los labios juntos: se corta entera por la curva y cada labio va con su mandíbula.
 */
function hacerMandibula(geo, H, { linea, menton, bisagra, abre = .2, borde = .006 }) {
  const P = geo.attributes.position, L = geo.attributes.lado, labio = alturaLabio(linea, H), d = new Float32Array(P.count * 3), zh = bisagra * H, yb = menton * H, c = Math.cos(-abre), s = Math.sin(-abre);
  for (let i = 0; i < P.count; i++) {
    const y = P.getY(i), dz = P.getZ(i) - zh, l = labio(P.getX(i)); if (dz <= 0 || y <= yb) continue;
    const lado = L.getX(i), w = (lado ? (lado < 0 ? 1 : 0) : suave(.5 + (l - y) / (2 * borde * H))) * suave((y - yb) / ((l - yb) * .7)) * suave(dz / (.03 * H)), dy = y - l;
    d[i * 3 + 1] = (dy * c + dz * s - dy) * w; d[i * 3 + 2] = (-dy * s + dz * c - dz) * w;
  }
  geo.deleteAttribute('lado'); geo.morphAttributes.position = [new THREE.Float32BufferAttribute(d, 3)]; geo.morphTargetsRelative = true;
}

/**
 * Mandíbula entera de una calavera, con la rama que sube hasta el pómulo: gira rígida sobre su articulación, como la de verdad.
 * `corte` y `bajo` son los perfiles de arriba y de abajo (ver perfil): el corte sigue los dientes, pasa por el hueco de la mejilla y sube por detrás hasta la articulación;
 * `bajo` deja afuera el cuello y la ropa. `bisagra` es [z, y]. No mueve nada que esté detrás del primer punto de `corte` ni a más de `ancho` del centro.
 */
function hacerQuijada(geo, H, { quijada: { corte, bajo, bisagra }, ancho = .07, abre = .22 }) {
  const P = geo.attributes.position, d = new Float32Array(P.count * 3), arriba = perfil(corte, H), abajo = perfil(bajo, H), [zh, yh] = bisagra.map(v => v * H), c = Math.cos(-abre), s = Math.sin(-abre);
  for (let t = 0; t < P.count; t += 3) { // por triángulo entero, como en hacerBoca
    let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { x += P.getX(t + k) / 3; y += P.getY(t + k) / 3; z += P.getZ(t + k) / 3; }
    if (z < corte[0][0] * H || Math.abs(x) > ancho * H || y > arriba(x, z) || y < abajo(x, z)) continue;
    for (let i = t; i < t + 3; i++) { const dy = P.getY(i) - yh, dz = P.getZ(i) - zh; d[i * 3 + 1] = dy * c + dz * s - dy; d[i * 3 + 2] = -dy * s + dz * c - dz; }
  }
  geo.morphAttributes.position = [new THREE.Float32BufferAttribute(d, 3)]; geo.morphTargetsRelative = true;
}

/** Levanta las comisuras `sonrisa` (fracción de la altura) y devuelve la línea de los labios corregida. */
function sonreir(geo, H, { linea, sonrisa }) {
  const P = geo.attributes.position, labio = alturaLabio(linea, H), sube = x => sonrisa * suave((Math.abs(x) - .03) / .13);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); if (P.getZ(i) > 0) P.setY(i, y + sube(x / H) * H * Math.exp(-(((y - labio(x)) / (.045 * H)) ** 2)) * suave(P.getZ(i) / (.05 * H))); }
  return linea.map(([x, y]) => [x, y + sube(x)]);
}

/**
 * Dos filas de colmillos de punta redondeada a lo largo de los labios; los de abajo bajan con la mandíbula y encajan entre los de arriba.
 * `dientes`: { paso, largo } en fracciones de la altura. Se achican hacia las comisuras, donde la boca abre menos.
 */
function hacerDientes(geo, H, { linea, bisagra, abre, dientes: { paso, largo } }) {
  const P = geo.attributes.position, I = geo.attributes.skinIndex, W = geo.attributes.skinWeight, labio = alturaLabio(linea, H), zh = bisagra * H, borde = [];
  for (let k = -80; k <= 80; k++) { // perfil del labio visto desde arriba: el punto más saliente para cada x
    const x = k * .002 * H; let v = -1; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i) - x) < .006 * H && Math.abs(P.getY(i) - labio(x)) < .006 * H && (v < 0 || P.getZ(i) > P.getZ(v))) v = i;
    if (v >= 0 && P.getZ(v) > zh) borde.push({ x, z: P.getZ(v), v });
  }
  for (const c of borde) c.zs = borde.filter(d => Math.abs(d.x - c.x) < .013 * H).reduce((a, d, _, l) => a + d.z / l.length, 0);
  const arco = [0]; for (let i = 1; i < borde.length; i++) arco.push(arco[i - 1] + Math.hypot(borde[i].x - borde[i - 1].x, borde[i].zs - borde[i - 1].zs));
  const pos = [], mor = [], col = [], si = [], sw = [], idx = [], ANILLOS = 7, LADOS_D = 8, c = Math.cos(-abre), s = Math.sin(-abre), azar = n => { const v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
  for (const abajo of [0, 1]) for (let n = 0, a = paso * H * (abajo ? 1 : .5); a < arco.at(-1); n++, a += paso * H) {
    const i = Math.min(borde.length - 2, Math.max(1, arco.findIndex(v => v >= a))), b = borde[i], tx = borde[i + 1].x - borde[i - 1].x, tz = borde[i + 1].zs - borde[i - 1].zs, l = Math.hypot(tx, tz), ux = tx / l, uz = tz / l;
    const f = suave((b.zs - zh) / (.09 * H)), r = azar(n + abajo * 50), alto = Math.min(largo * H * (.12 + .88 * f) * (.8 + .4 * r) * (abajo ? .9 : 1), abajo ? (b.zs - zh) * Math.sin(abre) * .8 : Infinity), ancho = paso * H * (.46 + .08 * r), hondo = ancho * .55, dentro = hondo + (.004 + .016 * (1 - f)) * H; if (b.zs < zh + .03 * H) continue;
    const ox = b.x + uz * dentro, oz = b.zs - ux * dentro, l0 = labio(b.x), inclina = (azar(n * 3 + abajo) - .5) * .25 * alto, w = suave((b.zs - zh) / (.03 * H)), base = pos.length / 3; // (uz, -ux) apunta hacia adentro
    for (let j = 0; j <= ANILLOS; j++) for (let k = 0; k < LADOS_D; k++) {
      const t = j / ANILLOS, g = Math.max(.001, (1 - t ** 1.9) ** .6), ang = k / LADOS_D * 2 * Math.PI, e = Math.cos(ang) * ancho * g + inclina * t * t, d = Math.sin(ang) * hondo * g, sg = abajo ? 1 : -1;
      const x = ox + ux * e - uz * d, z = oz + uz * e + ux * d, y = l0 - sg * .006 * H + sg * t * (alto + .006 * H), dy = y - l0, dz = z - zh, y0 = abajo ? l0 - .006 * H : y; // los de abajo crecen al abrir: cerrada, no atraviesan los cachetes
      pos.push(x, y0, z); mor.push(0, y - y0 + abajo * (dy * c + dz * s - dy) * w, abajo * (-dy * s + dz * c - dz) * w);
      const m = suave((t - .08) / .4); col.push(.42 + .53 * m, .27 + .63 * m, .25 + .54 * m); // la raíz, más oscura
      for (let q = 0; q < 4; q++) { si.push(I.getComponent(b.v, q)); sw.push(W.getComponent(b.v, q)); }
      if (j < ANILLOS) { const p = base + j * LADOS_D, k2 = (k + 1) % LADOS_D, cara = [p + k, p + k2, p + LADOS_D + k, p + k2, p + LADOS_D + k2, p + LADOS_D + k]; idx.push(...cara); }
    }
  }
  const g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', pos, 3], ['color', col, 3], ['skinWeight', sw, 4]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setIndex(idx); g.computeVertexNormals(); g.morphAttributes.position = [new THREE.Float32BufferAttribute(mor, 3)]; g.morphTargetsRelative = true; return g;
}

/** Tiñe de bordó el interior de una boca que venía cerrada: las caras casi horizontales pegadas a la línea de los labios. */
function pintarInterior(geo, H, { linea, bisagra }) {
  const P = geo.attributes.position, labio = alturaLabio(linea, H), col = new Float32Array(P.count * 3).fill(1), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let t = 0; t < P.count; t += 3) {
    a.fromBufferAttribute(P, t); b.fromBufferAttribute(P, t + 1); c.fromBufferAttribute(P, t + 2);
    const x = (a.x + b.x + c.x) / 3, y = (a.y + b.y + c.y) / 3 - labio(x), z = (a.z + b.z + c.z) / 3;
    if (z < (bisagra - .01) * H || y < -.03 * H || y > .012 * H) continue;
    if (Math.abs(b.sub(a).cross(c.sub(a)).normalize().y) > .6) for (let i = t; i < t + 3; i++) col.set([.3, .05, .04], i * 3);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
}

/** Las mismas caras de la cabeza vistas por dentro, en oscuro: entre los dientes separados no se ve el fondo de la escena. */
function interiorOscuro(geo, H, { menton }) {
  const P = geo.attributes.position, g = new THREE.BufferGeometry(), caras = [];
  for (let t = 0; t < P.count; t += 3) if ([t, t + 1, t + 2].every(i => P.getY(i) > menton * H)) caras.push(t, t + 1, t + 2);
  for (const k of ['position', 'skinIndex', 'skinWeight']) g.setAttribute(k, geo.attributes[k]);
  g.setIndex(caras); g.morphAttributes.position = geo.morphAttributes.position; g.morphTargetsRelative = true; return g;
}

/** Tapas oscuras del corte de la boca, una fija arriba y otra que baja con la mandíbula: se ve el interior sin que nada asome por fuera. */
function taparBoca(geo, yl) {
  const P = geo.attributes.position, M = geo.morphAttributes.position[0], I = geo.attributes.skinIndex, W = geo.attributes.skinWeight, bordes = [];
  for (let t = 0; t < P.count; t += 3) {
    const e = [t, t + 1, t + 2].filter(i => Math.abs(P.getY(i) - yl) < 1e-5);
    if (e.length === 2 && e.some(i => M.getY(i) || M.getZ(i))) bordes.push(e);
  }
  const todos = bordes.flat(), prom = (A, k) => todos.reduce((a, i) => a + A.getComponent(i, k), 0) / todos.length, cx = prom(P, 0);
  const fondo = s => todos.filter(i => s * (P.getX(i) - cx) > 0).reduce((a, i) => P.getZ(i) < P.getZ(a) ? i : a); bordes.push([fondo(1), fondo(-1)]); // cierra por detrás
  const pos = [], mor = [], si = [], sw = [];
  for (const mueve of [0, 1]) for (const e of bordes) for (const i of [...e, -1]) {
    for (let k = 0; k < 3; k++) { pos.push(i < 0 ? prom(P, k) : P.getComponent(i, k)); mor.push(mueve * (i < 0 ? prom(M, k) : M.getComponent(i, k))); }
    const v = i < 0 ? e[0] : i; for (let k = 0; k < 4; k++) { si.push(I.getComponent(v, k)); sw.push(W.getComponent(v, k)); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  g.morphAttributes.position = [new THREE.Float32BufferAttribute(mor, 3)]; g.morphTargetsRelative = true; return g;
}

/**
 * Boca: agrega a la malla un morph que baja la mandíbula girándola sobre una bisagra detrás de la boca.
 * Todo en fracciones de la altura: `linea` es la comisura (lo de abajo se mueve), `menton` el límite inferior,
 * `ancho` la mitad del ancho de la boca, `fondo` cuánto de la cabeza, desde el frente hacia atrás, entra en la mandíbula, `abre` el ángulo máximo.
 * `tapas` cierra el corte con su propio contorno en vez de una esfera, para cabezas angostas.
 * `comisura` [x donde la boca abre del todo, x donde termina, alto de los dientes de abajo]: las puntas quedan unidas y se ve una sola boca, no dos mitades.
 * Con ?boca en la URL las bocas quedan abiertas del todo, para ajustar esto.
 */
function hacerBoca(geo, J, H, { linea, menton, ancho = .1, fondo = .6, abre = .35, comisura }) {
  const P = geo.attributes.position, cx = J.head.x, yl = linea * H, yb = menton * H;
  let frente = -Infinity; for (let i = 0; i < P.count; i++) if (Math.abs(P.getX(i) - cx) < ancho * H && P.getY(i) > yb && P.getY(i) < yl) frente = Math.max(frente, P.getZ(i));
  const atras = J.head.z, zc = frente - (frente - atras) * fondo, zh = atras, d = new Float32Array(P.count * 3); let medio = 0;
  // La malla no comparte vértices entre triángulos: se decide por triángulo entero, así la mandíbula se despega y abre un hueco en vez de estirarse.
  for (let t = 0; t < P.count; t += 3) {
    let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { x += P.getX(t + k) / 3; y += P.getY(t + k) / 3; z += P.getZ(t + k) / 3; }
    if (y > yl || y < yb || z < zc || Math.abs(x - cx) > ancho * H) continue;
    const c = Math.cos(-abre), s = Math.sin(-abre); medio = Math.max(medio, Math.abs(x - cx));
    for (let i = t; i < t + 3; i++) { const dy = P.getY(i) - yl, dz = P.getZ(i) - zh; const w = !comisura ? 1 : Math.max(1 - suave((Math.abs(P.getX(i)) / H - comisura[0]) / (comisura[1] - comisura[0])), suave(-dy / (comisura[2] * H)));
      d[i * 3 + 1] = (dy * c + dz * s - dy) * w; d[i * 3 + 2] = (-dy * s + dz * c - dz) * w; }
  }
  geo.morphAttributes.position = [new THREE.Float32BufferAttribute(d, 3)]; geo.morphTargetsRelative = true;
  // el interior de la boca: oscuro, escondido dentro de la cabeza mientras está cerrada
  const r = Math.min(medio * .85, (frente - atras) * .45);
  return { centro: new THREE.Vector3(cx, yl - r * .35, frente - r * 1.15), r };
}

/**
 * Sustituye la malla de `gltf` por `objeto` conservando esqueleto y clips.
 * Devuelve (como promesa: cede el hilo mientras calcula) { clips, escala }: la velocidad de marcha hay que multiplicarla por `escala`.
 */
export async function adaptar(gltf, { objeto, material }, { altura = 1.5, ajuste, boca } = {}) {
  const raiz = gltf.scene, hueso = {}, viejas = []; raiz.updateMatrixWorld(true);
  raiz.traverse(o => { if (o.isBone) hueso[o.name] = o; else if (o.isMesh) viejas.push(o); });
  let geo = unir(objeto, altura); const curva = Array.isArray(boca?.linea), quijada = boca?.quijada; if (quijada) boca = { ...boca, menton: Math.min(...quijada.bajo.map(q => q[1])) };
  if (boca?.sonrisa) boca = { ...boca, linea: sonreir(geo, altura, boca) };
  if (boca) geo = cortarBoca(geo, quijada ? perfil(quijada.corte, altura) : alturaLabio(boca.linea, altura), curva && (boca.cerrada ? () => true : buscarDientes(material.map.image, altura, boca)));
  if (ajuste?.corte) geo = separarBrazos(geo, altura, ajuste.corte);
  await respiro(); const vx = voxelizar(geo, altura); await respiro(); const J = await medir(geo, vx, altura, ajuste), nombres = await pesar(geo, vx, J, altura, ajuste); geo.deleteAttribute('parte');
  for (const n of nombres) if (!hueso[n]) throw new Error(`el esqueleto base no tiene el hueso "${n}"`);
  const hueco = boca && (quijada ? hacerQuijada(geo, altura, boca) : curva ? hacerMandibula(geo, altura, boca) : hacerBoca(geo, J, altura, boca));

  // reposo original
  const P = n => hueso[n].getWorldPosition(new THREE.Vector3()), base = {}, giro = {}, caderaAntes = hueso.hips.position.clone();
  for (const n of nombres) { base[n] = P(n); giro[n] = hueso[n].getWorldQuaternion(new THREE.Quaternion()); }
  const piernaAntes = base.thighL.distanceTo(base.shinL) + base.shinL.distanceTo(base.footL);
  const hijo = { upperarm: 'forearm', forearm: 'hand', hand: 'dedos', thigh: 'shin', shin: 'foot' };

  // coloca los huesos sobre la malla, en la pose en que venga (T, A o brazos caídos)
  raiz.traverse(o => { // padres antes que hijos
    if (!o.isBone || !nombres.includes(o.name)) return;
    const n = o.name, S = n.at(-1), h = hijo[n.slice(0, -1)], q = giro[n].clone();
    if (h) {
      const eje = new THREE.Vector3(0, 1, 0).applyQuaternion(giro[n]); // en los huesos de Blender, +Y va a lo largo
      q.premultiply(new THREE.Quaternion().setFromUnitVectors(eje, J[h + S].clone().sub(J[n]).normalize()));
    }
    o.parent.updateWorldMatrix(true, false);
    o.position.copy(o.parent.worldToLocal(J[n].clone()));
    o.quaternion.copy(o.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q)); o.updateMatrixWorld(true);
  });
  if (boca?.cerrada) { pintarInterior(geo, altura, boca); material.vertexColors = true; }
  const malla = new THREE.SkinnedMesh(geo, material); malla.name = 'MallaAdaptada'; raiz.add(malla);
  malla.bind(new THREE.Skeleton(nombres.map(n => hueso[n])), new THREE.Matrix4());
  if (curva || quijada || boca?.tapas) {
    const dentro = curva || !!quijada, o = new THREE.SkinnedMesh(dentro ? interiorOscuro(geo, altura, boca) : taparBoca(geo, boca.linea * altura), new THREE.MeshBasicMaterial({ color: '#120806', side: dentro ? THREE.BackSide : THREE.DoubleSide, polygonOffset: dentro, polygonOffsetFactor: 4, polygonOffsetUnits: 4 }));
    o.name = 'InteriorBoca'; raiz.add(o); o.bind(malla.skeleton, new THREE.Matrix4());
  } else if (hueco) { const o = new THREE.Mesh(new THREE.SphereGeometry(hueco.r, 16, 12), new THREE.MeshBasicMaterial({ color: '#120806' })); o.name = 'InteriorBoca'; hueso.head.add(o); o.position.copy(hueso.head.worldToLocal(hueco.centro.clone())); }
  if (boca?.dientes) {
    const o = new THREE.SkinnedMesh(hacerDientes(geo, altura, boca), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, side: THREE.DoubleSide }));
    o.name = 'Dientes'; raiz.add(o); o.bind(malla.skeleton, new THREE.Matrix4());
  }
  for (const n of ['MallaAdaptada', 'InteriorBoca']) { await respiro(); const m = raiz.getObjectByName(n); if (m?.isSkinnedMesh) m.geometry = soldar(m.geometry); }
  for (const m of viejas) { m.removeFromParent(); m.geometry.dispose(); for (const x of [m.material].flat()) x.dispose(); }

  // los clips conservan los giros; solo la cadera se desplaza, en proporción al largo de pierna
  const pierna = (['L', 'R'].reduce((a, S) => a + J['thigh' + S].distanceTo(J['shin' + S]) + J['shin' + S].distanceTo(J['foot' + S]), 0)) / 2, escala = pierna / piernaAntes;
  const alza = (J.footL.y + J.footR.y) / 2 + pierna - J.thighL.y; // al enderezar las piernas, los pies siguen en el suelo
  const cadera = hueso.hips.parent.worldToLocal(J.hips.clone().add(new THREE.Vector3(0, alza, 0)));
  // brazos: se quita la apertura del personaje base (que esquivaba su cuerpo) para que cuelguen verticales
  const caida = {}; for (const [S] of LADOS) caida['upperarm' + S] = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0).applyQuaternion(giro['upperarm' + S].clone().invert()));
  const q = new THREE.Quaternion();
  const clips = gltf.animations.map(c => {
    c = c.clone(); c.tracks = c.tracks.filter(t => t.name.endsWith('.quaternion') || t.name === 'hips.position');
    for (const t of c.tracks) {
      const n = t.name.split('.')[0], a = caida[n], b = caida[n.replace('forearm', 'upperarm')]; if (!b) continue;
      for (let i = 0; i < t.values.length; i += 4) {
        q.fromArray(t.values, i); if (a) q.multiply(a); else q.premultiply(b.clone().invert()); // el antebrazo lo compensa
        q.toArray(t.values, i);
      }
    }
    for (const t of c.tracks) if (t.name === 'hips.position') for (let i = 0; i < t.values.length; i++) {
      const e = 'xyz'[i % 3]; t.values[i] = cadera[e] + (t.values[i] - caderaAntes[e]) * escala;
    }
    return c;
  });
  return { clips, escala, articulaciones: J };
}
