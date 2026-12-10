import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { dishGeometry, jamGeometry, plateGeometry } from './geometry'
import { getMaterials } from './materials'
import { Shadow } from './Shadow'
import { beat, useStoryFrame } from './useStory'
import { easeOutBounceSoft, easeOutCubic, lerp, rand } from '../animations/sceneTransitions'

export const PLATE_TOP = 0.06
const DISH_POS: [number, number, number] = [-1.75, 0, 1.75]
const CRUMBS = 110

/**
 * Final plating: speckled stoneware plate, a small dish of glossy jam and
 * flakes of pastry that drift down and settle around the plate.
 */
export function FinalPresentation({ crumbCount = CRUMBS }: { crumbCount?: number }) {
  const plate = useRef<THREE.Mesh>(null)
  const dish = useRef<THREE.Group>(null)
  const crumbs = useRef<THREE.InstancedMesh>(null)
  const m = getMaterials()

  const geos = useMemo(() => {
    const crumb = new THREE.DodecahedronGeometry(0.024, 0)
    const p = crumb.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * 1.3, p.getY(i) * 0.6, p.getZ(i))
    crumb.computeVertexNormals()
    return { plate: plateGeometry(), dish: dishGeometry(), jam: jamGeometry(), crumb }
  }, [])

  const crumbMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#c98a45', roughness: 0.75, emissive: new THREE.Color('#2a0e00'), emissiveIntensity: 0.2 }),
    [],
  )

  // Where each crumb comes to rest: mostly a loose drift in front-left of the plate.
  const seeds = useMemo(
    () =>
      Array.from({ length: crumbCount }, (_, i) => {
        const onPlate = rand(i * 4.4) < 0.25
        const a = onPlate ? rand(i) * Math.PI * 2 : Math.PI * (0.3 + rand(i * 1.3) * 0.65)
        const r = onPlate ? 0.9 + rand(i * 2.2) * 0.75 : 2.05 + Math.pow(rand(i * 3.3), 1.6) * 1.4
        return {
          x: Math.cos(a) * r - 0.1,
          z: Math.sin(a) * r * 0.85 + 0.05,
          y: onPlate ? PLATE_TOP + 0.02 + (r > 1.4 ? (r - 1.4) * 0.25 : 0) : 0.015,
          s: 0.45 + Math.pow(rand(i * 7.1), 2) * 1.4,
          rot: rand(i * 8.8) * Math.PI,
          delay: rand(i * 6.6) * 0.6,
        }
      }),
    [crumbCount],
  )
  const dummy = useMemo(() => new THREE.Object3D(), [])

  useStoryFrame((p) => {
    if (!plate.current || !dish.current || !crumbs.current) return
    const pin = easeOutCubic(beat(p, 'plateIn'))
    plate.current.visible = pin > 0
    plate.current.position.set(lerp(-7, -0.1, pin), 0, lerp(-1.5, 0.05, pin))
    plate.current.rotation.y = (1 - pin) * -1.2

    const jin = easeOutCubic(beat(p, 'jamIn'))
    dish.current.visible = jin > 0
    dish.current.position.set(lerp(-7, DISH_POS[0], jin), 0, lerp(2.5, DISH_POS[2], jin))
    dish.current.rotation.y = (1 - jin) * 1.4

    const c = beat(p, 'crumbs')
    crumbs.current.visible = c > 0
    if (c > 0) {
      seeds.forEach((s, i) => {
        const f = Math.min(1, Math.max(0, (c - s.delay * 0.6) / 0.4))
        const fe = easeOutBounceSoft(f)
        dummy.position.set(lerp(s.x * 0.4, s.x, easeOutCubic(f)), lerp(1.4 + s.delay, s.y, fe), lerp(s.z * 0.4, s.z, easeOutCubic(f)))
        dummy.rotation.set(s.rot + (1 - f) * 4, s.rot * 2, (1 - f) * 3)
        dummy.scale.setScalar(f > 0 ? s.s : 0.0001)
        dummy.updateMatrix()
        crumbs.current!.setMatrixAt(i, dummy.matrix)
      })
      crumbs.current.instanceMatrix.needsUpdate = true
    }
  })

  return (
    <>
      <mesh ref={plate} geometry={geos.plate} material={m.plate} visible={false}>
        <group position={[0.05, 0, 0.12]} scale={[4.6, 1, 4.4]}>
          <Shadow opacity={0.42} />
        </group>
      </mesh>
      <group ref={dish} visible={false}>
        <mesh geometry={geos.dish} material={m.dish} />
        <group position={[0.04, 0, 0.1]} scale={[1.6, 1, 1.5]}>
          <Shadow opacity={0.45} />
        </group>
        <mesh geometry={geos.jam} material={m.jam} position={[0, 0.25, 0]} />
      </group>
      <instancedMesh ref={crumbs} args={[geos.crumb, crumbMat, crumbCount]} visible={false} frustumCulled={false} />
    </>
  )
}
