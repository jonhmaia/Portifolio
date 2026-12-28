'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, Search, X } from 'lucide-react'
import { EntryDialog, Illustration, localized } from './entry'
import { lightFire } from './fire'
import type { CatalogItem } from './mock-items'
import styles from './laboratory.module.css'

const filters = ['all', 'skill', 'tool', 'product', 'model'] as const
type Filter = (typeof filters)[number]
type Props = { items: CatalogItem[]; en: boolean }

function normalize(text: string) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

// Keep the nearest neighbours on either side of the fire, including at the ends.
function distance(index: number, current: number, length: number) {
  const half = Math.floor(length / 2)
  return (index - current + length + half) % length - half
}

export function Laboratory({ items, en }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const fire = useRef<ReturnType<typeof lightFire>>(undefined)
  const [paused, setPaused] = useState(false)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<CatalogItem | null>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)

  const labels = en
    ? { all: 'All', skill: 'Skills', tool: 'Tools', product: 'Products', model: 'AI models' }
    : { all: 'Todos', skill: 'Skills', tool: 'Ferramentas', product: 'Produtos', model: 'Modelos de IA' }
  const search = en ? 'Search the lab' : 'Buscar no laboratório'
  const term = normalize(query.trim())
  const visible = items.filter(item => {
    if (filter !== 'all' && item.kind !== filter) return false
    if (!term) return true
    const { title, kind, summary, tags } = localized(item, en)
    return normalize([title, kind, summary, ...tags].join(' ')).includes(term)
  })
  const count = visible.length

  useEffect(() => {
    fire.current = lightFire(canvas.current!)
    return () => fire.current?.dispose()
  }, [])

  useEffect(() => {
    fire.current?.pause(paused || !!selected)
  }, [paused, selected])

  function move(step: number) {
    setCurrent(index => (index + step + count) % count)
  }

  function clearSearch() {
    setQuery('')
    setCurrent(0)
    document.querySelector<HTMLElement>('.jm-nav__search')?.focus({ preventScroll: true })
  }

  return (
    <main className={styles.lab} data-lab-opening="">
      <div className={styles.clearing} aria-hidden="true" />
      <div className={styles.heading}>
        <div className={styles.title}>
          <h1>{en ? 'Laboratory' : 'Laboratório'}</h1>
          <div className={styles.search} data-active={!!query}>
            <Search size={19} aria-hidden="true" />
            <input id="lab-search" type="search" aria-label={search} placeholder={search}
              value={query} onKeyDown={event => { if (event.key === 'Escape') clearSearch() }}
              onChange={event => { setQuery(event.target.value); setCurrent(0) }} />
            <button aria-label={en ? 'Close search' : 'Fechar busca'} onClick={clearSearch}><X size={20} /></button>
          </div>
        </div>
        <div className={styles.filters} role="group" aria-label={en ? 'Filter by type' : 'Filtrar por tipo'}>
          {filters.map(key => (
            <button key={key} aria-pressed={filter === key} onClick={() => { setFilter(key); setCurrent(0) }}>
              {labels[key]}
            </button>
          ))}
        </div>
      </div>

      <section className={styles.deck} data-count={count}
        aria-label={en ? 'Lab collection' : 'Acervo do laboratório'}
        aria-roledescription={en ? 'carousel' : 'carrossel'}
        onKeyDown={event => {
          if (count < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
          event.preventDefault()
          const step = event.key === 'ArrowLeft' ? -1 : 1
          const card = event.target instanceof Element && event.target.closest<HTMLButtonElement>('[data-slot-index]')
          if (card) {
            const next = (Number(card.dataset.slotIndex) + step + count) % count
            setCurrent(next)
            event.currentTarget.querySelector<HTMLButtonElement>(`[data-slot-index="${next}"]`)?.focus({ preventScroll: true })
            return
          }
          move(step)
        }}
        onTouchStart={event => {
          const point = event.touches[0]
          touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null
        }}
        onTouchEnd={event => {
          if (!touch.current || count < 2) return
          const point = event.changedTouches[0]
          const dx = point.clientX - touch.current.x
          const dy = point.clientY - touch.current.y
          touch.current = null
          if (Math.abs(dx) > Math.max(32, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1)
        }}>
        {count > 1 && <button className={styles.previous} aria-label={en ? 'Previous card' : 'Carta anterior'}
          onClick={() => move(-1)}><ArrowLeft /></button>}
        {visible.map((item, index) => {
          const offset = distance(index, current, count)
          const { title, kind } = localized(item, en)
          return (
            <button key={item.id} className={styles.card} data-slot-index={index} data-offset={offset}
              aria-haspopup="dialog" tabIndex={offset === 0 || count === 2 ? 0 : -1}
              aria-hidden={Math.abs(offset) > 2 || (count === 4 && offset === -2)}
              onClick={event => { opener.current = event.currentTarget; setSelected(item) }}>
              <span className={styles.face}>
                <span className={styles.kind}>{kind}</span>
                <Illustration item={item} />
                <span className={styles.name}>{title}</span>
                <span className={styles.flourish} aria-hidden="true"><i /></span>
              </span>
            </button>
          )
        })}
        {count > 1 && <button className={styles.next} aria-label={en ? 'Next card' : 'Próxima carta'}
          onClick={() => move(1)}><ArrowRight /></button>}
        {!count && <div className={styles.empty}>
          <p role="status">{en ? 'No matches found.' : 'Nenhum resultado encontrado.'}</p>
          <button onClick={() => { setFilter('all'); clearSearch() }}>{en ? 'Clear filters' : 'Limpar filtros'}</button>
        </div>}
      </section>
      <canvas ref={canvas} className={styles.fire} aria-hidden="true" />
      <div className={styles.controls}>
        <div className={styles.position} role="status" aria-atomic="true">
          {count > 0 && <>
            <span className="sr-only">{localized(visible[current], en).title} · </span>
            <strong>{String(current + 1).padStart(2, '0')}</strong>
            <span className={styles.track} aria-hidden="true"><i style={{ width: `${100 * (current + 1) / count}%` }} /></span>
            <span className="sr-only">{en ? 'of' : 'de'}</span>{String(count).padStart(2, '0')}
          </>}
        </div>
        <div className={styles.motion}>
          <button title={en ? 'Replay opening' : 'Rever entrada'} onClick={() => { setPaused(false); fire.current?.replay() }}>
            <RotateCcw size={18} />
          </button>
          <button title={paused ? (en ? 'Resume fire' : 'Animar fogueira') : (en ? 'Pause fire' : 'Pausar fogueira')}
            onClick={() => setPaused(!paused)}>
            {paused ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
          </button>
        </div>
      </div>
      {selected && <EntryDialog item={selected} en={en} close={() => setSelected(null)}
        restoreFocus={() => opener.current?.focus({ preventScroll: true })} />}
    </main>
  )
}
