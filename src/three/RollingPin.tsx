import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { rollingPinGeometry } from './geometry'
import { getMaterials } from './materials'
import { Shadow, placeShadow } from './Shadow'
import { BOARD_TOP, beat, useStoryFrame } from './useStory'
import { sheetState, domeHeight } from './Dough'
import { easeInCubic, easeOutCubic, lerp } from '../animations/sceneTransitions'

const R = 0.2

/** Turned wooden rolling pin that rolls the dough out under scroll. */
export function RollingPin() {
  const ref = useRef<THREE.Mesh>(null)
  const shadow = useRef<THREE.Mesh>(null)
  const geo = useMemo(rollingPinGeometry, [])
  const { pinWood } = getMaterials()

  useStoryFrame((p) => {
    const pin = ref.current
    if (!pin) return
    const inT = easeOutCubic(beat(p, 'pinIn'))
    const r = beat(p, 'roll')
    const outT = easeInCubic(beat(p, 'pinOut'))
    pin.visible = inT > 0 && outT < 1
    if (shadow.current) shadow.current.visible = pin.visible
    if (!pin.visible) return
    const s = sheetState(p)
    // Back-and-forth strokes, each one pushing the dough wider.
    const z = Math.sin(r * Math.PI * 5) * s.B * 0.55 + 0.35 * (1 - Math.min(1, r * 4))
    const restY = BOARD_TOP + domeHeight(s, 0, z) + R
    const y = lerp(2.6, restY, inT) + outT * 2.4
    pin.position.set(lerp(0.6, 0, inT) + outT * 2.2, y, lerp(-1.4, z, inT) - outT * 1.5)
    placeShadow(shadow.current, pin.position.x, pin.position.z + 0.12, BOARD_TOP + 0.02, pin.position.y, 4.6, 0.55, inT * (1 - outT) * 0.8)
    pin.rotation.set(z / R, lerp(-0.35, 0, inT) + outT * 0.3, lerp(0.12, 0, inT) - outT * 0.15)
  })

  return (
    <>
      <mesh ref={ref} geometry={geo} material={pinWood} visible={false} />
      <Shadow ref={shadow} />
    </>
  )
}
