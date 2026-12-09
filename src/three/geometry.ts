import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { rand } from '../animations/sceneTransitions'

const V2 = (x: number, y: number) => new THREE.Vector2(x, y)

/* ------------------------------------------------------------------ */
/* Glass mixing bowl: thick-walled lathe with a rolled rim            */
/* ------------------------------------------------------------------ */
export const BOWL = { rim: 1.38, height: 1.02, floor: 0.09, wall: 0.055 }

export const bowlGeometry = () => {
  const { rim, height, floor, wall } = BOWL
  const pts: THREE.Vector2[] = []
  const outer = (t: number) => {
    // Flat foot that sweeps into a gently flared wall.
    const r = 0.6 + (rim - 0.6) * Math.pow(t, 0.72)
    const y = height * (1 - Math.pow(1 - t, 1.9)) * 0.98
    return [r, y] as const
  }
  pts.push(V2(0.0001, 0))
  pts.push(V2(0.5, 0))
  pts.push(V2(0.57, 0.006))
  for (let i = 0; i <= 40; i++) {
    const [r, y] = outer(i / 40)
    pts.push(V2(r, y))
  }
  // Rolled lip.
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI
    pts.push(V2(rim - wall / 2 + Math.cos(a) * (wall / 2 + 0.006), height * 0.98 + Math.sin(a) * 0.022))
  }
  for (let i = 40; i >= 0; i--) {
    const [r, y] = outer(i / 40)
    pts.push(V2(Math.max(0.0001, r - wall - (1 - i / 40) * 0.02), Math.max(floor, y + (i === 0 ? floor : 0.012))))
  }
  pts.push(V2(0.0001, floor))
  const g = new THREE.LatheGeometry(pts, 128)
  g.computeVertexNormals()
  return g
}

/** Inner radius of the bowl at height y (used to keep things inside it). */
export const bowlInnerRadius = (y: number) => {
  const t = 1 - Math.pow(1 - Math.min(1, Math.max(0, y / BOWL.height)), 1 / 1.9)
  return 0.6 + (BOWL.rim - 0.6) * Math.pow(t, 0.72) - BOWL.wall - 0.04
}

/* ------------------------------------------------------------------ */
/* Egg: true ovoid with a jagged crack line split into two shells       */
/* ------------------------------------------------------------------ */
export const EGG = { h: 0.34, w: 0.245 }

const eggPoint = (t: number, th: number, out: THREE.Vector3) => {
  // t: 0 bottom pole .. PI top pole.
  const y = -Math.cos(t) * EGG.h
  const r = Math.sin(t) * EGG.w * (1 + 0.13 * Math.cos(t))
  return out.set(Math.cos(th) * r, y, Math.sin(th) * r)
}

/** Polar angle of the crack line for a given azimuth: a hand-cracked zigzag. */
const crackAt = (th: number) => {
  const teeth = 9
  const f = (th / (Math.PI * 2)) * teeth
  const tri = Math.abs((f % 1) - 0.5) * 2 // 0..1 sawtooth
  return Math.PI * 0.56 + (tri - 0.5) * 0.22 + (rand(Math.floor(f)) - 0.5) * 0.08
}

export const eggShellGeometry = (part: 'whole' | 'top' | 'bottom') => {
  const cols = 72
  const rows = 40
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  const p = new THREE.Vector3()
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const th = (i / cols) * Math.PI * 2
      const c = crackAt(i === cols ? 0 : th)
      const v = j / rows
      let t: number
      if (part === 'whole') t = v * Math.PI
      else if (part === 'bottom') t = v * c
      else t = c + v * (Math.PI - c)
      eggPoint(Math.min(Math.PI - 1e-4, Math.max(1e-4, t)), th, p)
      pos.push(p.x, p.y, p.z)
      uv.push(i / cols, t / Math.PI)
    }
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const a = j * (cols + 1) + i
      const b = a + cols + 1
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

