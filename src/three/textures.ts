import * as THREE from 'three'
import { rand } from '../animations/sceneTransitions'

/**
 * All surface detail is generated procedurally on small canvases at runtime:
 * no texture downloads, tiny bundle, crisp at any DPR.
 */
const cache = new Map<string, THREE.Texture>()
const memo = <T extends THREE.Texture>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key) as T
}

const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d') as CanvasRenderingContext2D] as const
}

// Smooth 2D value noise (tileable on x when period given).
const hash2 = (x: number, y: number) => rand(x * 57.31 + y * 113.97)
const vnoise = (x: number, y: number, period = 1e9) => {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const u = xf * xf * (3 - 2 * xf)
  const v = yf * yf * (3 - 2 * yf)
  const a = hash2(xi % period, yi)
  const b = hash2((xi + 1) % period, yi)
  const c = hash2(xi % period, yi + 1)
  const d = hash2((xi + 1) % period, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}
const fbm = (x: number, y: number, oct = 4, period = 1e9) => {
  let s = 0
  let amp = 0.5
  let f = 1
  for (let i = 0; i < oct; i++) {
    s += amp * vnoise(x * f, y * f, period * f)
    amp *= 0.5
    f *= 2
  }
  return s
}

const finish = (c: HTMLCanvasElement, srgb = true, repeat = false) => {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.needsUpdate = true
  return t
}

/** Pale maple / beech end-grain board. */
export const woodTexture = () =>
  memo('wood', () => {
    const [c, g] = canvas(1024, 512)
    const img = g.createImageData(1024, 512)
    for (let y = 0; y < 512; y++) {
      for (let x = 0; x < 1024; x++) {
        const warp = fbm(x / 260, y / 60, 3) * 6
        const grain = Math.sin((y / 512) * 70 + warp * 3.2 + fbm(x / 90, y / 20, 2) * 2)
        const fine = fbm(x / 6, y / 1.2, 2)
        const t = 0.5 + 0.5 * grain
        const k = 0.9 + t * 0.07 + fine * 0.05
        const i = (y * 1024 + x) * 4
        img.data[i] = 232 * k
        img.data[i + 1] = 208 * k
        img.data[i + 2] = 176 * k
        img.data[i + 3] = 255
      }
    }
    g.putImageData(img, 0, 0)
    return finish(c, true, true)
  })

/** Grayscale fine noise used as a bump map (dough, butter, egg shell). */
export const bumpNoise = (scale = 18, key = 'bump') =>
  memo(key + scale, () => {
    const s = 256
    const [c, g] = canvas(s, s)
    const img = g.createImageData(s, s)
    for (let y = 0; y < s; y++)
      for (let x = 0; x < s; x++) {
        const v = fbm((x / s) * scale, (y / s) * scale, 4, scale) * 255
        const i = (y * s + x) * 4
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v
        img.data[i + 3] = 255
      }
    g.putImageData(img, 0, 0)
    return finish(c, false, true)
  })

/** Brown egg shell with faint freckles. */
export const eggTexture = () =>
  memo('egg', () => {
    const [c, g] = canvas(512, 256)
    g.fillStyle = '#b9784f'
    g.fillRect(0, 0, 512, 256)
    const img = g.getImageData(0, 0, 512, 256)
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 512; x++) {
        const n = fbm(x / 40, y / 40, 4, 512 / 40)
        const i = (y * 512 + x) * 4
        const k = 0.9 + n * 0.2
        img.data[i] *= k
        img.data[i + 1] *= k
        img.data[i + 2] *= k
      }
    g.putImageData(img, 0, 0)
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(110,58,34,${0.08 + rand(i) * 0.18})`
      g.beginPath()
      g.arc(rand(i + 3) * 512, rand(i + 9) * 256, 0.6 + rand(i + 5) * 1.8, 0, Math.PI * 2)
      g.fill()
    }
    return finish(c)
  })

/** Speckled stoneware glaze for the plate and jam dish. */
export const ceramicTexture = (base = '#ece3d4', speck = '90,70,52', key = 'ceramic') =>
  memo(key, () => {
    const [c, g] = canvas(1024, 1024)
    g.fillStyle = base
    g.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 5200; i++) {
      g.fillStyle = `rgba(${speck},${0.15 + rand(i * 1.7) * 0.5})`
      const r = 0.5 + Math.pow(rand(i * 2.3), 3) * 2.6
      g.beginPath()
      g.arc(rand(i * 0.37) * 1024, rand(i * 0.91 + 4) * 1024, r, 0, Math.PI * 2)
      g.fill()
    }
    return finish(c, true, true)
  })

/** Soft round sprite for flour, steam, sugar. */
export const softDot = () =>
  memo('dot', () => {
    const [c, g] = canvas(64, 64)
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.45, 'rgba(255,255,255,0.55)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 64, 64)
    return finish(c, false)
  })

/** Wispy cloud used for steam & flour haze. */
export const puffTexture = () =>
  memo('puff', () => {
    const s = 256
    const [c, g] = canvas(s, s)
    const img = g.createImageData(s, s)
    for (let y = 0; y < s; y++)
      for (let x = 0; x < s; x++) {
        const dx = x / s - 0.5
        const dy = y / s - 0.5
        const r = Math.sqrt(dx * dx + dy * dy) * 2
        const n = fbm(x / 38, y / 38, 4)
        const a = Math.max(0, 1 - r) ** 1.6 * (0.35 + n * 0.9)
        const i = (y * s + x) * 4
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 255
        img.data[i + 3] = Math.min(255, a * 255)
      }
    g.putImageData(img, 0, 0)
    return finish(c, false)
  })

/**
 * Laminated pastry striations: fine bands along the croissant's length that
 * catch light like real separated layers. Used as bump + roughness.
 */
export const layerStripes = () =>
  memo('stripes', () => {
    const [c, g] = canvas(1024, 256)
    const img = g.createImageData(1024, 256)
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 1024; x++) {
        const wob = fbm(x / 80, y / 30, 3) * 4
        const band = 0.5 + 0.5 * Math.sin(y / 256 * Math.PI * 2 * 14 + wob)
        const flake = fbm(x / 6, y / 3, 3)
        const v = (band * 0.75 + flake * 0.35) * 255
        const i = (y * 1024 + x) * 4
        img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.min(255, v)
        img.data[i + 3] = 255
      }
    g.putImageData(img, 0, 0)
    return finish(c, false, true)
  })

/** Radial gradient used for the oven's heat glow. */
export const glowTexture = () =>
  memo('glow', () => {
    const [c, g] = canvas(256, 256)
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    grad.addColorStop(0, 'rgba(255,190,110,1)')
    grad.addColorStop(0.35, 'rgba(255,140,60,0.45)')
    grad.addColorStop(1, 'rgba(255,120,40,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 256)
    return finish(c)
  })
