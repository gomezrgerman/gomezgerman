'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_LINKS = [
  { label: 'Trabajo', href: '/work' },
  { label: 'Sobre mí', href: '/about' },
  { label: 'Contacto', href: '/contacto' },
]

const HIDE_HEADER_ROUTES = ['/onboarding', '/dashboard', '/alta']

export default function Header() {
  const [visible, setVisible] = useState(true)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const lastScrollY = useRef(0)
  const pathname = usePathname()

  const shouldHide = HIDE_HEADER_ROUTES.some((route) => pathname.startsWith(route))

  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY
      const goingDown = currentY > lastScrollY.current

      if (goingDown && currentY > 80) {
        setVisible(false)
      } else if (!goingDown) {
        setVisible(true)
      }

      setScrolled(currentY > 50)
      lastScrollY.current = currentY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  if (shouldHide) return null

  return (
    <>
      <header
        className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between px-6 py-5 md:px-12"
        style={{
          transform: visible ? 'translateY(0)' : 'translateY(-100%)',
          backgroundColor: scrolled ? 'rgba(10, 10, 10, 0.85)' : 'transparent',
          backdropFilter: scrolled ? 'blur(12px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(12px)' : 'none',
          transition: 'transform 0.3s ease, background-color 0.3s ease, backdrop-filter 0.3s ease',
        }}
      >
        <Link
          href="/"
          className="group relative font-anybody font-bold text-cream"
          style={{ fontSize: '1.5rem', letterSpacing: '-0.03em' }}
        >
          GG
          <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-green transition-all duration-300 ease-out group-hover:w-full" />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.href} href={link.href} label={link.label} pathname={pathname} />
          ))}
        </nav>

        {/* Hamburger — solo mobile */}
        <button
          className="flex flex-col justify-center gap-[5px] md:hidden"
          style={{ minWidth: 44, minHeight: 44, padding: '10px 8px' }}
          onClick={() => setMenuOpen(true)}
          aria-label="Abrir menú"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          <span className="block h-px w-6 bg-cream" />
          <span className="block h-px w-6 bg-cream" />
          <span className="block h-px w-6 bg-cream" />
        </button>
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  )
}

function NavLink({ href, label, pathname }: { href: string; label: string; pathname: string }) {
  const isActive = pathname === href || (href !== '/' && pathname.startsWith(href))
  return (
    <Link
      href={href}
      // py-3/-my-3: zona de clic de 44px de alto sin mover el diseño
      className="group relative -my-3 py-3 font-cabinet font-medium transition-colors duration-200 hover:text-cream"
      style={{ fontSize: '0.9375rem', color: isActive ? '#F5F0E8' : '#A89F8C' }}
    >
      {label}
      <span
        className="absolute bottom-2.5 left-0 h-px transition-all duration-300 ease-out group-hover:w-full"
        style={{ backgroundColor: '#4A7C59', width: isActive ? '100%' : '0' }}
      />
    </Link>
  )
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <div
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menú de navegación"
      aria-hidden={!open}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center"
      style={{
        backgroundColor: 'var(--color-bg)',
        clipPath: open ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)',
        transition: 'clip-path 0.6s cubic-bezier(0.76, 0, 0.24, 1)',
        pointerEvents: open ? 'auto' : 'none',
        overscrollBehavior: 'contain',
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {/* Botón cerrar — posicionado donde estaba el hamburger */}
      <button
        onClick={onClose}
        aria-label="Cerrar menú"
        className="absolute right-6 top-[1.25rem] flex items-center justify-center"
        style={{ minWidth: 44, minHeight: 44 }}
      >
        <span className="absolute block h-px w-6 rotate-45 bg-cream" />
        <span className="absolute block h-px w-6 -rotate-45 bg-cream" />
      </button>

      <nav className="flex flex-col items-center gap-3">
        {NAV_LINKS.map((link, i) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={onClose}
            className="font-anybody font-bold text-cream transition-colors duration-200 hover:text-green"
            style={{
              fontSize: 'clamp(2.5rem, 10vw, 4.5rem)',
              letterSpacing: '-0.04em',
              opacity: open ? 1 : 0,
              transform: open ? 'translateY(0)' : 'translateY(24px)',
              transition: `opacity 0.4s ease ${0.15 + i * 0.08}s, transform 0.4s ease ${0.15 + i * 0.08}s`,
            }}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}
