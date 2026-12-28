'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import { usePathname, useRouter } from '@/navigation'
import { crossing, type RiverShot } from '@/components/home/river/crossing'

const DIVE = 580
const RISE = 760
const smooth = (t: number) => t * t * (3 - 2 * t)

function enterGallery(
  home: RiverShot,
  canvas: HTMLCanvasElement,
  motion: MediaQueryList,
  transition: AbortController,
  navigate: () => void,
) {
  const root = document.documentElement
  const { signal } = transition
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    transition.abort()
    navigate()
    return
  }
  const hold = new AbortController()
  home.hold = hold.signal
  let frame = 0
  let navigating = false
  let elapsed = 0
  let mounted = 0
  let rising = 0
  let live = false
  let last = performance.now()

  function push() {
    if (navigating) return
    navigating = true
    navigate()
  }
  const stop = () => transition.abort()
  const skip = () => {
    stop()
    push()
  }
  const timeout = window.setTimeout(skip, 4500)
  signal.addEventListener('abort', () => {
    hold.abort()
    cancelAnimationFrame(frame)
    window.clearTimeout(timeout)
    delete root.dataset.galleryPassage
    root.style.removeProperty('--immersion')
    crossing.depth = crossing.time = 0
    canvas.width = canvas.height = 1
    canvas.style.removeProperty('opacity')
  }, { once: true })
  window.addEventListener('pagehide', stop, { signal })
  window.addEventListener('popstate', stop, { signal })
  window.addEventListener('pointerdown', skip, { signal, capture: true })
  window.addEventListener('wheel', skip, { signal, passive: true })
  window.addEventListener('touchstart', skip, { signal, passive: true })
  window.addEventListener('keydown', skip, { signal })
  motion.addEventListener('change', skip, { signal })
  document.addEventListener('visibilitychange', skip, { signal })

  // The route can mount before the river has drawn its first frame.
  // Give it time to paint, but still reveal the static view without WebGL.
  function ready() {
    const room = document.querySelector('[data-exhibit], #acervo')
    if (!room) return false
    if (!mounted) mounted = elapsed
    live = room.getAttribute('data-exhibit') === 'river' && room.hasAttribute('data-ready')
    if (live || elapsed - mounted > 340 || room.id === 'acervo') return true
    return room.querySelector<HTMLImageElement>('li img')?.complete
  }

  function draw(now: number) {
    try {
      elapsed += Math.max(0, Math.min(64, now - last))
      last = now
      if (navigating && !rising && crossing.depth === 1 && ready()) {
        hold.abort()
        rising = elapsed
        root.dataset.galleryPassage = 'rise'
      }
      const t = Math.min(1, elapsed / DIVE)
      const arrival = rising ? Math.min(1, (elapsed - rising) / (live ? RISE : 380)) : 0
      crossing.depth = rising ? 1 - smooth(arrival) : smooth(t)
      crossing.time = elapsed / 1000
      root.style.setProperty('--immersion', String(crossing.depth))
      if (!rising) {
        home.draw()
        if (t >= .5) {
          // Once the lettering has left, keep the moving river in the layout.
          // Next can now swap pages while the camera is still on its way down.
          if (canvas.width !== home.canvas.width) canvas.width = home.canvas.width
          if (canvas.height !== home.canvas.height) canvas.height = home.canvas.height
          ctx!.drawImage(home.canvas, 0, 0)
          push()
        }
      } else {
        canvas.style.opacity = String(1 - smooth(Math.min(1, arrival * (live ? 6 : 1))))
      }
      if (arrival === 1) stop()
      else if (!signal.aborted) frame = requestAnimationFrame(draw)
    } catch {
      skip()
    }
  }
  root.dataset.galleryPassage = 'dive'
  frame = requestAnimationFrame(draw)
}

export function GalleryPassage() {
  const pathname = usePathname()
  const router = useRouter()
  const veil = useRef<HTMLCanvasElement>(null)
  const pending = useRef<AbortController | null>(null)

  useEffect(() => {
    if (pathname !== '/') return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')

    function leave(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || motion.matches) return
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]')
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download') || link.origin !== location.origin ||
        !['/projetos', '/en/projects'].includes(link.pathname) || link.search || link.hash) return
      const layer = veil.current
      if (!layer || !crossing.home || crossing.home.canvas.closest('[data-river-paused]')) return
      event.preventDefault()
      if (pending.current) return
      const transition = new AbortController()
      pending.current = transition
      transition.signal.addEventListener('abort', () => { pending.current = null }, { once: true })
      void import('@/components/portfolio/river-gallery/scene').catch(() => {})
      enterGallery(crossing.home, layer, motion, transition, () => router.push('/projetos'))
    }
    document.addEventListener('click', leave, true)
    return () => document.removeEventListener('click', leave, true)
  }, [pathname, router])

  useLayoutEffect(() => {
    if (pathname !== '/projetos') pending.current?.abort()
  }, [pathname])

  useEffect(() => {
    const stop = () => pending.current?.abort()
    return stop
  }, [])

  return (
    <div className="gallery-passage" aria-hidden="true">
      <canvas ref={veil} />
    </div>
  )
}