/* ------------------------------------------------------------------ */
/* Organic blobs: dough ball, yolk, egg white                          */
/* ------------------------------------------------------------------ */
export const blobGeometry = (radius: number, amp: number, freq: number, seed = 1, detail = 6) => {
  // Polyhedra are non-indexed; weld so normals are smooth rather than faceted.
  const base = new THREE.IcosahedronGeometry(radius, detail)
  base.deleteAttribute('normal')
  base.deleteAttribute('uv')
  const g = mergeVertices(base)
  base.dispose()
  const p = g.attributes.position as THREE.BufferAttribute
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const n = v.clone().normalize()
    const d =
      Math.sin(n.x * freq + seed) * Math.cos(n.y * freq * 1.3 + seed * 2) * Math.sin(n.z * freq * 0.8 + seed * 3) +
      0.5 * Math.sin(n.x * freq * 2.1 + seed * 5) * Math.sin(n.z * freq * 1.7)
    v.addScaledVector(n, d * amp * radius)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

/** Egg white puddle: soft-edged disc with a meniscus. */
export const puddleGeometry = (r: number) => {
  const pts: THREE.Vector2[] = []
  for (let i = 0; i <= 24; i++) {
    const t = i / 24
    pts.push(V2(Math.max(0.0001, r * Math.sin((t * Math.PI) / 2)), 0.05 * Math.cos((t * Math.PI) / 2) ** 0.6))
  }
  pts.reverse()
  return new THREE.LatheGeometry(pts, 64)
}

/** Flour mound: a soft cone of powder. */
export const moundGeometry = () => {
  const pts: THREE.Vector2[] = []
  for (let i = 0; i <= 30; i++) {
    const r = (i / 30) * 0.66
    const y = 0.42 * Math.pow(1 - (r / 0.66) ** 2, 1.35) + 0.01
    pts.push(V2(Math.max(0.0001, r), y))
  }
  pts.reverse()
  const g = new THREE.LatheGeometry(pts, 72)
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const z = p.getZ(i)
    const y = p.getY(i)
    const n = Math.sin(x * 23 + z * 7) * Math.cos(z * 19 - x * 5) * 0.012
    p.setY(i, Math.max(0, y + n))
  }
  g.computeVertexNormals()
  return g
}

/* ------------------------------------------------------------------ */
/* Rolling pin: barrel + turned handles                                */
/* ------------------------------------------------------------------ */
export const rollingPinGeometry = () => {
  const pts: THREE.Vector2[] = []
  const L = 1.35 // half length of barrel
  const R = 0.2
  // Profile along the pin's axis (we lathe around Y, then rotate to X).
  const add = (r: number, y: number) => pts.push(V2(Math.max(0.0001, r), y))
  add(0.0001, -2.35)
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2)
    add(0.085 * Math.sin(a) + 0.0001, -2.35 + 0.085 * (1 - Math.cos(a)))
  }
  add(0.095, -2.1)
  add(0.08, -1.75)
  add(0.066, -1.55)
  add(0.07, -1.46)
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2)
    add(R - 0.03 + 0.03 * Math.sin(a), -L - 0.03 + 0.03 * Math.sin(a) + 0.0)
  }
  add(R, -L + 0.02)
  add(R, L - 0.02)
  for (let i = 10; i >= 0; i--) {
    const a = (i / 10) * (Math.PI / 2)
    add(R - 0.03 + 0.03 * Math.sin(a), L + 0.03 - 0.03 * Math.sin(a))
  }
  add(0.07, 1.46)
  add(0.066, 1.55)
  add(0.08, 1.75)
  add(0.095, 2.1)
  for (let i = 8; i >= 0; i--) {
    const a = (i / 8) * (Math.PI / 2)
    add(0.085 * Math.sin(a) + 0.0001, 2.35 - 0.085 * (1 - Math.cos(a)))
  }
  add(0.0001, 2.35)
  const g = new THREE.LatheGeometry(pts, 64)
  g.rotateZ(Math.PI / 2)
  g.computeVertexNormals()
  return g
}

/* ------------------------------------------------------------------ */
/* Croissant: crescent of rolled, layered lobes                        */
/* ------------------------------------------------------------------ */
export type CroissantShape = {
  /** Half length of the crescent (along x). */
  length: number
  /** Max cross-section radius. */
  girth: number
  /** Curl of the horns toward the viewer. 0 = straight. */
  curl: number
  /** Number of visible rolled lobes. */
  lobes: number
}

