import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { bowlGeometry } from './geometry'
import { getMaterials } from './materials'
import { Shadow } from './Shadow'
import { beat, useStoryFrame } from './useStory'
import { easeInCubic } from '../animations/sceneTransitions'

export function GlassBowl() {
  const ref = useRef<THREE.Group>(null)
  const geo = useMemo(bowlGeometry, [])
  const { glass } = getMaterials()

  useStoryFrame((p) => {
    const g = ref.current
    if (!g) return
    // The bowl glides off stage-left while the board slides in.
    const e = easeInCubic(beat(p, 'bowlExit'))
    g.position.set(-e * 7.5, -e * 0.2, -e * 1.2)
    g.rotation.y = e * 0.6
    g.visible = e < 0.999
  })

  return (
    <group ref={ref}>
      <mesh geometry={geo} material={glass} renderOrder={2} />
      <group position={[0, 0.003, 0.05]} scale={[2.6, 1, 2.3]}>
        <Shadow opacity={0.26} />
      </group>
    </group>
  )
}
