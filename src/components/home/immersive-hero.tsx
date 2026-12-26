'use client'

import { useRef } from 'react'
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
  const isEnglish = locale === 'en'
  const root = useRef<HTMLElement>(null)

  useGSAP(() => {
    const hero = root.current
    if (!hero) return
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const scrollTrigger = {
        trigger: hero, start: 'top top', end: 'bottom top', scrub: .45,
        onUpdate: ({ progress }: { progress: number }) => {
          hero.toggleAttribute('data-outside', progress >= 1)
        },
      }
      gsap.to('[data-flock]', { xPercent: 60, yPercent: -65, ease: 'none', scrollTrigger })
    })
    return () => motion.revert()
  }, { scope: root })

  const firstName = name.trim().split(/\s+/)[0]
  const specialty = role === role.toUpperCase()
    ? role.toLowerCase().replace(/(^|[ -])\p{L}/gu, letter => letter.toUpperCase())
    : role

  const projectsLabel = (
    <>
      {isEnglish ? 'View projects' : 'Ver projetos'}
      <ArrowUpRight aria-hidden="true" strokeWidth={2.25} />
    </>
  )

  return (
    <header ref={root} className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.art} aria-hidden="true">
        <div className={styles.flock} data-flock="">
          {[0, 1, 2, 3].map(bird => (
            <svg key={bird} viewBox="0 0 42 22" fill="currentColor">
              <path d="M0 4Q12 1 21 12Q30 3 42 5Q27 7 22 17L19 16Q13 7 0 4Z" />
            </svg>
          ))}
        </div>
      </div>
      <div className={styles.intro}>
        <h1 id="hero-title" className={styles.name}>{firstName} Maia</h1>
        <div className={styles.specialty}>
          <p className={styles.role}>
            {specialty.split(' · ').map((part, index) => (
              <span key={part}>
                {index > 0 && <span className={styles.separator}> · </span>}
                {part}
              </span>
            ))}
          </p>
          <p className={styles.tagline}>{tagline}</p>
        </div>
        <Link href="/projetos" prefetch className={styles.projects} data-ink-target="">
          {projectsLabel}
          <span className={styles.pigment} aria-hidden="true">{projectsLabel}</span>
        </Link>
      </div>
      <div className={styles.foot}>
        <p>{location}</p>
        <a href="#sobre" className={styles.about}>
          <ArrowDown aria-hidden="true" />
          {isEnglish ? 'About me' : 'Sobre mim'}
        </a>
      </div>
    </header>
  )
}
