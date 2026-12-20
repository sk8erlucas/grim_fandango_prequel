import * as THREE from 'three';
/** Aire caliente: un plano que vuelve a dibujar lo que tiene detrás, ondulado, con unas hebras tibias apenas visibles. */
export function crearCalor(scene, { x, y, z, ancho = 1.2, alto = 2 }) {
  let fondo = null; const res = new THREE.Vector2(), ahora = new THREE.Vector2();
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, uniforms: { t: { value: 0 }, fondo: { value: null }, res: { value: res } },
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 u; uniform float t; uniform sampler2D fondo; uniform vec2 res;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){
        float borde = smoothstep(0., .3, u.x) * smoothstep(1., .7, u.x), m = borde * smoothstep(0., .06, u.y) * pow(1. - u.y, .8);
        vec2 p = vec2(u.x * 5., u.y * 5. - t * 1.5);
        float a = n(p) + .5 * n(p * 2.1 + 7.), b = n(p * .9 + vec2(20., t * .2)) + .5 * n(p * 2. + 40.);
        vec3 c = texture2D(fondo, gl_FragCoord.xy / res + (vec2(a, b) - .75) * m * vec2(.016, .010)).rgb;
        float hebra = smoothstep(.12, .0, abs(n(vec2(u.x * 6. + sin(u.y * 5. - t * 1.3) * .5, u.y * 1.6 - t * .7)) - .5));
        gl_FragColor = vec4(c + vec3(1., .55, .25) * hebra * m * .075, 1.);
      }`,
  });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), mat); o.position.set(x, y + alto / 2, z); o.renderOrder = 10; scene.add(o);
  o.onBeforeRender = r => { // copia lo ya dibujado en pantalla
    r.getDrawingBufferSize(ahora);
    if (!fondo || !ahora.equals(res)) { fondo?.dispose(); res.copy(ahora); fondo = new THREE.FramebufferTexture(res.x, res.y); mat.uniforms.fondo.value = fondo; }
    r.copyFramebufferToTexture(fondo);
  };
  return { actualizar(t, camara) { mat.uniforms.t.value = t; o.rotation.y = Math.atan2(camara.position.x - x, camara.position.z - z); } };
}
