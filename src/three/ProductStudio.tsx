import { useMemo } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { buildCroissant, plateGeometry } from './geometry'
import { createPastryMaterial, getMaterials } from './materials'
import { Shadow } from './Shadow'
import { rand } from '../animations/sceneTransitions'

/**
 * Asset studio (open with ?product=<id>): renders each signature bake with the
 * same procedural pastry shader as the story, on a cream set. Screenshots of
 * these renders become the product imagery in public/assets/renders.
 */

/** Adds an aRidge attribute so non-croissant shapes brown like the croissant. */
const withRidge = (g: THREE.BufferGeometry, fn: (v: THREE.Vector3, n: THREE.Vector3) => number) => {
  const p = g.attributes.position as THREE.BufferAttribute
  const nAttr = g.attributes.normal as THREE.BufferAttribute
  const r = new Float32Array(p.count)
  const v = new THREE.Vector3()
  const n = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    n.fromBufferAttribute(nAttr, i)
    r[i] = Math.min(1, Math.max(0, fn(v, n)))
  }
  g.setAttribute('aRidge', new THREE.BufferAttribute(r, 1))
  return g
}

const Croissant = () => {
  const geo = useMemo(() => buildCroissant(1), [])
  const mat = useMemo(() => createPastryMaterial(1), [])
  mat.clearcoat = 0.55
  return <mesh geometry={geo} material={mat} position={[0, 0.29, 0]} />
}

const Almonds = () => {
  const { geo, mat, mats } = useMemo(() => {
    const g = new THREE.SphereGeometry(0.11, 16, 8)
    g.scale(1, 0.12, 0.62)
    const m = new THREE.MeshStandardMaterial({ color: '#efdcb4', roughness: 0.55 })
    const list = Array.from({ length: 36 }, (_, i) => {
      const x = (rand(i) - 0.5) * 1.6
      const ax = Math.abs(x / 1.25)
      const top = 0.29 + 0.46 * 0.92 * Math.pow(Math.max(0, 1 - ax ** 2.4), 0.62) - 0.02
      const m4 = new THREE.Matrix4().compose(
        new THREE.Vector3(x, top, (rand(i * 2) - 0.5) * 0.35 + ax * ax * 0.5),
        new THREE.Quaternion().setFromEuler(new THREE.Euler((rand(i * 3) - 0.5) * 0.8, rand(i * 4) * 6, (rand(i * 5) - 0.5) * 0.8)),
        new THREE.Vector3(1, 1, 1),
      )
      return m4
    })
    return { geo: g, mat: m, mats: list }
  }, [])
  return (
    <instancedMesh
      args={[geo, mat, mats.length]}
      ref={(im) => {
        if (!im) return
        mats.forEach((m, i) => im.setMatrixAt(i, m))
        im.instanceMatrix.needsUpdate = true
      }}
    />
  )
}

const PainAuChocolat = () => {
  const { geo, mat, choc } = useMemo(() => {
    const g = new RoundedBoxGeometry(2.1, 0.62, 1.05, 8, 0.28)
    withRidge(g, (v, n) => 0.35 + n.y * 0.45 + Math.sin(v.x * 16) * 0.12)
    const m = createPastryMaterial(1)
    m.clearcoat = 0.5
    m.bumpScale = 0.35
    const c = new THREE.MeshStandardMaterial({ color: '#3a1a10', roughness: 0.35 })
    return { geo: g, mat: m, choc: c }
  }, [])
  return (
    <group position={[0, 0.31, 0]}>
      <mesh geometry={geo} material={mat} />
      {[-1, 1].map((s) =>
        [-0.18, 0.12].map((y) => (
          <mesh key={`${s}${y}`} material={choc} position={[s * 1.02, y * 0.6, y]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.07, 0.1, 6, 12]} />
          </mesh>
        )),
      )}
    </group>
  )
}

const Danish = () => {
  const { ring, mat, cream, bits, bitMat } = useMemo(() => {
    const pts: THREE.Vector2[] = []
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2
      pts.push(new THREE.Vector2(0.78 + Math.cos(a) * 0.32, 0.3 + Math.sin(a) * 0.26 * (Math.sin(a) < 0 ? 0.7 : 1)))
    }
    const g = new THREE.LatheGeometry(pts, 96)
    // Scalloped, pinwheel-like rim.
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const z = p.getZ(i)
      const a = Math.atan2(z, x)
      const k = 1 + Math.sin(a * 8) * 0.05
      p.setXYZ(i, x * k, p.getY(i) * (1 + Math.sin(a * 8 + 1) * 0.06), z * k)
    }
    g.computeVertexNormals()
    withRidge(g, (v, n) => 0.4 + n.y * 0.4 + Math.sin(Math.atan2(v.z, v.x) * 8) * 0.25)
    const m = createPastryMaterial(1)
    m.clearcoat = 0.6
    const c = new THREE.MeshPhysicalMaterial({ color: '#8fa64a', roughness: 0.3, clearcoat: 0.6, sheen: 0.4, sheenColor: new THREE.Color('#d8f08a') })
    const b = new THREE.DodecahedronGeometry(0.045, 0)
    const bm = new THREE.MeshStandardMaterial({ color: '#6e8a2e', roughness: 0.6 })
    return { ring: g, mat: m, cream: c, bits: b, bitMat: bm }
  }, [])
  return (
    <group>
      <mesh geometry={ring} material={mat} />
      <mesh material={mat} position={[0, 0.08, 0]} scale={[1, 0.18, 1]}>
        <cylinderGeometry args={[0.85, 0.9, 1, 64]} />
      </mesh>
      <mesh material={cream} position={[0, 0.3, 0]} scale={[1, 0.22, 1]}>
        <sphereGeometry args={[0.62, 48, 24]} />
      </mesh>
      {Array.from({ length: 22 }, (_, i) => {
        const a = rand(i) * Math.PI * 2
        const r = Math.sqrt(rand(i * 3)) * 0.5
        return <mesh key={i} geometry={bits} material={bitMat} position={[Math.cos(a) * r, 0.42 - r * 0.1, Math.sin(a) * r]} rotation={[rand(i * 4) * 3, rand(i * 5) * 3, 0]} />
      })}
    </group>
  )
}

