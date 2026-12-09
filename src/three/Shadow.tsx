import { forwardRef, useMemo } from 'react'
import * as THREE from 'three'

let tex: THREE.Texture | null = null
const shadowTexture = () => {
  if (tex) return tex
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  // alphaMap samples the green channel: white = opaque shadow, black = none.
  g.fillStyle = '#000'
  g.fillRect(0, 0, 128, 128)
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, '#fff')
  grad.addColorStop(0.35, 'rgb(184,184,184)')
  grad.addColorStop(0.7, 'rgb(56,56,56)')
  grad.addColorStop(1, '#000')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  tex = new THREE.CanvasTexture(c)
  return tex
}

const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)

/**
 * Soft contact shadow: a blurred blob on the surface below an object.
 * Driven imperatively — callers set position / scale / material.opacity.
 */
export const Shadow = forwardRef<THREE.Mesh, { color?: string; opacity?: number }>(function Shadow(
  { color = '#4a2a18', opacity = 0.4 },
  ref,
) {
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color,
        alphaMap: shadowTexture(),
        transparent: true,
        opacity,
        depthWrite: false,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    [color, opacity],
  )
  return <mesh ref={ref} geometry={geo} material={mat} renderOrder={1} />
})

/** Helper: place a shadow under (x, z) on a surface at `surfaceY` for an object at height `y`. */
export const placeShadow = (
  m: THREE.Mesh | null,
  x: number,
  z: number,
  surfaceY: number,
  y: number,
  sx: number,
  sz: number,
  strength = 1,
) => {
  if (!m) return
  const h = Math.max(0, y - surfaceY)
  const spread = 1 + h * 0.35
  m.position.set(x, surfaceY + 0.003, z)
  m.scale.set(sx * spread, 1, sz * spread)
  ;(m.material as THREE.MeshBasicMaterial).opacity = (strength * 0.55) / (1 + h * 0.9)
  m.visible = strength > 0.001
}
