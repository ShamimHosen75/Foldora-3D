import { scrollToProgress } from '../animations/scrollTimeline'

const STEPS = [
  { t: 'Ingredients', d: 'Butter, eggs, flour, salt. Few things, chosen carefully.', img: '/assets/process/ingredients.webp', p: 0.02 },
  { t: 'Mixing', d: 'A short, gentle mix and a long, cold overnight rest.', img: '/assets/process/mixing.webp', p: 0.36 },
  { t: 'Folding', d: 'Butter locked in and folded three times into 27 sheets.', img: '/assets/process/folding.webp', p: 0.6 },
  { t: 'Shaping', d: 'Cut into long triangles and rolled by hand.', img: '/assets/process/shaping.webp', p: 0.69 },
  { t: 'Baking', d: 'High heat, then patience, until deep amber.', img: '/assets/process/baking.webp', p: 0.8 },
  { t: 'Serving', d: 'Still warm, with jam made from fruit picked this week.', img: '/assets/process/serving.webp', p: 1 },
]

export function CraftSection() {
  return (
    <section id="process" className="section craft" aria-labelledby="craft-title">
      <header className="section-head section-head--split">
        <div>
          <p className="eyebrow" data-reveal>
            <span className="eyebrow__num">C</span> The craft
          </p>
          <h2 id="craft-title" className="display display--section" data-reveal>
            Six steps. <em>Three days.</em>
          </h2>
        </div>
        <p className="lede" data-reveal>
          Every stage you scrolled through above happens by hand in our kitchen. Select a step to replay it in the story.
        </p>
      </header>
      <ol className="craft__steps">
        {STEPS.map((s, i) => (
          <li key={s.t} data-reveal data-reveal-delay={(i % 3) * 0.08}>
            <button className="craft-step" onClick={() => scrollToProgress(s.p)} aria-label={`Replay ${s.t} in the story`}>
              <span className="craft-step__media">
                <img src={s.img} alt="" loading="lazy" decoding="async" width={800} height={600} />
              </span>
              <span className="craft-step__num">{String(i + 1).padStart(2, '0')}</span>
              <span className="craft-step__title">{s.t}</span>
              <span className="craft-step__desc">{s.d}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}
