import { useEffect, useState } from 'react'
import { NAV_LINKS } from '../data/navigation'
import { getLenis, scrollToTarget } from '../animations/scrollTimeline'
import { Navigation } from './Navigation'
import { Wordmark } from './Wordmark'
import { useScene } from './useScene'

export function Header() {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  const { dark } = useScene()

  // Once the pinned story has scrolled away, give the header a solid backdrop.
  useEffect(() => {
    const onScroll = () => {
      const story = document.getElementById('story')
      if (!story) return
      setSolid(window.scrollY > story.offsetTop + story.offsetHeight - window.innerHeight * 0.5)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const lenis = getLenis()
    if (open) lenis?.stop()
    else lenis?.start()
    document.body.classList.toggle('menu-open', open)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    scrollToTarget(href)
  }

  return (
    <header className={`site-header ${dark && !open && !solid ? 'is-dark' : ''} ${solid ? 'is-solid' : ''} ${open ? 'is-open' : ''}`}>
      <a href="#top" className="site-header__brand" onClick={go('#top')}>
        <Wordmark />
      </a>
      <nav className="site-header__nav" aria-label="Primary">
        <ul>
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={go(l.href)} className="nav-link">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <a href="#bakes" className="btn btn--pill site-header__cta" onClick={go('#bakes')}>
        Explore Bakes <span aria-hidden="true">→</span>
      </a>
      <button
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((o) => !o)}
      >
        <span />
        <span />
      </button>
      <Navigation id="mobile-nav" open={open} onNavigate={() => setOpen(false)} />
    </header>
  )
}
