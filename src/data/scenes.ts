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
    label: 'The art of beginning',
    title: ['Good things', '*take*', 'layers.'],
    body: 'Cultured butter, free-range eggs and stone-milled flour. Every Foldora pastry begins as three honest ingredients and a great deal of patience.',
    start: 0,
    end: 0.1,
    align: 'left',
  },
  {
    id: 'ingredients',
    number: '02',
    label: 'The ingredients',
    title: ['Crack.', 'Cut.', '*Sift.*'],
    body: 'Eggs cracked by hand, cold butter cut into cubes, flour sifted twice so it falls like snow.',
    start: 0.1,
    end: 0.3,
    align: 'right',
  },
  {
    id: 'dough',
    number: '03',
    label: 'The dough',
    title: ['Slowly,', 'it comes', '*together.*'],
    body: 'Mixed just enough, then rested overnight in the cold so the gluten relaxes and the flavour deepens.',
    start: 0.3,
    end: 0.42,
    align: 'left',
  },
  {
    id: 'folding',
    number: '04',
    label: 'The art of folding',
    title: ['Roll.', 'Fold.', '*Repeat.*'],
    body: 'A slab of butter, folded in thirds three times over. Twenty-seven sheets of butter in every bite.',
    start: 0.42,
    end: 0.6,
    align: 'left',
  },
  {
    id: 'croissant',
    number: '05',
    label: 'Shape & proof',
    title: ['Shape it.', 'Then', '*let it rest.*'],
    body: 'Cut into long triangles and rolled by hand, each croissant proofs for hours until it trembles.',
    start: 0.6,
    end: 0.7,
    align: 'right',
  },
  {
    id: 'oven',
    number: '06',
    label: 'The bake',
    title: ['Slow', 'is', '*flaky.*'],
    body: 'Two hundred degrees for eighteen minutes, until the shell shatters and the heart stays tender.',
    start: 0.7,
    end: 0.84,
    align: 'right',
    dark: true,
  },
  {
    id: 'reveal',
    number: '07',
    label: 'The final reveal',
    title: ['Make time', '*taste*', 'flakier.'],
    body: 'Carefully folded, patiently baked, and made to make every moment a little more special.',
    start: 0.84,
    end: 1,
    align: 'right',
  },
]

export const sceneIndexAt = (p: number) => {
  for (let i = SCENES.length - 1; i >= 0; i--) if (p >= SCENES[i].start - 0.0001) return i
  return 0
}
