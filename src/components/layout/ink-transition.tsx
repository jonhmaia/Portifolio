'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { usePathname } from '@/navigation'
import { playInkOpening } from './ink-opening'

export function InkTransition() {
  const pathname = usePathname()

  const intro = useRef<HTMLDivElement>(null)
  const [opening, setOpening] = useState(pathname === '/')

  useLayoutEffect(() => {
    const layer = intro.current
    if (!layer) return
    return playInkOpening(layer, () => setOpening(false))
  }, [pathname])

  if (pathname === '/') {
    return opening ? (
      <div ref={intro} className="ink-opening" aria-hidden="true">
        <div className="ink-strip"><canvas /></div>
      </div>
    ) : null
  }

  return (
    <div key={pathname} className="ink-transition" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  )
}
