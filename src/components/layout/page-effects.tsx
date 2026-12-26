'use client'

import { usePathname } from '@/navigation'
import { isGalleryPath } from '@/lib/providers/theme-provider'
import { InkTrail } from './ink-trail'
import { InkTransition } from './ink-transition'

export function PageEffects() {
  return isGalleryPath(usePathname()) ? null : <><InkTransition /><InkTrail /></>
}
