import { useEffect, useRef, useState } from 'react'
import type { GalleryWork } from './project-card'

// Scene coordinates are in wall panels. Station zero is the entrance.
// Each pair of pictures shares a bay. The visitor walks forward between
// stops while the line of sight turns toward each painting in turn.
function poseAt(station: number, halfWidth: number, portrait: boolean) {
  if (!station) return { z: portrait ? .88 : .98, yaw: 0, x: 0 }
  const left = station % 2 === 1
  const side = left ? 1 : -1
  const bay = Math.floor((station - 1) / 2)
  const approach = portrait ? (left ? .18 : .09) : (left ? .4 : .21)
  const x = side * (portrait ? .16 : .055)
  const yaw = Math.atan2(halfWidth + Math.abs(x), approach) - (portrait ? 0 : .17)
  return { z: approach - bay, yaw: yaw * side, x }
}

export function useGalleryCamera(works: GalleryWork[]) {
  const walk = useRef<HTMLDivElement>(null)
  const world = useRef<HTMLDivElement>(null)
  const [station, setStation] = useState(0)
  const navigate = useRef<(index: number, relative: boolean) => void>(() => {})
  const count = works.length

  useEffect(() => {
    const path = walk.current
    const scene = world.current
    const stage = scene?.parentElement
    const hall = stage?.parentElement
    if (!path || !hall || !stage || !scene || !count) return

    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const unit = scene.offsetHeight
    let start = 0
    let stride = 1
    let portrait = false
    let halfWidth = .525
    let entranceLens = 0
    let viewingLens = 0
    let target = 0
    let position = 0
    let speed = 0
    let frame = 0
    let lastTime = 0
    let settle = 0
    let moving = false
    let commandedY = -1

    const measure = () => {
      start = path.getBoundingClientRect().top + window.scrollY
      stride = Math.max(1, (path.offsetHeight - hall.offsetHeight) / count)
      const width = stage.clientWidth
      const height = stage.clientHeight
      portrait = width < height * .9
      halfWidth = portrait ? .29 : .525
      entranceLens = Math.min(width * (portrait ? .94 : .55), height * .81)
      viewingLens = Math.min(width * (portrait ? .58 : .48), height * .54)
      scene.style.setProperty('--half', halfWidth * unit + 'px')
    }

    const progress = () => Math.min(count, Math.max(0, (window.scrollY - start) / stride))

    const paint = () => {
      const nearest = Math.round(position)
      setStation(nearest)
      const point = reduced.matches ? nearest : position
      const low = Math.floor(point)
      const high = Math.min(low + 1, count)
      const a = poseAt(low, halfWidth, portrait)
      const b = poseAt(high, halfWidth, portrait)
      const u = point - low
      const t = u * u * (3 - 2 * u)
      const mix = (a: number, b: number) => a + (b - a) * t
      const z = mix(a.z, b.z) * unit
      const x = mix(a.x, b.x) * unit
      // Look down the aisle when passing several pictures in one gesture.
      const focus = reduced.matches ? 1 : Math.max(0, 1 - Math.abs(speed) * .13)
      const yaw = mix(a.yaw, b.yaw) * focus
      const lens = low === 0 ? mix(entranceLens, viewingLens) : viewingLens
      const eye = unit * (portrait ? .115 : .074)
      stage.style.perspective = lens + 'px'
      scene.style.transform = `translateZ(${lens}px) rotateY(${-yaw}rad) translate3d(${-x}px,${-eye}px,${-z}px)`
    }

    function tick(now: number) {
      const dt = Math.min(.064, Math.max(0, now - lastTime) / 1000)
      lastTime = now
      const rate = moving ? 10 : 7.6
      const delta = position - target
      const decay = Math.exp(-rate * dt)
      const slope = speed + rate * delta
      position = target + (delta + dt * slope) * decay
      speed = (speed - rate * dt * slope) * decay
      if (reduced.matches || (Math.abs(position - target) < .0005 && Math.abs(speed) < .01)) {
        position = target
        speed = 0
        frame = 0
      } else {
        frame = requestAnimationFrame(tick)
      }
      paint()
    }

    function follow(next: number) {
      target = next
      if (frame) return
      lastTime = performance.now()
      frame = requestAnimationFrame(tick)
    }

    function scroll() {
      if (Math.abs(window.scrollY - commandedY) < 1) return
      commandedY = -1
      window.clearTimeout(settle)
      moving = true
      follow(progress())
      // Let the camera settle without taking control of the native scrollbar.
      settle = window.setTimeout(() => {
        moving = false
        follow(Math.round(progress()))
      }, 180)
    }

    const go = (index: number, relative: boolean) => {
      window.clearTimeout(settle)
      moving = false
      const next = relative ? Math.round(target) + index : index + 1
      if (next < 0 || next > count) { follow(Math.round(target)); return }
      commandedY = Math.round(start + next * stride)
      window.scrollTo({ top: commandedY, behavior: 'instant' })
      follow(next)
    }
    navigate.current = go

    function align() {
      const previousStride = stride
      const previous = progress()
      const inHall = window.scrollY <= start + previousStride * count + 1
      measure()
      if (previousStride !== stride && inHall) {
        commandedY = Math.round(start + previous * stride)
        window.scrollTo({ top: commandedY, behavior: 'instant' })
      }
      window.clearTimeout(settle)
      moving = false
      speed = 0
      position = target = Math.round(progress())
      paint()
    }

    measure()
    try {
      const slug = sessionStorage.getItem('maia:art')
      const index = works.findIndex(work => work.slug === slug)
      if (index >= 0) {
        sessionStorage.removeItem('maia:art')
        window.scrollTo({ top: start + stride * (index + 1), behavior: 'instant' })
      }
    } catch { /* Private browsing may block storage. */ }
    const observer = new ResizeObserver(() => {
      // On mobile the toolbar changes the viewport during a gesture.
      // Recalculate the projection without interrupting the camera.
      if (frame || moving) {
        measure()
        paint()
      } else {
        align()
      }
    })
    observer.observe(path)
    observer.observe(stage)
    window.addEventListener('scroll', scroll, { passive: true })
    reduced.addEventListener('change', align)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', scroll)
      reduced.removeEventListener('change', align)
      cancelAnimationFrame(frame)
      window.clearTimeout(settle)
    }
  }, [count, works])

  return { walk, world, current: station - 1, navigate }
}
