import {
  Mesh, NoBlending, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, TextureLoader,
  Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { buildValley, channel, smooth } from './valley'
import { createWater } from './water'

export interface RiverRenderer {
  setDaylight: (light: boolean) => void
  travel: (distance: number) => void
  pause: (paused: boolean) => void
  resize: () => void
  dispose: () => void
}

export async function createRiver(canvas: HTMLCanvasElement): Promise<RiverRenderer> {
  const gl = canvas.getContext('webgl2', { alpha: false, powerPreference: 'low-power' })
  if (!gl) throw new Error('WebGL 2 unavailable')

  const loader = new TextureLoader()
  const maps = await Promise.all(['vale', 'matas', 'pouso'].map(name => loader.loadAsync('/nanquim/' + name + '.webp')))
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: false })
  const scene = new Scene()
  const camera = new PerspectiveCamera(60, 1, .08, 480)
  const view = new WebGLRenderTarget(1, 1)
  const mirror = new WebGLRenderTarget(1, 1)
  const water = createWater(view.texture, mirror.texture)
  const hills = buildValley(scene, maps, water.noiseMap, water.daylight)
  renderer.setClearColor(0x10100f, 1)

  // Write a water mask into the alpha channel. The depth test keeps all
  // above-water geometry, including piers and the underside of the bridge.
  const surface = new Mesh(new PlaneGeometry(600, 600), new ShaderMaterial({
    vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'void main(){ gl_FragColor = vec4(0.); }',
    blending: NoBlending,
  }))
  surface.rotation.x = -Math.PI / 2
  scene.add(surface)
  const target = new Vector3()
  let distance = 0
  let dirty = true
  let visible = false
  let raf = 0
  let last = 0
  let elapsed = 0
  let paused = false

  function positionCamera(s: number) {
    const portrait = 1 - smooth(.55, 1.36, camera.aspect)
    const opening = 1 - smooth(0, 15, s)
    const mooring = smooth(112, 120, s)
    const bridge = 1 - smooth(1.6, 10, Math.abs(s - 65))
    const arrival = smooth(93, 112, s)
    // Ease into the bank as the footer comes up, keeping the porch above
    // the navigation and the moving reflections beneath it.
    s = Math.min(s, 112) - (1.6 + 3 * portrait) * arrival + 2.85 * mooring
    const y = 1.39 + 1.38 * (1 - smooth(0, 23, s)) + .09 * Math.sin(.31 * s) + .72 * mooring
    const x = channel(s) + .27 * Math.sin(s * .19) - (4.6 - 1.5 * portrait) * opening + 1.65 * mooring
    const pitch = -.072 + .185 * opening + .24 * bridge - arrival * (.07 + .02 * portrait)
      - (.015 + .1 * portrait) * mooring
    camera.position.set(x, y, -s)
    camera.fov = Math.max(54, Math.min(89, 78 - camera.aspect * 14)) + (10 - 5 * portrait) * mooring
    camera.updateProjectionMatrix()
    const forward = channel(s + 12) * (1 - portrait * .55) + x * portrait * .55
    const dock = 6.5 - portrait * .6 + (1.3 + .85 * portrait) * mooring
    target.set(forward + (dock - forward) * arrival, y + pitch * 12, -s - 12)
    camera.lookAt(target)
    hills.position.set(x, 0, -s)
    camera.updateMatrixWorld()
    water.setView(camera)

    // With a level roll, reflecting both eye and target across y=0 gives
    // the mirror view. Only the water shader needs to flip its vertical UV.
    surface.visible = false
    camera.position.y = -y
    target.y *= -1
    camera.lookAt(target)
    renderer.setRenderTarget(mirror)
    renderer.render(scene, camera)
    surface.visible = true
    camera.position.y = y
    target.y *= -1
    camera.lookAt(target)
    renderer.setRenderTarget(view)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
  }

  function animate(now: number) {
    raf = 0
    if (!visible || document.hidden) return
    // Only recompute geometry and its reflection during travel. At rest
    // only the water and mist move, at a lower frame rate.
    if (dirty || (!paused && now - last >= 1000 / 24)) {
      if (dirty) positionCamera(distance)
      dirty = false
      if (!paused && last) elapsed += Math.min(now - last, 100) * .001
      water.draw(renderer, elapsed)
      last = now
    }
    if (!paused) raf = requestAnimationFrame(animate)
  }
  function wake() {
    if (visible && !raf && !document.hidden) raf = requestAnimationFrame(animate)
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    wake()
  })
  observer.observe(canvas)
  document.addEventListener('visibilitychange', wake)

  return {
    setDaylight(light) {
      if (water.daylight.value === light) return
      water.daylight.value = light
      // Repaint both banks and their reflection, even when motion is paused.
      dirty = true
      wake()
    },
    travel(s) {
      distance = s
      dirty = true
      wake()
    },
    pause(value) {
      paused = value
      last = 0
      wake()
    },
    resize() {
      const w = canvas.clientWidth || 1
      const h = canvas.clientHeight || 1
      const dpr = Math.min(devicePixelRatio, 1.75, Math.sqrt(2_350_000 / (w * h)))
      renderer.setSize(Math.round(w * dpr), Math.round(h * dpr), false)
      camera.aspect = w / h
      view.setSize(canvas.width, canvas.height)
      mirror.setSize(Math.ceil(canvas.width * .7), Math.ceil(canvas.height * .7))
      dirty = true
      wake()
    },
    dispose() {
      observer.disconnect()
      document.removeEventListener('visibilitychange', wake)
      cancelAnimationFrame(raf)
      for (const map of maps) map.dispose()
      scene.traverse(node => {
        if (node instanceof Mesh) {
          node.geometry.dispose()
          node.material.dispose()
        }
      })
      view.dispose()
      mirror.dispose()
      water.dispose()
      renderer.dispose()
    },
  }
}
