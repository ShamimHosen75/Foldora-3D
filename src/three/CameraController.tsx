import { useRef } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { useStoryFrame } from './useStory'
import { keyframes, keyframes1, lerp, type Key, type Vec3 } from '../animations/sceneTransitions'
import { story } from '../animations/scrollTimeline'

/** Camera choreography: one continuous dolly through the whole story. */
const POS: Key<Vec3>[] = [
  { at: 0, value: [0, 2.05, 7.8] },
  { at: 0.1, value: [0, 2.0, 7.4] },
  { at: 0.16, value: [0, 2.35, 7.3] },
  { at: 0.24, value: [0, 2.9, 6.7] },
  { at: 0.31, value: [0, 3.3, 5.8] },
  { at: 0.37, value: [0, 2.8, 5.8] },
  { at: 0.43, value: [0, 2.6, 7.0] },
  { at: 0.5, value: [0, 2.9, 6.2] },
  { at: 0.565, value: [0.3, 2.5, 5.6] },
  { at: 0.6, value: [0.6, 1.6, 4.9] },
  { at: 0.65, value: [0, 1.7, 5.6] },
  { at: 0.7, value: [0, 1.5, 5.4] },
  { at: 0.76, value: [0, 1.3, 4.6] },
  { at: 0.83, value: [0, 1.15, 3.7] },
  { at: 0.88, value: [0, 3.0, 8.0] },
  { at: 0.94, value: [0, 3.2, 7.8] },
  { at: 1, value: [0, 3.0, 7.7] },
]
const TARGET: Key<Vec3>[] = [
  { at: 0, value: [0, 1.35, 0] },
  { at: 0.1, value: [0, 1.3, 0] },
  { at: 0.16, value: [0, 1.3, 0] },
  { at: 0.24, value: [0, 0.85, 0] },
  { at: 0.31, value: [0, 0.35, 0] },
  { at: 0.37, value: [0, 0.75, 0] },
  { at: 0.43, value: [0, 0.55, 0] },
  { at: 0.5, value: [0, 0.3, 0] },
  { at: 0.565, value: [0, 0.3, 0] },
  { at: 0.6, value: [0, 0.32, 0] },
  { at: 0.65, value: [0, 0.75, 0] },
  { at: 0.7, value: [0, 0.95, 0] },
  { at: 0.76, value: [0, 0.75, 0] },
  { at: 0.83, value: [0, 0.75, 0] },
  { at: 0.88, value: [0, 0.45, 0.3] },
  { at: 1, value: [0, 0.4, 0.35] },
]
/** Horizontal framing: + puts the subject right of centre (copy on the left). */
const SHIFT: Key<number>[] = [
  { at: 0, value: 0.131 },
  { at: 0.1, value: 0.131 },
  { at: 0.14, value: -0.139 },
  { at: 0.29, value: -0.139 },
  { at: 0.32, value: 0.139 },
  { at: 0.59, value: 0.139 },
  { at: 0.625, value: -0.131 },
  { at: 0.86, value: -0.131 },
  { at: 0.9, value: -0.19 },
  { at: 1, value: -0.19 },
]

export function CameraController() {
  const { camera, size } = useThree()
  const pointer = useRef({ x: 0, y: 0 })
  const target = useRef(new THREE.Vector3())
  const posV = useRef(new THREE.Vector3())

  useStoryFrame((p, _t, state) => {
    const cam = camera as THREE.PerspectiveCamera
    const aspect = size.width / size.height
    const portrait = aspect < 0.95
    // Keep the subject fully in frame on narrow screens by pulling back.
    const pull = Math.pow(Math.max(1, (portrait ? 1.5 : 1.45) / aspect), 0.85) * (portrait ? 1 : 1.16)

    const pos = keyframes(p, POS)
    const tgt = keyframes(p, TARGET)
    target.current.set(tgt[0], tgt[1], tgt[2])
    posV.current.set(pos[0], pos[1], pos[2]).sub(target.current).multiplyScalar(pull).add(target.current)

    // Gentle pointer parallax on desktop.
    if (!story.reducedMotion && !portrait) {
      pointer.current.x = lerp(pointer.current.x, state.pointer.x, 0.04)
      pointer.current.y = lerp(pointer.current.y, state.pointer.y, 0.04)
      posV.current.x += pointer.current.x * 0.18
      posV.current.y += pointer.current.y * 0.1
    }
    cam.position.copy(posV.current)
    cam.lookAt(target.current)

    const shift = portrait || story.frozenCentered ? 0 : keyframes1(p, SHIFT) * Math.min(1, (aspect - 0.95) / 0.5)
    const lift = portrait ? 0.15 : 0
    cam.setViewOffset(size.width, size.height, -shift * size.width, -lift * size.height, size.width, size.height)
    cam.updateProjectionMatrix()
  }, -1)

  return null
}
