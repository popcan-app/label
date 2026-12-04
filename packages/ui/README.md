# @popcan/ui

Dumb React components of the Popcan UI kit. Exports point at TypeScript source; there is no build step.

| Export                  | File             | What                                                                           |
| ----------------------- | ---------------- | ------------------------------------------------------------------------------ |
| `@popcan/ui`            | `src/index.ts`   | The barrel of every component (empty in stage 1)                               |
| `@popcan/ui/styles.css` | `src/styles.css` | `@source` for this package, so Tailwind in the consumer sees the kit's classes |

Layout once components arrive: `src/components/ui/*` for shadcn primitives (`components.json`, style `radix-nova`),
`src/components/<area>/*` for kit components, `src/lib/*` for helpers. Each component file has a sibling
`*.stories.tsx`; `src/stories.test.ts` fails when one is missing. Peer dependencies: `react` and `react-dom` 19.

Rules: [AGENTS.md](../../AGENTS.md).
