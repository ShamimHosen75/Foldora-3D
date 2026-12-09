import { SCENES } from '../data/scenes'
import { scrollToTarget } from '../animations/scrollTimeline'
import { TitleLines } from './Title'

/** Scene 01 copy: the hero composition laid over the live 3D stage. */
export function Hero({ active }: { active: boolean }) {
  const s = SCENES[0]
  return (
    <div className={`scene-copy scene-copy--hero ${active ? 'is-active' : ''}`} aria-hidden={!active}>
      <p className="eyebrow">Slow dough · Folded by hand · Baked at dawn</p>
      <h1 className="display display--hero">
        <TitleLines lines={s.title} />
      </h1>
      <div className="hero__aside">
        <p className="lede">{s.body}</p>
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
        <p className="aside-note">
          <em>Made with patience. Folded with love.</em>
        </p>
      </div>
    </div>
  )
}
