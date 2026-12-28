import {
  MathUtils, Mesh, PerspectiveCamera, PlaneGeometry, Raycaster, Scene, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { crossing, dipCamera } from '@/components/home/river/crossing'
import { createMedia, type Piece } from './media'
import { painting } from './painting'
import { createOpenWater } from './open-water'
import { createBow } from './bow'

interface Options {
  dark: boolean
  calm: boolean
  still: boolean
  onStation: (station: number) => void
  onHover: (piece: number) => void
  onTint: (index: number, color: string) => void
  onFirstFrame: () => void
  onLost: () => void
}

const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

const smooth = (a: number, b: number, value: number) => MathUtils.smoothstep(value, a, b)

export type GalleryScene = ReturnType<typeof createGallery>

export function createGallery(canvas: HTMLCanvasElement, pieces: Piece[], options: Options) {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' })
  if (!context) throw new Error('WebGL 2 unavailable')
  const renderer = new WebGLRenderer({ canvas, context })
  const camera = new PerspectiveCamera(60, 1, .04, 240)
  // A smaller, transparent target lets the same film play in the water.
  const reflection = new WebGLRenderTarget(1, 1, { depthBuffer: false })
  const water = createOpenWater(reflection.texture)
  const pictures = new Scene()
  const bow = createBow(water.noiseMap)
  pictures.add(bow)
  const mirror = { value: false }
  const sheet = new PlaneGeometry(2, 2, 12, 20)
  const media = createMedia(pieces, Math.min(8, renderer.capabilities.getMaxAnisotropy()), wake, options.onTint)
  const frames = media.covers.map((cover, i) => {
    const sky = i % 2 === 0
    const { material, uniforms } = painting(cover.picture, cover.tint, water.noiseMap, mirror, sky)
    const mesh = new Mesh(sheet, material)
    mesh.frustumCulled = false
    pictures.add(mesh)
    return { mesh, uniforms, sky, cover, ratio: pieces[i].ratio }
  })

  let running = false
  let gone = false
  let paused = false
  let raf = 0
  let last = 0
  let clock = 0
  let width = 1
  let height = 1
  let goal = 0
  let station = 0
  let announced = -1
  let opened = -1
  let hovered = -1
  let daylight = Number(!options.dark)
  let lighting = daylight
  let target: DOMRect | null = null
  let mouse: { x: number; y: number } | null = null
  let dragged = false
  let dirty = true
  let firstFrame = true
  let dip = 0
  const gaze = new Vector2()
  const eyes = new Vector2()
  const held = new Vector2()
  const aim = new Vector3()
  const pointer = new Vector2()
  const ray = new Raycaster()

  function look(x: number, y: number) {
    gaze.set(clamp(gaze.x + x, -.48, .48), clamp(gaze.y + y, -.3, .3))
  }

  function pick(x: number, y: number) {
    const rect = canvas.getBoundingClientRect()
    pointer.set((x - rect.left) / width * 2 - 1, 1 - (y - rect.top) / height * 2)
    ray.setFromCamera(pointer, camera)
    return frames.findIndex(({ mesh, uniforms }) =>
      mesh.visible && uniforms.opacity.value > .2 && ray.intersectObject(mesh, false).length > 0)
  }

  function screen() {
    frames.forEach(({ cover }, index) => {
      const near = opened < 0 ? index > station - .8 && index < station + 1.6 : index === opened
      // Let the first still and its reflection come into view before decoding films.
      cover.play(near && !dip && running && !document.hidden && !options.still && !paused)
    })
  }

  function animate(now: number) {
    raf = 0
    if (gone || !running || document.hidden) return
    const dt = options.calm || paused ? 0 : Math.min(.05, Math.max(.001, (now - last) / 1000))
    const ease = (rate: number) => dt ? 1 - Math.exp(-rate * dt) : 1
    const approach = (value: number, to: number, rate = 8) => Math.abs(to - value) < .0005 ? to : mix(value, to, ease(rate))
    const previous = station
    station = approach(station, goal, 5.6)
    if (dragged) gaze.multiplyScalar(Math.exp(-Math.abs(station - previous) * 4))
    look(held.x * dt * .8, held.y * dt * .6)
    // Pause the gaze over a work so that it stays under the pointer.
    const lock = hovered >= 0 && mouse && opened < 0 && !dragged
    const oldX = eyes.x
    const oldY = eyes.y
    if (!lock) {
      eyes.x = approach(eyes.x, opened < 0 ? gaze.x : 0, 5)
      eyes.y = approach(eyes.y, opened < 0 ? gaze.y : 0, 5)
    }
    const moved = dirty || station !== previous || eyes.x !== oldX || eyes.y !== oldY || dip !== crossing.depth
    dip = crossing.depth
    const opening = frames.some(({ uniforms }, index) => uniforms.lift.value !== Number(index === opened))
    if (!moved && !opening && now - last < 1000 / 28 && !options.calm && !paused) {
      raf = requestAnimationFrame(animate)
      return
    }
    dirty = false
    last = now
    if (!paused) clock += dt
    daylight = approach(daylight, lighting)
    const facing = Math.round(station)
    if (facing !== announced) {
      announced = facing
      options.onStation(facing)
    }
    screen()

    // Slow down at each print. A gentle bend turns the sky across the bow.
    const stop = Math.floor(station)
    const route = stop + mix(station - stop, smooth(0, 1, station - stop), .68)
    const s = route * 7
    const wide = smooth(.48, 1.55, camera.aspect)
    const air = .5 + .5 * Math.cos(route * Math.PI)
    const x = 1.2 * Math.sin(s * .108)
    const y = 1.05 + .015 * Math.sin(s * .76)
    const yaw = Math.atan(.1296 * Math.cos(s * .108))
    const pitch = -.04 + .069 * air - .025 * (1 - wide)
    water.speed.value = approach(water.speed.value, dt ? Math.min(1, Math.abs(previous - station) / dt) : 0, 4)
    if (moved) {
      camera.fov = mix(75, 60, wide)
      camera.position.set(x, y, -s)
      aim.set(x + 12 * Math.sin(yaw + eyes.x), y + 12 * (pitch + eyes.y), -s - 12 * Math.cos(yaw + eyes.x))
      camera.lookAt(aim)
      dipCamera(camera)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      water.setView(camera)
    }

    const span = 2 * Math.tan(camera.fov * Math.PI / 360)
    const across = span * camera.aspect
    const lean = Math.sin(clock * 1.3 + s * .26)
    // The prow enters from below as we lift our gaze towards the first print.
    const offset = 2.5 * dip * mix(.67, 1, wide)
    bow.position.set(x - offset * Math.sin(yaw), .012 * lean, -s + offset * Math.cos(yaw))
    bow.rotation.set(.006 * Math.cos(clock * 1.05), -yaw + .009 * lean, .019 * lean, 'YXZ')
    bow.scale.set(mix(.62, 1, wide), 1, mix(.67, 1, wide))
    bow.material.uniforms.daylight.value = daylight
    let veil = 0
    for (const [i, frame] of frames.entries()) {
      const { mesh, sky, ratio, uniforms, cover } = frame
      const { lift, hover, focus, opacity, loaded } = uniforms
      const selected = i === opened
      const delta = Math.min(.8, route - i)
      lift.value = dt ? clamp(lift.value + dt * (selected ? 1.42 : -1.9)) : Number(selected)
      veil = Math.max(veil, lift.value)
      mesh.visible = lift.value > 0 || (delta > -1.8 && delta < .78)
      if (!mesh.visible) continue

      // Each print has a fixed physical size. As the boat draws near the
      // sky prints pass overhead and the ones on the river tip into the wake.
      const distant = smooth(0, 1.25, -delta)
      const passed = smooth(.02, .82, delta)
      const side = i % 4 === 0 || i % 4 === 3 ? 1 : -1
      const berth = sky ? 14 : 4.75
      const depth = berth * (1 - delta * (delta > 0 ? .75 : 1.22))
      const maxWidth = mix(.72, .47, smooth(.5, 1.3, camera.aspect))
      const maxHeight = sky ? (ratio > 1 ? .308 : .34) : (ratio > 1 ? .292 : .33)
      const h = berth * Math.min(span * maxHeight, across * maxWidth / ratio)
      const w = h * ratio
      const near = sky ? side * .131 : .085 + side * .035
      const far = side * (sky ? .248 : .239)
      const lane = mix(near * smooth(.52, 1.14, camera.aspect), far * (.71 + .29 * wide), distant)
      const shift = lane + side * passed * .39
      const lateral = depth * across * shift
      const angle = (sky ? -.15 : -.075) * side - side * (distant * .22 + passed * .43)
      const tilt = sky ? .065 : -.3 - passed * .62
      const bob = Math.sin(clock * 1.1 + i * 3.7)
      const altitude = sky
        ? y + berth * span * (.206 + .055 * passed + .25 * distant) + .04 * bob
        : Math.cos(tilt) * h / 2 + .018 + .016 * bob
      mesh.position.set(x + depth * Math.sin(yaw) + lateral * Math.cos(yaw), altitude,
        -s - depth * Math.cos(yaw) + lateral * Math.sin(yaw))
      mesh.scale.set(w / 2, h / 2, 1)
      mesh.rotation.set(tilt, -yaw + angle, sky ? .008 * bob : .004 * bob, 'YXZ')
      mesh.renderOrder = lift.value > 0 ? pieces.length + Number(selected) : -i
      mesh.updateMatrixWorld()

      loaded.value = Number(cover.ready)
      hover.value = approach(hover.value, Number(i === hovered && opened < 0), 12)
      focus.value = Math.max(lift.value, 1 - smooth(.08, 1.12, Math.abs(delta)))
      const distanceFade = 1 - smooth(1.08, 1.8, -delta)
      opacity.value = distanceFade * (1 - smooth(.24, .78, delta)) * mix(.88, 1, focus.value)
        * (1 - smooth(.28, .82, dip))
      if (selected && target) {
        uniforms.target.value.set(
          ((target.left + target.width / 2) / width * 2 - 1) * across,
          (1 - (target.top + target.height / 2) / height * 2) * span,
          target.width / width * across, target.height / height * span,
        )
      }
    }

    const dim = smooth(0, 1, veil)
    for (const { mesh, uniforms } of frames) {
      if (!mesh.visible) continue
      const { lift, opacity } = uniforms
      opacity.value = mix(opacity.value * (1 - dim), 1, smooth(0, .7, lift.value))
    }
    const over = mouse && opened < 0 ? pick(mouse.x, mouse.y) : -1
    if (over !== hovered) {
      hovered = over
      options.onHover(over)
    }

    bow.visible = false
    mirror.value = true
    renderer.setRenderTarget(reflection)
    renderer.setClearColor(0, 0)
    renderer.render(pictures, camera)
    renderer.setRenderTarget(null)
    mirror.value = false
    water.daylight.value = daylight
    water.veil.value = dim
    water.draw(renderer, clock)
    renderer.autoClear = false
    bow.visible = dim < 1
    bow.material.uniforms.veil.value = dim
    renderer.render(pictures, camera)
    renderer.autoClear = true
    if (firstFrame) {
      firstFrame = false
      options.onFirstFrame()
    }

    if (!options.calm && !paused) {
      raf = requestAnimationFrame(animate)
    }
  }

  function wake() {
    if (raf || gone || !running || document.hidden) return
    last = performance.now() - 40
    raf = requestAnimationFrame(animate)
  }

  const lost = (event: Event) => { event.preventDefault(); options.onLost() }
  const visibility = () => { screen(); wake() }
  canvas.addEventListener('webglcontextlost', lost)
  document.addEventListener('visibilitychange', visibility)

  return {
    walk(next: number, instant = false) {
      goal = clamp(next, 0, frames.length - 1)
      if (options.calm) goal = Math.round(goal)
      if (instant) { station = goal; dirty = true }
      wake()
    },
    open(piece: number | null) { opened = piece ?? -1; wake() },
    frame(rect: DOMRect) { target = rect; wake() },
    pick,
    point(at: { x: number; y: number } | null) {
      mouse = at
      if (!options.calm && !paused) {
        const box = canvas.getBoundingClientRect()
        const u = at ? (at.x - box.left) / width * 2 - 1 : 0
        const v = at ? 1 - (at.y - box.top) / height * 2 : 0
        gaze.set(u * Math.abs(u) * Math.min(.17, camera.aspect * .14), v * Math.abs(v) * .11)
        dragged = false
      }
      wake()
    },
    turn(x: number, y: number) {
      held.set(x, y)
      if (x || y) {
        dragged = true
        if (options.calm || paused) look(x * .09, y * .07)
      }
      wake()
    },
    drag(x: number, y: number) {
      dragged = true
      look(-x / width * .77, y / height * .55)
      wake()
    },
    theme(dark: boolean) { lighting = Number(!dark); wake() },
    pause(value: boolean) { paused = value; screen(); wake() },
    run(next: boolean) {
      running = next
      if (next) wake()
      else screen()
    },
    resize() {
      width = Math.max(1, canvas.clientWidth)
      height = Math.max(1, canvas.clientHeight)
      const dpr = Math.min(devicePixelRatio, 1.8, Math.sqrt(2_600_000 / (width * height)))
      renderer.setSize(Math.round(width * dpr), Math.round(height * dpr), false)
      camera.aspect = width / height
      reflection.setSize(Math.ceil(canvas.width * .58), Math.ceil(canvas.height * .58))
      dirty = true
      wake()
    },
    dispose() {
      gone = true
      running = false
      cancelAnimationFrame(raf)
      canvas.removeEventListener('webglcontextlost', lost)
      document.removeEventListener('visibilitychange', visibility)
      media.dispose()
      for (const frame of frames) frame.mesh.material.dispose()
      bow.material.dispose()
      bow.geometry.dispose()
      sheet.dispose()
      reflection.dispose()
      water.dispose()
      renderer.dispose()
      if (!canvas.isConnected) renderer.forceContextLoss()
    },
  }
}
