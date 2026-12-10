import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { moundGeometry, BOWL } from './geometry'
import { getMaterials } from './materials'
import { softDot, puffTexture } from './textures'
import { beat, useStoryFrame } from './useStory'
import { bell, rand, smooth } from '../animations/sceneTransitions'

const TOP = 6.5
const CENTER: [number, number] = [0.04, 0.02]

/**
 * Sifted flour: a soft powder stream of point sprites, a growing mound in
 * the bowl and a drifting haze where the powder hits.
 */
export function Flour({ count = 2600 }: { count?: number }) {
  const points = useRef<THREE.Points>(null)
  const mound = useRef<THREE.Mesh>(null)
  const haze = useRef<THREE.Group>(null)
  const m = getMaterials()

  const { geo, seeds } = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    // Tonal variation so the powder reads against the cream backdrop.
    const col = new Float32Array(count * 3)
    const a = new THREE.Color('#fbf7f0')
    const b = new THREE.Color('#cfc2b0')
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      c.copy(a).lerp(b, Math.pow(rand(i * 13.7), 1.5))
      col.set([c.r, c.g, c.b], i * 3)
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    const s = Array.from({ length: count }, (_, i) => ({
      phase: rand(i + 0.5),
      ang: rand(i * 3.1) * Math.PI * 2,
      rad: Math.pow(rand(i * 7.7), 0.7),
      speed: 0.85 + rand(i * 1.9) * 0.3,
    }))
    return { geo: g, seeds: s }
  }, [count])

  const pointMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        vertexColors: true,
        size: 0.1,
        map: softDot(),
        transparent: true,
        depthWrite: false,
        opacity: 0.9,
        sizeAttenuation: true,
      }),
    [],
  )
  const hazeMat = useMemo(
    () => new THREE.SpriteMaterial({ map: puffTexture(), color: '#fffdf8', transparent: true, depthWrite: false, opacity: 0 }),
    [],
  )
  const moundGeo = useMemo(moundGeometry, [])

  useStoryFrame((p, t) => {
    const pts = points.current
    if (!pts || !mound.current || !haze.current) return
    const q = beat(p, 'flourStream')
    const active = q > 0 && q < 1
    pts.visible = active
    const grow = smooth(beat(p, 'flourMound'))
    const mix = beat(p, 'mix')
    const moundTop = BOWL.floor + 0.42 * grow
    if (active) {
      const arr = (geo.attributes.position as THREE.BufferAttribute).array as Float32Array
      // Head of the stream travels down at the start; tail lifts away at the end.
      const head = Math.min(1, q / 0.12)
      const tail = Math.max(0, (q - 0.82) / 0.18)
      const fallH = TOP - moundTop
      for (let i = 0; i < count; i++) {
        const s = seeds[i]
        const f = (s.phase + t * 0.45 * s.speed + q * 2.2) % 1
        const visible = f <= head && f >= tail
        const k = f * f
        // Stream widens slightly as it falls, with a gentle sway.
        const spread = 0.08 + k * 0.13
        const sway = Math.sin(t * 1.3 + f * 6) * 0.015
        arr[i * 3] = visible ? CENTER[0] + Math.cos(s.ang) * s.rad * spread + sway : 0
        arr[i * 3 + 1] = visible ? TOP - k * fallH : -50
        arr[i * 3 + 2] = visible ? CENTER[1] + Math.sin(s.ang) * s.rad * spread : 0
      }
      geo.attributes.position.needsUpdate = true
      pointMat.opacity = 0.85
    }

    mound.current.visible = grow > 0 && mix < 1
    mound.current.position.set(CENTER[0], BOWL.floor - 0.005 - mix * 0.05, CENTER[1])
    const ms = Math.max(0.001, (0.35 + grow * 0.65) * (1 - smooth(mix)))
    mound.current.scale.set(ms, Math.max(0.001, grow * (1 - smooth(mix))), ms)
    mound.current.rotation.y = mix * 3

    // Haze puffs bloom as the flour lands.
    const h = bell(p, 0.225, 0.26, 0.3, 0.345)
    haze.current.visible = h > 0.001
    hazeMat.opacity = h * 0.55
    haze.current.children.forEach((c, i) => {
      const a = (i / haze.current!.children.length) * Math.PI * 2 + t * 0.1
      const r = 0.55 + Math.sin(t * 0.5 + i) * 0.08 + h * 0.25
      c.position.set(Math.cos(a) * r, 0.75 + (i % 3) * 0.18 + h * 0.2, Math.sin(a) * r * 0.6)
      const sc = 0.9 + h * 0.7 + (i % 2) * 0.3
      c.scale.set(sc, sc * 0.7, 1)
    })
  })

  return (
    <>
      <points ref={points} geometry={geo} material={pointMat} frustumCulled={false} visible={false} />
      <mesh ref={mound} geometry={moundGeo} material={m.flour} visible={false} />
      <group ref={haze} visible={false}>
        {Array.from({ length: 7 }, (_, i) => (
          <sprite key={i} material={hazeMat} />
        ))}
      </group>
    </>
  )
}
