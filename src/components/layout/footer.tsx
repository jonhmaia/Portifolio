'use client'

import { ArrowUpRight } from 'lucide-react'
import { useLocale } from 'next-intl'
import { isGalleryPath } from '@/lib/providers/theme-provider'
import { BrandLogo } from '@/components/brand/logo'
import { Link, usePathname } from '@/navigation'
import styles from './footer.module.css'

export function Footer() {
  const pathname = usePathname()
  const gallery = isGalleryPath(pathname)
  const onRiver = pathname === '/'
  const locale = useLocale()
  const isEnglish = locale === 'en'
  const year = new Date().getFullYear()

  const copy = isEnglish
    ? {
        label: 'Tech Lead and AI specialist',
        intro: 'I build apps with the teams who use them.',
        navigation: 'Navigation',
        home: 'Home',
        projects: 'Projects',
        blog: 'Blog',
        resume: 'Resume',
        contact: 'Contact',
        social: 'Elsewhere',
        company: 'Company',
        availability: 'Available for selected projects',
        top: 'Back to top',
      }
    : {
        label: 'Tech Lead e especialista em IA',
        intro: 'Crio apps com as equipes que vão usá-los.',
        navigation: 'Navegação',
        home: 'Início',
        projects: 'Projetos',
        blog: 'Blog',
        resume: 'Currículo',
        contact: 'Contato',
        social: 'Outros lugares',
        company: 'Empresa',
        availability: 'Disponível para projetos selecionados',
        top: 'Voltar ao topo',
      }

  return (
    <footer className={onRiver ? `${styles.footer} ${styles.river}` : gallery ? `${styles.footer} gallery-foot` : styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.statement}>
            {!onRiver && !gallery && <p className={styles.label}>{copy.label}</p>}
            <h2>{copy.intro}</h2>
            <a href="#top" className={styles.wordmark} aria-label={copy.top}>
              <BrandLogo className={styles.wordmarkLogo} />
            </a>
          </div>

          <div className={styles.columns}>
            <nav className={styles.column} aria-label={copy.navigation}>
              <p className={styles.label}>{!onRiver && !gallery && '01 / '}{copy.navigation}</p>
              <Link href="/">{copy.home}</Link>
              <Link href="/projetos">{copy.projects}</Link>
              <Link href="/laboratorio">{isEnglish ? 'Lab' : 'Laboratório'}</Link>
              <Link href="/blog">{copy.blog}</Link>
              <Link href="/curriculo">{copy.resume}</Link>
              <Link href="/contact">{copy.contact}</Link>
            </nav>

            <div className={styles.column}>
              <p className={styles.label}>{!onRiver && !gallery && '02 / '}{copy.social}</p>
              <a href="https://github.com/jonhmaia" target="_blank" rel="noreferrer">GitHub <ArrowUpRight aria-hidden="true" /></a>
              <a href="https://www.linkedin.com/in/joaomarcosmaia" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight aria-hidden="true" /></a>
              <a href="mailto:contato@maiainteligencia.com">E-mail <ArrowUpRight aria-hidden="true" /></a>
              <a href="https://www.maiainteligencia.com.br/" target="_blank" rel="noreferrer">Maia Inteligência <ArrowUpRight aria-hidden="true" /></a>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.inner}>
        <div className={styles.bottom}>
          <span className={styles.availability}><i aria-hidden="true" /> {copy.availability}</span>
          <div className={styles.bottomMeta}>
            <span>GOIÂNIA / BRASIL</span>
            <span>© {year} JM</span>
            <Link href="/admin">CMS</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
