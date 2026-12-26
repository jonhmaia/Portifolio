'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type PointerEvent } from 'react'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, LayoutGrid, List, Maximize2, X } from 'lucide-react'
import { Link } from '@/navigation'
import { ProjectCard, projectHref, type GalleryWork } from './project-card'
import { useGalleryCamera } from './use-gallery-camera'
import { ProjectHint } from './project-hint'
import styles from './gallery.module.css'

interface Props {
  works: GalleryWork[]
  en: boolean
  failed: boolean
  children: ReactNode
}

export function ProjectGrid({ works, en, failed, children }: Props) {
  const { walk, world, current, navigate } = useGalleryCamera(works)
  const [view, setView] = useState<'art' | 'screen' | 'index'>('art')
  const stage = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const gesture = useRef({ id: -1, start: 0, top: 0, delta: 0, moved: false })
  const count = works.length
  const active = works[current]
  const lastWork = current === count - 1
  const gridLabel = en ? 'View all projects' : 'Ver todos os projetos'
  const highlightLabel = en ? 'featured' : count === 1 ? 'destaque' : 'destaques'
  const bays = Math.ceil(count / 2)
  const pad = (n: number) => String(n).padStart(2, '0')
  const open = (mode: typeof view) => {
    setView(mode)
    dialog.current?.showModal()
  }
  const step = (n: number) => {
    navigate.current(n, true)
  }

  useEffect(() => {
    const track = stage.current
    if (!track || !count) return
    const move = (direction: number) => navigate.current(direction, true)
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
  }, [count, navigate])

  function drag(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current
    if (!e.buttons || e.pointerId !== g.id || !count) return
    const distance = e.clientX - g.start
    if (!g.moved) {
      if (Math.abs(distance) < 8 || Math.abs(distance) < Math.abs(e.clientY - g.top)) return
      e.currentTarget.setPointerCapture(e.pointerId)
      g.moved = true
      e.currentTarget.dataset.drag = 'true'
    }
    g.delta = distance
  }

  function release(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current
    if (g.id !== e.pointerId) return
    if (e.type !== 'pointercancel' && Math.abs(g.delta) > 38) step(-Math.sign(g.delta))
    g.id = -1
    delete e.currentTarget.dataset.drag
  }

  return (
    <div ref={walk} id="galeria" className={styles.walk} style={{ '--steps': count } as CSSProperties}>
      <section className={styles.hall} data-exhibit="" aria-label={en ? 'Project gallery' : 'Galeria de projetos'}
        onClick={event => {
          if (active && (event.target as Element).closest('a[data-study]')) {
            try { sessionStorage.setItem('maia:art', active.slug) } catch { /* Optional. */ }
          }
        }}>
        {count ? <>
          <div data-room="" data-works="" className={styles.stage} ref={stage} tabIndex={-1}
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
            <div className={styles.world} ref={world}>
              {Array.from({ length: bays + 1 }, (_, row) => (
                <div key={row} className={styles.bay} style={{ '--row': row - 1 } as CSSProperties}>
                  <div className={styles.ceiling} aria-hidden />
                  <div className={styles.floor} aria-hidden />
                  {[-1, 1].map((side, column) => {
                    const index = (row - 1) * 2 + column
                    const work = works[index]
                    return (
                      <div key={side} className={styles.wall} style={{ '--side': side } as CSSProperties}>
                        {work && <ProjectCard work={work} index={index} current={current} en={en}
                          select={() => navigate.current(index, false)} />}
                      </div>
                    )
                  })}
                </div>
              ))}
              <div className={styles.exit} aria-hidden style={{ '--rows': bays } as CSSProperties} />
            </div>
          </div>
          <div className={styles.rail} data-gallery-label="">
            <div className={styles.info} aria-live="polite" aria-atomic>
              <div className={active ? 'sr-only' : undefined}>{children}</div>
              {active ? (
                <div key={active.slug} className={styles.details}>
                  <h2>{active.label}</h2>
                  <p>{active.caption}</p>
                  <div className={styles.actions}>
                    <ProjectHint work={active}>
                      <Link data-study="" className={styles.visit} href={projectHref(active)}>
                        {en ? 'View project' : 'Ver projeto'} <ArrowUpRight size={18} aria-hidden />
                      </Link>
                    </ProjectHint>
                    <ProjectHint work={active} en={en} />
                    <button className={styles.expand} onClick={() => open('art')}
                      aria-label={en ? 'Enlarge artwork' : 'Ampliar obra'}>
                      <Maximize2 size={17} aria-hidden />
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" className={styles.cue} onClick={() => step(1)}>
                  <ChevronDown size={18} aria-hidden />
                  {en ? 'Scroll to explore' : 'Role para explorar'}
                </button>
              )}
            </div>
            <div className={styles.controls}>
              <button type="button" onClick={() => step(-1)} aria-label={en ? 'Previous project' : 'Projeto anterior'} disabled={!active}>
                <ArrowLeft size={20} aria-hidden />
              </button>
              <span className={styles.counter} aria-live="polite">
                {active && <><strong>{pad(current + 1)}</strong> / </>}{pad(count)}
                {!active && ' ' + highlightLabel}
              </span>
              <button type="button" onClick={() => step(1)} aria-label={lastWork ? gridLabel : (en ? 'Next project' : 'Próximo projeto')}>
                {lastWork ? <LayoutGrid size={19} aria-hidden /> : <ArrowRight size={20} aria-hidden />}
              </button>
            </div>
            <button className={styles.indexButton} onClick={() => open('index')}>
              <List size={18} aria-hidden />{en ? 'Index' : 'Índice'}
            </button>
          </div>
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
                        <button aria-current={i === current} onClick={() => { dialog.current?.close(); navigate.current(i, false) }}>
                          <span>{pad(i+1)}</span>
                          <Image src={work.artwork} width={42} height={50} alt="" unoptimized />
                          {work.title} <ArrowRight size={16} aria-hidden />
                        </button>
                      </li>
                    ))}
                  </ol>
                  <a href="#acervo" className={styles.back} onClick={() => dialog.current?.close()}>
                    <LayoutGrid size={17} aria-hidden />{gridLabel}
                  </a>
                </>
              ) : active && (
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
    </div>
  )
}
