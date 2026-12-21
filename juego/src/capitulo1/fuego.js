import * as THREE from 'three';
/**
 * Fuego visto por la boca de la caldera: llamas que suben, más oscuras hacia el borde, y un resplandor suave en la puerta.
 * (x, y, z) es el fondo del hueco, donde van las llamas; `boca`, la z de la cara de la puerta, donde va el resplandor.
 */
export function crearFuego(scene, { x, y, z, r = .24, achatado = .8, boca = z + .15 }) {
  const ruido = `float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 17.; a *= .5; } return s; }`;
  const llamas = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, uniforms: { t: { value: 0 }, brillo: { value: 1 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 u; uniform float t, brillo; ${ruido}
      void main(){
        vec2 c = u * 2. - 1.; float d = length(c), borde = smoothstep(1., .9, d);
        vec2 p = vec2(c.x * 2.2, c.y * 1.6 - t * 1.7);
        p.x += (fbm(p * .8 + vec2(0., t * .4)) - .5) * 1.1;              // las llamas se tuercen
        float f = fbm(p * 1.4) * (1.25 - (c.y * .5 + .5) * 1.05);           // más fuego abajo
        f = smoothstep(.18, .85, f) * (1. - smoothstep(.55, 1., d) * .7);  // el borde de la mirilla queda en sombra
        vec3 col = mix(vec3(.25, .02, 0.), vec3(1., .28, .03), smoothstep(.0, .45, f));
        col = mix(col, vec3(1., .78, .35), smoothstep(.5, .9, f)); col = mix(col, vec3(1., .96, .8), smoothstep(.85, 1., f));
        float brasas = smoothstep(.8, 1., n(c * 9. + vec2(0., -t * 3.))) * smoothstep(.2, -.6, c.y) * .8;
        gl_FragColor = vec4((col * (.35 + 1.6 * f) + vec3(1., .45, .1) * brasas) * brillo, borde);
      }`,
  });
  const mirilla = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2 * achatado), llamas); mirilla.position.set(x, y, z); scene.add(mirilla);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(r * 3.4, r * 3), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 u; uniform float k; void main(){ float d = length((u - .5) * vec2(1., 1.15)) * 2.; gl_FragColor = vec4(vec3(1., .42, .12) * pow(max(0., 1. - d), 2.6) * .22 * k, 1.); }',
  })); halo.position.set(x, y, boca + .01); halo.renderOrder = 11; scene.add(halo);
  return { actualizar(t, f) { llamas.uniforms.t.value = t; llamas.uniforms.brillo.value = .92 + f * .12; halo.material.uniforms.k.value = .85 + f * .3; } };
}

/** Gota de aceite: se junta bajo el caño, se estira, cae y salpica el charco. */
export function crearGoteo(scene, material, { x, y, z, piso = .006, ciclo = 2.6 }) {
  const perfil = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI; perfil.push(new THREE.Vector2(Math.sin(a) * (1 - Math.cos(a)) * .5 + .001, -(1 - Math.cos(a)) * 1.1)); } // lágrima con la punta arriba
  const g = new THREE.Group(), gota = new THREE.Mesh(new THREE.LatheGeometry(perfil, 18), material), anillo = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 32), new THREE.MeshBasicMaterial({ color: '#c9b9a0', transparent: true, depthWrite: false }));
  const chispas = Array.from({ length: 4 }, () => new THREE.Mesh(new THREE.SphereGeometry(.006, 6, 4), material));
  anillo.rotation.x = -Math.PI / 2; anillo.position.set(x, piso + .002, z); g.add(gota, anillo, ...chispas); scene.add(g);
  const R = .022, cae = Math.sqrt(2 * (y - piso) / 9.8), junta = ciclo - cae - .5; let antes = 0;
  return {
    grupo: g,
    /** Devuelve true en el cuadro en que la gota toca el charco. */
    actualizar(t) {
      const s = t % ciclo, toca = antes < junta + cae && s >= junta + cae; antes = s; gota.visible = s < junta + cae; anillo.visible = s >= junta + cae; for (const c of chispas) c.visible = anillo.visible;
      if (s < junta) { // crece colgada y tiembla un poco
        const k = s / junta, e = .25 + .75 * k ** .7; gota.position.set(x, y, z); gota.scale.set(R * e, R * e * (1 + .5 * k ** 3) * (1 + Math.sin(s * 30) * .03 * k), R * e);
      } else if (s < junta + cae) { // cae acelerando y se alarga con la velocidad
        const q = s - junta, v = 9.8 * q; gota.position.set(x, y - 4.9 * q * q, z); gota.scale.set(R * .85, R * (1.3 + v * .12), R * .85);
      } else { // salpica: un anillo que se abre y unas gotitas que saltan
        const q = (s - junta - cae) / .5; anillo.scale.setScalar(.01 + q * .09); anillo.material.opacity = .45 * (1 - q);
        chispas.forEach((c, i) => { const a = i * 1.7 + 1, w = q * .5; c.position.set(x + Math.cos(a) * w * .14, piso + Math.max(0, 1.1 * w - 4.9 * w * w) * .9, z + Math.sin(a) * w * .14); c.visible = q < .8; });
      }
      return toca;
    },
  };
}
