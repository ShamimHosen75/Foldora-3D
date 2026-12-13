import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { BEATS, type Beat } from '../animations/beats'
import { story, subscribe } from '../animations/scrollTimeline'

/** A studio cutout from /assets/story (transparent WebP). */
function Cut({ name, eager }: { name: string; eager?: boolean }) {
  return <img src={`/assets/story/${name}.webp`} alt="" draggable={false} decoding="async" loading={eager ? 'eager' : 'lazy'} />
}

/**
 * The pinned story, told as one continuous studio shot on a cream backdrop.
 * A glass bowl waits at the centre while an egg and a block of butter hover
 * above it; they fall in, flour pours, the mix becomes a dough, the bowl lifts
 * away as a maple board rises underneath, the dough is rolled, laminated and
 * shaped, the board drops away, the oven closes in and the raw croissant bakes
 * golden, then the oven falls away and a plate rises to catch it.
 * One paused GSAP timeline, laid out on the BEATS windows, is scrubbed by the
 * story's smoothed scroll progress, so scrolling back replays it exactly.
 */
export function PhotoStage({ onReady }: { onReady?: () => void }) {
  const root = useRef<HTMLDivElement>(null)

  // Let the loader go once the opening shot is decoded.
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
      // Resting height on the board, relative to the anchor.
      const ON_BOARD = wide ? '-1vh' : '0vh'

      /** A new state of the subject sharpens out of a soft blur in place. */
      const morphIn = (sel: string, b: Beat, from: gsap.TweenVars = {}, to: gsap.TweenVars = {}) =>
        tl.fromTo(
          q(sel),
          { autoAlpha: 0, scale: 1.08, filter: 'blur(14px)', ...from },
          { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: len(b), ease: 'power2.out', ...to, ...ni },
          at(b),
        )
      const fadeOut = (sel: string, b: Beat, to: gsap.TweenVars = {}) =>
        tl.to(q(sel), { autoAlpha: 0, filter: 'blur(10px)', duration: len(b), ease: 'power2.in', ...to }, at(b))

      // Opening shot: the bowl sits low, the egg and butter hover above it.
      gsap.set(q('.subject:not([data-open])'), { autoAlpha: 0 })
      gsap.set(q('.s-bowl'), { y: '11vh' })
      gsap.set(q('.s-egg'), { x: wide ? '4.5vw' : '9vw', y: '-25vh', rotate: 14 })
      gsap.set(q('.s-butter'), { x: wide ? '-2vw' : '-6vw', y: '-28vh', rotate: -22 })
      gsap.set(q('.board'), { yPercent: 110 })
      gsap.set(q('.oven, .stage__night, .stage__glow, .stage__warm, .puff, .steam'), { autoAlpha: 0 })
      gsap.set(q('.flour-stream'), { scaleY: 0, transformOrigin: '50% 0%' })

      // 01 — the ingredients hover, then fall into the bowl one by one.
      tl.to(q('.s-egg'), { y: '-28vh', rotate: 8, duration: len('heroFloat'), ease: 'none' }, 0)
      tl.to(q('.s-butter'), { y: '-31vh', rotate: -16, duration: len('heroFloat'), ease: 'none' }, 0)
      tl.to(q('.s-bowl'), { y: 0, duration: at('eggsDrop') + len('eggsDrop') - at('heroExit'), ease: 'power2.inOut' }, at('heroExit'))
      tl.to(q('.s-egg'), { x: '1vw', y: '-2vh', rotate: 40, scale: 0.8, duration: len('eggsDrop'), ease: 'power3.in' }, at('eggsDrop'))
      tl.to(q('.s-egg'), { autoAlpha: 0, scale: 0.6, y: '3vh', duration: len('eggsSink'), ease: 'power2.in' }, at('eggsSink'))
      tl.to(q('.s-butter'), { x: '-1vw', y: '-3vh', rotate: 6, scale: 0.75, duration: len('butterDrop'), ease: 'power3.in' }, at('butterDrop'))
      tl.to(q('.s-butter'), { autoAlpha: 0, scale: 0.55, y: '3vh', duration: len('butterSink'), ease: 'power2.in' }, at('butterSink'))
      // A little settle of the bowl each time something lands in it.
      for (const b of ['eggsSink', 'butterSink'] as Beat[]) {
        tl.to(q('.s-bowl'), { y: '0.8vh', duration: len(b) * 0.3, ease: 'power2.out' }, at(b))
        tl.to(q('.s-bowl'), { y: 0, duration: len(b) * 0.7, ease: 'elastic.out(1, 0.4)' }, at(b) + len(b) * 0.3)
      }
      // Flour pours in a falling column and the bowl fills.
      tl.to(q('.flour-stream'), { scaleY: 1, duration: len('flourPour') * 0.4, ease: 'power2.in' }, at('flourPour'))
      tl.set(q('.flour-stream'), { transformOrigin: '50% 100%' }, at('flourPour') + len('flourPour') * 0.6)
      tl.to(q('.flour-stream'), { scaleY: 0, duration: len('flourPour') * 0.4, ease: 'power2.in' }, at('flourPour') + len('flourPour') * 0.6)
      tl.to(q('.s-mixed'), { autoAlpha: 1, duration: len('flourPour') * 0.7, ease: 'power1.inOut' }, at('flourPour') + len('flourPour') * 0.3)
      tl.to(q('.s-bowl'), { autoAlpha: 0, duration: 0.001 }, at('flourSettle'))

      // 02 — a puff of flour, and the mix becomes a ball of dough in the bowl.
      tl.fromTo(q('.puff'), { autoAlpha: 0, scale: 0.4, y: 0 }, { autoAlpha: 1, scale: 1, duration: len('puff') * 0.45, ease: 'power2.out', ...ni }, at('puff'))
      tl.to(q('.puff'), { autoAlpha: 0, scale: 1.5, y: '-8vh', duration: len('puff') * 0.55, ease: 'power1.in' }, at('puff') + len('puff') * 0.45)
      tl.set(q('.s-bowl'), { autoAlpha: 1, y: 0 }, at('doughForm'))
      tl.to(q('.s-mixed'), { autoAlpha: 0, duration: len('doughForm'), ease: 'power1.inOut' }, at('doughForm'))
      morphIn('.s-dough', 'doughForm', { scale: 0.6, y: '3vh' }, { scale: 0.74, y: '2vh' })
      // The bowl lifts off and away, a board slides in underneath, and the
      // dough drops onto it.
      tl.to(q('.s-bowl'), { y: '-95vh', duration: len('doughLift') + len('boardUp'), ease: 'power3.in' }, at('doughLift'))
      tl.to(q('.s-dough'), { y: '-4vh', scale: 0.86, duration: len('doughLift'), ease: 'power2.out' }, at('doughLift'))
      tl.to(q('.board'), { yPercent: 0, duration: len('boardUp'), ease: 'power3.out' }, at('boardUp'))
      tl.to(q('.stage__warm'), { autoAlpha: 1, duration: len('boardUp'), ease: 'power1.inOut' }, at('boardUp'))
      tl.to(q('.s-dough'), { y: ON_BOARD, scale: 0.9, duration: len('doughLand'), ease: 'bounce.out' }, at('doughLand'))

      // 03 — the dough is rolled flat under the pin, then laminated.
      fadeOut('.s-dough', 'rollIn', { scaleY: 0.5, scaleX: 1.2 })
      morphIn('.s-rolled', 'rollIn', { scaleY: 1.6, scaleX: 0.6, y: ON_BOARD }, { y: ON_BOARD })
      tl.fromTo(q('.s-rolled'), { x: '1.5vw' }, { x: '-1.5vw', duration: len('pinSweep'), ease: 'sine.inOut', ...ni }, at('pinSweep'))
      fadeOut('.s-rolled', 'foldIn')
      morphIn('.s-laminated', 'foldIn', { rotateX: -70, y: ON_BOARD, transformOrigin: '50% 0%' }, { rotateX: 0, y: ON_BOARD })
      tl.to(q('.s-laminated'), { scale: 1.06, duration: len('layersIn'), ease: 'sine.inOut' }, at('layersIn'))
      fadeOut('.s-laminated', 'foldingOut')

      // 04 — shaped and proofed on the board, then the board drops away.
      morphIn('.s-raw', 'shapeIn', { y: ON_BOARD }, { y: ON_BOARD })
      tl.to(q('.board'), { yPercent: 110, duration: len('boardDown'), ease: 'power3.in' }, at('boardDown'))
      tl.to(q('.stage__warm'), { autoAlpha: 0, duration: len('boardDown') }, at('boardDown'))
      tl.to(q('.s-raw'), { y: '-2vh', duration: len('levitate'), ease: 'sine.inOut' }, at('levitate'))
      tl.to(q('.ground-shadow'), { scale: 0.7, autoAlpha: 0.5, duration: len('levitate'), ease: 'sine.inOut' }, at('levitate'))

      // 05 — the bake: the room darkens, the oven closes in, and the croissant
      // grows golden.
      tl.to(q('.stage__night'), { autoAlpha: 1, duration: len('darken'), ease: 'power1.inOut' }, at('darken'))
      tl.fromTo(q('.oven'), { autoAlpha: 0, scale: 1.4 }, { autoAlpha: 1, scale: 1.04, duration: len('ovenIn') + len('bake'), ease: 'power2.out', ...ni }, at('ovenIn'))
      tl.to(q('.s-raw, .s-baked'), { y: wide ? '5vh' : '3vh', scale: 1.06, duration: len('ovenIn'), ease: 'power2.inOut' }, at('ovenIn'))
      tl.to(q('.ground-shadow'), { autoAlpha: 0, duration: len('ovenIn') }, at('ovenIn'))
      tl.to(q('.s-baked'), { autoAlpha: 1, duration: len('bake'), ease: 'power1.inOut' }, at('bake'))
      tl.to(q('.s-raw'), { autoAlpha: 0, duration: 0.001 }, at('bake') + len('bake'))
      tl.to(q('.s-baked'), { scale: 1.12, duration: len('bake'), ease: 'sine.inOut' }, at('bake'))
      tl.fromTo(q('.stage__glow'), { autoAlpha: 0 }, { autoAlpha: 1, duration: len('bake') * 0.5, ease: 'sine.inOut', yoyo: true, repeat: 1, ...ni }, at('bake'))
      tl.fromTo(q('.steam'), { autoAlpha: 0 }, { autoAlpha: 1, duration: len('bake') * 0.4, ...ni }, at('bake') + len('bake') * 0.35)
      // The oven falls away beneath the croissant, which floats in daylight.
      tl.to(q('.oven'), { yPercent: 112, duration: len('ovenDrop'), ease: 'power3.in' }, at('ovenDrop'))
      tl.to(q('.steam'), { autoAlpha: 0, duration: len('ovenDrop') * 0.6 }, at('ovenDrop'))
      tl.to(q('.stage__night'), { autoAlpha: 0, duration: len('lighten'), ease: 'power1.inOut' }, at('lighten'))
      tl.to(q('.s-baked'), { y: '-6vh', scale: 1, duration: len('ovenDrop'), ease: 'sine.inOut' }, at('ovenDrop'))

      // 06 — a plate rises to meet it and the croissant lands.
      const SETTLE = wide ? '-5vw' : '0vw'
      tl.to(q('.anchor'), { x: SETTLE, duration: len('plateUp'), ease: 'power2.inOut' }, at('plateUp'))
      tl.fromTo(q('.s-plate'), { autoAlpha: 1, y: '80vh' }, { y: '9vh', duration: len('plateUp'), ease: 'power3.out', ...ni }, at('plateUp'))
      tl.to(q('.s-baked'), { y: '5vh', x: wide ? '-3.5vw' : '-6vw', scale: 0.92, rotate: -5, duration: len('land'), ease: 'bounce.out' }, at('land'))

      // Pin the timeline's length to exactly 1 so progress maps 1:1.
      tl.set({}, {}, 1)
      tl.progress(story.progress)
      const unsub = subscribe((p) => tl.progress(p))

      // Gentle pointer parallax (desktop pointers only), on inner wrappers so
      // it never fights the scroll timeline.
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
          d.x(nx * d.k * -30)
          d.y(ny * d.k * -20)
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
        <div className="oven__inner" data-depth="0.15">
          <Cut name="oven" />
        </div>
      </div>
      <div className="board">
        <Cut name="board" />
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

        <div className="subject s-plate">
          <Cut name="plate" />
        </div>
        <div className="subject s-dough">
          <Cut name="dough" />
        </div>
        <div className="subject s-bowl" data-open data-hero>
          <Cut name="bowl" eager />
        </div>
        <div className="subject s-mixed">
          <Cut name="bowl-mixed" />
        </div>
        <div className="subject s-egg" data-open data-hero>
          <div className="bob" data-depth="0.8">
            <Cut name="egg" eager />
          </div>
        </div>
        <div className="subject s-butter" data-open data-hero>
          <div className="bob bob--slow" data-depth="0.6">
            <Cut name="butter-block" eager />
          </div>
        </div>
        <div className="subject s-rolled">
          <Cut name="rolled-dough" />
        </div>
        <div className="subject s-laminated">
          <Cut name="laminated" />
        </div>
        <div className="subject s-raw">
          <Cut name="croissant-raw" />
        </div>
        <div className="subject s-baked">
          <Cut name="croissant-baked" />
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
