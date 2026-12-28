import { setRequestLocale } from 'next-intl/server'
import { getCachedProjects } from '@/lib/supabase/cached'
import { RiverGallery, type Work } from './river-gallery/river-gallery'

export interface ProjectsArchiveProps {
  params: Promise<{ locale: string }>
}

type Entry = {
  slug: string
  title: string
  short_description: string | null
  cover_image_url: string | null
  cover_loop_url?: string | null
  deploy_url: string | null
  technologies: { technology: { name: string } | null }[] | null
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

// Loops with the whole 16:9 frame of the film, kept in public/capas. The ones
// stored in the CMS for these projects were cropped to 3:4.
const wholeLoops: Record<string, string> = {
  'letterbooks': 'letterbooks',
  'crm-de-recuperacao-de-carrinho-abandonado-integrado-com-ia': 'crm',
  'clubinho-academy-plataforma-de-membros-e-lms-enterprise': 'comunidade',
  'shemah-kids': 'shemah',
  'conjud': 'conjud',
  'flam-studio': 'flam',
}

// The first frame of a loop sits beside it, under the same name.
const firstFrame = (loop: string) => loop.replace(/\.mp4(?=$|\?)/, '.jpg')

function toWork(entry: Entry, locale: string): Work {
  const copy = entry.translations?.find(t => t.language === locale)
    ?? entry.translations?.find(t => t.language === 'pt-BR')
  const title = copy?.title || entry.title
  const whole = wholeLoops[entry.slug]
  const loop = entry.cover_loop_url ? (whole ? `/capas/${whole}.mp4` : entry.cover_loop_url) : null
  // A filmed project speaks for itself. The painting and its labels step aside.
  const plate = loop ? undefined : plates[entry.slug]
  const [name, tagline] = title.split(' — ')
  const en = locale === 'en'
  return {
    slug: entry.slug,
    title,
    label: plate?.[en ? 4 : 3] || name,
    caption: plate?.[en ? 2 : 1] || tagline || copy?.short_description || entry.short_description || '',
    description: (plate && notes[plate[0]]?.[en ? 1 : 0]) || copy?.short_description || entry.short_description || title,
    art: loop ? firstFrame(loop) : plate ? '/galeria/' + plate[0] + '.webp' : entry.cover_image_url || '/galeria/viagem.webp',
    // The river starts each film on frame one. The grid uses a still from
    // the full film so the project is recognizable even without playback.
    poster: loop && whole ? `/capas/grade/${whole}.jpg` : undefined,
    loop,
    // Films and screenshots lie down, 16:9. The paintings stand, 3:4.
    ratio: loop || (!plate && entry.cover_image_url) ? 16 / 9 : 3 / 4,
    made: (entry.technologies ?? []).flatMap(t => t.technology?.name ?? []).slice(0, 3),
    // A generated host name tells a visitor nothing. The project page keeps the link.
    site: entry.deploy_url && !/\.up\.railway\.app/.test(entry.deploy_url) ? entry.deploy_url : null,
  }
}

export async function ProjectsArchive({ params }: ProjectsArchiveProps) {
  const { locale } = await params
  setRequestLocale(locale)
  const en = locale === 'en'
  let works: Work[] = []
  let failed = false
  try {
    const rows = await getCachedProjects() as Entry[]
    works = rows.map(row => toWork(row, locale))
  } catch (error) {
    console.error('Unable to load the gallery:', error)
    failed = true
  }
  return (
    <main>
      {works.length > 0 ? <RiverGallery works={works} en={en} /> : (
        <section id="acervo" data-wire="" className="grid min-h-svh place-items-center px-6 text-center">
          <h1 className="text-xl font-semibold">
            {failed
              ? (en ? 'Could not load the projects. Try again in a moment.' : 'Não foi possível carregar os projetos. Tente de novo em instantes.')
              : (en ? 'The first projects are on their way.' : 'Os primeiros projetos estão a caminho.')}
          </h1>
        </section>
      )}
    </main>
  )
}
