import { Photo } from './Photo'
import { CONTACT } from '../data/navigation'

export function VisitSection() {
  return (
    <section id="visit" className="section visit" aria-labelledby="visit-title">
      <div className="visit__head">
        <p className="eyebrow" data-reveal>
          <span className="eyebrow__num">D</span> Visit Foldora
        </p>
        <h2 id="visit-title" className="display display--section" data-reveal>
          Come early. <em>Leave flaky.</em>
        </h2>
        <p className="lede" data-reveal>
          The first tray comes out as the doors open. Most days the croissants are gone by noon, so set an alarm.
        </p>
      </div>
      <figure className="visit__photo" data-reveal>
        <Photo slug="storefront" sizes="100vw" parallax={0.14} />
      </figure>
      <div className="visit__grid">
        <address className="visit__card" data-reveal>
          <h3>Find us</h3>
          {CONTACT.address.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </address>
        <div className="visit__card" data-reveal data-reveal-delay={0.06}>
          <h3>Opening hours</h3>
          <dl>
            {CONTACT.hours.map((h) => (
              <div key={h.days}>
                <dt>{h.days}</dt>
                <dd>{h.time}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="visit__card" data-reveal data-reveal-delay={0.12}>
          <h3>Say hello</h3>
          <a href="#" onClick={(e) => e.preventDefault()}>
            {CONTACT.phone}
          </a>
          <a href="#" onClick={(e) => e.preventDefault()}>
            {CONTACT.email}
          </a>
          <ul className="socials">
            {CONTACT.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href}>{s.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
