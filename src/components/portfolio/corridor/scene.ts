import {
  BufferAttribute, BufferGeometry, Color, DoubleSide, Euler, LinearFilter, LinearMipmapLinearFilter,
  LinearSRGBColorSpace, Mesh, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, ShaderMaterial, Texture,
  TextureLoader, Vector2, Vector3, Vector4, VideoTexture, WebGLRenderer,
} from 'three'

export interface CorridorPiece {
  art: string
  loop: string | null
  /** Width over height. The frame takes the shape of its picture. */
  ratio: number
}

export interface CorridorScene {
  /** Walk to a station. Whole numbers face a project. */
  walk: (station: number, instant?: boolean) => void
  open: (piece: number | null) => void
  /** Where an open piece should land, in viewport pixels. */
  frame: (rect: DOMRect) => void
  pick: (x: number, y: number) => number
  /** The mouse, in viewport pixels. It turns the head and picks a picture. */
  point: (at: { x: number; y: number } | null) => void
  /** Turn for as long as a direction is held. Right and up are positive. */
  turn: (x: number, y: number) => void
  /** Pull the view by a distance in pixels, as a finger does. */
  drag: (x: number, y: number) => void
  theme: (dark: boolean) => void
  run: (running: boolean) => void
  resize: () => void
  dispose: () => void
}

interface Options {
  dark: boolean
  calm: boolean
  still: boolean
  delay: number
  onStation: (station: number) => void
  onHover: (piece: number) => void
  onTint: (index: number, color: string) => void
  onLost: () => void
}

const STEP = 5
const REACH = 62
const GLOWS = 10

// Right, left, floor, right, ceiling… The walls carry most of the work, as
// they are the easiest to read while walking.
const FACES = ['right', 'left', 'floor', 'right', 'ceiling', 'left', 'right', 'floor', 'left', 'ceiling'] as const
type Face = typeof FACES[number]
// How far a phone visitor moves from a side wall, and turns towards it.
const STEP_ASIDE = .9
const LOOK_ASIDE = 1.7
// A quarter turn to each side, up and down. Small moves near the centre stay
// small, and the edges of the screen reach the full turn.
const QUARTER = Math.PI / 2
const swing = (x: number) => Math.sign(x) * Math.min(1, Math.abs(x)) ** 2 * QUARTER

// The corridor only slides sideways as it recedes. Every cross-section stays
// parallel, so the grid never shears and picking needs no matrix per piece.
const bendX = (s: number) => 2.5 * Math.sin(s * .083 + .5) + Math.sin(s * .171 + 2.1)
const bendY = (s: number) => .8 * Math.sin(s * .097 + 1.2)
const BEND = /* glsl */`
  vec2 bend(float s) {
    return vec2(2.5 * sin(s * .083 + .5) + sin(s * .171 + 2.1), .8 * sin(s * .097 + 1.2));
  }
`

const FOG = /* glsl */`
  uniform vec3 uPage;
  uniform float uCamera, uReach, uDim;
  float air(float s) {
    float d = abs(s - uCamera);
    return exp(-d * d / 900.) * (1. - smoothstep(uReach - 7., uReach, d));
  }
`

const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

function tunnel(segments: number) {
  // Corners of the cross-section, walked once around. Each face keeps its own
  // vertices because its lines run along a different axis.
  const faces = [[-1, -1, 1, -1, 0], [1, -1, 1, 1, 1], [1, 1, -1, 1, 0], [-1, 1, -1, -1, 1]]
  const points: number[] = []
  const sides: number[] = []
  const index: number[] = []
  for (const [ax, ay, bx, by, side] of faces) {
    const first = points.length / 3
    for (let i = 0; i <= segments; i++) {
      points.push(ax, ay, i, bx, by, i)
      sides.push(side, side)
      if (i < segments) {
        const n = first + i * 2
        index.push(n, n + 1, n + 2, n + 1, n + 3, n + 2)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(points), 3))
  geometry.setAttribute('aSide', new BufferAttribute(new Float32Array(sides), 1))
  geometry.setIndex(index)
  return geometry
}

/** The most characteristic colour of a picture: vivid pixels weigh more. */
function tintOf(image: CanvasImageSource) {
  const canvas = document.createElement('canvas')
  canvas.width = 12
  canvas.height = 16
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) return null
  context.drawImage(image, 0, 0, 12, 16)
  const { data } = context.getImageData(0, 0, 12, 16)
  const sum = [0, 0, 0]
  let total = 0
  for (let i = 0; i < data.length; i += 4) {
    const high = Math.max(data[i], data[i + 1], data[i + 2])
    const weight = ((high - Math.min(data[i], data[i + 1], data[i + 2])) / 255) ** 1.5 * high + 1
    for (let c = 0; c < 3; c++) sum[c] += data[i + c] * weight
    total += weight
  }
  const color = sum.map(v => v / total / 255)
  const peak = Math.max(...color, .01)
  // Lift dark pictures, so they still throw light on the wires around them.
  return color.map(v => v * Math.max(1, .82 / peak)) as [number, number, number]
}

