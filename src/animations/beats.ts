/**
 * The master choreography. Every beat is a [start, end] window on the single
 * pinned-story progress (0..1). The photo stage builds one GSAP timeline from
 * these windows, so timing can be tuned here without touching the components.
 */
export const BEATS = {
  // 01 — arrival
  heroDrift: [0, 0.1],
  heroExit: [0.075, 0.125],
  // 02 — ingredients
  eggsIn: [0.1, 0.15],
  butterIn: [0.145, 0.195],
  flourIn: [0.19, 0.245],
  ingredientsDrift: [0.1, 0.3],
  ingredientsOut: [0.275, 0.315],
  // 03 — dough
  doughIn: [0.29, 0.335],
  doughDrift: [0.29, 0.44],
  doughOut: [0.4, 0.44],
  // 04 — folding
  rollIn: [0.42, 0.465],
  foldIn: [0.475, 0.52],
  layersIn: [0.525, 0.57],
  foldingDrift: [0.42, 0.62],
  foldingOut: [0.585, 0.625],
  // 05 — shape & proof
  shapeIn: [0.6, 0.64],
  proofIn: [0.632, 0.67],
  shapeDrift: [0.6, 0.72],
  shapeOut: [0.682, 0.715],
  // 06 — oven
  darken: [0.68, 0.725],
  ovenIn: [0.7, 0.745],
  bake: [0.735, 0.822],
  bakerIn: [0.748, 0.79],
  ovenOut: [0.822, 0.862],
  lighten: [0.835, 0.878],
  // 07 — reveal
  revealIn: [0.848, 0.9],
  jamIn: [0.872, 0.92],
  revealDrift: [0.848, 1],
} as const

export type Beat = keyof typeof BEATS
