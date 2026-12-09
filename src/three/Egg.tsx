import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { blobGeometry, eggShellGeometry, puddleGeometry, BOWL } from './geometry'
import { getMaterials } from './materials'
import { Shadow, placeShadow } from './Shadow'
import { beat, idle, useStoryFrame } from './useStory'
import { easeInCubic, easeOutCubic, lerp, lerp3, smooth, type Vec3 } from '../animations/sceneTransitions'

const HERO: Vec3 = [0.95, 2.45, 0.35]
const OVER_BOWL: Vec3 = [0.18, 2.05, 0.05]
const FLOOR = BOWL.floor

/**
 * Brown egg: floats, glides over the bowl, cracks along a jagged line,
 * opens into two shells and drops its yolk + white into the bowl.
 */
export function Egg() {
  const group = useRef<THREE.Group>(null)
  const whole = useRef<THREE.Group>(null)
  const top = useRef<THREE.Group>(null)
  const bottom = useRef<THREE.Group>(null)
  const yolk = useRef<THREE.Mesh>(null)
  const whiteFall = useRef<THREE.Mesh>(null)
  const puddle = useRef<THREE.Mesh>(null)
  const shadow = useRef<THREE.Mesh>(null)

  const geos = useMemo(
    () => ({
      whole: eggShellGeometry('whole'),
      top: eggShellGeometry('top'),
      bottom: eggShellGeometry('bottom'),
      yolk: blobGeometry(0.13, 0.03, 3, 2, 5),
      white: blobGeometry(0.14, 0.12, 2.4, 7, 4),
      puddle: puddleGeometry(0.5),
    }),
    [],
  )
  const m = getMaterials()

  useStoryFrame((p, t) => {
    const g = group.current
    if (!g || !whole.current || !top.current || !bottom.current || !yolk.current || !whiteFall.current || !puddle.current) return
    const hover = idle()
    const move = smooth(beat(p, 'eggToBowl'))
    const crack = beat(p, 'eggCrack')
    const open = easeOutCubic(beat(p, 'eggOpen'))
    const away = beat(p, 'shellsAway')

    // Body position: hero float → over the bowl.
    const bob = Math.sin(t * 1.1 + 1.3) * 0.07 * hover * (1 - move)
    const pos = lerp3(HERO, OVER_BOWL, move)
    g.position.set(pos[0], pos[1] + bob, pos[2])
    g.rotation.set(
      lerp(0.25, 0.1, move) + Math.sin(t * 0.7) * 0.05 * hover * (1 - move),
      lerp(-0.4, 0, move) + t * 0.12 * hover * (1 - move),
      lerp(-0.42, 0.12, move),
    )
    // Tiny tremor as the shell gives way.
    const shake = crack > 0 && crack < 1 ? Math.sin(crack * 90) * 0.012 * (1 - crack) : 0
    g.position.x += shake

    const cracked = crack > 0.55
    whole.current.visible = !cracked
    top.current.visible = bottom.current.visible = cracked && away < 1

    // Shell halves: hairline gap → hinge open → tossed out of frame.
    const gap = cracked ? 0.008 + open * 0.16 : 0
    const awayE = easeInCubic(away)
    top.current.position.set(open * 0.1 + awayE * 2.6, gap + open * 0.12 + awayE * 2.4, -awayE * 0.8)
    top.current.rotation.set(-open * 0.35 - awayE * 2.2, awayE * 1.2, -open * 0.9 - awayE * 1.5)
    bottom.current.position.set(-open * 0.06 + awayE * 3.1, -gap - open * 0.06 + awayE * 0.9, awayE * 0.6)
    bottom.current.rotation.set(open * 0.3 + awayE * 1.4, 0, open * 0.75 + awayE * 2.4)
    const shellScale = 1 - smooth(Math.max(0, away - 0.6) / 0.4)
    top.current.scale.setScalar(Math.max(0.001, shellScale))
    bottom.current.scale.setScalar(Math.max(0.001, shellScale))

    // Yolk + white: drop from the opening, land, spread, then get mixed in.
    const fall = beat(p, 'yolkFall')
    const mix = beat(p, 'mix')
    const hasYolk = open > 0.02 && mix < 1
    yolk.current.visible = hasYolk
    whiteFall.current.visible = hasYolk && fall < 0.98
    puddle.current.visible = fall > 0.9 && mix < 1

    const fy = easeInCubic(Math.min(1, fall / 0.9))
    const land = Math.max(0, (fall - 0.88) / 0.12)
    const startY = OVER_BOWL[1] - 0.02
    const yolkY = lerp(startY, FLOOR + 0.1, fy)
    const yolkX = lerp(OVER_BOWL[0], 0.1, fy)
    // Swirl into the dough during mixing.
    const ang = mix * 4.2
    const rad = 0.1 * (1 - mix)
    yolk.current.position.set(yolkX + Math.cos(ang) * rad - 0.1 * mix * 0, yolkY - mix * 0.06, 0.06 + Math.sin(ang) * rad)
    const stretch = fall > 0 && fall < 0.9 ? 1 + fy * 0.35 : 1
    const squash = land > 0 ? 1 - Math.sin(Math.min(1, land) * Math.PI) * 0.25 - 0.18 * Math.min(1, land) : 1
    const ys = (open > 0 ? Math.min(1, open * 3) : 0) * (1 - smooth(mix))
    yolk.current.scale.set(ys * (2 - squash) * 0.9 / stretch ** 0.5, ys * squash * stretch, ys * (2 - squash) * 0.9 / stretch ** 0.5)

    whiteFall.current.position.set(yolkX - 0.02, yolkY + 0.12 * (1 - land), 0.04)
    const ws = Math.min(1, open * 3)
    whiteFall.current.scale.set(ws * 0.9, ws * (1.2 + fy * 0.9), ws * 0.9)

    const spread = easeOutCubic(land)
    puddle.current.position.set(0.06, FLOOR + 0.002 - mix * 0.03, 0.04)
    const ps = Math.max(0.001, spread * (1 - smooth(mix)))
    puddle.current.scale.set(ps, Math.max(0.001, (1 - smooth(mix)) * 0.9), ps * 0.92)

    g.visible = away < 1
    placeShadow(shadow.current, g.position.x, g.position.z + 0.08, 0, g.position.y, 0.75, 0.6, 1 - move)
  })

  return (
    <>
      <group ref={group}>
        <group ref={whole}>
          <mesh geometry={geos.whole} material={m.shellOut} />
        </group>
        <group ref={top}>
          <mesh geometry={geos.top} material={m.shellOut} />
          <mesh geometry={geos.top} material={m.shellIn} scale={0.965} />
        </group>
        <group ref={bottom}>
          <mesh geometry={geos.bottom} material={m.shellOut} />
          <mesh geometry={geos.bottom} material={m.shellIn} scale={0.965} />
        </group>
      </group>
      <mesh ref={yolk} geometry={geos.yolk} material={m.yolk} visible={false} />
      <mesh ref={whiteFall} geometry={geos.white} material={m.white} visible={false} />
      <mesh ref={puddle} geometry={geos.puddle} material={m.white} visible={false} />
      <Shadow ref={shadow} />
    </>
  )
}
