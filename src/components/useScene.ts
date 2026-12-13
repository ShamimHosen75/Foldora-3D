import { useEffect, useState } from 'react'
import { subscribe } from '../animations/scrollTimeline'
import { SCENES } from '../data/scenes'

/** Re-renders only when the active scene (or oven tone) changes. */
export const useScene = () => {
  const [state, setState] = useState({ index: 0, dark: false, started: false, quiet: false })
  useEffect(
    () =>
      subscribe((p, index) => {
        const dark = p > 0.675 && p < 0.83
        const started = p > 0.004
        // Like the reference, a chapter's copy steps aside while its key
        // action plays (the ingredients falling, the dough forming).
        const sc = SCENES[index]
        const quiet = p > (sc.copyEnd ?? 2) || p < (sc.copyStart ?? -1)
        setState((s) =>
          s.index === index && s.dark === dark && s.started === started && s.quiet === quiet ? s : { index, dark, started, quiet },
        )
      }),
    [],
  )
  return state
}
