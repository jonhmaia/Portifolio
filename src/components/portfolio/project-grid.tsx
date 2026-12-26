'use client'

import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from 'react'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, ArrowUpRight, List, X } from 'lucide-react'
import { Link } from '@/navigation'
import { ProjectCard, projectHref, type GalleryWork } from './project-card'
import styles from './gallery.module.css'

interface Props {
  works: GalleryWork[]
  en: boolean
  embedded: boolean
  failed: boolean
  children: ReactNode
}

function position(index: number, active: number, size: number) {
  const half = Math.floor(size / 2)
  return (index - active + half + size) % size - half
}

export function ProjectGrid({ works, en, embedded, failed, children }: Props) {
  const [positionIndex, setCurrent] = useState(0)
  const [view, setView] = useState<'art' | 'screen' | 'index'>('art')
  const stage = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const gesture = useRef({ id: -1, start: 0, top: 0, delta: 0, moved: false })
  const count = works.length
  const current = positionIndex < count ? positionIndex : 0
  const active = works[current]
  const pad = (n: number) => String(n).padStart(2, '0')
  const open = (mode: typeof view) => {
    setView(mode)
    dialog.current?.showModal()
  }
  const step = (n: number) => {
    if (count > 1) setCurrent(i => (i + n + count) % count)
  }

  useEffect(() => {
    const track = stage.current
    if (!track || count < 2) return
    const move = (direction: number) => setCurrent(i => (i + direction + count) % count)
    const key = (e: KeyboardEvent) => {
      if (dialog.current?.open || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
      const bounds = track.getBoundingClientRect()
      if (bounds.top < -5 || bounds.bottom > innerHeight + 5 || document.querySelector('[role="menu"],[role="dialog"]')) return
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        move(e.key === 'ArrowLeft' ? -1 : 1)
        if (track.contains(document.activeElement)) track.focus({ preventScroll: true })
      }
    }
    let last = -Infinity
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.ctrlKey || dialog.current?.open) return
      e.preventDefault()
      const now = performance.now()
      if (now - last > 390 && Math.abs(e.deltaX) > 8) {
        last = now
        move(Math.sign(e.deltaX))
      }
    }
    window.addEventListener('keydown', key)
    track.addEventListener('wheel', wheel, { passive: false })
    return () => {
      window.removeEventListener('keydown', key)
      track.removeEventListener('wheel', wheel)
    }
  }, [count])

  useEffect(() => {
    try {
      const selected = sessionStorage.getItem('maia:art')
      const index = works.findIndex(work => work.slug === selected)
      if (index >= 0) {
        const frame = requestAnimationFrame(() => setCurrent(index))
        return () => cancelAnimationFrame(frame)
      }
    } catch { /* Private browsing may block storage. */ }
  }, [works])

  function drag(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current
    if (!e.buttons || e.pointerId !== g.id || count < 2) return
    const distance = e.clientX - g.start
    if (!g.moved) {
      if (Math.abs(distance) < 8 || Math.abs(distance) < Math.abs(e.clientY - g.top)) return
      e.currentTarget.setPointerCapture(e.pointerId)
      g.moved = true
      e.currentTarget.dataset.drag = 'true'
    }
    g.delta = distance
    e.currentTarget.style.setProperty('--drag', Math.min(80, Math.max(-80, distance * .45)) + 'px')
  }

  function release(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current
    if (g.id !== e.pointerId) return
    if (e.type !== 'pointercancel' && Math.abs(g.delta) > 38) step(-Math.sign(g.delta))
    g.id = -1
    delete e.currentTarget.dataset.drag
    e.currentTarget.style.removeProperty('--drag')
  }

  const controls = count > 1 && (
    <div className={styles.controls}>
      <button type="button" onClick={() => step(-1)} aria-label={en ? 'Previous project' : 'Projeto anterior'}>
        <ArrowLeft size={20} aria-hidden />
      </button>
      <span className={styles.counter} aria-live="polite" aria-atomic>
        <strong>{pad(current + 1)}</strong> / {pad(count)}
        <span className="sr-only">{active.title}</span>
      </span>
      <button type="button" onClick={() => step(1)} aria-label={en ? 'Next project' : 'Próximo projeto'}>
        <ArrowRight size={20} aria-hidden />
      </button>
    </div>
  )

  return (
    <section className={styles.hall} data-exhibit="" id={embedded ? undefined : 'galeria'} aria-label={en ? 'Project gallery' : 'Galeria de projetos'}
      onClick={event => {
        if (active && (event.target as Element).closest('a[data-study]')) {
          try { sessionStorage.setItem('maia:art', active.slug) } catch { /* Optional. */ }
        }
      }}>
      <div className={styles.room} data-room="" aria-hidden />
      <div className={styles.mast} data-gallery-label="">{children}</div>
      {active ? <>
        <div data-works="" className={styles.collection}>
          <div className={styles.stage} ref={stage} tabIndex={-1}
            onPointerDown={e => {
              if (!e.isPrimary || e.button !== 0) return
              gesture.current = { id:e.pointerId, start:e.clientX, top:e.clientY, delta:0, moved:false }
            }}
            onPointerMove={drag} onPointerUp={release} onPointerCancel={release}
            onClickCapture={e => {
              if (gesture.current.moved && e.detail) {
                e.preventDefault()
                e.stopPropagation()
              }
            }}>
            {works.map((work, i) => {
              const offset = position(i, current, count)
              return Math.abs(offset) <= 3 && (
                <ProjectCard key={work.slug} work={work} offset={offset} en={en}
                  select={() => setCurrent(i)} expand={() => open('art')} />
              )
            })}
          </div>
        </div>
        <div className={styles.rail} data-gallery-label="">
          <div>{controls}</div>
          <button className={styles.indexButton} onClick={() => open('index')}>
            <List size={18} aria-hidden />{en ? 'Index' : 'Índice'}
          </button>
        </div>
        {embedded && <a href="#sobre" className={styles.next} data-gallery-label="">{en ? 'About me' : 'Sobre mim'}<ArrowRight size={15} aria-hidden /></a>}
        <dialog ref={dialog} className={styles.dialog} aria-labelledby="work-title"
          onClick={e => { if (e.target === e.currentTarget) dialog.current?.close() }}>
          <div className={styles.inner}>
            <button type="button" className={styles.close} aria-label={en ? 'Close' : 'Fechar'} onClick={() => dialog.current?.close()}>
              <X size={21} aria-hidden />
            </button>
            {view === 'index' ? (
              <>
                <h2 id="work-title">{en ? 'Project index' : 'Índice de projetos'}</h2>
                <ol className={styles.indexList}>
                  {works.map((work, i) => (
                    <li key={work.slug}>
                      <button aria-current={i === current} onClick={() => { setCurrent(i); dialog.current?.close() }}>
                        <span>{pad(i+1)}</span>
                        <Image src={work.artwork} width={42} height={50} alt="" unoptimized />
                        {work.title} <ArrowRight size={16} aria-hidden />
                      </button>
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <>
                <h2 id="work-title">{active.label}</h2>
                <Image className={styles.preview} alt={active.title} width={1200} height={800} unoptimized
                  src={view === 'screen' && active.screenshot ? active.screenshot : active.artwork} />
                <div className={styles.options}>
                  {active.screenshot && <button onClick={() => setView(view === 'art' ? 'screen' : 'art')}>
                    {view === 'art' ? (en ? 'Show interface' : 'Ver interface') : (en ? 'Show artwork' : 'Ver obra')}
                  </button>}
                  <Link data-study="" className="gallery-action" href={projectHref(active)}>
                    {en ? 'View project' : 'Ver projeto'} <ArrowUpRight size={17} aria-hidden />
                  </Link>
                </div>
              </>
            )}
          </div>
        </dialog>
      </> : (
        <div className={styles.empty} data-empty="">
          {failed ? <><p>{en ? 'Could not load projects.' : 'Não foi possível carregar os projetos.'}</p>
            <button onClick={() => location.reload()}>{en ? 'Try again' : 'Tentar novamente'}</button></>
            : <p>{en ? 'The next exhibition is in preparation.' : 'A próxima exposição está em preparação.'}</p>}
        </div>
      )}
    </section>
  )
}