const CinnamonRoll = () => {
  const { geo, mat, glaze } = useMemo(() => {
    const pts: THREE.Vector3[] = []
    const turns = 3.4
    for (let i = 0; i <= 300; i++) {
      const t = i / 300
      const a = t * turns * Math.PI * 2
      const r = 0.12 + t * 0.78
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r))
    }
    const curve = new THREE.CatmullRomCurve3(pts)
    const g = new THREE.TubeGeometry(curve, 600, 0.17, 24, false)
    g.scale(1, 2.0, 1)
    g.translate(0, 0.34, 0)
    withRidge(g, (v, n) => 0.25 + n.y * 0.55 + (Math.hypot(v.x, v.z) > 0.8 ? 0.2 : 0))
    const m = createPastryMaterial(1)
    m.clearcoat = 0.9
    m.clearcoatRoughness = 0.15
    const gl = new THREE.MeshPhysicalMaterial({ color: '#f6ead6', roughness: 0.25, transmission: 0.3, thickness: 0.05, transparent: true, opacity: 0.85 })
    return { geo: g, mat: m, glaze: gl }
  }, [])
  return (
    <group>
      <mesh geometry={geo} material={mat} />
      <mesh material={glaze} position={[0.1, 0.66, 0.05]} scale={[1, 0.07, 0.9]}>
        <sphereGeometry args={[0.5, 32, 16]} />
      </mesh>
    </group>
  )
}

const ButterPastry = () => {
  const { geo, mat } = useMemo(() => {
    const g = new RoundedBoxGeometry(1.45, 0.62, 1.45, 8, 0.22)
    // Fold the four corners in towards the centre like a kouign-amann.
    const p = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const y = p.getY(i)
      const z = p.getZ(i)
      const corner = Math.abs(x * z) * 1.6
      const lift = y > 0 ? corner * 0.35 : 0
      p.setXYZ(i, x * (1 - corner * 0.12), y + lift - (y > 0 ? Math.hypot(x, z) * 0.08 : 0), z * (1 - corner * 0.12))
    }
    g.computeVertexNormals()
    withRidge(g, (v, n) => 0.45 + n.y * 0.4 + Math.abs(v.x * v.z) * 0.6 + Math.sin(v.y * 40) * 0.1)
    const m = createPastryMaterial(1)
    m.clearcoat = 0.85
    m.clearcoatRoughness = 0.1
    m.uniforms.uDeep.value.set('#7a3208')
    m.bumpScale = 0.3
    return { geo: g, mat: m }
  }, [])
  return <mesh geometry={geo} material={mat} position={[0, 0.31, 0]} rotation={[0, Math.PI / 4, 0]} />
}

const MODELS: Record<string, { node: React.ReactNode; plate?: boolean; cam: [number, number, number]; scale?: number }> = {
  'butter-croissant': { node: <Croissant />, plate: true, cam: [0.4, 3.2, 5.4] },
  'almond-croissant': {
    node: (
      <>
        <Croissant />
        <Almonds />
      </>
    ),
    plate: true,
    cam: [-0.6, 3.6, 5.0],
  },
  'pain-au-chocolat': { node: <PainAuChocolat />, plate: true, cam: [1.2, 2.9, 5.0] },
  'pistachio-danish': { node: <Danish />, plate: true, cam: [0.2, 3.6, 4.6] },
  'cinnamon-roll': { node: <CinnamonRoll />, plate: true, cam: [0.3, 3.5, 4.6] },
  'butter-pastry': { node: <ButterPastry />, plate: true, cam: [0.6, 3.1, 4.6] },
}

function Plate() {
  const geo = useMemo(plateGeometry, [])
  return (
    <mesh geometry={geo} material={getMaterials().plate} position={[0, -0.06, 0]}>
      <group position={[0.1, 0, 0.15]} scale={[4.6, 1, 4.4]}>
        <Shadow opacity={0.4} />
      </group>
    </mesh>
  )
}

export default function ProductStudio({ id }: { id: string }) {
  const model = MODELS[id] ?? MODELS['butter-croissant']
  return (
    <Canvas
      dpr={2}
      camera={{ fov: 28, position: model.cam.map((v) => v * 1.12) as [number, number, number], near: 0.1, far: 50 }}
      gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping, preserveDrawingBuffer: true }}
      onCreated={({ scene, camera }) => {
        scene.background = new THREE.Color('#EFE7DA')
        camera.lookAt(0, 0.25, 0)
      }}
    >
      <hemisphereLight args={['#fff6ea', '#d9c3a5', 0.9]} />
      <directionalLight position={[-4, 7, 5]} intensity={2.2} color="#fff1dc" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 6, 1]} color="#fffaf2" />
        <Lightformer form="rect" intensity={3} position={[-6, 2, 3]} rotation-y={Math.PI / 2.5} scale={[2, 8, 1]} color="#fff3e2" />
        <Lightformer form="rect" intensity={1.6} position={[6, 2.5, -1]} rotation-y={-Math.PI / 2.2} scale={[2, 6, 1]} color="#ffe9cf" />
      </Environment>
      <group position={[0, 0.06, 0]}>{model.node}</group>
      {model.plate && <Plate />}
    </Canvas>
  )
}
