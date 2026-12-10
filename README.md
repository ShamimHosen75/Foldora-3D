# Foldora 3D

A cinematic, scroll-driven bakery experience. One pinned Three.js stage tells the whole story of a croissant in seven chapters, from a floating block of butter to a glossy, finished pastry on a plate, followed by static editorial sections for the bakes, the story, the craft and a visit page.

**Stack:** React 19 · TypeScript · Vite · Three.js · React Three Fiber · Drei · GSAP ScrollTrigger · Lenis · modular CSS.

```bash
npm install
npm run dev       # local dev server
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
```

## How the story works

- `src/data/scenes.ts` defines the seven chapters (copy, numbering, scroll range).
- `src/animations/beats.ts` is the master choreography: every motion beat (egg crack, flour pour, fold, bake…) is a `[start, end]` window on a single story progress value from 0 to 1.
- `src/animations/scrollTimeline.ts` wires Lenis + ScrollTrigger to that progress, smooths it, and lets the DOM overlays subscribe to scene changes without re-rendering every frame.
- Every 3D component in `src/three/` is a pure function of progress, so scrolling backwards replays the motion exactly in reverse.

| # | Chapter | What happens in 3D |
|---|---|---|
| 01 | The art of beginning | Butter and a brown egg float above a glass mixing bowl |
| 02 | The ingredients | Egg cracks along a jagged line, yolk + white fall in, butter is sliced and tumbles in, flour pours as a powder stream |
| 03 | The dough | Everything swirls into a dough ball, which lifts out as the board slides in |
| 04 | The art of folding | Rolling pin rolls the dough out, butter sheet is laid in, letter fold, laminated block turned 90° to show its layers |
| 05 | Shape & proof | The laminated strip rolls itself into a croissant and rises |
| 06 | The bake | Studio fades to a dark oven; the croissant browns via a custom bake shader, with steam and heat glow |
| 07 | The final reveal | Plate, jam dish and crumbs settle around the finished croissant |

## 3D assets

No external model files are used. Every object is procedural geometry with PBR materials and canvas-generated textures (wood grain, egg freckles, glaze speckle, laminated layers), so the 3D chunk is small and needs no network requests. The croissant uses a custom shader (`createPastryMaterial`) that browns its ridges first as `uBake` goes from 0 to 1.

Product and process imagery in `public/assets/` was rendered from the same scene:

- `/?product=<id>` opens the product studio (`src/three/ProductStudio.tsx`) for one bake.
- `/?p=<0..1>&still` freezes the story at a given progress with no UI, for stills.

Swap these for real photography whenever it's available; paths are in `src/data/products.ts` and `src/components/CraftSection.tsx`.

## Editable content

- Contact details, hours and social links are placeholders in `src/data/navigation.ts`.
- Product copy lives in `src/data/products.ts`.

## Performance & accessibility

- The 3D world is lazy-loaded in its own chunk and stops rendering when the story is off-screen.
- Lower-powered and small-screen devices get fewer particles, crumbs and steam sprites and a capped pixel ratio.
- `prefers-reduced-motion` disables smooth scrolling, idle floating and CSS transitions while keeping the story scroll-controlled.
- Semantic landmarks, skip link, keyboard-accessible chapter rail and navigation, alt text on imagery.
