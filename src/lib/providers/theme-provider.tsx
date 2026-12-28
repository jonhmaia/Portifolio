'use client'

import { ThemeProvider as NextThemesProvider } from 'next-themes'
import { usePathname } from '@/navigation'

export function isGalleryPath(path: string) {
  return /^\/(projetos|projects)(\/|$)/.test(path)
}

export function supportsTheme(path: string) {
  return path === '/' || path === '/laboratorio' || isGalleryPath(path)
}

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  const canSwitch = supportsTheme(usePathname())
  return <NextThemesProvider {...props} forcedTheme={canSwitch ? undefined : 'dark'}>{children}</NextThemesProvider>
}
