import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  if (/^[a-zA-Z0-9_-]+\.zip$/.test(file)) {
    // Storage RLS checks the publication state (or the editor's session) before signing.
    const supabase = await createClient()
    const { data } = await supabase.storage.from('lab-files')
      .createSignedUrl(file, 60, { download: file.replace(/^[\da-f-]{36}-/, '') })
    if (data) return NextResponse.redirect(data.signedUrl, { headers: { 'Cache-Control': 'private, no-store' } })
  }
  return new NextResponse('Arquivo indisponível.', { status: 404 })
}
