import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { blobGeometry, BOWL } from './geometry'
import { getMaterials, PALETTE } from './materials'
import { Shadow, placeShadow } from './Shadow'
import { BOARD_TOP, beat, useStoryFrame } from './useStory'
import { easeInCubic, easeOutBack, easeOutCubic, lerp, smooth } from '../animations/sceneTransitions'

const BALL_R = 0.6
const BALL_SY = 0.86
const BUTTER_T = 0.03

export type SheetState = { H: number; A: number; B: number; pw: number }

/** Shape of the rolled dough sheet at a given progress. */
export const sheetState = (p: number): SheetState => {
  const land = beat(p, 'doughLand')
  const settle = smooth(Math.max(0, (land - 0.6) / 0.4))
  const r = beat(p, 'roll')
  const rs = smooth(r)
  const H0 = lerp(BALL_R * BALL_SY * 2 * 0.62, BALL_R * BALL_SY * 1.5, settle)
  return {
    H: lerp(H0, 0.075, rs),
    A: lerp(lerp(BALL_R * 1.05, BALL_R * 1.18, settle), 1.5, easeOutCubic(r)),
    B: lerp(lerp(BALL_R * 1.05, BALL_R * 1.18, settle), 1.0, easeOutCubic(r)),
    pw: lerp(2, 6, rs),
  }
}

/** Height of the dome surface above the board at world (x, z). */
export const domeHeight = (s: SheetState, x: number, z: number) => {
  const m = Math.pow(Math.abs(x / s.A) ** s.pw + Math.abs(z / s.B) ** s.pw, 1 / s.pw)
  return m >= 1 ? 0 : s.H * Math.pow(1 - m ** s.pw, 0.5)
}

const NX = 96
const NZ = 64

