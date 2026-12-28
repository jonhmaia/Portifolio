import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import { Laboratory } from '@/components/laboratory/laboratory'
import { labItems } from '@/components/laboratory/mock-items'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const en = (await params).locale === 'en'
  return {
    title: en ? 'Lab' : 'Laboratório',
    description: en
      ? 'Download sample skills and explore tools, products and AI models in João Maia’s lab.'
      : 'Baixe skills de exemplo e explore ferramentas, produtos e modelos de IA no laboratório de João Maia.',
    alternates: {
      canonical: en ? '/en/lab' : '/laboratorio',
      languages: { 'pt-BR': '/laboratorio', en: '/en/lab' },
    },
  }
}

export default async function LabPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  return <Laboratory items={labItems} en={locale === 'en'} />
}
