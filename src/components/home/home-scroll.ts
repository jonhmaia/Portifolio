import { gsap } from '@/lib/gsap/register'

export function setupHomeScroll(root: HTMLElement) {
  const frames = root.querySelectorAll<HTMLElement>('[data-scroll="painting"]')
  frames.forEach(frame => {
    gsap.from(frame, {
      y: 22, rotateX: -8, transformPerspective: 900, duration: .9, ease: 'power3.out',
      scrollTrigger: { trigger: frame, start: 'top 95%', once: true },
      clearProps: 'transform',
    })
  })
}
