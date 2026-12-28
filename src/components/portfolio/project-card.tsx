import Image from 'next/image'
import { Link } from '@/navigation'
import { MotionArt } from './motion-art'
import { ProjectHint } from './project-hint'
import styles from './gallery.module.css'

export interface GalleryWork {
  slug: string
  title: string
  label: string
  caption: string
  description: string
  artwork: string
  loop: string | null
  screenshot: string | null
}

interface Props {
  work: GalleryWork
  index: number
  current: number
  en: boolean
  select: () => void
}

export function projectHref(work: GalleryWork) {
  return { pathname: '/projetos/[slug]' as const, params: { slug: work.slug } }
}

export function ProjectCard({ work, index, current, en, select }: Props) {
  const active = current === index
  return (
    <article className={styles.frame} data-depth={Math.abs(index - current)} aria-hidden>
      <div className={styles.canvas}>
        <Image src={work.artwork} fill alt="" draggable={false} unoptimized priority={index < 2} />
        {/* The next pair is already in sight while the visitor faces a wall. */}
        {work.loop && index >= current - 1 && index <= current + 2 && <MotionArt loop={work.loop} still={work.artwork} />}
        <ProjectHint work={work}>
          {active ? (
            <Link data-study="" href={projectHref(work)} className={styles.hit} draggable={false} tabIndex={-1}
              aria-label={(en ? 'View project' : 'Ver projeto') + ' · ' + work.title} />
          ) : (
            <button className={styles.hit} tabIndex={-1} onClick={select} aria-label={work.title} />
          )}
        </ProjectHint>
      </div>
      <div className={styles.plaque}>{work.label}</div>
    </article>
  )
}
