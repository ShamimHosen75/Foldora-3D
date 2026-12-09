import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { glowTexture, puffTexture } from './textures'
import { beat, useStoryFrame } from './useStory'
import { bell, rand, smooth } from '../animations/sceneTransitions'

export const RACK_Y = 0.42

/** 0 = bright studio, 1 = fully inside the dark oven. */
export const ovenMix = (p: number) => smooth(beat(p, 'darken')) * (1 - smooth(beat(p, 'lighten')))

const W = 3.4
const D = 2.4
const H = 2.9

/**
 * Cinematic oven interior: brushed steel walls, wire rack, blackened tray,
 * glowing elements, amber heat glow and rising steam.
 */
export function Oven({ steamCount = 14 }: { steamCount?: number }) {
  const group = useRef<THREE.Group>(null)
  const topLight = useRef<THREE.PointLight>(null)
  const backLight = useRef<THREE.PointLight>(null)
  const rimLight = useRef<THREE.SpotLight>(null)
  const glow = useRef<THREE.Sprite>(null)
  const steam = useRef<THREE.Group>(null)

  const mats = useMemo(() => {
    const wall = new THREE.MeshStandardMaterial({ color: '#3a2219', roughness: 0.42, metalness: 0.75, transparent: true })
    const rail = new THREE.MeshStandardMaterial({ color: '#6b5546', roughness: 0.3, metalness: 1, transparent: true })
    const rod = new THREE.MeshStandardMaterial({ color: '#9a8574', roughness: 0.25, metalness: 1, transparent: true })
    const tray = new THREE.MeshStandardMaterial({ color: '#2a1d17', roughness: 0.35, metalness: 0.85, transparent: true })
    const element = new THREE.MeshStandardMaterial({
      color: '#3a1a0c',
      emissive: new THREE.Color('#ff6a1a'),
      emissiveIntensity: 0,
      roughness: 0.5,
      transparent: true,
    })
    const glowM = new THREE.SpriteMaterial({ map: glowTexture(), transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending })
    const steamM = new THREE.SpriteMaterial({ map: puffTexture(), color: '#fff3e6', transparent: true, depthWrite: false, opacity: 0 })
    return { wall, rail, rod, tray, element, glowM, steamM }
  }, [])

  const geos = useMemo(() => {
    // Zig-zag heating element as a smooth tube.
    const pts: THREE.Vector3[] = []
    const n = 7
    for (let i = 0; i <= n; i++) {
      const x = -W * 0.8 + (i / n) * W * 1.6
      pts.push(new THREE.Vector3(x, 0, i % 2 ? -D * 0.6 : D * 0.35))
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.15)
    return {
      element: new THREE.TubeGeometry(curve, 200, 0.03, 10, false),
      rod: new THREE.CylinderGeometry(0.014, 0.014, W * 1.9, 8),
      rail: new THREE.BoxGeometry(0.06, 0.035, D * 2),
    }
  }, [])

  const steamSeeds = useMemo(
    () => Array.from({ length: steamCount }, (_, i) => ({ x: (rand(i * 2.3) - 0.5) * 2.2, z: (rand(i * 5.1) - 0.5) * 0.8, ph: rand(i * 9.7), s: 0.7 + rand(i) * 0.8 })),
    [steamCount],
  )
  const steamMats = useMemo(() => steamSeeds.map(() => mats.steamM.clone()), [steamSeeds, mats])

  useStoryFrame((p, t) => {
    const g = group.current
    if (!g) return
    const mix = ovenMix(p)
    const inT = smooth(beat(p, 'ovenIn')) * (1 - smooth(beat(p, 'ovenOut')))
    g.visible = inT > 0.001
    const bake = smooth(beat(p, 'bake'))
    const heat = Math.max(inT * 0.35, bake) * inT
    const flicker = 1 + Math.sin(t * 7.3) * 0.03 + Math.sin(t * 13.1) * 0.02

    for (const m of [mats.wall, mats.rail, mats.rod, mats.tray, mats.element]) m.opacity = inT
    mats.element.emissiveIntensity = heat * 3.2 * flicker
    g.position.y = (1 - inT) * -0.4
    g.scale.setScalar(1 + (1 - inT) * 0.08)

    if (topLight.current) topLight.current.intensity = mix * (1.4 + heat * 3.6) * flicker
    if (backLight.current) backLight.current.intensity = mix * (0.8 + heat * 2.2)
    if (rimLight.current) rimLight.current.intensity = mix * (6 + heat * 9)
    if (glow.current) {
      mats.glowM.opacity = inT * (0.12 + heat * 0.22) * flicker
      glow.current.scale.set(6 + heat * 1.5, 3.6 + heat, 1)
    }

    // Steam: soft wisps curling up off the pastry as it bakes.
    const st = bell(p, 0.75, 0.79, 0.84, 0.865)
    if (steam.current) {
      steam.current.visible = st > 0.001
      steam.current.children.forEach((c, i) => {
        const s = steamSeeds[i]
        const life = (s.ph + t * 0.12) % 1
        c.position.set(s.x + Math.sin(t * 0.8 + i) * 0.15 * life, RACK_Y + 0.6 + life * 1.8, s.z)
        const sc = s.s * (0.4 + life * 1.1)
        c.scale.set(sc, sc * 1.3, 1)
        const sm = (c as THREE.Sprite).material
        sm.rotation = life * 0.8 + i
        sm.opacity = st * 0.3 * Math.sin(life * Math.PI)
      })
    }
  })

  const rods = Array.from({ length: 13 }, (_, i) => -D * 0.85 + (i / 12) * D * 1.7)

  return (
    <>
      {/* Lights live outside the fading group so they never get culled. */}
      <pointLight ref={topLight} position={[0, 2.3, 0.6]} color="#ffb878" intensity={0} distance={9} decay={1.6} />
      <pointLight ref={backLight} position={[0, 0.9, -2]} color="#ff9a52" intensity={0} distance={7} decay={1.8} />
      <spotLight ref={rimLight} position={[-2.5, 3.2, 2.5]} angle={0.5} penumbra={1} color="#ffc27a" intensity={0} distance={12} decay={1.5} />
      <group ref={group} visible={false}>
        {/* Back + side walls */}
        <mesh material={mats.wall} position={[0, H - 0.4, -D]}>
          <planeGeometry args={[W * 5, H * 3]} />
        </mesh>
        <mesh material={mats.wall} position={[-W, H - 0.4, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[D * 2, H * 3]} />
        </mesh>
        <mesh material={mats.wall} position={[W, H - 0.4, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[D * 2, H * 3]} />
        </mesh>
        <mesh material={mats.wall} position={[0, -0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[W * 2.4, D * 2]} />
        </mesh>
        {/* Shelf rails on the side walls */}
        {[RACK_Y - 0.06, 1.35, 2.25].map((y) =>
          [-1, 1].map((sx) => <mesh key={`${y}${sx}`} geometry={geos.rail} material={mats.rail} position={[sx * (W - 0.03), y, 0]} />),
        )}
        {/* Wire rack */}
        {rods.map((z) => (
          <mesh key={z} geometry={geos.rod} material={mats.rod} position={[0, RACK_Y - 0.02, z]} rotation={[0, 0, Math.PI / 2]} />
        ))}
        {/* Baking tray */}
        <mesh material={mats.tray} position={[0, RACK_Y + 0.015, 0]}>
          <boxGeometry args={[3.6, 0.03, 2.2]} />
        </mesh>
        <mesh material={mats.tray} position={[0, RACK_Y + 0.04, -1.1]}>
          <boxGeometry args={[3.6, 0.08, 0.03]} />
        </mesh>
        {/* Heating elements */}
        <mesh geometry={geos.element} material={mats.element} position={[0, H + 0.1, -0.3]} />
        <sprite ref={glow} material={mats.glowM} position={[0, 1.3, -D + 0.1]} />
        <group ref={steam}>
          {steamMats.map((m, i) => (
            <sprite key={i} material={m} />
          ))}
        </group>
      </group>
    </>
  )
}
