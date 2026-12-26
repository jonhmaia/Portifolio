// The fall is in screen space. Once the drop hits, the black layer becomes a
// time map: a low value means the ink reaches that piece of the page early.
const forming = 365
const flight = 505
const impact = forming + flight
const spread = 1400
const clamp = (x: number) => Math.max(0, Math.min(1, x))

function makeWash(ctx: CanvasRenderingContext2D, w: number, h: number, horizon: number) {
  const image = ctx.createImageData(w, h)
  const pixels = new Uint32Array(image.data.buffer)
  const arrival = new Uint8Array(pixels.length)
  const edge = new Uint8ClampedArray(256 * 4)
  const colors = new Uint32Array(edge.buffer)

  // Form a fixed paper texture at several scales. It must stay still while
  // the pigment wicks through it, even when the frame rate changes.
  const paper = new Float32Array(pixels.length)
  for (let size = Math.max(w, h) / 5, strength = .82; size > 2; size *= .5, strength *= .72) {
    const stride = Math.ceil(w / size) + 1
    const grid = Float32Array.from({ length: stride * (Math.ceil(h / size) + 1) }, () => Math.random() - .5)
    for (let y = 0; y < h; y++) {
      const row = Math.floor(y / size)
      const fy = y / size - row
      for (let x = 0; x < w; x++) {
        const col = Math.floor(x / size)
        const fx = x / size - col
        const i = row * stride + col
        const a = grid[i] + fx * (grid[i + 1] - grid[i])
        const b = grid[i + stride] + fx * (grid[i + stride + 1] - grid[i + stride])
        paper[y * w + x] += (a + fy * (b - a)) * strength
      }
    }
  }

  // Secondary blots pick out the moon, the banks and the reflection before
  // they run into one another. Their positions follow the river's framing.
  const aspect = Math.min(1, w / h)
  const moonX = w < h ? .38 : .23
  const moonY = w < h ? .31 : .19
  function distance(x: number, y: number) { return Math.sqrt(x * x + y * y) }
  for (let y = 0, i = 0; y < h; y++) {
    const v = y / h
    for (let x = 0; x < w; x++, i++) {
      const u = x / w
      const t = Math.min(
        distance((u - .5) * aspect, v - horizon) * 1.34,
        .16 + distance(u - moonX, v - moonY) * 1.68,
        .27 + distance(u - .78, v - .59) * 1.47,
        .34 + distance(u - .42, v - .83) * 1.64,
        .39 + distance(u - .86, v - .24) * 1.82,
        .43 + distance(u - .13, v - .65) * 1.65
      )
      const fiber = paper[i] + (Math.random() - .5) * .095
      arrival[i] = Math.round(255 * clamp(t + Math.min(t * 1.14, .34) * fiber))
    }
  }

  return (progress: number) => {
    // Only the wet edge changes color. Update its tiny palette once per
    // frame, then copy a single packed pixel per sample.
    const wave = progress * 1.13
    for (let i = 0; i < 256; i++) {
      const d = wave - i / 255
      const rim = clamp(1 - Math.abs(d - .016) * 22)
      const ink = rim * (.26 + .74 * clamp(1 - progress * 4)) * clamp(progress * 28)
      edge[i * 4] = 250 * ink
      edge[i * 4 + 1] = 236 * ink
      edge[i * 4 + 2] = 213 * ink
      edge[i * 4 + 3] = 255 * clamp(1 - d * 12)
    }
    for (let i = 0; i < pixels.length; i++) pixels[i] = colors[arrival[i]]
    ctx.putImageData(image, 0, 0)
  }
}