export function createCorridor(canvas: HTMLCanvasElement, pieces: CorridorPiece[], options: Options): CorridorScene {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' })
  if (!context) throw new Error('WebGL 2 unavailable')
  const renderer = new WebGLRenderer({ canvas, context })
  // The shaders read and write display colours directly, as CSS does.
  renderer.outputColorSpace = LinearSRGBColorSpace
  const scene = new Scene()
  const camera = new PerspectiveCamera(64, 1, .05, 160)
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())

  // The page colours match --page in gallery.css, day and night.
  const pages = [new Vector3(.957, .957, .949), new Vector3(.02, .02, .024)]
  const inks = [new Vector3(.06, .06, .07), new Vector3(.9, .92, .95)]
  const shared = {
    uPage: { value: new Vector3() },
    uCamera: { value: 0 },
    uReach: { value: options.calm ? REACH : 0 },
    uDim: { value: 0 },
    uNight: { value: options.dark ? 1 : 0 },
    uHalf: { value: new Vector2(2.4, 1.8) },
  }

  // ——— The wires
  const segments = 160
  const wires = new ShaderMaterial({
    side: DoubleSide,
    uniforms: {
      ...shared,
      uInk: { value: new Vector3() },
      uStart: { value: 0 },
      uCells: { value: new Vector2(8, 6) },
      uLine: { value: 1 },
      uGlow: { value: Array.from({ length: GLOWS }, () => new Vector3(0, 0, -99)) },
      uTint: { value: Array.from({ length: GLOWS }, () => new Vector3()) },
    },
    vertexShader: /* glsl */`
      attribute float aSide;
      uniform vec2 uHalf, uCells;
      uniform float uStart;
      varying vec3 vPlace;
      varying float vAcross;
      ${BEND}
      void main() {
        vPlace = vec3(position.xy * uHalf, uStart + position.z * .5);
        vAcross = mix((position.x * .5 + .5) * uCells.x, (position.y * .5 + .5) * uCells.y, aSide);
        gl_Position = projectionMatrix * viewMatrix * vec4(vPlace.xy + bend(vPlace.z), -vPlace.z, 1.);
      }
    `,
    fragmentShader: /* glsl */`
      uniform vec3 uInk, uGlow[${GLOWS}], uTint[${GLOWS}];
      uniform float uNight, uLine;
      varying vec3 vPlace;
      varying float vAcross;
      ${FOG}
      // Hairlines keep the same width in pixels however far they are, and
      // dissolve before they get close enough together to shimmer.
      float wire(float x) {
        float width = max(fwidth(x), 1e-5);
        float near = abs(fract(x - .5) - .5) / width;
        return (1. - smoothstep(uLine - .5, uLine + .5, near)) * (1. - smoothstep(.16, .5, width));
      }
      void main() {
        vec3 light = vec3(0.);
        float amount = 0.;
        for (int i = 0; i < ${GLOWS}; i++) {
          vec3 d = (vPlace - uGlow[i]) * vec3(1., 1., .8);
          float g = exp(-dot(d, d) / 4.6);
          light += uTint[i] * g;
          amount += g;
        }
        vec3 hue = light / max(amount, 1e-4);
        amount = min(1., amount);
        float fog = air(vPlace.z);
        float line = max(wire(vAcross), wire(vPlace.z));
        vec3 wall = mix(uPage * mix(vec3(1.), hue, .17 * amount * fog), uPage + hue * .13 * amount * fog, uNight);
        vec3 ink = mix(uInk, hue, amount * mix(.35, .62, uNight));
        float strength = line * fog * mix(.42, .5 + .25 * amount, uNight) * (1. - uDim * .72);
        gl_FragColor = vec4(mix(mix(wall, uPage, uDim * .7), ink, strength), 1.);
      }
    `,
  })
  const walls = new Mesh(tunnel(segments), wires)
  walls.frustumCulled = false
  scene.add(walls)

  // ——— The pictures. One texture for each project, shared by its repeats
  // further down, where the corridor starts over.
  const loader = new TextureLoader().setCrossOrigin('anonymous')
  const blank = new Texture()
  const works = pieces.map((piece, index) => {
    const work = {
      map: blank as Texture,
      loaded: { value: 0 },
      picture: { value: blank as Texture },
      tint: new Vector3(.5, .5, .5),
      video: null as HTMLVideoElement | null,
      film: null as VideoTexture | null,
    }
    loader.load(piece.art, map => {
      if (gone) { map.dispose(); return }
      map.anisotropy = anisotropy
      map.minFilter = LinearMipmapLinearFilter
      work.map = map
      if (!work.film || work.picture.value === blank) work.picture.value = map
      try {
        const tint = tintOf(map.image as HTMLImageElement)
        if (tint) {
          work.tint.set(...tint)
          options.onTint(index, `rgb(${tint.map(v => Math.round(v * 255)).join(' ')})`)
        }
      } catch { /* A picture from another host keeps the neutral glow. */ }
      wake()
    })
    return work
  })

  const sheet = new PlaneGeometry(2, 2, 24, 24)
  const count = pieces.length
  const total = count + Math.ceil(REACH / STEP)
  const frames = Array.from({ length: total }, (_, n) => {
    const index = n % count
    const face: Face = FACES[index % FACES.length]
    const work = works[index]
    const uniforms = {
      ...shared,
      uPicture: work.picture,
      uLoaded: work.loaded,
      uTint: { value: work.tint },
      uOrigin: { value: new Vector3() },
      uX: { value: new Vector3() },
      uY: { value: new Vector3() },
      uOrder: { value: new Vector3() },
      uTarget: { value: new Vector4(0, 0, 1, 1) },
      uOpen: { value: 0 },
      uGhost: { value: 0 },
      uHover: { value: 0 },
    }
    const paint = (values: typeof uniforms) => new ShaderMaterial({
      uniforms: values, side: DoubleSide,
      vertexShader: /* glsl */`
        uniform vec3 uOrigin, uX, uY, uOrder;
        uniform vec4 uTarget;
        uniform float uOpen;
        varying vec2 vUv;
        varying float vDepth, vFree;
        ${BEND}
        void main() {
          vUv = uv;
          vec3 place = uOrigin + uX * position.x + uY * position.y;
          vDepth = place.z;
          vec3 wall = (viewMatrix * vec4(place.xy + bend(place.z), -place.z, 1.)).xyz;
          vec3 hand = vec3(uTarget.xy + position.xy * uTarget.zw, -2.);
          // The edge nearest the visitor lets go first, and the rest of the
          // sheet follows, so the picture peels away from the wall.
          float late = uOrder.z + dot(uv, uOrder.xy);
          float t = clamp(uOpen * 1.5 - late * .5, 0., 1.);
          float e = t * t * t * (t * (t * 6. - 15.) + 10.);
          vFree = e;
          vec3 p = mix(wall, hand, e);
          p.z += sin(e * 3.14159) * .34 * (1. - late * .5);
          gl_Position = projectionMatrix * vec4(p, 1.);
        }
      `,
      fragmentShader: /* glsl */`
        uniform sampler2D uPicture;
        uniform vec3 uTint;
        uniform float uLoaded, uGhost, uHover, uNight;
        varying vec2 vUv;
        varying float vDepth, vFree;
        ${FOG}
        void main() {
          vec3 color = mix(uTint * .35, texture2D(uPicture, vUv).rgb, uLoaded);
          color += uHover * .07;
          // A hairline holds a dark picture off the night, and a white one off the day.
          vec2 rim = min(vUv, 1. - vUv) / fwidth(vUv);
          color = mix(color, mix(uTint, vec3(uNight), .3), (1. - clamp(min(rim.x, rim.y) - .6, 0., 1.)) * .6 * (1. - vFree));
          float fog = mix(air(vDepth), 1., vFree);
          float rest = uDim * (1. - vFree);
          color = mix(uPage, color, fog * (1. - rest * .8));
          gl_FragColor = vec4(mix(color, mix(uPage, uTint, .3 - .2 * uDim), uGhost), 1.);
        }
      `,
    })
    const material = paint(uniforms)
    const mesh = new Mesh(sheet, material)
    mesh.frustumCulled = false
    // A lifted picture passes in front of everything, yet still hides its own
    // far side where it curls over itself.
    mesh.onBeforeRender = () => {
      if (!uniforms.uOpen.value) return
      renderer.state.buffers.depth.setMask(true)
      renderer.clearDepth()
    }
    scene.add(mesh)

    // What stays on the wall while its picture is away.
    const shadow = paint({ ...uniforms, uOpen: { value: 0 }, uGhost: { value: 1 }, uHover: { value: 0 } })
    const ghost = new Mesh(sheet, shadow)
    ghost.frustumCulled = false
    ghost.visible = false
    scene.add(ghost)
    return { index, face, n, mesh, ghost, uniforms, material, shadow, amount: 0, half: new Vector2() }
  })

  // ——— State
  let gone = false
  let running = false
  let raf = 0
  let last = 0
  let width = 1
  let height = 1
  let baseFov = 64
  let goal = 0
  let station = 0
  let speed = 0
  let announced = -1
  let opened = -1
  let hovered = -1
  let night = options.dark ? 1 : 0
  let nightGoal = night
  let intro = options.calm ? 1 : -options.delay
  let target: DOMRect | null = null
  let mouse: { x: number; y: number } | null = null
  // Where the visitor wants to look, in radians, and where they look now.
  const gaze = new Vector2()
  const held = new Vector2()
  const tilt = new Euler(0, 0, 0, 'YXZ')
  const twist = new Quaternion()
  let dragged = false
  // The head stops while the mouse is on a picture, so it does not slide away.
  let aiming = false
  let grip = 0
  let narrow = 0
  const eyes = new Vector2()
  const point = new Vector3()
  const sky = new Color()

  function layout() {
    const { aspect } = camera
    const wide = clamp((aspect - .62) / .75)
    narrow = 1 - wide
    const half = shared.uHalf.value.set(mix(1.32, 2.45, wide), mix(2.05, 1.8, wide))
    wires.uniforms.uCells.value.set(wide > .5 ? 8 : 5, wide > .5 ? 6 : 8)
    baseFov = mix(74, 64, wide)
    const view = mix(5.4, 3.7, wide)
    // Where a side wall enters the view. A picture hung any closer would lose
    // its near edge to the edge of the screen.
    const turn = Math.atan(Math.tan(baseFov * Math.PI / 360) * aspect) + Math.atan(narrow * (STEP_ASIDE + LOOK_ASIDE) / 8)
    const near = (half.x + narrow * STEP_ASIDE) / Math.tan(Math.min(turn, 1.3)) * 1.2
    for (const frame of frames) {
      const { uOrigin, uX, uY, uOrder } = frame.uniforms
      const upright = frame.face === 'left' || frame.face === 'right'
      const { ratio } = pieces[frame.index]
      // The title covers the floor of a narrow screen, so nothing lies there.
      const face = frame.face === 'floor' && narrow > .5 ? 'ceiling' : frame.face
      const h = upright ? Math.min(half.y * mix(.56, .66, wide), 1.8 / ratio)
        : Math.min(half.x * (face === 'floor' ? .6 : mix(.8, .76, wide)) / ratio, 1.42)
      const w = h * ratio
      const s = frame.n * STEP + (upright ? Math.max(view, near + w) : mix(3.4, face === 'floor' ? 4.1 : 3.3, wide) + h)
      frame.half.set(w, h)
      const gap = .018
      const lift = mix(.2, ratio > 1 ? .4 : .3, wide)
      if (face === 'right') {
        uOrigin.value.set(half.x - gap, lift, s); uX.value.set(0, 0, -w); uY.value.set(0, h, 0); uOrder.value.set(-1, 0, 1)
      } else if (face === 'left') {
        uOrigin.value.set(-half.x + gap, lift, s); uX.value.set(0, 0, w); uY.value.set(0, h, 0); uOrder.value.set(1, 0, 0)
      } else if (face === 'floor') {
        // Off centre, so the title in the corner stays clear of it.
        uOrigin.value.set(half.x - Math.max(w, 1.45) - .06, -half.y + gap, s); uX.value.set(w, 0, 0); uY.value.set(0, 0, h); uOrder.value.set(0, 1, 0)
      } else {
        uOrigin.value.set(0, half.y - gap, s); uX.value.set(w, 0, 0); uY.value.set(0, 0, -h); uOrder.value.set(0, -1, 1)
      }
    }
  }

  // Films only run around the visitor. Everything else stays on its still.
  function screen() {
    works.forEach((work, index) => {
      const { loop } = pieces[index]
      if (!loop || options.still) return
      const ahead = index - station
      const wrapped = ahead < -count / 2 ? ahead + count : ahead
      const near = running && ((wrapped > -1.6 && wrapped < 2.4) || (opened >= 0 && frames[opened].index === index))
      if (!near) { work.video?.pause(); return }
      if (!work.video) {
        const video = document.createElement('video')
        video.crossOrigin = 'anonymous'
        video.muted = video.loop = video.playsInline = true
        video.preload = 'auto'
        video.src = loop
        video.addEventListener('playing', () => {
          if (gone || work.film) return
          const film = new VideoTexture(video)
          film.minFilter = LinearMipmapLinearFilter
          film.magFilter = LinearFilter
          film.generateMipmaps = true
          film.anisotropy = anisotropy
          work.film = film
          work.picture.value = film
        })
        work.video = video
      }
      if (work.video.paused) work.video.play().catch(() => { /* The still stays if autoplay is refused. */ })
    })
  }

  function side(n: number) {
    const face = frames[n]?.face
    return face === 'right' ? 1 : face === 'left' ? -1 : 0
  }

  function look(x: number, y: number) {
    gaze.set(clamp(gaze.x + x, -QUARTER, QUARTER), clamp(gaze.y + y, -QUARTER, QUARTER))
  }

  function place(dt: number) {
    const instant = !dt
    const ease = (rate: number) => instant ? 1 : 1 - Math.exp(-rate * dt)
    const before = station
    station += (goal - station) * ease(4.6)
    if (Math.abs(goal - station) < .0004) station = goal
    speed += ((instant ? 0 : (station - before) / dt) - speed) * ease(7)
    night += (nightGoal - night) * ease(7)
    look(held.x * dt * 1.5, held.y * dt * 1.5)
    // A finger has no resting place, so walking on brings the view back ahead.
    if (dragged) gaze.multiplyScalar(Math.exp(-Math.abs(speed) * dt * 3.4))
    // An open picture holds still in front of the visitor.
    const free = opened < 0 ? 1 : .06
    grip += (Number(aiming && hovered >= 0 && fits(frames[hovered])) - grip) * ease(12)
    eyes.x += (gaze.x * free - eyes.x) * ease(4 * (1 - grip))
    eyes.y += (gaze.y * free - eyes.y) * ease(4 * (1 - grip))
    intro = instant ? 1 : Math.min(1, intro + dt / 1.9)

    const s = station * STEP
    const rush = Math.min(1, Math.abs(speed) / 2.6)
    camera.fov = baseFov + rush * 11
    camera.updateProjectionMatrix()
    // On a phone the side walls are seen almost edge on, so the visitor steps
    // away from the wall that holds the current picture and turns towards it.
    const at = Math.floor(station)
    const between = station - at
    const lean = narrow * mix(side(at), side(at + 1), between * between * (3 - 2 * between))
    const eye = .1
    camera.position.set(bendX(s) + eyes.x * .1 - lean * STEP_ASIDE, bendY(s) + eye + eyes.y * .06, -s)
    const far = s + 8
    point.set(mix(bendX(s), bendX(far), .82) + lean * LOOK_ASIDE, mix(bendY(s), bendY(far), .82) + eye * .4, -far)
    camera.up.set(-(bendX(s + 5) - bendX(s)) * .035, 1, 0)
    camera.lookAt(point)
    camera.quaternion.multiply(twist.setFromEuler(tilt.set(eyes.y, -eyes.x, 0)))
    camera.updateMatrixWorld()

    shared.uCamera.value = s
    const start = clamp(intro)
    shared.uReach.value = 2 + (REACH - 2) * (1 - (1 - start) ** 2.6)
    shared.uNight.value = night
    const page = shared.uPage.value.lerpVectors(pages[0], pages[1], night)
    renderer.setClearColor(sky.setRGB(page.x, page.y, page.z))
    wires.uniforms.uInk.value.lerpVectors(inks[0], inks[1], night)
    wires.uniforms.uStart.value = Math.floor((s - 7) * 2) / 2

    let away = 0
    for (const frame of frames) {
      const goalOpen = frame.n === opened ? 1 : 0
      const step = dt / (goalOpen ? .95 : .7)
      frame.amount = instant ? goalOpen : clamp(frame.amount + Math.sign(goalOpen - frame.amount) * step)
      if (Math.abs(goalOpen - frame.amount) < 1e-4) frame.amount = goalOpen
      away = Math.max(away, frame.amount)
      const { uOpen, uTarget, uHover, uOrigin } = frame.uniforms
      uOpen.value = frame.amount
      uHover.value += ((frame.n === hovered && opened < 0 ? 1 : 0) - uHover.value) * ease(12)
      const lifted = frame.amount > 0
      frame.ghost.visible = lifted
      frame.mesh.renderOrder = lifted ? 5 : 0
      const ahead = uOrigin.value.z - s
      frame.mesh.visible = lifted || (ahead > -7 && ahead < shared.uReach.value + 2)
      // A picture on its way back keeps the place it is coming from.
      if (goalOpen && target) {
        const tall = Math.tan(camera.fov * Math.PI / 360) * 2
        const across = tall * camera.aspect
        uTarget.value.set(
          ((target.left + target.width / 2) / width * 2 - 1) * across,
          (1 - (target.top + target.height / 2) / height * 2) * tall,
          target.width / width * across,
          target.height / height * tall,
        )
      }
    }
    shared.uDim.value = away * away * (3 - 2 * away)
    for (const work of works) {
      if (work.picture.value !== blank) work.loaded.value += (1 - work.loaded.value) * ease(5)
    }

    // Each picture lights the wires around it. Only the closest ones count.
    const { uGlow, uTint } = wires.uniforms
    const first = Math.max(0, Math.min(total - GLOWS, Math.floor(station) - 2))
    for (let i = 0; i < GLOWS; i++) {
      const frame = frames[first + i]
      if (!frame) { uGlow.value[i].set(0, 0, -99); continue }
      uGlow.value[i].copy(frame.uniforms.uOrigin.value)
      uTint.value[i].copy(works[frame.index].tint)
    }

    const facing = Math.round(station)
    if (facing !== announced) {
      announced = facing
      options.onStation(facing)
    }
    screen()
  }

  function tick(now: number) {
    raf = 0
    if (gone || !running) return
    const dt = options.calm ? 0 : Math.min(.05, Math.max(.001, (now - last) / 1000))
    last = now
    place(dt)
    // The corridor moves under a still mouse too, so look again every frame.
    const over = mouse && opened < 0 ? pick(mouse.x, mouse.y) : -1
    if (over !== hovered) {
      hovered = over
      options.onHover(over)
    }
    renderer.render(scene, camera)
    // Visitors who prefer less motion get one still view for each change.
    if (!options.calm) raf = requestAnimationFrame(tick)
  }

  function wake() {
    if (raf || gone || !running) return
    last = performance.now()
    raf = requestAnimationFrame(tick)
  }

  function resize() {
    const box = canvas.getBoundingClientRect()
    width = Math.max(1, box.width)
    height = Math.max(1, box.height)
    // Full resolution on phones and laptops, capped on very large screens.
    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(4.2e6 / (width * height)))
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    wires.uniforms.uLine.value = Math.max(.75, ratio * .56)
    camera.aspect = width / height
    layout()
    wake()
  }

  // The part of a picture in front of the eyes, as the visitor sees it. With
  // the head turned, a picture can start behind them.
  function outline(frame: typeof frames[number]) {
    const { uOrigin, uX, uY } = frame.uniforms
    const corners = [[-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0]].map(([x, y]) => {
      const at = uOrigin.value.clone().addScaledVector(uX.value, x).addScaledVector(uY.value, y)
      return at.set(at.x + bendX(at.z), at.y + bendY(at.z), -at.z).applyMatrix4(camera.matrixWorldInverse)
    })
    const front = -.06
    const seen = corners.flatMap((corner, i) => {
      const next = corners[(i + 1) % corners.length]
      const kept = corner.z < front ? [corner.clone()] : []
      if (corner.z < front !== next.z < front) kept.push(corner.clone().lerp(next, (front - corner.z) / (next.z - corner.z)))
      return kept
    })
    return seen.map(at => {
      at.applyMatrix4(camera.projectionMatrix)
      return [(at.x + 1) / 2 * width, (1 - at.y) / 2 * height]
    })
  }

  // A picture larger than the screen never holds the head, or the visitor could
  // not look past it.
  function fits(frame: typeof frames[number]) {
    return outline(frame).every(([x, y]) => x > 0 && x < width && y > 0 && y < height)
  }

  function pick(x: number, y: number) {
    const box = canvas.getBoundingClientRect()
    x -= box.left
    y -= box.top
    const s = shared.uCamera.value
    return frames.find(frame => {
      const ahead = frame.uniforms.uOrigin.value.z - s
      if (ahead < -7 || ahead > 34) return false
      const shape = outline(frame)
      let inside = false
      for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
        const [ax, ay] = shape[i]
        const [bx, by] = shape[j]
        if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside
      }
      return inside
    })?.n ?? -1
  }

  const lost = (event: Event) => { event.preventDefault(); options.onLost() }
  canvas.addEventListener('webglcontextlost', lost)

  return {
    walk(next, instant) {
      goal = clamp(next, 0, count - 1)
      if (instant) station = goal
      wake()
    },
    open(piece) {
      opened = piece ?? -1
      wake()
    },
    frame(rect) {
      target = rect
      wake()
    },
    pick,
    point(at) {
      mouse = at
      if (at && !options.calm) {
        const box = canvas.getBoundingClientRect()
        // The menu covers the top of the view, so looking up peaks below it.
        gaze.set(swing(((at.x - box.left) / width * 2 - 1) * 1.05), swing((1 - (at.y - box.top) / height * 2) * 1.22))
        dragged = false
        aiming = true
      }
      if (options.calm) wake()
    },
    turn(x, y) {
      held.set(x, y)
      if (x || y) dragged = aiming = false
      if (options.calm) look(x * .26, y * .26)
      wake()
    },
    drag(x, y) {
      dragged = true
      aiming = false
      look(-x / width * QUARTER * 1.2, y / width * QUARTER * 1.2)
      wake()
    },
    theme(dark) {
      nightGoal = dark ? 1 : 0
      wake()
    },
    run(next) {
      running = next
      if (next) wake()
      else screen()
    },
    resize,
    dispose() {
      gone = true
      running = false
      cancelAnimationFrame(raf)
      canvas.removeEventListener('webglcontextlost', lost)
      for (const work of works) {
        if (work.video) {
          work.video.pause()
          work.video.removeAttribute('src')
          work.video.load()
        }
        work.film?.dispose()
        work.map.dispose()
      }
      for (const frame of frames) {
        frame.material.dispose()
        frame.shadow.dispose()
      }
      sheet.dispose()
      walls.geometry.dispose()
      wires.dispose()
      renderer.dispose()
      // Browsers keep only a few contexts alive. Switching views back and forth
      // would use them up, so a canvas that left the page gives its own back.
      if (!canvas.isConnected) renderer.forceContextLoss()
    },
  }
}
