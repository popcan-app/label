# Plan

## Goal

One UI kit for every Popcan web surface: tokens, dumb components and a Storybook that shows every state, consumed
by the web panel without publishing anything to a registry.

Non-goals: npm packages, public releases, semver, a theme engine with many identities (Popcan has one palette in two
themes), product components that need the API, the router or query hooks.

## Stage 1: skeleton (done, 2026-12-04)

The Bun workspace, the four packages with manifests, READMEs and placeholder entries, Storybook 11 with the
Introduction page, oxlint and oxfmt with Molo's settings, strict `tsc -b`, the story-coverage test, the gate
(`make check` with `formula check`) and CI. No code moved from Molo.

## Stage 2: move Molo's generic UI

Each step moves one layer from `molo/web/src` in one commit here and one in Molo, then deletes the Molo copy,
switches Molo's imports to `@popcan/*` and runs `make check` in both repositories. Nobody edits the layer in Molo
while it moves.

1. **Tokens** into `@popcan/tokens`: the palette in light and dark from `theme.css` (`tokens.css`), the `@theme
   inline` mapping, dark variant and corner utilities (`theme.css`), the base and cursor rules from `index.css`
   (`base.css`), the fonts (`fonts.css`), and the contrast helper with its test against the palette. Fix the drift
   between Molo's `design/STYLE.md` and `theme.css` on the way. Foundations pages (colours, type, radii, motion) in
   `apps/storybook/src/foundations`.
2. **`cn` and motion** into `@popcan/ui` (`src/lib`, `src/components/motion`, exported as `@popcan/ui/motion`), with
   the motion tokens test. Motion comes before the primitives because `tabs` uses it.
3. **The 18 shadcn primitives** (`radix-nova`) into `src/components/ui` with their stories, and Molo's coverage test
   replaced by this repository's.
4. **Generic kit components**: `Panel`, `Pill`, `Meter`, `PageHeader`, `SectionLabel`, `Mono`, `Muted`, `Empty`,
   `AppIcon`, `ThemeSwitch`, an auth layout without the mascot. Molo-specific ones (`QueryView`, `LoadError`,
   `EnvLock`, `useThemeChoice`) stay in the app or become props-only first.
5. **Story helpers and decorators** into `@popcan/storybook-kit`: the theme toolbar, provider decorators, sample
   text, `many`, narrow frames and loading, failed and loaded states, without any import of product fixtures.
6. **Brand** (mascot, mark, wordmark) as its own package once Molo is renamed to Popcan, so the kit never carries the
   old name.

Molo keeps its own Storybook for product stories that use its API fixtures.

## How Popcan consumes the kit

The same pattern Molo uses for `@holtdroid/device-screen` (`scripts/device-screen.sh`):

- A script in Popcan copies `packages/tokens`, `packages/ui` (and later the brand package) from a pinned commit of
  this repository into `web/vendor/label/*`, drops tests and stories, and writes the commit into a version file. The
  copy is committed, so Popcan's Docker build and CI never need access to this private repository.
- The vendored paths join Popcan's root `workspaces`; `web/package.json` depends on them with `workspace:*`.
- Popcan's `index.css` imports `@popcan/ui/styles.css`, whose `@source` makes Tailwind scan the vendored components;
  without it their classes are purged.
- Popcan's oxlint and oxfmt ignore `web/vendor/**`; its `make check` fails when the vendored copy differs from the
  pinned commit or has untracked files.
- For local work the script can copy from the sibling `../label` checkout instead of the pinned commit.

Versions stay equal: this repository pins exactly what Popcan resolves (React 19.3.1, Storybook 11.0.2, Vite 8.4.1,
Tailwind 4.3.5); bumping one bumps both in the same piece of work.

## Follow-ups

- Lighten the Storybook build (code splitting of `blocks` and `iframe` chunks) if the build time grows.
- A11y checks in `bun test` through the addon's runner once there are stories.
