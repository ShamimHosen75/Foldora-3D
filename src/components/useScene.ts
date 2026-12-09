import { useEffect, useState } from 'react'
import { subscribe } from '../animations/scrollTimeline'

/** Re-renders only when the active scene (or oven tone) changes. */
export const useScene = () => {
  const [state, setState] = useState({ index: 0, dark: false, started: false })
  useEffect(
    () =>
      subscribe((p, index) => {
        const dark = p > 0.705 && p < 0.856
        const started = p > 0.004
        setState((s) => (s.index === index && s.dark === dark && s.started === started ? s : { index, dark, started }))
      }),
    [],
  )
  return state
}
