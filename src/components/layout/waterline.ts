// Light entering the river through a rippled surface. Stretch the same
// small fan of rays at two speeds instead of sampling noise per pixel.
function sunlight() {
  const fan = document.createElement('canvas')
  fan.width = 768
  fan.height = 128
  const ctx = fan.getContext('2d')!
  for (let i = 0; i < 360; i++) {
    const x = Math.random() * fan.width
    const falloff = Math.exp(-(((x - 297) / 126) ** 2))
    const width = 1 + 18 * Math.random() ** 3
    ctx.fillStyle = `rgba(255, 246, 216, ${(.01 + falloff * .13) * Math.random()})`
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + width, 0)
    ctx.lineTo(x * 1.45 - 63 + width * 2, fan.height)
    ctx.lineTo(x * 1.45 - 63, fan.height)
    ctx.fill()
  }
  const fade = ctx.createLinearGradient(0, 0, 0, fan.height)
  fade.addColorStop(0, '#fff')
  fade.addColorStop(.42, '#ffffff4a')
  fade.addColorStop(1, '#ffffff00')
  ctx.globalCompositeOperation = 'destination-in'
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, fan.width, fan.height)
  return fan
}

export function createWaterline(canvas: HTMLCanvasElement, day: boolean) {
  const ctx = canvas.getContext('2d')!
  const scale = Math.min(devicePixelRatio, 1.25, 1600 / Math.max(innerWidth, innerHeight))
  const w = canvas.width = Math.round(innerWidth * scale)
  const h = canvas.height = Math.round(innerHeight * scale)
  const amplitude = Math.min(w * .052, h * .056)
  const steps = Math.ceil(w / 2)
  const crest = new Float32Array(steps + 1)
  const rays = sunlight()
  const glints = Array.from({ length: Math.round(w / 4) }, () => ({
    x: Math.random(), distance: Math.random() ** 2, length: 2 + Math.random() ** 2 * 50,
  }))
  const air = Array.from({ length: Math.round(w / 9) }, () => ({
    x: Math.random() * w, y: Math.random(), radius: .45 + Math.random() ** 5 * 6.5,
  }))

  return (depth: number, time: number) => {
    const level = 1.055 - 1.17 * depth
    const y = level * h
    canvas.parentElement!.style.setProperty('--surface', `${100 * level}dvh`)
    ctx.clearRect(0, 0, w, h)
    ctx.save()
    ctx.beginPath()
    for (let i = 0; i <= steps; i++) {
      const x = w * i / steps
      const phase = x / amplitude
      // Opposing swells, then the much tighter ripples along their crests.
      crest[i] = y + amplitude * (
        .55 * Math.sin(phase * .27 - time * 3.7) +
        .31 * Math.sin(phase * .54 + time * 4.1) +
        .13 * Math.cos(phase * 1.23 - time * 5.8) +
        .053 * Math.sin(phase * 2.8 + time * 9) +
        .02 * Math.sin(phase * 6.5 - time * 13)
      )
      ctx.lineTo(x, crest[i])
    }
    ctx.lineTo(w, h)
    ctx.lineTo(0, h)
    ctx.closePath()
    ctx.clip()

    const water = ctx.createLinearGradient(0, y - amplitude, 0, y + h)
    water.addColorStop(0, day ? '#afc6be' : '#525b58')
    water.addColorStop(.15, day ? '#547b83' : '#1e2b2e')
    water.addColorStop(.46, day ? '#294f60' : '#0c151b')
    water.addColorStop(1, day ? '#112b39' : '#04070a')
    ctx.globalAlpha = Math.min(1, .32 + depth * depth * .88)
    ctx.fillStyle = water
    ctx.fillRect(0, 0, w, h)

    ctx.globalAlpha = .64
    ctx.drawImage(rays, w * (-.35 + .023 * Math.sin(2 * time)), y - amplitude, w * 1.6, h * 1.15)
    ctx.globalAlpha = .38
    ctx.drawImage(rays, w * (-.21 - .04 * Math.sin(1.4 * time)), y - amplitude, w * 1.2, h * .8)

    // Fine suspended specks and a few larger pockets of air. The camera's
    // descent moves the whole column, while the air keeps rising through it.
    ctx.strokeStyle = ctx.fillStyle = '#fff9de'
    for (const { x, y: start, radius } of air) {
      const distance = (start + 2 - (time * (.06 + radius * .024)) % 1) % 1
      const bx = x + Math.sin(start * w + time * 4) * (2 + radius)
      const by = y - amplitude + distance * (h + 2 * amplitude)
      if (by > h + radius || by < -radius) continue
      ctx.globalAlpha = (.25 + .32 * Math.sin(x + time * 2) ** 2) * (1 - distance ** 2)
      ctx.beginPath()
      if (radius < 1.8) {
        ctx.arc(bx, by, radius, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.lineWidth = 1
        ctx.ellipse(bx, by, radius, radius * .89, .3 * Math.sin(x + time), 0, Math.PI * 2)
        ctx.globalAlpha *= .42
        ctx.stroke()
        ctx.globalAlpha *= 2.7
        ctx.beginPath()
        ctx.arc(bx, by, radius * .76, 3.44, 4.8)
        ctx.stroke()
        ctx.fillRect(bx + radius * .32, by + radius * .42, radius * .28, 1)
      }
    }

    // A narrow dark lip and broken threads of light skim the underside.
    ctx.lineJoin = 'round'
    for (const [offset, width, alpha] of [[6, 9, .55], [0, 4, .94], [12, 1, .34], [19, .7, .21]]) {
      ctx.beginPath()
      for (let i = 0; i <= steps; i++) {
        const x = w * i / steps
        const bend = .8 + .29 * Math.sin(x * .06 - time * 7) + .16 * Math.cos(x * .11 + time * 12)
        ctx.lineTo(x, crest[i] + offset * scale * bend)
      }
      ctx.lineWidth = width * scale
      ctx.globalAlpha = alpha
      ctx.strokeStyle = width === 9 ? '#0c2026' : '#faefd5'
      ctx.stroke()
    }
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#fff6dd'
    for (const { x: start, distance, length } of glints) {
      const x = start * w + 7 * Math.sin(time * 4 + distance * 10)
      const low = Math.max(0, Math.floor(x * steps / w))
      const high = Math.min(steps, low + Math.ceil(length * scale / 2))
      const offset = 2 + distance * amplitude * 1.12
      ctx.lineWidth = scale * (.55 + 1.7 * (1 - distance) ** 4)
      ctx.globalAlpha = (.15 + .7 * Math.sin(time * 5 + start * 32) ** 2) * (1 - distance)
      ctx.beginPath()
      for (let i = low; i <= high; i++) {
        ctx.lineTo(w * i / steps, crest[i] + offset * (1 + .22 * Math.sin(i * .11 + time * 8)))
      }
      ctx.stroke()
    }
    ctx.restore()
  }
}
