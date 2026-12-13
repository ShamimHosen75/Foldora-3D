import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { BEATS, type Beat } from '../animations/beats'
import { story, subscribe } from '../animations/scrollTimeline'
import { Photo } from './Photo'

/** Filter for the croissant before it bakes: pale, dull, doughy. */
const RAW = 'brightness(1.22) saturate(0.5) sepia(0.32) contrast(0.84)'
const BAKED = 'brightness(1) saturate(1) sepia(0) contrast(1)'

/**
 * The pinned story, told as one continuous shot. A single subject sits at the
 * centre of the frame (the anchor) and the world changes around it: the
 * croissant lifts away, ingredients fall in from above, the dough forms in a
 * puff of flour, a board rises under it, a rolling pin sweeps across, the oven
 * closes in and bakes it golden, then drops away while a plate rises to catch
 * it. One paused GSAP timeline, laid out on the BEATS windows, is scrubbed by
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
    const mm = gsap.matchMedia(el)
    mm.add({ wide: '(min-width: 821px)', narrow: '(max-width: 820px)' }, (ctx) => {
      const wide = Boolean(ctx.conditions?.wide)
      const q = gsap.utils.selector(el)
      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
      const at = (b: Beat) => BEATS[b][0]
      const len = (b: Beat) => BEATS[b][1] - BEATS[b][0]
      const ni = { immediateRender: false }

      // Where the subject sits for each chapter: opposite the copy on wide
      // screens, centred under the copy on narrow ones.
      const RIGHT = wide ? '15vw' : '0vw'
      const LEFT = wide ? '-14vw' : '0vw'
      // Vertical drop distance: from above the top of the viewport.
      const SKY = '-80vh'

      /** The subject materialises: it sharpens out of a soft, oversized blur. */
      const morphIn = (sel: string, b: Beat, from: gsap.TweenVars = {}) =>
        tl.fromTo(
          q(sel),
          { autoAlpha: 0, scale: 1.14, filter: 'blur(18px)', ...from },
          { autoAlpha: 1, scale: 1, y: 0, filter: 'blur(0px)', duration: len(b), ease: 'power2.out', ...ni },
          at(b),
        )
      /** …and dissolves the same way, so one stage seems to become the next. */
      const morphOut = (sel: string, b: Beat, to: gsap.TweenVars = {}) =>
        tl.to(q(sel), { autoAlpha: 0, scale: 0.9, filter: 'blur(14px)', duration: len(b), ease: 'power2.in', ...to }, at(b))
      /** An ingredient falls from the sky, lands with a squash and settles. */
      const drop = (sel: string, b: Beat, rot: number) => {
        const d = len(b)
        tl.fromTo(q(sel), { autoAlpha: 1, y: SKY, rotate: rot * 4, scaleX: 0.92, scaleY: 1.1 }, { y: 0, rotate: rot, scaleX: 0.92, scaleY: 1.1, duration: d * 0.62, ease: 'power3.in', ...ni }, at(b))
        tl.to(q(sel), { scaleX: 1.08, scaleY: 0.9, duration: d * 0.12, ease: 'power1.out' }, at(b) + d * 0.62)
        tl.to(q(sel), { scaleX: 1, scaleY: 1, duration: d * 0.26, ease: 'back.out(3)' }, at(b) + d * 0.74)
        // The shadow tightens and darkens as the ingredient approaches.
        tl.fromTo(q('.ground-shadow'), { scale: 0.35, autoAlpha: 0.15 }, { scale: 1, autoAlpha: 1, duration: d * 0.62, ease: 'power3.in', ...ni }, at(b))
      }
      /** The previous ingredient sinks into the mix as the next one falls. */
      const sink = (sel: string, b: Beat) =>
        tl.to(q(sel), { y: '9vh', scale: 0.55, autoAlpha: 0, filter: 'blur(6px)', duration: len(b), ease: 'power2.in' }, at(b))

      // Initial states.
      gsap.set(q('.subject:not(.s-hero)'), { autoAlpha: 0 })
      gsap.set(q('.board'), { yPercent: 105 })
      gsap.set(q('.oven, .stage__night, .stage__glow, .stage__warm, .puff, .steam'), { autoAlpha: 0 })
      gsap.set(q('.flour-stream'), { scaleY: 0, transformOrigin: '50% 0%' })
      gsap.set(q('.pin'), { autoAlpha: 0 })
      gsap.set(q('.s-roll .subject__img'), { clipPath: 'inset(100% 0% 0% 0%)' })
      gsap.set(q('.s-bake img'), { filter: RAW })
      gsap.set(q('.anchor'), { x: RIGHT })

      // 01 — arrival: the croissant drifts, then lifts up and out of frame.
      tl.fromTo(q('.s-hero'), { y: 0 }, { y: '-4vh', ease: 'none', duration: len('heroFloat'), ...ni }, at('heroFloat'))
      tl.to(q('.s-hero'), { y: '-95vh', rotate: -18, duration: len('heroExit'), ease: 'power3.in' }, at('heroExit'))
      tl.to(q('.hero-badge'), { autoAlpha: 0, scale: 0.6, rotate: 40, duration: len('heroExit') * 0.6, ease: 'power2.in' }, at('heroExit'))
      tl.to(q('.ground-shadow'), { scale: 0.3, autoAlpha: 0.1, duration: len('heroExit'), ease: 'power2.in' }, at('heroExit'))

      // 02 — ingredients fall in, each sinking into the mix as the next drops.
      tl.to(q('.anchor'), { x: LEFT, duration: len('glideRight'), ease: 'power2.inOut' }, at('glideRight'))
      drop('.s-eggs', 'eggsDrop', -6)
      sink('.s-eggs', 'eggsSink')
      drop('.s-butter', 'butterDrop', 5)
      sink('.s-butter', 'butterSink')
      // Flour pours as a falling column, and the sieve shot gathers beneath it.
      tl.to(q('.flour-stream'), { scaleY: 1, duration: len('flourPour') * 0.45, ease: 'power2.in' }, at('flourPour'))
      tl.set(q('.flour-stream'), { transformOrigin: '50% 100%' }, at('flourPour') + len('flourPour') * 0.6)
      tl.to(q('.flour-stream'), { scaleY: 0, duration: len('flourPour') * 0.4, ease: 'power2.in' }, at('flourPour') + len('flourPour') * 0.6)
      morphIn('.s-flour', 'flourPour', { y: '4vh', scale: 0.7 })
      tl.to(q('.ground-shadow'), { scale: 1, autoAlpha: 1, duration: len('flourPour') }, at('flourPour'))

      // 03 — dough: a puff of flour, and the ingredients become a dough.
      tl.fromTo(q('.puff'), { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: len('puff') * 0.45, ease: 'power2.out', ...ni }, at('puff'))
      tl.to(q('.puff'), { autoAlpha: 0, scale: 1.5, y: '-8vh', duration: len('puff') * 0.55, ease: 'power1.in' }, at('puff') + len('puff') * 0.45)
      morphOut('.s-flour', 'flourSettle')
      morphIn('.s-dough', 'doughForm')
      tl.to(q('.anchor'), { x: RIGHT, duration: len('glideLeft'), ease: 'power2.inOut' }, at('glideLeft'))
      // The dough lifts, a board slides up underneath, and the dough lands.
      tl.to(q('.s-dough'), { y: '-7vh', duration: len('doughLift'), ease: 'power2.out' }, at('doughLift'))
      tl.to(q('.ground-shadow'), { scale: 0.6, autoAlpha: 0.4, duration: len('doughLift'), ease: 'power2.out' }, at('doughLift'))
      tl.to(q('.board'), { yPercent: 0, duration: len('boardUp'), ease: 'power3.out' }, at('boardUp'))
      tl.to(q('.stage__warm'), { autoAlpha: 1, duration: len('boardUp'), ease: 'power1.inOut' }, at('boardUp'))
      tl.to(q('.s-dough'), { y: 0, duration: len('doughLand'), ease: 'bounce.out' }, at('doughLand'))
      tl.to(q('.ground-shadow'), { scale: 1, autoAlpha: 1, duration: len('doughLand'), ease: 'power3.in' }, at('doughLand'))
      morphOut('.s-dough', 'doughOut')

      // 04 — folding: the dough is rolled flat as the pin sweeps across it…
      tl.to(q('.s-roll'), { autoAlpha: 1, duration: len('rollIn') * 0.3 }, at('rollIn'))
      // The pin lies across the dough and rolls away from the viewer,
      // flattening the sheet behind it.
      const reach = () => (q('.anchor')[0] as HTMLElement).offsetHeight * 0.48
      tl.fromTo(q('.pin'), { autoAlpha: 0, y: reach }, { autoAlpha: 1, duration: len('rollIn'), ...ni }, at('rollIn'))
      tl.fromTo(q('.pin'), { y: reach }, { y: () => -reach(), duration: len('pinSweep'), ease: 'power1.inOut', ...ni }, at('pinSweep'))
      tl.fromTo(q('.pin__body'), { backgroundPositionY: '0px' }, { backgroundPositionY: '-160px', duration: len('pinSweep'), ease: 'power1.inOut', ...ni }, at('pinSweep'))
      tl.to(q('.s-roll .subject__img'), { clipPath: 'inset(0% 0% 0% 0%)', duration: len('pinSweep'), ease: 'power1.inOut' }, at('pinSweep'))
      tl.to(q('.pin'), { autoAlpha: 0, y: '-6vh', duration: len('foldIn') * 0.5, ease: 'power2.in' }, at('foldIn'))
      // …folded over on itself…
      tl.to(q('.s-roll'), { autoAlpha: 0, duration: len('foldIn') * 0.6 }, at('foldIn') + len('foldIn') * 0.4)
      tl.fromTo(q('.s-fold'), { autoAlpha: 1, rotateX: -110 }, { rotateX: 0, duration: len('foldIn'), ease: 'power2.out', ...ni }, at('foldIn'))
      // …and the camera pushes into the layers.
      morphOut('.s-fold', 'layersIn', { scale: 1.25 })
      morphIn('.s-layers', 'layersIn', { scale: 0.6 })
      morphOut('.s-layers', 'foldingOut')

      // 05 — shape & proof: the board drops away and the croissants float.
      morphIn('.s-shape', 'shapeIn')
      tl.to(q('.anchor'), { x: LEFT, duration: len('glideRight2'), ease: 'power2.inOut' }, at('glideRight2'))
      tl.to(q('.board'), { yPercent: 105, duration: len('boardDown'), ease: 'power3.in' }, at('boardDown'))
      tl.to(q('.stage__warm'), { autoAlpha: 0, duration: len('boardDown') }, at('boardDown'))
      tl.to(q('.s-shape'), { y: '-5vh', duration: len('levitate'), ease: 'sine.inOut' }, at('levitate'))
      tl.to(q('.ground-shadow'), { scale: 0.65, autoAlpha: 0.45, duration: len('levitate'), ease: 'sine.inOut' }, at('levitate'))
      morphOut('.s-shape', 'shapeOut')

      // 06 — the bake: the room darkens, the oven closes in around a raw
      // croissant, and it turns golden as it bakes.
      tl.to(q('.stage__night'), { autoAlpha: 1, duration: len('darken'), ease: 'power1.inOut' }, at('darken'))
      tl.fromTo(q('.oven'), { autoAlpha: 0, scale: 1.35 }, { autoAlpha: 1, scale: 1.06, duration: len('ovenIn') + len('bake'), ease: 'power2.out', ...ni }, at('ovenIn'))
      morphIn('.s-bake', 'rawIn', { y: '-3vh' })
      tl.to(q('.s-bake img'), { filter: BAKED, duration: len('bake'), ease: 'power1.inOut' }, at('bake'))
      tl.fromTo(q('.stage__glow'), { autoAlpha: 0 }, { autoAlpha: 1, duration: len('bake') * 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1, ...ni }, at('bake'))
      tl.fromTo(q('.steam'), { autoAlpha: 0 }, { autoAlpha: 1, duration: len('bake') * 0.4, ...ni }, at('bake') + len('bake') * 0.4)
      tl.to(q('.s-bake'), { scale: 1.06, duration: len('bake'), ease: 'sine.inOut' }, at('bake'))
      // The oven drops away beneath the croissant, which floats in daylight.
      tl.to(q('.oven'), { yPercent: 112, duration: len('ovenDrop'), ease: 'power3.in' }, at('ovenDrop'))
      tl.to(q('.steam'), { autoAlpha: 0, duration: len('ovenDrop') * 0.6 }, at('ovenDrop'))
      tl.to(q('.stage__night'), { autoAlpha: 0, duration: len('lighten'), ease: 'power1.inOut' }, at('lighten'))
      tl.to(q('.s-bake'), { y: '-8vh', scale: 0.86, duration: len('ovenDrop'), ease: 'sine.inOut' }, at('ovenDrop'))

      // 07 — reveal: a plate rises to meet it and the croissant lands.
      const SETTLE = wide ? '-8vw' : '0vw'
      tl.to(q('.anchor'), { x: SETTLE, duration: len('plateUp'), ease: 'power2.inOut' }, at('plateUp'))
      tl.fromTo(q('.s-plate'), { autoAlpha: 1, y: '75vh' }, { y: 0, duration: len('plateUp'), ease: 'power3.out', ...ni }, at('plateUp'))
      tl.to(q('.s-bake'), { y: () => reach() * 0.36, x: () => -reach() * 0.16, scale: 0.72, rotate: -7, duration: len('land'), ease: 'bounce.out' }, at('land'))
      tl.to(q('.ground-shadow'), { autoAlpha: 0, duration: len('plateUp') }, at('plateUp'))

      // Pin the timeline's length to exactly 1 so progress maps 1:1.
      tl.set({}, {}, 1)
      tl.progress(story.progress)
      const unsub = subscribe((p) => tl.progress(p))

      // Gentle pointer parallax (desktop pointers only). It moves the inner
      // wrapper of each depth layer, so it never fights the scroll timeline.
      const fine = wide && window.matchMedia('(pointer: fine)').matches && !story.reducedMotion
      const depths = q('[data-depth]').map((d) => ({
        k: parseFloat((d as HTMLElement).dataset.depth || '0'),
        x: gsap.quickTo(d, 'x', { duration: 1.2, ease: 'power3.out' }),
        y: gsap.quickTo(d, 'y', { duration: 1.2, ease: 'power3.out' }),
      }))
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
    })
    return () => mm.revert()
  }, [])

  return (
    <div className="stage" ref={root} aria-hidden="true">
      <div className="stage__warm" />
      <div className="stage__night" />
      <div className="oven">
        <div data-depth="0.15" className="oven__inner">
          <Photo slug="baker-oven" sizes="100vw" decorative />
        </div>
      </div>
      <div className="board">
        <div className="board__top" />
        <div className="board__edge" />
      </div>

      <div className="anchor">
        <div className="stage__glow" />
        <div className="ground-shadow" />
        <div className="flour-stream" />
        <div className="puff">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span key={i} style={{ ['--i' as string]: i }} />
          ))}
        </div>

        {/* 01 — the finished croissant, then the story rewinds to its start */}
        <div className="subject s-hero" data-hero>
          <div className="subject__depth" data-depth="0.6">
            <div className="cutout">
              <Photo slug="croissant-cutout" priority sizes="(max-width: 820px) 80vw, 40vw" decorative />
            </div>
          </div>
          <span className="badge hero-badge">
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

        {/* 02 — ingredients */}
        <div className="subject s-eggs subject--soft">
          <Photo className="subject__img" slug="eggs" sizes="(max-width: 820px) 70vw, 30vw" decorative />
        </div>
        <div className="subject s-butter subject--soft">
          <Photo className="subject__img" slug="butter" sizes="(max-width: 820px) 70vw, 30vw" decorative />
        </div>
        <div className="subject s-flour subject--soft">
          <Photo className="subject__img" slug="flour" sizes="(max-width: 820px) 70vw, 30vw" decorative />
        </div>

        {/* 03 — dough */}
        <div className="subject s-dough subject--soft">
          <Photo className="subject__img" slug="kneading" sizes="(max-width: 820px) 70vw, 30vw" decorative />
        </div>

        {/* 04 — folding */}
        <div className="subject s-roll subject--soft subject--wide">
          <Photo className="subject__img" slug="rolling" sizes="(max-width: 820px) 80vw, 40vw" decorative />
        </div>
        <div className="pin">
          <span className="pin__handle" />
          <span className="pin__body" />
          <span className="pin__handle" />
        </div>
        <div className="subject s-fold subject--soft subject--wide">
          <Photo className="subject__img" slug="folded-dough" sizes="(max-width: 820px) 80vw, 40vw" decorative />
        </div>
        <div className="subject s-layers subject--soft">
          <Photo className="subject__img" slug="layers" sizes="(max-width: 820px) 70vw, 30vw" decorative />
        </div>

        {/* 05 — shape & proof */}
        <div className="subject s-shape subject--soft">
          <Photo className="subject__img" slug="croissant-trio" sizes="(max-width: 820px) 70vw, 30vw" decorative />
        </div>

        {/* 07 — the plate that catches it (sits behind the croissant) */}
        <div className="subject s-plate">
          <span className="dish" />
          <span className="jam-pot">
            <Photo slug="jam" sizes="(max-width: 820px) 60vw, 26vw" decorative />
          </span>
        </div>

        {/* 06/07 — one croissant: raw in the oven, golden by the end */}
        <div className="subject s-bake">
          <div className="subject__depth" data-depth="0.6">
            <div className="cutout">
              <Photo slug="croissant-cutout" sizes="(max-width: 820px) 80vw, 40vw" decorative />
            </div>
          </div>
          <div className="steam">
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
    </div>
  )
}
