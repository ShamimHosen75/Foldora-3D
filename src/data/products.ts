export type Product = {
  id: string
  name: string
  italic: string
  description: string
  notes: string[]
  image: string
  alt: string
}

export const PRODUCTS: Product[] = [
  {
    id: 'butter-croissant',
    name: 'Classic Butter',
    italic: 'Croissant',
    description: 'Twenty-seven layers of cultured butter, a shell that shatters and a honeycomb heart.',
    notes: ['72-hour dough', 'Cultured butter'],
    image: '/assets/renders/butter-croissant.webp',
    alt: 'Golden, glossy butter croissant with deep caramelised ridges',
  },
  {
    id: 'pain-au-chocolat',
    name: 'Pain au',
    italic: 'Chocolat',
    description: 'Two batons of dark 70% chocolate folded inside a rectangle of laminated dough.',
    notes: ['70% cacao', 'Hand rolled'],
    image: '/assets/renders/pain-au-chocolat.webp',
    alt: 'Rectangular laminated pastry with dark chocolate showing at each end',
  },
  {
    id: 'almond-croissant',
    name: 'Almond',
    italic: 'Croissant',
    description: 'Twice-baked with frangipane, toasted flaked almonds and a snowfall of sugar.',
    notes: ['Frangipane', 'Twice baked'],
    image: '/assets/renders/almond-croissant.webp',
    alt: 'Croissant topped with toasted almond flakes and icing sugar',
  },
  {
    id: 'pistachio-danish',
    name: 'Pistachio',
    italic: 'Danish',
    description: 'A crisp laminated pinwheel cradling a pool of roasted pistachio cream.',
    notes: ['Sicilian pistachio', 'Seasonal'],
    image: '/assets/renders/pistachio-danish.webp',
    alt: 'Round danish pastry with a green pistachio cream centre',
  },
  {
    id: 'cinnamon-roll',
    name: 'Cinnamon',
    italic: 'Roll',
    description: 'Laminated brioche spiralled with brown butter, Ceylon cinnamon and muscovado.',
    notes: ['Brown butter', 'Ceylon cinnamon'],
    image: '/assets/renders/cinnamon-roll.webp',
    alt: 'Spiral cinnamon roll with a glossy caramelised top',
  },
  {
    id: 'butter-pastry',
    name: 'Artisan',
    italic: 'Butter Pastry',
    description: 'Our caramelised folded cake: salted butter, sugar and patience, baked until amber.',
    notes: ['Salted butter', 'Caramelised'],
    image: '/assets/renders/butter-pastry.webp',
    alt: 'Square caramelised laminated pastry with visible layers',
  },
]
