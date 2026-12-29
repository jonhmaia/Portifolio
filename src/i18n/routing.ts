import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['pt-BR', 'en'],
  defaultLocale: 'pt-BR',
  localePrefix: 'as-needed',
  pathnames: {
    '/': '/',
    '/contact': '/contact',
    '/curriculo': {
      'pt-BR': '/curriculo',
      en: '/resume',
    },
    '/projetos': {
      'pt-BR': '/projetos',
      en: '/projects',
    },
    '/projetos/[slug]': {
      'pt-BR': '/projetos/[slug]',
      en: '/projects/[slug]',
    },
    '/admin': '/admin',
    '/admin/projects': '/admin/projects',
    '/admin/projects/new': '/admin/projects/new',
    '/admin/projects/[id]/edit': '/admin/projects/[id]/edit',
    '/admin/tags': '/admin/tags',
    '/admin/technologies': '/admin/technologies',
    '/auth/login': '/auth/login',
  },
})

export type Locale = (typeof routing.locales)[number]

