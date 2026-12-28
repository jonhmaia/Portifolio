'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import { usePathname, useRouter } from '@/navigation'
import { createWaterline } from './waterline'

const DIVE = 670
const RISE = 800

function enterGallery(
  canvas: HTMLCanvasElement,
  motion: MediaQueryList,
  transition: AbortController,
  navigate: () => void,
) {
  const root = document.documentElement
  const { signal } = transition
  let paint: ReturnType<typeof createWaterline> | undefined
  let frame = 0
  let navigating = false
  let elapsed = 0
  let mounted = 0
  let rising = 0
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
    cancelAnimationFrame(frame)
    window.clearTimeout(timeout)
    delete root.dataset.galleryPassage
    root.style.removeProperty('--immersion')
    canvas.width = canvas.height = 1
    canvas.parentElement?.style.removeProperty('--surface')
  }, { once: true })
  window.addEventListener('pagehide', stop, { signal })
  window.addEventListener('popstate', stop, { signal })
  window.addEventListener('pointerdown', skip, { signal, capture: true })
  window.addEventListener('wheel', skip, { signal, passive: true })
  window.addEventListener('keydown', skip, { signal })
  motion.addEventListener('change', skip, { signal })
  document.addEventListener('visibilitychange', skip, { signal })

  // The route can mount before the river has drawn its first frame.
  // Give it time to paint, but still reveal the static view without WebGL.
  function ready() {
    const room = document.querySelector('[data-exhibit], #acervo')
    if (!room) return false
    if (!mounted) mounted = elapsed
    if (elapsed - mounted > 340 || room.id === 'acervo') return true
    if (room.getAttribute('data-exhibit') === 'river') return room.hasAttribute('data-ready')
    return room.querySelector<HTMLImageElement>('li img')?.complete
  }

  function draw(now: number) {
    try {
      paint ??= createWaterline(canvas, root.classList.contains('light'))
      elapsed += Math.max(0, Math.min(64, now - last))
      last = now
      if (navigating && !rising && elapsed >= DIVE + 90 && ready()) {
        rising = elapsed
        root.dataset.galleryPassage = 'rise'
      }
      const t = Math.min(1, elapsed / DIVE)
      const arrival = rising ? Math.min(1, (elapsed - rising) / RISE) : 0
      const depth = rising ? (1 - arrival) ** 1.55 : t * (.67 + .33 * t)
      root.style.setProperty('--immersion', String(depth))
      paint(depth, elapsed / 1000)
      // The route changes only beneath a completely opaque frame.
      if (t === 1) push()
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
      if (!layer) return
      event.preventDefault()
      if (pending.current) return
      const transition = new AbortController()
      pending.current = transition
      transition.signal.addEventListener('abort', () => { pending.current = null }, { once: true })
      void import('@/components/portfolio/river-gallery/scene').catch(() => {})
      enterGallery(layer, motion, transition, () => router.push('/projetos'))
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
      <svg width="0" height="0">
        <defs>
          <filter id="river-refraction" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency=".009 .078" numOctaves="2" result="waves" />
            <feDisplacementMap in="SourceGraphic" in2="waves" scale="32" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <canvas ref={veil} />
    </div>
  )
}
