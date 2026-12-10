import { Suspense, lazy, useEffect, useMemo, useState } from 'react'
import { Header } from './components/Header'
import { StoryOverlay } from './components/StoryOverlay'
import { ProductShowcase } from './components/ProductShowcase'
import { StorySection } from './components/StorySection'
import { CraftSection } from './components/CraftSection'
import { VisitSection } from './components/VisitSection'
import { Footer } from './components/Footer'
import { Loader } from './components/Loader'
import { initScroll } from './animations/scrollTimeline'
import type { Quality } from './three/Experience'

// The whole 3D world (three.js, R3F, drei) is split into its own chunk.
const Experience = lazy(() => import('./three/Experience'))
// Asset studio used to render the product imagery (?product=<id>).
const ProductStudio = lazy(() => import('./three/ProductStudio'))

const detectQuality = (): Quality => {
  const nav = navigator as Navigator & { deviceMemory?: number }
  const small = window.matchMedia('(max-width: 820px)').matches
  const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4
  return small || weak ? 'low' : 'high'
}

export function App() {
  const product = useMemo(() => new URLSearchParams(window.location.search).get('product'), [])
  if (product)
    return (
      <div style={{ position: 'fixed', inset: 0 }}>
        <Suspense fallback={null}>
          <ProductStudio id={product} />
        </Suspense>
      </div>
    )
  return <Site />
}

function Site() {
  const quality = useMemo(detectQuality, [])
  const still = useMemo(() => new URLSearchParams(window.location.search).has('still'), [])
  const [ready, setReady] = useState(false)
  const [storyVisible, setStoryVisible] = useState(true)

  // Stop rendering the WebGL scene entirely once the story is off-screen.
  useEffect(() => {
    const el = document.getElementById('story')
    if (!el) return
    const io = new IntersectionObserver(([e]) => setStoryVisible(e.isIntersecting), { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (still) document.documentElement.classList.add('is-still')
    return initScroll()
  }, [still])

  return (
    <>
      <a className="skip-link" href="#bakes">
        Skip the story
      </a>
      <Loader done={ready} />
      <Header />
      <main id="top">
        <section id="story" className="story-pin" aria-label="The Foldora story: from ingredients to croissant">
          <div className="story-pin__sticky">
            <div className="story-pin__canvas" aria-hidden="true">
              <Suspense fallback={null}>
                <Experience quality={quality} active={storyVisible} onReady={() => setReady(true)} />
              </Suspense>
            </div>
            <StoryOverlay />
          </div>
        </section>
        <ProductShowcase />
        <StorySection />
        <CraftSection />
        <VisitSection />
      </main>
      <Footer />
    </>
  )
}
