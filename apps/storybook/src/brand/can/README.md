# Can studio

The `Brand/Can` Storybook page: Popcan's app icon as a real can, with the flat icon it is drawn from, built on
`@popcan/can` (the engine, its guarantees and its tests live in `packages/can`).

| Module                        | What                                                                     |
| ----------------------------- | ------------------------------------------------------------------------ |
| `can-studio.tsx`              | The page: stage and control panel, driving `createCanScene`              |
| `fonts.ts`                    | Loads `CAN_FONTS` once through `document.fonts` and tells the page       |
| `can.stories.tsx`             | `Brand/Can`: default, plain, long and empty text, the three wear tiers   |
| `achievement-can.stories.tsx` | `Brand/Achievement can`: `AchievementCan` from `@popcan/ui` with `<Can>` |

Guarantees:

- Without WebGL the page says so instead of drawing the can. With reduced motion the can does not turn and camera
  moves jump.
- The fonts load once per page; the scene repaints its texts when they arrive.

Fonts: Unbounded and Inter from Fontsource, SIL Open Font License 1.1.
