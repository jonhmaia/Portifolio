'use client'

import { useEffect, useRef } from 'react'

type Point = { x: number; y: number; time: number }

// Source rectangles for the three brush imprints in the supplied artwork.
// They run from dry, broken bristles on the left to wet paint on the right.
const strokes = [
  { y: 26, width: 221, height: 61 },
  { y: 110, width: 247, height: 46 },
  { y: 166, width: 215, height: 64 },
]
const lifetime = 670

export function InkTrail() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const brush = new Image()
    brush.src = '/nanquim/tracos.png'
    const points: Point[] = []
    let swatch = -1
    let frame = 0
    let pressed = false
    let stamp: Point | null = null
    let lifted = false

    const clear = () => {
      cancelAnimationFrame(frame)
      frame = 0
      points.length = 0
      stamp = null
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
    const resize = () => {
      clear()
      if (motion.matches || !canvas.clientWidth || !canvas.clientHeight) return
      const dpr = Math.min(devicePixelRatio, 1.5, Math.sqrt(2600000 / (canvas.clientWidth * canvas.clientHeight)))
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      ctx.scale(dpr, dpr)
      ctx.globalCompositeOperation = 'screen'
    }

    const draw = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const end = points.at(-1)
      if (!end || time - end.time >= lifetime) return clear()
      frame = requestAnimationFrame(draw)
      if (!brush.naturalWidth) return

      const sprite = strokes[swatch]
      const size = Math.min(1.32, Math.max(.8, canvas.clientWidth / 1160))
      const maxLength = sprite.width * size * (pressed ? 1 : .7)
      const fade = Math.min(1, (lifetime - time + end.time) / 390)
      const width = sprite.height * size * (pressed ? .38 : .28)

      // A tap deposits a short loaded mark even without lateral movement.
      if (stamp && time - stamp.time < 480) {
        const age = (time - stamp.time) / 480
        const length = size * (28 + 24 * Math.sqrt(age))
        ctx.save()
        ctx.translate(stamp.x, stamp.y)
        ctx.rotate(-.16)
        ctx.globalAlpha = (1 - age) * .83
        ctx.drawImage(brush, 0, sprite.y, sprite.width, sprite.height, -length*.62, -width/2, length, width)
        ctx.restore()
      }

      // Walk backwards along the pointer's path. Small overlapping sections keep
      // the brush grain continuous through turns and put the wet tip at the cursor.
      let distance = 0
      let previousAngle: number | undefined
      for (let i = points.length - 1; i > 0; i--) {
        const to = points[i], from = points[i - 1]
        const dx = to.x - from.x, dy = to.y - from.y
        const segment = Math.hypot(dx, dy)
        if (!segment) continue
        const length = Math.min(segment, maxLength - distance)
        const angle = Math.atan2(dy, dx)
        const turn = previousAngle === undefined ? 0 : previousAngle - angle
        const overlap = 1 + Math.min(segment * .6, width * .42 * Math.abs(Math.sin(turn)))
        const fraction = Math.min(1, (lifetime - time + to.time) / 350)
        if (fraction <= 0) break
        const sx = sprite.width * (1 - (distance + length) / maxLength)
        const sw = sprite.width * length / maxLength
        ctx.save()
        ctx.translate(to.x, to.y)
        ctx.rotate(angle)
        ctx.globalAlpha = Math.max(0, fraction * fade) * .98
        ctx.drawImage(brush, Math.max(0, sx), sprite.y, sw, sprite.height,
          -length, -width / 2, length + overlap, width)
        ctx.restore()
        previousAngle = angle
        distance += length
        if (distance >= maxLength) break
      }
    }

    const paint = (event: PointerEvent) => {
      if (motion.matches || !event.isPrimary || !(event.target instanceof Element)) return
      const target = event.target
      const item = target.closest<HTMLElement>('[data-ink-cover], [data-ink-target]')
      if (item) {
        const box = item.getBoundingClientRect()
        item.style.setProperty('--ink-x', (event.clientX - box.left) + 'px')
        item.style.setProperty('--ink-y', (event.clientY - box.top) + 'px')
      }
      // Lift the brush at a painted control. Its own pigment takes over there.
      if (item?.hasAttribute('data-ink-target') || target.closest('input, textarea, select, [contenteditable]')) {
        lifted = true
        return
      }
      const dab = event.type === 'pointerdown'
      if (event.pointerType === 'touch' && !dab && !event.buttons) return
      const point = { x: event.clientX, y: event.clientY, time: performance.now() }
      const last = points.at(-1)
      if (lifted || dab || !last || point.time - last.time > 150) {
        lifted = false
        stamp = null
        swatch = (swatch + 1) % strokes.length
        points.length = 0
      } else if (Math.hypot(point.x - last.x, point.y - last.y) < 1.8) {
        return
      }
      if (dab) stamp = point
      pressed = event.buttons === 1
      points.push(point)
      if (points.length > 110) points.shift()
      if (!frame) frame = requestAnimationFrame(draw)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    window.addEventListener('pointermove', paint, { passive: true })
    window.addEventListener('pointerdown', paint, { passive: true })
    motion.addEventListener('change', resize)
    document.addEventListener('visibilitychange', clear)
    return () => {
      observer.disconnect()
      window.removeEventListener('pointermove', paint)
      window.removeEventListener('pointerdown', paint)
      motion.removeEventListener('change', resize)
      document.removeEventListener('visibilitychange', clear)
      clear()
    }
  }, [])

  return <canvas className="ink-trail" ref={ref} aria-hidden="true" />
}
