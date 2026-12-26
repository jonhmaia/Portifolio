'use client'

import { useEffect, useLayoutEffect, useRef } from 'react'
import { usePathname, useRouter } from '@/navigation'

// The brush crosses the vanishing point first, then fills the walls, floor
// and ceiling. Each pass erases part of the black veil over the live page.
const strokes = [
  // delay, height on canvas, angle as a fraction of height, direction
  [0, .49, -.32, 1],
  [145, .32, -.18, -1],
  [255, .68, -.22, 1],
  [380, .1, -.1, -1],
  [475, .9, -.1, 1],
]

// Trace the leading edge of the same dry brush used on the home page.
// Assign each pixel its first contact time once, before the route changes.
function brushMap(brush: HTMLImageElement, w: number, h: number) {
  const sample = document.createElement('canvas')
  sample.width = 768
  sample.height = 320
  const ctx = sample.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null
  ctx.drawImage(brush, 0, 0, sample.width, sample.height)
  const pixels = ctx.getImageData(0, 0, sample.width, sample.height).data
  const tip = new Float32Array(sample.height).fill(2)
  for (let row = 0; row < sample.height; row++) {
    for (let col = sample.width - 1; col >= 0; col--) {
      if (pixels[4 * (row * sample.width + col) + 3] < 100) continue
      tip[row] = (1 - col / sample.width) * 1.65
      break
    }
  }

  const map = new Uint16Array(w * h).fill(975)
  for (const [delay, centre, slope, direction] of strokes) {
    for (let x = 0; x < w; x++) {
      const dx = x / w - .5
      const start = (centre + dx * slope - .37) * h
      const end = Math.min(h, start + .74 * h)
      for (let y = Math.max(0, Math.ceil(start)); y < end; y++) {
        const edge = tip[Math.floor((y - start) * sample.height / (.74 * h))]
        const travel = (dx * direction + .5 + edge) / 1.48
        if (travel > 1) continue
        const index = y * w + x
        map[index] = Math.min(map[index], delay + travel * 535)
      }
    }
  }
  return map
}

function paintRoom(canvas: HTMLCanvasElement, map: Uint16Array, done: () => void) {
  const ctx = canvas.getContext('2d')
  if (!ctx) { done(); return () => {} }
  const ink = ctx.createImageData(canvas.width, canvas.height)
  ink.data.fill(9)
  let last = performance.now()
  let elapsed = 0
  let frame = 0
  const draw = (now: number) => {
    elapsed += Math.max(0, Math.min(54, now - last))
    last = now
    for (let i = 0; i < map.length; i++) {
      ink.data[i * 4 + 3] = (map[i] + 40 - elapsed) * 5
    }
    ctx.putImageData(ink, 0, 0)
    if (elapsed < 1050) frame = requestAnimationFrame(draw)
    else done()
  }
  frame = requestAnimationFrame(draw)
  return () => cancelAnimationFrame(frame)
}

// A streamed page may commit a loading boundary before the gallery. Keep
// the outgoing landscape until the new room is in the document.
async function roomReady(signal: AbortSignal) {
  const selector = '[data-exhibit], #acervo'
  if (!document.querySelector(selector)) {
    await new Promise<void>(resolve => {
      function stop() {
        observer.disconnect()
        resolve()
      }
      const observer = new MutationObserver(() => {
        if (document.querySelector(selector)) stop()
      })
      observer.observe(document.body, { childList: true, subtree: true })
      signal.addEventListener('abort', stop, { once: true })
    })
  }
  if (signal.aborted) return
  const images = Array.from(document.querySelectorAll<HTMLImageElement>('[data-room] img'))
  const ready = Promise.allSettled(images.map(image => image.decode()))
  await Promise.race([ready, new Promise(resolve => window.setTimeout(resolve, 260))])
}

