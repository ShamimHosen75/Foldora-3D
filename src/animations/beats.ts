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
  // 01 — arrival: the croissant floats, then lifts out of frame.
  heroFloat: [0, 0.08],
  heroExit: [0.06, 0.11],
  // 02 — ingredients drop in one after another.
  glideRight: [0.09, 0.13],
  eggsDrop: [0.11, 0.155],
  eggsSink: [0.16, 0.19],
  butterDrop: [0.165, 0.21],
  butterSink: [0.215, 0.245],
  flourPour: [0.22, 0.275],
  flourSettle: [0.25, 0.29],
  // 03 — the dough forms in a puff of flour, then a board rises under it.
  puff: [0.28, 0.32],
  doughForm: [0.29, 0.33],
  glideLeft: [0.29, 0.34],
  doughLift: [0.355, 0.385],
  boardUp: [0.36, 0.4],
  doughLand: [0.385, 0.415],
  doughOut: [0.41, 0.44],
  // 04 — roll, fold, laminate.
  rollIn: [0.42, 0.45],
  pinSweep: [0.44, 0.5],
  foldIn: [0.5, 0.535],
  layersIn: [0.54, 0.575],
  foldingOut: [0.58, 0.61],
  // 05 — shape & proof: the board drops away and the subject levitates.
  shapeIn: [0.6, 0.635],
  glideRight2: [0.6, 0.64],
  boardDown: [0.64, 0.68],
  levitate: [0.64, 0.7],
  // 06 — the bake: the room goes dark and the oven closes in.
  shapeOut: [0.68, 0.71],
  darken: [0.68, 0.72],
  ovenIn: [0.69, 0.75],
  rawIn: [0.7, 0.73],
  bake: [0.73, 0.815],
  ovenDrop: [0.815, 0.86],
  lighten: [0.83, 0.87],
  // 07 — reveal: a plate rises and the croissant lands on it.
  plateUp: [0.85, 0.895],
  land: [0.875, 0.92],
  notesIn: [0.9, 0.97],
} as const

export type Beat = keyof typeof BEATS
