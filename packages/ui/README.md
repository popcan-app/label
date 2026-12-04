# @popcan/ui

Dumb React components of the Popcan UI kit. Exports point at TypeScript source; there is no build step.

| Export                  | File                  | What                                                                           |
| ----------------------- | --------------------- | ------------------------------------------------------------------------------ |
| `@popcan/ui`            | `src/index.ts`        | The barrel of every component                                                  |
| `@popcan/ui/motion`     | `src/motion/index.ts` | Motion tokens, `MotionProvider`, `usePress`                                    |
| `@popcan/ui/styles.css` | `src/styles.css`      | `@source` for this package, so Tailwind in the consumer sees the kit's classes |

## Components

| Component                                        | Guarantees                                                                                                                                                                                                                                       |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Button`, `IconButton`                           | Press tilt through `usePress`; `loading` disables and sets `aria-busy`; `IconButton` requires `label`                                                                                                                                            |
| `Field`                                          | Gives its control an id, links the label, description and error (`aria-describedby`), sets `aria-invalid` when `error` is present and passes `disabled`/`required`; the control's own props win; errors sit in a polite live region with an icon |
| `Input`, `Textarea`                              | `dir="auto"`; `Input` takes `start`/`end` slots and `className` styles its box, the remaining props reach the native element                                                                                                                     |
| `Switch`, `Checkbox`                             | Radix primitives with a 24px hit area; `Checkbox` shows `indeterminate`                                                                                                                                                                          |
| `RadioGroup`, `RadioGroupItem`                   | Arrow-key roving; each item has a clickable label and an optional description linked with `aria-describedby`                                                                                                                                     |
| `SegmentedControl`, `SegmentedControlItem`       | A radio group (always one value) with a sliding indicator; needs `aria-label` or a `Field`                                                                                                                                                       |
| `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent` | Controlled or uncontrolled; the indicator slides between triggers and does not animate on first paint; the list scrolls instead of wrapping                                                                                                      |

Inside a `Field`, `RadioGroup` and `SegmentedControl` are labelled by the field label unless they carry `aria-label`.
Motion respects reduced motion through `MotionProvider`.

Layout: `src/components/*` for kit components, `src/components/ui/*` for shadcn primitives (`components.json`, style
`radix-nova`), `src/lib/*` for helpers, `src/motion/*` for motion. Each component file has a sibling `*.stories.tsx`;
`src/stories.test.ts` fails when one is missing. `src/components/controls.test.tsx` renders the form controls with
`react-dom/server` and checks their wiring and hostile text. Peer dependencies: `react` and `react-dom` 19.

Rules: [AGENTS.md](../../AGENTS.md).
