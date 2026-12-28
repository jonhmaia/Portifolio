'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { useTheme } from 'next-themes'
import Image from 'next/image'
import { ArrowRight, ArrowUpRight, LayoutGrid, Pause, Play, Square, Waves, X } from 'lucide-react'
import { Link } from '@/navigation'
import { MotionArt } from '../motion-art'
import type { GalleryScene } from './scene'
import styles from './river-gallery.module.css'

export interface Work {
  slug: string
  title: string
  label: string
  caption: string
  description: string
  art: string
  poster?: string
  loop: string | null
  /** Width over height of the picture. */
  ratio: number
  made: string[]
  site: string | null
}

const href = (work: Work) => ({ pathname: '/projetos/[slug]' as const, params: { slug: work.slug } })
const pad = (n: number) => String(n).padStart(2, '0')
const glide = [.22, .8, .24, 1] as const

// The case study sends visitors back to the picture they left.
const remember = (work: Work) => {
  try { sessionStorage.setItem('maia:art', work.slug) } catch { /* Optional. */ }
}

const recall = (works: Work[]) => {
  try {
    const slug = sessionStorage.getItem('maia:art')
    sessionStorage.removeItem('maia:art')
    return works.findIndex(work => work.slug === slug)
  } catch { return -1 }
}

// Keep the visitor's choice between the river and the full collection.
const watchers = new Set<() => void>()
let gridChosen: boolean | null = null
const readView = () => {
  if (gridChosen === null) {
    try { gridChosen = localStorage.getItem('maia:view') === 'grid' } catch { gridChosen = false }
  }
  return gridChosen
}
const watchView = (update: () => void) => {
  watchers.add(update)
  return () => { watchers.delete(update) }
}
const chooseView = (grid: boolean) => {
  gridChosen = grid
  try { localStorage.setItem('maia:view', grid ? 'grid' : 'river') } catch { /* Lasts for this visit. */ }
  watchers.forEach(update => update())
}

