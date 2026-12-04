# Decisions

## 2026-12-04: the repository is created empty

- **Two repositories, nothing moved.** Stage 1 creates `formula` (rules) and `label` (this kit). No code, tokens or
  files are copied from Molo; Molo is read only to learn tool versions and conventions. Components move in stage 2
  ([PLAN.md](PLAN.md)).
- **Layout from tinginys, documents from bento.** Bun workspace with `packages/tokens`, `packages/ui`,
  `packages/storybook-kit` and `apps/storybook`, as in peleda-app's tinginys, minus its landing kit, docs theme,
  sites, private app kit, Storybook composition and theme engine. The document set (README, AGENTS, CLAUDE,
  PLAN, ARCHITECTURE, DECISIONS, QUESTIONS, a README per package) follows bento.
- **Package prefix `@popcan/`**, directories drop it.
- **Private, nothing published.** Every manifest is `private: true`, `license: UNLICENSED`; no LICENSE file, no
  CHANGELOG, no semver, no deprecation shims. Popcan consumes a vendored copy at a pinned commit.
- **Versions equal to Molo's.** Exact pins of what Molo resolves today: React 19.3.1, `@types/react` 19.3.3,
  `@types/react-dom` 19.3.0, Storybook 11.0.2, Vite 8.4.1, `@vitejs/plugin-react` 6.3.1, Tailwind 4.3.5, TypeScript
  7.0.2, oxlint 1.96.0, oxlint-tsgolint 7.0.2009, oxfmt 0.73.0, `@types/bun` 1.4.5, Bun 1.4.3. The docs and a11y
  addons (not used by Molo) are 11.0.2, matching Storybook.
- **Exports point at source.** No build step; the consumer's Vite compiles the kit.
- **`@popcan/ui/styles.css` carries `@source "./"`** so a consumer's Tailwind scans the kit wherever it lives
  (`node_modules`, `web/vendor`), instead of each consumer listing paths.
- **shadcn aliases name the package** (`@popcan/ui/components/...`) rather than `@/`, which belongs to the consuming
  app; generated imports are rewritten to relative ones before committing.
- **Storybook 11 with docs and a11y**, MDX pages; a11y violations fail (`a11y.test = "error"`). No telemetry, no
  what's-new notifications. `reactDocgen: false` as in Molo: Storybook's docgen needs TypeScript's JS API, which
  TypeScript 7 does not ship (see QUESTIONS.md).
- **Lint stricter than Molo's in one place**: `--deny-warnings`, so the gate fails on warnings. The placeholder
  barrels `export {}` need `unicorn/require-module-specifiers` off for `packages/*/src/index.ts`.
- **Gate.** `make check` runs oxfmt, oxlint, tsc, bun test, the Storybook build and `formula check` from the sibling
  `../formula` (formula's `templates/Makefile-ts`, plus `build-storybook`); `mise.toml` pins Go 1.27.2 for it. `formula.toml` sets
  `[checks] ui = true` for the UI-STORIES and UI-TOKENS checks.
- **CI** (`.github/workflows/ci.yml`): actions pinned by SHA, `permissions: {}` with `contents: read` on the job,
  `persist-credentials: false`, `popcan-app/formula` checked out beside this repository through
  `FORMULA_DEPLOY_KEY` (formula's read-only deploy key) at the commit pinned in `siblings.toml` (REL-4), formula's head on the nightly run. The
  workflow is formula's `templates/ci.yml` without the Go-only vuln and fuzz jobs. Bump the pin in the same piece of
  work that needs a newer formula.

## 2026-12-04: the kit is redesigned, not moved

- **A desktop program, not a website.** The maintainer chose, through a series of demos, a window with a tinted
  sidebar (brand, device list, an Activity zone of live agent runs, queue, schedules and notices), a toolbar with
  tabs, a dark device stage, an inspector of grouped settings and a status bar, plus a command palette, context menus
  and resizable panes. Molo's components are not copied; their features are rebuilt on this kit
  ([COMPONENTS.md](COMPONENTS.md)).
- **Seven looks.** Milk and Ink (Molo's palettes, retuned) plus Cola, Lime, Cherry, Tonic and Grape. A look is chosen
  by `data-look` on any element; the app also sets `data-scheme` for the `dark:` variant (`applyLook()` in
  `@popcan/tokens/looks`). There is no CSS fallback for an unset look besides Milk: the app sets it before first
  paint. Every text pair is tested at 4.5:1.
- **Corners.** Controls get `superellipse(2)` through `--corner-shape` (registered as non-inheriting), groups and cards
  keep a round arc, app icons use a stronger superellipse. Chromium draws it natively; the app calls
  `registerCorners()` (hyperellipse 1.0.5) once for Safari and Firefox, where pressed shadows do not animate.
- **Press motion.** Interactive controls tilt toward the press point (3°, 5° for icon buttons), shrink to 96% and
  lose their lift, then spring back (`spring.press`). Keyboard presses sink straight down; reduced motion keeps only
  the shadow. Rows, cards and panels never tilt.
- **Type.** Geist and Geist Mono replace Onest and JetBrains Mono; the base size is 14px with 13px for most chrome.
- **Storybook helpers depend on tokens only.** `@popcan/storybook-kit` imports `@popcan/tokens` and never `@popcan/ui`,
  so `packages/ui` can reference it for its stories without a cycle. Its own helpers have stories because
  `formula check` asks for one per component file.
- **Desktop cursors.** The maintainer approved changing UI-5 in formula: the pointer only for links, the arrow for
  buttons and every other control, so the window feels like a program. `base.css` follows it.
