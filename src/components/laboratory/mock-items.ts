import type { LabEntry, LabKind } from '@/lib/types/database'

export type Category = LabKind | 'product' | 'model'
export type Engraving = 'book' | 'tower' | 'gears' | 'flask' | 'network' | 'chest' | 'letter' | 'laptop'

// Keep the public examples separate from published records and CMS drafts.
export type LabCard = Pick<LabEntry, 'title' | 'summary' | 'tags'> &
  Partial<Omit<LabEntry, 'kind'>> & {
    kind: Category
    art?: Engraving
    tags_en?: string[]
    sample?: boolean
    skill?: string
  }

export type CatalogItem = LabCard & { id: string }

export const labItems: CatalogItem[] = [
  {
    id: 'code-review', kind: 'skill', title: 'Code Review', sample: true,
    tags: ['Codex', 'Git'],
    summary: 'Revisa as mudanças de um pull request e aponta onde um ajuste pode causar uma regressão.',
    summary_en: 'Reviews the changes in a pull request and flags potential regressions.',
    skill: 'Review the current diff. Trace each changed behavior to its callers. For each reproducible regression, report the file, trigger, impact and a focused test. Separate unverified concerns from findings.',
    result: 'src/cache.ts · A chave não inclui o idioma.\nTeste o mesmo caminho em português e inglês sem limpar o cache.',
    result_en: 'src/cache.ts · The key omits the locale.\nTest the same path in Portuguese and English without clearing the cache.',
  },
  {
    id: 'lume', kind: 'model', title: 'Lume 7B', art: 'laptop', sample: true,
    tags: ['LLM', 'Português', 'Código'], tags_en: ['LLM', 'Portuguese', 'Code'],
    summary: 'Modelo de linguagem para explicar pequenos trechos de código em português.',
    summary_en: 'A language model that explains short snippets of code in Portuguese.',
    command: 'const unique = [...new Set(tags)]',
    result: 'O Set guarda apenas a primeira ocorrência de cada tag. O operador ... transforma esse conjunto em uma lista.',
    result_en: 'The Set keeps only the first occurrence of each tag. The spread operator turns it back into a list.',
  },
  {
    id: 'farol', kind: 'product', title: 'Farol', art: 'tower', sample: true,
    tags: ['GitHub', 'CI'],
    summary: 'Painel que reúne os últimos deploys de cada projeto e sinaliza qual etapa precisa de atenção.',
    summary_en: 'A dashboard that brings together recent deployments and flags steps that need attention.',
    result: 'Site · Publicado\nAPI · Testes em andamento\nApp · Aguardando revisão',
    result_en: 'Website · Deployed\nAPI · Running tests\nApp · Awaiting review',
  },
  {
    id: 'payload', kind: 'tool', title: 'JSON Kit', art: 'chest', sample: true,
    tags: ['JSON', 'TypeScript'],
    summary: 'Converte uma resposta de API em tipos TypeScript para usar no editor.',
    summary_en: 'Converts an API response into TypeScript types for your editor.',
    command: '{"id": 42, "tags": ["ui", "web"]}',
    result: 'type Item = {\n  id: number\n  tags: string[]\n}',
  },
  {
    id: 'changelog', kind: 'skill', title: 'Changelog', art: 'letter', sample: true,
    tags: ['Git', 'Markdown'],
    summary: 'Organiza os commits desde a última versão em notas de lançamento para os usuários.',
    summary_en: 'Turns commits since the last version into user-facing release notes.',
    skill: 'Group the provided commits by user-visible feature, improvement or fix. Merge duplicates. Explain the change in plain language, include relevant pull request references and omit unrelated internal maintenance.',
    result: 'Novidades\n• Filtre projetos por tecnologia.\n\nCorreções\n• A busca agora reconhece palavras com e sem acentos.',
    result_en: 'New\n• Filter projects by technology.\n\nFixes\n• Search now matches words with or without accents.',
  },
  {
    id: 'trama', kind: 'model', title: 'Trama', art: 'network', sample: true,
    tags: ['IA', 'Embeddings'], tags_en: ['AI', 'Embeddings'],
    summary: 'Agrupa perguntas com a mesma intenção, mesmo quando usam palavras diferentes.',
    summary_en: 'Groups questions by intent, even when they use different words.',
    result: 'Tema · Acesso à conta\n“Esqueci minha senha”\n“Como recupero o login?”',
    result_en: 'Topic · Account access\n“I forgot my password”\n“How do I get back into my account?”',
  },
  {
    id: 'prompt-lab', kind: 'tool', title: 'Prompt Lab', art: 'flask', sample: true,
    tags: ['Prompts', 'IA'], tags_en: ['Prompts', 'AI'],
    summary: 'Compara duas versões de um prompt com a mesma entrada para descobrir o que mudou na resposta.',
    summary_en: 'Compares two prompts with the same input so you can see how the response changes.',
    result: 'A · Resuma o relatório.\nB · Liste as três decisões do relatório e quem ficou responsável por cada uma.',
    result_en: 'A · Summarize the report.\nB · List three decisions from the report and the person responsible for each.',
  },
  {
    id: 'test-cases', kind: 'skill', title: 'Mapa de testes', title_en: 'Test Planner', art: 'gears', sample: true,
    tags: ['Codex', 'QA'],
    summary: 'Transforma os critérios de aceite de uma tarefa em cenários de teste, incluindo casos de borda.',
    summary_en: 'Turns acceptance criteria into test scenarios, including edge cases.',
    skill: 'Read the supplied acceptance criteria. Map each one to a short test with preconditions, action and expected outcome. Cover empty input, bounds and failure paths. Flag ambiguous requirements.',
    result: 'Dado um carrinho vazio\nQuando adiciono o mesmo livro duas vezes\nEntão vejo uma linha com quantidade 2.',
    result_en: 'Given an empty cart\nWhen I add the same book twice\nThen I see one line with quantity 2.',
  },
]
