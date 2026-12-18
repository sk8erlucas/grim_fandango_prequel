import * as THREE from 'three';
// Pueblo nocturno original. Unidades en metros; cajas de colision en planta (x0,x1,z0,z1).
export function crearPueblo(scene) {
  let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  const cajas = [];
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, ...o });
  const luz = (c, i) => mat(c, { emissive: c, emissiveIntensity: i });
  const M = { madera: mat('#4b2f27'), teja: mat('#9a4a35'), hierro: mat('#1d2a33', { roughness: .5 }), vid: luz('#ffbf5e', 1.5), vidOsc: mat('#1b2c3f', { roughness: .25 }), piedra: mat('#7d7f86'), flor: mat('#f09a1a'), hoja: mat('#2f5b41'), foco: luz('#ffd48a', 4) };
  const add = (g, m, x, y, z, p = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, d, ...r) => add(new THREE.BoxGeometry(w, h, d), ...r);

  scene.background = new THREE.Color('#14243b'); scene.fog = new THREE.Fog('#14243b', 14, 42);
  scene.add(new THREE.HemisphereLight('#7fa6d8', '#3a2c35', 1.1));
  const luna = new THREE.DirectionalLight('#a9c8ff', 1.7); luna.position.set(-7, 12, 8); luna.castShadow = true;
  luna.shadow.mapSize.set(2048, 2048); luna.shadow.normalBias = .03;
  Object.assign(luna.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 40 }); scene.add(luna);
  add(new THREE.SphereGeometry(1.5, 32, 16), new THREE.MeshBasicMaterial({ color: '#f5ecd0', fog: false }), 7, 15, -38).castShadow = false;
  const est = []; for (let i = 0; i < 500; i++) { const a = rnd() * 6.28, h = .12 + rnd() * .9; est.push(Math.cos(a) * 70 * Math.cos(h), 70 * Math.sin(h), Math.sin(a) * 70 * Math.cos(h)); }
  scene.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(est, 3)), new THREE.PointsMaterial({ color: '#cfe0ff', size: 1.6, sizeAttenuation: false, fog: false })));

  // empedrado
  add(new THREE.BoxGeometry(40, .2, 40), mat('#2c2f3a'), 0, -.14, 0);
  const n = 46, adoq = new THREE.InstancedMesh(new THREE.BoxGeometry(.45, .08, .31), mat('#ffffff', { roughness: .65 }), n * 70);
  const m4 = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0, k = 0; i < n; i++) for (let j = 0; j < 70; j++, k++) {
    m4.makeRotationY((rnd() - .5) * .06).setPosition((i - n / 2) * .48 + (j % 2) * .24, -.045 + rnd() * .006, (j - 32) * .34); adoq.setMatrixAt(k, m4);
    adoq.setColorAt(k, c.set('#6d6a78').offsetHSL((rnd() - .5) * .05, 0, (rnd() - .5) * .09));
  }
  adoq.receiveShadow = true; scene.add(adoq);

  // casas: frente hacia +z local
  function casa(x, z, rot, w, h, color, puerta) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g); const d = 3;
    box(w, h, d, mat(color), 0, h / 2, -d / 2, g); box(w + .06, .55, .12, M.piedra, 0, .275, .02, g); box(w + .2, .16, .4, M.teja, 0, h + .05, .05, g);
    for (let i = 0; i < w / .3 - 1; i++) { const t = add(new THREE.CylinderGeometry(.13, .13, .5, 8, 1), M.teja, -w / 2 + .2 + i * .3, h + .16, .05, g); t.rotation.x = 1.75; }
    const pz = .04; box(1.1, 2.2, .14, M.madera, 0, 1.1, pz, g); box(.9, 2.05, .16, mat(puerta), 0, 1.03, pz + .02, g);
    add(new THREE.SphereGeometry(.04, 12, 8), M.foco, .33, 1.05, pz + .13, g);
    const cols = w > 4.5 ? [-1.65, 1.65] : [-1.35, 1.35];
    for (let y = 1.6; y < h - .7; y += 1.75) for (const vx of y > 2 ? [...cols, 0] : cols) {
      box(.92, 1.12, .1, M.madera, vx, y, pz, g); box(.74, .94, .12, rnd() > .4 ? M.vid : M.vidOsc, vx, y, pz + .01, g);
      box(.05, .94, .15, M.madera, vx, y, pz + .01, g); box(.74, .05, .15, M.madera, vx, y, pz + .01, g);
      if (y > 2) { box(1.1, .05, .36, M.hierro, vx, y - .62, .2, g); for (let k = 0; k < 8; k++) box(.02, .3, .02, M.hierro, vx - .5 + k * .143, y - .46, .36, g); box(1.06, .03, .03, M.hierro, vx, y - .31, .36, g); }
      else { box(.9, .16, .22, M.teja, vx, y - .66, .14, g); for (let k = 0; k < 7; k++) add(new THREE.IcosahedronGeometry(.07 + rnd() * .03, 1), k % 3 ? M.flor : M.hoja, vx - .38 + k * .127, y - .53, .16, g); }
    }
  }
  casa(-5.1, -4.6, 0, 4.8, 5.4, '#c96f4a', '#1f6f73'); casa(0, -5, 0, 5, 6.6, '#2f7f86', '#b8432f'); casa(5.1, -4.6, 0, 4.8, 4.9, '#d39a3c', '#4a2e52');
  casa(-9.4, -1.6, Math.PI / 2, 5, 5.8, '#7b4a6d', '#d39a3c'); casa(-9.4, 3.8, Math.PI / 2, 5, 4.6, '#3c8f7a', '#7a2f3a');
  casa(9.4, -1.6, -Math.PI / 2, 5, 6.2, '#b9524a', '#23485c'); casa(9.4, 3.8, -Math.PI / 2, 5, 4.8, '#4a6fa0', '#c9772e');
  // faroles
  for (const [x, z] of [[-3.4, -2.9], [3.4, -2.9], [-6.6, 4.6], [6.6, 4.6]]) {
    add(new THREE.CylinderGeometry(.05, .08, 3, 12), M.hierro, x, 1.5, z); add(new THREE.CylinderGeometry(.17, .22, .25, 12), M.hierro, x, .12, z);
    add(new THREE.SphereGeometry(.16, 20, 14), M.foco, x, 3.12, z).castShadow = false; add(new THREE.ConeGeometry(.26, .2, 12), M.hierro, x, 3.36, z);
    const l = new THREE.PointLight('#ffb558', 16, 9, 1.7); l.position.set(x, 3.0, z + .1); scene.add(l); cajas.push([x - .2, x + .2, z - .2, z + .2]);
  }
  // buzon: el primer objeto con el que se podria interactuar
  add(new THREE.CylinderGeometry(.26, .28, 1.05, 24), mat('#d2452f', { roughness: .45 }), 1.9, .525, -3.9); add(new THREE.SphereGeometry(.27, 24, 10, 0, 6.3, 0, 1.6), mat('#d2452f', { roughness: .45 }), 1.9, 1.05, -3.9); box(.3, .05, .06, M.hierro, 1.9, .88, -3.64); cajas.push([1.6, 2.2, -4.3, -3.6]);
  // aljibe con flores
  add(new THREE.CylinderGeometry(.75, .82, .75, 28), M.piedra, -5.2, .375, .6); add(new THREE.CylinderGeometry(.62, .62, .02, 28), M.vidOsc, -5.2, .765, .6);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; add(new THREE.IcosahedronGeometry(.085 + rnd() * .03, 1), i % 4 ? M.flor : M.hoja, -5.2 + Math.cos(a) * .72, .79, .6 + Math.sin(a) * .72); }
  cajas.push([-6.05, -4.35, -.25, 1.45]);
  // banco y cajas de cartas
  box(1.7, .08, .5, M.madera, 6.2, .46, .2); box(1.7, .4, .07, M.madera, 6.2, .85, -.05); for (const s of [-.7, .7]) box(.08, .46, .45, M.hierro, 6.2 + s, .23, .2); cajas.push([5.3, 7.1, -.15, .5]);
  // guirnaldas de luces entre casas
  for (const [a, b] of [[[-7, 4.6, -3.5], [7, 4.4, -3.5]], [[-8.4, 4.4, 2], [8.4, 4.6, 1]]]) {
    const curva = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3((a[0] + b[0]) / 2, 2.9, (a[2] + b[2]) / 2), new THREE.Vector3(...b));
    add(new THREE.TubeGeometry(curva, 50, .012, 5), M.hierro, 0, 0, 0);
    const cs = ['#ff8a5c', '#ffd27a', '#6fd6c8'].map(k => luz(k, 2.2));
    curva.getSpacedPoints(24).forEach((p, i) => add(new THREE.SphereGeometry(.05, 12, 8), cs[i % 3], p.x, p.y - .06, p.z).castShadow = false);
  }
  const R = .24;
  return { choca: p => p.x < -8.9 || p.x > 8.9 || p.z < -4.2 || p.z > 8 || cajas.some(([a, b, c, d]) => p.x > a - R && p.x < b + R && p.z > c - R && p.z < d + R) };
}
