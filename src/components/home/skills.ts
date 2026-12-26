export interface HomeSkill {
  id?: number | string
  name: string
  icon_type?: 'url' | 'embed' | 'upload' | null
  icon_value?: string | null
  color?: string
}

type Category = {
  pt: string
  en: string
  entries: [name: string, icon: string, english?: string][]
}

// The CMS supplies the active list and icons. The same catalog groups
// those records and supplies local images if the database is unavailable.
const categories: Category[] = [
  {
    pt: 'IA e automação',
    en: 'AI and automation',
    entries: [
      ['Agentes de IA', 'aiagents', 'AI agents'],
      ['Multiagentes', 'multiagent', 'Multi-agent systems'],
      ['Google ADK', 'googleadk'],
      ['RAG', 'rag'],
      ['MCP', 'mcp'],
      ['LangChain', 'langchain'],
      ['Machine Learning', 'ml'],
      ['NLP', 'nlp'],
      ['Fine-tuning de LLMs', 'finetuning', 'LLM fine-tuning'],
      ['Guardrails', 'guardrails'],
      ['N8N', 'n8n'],
      ['RPA', 'rpa'],
    ],
  },
  {
    pt: 'Arquitetura e back-end',
    en: 'Architecture and back end',
    entries: [
      ['Full Stack', 'fullstack'],
      ['Python', 'python'],
      ['FastAPI', 'fastapi'],
      ['Django', 'django'],
      ['Node.js', 'nodejs'],
      ['C/C++', 'cplusplus'],
      ['APIs REST', 'rest', 'REST APIs'],
      ['DDD', 'ddd'],
      ['Microsserviços', 'microservices', 'Microservices'],
      ['Sistemas distribuídos', 'distributed', 'Distributed systems'],
      ['Design Patterns', 'designpatterns'],
      ['Processamento assíncrono', 'async', 'Async processing'],
    ],
  },
  {
    pt: 'Interfaces e apps',
    en: 'Front end and apps',
    entries: [
      ['TypeScript', 'typescript'],
      ['JavaScript', 'javascript'],
      ['React', 'react'],
      ['Next.js', 'nextjs'],
      ['Flutter', 'flutter'],
      ['Tailwind CSS', 'tailwindcss'],
      ['HTML5', 'html5'],
      ['CSS3', 'css3'],
      ['Bootstrap', 'bootstrap'],
    ],
  },
  {
    pt: 'Nuvem e dados',
    en: 'Cloud and data',
    entries: [
      ['Google Cloud Platform', 'googlecloudplatform'],
      ['Docker', 'docker'],
      ['DevOps', 'devops'],
      ['Observabilidade', 'observability', 'Observability'],
      ['PostgreSQL', 'postgresql'],
      ['SQL', 'sql'],
      ['Redis', 'redis'],
      ['Supabase', 'supabase'],
      ['BI', 'bi'],
    ],
  },
  {
    pt: 'Desenvolvimento e testes',
    en: 'Development and testing',
    entries: [
      ['GitHub', 'github'],
      ['Playwright', 'playwright'],
      ['Claude Code', 'claudecode'],
      ['Codex', 'codex'],
      ['Antigravity', 'antigravity'],
      ['Cursor', 'cursor'],
    ],
  },
  {
    pt: 'Liderança e gestão',
    en: 'Leadership and management',
    entries: [
      ['Liderança técnica', 'leadership', 'Technical leadership'],
      ['Compliance', 'compliance'],
      ['Metodologias Ágeis', 'metodologiasageis', 'Agile methods'],
      ['Scrum', 'scrum'],
      ['Kanban', 'kanban'],
      ['BPM', 'bpm'],
      ['Métricas de produto', 'productmetrics', 'Product metrics'],
    ],
  },
]

export const fallbackSkills: HomeSkill[] = categories.flatMap(({ entries }) =>
  entries.map(([name, icon]) => ({
    name,
    icon_type: 'url' as const,
    icon_value: `/skills/${icon}.svg`,
  }))
)

export function groupSkills(skills: HomeSkill[], english: boolean) {
  const remaining = new Map(skills.map(skill => [skill.name, skill]))
  const groups = categories.map(({ pt, en, entries }) => {
    const items: HomeSkill[] = []
    for (const [name, , translated] of entries) {
      const skill = remaining.get(name)
      if (!skill) continue
      remaining.delete(name)
      items.push(english && translated ? { ...skill, name: translated } : skill)
    }
    return { heading: english ? en : pt, items }
  })
  if (remaining.size) {
    groups.push({ heading: english ? 'Other skills' : 'Outras habilidades', items: [...remaining.values()] })
  }
  return groups.filter(group => group.items.length)
}
