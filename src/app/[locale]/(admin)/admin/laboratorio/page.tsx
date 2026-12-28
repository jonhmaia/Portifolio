import { LabManager } from '@/components/admin/lab-manager'
import { createClient } from '@/lib/supabase/server'

export default async function AdminLabPage() {
  const supabase = await createClient()
  const { data: membership, error } = await supabase.from('lab_editors').select('user_id').maybeSingle()
  if (error) throw new Error('Não foi possível verificar o acesso ao laboratório.')
  if (!membership) return <p>Esta conta não tem acesso à edição do laboratório.</p>

  const { data, error: loadError } = await supabase.from('lab_items')
    .select('*').order('display_order').order('created_at', { ascending: false })
  if (loadError) throw new Error('Não foi possível carregar os itens do laboratório.')
  return <LabManager initial={data} />
}