async function enterGallery(layer: HTMLCanvasElement, brush: HTMLImageElement, navigate: () => void, transition: AbortController) {
  const { signal } = transition
  const finish = () => transition.abort()
  const root = document.documentElement
  const ctx = layer.getContext('2d', { willReadFrequently: true })
  if (!ctx) { finish(); navigate(); return }
  const scale = Math.min(devicePixelRatio, 1.25, 1100 / Math.max(innerWidth, innerHeight))
  layer.width = Math.round(innerWidth * scale)
  layer.height = Math.round(innerHeight * scale)
  ctx.fillStyle = '#090909'
  ctx.fillRect(0, 0, layer.width, layer.height)
  const timeout = window.setTimeout(finish, 4200)
  signal.addEventListener('abort', () => {
    window.clearTimeout(timeout)
    delete root.dataset.galleryPassage
    layer.hidden = true
    layer.width = 1
  }, { once: true })

  const mount = () => {
    navigate()
    if (signal.aborted) return
    layer.hidden = false
    for (const action of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(action, finish, { signal, passive: true })
    }
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', finish, { signal })
    return roomReady(signal)
  }

  for (const name of ['parede', 'teto', 'parquet', 'moldura']) {
    const image = new Image()
    image.src = '/galeria/' + name + '.webp'
    void image.decode().catch(() => {})
  }
  let map: Uint16Array | null
  if (document.startViewTransition) {
    // Keep the old page over the real corridor while the browser draws
    // its first 3D frame. Only then fade the landscape to the ink layer.
    // A first wash acknowledges the click before the snapshot, even if
    // the browser needs extra time to prepare the room on a cold visit.
    layer.hidden = false
    const wash = layer.animate([{ opacity: 0 }, { opacity: .22 }], {
      duration: 140, easing: 'ease-out', fill: 'forwards',
    })
    signal.addEventListener('abort', () => wash.cancel(), { once: true })
    await wash.finished
    root.dataset.galleryPassage = 'holding'
    const view = document.startViewTransition(() => {
      wash.cancel()
      return mount()
    })
    signal.addEventListener('abort', () => view.skipTransition(), { once: true })
    await view.ready.catch(() => {})
    if (signal.aborted) return
    map = brushMap(brush, layer.width, layer.height)
    await new Promise(resolve => window.setTimeout(() => requestAnimationFrame(resolve), 100))
    if (signal.aborted) return
    root.dataset.galleryPassage = 'fading'
    // Start the brush during the last quarter of the 340ms fade. This
    // gives its first bristles time to reach the screen as the river ends.
    await Promise.race([view.finished, new Promise(resolve => window.setTimeout(resolve, 255))])
  } else {
    layer.hidden = false
    const fade = layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 340, easing: 'ease-in' })
    map = brushMap(brush, layer.width, layer.height)
    await fade.finished
    await mount()
  }
  if (signal.aborted) return
  if (!map) { finish(); return }
  const room = document.querySelector<HTMLElement>('[data-exhibit]')
  room?.setAttribute('data-painting', '')
  const cancel = paintRoom(layer, map, finish)
  signal.addEventListener('abort', () => {
    cancel()
    room?.removeAttribute('data-painting')
  }, { once: true })
}

export function GalleryPassage() {
  const pathname = usePathname()
  const router = useRouter()
  const veil = useRef<HTMLCanvasElement>(null)
  const pending = useRef<AbortController | null>(null)

  useEffect(() => {
    if (pathname !== '/') return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const texture = new Image()
    texture.src = '/nanquim/pincel.webp'

    function leave(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || motion.matches) return
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href]')
      if (!link || link.target || link.hasAttribute('download') || link.origin !== location.origin ||
        !['/projetos', '/en/projects'].includes(link.pathname) || link.search || link.hash) return
      const layer = veil.current
      if (!layer || !texture.naturalWidth) return
      event.preventDefault()
      if (pending.current) return
      const transition = new AbortController()
      pending.current = transition
      transition.signal.addEventListener('abort', () => { pending.current = null }, { once: true })
      let navigated = false
      const navigate = () => {
        if (!navigated) router.push('/projetos')
        navigated = true
      }
      void enterGallery(layer, texture, navigate, transition).catch(() => {
        transition.abort()
        navigate()
      })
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

  return <canvas className="gallery-passage" ref={veil} hidden aria-hidden="true" />
}
