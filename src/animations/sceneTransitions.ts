/**
 * Pure math helpers shared by every scene. Everything in the 3D story is a
 * deterministic function of one scroll progress value, so scrubbing backwards
 * replays the exact same motion in reverse.
 */
export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))

/** Normalised position of `p` inside [a, b], clamped to 0..1. */
export const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export const smooth = (t: number) => t * t * (3 - 2 * t)
export const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10)
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
export const easeInCubic = (t: number) => t * t * t
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
export const easeOutBack = (t: number, s = 1.4) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2)
/** Gravity-like fall with a small settle bounce at the end. */
export const easeOutBounceSoft = (t: number) => {
  if (t < 0.72) return easeInCubic(t / 0.72)
  const k = (t - 0.72) / 0.28
  return 1 - Math.sin(k * Math.PI) * 0.06 * (1 - k)
}

/** Window that rises 0→1 over [a,b] and falls back 1→0 over [c,d]. */
export const bell = (p: number, a: number, b: number, c: number, d: number) =>
  smooth(seg(p, a, b)) * (1 - smooth(seg(p, c, d)))

export type Vec3 = [number, number, number]
export const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]

export type Key<T> = { at: number; value: T }

/** Piecewise interpolation through keyframes with smoothstep easing between keys. */
export const keyframes = (p: number, keys: Key<Vec3>[]): Vec3 => {
  if (p <= keys[0].at) return keys[0].value
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i]
    const b = keys[i + 1]
    if (p <= b.at) return lerp3(a.value, b.value, easeInOutCubic(seg(p, a.at, b.at)))
  }
  return keys[keys.length - 1].value
}

export const keyframes1 = (p: number, keys: Key<number>[]): number => {
  if (p <= keys[0].at) return keys[0].value
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i]
    const b = keys[i + 1]
    if (p <= b.at) return lerp(a.value, b.value, easeInOutCubic(seg(p, a.at, b.at)))
  }
  return keys[keys.length - 1].value
}

/** Cheap deterministic pseudo random in 0..1 for a given integer seed. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
