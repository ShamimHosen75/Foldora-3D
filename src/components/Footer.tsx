import type { MouseEvent, ReactNode } from 'react'
import { CONTACT, NAV_LINKS } from '../data/navigation'
import { scrollToTarget } from '../animations/scrollTimeline'
import { Wordmark } from './Wordmark'
import { PHOTO_META } from '../data/photoMeta'

const SOCIAL_ICONS: Record<string, ReactNode> = {
  Instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.6" />
      <circle cx="16.9" cy="7.1" r="0.6" fill="currentColor" />
    </>
  ),
  TikTok: <path d="M14 4v10.2a3.3 3.3 0 1 1-3.3-3.3M14 4c.4 2.4 2 4 4.4 4.2" />,
  Pinterest: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M11.2 9.6c.5-1.3 2.9-1.6 3.6-.2.8 1.6-.4 4.2-2.2 4.2-1 0-1.3-.8-1.1-1.6M11.6 12 9.8 20" />
    </>
  ),
}

const go = (href: string) => (e: MouseEvent) => {
  e.preventDefault()
  scrollToTarget(href)
}

const GIANT = ['F', 'o', 'l', 'd', 'o', 'r', 'a']

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer__cta">
        <div>
          <p className="footer__kicker" data-reveal>
            Fresh from the oven, every morning
          </p>
          <h2 className="footer__headline" data-reveal>
            Good things take <em>layers.</em>
          </h2>
        </div>
        <div className="footer__actions" data-reveal data-reveal-delay={0.1}>
          <a className="btn footer__btn footer__btn--solid" href="#visit" onClick={go('#visit')}>
            Plan your visit <span aria-hidden="true">→</span>
          </a>
          <a className="btn footer__btn" href="#bakes" onClick={go('#bakes')}>
            See the bakes
          </a>
        </div>
      </div>

      <div className="footer__grid">
        <div className="footer__brand">
          <Wordmark className="wordmark--large" />
          <p>Artisan croissants and laminated pastries, folded by hand over three days and baked at dawn.</p>
          <ul className="footer__socials" aria-label="Social media">
            {CONTACT.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} aria-label={s.label}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {SOCIAL_ICONS[s.label]}
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav className="footer__col" aria-label="Footer">
          <h3>Explore</h3>
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a className="footer__link" href={l.href} onClick={go(l.href)}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="footer__col">
          <h3>Visit</h3>
          <address>
            {CONTACT.address.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </address>
          <dl className="footer__hours">
            {CONTACT.hours.map((h) => (
              <div key={h.days}>
                <dt>{h.days}</dt>
                <dd>{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="footer__col">
          <h3>Say hello</h3>
          <ul>
            <li>
              <a className="footer__link" href={`tel:${CONTACT.phone.replace(/[^+\d]/g, '')}`}>
                {CONTACT.phone}
              </a>
            </li>
            <li>
              <a className="footer__link" href={`mailto:${CONTACT.email}`}>
                {CONTACT.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <p className="footer__giant" aria-hidden="true" data-rise>
        {GIANT.map((c, i) => (
          <span key={i} className={`footer__char${i >= 4 ? ' footer__char--em' : ''}`}>
            <span data-rise-char>{c}</span>
          </span>
        ))}
      </p>

      <div className="footer__bottom">
        <span>© {new Date().getFullYear()} Foldora 3D. All rights reserved.</span>
        <details className="photo-credits">
          <summary>Image credits</summary>
          <div className="photo-credits__body">
            <p>
              The scroll story and Our Story images are AI-generated for Foldora. The other photographs are real photos from
              Wikimedia Commons, used under their free licences, resized and re-encoded.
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
          </div>
        </details>
        <a className="footer__top" href="#top" onClick={go('#top')}>
          Back to the first fold
          <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  )
}
