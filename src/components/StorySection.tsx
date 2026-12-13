import type { ReactNode } from 'react'

const PILLARS = [
  { t: 'Quality ingredients', d: 'Cultured butter at 82% fat, free-range eggs and flour stone-milled from a single heritage wheat.', icon: 'wheat' },
  { t: 'Patience', d: 'Three days from first mix to first bite. Nothing about a good croissant can be hurried.', icon: 'clock' },
  { t: 'Traditional folding', d: 'Three letter folds by hand, rested in the cold between each, for twenty-seven perfect sheets.', icon: 'fold' },
  { t: 'Artisan craft', d: 'Every pastry is cut, rolled and shaped by a person, never a machine. You can tell.', icon: 'hand' },
  { t: 'Baked fresh', d: 'Ovens on before sunrise. What leaves the counter today was dough yesterday.', icon: 'sun' },
] as const

const FACTS = [
  { value: 3, unit: 'days', label: 'from first mix to first bite' },
  { value: 27, unit: 'layers', label: 'folded by hand into every dough' },
  { value: 82, unit: '%', label: 'butterfat in our cultured butter' },
]

type IconName = (typeof PILLARS)[number]['icon']

/** Simple line icons drawn on a 32px grid, stroked in the current colour. */
function PillarIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, ReactNode> = {
    wheat: (
      <>
        <path d="M16 29V9" />
        <path d="M16 13c-3-1-5-3.5-5-7 3 .5 5 3 5 7Zm0 0c3-1 5-3.5 5-7-3 .5-5 3-5 7Z" />
        <path d="M16 19c-3-1-5-3.5-5-7 3 .5 5 3 5 7Zm0 0c3-1 5-3.5 5-7-3 .5-5 3-5 7Z" />
        <path d="M16 25c-3-1-5-3.5-5-7 3 .5 5 3 5 7Zm0 0c3-1 5-3.5 5-7-3 .5-5 3-5 7Z" />
      </>
    ),
    clock: (
      <>
        <circle cx="16" cy="17" r="11" />
        <path d="M16 11v6l4 3" />
        <path d="M13 3h6" />
      </>
    ),
    fold: (
      <>
        <path d="M5 9h22v5H5z" />
        <path d="M5 14l4 4h18" />
        <path d="M27 18l-4 4H5" />
        <path d="M5 22v3h22" />
      </>
    ),
    hand: (
      <>
        <path d="M10 17V8.5a2 2 0 0 1 4 0V15" />
        <path d="M14 14V6.5a2 2 0 0 1 4 0V15" />
        <path d="M18 14V8.5a2 2 0 0 1 4 0V18c0 6-3.5 10-8.5 10-3.4 0-5.5-1.8-7.4-5L4.4 18.6a2 2 0 0 1 3.2-2.3L10 19" />
      </>
    ),
    sun: (
      <>
        <path d="M5 23h22" />
        <path d="M9 23a7 7 0 0 1 14 0" />
        <path d="M16 8v3M7.5 11.5l2 2M24.5 11.5l-2 2M3 18h2.5M26.5 18H29" />
        <path d="M9 27h14" />
      </>
    ),
  }
  return (
    <svg className="value__icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

/** Generated studio photographs for this section (see CREDITS.md). */
const ABOUT_IMAGES = {
  folding: { w: 605, h: 756 },
  layers: { w: 756, h: 756 },
}

function AboutImage({ name }: { name: keyof typeof ABOUT_IMAGES }) {
  const { w, h } = ABOUT_IMAGES[name]
  return (
    <img
      src={`/assets/about/${name}.webp`}
      width={w}
      height={h}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      data-parallax={0.08}
    />
  )
}

export function StorySection() {
  return (
    <section id="our-story" className="section about" aria-labelledby="story-title">
      <div className="about__grid">
        <div className="about__media" aria-hidden="true">
          <figure className="about__arch" data-unveil>
            <AboutImage name="folding" />
          </figure>
          <figure className="about__lens" data-unveil data-unveil-delay={0.25}>
            <AboutImage name="layers" />
          </figure>
          <svg className="about__badge" viewBox="0 0 120 120">
            <defs>
              <path id="badge-circle" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" />
            </defs>
            <text>
              <textPath href="#badge-circle">Folded by hand · Baked at dawn · </textPath>
            </text>
            <g className="about__badge-mark" transform="translate(46 46) scale(0.875)" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M16 29V9" />
              <path d="M16 13c-3-1-5-3.5-5-7 3 .5 5 3 5 7Zm0 0c3-1 5-3.5 5-7-3 .5-5 3-5 7Z" />
              <path d="M16 19c-3-1-5-3.5-5-7 3 .5 5 3 5 7Zm0 0c3-1 5-3.5 5-7-3 .5-5 3-5 7Z" />
              <path d="M16 25c-3-1-5-3.5-5-7 3 .5 5 3 5 7Zm0 0c3-1 5-3.5 5-7-3 .5-5 3-5 7Z" />
            </g>
          </svg>
        </div>

        <div className="about__copy">
          <p className="eyebrow" data-reveal>
            <span className="eyebrow__num">B</span> Our story
          </p>
          <h2 id="story-title" className="display display--section about__title" data-reveal>
            It&rsquo;s not just about baking. <em>It&rsquo;s about the details.</em>
          </h2>
          <p className="about__lead" data-reveal>
            Foldora began with a single question: <em>what if we never cut a corner?</em> Not on butter, not on time, not on
            the hundred small gestures that separate a good pastry from an unforgettable one.
          </p>
          <p className="about__text" data-reveal>
            The name comes from the fold, the quiet, repetitive act at the heart of every laminated dough. Fold, rest, roll,
            repeat. It is patient work, and we have built a bakery around honouring it.
          </p>
          <dl className="about__facts">
            {FACTS.map((f, i) => (
              <div key={f.unit} data-reveal data-reveal-delay={0.1 + i * 0.08}>
                <dt>
                  <span data-count={f.value}>{f.value}</span>
                  <small>{f.unit}</small>
                </dt>
                <dd>{f.label}</dd>
              </div>
            ))}
          </dl>
          <blockquote className="about__quote" data-reveal>
            <p>&ldquo;You can&rsquo;t rush a layer. You can only give it time.&rdquo;</p>
            <cite>The Foldora kitchen</cite>
          </blockquote>
        </div>
      </div>

      <div className="values">
        <header className="values__head">
          <h3 className="values__title" data-reveal>
            Five things <em>we never fold on.</em>
          </h3>
          <p className="values__lede" data-reveal>
            The promises behind every tray, from the flour we choose to the hour we light the ovens.
          </p>
        </header>
        <ol className="values__list">
          {PILLARS.map((p, i) => (
            <li key={p.t} className="value" data-reveal data-reveal-delay={i * 0.07}>
              <div className="value__top">
                <PillarIcon name={p.icon} />
                <span className="value__num">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <h4 className="value__name">{p.t}</h4>
              <p className="value__desc">{p.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
