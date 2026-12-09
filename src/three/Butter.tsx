import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { getMaterials } from './materials'
import { beat, idle, useStoryFrame } from './useStory'
import { BOWL } from './geometry'
import { Shadow, placeShadow } from './Shadow'
import { easeOutBounceSoft, lerp, lerp3, rand, smooth, type Vec3 } from '../animations/sceneTransitions'

const SIZE: Vec3 = [0.84, 0.44, 0.5]
const HERO: Vec3 = [-0.42, 2.72, -0.15]
const HERO_ROT: Vec3 = [0.32, 0.55, -0.42]
const OVER: Vec3 = [-0.05, 2.25, 0]
const OVER_ROT: Vec3 = [0.12, 0.3, 0.1]
const SLICES = 4
const SLICE_W = SIZE[0] / SLICES

/** Resting spots for each slice on the bowl floor (stacked, tumbled). */
const LANDINGS: { pos: Vec3; rot: Vec3 }[] = [
  { pos: [-0.3, BOWL.floor + 0.15, 0.12], rot: [0.2, 0.7, Math.PI / 2 + 0.25] },
  { pos: [0.28, BOWL.floor + 0.15, -0.16], rot: [-0.15, -0.4, Math.PI / 2 - 0.2] },
  { pos: [0.02, BOWL.floor + 0.2, 0.32], rot: [1.2, 0.3, Math.PI / 2] },
  { pos: [-0.06, BOWL.floor + 0.32, -0.22], rot: [0.5, 1.1, Math.PI / 2 + 0.6] },
]

/**
 * Cultured butter block: floats, glides over the bowl, is cut into slices
 * that tumble in under gravity and are then folded into the dough.
 */
export function Butter() {
  const block = useRef<THREE.Mesh>(null)
  const shadow = useRef<THREE.Mesh>(null)
  const slices = useRef<(THREE.Mesh | null)[]>([])
  const { butter } = getMaterials()
  const geos = useMemo(
    () => ({
      block: new RoundedBoxGeometry(SIZE[0], SIZE[1], SIZE[2], 6, 0.06),
      slice: new RoundedBoxGeometry(SLICE_W - 0.012, SIZE[1], SIZE[2], 5, 0.04),
    }),
    [],
  )

  // Precompute where each slice sits inside the block at the moment of the cut.
  const starts = useMemo(() => {
    const e = new THREE.Euler(...OVER_ROT)
    return Array.from({ length: SLICES }, (_, i) => {
      const local = new THREE.Vector3((i - (SLICES - 1) / 2) * SLICE_W, 0, 0).applyEuler(e)
      return [OVER[0] + local.x, OVER[1] + local.y, OVER[2] + local.z] as Vec3
    })
  }, [])

  useStoryFrame((p, t) => {
    const b = block.current
    if (!b) return
    const hover = idle()
    const move = smooth(beat(p, 'butterToBowl'))
    const split = beat(p, 'butterSplit')
    const mix = beat(p, 'mix')
    const bob = Math.sin(t * 0.9) * 0.08 * hover * (1 - move)
    const pos = lerp3(HERO, OVER, move)
    const rot = lerp3(HERO_ROT, OVER_ROT, move)
    b.position.set(pos[0], pos[1] + bob, pos[2])
    b.rotation.set(rot[0] + Math.sin(t * 0.6) * 0.04 * hover * (1 - move), rot[1] + Math.sin(t * 0.4) * 0.1 * hover * (1 - move), rot[2])
    b.visible = split <= 0
    // Shadow fades as the butter moves over the bowl (the glass takes over).
    placeShadow(shadow.current, b.position.x, b.position.z + 0.1, 0, b.position.y, 1.3, 0.9, 1 - move)

    slices.current.forEach((s, i) => {
      if (!s) return
      s.visible = split > 0 && mix < 1
      if (!s.visible) return
      // Separate: slices fan apart from the cut lines.
      const fan = smooth(split)
      const fallStart = 0.2 + i * 0.008
      const f = Math.min(1, Math.max(0, (p - fallStart) / 0.04))
      const fe = easeOutBounceSoft(f)
      const start = starts[i]
      const off = (i - (SLICES - 1) / 2) * 0.07 * fan
      const land = LANDINGS[i]
      const sx = start[0] + off
      const x = lerp(sx, land.pos[0], fe)
      const y = lerp(start[1] + fan * 0.04, land.pos[1], fe)
      const z = lerp(start[2], land.pos[2], fe)
      // Mixing: slices swirl and melt into the dough.
      const ang = mix * 5 + i * 1.6
      const r = 0.25 * (1 - mix)
      s.position.set(lerp(x, Math.cos(ang) * r, mix), y - mix * 0.1, lerp(z, Math.sin(ang) * r, mix))
      s.rotation.set(
        lerp(OVER_ROT[0] + fan * 0.1 * (rand(i) - 0.5), land.rot[0], fe) + mix * 2,
        lerp(OVER_ROT[1], land.rot[1], fe),
        lerp(OVER_ROT[2] + fan * 0.15 * (i - 1.5), land.rot[2], fe),
      )
      s.scale.setScalar(Math.max(0.001, (1 - smooth(mix)) * (1 - f * 0.25)))
    })
  })

  return (
    <>
      <mesh ref={block} geometry={geos.block} material={butter} />
      <Shadow ref={shadow} />
      {Array.from({ length: SLICES }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            slices.current[i] = el
          }}
          geometry={geos.slice}
          material={butter}
          visible={false}
        />
      ))}
    </>
  )
}
