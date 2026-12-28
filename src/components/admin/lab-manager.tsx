'use client'

import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Eye, Loader2, Pencil, Plus, Save, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import { Link } from '@/navigation'
import { createLabClient } from '@/lib/supabase/client'
import type { LabEntry, LabItem, LabKind } from '@/lib/types/database'
import { EntryDialog } from '@/components/laboratory/entry'
import { AdminPageHeader } from './admin-page-header'
import { ImageUploader } from './image-uploader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'

const kinds: Record<LabKind, string> = {
  repository: 'Repositório', skill: 'Skill', tool: 'Ferramenta', experiment: 'Experimento',
}

const url = z.union([z.literal(''), z.url({ protocol: /^https$/ })])
const entrySchema = z.object({
  title: z.string().trim().min(1).max(90),
  title_en: z.string().trim().max(90),
  kind: z.enum(['repository', 'skill', 'tool', 'experiment']),
  display_order: z.coerce.number().int().min(0).max(99999),
  summary: z.string().trim().min(1).max(600),
  summary_en: z.string().trim().max(600),
  tags: z.string().transform(text => [...new Set(text.split(',').map(tag => tag.trim()).filter(Boolean))]),
  image_url: url,
  repository_url: url,
  demo_url: url,
  download_url: z.union([url, z.string().regex(/^\/(api\/laboratorio\/download|laboratorio)\/[\w-]+\.zip$/)]),
  command: z.string().trim(),
  result: z.string().trim(),
  result_en: z.string().trim(),
  is_published: z.boolean(),
})

function order(a: LabItem, b: LabItem) {
  return a.display_order - b.display_order || b.created_at.localeCompare(a.created_at)
}

const filePrefix = '/api/laboratorio/download/'

async function removeArchive(url: string) {
  if (!url.startsWith(filePrefix)) return
  const supabase = createLabClient()
  // A manually copied link may still be in use by a different entry.
  const { count, error } = await supabase.from('lab_items')
    .select('id', { count: 'exact', head: true }).eq('download_url', url)
  if (error || count !== 0) return
  const result = await supabase.storage.from('lab-files').remove([url.slice(filePrefix.length)])
  if (result.error) toast.warning('O ZIP anterior continua no Storage. Confira o bucket lab-files.')
}

