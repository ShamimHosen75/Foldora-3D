import { SCENES } from '../data/scenes'
import { scrollToTarget } from '../animations/scrollTimeline'
import { Hero } from './Hero'
import { TitleLines } from './Title'
import { useScene } from './useScene'
import { SectionProgress } from './SectionProgress'

const FINAL_NOTES = [
  { t: 'Proof', k: '72h', v: 'Slow, cold ferment' },
  { t: 'Fold', k: '27', v: 'Sheets of butter' },
  { t: 'Bake', k: '200°', v: 'Golden at dawn' },
]

const SQUIGGLE = 'M2 12 C 14 2, 22 2, 30 10 S 46 18, 56 8 S 74 0, 84 10 S 102 18, 112 8 S 128 2, 136 10'

/** All copy that rides on top of the pinned photo story. */
export function StoryOverlay() {
  const { index } = useScene()
  return (
    <div className="story-overlay">
      <Hero active={index === 0} />
      {SCENES.slice(1).map((s, k) => {
        const i = k + 1
        const active = index === i
        const final = s.id === 'reveal'
        return (
          <div
            key={s.id}
            className={`scene-copy scene-copy--${s.align} ${active ? 'is-active' : ''} ${s.dark ? 'scene-copy--dark' : ''}`}
            aria-hidden={!active}
          >
            <p className="eyebrow">
              <span className="eyebrow__num">{s.number}</span> {s.label}
            </p>
            <h2 className={`display ${final ? 'display--final' : ''}`}>
              <TitleLines lines={s.title} />
            </h2>
            <p className="lede">{s.body}</p>
            {final && (
              <a
                className="btn btn--solid"
                href="#bakes"
                tabIndex={active ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault()
                  scrollToTarget('#bakes')
                }}
              >
                Explore Our Bakes <span aria-hidden="true">→</span>
              </a>
            )}
          </div>
        )
      })}
      <ul className={`final-notes ${index === SCENES.length - 1 ? 'is-active' : ''}`} aria-hidden={index !== SCENES.length - 1}>
        {FINAL_NOTES.map((n, i) => (
          <li key={n.k} style={{ ['--i' as string]: i }}>
            <em>{n.t}</em>
            <svg viewBox="0 0 140 20" preserveAspectRatio="none" aria-hidden="true">
              <path d={SQUIGGLE} />
            </svg>
            <strong>{n.k}</strong>
            <span>{n.v}</span>
          </li>
        ))}
      </ul>
      <SectionProgress />
    </div>
  )
}
