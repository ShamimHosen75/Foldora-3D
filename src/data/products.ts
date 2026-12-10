import type { PhotoSlug } from './photos'

export type Product = {
  id: string
  name: string
  italic: string
  description: string
  notes: string[]
  photo: PhotoSlug
}

export const PRODUCTS: Product[] = [
  {
    id: 'butter-croissant',
    name: 'Classic Butter',
    italic: 'Croissant',
    description: 'Twenty-seven layers of cultured butter, a shell that shatters and a honeycomb heart.',
    notes: ['72-hour dough', 'Cultured butter'],
    photo: 'croissant-trio',
  },
  {
    id: 'pain-au-chocolat',
    name: 'Pain au',
    italic: 'Chocolat',
    description: 'Two batons of dark 70% chocolate folded inside a rectangle of laminated dough.',
    notes: ['70% cacao', 'Hand rolled'],
    photo: 'pain-au-chocolat',
  },
  {
    id: 'almond-croissant',
    name: 'Almond',
    italic: 'Croissant',
    description: 'Twice-baked with frangipane, toasted flaked almonds and a snowfall of sugar.',
    notes: ['Frangipane', 'Twice baked'],
    photo: 'almond-croissant',
  },
  {
    id: 'pistachio-danish',
    name: 'Pistachio',
    italic: 'Danish',
    description: 'A crisp laminated pinwheel cradling a pool of roasted pistachio cream.',
    notes: ['Sicilian pistachio', 'Seasonal'],
    photo: 'danish',
  },
  {
    id: 'cinnamon-roll',
    name: 'Cinnamon',
    italic: 'Roll',
    description: 'Laminated brioche spiralled with brown butter, Ceylon cinnamon and muscovado.',
    notes: ['Brown butter', 'Ceylon cinnamon'],
    photo: 'cinnamon-roll',
  },
  {
    id: 'butter-pastry',
    name: 'Artisan',
    italic: 'Butter Pastry',
    description: 'Our caramelised folded cake: salted butter, sugar and patience, baked until amber.',
    notes: ['Salted butter', 'Caramelised'],
    photo: 'kouign-amann',
  },
]
