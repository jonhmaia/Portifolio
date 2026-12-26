'use client'

import { usePathname } from '@/navigation'
import { isGalleryPath } from '@/lib/providers/theme-provider'
import { GalleryPassage } from './gallery-passage'
import { InkTrail } from './ink-trail'
import { InkTransition } from './ink-transition'

export function PageEffects() {
  const gallery = isGalleryPath(usePathname())
  return (
    <>
      <GalleryPassage />
      {!gallery && <><InkTransition /><InkTrail /></>}
    </>
  )
}
