import { setRequestLocale } from 'next-intl/server'
import { getCachedProjects } from '@/lib/supabase/cached'
import { ProjectGrid } from './project-grid'
import type { GalleryWork } from './project-card'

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
    artwork: plate ? '/galeria/' + plate[0] + '.webp' : entry.cover_image_url || '/galeria/viagem.webp',
    screenshot: plate ? entry.cover_image_url : null,
  }
}

export async function GalleryHall({ locale, embedded = false }: { locale: string; embedded?: boolean }) {
  const en = locale === 'en'
  let works: GalleryWork[] = []
  let failed = false
  try {
    const rows = await getCachedProjects() as Entry[]
    // Preserve display order around the featured piece.
    works = rows.map(row => toWork(row, locale))
    const first = rows.findIndex(row => row.is_featured)
    if (first > 0) works = [...works.slice(first), ...works.slice(0, first)]
  } catch (error) {
    console.error('Unable to load the gallery:', error)
    failed = true
  }
  const Heading = embedded ? 'h2' : 'h1'
  return (
    <ProjectGrid works={works} en={en} embedded={embedded} failed={failed}>
      <Heading>{en ? 'Project gallery' : 'Galeria de projetos'}</Heading>
    </ProjectGrid>
  )
}

export async function ProjectsArchive({ params }: ProjectsArchiveProps) {
  const { locale } = await params
  setRequestLocale(locale)
  return <main><GalleryHall locale={locale} /></main>
}