// Draw in units of the resting radius. The neck and the bead share an
// outline up to pinch-off. After release, surface tension rounds the bead.
function drawDrop(ctx: CanvasRenderingContext2D, radius: number, height: number, ms: number) {
  const load = clamp(ms / forming)
  const air = Math.max(0, ms - forming)
  const flying = air / flight
  const pull = load ** 4
  const distance = height / radius - 1.14 - 2.85
  // Match the downward velocity of the stretching neck at release.
  const initial = Math.min(distance * .6, 6.25 * flight / forming)
  const center = -.46 + 2.33 * load + .98 * pull
    + initial * flying + (distance - initial) * flying * flying
  const neck = .65 * (1 - load ** 1.65)
  const seam = .85 * load ** 2
  const recoil = (1 - clamp(air / 155)) ** 2
  const wobble = .16 * pull * Math.exp(-air / 130) * Math.cos(air * .035)
  const size = .46 + .54 * (1 - (1 - load) ** 2)
  const ry = size * (1 + wobble + .14 * flying ** 2)
  const rx = size * Math.sqrt(size / ry)
  const thread = pull * recoil + .15 * flying ** 2
  const tip = air ? center - ry - .84 * thread : Math.min(seam, center - ry - .84 * thread)
  const shoulder = .5523 * rx

  ctx.save()
  ctx.translate(0, center * radius)
  ctx.scale(radius, radius)
  const ink = ctx.createRadialGradient(-.36, -.42, .02, .05, .04, 1.25)
  ink.addColorStop(0, '#fffdf7')
  ink.addColorStop(.4, '#f7efdd')
  ink.addColorStop(.74, '#cfbca1')
  ink.addColorStop(.84, '#eddfc8')
  ink.addColorStop(1, '#c3ae8c')
  ctx.fillStyle = ink

  // A short meniscus draws back into the edge when the neck breaks.
  const lip = 1.5 * (.65 + .35 * load) * recoil
  if (lip > .002) {
    ctx.beginPath()
    ctx.moveTo(-lip, -center)
    ctx.bezierCurveTo(-neck, .07 * recoil - center, -neck, seam * .56 * recoil - center, -neck, seam * recoil - center)
    ctx.lineTo(neck, seam * recoil - center)
    ctx.bezierCurveTo(neck, seam * .56 * recoil - center, neck, .07 * recoil - center, lip, -center)
    ctx.fill()
  }
  ctx.beginPath()
  ctx.moveTo(neck, tip - center)
  ctx.bezierCurveTo(neck + shoulder * (1 - thread), tip - center + thread * 1.18,
    rx, -.62 * ry, rx, 0)
  ctx.bezierCurveTo(rx, .5523 * ry, shoulder, ry, 0, ry)
  ctx.bezierCurveTo(-shoulder, ry, -rx, .5523 * ry, -rx, 0)
  ctx.bezierCurveTo(-rx, -.62 * ry, -neck - shoulder * (1 - thread),
    tip - center + thread * 1.18, -neck, tip - center)
  ctx.closePath()
  ctx.fill()
  ctx.clip()
  ctx.fillStyle = 'rgba(255, 255, 255, .9)'
  ctx.beginPath()
  ctx.ellipse(-.47 * rx, -.4 * ry, .1 * rx, .22 * ry, .67, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function makeSplash(ctx: CanvasRenderingContext2D, radius: number) {
  // Jets leave the crown at different angles. The finer drops travel
  // farther and fall back under gravity as they soak into the paper.
  const jets = Array.from({ length: 24 }, (_, i) => {
    const angle = (i + Math.random() * .84) * Math.PI * 2 / 24
    const speed = 5 + Math.random() * 9
    return {
      x: Math.cos(angle) * speed, y: Math.sin(angle) * speed * .49 - 3.2,
      thickness: (.06 + Math.random() ** 2 * .155),
      life: 200 + Math.random() * 300,
    }
  })
  return (ms: number) => {
    ctx.save()
    ctx.scale(radius, radius)
    ctx.fillStyle = '#faf2e7'
    if (ms < 180) {
      const t = ms / 180
      const compression = 1 - (1 - clamp(ms / 38)) ** 2
      const width = 1 + 5 * (1 - (1 - t) ** 2)
      const depth = 1 - .7 * compression + t * 2.9
      // The first contact is the bottom of the drop, not its center.
      ctx.globalAlpha = (1 - t * t) ** 2
      ctx.beginPath()
      for (let j = 0; j <= 96; j++) {
        const angle = j * Math.PI / 48
        const edge = 1 + t * (.16 * Math.sin(5 * angle) + .105 * Math.sin(11 * angle + .8))
        ctx.lineTo(width * edge * Math.cos(angle), depth * edge * Math.sin(angle) + compression - 1)
      }
      ctx.fill()
    }
    const time = (ms - 18) / 400
    if (time > 0) {
      for (const jet of jets) {
        const t = (ms - 18) / jet.life
        if (t >= 1) continue
        const x = jet.x * time
        const y = (jet.y + 6 * time) * time
        const r = jet.thickness * (1 - t * t)
        const angle = Math.atan2(jet.y + 12 * time, jet.x)
        ctx.globalAlpha = (1 - t * t) * .93
        ctx.beginPath()
        ctx.ellipse(x, y, r * (1 + 2.1 * (1 - t) ** 5), r, angle, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.restore()
  }
}

// Prepaint the silhouettes in one narrow strip. Stepping a single transform
// lets the browser play the fall while the main thread prepares the river.
function prepareFall(ctx: CanvasRenderingContext2D, radius: number, height: number, scale: number) {
  const canvas = ctx.canvas
  const strip = canvas.parentElement!
  const steps = 60
  const resolution = Math.min(1, 20 / radius)
  const pitch = Math.ceil(radius * 3.2 * resolution)
  canvas.width = pitch * (steps + 1)
  canvas.height = Math.ceil(height * resolution) + 1
  strip.style.width = pitch / (resolution * scale) + 'px'
  canvas.style.width = (steps + 1) * 100 + '%'
  canvas.style.height = canvas.height / (resolution * scale) + 'px'
  for (let i = 0; i <= steps; i++) {
    ctx.save()
    ctx.translate((i + .5) * pitch, 0)
    ctx.scale(resolution, resolution)
    drawDrop(ctx, radius, height, impact * i / steps)
    ctx.restore()
  }
  return () => canvas.animate([
    { transform: 'translateX(0)' },
    { transform: `translateX(-${steps * 100 / (steps + 1)}%)` },
  ], { duration: impact, easing: `steps(${steps}, end)`, fill: 'forwards' })
}

export function playInkOpening(layer: HTMLDivElement, onFinish: () => void) {
  const page = layer.parentElement
  const canvas = layer.querySelector('canvas')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (!page || !canvas || motion.matches || location.hash || scrollY > 1 || navigation?.type === 'back_forward' ||
      !layer.offsetWidth || getComputedStyle(layer).visibility === 'hidden') {
    onFinish()
    return
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return onFinish()
  const scale = Math.min(devicePixelRatio, 1.5, Math.sqrt(900_000 / (innerWidth * innerHeight)))
  const w = Math.round(innerWidth * scale)
  const h = Math.round(innerHeight * scale)
  const horizon = w < h ? .53 : .48
  const radius = Math.max(10, Math.min(17, innerHeight * .019, innerWidth * .031)) * scale
  let wash: ReturnType<typeof makeWash>
  let play: ReturnType<typeof prepareFall>
  let fall: Animation | undefined
  const splash = makeSplash(ctx, radius)
  const listeners = new AbortController()
  let frame = 0
  const requested = performance.now()
  let hit = 0

  function clean() {
    listeners.abort()
    fall?.cancel()
    cancelAnimationFrame(frame)
    page?.removeAttribute('data-ink-spill')
  }
  function finish() {
    clean()
    onFinish()
  }
  const reveal = (now: number) => {
    if (!hit) {
      hit = now
      fall?.cancel()
      canvas.width = w
      canvas.height = h
      canvas.style.width = ''
      canvas.style.height = ''
      canvas.parentElement!.style.width = ''
      layer.style.background = 'transparent'
      page.setAttribute('data-ink-spill', '')
    }
    const age = now - hit
    if (age >= spread) return finish()
    wash(age / spread)
    if (age < 520) {
      ctx.save()
      ctx.translate(w / 2, h * horizon)
      splash(age)
      ctx.restore()
    }
    frame = requestAnimationFrame(reveal)
  }

  const start = (now: number) => {
    play ??= prepareFall(ctx, radius, h * horizon, scale)
    wash ??= makeWash(ctx, w, h, horizon)
    // Start once the river exists, with a deadline for slow or missing WebGL.
    if (now - requested < 700 && !page.querySelector('[data-live]')) {
      frame = requestAnimationFrame(start)
      return
    }
    fall = play()
    fall.addEventListener('finish', () => { frame = requestAnimationFrame(reveal) }, options)
  }

  const options = { signal: listeners.signal, passive: true }
  for (const event of ['pointerdown', 'keydown', 'wheel', 'hashchange', 'pagehide', 'resize']) {
    window.addEventListener(event, finish, options)
  }
  window.addEventListener('scroll', () => { if (scrollY > 1) finish() }, options)
  motion.addEventListener('change', finish, options)
  document.addEventListener('visibilitychange', finish, options)
  layer.addEventListener('animationend', finish, options)
  frame = requestAnimationFrame(start)
  return clean
}
