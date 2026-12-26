import type { CSSProperties } from 'react'
import Image from 'next/image'
import { ArrowUpRight, Maximize2 } from 'lucide-react'
import { Link } from '@/navigation'
import styles from './gallery.module.css'

export interface GalleryWork {
  slug: string
  title: string
  label: string
  caption: string
  artwork: string
  screenshot: string | null
}

interface Props {
  work: GalleryWork
  offset: number
  en: boolean
  select: () => void
  expand: () => void
}

export function projectHref(work: GalleryWork) {
  return { pathname: '/projetos/[slug]' as const, params: { slug: work.slug } }
}

export function ProjectCard({ work, offset, en, select, expand }: Props) {
  const center = offset === 0
  const depth = Math.abs(offset)
  const link = en ? 'View project' : 'Ver projeto'
  return (
    <article className={styles.frame} data-depth={depth} data-side={Math.sign(offset)}
      style={{ '--direction': Math.sign(offset) } as CSSProperties}
      aria-hidden={!center} inert={depth > 2}>
      <div className={styles.canvas}>
        <Image src={work.artwork} fill alt="" draggable={false} unoptimized priority={center} />
        <div className={styles.label}>
          <h3>{work.label}</h3>
          {work.caption && <p>{work.caption}</p>}
          <span className={styles.discover}>{link}<ArrowUpRight size={16} aria-hidden /></span>
        </div>
        {center ? (
          <>
            <Link data-study="" href={projectHref(work)} className={styles.hit} draggable={false}
              aria-label={link + ' · ' + work.title} />
            <button className={styles.expand} onClick={expand}
              aria-label={en ? 'Enlarge artwork' : 'Ampliar obra'}>
              <Maximize2 size={17} aria-hidden />
            </button>
          </>
        ) : (
          <button className={styles.hit} tabIndex={-1} onClick={select} aria-label={work.title} />
        )}
      </div>
    </article>
  )
}
