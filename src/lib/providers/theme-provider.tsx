'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import { usePathname } from '@/navigation'

export function isGalleryPath(path: string) {
  return path === '/' || /^\/(projetos|projects)(\/|$)/.test(path)
}

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  const gallery = isGalleryPath(usePathname())
  return <NextThemesProvider {...props} forcedTheme={gallery ? undefined : 'dark'}>{children}</NextThemesProvider>
}
