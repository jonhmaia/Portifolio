'use client'

import { gsap } from '@/lib/gsap/register'

export function setupHomeScroll(root: HTMLElement) {
  const paintings = root.querySelectorAll<HTMLElement>('[data-scroll="painting"]')
  for (const painting of paintings) {
    // Four alternating passes reveal each vignette as it enters the viewport.
    const brush = gsap.timeline({
      defaults: { duration: .56, ease: 'power2.inOut' },
      scrollTrigger: { trigger: painting, start: 'top bottom', once: true },
    })
    const width = painting.offsetWidth
    for (let i = 0; i < 4; i++) {
      const pass = '--pass-' + i
      const offset = i % 2 ? -width : width
      brush.fromTo(painting, { [pass]: offset + 'px' }, { [pass]: '0px' }, i * .17)
    }
  }

  const sections = root.querySelectorAll<HTMLElement>('[data-scroll="heading"], [data-scroll="intro"]')
  for (const section of sections) {
    gsap.from(section, {
      immediateRender: false,
      opacity: .65,
      y: 18,
      duration: .62,
      ease: 'power3.out',
      clearProps: 'opacity,transform',
      scrollTrigger: { trigger: section, start: 'top bottom', once: true },
    })
  }
}
