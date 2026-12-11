import { PRODUCTS } from '../data/products'
import { Photo } from './Photo'

export function ProductShowcase() {
  return (
    <section id="bakes" className="section bakes" aria-labelledby="bakes-title">
      <header className="section-head">
        <p className="eyebrow" data-reveal>
          <span className="eyebrow__num">A</span> Our signature bakes
        </p>
        <h2 id="bakes-title" className="display display--section" data-reveal>
          Six pastries. <em>One</em> obsession.
        </h2>
        <p className="lede section-head__lede" data-reveal>
          Baked in small batches every morning and gone by early afternoon. The counter changes with the season; these never leave it.
        </p>
      </header>
      <ul className="bakes__grid">
        {PRODUCTS.map((p, i) => (
          <li key={p.id} className="bake-card" data-reveal data-reveal-delay={(i % 3) * 0.08}>
            <figure className="bake-card__media">
              <Photo slug={p.photo} sizes="(max-width: 820px) 100vw, (max-width: 1100px) 50vw, 33vw" parallax={0.08} />
              <span className="bake-card__index" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
            </figure>
            <div className="bake-card__body">
              <h3 className="bake-card__name">
                {p.name} <em>{p.italic}</em>
              </h3>
              <p>{p.description}</p>
              <ul className="bake-card__notes" aria-label="Notes">
                {p.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
