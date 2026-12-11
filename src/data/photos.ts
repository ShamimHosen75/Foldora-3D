import { PHOTO_META } from './photoMeta'

/**
 * Every image on the site is a real photograph from Wikimedia Commons under a
 * free licence (no AI-generated imagery). Author, source and licence for each
 * one live in photoMeta.ts (generated) and CREDITS.md.
 */
const ALT = {
  'hero-pile': 'A heap of golden, freshly baked butter croissants',
  'croissant-cutout': 'A single glossy croissant with deep, flaky ridges',
  'croissant-trio': 'Three golden butter croissants on baking paper',
  eggs: 'Three whole eggs, brown, white and pale green',
  butter: 'A block of butter in its unfolded wrapper, lit by low sunlight',
  flour: 'Flour falling through a fine sieve held over the work surface',
  kneading: 'Hands kneading a ball of dough on a floured table',
  rolling: 'Hands rolling out pale dough with a wooden rolling pin',
  'folded-dough': 'A sheet of dough folded over itself beside a rolling pin',
  layers: 'Close-up of the many thin layers inside laminated pastry dough',
  'baker-oven': 'A baker sliding bread into a glowing wood-fired oven with a long peel',
  'pain-au-chocolat': 'Pain au chocolat with dark chocolate at each end, on a bakery rack',
  'almond-croissant': 'Almond croissant covered in toasted flaked almonds and icing sugar',
  danish: 'Laminated danish pastry with a glossy filling and a ribbon of icing',
  'cinnamon-roll': 'A spiralled cinnamon roll on a plate',
  'kouign-amann': 'A round, caramelised kouign-amann with a spiral of buttery layers',
  jam: 'Croissants on a plate beside a small bowl of dark berry jam',
  storefront: 'A corner patisserie with glowing windows on a rainy street',
  interior: 'A bright bakery counter with pastries under glass and pendant lights',
} as const

export type PhotoSlug = keyof typeof ALT

export const PHOTOS: Record<PhotoSlug, { alt: string; w: number; h: number }> = Object.fromEntries(
  (Object.keys(ALT) as PhotoSlug[]).map((slug) => [slug, { alt: ALT[slug], w: PHOTO_META[slug].w, h: PHOTO_META[slug].h }]),
) as Record<PhotoSlug, { alt: string; w: number; h: number }>
