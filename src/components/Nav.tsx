import { useEffect, useState } from 'react'
import { useI18n, useTheme } from '../i18n'
import { Icon } from '../ui'

export function Brand() {
  return (
    <a className="brand" href="#top" aria-label="Kestrel Global Markets">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="26" height="26">
          <rect width="32" height="32" rx="8" fill="var(--accent)" />
          <path d="M9 24V8h3.4v6.6L20 8h4.6l-7.9 7.6L25 24h-4.6l-5.8-6.9-2.2 2.1V24z" fill="var(--accent-ink)" />
        </svg>
      </span>
      <span className="brand-text">
        <strong>Kestrel</strong>
        <em>Global Markets</em>
      </span>
    </a>
  )
}

export function Nav() {
  const { t, lang, setLang } = useI18n()
  const { theme, toggle } = useTheme()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const links = [
    ['#markets', t.nav.markets],
    ['#platform', t.nav.platform],
    ['#analytics', t.nav.analytics],
    ['#security', t.nav.security],
    ['#pricing', t.nav.pricing],
  ]

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="container nav-row">
        <Brand />
        <nav className="nav-links" aria-label="Primary">
          {links.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <div className="seg lang-seg" role="group" aria-label={t.nav.langLabel}>
            <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')} aria-pressed={lang === 'en'}>
              EN
            </button>
            <button className={lang === 'ar' ? 'on' : ''} onClick={() => setLang('ar')} aria-pressed={lang === 'ar'}>
              ع
            </button>
          </div>
          <button className="icon-btn" onClick={toggle} aria-label={t.nav.themeLabel}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
          </button>
          <a className="btn btn-primary btn-sm nav-cta" href="#demo">
            {t.nav.cta}
            <Icon name="arrow" size={15} />
          </a>
          <button className="icon-btn menu-btn" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Menu">
            <Icon name={open ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </div>
      {open && (
        <div className="mobile-menu">
          {links.map(([href, label]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
          <a className="btn btn-primary" href="#demo" onClick={() => setOpen(false)}>
            {t.nav.cta}
          </a>
        </div>
      )}
    </header>
  )
}
