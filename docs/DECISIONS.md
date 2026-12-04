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