export function RiverGallery({ works, en }: { works: Work[]; en: boolean }) {
  const walk = useRef<HTMLDivElement>(null)
  const hall = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const slot = useRef<HTMLDivElement>(null)
  const tag = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const station = useRef(0)
  const scene = useRef<GalleryScene | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const heldAt = useRef(0)
  const finger = useRef({ x: 0, y: 0, moved: 0 })
  const [current, setCurrent] = useState(0)
  const [opened, setOpened] = useState<number | null>(null)
  const [hovered, setHovered] = useState(-1)
  const [live, setLive] = useState(false)
  const [paused, setPaused] = useState(false)
  const grid = useSyncExternalStore(watchView, readView, () => false)
  const { resolvedTheme } = useTheme()
  const dark = resolvedTheme !== 'light'
  const night = useRef(dark)
  const count = works.length
  const active = works[current]
  const shown = opened === null ? null : works[opened]

  const stride = useCallback(() => {
    const path = walk.current
    const room = hall.current
    if (!path || !room) return { start: 0, step: 1 }
    const start = path.getBoundingClientRect().top + window.scrollY
    return { start, step: Math.max(1, (path.offsetHeight - room.offsetHeight) / (count - 1 + .4)) }
  }, [count])

  const go = useCallback((next: number) => {
    const { start, step } = stride()
    const top = Math.round(start + Math.max(0, Math.min(count - 1, next)) * step)
    heldAt.current = top
    // The camera has its own momentum. A smooth scroll would fight it.
    window.scrollTo({ top, behavior: 'instant' })
  }, [count, stride])

  const open = useCallback((piece: number) => {
    if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) {
      opener.current ??= document.activeElement
    }
    heldAt.current = window.scrollY
    setOpened(piece)
  }, [])

  const close = useCallback(() => setOpened(null), [])

  // Only once the page behind is no longer inert can it take the focus back.
  useEffect(() => {
    if (opened !== null) return
    opener.current?.focus({ preventScroll: true })
    opener.current = null
  }, [opened])

  useEffect(() => {
    night.current = dark
    scene.current?.theme(dark)
  }, [dark])

  useEffect(() => {
    const room = hall.current
    const surface = canvas.current
    // Hydration starts on the river. Let the saved grid restore its own
    // scroll position before a river scene can consume the saved project.
    if (grid || readView() || !room || !surface || !count) return
    let gone = false
    let made: GalleryScene | null = null
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    const arrive = (next: number) => {
      station.current = next
      setCurrent(next)
    }

    const follow = () => {
      const { start, step } = stride()
      const next = (window.scrollY - start) / step
      if (made) made.walk(next)
      else arrive(Math.min(count - 1, Math.max(0, Math.round(next))))
      if (Math.abs(window.scrollY - heldAt.current) > 56) setOpened(null)
    }
    const measure = () => {
      made?.resize()
      if (slot.current) made?.frame(slot.current.getBoundingClientRect())
      follow()
    }
    const sight = new IntersectionObserver(([entry]) => made?.run(entry.isIntersecting))
    const size = new ResizeObserver(measure)

    const left = recall(works)
    const at = left < 0 ? station.current : left
    if (at > 0 || left === 0) go(at)
    heldAt.current = window.scrollY
    size.observe(room)
    window.addEventListener('scroll', follow, { passive: true })
    follow()

    // The still views keep the same scroll stops, links and details if a
    // device has no WebGL or loses the context during the journey.
    const fallback = () => {
      if (gone) return
      sight.disconnect()
      made?.dispose()
      made = scene.current = null
      setLive(false)
      setHovered(-1)
      follow()
    }
    void import('./scene').then(({ createGallery }) => {
      if (gone) return
      made = scene.current = createGallery(surface, works, {
        dark: night.current, calm, still: calm || !!saving,
        onStation: arrive,
        onHover: setHovered,
        onFirstFrame: () => setLive(true),
        onTint: (i, color) => room.style.setProperty(`--tint-${i}`, color),
        onLost: fallback,
      })
      made.resize()
      const { start, step } = stride()
      made.walk((window.scrollY - start) / step, true)
      sight.observe(room)
    }).catch(fallback)
    return () => {
      gone = true
      size.disconnect()
      sight.disconnect()
      window.removeEventListener('scroll', follow)
      made?.dispose()
      scene.current = null
      setLive(false)
      setHovered(-1)
    }
  }, [count, go, grid, stride, works])

  useEffect(() => {
    if (!grid) return
    const left = recall(works)
    if (left >= 0) root.current?.querySelectorAll('li')[left]?.scrollIntoView({ block: 'center', behavior: 'instant' })
  }, [grid, works])

  useEffect(() => {
    scene.current?.pause(paused)
  }, [live, paused])

  // The empty slot in the panel tells the scene where the picture lands.
  useEffect(() => {
    if (opened !== null && slot.current) scene.current?.frame(slot.current.getBoundingClientRect())
    scene.current?.open(opened)
  }, [opened, live])

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'Escape' && opened !== null) { close(); return }
      if (!event.key.startsWith('Arrow')) return
      const room = hall.current?.getBoundingClientRect()
      if (!room || room.top < -5 || room.bottom > innerHeight + 5 || document.querySelector('[role="menu"]')) return
      if (opened === null) {
        event.preventDefault()
        if (!scene.current) {
          go(station.current + (event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1))
          return
        }
        pressed.add(event.key)
        turn()
        return
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      const next = opened + (event.key === 'ArrowLeft' ? -1 : 1)
      if (next < 0 || next >= count) return
      go(next)
      setOpened(next)
    }
    // With a picture open the arrows change picture. Otherwise they turn the head.
    const pressed = new Set<string>()
    const turn = () => scene.current?.turn(
      Number(pressed.has('ArrowRight')) - Number(pressed.has('ArrowLeft')),
      Number(pressed.has('ArrowUp')) - Number(pressed.has('ArrowDown')),
    )
    const release = (event: KeyboardEvent) => { if (pressed.delete(event.key)) turn() }
    const rest = () => { if (pressed.size) { pressed.clear(); turn() } }
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', release)
    window.addEventListener('blur', rest)
    return () => {
      rest()
      window.removeEventListener('keydown', key)
      window.removeEventListener('keyup', release)
      window.removeEventListener('blur', rest)
    }
  }, [close, count, go, opened])

  function point(event: PointerEvent) {
    const room = hall.current
    if (!room) return
    if (event.pointerType !== 'mouse') {
      // Sideways drags look around. The browser keeps the vertical ones to scroll.
      if (!event.isPrimary || opened !== null) return
      const { x, y, moved } = finger.current
      const [dx, dy] = [event.clientX - x, event.clientY - y]
      finger.current = { x: event.clientX, y: event.clientY, moved: moved + Math.hypot(dx, dy) }
      scene.current?.drag(dx, dy)
      return
    }
    const box = room.getBoundingClientRect()
    const x = event.clientX - box.left
    const y = event.clientY - box.top
    scene.current?.point(event.target === canvas.current ? { x: event.clientX, y: event.clientY } : null)
    if (tag.current) {
      const flip = x > box.width - 260
      tag.current.style.transform = `translate(${x + (flip ? -18 : 18)}px, ${y + 18}px) translateX(${flip ? '-100%' : '0'})`
    }
  }

  function press(event: MouseEvent) {
    if (opened !== null) { close(); return }
    if (finger.current.moved > 12) return
    const piece = scene.current?.pick(event.clientX, event.clientY) ?? -1
    if (piece >= 0) open(piece)
  }

  const words = en ? {
    gallery: 'Project gallery', open: 'Open', as: 'View as', river: 'River', grid: 'Grid', close: 'Close', view: 'View project',
    next: 'Next', made: 'Made with', site: 'Live at', hint: 'Scroll downriver · Click a project to open it', touch: 'Swipe up to explore · Tap a project to open it',
    motion: paused ? 'Resume animation' : 'Pause animation',
    all: 'All projects', projects: 'Projects', jump: 'Go to',
    play: 'Play preview of', stop: 'Stop preview of',
  } : {
    gallery: 'Galeria de projetos', open: 'Abrir', as: 'Ver em', river: 'Rio', grid: 'Grade', close: 'Fechar', view: 'Ver projeto',
    next: 'Próximo', made: 'Feito com', site: 'No ar em', hint: 'Role para descer o rio · Clique em um projeto para abrir', touch: 'Deslize para navegar · Toque no projeto para abrir',
    motion: paused ? 'Retomar animação' : 'Pausar animação',
    all: 'Todos os projetos', projects: 'Projetos', jump: 'Ir para',
    play: 'Reproduzir prévia de', stop: 'Parar prévia de',
  }
  const tint = (i: number) => ({ '--tint': `var(--tint-${i % count}, var(--type))` }) as CSSProperties

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: .5, ease: glide }}>
      <div ref={root} id="galeria" className={styles.gallery}
        data-exhibit={grid ? 'grid' : undefined} data-wire={grid ? 'flat' : undefined}>
      {grid ? (
        <h1 className={styles.collectionTitle}>{words.projects} <sup>({pad(count)})</sup></h1>
      ) : (
      <div ref={walk} className={styles.walk} style={{ '--steps': count - 1 + .4 } as CSSProperties}>
        <section ref={hall} className={styles.hall} data-exhibit="river" data-wire="" aria-label={words.gallery}
          data-ready={live ? '' : undefined}
          data-open={shown ? '' : undefined} data-over={hovered >= 0 ? '' : undefined}
          onPointerMove={point} onPointerLeave={() => scene.current?.point(null)}
          onPointerDown={event => { finger.current = { x: event.clientX, y: event.clientY, moved: 0 } }}>
          {!live && !shown && <div className={`${styles.landscape} river-loading`} aria-hidden />}
          <canvas ref={canvas} className={styles.view} onClick={press} aria-hidden />
          {!live && !shown && (
            <button type="button" className={styles.still} onClick={() => open(current)}
              data-water={current % 2 === 1 || undefined} aria-label={`${words.open} ${active.label}`}
              style={{ '--ratio': active.ratio } as CSSProperties}>
              <Image src={active.art} alt="" unoptimized fill sizes="(max-width: 800px) 72vw, 44vw" />
            </button>
          )}
          <h1 className="sr-only">{words.gallery}</h1>

          <div className={styles.now} inert={!!shown}>
            <p className={styles.count}><strong>{pad(current + 1)}</strong> / {pad(count)}</p>
            <button type="button" className={styles.title} data-long={active.label.length > 16 || undefined}
              onClick={() => open(current)} aria-label={`${words.open} ${active.label}`}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={active.slug} initial={{ y: '45%', opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '-45%', opacity: 0 }}>{active.label}</motion.span>
              </AnimatePresence>
            </button>
            <p className={styles.meta} style={tint(current)} aria-live="polite">{active.caption}</p>
            <p className={styles.hint} data-gone={current > 0 || undefined}><span>{words.hint}</span><span>{words.touch}</span></p>
          </div>

          <nav className={styles.ruler} aria-label={words.all} inert={!!shown}>
            {works.map((work, i) => (
              <button key={work.slug} type="button" aria-current={i === current || undefined}
                aria-label={`${words.jump} ${work.label}`} onClick={() => go(i)}>
                <span>{work.label}</span>
              </button>
            ))}
          </nav>

          <div ref={tag} className={styles.tag} style={hovered >= 0 ? tint(hovered) : undefined} aria-hidden>
            <span>{words.open}</span> {hovered >= 0 && works[hovered].label}
          </div>

          <div className={styles.panel} role="dialog" aria-label={shown?.title} inert={!shown}>
            {/* The picture itself is drawn by the scene, right over this link. */}
            <div ref={slot} className={styles.slot} data-wide={!!shown && shown.ratio > 1 || undefined} style={{ '--ratio': shown?.ratio } as CSSProperties}>
              {shown && <Link href={href(shown)} onClick={() => remember(shown)} tabIndex={-1} aria-hidden>
                {!live && <Image src={shown.art} alt="" fill unoptimized />}
              </Link>}
            </div>
            <AnimatePresence mode="popLayout">
              {shown && opened !== null && (
                <motion.div key={opened} className={styles.card} style={tint(opened)}
                  initial="out" animate="in" exit={{ opacity: 0, transition: { duration: .18 } }}
                  variants={{ in: { transition: { delayChildren: .4, staggerChildren: .055 } } }}>
                  {[
                    <p key="caption" className={styles.meta}>{shown.caption}</p>,
                    <h2 key="title" data-long={shown.label.length > 16 || undefined}>{shown.label}</h2>,
                    <p key="text" className={styles.text}>{shown.description}</p>,
                    <dl key="facts">
                      {shown.made.length > 0 && <div><dt>{words.made}</dt><dd>{shown.made.join(', ')}</dd></div>}
                      {shown.site && <div><dt>{words.site}</dt><dd>
                        <a href={shown.site} target="_blank" rel="noreferrer">{new URL(shown.site).host.replace(/^www\./, '')}</a>
                      </dd></div>}
                    </dl>,
                    <div key="actions" className={styles.actions}>
                      <Link className={styles.visit} href={href(shown)} onClick={() => remember(shown)}>
                        {words.view} <ArrowRight size={17} aria-hidden />
                      </Link>
                      <button type="button" className={styles.next} onClick={() => {
                        const next = (opened + 1) % count
                        go(next)
                        setOpened(next)
                      }}>
                        <span>{words.next}</span>{works[(opened + 1) % count].label}
                      </button>
                    </div>,
                  ].map(part => (
                    <motion.div key={part.key} variants={{ out: { opacity: 0, y: 16 }, in: { opacity: 1, y: 0 } }}>{part}</motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            <button type="button" className={styles.close} onClick={close} aria-label={words.close}
              ref={button => { if (button && shown && !button.closest('[role="dialog"]')?.contains(document.activeElement)) button.focus({ preventScroll: true }) }}>
              <X size={19} aria-hidden />
            </button>
          </div>
        </section>
      </div>
      )}
        <div className={styles.selector} role="group" aria-label={words.as} inert={!!shown}>
          {live && !grid && (
            <button type="button" className={styles.pause} aria-label={words.motion} title={words.motion} onClick={() => setPaused(!paused)}>
              {paused ? <Play size={17} aria-hidden /> : <Pause size={17} aria-hidden />}
            </button>
          )}
          <button type="button" aria-label={words.river} aria-pressed={!grid} onClick={() => {
            if (grid) window.scrollTo({ top: 0, behavior: 'instant' })
            chooseView(false)
          }}>
            <Waves size={18} strokeWidth={1.8} aria-hidden /><span>{words.river}</span>
          </button>
          <button type="button" aria-label={words.grid} aria-pressed={grid} onClick={() => {
            if (!grid) window.scrollTo({ top: 0, behavior: 'instant' })
            chooseView(true)
          }}>
            <LayoutGrid size={17} strokeWidth={1.8} aria-hidden /><span>{words.grid}</span>
          </button>
        </div>
        {grid && <Collection works={works} words={words} paused={paused} />}
      </div>
      <noscript>{works.map(work => <p key={work.slug}><Link href={href(work)}>{work.title}</Link></p>)}</noscript>
    </MotionConfig>
  )
}

function Collection({ works, words, paused }: {
  works: Work[]
  words: { all: string; play: string; stop: string }
  paused: boolean
}) {
  const [preview, setPreview] = useState<{ index: number; manual: boolean } | null>(null)

  return (
    <ol className={styles.grid} aria-label={words.all}>
      {works.map((work, i) => {
        const wide = work.ratio > 1
        const poster = work.poster ?? work.art
        const active = preview?.index === i ? preview : null
        const previewFilm = () => {
          if (!work.loop || paused || active) return
          if (matchMedia('(hover: none), (prefers-reduced-motion: reduce)').matches) return
          setPreview({ index: i, manual: false })
        }
        return (
          <li key={work.slug} data-wide={wide || undefined}>
            <Link href={href(work)} onClick={() => remember(work)}
              onPointerMove={event => { if (event.pointerType !== 'touch') previewFilm() }}
              onPointerLeave={() => { if (active && !active.manual) setPreview(null) }}
              onFocus={event => { if (event.currentTarget.matches(':focus-visible')) previewFilm() }}
              onBlur={() => { if (active) setPreview(null) }}>
              <span className={styles.cover} style={{ aspectRatio: work.ratio }}>
                <Image src={poster} alt="" fill
                  sizes={wide ? '(max-width: 700px) 92vw, (max-width: 1100px) 45vw, 30vw'
                    : '(max-width: 900px) 45vw, 22vw'} />
                {work.loop && active && <MotionArt loop={work.loop} manual={active.manual} />}
              </span>
              <span className={styles.caption}>
                <span className={styles.number} aria-hidden>{pad(i + 1)}</span>
                <strong>{work.label}</strong>
                <ArrowUpRight aria-hidden strokeWidth={1.65} />
                {work.caption && <span className={styles.what}>{work.caption}</span>}
              </span>
            </Link>
            {work.loop && (
              <button type="button" className={styles.preview}
                aria-label={`${active?.manual ? words.stop : words.play} ${work.label}`}
                onClick={() => setPreview(active?.manual ? null : { index: i, manual: true })}>
                {active?.manual ? <Square size={14} fill="currentColor" aria-hidden /> : <Play size={17} aria-hidden />}
              </button>
            )}
          </li>
        )
      })}
    </ol>
  )
}
