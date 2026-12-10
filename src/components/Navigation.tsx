import { NAV_LINKS } from '../data/navigation'
import { scrollToTarget } from '../animations/scrollTimeline'

type Props = { open: boolean; onNavigate: () => void; id: string }

/** Full-screen mobile menu. */
export function Navigation({ open, onNavigate, id }: Props) {
  return (
    <nav id={id} className={`mobile-nav ${open ? 'is-open' : ''}`} aria-label="Mobile" aria-hidden={!open}>
      <ol>
        {NAV_LINKS.map((l, i) => (
          <li key={l.href} style={{ transitionDelay: open ? `${0.08 + i * 0.05}s` : '0s' }}>
            <a
              href={l.href}
              tabIndex={open ? 0 : -1}
              onClick={(e) => {
                e.preventDefault()
                onNavigate()
                scrollToTarget(l.href)
              }}
            >
              <span className="mobile-nav__num">0{i + 1}</span>
              {l.label}
            </a>
          </li>
        ))}
      </ol>
      <a
        className="btn btn--solid"
        href="#bakes"
        tabIndex={open ? 0 : -1}
        onClick={(e) => {
          e.preventDefault()
          onNavigate()
          scrollToTarget('#bakes')
        }}
      >
        Explore Bakes <span aria-hidden="true">→</span>
      </a>
    </nav>
  )
}
