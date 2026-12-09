/**
 * The master choreography. Every beat is a [start, end] window on the single
 * pinned-story progress (0..1). Scenes read these so timing can be tuned in
 * one place without touching the 3D components.
 */
export const BEATS = {
  // 02 — ingredients
  eggToBowl: [0.1, 0.135],
  eggCrack: [0.135, 0.15],
  eggOpen: [0.15, 0.172],
  yolkFall: [0.153, 0.19],
  shellsAway: [0.168, 0.235],
  butterToBowl: [0.15, 0.192],
  butterSplit: [0.19, 0.205],
  butterFall: [0.2, 0.245],
  flourStream: [0.212, 0.3],
  flourMound: [0.225, 0.3],
  // 03 — dough
  mix: [0.3, 0.355],
  doughLift: [0.372, 0.405],
  bowlExit: [0.37, 0.425],
  boardEnter: [0.365, 0.42],
  doughLand: [0.405, 0.43],
  // 04 — folding
  pinIn: [0.43, 0.455],
  roll: [0.455, 0.51],
  pinOut: [0.508, 0.53],
  butterSheet: [0.513, 0.535],
  foldLeft: [0.535, 0.556],
  foldRight: [0.556, 0.577],
  turn: [0.578, 0.602],
  // 05 — croissant
  shape: [0.603, 0.648],
  rise: [0.625, 0.7],
  boardExit: [0.645, 0.705],
  // 06 — oven
  darken: [0.68, 0.725],
  ovenIn: [0.69, 0.735],
  toRack: [0.705, 0.75],
  bake: [0.735, 0.822],
  steam: [0.75, 0.86],
  // 07 — reveal
  lighten: [0.835, 0.878],
  ovenOut: [0.835, 0.872],
  toPlate: [0.85, 0.905],
  plateIn: [0.845, 0.89],
  jamIn: [0.872, 0.915],
  crumbs: [0.89, 0.945],
} as const

export type Beat = keyof typeof BEATS
