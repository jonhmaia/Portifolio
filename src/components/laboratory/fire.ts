// The small heat field is shared by the falling flame and the fire on the logs.
// Noise travels up through the field. The two layers move at different speeds
// so the tips stretch, separate, and cool as they rise.
const size = 160
const fall = 1.12
const clamp = (n: number) => Math.min(1, Math.max(0, n))

function furnace() {
  const buffer = document.createElement('canvas')
  buffer.width = buffer.height = size
  const paint = buffer.getContext('2d')!
  const pixels = paint.createImageData(size, size)
  const temperature = new Float32Array(size * size)
  const field = Float32Array.from({ length: 256 * 256 }, () => Math.random() - .5)

  function noise(x: number, y: number) {
    const i = Math.floor(x), j = Math.floor(y)
    let u = x - i, v = y - j
    u *= u * (3 - 2 * u)
    v *= v * (3 - 2 * v)
    const row = (j & 255) << 8, next = ((j + 1) & 255) << 8
    const l = i & 255, r = (i + 1) & 255
    return (field[row + l] * (1 - u) + field[row + r] * u) * (1 - v)
      + (field[next + l] * (1 - u) + field[next + r] * u) * v
  }

  return (time: number, falling: boolean) => {
    const drift = .15 * Math.sin(3.3 * time) + .1 * Math.sin(7.2 * time)
    const stroke = falling ? 2.45 : 1.82
    for (let row = 0; row < size; row++) {
      const y = 1 - row / size
      const rise = y * 4.5 - time * 5.4
      const wind = drift * y * y + noise(33, rise) * y * .46
      for (let col = 0; col < size; col++) {
        const x = col * 2 / size - 1
        const curl = noise(3 * x, rise) + .35 * noise(8 * x, rise * 2.4)
        const u = x + wind + curl * (.09 + .43 * y)
        const eddy = noise(u * 5.2 + time * .4, rise * .8 + curl * .75)
        const detail = noise(u * 13, rise * 2.2 + eddy)
        const fuel = falling
          ? .92 - 1.32 * Math.abs(u) - Math.max(0, .17 - y) * 4.8
          : .85 - .95 * Math.abs(u) + .12 * Math.sin(u * 18 + time * 2.6)
        const heat = fuel - y * 1.24 + (eddy * .8 + detail * .21) * (falling ? .62 : 1)
        const n = row * size + col
        temperature[n] = heat
        const edge = clamp((1 - Math.abs(x)) * 8) * clamp((1 - y) * 10)
        // Break up the lower edge where the flames lick along the crossed logs.
        const base = falling ? clamp(y * 8)
          : clamp(y * 7.5 - x * .44 - x * x * .86 + curl * .95 + detail * .52) * clamp(y * 21)
        pixels.data[n * 4 + 3] = row === size - 1 || col === size - 1 ? 0 : 255 * edge * base
      }
    }

    // Trace two isotherms. The local slope keeps the strokes narrow even
    // where the temperature changes slowly across a tongue of flame.
    for (let n = size; n < temperature.length - size; n++) {
      const i = n * 4
      if (!pixels.data[i + 3]) continue
      const heat = temperature[n]
      const core = heat > .25
      const distance = Math.abs(heat - (core ? .44 : .06))
      if (distance > .18) {
        pixels.data[i + 3] = 0
        continue
      }
      const dx = temperature[n + 1] - temperature[n - 1]
      const dy = temperature[n + size] - temperature[n - size]
      const slope = Math.max(.016, .5 * Math.sqrt(dx * dx + dy * dy))
      pixels.data[i] = 255
      pixels.data[i + 1] = core ? 212 : 126
      pixels.data[i + 2] = core ? 140 : 48
      pixels.data[i + 3] *= clamp((core ? stroke * .8 : stroke) - distance / slope)
    }
    paint.putImageData(pixels, 0, 0)
    return buffer
  }
}

