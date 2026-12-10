import { useEffect, useRef } from 'react'
import { SCENES } from '../data/scenes'
import { scrollToScene, subscribe } from '../animations/scrollTimeline'
import { useScene } from './useScene'

/**
 * Big section number (bottom-left), scroll cue (bottom-centre) and the
 * right-edge vertical rail with numbered, clickable scene markers.
 */
export function SectionProgress() {
  const { index, started } = useScene()
  const fill = useRef<HTMLSpanElement>(null)

  useEffect(
    () =>
      subscribe((p) => {
        if (fill.current) fill.current.style.transform = `scaleY(${p})`
      }),
    [],
  )

  return (
    <>
      <div className="section-number" aria-live="polite">
        <span className="visually-hidden">Scene {index + 1} of {SCENES.length}: </span>
        {SCENES.map((s, i) => (
          <span key={s.id} className={`section-number__digit ${i === index ? 'is-active' : ''} ${i < index ? 'is-past' : ''}`} aria-hidden="true">
            {s.number}
          </span>
        ))}
      </div>

      <div className={`scroll-cue ${started ? 'is-hidden' : ''}`} aria-hidden="true">
        <span className="scroll-cue__line" />
        <span>Scroll to fold</span>
      </div>

      <div className="story-count" aria-hidden="true">
        <span>{SCENES[index].number}</span> / {String(SCENES.length).padStart(2, '0')}
        <em>{SCENES[index].label}</em>
      </div>

      <nav className="rail" aria-label="Story chapters">
        <span className="rail__track" aria-hidden="true">
          <span className="rail__fill" ref={fill} />
        </span>
        <ol>
          {SCENES.map((s, i) => (
            <li key={s.id}>
              <button
                className={`rail__item ${i === index ? 'is-active' : ''}`}
                onClick={() => scrollToScene(i)}
                aria-label={`Go to chapter ${s.number}: ${s.label}`}
                aria-current={i === index ? 'step' : undefined}
              >
                <span className="rail__num">{s.number}</span>
                <span className="rail__dot" aria-hidden="true" />
                <span className="rail__label">{s.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