export const DEFAULT_CROISSANT: CroissantShape = { length: 1.25, girth: 0.46, curl: 0.62, lobes: 7 }

/**
 * Builds (or updates in place) the croissant surface.
 * `form` 0 → straight flat strip of dough, 1 → fully rolled crescent.
 */
export const buildCroissant = (form: number, shape = DEFAULT_CROISSANT, target?: THREE.BufferGeometry) => {
  const U = 180
  const S = 56
  const count = (U + 1) * (S + 1)
  const g = target ?? new THREE.BufferGeometry()
  let pos = g.getAttribute('position') as THREE.BufferAttribute | undefined
  let ridge = g.getAttribute('aRidge') as THREE.BufferAttribute | undefined
  if (!pos) {
    pos = new THREE.BufferAttribute(new Float32Array(count * 3), 3)
    ridge = new THREE.BufferAttribute(new Float32Array(count), 1)
    const uvs = new Float32Array(count * 2)
    const idx: number[] = []
    for (let i = 0; i <= U; i++)
      for (let j = 0; j <= S; j++) {
        const k = i * (S + 1) + j
        uvs[k * 2] = i / U
        uvs[k * 2 + 1] = j / S
      }
    for (let i = 0; i < U; i++)
      for (let j = 0; j < S; j++) {
        const a = i * (S + 1) + j
        const b = a + S + 1
        idx.push(a, a + 1, b, b, a + 1, b + 1)
      }
    g.setAttribute('position', pos)
    g.setAttribute('aRidge', ridge!)
    g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
    g.setIndex(idx)
  }
  const f = Math.min(1, Math.max(0, form))
  const fe = f * f * (3 - 2 * f)
  const curl = shape.curl * fe
  const L = shape.length * (0.82 + 0.18 * fe)
  const arr = pos.array as Float32Array
  const rArr = ridge!.array as Float32Array
  const c = new THREE.Vector3()
  const c2 = new THREE.Vector3()
  const T = new THREE.Vector3()
  const N = new THREE.Vector3()
  const B = new THREE.Vector3()
  const up = new THREE.Vector3(0, 1, 0)

  const center = (u: number, out: THREE.Vector3) => {
    const x = (u - 0.5) * 2 // -1..1
    // Crescent: horns sweep toward +z (viewer) and droop slightly.
    return out.set(x * L, -Math.pow(Math.abs(x), 2.2) * 0.22 * fe, Math.pow(Math.abs(x), 1.9) * curl * L * 0.85)
  }

  for (let i = 0; i <= U; i++) {
    const u = i / U
    const x = (u - 0.5) * 2
    center(u, c)
    center(Math.min(1, u + 0.002), c2)
    const cPrev = new THREE.Vector3()
    center(Math.max(0, u - 0.002), cPrev)
    T.subVectors(c2, cPrev).normalize()
    B.crossVectors(T, up).normalize()
    N.crossVectors(B, T).normalize()

    // Envelope: fat belly tapering to pointed horns.
    const ax = Math.abs(x)
    const envRolled = Math.pow(Math.max(0, 1 - Math.pow(ax, 2.4)), 0.62)
    const envFlat = Math.pow(Math.max(0, 1 - Math.pow(ax, 8)), 0.3)
    const env = envFlat + (envRolled - envFlat) * fe

    for (let j = 0; j <= S; j++) {
      const phi = (j / S) * Math.PI * 2
      const cphi = Math.cos(phi)
      const sphi = Math.sin(phi)
      // Diagonal rolled bands: phase slants with the cross-section angle, mirrored per side.
      const side = x < 0 ? -1 : 1
      const phase = ax * shape.lobes * Math.PI * 0.5 + side * phi * 0.16 + 0.35
      const band = Math.pow(Math.abs(Math.cos(phase)), 0.55)
      const lobe = 1 - fe * 0.28 * (1 - band) * Math.min(1, ax * 3 + 0.25)
      // Fine laminated striations.
      const stri = 1 + fe * 0.012 * Math.sin(phi * 9 + ax * 60) * (0.5 + 0.5 * band)
      const R = shape.girth * env * lobe * stri
      // Cross-section: flat strip → plump, flat-bottomed oval.
      const wFlat = 1.25
      const hFlat = 0.28
      const w = wFlat + (1 - wFlat) * fe
      let h = hFlat + (0.92 - hFlat) * fe
      if (sphi < 0) h *= 1 - 0.32 * fe
      const nx = cphi * w
      const ny = sphi * h
      const k = i * (S + 1) + j
      arr[k * 3] = c.x + B.x * nx * R + N.x * ny * R
      arr[k * 3 + 1] = c.y + B.y * nx * R + N.y * ny * R + (1 - fe) * 0.0
      arr[k * 3 + 2] = c.z + B.z * nx * R + N.z * ny * R
      // Ridge factor: crest of each band + the horn tips bake darkest; underside lighter.
      const tip = Math.pow(ax, 4)
      const top = 0.5 + 0.5 * sphi
      rArr[k] = Math.min(1, band * 0.75 * (0.55 + 0.45 * top) + tip * 0.5)
    }
  }
  pos.needsUpdate = true
  ridge!.needsUpdate = true
  g.computeVertexNormals()
  g.computeBoundingSphere()
  return g
}

