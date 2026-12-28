'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, Moon, Search, Sun, X } from 'lucide-react'
import { useTheme } from 'next-themes'
import { isGalleryPath, supportsTheme } from '@/lib/providers/theme-provider'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { BrandLogo } from '@/components/brand/logo'
import { LanguageSelector } from './language-selector'
import { Link, usePathname } from '@/navigation'
import { cn } from '@/lib/utils'
import { useLocale, useTranslations } from 'next-intl'

export function Header() {
  const pathname = usePathname()
  const header = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const tNav = useTranslations('nav')
  const tA11y = useTranslations('a11y')
  const locale = useLocale()
  const isEnglish = locale === 'en'

  useEffect(() => {
    const update = () => {
      const travel = document.documentElement.scrollHeight - window.innerHeight
      const position = travel > 0 ? Math.max(0, Math.min(1, window.scrollY / travel)) : 0
      header.current?.style.setProperty('--progress', String(position))
      setIsScrolled(window.scrollY > 36)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [pathname])

  const navigation = [
    { index: '01', name: isEnglish ? 'Home' : 'Início', href: '/' },
    { index: '02', name: tNav('projects'), href: '/projetos' },
    { index: '03', name: tNav('laboratory'), href: '/laboratorio' },
    { index: '04', name: tNav('blog'), href: '/blog' },
    { index: '05', name: tNav('resume'), href: '/curriculo' },
  ]

  const gallery = isGalleryPath(pathname)
  const { resolvedTheme, setTheme } = useTheme()
  const isResume = pathname === '/curriculo'

  return (
    <header ref={header} className={cn(
      'jm-nav',
      pathname === '/' && 'jm-nav--home',
      pathname === '/laboratorio' && 'jm-nav--lab',
      isResume && 'jm-nav--solid',
      isScrolled && 'jm-nav--scrolled',
      open && 'jm-nav--menu-open',
    )}>
      <div className="jm-nav__inner">
        <Link href="/" className="jm-nav__brand" aria-label="Maia — Home">
          <BrandLogo priority className="jm-nav__mark" />
        </Link>

        <nav className="jm-nav__links" aria-label={tA11y('navigationMenu')}>
          {navigation.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <Link
                key={item.href}
                href={item.href as never}
                aria-current={isActive ? 'page' : undefined}
                className={cn('jm-nav__link', isActive && 'jm-nav__link--active')}
              >
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="jm-nav__actions">
          {pathname === '/laboratorio' && (
            <a className="jm-nav__search" href="#lab-search" aria-label={isEnglish ? 'Search the lab' : 'Buscar no laboratório'}
              onClick={(event) => {
                const field = document.getElementById('lab-search')
                if (!field) return
                event.preventDefault()
                field.focus({ preventScroll: true })
                field.scrollIntoView({ block: 'center' })
              }}>
              <Search size={18} aria-hidden="true" />
            </a>
          )}
          {pathname === '/' && <div className="jm-nav__motion" id="river-controls" />}
          {supportsTheme(pathname) && (
            <button type="button" className={cn('jm-nav__theme', gallery && 'gallery-lamp')}
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}>
              <span className="to-night">
                <Moon size={19} aria-hidden="true" />
                <span className="sr-only">{isEnglish ? 'Use dark theme' : 'Usar tema escuro'}</span>
              </span>
              <span className="to-day">
                <Sun size={20} aria-hidden="true" />
                <span className="sr-only">{isEnglish ? 'Use light theme' : 'Usar tema claro'}</span>
              </span>
            </button>
          )}
          <div className="jm-nav__lang">
            <LanguageSelector />
          </div>
          <Link href="/contact" className="jm-nav__contact">
            <span>{tNav('contact')}</span>
            <ArrowUpRight aria-hidden="true" />
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild aria-controls="site-navigation">
              <Button variant="ghost" size="icon" className="jm-nav__menu" aria-label={tA11y('navigationMenu')}>
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              id="site-navigation"
              aria-describedby={undefined}
              side="right"
              showCloseButton={false}
              overlayClassName="z-[70] bg-transparent"
              className="jm-menu-panel inset-0 z-[70] h-svh w-full max-w-none gap-0 border-0 p-0 sm:max-w-none"
            >
              <SheetTitle className="sr-only">{tA11y('navigationMenu')}</SheetTitle>
              <div className="jm-menu-panel__bar">
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="jm-menu-panel__brand"
                  aria-label="Maia — Home"
                >
                  <BrandLogo className="jm-menu-panel__mark" />
                </Link>
                <div className="jm-menu-panel__tools">
                  <LanguageSelector
                    showLabel
                    modal={false}
                    variant="panel"
                    contentClassName="z-[80]"
                  />
                  <SheetClose asChild>
                    <button type="button" className="jm-menu-panel__close" aria-label={tA11y('closeMenu')}>
                      <X aria-hidden="true" />
                    </button>
                  </SheetClose>
                </div>
              </div>
              <div className="jm-menu-panel__top">
                <span>{isEnglish ? 'Menu / Navigation' : 'Menu / Navegação'}</span>
                <span>©26</span>
              </div>
              <nav className="jm-menu-panel__links">
                {navigation.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href as never}
                    onClick={() => setOpen(false)}
                    className={cn(pathname === item.href && 'is-active')}
                  >
                    <span>{item.index}</span>
                    <strong>{item.name}</strong>
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                ))}
                <Link href="/contact" onClick={() => setOpen(false)}>
                  <span>06</span>
                  <strong>{tNav('contact')}</strong>
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              </nav>
              <p className="jm-menu-panel__note">
                {isEnglish
                  ? 'Digital products, AI and automation that turn complexity into scale.'
                  : 'Produtos digitais, IA e automações que transformam complexidade em escala.'}
              </p>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
