import { useState } from 'react'
import { Link, useOrbit } from '../lib/navigation'
import { stripBasePath } from '../lib/basePath'
import { Icon } from './Icons'

const links = [
  { to: '/', label: 'Today' },
  { to: '/archive', label: 'Archive' },
  { to: '/calculators', label: 'Calculators' },
  { to: '/lab', label: 'Math Lab' },
  { to: '/techniques', label: 'Techniques' },
  { to: '/review', label: 'Review' },
]

export function Navigation() {
  const { state, updateState, path } = useOrbit()
  const [mobileOpen, setMobileOpen] = useState(false)
  const toggleTheme = () => updateState((current) => ({ ...current, theme: current.theme === 'light' ? 'dark' : 'light' }))
  return <header className="site-header">
    <div className="header-inner">
      <Link to="/" className="brand" aria-label="ORBIT home">
        <span className="brand-mark"><Icon name="orbit" size={23} strokeWidth={1.5} /></span>
        <span className="brand-name">ORBIT<span className="brand-dot">.</span></span>
      </Link>
      <nav className={`primary-nav ${mobileOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
        {links.map((link) => <Link key={link.to} to={link.to} className={stripBasePath(path.split('?')[0] ?? '/') === link.to ? 'nav-link nav-link-active' : 'nav-link'} onClick={() => setMobileOpen(false)}>{link.label}</Link>)}
      </nav>
      <div className="header-actions">
        <Link to="/submit" className="submit-link">Contribute <Icon name="arrow" size={15} /></Link>
        <button className="theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${state.theme === 'light' ? 'dark' : 'light'} mode`} title="Toggle color theme"><Icon name={state.theme === 'light' ? 'moon' : 'sun'} size={17} /></button>
        <button className="mobile-menu" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen}><Icon name={mobileOpen ? 'close' : 'menu'} size={20} /></button>
      </div>
    </div>
  </header>
}
