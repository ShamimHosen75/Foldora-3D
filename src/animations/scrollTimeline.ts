import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { SCENES, sceneIndexAt } from '../data/scenes'

gsap.registerPlugin(ScrollTrigger)

type Listener = (progress: number, sceneIndex: number) => void

/**
 * Shared, mutable story state. The photo stage reads `progress` every frame
 * (no React re-renders); DOM overlays subscribe for scene changes.
 */
export const story = {
  /** Smoothed progress actually used for rendering. */
  progress: 0,
  /** Raw scroll progress from ScrollTrigger. */
  target: 0,
  sceneIndex: 0,
  /** Seconds since load, used for idle floating motion. */
  time: 0,
  reducedMotion: false,
  /** Freeze progress (used by ?p= for stills and visual QA). */
  frozen: false,
}

const listeners = new Set<Listener>()
export const subscribe = (fn: Listener) => {
  listeners.add(fn)
  fn(story.progress, story.sceneIndex)
  return () => {
    listeners.delete(fn)
  }
}

let lenis: Lenis | null = null
export const getLenis = () => lenis

/** Scroll the window to a given story progress (used by the rail + nav). */
export const scrollToProgress = (p: number) => {
  const el = document.getElementById('story')
  if (!el) return
  const top = el.offsetTop + p * (el.offsetHeight - window.innerHeight)
  if (lenis) lenis.scrollTo(top, { duration: 1.6 })
  else window.scrollTo({ top, behavior: story.reducedMotion ? 'auto' : 'smooth' })
}

export const scrollToScene = (index: number) => {
  const s = SCENES[index]
  // Land a little after the start of the scene so its key moment is visible.
  scrollToProgress(Math.min(1, s.start + (s.end - s.start) * 0.55))
}

export const scrollToTarget = (selector: string) => {
  const el = document.querySelector(selector) as HTMLElement | null
  if (!el) return
  if (lenis) lenis.scrollTo(el, { duration: 1.6, offset: -10 })
  else el.scrollIntoView({ behavior: story.reducedMotion ? 'auto' : 'smooth' })
}

const emit = () => {
  const idx = sceneIndexAt(story.progress)
  story.sceneIndex = idx
  listeners.forEach((fn) => fn(story.progress, idx))
}

/** Initialise Lenis + ScrollTrigger. Returns a cleanup function. */
export const initScroll = () => {
  story.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const params = new URLSearchParams(window.location.search)
  const frozen = params.get('p')
  if (frozen !== null) {
    story.frozen = true
    story.progress = story.target = Math.min(1, Math.max(0, parseFloat(frozen) || 0))
  }

  if (!story.reducedMotion && !story.frozen) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 })
    lenis.on('scroll', ScrollTrigger.update)
  }

  let lastEmitted = -1
  const tick = (time: number) => {
    lenis?.raf(time * 1000)
    story.time = time
    if (!story.frozen) {
      // Second-order smoothing on top of Lenis keeps the photo motion silky
      // even with trackpads that emit very coarse deltas.
      const k = story.reducedMotion ? 1 : 0.14
      const next = story.progress + (story.target - story.progress) * k
      story.progress = Math.abs(next - story.target) < 0.00005 ? story.target : next
    }
    if (lastEmitted !== story.progress) {
      lastEmitted = story.progress
      emit()
    }
  }
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  const trigger = ScrollTrigger.create({
    trigger: '#story',
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      if (!story.frozen) story.target = self.progress
    },
  })

  // Reveal-on-scroll for static sections.
  const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]')
  const revealTweens = reveals.map((el) =>
    gsap.fromTo(
      el,
      { autoAlpha: 0, y: story.reducedMotion ? 0 : 40 },
      {
        autoAlpha: 1,
        y: 0,
        duration: story.reducedMotion ? 0.01 : 1.1,
        ease: 'power3.out',
        delay: parseFloat(el.dataset.revealDelay || '0'),
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      },
    ),
  )

  // Mask reveal: framed photos wipe open from the bottom as they enter.
  const unveils = gsap.utils.toArray<HTMLElement>('[data-unveil]').map((el) =>
    gsap.fromTo(
      el,
      { clipPath: story.reducedMotion ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: story.reducedMotion ? 0.01 : 1.5,
        ease: 'expo.out',
        delay: parseFloat(el.dataset.unveilDelay || '0'),
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      },
    ),
  )

  // Count-up for figures (e.g. "27 layers").
  const counters = gsap.utils.toArray<HTMLElement>('[data-count]').map((el) => {
    const end = parseFloat(el.dataset.count || '0')
    const state = { v: story.reducedMotion ? end : 0 }
    el.textContent = String(Math.round(state.v))
    return gsap.to(state, {
      v: end,
      duration: story.reducedMotion ? 0.01 : 1.8,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = String(Math.round(state.v))
      },
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    })
  })

  // Rising letters (footer wordmark): each glyph slides up out of a mask.
  const risers = gsap.utils.toArray<HTMLElement>('[data-rise]').map((el) =>
    gsap.fromTo(
      el.querySelectorAll('[data-rise-char]'),
      { yPercent: story.reducedMotion ? 0 : 105 },
      {
        yPercent: 0,
        duration: story.reducedMotion ? 0.01 : 1.4,
        ease: 'expo.out',
        stagger: 0.06,
        scrollTrigger: { trigger: el, start: 'top 95%', once: true },
      },
    ),
  )

  // Scroll parallax for photos in the static sections: the image is scaled up
  // slightly inside its frame and drifts against the scroll direction.
  const parallax = story.reducedMotion
    ? []
    : gsap.utils.toArray<HTMLElement>('[data-parallax]').map((el) => {
        const k = parseFloat(el.dataset.parallax || '0.1')
        return gsap.fromTo(
          el,
          { yPercent: -k * 50, scale: 1 + k * 1.2 },
          {
            yPercent: k * 50,
            scale: 1 + k * 1.2,
            ease: 'none',
            scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      })

  if (story.frozen) {
    requestAnimationFrame(() => {
      const el = document.getElementById('story')
      if (el) window.scrollTo(0, el.offsetTop + story.progress * (el.offsetHeight - window.innerHeight))
      emit()
    })
  }

  return () => {
    gsap.ticker.remove(tick)
    trigger.kill()
    ;[...revealTweens, ...unveils, ...counters, ...risers, ...parallax].forEach((t) => {
      t.scrollTrigger?.kill()
      t.kill()
    })
    lenis?.destroy()
    lenis = null
  }
}
