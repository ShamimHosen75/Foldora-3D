import { useFrame, type RootState } from '@react-three/fiber'
import { story } from '../animations/scrollTimeline'
import { BEATS, type Beat } from '../animations/beats'
import { seg } from '../animations/sceneTransitions'

/** Per-frame callback fed with the story's smoothed progress + clock. */
export const useStoryFrame = (cb: (p: number, time: number, state: RootState, dt: number) => void, priority = 0) =>
  useFrame((state, dt) => cb(story.progress, story.reducedMotion ? 0 : story.time, state, dt), priority)

/** Local 0..1 progress of a named beat. */
export const beat = (p: number, name: Beat) => seg(p, BEATS[name][0], BEATS[name][1])

/** Idle hover amplitude (0 when the user prefers reduced motion). */
export const idle = () => (story.reducedMotion ? 0 : 1)

export const BOARD_TOP = 0.24
