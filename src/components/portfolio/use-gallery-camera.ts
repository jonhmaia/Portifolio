import { useEffect, useRef, useState } from 'react'
import { galleryWall } from './gallery-wall'
import type { GalleryWork } from './project-card'

const clamp = (value: number, max = 1) => Math.max(0, Math.min(value, max))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

// A critically damped axis keeps its momentum if the visitor turns back.
function axis() {
  let value = 0
  let speed = 0
  return (target: number, dt: number, rate: number) => {
    const delta = value - target
    const slope = speed + rate * delta
    const decay = Math.exp(-rate * dt)
    value = target + (delta + dt * slope) * decay
    speed = (speed - rate * dt * slope) * decay
    if (!dt || (Math.abs(target - value) < .0003 && Math.abs(speed) < .003)) {
      value = target
      speed = 0
    }
    return value
  }
}

// Every pair occupies the same cross-section of the corridor. At rest
// the eye is exactly level with the centre line of the chosen frame.
function stop(index: number, entrance: number) {
  return index === 0
    ? { z: entrance, turn: 0 }
    : { z: -Math.floor((index - 1) / 2), turn: index % 2 ? 1 : -1 }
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
    const turn = axis()
    const advance = axis()
    const approach = axis()
    const progress = axis()
    const withdraw = axis()
    const wall = galleryWall(path, hall, stage)
    let exitLength = 0
    let start = 0
    let stride = 1
    let portrait = false
    let halfWidth = .525
    let distance = .44
    let entranceLens = 0
    let viewingLens = 0
    let eyeHeight = 0
    let presented = -1
    let target = 0
    let frame = 0
    let lastTime = 0
    let settle = 0
    let commandedY = -1
    let restingPoint = 0
    let gridShortcut = false

    const measure = () => {
      const width = stage.clientWidth
      const height = stage.clientHeight
      exitLength = wall && !reduced.matches ? height : 0
      if (exitLength) path.dataset.projection = ''
      else wall?.reset()
      start = path.getBoundingClientRect().top + window.scrollY
      stride = Math.max(1, (path.getBoundingClientRect().height - hall.getBoundingClientRect().height - exitLength) / count)
      portrait = width < height * .9
      halfWidth = portrait ? .29 : .525
      entranceLens = Math.min(width * (portrait ? .94 : .55), height * .81)
      distance = portrait ? .235 : .44
      // Reserve the caption and navigation rows before fitting the framed
      // image and its plaque. A phone in landscape uses one compact row.
      const compact = window.innerHeight <= 500
      const stacked = width <= 835 && !compact
      const controls = compact ? 96 : stacked ? 186 + height * .073 : 141 + height * .068
      const available = Math.max(height * .45, height - controls)
      const size = Math.min(width * 1.64, height * 1.04, available / .72)
      viewingLens = size * distance
      eyeHeight = (height / 2 - available * .465) / size - .05
      scene.style.setProperty('--half', halfWidth * unit + 'px')
      if (exitLength) wall?.measure(size)
    }

    const readScroll = () => clamp((window.scrollY - start) / stride, count)

    const paint = (dt: number) => {
      const point = reduced.matches ? Math.round(target) : target
      const index = Math.floor(point)
      const origin = portrait ? .88 : .98
      const from = stop(index, origin)
      const to = stop(Math.min(index + 1, count), origin)
      // Give each painting a short viewing interval on either side of its mark.
      const u = clamp((point - index - .04) / .92)
      const t = u * u * (3 - 2 * u)
      const desiredTurn = mix(from.turn, to.turn, t)
      const desiredZ = mix(from.z, to.z, t)
      const z = advance(desiredZ, dt, 9)
      const heading = turn(desiredTurn, dt, 7)
      const yaw = heading * Math.PI / 2
      const along = progress(point, dt, 9)
      // A quick flick may skip bays. Do not announce projects on a wall
      // the camera never faced, or briefly link to them during the jump.
      const destination = Math.round(point)
      if (presented !== destination && (presented < 0 || Math.abs(along - destination) <= Math.abs(along - presented))) {
        presented = destination
        setStation(destination)
      }

      // Back away from the wall before crossing the aisle. Finish turning
      // first, then ease in along the normal of the canvas, with no roll.
      const aligned = Math.sin(yaw)
      const focus = approach(aligned ** 6, dt, 10)
      let x = aligned * mix(portrait ? .095 : .145, distance - halfWidth, focus)
      const entry = clamp(along)
      const lens = mix(entranceLens, viewingLens, entry)
      let eye = mix(portrait ? .115 : .074, eyeHeight, entry)
      let depth = z
      let pulling = false
      if (wall && exitLength) {
        const scroll = (window.scrollY - start - count * stride) / exitLength
        const amount = clamp(scroll) * clamp(1 - 3 * (count - along))
        const pull = withdraw(amount, dt, gridShortcut ? 6.5 : 11)
        pulling = pull !== amount
        const side = count % 2 ? 1 : -1
        const projection = wall.project(pull, side, viewingLens / distance, eyeHeight)
        if (projection) {
          x += side * distance * (1 / projection.ratio - 1)
          depth += projection.pan
          eye += projection.eye - eyeHeight
        }
      }
      stage.style.perspective = lens + 'px'
      scene.style.transform = `translateZ(${lens}px) rotateY(${-yaw}rad) translate3d(${-x * unit}px,${-eye * unit}px,${-depth * unit}px)`
      return pulling || z !== desiredZ || heading !== desiredTurn || along !== point || focus !== aligned ** 6
    }

    function tick(now: number) {
      const dt = Math.min(.064, Math.max(.001, (now - lastTime) / 1000))
      lastTime = now
      frame = paint(reduced.matches ? 0 : dt) ? requestAnimationFrame(tick) : 0
    }

    function follow(next: number) {
      target = next
      if (frame) return
      lastTime = performance.now()
      frame = requestAnimationFrame(tick)
    }

    function scroll() {
      if (Math.abs(window.scrollY - commandedY) < 1) return
      gridShortcut = false
      commandedY = -1
      window.clearTimeout(settle)
      const raw = readScroll()
      // Resume from the painting the visitor was looking at, even if the
      // scrollbar stopped slightly before or after its exact position.
      const station = Math.round(restingPoint)
      const next = clamp(station + Math.sign(raw - restingPoint), count)
      const interval = Math.abs(next - restingPoint)
      const moved = Math.abs(raw - restingPoint)
      follow(moved < interval ? mix(station, next, moved / interval) : raw)
      settle = window.setTimeout(() => {
        restingPoint = raw
        follow(Math.round(raw))
      }, 290)
    }

    navigate.current = (index, relative) => {
      const next = relative ? Math.round(target) + index : index + 1
      if (next < 0) return
      window.clearTimeout(settle)
      gridShortcut = next > count
      if (gridShortcut) {
        // Both walls are pinned here. Run just the camera animation, without
        // a second browser scroll animation competing for the same frames.
        document.getElementById('acervo')?.scrollIntoView({ behavior: 'instant' })
        commandedY = window.scrollY
        restingPoint = count
        follow(count)
        return
      }
      restingPoint = next
      commandedY = Math.round(start + next * stride)
      window.scrollTo({ top: commandedY, behavior: 'instant' })
      follow(next)
    }

    const align = () => {
      window.clearTimeout(settle)
      target = Math.round(readScroll())
      restingPoint = readScroll()
      paint(0)
    }

    const changeMotion = () => {
      measure()
      align()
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
      const previousStride = stride
      const previous = readScroll()
      const inHall = window.scrollY <= start + previousStride * count + 1
      measure()
      if (previousStride !== stride && inHall) {
        commandedY = Math.round(start + previous * stride)
        window.scrollTo({ top: commandedY, behavior: 'instant' })
      }
      if (!frame) align()
    })
    observer.observe(path)
    observer.observe(stage)
    if (wall) observer.observe(wall.plane)
    window.addEventListener('scroll', scroll, { passive: true })
    reduced.addEventListener('change', changeMotion)
    return () => {
      observer.disconnect()
      wall?.reset()
      window.removeEventListener('scroll', scroll)
      reduced.removeEventListener('change', changeMotion)
      cancelAnimationFrame(frame)
      window.clearTimeout(settle)
    }
  }, [count, works])

  return { walk, world, current: station - 1, navigate }
}
