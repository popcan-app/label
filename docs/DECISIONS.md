# Decisions

## 2026-12-04: the repository is created empty

- **Two repositories, nothing moved.** Stage 1 creates `formula` (rules) and `label` (this kit). No code, tokens or
  files are copied from the earlier Popcan panel; it is read only to learn tool versions and conventions.
  Components move in stage 2 ([PLAN.md](PLAN.md)).
- **Layout from tinginys, documents from bento.** Bun workspace with `packages/tokens`, `packages/ui`,
  `packages/storybook-kit` and `apps/storybook`, as in peleda-app's tinginys, minus its landing kit, docs theme,
  sites, private app kit, Storybook composition and theme engine. The document set (README, AGENTS, CLAUDE,
  PLAN, ARCHITECTURE, DECISIONS, QUESTIONS, a README per package) follows bento.
- **Package prefix `@popcan/`**, directories drop it.
- **Private, nothing published.** Every manifest is `private: true`, `license: UNLICENSED`; no LICENSE file, no
  CHANGELOG, no semver, no deprecation shims. Popcan consumes a vendored copy at a pinned commit.
- **Versions equal to the Popcan panel's.** Exact pins of what the panel resolved then: React 19.3.1,
  `@types/react` 19.3.3, `@types/react-dom` 19.3.0, Storybook 11.0.2, Vite 8.4.1, `@vitejs/plugin-react` 6.3.1, Tailwind 4.3.5, TypeScript
  7.0.2, oxlint 1.96.0, oxlint-tsgolint 7.0.2009, oxfmt 0.73.0, `@types/bun` 1.4.5, Bun 1.4.3. The docs and a11y
  addons (not used by the panel) are 11.0.2, matching Storybook.
- **Exports point at source.** No build step; the consumer's Vite compiles the kit.
- **`@popcan/ui/styles.css` carries `@source "./"`** so a consumer's Tailwind scans the kit wherever it lives
  (`node_modules`, `web/vendor`), instead of each consumer listing paths.
- **shadcn aliases name the package** (`@popcan/ui/components/...`) rather than `@/`, which belongs to the consuming
  app; generated imports are rewritten to relative ones before committing.
- **Storybook 11 with docs and a11y**, MDX pages; a11y violations fail (`a11y.test = "error"`). No telemetry, no
  what's-new notifications. `reactDocgen: false` as in the panel: Storybook's docgen needs TypeScript's JS API, which
  TypeScript 7 does not ship (see QUESTIONS.md).
- **Lint stricter than the panel's in one place**: `--deny-warnings`, so the gate fails on warnings. The placeholder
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
  and resizable panes. The earlier panel's components are not copied; their features are rebuilt on this kit
  ([COMPONENTS.md](COMPONENTS.md)).