/** Laminated cross-section texture: alternating sheets of dough + butter. */
const laminateTexture = () => {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = PALETTE.dough
  g.fillRect(0, 0, 512, 256)
  const layers = 13
  for (let i = 0; i < layers; i++) {
    const y0 = 14 + (i / layers) * 228
    g.beginPath()
    for (let x = 0; x <= 512; x += 8) {
      const y = y0 + Math.sin(x * 0.02 + i) * 2.2 + Math.sin(x * 0.07 + i * 3) * 0.8
      if (x === 0) g.moveTo(x, y)
      else g.lineTo(x, y)
    }
    g.lineWidth = 5.5
    g.strokeStyle = '#EFC873'
    g.stroke()
    g.lineWidth = 1
    g.strokeStyle = 'rgba(150,100,50,0.25)'
    g.stroke()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/**
 * Dough in all its states: the ball forming in the bowl, the dome that is
 * rolled into a sheet, the letter fold around a butter sheet and the final
 * laminated block that is turned 90° — one continuous object on screen.
 */
export function Dough() {
  const ball = useRef<THREE.Mesh>(null)
  const sheet = useRef<THREE.Mesh>(null)
  const butterSheet = useRef<THREE.Mesh>(null)
  const block = useRef<THREE.Mesh>(null)
  const shadow = useRef<THREE.Mesh>(null)
  const m = getMaterials()

  const geos = useMemo(() => {
    const sheetGeo = new THREE.BufferGeometry()
    const count = (NX + 1) * (NZ + 1)
    sheetGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    const uv = new Float32Array(count * 2)
    const idx: number[] = []
    for (let j = 0; j <= NZ; j++)
      for (let i = 0; i <= NX; i++) {
        const k = j * (NX + 1) + i
        uv[k * 2] = (i / NX) * 2
        uv[k * 2 + 1] = (j / NZ) * 1.4
      }
    for (let j = 0; j < NZ; j++)
      for (let i = 0; i < NX; i++) {
        const a = j * (NX + 1) + i
        const b = a + NX + 1
        idx.push(a, b, a + 1, b, b + 1, a + 1)
      }
    sheetGeo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    sheetGeo.setIndex(idx)
    return {
      ball: blobGeometry(BALL_R, 0.025, 3.2, 4, 6),
      sheet: sheetGeo,
      butterSheet: new RoundedBoxGeometry(0.9, BUTTER_T, 1.78, 3, 0.012),
    }
  }, [])

  const blockMats = useMemo(() => {
    const lam = new THREE.MeshPhysicalMaterial({
      map: laminateTexture(),
      roughness: 0.6,
      sheen: 0.4,
      sheenColor: new THREE.Color('#fff1d6'),
    })
    const top = m.dough
    return [lam, lam, top, top, lam, lam]
  }, [m.dough])

  const blockGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])

  useStoryFrame((p, t) => {
    if (!ball.current || !sheet.current || !butterSheet.current || !block.current) return
    const mix = beat(p, 'mix')
    const lift = beat(p, 'doughLift')
    const land = beat(p, 'doughLand')

    /* ---------- ball: forms in the bowl, lifts out, drops on the board ---------- */
    const formed = easeOutBack(Math.min(1, Math.max(0, (mix - 0.25) / 0.75)), 1.2)
    ball.current.visible = formed > 0 && land < 0.6
    if (ball.current.visible) {
      const inBowlY = BOWL.floor + BALL_R * BALL_SY - 0.02
      const liftE = easeOutCubic(lift)
      const fallE = easeInCubic(Math.min(1, land / 0.6))
      const y = lerp(lerp(inBowlY, 2.1, liftE), BOARD_TOP + BALL_R * BALL_SY, fallE)
      ball.current.position.set(0, y, 0)
      const wob = (1 - mix) * Math.sin(mix * 30) * 0.06
      const stretch = lift > 0 && lift < 1 ? Math.sin(lift * Math.PI) * 0.08 : 0
      const s = Math.max(0.001, formed)
      ball.current.scale.set(s * (1 + wob - stretch * 0.5), s * BALL_SY * (1 - wob + stretch), s * (1 + wob - stretch * 0.5))
      ball.current.rotation.set(0, mix * 2.5 + lift * 0.8, Math.sin(t * 0.4) * 0.02)
    }

    // Contact shadow on the board, under ball → sheet → block.
    {
      const onBoard = smooth(Math.min(1, land / 0.6)) * (1 - smooth(beat(p, 'shape')))
      const s = sheetState(p)
      const ballY = ball.current.visible ? ball.current.position.y - BALL_R * BALL_SY : BOARD_TOP
      const folded = Math.max(smooth(beat(p, 'foldLeft')), smooth(beat(p, 'foldRight')) )
      const turned = smooth(beat(p, 'turn'))
      const w = lerp(s.A * 2.3, (2 * s.A) / 3 + 0.5, folded)
      const d = s.B * 2.4
      placeShadow(shadow.current, 0, 0.06, BOARD_TOP, ballY, lerp(w, d, turned), lerp(d, w, turned), onBoard * 0.9)
    }

    /* ---------- sheet: dome → rolled → letter-folded ---------- */
    const foldL = smooth(beat(p, 'foldLeft'))
    const foldR = smooth(beat(p, 'foldRight'))
    const turn = beat(p, 'turn')
    const showSheet = land >= 0.6 && turn <= 0
    sheet.current.visible = showSheet
    if (showSheet) {
      const s = sheetState(p)
      const pos = geos.sheet.attributes.position as THREE.BufferAttribute
      const arr = pos.array as Float32Array
      const hL = -s.A / 3
      const hR = s.A / 3
      const thL = foldL * Math.PI
      const thR = foldR * Math.PI
      const pivotL = s.H + BUTTER_T / 2
      const pivotR = 1.5 * s.H + BUTTER_T / 2
      // Landing squash bounce.
      const impact = land < 1 ? Math.sin(Math.min(1, (land - 0.6) / 0.4) * Math.PI) * 0.12 : 0
      for (let j = 0; j <= NZ; j++) {
        for (let i = 0; i <= NX; i++) {
          const k = j * (NX + 1) + i
          // Map the square grid onto a superellipse footprint.
          const sx = (i / NX) * 2 - 1
          const sz = (j / NZ) * 2 - 1
          const mm = Math.max(Math.abs(sx), Math.abs(sz))
          let X = 0
          let Z = 0
          if (mm > 1e-6) {
            const dx = sx / mm
            const dz = sz / mm
            const kk = Math.pow(Math.abs(dx) ** s.pw + Math.abs(dz) ** s.pw, -1 / s.pw)
            X = dx * kk * mm * s.A * (1 + impact * 0.5)
            Z = dz * kk * mm * s.B * (1 + impact * 0.5)
          }
          let Y = s.H * (1 - impact) * Math.pow(Math.max(0, 1 - mm ** s.pw), 0.5)
          // Left third folds over the centre (around a hinge at x = -A/3).
          if (X < hL && thL > 0) {
            const dx = X - hL
            const dy = Y - pivotL
            X = hL + dx * Math.cos(thL) + dy * Math.sin(thL)
            Y = pivotL - dx * Math.sin(thL) + dy * Math.cos(thL)
          } else if (X > hR && thR > 0) {
            const dx = X - hR
            const dy = Y - pivotR
            X = hR + dx * Math.cos(thR) - dy * Math.sin(thR)
            Y = pivotR + dx * Math.sin(thR) + dy * Math.cos(thR)
          }
          arr[k * 3] = X
          arr[k * 3 + 1] = BOARD_TOP + Y + 0.002
          arr[k * 3 + 2] = Z
        }
      }
      pos.needsUpdate = true
      geos.sheet.computeVertexNormals()
      geos.sheet.computeBoundingSphere()
    }

    /* ---------- butter sheet dropped onto the dough before folding ---------- */
    const bs = beat(p, 'butterSheet')
    butterSheet.current.visible = bs > 0 && turn <= 0
    if (butterSheet.current.visible) {
      const s = sheetState(p)
      const fe = easeInCubic(bs)
      butterSheet.current.position.set(0, lerp(2.2, BOARD_TOP + s.H + BUTTER_T / 2, fe), 0)
      butterSheet.current.rotation.set(lerp(0.4, 0, fe), lerp(-0.6, 0, fe), 0)
    }

    /* ---------- laminated block, turned 90° to show its layers ---------- */
    const shape = beat(p, 'shape')
    block.current.visible = turn > 0 && shape <= 0
    if (block.current.visible) {
      const s = sheetState(p)
      const h = 3 * s.H + BUTTER_T
      const te = smooth(turn)
      block.current.scale.set((2 * s.A) / 3 - 0.04, h, 2 * s.B - 0.06)
      block.current.position.set(0, BOARD_TOP + h / 2 + Math.sin(te * Math.PI) * 0.25, 0)
      block.current.rotation.set(0, te * (Math.PI / 2), 0)
    }
  })

  return (
    <>
      <mesh ref={ball} geometry={geos.ball} material={m.dough} visible={false} />
      <mesh ref={sheet} geometry={geos.sheet} material={m.dough} visible={false} frustumCulled={false} />
      <mesh ref={butterSheet} geometry={geos.butterSheet} material={m.butter} visible={false} />
      <mesh ref={block} geometry={blockGeo} material={blockMats} visible={false} />
      <Shadow ref={shadow} />
    </>
  )
}
