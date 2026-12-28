'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Pause, Play } from 'lucide-react'
import { useLocale } from 'next-intl'
import { useTheme } from 'next-themes'
import type { RiverRenderer } from './river/render'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap/register'
import styles from './river-journey.module.css'

const stills = [
  { until: 12, view: 'nascente' },
  { until: 36, view: 'corrente' },
  { until: 59, view: 'ponte' },
  { until: 70, view: 'vigas' },
  { until: 91, view: 'curva' },
  { until: 116, view: 'casa' },
]

export function RiverJourney() {
  const english = useLocale() === 'en'
  const { resolvedTheme } = useTheme()
  const daylight = useRef(false)
  const [controls, setControls] = useState<HTMLElement | null>(null)
  const [paused, setPaused] = useState(false)
  const river = useRef<RiverRenderer | null>(null)
  const scene = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    daylight.current = resolvedTheme === 'light'
    river.current?.setDaylight(daylight.current)
  }, [resolvedTheme])

  useGSAP(() => {
    const stage = scene.current
    const surface = canvas.current
    const main = stage?.parentElement
    const page = stage?.closest<HTMLElement>('#top')
    const about = page?.querySelector<HTMLElement>('#sobre')
    const bank = page?.querySelector('#capabilities')?.closest('section')
    const clearing = page?.querySelector('#stack-title')?.closest('section')
    if (!stage || !surface || !page || !main || !about || !bank || !clearing) return

    const motion = gsap.matchMedia()
    // The same views are pre-rendered for reduced motion and devices without WebGL.
    function showStill(distance: number) {
      const view = stills.find(still => distance < still.until)?.view ?? 'varanda'
      if (stage && stage.dataset.still !== view) stage.dataset.still = view
    }
    motion.add('(prefers-reduced-motion: reduce)', () => {
      // The shortened layout has no long crossing. Match the stills to
      // the content in view, even when translated text wraps differently.
      const update = () => {
        const a = bank.getBoundingClientRect()
        const b = clearing.getBoundingClientRect()
        const h = stage.clientHeight
        const mid = (a.bottom + b.top - h) / 2
        const bounds = main.getBoundingClientRect()
        if (bounds.top > -h * .6) showStill(0)
        else if (bounds.bottom < h * .5) showStill(120)
        else if (a.top > h * .7) showStill(16)
        else if (mid > h * .16) showStill(50)
        else if (mid > -h * .16) showStill(65)
        else if (b.bottom > h * .63) showStill(80)
        else showStill(112)
      }
      const trigger = ScrollTrigger.create({
        trigger: page, start: 'top top', end: 'bottom bottom',
        onUpdate: update, onRefresh: update,
      })
      update()
      return () => {
        trigger.kill()
        stage.removeAttribute('data-still')
      }
    })
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      let disposed = false
      setControls(document.getElementById('river-controls'))
      let route: number[][] = []
      const scroll = { offset: 0 }

      // Measure the clear stretch between the last service and the stack.
      // Its midpoint must be under the bridge in both languages and at any zoom.
      function measure() {
        if (!page || !main || !about || !bank || !clearing || !stage) return
        const top = page.getBoundingClientRect().top
        const h = stage.clientHeight
        const introduction = about.getBoundingClientRect().top - top - parseFloat(getComputedStyle(about).scrollMarginTop)
        const enter = bank.getBoundingClientRect().bottom - top
        const leave = clearing.getBoundingClientRect().top - top - h
        const crossing = leave - enter
        route = [
          [0, 0], [h * .85, 16], [introduction, 23], [enter - .3 * h, 45],
          [enter + .06 * crossing, 50], [enter + .31 * crossing, 59],
          [enter + .69 * crossing, 71], [enter + .94 * crossing, 80],
          [leave + .34 * h, 87], [main.clientHeight - h, 112],
          [page.clientHeight - h, 120],
        ]
        river.current?.resize()
        position()
      }
      function position() {
        if (!route.length) return
        const i = route.findIndex(([y], index) => index > 0 && scroll.offset <= y)
        const travel = river.current?.travel ?? showStill
        if (i < 0) return travel(120)
        const [start, from] = route[i - 1]
        const [end, to] = route[i]
        const t = gsap.utils.clamp(0, 1, (scroll.offset - start) / (end - start))
        // Interpolate through the landmarks with a shared velocity on each
        // side so the change in pace at the arch never jerks the camera.
        const previous = route[Math.max(0, i - 2)]
        const next = route[Math.min(route.length - 1, i + 1)]
        const v0 = (to - previous[1]) / (end - previous[0])
        const v1 = i === route.length - 1 ? 0 : (next[1] - from) / (next[0] - start)
        const tangent = (end - start) * t * (1 - t) * ((1 - t) * v0 - t * v1)
        travel(from + (to - from) * t * t * (3 - 2 * t) + tangent)
      }
      measure()
      gsap.to(scroll, {
        offset: () => page.clientHeight - stage.clientHeight, ease: 'none', onUpdate: position,
        scrollTrigger: {
          trigger: page, start: 'top top', end: 'bottom bottom', scrub: .44,
          invalidateOnRefresh: true, onRefresh: measure,
        },
      })

      const fallback = () => {
        stage.removeAttribute('data-live')
        river.current?.dispose()
        river.current = null
        if (disposed) stage.removeAttribute('data-still')
        else position()
      }
      surface.addEventListener('webglcontextlost', fallback)
      import('./river/render').then(async ({ createRiver }) => {
        if (disposed) return
        const view = await createRiver(surface)
        if (disposed) return view.dispose()
        river.current = view
        view.setDaylight(daylight.current)
        view.pause(stage.hasAttribute('data-river-paused'))
        stage.removeAttribute('data-still')
        measure()
        stage.setAttribute('data-live', '')
      }).catch(() => fallback())

      return () => {
        setControls(null)
        disposed = true
        surface.removeEventListener('webglcontextlost', fallback)
        fallback()
      }
    })
    return () => motion.revert()
  }, { scope: scene })

  const label = paused
    ? (english ? 'Resume landscape animation' : 'Retomar animação da paisagem')
    : (english ? 'Pause landscape animation' : 'Pausar animação da paisagem')

  return (
    <>
      <div ref={scene} className={styles.scene} aria-hidden="true" data-river-paused={paused || undefined}>
        <canvas className={styles.frame} ref={canvas} />
      </div>
      {controls && createPortal(
        <button
          className={styles.motion}
          type="button"
          aria-label={label}
          title={label}
          onClick={() => {
            river.current?.pause(!paused)
            setPaused(!paused)
          }}
        >
          {paused ? <Play aria-hidden="true" size={17} /> : <Pause aria-hidden="true" size={17} />}
        </button>,
        controls
      )}
    </>
  )
}
