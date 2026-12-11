import { CONTACT, NAV_LINKS } from '../data/navigation'
import { scrollToTarget } from '../animations/scrollTimeline'
import { Wordmark } from './Wordmark'
import { PHOTO_META } from '../data/photoMeta'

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
      <details className="photo-credits">
        <summary>Photo credits</summary>
        <p>
          Every photograph on this site is a real photo from Wikimedia Commons, used under its free licence. Resized and
          re-encoded; the croissant cutout was masked by hand.
        </p>
        <ul>
          {Object.values(PHOTO_META).map((m) => (
            <li key={m.source}>
              <a href={m.source} rel="noopener" target="_blank">
                {m.title}
              </a>{' '}
              by {m.author},{' '}
              {m.licenseUrl ? (
                <a href={m.licenseUrl} rel="license noopener" target="_blank">
                  {m.license}
                </a>
              ) : (
                m.license
              )}
            </li>
          ))}
        </ul>
      </details>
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
