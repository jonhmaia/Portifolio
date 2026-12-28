'use client'

import { useEffect, useRef, useState } from 'react'
import { Volume2 } from 'lucide-react'
import styles from './portfolio.module.css'

interface Props {
  src: string
  poster: string | null
  title: string
  en: boolean
}

/** The project film. It opens muted, and the sound button starts it over. */
export function ProjectFilm({ src, poster, title, en }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const [sound, setSound] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!video || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const sight = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause()
      else if (video.muted) video.play().catch(() => { /* The poster and the controls stay. */ })
    }, { threshold: .35 })
    sight.observe(video)
    return () => sight.disconnect()
  }, [])

  const listen = () => {
    const video = ref.current
    if (!video) return
    video.muted = false
    video.currentTime = 0
    video.play().catch(() => { /* The native controls remain available. */ })
  }

  return (
    <>
      <div className={styles.film}>
        <video ref={ref} src={src} poster={poster ?? undefined} muted loop playsInline controls preload="metadata"
          aria-label={(en ? 'Film about ' : 'Filme sobre ') + title}
          onVolumeChange={e => setSound(!e.currentTarget.muted && e.currentTarget.volume > 0)} />
        {!sound && (
          <button type="button" className={styles.filmSound} onClick={listen}>
            <Volume2 size={18} aria-hidden />{en ? 'Watch with sound' : 'Assistir com som'}
          </button>
        )}
      </div>
      <p className={styles.filmNote}>{en ? 'Real screens, made-up names and numbers.' : 'Telas reais, com nomes e números inventados.'}</p>
    </>
  )
}
