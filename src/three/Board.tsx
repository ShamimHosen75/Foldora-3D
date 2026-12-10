import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Shadow } from './Shadow'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { getMaterials } from './materials'
import { BOARD_TOP, beat, useStoryFrame } from './useStory'
import { easeInCubic, easeOutCubic } from '../animations/sceneTransitions'

export const BOARD_SIZE: [number, number, number] = [5.2, BOARD_TOP, 3.1]

/** Pale wooden pastry board that slides in for the folding scenes. */
export function Board() {
  const ref = useRef<THREE.Group>(null)
  const geo = useMemo(() => {
    const g = new RoundedBoxGeometry(BOARD_SIZE[0], BOARD_SIZE[1], BOARD_SIZE[2], 6, 0.05)
    // Scale UVs so the grain runs the length of the board.
    const uv = g.attributes.uv as THREE.BufferAttribute
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.6, uv.getY(i) * 0.9)
    return g
  }, [])
  const { wood } = getMaterials()

  useStoryFrame((p) => {
    const b = ref.current
    if (!b) return
    const inT = easeOutCubic(beat(p, 'boardEnter'))
    const outT = easeInCubic(beat(p, 'boardExit'))
    b.visible = inT > 0 && outT < 1
    b.position.set((1 - inT) * 8 + outT * 7.5, BOARD_TOP / 2 - outT * 0.6, (1 - inT) * 0.6)
    b.rotation.y = (1 - inT) * -0.25 + outT * 0.2
  })

  return (
    <group ref={ref} visible={false}>
      <mesh geometry={geo} material={wood} />
      <group position={[0, -BOARD_TOP / 2, 0.05]} scale={[BOARD_SIZE[0] * 1.25, 1, BOARD_SIZE[2] * 1.45]}>
        <Shadow opacity={0.38} />
      </group>
    </group>
  )
}
