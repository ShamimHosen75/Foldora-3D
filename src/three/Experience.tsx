import { Suspense, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useThree } from '@react-three/fiber'
import { Environment, Lightformer, AdaptiveDpr } from '@react-three/drei'
import { CameraController } from './CameraController'
import { GlassBowl } from './GlassBowl'
import { Butter } from './Butter'
import { Egg } from './Egg'
import { Flour } from './Flour'
import { Dough } from './Dough'
import { Board } from './Board'
import { RollingPin } from './RollingPin'
import { Croissant } from './Croissant'
import { Oven, ovenMix } from './Oven'
import { FinalPresentation } from './FinalPresentation'
import { useStoryFrame } from './useStory'
import { PALETTE } from './materials'

export type Quality = 'high' | 'low'

/** Background, environment and key light all cross-fade into the oven. */
function Atmosphere() {
  const { scene } = useThree()
  const key = useRef<THREE.DirectionalLight>(null)
  const fill = useRef<THREE.HemisphereLight>(null)
  const colors = useMemo(
    () => ({ cream: new THREE.Color(PALETTE.cream), oven: new THREE.Color(PALETTE.oven), tmp: new THREE.Color() }),
    [],
  )

  useStoryFrame((p) => {
    const mix = ovenMix(p)
    colors.tmp.copy(colors.cream).lerp(colors.oven, mix)
    ;(scene.background as THREE.Color).copy(colors.tmp)
    scene.environmentIntensity = THREE.MathUtils.lerp(1, 0.3, mix)
    if (key.current) key.current.intensity = THREE.MathUtils.lerp(2.4, 0.35, mix)
    if (fill.current) fill.current.intensity = THREE.MathUtils.lerp(0.9, 0.05, mix)
  })

  return (
    <>
      <hemisphereLight ref={fill} args={['#fff6ea', '#d9c3a5', 0.9]} />
      <directionalLight ref={key} position={[-4, 7, 5]} intensity={2.4} color="#fff1dc" />
      <Environment resolution={256} frames={1}>
        {/* Soft studio: a big overhead softbox, two strip lights and a warm bounce. */}
        <Lightformer form="rect" intensity={2.2} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[10, 6, 1]} color="#fffaf2" />
        <Lightformer form="rect" intensity={3} position={[-6, 2, 3]} rotation-y={Math.PI / 2.5} scale={[2, 8, 1]} color="#fff3e2" />
        <Lightformer form="rect" intensity={1.6} position={[6, 2.5, -1]} rotation-y={-Math.PI / 2.2} scale={[2, 6, 1]} color="#ffe9cf" />
        <Lightformer form="ring" intensity={1.2} position={[2, 3, 6]} scale={3} color="#ffffff" />
        <Lightformer form="rect" intensity={0.7} position={[0, -2, 0]} rotation-x={-Math.PI / 2} scale={[12, 12, 1]} color="#e9d6bb" />
      </Environment>
    </>
  )
}

function World({ quality }: { quality: Quality }) {
  const low = quality === 'low'
  return (
    <>
      <CameraController />
      <Atmosphere />
      <GlassBowl />
      <Butter />
      <Egg />
      <Flour count={low ? 1800 : 4000} />
      <Board />
      <Dough />
      <RollingPin />
      <Croissant />
      <Oven steamCount={low ? 8 : 14} />
      <FinalPresentation crumbCount={low ? 60 : 110} />
    </>
  )
}

function ReadySignal({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0)
  useStoryFrame(() => {
    frames.current++
    // Wait a few frames so shaders are compiled before the veil lifts.
    if (frames.current === 4) onReady?.()
  })
  return null
}

export default function Experience({ quality, onReady, active = true }: { quality: Quality; onReady?: () => void; active?: boolean }) {
  return (
    <Canvas
      dpr={quality === 'high' ? [1, 2] : [1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      camera={{ fov: 30, near: 0.1, far: 60, position: [0, 2, 8] }}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1.0 }}
      onCreated={({ scene }) => {
        scene.background = new THREE.Color(PALETTE.cream)
      }}
    >
      <Suspense fallback={null}>
        <World quality={quality} />
        <ReadySignal onReady={onReady} />
      </Suspense>
      <AdaptiveDpr pixelated={false} />
    </Canvas>
  )
}
