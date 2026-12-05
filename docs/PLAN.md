# Plan

## Goal

One UI kit for every Popcan web surface: tokens, dumb components and a Storybook that shows every state, consumed
by the web panel without publishing anything to a registry.

Non-goals: npm packages, public releases, semver, a theme engine with many identities (Popcan has one palette in two
themes), product components that need the API, the router or query hooks.

## Stage 1: skeleton (done, 2026-12-04)

The Bun workspace, the four packages with manifests, READMEs and placeholder entries, Storybook 11 with the
Introduction page, oxlint and oxfmt with the panel's settings, strict `tsc -b`, the story-coverage test, the gate
(`make check` with `formula check`) and CI. No code moved from the earlier panel.

## Stage 2: redesign the kit (in progress)

The maintainer chose a new design instead of moving the earlier panel's "Milk & Ink" components: a desktop-program
window with seven looks, superellipse controls and press motion ([DECISIONS.md](DECISIONS.md)). Every component the
panel needs is rebuilt here first, with stories for all its states, in the order of [COMPONENTS.md](COMPONENTS.md).
Nothing is copied from the earlier panel; its features and states are the checklist.

## Stage 3: move Popcan onto the kit

Popcan is written fresh in the private repository `popcan-app/popcan`. Its web panel vendors the kit at a pinned
commit from the start, as below, and builds its screens from the `Pages/*` stories (`apps/storybook/src/pages`),
which are the design reference. Popcan keeps no Storybook of its own: every story, page stories included, lives here.

## How Popcan consumes the kit

A vendored copy at a pinned commit, kept honest by a tree hash:

- A script in Popcan copies `packages/tokens`, `packages/ui` and `packages/brand` from a pinned commit of this
  repository into `web/vendor/label/*`, drops tests, stories and test helpers (`*.test.ts(x)`, `*.stories.tsx`,
  `*.test-helper.ts`), and writes `web/vendor/label/LABEL_VERSION`:
  the commit plus a SHA-256 of the copied tree. The copy is committed, so Popcan's Docker build and CI never need
  access to this private repository.
- The vendored paths join Popcan's root `workspaces`; `web/package.json` depends on them with `workspace:*`.
- Popcan's image build copies the `package.json` of every vendored package before `bun install --frozen-lockfile`,
  and the Makefile's `node_modules:` target lists them as prerequisites; otherwise the frozen install fails because
  the lockfile names workspaces it cannot see.
- The vendored manifests carry only runtime `dependencies` and `peerDependencies`: no `devDependencies`, and no
  `workspace:` reference to a package Popcan does not vendor (`@popcan/storybook-kit`, the Storybook app). Sample data
  for stories and tests lives in `@popcan/storybook-kit`, never in a vendored package.
- Popcan's `index.css` imports `@popcan/ui/styles.css` and `@popcan/brand/styles.css`, whose `@source` lines make
  Tailwind scan the vendored components; without them their classes are purged. App setup (CSS order, corners,
  motion, looks) is in `packages/ui/README.md`, "Using the kit in an app".
- Popcan's oxlint and oxfmt ignore `web/vendor/**`. Drift is caught without fetching this repository: `make check`
  (locally and in CI) recomputes the tree hash of `web/vendor/label` and fails when it differs from the one in
  `LABEL_VERSION` or when the directory has untracked files, so a hand edit to the copy never passes. Only the vendor
  script, run by a person with access when bumping the pin, fetches this repository; CI never re-fetches it, so it
  needs no access secret for the kit.
- For local work the script can copy from the sibling `../label` checkout instead of the pinned commit.
- A consumer that shows a live can (cannery's achievement editor) also vendors `packages/can` the same way and adds
  `three` 0.147.0 and `@types/three` 0.147.1 at its root; a consumer that only shows `AchievementCan` with a static
  image in the slot does not need it.

Versions stay equal: this repository pins exactly what Popcan resolves (React 19.3.1, Storybook 11.0.2, Vite 8.4.1,
Tailwind 4.3.5); bumping one bumps both in the same piece of work.

## Follow-ups

- Lighten the Storybook build (code splitting of `blocks` and `iframe` chunks) if the build time grows.
- A11y checks in `bun test` through the addon's runner once there are stories.
