import AnimatedImage from './AnimatedImage';
import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import logo from '../../assets/logo.svg'
import { Globe, ChevronDown, X, Phone, Mail } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext';
import type { Language } from '../../context/LanguageContext'
import { cn } from '../../lib/cn'

const navLinkClass =
  'relative group block py-[10px] lg:py-[20px] px-0 lg:px-[10px] xl:px-[12px] cursor-pointer'

const labels = {
  ru: {
    home: 'Главная',
    products: 'Продукция',
    about: 'О нас',
    industries: 'Отрасли',
    contact: 'Контакты',
    blog: 'Блог',
    service: 'Услуги',
  },
  uz: {
    home: 'Bosh sahifa',
    products: 'Mahsulotlar',
    about: 'Biz haqimizda',
    industries: 'Tarmoqlar',
    contact: 'Kontaktlar',
    blog: 'Blog',
    service: 'Xizmatlar',
  },
  eng: {
    home: 'Home',
    products: 'Products',
    about: 'About us',
    industries: 'Industries',
    contact: 'Contacts',
    blog: 'Blog',
    service: 'Services',
  },
}

interface LanguageSelectProps {
  language: Language
  onChange: (language: Language) => void
  className?: string
}

const LanguageSelect: React.FC<LanguageSelectProps> = ({ language, onChange, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const options: { value: Language; label: string }[] = [
    { value: 'uz', label: 'UZ' },
    { value: 'ru', label: 'RU' },
    { value: 'eng', label: 'EN' },
  ];

  const selectedLabel = options.find((o) => o.value === language)?.label ?? language.toUpperCase();

  return (
    <div ref={containerRef} className={cn('relative flex min-h-[40px] items-center gap-1.5', className)}>
      <Globe size={15} className="shrink-0 text-[#E88029]" />
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          aria-label="Language"
          aria-expanded={isOpen}
          className="flex items-center gap-1 bg-transparent p-0 font-['Inter'] text-[13px] leading-5 text-[#1B1D20] outline-none"
        >
          {selectedLabel}
          <ChevronDown
            size={12}
            className={cn('text-[#1B1D20] transition-transform duration-200', isOpen && 'rotate-180')}
          />
        </button>
        <div
          className={cn(
            'absolute right-0 top-full z-50 mt-1 w-[90px] overflow-hidden rounded-md border border-[#ECECEC] bg-white p-1 shadow-[0_6px_20px_rgba(0,0,0,0.1)] transition-all duration-200',
            isOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0 pointer-events-none',
          )}
        >
          <ul>
            {options.map((opt) => (
              <li key={opt.value}>
                <button
                  type="button"
                  onClick={() => { onChange(opt.value); setIsOpen(false); }}
                  className={cn(
                    'w-full rounded px-2 py-1 text-center font-["Inter"] text-[12px] leading-5 text-[#1B1D20] hover:bg-[#E88029]/10 hover:text-[#B05A0A]',
                    language === opt.value && 'text-[#B05A0A]',
                  )}
                >
                  {opt.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

const NAV_HEIGHT_PX = 65

interface NavigationProps {
  showSpacer?: boolean
}

const NavLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} className={navLinkClass}>
    <div className="h-[1.3em] overflow-hidden">
      <div className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:-translate-y-1/2">
        {children}
      </div>
    </div>
    <span className="absolute bottom-[4px] left-1/2 h-[1.5px] w-0 -translate-x-1/2 bg-[#E88029] transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] group-hover:w-full" />
  </Link>
)

const NavLinkText = ({ label }: { label: string }) => (
  <>
    <span className="text-[#1B1D20] text-[clamp(13px,0.8rem+0.1vw,15px)] font-normal leading-[1.3em]">{label}</span>
    <span aria-hidden="true" className="text-[#E88029] text-[clamp(13px,0.8rem+0.1vw,15px)] font-medium leading-[1.3em]">{label}</span>
  </>
)

const Navigation: React.FC<NavigationProps> = ({ showSpacer = true }) => {
  const { language, setLanguage } = useLanguage()
  const t = labels[language]
  const [isOpen, setIsOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const [pinned, setPinned] = useState(false)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const observer = new IntersectionObserver(
      ([entry]) => { setPinned(!entry.isIntersecting && entry.boundingClientRect.top <= 0) },
      { threshold: 0 },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [])

  // Before scrolling, the desktop bar sits inside the page's padding. Once pinned it keeps that same
  // left edge and width, so the links don't jump sideways when it switches to fixed.
  const [box, setBox] = useState<{ left: number; width: number } | null>(null)
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return
    const measure = () => {
      const r = sentinel.getBoundingClientRect()
      setBox((prev) => (prev && prev.left === r.left && prev.width === r.width ? prev : { left: r.left, width: r.width }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(sentinel)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [])

  useEffect(() => {
    if (!isOpen) return
    const prevHtmlOverflow = document.documentElement.style.overflow
    const prevBodyOverflow = document.body.style.overflow
    const prevTouchAction = document.body.style.touchAction
    const prevOverscroll = (document.body.style as any).overscrollBehavior
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    document.body.style.touchAction = 'none'
    ;(document.body.style as any).overscrollBehavior = 'none'
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow
      document.body.style.overflow = prevBodyOverflow
      document.body.style.touchAction = prevTouchAction
      ;(document.body.style as any).overscrollBehavior = prevOverscroll
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node
      if (panelRef.current?.contains(target)) return
      if (buttonRef.current?.contains(target)) return
      setIsOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('touchstart', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('touchstart', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const close = () => setIsOpen(false)

  const burgerLine =
    'absolute left-0 block h-[2px] w-full rounded-full bg-[#1B1D20] transition-all duration-300 ease-out'

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" />

      <nav
        className={cn(
          'fixed top-0 left-0 z-50 w-full border-b border-[#ECECEC] bg-white',
          pinned ? 'lg:fixed' : 'lg:static',
          pinned && box && 'lg:left-[var(--nav-left)] lg:w-[var(--nav-width)]',
        )}
        style={{
          height: NAV_HEIGHT_PX,
          ...(box ? { ['--nav-left']: `${box.left}px`, ['--nav-width']: `${box.width}px` } : {}),
        } as React.CSSProperties}
      >
        <div className="box-border flex h-[65px] w-full items-center justify-between px-4 sm:px-6 lg:grid lg:grid-cols-3 lg:px-8 xl:px-[clamp(32px,2rem+1vw,48px)]">
          {/* Desktop: left column */}
          <ul className="hidden list-none items-center gap-[16px] p-0 m-0 lg:flex xl:gap-[32px] lg:justify-self-start">
            <li>
              <NavLink to="/products"><NavLinkText label={t.products} /></NavLink>
            </li>
            <li>
              <NavLink to="/about"><NavLinkText label={t.about} /></NavLink>
            </li>
            <li>
              <LanguageSelect language={language} onChange={setLanguage} />
            </li>
          </ul>

          {/* Logo */}
          <Link to="/" onClick={close} className="flex items-center lg:justify-self-center">
            <AnimatedImage src={logo} alt="Ekeler Logo" width="120" height="34" className="h-[clamp(24px,1.5rem+0.3vw,34px)] w-auto" />
          </Link>

          {/* Desktop: right column */}
          <ul className="hidden list-none items-center gap-[16px] p-0 m-0 lg:flex xl:gap-[32px] lg:justify-self-end">
            <li>
              <NavLink to="/industries"><NavLinkText label={t.industries} /></NavLink>
            </li>
            <li>
              <NavLink to="/blog"><NavLinkText label={t.blog} /></NavLink>
            </li>
            <li>
              <NavLink to="/contact-us"><NavLinkText label={t.contact} /></NavLink>
            </li>
          </ul>

          {/* Mobile: burger button */}
          <button
            ref={buttonRef}
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
            aria-controls="mobile-nav-panel"
            className="relative flex h-[44px] w-[44px] items-center justify-center lg:hidden"
          >
            <span className="relative block h-[16px] w-[24px]">
              <span className={cn(burgerLine, isOpen ? 'rotate-45 top-[7px]' : 'top-0')} />
              <span className={cn(burgerLine, 'top-[7px]', isOpen && 'opacity-0')} />
              <span className={cn(burgerLine, isOpen ? '-rotate-45 top-[7px]' : 'top-[14px]')} />
            </span>
          </button>
        </div>

        {/* Mobile: full-screen menu */}
        <div
          id="mobile-nav-panel"
          ref={panelRef}
          className={cn(
            'flex overflow-hidden fixed inset-0 z-50 flex-col bg-white transition-transform duration-500 ease-out h-[100dvh] lg:hidden',
            isOpen ? 'translate-x-0' : 'translate-x-full',
          )}
        >
          <div className="flex h-[65px] shrink-0 items-center justify-between px-6">
            <Link to="/" onClick={close} className="flex items-center">
              <AnimatedImage src={logo} alt="Ekeler Logo" className="h-[28px] w-auto" />
            </Link>
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="flex h-[44px] w-[44px] items-center justify-center"
            >
              <X size={24} className="text-[#1B1D20]" />
            </button>
          </div>

          <ul className="flex overflow-y-auto flex-col flex-1 gap-0 justify-start items-center m-0 list-none">
            <li className="w-full border-b border-neutral-200">
              <Link to="/" onClick={close} className="block py-3 text-center text-[#1B1D20] text-[18px] font-normal">{t.home}</Link>
            </li>
            <li className="w-full border-b border-neutral-200">
              <Link to="/products" onClick={close} className="block py-3 text-center text-[#1B1D20] text-[18px] font-normal">{t.products}</Link>
            </li>
            <li className="w-full border-b border-neutral-200">
              <Link to="/about" onClick={close} className="block py-3 text-center text-[#1B1D20] text-[18px] font-normal">{t.about}</Link>
            </li>
            <li className="w-full border-b border-neutral-200">
              <Link to="/industries" onClick={close} className="block py-3 text-center text-[#1B1D20] text-[18px] font-normal">{t.industries}</Link>
            </li>
            <li className="w-full border-b border-neutral-200">
              <Link to="/blog" onClick={close} className="block py-3 text-center text-[#1B1D20] text-[18px] font-normal">{t.blog}</Link>
            </li>
            <li className="w-full border-b border-neutral-200">
              <Link to="/contact-us" onClick={close} className="block py-3 text-center text-[#1B1D20] text-[18px] font-normal">{t.contact}</Link>
            </li>
          </ul>

          <div className="flex flex-col gap-8 items-center px-6 pt-6 pb-0 mb-[50px] shrink-0">
            <LanguageSelect language={language} onChange={setLanguage} />
            <a href="tel:+998908088789" className="flex items-center gap-3 text-[#1B1D20] text-[14px]">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ECECEC]">
                <Phone size={16} />
              </span>
              +998 90 808-87-89
            </a>
            <a href="mailto:info@ekeler.uz" className="flex items-center gap-3 text-[#1B1D20] text-[14px]">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ECECEC]">
                <Mail size={16} />
              </span>
              info@ekeler.uz
            </a>
            <p className="text-center text-[12px] text-[#6B7280]">
              {language === 'ru'
                ? '© 2026 Ekeler. Все права защищены.'
                : language === 'uz'
                  ? '© 2026 Ekeler. Barcha huquqlar himoyalangan.'
                  : '© 2026 Ekeler. All rights reserved.'}
            </p>
          </div>
        </div>
      </nav>

      {showSpacer && (
        <div className="lg:hidden" style={{ height: NAV_HEIGHT_PX }} aria-hidden="true" />
      )}

      <div
        className={cn('hidden', pinned && 'lg:block')}
        style={{ height: NAV_HEIGHT_PX }}
        aria-hidden="true"
      />
    </>
  )
}

export default React.memo(Navigation)
