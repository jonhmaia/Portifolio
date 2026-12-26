'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { Link } from '@/navigation'
import { gsap, useGSAP } from '@/lib/gsap/register'
import styles from './immersive-hero.module.css'

interface ImmersiveHeroProps {
  locale: string
  name: string
  role: string
  tagline: string
  location: string
}

export function ImmersiveHero({ locale, name, role, tagline, location }: ImmersiveHeroProps) {
  const en = locale === 'en'
  const root = useRef<HTMLElement>(null)

  useGSAP(() => {
    const hero = root.current
    const hall = hero?.parentElement?.querySelector<HTMLElement>('[data-exhibit]')
    if (!hero || !hall) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference) and (min-height: 600px)', () => {
      const scene = gsap.timeline({
        scrollTrigger: {
          trigger: hero, start: 'top top', end: 'bottom top', scrub: true,
          invalidateOnRefresh: true,
        },
        defaults: { ease: 'none', immediateRender: false },
      })
      // The engraved arch comes forward, then gives way to its illuminated counterpart.
      scene.to('[data-frontispiece]', { scale: 2.85, yPercent: 26, duration: .62 }, 0)
        .to('[data-title]', { y: 56, autoAlpha: 0, duration: .26 }, 0)
        .to(hero, { y: () => hero.offsetHeight, duration: 1 }, 0)
        // Keep the gallery in normal flow at rest for keyboard navigation and anchor jumps.
        .set(hall, { autoAlpha: 0, '--aperture': '-22%' }, .001)
        .set(hall.querySelectorAll('[data-works], [data-empty], [data-gallery-label]'), { autoAlpha: 0 }, .001)
        .fromTo(hall, { y: () => -hero.offsetHeight }, { y: 0, duration: .999 }, .001)
        .to(hall, { autoAlpha: 1, duration: .12 }, .17)
        .to(hall, { '--aperture': '100%', duration: .42 }, .18)
        .fromTo(hall.querySelector('[data-room]'), { scale: 1.26 }, { scale: 1, duration: .8 }, .2)
        .fromTo(hall.querySelectorAll('[data-works], [data-empty]'), { scale: .52 },
          { scale: 1, autoAlpha: 1, duration: .41, ease: 'power2.out' }, .59)
        .fromTo(hall.querySelectorAll('[data-gallery-label]'), { y: 10 },
          { autoAlpha: 1, y: 0, duration: .22 }, .74)
        .to(hero, { autoAlpha: 0, duration: .22 }, .41)
    })
    const revealOnFocus = () => {
      if (window.scrollY < hero.offsetHeight && hall.matches(':focus-within')) {
        window.scrollTo({ top: hero.offsetHeight, behavior: 'instant' })
      }
    }
    hall.addEventListener('focusin', revealOnFocus)
    return () => {
      hall.removeEventListener('focusin', revealOnFocus)
      media.revert()
    }
  }, { scope: root })

  return (
    <header ref={root} className={styles.entrance} aria-labelledby="hero-title">
      <div className={styles.print} data-frontispiece="">
        <Image src="/galeria/biblioteca.webp" alt="" fill unoptimized priority />
      </div>
      <div className={styles.title} data-title="">
        <h1 id="hero-title">{name.trim().split(/\s+/)[0]} Maia</h1>
        <p className={styles.role}>{role.split(' · ').map(term => <span key={term}>{term}</span>)}</p>
        <p className={styles.tagline}>{tagline}</p>
        <Link href="/projetos" className="gallery-action">
          {en ? 'View projects' : 'Ver projetos'} <ArrowUpRight size={19} aria-hidden />
        </Link>
      </div>
      <div className={styles.foot} data-title="">
        <span>{location}</span>
        <a href="#galeria">{en ? 'Enter the gallery' : 'Entrar na galeria'} <ArrowDown size={16} aria-hidden /></a>
        <a href="#sobre">{en ? 'About me' : 'Sobre mim'} <ArrowDown size={15} aria-hidden /></a>
      </div>
    </header>
  )
}
