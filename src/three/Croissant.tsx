import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { buildCroissant } from './geometry'
import { createPastryMaterial, setBake } from './materials'
import { BOARD_TOP, beat, idle, useStoryFrame } from './useStory'
import { easeInOutCubic, easeOutCubic, keyframes, keyframes1, lerp, smooth, type Vec3 } from '../animations/sceneTransitions'
import { BEATS } from '../animations/beats'
import { PLATE_TOP } from './FinalPresentation'
import { RACK_Y } from './Oven'
import { Shadow, placeShadow } from './Shadow'

/** Distance from the croissant's centre-line to its flat underside (form = 1). */
const BELLY = 0.29

/**
 * The hero croissant: a strip of laminated dough that rolls itself into a
 * crescent, rises, bakes to a glossy deep gold in the oven and is finally
 * set down on the plate.
 */
export function Croissant() {
  const ref = useRef<THREE.Group>(null)
  const mesh = useRef<THREE.Mesh>(null)
  const lastForm = useRef(-1)
  const shadow = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => buildCroissant(0), [])
  const mat = useMemo(() => createPastryMaterial(0), [])

  useStoryFrame((p, t) => {
    const g = ref.current
    if (!g || !mesh.current) return
    const shape = beat(p, 'shape')
    g.visible = shape > 0 || p >= BEATS.shape[0]
    if (shadow.current) shadow.current.visible = g.visible
    if (!g.visible) return

    // Only rebuild the surface while it is actually changing.
    const form = easeInOutCubic(shape)
    if (Math.abs(form - lastForm.current) > 0.0005) {
      buildCroissant(form, undefined, geo)
      lastForm.current = form
    }

    const bake = smooth(beat(p, 'bake'))
    setBake(mat, bake)
    // Oven spring: the pastry puffs as it bakes.
    const puff = 1 + bake * 0.08
    const hover = idle()

    const B = BEATS
    const pos = keyframes(p, [
      { at: B.shape[0], value: [0, BOARD_TOP + 0.13, 0] },
      { at: B.shape[1], value: [0, BOARD_TOP + BELLY + 0.05, 0] },
      { at: B.rise[1], value: [0, 1.05, 0] },
      { at: B.toRack[0], value: [0, 1.15, 0] },
      { at: B.toRack[1], value: [0, RACK_Y + BELLY * puff + 0.06, 0] },
      { at: B.toPlate[0], value: [0, RACK_Y + BELLY * 1.08 + 0.06, 0] },
      { at: lerp(B.toPlate[0], B.toPlate[1], 0.55), value: [-0.1, 1.2, 0.2] },
      { at: B.toPlate[1], value: [-0.15, PLATE_TOP + BELLY * 1.08 + 0.06, -0.05] },
    ] as { at: number; value: Vec3 }[])
    const floatAmt = smooth(beat(p, 'rise')) * (1 - smooth(beat(p, 'toRack')))
    g.position.set(pos[0], pos[1] + Math.sin(t * 1.2) * 0.05 * floatAmt * hover, pos[2])

    const spinIn = easeOutCubic(beat(p, 'rise'))
    const ry = keyframes1(p, [
      { at: B.shape[0], value: 0 },
      { at: lerp(B.rise[0], B.rise[1], 0.5), value: -0.45 },
      { at: B.rise[1], value: -0.12 },
      { at: B.toRack[1], value: 0 },
      { at: B.toPlate[1], value: 0.3 },
    ])
    const rx = keyframes1(p, [
      { at: B.shape[1], value: 0 },
      { at: B.rise[1], value: 0.32 },
      { at: B.toRack[1], value: 0.0 },
      { at: B.toPlate[0], value: 0 },
      { at: lerp(B.toPlate[0], B.toPlate[1], 0.55), value: 0.25 },
      { at: B.toPlate[1], value: 0.0 },
    ])
    g.rotation.set(rx + Math.sin(t * 0.8) * 0.03 * floatAmt * hover, ry + Math.sin(t * 0.5) * 0.08 * floatAmt * hover * spinIn, 0)
    g.scale.setScalar(puff)

    // Which surface is beneath us: board → oven tray → plate.
    const onBoard = 1 - smooth(beat(p, 'boardExit'))
    const onTray = smooth(beat(p, 'ovenIn')) * (1 - smooth(beat(p, 'ovenOut')))
    const onPlate = smooth(Math.max(0, (p - lerp(B.toPlate[0], B.toPlate[1], 0.6)) / 0.03))
    const surface = onPlate > 0 ? PLATE_TOP : onTray > 0.01 ? RACK_Y + 0.03 : BOARD_TOP
    const strength = Math.max(onBoard, onTray * 1.2, onPlate)
    placeShadow(shadow.current, g.position.x, g.position.z + 0.15, surface, g.position.y - BELLY, 2.9, 1.25, strength)
  })

  return (
    <>
    <group ref={ref} visible={false}>
      <mesh ref={mesh} geometry={geo} material={mat} />
    </group>
    <Shadow ref={shadow} />
    </>
  )
}