export function LabManager({ initial }: { initial: LabItem[] }) {
  const [items, setItems] = useState(initial)
  const [editing, setEditing] = useState<LabItem | 'new' | null>(null)
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState<{ item: LabEntry; en: boolean } | null>(null)

  function edit(item: LabItem | 'new' | null) {
    setEditing(item)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  async function mutate(action: () => Promise<void>) {
    setBusy(true)
    try {
      await action()
    } catch {
      toast.error('Não foi possível concluir a operação. Verifique sua conexão e o acesso ao painel.')
    } finally {
      setBusy(false)
    }
  }

  async function toggle(item: LabItem) {
    await mutate(async () => {
      const { data, error } = await createLabClient().from('lab_items')
        .update({ is_published: !item.is_published }).eq('id', item.id).select().single()
      if (error) throw error
      setItems(list => list.map(row => row.id === data.id ? data : row))
      toast.success(data.is_published ? 'Publicado no laboratório.' : 'Item movido para rascunhos.')
    })
  }

  async function remove(item: LabItem) {
    if (!window.confirm(`Excluir “${item.title}” do laboratório? Esta ação é permanente.`)) return
    await mutate(async () => {
      const { error } = await createLabClient().from('lab_items').delete().eq('id', item.id).select('id').single()
      if (error) throw error
      setItems(list => list.filter(row => row.id !== item.id))
      toast.success('Item excluído.')
      await removeArchive(item.download_url)
    })
  }

  async function save(values: LabEntry, zip?: File) {
    const current = editing === 'new' ? null : editing
    await mutate(async () => {
      const client = createLabClient()
      if (zip) {
        const name = zip.name.slice(0, -4).replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 90) || 'download'
        const path = crypto.randomUUID() + '-' + name + '.zip'
        // Windows browsers can label the same archive application/x-zip-compressed.
        // Storage uses the File's own MIME type for multipart uploads.
        const archive = new File([zip], name + '.zip', { type: 'application/zip' })
        const { error } = await client.storage.from('lab-files').upload(path, archive)
        if (error) {
          toast.error('Falha ao enviar o ZIP. Confirme o limite de 25 MB e tente novamente.')
          return
        }
        values.download_url = filePrefix + path
      }

      const table = client.from('lab_items')
      const action = current ? table.update(values).eq('id', current.id) : table.insert(values)
      const { data, error } = await action.select().single()
      if (error) {
        if (zip) await removeArchive(values.download_url)
        throw error
      }
      setItems(list => [...list.filter(row => row.id !== data.id), data].sort(order))
      edit(null)
      toast.success(data.is_published ? 'Item publicado.' : 'Rascunho salvo.')
      if (current && current.download_url !== data.download_url) await removeArchive(current.download_url)
    })
  }

  function closePreview() {
    if (preview?.item.download_url.startsWith('blob:')) URL.revokeObjectURL(preview.item.download_url)
    setPreview(null)
  }

  return (
    <>
      {editing ? (
        <LabEditor current={editing === 'new' ? null : editing} busy={busy}
          nextOrder={Math.min(99999, (items.at(-1)?.display_order ?? 0) + 10)}
          onCancel={() => edit(null)} onSave={save} onPreview={(item, en) => setPreview({ item, en })} />
      ) : (
        <>
          <AdminPageHeader index="09" title="Laboratório"
            description="O primeiro repositório publicado na ordem da lista aparece em destaque."
            action={<div className="flex flex-wrap gap-3">
              <Button variant="outline" asChild><Link href="/laboratorio" target="_blank">Ver página <ArrowUpRight /></Link></Button>
              <Button onClick={() => edit('new')} disabled={busy}><Plus /> Novo item</Button>
            </div>} />
          {!items.length && <p className="text-muted-foreground">Adicione o primeiro item ao acervo.</p>}
          <ul className="divide-y border-y">
            {items.map(item => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div className="min-w-0">
                  <h2 className="font-medium wrap-anywhere">{item.title}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">{kinds[item.kind]} · Ordem {item.display_order}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="mr-3 flex items-center gap-2 text-sm">
                    <Switch aria-label={'Publicar ' + item.title} checked={item.is_published}
                      disabled={busy} onCheckedChange={() => toggle(item)} />
                    {item.is_published ? 'Publicado' : 'Rascunho'}
                  </label>
                  <Button variant="outline" size="icon" aria-label={'Prévia de ' + item.title}
                    onClick={() => setPreview({ item, en: false })}><Eye /></Button>
                  <Button variant="outline" onClick={() => edit(item)} disabled={busy}><Pencil /> Editar</Button>
                  <Button variant="ghost" size="icon" aria-label={'Excluir ' + item.title}
                    onClick={() => remove(item)} disabled={busy}><Trash2 /></Button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {preview && <EntryDialog {...preview} close={closePreview} />}
    </>
  )
}

type EditorProps = {
  current: LabItem | null
  nextOrder: number
  busy: boolean
  onSave: (item: LabEntry, zip?: File) => void
  onPreview: (item: LabEntry, en: boolean) => void
  onCancel: () => void
}

function LabEditor({ current, nextOrder, busy, onSave, onCancel, onPreview }: EditorProps) {
  const [published, setPublished] = useState(current?.is_published ?? false)
  const [image, setImage] = useState(current?.image_url ?? '')
  const [zip, setZip] = useState<File>()
  const [download, setDownload] = useState(current?.download_url ?? '')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    const parsed = entrySchema.safeParse({
      ...fields, image_url: image, is_published: published, download_url: zip ? '' : download.trim(),
    })
    if (!parsed.success) {
      const field = String(parsed.error.issues[0].path[0])
      event.currentTarget.querySelector<HTMLElement>(`[name="${field}"]`)?.focus()
      toast.error(field.endsWith('_url') ? 'Use um endereço HTTPS válido.' : 'Confira os campos de título, resumo e ordem.')
      return
    }
    if (zip && (!zip.name.toLowerCase().endsWith('.zip') || zip.size > 25 * 1024 * 1024 || !zip.size)) {
      toast.error('Use um arquivo ZIP de até 25 MB.')
      return
    }
    const entry = parsed.data
    if (entry.kind === 'repository' && !entry.repository_url) {
      toast.error('Informe o link do repositório.')
      return
    }
    const intent = ((event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value
    if (intent === 'pt' || intent === 'en') {
      if (zip) entry.download_url = URL.createObjectURL(zip)
      onPreview(entry, intent === 'en')
    } else {
      onSave(entry, zip)
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-4xl">
      <AdminPageHeader title={current ? 'Editar item' : 'Novo item'} description="Laboratório" />
      <fieldset disabled={busy} className="grid gap-6 text-sm [&_label]:grid [&_label]:gap-2">
        <div className="grid gap-5 sm:grid-cols-[1fr_11rem_6rem]">
          <label>Título<Input name="title" maxLength={90} defaultValue={current?.title} required /></label>
          <label>Tipo
            <select name="kind" defaultValue={current?.kind || 'repository'} className="h-9 border bg-background px-3">
              {Object.entries(kinds).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
          <label>Ordem<Input name="display_order" type="number" min="0" max="99999" defaultValue={current?.display_order ?? nextOrder} required /></label>
        </div>
        <label>Resumo<Textarea name="summary" maxLength={600} rows={3} defaultValue={current?.summary} required /></label>
        <label>Tecnologias e tags<Input name="tags" placeholder="Codex, Markdown, IA" defaultValue={current?.tags.join(', ')} /></label>
        <div className="grid items-start gap-6 md:grid-cols-[1.4fr_1fr]">
          <div className="grid gap-4">
            <label>Repositório<Input name="repository_url" placeholder="https://github.com/…" type="url" defaultValue={current?.repository_url} /></label>
            <label>Demonstração<Input name="demo_url" placeholder="https://" type="url" defaultValue={current?.demo_url} /></label>
            <label>Link de download<Input name="download_url" placeholder="https://" disabled={!!zip} value={download}
              onChange={event => setDownload(event.target.value)} /></label>
            <label>Ou enviar ZIP de até 25 MB
              <Input type="file" accept=".zip,application/zip" onChange={event => setZip(event.target.files?.[0])} />
            </label>
            {zip && <p className="text-muted-foreground">Ao salvar, este ZIP substituirá o link ou arquivo anterior.</p>}
          </div>
          <div className="grid gap-2">
            <p>Capa opcional</p>
            <ImageUploader folder="laboratorio" value={image} onChange={value => setImage(value ?? '')}
              aspectRatio="square" placeholder="Enviar capa" />
            <p className="text-xs leading-relaxed text-muted-foreground">Sem capa, o laboratório usa a arte do tipo selecionado. As imagens enviadas são públicas.</p>
          </div>
        </div>
        <label>Comando de instalação ou uso<Input name="command" className="font-mono" defaultValue={current?.command} /></label>
        <label>Exemplo de resultado<Textarea name="result" className="min-h-32 font-mono" defaultValue={current?.result} /></label>
        <details className="border-y py-4">
          <summary className="cursor-pointer">Versão em inglês (opcional)</summary>
          <div className="mt-4 grid gap-5">
            <label>Título em inglês<Input name="title_en" maxLength={90} defaultValue={current?.title_en} /></label>
            <label>Resumo em inglês<Textarea name="summary_en" maxLength={600} defaultValue={current?.summary_en} /></label>
            <label>Resultado em inglês<Textarea name="result_en" className="font-mono" defaultValue={current?.result_en} /></label>
          </div>
        </details>
        <div className="flex flex-wrap items-center gap-3">
          <Switch id="publish" checked={published} onCheckedChange={setPublished} />
          <label htmlFor="publish" className="mr-auto">Publicado</label>
          <Button type="submit" value="save">{busy ? <Loader2 className="animate-spin" /> : <Save />}{published ? 'Salvar e publicar' : 'Salvar rascunho'}</Button>
          <Button type="submit" value="pt" variant="outline"><Eye /> Prévia PT</Button>
          <Button type="submit" value="en" variant="outline"><Eye /> Prévia EN</Button>
          <Button type="button" variant="ghost" onClick={onCancel}>Cancelar</Button>
        </div>
      </fieldset>
    </form>
  )
}
