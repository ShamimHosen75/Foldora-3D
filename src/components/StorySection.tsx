import { Photo } from './Photo'

const PILLARS = [
  { n: '01', t: 'Quality ingredients', d: 'Cultured butter at 82% fat, free-range eggs and flour stone-milled from a single heritage wheat.' },
  { n: '02', t: 'Patience', d: 'Three days from first mix to first bite. Nothing about a good croissant can be hurried.' },
  { n: '03', t: 'Traditional folding', d: 'Three letter folds by hand, rested in the cold between each, for twenty-seven perfect sheets.' },
  { n: '04', t: 'Artisan craft', d: 'Every pastry is cut, rolled and shaped by a person, never a machine. You can tell.' },
  { n: '05', t: 'Baked fresh', d: 'Ovens on before sunrise. What leaves the counter today was dough yesterday.' },
]

export function StorySection() {
  return (
    <section id="our-story" className="section story" aria-labelledby="story-title">
      <div className="story__intro">
        <p className="eyebrow" data-reveal>
          <span className="eyebrow__num">B</span> Our story
        </p>
        <h2 id="story-title" className="display display--section" data-reveal>
          It&rsquo;s not just about baking. <em>It&rsquo;s about the details.</em>
        </h2>
        <div className="story__media" aria-hidden="true">
          <span className="frame frame--arch story__arch" data-reveal>
            <Photo slug="interior" sizes="(max-width: 820px) 80vw, 34vw" decorative parallax={0.12} />
          </span>
          <span className="frame frame--circle story__lens" data-reveal data-reveal-delay={0.15}>
            <Photo slug="layers" sizes="(max-width: 820px) 40vw, 16vw" decorative parallax={0.18} />
          </span>
        </div>
      </div>
      <div className="story__body">
        <p className="story__lead" data-reveal>
          Foldora began with a single question: <em>what if we never cut a corner?</em> Not on butter, not on time, not on the
          hundred small gestures that separate a good pastry from an unforgettable one.
        </p>
        <p data-reveal>
          The name comes from the fold, the quiet, repetitive act at the heart of every laminated dough. Fold, rest, roll, repeat.
          It is patient work, and we have built a bakery around honouring it.
        </p>
        <blockquote className="story__quote" data-reveal>
          &ldquo;You can&rsquo;t rush a layer. You can only give it time.&rdquo;
          <cite>The Foldora kitchen</cite>
        </blockquote>
      </div>
      <ol className="pillars">
        {PILLARS.map((p, i) => (
          <li key={p.n} data-reveal data-reveal-delay={i * 0.06}>
            <span className="pillars__num">{p.n}</span>
            <h3>{p.t}</h3>
            <p>{p.d}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
