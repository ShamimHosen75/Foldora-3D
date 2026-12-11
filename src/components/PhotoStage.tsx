import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { BEATS, type Beat } from '../animations/beats'
import { story, subscribe } from '../animations/scrollTimeline'
import { Photo } from './Photo'

/**
 * The pinned story, told with real photographs. Each chapter is a "plate" of
 * layered photos (CSS-masked frames plus one hand-masked croissant cutout).
 * A single paused GSAP timeline, laid out on the BEATS windows, is scrubbed by
 * the story's smoothed scroll progress, so scrolling back replays it exactly.
 */
export function PhotoStage({ onReady }: { onReady?: () => void }) {
  const root = useRef<HTMLDivElement>(null)

  // Let the loader go once the hero photos are decoded.
  useEffect(() => {
    const el = root.current
    if (!el) return
    const imgs = Array.from(el.querySelectorAll<HTMLImageElement>('[data-hero] img'))
    let done = false
    const finish = () => {
      if (done) return
      done = true
      onReady?.()
    }
    Promise.all(imgs.map((i) => i.decode().catch(() => undefined))).then(finish)
    const t = window.setTimeout(finish, 3500)
    return () => window.clearTimeout(t)
  }, [onReady])

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el)
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
      const at = (b: Beat) => BEATS[b][0]
      const len = (b: Beat) => BEATS[b][1] - BEATS[b][0]
      /** Tween `targets` across a beat window. */
      const beat = (targets: gsap.TweenTarget, b: Beat, vars: gsap.TweenVars) => tl.to(targets, { ...vars, duration: len(b) }, at(b))
      const drift = (targets: gsap.TweenTarget, b: Beat, from: number, to: number) =>
        tl.fromTo(targets, { yPercent: from }, { yPercent: to, ease: 'none', duration: len(b), immediateRender: false }, at(b))
      const hide = { autoAlpha: 0 }
      const wipeHidden = 'inset(100% 0% 0% 0%)'
      const wipeShown = 'inset(0% 0% 0% 0%)'

      // Initial states: everything after the hero waits off-stage.
      gsap.set(q('.plate:not(.plate--hero) .layer'), hide)
      gsap.set(q('[data-wipe]'), { clipPath: wipeHidden })
      gsap.set(q('.stage__night, .stage__glow'), hide)

      // 01 — arrival: the hero arch drifts up while the croissant floats free.
      drift(q('.hero-arch'), 'heroDrift', 0, -10)
      drift(q('.hero-cutout'), 'heroDrift', 0, -28)
      beat(q('.hero-arch'), 'heroExit', { autoAlpha: 0, scale: 0.94, ease: 'power2.in' })
      beat(q('.hero-cutout'), 'heroExit', { autoAlpha: 0, x: '-18vw', rotate: -24, ease: 'power2.in' })
      beat(q('.hero-badge'), 'heroExit', { autoAlpha: 0, y: -40, ease: 'power2.in' })

      // 02 — ingredients: eggs, butter, flour arrive one after another.
      const ingredients: [string, Beat, number][] = [
        ['.ing-eggs', 'eggsIn', -8],
        ['.ing-butter', 'butterIn', 7],
        ['.ing-flour', 'flourIn', -4],
      ]
      for (const [sel, b, rot] of ingredients) {
        tl.fromTo(
          q(sel),
          { autoAlpha: 0, y: 140, rotate: rot * 2.2, scale: 0.9 },
          { autoAlpha: 1, y: 0, rotate: rot, scale: 1, duration: len(b), immediateRender: false },
          at(b),
        )
        tl.to(q(`${sel} [data-wipe]`), { clipPath: wipeShown, duration: len(b), ease: 'power2.inOut' }, at(b))
      }
      drift(q('.ing-eggs'), 'ingredientsDrift', 12, -14)
      drift(q('.ing-butter'), 'ingredientsDrift', 22, -24)
      drift(q('.ing-flour'), 'ingredientsDrift', 6, -8)
      beat(q('.plate--ingredients .layer'), 'ingredientsOut', { autoAlpha: 0, y: -90, stagger: 0.006, ease: 'power2.in' })

      // 03 — dough: a tall panel wipes up, the photo inside counter-zooms.
      beat(q('.dough-panel'), 'doughIn', { autoAlpha: 1 })
      beat(q('.dough-panel [data-wipe]'), 'doughIn', { clipPath: wipeShown, ease: 'power2.inOut' })
      tl.fromTo(q('.dough-panel img'), { scale: 1.3 }, { scale: 1.05, ease: 'none', duration: len('doughDrift'), immediateRender: false }, at('doughDrift'))
      tl.fromTo(q('.dough-note'), { autoAlpha: 0, x: 60 }, { autoAlpha: 1, x: 0, duration: len('doughIn'), immediateRender: false }, at('doughIn') + 0.02)
      drift(q('.dough-panel'), 'doughDrift', 6, -6)
      drift(q('.dough-note'), 'doughDrift', 30, -30)
      beat(q('.plate--dough .layer'), 'doughOut', { autoAlpha: 0, y: -80, ease: 'power2.in' })

      // 04 — folding: roll, fold, then a lens on the layers.
      beat(q('.fold-roll'), 'rollIn', { autoAlpha: 1 })
      beat(q('.fold-roll [data-wipe]'), 'rollIn', { clipPath: wipeShown, ease: 'power2.inOut' })
      tl.fromTo(q('.fold-roll img'), { scale: 1.25, xPercent: 4 }, { scale: 1.02, xPercent: -4, ease: 'none', duration: len('foldingDrift'), immediateRender: false }, at('foldingDrift'))
      tl.fromTo(q('.fold-folded'), { autoAlpha: 0, x: -120, rotate: -14 }, { autoAlpha: 1, x: 0, rotate: -5, duration: len('foldIn'), immediateRender: false }, at('foldIn'))
      tl.fromTo(q('.fold-layers'), { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: len('layersIn'), ease: 'back.out(1.4)', immediateRender: false }, at('layersIn'))
      tl.fromTo(q('.fold-layers img'), { scale: 1.6 }, { scale: 1.1, ease: 'none', duration: len('layersIn') + 0.05, immediateRender: false }, at('layersIn'))
      drift(q('.fold-roll'), 'foldingDrift', 5, -5)
      drift(q('.fold-folded'), 'foldingDrift', 26, -22)
      drift(q('.fold-layers'), 'foldingDrift', 40, -40)
      beat(q('.plate--folding .layer'), 'foldingOut', { autoAlpha: 0, y: -80, ease: 'power2.in' })

      // 05 — shape & proof.
      beat(q('.shape-main'), 'shapeIn', { autoAlpha: 1 })
      beat(q('.shape-main [data-wipe]'), 'shapeIn', { clipPath: wipeShown, ease: 'power2.inOut' })
      tl.fromTo(q('.shape-main img'), { scale: 1.25 }, { scale: 1.04, ease: 'none', duration: len('shapeDrift'), immediateRender: false }, at('shapeDrift'))
      tl.fromTo(q('.shape-proof'), { autoAlpha: 0, scale: 0.6, rotate: 12 }, { autoAlpha: 1, scale: 1, rotate: 4, duration: len('proofIn'), ease: 'back.out(1.3)', immediateRender: false }, at('proofIn'))
      drift(q('.shape-main'), 'shapeDrift', 6, -6)
      drift(q('.shape-proof'), 'shapeDrift', 30, -30)
      beat(q('.plate--shape .layer'), 'shapeOut', { autoAlpha: 0, scale: 0.96, ease: 'power2.in' })

      // 06 — the bake: the room goes dark, the oven fills the frame and glows.
      beat(q('.stage__night'), 'darken', { autoAlpha: 1, ease: 'power1.inOut' })
      tl.fromTo(q('.oven-bg'), { autoAlpha: 0, scale: 1.18 }, { autoAlpha: 1, scale: 1.04, duration: len('ovenIn') + len('bake'), ease: 'power2.out', immediateRender: false }, at('ovenIn'))
      tl.fromTo(q('.stage__glow'), { autoAlpha: 0 }, { autoAlpha: 1, duration: len('bake') * 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1, immediateRender: false }, at('bake'))
      tl.fromTo(q('.oven-baker'), { autoAlpha: 0, y: 160, rotate: 6 }, { autoAlpha: 1, y: 0, rotate: 2, duration: len('bakerIn'), immediateRender: false }, at('bakerIn'))
      drift(q('.oven-baker'), 'bake', 20, -20)
      beat(q('.plate--oven .layer'), 'ovenOut', { autoAlpha: 0, ease: 'power2.in' })
      beat(q('.stage__night'), 'lighten', { autoAlpha: 0, ease: 'power1.inOut' })

      // 07 — reveal: the jam plate rises and the croissant lands in front of it.
      beat(q('.reveal-arch'), 'revealIn', { autoAlpha: 1 })
      beat(q('.reveal-arch [data-wipe]'), 'revealIn', { clipPath: wipeShown, ease: 'power2.inOut' })
      tl.fromTo(q('.reveal-arch img'), { scale: 1.3 }, { scale: 1.02, ease: 'none', duration: len('revealDrift'), immediateRender: false }, at('revealDrift'))
      tl.fromTo(
        q('.reveal-cutout'),
        { autoAlpha: 0, y: -260, rotate: -30, scale: 0.8 },
        { autoAlpha: 1, y: 0, rotate: -8, scale: 1, duration: len('jamIn'), ease: 'bounce.out', immediateRender: false },
        at('jamIn'),
      )
      drift(q('.reveal-arch'), 'revealDrift', 8, -4)
      drift(q('.reveal-cutout'), 'revealDrift', 20, -10)

      // Pin the timeline's length to exactly 1 so progress maps 1:1.
      tl.set({}, {}, 1)
      tl.progress(story.progress)
      const unsub = subscribe((p) => tl.progress(p))

      // Gentle pointer parallax (desktop pointers only). It moves the first
      // child of each depth layer, so it never fights the scroll timeline,
      // which owns the layer's own transform.
      const fine = window.matchMedia('(pointer: fine)').matches && !story.reducedMotion
      const depths = q('[data-depth]').map((d) => {
        const child = (d as HTMLElement).firstElementChild ?? d
        return {
          k: parseFloat((d as HTMLElement).dataset.depth || '0'),
          x: gsap.quickTo(child, 'x', { duration: 1.2, ease: 'power3.out' }),
          y: gsap.quickTo(child, 'y', { duration: 1.2, ease: 'power3.out' }),
        }
      })
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5
        const ny = e.clientY / window.innerHeight - 0.5
        for (const d of depths) {
          d.x(nx * d.k * -40)
          d.y(ny * d.k * -30)
        }
      }
      if (fine) window.addEventListener('pointermove', onMove)
      return () => {
        unsub()
        window.removeEventListener('pointermove', onMove)
      }
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <div className="stage" ref={root} aria-hidden="true">
      <div className="stage__night" />

      {/* 01 — arrival */}
      <div className="plate plate--hero" data-hero>
        <div className="layer hero-arch" data-depth="0.4">
          <figure className="frame frame--arch">
            <Photo slug="hero-pile" priority sizes="(max-width: 820px) 80vw, 42vw" decorative />
          </figure>
        </div>
        <div className="layer hero-badge" data-depth="0.7">
          <span className="badge">
            <svg viewBox="0 0 120 120">
              <defs>
                <path id="badge-ring" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
              </defs>
              <text>
                <textPath href="#badge-ring">Folded by hand · Baked at dawn · </textPath>
              </text>
            </svg>
            <em>27</em>
          </span>
        </div>
        <div className="layer hero-cutout" data-depth="1">
          <div className="cutout">
            <Photo slug="croissant-cutout" priority sizes="(max-width: 820px) 70vw, 34vw" decorative />
          </div>
        </div>
      </div>

      {/* 02 — ingredients */}
      <div className="plate plate--ingredients">
        <figure className="layer ing-eggs frame-wrap" data-depth="0.6">
          <span className="frame-shadow">
            <span className="frame frame--circle" data-wipe>
              <Photo slug="eggs" sizes="(max-width: 820px) 40vw, 20vw" decorative />
            </span>
          </span>
          <figcaption>Free-range eggs</figcaption>
        </figure>
        <figure className="layer ing-butter frame-wrap" data-depth="0.9">
          <span className="frame-shadow">
            <span className="frame frame--soft" data-wipe>
              <Photo slug="butter" sizes="(max-width: 820px) 45vw, 24vw" decorative />
            </span>
          </span>
          <figcaption>Cultured butter</figcaption>
        </figure>
        <figure className="layer ing-flour frame-wrap" data-depth="0.4">
          <span className="frame-shadow">
            <span className="frame frame--arch" data-wipe>
              <Photo slug="flour" sizes="(max-width: 820px) 45vw, 22vw" decorative />
            </span>
          </span>
          <figcaption>Stone-milled flour</figcaption>
        </figure>
      </div>

      {/* 03 — dough */}
      <div className="plate plate--dough">
        <div className="layer dough-panel" data-depth="0.3">
          <span className="frame-shadow">
            <span className="frame frame--panel" data-wipe>
              <Photo slug="kneading" sizes="(max-width: 820px) 90vw, 44vw" decorative />
            </span>
          </span>
        </div>
        <div className="layer dough-note" data-depth="0.8">
          <span className="note">
            <strong>12h</strong> cold rest
          </span>
        </div>
      </div>

      {/* 04 — folding */}
      <div className="plate plate--folding">
        <div className="layer fold-roll" data-depth="0.3">
          <span className="frame-shadow">
            <span className="frame frame--panel" data-wipe>
              <Photo slug="rolling" sizes="(max-width: 820px) 90vw, 44vw" decorative />
            </span>
          </span>
        </div>
        <div className="layer fold-folded" data-depth="0.7">
          <span className="frame frame--soft">
            <Photo slug="folded-dough" sizes="(max-width: 820px) 45vw, 22vw" decorative />
          </span>
        </div>
        <div className="layer fold-layers" data-depth="1">
          <span className="frame frame--circle frame--lens">
            <Photo slug="layers" sizes="(max-width: 820px) 40vw, 18vw" decorative />
          </span>
        </div>
      </div>

      {/* 05 — shape & proof */}
      <div className="plate plate--shape">
        <div className="layer shape-main" data-depth="0.3">
          <span className="frame-shadow">
            <span className="frame frame--arch" data-wipe>
              <Photo slug="croissant-trio" sizes="(max-width: 820px) 80vw, 38vw" decorative />
            </span>
          </span>
        </div>
        <div className="layer shape-proof" data-depth="0.8">
          <span className="frame frame--circle">
            <Photo slug="kouign-amann" sizes="(max-width: 820px) 40vw, 18vw" decorative />
          </span>
        </div>
      </div>

      {/* 06 — oven */}
      <div className="plate plate--oven">
        <div className="layer oven-bg">
          <Photo slug="baker-oven" sizes="100vw" decorative />
        </div>
        <div className="stage__glow" />
        <div className="layer oven-baker" data-depth="0.7">
          <span className="frame frame--soft">
            <Photo slug="pain-au-chocolat" sizes="(max-width: 820px) 50vw, 24vw" decorative />
          </span>
        </div>
      </div>

      {/* 07 — reveal */}
      <div className="plate plate--reveal">
        <div className="layer reveal-arch" data-depth="0.3">
          <span className="frame-shadow">
            <span className="frame frame--arch" data-wipe>
              <Photo slug="jam" sizes="(max-width: 820px) 80vw, 36vw" decorative />
            </span>
          </span>
        </div>
        <div className="layer reveal-cutout" data-depth="1">
          <div className="cutout">
            <Photo slug="croissant-cutout" sizes="(max-width: 820px) 70vw, 32vw" decorative />
          </div>
        </div>
      </div>
    </div>
  )
}
