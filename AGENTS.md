# label

Read [docs/RULES.md](docs/RULES.md) first: the rules of every popcan repository, synced from `formula`. Then
[docs/PLAN.md](docs/PLAN.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). [docs/DECISIONS.md](docs/DECISIONS.md)
records what was decided and why; [docs/QUESTIONS.md](docs/QUESTIONS.md) lists what the maintainer still has to
decide. Read `AGENTS.local.md` when it exists.

The Popcan UI kit in one public repository (source available, PolyForm Shield 1.0.0): `@popcan/tokens`, `@popcan/ui`, `@popcan/can` (the three.js can),
`@popcan/brand` (mark, wordmark, logo), `@popcan/storybook-kit` and the Storybook in `apps/storybook`. Popcan's web panel consumes it as a vendored copy at a pinned commit; nothing is
published to a registry.

Status: redesign in progress. Built: foundations (looks, theme, corners, fonts, press motion) and the motion
primitives; every primitive (controls, Select, Slider, overlays, menus, Toast, InlineConfirm, Sheet, ScrollArea); the
window shell (AppWindow, sidebar, toolbar, inspector, status bar, command palette, PhoneLayout, AppearancePanel); the
Activity zone; the device stage, launcher and device forms; the Apps section (`components/apps`); data display (DataTable, viewers, DropZone); the section
areas in their own directories (files, data browser, calendar, vault, skills IDE, tasks, agent, backups, inbox,
engagement, widgets and wallet, settings, auth, mail/calls/contacts, network, the popcan.app portal: news and hosting); `StorageCleanup`; `StorageBar` and the chart colours; `AchievementCan`; `@popcan/can`
(`<Can>`, `createCanRenderer`, `validateTabIcon`, the measured print and tab constants and the studio engine) and the
can studio on it (`Brand/Can`, `apps/storybook/src/brand/can`); the brand mark, wordmark and logo lockup
(`@popcan/brand`, `Brand/Logo`, with its `styles.css`); the skills `CodeEditor` (CodeMirror 6) and `SkillReview`;
`TextButton`; the wallet area (loyalty cards, offers, tickets, receipts, gift cards, subscriptions, passes, orders,
promo codes) and `StepTrack`; the page pieces of section 11 of [docs/COMPONENTS.md](docs/COMPONENTS.md): `Panel`,
`IconTile`, the Home `ServerCard`, `WidgetLookMenu` and `AddWidgetTile`, `NotificationDetailHeader`,
`LevelSelect` and `AccessMatrix`, `RouteTestForm` and `matchRule`, the file rename, delete and actions pieces with
FileGrid as a listbox, stacked `SpendBreakdown` and stacked-bar `WidgetChart`; the accessibility pieces in `components/a11y` (`DeviceA11yMirror`, `NumberOverlay`,
`GridOverlay`, `CaptionsPanel`, `VoiceControl`, `A11yModeBadge`); the quiet shell in `components/shell` (`AppShell`, `PageHeader`, the sidebar parts, `Pages/Shell`),
added beside the old window shell. Not built: the mascot and the Support
can art on it, and the page-built Home and News status counts (section 11).
[docs/COMPONENTS.md](docs/COMPONENTS.md) tracks each piece. The earlier panel's components are rebuilt here,
not copied.

## Commands

Tools come from `mise.toml`; prefix commands with `mise exec --`.

| Command           | What                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------- |
| `make check`      | The gate: oxfmt check, oxlint, tsc, bun test, Storybook build, `formula check` (`../formula`) |
| `make check-fast` | oxfmt check, oxlint and bun test over what changed (`scripts/check-fast.sh`)                  |
| `make storybook`  | Storybook on :6006                                                                            |
| `make fmt`        | oxfmt                                                                                         |

Done means `make check` is green.

## Rules for components

- **Tokens only.** Colours, radii, shadows, fonts and durations come from `@popcan/tokens` through Tailwind
  utilities (`bg-background`, `text-muted-foreground`, `rounded-lg`, `shadow-float`). No raw hex, rgb, oklch or
  Tailwind palette colours, no arbitrary radii, no hand-rolled durations or springs. A missing token is added to
  `packages/tokens` first, in both themes.
- **Dumb components.** Props in, callbacks out. No fetching, query hooks, routing, `localStorage`, global stores or
  timers that own data. Links come in as elements or `href`s, actions as `onX` callbacks. User-visible text comes
  through props; English defaults only for generic labels ("Close").
- **Shape.** One component or compound family per kebab-case file. `data-slot="<name>"` on the root element of every
  part. Accept `className`, merge it with `cn`, spread the remaining native props. Radix primitives from `radix-ui`
  for anything interactive. Imports inside the kit are relative: no `@/` alias, since the kit is vendored into an app
  that has its own.
- **shadcn.** Add primitives from `packages/ui` with `bunx --bun shadcn@latest add <name>` (`components.json`, style
  `radix-nova`). The aliases name the package itself (`@popcan/ui/...`) so generated files never point at the
  consumer's `@/`; `packages/ui/tsconfig.json` maps `@popcan/ui/*` to `./src/*` so the CLI knows where to write.
  Vite has no such alias, so rewrite the generated imports to relative ones before committing. Fix generated files only where
  needed; `src/components/ui/**` is outside oxlint and oxfmt.