- **Seven looks.** Milk and Ink (the earlier panel's palettes, retuned) plus Cola, Lime, Cherry, Tonic and Grape. A
  look is chosen by `data-look` on any element; the app also sets `data-scheme` for the `dark:` variant (`applyLook()` in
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
  buttons and every other control, so the window feels like a program. `base.css` follows it. Superseded on 2026-12-09.

## 2026-12-04: wave 1 of the component build

- **Product areas get directories.** `data-display/`, `activity/`, `device/`, `launcher/` and `device-forms/` under
  `packages/ui/src/components` each have a barrel that the root `index.ts` re-exports with `export *`. Pure helpers sit
  in `.ts` files beside them with table tests. No exported names collided when the barrels were joined, so nothing was
  renamed. `device/` keeps its geometry and text helpers internal. The shell exports that had landed in a stray
  `packages/ui/index.ts` (outside the package's `exports`) moved into `src/index.ts`.
- **Motion primitives handle reduced motion themselves** through `useReducedMotion`, because `MotionConfig` only
  covers transforms and these animate height and opacity. Presets are pure functions in `motion/presets.ts`; exits use
  `duration.fast`, enters `duration.base` or a spring token. `Tick` uses a tween (`duration.slow`) because `spring.ui`
  overshoots on large jumps. `Collapse` unmounts when closed unless `keepMounted` (then `inert`, `aria-hidden`, height
  0). `Crossfade` and `StageOverlay` stack children in one grid cell instead of `AnimatePresence mode="popLayout"`.
  `IndicatorGroup` renders no element; the indicator's parent needs `relative isolate`.
- **Select is for short, fixed lists** (MOD-13). Radix renders every item, so the only bound is the 20rem list height
  with scrolling. Long lists go to `CommandPalette` or a paged list.
- **Slider caps at two thumbs** and normalises every value (finite, snapped, clamped, sorted) before Radix sees it.
- **Toast is controlled Radix Toast, not sonner.** The app owns the list; there is no global store (UI-2). The viewport
  sits at the bottom end and lets clicks through.
- **InlineConfirm:** Confirm calls `onConfirm` and closes; `confirming` keeps the pair open; focus moves only after the
  user's own action.
- **Sheet defaults to `side="end"`.** The app chooses `"bottom"` on phones; there is no automatic responsive mode.
- **PhoneLayout picks narrow or wide with a container query**, never the window size; `mode` lets the app force it.
- **DataTable never sorts or pages itself.** Sort cycles asc, desc, none through `nextSort`; paging is one 1-based
  `paging` prop; select-all acts on the current page. Card stacking is CSS only.
- **The kit never touches the clipboard.** `CopyButton`, `CopyField` and `CodeBlock` call `onCopy` and show a `copied`
  prop; `CopyField masked` never puts the secret into the DOM.
- **Untrusted text is shown, never interpreted.** `CodeBlock` and `DiffView` reveal bidi, zero-width and control
  characters as `U+XXXX`; `StageBadge` strips them from agent names with a bounded scanner; `HeadersViewer` hides
  credential headers by default.
- **Times and numbers come in as props.** `ScheduleRow` takes `at`, `now` and an explicit `timeZone`; `formatCount`
  takes an explicit locale; `DeviceInspector` formats retry times by hand in UTC.
- **Activity, UpdateCard and SupportBanner collapse through `Collapse`**, not Radix Collapsible, whose `hidden` cuts
  the exit animation.
- **Launcher domain types follow the earlier panel.** `DeviceMode` is `always-on | on-demand`, `DeviceControl` is
  `you | agent`, economy stays a separate switch. `NewDeviceForm` uses `SegmentedControl` for up to four versions and `RadioGroup`
  beyond. `AppIcon` tints come from 10 existing token pairs; `ok` and `warn` are soft-only.
- **Token workarounds, no new tokens.** The device frame uses `bg-stage-foreground/6` and secondary stage text
  `text-stage-foreground/70`; the activity header uses `bg-sidebar/85 backdrop-blur-sm`. See QUESTIONS.md.

## 2026-12-04: wave 2 of the component build

- **Fifteen more areas.** `files/`, `data-browser/`, `calendar/`, `vault/`, `skills/`, `tasks/`, `agent/`,
  `backups/`, `inbox/`, `engagement/`, `widgets/`, `settings/`, `auth/`, `comms/` and `network/` each have a barrel
  re-exported from `src/index.ts`. Story-only sample data lives in `@popcan/storybook-kit` (see "Vendored packages
  carry no story data" below).
- **Renames when the barrels were joined.** `settings`' `MoneyFormat` became `CurrencyFormat` (engagement keeps
  `MoneyFormat` for its minor-unit formatter); `data-browser`'s `previewText` became `previewCellText` (comms keeps
  `previewText`). `comms` dropped its own `formatBytes` and uses `data-display`'s (MOD-10), so attachment sizes read
  "2 KB", not "2.0 KB". Groups also renamed before joining: calendar (`calendarMonths`, `calendarWeekdays`,
  `formatTimeOf`, `eventStatusLabels`), tasks (`formatRunClock`
  and others), agent (`toolJson`, `taskTimelineLabels`), network (`formatFlowDuration`, `formatFlowTime`, ...).
  Skills and inbox keep their `formatRunDuration` and `formatCountdown` internal.
- **Known duplicates to merge** (MOD-10, a follow-up): tasks `RunTimeline` and agent `TaskTimeline`; tasks and skills
  `formatRunDuration`; inbox `formatCountdown` and agent's countdown label; `displayText` (inbox), `previewText`
  (comms), `sanitizeFlowText` (network), `clipText` (vault) and `capText` (data-browser); hostname checks in
  `tasks/host.ts` and `network/rules.ts`; `Sparkline` (backups) and `WidgetChart` spark (widgets). `ContactAvatar`
  and `LoadMore` live in `comms/` though they are generic.
- **Time is always a prop.** Components take `now` (epoch ms) and an offset in minutes, an offset function, or an
  explicit `timeZone`; nothing reads the clock or the machine locale during render. Calendar math is hand-written
  civil-date arithmetic with offsets clamped to ±18 h; task schedules use a fixed offset (no DST); backups count
  Today/Yesterday in calendar days of the zone.
- **Untrusted text is sanitised, never parsed as HTML.** Mail bodies, agent messages, model option labels, traffic
  hosts and methods, device names and caller numbers go through bounded hand-written scanners that drop or replace
  control, zero-width and bidi characters. Agent text is plain text (no markdown). JSON previews use bounded scanners,
  not `JSON.parse`. Validators (cron, hosts, DNS patterns, IPs, CSV, amounts, secret references) are regex-free.
- **Fail closed.** Approval and owner-prompt expiry with a non-finite `expiresAt` or `now` counts as expired; unknown
  capability ids on a token count as risky; AI provider keys are references only (`env:NAME` or `file:/abs/path`),
  a pasted raw key is refused; `NewToken` shows a created secret once, never announces it and keeps no copy;
  `SecretValue` puts nothing of a masked secret into the markup.
- **Colour without new tokens.** Calendar events use seven tones; achievement tiers are told apart by text and badge
  shape over warn, surface-2 and brand fills; contact avatars hash to token tones; widget accents set one CSS variable
  per card and derive shades with `color-mix`, and solid ok/warn widgets fall back to tint because there is no
  ok/warn foreground token. See QUESTIONS.md.
- **Component shapes.** `EditorTabs` is a `nav` of buttons with `aria-current` (a close button inside a tablist breaks
  its children rule); `FileTree` is a flat ARIA tree so it can be capped; `DataGrid` keeps focus on the grid with
  `aria-activedescendant`; `ConfirmItsYou` is a dialog body, not a dialog; `BackupTable` shows restore progress in
  the restoring row's actions cell because `DataTable` has no full-width rows.
- **CSV parsing is lenient.** Text after a closing quote is appended to the cell, a quote inside an unquoted cell is
  literal, blank lines are skipped, and the length cap counts UTF-16 units.
- **Radix direction.** Radix Tabs, ToggleGroup and RadioGroup render `dir="ltr"` without a `dir` prop or a
  `DirectionProvider`; kit components pass `dir` through and the app wraps itself in a `DirectionProvider`.

## 2026-12-05: the can studio is a Storybook page

- **Where.** The 3D can (the app icon as a real can, with label flavours, lid and tab) lives in
  `apps/storybook/src/brand/can/` as the `Brand/Can` page, not in `@popcan/ui`. It is a brand tool, not a kit
  component: keeping it in the Storybook app keeps three.js and its fonts out of the kit Popcan vendors.
- **Artwork colours are data.** The flavour palettes, lid metals and the patterns' paint are artwork, so they are
  literal colours in the page's modules rather than tokens (UI-1 covers the chrome; `UI-TOKENS` checks `packages/`
  only). The page's controls use kit components and tokens.
- **three.js 0.147.0.** The page is a port of the reviewed prototype, which ran on r147. Newer releases change colour
  management (`outputColorSpace`, `ColorManagement` on by default) and light units, which would change how the can
  looks; the port keeps r147 so it renders what was reviewed. An upgrade comes with a visual pass by the maintainer.
- **Fonts.** Unbounded (the printed name) and Inter (small print on the can and the flat icon) come from
  `@fontsource/unbounded` and `@fontsource/inter` (SIL OFL 1.1), as in the prototype.
- **Tests without WebGL.** Painters and patterns are checked in `bun test` against a recording fake 2D context
  (`fake-canvas.ts`): they run, cover the canvas, are deterministic and never call `Math.random`. The port was
  compared call by call with the prototype's canvas output and geometry at port time.
- **Wear by serial.** Each can has a serial number; it seeds a wear float and tier named after Counter-Strike's
  (Factory New, Minimal Wear, Field-Tested) and the scratches, chips, rubs and dents drawn from it. The maintainer
  asked for small differences between cans, not damage, so the float stops at 0.38: no Well-Worn or Battle-Scarred.
  "Another can" steps to the next serial with a hash, so it needs no `Math.random`.

## 2026-12-05: the app screens are Storybook pages

- **What.** Each section of the Popcan window (22 of them, from the reviewed screens prototype) is a `Pages/<Section>`
  story in `apps/storybook/src/pages/`, composed only from `@popcan/ui` inside one `PageShell`. The prototype's
  "Components" screen is not a page: Storybook is that screen.
- **Why in Storybook, not the kit.** A page knows Popcan's sections and sample data; the kit stays dumb and
  product-neutral (MOD-11). Popcan's web panel composes the same components with real data.
- **Missing pieces.** Where a screen needs something the kit lacks, the story composes it from primitives and the
  piece is listed in `docs/COMPONENTS.md` as open, so it moves into the kit instead of growing in the pages.

## 2026-12-05: agent messages show bold

- **What.** `ChatThread` renders `**text**` pairs in agent messages as `<strong>`, as the reviewed prototype does.
  This narrows "agent text is plain text": a bounded scanner (`strongSpans`) splits the text into spans that React
  renders as text; nothing else (links, code, HTML) is interpreted, and your own messages stay literal.

## 2026-12-05: app icons are solid app colours

- **What.** `AppIcon` fills with one of 17 `--color-app-*` tokens and a white letter (dark on amber and yellow), as
  in the reviewed screens, instead of a soft theme tint. The colours are an app's identity, not chrome, so they are the
  same in every look, like `--color-paper`. A test keeps the letter at 3:1 or more on each colour. `tone` still picks a
  theme tone where a page wants one (an agent sender, a wallet card).
- **Device screen tokens.** `--color-bezel` (the stage darkened) and `--color-wallpaper-*` (the sample wallpaper of a
  launcher screen) exist so the stage and the screen launcher match the screens without raw colours.
- **Eco mode.** `DeviceMode` gains `eco` (sleeps when idle and streams at a lower frame rate), shown first as in the
  screens; the inspector's idle, screen-off and economy rows appear only when their callbacks are given.

## 2026-12-05: the kit follows the screens prototype

- **What.** Every component family was compared with the reviewed screens prototype (its `app.css`, `pages.css` and
  markup) and changed to match it: sizes, type, surfaces, radii, states and missing parts.
- **Tokens.** Steps the prototype uses were added between the existing ones instead of renumbering:
  `rounded-2xs` (2px), `rounded-sm-plus` (6px), `rounded-md-plus` (8px), `rounded-lg-plus` (10px), `text-label`
  (11.5px), `text-body` (12.5px), `text-md` (16px), and `animate-live-pulse`. The body is 13px, the focus offset 1px
  and the glass blur 28px, as in the prototype. New non-t-shirt steps must also be registered in `cn`
  (`lib/utils.ts`) so tailwind-merge keeps them.
- **Left on purpose.** Toolbars wrap instead of clipping; toasts stay 5 s with tone icons; free per-item hues in the
  prototype map to the nearest token tone.

## 2026-12-05: the can renderer is the package @popcan/can

- **Why.** The portal's achievement editor needs a live can preview, and an app cannot import `apps/storybook` (MOD-4).
  The engine of the can studio (catalog, colours, geometry, scene, textures, patterns, wear, random, surface, flat
  icon, fake canvas) moved with `git mv` into `packages/can`; the studio page, its stories and its font loader stay
  in the Storybook app and import `@popcan/can`. This narrows "the can studio is a Storybook page": the page still
  is one, its engine is not.
- **three.js only there.** `three` 0.147.0 and `@types/three` 0.147.1 moved from the Storybook app to
  `@popcan/can`, the only package that declares them. `@popcan/ui` does not depend on `@popcan/can`:
  `AchievementCan` takes the can as a `can` slot, so a consumer that vendors only the UI kit never gets three.js.
- **The contract.** `<Can>` and `createCanRenderer(canvas, props)` take the printed side already resolved by the app
  (an image, bitmap, canvas or a URL loaded with an `<img>`, never `fetch`), `colors`, a tab icon path, `offsetU`
  and a `variant`, and draw one canvas. Only `colors.base` is required: `tab` defaults to metal, `ink` is kept for
  the lettering that is not drawn yet, and `accent` tints the metal parts (lid, rim, bottom, a metal tab) mixed 45%
  into the studio's silver, since the definition carries no separate metal. Without WebGL `<Can>` keeps an empty
  labelled host and reports `onError("webgl")`.
- **One shared stage.** The renderer, lights, materials and meshes moved from `scene.ts` into `stage.ts`, used by
  both the studio scene and `createCanRenderer`, so the two cans cannot drift apart. The renderer's views
  (`CAN_VIEWS`) frame the whole can, unlike the studio's close three-quarter view.
- **One path scanner.** The tab icon is untrusted (an uploaded path), so the regular-expression tokenizer of
  `pathPoints` was replaced by a hand-written scanner (`tracePath`, SEC-11) that also backs `validateTabIcon` and
  gained `Q` and `T`. `tabGeometries` takes a path `d` and cuts it only when it validates; otherwise it builds a
  plain tab. The studio's cloud icon was moved 0.7 units left because its last arc reached x = 23.65, outside the
  1 to 23 box every icon must fit.
- **Measured constants are exported.** `PRINT_SIZE`, `PRINT_LENGTH` (4.786, tested against the lathe of
  `PROFILE.print`), `LETTERING_BOX` (tested against the painter's text box) and `TAB` (with `height` 0.91, tested
  against `bottom - top`), so the editor crops to the numbers the renderer uses.
- **Colours.** The artwork colours keep their reason from the studio decision; now that they sit under `packages/`,
  `formula.toml` allows `UI-TOKENS` for `packages/can/src`.
- **Consumers.** The portal vendors `tokens` and `ui` only today; adding `AchievementCan` to `ui` and the new
  `packages/can` reach it when portal next runs its vendor script, which belongs to portal's session.

## 2026-12-05: Popcan is written fresh and vendors the private kit

The maintainer's overrides of 2026-12-05 answer four former questions.

- **Visibility.** `label` stays private and Popcan (`popcan-app/popcan`, written fresh) is private too, so a vendored
  copy publishes nothing and no licence beyond `UNLICENSED` is needed. Popcan's web panel vendors the kit at a pinned
  commit ([PLAN.md](PLAN.md)).
- **The vendored path.** `web/vendor/label/<package>` in Popcan, written by one vendor script with one drift check over
  the whole tree.
- **No Storybook in Popcan.** Popcan keeps no Storybook of its own. The `Pages/*` stories here are the design
  reference for its screens, and every story, page stories included, has its home in this repository.
- **Brand package.** `@popcan/brand` in `packages/brand`, kept out of `@popcan/ui` so the kit stays product-neutral
  (next entry).

## 2026-12-05: the brand is the package @popcan/brand

- **What.** `<PopcanMark>`, `<PopcanWordmark>` and `<PopcanLogo>` (horizontal and stacked) with a `Brand/Logo` page in
  `apps/storybook/src/brand/logo`. The Pages shell shows the mark in its sidebar brand tile.
- **The mark is the flat app icon in one colour.** The flat icon of the can studio is the source of truth, and it
  shows the can from straight above: the rim, the opening and the ring-pull tab. The mark keeps that view and its
  proportions (rim radius 46 of 100, the icon's tab outline around the rivet) and drops the shading, the printed
  rings and the cut-out tab icon, which vanish below 32 pixels; the tab is drawn at 0.06 instead of the icon's
  0.054 and the finger hole is smaller, so the strokes survive at 16 pixels. A front view of the can would be a
  second symbol to keep in step with the icon.
- **Single colour or the brand tile.** The plain mark draws in `currentColor`; the tile variant uses `fill-brand` and
  `text-brand-foreground`, so it follows every look without new tokens.
- **The wordmark is text.** `popcan`, lowercase, in `font-heading` (Geist today): crisp at any size, selectable by
  nothing (`select-none`) but named for assistive technology through `role="img"`. No display font or brand colour
  token was added; the wordmark follows `font-heading` if the kit's typeface changes.
- **Dependencies.** `cn` only. The package does not import `@popcan/ui`, and `@popcan/ui` does not import it: kit
  stories that need a logo placeholder keep a generic icon.

## 2026-12-05: file dialogs, data-browser extras and vault views

- **Dialogs own only their form state.** `CopyMoveDialog`, `UploadDialog`, `NewFolderDialog` and `RiskAcceptDialog`
  keep a draft name or an unticked checkbox while open; destinations, conflict policies, upload items, progress and
  errors are props. The checkbox of `RiskAcceptDialog` resets on every open, so consent is never carried over.
- **Copying is the app's job.** `DataGrid` `onCopyCell` and the vault views pass text to a callback, like
  `CopyButton`; the kit never calls `navigator.clipboard`. NULL copies as empty text and BLOBs are not copyable.
- **JSON cells open as a tree.** `ValueViewer` shows a bounded `JsonViewer` by default and keeps the coloured text as
  the other view. `JsonViewer` became a WAI-ARIA treeview (one tab stop, arrow keys) instead of disclosure buttons, so
  every consumer gets the keyboard tree.
- **FileGrid measures columns only on a key press.** A `columns` prop fixes the count; otherwise the grid reads cell
  offsets in the key handler. No ResizeObserver and no layout state in render.
- **A `note` vault kind.** The entry-type picker offers notes, so `VaultKind` gained `note` with its icon and label.
- **Invented card numbers.** Card samples start with `0000`, outside issued ranges; the vault page's earlier test
  number was replaced.

## 2026-12-05: the skills code editor is CodeMirror 6

- **CodeMirror 6, not Monaco.** Skills are TypeScript modules edited in the browser panel, so the kit needs a real
  editor: undo, search, bracket matching, indentation, highlighting, diagnostics. CodeMirror 6 is MIT, modular (the
  kit takes only what it uses), runs without web workers or a worker loader in Vite, styles through one theme object
  that can hold token variables, and works in a contenteditable with screen-reader support. Monaco is several
  megabytes, needs workers and its own CSS and themes by hex colours, which the tokens rule forbids. A textarea
  (`CodeView`'s editable mode) has none of the above.
- **The dependency set.** `@codemirror/state`, `view`, `commands`, `language`, `lang-javascript` (TypeScript mode),
  `lang-json`, `lint` (diagnostics), `search`, `autocomplete` (bracket closing and completion) and `@lezer/highlight`
  (highlight tags), pinned exactly in `packages/ui/package.json` like the kit's other runtime dependencies. All MIT, by
  the same maintainer; their only third-party dependencies are `crelt`, `style-mod`, `w3c-keyname` and
  `@marijn/find-cluster-break` (MIT). None runs an install script when installed from the registry. No internal
  dependency data existed for them yet.
- **Markdown is plain, wrapped text for now.** `@codemirror/lang-markdown` pulls in `lang-html` and `lang-css`, which
  is too much weight for skill READMEs; `language="markdown"` wraps lines and does not highlight. Revisit if skills
  grow long Markdown documents.
- **Type checking stays outside the kit.** The editor shows `diagnostics` it is given; running the TypeScript checker
  (in the app or on the server) and turning its output into diagnostics is the app's job. `problemsToDiagnostics`
  maps the line and column rows the Problems panel already uses.
- **CodeView stays.** It is lighter for read-only views (skill detail, artifacts) and server-renders its text;
  `CodeEditor` replaces it where the Skills page edits.
- **SkillReview renders PermissionsDelta.** A proposed change shows its diff and the permission delta together, so the
  owner sees what the code does and what it may do before applying it.
- **Controlled, with a re-render.** The value effect compares the editor's document with `value` after every render,
  so a parent that transforms or rejects an edit and re-renders gets its own text back. A parent that ignores
  `onChange` and never re-renders keeps the edit on screen until its next render; the README says so.
- **The way out of the editor is announced.** A writable editor captures Tab to indent; an `sr-only` hint ("Press
  Escape, then Tab to leave the editor.", `escapeHint`) is linked to the content with `aria-describedby` (WCAG 2.1.2).

## 2026-12-05: review fixes before Popcan pins the kit

- **Vendored packages carry no story data and no dev manifests.** `packages/ui`, `brand` and `can` lost their
  `devDependencies` (`@popcan/storybook-kit` is not vendored, and a `workspace:` link to it breaks Popcan's frozen
  install; Storybook resolves through the hoisted linker and `apps/storybook`). The file, persona and calendar samples
  moved to `@popcan/storybook-kit`, which now depends on `@popcan/ui` for their types and calendar math; `can`'s test
  canvas is `fake-canvas.test-helper.ts`, which the vendor copy drops with tests and stories.
  `packages/ui/src/vendor-manifests.test.ts` keeps both true.
- **`@popcan/brand/styles.css`.** Like `@popcan/ui/styles.css`, an `@source "./"` the app imports, so no consumer
  writes a path into its vendor folder.
- **Versions stay in member manifests (EXC-3 for STYLE-6).** Third-party versions are declared in each package's own
  `package.json`, not in a root `catalog`. The vendored packages join Popcan's workspace on their own; `catalog:`
  entries would resolve against Popcan's root and silently pick whatever it declares. Exact pins, the frozen lockfile
  and "versions equal to Popcan's" (PLAN) keep the duplicates in step.
- **Cron from an interval is exact or a subset.** `toCron` used to emit a windowed cron that ran outside the window
  and at other minutes than the preview. It now emits the exact expression when every hour of the plan has the same
  minutes; otherwise the most common minute set over the hours that contain it, so the cron never runs at a time the
  interval would not. `isExactCron` tells the editor which case it has.
- **Widget images on the panel's origin need a prefix.** A relative image path made the panel send authenticated GET
  requests to any of its routes. `safeImageUrl` now accepts same-origin paths only under `widgetImagePathPrefix`
  (`/media/`, or `parseWidget(input, { imagePathPrefix })`) and refuses dot segments and encoded dots or slashes.
- **Portal links are https or same-origin.** `safeHref` dropped `http:` and `#` links; `linkTarget` opens only
  absolute links in a new tab.
- **Pager buttons stay focusable at the ends.** "Next rows" and DNS "Next page" use `aria-disabled` with a guarded
  click instead of `disabled`, so pressing them onto the last page keeps focus; `Button` styles `aria-disabled` like
  `disabled` and skips the press motion.
- **Survivors of the known duplicates.** Until they are merged, new code uses `RunTimeline` (tasks) over agent's
  `TaskTimeline` and `WidgetChart`'s spark over backups' `Sparkline`; COMPONENTS.md marks the other two as
  to-be-merged.

## 2026-12-05: labels are exported for translations

- **Pages stories stay sample-only; label never depends on popcan-app/translations.** The translations repository
  extracts from label read-only: the Pages stories and the exported `<component>Labels` consts, as keys
  `ui.<component>.<labelProp>`. Label holds English only and has no dependency, script or check that reaches it.
- **One const per component.** Every component with built-in English text (accessible names included) exports
  `<component>Labels` typed `<Component>Labels`, keyed by the prop names it accepts (keys of `labels`, `text` or
  individual `*Label` props), and reads its defaults from it with no duplicated literals. Each const is re-exported
  from `packages/ui/src/index.ts`; `src/labels.test.ts` fails when one is not, or when a value is not a non-empty
  string, a non-empty string list, a function or a nested object of those. The old `default*Labels`, `default*Text`
  and per-status names (`toolStatusLabels`, `backendStatusLabels`, `taskStepLabels`, `fileKindLabels`) are gone with
  no aliases; their strings live under the owning component's const (`statusLabels`, `kindLabels`).
- **Shared value maps keep their names.** `deviceStateLabels`, `actorLabels`, `vaultKindLabels`,
  `eventStatusLabels` and `keyboardModeLabels` are read by several components and keyed by values, not props.
- **Function labels take plain values.** Plurals and interpolations are functions with named plain parameters
  (`(count) => ...`, `(name) => ...`), never objects, so translations can name their arguments. Formatting helpers
  that produced English (`formatRunTime`, `formatAgo`, `summarizeActivity` and others) take the labels as an argument.
- **Left out on purpose.** Unit abbreviations, `Intl` date output, month and weekday names inside formatters, technical
  tokens and sample defaults (`defaultCameras`) are not labels.
- **The settings forms keep `text`.** Popcan passes `text={{...}}`; only the const names changed.

## 2026-12-05: FileGrid is a listbox, file actions are a menu

- **Listbox, not grid.** The tiles flow into as many columns as fit, so there are no stable rows to give `role="row"`;
  a `listbox` of `option`s (`aria-multiselectable` when checkable) still puts screen readers in focus mode and keeps
  the 2-D arrow keys. Options hold no tab stops: the tile checkbox and the menu button stay for the pointer
  (`aria-hidden`, `tabIndex=-1`), and the keyboard gets Space (check), Enter (open or select), Shift+F10 or the
  context-menu key (actions menu), F2 (rename) and Delete, listed in `aria-keyshortcuts`. The made-by icon is left
  out of tiles because its tooltip trigger would be a nested control.
- **`actions` render prop replaced.** `FileBrowser`, `FileList` and `FileGrid` take `fileActions` and
  `onAction(action, entryId)` and render `FileActionsMenu` themselves, so the grid can open a menu from the keyboard
  and return focus to the option. Popcan replaces its `actions={...}` with `onAction`.
- **Route matching needs facts the panel may not have.** `matchRule` matches `geo` only when the request carries a
  country and `time` only when it carries the minute of day; it never guesses from the host name. Rules with no
  conditions and conditions without a `kind` never match, so a half-built rule cannot swallow every request.
- **Counts on a page come from labels.** Item and post counts that change inside a page are label functions
  (`fileBrowserLabels.itemCount`, `filePreviewLabels.folderItems`, `newsListLabels.postCount`), so translations
  can pluralise.

## 2026-12-05: the wallet area

- **Offer art uses the existing tone tokens.** `OfferArt` paints `bg-primary`, `bg-agent`, `bg-ok`, `bg-warn`,
  `bg-danger` or `bg-muted-foreground` and lays a `paper`/`stage` gradient and glow over it, instead of the page's
  `[--ot:var(--color-*)]` custom property with `color-mix` stops. No new tokens were needed; the badge is
  `paper-foreground` on `paper`.
- **StepTrack is a top-level component.** ParcelCard (comms) and OrderDetail (wallet) both use it, so it lives in
  `components/step-track.tsx` with `clampStep` beside it (moved out of comms' `cards-format`), and neither area
  imports the other. ParcelCard renders `variant="dots"`, which keeps the old parcel look (only the current label in
  the foreground); done steps now also say ", done" to screen readers.
- **Wallet views take `actions` and `source` slots.** Their buttons differ per item and per app (Track in app,
  Start a return, Extend 1 hour), so the page passes them; only actions that live inside a view's own part get
  callbacks (`onCancelTrial`, `onKeepTrial`, `onRevealCode`, `onCopy`, `onCheckout`).
- **Codes are drawn, never encoded.** Every QR and barcode in the wallet goes through `WidgetCode` with a
  `ModuleMatrix` or bar widths from the app; the kit does not encode payloads.
- **The card stack is a radio group.** One card is shown at a time, so `LoyaltyCardStack` is a Radix radio group
  (arrow keys, one tab stop) rather than toggle buttons; the compact faces show no body, so stamps and notes appear
  on the full `LoyaltyCardFace` only. The cards stand below each other with an even gap (since 2027-01-01): as a pile
  they cut each other's text, and the chosen one left an empty place under it.

## 2026-12-05: Home, surfaces and the stacked charts

- **The Needs you footer is a `WidgetCard` slot.** `NeedsYouCard` is a `<button>` and cannot hold a link, so the
  "Open Inbox" footer the Home list needs became `WidgetCard`'s `footer`; the list itself stays `NeedsYouItem` rows
  inside a tinted card.
- **`ServerCard` owns its cleanup dialog.** With `cleanupItems` and `onCleanUp` the warning opens `StorageCleanup` in
  a dialog (open state controllable); apps that send the owner elsewhere use `onWarningClick` instead.
- **One storage bar is `SpendBreakdown`.** Apps, Settings and Network use its stacked variant with `legend`,
  `showShares`, `capacity` (free space stays as track) and per-item `action`s, instead of a second bar component.
- **Stacked bars are a chart kind, not a block type.** `kind="stacked-bar"` carries `series` instead of `values`; the
  JSON Schema has a second `chart` variant (as `code` has for qr and barcode) and a `valueChartKind` enum for the
  other kinds. Series values must be non-negative; the parser zeroes bad entries so the series stay aligned.
- **`Panel` is the page box.** Pages had four surface styles (inset ring or border, `rounded-lg` or `rounded-xl`);
  `Panel` keeps the inset ring and `rounded-xl` of the newer pages. Wallet `Pane` is not a box: it is the padding
  of the wallet's detail column inside its own surface, so it stays a page layout wrapper. Pages pick a step of
  `padding` and never override it with raw padding classes.

## 2026-12-05: review of the parallel page work

- **`net` conditions are ranges unless they say local.** The Network page labels the kind "IP range", so a `net`
  value is parsed as an IPv4 or IPv6 address or CIDR range and matched against the request host (IPv4-mapped IPv6
  hosts match IPv4 ranges); only "Local network", "Local" and "LAN" mean the local network, and any other value
  never matches. `request.local` overrides only the local case.
- **Select all never clears.** Ctrl/Cmd+A in FileGrid adds every entry on the page to the checks (`selectAll`), as
  desktop programs do; the header checkbox of `FileList` keeps toggling.
- **Muted is a colour, not opacity.** Later offers and used promo codes sit on `surface-2` with `muted-foreground`
  text instead of fading the whole item, so their text keeps the 4.5:1 the looks test holds.
- **Solid ok and warn tiles use `surface` ink.** The looks test already holds `ok` and `warn` at 4.5:1 on `surface`
  in every look, so no `ok-foreground`/`warn-foreground` tokens were added; soft brand follows `CountBadge` (14%
  brand tint, `foreground` ink), so no `brand-soft` token either.
- **The promo selection is `aria-current`.** Each ticket holds a copy button, so a radio group with roving focus
  would trap those controls; the select button marks the chosen code with `aria-current` instead of a toggle state
  a second press cannot undo.

## 2026-12-05: label is public under Apache-2.0

The maintainer made every popcan-app repository except portal public (formula DECISIONS.md 28). This supersedes
"Private, nothing published" in the first entry and the visibility bullet of "Popcan is written fresh and vendors the
private kit".

- **Licence.** `LICENSE` is the official Apache-2.0 text; every `package.json` says `"license": "Apache-2.0"` and stays
  `"private": true`, because nothing is published to a registry (RULES.md LIC-3).
- **Attribution.** `NOTICE` carries the MIT notice of shadcn/ui, whose generated primitives the components in
  `packages/ui` started from. Fonts and npm packages are dependencies, not copies, so they need no entry.
- **Consumers.** Popcan (public) vendors the manifests as they are. The portal stays private, so its vendored manifests
  must keep `"license": "UNLICENSED"` (LIC-2); its vendor script sets that when it next copies the kit.

## 2026-12-05: a recovery phrase has 12 words

The popcan.app ID's recovery phrase is 12 words everywhere (contracts `id.Words`). `RecoveryPhraseGrid` takes a
`wordCount` prop that defaults to 12 (`phraseWordCount`) and warns when the list has another length;
`isPhraseLength(count, expected)` replaces the fixed 12-or-24 check and `phraseLengths` is gone. The grid still renders
at most 24 words (`maxPhraseWords`) so a hostile list stays bounded. The default `invalidLabel` says 12 words.

## 2026-12-09: label is source available under PolyForm Shield

The maintainer, sole author and rights holder of the kit, decided to license it under the PolyForm Shield License 1.0.0
(formula DECISIONS.md 29 and 30). This supersedes the licence of "label is public under Apache-2.0"; the repository
stays public.

- **Why.** Everyone may use, change and share the kit for free, at home and at work, but not to provide a product that
  competes with Popcan, even a free one. That does not meet the open source definition, so the documents say "source
  available".
- **Since when.** From the relicensing commit on. Versions published under Apache-2.0 before it stay available under it.
- **Files.** `LICENSE` is the official text. `NOTICE` names the rights holder and the line of business the noncompete
  protects and keeps the MIT notice of shadcn/ui, which the licence change does not touch. Every `package.json` says
  `"license": "SEE LICENSE IN LICENSE"`, because PolyForm Shield is not on the SPDX list, and stays `"private": true`.
- **Contributors.** Outside contributors accept `CLA.md` in their own pull request; the `cla` job checks it.
- **Consumers.** Popcan vendors the manifests as they are and carries the same licence. The portal's vendored manifests
  stay `"license": "UNLICENSED"`.

## 2026-12-09: the pointer on every interactive element

- **Web cursors.** formula's rules v3 change UI-5 at the maintainer's request (formula decision 32), superseding the
  desktop cursors of 2026-12-04: the pointer on every interactive element, the text cursor on text inputs,
  `not-allowed` on disabled controls. `base.css` gives the pointer by element and role, and to the label of a
  checkbox, radio or switch when it wraps the control, follows it, or sits in a block that follows it, so components
  need no `cursor-*` classes. Clickable rows and cards stay `<button>` or `<a href>` and get it from those.

## 2026-12-12: offer images keep their aspect

- **Contained, on paper.** An offer's `image` is drawn with `object-contain` on `bg-paper` instead of covering the
  art on its tone. Agents save offers' pictures from app screens, mostly product shots on white that are smaller than
  the art box or of another aspect; covering cropped them and blew them up. The tone art stays for offers without an
  image.

## 2026-12-12: an app's own colour on wallet faces and offer art

- **Paint is data, not a token.** Popcan reads a card's colour from its app (the theme's declared colours, else the
  icon's dominant colour), so `WalletFace`, `LoyaltyCard` and `OfferArt` take `paint`, a `#rrggbb` string set as the
  `--wf` variable. It is a value from the server, never a colour in the kit's source, so UI-1 holds; anything that is
  not exactly six hex digits is ignored and the token look stays. A named `color` wins over `paint`, and an offer's
  image over both.
- **Ink by contrast, biased to light.** `paintInk` takes the light app ink unless dark ink has half again its WCAG
  contrast: brand reds and mid greens keep white text as their apps draw it, yellows and pale colours get dark text.

## 2026-12-16: widgets with a face

- **Data in, look out.** A widget definition may carry `face`: words, rows, buttons, one picture and the name of a
  palette. Nothing in it is a coordinate. `layoutFace` turns it into a flat list of placed nodes (text, box, drawing,
  icon, image, glass, tap, input, scroll) and `WidgetFace` draws the list. The list is plain data, so a phone can draw
  the same one natively.
- **Text is measured from a table.** `face/widths.ts` holds, for every character, the widest of Geist, Inter and
  Roboto. The layout picks the size and the number of lines from it, so it needs no browser and `fit.test.ts` can check
  cut text, overlaps, small targets and moving frames in every size, platform, theme and text length. The price is a
  little unused room; the widths of other scripts are safe guesses, and the browser still cuts what does not fit.
- **Colours are tokens.** 24 palettes live in `@popcan/tokens` with a dark pair each and are applied by
  `data-widget-palette`. The owner's own colour goes through `widgetPaletteFrom`, which moves it only as far as 4.5:1
  needs; it arrives as data, like `paint` on a wallet face.
- **Frames follow counts, never text or state.** A tap changes what is inside a block, not its place. Pages replace
  scroll areas when the host asks for `paged`.
- **Glass uses a second picture.** The host sends a blurred copy of the photo and three tones of it; the kit puts the
  copy under the panel at the same place. No filter runs over a live photo, and the tint is as dense as the brightest
  and the darkest part need.
- **A code on the card is open.** `face.code` is drawn only by the `code` layout, for a shop card that is always shown. A
  ticket or a pass is a `reveal` block, whose code is not in the definition at all, so there is no "Show code" button
  over a code that has already been sent.
- **A prompt names the one who really gets the text.** When "Goes to Your notes, with notes" does not fit, the line keeps
  the skill and drops the friendly name, which the widget's author chose.
- **Maps draw lines they are given.** The kit fetches nothing and prints "© OpenStreetMap" on every map.
- **Widgets without a face are drawn as before.** A new block type without one shows its `fallback`.

## 2026-12-17: the Apps section

- **One section for the phone and its apps.** `Pages/Devices` and the old `Pages/Apps` are replaced by one `Pages/Apps`:
  a list by state, a board, a workspace per app (Now, Permissions, History, App), updates, installing and the phone.
  `AppList` is rewritten for it and `DeviceChip` is gone; the device stage, its dock and the launcher stay for the
  Android home screen.
- **A state decides everything.** `AppState` has seven values. The group in the list, the badge, the frame and the one
  action of the live screen follow from it, so two places can not disagree.
- **Your own use stays private.** With `state="you"` the list, the cards and the tiles say "You are using it"
  and never the app's line.
- **App colours arrive as data.** `paint` is a six-digit hex. `cardPaint` in `@popcan/tokens/app-paint` keeps the ink the
  kit already picks and moves the colour only until the text reaches 4.5:1, for the card and for its darker panel.
- **Store text is a list of blocks.** `StoreText` takes plain text or paragraphs, headings and lists; there is no HTML
  path. Links other than https and a bare `mailto:` are dropped.
- **Facts are optional one by one.** F-Droid and Google Play know different things, so a missing fact is skipped and only
  a known `false` is said ("No ads").
- **A file has one verdict.** The server decides it; the kit draws it and offers a button only for `replace` and `new`.
- **What a file or a store says about itself is cleaned in the kit too.** Versions, signers, package names and permissions
  lose control and bidi characters and are cut short, so a signer written backwards can not pass for another one.
- **Added repositories are sources like the stores.** `StoreSearch` takes `{ id, name }` next to the built-in sources and
  turns the choice into chips when there are more than three.
- **A file for another phone has its own verdict.** `ApkCompare` says `unfit` for it and offers no button.
- **A press keeps its place.** When Install or Update turns into progress, the group of actions takes the focus that the
  replaced button lost (`useKeepFocus`). App icons load when they come into view, so a list of 500 apps asks for few.
- **An app can come as a bundle.** `ApkDrop` takes `.apk`, `.apks`, `.xapk`, `.apkm` and `.zip`, since the phone picks what
  it needs out of them. The words say "app file", not one ending.
- **The stage says "phone".** Popcan runs one phone, so the default words of the stage, its controls and the camera do not
  say "device".

## 2026-12-19: a storage bar of its own and chart colours

- **`StorageBar` next to `SpendBreakdown`.** A disk is bytes against a capacity, with free space that matters as much as
  the parts, parts too small to see (22 MB on 2 TB) and parts that can add up past the total when they are measured at
  different moments. `StorageBar` draws exactly that: free space as the track and a "Free" legend row, a minimum width
  for every non-zero part, and clamping by scaling. `SpendBreakdown` keeps money and shares.
- **Categorical colours are tokens.** The status tones (`ok`, `warn`, `danger`) say something is good or bad, which a
  part of a disk is not, so five chart colours were added to `@popcan/tokens`: one set per scheme, each colour at 3:1
  on both surfaces of every look of that scheme. The looks keep their own palettes; the chart set follows only light
  or dark.

## 2026-12-19: accessibility in the kit

- **axe runs in `bun test`, not in a browser.** The rules forbid browser tests (TEST-11, VERIFY-1), so neither
  `@storybook/addon-vitest` nor the test-runner fits. `apps/storybook/src/a11y` composes every story with the real
  preview (`composeStories` and `setProjectAnnotations`), renders it into happy-dom and runs axe-core over the whole
  body, portals included, once in `milk` and once in `ink`. Any violation fails `make check`. Eight shard files run in
  parallel workers (`bun test --parallel`), each in a fresh global, so the DOM never leaks into the server-rendered
  tests; the main run skips `*.dom.test.tsx`.
- **What axe can not see here is checked elsewhere.** happy-dom has no layout or CSS, so `color-contrast` is off and
  contrast stays with the token tests in `@popcan/tokens`. `region` is off because a story is a fragment, as in the
  Storybook addon. `heading-order` is off because a component does not know its depth; the panel owns heading levels.
  Stories that need a canvas (the can) are skipped. A gallery that repeats a component (`LookGrid`, or a story with
  `parameters: repeatedLandmarks`) may repeat landmark names; nothing else may.
- **The background of an open modal is out of scope.** Radix marks it `data-aria-hidden` while a modal is open, so the
  trigger behind a dialog is not reported as focusable inside `aria-hidden`.
- **Story parameters are honoured.** `a11y.test: "off" | "todo"`, `a11y.disable`, `a11y.config.rules` and
  `a11y.options` mean the same as in the Storybook addon, so one story setting serves both.
- **Fixes the first run found.** Counts speak through visually hidden text instead of `aria-label` on a bare `span`
  (`CountBadge`, mail folder counts). Small widgets that are not page areas (`KpiTile`, `SpendBreakdown`,
  `PasskeyList`, `TokenList`, the skill detail sections) are named groups, not landmarks, so they do not repeat the
  name of the section around them. A file grid cell no longer nests its pointer-only checkbox and menu inside the
  option. A copy button in `ContactCard` sits inside its `dd`. The command palette hides an empty listbox and
  announces the empty text outside it. `FileTabs` without a panel drops `aria-controls`. Unlabelled table headers got
  hidden names.
- **Keyboard behaviour is tested in a DOM.** `keyboard.dom.test.tsx` drives Dialog, Select, Tabs, Splitter, SourceList
  and CommandPalette with key events: roles and names, arrows, Home and End, disabled items skipped, Escape, and focus
  back where it was. The first run found that a dialog opened without a Radix trigger (the command palette from ⌘K, a
  controlled dialog or sheet) dropped focus on the body when it closed. `useReturnFocus` remembers what had focus when
  the overlay opened and returns there; it steps aside when that element is gone.
- **Enter resets a splitter.** Double click already restored the default width; Enter does the same from the keyboard
  when a `resetValue` is given.
- **Controls have a border colour of their own.** `--control` (Tailwind `control`) is set per look at 3:1 or more
  against the background and both surfaces, and white reads at 3:1 on it. Checkbox, radio, the off switch track,
  inputs, textareas and the select field draw a real `border` in it instead of a faint `inset-ring`, so the boundary
  survives forced colours (which drop box shadows) and passes WCAG 1.4.11. A checked switch thumb takes
  `primary-foreground`. Placeholders use the full muted colour (4.5:1). `looks.test.ts` checks the new non-text pairs
  at 3:1 and the mixed tokens (`*-soft`, `agent-link`, `sidebar`, the field fill) at 4.5:1 with an OKLab mix that
  matches the CSS `color-mix`; three `--ok` greens were darkened to pass on their soft fill.
- **Forced colours are handled in one place.** `base.css` gives every focused element a Highlight outline, draws a
  ButtonText border on buttons, fields, menus, dialogs, toasts and popovers, and paints selection, the current page,
  checked controls and the highlighted menu item in Highlight/HighlightText. `outline-none` became `outline-hidden`
  everywhere; outside focus its transparent outline is switched off again so forced colours do not frame every row.
  A current source list item is also bolder, so colour is not its only cue.
- **One high-contrast look and two preference layers.** The `contrast` look is black on white with 7:1 text and 4.5:1
  controls. `prefers-contrast: more`, or `data-contrast="more"` on the root, lifts muted text, borders and control
  borders in any look; `data-contrast="normal"` opts out of the media query. `prefers-reduced-transparency`, or
  `data-transparency="reduce"`, makes the glass surfaces opaque. `applyAppearance` in `@popcan/tokens/looks` sets the
  attributes; the panel stores the choices.
- **Density is a root attribute.** `data-density="compact" | "large"` (comfortable is the default and sets nothing)
  scales the root font size (large: 13px body text becomes 16px). Large also gives every button, field, tab, menu item
  and option a 44px minimum, grows the hit area of checkboxes and switches to 44px and the splitter's to 24px, and
  shows the label of icon-only buttons (`large:` variant). Storybook has density and contrast toolbars.
- **Icon-only buttons keep their name visible.** `IconButton` already took a required `label` as `aria-label` and
  `title`; in large density the label is drawn next to the icon, so voice control users can say what they see
  (WCAG 2.5.3). A custom `title` must start with the label.
- **The window reflows instead of scrolling sideways.** `AppWindow` is a container (`@container/app-window`); below
  42rem (a 1280px screen at 400 %) the sidebar and inspector leave the row, the splitters go, and two toggle buttons
  named after the panels (`aria-expanded`, `aria-controls`) open them above and below the content, which scrolls as one
  column. Panel widths stay numbers in the props and the splitter values, but render in rem.
- **A skip link opens every window.** The first focusable thing in `AppWindow` is "Skip to content" (`skipLabel`),
  visible on focus, pointing at `main`, which takes focus. The link moves focus itself and keeps the hash out of the
  address, so a panel that routes its own links (and drops the hash) can not swallow it.
- **A toast can stay.** `persistent` on a toast, or on `ToastProvider` for all of them, removes the timeout and always
  shows Close, so the panel's "until you close them" setting is one prop (WCAG 2.2.1).
- **One announcer per page.** `LiveAnnouncer` renders one polite (`role="status"`) and one assertive live region from
  the first paint, so screen readers have registered them before anything is said, and provides `useAnnouncer` and a
  declarative `Announce`. Each region shows one message at a time from a queue: a message equal to the one shown or
  waiting is dropped, whitespace is folded, length is capped at 500 characters, a flood keeps the newest 20, and the
  region empties after each message so the same words can be said again later. Without the provider announcing is a
  no-op, so components may call it freely.

## 2026-12-19: the phone for screen readers, voice and captions

- **The phone's accessibility tree becomes real DOM.** `DeviceA11yMirror` takes windows of `MirrorNode`s, a model of
  the kit's own that the panel maps from the server's bridge messages; the kit never sees the device protocol. Roles
  map to native elements and ARIA: buttons, links, checkboxes with `aria-checked="mixed"`, switches, radios, sliders
  with `aria-valuenow`/`aria-valuetext`, progress bars, text fields with `aria-required`, `aria-invalid` and an error
  referenced by `aria-errormessage` and `aria-describedby`, headings, lists with `aria-setsize`/`aria-posinset`,
  tablists, named panes as sections with an `h2`, and a dialog per dialog window. A node with no name takes its
  children's text, and an actionable node with neither says "No label" rather than nothing.
- **Two layouts, one tree.** `layout="text"` is a document: an `h1` with the app and window, `h2` panes and dialogs,
  then the elements in traversal order, styled to be seen. `layout="overlay"` renders the same elements absolutely
  positioned on their bounds over the video, transparent, with only the focus ring visible. Containers stay static and
  boxless so every leaf positions against the screen while lists and panes keep their structure. The panel passes
  `project` (device bounds to screen); `projectInto(size)` gives percentages. Overlay leaves ignore the pointer, so
  gestures still reach the video and activation stays semantic. In forced colours the overlay is kept transparent
  (`base.css`) so the system palette never paints over the picture.
- **Activation is semantic.** Every action goes out through `onAct(id, action, args)`: `click`, `setText {text}`,
  `commit` (Enter, or Ctrl/⌘+Enter in a multi-line field: the field's IME action), `setProgress {value}`, `custom
  {customId}` and the menu actions (`longClick`, `expand`, `collapse`, `dismiss`, `copy`, `cut`, `paste`). Disabled
  nodes stay focusable and readable but do nothing.
- **A field keeps what you type.** A text field holds a local draft from the first keystroke until blur or Enter, then
  sends `setText` once; values arriving from the phone while you type do not overwrite it. Passwords are never echoed:
  the field shows empty and only what you type is sent.
- **One tab stop, arrows inside.** The mirror is a roving-tabindex composite: Arrow Up/Down move through every
  readable element in traversal order, Home/End jump to the ends; Tab leaves. The tab stop is set on the DOM directly,
  so moving it never re-renders an element. A slider keeps Left/Right, Page Up/Down, Home and End for its value and a
  single-line field keeps Home and End for the caret; a multi-line field keeps all arrows.
- **The focused element is never replaced.** Elements are keyed by node id and memoised on a structural comparison, so
  an update elsewhere leaves the focused element untouched. When the focused node disappears, focus goes to whatever
  now stands at its place in the order. Focus reported by the phone (`focusId`) moves the tab stop, and moves DOM focus
  only while focus is already in the mirror and not in a text field; it never pulls focus in from the rest of the
  panel.
- **List ends ask for more.** Arrowing past the last (or first) element of a container that can scroll that way calls
  `onNeedMore(direction, scroller)` and keeps the cursor where it is; new rows arrive behind it with their own keys
  and the next arrow press reaches them. A container that cannot scroll further lets the cursor leave.
- **Actions in a context menu.** Shift+F10, the Menu key or a right click open the node's menu: the long press,
  expand and similar actions the node offers, its custom actions with the app's own labels, and "Fix label" when the
  panel passes `onFixLabel`. A node with nothing to offer opens no menu, not even the browser's. Focus returns to the
  node when the menu closes.
- **Guesses are marked.** `origin: "guessed"` (an AI label) or `"synthetic"` (an element found in the screen image)
  adds `aria-description` ("Guessed label", "Found in the screen image") and a visible mark: a tag in the text layout,
  a dashed agent-coloured border in the overlay.
- **An app the owner excluded is said plainly.** `paused` with `pausedApp` replaces the tree with "The screen reader
  view is off while X is open". The kit never hides or fakes the accessibility state; that stays the panel's and the
  device's decision.
- **Numbers and the grid are DOM too.** `NumberOverlay` numbers tap targets in reading order (rows by top, then
  left; `numberTargets`) as buttons named "7, Send", so a screen reader or a voice tool sees the same numbers.
  `GridOverlay` is the recursive grid for canvases and games: cells are buttons named "Square 5"; a click, Enter or a
  digit shows smaller squares until `maxDepth`, where they tap; Shift taps at once. `gridArea` and `gridCenter` give
  the chosen area as fractions of the screen, which the panel turns into device coordinates.
- **Captions are a log.** `CaptionsPanel` puts final lines in a `role="log"` region, which braille displays and
  screen readers follow, and shows the interim text outside it (hidden from assistive technology) so partial words
  are not announced over and over. The history sticks to the bottom unless the reader has scrolled up.
- **Push to talk works for everyone.** `VoiceControl`'s Talk button listens while a pointer or Space/Enter is held;
  a click without a hold (how screen readers and switches activate) starts, and a second click ends. In conversation
  mode it toggles. The state is a `role="status"` line, the level bars are decorative, and Stop shows while
  listening, thinking or speaking. `A11yModeBadge` says "Accessibility mode on", and where the bridge is off.
- **The pages show it in place.** The Settings page has Accessibility and Voice sections built from the strings in
  translations; the Apps page has the phone's Text, Video and Both views with numbers, the voice bar and captions.
- **Review fixes.** The mirror leaves the arrows to an input method while a word is being composed, and a disabled
  field sends no `commit` on Enter. The grid reads Shift+digit from the key's code, since Shift turns the digit into a
  symbol on most layouts. The Voice page shows "Install local voice" first and cloud voice as a switch that starts off,
  as the owner decided: speech stays on this server unless the owner chooses otherwise.

## 2026-12-19: accessibility, second round

- **The app decides reduced motion.** `MotionProvider` takes `reducedMotion: "user" | "always" | "never"` (default
  `"user"`, the system setting) and passes it to `MotionConfig`. The kit's own primitives (`Collapse`, `Presence`,
  `Pop`, `Tick`, `AutoHeight`, `Indicator`, `usePress`) and the loyalty card and code editor read
  `useReducedMotionConfig`, which honours that override, instead of `useReducedMotion`, which reads only the media
  query. The panel maps its `a11y.reduceMotion` setting (system, on, off) to it; CSS animation stays with the panel's
  own root attribute.
- **Mirror DOM ids are injective.** `mirrorDomId` escapes every character outside `A-Za-z0-9-` as `_<hex>_`, so ids
  such as `a.b` and `a_b` can no longer share a heading or error id. The part (`error`, `pane`, `window`) has no `-`,
  so the id between prefix and part is recovered unambiguously.
- **The caption history is one named log.** The scroll box itself is the `role="log"` region named "Caption history";
  the extra group with the same name is gone, so a screen reader no longer meets the name twice.
- **The grid takes numbers above nine and goes back.** Digits are collected while a longer number could still follow
  (`gridEntry`): on a 4×4 grid, 2 to 9 pick at once, 1 waits for a second digit, Enter or a one-second pause
  (`entryDelay`); a number past the last square is dropped. Typed digits show in a corner and the squares that could
  match are tinted. Shift on any digit taps. Backspace removes a typed digit, or with none shows the larger squares
  again; a visible "Larger squares" button does the same for pointers, switches and voice, and the cells' description
  mentions Backspace once there is a level to go back to. Escape clears typed digits and is otherwise left to the
  panel.
- **Headings follow the page.** Kit components that render a fixed heading in pages (`SettingsGroup`, `BackendCard`,
  `TokenList`, `ContactList`, `ProviderCard`, `NewsCard`/`NewsList`, `WidgetCard`, `ApprovalCard`, `SchemaCards`)
  take `headingAs` (`h2`–`h4`, default `h3`), like `Panel` already did. The axe run turns `heading-order` on for the
  Pages stories, which therefore never skip a level; components alone keep it off, since they do not know their depth.
- **The Storybook config test runs.** Bun's test discovery and TypeScript's `include` both skip dot directories, so
  `.storybook/main.test.ts` never ran and `.storybook` was never type-checked. The test moved to
  `src/storybook-config.test.ts`, the tsconfig names `.storybook/*.ts(x)` explicitly, and the toolbar icons of the
  storybook-kit global types became literal types to pass the check.
- **Going back from the first level keeps focus.** The "Larger squares" button exists only below the first level, so
  pressing it (or Backspace on it) at the first level used to unmount the focused element and drop focus to the page.
  The overlay now moves focus to the square that was just shown, once the new path has rendered.

## 2026-12-20: chat kit (Markdown, highlighting, word and split diffs)

- **Agent Markdown lives in the kit.** Popcan's panel parser and view moved to `components/agent/markdown`
  (`parseMarkdown`, `safeLink`, `MarkdownView`) and `ChatThread` draws agent messages with it (`markdown`, default on;
  `markdown={false}` keeps the old plain text with `**bold**`). This replaces the 2026-12 rule that agent text is plain
  text. The output is React elements only: HTML stays text, a picture is its words, links are http/https without a
  user name and show their host, the source is capped at 200 000 characters and nesting at depth 6. A fence keeps its
  first info word as `lang`. Headings start at `headingAs` (default `h3`). The parser is a SEC-2 boundary with a
  seeded fuzz test that also renders every sample.
- **Highlighting is Lezer, not Shiki.** `highlightCode` runs the parsers the kit already ships (`lang-javascript`,
  `lang-json`) plus `@codemirror/lang-sql` (SQLite dialect) and stream modes from `@codemirror/legacy-modes` (css,
  shell, python, go, yaml), all MIT, through `highlightTree` and a tag highlighter that names seven tones. Tones map
  to the same token colours as `CodeEditor`. Unknown languages, more than 100 000 characters or a parser error give
  plain text. `CodeBlock` highlights whenever its `language` is known; `CodeHighlight` is the inline form. Shiki was
  rejected for size (chat cards must stay under 1 MiB). The two packages are npm dependencies, not copied code, so
  `NOTICE` needs no entry; the panel that vendors the kit adds them to its own manifest and third-party list.
- **Diffs mark words and can go side by side.** `diffWords` runs the line LCS over word tokens (at most 400 per
  line) and gives no marks when the lines share under 30% of their text; `wordMarks` pairs each run of removed lines
  with the following added run, at most 500 pairs. Marks are `<mark>` in a stronger tint of the line colour; the line
  keeps its sign and "Added"/"Removed" text, so colour is never the only cue. `DiffView` takes `mode`
  (`unified`/`split`) and, with `onModeChange`, shows a `SegmentedControl` labelled "Layout". In split mode the new
  copy of a context line is hidden from screen readers so it is read once. New labels: `diffViewLabels.modeLabel`,
  `unifiedLabel`, `splitLabel`, `chatThreadLabels.codeLabel`, `markdownViewLabels.codeLabel`.

## 2026-12-20: draw pictures, Material Symbols, HCT roles and the capture block

Decided by the agent for the widgets and pages rework (plan D-2, D-8, D-9); the maintainer may revisit.

- **A face may carry the agent's own drawing.** `picture.kind = "draw"` holds 1 to 16 shapes of SVG path data on the
  256 grid with at most 4096 characters in total, coloured only by face tones (`accent`, `mid`, `soft`, `ink`,
  `pill`), and is placed exactly like an icon picture. This loosens the earlier rule that pictures come only from the
  kit's own sets, within caps small enough to keep the approved style. The path is read by `face/path.ts` (commands
  and numbers only, first a move, numbers within 10,000) and written back in one form, so nothing but path data
  reaches the SVG; anything past a cap or unreadable drops the whole drawing rather than a cut one. The reader is
  fuzzed with random and mutated input. The draw node takes an optional `grid` so the engine passes the 256 grid as
  the view box instead of rescaling paths.
- **Material Symbols are a second icon family, not a component library.** About 290 Material Symbols (Rounded,
  filled, weight 400, Apache-2.0) are stored as 256-grid paths in `face/material-icons.ts`, named `ms:<name>` with
  the upstream name, and accepted wherever a face takes an icon. Filled and rounded match the flat cards and the
  Phosphor fill icons. The file is generated by `scripts/material-icons.ts` from the `@material-symbols/svg-400`
  tarball and the list in `scripts/material-icons.txt`; the package is not a dependency. Material components and a
  Material-looking panel stay out.
- **HCT lives in tokens, beside the palettes.** `@popcan/tokens/hct` ports the HCT conversion of Material Color
  Utilities (Apache-2.0) with the iterative solver instead of the table-driven one, which is enough for a few hundred
  colours and much shorter. `m3SchemesFrom(color)` gives light and dark Material 3 roles with the classic tones; each
  text role is moved away from its ground until it reads at 4.5:1, so the check holds for any brand colour, not only
  the tested ones. `widgetPaletteM3(name)` seeds them from a palette's light base for a future native renderer.
  `widgetPaletteFrom` keeps its OKLab rules: the web cards do not change.
- **Capture is a dumb page block.** `Capture` only asks for one picture through a file input with
  `capture="environment"` (no live camera: the panel is often plain HTTP on a LAN, where browsers give no camera
  stream) and refuses anything that is not an image or is over 20 MiB before `onPicture`. Uploading, decoding codes
  and running the action stay with the panel and the server.

## 2026-12-20: chat kit review fixes

Corrects the "chat kit" entry above after review; the maintainer may revisit.

- **The highlight caps did not make hostile code cheap, now they do.** Stream modes cost more than linear time per
  line (one 100 000-character YAML line took 6 to 12 s), so the length cap alone was not enough. `highlightCode` now
  gives plain text when any line is longer than `maxLineLength` (default 1000) instead of clipping it after parsing,
  and it parses incrementally with a time budget (`maxMs`, default 50) and gives plain text when the budget runs out.
  The `clipped` field is gone. `CodeHighlight` keeps the line cap too.
- **Word marks have a total budget and survive re-renders.** `wordMarks` stops at `maxCells` (default 2 000 000
  token cells, `(old tokens + 1) × (new tokens + 1)` per pair) on top of 500 pairs, so 500 dense pairs take tens of milliseconds, not
  seconds. `DiffView` keeps the previous lines when a new array holds the same lines, so a caller that builds the
  array on every render does not redo the marks.
- **Unknown line kinds are skipped.** `splitRows` used to loop forever on a `kind` other than `context`, `remove` or
  `add`; it and `DiffView` now drop such lines, since diffs built from server JSON are not type-checked.
- **The layout switch works without a controlled mode.** `DiffView` takes `defaultMode` and keeps its own mode when
  `mode` is not given; `onModeChange` alone shows a working switch.
- **Chat code blocks are fully translatable and show the copied state.** `MarkdownView` takes `copyLabel`,
  `copiedLabel`, `moreLines` and `copiedCode` (the block whose text equals it shows "Copied"); `ChatThread` passes them
  as `copyCodeLabel`, `copiedCodeLabel`, `codeMoreLines` and `copiedCode`, and takes `headingAs` for agent headings.
  `headingAs` is `h2`–`h4` like every other kit heading. New labels: `markdownViewLabels.copyLabel`, `copiedLabel`,
  `moreLines`; `chatThreadLabels.copyCodeLabel`, `copiedCodeLabel`, `codeMoreLines`.
- **Diffs are not syntax-highlighted.** D-16 of the rework plan implied it; `DiffView` draws word marks only, and
  highlighting stays in `CodeBlock`, `CodeHighlight` and Markdown code blocks.
- **Notes for the panel.** The panel's own Markdown view draws `#`/`##` as `h2`; the kit default is `h3`, so the
  switch to the kit passes `headingAs="h2"` where the panel did. The panel needs no new entries in its own
  `package.json` (the kit's manifest declares `@codemirror/lang-sql`, `@codemirror/legacy-modes` and now
  `@lezer/common`); it needs the `bun.lock` refresh, the licence report that `cards.build.ts` checks, and its
  third-party list. `@lezer/common` is now declared, it was imported without being listed.

## 2026-12-20: draw and capture checks after review

Corrects the "draw pictures, Material Symbols, HCT roles and the capture block" entry above after review; decided by
the agent, the maintainer may revisit.

- **A leading relative move is absolute.** SVG reads a path's first `m` as absolute; `transformPath` now does too,
  so 26 Material Symbols that start with `m` were drawn off the grid and are regenerated. The icon test follows
  every point, relative ones included, and checks each outline stays inside the 256 grid.
- **Material outlines are whole numbers.** With the icons, popcan's widget-preview card measured 1 095 515 bytes,
  over its 1 MiB cap. The generator now rounds every absolute point to the 256 grid and writes each command in its
  shorter form, relative or absolute: 97 KB instead of 164 KB, at most half a grid unit from upstream (the old
  1-decimal relative paths drifted up to 1.2), and the card measures 1 028 610 bytes. A test keeps the outlines
  under 100 000 characters.
- **A bad colour or width drops the drawing.** That entry says anything unreadable drops the whole drawing;
  the parser only dropped a bad `fill`, `stroke` or `width` and kept the shape. It now drops the drawing, so a
  stroked line never turns into an invisible filled one.
- **Where the 4096 characters are counted.** Each shape's raw `d` is at most 4096 characters (schema `maxLength`);
  the cleaned paths together are at most 4096. Separators are commas and ASCII space, tab, line feed, carriage
  return and form feed only, in the parser and the schema pattern, so a Go mirror reads the same set.
- **The path reader is a declared SEC-2 place** in `AGENTS.md`, beside Markdown, highlighting and diffs.
- **Capture refuses SVG and keeps typeless photos.** `image/svg+xml` can carry script and is refused. A file the
  browser gave no type (HEIC on some desktops) passes when its name ends in a picture extension. Both are hints
  only; the server sniffs the bytes and refuses SVG. `again` is per mode ("Take another" for photos).
- **HCT settles a ground before its text.** `primary` is moved against `surface` first, then `onPrimary` against
  it, so no later step can undo an earlier pair.

## 2026-12-25: no device forms

- **`DeviceInspector` and `NewDeviceForm` are gone** with their directory `device-forms/`, their texts and the modes
  `eco`, `always-on` and `on-demand`. Popcan runs one phone that stays on, no page of the panel or the portal used
  them, and their strings were translated for nobody. The entries of 2026-12-04 and 2026-12-05 about them are history.
- **The News page names the address under cans.page**, as the panel does; there is no relay.

## 2026-12-25: line settings without call forwarding

- **`LineSettings` no longer offers to forward calls**, and its forwarding props and texts are gone. Popcan calls
  ring in the panel on every device; no server ever forwarded one, so the row promised something that did not exist.

## 2026-12-25: text on coloured cards reads, and rows of a chat stay drawn

- **Green, orange, sky and gold are darker**, by exactly what `cardPaint` asks for, so white text on them reaches
  4.5:1 in app icons, tickets and wallet cards alike. A test holds every named colour to that. White text stays.
- **A card's own paint goes through `cardPaint`** in `WalletFace` and `OfferArt`, as app cards already did.
- **Light never falls on light text.** A card with white text only gets darker towards its edge, one with dark text
  only lighter, and small text on a card is not faded. The themed tones keep their old ground.
- **Lower cards of the "earlier today" stack are covered.** A past event is faded in a list, where nothing is behind
  it, and solid in the stack.
- **`ChatThread` draws a row again only for another message object** or other labels. Whoever passes messages keeps
  the objects of those that did not change. `onCopyCode` may be a new function each time.
- **The logo tile of a wallet card is darker than a card with white text** and lighter than one with dark text, so its
  first letter reaches 4.5:1 too. On a themed card it is the tone itself, which the looks are tested for.

## 2026-12-25: the quiet shell is added beside the old window

- **`components/shell` holds the frame of the redesigned panel**, chosen by the maintainer on 2026-12-23: a sidebar
  and one content area, no toolbar and no status bar. `AppWindow`, `Toolbar`, `StatusBar` and `ActivityPanel` keep
  their look and go when the panel no longer uses them. `Pages/Shell` shows the frame; `shell-frame.tsx` beside it is
  what the other pages move to.
- **Existing pieces got variants, not twins.** `Sidebar` has `variant="quiet"`, `SourceListItem` has `size="nav"`
  (30px), the banner is a `Callout` bar, the mode switch a `SegmentedControl`.
- **The width at which the sidebar gives way is 48rem of the shell itself**, so it follows the text size and the
  frame, not the screen. The sidebar's own width is in rem too and stays between 220 and 380.
- **The sidebar that slides in is a modal dialog inside the shell**, not in a portal, so it keeps the direction of
  the page. It closes on Escape, a press outside, a chosen row, a search and when the sidebar fits again. The focus
  then goes to the title of the new page, or back to the menu button.
- **`PageHeader` focuses its title when `pageKey` changes**, never on the first page. Inside `AppShell` the last page
  is remembered by the shell, so the header itself may be mounted anew. A menu that closes does not take that focus
  back.
- **Tabs and actions of `PageHeader` are data**, because they can turn into menu items. Actions are listed by
  importance: the last ones leave first. The tabs fold into a menu when they would push out the first action. Other
  controls go in as children and wrap onto a second line.
- **An open section that is not pinned is shown in the sidebar while it is open**, so the sidebar always says where
  you are.
- **A task's state is never colour alone**: a turning mark, a dot and a warning sign, each with a text for screen
  readers and as a tooltip, and written out in the `detailed` row.
- **Below 64rem the inspector goes under the content**, in the same scroll, without a toggle.

## 2026-12-25: the pieces of the quiet Home

- **Everything is added.** `ChatComposer` got a variant, `WidgetCard` the prop `flat`, `Button` the variant `neutral`;
  what is there looks as before, because the panel still runs on it. `Pages/Overview` stays until the panel moves and
  the new page is `Pages/Quiet home`, in a directory of its own without the old shell.
- **A request is never cut.** The title of a `NeedsYouRow` wraps in full on every width: somebody presses Allow
  on what it says. Only the line with the agent truncates.
- **An answered row keeps its height.** The outcome takes the line of the detail, and the actions and an open question
  stay as an inert, invisible place. The host removes answered rows when the list is next opened, not under the pointer.
- **A flat card has one ink.** Muted text, titles and lines all use it, since faded text would not reach 4.5:1 on every
  colour. Own colours go through `cardPaint`. Icons of the header and the maker are left out; the maker is still read.
  A stacked chart, whose series need several colours, sits on a surface inside the card.
- **`widgetAccentColors`** gives widgets that were saved with an accent their flat colour. A widget with a face keeps
  its own palette.
- **The mosaic counts its own width**, not that of the window: 1 column, 2 from 20rem, 4 from 48rem, so larger text means
  fewer columns. Rows are at least 124px and grow. Gaps are filled (`dense`), so a small card
  may be seen before a wide one that comes first; the cards do not depend on each other's order.
- **Arrange has buttons, not only dragging.** Earlier, Later and Remove work with one press and from the keyboard. Cards
  are inert meanwhile. All cards in a mosaic share the corner of the face cards.

## 2026-12-25: pieces for Phone, Apps and Develop

- **Everything is added.** `AppUpdateAction`, `LinkRow`, `LinkRowList`, `DeviceStage`, `BottomPanel` and `Splitter` got
  an optional look or prop and draw as before without it. The present pages do not change.
- **The fold is at a window of 1024px, not at a container width**, because the sidebar takes its part of the same
  window. `mode` on `PhoneScreens`, `ScreenList` and `DevelopFrame` fixes the narrow or the wide arrangement.
- **Narrow `DevelopFrame` hides the other parts and keeps them mounted**, so an unsaved edit, the cursor and the scroll
  of the log survive a switch. A closed lower panel is not a part of its own there; choosing it opens it.
- **`DevelopFrame` takes slots, not data.** Editor tabs, Run, review, runs, problems, git and the rest of the skill
  come from the present components, and the side has as many tabs as the page needs.
- **Rows of settings with a warning are always shown.** `SetupList` hides only quiet rows behind "N more", and never a
  single one. Opening it moves the focus to the first new row.
- **Why an app cannot be installed stands in the row**, linked to the disabled button, not in a tooltip.
- **The quiet pages live in `pages/quiet/`**, so the check of one page per section stays true for the present shell.
  `shell-frame.tsx` draws the new shell around each of them. Home, Phone and Apps have their title in the content;
  Develop has only a hidden one.

## 2026-12-25: pieces for the drawn screens of the panel

- **The chosen part has a colour of its own, `--indicator`**: the surface in light looks, 20% of the text colour in dark
  ones. It stands at about 1.8:1 against its track there (1.1:1 before) and its text keeps 4.5:1. A switch that is off
  is hollow with a ring of 3:1, and so is a radio button that is not chosen. `chosen.test.ts` counts all of it.
- **44px on narrow screens is one rule in the tokens**, by `data-slot` and `data-variant`, not a class in every page.
  Boxes and switches keep their size and get a larger area to press. A link inside a sentence is left alone.
- **More than three choices become a list button on narrow screens.** The tabs of `PageHeader` do not: they fold by
  their own measure.
- **One top line on narrow screens.** `AppShell` without `bar` leaves the menu button to `PageHeader`. Search is in the
  open menu, the bell only on pages without Back. `bar` still works.
- **What `WaitingRow` says wraps.** The drawing cut its second line, but a phone has no other way to read it before the
  answer.
- **An event of 30 minutes has one line**, title and time side by side, since two lines do not fit its height.
- **What the owner must know before an answer is a `note`**, never cut and part of the description of the actions.
- **While the owner types an answer, the main action of `WaitingRow` turns quiet** (the page passes another button), so
  Enter and the eye go to the message.
- **`SettingsMap` stands beside `SettingsLayout`**, which the present page uses until it moves. The host finds the
  results of the search; the map shows eight and then all.
- **The call card is parts, not one component with twenty states.** Which part stands when is a matter of the call and
  stays with the page. Seconds, live regions and the way to answer come from there too.
- **`TalkTimeline` does not replace `MessageThread` yet.** It has calls, states and codes; the older one stays for the
  present panel. Times and names of days come ready from the host.
- **Consent is one box and a disabled action.** The box is for a standing permission; a single request needs none.
- **The warning before a page is shared is shown each time** and lists every right and every address. Nothing there is
  folded, and one "I understand" covers it.

## 2026-12-25: what the new screens do not use is gone

- **The screens live in the panel.** The `Pages/*` of the old window are removed with `PageShell` and their sample
  data. `Pages/Shell` and the four pages in `quiet/` stay, because they show how the pieces of the shell stand together.
- **The old window goes with them**: `AppWindow`, `Toolbar`, `StatusBar`, the Activity zone and its cards. `AppShell`
  took only the size of a pane from `AppWindow`; that is in `components/shell/panel-size.ts` now.
- **A piece stays when Popcan's panel, its cards or the portal imports it**, or when a piece or a story that stays uses
  it. The rest is removed with its stories, tests, words and helpers, about 80 components. The history keeps them.
- **Kept although nobody imports them**: `Separator`, `Tick`, `Pop`, `Presence` and `viewTransition`, which are
  foundations; `parseWalletPass`, the only safe way into `WalletPassView`; and `face/fit.ts`, which a script of Popcan
  runs.
- **`PublishWarning` and `RightsList` are what the panel shows before a page is shared.** `WaitingRow`, `OptionPrompt`,
  `AchievementCan` and `TextDiff` are removed: the panel asks with its own card of a request, which has forms, codes and
  payments, and shows achievements with `AchievementCard`.
- **Helpers that only stories and tests used are gone**: `matchRule` with its address ranges and time windows, because
  the server alone says which rule a request meets; `matchesHostPattern`, `diffWords`, `isExactCron` and `referralHref`.
- **Supersedes** the parts of earlier entries that describe the removed pieces.

## 2026-12-30: the code editor knows settings files

- **YAML, INI, TOML, shell, nginx, Dockerfile, XML, CSS and Python are the small line-by-line modes** of
  `@codemirror/legacy-modes`, which the kit has for `CodeHighlight` already. They have no tree, so folding goes by
  indentation or section. `@codemirror/lang-yaml` would be one more dependency for a better tree only.
- **Markdown gets colours from a mode of its own**, 40 lines for headings, code, emphasis, links and lists. This replaces
  "plain, wrapped text for now".
- **The kit knows no format.** What a field of a file means, and what may stand at a place, the caller says through
  `complete` and `help`.
- **`docId` instead of one editor for each file.** Several editors would keep several documents drawn; one editor with a
  kept state for each file has the same undo and one tree.
- **Coloured code comes without the editor.** `highlightCode` took its parsers from `@codemirror/lang-*` and
  `StreamLanguage`, and with them the view, the state and the completion of CodeMirror, so every page with a code block
  loaded most of an editor. It takes the Lezer parsers of JavaScript and JSON as they are now, and `highlight-lines.ts`
  runs the modes that read line by line on `@codemirror/streamparser`. The colours are the same; only SQL has another
  mode, which leaves `value` and `size` plain. The three packages were installed already, below the ones named here.

## 2027-01-01: the offers and purchases of a shop, and flat wallet faces

- **`WalletFace` is one flat colour**: no gradient and no circle, as widgets already are. Loyalty cards, gift cards,
  passes and wallet widgets draw through it, so all of them changed at once.
- **`OfferCard` and `OfferArt` are gone**, with their icon on a tilted square. A product is a tile with its picture and
  price, a coupon has its own colour, a challenge is a row with progress. Each says only what it has.
- **Product pictures lie on `bg-picture`**, one light field in every look, and are multiplied with it, since shops send
  them on white.
- **The colour of a coupon means nothing.** It is the shop's, else one of five picked by the id, each readable with white.
- **Texts come ready**: "-39%", "until Jan 4", "saved €8.40". The kit knows no dates, currencies or types of offers.
- **Supersedes** the offer art of 2026-12-05 and 2026-12-12 and the grounds of cards of 2026-12-25.
