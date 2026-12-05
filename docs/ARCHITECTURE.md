# Architecture

## Packages

```
@popcan/tokens  ◄──  @popcan/ui  ◄──  apps/storybook  ──►  @popcan/storybook-kit
   (CSS)            (TSX source)     (Storybook 11)         (story helpers)
                                    │           │
                                    ▼           ▼
                              @popcan/can    @popcan/brand
                         (three.js, TSX)    (mark, wordmark, logo)
```

- `@popcan/tokens` is CSS only. `index.css` imports `fonts.css`, `tokens.css` (custom properties per theme),
  `theme.css` (Tailwind v4 `@theme inline`) and `base.css` (base layer). It depends on nothing.
- `@popcan/ui` exports TypeScript source (`"." → src/index.ts`) and `styles.css`, whose `@source "./"` points
  Tailwind at the package's sources wherever it is installed or vendored. It depends on `@popcan/tokens`; React is a
  peer dependency.
- `@popcan/can` exports TypeScript source: the three.js can (`<Can>`, `createCanRenderer`, `validateTabIcon`, the
  measured print and tab constants) and the engine of the can studio. It depends on `three` and `@types/three` only;
  React is a peer dependency. It is the only package with three.js, and it does not depend on `@popcan/ui`: an app
  composes `<Can>` into `AchievementCan`'s `can` slot.
- `@popcan/brand` exports TypeScript source: `<PopcanMark>`, `<PopcanWordmark>` and `<PopcanLogo>`. It depends on
  `cn` only (no `@popcan/ui`, so the kit stays product-neutral); colours come from token utilities and
  `currentColor`. React is a peer dependency.
- `@popcan/storybook-kit` holds what stories share, sample data included. Stories and tests in `packages/*/src` may
  import it; product code never does (`packages/ui/src/vendor-manifests.test.ts`). It imports `@popcan/ui` for the
  types and calendar math of its samples.
- `apps/storybook` is the only app. Its `preview.css` imports `tailwindcss`, `@popcan/tokens/index.css`,
  `@popcan/ui/styles.css` and `@popcan/brand/styles.css`, and its `@source` lines point Tailwind at `apps/storybook/src` and every
  `packages/*/src` (so `@popcan/storybook-kit` decorators keep their classes); `main.ts` loads `src/**/*.mdx`, `src/**/*.stories.tsx` and
  `packages/*/src/**/*.stories.tsx` with the docs and a11y addons and the React and Tailwind Vite plugins.
  Prop tables are off (`reactDocgen: false`) until docgen works with TypeScript 7.

There is no build step for any package: consumers (Storybook here, Vite in Popcan) compile the source.

## Tooling

- Bun workspaces (`packages/*`, `apps/*`), hoisted linker, exact versions, one `bun.lock`.
- TypeScript 7 (native `tsc`), strict, project references from the root `tsconfig.json`; each package is a composite
  project emitting declarations into `node_modules/.tsc/<name>` only to satisfy `tsc -b`.
- oxlint type-aware (`--deny-warnings`) and oxfmt with the Popcan panel's settings (print width 120, no semicolons, double
  quotes); shadcn's generated `src/components/ui/**` is excluded from both.
- `bun test` runs the tokens and storybook-kit exports tests, the can engine and scanner tests, the brand tests, the Storybook config test and the story-coverage test.

## The gate

`make check` = oxfmt check, oxlint, `tsc -b`, `bun test`, Storybook build, then `formula check "$PWD"` (an installed
`formula`, else `mise exec -C ../formula -- go run ./cmd/formula`, else a clear error). CI checks out this repository and
`popcan-app/formula` side by side at the commit `siblings.toml` pins (`scripts/siblings-refs.sh`, written by
`formula sync`; the nightly run takes formula's head instead), through formula's read-only deploy key `FORMULA_DEPLOY_KEY`, and runs `make check`
with the tools from `mise.toml`.