export function lightFire(canvas: HTMLCanvasElement) {
  const scene = canvas.parentElement!
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    scene.removeAttribute('data-lab-opening')
    return
  }

  const flame = furnace()
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const controller = new AbortController()
  const { signal } = controller
  const embers = Array.from({ length: 116 }, () => ({
    seed: Math.random(), side: Math.random() * 2 - 1, rate: .37 + Math.random() * .62,
    depth: Math.random(), phase: Math.random() * Math.PI * 2,
  }))
  let width = 0, height = 0, radius = 0, ground = 0
  let frame = 0, last = 0, elapsed = reduced.matches ? fall + 3 : 0
  let paused = false, visible = true

  function halo(x: number, y: number, radius: number, strength: number) {
    const light = ctx!.createRadialGradient(x, y, 0, x, y, radius)
    light.addColorStop(0, `rgba(255,168,51,${strength})`)
    light.addColorStop(.22, `rgba(255,103,12,${strength * .51})`)
    light.addColorStop(.52, `rgba(255,83,4,${strength * .16})`)
    light.addColorStop(1, 'rgba(233,65,0,0)')
    ctx!.fillStyle = light
    ctx!.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }

  function draw() {
    if (!width || !height) return
    const t = elapsed - fall
    const mid = width / 2
    ctx!.clearRect(0, 0, width, height)
    if (t < 0) {
      const p = elapsed / fall
      const w = Math.min(height * .079, 62)
      const h = w * (1.75 + p * .94)
      const x = mid + Math.sin(p * 8) * (1 - p) * w * .45
      const y = (ground + w * .45) * (p * .29 + p * p * .71) - w * .45
      halo(x, y - w * .43, w * 1.8, .38)
      ctx!.drawImage(flame(elapsed, true), x - w / 2, y - h, w, h)
      for (const e of embers.slice(0, 32)) {
        const age = (p * 3 * e.rate + e.seed) % 1
        ctx!.fillStyle = `rgba(255,163,62,${(1 - age) * .9})`
        ctx!.fillRect(x + e.side * w * (.12 + .6 * age), y - h * (.35 + age * 1.6), 1.4, 2 + age * 4)
      }
      return
    }

    if (scene.hasAttribute('data-lab-opening')) scene.removeAttribute('data-lab-opening')
    const burst = 1.25 * Math.exp(-4.8 * t)
    const flicker = Math.sin(t * 6.6) * .058 + Math.sin(t * 14.4) * .04 + Math.sin(t * 23) * .032
    const power = (1 + flicker + burst) * (.28 + .72 * clamp(t * 6))
    const w = radius * (1.94 + .6 * burst)
    // The ignition may flare up across the cards. Once they are legible,
    // keep the tips below their titles, even on the shortest screens.
    const h = Math.min((.25 + .16 * burst) * height, Math.min(.29 * height, radius * 3.2) * power)
    scene.style.setProperty('--heat', Math.min(1, .79 + flicker * 1.6 + burst).toFixed(2))
    ctx!.drawImage(flame(elapsed, false), mid - w / 2, ground - h, w, h + height * .025)

    // Hot fragments thrown out by ignition follow short ballistic paths.
    // The remaining coals rise in the updraft at different depths.
    for (let i = 0; i < embers.length; i++) {
      const e = embers[i]
      const flash = i < 48
      const age = flash ? t * (1.25 + e.rate) : (t * e.rate + e.seed) % 1
      if (age > 1 || (!flash && age > t * e.rate)) continue
      const spread = flash ? age * 2.8 : .34 + age * 1.45
      const x = mid + radius * (e.side * spread + .21 * Math.sin(age * 6 + e.phase) * age)
      const y = ground - height * (flash
        ? age * (.33 + .3 * e.depth) - .42 * age * age
        : age * (.17 + .33 * e.depth))
      const alpha = (1 - age) * (.77 + .21 * Math.sin(age * 21 + e.phase))
      const r = .5 + e.depth ** 3 * 1.55
      ctx!.fillStyle = `rgba(255,${Math.round(106 + 114 * e.seed)},60,${alpha})`
      ctx!.beginPath()
      ctx!.ellipse(x, y, r * .62, r * (flash ? 2.4 : 1.32), e.side * .8, 0, Math.PI * 2)
      ctx!.fill()
      if (e.depth > .74) halo(x, y, r * 5, alpha * .62)
    }
  }

  function tick(now: number) {
    const delta = now - last
    if (delta >= (elapsed < fall + .5 ? 15 : 1000 / 36)) {
      if (last) elapsed += Math.min(65, delta) / 1000
      last = now
      draw()
    }
    frame = requestAnimationFrame(tick)
  }

  function sync() {
    cancelAnimationFrame(frame)
    last = 0
    if (reduced.matches || paused) elapsed = Math.max(elapsed, fall + 2)
    draw()
    if (visible && !document.hidden && !reduced.matches && !paused) frame = requestAnimationFrame(tick)
  }

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const scale = Math.min(devicePixelRatio, 1.5)
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    ctx!.scale(scale, scale)
    const portrait = matchMedia('(max-aspect-ratio: 4/5)').matches
    ground = height * (portrait ? .828 : .864)
    radius = Math.min(width * .22, scene.clientWidth * (portrait ? .152 : .066), height * .16)
    draw()
  }

  function skip() {
    if (elapsed >= fall) return
    elapsed = fall + 2
    draw()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(scene)
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  viewport.observe(scene)
  document.addEventListener('visibilitychange', sync, { signal })
  reduced.addEventListener('change', sync, { signal })
  for (const event of ['keydown', 'pointerdown', 'wheel']) {
    window.addEventListener(event, skip, { passive: true, signal })
  }
  resize()
  sync()

  return {
    pause(value: boolean) {
      paused = value
      sync()
    },
    replay() {
      if (reduced.matches) return
      elapsed = 0
      paused = false
      scene.setAttribute('data-lab-opening', '')
      sync()
    },
    dispose() {
      controller.abort()
      observer.disconnect()
      viewport.disconnect()
      cancelAnimationFrame(frame)
    },
  }
}
