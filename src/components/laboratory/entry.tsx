'use client'

import { ArrowUpRight, Check, Copy, Download, Github, X } from 'lucide-react'
import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogClose } from '@/components/ui/dialog'
import type { Category, Engraving, LabCard } from './mock-items'
import styles from './laboratory.module.css'

const illustrations: Record<Category, Engraving> = {
  skill: 'book', tool: 'gears', model: 'network', product: 'chest', repository: 'tower', experiment: 'flask',
}

export function Illustration({ item }: { item: LabCard }) {
  return item.image_url
    ? <span aria-hidden="true" className={styles.customArt} style={{ backgroundImage: `url("${item.image_url}")` }} />
    : <span aria-hidden="true" className={styles.art} data-art={item.art ?? illustrations[item.kind]} />
}

export function localized(item: LabCard, en: boolean) {
  return {
    title: (en && item.title_en) || item.title,
    summary: (en && item.summary_en) || item.summary,
    result: (en && item.result_en) || item.result,
    tags: (en && item.tags_en) || item.tags,
    kind: (en
      ? { skill: 'Skill', tool: 'Tool', product: 'Product', model: 'AI model', repository: 'Repository', experiment: 'Experiment' }
      : { skill: 'Skill', tool: 'Ferramenta', product: 'Produto', model: 'Modelo de IA', repository: 'Repositório', experiment: 'Experimento' }
    )[item.kind],
  }
}

export function EntryLinks({ item, en }: { item: LabCard; en: boolean }) {
  const { title, summary } = localized(item, en)
  const code = en ? 'Repository' : 'Repositório'
  const download = item.skill ? (en ? 'Download sample' : 'Baixar exemplo') : (en ? 'Download' : 'Baixar')
  const markdown = item.skill && `---\nname: ${title.toLowerCase().replaceAll(' ', '-')}\ndescription: ${summary}\n---\n\n${item.skill}\n`
  const href = markdown ? 'data:text/markdown;charset=utf-8,' + encodeURIComponent(markdown) : item.download_url
  return (
    <div className={styles.links}>
      {item.repository_url && <a href={item.repository_url} target="_blank" rel="noreferrer" aria-label={code + ' · ' + title}>
        <Github size={16} /> {code}
      </a>}
      {href && <a href={href} download={item.skill ? 'SKILL.md' : true} aria-label={download + ' · ' + title}>
        <Download size={16} /> {download}
      </a>}
      {item.demo_url &&
        <a href={item.demo_url} target="_blank" rel="noreferrer"><ArrowUpRight size={16} /> Demo</a>}
    </div>
  )
}

function Snippet({ label, text, en }: { label: string; text: string; en: boolean }) {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus(en ? 'Copied' : 'Copiado')
    } catch {
      setStatus(en ? 'Select and copy the text' : 'Selecione e copie o texto')
    }
    setTimeout(() => setStatus(''), 2000)
  }

  return (
    <section className={styles.snippet}>
      <div>
        <h3>{label}</h3>
        <button type="button" onClick={copy} aria-live="polite">
          {status ? <Check size={14} /> : <Copy size={14} />} {status || (en ? 'Copy' : 'Copiar')}
        </button>
      </div>
      <pre>{text}</pre>
    </section>
  )
}

type DialogProps = { item: LabCard; en: boolean; close: () => void; restoreFocus?: () => void }

export function EntryDialog({ item, en, close, restoreFocus }: DialogProps) {
  const { title, kind, summary, result, tags } = localized(item, en)
  return (
    <Dialog open onOpenChange={(open) => { if (!open) close() }}>
      <DialogContent className={styles.dialog} showCloseButton={false} onCloseAutoFocus={event => {
        if (!restoreFocus) return
        event.preventDefault()
        restoreFocus()
      }}>
        <DialogClose className={styles.close} aria-label={en ? 'Close' : 'Fechar'}><X size={20} /></DialogClose>
        <div className={styles.cover}><Illustration item={item} /></div>
        <div className={styles.details}>
          <DialogTitle>{title}</DialogTitle>
          <div className={styles.metadata}>
            {[kind, ...tags, ...(item.sample ? [en ? 'Sample' : 'Demonstração'] : [])].join('  ·  ')}
          </div>
          <DialogDescription>{summary}</DialogDescription>
          <EntryLinks item={item} en={en} />
          {item.command && <Snippet label={item.sample ? (en ? 'Input' : 'Entrada') : (en ? 'Command' : 'Comando')} text={item.command} en={en} />}
          {result && <Snippet label={en ? 'Sample output' : 'Exemplo de resultado'} text={result} en={en} />}
        </div>
      </DialogContent>
    </Dialog>
  )
}
