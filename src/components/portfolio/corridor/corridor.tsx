'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent, type PointerEvent } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { useTheme } from 'next-themes'
import Image from 'next/image'
import { ArrowRight, LayoutGrid, X } from 'lucide-react'
import { Link } from '@/navigation'
import { MotionArt } from '../motion-art'
import type { CorridorScene } from './scene'
import styles from './corridor.module.css'

export interface Work {
  slug: string
  title: string
  label: string
  caption: string
  description: string
  art: string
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

// Corridor or grid: the visitor's choice, kept for the next visit.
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
  try { localStorage.setItem('maia:view', grid ? 'grid' : 'corridor') } catch { /* Lasts for this visit. */ }
  watchers.forEach(update => update())
}

export function Corridor({ works, en }: { works: Work[]; en: boolean }) {
  const walk = useRef<HTMLDivElement>(null)
  const hall = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const slot = useRef<HTMLDivElement>(null)
  const tag = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const station = useRef(0)
  const scene = useRef<CorridorScene | null>(null)
  const opener = useRef<HTMLElement | null>(null)
  const heldAt = useRef(0)
  const finger = useRef({ x: 0, y: 0, moved: 0 })
  const [current, setCurrent] = useState(0)
  const [opened, setOpened] = useState<number | null>(null)
  const [hovered, setHovered] = useState(-1)
  const [failed, setFailed] = useState(false)
  const grid = useSyncExternalStore(watchView, readView, () => false) || failed
  const { resolvedTheme } = useTheme()
  const dark = resolvedTheme !== 'light'
  const night = useRef(dark)
  const count = works.length
  const active = works[current]
  // Past the last project the corridor starts over, so a frame further down
  // can belong to a project that already has its place in the list.
  const shown = opened === null ? null : works[opened % count]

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
    if (grid || !room || !surface || !count) return
    let gone = false
    let made: CorridorScene | null = null
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    // Coming from the home page, the ink needs a moment to open the view.
    const inked = 'galleryPassage' in document.documentElement.dataset

    const follow = () => {
      const { start, step } = stride()
      made?.walk((window.scrollY - start) / step)
      // Walking on puts an open picture back on its wall.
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
    if (at > 0) go(at)

    void import('./scene').then(({ createCorridor }) => {
      if (gone) return
      made = createCorridor(surface, works, {
        dark: night.current, calm, still: calm || !!saving, delay: inked ? .4 : 0,
        onStation: next => {
          station.current = next
          setCurrent(next)
        },
        onHover: setHovered,
        onTint: (i, color) => room.style.setProperty(`--tint-${i}`, color),
        onLost: () => setFailed(true),
      })
      scene.current = made
      made.resize()
      const { start, step } = stride()
      made.walk((window.scrollY - start) / step, true)
      heldAt.current = window.scrollY
      size.observe(room)
      sight.observe(room)
      window.addEventListener('scroll', follow, { passive: true })
      room.dataset.ready = ''
    }).catch(error => {
      console.warn('The corridor needs WebGL 2:', error)
      if (!gone) setFailed(true)
    })
    return () => {
      gone = true
      size.disconnect()
      sight.disconnect()
      window.removeEventListener('scroll', follow)
      made?.dispose()
      scene.current = null
    }
  }, [count, go, grid, stride, works])

  useEffect(() => {
    if (!grid) return
    const left = recall(works)
    if (left >= 0) root.current?.querySelectorAll('li')[left]?.scrollIntoView({ block: 'center', behavior: 'instant' })
  }, [grid, works])

  // The empty slot in the panel tells the scene where the picture lands.
  useEffect(() => {
    if (opened !== null && slot.current) scene.current?.frame(slot.current.getBoundingClientRect())
    scene.current?.open(opened)
  }, [opened])

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'Escape' && opened !== null) { close(); return }
      if (!event.key.startsWith('Arrow')) return
      const room = hall.current?.getBoundingClientRect()
      if (!room || room.top < -5 || room.bottom > innerHeight + 5 || document.querySelector('[role="menu"]')) return
      if (opened === null) {
        event.preventDefault()
        pressed.add(event.key)
        turn()
        return
      }
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      const next = opened % count + (event.key === 'ArrowLeft' ? -1 : 1)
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
    gallery: 'Project gallery', open: 'Open', as: 'View as', corridor: 'Corridor', grid: 'Grid', close: 'Close', view: 'View project',
    next: 'Next', made: 'Made with', site: 'Live at', hint: 'Scroll to walk · mouse or arrow keys to look around · click to open', touch: 'Scroll to walk · swipe sideways to look around',
    all: 'All projects', jump: 'Go to',
  } : {
    gallery: 'Galeria de projetos', open: 'Abrir', as: 'Ver em', corridor: 'Corredor', grid: 'Grade', close: 'Fechar', view: 'Ver projeto',
    next: 'Próximo', made: 'Feito com', site: 'No ar em', hint: 'Role para andar · mouse ou setas para olhar em volta · clique para abrir', touch: 'Role para andar · arraste de lado para olhar',
    all: 'Todos os projetos', jump: 'Ir para',
  }
  const tint = (i: number) => ({ '--tint': `var(--tint-${i % count}, var(--type))` }) as CSSProperties

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: .5, ease: glide }}>
      <div ref={root} id="galeria" className={styles.gallery}>
      {grid ? (
        <section className={styles.wall} data-exhibit="" data-wire="flat">
          <h1>{words.all}</h1>
          <ol className={styles.grid}>
            {works.map((work, i) => (
              <motion.li key={work.slug} data-wide={work.ratio > 1 || undefined} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: .55, ease: glide, delay: Math.min(i, 9) * .04 }}>
                <Link href={href(work)} onClick={() => remember(work)}>
                  <span className={styles.cover} style={{ aspectRatio: work.ratio }}>
                    {work.loop ? <MotionArt loop={work.loop} still={work.art} />
                      : <Image src={work.art} alt="" fill sizes="(max-width: 700px) 46vw, 24vw" />}
                  </span>
                  <span className={styles.number}>{pad(i + 1)}</span>
                  <strong>{work.label}</strong>
                  <span className={styles.what}>{work.caption}</span>
                </Link>
              </motion.li>
            ))}
          </ol>
        </section>
      ) : (
      <div ref={walk} className={styles.walk} style={{ '--steps': count - 1 + .4 } as CSSProperties}>
        <section ref={hall} className={styles.hall} data-exhibit="" data-wire="" aria-label={words.gallery}
          data-open={shown ? '' : undefined} data-over={hovered >= 0 ? '' : undefined}
          onPointerMove={point} onPointerLeave={() => scene.current?.point(null)}
          onPointerDown={event => { finger.current = { x: event.clientX, y: event.clientY, moved: 0 } }}>
          <canvas ref={canvas} className={styles.view} onClick={press} aria-hidden />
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
            <span>{words.open}</span> {hovered >= 0 && works[hovered % count].label}
          </div>

          <div className={styles.panel} role="dialog" aria-label={shown?.title} inert={!shown}>
            {/* The picture itself is drawn by the scene, right over this link. */}
            <div ref={slot} className={styles.slot} data-wide={!!shown && shown.ratio > 1 || undefined} style={{ '--ratio': shown?.ratio } as CSSProperties}>
              {shown && <Link href={href(shown)} onClick={() => remember(shown)} tabIndex={-1} aria-hidden />}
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
      {!failed && (
        <div className={styles.selector} role="group" aria-label={words.as} inert={!!shown}>
          <button type="button" aria-pressed={!grid} onClick={() => chooseView(false)}>
            <svg viewBox="0 0 18 18" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <path d="M1.5 1.5h15v15h-15zM6.5 6.5h5v5h-5zM1.5 1.5l5 5M16.5 1.5l-5 5M16.5 16.5l-5-5M1.5 16.5l5-5" />
            </svg>
            {words.corridor}
          </button>
          <button type="button" aria-pressed={grid} onClick={() => {
            if (!grid) window.scrollTo({ top: 0, behavior: 'instant' })
            chooseView(true)
          }}>
            <LayoutGrid size={17} strokeWidth={1.8} aria-hidden />{words.grid}
          </button>
        </div>
      )}
      </div>
      <noscript>{works.map(work => <p key={work.slug}><Link href={href(work)}>{work.title}</Link></p>)}</noscript>
    </MotionConfig>
  )
}
