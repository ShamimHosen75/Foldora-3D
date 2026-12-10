import * as THREE from 'three'
import { bumpNoise, ceramicTexture, eggTexture, layerStripes, woodTexture } from './textures'

/** Brand food palette (linear-space conversions happen in THREE.Color). */
export const PALETTE = {
  cream: '#F5F0E6',
  creamDeep: '#EAE0D0',
  oven: '#21120F',
  butter: '#EDCB7C',
  dough: '#E4C9A0',
  rawPastry: '#E8CDA4',
  gold: '#D8913A',
  deep: '#7A3A12',
}

let cached: ReturnType<typeof make> | null = null
export const getMaterials = () => (cached ??= make())

const make = () => {
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    transmission: 1,
    thickness: 0.14,
    roughness: 0.02,
    ior: 1.5,
    metalness: 0,
    attenuationColor: new THREE.Color('#f1f4ec'),
    attenuationDistance: 4,
    specularIntensity: 0.9,
    envMapIntensity: 0.9,
  })

  const butter = new THREE.MeshPhysicalMaterial({
    color: PALETTE.butter,
    roughness: 0.42,
    sheen: 0.4,
    sheenColor: new THREE.Color('#fff4cf'),
    sheenRoughness: 0.6,
    clearcoat: 0.25,
    clearcoatRoughness: 0.5,
    bumpMap: bumpNoise(10, 'butter'),
    bumpScale: 0.6,
  })

  const shellOut = new THREE.MeshPhysicalMaterial({
    map: eggTexture(),
    roughness: 0.58,
    bumpMap: bumpNoise(40, 'shell'),
    bumpScale: 0.35,
    sheen: 0.25,
    sheenColor: new THREE.Color('#ffd9bf'),
  })
  const shellIn = new THREE.MeshStandardMaterial({ color: '#f8f1e6', roughness: 0.75, side: THREE.BackSide })

  const yolk = new THREE.MeshPhysicalMaterial({
    color: '#F0A01C',
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    sheen: 0.5,
    sheenColor: new THREE.Color('#ffd27a'),
    emissive: new THREE.Color('#6b2a00'),
    emissiveIntensity: 0.18,
  })
  const white = new THREE.MeshPhysicalMaterial({
    color: '#fffdf4',
    transmission: 0.85,
    thickness: 0.1,
    roughness: 0.06,
    ior: 1.36,
    transparent: true,
    opacity: 0.95,
  })

  const flour = new THREE.MeshStandardMaterial({
    color: '#f7f3ec',
    roughness: 1,
    bumpMap: bumpNoise(60, 'flour'),
    bumpScale: 0.8,
  })

  const dough = new THREE.MeshPhysicalMaterial({
    color: PALETTE.dough,
    roughness: 0.72,
    sheen: 0.7,
    sheenColor: new THREE.Color('#fff1d6'),
    sheenRoughness: 0.5,
    bumpMap: bumpNoise(14, 'dough'),
    bumpScale: 0.45,
    side: THREE.DoubleSide,
  })

  const woodMap = woodTexture()
  const wood = new THREE.MeshStandardMaterial({
    map: woodMap,
    roughness: 0.62,
    bumpMap: woodMap,
    bumpScale: 0.4,
  })
  const pinWood = new THREE.MeshPhysicalMaterial({
    map: woodMap,
    roughness: 0.45,
    clearcoat: 0.3,
    clearcoatRoughness: 0.4,
    color: '#fbeedd',
  })

  const plate = new THREE.MeshPhysicalMaterial({
    map: ceramicTexture('#ece2d2', '96,72,50', 'plate'),
    roughness: 0.42,
    clearcoat: 0.6,
    clearcoatRoughness: 0.25,
    bumpMap: bumpNoise(30, 'plateb'),
    bumpScale: 0.15,
  })
  const dish = new THREE.MeshPhysicalMaterial({
    map: ceramicTexture('#f1ebe0', '110,90,70', 'dish'),
    roughness: 0.35,
    clearcoat: 0.8,
    clearcoatRoughness: 0.15,
  })
  const jam = new THREE.MeshPhysicalMaterial({
    color: '#86101c',
    roughness: 0.1,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    sheen: 0.4,
    sheenColor: new THREE.Color('#ff5a6a'),
    emissive: new THREE.Color('#3a0006'),
    emissiveIntensity: 0.4,
  })

  return { glass, butter, shellOut, shellIn, yolk, white, flour, dough, wood, pinWood, plate, dish, jam }
}

/**
 * Croissant / pastry material. A physical material with an injected bake
 * shader: `uBake` 0 → pale raw dough, 1 → glossy, deeply caramelised shell,
 * with ridges (per-vertex `aRidge`) browning first like a real bake.
 */
export type PastryMaterial = THREE.MeshPhysicalMaterial & {
  uniforms: {
    uBake: { value: number }
    uRaw: { value: THREE.Color }
    uGold: { value: THREE.Color }
    uDeep: { value: THREE.Color }
    uPale: { value: THREE.Color }
  }
}

export const createPastryMaterial = (bake = 0): PastryMaterial => {
  const stripes = layerStripes()
  const m = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.62,
    bumpMap: stripes,
    bumpScale: 1.1,
    sheen: 0.6,
    sheenColor: new THREE.Color('#ffe2b0'),
    sheenRoughness: 0.45,
    clearcoat: 0,
    clearcoatRoughness: 0.35,
  }) as PastryMaterial
  const uniforms = {
    uBake: { value: bake },
    uRaw: { value: new THREE.Color(PALETTE.rawPastry) },
    uGold: { value: new THREE.Color('#E3A04A') },
    uDeep: { value: new THREE.Color('#8A3E10') },
    uPale: { value: new THREE.Color('#F2CF8E') },
  }
  m.uniforms = uniforms
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aRidge;\nvarying float vRidge;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRidge = aRidge;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uBake;\nuniform vec3 uRaw;\nuniform vec3 uGold;\nuniform vec3 uDeep;\nuniform vec3 uPale;\nvarying float vRidge;',
      )
      .replace(
        'vec4 diffuseColor = vec4( diffuse, opacity );',
        `float rb = smoothstep(0.0, 1.0, uBake * 1.35 - (1.0 - vRidge) * 0.35);
        vec3 baked = mix(uPale, uGold, smoothstep(0.15, 0.55, vRidge));
        baked = mix(baked, uDeep, smoothstep(0.55, 1.0, vRidge) * 0.85);
        vec3 raw = uRaw * (0.94 + 0.08 * vRidge);
        vec4 diffuseColor = vec4( mix(raw, baked, clamp(rb, 0.0, 1.0)) * diffuse, opacity );`,
      )
  }
  m.customProgramCacheKey = () => 'pastry'
  return m
}

/** Updates bake-dependent physical properties (glaze, roughness). */
export const setBake = (m: PastryMaterial, bake: number) => {
  m.uniforms.uBake.value = bake
  m.clearcoat = bake * 0.55
  m.roughness = 0.62 - bake * 0.2
  m.sheen = 0.6 - bake * 0.3
}
