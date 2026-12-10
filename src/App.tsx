import { useCallback, useEffect, useMemo, useState } from 'react'
import { Header } from './components/Header'
import { StoryOverlay } from './components/StoryOverlay'
import { ProductShowcase } from './components/ProductShowcase'
import { StorySection } from './components/StorySection'
import { CraftSection } from './components/CraftSection'
import { VisitSection } from './components/VisitSection'
import { Footer } from './components/Footer'
import { Loader } from './components/Loader'
import { PhotoStage } from './components/PhotoStage'
import { initScroll } from './animations/scrollTimeline'

export function App() {
  const still = useMemo(() => new URLSearchParams(window.location.search).has('still'), [])
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])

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
            <PhotoStage onReady={onReady} />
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