/* ------------------------------------------------------------------ */
/* Tableware                                                           */
/* ------------------------------------------------------------------ */
/** Top-down planar UVs so glaze speckles don't smear radially on lathes. */
const planarUV = (g: THREE.BufferGeometry, size: number) => {
  const p = g.attributes.position as THREE.BufferAttribute
  const uv = g.attributes.uv as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / size + 0.5, p.getZ(i) / size + 0.5 + p.getY(i) * 0.5)
  uv.needsUpdate = true
  return g
}

export const plateGeometry = () => {
  const pts: THREE.Vector2[] = []
  const add = (r: number, y: number) => pts.push(V2(Math.max(0.0001, r), y))
  add(0.0001, 0)
  add(1.15, 0)
  add(1.2, 0.012)
  add(1.55, 0.03)
  add(1.82, 0.1)
  add(1.95, 0.16)
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI
    add(1.98 - 0.03 + Math.cos(a) * 0.035, 0.175 + Math.sin(a) * 0.025)
  }
  add(1.88, 0.17)
  add(1.75, 0.12)
  add(1.5, 0.075)
  add(1.2, 0.06)
  add(0.0001, 0.06)
  const g = new THREE.LatheGeometry(pts, 128)
  g.computeVertexNormals()
  return planarUV(g, 4.2)
}

export const dishGeometry = (r = 0.55, h = 0.36) => {
  const pts: THREE.Vector2[] = []
  const add = (rr: number, y: number) => pts.push(V2(Math.max(0.0001, rr), y))
  add(0.0001, 0)
  add(r * 0.55, 0)
  for (let i = 1; i <= 16; i++) {
    const t = i / 16
    add(r * 0.55 + r * 0.45 * Math.sin((t * Math.PI) / 2), h * (1 - Math.cos((t * Math.PI) / 2)) * 1.0)
  }
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI
    add(r - 0.03 + Math.cos(a) * 0.03, h + Math.sin(a) * 0.02)
  }
  for (let i = 16; i >= 1; i--) {
    const t = i / 16
    add(r * 0.5 + (r * 0.45 - 0.04) * Math.sin((t * Math.PI) / 2), Math.max(0.05, h * (1 - Math.cos((t * Math.PI) / 2)) + 0.01))
  }
  add(0.0001, 0.05)
  const g = new THREE.LatheGeometry(pts, 96)
  g.computeVertexNormals()
  return planarUV(g, 1.3)
}

/** Glossy dome of jam with a slightly lumpy, fruit-set surface. */
export const jamGeometry = (r = 0.46) => {
  const pts: THREE.Vector2[] = []
  for (let i = 0; i <= 20; i++) {
    const t = i / 20
    pts.push(V2(Math.max(0.0001, r * t), 0.07 * (1 - t * t) + 0.01))
  }
  pts.reverse()
  const lg = new THREE.LatheGeometry(pts, 72)
  const p = lg.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const z = p.getZ(i)
    p.setY(i, p.getY(i) + Math.sin(x * 21 + 1) * Math.cos(z * 17) * 0.012)
  }
  lg.computeVertexNormals()
  return lg
}
