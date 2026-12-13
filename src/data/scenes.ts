export type SceneCopy = {
  id: string
  number: string
  label: string
  /** Title lines; wrap a word in *asterisks* to render it italic + accent. */
  title: string[]
  body: string
  start: number
  end: number
  align: 'left' | 'right'
  dark?: boolean
  /** Copy shows only inside [copyStart, copyEnd]; outside it steps aside. */
  copyStart?: number
  copyEnd?: number
}

/**
 * One coordinated timeline: every scene owns a slice of the pinned story's
 * scroll progress (0..1). The photo stage, copy, numbering and rail all read
 * from these ranges.
 */
export const SCENES: SceneCopy[] = [
  {
    id: 'arrival',
    number: '01',
    label: 'Fold the butter',
    title: ['Good', 'things', 'take layers.'],
    body: 'Cultured butter, free-range eggs and stone-milled flour. The kind of baking that starts long before sunrise.',
    start: 0,
    end: 0.27,
    align: 'left',
    copyEnd: 0.1,
  },
  {
    id: 'dough',
    number: '02',
    label: 'Knead',
    title: ['Knead to', 'order.'],
    body: 'Stone-milled flour, cold butter and a farm egg, worked until the dough turns smooth, soft and alive.',
    start: 0.27,
    end: 0.43,
    align: 'right',
    copyStart: 0.285,
  },
  {
    id: 'folding',
    number: '03',
    label: 'Laminate',
    title: ['Roll the', 'layers.'],
    body: 'A slab of butter folded in thirds three times over, so every croissant carries twenty-seven sheets of it.',
    start: 0.43,
    end: 0.58,
    align: 'left',
  },
  {
    id: 'croissant',
    number: '04',
    label: 'Shape & proof',
    title: ['Shape.', 'Then', 'rest.'],
    body: 'Cut, rolled by hand and left to proof for hours, until it puffs up soft and light.',
    start: 0.58,
    end: 0.67,
    align: 'right',
  },
  {
    id: 'oven',
    number: '05',
    label: 'Bake',
    title: ['Slow is', 'flaky.'],
    body: 'Two hundred degrees for eighteen minutes, until the shell shatters and the inside stays tender.',
    start: 0.67,
    end: 0.82,
    align: 'right',
    dark: true,
  },
  {
    id: 'reveal',
    number: '06',
    label: 'Taste',
    title: ['Make time', 'taste', 'flakier.'],
    body: 'Better ingredients. Longer rests. A little more time. The difference you can taste in every bite.',
    start: 0.82,
    end: 1,
    align: 'right',
  },
]

export const sceneIndexAt = (p: number) => {
  for (let i = SCENES.length - 1; i >= 0; i--) if (p >= SCENES[i].start - 0.0001) return i
  return 0
}
