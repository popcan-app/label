# Can studio

The `Brand/Can` Storybook page: Popcan's app icon as a real can in three.js, with the flat icon it is drawn from.

| Module           | What                                                                                    |
| ---------------- | --------------------------------------------------------------------------------------- |
| `catalog.ts`     | Icons, colours, lids, flavours, the page state and how a choice changes it              |
| `patterns/`      | Twelve label patterns, one per flavour, painted on a 2D canvas                          |
| `textures.ts`    | The printed side, the bottom with its seeded stamp, the lid and its bump map, the grain |
| `geometry.ts`    | The can's lathe profile, the tab with the icon cut out of it, the rivet                 |
| `wear.ts`        | Seeded wear: scratches, edge chips, rubs, lid scratches and soft dents from the serial  |
| `flat-icon.ts`   | The flat app icon                                                                       |
| `scene.ts`       | Renderer, lights, materials, camera views and the render loop                           |
| `can-studio.tsx` | The page: stage and control panel                                                       |
| `fake-canvas.ts` | A recording 2D context for tests                                                        |

Guarantees:

- Painters, patterns and geometry are deterministic: the same state draws the same thing. Randomness is seeded from
  the flavour id, the word `grain` or the bottom text; nothing reads the clock or `Math.random`.
- Patterns tile horizontally (x runs once around the can) and paint the whole canvas; a pattern that throws falls
  back to its palette's base colour.
- `scene.set` repaints only the textures a change touches, on the next animation frame. `dispose` releases the
  renderer, every geometry, material and texture, the observers and listeners.
- Without WebGL the page says so instead of drawing the can. With reduced motion the can does not turn and camera
  moves jump.
- Wear comes from the can's serial (1 to 99999). The serial gives a float below 0.38 and a tier: Factory New
  (below 0.07, a few hairlines, no dents), Minimal Wear (below 0.15, at most one dent) or Field-Tested (up to three
  dents no deeper than 0.03 can units). Worse tiers do not exist on purpose. Dents move the vertices of the printed
  side inward with analytic normals; scratches are drawn into the print, its bump map and the lid's bump map.
- Texts are capped: 24 characters on the side and bottom, 32 on the lid.

Fonts: Unbounded and Inter from Fontsource, SIL Open Font License 1.1.
