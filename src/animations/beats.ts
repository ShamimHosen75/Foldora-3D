/**
 * The master choreography. Every beat is a [start, end] window on the single
 * pinned-story progress (0..1). The photo stage builds one GSAP timeline from
 * these windows, so timing can be tuned here without touching the components.
 *
 * The motion follows one idea: a single hero subject stays at the centre of
 * the frame and the world changes around it. Ingredients fall into it from
 * above, a work surface rises under it, the oven closes in around it and then
 * drops away, and finally a plate rises to catch it.
 */
export const BEATS = {
  // 01 — arrival: the croissant floats under the headline, then lifts away.
  heroFloat: [0, 0.06],
  heroExit: [0.05, 0.09],
  // …and the ingredients drop in one after another.
  eggsDrop: [0.08, 0.12],
  eggsSink: [0.125, 0.15],
  butterDrop: [0.12, 0.16],
  butterSink: [0.165, 0.19],
  flourPour: [0.17, 0.22],
  flourSettle: [0.21, 0.25],
  // 02 — the dough forms in a puff of flour, then a board rises under it.
  puff: [0.25, 0.29],
  doughForm: [0.26, 0.3],
  doughLift: [0.36, 0.39],
  boardUp: [0.37, 0.41],
  doughLand: [0.39, 0.42],
  doughOut: [0.42, 0.45],
  // 03 — roll, fold, laminate.
  rollIn: [0.44, 0.47],
  pinSweep: [0.46, 0.51],
  foldIn: [0.51, 0.54],
  layersIn: [0.54, 0.57],
  foldingOut: [0.565, 0.59],
  // 04 — shape & proof on the board, then the board drops away.
  shapeIn: [0.58, 0.61],
  levitate: [0.62, 0.67],
  boardDown: [0.625, 0.66],
  // 05 — the bake: the room goes dark and the oven closes in.
  shapeOut: [0.66, 0.69],
  darken: [0.655, 0.69],
  ovenIn: [0.665, 0.72],
  rawIn: [0.67, 0.7],
  bake: [0.7, 0.79],
  ovenDrop: [0.79, 0.835],
  lighten: [0.8, 0.84],
  // 06 — a plate rises and the croissant lands on it.
  plateUp: [0.83, 0.875],
  land: [0.86, 0.9],
} as const

export type Beat = keyof typeof BEATS
