import { scrollToProgress } from '../animations/scrollTimeline'
import type { PhotoSlug } from '../data/photos'
import { Photo } from './Photo'

const STEPS: { t: string; d: string; photo: PhotoSlug; p: number }[] = [
  { t: 'Ingredients', d: 'Butter, eggs, flour, salt. Few things, chosen carefully.', photo: 'flour', p: 0.2 },
  { t: 'Mixing', d: 'A short, gentle mix and a long, cold overnight rest.', photo: 'kneading', p: 0.36 },
  { t: 'Folding', d: 'Butter locked in and folded three times into 27 sheets.', photo: 'folded-dough', p: 0.55 },
  { t: 'Shaping', d: 'Cut into long triangles and rolled by hand.', photo: 'croissant-trio', p: 0.66 },
  { t: 'Baking', d: 'High heat, then patience, until deep amber.', photo: 'baker-oven', p: 0.78 },
  { t: 'Serving', d: 'Still warm, with jam made from fruit picked this week.', photo: 'jam', p: 0.95 },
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
                <Photo slug={s.photo} sizes="(max-width: 820px) 100vw, (max-width: 1100px) 50vw, 33vw" decorative parallax={0.08} />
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
