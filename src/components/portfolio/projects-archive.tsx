import { setRequestLocale } from 'next-intl/server'
import { getCachedProjects } from '@/lib/supabase/cached'
import { ProjectGrid } from './project-grid'
import Image from 'next/image'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { Link } from '@/navigation'
import { projectHref, type GalleryWork } from './project-card'
import { ProjectHint } from './project-hint'
import styles from './gallery.module.css'

export interface ProjectsArchiveProps {
  params: Promise<{ locale: string }>
}

type Entry = {
  slug: string
  title: string
  short_description: string | null
  cover_image_url: string | null
  is_featured: boolean
  translations: { language: string; title?: string; short_description?: string }[] | null
}

// Curated jacket art is separate from the actual screenshots in the CMS.
const plates: Record<string, [image: string, pt: string, en: string, labelPt?: string, labelEn?: string]> = {
  'crm-de-recuperacao-de-carrinho-abandonado-integrado-com-ia': [
    'mercurio', 'Automação de vendas com IA', 'AI sales automation', 'CRM de recuperação', 'Recovery CRM',
  ],
  'camapum-ecossistema-de-ia-e-governanca-condominial-multi-tenant': [
    'cidade', 'Gestão de condomínios com IA', 'AI property management',
  ],
  'clubinho-academy-plataforma-de-membros-e-lms-enterprise': [
    'academia', 'Plataforma de ensino', 'Learning platform',
  ],
  'formacao-base': ['templo', 'Segurança no trabalho', 'Workplace safety'],
  'meu-portifolio-cms-com-agentes-de-ia': [
    'viagem', 'Gestão de conteúdo com IA', 'AI content management', 'Portfólio Maia', 'Maia Portfolio',
  ],
  cashmed: ['medicina', 'Finanças para a saúde', 'Healthcare finance'],
}

// Short wall labels for the curated illustrations, in the order PT / EN.
const notes: Record<string, [string, string]> = {
  mercurio: [
    'Um CRM que ajuda a equipe de vendas a recuperar carrinhos abandonados com o apoio de um agente de IA.',
    'A CRM that helps sales teams win back customers who leave items in their cart, with support from an AI agent.',
  ],
  templo: [
    'Empresas distribuem treinamentos de segurança do trabalho. Os colaboradores assistem a aulas curtas, fazem testes e solicitam certificados.',
    'Employers assign safety training. Workers watch short lessons, take quizzes and request certificates.',
  ],
  academia: [
    'Uma plataforma de ensino em que a equipe organiza cursos e os alunos assistem às videoaulas na área de membros.',
    'A learning platform where instructors organize courses and students watch video lessons in a members’ area.',
  ],
  viagem: [
    'O sistema por trás deste portfólio reúne a gestão de projetos e artigos em dois idiomas com o apoio de agentes de IA.',
    'The publishing system behind this portfolio manages projects and articles in two languages with help from AI agents.',
  ],
  cidade: [
    'Uma plataforma com IA para administrar vários condomínios, mantendo os dados de cada um separados.',
    'An AI platform for managing multiple condominiums while keeping each property’s data separate.',
  ],
  medicina: [
    'Médicos e clínicas podem antecipar recebíveis e acompanhar o fluxo de caixa em um só lugar.',
    'Doctors and clinics can get paid early on outstanding invoices and track cash flow in one place.',
  ],
}

function toWork(entry: Entry, locale: string): GalleryWork {
  const copy = entry.translations?.find(t => t.language === locale)
    ?? entry.translations?.find(t => t.language === 'pt-BR')
  const title = copy?.title || entry.title
  const plate = plates[entry.slug]
  const en = locale === 'en'
  return {
    slug: entry.slug,
    title,
    label: plate?.[en ? 4 : 3] || title.split(' — ')[0],
    caption: plate?.[en ? 2 : 1] || copy?.short_description || entry.short_description || '',
    description: (plate && notes[plate[0]]?.[en ? 1 : 0]) || copy?.short_description || entry.short_description || title,
    artwork: plate ? '/galeria/' + plate[0] + '.webp' : entry.cover_image_url || '/galeria/viagem.webp',
    screenshot: plate ? entry.cover_image_url : null,
  }
}

export async function ProjectsArchive({ params }: ProjectsArchiveProps) {
  const { locale } = await params
  setRequestLocale(locale)
  const en = locale === 'en'
  let works: GalleryWork[] = []
  let featured: GalleryWork[] = []
  let failed = false
  try {
    const rows = await getCachedProjects() as Entry[]
    works = rows.map(row => toWork(row, locale))
    featured = works.filter((_, i) => rows[i].is_featured).slice(0, 6)
  } catch (error) {
    console.error('Unable to load the gallery:', error)
    failed = true
  }
  return (
    <main>
      {(featured.length > 0 || !works.length) && (
        <ProjectGrid works={featured} en={en} failed={failed}>
          <h1>{en ? 'Project gallery' : 'Galeria de projetos'}</h1>
        </ProjectGrid>
      )}
      {works.length > 0 && (
        <section id="acervo" className={styles.catalog} aria-labelledby="catalog-title" tabIndex={-1}>
          <div className={styles.salon} data-salon="">
            <div className={styles.hanging} data-hanging="">
              {featured.length ? (
                <h2 id="catalog-title">{en ? 'All projects' : 'Todos os projetos'}</h2>
              ) : (
                <h1 id="catalog-title">{en ? 'All projects' : 'Todos os projetos'}</h1>
              )}
              <ul className={styles.grid}>
                {works.map(work => (
                  <li key={work.slug} data-slot={work.slug === featured.at(-1)?.slug ? 'last' : 'work'}>
                    <ProjectHint work={work}>
                      <Link href={projectHref(work)} className={styles.print} aria-label={work.title}>
                        <span data-mount="" className={styles.mount}>
                          <span className={styles.canvas}>
                            <Image src={work.artwork} fill unoptimized alt="" />
                          </span>
                        </span>
                        <span className={styles.name}>{work.label} <ArrowUpRight size={16} aria-hidden /></span>
                      </Link>
                    </ProjectHint>
                    <ProjectHint work={work} en={en} />
                  </li>
                ))}
              </ul>
              {featured.length > 0 && (
                <a className={styles.back} href="#galeria">
                  <ArrowUp size={16} aria-hidden />{en ? 'Back to the gallery' : 'Voltar à galeria'}
                </a>
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
