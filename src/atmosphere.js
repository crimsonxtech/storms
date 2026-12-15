import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  BufferGeometry,
  Float32BufferAttribute,
  Points,
  ShaderMaterial,
  AdditiveBlending,
  Mesh,
  PlaneGeometry,
} from 'three'

// A shallow pool of reflected glints below the photographed waterline.
// The plate stays in the DOM, independent of GPU availability.
export function atmosphere(root, motion) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false })
  if (!context) return
  const renderer = new WebGLRenderer({ canvas, context, alpha: true })
  canvas.ariaHidden = 'true'
  root.append(canvas)
  const camera = new PerspectiveCamera(42, 1, 0.1, 32)
  const scene = new Scene()
  const uniforms = {
    clock: { value: 0 },
    horizon: { value: 0.34 },
    strength: { value: 0 },
  }
  const pool = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: `
      varying vec2 coord;
      void main() {
        coord = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
      fragmentShader: `
      varying vec2 coord;
      uniform float clock, horizon, strength;
      void main(){
        float depth = horizon - coord.y;
        if(depth < 0. || depth > .18 || coord.x > .64) discard;
        float wave = sin(coord.y*630. + sin(47.*coord.x+clock)*.65 + clock*.55)
                   + sin(coord.y*331. - clock + coord.x*23.)
                   + sin(89.*coord.x + 37.*coord.y + clock*.52);
        float fade = smoothstep(0.,.045,depth) * (1. - smoothstep(.1,.18,depth));
        float alpha = fade * smoothstep(2.25,3.,wave) * .36 * strength;
        alpha *= (1. - smoothstep(.5,.64,coord.x))*smoothstep(.19,.49,coord.x);
        gl_FragColor = vec4(1.,.78,.4,alpha);
      }`,
    }),
  )
  pool.frustumCulled = false
  scene.add(pool)
  const geometry = new BufferGeometry()
  const xyz = []
  for (let i = 0; i < 230; i++)
    xyz.push((Math.random() - 0.5) * 13, (Math.random() - 0.5) * 7, -2 - Math.random() * 10)
  geometry.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  const dust = new Points(
    geometry,
    new ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: `
      uniform float clock;
      varying float light;
      void main(){
        vec3 p = position;
        float seed = position.x * 98. + position.z;
        p.y += .24 * sin(seed+clock*.24);
        p.x += .34 * cos(seed+clock*.19);
        vec4 v = modelViewMatrix * vec4(p,1.);
        gl_Position = projectionMatrix*v;
        gl_PointSize = clamp(20./-v.z, 1.5, 11.);
        light = (.24 + .2 * sin(clock*.6+seed)) * smoothstep(-.65, .25, p.x);
      }`,
      fragmentShader: `
      varying float light;
      void main(){
        float r = length(gl_PointCoord-.5);
        gl_FragColor = vec4(1.,.7,.32,light * (1.-smoothstep(.05,.5,r)));
      }`,
    }),
  )
  scene.add(dust)

  let x = 0,
    y = 0,
    frame = 0,
    last = 0,
    visible = false
  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = root
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25, 1750 / w))
    renderer.setSize(w, h, false)
    uniforms.horizon.value = 0.52 - 0.18 * Math.max(1, camera.aspect / (16 / 9))
  })
  resize.observe(root)
  const pointer = (e) => {
    x = (e.clientX / innerWidth - 0.5) * 0.16
    y = (0.5 - e.clientY / innerHeight) * 0.1
  }
  function draw(time) {
    frame = requestAnimationFrame(draw)
    if (time - last < 32) return
    uniforms.clock.value += Math.min(60, time - last) / 1000
    last = time
    camera.position.x += (x - camera.position.x) * 0.07
    camera.position.y += (y - camera.position.y) * 0.07
    camera.position.z = (0.65 * scrollY) / innerHeight
    const river = root.firstElementChild.classList.contains('active')
    uniforms.strength.value += (Number(river) - uniforms.strength.value) * 0.14
    renderer.render(scene, camera)
  }
  function update() {
    cancelAnimationFrame(frame)
    if (visible && !document.hidden && !document.querySelector('dialog[open]'))
      frame = requestAnimationFrame(draw)
  }
  const watch = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  })
  watch.observe(root)
  const dialogs = new MutationObserver(update)
  document
    .querySelectorAll('dialog')
    .forEach((d) => dialogs.observe(d, { attributes: true, attributeFilter: ['open'] }))
  window.addEventListener('pointermove', pointer)
  document.addEventListener('visibilitychange', update)
  function dispose() {
    cancelAnimationFrame(frame)
    resize.disconnect()
    watch.disconnect()
    dialogs.disconnect()
    window.removeEventListener('pointermove', pointer)
    document.removeEventListener('visibilitychange', update)
    for (const object of [pool, dust]) {
      object.geometry.dispose()
      object.material.dispose()
    }
    renderer.dispose()
    canvas.remove()
    motion.removeEventListener('change', dispose)
    window.removeEventListener('pagehide', leave)
  }
  function leave(event) {
    if (!event.persisted) dispose()
  }
  motion.addEventListener('change', dispose)
  window.addEventListener('pagehide', leave)
}
