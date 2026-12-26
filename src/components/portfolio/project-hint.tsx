'use client'

import { useRef, useState, type ReactElement } from 'react'
import { Slot } from '@radix-ui/react-slot'
import {
  autoUpdate, flip, FloatingPortal, offset, safePolygon, shift, useClick, useDismiss,
  useFloating, useFocus, useHover, useInteractions, useRole, useTransitionStyles,
} from '@floating-ui/react'
import { Info } from 'lucide-react'
import type { GalleryWork } from './project-card'
import styles from './gallery.module.css'

interface Props {
  work: GalleryWork
  children?: ReactElement
  en?: boolean
}

// Keep the label in screen space, even on the two receding walls. On a
// touchscreen the separate info button leaves a tap on the painting free.
export function ProjectHint({ work, children, en }: Props) {
  const [open, setOpen] = useState(false)
  const pointing = useRef(false)
  const padding = { top: 86, bottom: 12, left: 12, right: 12 }
  const { refs: { setReference, setFloating }, floatingStyles, context } = useFloating({
    open,
    onOpenChange(next, _event, reason) {
      // A frame scrolling underneath a stationary cursor is not a hover.
      if (next && reason === 'hover' && !pointing.current) return
      setOpen(next)
    },
    strategy: 'fixed',
    placement: children ? 'right' : 'top',
    middleware: [offset(12), flip({ padding, fallbackAxisSideDirection: 'end' }), shift({ padding })],
    whileElementsMounted: (reference, floating, update) =>
      autoUpdate(reference, floating, update, { animationFrame: true }),
  })
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useHover(context, { mouseOnly: true, delay: { open: 180, close: 80 }, handleClose: safePolygon() }),
    useFocus(context),
    useClick(context, { enabled: !children }),
    useDismiss(context, { ancestorScroll: true }),
    useRole(context, { role: 'tooltip' }),
  ])
  const transition = useTransitionStyles(context, { duration: { open: 140, close: 90 } })
  return <>
    <Slot ref={setReference} {...getReferenceProps()}
      onPointerMoveCapture={() => { pointing.current = true }}
      onPointerLeave={() => { pointing.current = false }}>
      {children ?? (
        <button type="button" className={styles.infoButton}
          aria-label={(en ? 'About ' : 'Sobre ') + work.label}>
          <Info size={18} aria-hidden />
        </button>
      )}
    </Slot>
    {transition.isMounted && (
      <FloatingPortal>
        <div ref={setFloating} className={styles.floating} style={floatingStyles} {...getFloatingProps()}>
          <div className={styles.hint} style={transition.styles}>
            <strong>{work.label}</strong>
            <p>{work.description}</p>
          </div>
        </div>
      </FloatingPortal>
    )}
  </>
}
