import type { Metadata } from 'next'
import { Baskervville, Comfortaa, DM_Serif_Display, JetBrains_Mono, Montserrat, Orbitron } from 'next/font/google'
import '../globals.css'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { ThemeProvider } from '@/lib/providers/theme-provider'
import { QueryProvider } from '@/lib/providers/query-provider'
import { Toaster } from '@/components/ui/sonner'
import { routing, type Locale } from '@/i18n/routing'

const gallery = Baskervville({
  variable: '--font-gallery',
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
})

const montserrat = Montserrat({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
})

const landscape = DM_Serif_Display({
  variable: '--font-landscape',
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
})

const comfortaa = Comfortaa({
  variable: "--font-brand",
  subsets: ["latin", "latin-ext"],
  display: "swap",
})

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
})

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const metadataBase = new URL(
    (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.devjoaomarcos.com').replace(/\/$/, ''),
  )
  const isEnglish = locale === 'en'
  const title = isEnglish
    ? 'João Maia — Tech Lead, Forward Deployed Engineer & AI Specialist'
    : 'João Maia — Tech Lead, Forward Deployed Engineer e especialista em IA'
  const description = isEnglish
    ? 'I lead engineering teams and build apps from scratch to production, from AI agents to financial automation across five countries.'
    : 'Lidero equipes e desenvolvo apps do zero à produção, de agentes de IA à automação da conciliação financeira em cinco países.'
  const socialImage = {
    url: new URL('/maia-social.png', metadataBase).toString(),
    alt: isEnglish
      ? 'White Maia logo over a moonlit mountain landscape in ink'
      : 'Logo branca da Maia sobre montanhas ao luar em nanquim',
  }

  return {
    metadataBase,
    title: { default: title, template: '%s — João Marcos' },
    description,
    keywords: ['software engineering', 'full stack', 'artificial intelligence', 'automation', 'n8n', 'digital products'],
    authors: [{ name: 'João Marcos' }],
    creator: 'João Marcos',
    openGraph: {
      type: 'website',
      locale: isEnglish ? 'en_US' : 'pt_BR',
      alternateLocale: isEnglish ? 'pt_BR' : 'en_US',
      siteName: 'João Maia',
      title,
      description,
      images: [{ ...socialImage, width: 1200, height: 630, type: 'image/png' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [socialImage],
    },
    robots: { index: true, follow: true },
  }
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params
  const resolvedLocale = routing.locales.includes(locale as Locale)
    ? (locale as Locale)
    : routing.defaultLocale

  setRequestLocale(resolvedLocale)
  const messages = await getMessages()

  return (
    <html lang={resolvedLocale} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body
        className={`${gallery.variable} ${montserrat.variable} ${landscape.variable} ${comfortaa.variable} ${jetbrainsMono.variable} ${orbitron.variable} font-sans antialiased min-h-screen bg-background`}
      >
        <NextIntlClientProvider locale={resolvedLocale} messages={messages}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            storageKey="maia-gallery"
            enableSystem={false}
            disableTransitionOnChange
          >
            <QueryProvider>
              {children}
              <Toaster position="top-right" />
            </QueryProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
