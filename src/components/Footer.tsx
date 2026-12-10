import { CONTACT, NAV_LINKS } from '../data/navigation'
import { scrollToTarget } from '../animations/scrollTimeline'
import { Wordmark } from './Wordmark'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__top">
        <div className="site-footer__brand">
          <Wordmark className="wordmark--large" />
          <p>Good things take layers. Artisan croissants and laminated pastries, folded by hand and baked at dawn.</p>
        </div>
        <nav aria-label="Footer">
          <h3>Explore</h3>
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToTarget(l.href)
                  }}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h3>Follow</h3>
          <ul>
            {CONTACT.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href}>{s.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="site-footer__giant" aria-hidden="true">
        Fold<em>ora</em>
      </p>
      <div className="site-footer__bottom">
        <span>© {new Date().getFullYear()} Foldora 3D. All rights reserved.</span>
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault()
            scrollToTarget('#top')
          }}
        >
          Back to the first fold ↑
        </a>
      </div>
    </footer>
  )
}