- **Motion.** Through `motion/react` and the kit's motion primitives (once moved). Animate `opacity` and `transform`;
  height only through the kit's collapse primitives. Nothing animates on the first paint of data, chrome never
  bounces, exits are faster than enters, reduced motion is respected.
- **Exports** go through `packages/ui/src/index.ts` (and the area barrels when they exist).
- **No comments** unless the code is inexplicable without them.

## Cursor

- Cursors follow UI-5: base styles give `pointer` to every interactive element (links, buttons, tabs, selects,
  menu items, options, checkboxes, radios, switches, sliders, `summary`, and the labels of checkboxes, radios and
  switches), `text` to text inputs and code, `not-allowed` to disabled controls, `grab`/`grabbing` to draggable
  elements. Do not add `cursor-*` classes except for real exceptions.
- Clickable things are `<button>` or `<a href>` (or a Radix part), never a `div` with `onClick`.
- Do not disable a control with `pointer-events-none` (the `not-allowed` cursor disappears); write hover styles as
  `not-disabled:hover:`.

## Long text

- Every flex or grid child that holds text has `min-w-0`. Names, ids and labels truncate on one line (`truncate` plus
  `title` with the full text); sentences, notes and errors wrap (`[overflow-wrap:anywhere]` for ids and URLs).
- Elements with text never get a fixed `h-*`; use `min-h-*` with padding. Fixed sizes are for icon squares, dots and
  switches.
- Rows of actions, chips and metadata use `flex-wrap` and gaps; buttons cap at `max-w-full` and truncate their label.
- Logical utilities only (`ms-* me-* ps-* pe-* start-* end-* text-start text-end`); numbers use `tabular-nums`.

## Accessibility (WCAG 2.2 AA)

- Semantic HTML first; composite widgets follow the WAI-ARIA Authoring Practices (Radix does most of it).
- Icon-only controls require an accessible name (make `label` / `aria-label` a required prop); decorative icons get
  `aria-hidden`.
- Every form control has a label; descriptions and errors are linked with `aria-describedby`; invalid fields set
  `aria-invalid`.
- Colour is never the only cue; async state changes are announced through live regions.
- Focus is always visible, never trapped outside modals, and returns to the trigger. Pointer targets are at least
  24×24px. Every story is checked with axe in `milk` and `ink` by `bun test` (`apps/storybook/src/a11y`); a
  violation fails `make check`. Tests that need a DOM are named `*.dom.test.tsx` and import
  `@popcan/storybook-kit/dom` first.

## Untrusted text (SEC-2)

Agent and model output is parsed only in these declared places, with caps, into React elements; nothing becomes
HTML: `components/agent/markdown/markdown.ts` (Markdown, 200 000 characters, depth 6, links http/https only),
`components/data-display/highlight.ts` (code, 100 000 characters, no line over 1000, 50 ms of parsing, Lezer
parsers; plain text when unknown or over any cap) and `components/data-display/diff.ts` (line and word diffs, token,
pair and total-work caps; unknown line kinds are skipped) and `components/widgets/face/path.ts` (SVG path data of
`draw` pictures, 4096 characters, path commands and numbers only, written back in one canonical form). Each has a
seeded fuzz test, and the hostile inputs (one long line, deep nesting, dense word pairs) have timing tests.

## Stories

- Every component file in `packages/ui/src` has a sibling `<name>.stories.tsx` (CSF3, `satisfies Meta<typeof X>`,
  `fn()` from `storybook/test` for callbacks). `packages/ui/src/stories.test.ts` enforces it.
- Titles: `Foundations/X` (pages in `apps/storybook/src`), `Primitives/X` (shadcn), `Components/X` (kit), `Pages/X` (the app screens in `apps/storybook/src/pages`), `Brand/X` (brand pages in `apps/storybook/src/brand`).
- Cover the real states: default, variants, disabled and invalid, loading, empty, error, very long text and an
  unbroken id in a narrow frame, many items and zero items, both themes.
- Invented sample data only, from `@popcan/storybook-kit`; never the network, never product fixtures.

## Verification

Typecheck, lint, tests, the Storybook build and reasoning. Never open a browser, headless browser, Playwright or a
Storybook screenshot to "check" UI. A running Storybook may be probed with `curl` (`/index.json`, or a story file URL
to see Vite's transform errors).

## Licence and publishing

- Source available under the PolyForm Shield License 1.0.0, never called open source: `LICENSE` holds the official text,
  `NOTICE` names the rights holder and credits third-party code (shadcn/ui), and every `package.json` is
  `"private": true` with `"license": "SEE LICENSE IN LICENSE"`; no `publishConfig`, no publishing workflow, no
  CHANGELOG. Code from elsewhere keeps its licence and enters only under one this distribution can carry, credited in
  `NOTICE` (LIC-5). Outside contributors accept `CLA.md` (LIC-6). A change to the kit updates its consumers in the same piece of work.
- Versions are exact (`bunfig.toml` `exact = true`) and equal to Popcan's, so the kit and the app run the same React,
  Storybook, Vite and Tailwind.
- GitHub Actions are pinned by commit SHA with the version in a comment; workflows start from `permissions: {}`,
  grant per job, check out with `persist-credentials: false`, and reach private siblings through the
  `FORMULA_DEPLOY_KEY` secret (formula's read-only deploy key).
- Commits: Conventional Commits, one line, no body, no trailers.
